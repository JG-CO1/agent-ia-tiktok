/**
 * « Règle n°13 » (bougies) — briques de dessin du mode cinéma : celles du monde « ombres » (listes de boîtes, cylindres et sphères
 * instanciés, un appel de dessin par famille de matériau et par forme ; plaques texturées ; ciel et environnement du monde « plage »).
 * Familles : `mat`, `lisse`, `metal` (projettent une ombre), `lum` (émissif : flammes, fenêtres), `sans` (mat sans ombre portée :
 * neige qui tombe, fumée, figurants derrière les rideaux), `pale` (translucide : verre des photophores, fumée ; opacité de la liste).
 * Ajouts : halos additifs tournés vers la caméra, flocons de neige (fonction de l'image, graine fixe).
 * Aucune horloge : chaque liste est recalculée à partir de l'image courante.
 */
import * as THREE from "three";
import { bx, cy, Dessin, fondre, liste, pq, repereEcran, sp, tube, type Bt, type Fam, type ListeO, type Pq } from "../ombres/objets";
import { alea, type V3 } from "./poses";
import { texHaloChaud } from "./toile";

export { Ciel, EnvCiel } from "../ombres/objets";
export type { SpecCiel } from "../ombres/objets";
export { bx, cy, Dessin, fondre, liste, pq, repereEcran, sp, tube };
export type { Bt, Fam, ListeO, Pq };

/** Plaque additive tournée vers la caméra (halo d'une flamme, étincelle). `f` = intensité (quantifiée au dixième). */
export function face(L: ListeO, p: V3, s: number, f: number, cam: V3, tex: THREE.Texture = texHaloChaud()): void {
  const q = Math.round(f * 10) / 10;
  if (q <= 0 || s <= 0.01) return;
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  pq(L, p, [s, s], tex, { r: [rx, ry, 0], brut: q, additif: true });
}
/** Halo posé à plat sur le sol (lumière des bougies sur la neige). */
export function tache(L: ListeO, p: V3, s: [number, number], f: number, ry = 0, tex: THREE.Texture = texHaloChaud()): void {
  const q = Math.round(f * 10) / 10;
  if (q <= 0) return;
  pq(L, p, s, tex, { r: [-Math.PI / 2, 0, ry], brut: q, additif: true });
}
/**
 * Flocons qui tombent doucement dans un volume autour de la caméra (`n` flocons, densité `k`). Positions = fonction de l'image :
 * chaque flocon a une graine, une vitesse de chute et une petite dérive ; il « boucle » dans une boîte centrée sur la caméra.
 */
export function neige(L: ListeO, cam: V3, look: V3, T: number, k = 1, n = 300): void {
  if (k <= 0.01) return;
  const dir: V3 = [look[0] - cam[0], 0, look[2] - cam[2]];
  const dl = Math.hypot(dir[0], dir[2]) || 1;
  // la boîte est poussée devant la caméra (on ne dessine pas de flocons derrière elle)
  const c: V3 = [cam[0] + (dir[0] / dl) * 9, cam[1], cam[2] + (dir[2] / dl) * 9];
  const B = 11;
  const nb = Math.round(n * Math.min(1.6, k));
  for (let i = 0; i < nb; i++) {
    const v = 0.55 + alea(i * 3.7) * 0.5;
    const ox = alea(i * 1.3) * 2 * B;
    const oz = alea(i * 2.9) * 2 * B;
    const oy = alea(i * 5.1) * 2 * B;
    const y = c[1] + B - ((((oy + T * v) % (2 * B)) + 2 * B) % (2 * B));
    const x = c[0] - B + ((((ox + 0.35 * Math.sin(T * 0.6 + i) - c[0]) % (2 * B)) + 2 * B) % (2 * B));
    const z = c[2] - B + ((((oz + 0.3 * Math.cos(T * 0.5 + i * 1.7) - c[2]) % (2 * B)) + 2 * B) % (2 * B));
    const s = 0.045 + alea(i * 7.3) * 0.05;
    sp(L, [x, y, z], [s, s, s], "#F4F8FF", "lum", undefined, null, 0.8);
  }
}
/** Une petite flamme posée en `p` (base), penchée de `ang` rad dans la direction horizontale `dir`, hauteur `h` ; `cam` pour son halo. */
export function flammeEn(L: ListeO, Lh: ListeO, p: V3, h: number, ang: number, dir: V3, T: number, g: number, cam: V3 | null, halo = 1, dore = false): void {
  if (h <= 0.01) return;
  const fl = 1 + 0.12 * Math.sin(T * 13 + g * 7) + 0.06 * Math.sin(T * 29 + g * 3);
  const hh = h * fl;
  // basculement autour de la base : axe horizontal perpendiculaire à la direction de penchée
  const dx = dir[0];
  const dz = dir[2];
  const n = Math.hypot(dx, dz) || 1;
  const ux = dx / n;
  const uz = dz / n;
  const a = ang + 0.05 * Math.sin(T * 9 + g);
  const top: V3 = [p[0] + ux * Math.sin(a) * hh, p[1] + Math.cos(a) * hh, p[2] + uz * Math.sin(a) * hh];
  const mid: V3 = [(p[0] + top[0]) / 2, (p[1] + top[1]) / 2, (p[2] + top[2]) / 2];
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(top[0] - p[0], top[1] - p[1], top[2] - p[2]).normalize());
  const e = new THREE.Euler().setFromQuaternion(q, "XYZ");
  const r: V3 = [e.x, e.y, e.z];
  const w = 0.42 * hh;
  sp(L, mid, [w, hh, w], dore ? "#FFB040" : "#FF9A2E", "lum", r, null, 2.4);
  sp(L, [p[0] + (mid[0] - p[0]) * 0.75, p[1] + (mid[1] - p[1]) * 0.75, p[2] + (mid[2] - p[2]) * 0.75], [w * 0.55, hh * 0.6, w * 0.55], "#FFF2C8", "lum", r, null, 3.4);
  if (cam && halo > 0.02) {
    // près de la caméra, le halo se réduit (jamais un voile blanc sur l'image)
    const dc = Math.hypot(cam[0] - mid[0], cam[1] - mid[1], cam[2] - mid[2]);
    const kp = Math.min(1, Math.max(0.25, (dc - 1.0) / 5));
    face(Lh, mid, 0.55 * halo * (0.85 + 0.15 * fl) * (dore ? 1.3 : 1), 0.42 * halo * kp, cam);
  }
}
