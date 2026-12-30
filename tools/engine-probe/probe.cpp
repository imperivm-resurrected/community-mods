// Offline probe of the engine's Content-screen clash analysis, one run per ruleset selection (none, then every ruleset of every pack).
// Reads the TSV made by gen.js. It runs the engine's own ClashAnalyze / CanonicalOrder / RootGlobalFiles / PatchXmlResolve, and replays the
// glue of mods_order.cpp (ClashModOf, ResolvePatchedValues, RootIgnoredOf) and mods_manifest.cpp (what a ruleset layer adds to a pack).
#include <algorithm>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <map>
#include <set>
#include <sstream>
#include <string>
#include <vector>

#include "mods/modclash.h"
#include "mods/modorder.h"
#include "mods/patchxml.h"
#include "mods/rootrules.h"

using namespace mods_impl;

static std::string ReadAll(const std::string &p)
{
	std::ifstream f(p, std::ios::binary);
	std::stringstream ss;
	ss << f.rdbuf();
	return ss.str();
}
static std::vector<std::string> Split(const std::string &s)
{
	std::vector<std::string> out;
	std::string cur;
	for (char c : s) {
		if (c == '\t') { out.push_back(cur); cur.clear(); }
		else cur += c;
	}
	out.push_back(cur);
	return out;
}
static uint64_t Hex(const std::string &h) { return h.empty() || h == "-" ? 0 : std::stoull(h, nullptr, 16); }
static bool EndsWith(const std::string &t, const char *e)
{
	const size_t n = strlen(e);
	return t.size() > n && t.compare(t.size() - n, n, e) == 0;
}
static std::string BaseFile(const std::string &dir, const std::string &s) { std::string o; for (char c : s) { if (c == '/') o += "__"; else o += c; } return dir + "/" + o; }

struct Layer {
	std::vector<std::string> paths, loose;          // paths of the layer (paks' members are paths, not loose)
	std::map<std::string, uint64_t> hash;
	std::vector<std::pair<std::string, std::string>> patches; // target, file
};
struct Pack {
	std::string folder, id;
	std::vector<std::string> above, below, needs, declares;
	std::vector<std::string> loose, paths;
	std::map<std::string, uint64_t> hash;
	std::vector<std::pair<std::string, std::string>> patches;
	std::map<std::string, Layer> layers;
};

int main(int argc, char **argv)
{
	const std::string dir = argc > 1 ? argv[1] : "/tmp/engine-probe";
	GameFileSet game;
	std::map<std::string, Pack> packs;
	std::vector<std::string> folders;
	std::ifstream in(dir + "/in.tsv");
	for (std::string line; std::getline(in, line);) {
		const std::vector<std::string> f = Split(line);
		if (f[0] == "G") game.insert(RootGamePath(f[1]));
		else if (f[0] == "P") {
			Pack &p = packs[f[1]];
			p.folder = f[1];
			p.id = f[2];
			folders.push_back(f[1]);
			auto list = [&](const std::string &s, std::vector<std::string> &out) { std::stringstream ss(s); for (std::string x; std::getline(ss, x, ',');) if (!x.empty()) out.push_back(x); };
			list(f[3], p.needs);   // requires
			list(f[4], p.above);   // loadAfter
			list(f[5], p.below);   // loadBefore
			for (auto *l : {&p.needs, &p.above, &p.below}) p.declares.insert(p.declares.end(), l->begin(), l->end());
			p.above.insert(p.above.begin(), p.needs.begin(), p.needs.end());
		}
		else if (f[0] == "L") { packs[f[1]].loose.push_back(f[2]); packs[f[1]].paths.push_back(f[2]); packs[f[1]].hash[f[2]] = Hex(f[3]); }
		else if (f[0] == "Lp") packs[f[1]].paths.push_back(f[2]);
		else if (f[0] == "V") packs[f[1]].patches.push_back({f[2], f[3]});
		else if (f[0] == "Y") { Layer &l = packs[f[1]].layers[f[2]]; l.loose.push_back(f[3]); l.paths.push_back(f[3]); l.hash[f[3]] = Hex(f[4]); }
		else if (f[0] == "Yp") packs[f[1]].layers[f[2]].paths.push_back(f[3]);
		else if (f[0] == "W") packs[f[1]].layers[f[2]].patches.push_back({f[3], f[4]});
		else if (f[0] == "Yo") packs[f[1]].layers[f[2]];
	}
	std::vector<OrderItem> items;
	for (const std::string &fo : folders) {
		OrderItem it;
		it.folder = fo;
		it.id = packs[fo].id;
		it.kind = 2;
		it.needs = packs[fo].needs;
		it.above = packs[fo].above;
		it.below = packs[fo].below;
		it.author = packs[fo].above;
		it.author.insert(it.author.end(), packs[fo].below.begin(), packs[fo].below.end());
		items.push_back(it);
	}
	const std::vector<std::string> order = CanonicalOrder(items);
	printf("# order: ");
	for (const std::string &fo : order) printf("%s ", fo.c_str());
	printf("\n");

	std::vector<std::pair<std::string, std::string>> selections{{"", ""}};
	for (const std::string &fo : folders) for (const auto &l : packs[fo].layers) selections.push_back({fo, l.first});

	for (const auto &sel : selections) {
		printf("SEL\t%s\t%s\n", sel.first.c_str(), sel.second.c_str());
		std::vector<ClashMod> mods;
		for (const std::string &fo : order) {
			Pack &p = packs[fo];
			const bool own = fo == sel.first;
			const Layer *layer = own ? &p.layers[sel.second] : nullptr;
			// RootIgnoredOf: all the root's global files unless the ruleset in use is this pack's own
			std::vector<std::string> paths = p.loose;
			std::sort(paths.begin(), paths.end());
			paths.erase(std::unique(paths.begin(), paths.end()), paths.end());
			const std::vector<std::string> ignored = own ? std::vector<std::string>() : RootGlobalFiles(paths, game);
			ClashMod c;
			c.folder = fo;
			c.id = p.id;
			auto gone = [&](const std::string &f) { return std::binary_search(ignored.begin(), ignored.end(), f); };
			for (const std::string &x : p.paths) if (!gone(x)) c.paths.push_back(x);
			for (const std::string &x : p.loose) if (!gone(x)) c.loose.push_back(x);
			for (const std::string &x : c.loose) { auto h = p.hash.find(x); if (h != p.hash.end()) c.hash[x] = h->second; }
			if (layer) {
				for (const std::string &x : layer->paths) c.paths.push_back(x);
				for (const std::string &x : layer->loose) c.loose.push_back(x);
				std::sort(c.paths.begin(), c.paths.end()); c.paths.erase(std::unique(c.paths.begin(), c.paths.end()), c.paths.end());
				std::sort(c.loose.begin(), c.loose.end()); c.loose.erase(std::unique(c.loose.begin(), c.loose.end()), c.loose.end());
				for (const std::string &x : layer->loose) { auto h = layer->hash.find(x); if (h != layer->hash.end() && h->second) c.hash[x] = h->second; else c.hash.erase(x); }
			}
			c.declares = p.declares;
			for (const auto &pf : p.patches) for (PatchedValue &v : PatchValues(pf.first, ReadAll(pf.second))) c.values.push_back(std::move(v));
			if (layer) for (const auto &pf : layer->patches) for (PatchedValue &v : PatchValues(pf.first, ReadAll(pf.second))) c.values.push_back(std::move(v));
			mods.push_back(std::move(c));
		}
		// ResolvePatchedValues: for an .xml that two packs set values in, the patches resolved against the game's file, last pack first
		std::map<std::string, int> setters;
		for (const ClashMod &m : mods) {
			std::set<std::string> files;
			for (const PatchedValue &v : m.values) if (EndsWith(v.file, ".xml")) files.insert(v.file);
			for (const std::string &f : files) setters[f]++;
		}
		std::map<std::string, int> rootPatchers;                       // ModsReadPatchedFiles: the game's file is read only if two ROOTS patch it
		for (const auto &pk : packs) { std::set<std::string> t; for (const auto &pf : pk.second.patches) t.insert(pf.first); for (const std::string &x : t) rootPatchers[x]++; }
		for (const auto &kv : setters) {
			if (kv.second < 2 || rootPatchers[kv.first] < 2) continue;
			std::vector<std::string> ps;
			std::vector<size_t> owners;
			for (size_t i = mods.size(); i-- > 0;) {
				Pack &p = packs[mods[i].folder];
				const bool own = mods[i].folder == sel.first;
				std::string text;
				bool have = false;
				if (own) for (const auto &pf : p.layers[sel.second].patches) if (pf.first == kv.first) { text = ReadAll(pf.second); have = true; }
				if (!have) for (const auto &pf : p.patches) if (pf.first == kv.first) { text = ReadAll(pf.second); have = true; }
				if (!have) continue;
				ps.push_back(text);
				owners.push_back(i);
			}
			const std::string base = ReadAll(BaseFile(dir + "/base", kv.first));
			if (base.empty()) { fprintf(stderr, "no base for %s\n", kv.first.c_str()); continue; }
			const auto resolved = PatchXmlResolve(kv.first, base, {}, ps);
			if (resolved.size() != owners.size()) { fprintf(stderr, "resolve size mismatch %s\n", kv.first.c_str()); continue; }
			for (size_t k = 0; k < owners.size(); k++) {
				auto &values = mods[owners[k]].values;
				values.erase(std::remove_if(values.begin(), values.end(), [&](const PatchedValue &v) { return v.file == kv.first; }), values.end());
				values.insert(values.end(), resolved[k].begin(), resolved[k].end());
			}
		}
		const ClashReport rep = ClashAnalyze(mods, {}, {});
		for (const ClashPair &c : rep.pairs) printf("PAIR\t%s\t%s\tfiles=%d\tgameplay=%d\tcontent=%d\tproblem=%d\n", c.a.c_str(), c.b.c_str(), c.files, c.gameplay, c.content, c.problem ? 1 : 0);
		for (const ClashFile &f : rep.files) {
			printf("FILE\t%d\t%s\tused=%s\t", f.kind, f.path.c_str(), f.used.c_str());
			for (const std::string &x : f.folders) printf("%s,", x.c_str());
			printf("\n");
		}
		for (const ValueClash &v : rep.values) {
			printf("VAL\t%s\t%s\t%zu\n", v.used.c_str(), v.lost.c_str(), v.values.size());
			for (const PatchedValue &pv : v.values) printf("VALK\t%s\t%s\t%s\t%s\n", v.used.c_str(), v.lost.c_str(), pv.file.c_str(), pv.label.c_str());
		}
	}
	return 0;
}
