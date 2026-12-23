/** « Compliments » — l'AVALANCHE : hauteur de la vague, pains emportés, comptoir-planche de surf, carton de Kévin qui passe. PUR. */
import { alea, borne, k01, lisse, mel, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, type ListeO } from "../atelier/dessin";
import { E, H_C, MACHINE, ZMUR, ZVITRE, type Donnees } from "./histoire";
import { pain } from "./objets";
import { COMPTOIR_C } from "./lieux";

/** avancée du courant (z du front) : la vague part du mur du fond, très vite, puis le courant se calme */
export function front(d: Donnees, T: number): number { const s = T - E(d).boum - 0.1; return s < 1.1 ? -4.4 + 9.5 * Math.max(0, s) : 6.05 + 3.4 * (s - 1.1); }
export function hautVague(d: Donnees, T: number, x: number, z: number): number {
  const F = front(d, T) + 0.45 * Math.sin(x * 1.7) + 0.25 * Math.sin(x * 4.1 + 1), b = F - z; if (b <= 0) return 0;
  const houle = k01(T, E(d).surf - 0.25, E(d).surf + 0.2);
  return 1.4 * lisse(b / 1.5) + 1.35 * Math.exp(-(((b - 1.05) / 0.85) ** 2)) * (1 - 0.7 * houle) + houle * (0.2 * Math.sin(z * 1.35 - T * 6.2 + x * 0.5) + 0.1 * Math.sin(x * 2.3 + T * 4));
}
/** Le comptoir porté par la vague : repère (milieu du dessous). */
export function planche(d: Donnees, T: number): M4 {
  const e = E(d), u = k01(T, e.saut + 0.1, e.surf), s = borne((T - e.surf) / 1.45), z = mel(0, 0.35, u) + 0.9 * s, x = mel(COMPTOIR_C[0], 0.45, u) - 0.15 * s;
  const y = u * (hautVague(d, T, x, z) + 0.1 - H_C + 0.5), v = Math.sin(T * 6.2);
  return tr(null, [x, Math.max(0, y), z], [-0.1 * u + 0.05 * u * v, 0.32 * u + 0.12 * u * Math.sin(T * 3.1), 0.09 * u * Math.sin(T * 4.4)], 1, "YXZ");
}
/** Le carton de Kévin, emporté en bas à droite de l'image. */
export function radeau(d: Donnees, T: number): { p: V3; ry: number; rz: number } {
  const e = E(d), s = borne((T - e.surf) / 1.45, -0.4, 1.2), x = mel(0.95, 0.15, s), z = mel(1.8, 2.7, s);
  return { p: [x, hautVague(d, T, x, z) - 0.5 + 0.05 * Math.sin(T * 7), z], ry: mel(-0.45, -0.1, s), rz: 0.08 * Math.sin(T * 5.2) };
}
const NP = 620, NF = 330;
/** écarte un pain des lignes de vue caméra → visages (rien ne passe devant les yeux) */
function ecarte(q: V3, cam: V3, tetes: V3[], r = 0.72): V3 {
  let p = q;
  for (const t of tetes) {
    const v: V3 = [t[0] - cam[0], t[1] - cam[1], t[2] - cam[2]], l2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, k = ((p[0] - cam[0]) * v[0] + (p[1] - cam[1]) * v[1] + (p[2] - cam[2]) * v[2]) / l2; if (k < 0.05 || k > 1.04) continue;
    const c: V3 = [cam[0] + v[0] * k, cam[1] + v[1] * k, cam[2] + v[2] * k], w: V3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], m = Math.hypot(w[0], w[1], w[2]) || 1e-3, R = r * (0.45 + 0.55 * k); if (m < R) p = [c[0] + (w[0] / m) * R, c[1] + (w[1] / m) * R, c[2] + (w[2] / m) * R];
  }
  return p;
}
/** un pain qui vole passerait-il quand même devant un visage ? */
const cache = (q: V3, cam: V3, tetes: V3[], r: number): boolean => tetes.some((t) => { const v: V3 = [t[0] - cam[0], t[1] - cam[1], t[2] - cam[2]], k = ((q[0] - cam[0]) * v[0] + (q[1] - cam[1]) * v[1] + (q[2] - cam[2]) * v[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2); return k > 0.05 && k < 1.04 && Math.hypot(q[0] - cam[0] - v[0] * k, q[1] - cam[1] - v[1] * k, q[2] - cam[2] - v[2] * k) < r * (0.45 + 0.55 * k); });
export function vague(L: ListeO, d: Donnees, T: number, cam: V3, tetes: V3[]): void {
  const e = E(d), F = front(d, T), loin = (q: V3, r = 1.7) => Math.hypot(q[0] - cam[0], q[1] - cam[1], q[2] - cam[2]) > r;
  // masse : colonnes de croûte sous les pains, bien en arrière du front
  for (let i = 0; i < 12; i++) for (let j = 0; j < 15; j++) { const x = -4.4 + i * 0.8, z = -3.9 + j * 0.8, h = Math.min(hautVague(d, T, x, z), hautVague(d, T, x, z + 0.75), hautVague(d, T, x, z + 0.4)) - 0.34; if (h > 0.3) bx(L, [x, h / 2, z], [0.84, h, 0.84], "#A8682A", "papier", undefined, null, undefined, false); }
  // le dessus de la vague
  for (let i = 0; i < NP; i++) {
    const la = 14 * ((i * 0.61803) % 1), x = -4.5 + 9 * alea(i * 3.7), z = F - la; if (z < ZMUR + 0.15 || z > ZVITRE - 0.3) continue;
    const h = hautVague(d, T, x, z), b = F - z, g = i * 1.9, q = ecarte([x + 0.12 * Math.sin(T * 5 + g), Math.max(0.1, h - 0.1 + 0.2 * alea(g)), z], cam, tetes); if (!loin(q)) continue;
    const roule = 7 * Math.exp(-Math.max(0, b - 0.6) / 1.1);
    pain(L, tr(null, q, [(alea(g * 3) - 0.5) + T * roule, alea(g * 5) * 6.3 + 0.4 * Math.sin(T * 3 + g), (alea(g * 7) - 0.5) + 0.5 * T * roule * (alea(g) - 0.5)], 1.12), i, z > 1);
  }
  // le mur du front : des pains sur toute la hauteur, qui montent et roulent
  if (F < ZVITRE - 0.8) for (let i = 0; i < NF; i++) {
    const g = 300 + i * 2.3, x = -4.4 + 8.8 * ((i * 0.61803) % 1), b = 0.25 + 1.1 * alea(g), z = F + 0.45 * Math.sin(x * 1.7) + 0.25 * Math.sin(x * 4.1 + 1) - b; if (z < ZMUR + 0.15) continue;
    const h = hautVague(d, T, x, z), y = 0.1 + Math.max(0, h - 0.1) * ((alea(g * 3) + T * 0.8) % 1), q = ecarte([x, y, z], cam, tetes); if (!loin(q)) continue;
    pain(L, tr(null, q, [alea(g * 5) * 6 + T * 5, alea(g * 7) * 6.3, alea(g * 11) * 3], 1.18), i + 7, true);
  }
  // les pains qui volent : ils jaillissent de la machine et de la crête
  for (let i = 0; i < 95; i++) {
    const g = 900 + i * 2.7, t0 = e.boum + 0.05 + 1.15 * alea(g), u = T - t0; if (u < 0 || u > 1.5) continue;
    const s0: V3 = i % 3 ? [-3.6 + 7.2 * alea(g * 3), 2.3, Math.min(3.0, front(d, t0) - 0.7)] : [MACHINE[0], 2.4, 0], vx = (alea(g * 5) - 0.5) * 5.5, vy = 3.2 + 3.6 * alea(g * 7), vz = 1.4 + 3.6 * alea(g * 11);
    const q = ecarte([s0[0] + vx * u, s0[1] + vy * u - 5.6 * u * u, s0[2] + vz * u], cam, tetes, 0.85); if (q[1] < 1.3 || q[2] > ZVITRE - 0.4 || Math.abs(q[0]) > 4.5 || !loin(q, 1.9) || cache(q, cam, tetes, 0.84)) continue;
    pain(L, tr(null, q, [g + u * 9, g * 2 + u * 5, u * 7], 1.1), i + 50);
  }
}
