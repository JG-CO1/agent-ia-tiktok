/** Programme de scripts/controle-cadrage.ts (voir son en-tête). */
import "./physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import { decouper, dureeBlocs, planCourant, tempsMot } from "../video/histoire/blocs/decoupage";
import { plansDe } from "../video/histoire/blocs/plans-registre";
import { CADRAGES } from "../video/histoire/blocs/cadrages";
import { retour } from "../video/histoire/blocs/cadrage";
import type { Boite } from "../video/histoire/blocs/conte/physique/corps";
import { mondeDe, preparer } from "./physique/mondes";
import { cadre, centre, dedans, depasse, presents, regle, visibles, zoneSure, type Cadre, type Cam, type V3 } from "./cadrage/geo";

const args = process.argv.slice(2), opt = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined), id = args[0];
if (!id || id.startsWith("--")) throw new Error("Usage : tsx scripts/controle-cadrage.ts <id> [--debut s] [--fin s] [--tout] [--json f]");
const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), minutage = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
const LONG = recit.format === "longue", ASPECT = LONG ? 16 / 9 : 9 / 16;
const Z = zoneSure(LONG);
const PAS = 0.1, DUREE = 0.5;

type Vu = { id: string; tout: Cadre; tete: Cadre; parle: boolean; bassin: boolean; boites: Boite[]; aire: number };
type Releve = { T: number; cam: Cam; gens: Vu[]; cle?: Vu; genre: "entier" | "coupé" | "gros plan" | "sans personnage" };

(async () => {
  const nom = recit.mise_en_scene as string, d = await preparer(nom, recit, minutage), { DEF } = await import(path.resolve("video/histoire/blocs/conte", nom, "def.ts")), M = await mondeDe(nom, d);
  const RG = CADRAGES[recit.episode ?? recit.id], bruts = decouper(recit, minutage, plansDe(nom, recit.episode ?? recit.id) as any[]) as any[];
  // un cadrage serré qui revient en fin de plan (réglage `gros`) est un plan à part
  const plans = bruts.flatMap((p) => { const r = p.debut + retour(RG?.[p.def.id], Math.max(0.2, p.fin - p.debut)); return r < p.fin ? [{ ...p, vrai: p, fin: r }, { ...p, vrai: p, debut: r, def: { ...p.def, id: `${p.def.id}+` } }] : [{ ...p, vrai: p }]; });
  const fin = Math.min(dureeBlocs(minutage), Number(opt("--fin") ?? 1e9)), deb = Number(opt("--debut") ?? 0);
  const R = new Map<any, Releve[]>(), parole = new Map<string, number>();
  for (let T = deb; T < fin; T += PAS) {
    const pl = planCourant(plans, T) as any, V = pl.vrai, dd = Math.max(0.2, V.fin - V.debut);
    const cam = V.def.etat({ p: Math.min(1, (T - V.debut) / dd), t: T - V.debut, d: dd, T, frame: Math.round(T * 30), mot: (k: number) => tempsMot(recit, minutage, V.def.scene, k) - V.debut, data: d }).cam as Cam;
    const gens: Vu[] = []; let S: Boite[] | undefined;
    for (const a of presents(DEF, d, T)) {
      if (a.parle) parole.set(a.id, T);
      const c = a.corps, P = Object.keys(c), n = P.filter((p) => dedans(centre(cam, c[p], ASPECT))).length;
      if (n < 2 && !dedans(centre(cam, c.tete, ASPECT))) continue;
      if (Math.hypot(...([0, 1, 2].map((i) => a.p[i] - cam.pos[i]) as V3)) > (LONG ? 60 : 40)) continue;
      S ??= (M?.solides(T) ?? []).filter((s) => Math.hypot(...([0, 1, 2].map((i) => s.c[i] - cam.pos[i]) as V3)) - Math.hypot(...s.h) < 30);
      const tete = cadre(cam, [c.tete], ASPECT), vis = visibles(cam.pos, P.map((p) => c[p]), c.tete, S);
      gens.push({ id: a.id, tout: cadre(cam, vis, ASPECT), tete, parle: T - (parole.get(a.id) ?? -9) < 0.35, bassin: dedans(centre(cam, c.bassin, ASPECT)), boites: vis, aire: tete.y1 - tete.y0 });
    }
    // une foule qui murmure (6 personnes ou plus, 3 bouches ou plus) : personne n'y « parle » pour de bon, sauf la plus grande tête entière ; les bords de la foule peuvent sortir du cadre
    if (gens.length >= 6 && gens.filter((g) => g.parle).length >= 3) { const chef = gens.filter((g) => g.parle && depasse(g.tete) <= 0).sort((x, y) => y.aire - x.aire)[0]; for (const g of gens) if (g !== chef) g.parle = false; }
    // personnage principal : celui qui parle, sinon la plus grande tête visible
    const cle = [...gens].filter((g) => depasse(g.tete) < 0.5).sort((x, y) => Number(y.parle) - Number(x.parle) || y.aire - x.aire)[0];
    const genre = !cle ? "sans personnage" : depasse(cle.tout) <= 0 ? "entier" : cle.bassin ? "coupé" : "gros plan";
    (R.get(pl) ?? R.set(pl, []).get(pl)!).push({ T, cam, gens, cle, genre });
  }
  const s = (x: number) => x.toFixed(1), n1 = (v: number[]) => `[${v.map((x) => +x.toFixed(2)).join(", ")}]`;
  const lignes: Array<{ plan: string; scene: number; debut: number; fin: number; genre: string; gravite: string; quoi: string[]; tous?: string; principal?: string }> = [];
  for (const [pl, L] of R) {
    const compte = (g: string) => L.filter((r) => r.genre === g).length, genre = (["entier", "coupé", "gros plan", "sans personnage"] as const).reduce((a, b) => (compte(b) > compte(a) ? b : a));
    const quoi: string[] = []; let g = "", rang = 0;
    const note = (r: number, t: string) => { quoi.push(t); if (r > rang) { rang = r; g = ["", "léger", "moyen", "grave"][r]; } };
    const ids = [...new Set(L.flatMap((r) => r.gens.map((x) => x.id)))];
    /** plus longue durée d'affilée où le test est vrai */
    const suite = (id: string, t: (v: Vu) => boolean) => { let m = 0, c = 0; for (const r of L) { const v = r.gens.find((x) => x.id === id); c = v && t(v) ? c + PAS : 0; m = Math.max(m, c); } return m; };
    for (const i of ids) {
      const v = suite(i, (x) => x.parle && depasse(x.tete) > 0), c = suite(i, (x) => depasse(x.tout) > 0), h = suite(i, (x) => depasse(x.tout, Z) > 0);
      if (v > DUREE) note(3, `visage de ${i} coupé pendant qu'il parle (${s(v)} s)`);
      else if (c > DUREE && genre !== "gros plan") {
        const x = L.flatMap((r) => r.gens.filter((y) => y.id === i && depasse(y.tout) > 0))[0].tout, b = x.derriere ? "trop près" : [x.y0 < 0 && "haut", x.y1 > 1 && "bas", x.x0 < 0 && "gauche", x.x1 > 1 && "droite"].filter(Boolean).join(" et ");
        note(2, `${i} coupé (${b}, ${s(c)} s)`);
      } else if (h > DUREE && genre !== "gros plan") note(1, `${i} hors zone sûre (${s(h)} s)`);
    }
    const dur = pl.fin - pl.debut, voisins = plans.filter((q) => q.def.scene === pl.def.scene);
    if (genre === "gros plan" && dur > 1.55) note(2, `gros plan de ${s(dur)} s (1,5 au plus)`);
    if (genre === "gros plan" && voisins.length === 1) note(2, "gros plan seul dans sa scène");
    const l: (typeof lignes)[number] = { plan: pl.def.id, scene: pl.def.scene, debut: +pl.debut.toFixed(2), fin: +pl.fin.toFixed(2), genre, gravite: g, quoi };
    if (rang >= 1) {
      const texte = (f: (r: Releve) => Boite[]) => {
        const P = [L[Math.min(1, L.length - 1)], L[Math.floor(L.length / 2)], L[L.length - 1]].map((r) => ({ r, B: f(r) })).filter((x) => x.B.length).map((x) => ({ r: x.r, q: regle(x.r.cam, x.B, ASPECT, Z) }));
        if (!P.length) return undefined;
        const m = P.reduce((a, b) => (b.q.fov > a.q.fov ? b : a)), k = Math.tan((m.q.fov * Math.PI) / 360) / Math.tan((55 * Math.PI) / 360);
        return `à ${s(m.r.T)} s fov ${m.r.cam.fov.toFixed(0)}→${m.q.fov.toFixed(0)}, look ${n1(m.r.cam.look)}→${n1(m.q.look)}${m.q.fov > 62 ? ` (trop large : reculer la caméra ×${k.toFixed(1)} et fov 55)` : ""}`;
      };
      l.tous = texte((r) => r.gens.flatMap((x) => x.boites)); l.principal = texte((r) => r.cle?.boites ?? []);
    }
    lignes.push(l);
  }
  lignes.sort((a, b) => a.debut - b.debut);
  const avec = lignes.filter((l) => l.genre !== "sans personnage"), nb = (g: string) => avec.filter((l) => l.genre === g).length, gr = (g: string) => lignes.filter((l) => l.gravite === g).length;
  const entiers = nb("entier"), gros = nb("gros plan"), coupes = nb("coupé"), ok = gr("grave") === 0 && entiers >= (avec.length * 2) / 3 - 1e-9 && gros <= avec.length / 4 + 1e-9;
  const bilan = { id, plans: lignes.length, avec_personnage: avec.length, entiers, coupes, gros_plans: gros, graves: gr("grave"), moyennes: gr("moyen"), legeres: gr("léger"), objectif_atteint: ok };
  if (!opt("--debut") && !opt("--fin")) fs.writeFileSync(opt("--json") ?? path.join("histoires/sorties", id, "cadrage.json"), JSON.stringify({ ...bilan, lignes }, null, 1));
  console.log(`${id} (${nom}) : ${lignes.length} plans dont ${avec.length} avec personnage : ${entiers} entiers (${Math.round((100 * entiers) / Math.max(1, avec.length))} %, il en faut 67), ${coupes} coupés, ${gros} gros plans (${Math.round((100 * gros) / Math.max(1, avec.length))} %, 25 au plus) ; ${bilan.graves} grave(s), ${bilan.moyennes} moyenne(s), ${bilan.legeres} légère(s) → ${ok ? "OBJECTIF ATTEINT" : "À REPRENDRE"}`);
  for (const l of lignes) if (l.gravite === "grave" || l.gravite === "moyen" || l.genre === "coupé" || args.includes("--tout")) {
    console.log(`${(l.gravite || "ok").padEnd(6)} s${l.scene} ${l.plan} ${l.debut}–${l.fin} s [${l.genre}] ${l.quoi.join(" ; ")}`);
    if (l.tous) console.log(`         tous : ${l.tous}`);
    if (l.principal && l.principal !== l.tous) console.log(`         principal : ${l.principal}`);
  }
  if (bilan.graves) process.exitCode = 1;
})();
