/**
 * Visages brûlés : la lumière d'appoint suit la caméra ; quand la caméra recule ou vise loin, elle peut tomber sur un visage du premier plan.
 *   npx tsx scripts/controle-lumiere.ts <id> [pas en secondes, 0.2]
 * Le moteur la plafonne depuis le 23 décembre 2026 (atelier/Scene.tsx, `plafond`). Ce contrôle dit quels plans dépassaient, donc
 * lesquels sont brûlés dans une vidéo rendue AVANT, et lesquels ont un héros sans corps d'acteur (chat, objet : `sujets`) trop près de la lumière.
 */
import "./physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import { decouper, planCourant, tempsMot } from "../video/histoire/blocs/decoupage";
import { plansDe } from "../video/histoire/blocs/plans-registre";
import { teteVisible } from "../video/histoire/blocs/conte/atelier/Scene";
import { preparer } from "./physique/mondes";

const [, , id, pas = "0.2"] = process.argv;
const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), minutage = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
const RATIO = recit.format === "longue" ? 16 / 9 : 9 / 16;
(async () => {
  const d = await preparer(recit.mise_en_scene, recit, minutage), plans = decouper(recit, minutage, plansDe(recit.mise_en_scene, recit.episode ?? recit.id) as any[]) as any[];
  const { DEF } = await import(path.resolve("video/histoire/blocs/conte", recit.mise_en_scene, "def.ts"));
  const R = new Map<string, { a: number; b: number; f: number; qui: string }>();
  for (let T = 0; T < minutage.duree; T += Number(pas)) {
    const pl = planCourant(plans, T), a = pl.debut, dd = pl.fin - a;
    const e = pl.def.etat({ p: (T - a) / dd, t: T - a, d: dd, T, frame: Math.round(T * 30), mot: (k: number) => tempsMot(recit, minutage, pl.def.scene, k) - a, data: d });
    const c = e.cam.pos, l = e.cam.look, lu = DEF.lumiere(d, T, DEF.lieu(d, T));
    if (!lu.appoint) continue;
    const ap = [c[0] + (l[0] - c[0]) * 0.2 + 0.7, c[1] + (l[1] - 0.4 - c[1]) * 0.2 + 0.8, c[2] + (l[2] - c[2]) * 0.2], da = Math.hypot(ap[0] - l[0], ap[1] - l[1] + 0.4, ap[2] - l[2]);
    const i = lu.appoint[1] * Math.min(1.5 * da * da, 150), note = (q: number, qui: string) => {
      const f = i / (3.2 * Math.max(0.25, q) ** 2); if (f <= 1) return;
      const k = String(pl.def.id), r = R.get(k); if (!r) R.set(k, { a: T, b: T, f, qui }); else { r.b = T; if (f > r.f) { r.f = f; r.qui = qui; } }
    };
    for (const x of DEF.acteurs(d, T) as any[]) { if (x.figurant && Math.hypot(x.p[0] - c[0], x.p[2] - c[2]) < 1.8) continue; const m = x.sq.tete.elements, h = 0.4 * (x.ech ?? 1); if (!teteVisible(c, l, e.cam.fov ?? 45, [m[12], m[13] + h, m[14]], RATIO)) continue; note(Math.hypot(ap[0] - m[12], ap[1] - m[13] - h, ap[2] - m[14]) - h, x.id); }
    for (const s of DEF.sujets?.(d, T) ?? []) { const b = s.boites[0]; if (b && teteVisible(c, l, e.cam.fov ?? 45, b.c, RATIO)) note(Math.hypot(...[0, 1, 2].map((k) => Math.max(0, Math.abs(ap[k] - b.c[k]) - b.h[k]))), `${s.id} (sujet, non plafonné)`); }
  }
  console.log(`${id} : ${R.size} plan(s) où l'appoint dépassait${[...R].map(([k, r]) => `\n   ${k}  ${r.a.toFixed(1)}–${r.b.toFixed(1)} s  × ${r.f.toFixed(1)}  ${r.qui}`).join("")}`);
})();
