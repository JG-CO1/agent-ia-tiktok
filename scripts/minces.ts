/**
 * Boîtes très longues et très fines qui traversent le plan de la caméra : elles peuvent noircir ou pointiller des pixels au rendu.
 *   npx tsx scripts/minces.ts <id> [rapport mini, 150] [--debut s] [--fin s]
 * Trois instants par plan. Remède : tronçons courts (≤ 6 u) et épaisseur ≥ 0,05. Aucun navigateur.
 */
import "./physique/faux-dom";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { decouper, tempsMot } from "../video/histoire/blocs/decoupage";
import { plansDe } from "../video/histoire/blocs/plans-registre";
import { preparer } from "./physique/mondes";

const A = process.argv.slice(2), opt = (n: string, d: number) => { const i = A.indexOf(n); return i < 0 ? d : Number(A[i + 1]); };
const id = A[0], seuil = Number(A[1] && !A[1].startsWith("--") ? A[1] : 150), debut = opt("--debut", 0), fin = opt("--fin", 1e9);
(async () => {
  const recit = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), m = JSON.parse(fs.readFileSync(`histoires/sorties/${id}/minutage.json`, "utf8"));
  const d: any = await preparer(recit.mise_en_scene, recit, m), plans = decouper(recit, m, plansDe(recit.mise_en_scene, recit.episode ?? recit.id) as any[]) as any[];
  const { DEF } = await import(path.resolve("video/histoire/blocs/conte", recit.mise_en_scene, "def.ts")), vu = new Map<string, { t: number; plans: Set<string> }>();
  for (const pl of plans) for (const u of [0.1, 0.5, 0.9]) {
    const dd = pl.fin - pl.debut, T = pl.debut + dd * u; if (T < debut || T > fin) continue;
    const e = pl.def.etat({ p: u, t: T - pl.debut, d: dd, T, frame: Math.round(T * 30), mot: (k: number) => tempsMot(recit, m, pl.def.scene, k) - pl.debut, data: d }), ou = DEF.lieu(d, T);
    const cam = new THREE.PerspectiveCamera(e.cam.fov, 1, 0.1, 950); cam.position.set(...(e.cam.pos as [number, number, number])); cam.lookAt(...(e.cam.look as [number, number, number])); cam.updateMatrixWorld();
    for (const l of [DEF.fixe(ou, d), DEF.mobile?.(d, T, ou), DEF.effets?.(d, T, e.cam, ou)].filter(Boolean)) for (const q of l.b) {
      if (q.k === "lum") continue;
      const E = q.m.elements, s = [0, 4, 8].map((i) => Math.hypot(E[i], E[i + 1], E[i + 2])), mi = Math.min(...s), ma = Math.max(...s); if (ma / mi < seuil || mi >= 0.05) continue;
      let av = 0, ar = 0; for (let i = 0; i < 8; i++) { const z = new THREE.Vector3(i & 1 ? 0.5 : -0.5, i & 2 ? 0.5 : -0.5, i & 4 ? 0.5 : -0.5).applyMatrix4(q.m).applyMatrix4(cam.matrixWorldInverse).z; if (z < -0.1) av++; else ar++; }
      if (!av || !ar) continue; const k = `${ou} | ${q.k ?? "mat"} ${s.map((x) => +x.toFixed(3)).join(" × ")}`, v = vu.get(k) ?? { t: T, plans: new Set<string>() }; v.plans.add(pl.def.id); vu.set(k, v);
    }
  }
  for (const [k, v] of vu) console.log(`${k} | dès ${v.t.toFixed(1)} s | ${[...v.plans].slice(0, 8).join(" ")}`);
  console.log(`${id} : ${vu.size} boîte(s) trop fine(s) à couper`);
})();
