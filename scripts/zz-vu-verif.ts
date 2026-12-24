import "/home/user/agent-ia-tiktok/scripts/physique/faux-dom";
import fs from "node:fs";
import * as THREE from "three";
const R = "/home/user/agent-ia-tiktok/";
(async () => {
  const { preparer } = await import(R + "scripts/physique/mondes"); const { decouper, tempsMot, planCourant } = await import(R + "video/histoire/blocs/decoupage"); const { plansDe } = await import(R + "video/histoire/blocs/plans-registre");
  const h: any = await import(R + "video/histoire/blocs/conte/vu/histoire"), V: any = await import(R + "video/histoire/blocs/conte/vu/vus"), A: any = await import(R + "video/histoire/blocs/conte/vu/acteurs");
  const recit = JSON.parse(fs.readFileSync(R + "histoires/recits/regle-vu.json", "utf8")), m = JSON.parse(fs.readFileSync(R + "histoires/sorties/regle-vu/minutage.json", "utf8"));
  const d: any = await preparer("vu", recit, m), plans: any[] = decouper(recit, m, (await plansDe("vu", "regle-vu")) as any) as any, fin = Math.round(m.duree * 30);
  const e = h.E(d); let mauvais = 0, prem = -1; const cpt: Record<string, string> = {};
  for (let f = 0; f < fin; f++) {
    const T = f / 30, pl = planCourant(plans, T) as any; const nom = h.H.seg(d, T);
    const a = pl.debut, b = pl.fin, dd = b - a, E = pl.def.etat({ p: (T - a) / dd, t: T - a, d: dd, T, frame: f, mot: (k: number) => tempsMot(recit, m, pl.def.scene, k) - a, data: d });
    const L = V.vus(d, T, { tete: (id: string, x: number) => A.teteDe(d, id, x), cam: E.cam.pos });
    if (T < e.e0) { if (L.some((v: any) => v.ferme !== 0 || (v.lampion ?? 0) !== 0)) mauvais++; } else if (prem < 0 && L.some((v: any) => v.ferme > 0)) prem = T;
    const cam = new THREE.PerspectiveCamera(E.cam.fov, 9 / 16, 0.1, 950); cam.position.set(...(E.cam.pos as [number, number, number])); cam.lookAt(...(E.cam.look as [number, number, number])); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    if (["fil", "midis", "grille", "effet", "points", "longtemps"].includes(nom)) { let dans = 0, y0 = 1, y1 = 0; for (const v of L) { const q = new THREE.Vector3(...(v.p as [number, number, number])), dist = q.distanceTo(cam.position), r = 0.36 * v.e / dist / 2 / Math.tan(E.cam.fov * Math.PI / 360); q.project(cam); const x = 0.5 + q.x / 2, y = 0.5 - q.y / 2; if (x - r * 16 / 9 > 0 && x + r * 16 / 9 < 1 && y - r > 0 && y + r < 1) dans++; y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
      cpt[nom] = (cpt[nom] ? cpt[nom] + " " : "") + (f % 6 === 0 ? `${dans}/${L.length}(${Math.round(y0 * 100)}-${Math.round(y1 * 100)})${L.filter((v: any) => v.lampion > 0.5).length}` : ""); }
  }
  console.log("paupières fermées avant l'effet (images) :", mauvais, "; effet e0", e.e0.toFixed(2), "première fermeture", prem.toFixed(2), "e1", e.e1.toFixed(2));
  for (const k in cpt) console.log(k, cpt[k].replace(/ +/g, " "));
  
})();
