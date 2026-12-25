/** Programme de scripts/controle-chiffres.ts (voir son en-tête). */
import "./physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import { decouper, planCourant, tempsMot } from "../video/histoire/blocs/decoupage";
import { plansDe } from "../video/histoire/blocs/plans-registre";
import { chiffresDe } from "../video/histoire/blocs/conte/niveau99/objets";
import { mondeDe, preparer } from "./physique/mondes";
import { cadre, centre, coupe, dedans, presents, sub, type Cam, type V3 } from "./cadrage/geo";

const args = process.argv.slice(2), opt = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined), id = args[0];
if (!id || id.startsWith("--")) throw new Error("Usage : tsx scripts/controle-chiffres.ts <id> [--lieu l] [--tout]");
const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), minutage = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
const LONG = recit.format === "longue", A = LONG ? 16 / 9 : 9 / 16, nom = recit.mise_en_scene as string;
const Z = LONG ? { x0: 0.02, x1: 0.98, y0: 0.02, y1: 0.8 } : { x0: 0.02, x1: 0.98, y0: 0.08, y1: 0.64 };
const d = await preparer(nom, recit, minutage), { DEF } = await import(path.resolve("video/histoire/blocs/conte", nom, "def.ts")), M = await mondeDe(nom, d);
const plans = decouper(recit, minutage, plansDe(nom, recit.episode ?? recit.id) as never[]) as any[];
type Ligne = { plan: string; debut: number; id: string; quoi: Map<string, number>; n: number; min: number };
const R = new Map<string, Ligne>(); let vus = 0;
for (const pl of plans) {
  if (opt("--lieu") && pl.def.lieu !== opt("--lieu")) continue;
  for (let T = pl.debut + 0.03; T < pl.fin; T += 0.2) {
    const dd = Math.max(0.2, pl.fin - pl.debut), pc = planCourant(plans, T) as any; if (pc !== pl) continue;
    const cam = pl.def.etat({ p: Math.min(1, (T - pl.debut) / dd), t: T - pl.debut, d: dd, T, frame: Math.round(T * 30), mot: (k: number) => tempsMot(recit, minutage, pl.def.scene, k) - pl.debut, data: d }).cam as Cam;
    const ch = chiffresDe(DEF.effets(d, T, cam, DEF.lieu(d, T))); if (!ch.length) continue;
    const S = (M?.solides(T) ?? []).filter((s) => Math.max(...s.h) > 0.12), gens = presents(DEF, d, T);
    for (const c of ch) {
      const dir = sub(cam.pos, c.p), a = Math.atan2(dir[0], dir[2]), B = { c: c.p, h: [c.l / 2, c.h / 2, 0.1] as V3, ax: [[Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], [Math.sin(a), 0, Math.cos(a)]] as [V3, V3, V3] } as never;
      if (!dedans(centre(cam, B, A))) continue; vus++;
      const q = cadre(cam, [B], A), h = q.y1 - q.y0, cle = `${pl.def.id}|${c.id}`, L = R.get(cle) ?? R.set(cle, { plan: pl.def.id, debut: pl.debut, id: c.id, quoi: new Map(), n: 0, min: 9 }).get(cle)!; L.n++; L.min = Math.min(L.min, h);
      const note = (t: string) => L.quoi.set(t, (L.quoi.get(t) ?? 0) + 0.2);
      if (q.x0 < Z.x0 || q.x1 > Z.x1) note("coupé sur le côté"); if (q.y0 < Z.y0) note("trop haut"); if (q.y1 > Z.y1) note("trop bas"); if (h < 0.03) note("trop petit");
      const mur = S.find((s) => coupe(cam.pos, c.p, s)); if (mur) note(`caché par ${(mur as { nom?: string }).nom ?? "un objet"}`);
      const g = gens.find((x) => x.id !== c.id && Object.values(x.corps).some((b) => coupe(cam.pos, c.p, b))); if (g) note(`caché par ${g.id}`);
    }
  }
}
let mal = 0;
for (const L of [...R.values()].sort((a, b) => a.debut - b.debut)) { const Q = [...L.quoi].filter(([, s]) => s > 0.35); if (Q.length) mal++; if (Q.length || args.includes("--tout")) console.log(`${Q.length ? "À VOIR" : "ok    "} ${L.plan} (${L.debut.toFixed(1)} s) niveau de ${L.id} : ${Q.map(([t, s]) => `${t} ${s.toFixed(1)} s`).join(" ; ") || "entier"} · hauteur ${(100 * L.min).toFixed(1)} %`); }
console.log(`${id} : ${vus} relevés de chiffres, ${R.size} couples plan × personnage, ${mal} à voir`);
if (mal) process.exitCode = 1;
