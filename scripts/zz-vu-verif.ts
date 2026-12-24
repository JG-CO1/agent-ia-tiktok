import "/home/user/agent-ia-tiktok/scripts/physique/faux-dom";
import fs from "node:fs";
import * as THREE from "three";
const R = "/home/user/agent-ia-tiktok/";
(async () => {
  const { preparer } = await import(R + "scripts/physique/mondes"); const { decouper, tempsMot, planCourant } = await import(R + "video/histoire/blocs/decoupage"); const { plansDe } = await import(R + "video/histoire/blocs/plans-registre");
  const h: any = await import(R + "video/histoire/blocs/conte/vu/histoire"), V: any = await import(R + "video/histoire/blocs/conte/vu/vus"), A: any = await import(R + "video/histoire/blocs/conte/vu/acteurs");
  const recit = JSON.parse(fs.readFileSync(R + "histoires/recits/regle-vu.json", "utf8")), m = JSON.parse(fs.readFileSync(R + "histoires/sorties/regle-vu/minutage.json", "utf8"));
  const d: any = await preparer("vu", recit, m), plans: any[] = decouper(recit, m, (await plansDe("vu", "regle-vu")) as any) as any, fin = Math.round(m.duree * 30);
  const e = h.E(d); const dev: Record<string, [number, number, string]> = {}; let mauvais = 0, prem = -1; const cpt: Record<string, string> = {};
  for (let f = 0; f < fin; f++) {
    const T = f / 30, pl = planCourant(plans, T) as any; const nom = h.H.seg(d, T);
    const a = pl.debut, b = pl.fin, dd = b - a, E = pl.def.etat({ p: (T - a) / dd, t: T - a, d: dd, T, frame: f, mot: (k: number) => tempsMot(recit, m, pl.def.scene, k) - a, data: d });
    const L = V.vus(d, T, { tete: (id: string, x: number) => A.teteDe(d, id, x), cam: E.cam.pos });
    if (T < e.e0) { if (L.some((v: any) => v.ferme !== 0 || (v.lampion ?? 0) !== 0)) mauvais++; } else if (prem < 0 && L.some((v: any) => v.ferme > 0)) prem = T;
    const cam = new THREE.PerspectiveCamera(E.cam.fov, 9 / 16, 0.1, 950); cam.position.set(...(E.cam.pos as [number, number, number])); cam.lookAt(...(E.cam.look as [number, number, number])); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    for (const ac of A.acteurs(d, T)) { if (ac.figurant || !A.teteDe(d, ac.id, T)) continue; const hq = new THREE.Vector3(...(A.teteDe(d, ac.id, T) as [number, number, number])), hd = hq.distanceTo(cam.position), K = 1 / 2 / Math.tan(E.cam.fov * Math.PI / 360), hr = 0.36 * ac.ech / hd * K, hp = hq.clone().project(cam); if (Math.abs(hp.x) > 1 || Math.abs(hp.y) > 1) continue;
      for (const v of L) { const q = new THREE.Vector3(...(v.p as [number, number, number])), dist = q.distanceTo(cam.position); if (dist > hd) continue; const r = 0.35 * (v.lampion > 0.1 ? 1.3 : 1) * v.e / dist * K; q.project(cam); const dx = Math.abs(q.x - hp.x) / 2 * 9 / 16, dy = Math.abs(q.y - hp.y) / 2, rec = Math.max(0, r + hr - dx) * Math.max(0, r + hr - dy) > 0 ? Math.min(1, Math.max(0, r + hr - Math.max(dx, dy)) / (2 * hr)) : 0; if (rec > 0.12) { const c0 = nom + "/" + ac.id; const z = dev[c0]; if (!z) dev[c0] = [1, rec, `n°${v.i} à ${T.toFixed(1)}`]; else { z[0]++; if (rec > z[1]) { z[1] = rec; z[2] = `n°${v.i} à ${T.toFixed(1)}`; } } } } }
    if (["fil", "midis", "grille", "effet", "points", "longtemps"].includes(nom)) { let dans = 0, y0 = 1, y1 = 0; for (const v of L) { const q = new THREE.Vector3(...(v.p as [number, number, number])), dist = q.distanceTo(cam.position), r = 0.36 * v.e / dist / 2 / Math.tan(E.cam.fov * Math.PI / 360); q.project(cam); const x = 0.5 + q.x / 2, y = 0.5 - q.y / 2; if (x - r * 16 / 9 > 0 && x + r * 16 / 9 < 1 && y - r > 0 && y + r < 1) dans++; y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
      cpt[nom] = (cpt[nom] ? cpt[nom] + " " : "") + (f % 6 === 0 ? `${dans}/${L.length}(${Math.round(y0 * 100)}-${Math.round(y1 * 100)})${L.filter((v: any) => v.lampion > 0.5).length}` : ""); }
  }
  console.log("paupières fermées avant l'effet (images) :", mauvais, "; effet e0", e.e0.toFixed(2), "première fermeture", prem.toFixed(2), "e1", e.e1.toFixed(2));
  console.log("devant un visage :", JSON.stringify(dev));
  for (const k in cpt) console.log(k, cpt[k].replace(/ +/g, " "));
  
})();
