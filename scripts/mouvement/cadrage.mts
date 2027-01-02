/** CONTRÔLE DE CADRAGE (Gabriel : « les personnages doivent rentrer ENTIERS dans le cadre, gros plans 1 sur 4 au plus »).
 *   npx tsx scripts/mouvement/cadrage.ts <scènes.ts> <SCENES_X> <ORDRE_X> <durée> [tous]
 * Plan moyen : chaque personnage est entier, ou pas du tout à l'image. Gros plan : la tête de quelqu'un est entière. Sort une ligne par plan fautif. */
import * as THREE from "three";
import path from "node:path";
type V3 = [number, number, number];
const [fich, nS, nO, duree, tous] = process.argv.slice(2), M = (await import(path.resolve(fich))) as Record<string, never>, SC = M[nS] as Record<string, never>, OR = M[nO] as unknown as Array<[string, number, number]>;
const fautes = new Map<string, { a: number; b: number; n: number; tot: number; qui: Set<string>; gros: boolean }>(); let gros = 0, N = 0; const PAS = 0.1;
for (let t = 0.02; t < Number(duree); t += PAS) {
  let i = OR.length - 1; while (i > 0 && t < OR[i][1] - 1e-6) i--; const [nom, , a] = OR[i], s = SC[nom] as never as { camera: (t: number) => { pos: V3; look: V3; fov: number }; corpsA: (t: number) => number; ou: (t: number) => number; planA: (t: number) => number; PLANS: Array<{ gros?: true; large?: true }>; P: (q: string, T: number, o: string, p?: V3) => V3; K: { acteurs: string[]; cache?: (q: string, n: number) => boolean }; absent: (q: string, t: number) => boolean }, u = t - a, c = s.camera(u), T = s.corpsA(u), n = s.ou(u), ip = s.planA(u), g = !!s.PLANS[ip].gros && !s.PLANS[ip].large;
  const cam = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.1, 950); cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); N++; if (g) gros++;
  const cle = `${nom} plan ${ip + 1}`, f = fautes.get(cle) ?? { a: t, b: t, n: 0, tot: 0, qui: new Set<string>(), gros: g }; f.b = t; f.tot++; fautes.set(cle, f); let teteOk = false, mal = false;
  for (const q of s.K.acteurs) { if (s.absent(q, u) || s.K.cache?.(q, n)) continue; const v = ([["tete", [0, 2.06, 0]], ["tete", [0.19, 1.86, 0]], ["tete", [-0.19, 1.86, 0]], ["bassin", undefined], ["torse", undefined], ["piedG", undefined], ["piedD", undefined]] as Array<[string, V3?]>).map(([o, p]) => { const w = new THREE.Vector3(...s.P(q, T, o, p)), loin = w.clone().sub(cam.position).dot(new THREE.Vector3(...c.look).sub(cam.position).normalize()); w.project(cam); return loin > 0.2 && Math.abs(w.x) < 1.0 && Math.abs(w.y) < 1.0; }), tete = v[0] && v[1] && v[2], dedans = v.filter(Boolean).length; if (tete) teteOk = true; if (!g && dedans > 0 && dedans < v.length) { mal = true; f.qui.add(q); } }
  if (g && !teteOk) { mal = true; f.qui.add("aucune tête entière"); } if (mal) f.n++;
}
let ko = 0; for (const [k, f] of fautes) { const p = f.n / f.tot; if (p > 0.12) ko++; if (p > 0.12 || tous) console.log(`${p > 0.12 ? "COUPÉ" : "ok   "} ${f.a.toFixed(1)}-${f.b.toFixed(1)} s  ${k}${f.gros ? " (gros)" : ""} : ${Math.round(100 * p)} % du plan ${[...f.qui].join(", ")}`); }
console.log(`${ko} plans fautifs sur ${fautes.size} ; gros plans : ${Math.round((100 * gros) / N)} % du temps (limite 25 %)`);
