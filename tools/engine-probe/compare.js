// The engine's answer (probe.exe output) against tools/check-compat.js --json, state by state: pairs that say "use only one", the gameplay files, the shared values.
//   node tools/engine-probe/compare.js <probe output> <check-compat --json output>     exit 1 when they differ
const fs=require("fs");
const tool=JSON.parse(fs.readFileSync(process.argv[3]||"/tmp/engine-probe/tool.json","utf8")).rulesets[0].states;
const probe={};let cur;
for(const l of fs.readFileSync(process.argv[2]||"/tmp/engine-probe/out.txt","utf8").replace(/\r/g,"").split("\n")){const f=l.split("\t");
 if(f[0]==="SEL"){cur=f[1]?f[1]+":"+f[2]:"";probe[cur]={pairs:[],files:[],vals:new Set()};}
 else if(f[0]==="PAIR")probe[cur].pairs.push([f[1],f[2],+f[4].split("=")[1],+f[6].split("=")[1]].join("|")); // a b gameplay problem
 else if(f[0]==="FILE"&&f[1]==="2")probe[cur].files.push(f[2]+"|"+f[4]);
 else if(f[0]==="VALK")probe[cur].vals.add([f[1],f[2],f[3],f[4]].join("|"));}
let bad=0;
for(const s of tool){const p=probe[s.sel];if(!p){console.log("no probe state",s.sel);bad++;continue;}
 const tp=s.hard.map(h=>[h.a,h.b,h.gameplay,h.problem?1:0].join("|")).sort(), pp=p.pairs.filter(x=>+x.split("|")[2]>0).sort();
 const tv=new Set(s.values.flatMap(v=>v.values.map(x=>[v.used,v.lost,x.file,x.label].join("|")))), pv=p.vals;
 const tf=s.files.map(f=>f.path+"|"+f.owners.join(",")+",").sort(), pf=p.files.map(x=>x.replace(/\|used=[^|]*\|?/,"|")).sort();
 const d1=tp.join()===pp.join(), d2=tv.size===pv.size&&[...tv].every(x=>pv.has(x));
 const pfo=p.files.map(x=>x.split("|")[0]).sort(), tfo=s.files.map(f=>f.path).sort();
 const d3=pfo.join()===tfo.join();
 if(!(d1&&d2&&d3)){bad++;console.log("DIFF",s.sel||"(none)","pairs",d1,"values",d2,"files",d3,"tool vals",tv.size,"probe vals",pv.size);
   if(!d1)console.log("  tool",tp.join(";").slice(0,300),"\n  probe",pp.join(";").slice(0,300));
   if(!d2){const a=[...tv].filter(x=>!pv.has(x)),b=[...pv].filter(x=>!tv.has(x));console.log("  only tool",a.slice(0,3),"only probe",b.slice(0,3));}}
 else console.log("same",s.sel||"(none)","gameplay pairs",tp.length,"files",tfo.length,"values",tv.size);}
console.log(bad?"DIFFERENCES "+bad:"tool and engine probe agree on all "+tool.length+" states");process.exitCode=bad?1:0;
