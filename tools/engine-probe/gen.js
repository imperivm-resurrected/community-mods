// Input of probe.cpp: <OUT>/in.tsv (+ base/) from ported/<13 packs> (read only) and the game's paks: the game's file names, each pack's root files and ruleset files with their
// SHA-256 (first 16 hex), their patch files, the pack's declarations.   node tools/engine-probe/gen.js [language=english]   (env: OUT=/tmp/engine-probe, G=<game folder>)
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const LANG=process.argv[2]||'english';
const G=process.env.G||process.env.HOME+'/.local/share/Steam/steamapps/common/Imperivm - Great Battles of Rome HD';
const OUT_DIR=process.env.OUT||'/tmp/engine-probe';fs.mkdirSync(OUT_DIR,{recursive:true});
const PORTED=path.join(__dirname,'..','..','ported');
const PACKS=['asvrmod-vii-civs','caesar-mod-civs','cgwar','community-mod-civs','greek-civilization-mod','greek-mod-1-8','greek-mod-2-3','greek-mod-2-5-3','greek-mod-2-6-1','imperivm-legacy','mci','mediterranevm-3-6','mediterranevm-alpha'];
const out=[];const bases={};
const CACHEF=OUT_DIR+'/hash-cache.json';let cache={};try{cache=JSON.parse(fs.readFileSync(CACHEF,'utf8'));}catch{}
function sha16(f,st){const k=f+'|'+st.size+'|'+st.mtimeMs;if(cache[k])return cache[k];const h=crypto.createHash('sha256'),fd=fs.openSync(f,'r'),buf=Buffer.alloc(1<<20);try{for(;;){const n=fs.readSync(fd,buf,0,buf.length,null);if(n<=0)break;h.update(buf.subarray(0,n));}}finally{fs.closeSync(fd);}return cache[k]=h.digest('hex').slice(0,16);}
function pakIndex(file,keep){const b=fs.readFileSync(file);if(b.toString('latin1',0,15)!=='HMMSYS PackFile')return [];const count=b.readUInt32LE(0x20);let p=0x28,prev='';const r=[];
  for(let i=0;i<count;i++){const len=b[p++],sh=b[p++];const name=prev.slice(0,sh)+b.toString('latin1',p,p+len-sh);p+=len-sh;const off=b.readUInt32LE(p),sz=b.readUInt32LE(p+4);p+=8;prev=name;r.push([name,off,sz]);}
  return r;}
function gamePak(file,onlyCur){for(const [name,off,sz] of pakIndex(file)){const n=name.toLowerCase().replace(/\\/g,'/');
  if(!onlyCur){if(n.startsWith('data/')&&/\.(xml|ini)$/.test(n)&&!bases[n]) bases[n]=[file,off,sz];}
  if(!onlyCur||n.startsWith('currentlang/')) out.push('G\t'+name);}}
for(const f of fs.readdirSync(G+'/Packs')) if(/\.pak$/i.test(f)) gamePak(G+'/Packs/'+f,false);
for(const f of fs.existsSync(G+'/local')?fs.readdirSync(G+'/local'):[]) if(/\.pak$/i.test(f)) gamePak(G+'/local/'+f,true);
function walkG(d,rel){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.isDirectory())walkG(d+'/'+e.name,rel+e.name+'/');else out.push('G\t'+rel+e.name);}}
for(const [dir,pre] of [['Units','units/'],['Currentlang','currentlang/']]) if(fs.existsSync(G+'/'+dir)) walkG(G+'/'+dir,pre);
function walk(d,rel,acc){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.isDirectory())walk(d+'/'+e.name,rel+e.name+'/',acc);else acc.push(rel+e.name);}return acc;}
const docs=['.txt','.md','.pdf','.html','.htm','.rtf'];
const patchTargets=new Set();
for(const folder of PACKS){
  const base=PORTED+'/'+folder;
  const mj=JSON.parse(fs.readFileSync(base+'/mod.json','utf8').replace(/^\uFEFF/,''));
  const ids=x=>(Array.isArray(x)?x:[]).map(v=>typeof v==='string'?v:v&&v.id).filter(Boolean).join(',');
  const layers=(mj.rulesets||[]).filter(r=>r&&r.id).map(r=>({id:r.id,path:(r.path||('rulesets/'+r.id)).replace(/\\/g,'/').toLowerCase().replace(/\/+$/,'')}));
  out.push(`P\t${folder}\t${mj.id||folder}\t${ids(mj.requires)}\t${ids(mj.loadAfter)}\t${ids(mj.loadBefore)}`);
  for(const l of layers) out.push(`Yo\t${folder}\t${l.id}`);
  for(const rel0 of walk(base,'',[])){
    const abs=base+'/'+rel0, full=rel0.toLowerCase();
    const layer=layers.find(l=>full.startsWith(l.path+'/'));
    const rel=layer?full.slice(layer.path.length+1):full;
    if(rel==='mod.json'||rel.startsWith('.')) continue;
    if(rel==='hidden.txt'||rel==='rle.mmp.tail') continue;
    if(!layer&&(rel.startsWith('themes/')||/^credits\/[^/]+\.txt$/.test(rel))) continue;
    const top=!rel.includes('/');const ext=rel.includes('.')?rel.slice(rel.lastIndexOf('.')):'';
    if(top&&docs.includes(ext)) continue;
    if(rel.startsWith('loc/')) continue;
    const T=layer?(a=>`Y\t${folder}\t${layer.id}\t${a}`):(a=>`L\t${folder}\t${a}`), Tp=layer?(a=>`Yp\t${folder}\t${layer.id}\t${a}`):(a=>`Lp\t${folder}\t${a}`);
    if(rel.startsWith('patches/')){const t=rel.slice(8);if(/\.(xml|ini)$/.test(t)){patchTargets.add(t);out.push(layer?`W\t${folder}\t${layer.id}\t${t}\t${abs}`:`V\t${folder}\t${t}\t${abs}`);}continue;}
    const inLocal=rel.startsWith('local/')&&rel.indexOf('/',6)<0, inPacks=rel.startsWith('packs/')&&rel.indexOf('/',6)<0;
    if(rel.startsWith('local/')&&!inLocal){const s=rel.indexOf('/',6);const code=rel.slice(6,s);if(code===LANG) out.push(layer?`Y\t${folder}\t${layer.id}\tcurrentlang/${rel.slice(s+1)}\t${sha16(abs,fs.statSync(abs))}`:`L\t${folder}\tcurrentlang/${rel.slice(s+1)}\t${sha16(abs,fs.statSync(abs))}`);continue;}
    if((inPacks||inLocal)&&ext==='.pak'){if(inLocal&&!rel.slice(6).startsWith(LANG)) continue;for(const [n] of pakIndex(abs)) out.push(Tp(n.toLowerCase().replace(/\\/g,'/')));continue;}
    out.push(layer?`Y\t${folder}\t${layer.id}\t${rel}\t${sha16(abs,fs.statSync(abs))}`:`L\t${folder}\t${rel}\t${sha16(abs,fs.statSync(abs))}`);
  }
}
fs.mkdirSync(OUT_DIR+'/base',{recursive:true});
for(const w of patchTargets){const r=bases[w.toLowerCase()];if(!r)continue;const b=fs.readFileSync(r[0]);fs.writeFileSync(OUT_DIR+'/base/'+w.toLowerCase().replace(/\//g,'__'),b.subarray(r[1],r[1]+r[2]));}
fs.writeFileSync(CACHEF,JSON.stringify(cache));
fs.writeFileSync(OUT_DIR+'/in.tsv',out.join('\n')+'\n');
console.log(out.length,'lines');
