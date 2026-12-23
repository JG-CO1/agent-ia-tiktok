/** « Compliments » — l'AVALANCHE : hauteur de la vague, pains emportés, comptoir-planche de surf, carton de Kévin qui passe. PUR. */
import { PI, alea, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, liste, type ListeO } from "../atelier/dessin";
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
  const e = E(d), u = k01(T, e.saut + 0.1, e.surf), s = borne((T - e.surf) / 1.45), z = mel(0, 0.35, u) + 1.5 * s, x = mel(COMPTOIR_C[0], 0.35, u) - 0.25 * s;
  const y = u * (hautVague(d, T, x, z) + 0.1 - H_C + 0.5), v = Math.sin(T * 6.2);
  return tr(null, [x, Math.max(0, y), z], [-0.1 * u + 0.05 * u * v, 0.32 * u + 0.12 * u * Math.sin(T * 3.1), 0.09 * u * Math.sin(T * 4.4)], 1, "YXZ");
}
/** Le carton de Kévin, emporté de gauche à droite devant la caméra. */
export function radeau(d: Donnees, T: number): { p: V3; ry: number; rz: number } {
  const e = E(d), s = (T - e.surf) / 1.45, x = mel(-1.75, 0.95, borne(s, -0.4, 1.2)), z = mel(2.9, 3.9, s);
  return { p: [x, hautVague(d, T, x, z) - 0.72 + 0.06 * Math.sin(T * 7), z], ry: mel(0.55, -0.35, s), rz: 0.09 * Math.sin(T * 5.2) };
}
const NP = 640;
export function vague(L: ListeO, d: Donnees, T: number, cam: V3): void {
  const e = E(d), F = front(d, T);
  // masse : colonnes de croûte sous les pains
  for (let i = 0; i < 12; i++) for (let j = 0; j < 15; j++) { const x = -4.4 + i * 0.8, z = -3.9 + j * 0.8, h = hautVague(d, T, x, z) - 0.3; if (h > 0.08) bx(L, [x, h / 2, z], [0.84, h, 0.84], j % 2 ? "#B8742E" : "#C4803A", "papier", undefined, null, undefined, false); }
  for (let i = 0; i < NP; i++) {
    const la = 16 * ((i * 0.61803) % 1), x = -4.5 + 9 * alea(i * 3.7), z = F - la; if (z < ZMUR + 0.15 || z > ZVITRE - 0.3) continue;
    const h = hautVague(d, T, x, z), b = F - z; if (Math.hypot(x - cam[0], h - cam[1], z - cam[2]) < 1.15) continue;
    const roule = 7 * Math.exp(-Math.max(0, b - 0.6) / 1.1), g = i * 1.9;
    pain(L, tr(null, [x + 0.12 * Math.sin(T * 5 + g), Math.max(0.1, h - 0.1 + 0.2 * alea(g)), z], [(alea(g * 3) - 0.5) + T * roule, alea(g * 5) * 6.3 + 0.4 * Math.sin(T * 3 + g), (alea(g * 7) - 0.5) + 0.5 * T * roule * (alea(g) - 0.5)], 1.12), i, z > 1);
  }
  // les pains qui volent : ils jaillissent de la machine et de la crête
  for (let i = 0; i < 95; i++) {
    const g = 900 + i * 2.7, t0 = e.boum + 0.05 + 1.15 * alea(g), u = T - t0; if (u < 0 || u > 1.5) continue;
    const s0: V3 = i % 3 ? [-3.6 + 7.2 * alea(g * 3), 2.3, Math.min(3.5, front(d, t0) - 0.7)] : [MACHINE[0], 2.4, 0], vx = (alea(g * 5) - 0.5) * 5.5, vy = 3.2 + 3.6 * alea(g * 7), vz = 2.4 + 5.2 * alea(g * 11);
    const q: V3 = [s0[0] + vx * u, s0[1] + vy * u - 5.6 * u * u, s0[2] + vz * u]; if (q[1] < 1.3 || q[2] > ZVITRE - 0.4 || Math.abs(q[0]) > 4.5 || Math.hypot(q[0] - cam[0], q[1] - cam[1], q[2] - cam[2]) < 1.1) continue;
    pain(L, tr(null, q, [g + u * 9, g * 2 + u * 5, u * 7], 1.1), i + 50);
  }
}
export { liste, pt, PI };
