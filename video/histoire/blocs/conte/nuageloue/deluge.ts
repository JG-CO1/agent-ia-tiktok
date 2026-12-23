/** L'averse géante : grosses gouttes rondes au ralenti, couronnes d'éclaboussures, gouttelettes, flaques ; après, tout dégouline. PUR (positions). */
import { PI, alea, borne, k01, type V3 } from "../fleurs/poses";
import { E, H, LINA5, ralenti, type Donnees } from "./histoire";
export type Bille = { p: V3; s: V3 };
export type Couronne = { p: V3; r: number; h: number; ry: number };
const NG = 330, NP = 420, HAUT = 7.2, V0 = 9;
type Cam = { pos: V3; look: V3 };
/** distance d'un point au segment caméra → sujet (une goutte ne passe jamais devant le visage) */
const libre = (q: V3, cam: Cam, but: V3, r: number): boolean => { const u: V3 = [but[0] - cam.pos[0], but[1] - cam.pos[1], but[2] - cam.pos[2]], w: V3 = [q[0] - cam.pos[0], q[1] - cam.pos[1], q[2] - cam.pos[2]], k = borne((w[0] * u[0] + w[1] * u[1] + w[2] * u[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2)); return Math.hypot(w[0] - u[0] * k, w[1] - u[1] * k, w[2] - u[2] * k) > r * (0.35 + 0.65 * k) && Math.hypot(...w) > 1.05; };
const ici = (g: number): [number, number] => { const z = 3.7 - 10 * alea(g * 7 + 2) ** 1.1; return [(alea(g * 3 + 1) - 0.5) * 6.0, z]; };
export function averse(d: Donnees, T: number, cam: Cam): { grosses: Bille[]; petites: Bille[]; couronnes: Couronne[]; anneaux: Couronne[]; flaques: Couronne[] } {
  const e = E(d), p = H.seg(d, T), R = { grosses: [] as Bille[], petites: [] as Bille[], couronnes: [] as Couronne[], anneaux: [] as Couronne[], flaques: [] as Couronne[] };
  if (T < e.deluge && p[1] !== "7") return R; const tete: V3 = [LINA5[0], 1.88, LINA5[2] + 0.2];
  const s = ralenti(d, T), fin = p[1] === "7", mouille = fin ? 1 : k01(T, e.deluge + 0.35, e.deluge + 1.1);
  for (let i = 0; i < 26; i++) { const x = (alea(i * 5 + 1) - 0.5) * 6.2, z = 3.2 - 10 * alea(i * 9 + 4), r = (0.3 + 0.55 * alea(i * 3)) * mouille; if (r > 0.05) R.flaques.push({ p: [x, 0.036, z], r, h: 0.55 + 0.4 * alea(i), ry: alea(i * 2) * 3 }); }
  if (fin) { // ça s'égoutte : auvents, fanions, cheveux
    for (let i = 0; i < 46; i++) { const per = 0.9 + 0.7 * alea(i), u = ((T + alea(i * 3) * 5) % per) / per, g = Math.floor((T + alea(i * 3) * 5) / per) + i * 31, z = -1.4 - 5.2 * alea(i * 11), x = (i % 2 ? 1 : -1) * (1.5 + 1.0 * alea(g)), y = 3.0 - 9 * (u * per) ** 2 * 0.5; if (y > 0.05) R.petites.push({ p: [x, y, z], s: [0.045, 0.06, 0.045] }); }
    for (let i = 0; i < 9; i++) { const u = (T * 0.9 + i / 9) % 1, a = i * 0.72; R.petites.push({ p: [LINA5[0] + 0.36 * Math.sin(a - 2.9), 1.7 - 2.4 * u * u, LINA5[2] + 0.3 * Math.cos(a - 2.9)], s: [0.028, 0.04, 0.028] }); }
    return R;
  }
  for (let i = 0; i < NG + NP; i++) {
    const G = i < NG, r = G ? 0.085 + 0.115 * alea(i * 13 + 5) ** 1.4 : 0.022 + 0.034 * alea(i * 5), v = V0 * (G ? 1 : 0.9), per = HAUT / v + (G ? 0.12 : 0.05), t1 = -per * alea(i * 17 + 3), front = HAUT + 0.6 - 26 * s;
    for (let n = 0; n < 4; n++) { // la goutte n de la file i ; le front de l'averse tombe d'un coup, puis tout flotte au ralenti
      const t0 = t1 + n * per, u = s - t0; if (u < 0) break; const g = i * 4 + n, [x, z] = ici(g), y = HAUT - v * u; if (y < front) continue;
      const touche = Math.hypot(x - LINA5[0], z - LINA5[2]) < 0.62; if (touche && y < 2.6) continue;
      if (y > r * 0.6) { const q: V3 = [x, y, z], w = 1 + 0.09 * Math.sin(s * 34 + g * 2.1); if (libre(q, cam, tete, 0.42 + r)) (G ? R.grosses : R.petites).push({ p: q, s: [r / Math.sqrt(w), r * w, r / Math.sqrt(w)] }); continue; }
      if (!G) continue; const ti = (HAUT - r) / v, a = u - ti; if (a > 0.5 || ti + t0 < 0.27) continue; const k = borne(a / 0.36);
      if (libre([x, 0.3, z], cam, tete, 0.5)) { const hh = r * 3.1 * Math.sin(PI * Math.min(1, k * 1.02)) ** 0.8; if (k < 0.98 && hh > 0.01) R.couronnes.push({ p: [x, 0.03, z], r: r * (1.15 + 1.9 * k ** 0.6), h: hh, ry: alea(g) * 6 }); }
      R.anneaux.push({ p: [x, 0.042, z], r: r * (1.6 + 5.5 * borne(a / 0.5)), h: 1 - borne(a / 0.5), ry: 0 });
      for (let j = 0; j < 9; j++) { const an = (j / 9) * 2 * PI + alea(g), vv = 1.0 + 0.8 * alea(g + j), vy = 2.6 + 1.5 * alea(g * 3 + j), q: V3 = [x + Math.sin(an) * (r * 1.3 + vv * a), 0.05 + r * 1.4 + vy * a - 6.5 * a * a, z + Math.cos(an) * (r * 1.3 + vv * a)], b = r * (0.24 - 0.12 * alea(j + g)); if (q[1] > 0.04 && libre(q, cam, tete, 0.36)) R.petites.push({ p: q, s: [b, b, b] }); }
    }
  }
  // la grosse goutte qui s'écrase sur la tête de Lina (second cadre) : couronne d'eau autour de ses cheveux
  { const a = s - (ralenti(d, e.coup) - 0.02), top: V3 = [LINA5[0], 2.3, LINA5[2]]; if (a < 0) { const q: V3 = [top[0], top[1] + 0.2 - a * 9, top[2]]; if (q[1] < 7) R.grosses.push({ p: q, s: [0.27, 0.25, 0.27] }); } else { const k = borne(a / 0.42); if (k < 0.99) R.couronnes.push({ p: [top[0], top[1] - 0.05 - 0.12 * k, top[2]], r: 0.34 + 0.34 * k, h: 0.42 * Math.sin(PI * (0.12 + 0.86 * k)), ry: 0.4 }); for (let j = 0; j < 22; j++) { const an = (j / 22) * 2 * PI, vv = 1.3 + 0.9 * alea(j), vy = 1.6 + 1.7 * alea(j * 3), q: V3 = [top[0] + Math.sin(an) * (0.36 + vv * a), top[1] + vy * a - 6 * a * a, top[2] + Math.cos(an) * (0.36 + vv * a)], b = 0.03 + 0.045 * alea(j * 7); if (q[1] > 0.05) R.petites.push({ p: q, s: [b, b, b] }); } } }
  return R;
}
