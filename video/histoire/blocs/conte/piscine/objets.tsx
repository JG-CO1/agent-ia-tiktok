/**
 * « Dans cette piscine, le couloir 6 » (piscine) — briques de dessin : celles du monde « projection » (listes de boîtes, cylindres et plaques
 * instanciés), plus deux aides : la plaque additive tournée vers la caméra (halos, bulles, éclaboussures) et le rayon de lumière (faisceau de
 * torche, rayons sous l'eau) tourné vers la caméra autour de son axe.
 */
import * as THREE from "three";
import { Boites, Dessin, Plaques, bx, cy, fondre, liste, pq, repereEcran, type Bt, type Fam, type Liste, type Pq } from "../projection/objets";
import { tr, type V3 } from "./poses";

export { Boites, Dessin, Plaques, bx, cy, fondre, liste, pq, repereEcran, type Bt, type Fam, type Liste, type Pq };

const q20 = (x: number) => Math.round(x * 20) / 20;
/** Plaque additive face caméra (halo, bulle, gouttes) ; `brut` = intensité (arrondie au vingtième : peu de matériaux). */
export function face(L: Liste, p: V3, s: number, cam: V3, tex: THREE.Texture, brut: number, additif = true): void {
  const b = q20(brut);
  if (b <= 0.02 || s <= 0.001) return;
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  L.p.push({ m: tr(null, p, [rx, ry, 0], [s, s, 1], "YXZ"), tex, brut: b, additif, alpha: !additif });
}
/** Rayon de lumière (plaque additive allongée de `o` le long de `dir`, tournée vers la caméra autour de son axe). */
export function rayon(L: Liste, o: V3, dir: V3, long: number, larg: number, cam: V3, tex: THREE.Texture, brut: number): void {
  const b = q20(brut);
  if (b <= 0.02) return;
  const up = new THREE.Vector3(-dir[0], -dir[1], -dir[2]).normalize();
  const mid = new THREE.Vector3(o[0] + (dir[0] * long) / 2, o[1] + (dir[1] * long) / 2, o[2] + (dir[2] * long) / 2);
  const vc = new THREE.Vector3(cam[0], cam[1], cam[2]).sub(mid);
  const n = vc.sub(up.clone().multiplyScalar(vc.dot(up))).normalize();
  if (n.lengthSq() < 1e-6) return;
  const x = new THREE.Vector3().crossVectors(up, n).normalize();
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(larg), up.clone().multiplyScalar(long), n).setPosition(mid);
  L.p.push({ m, tex, brut: b, additif: true });
}
