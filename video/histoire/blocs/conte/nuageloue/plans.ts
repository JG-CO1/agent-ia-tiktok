/** « Le nuage à louer » — les 12 plans : coupes sur les mots, un gros plan sur trois, jamais deux fois le même cadre. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { acteurs, nuageA } from "./acteurs";
import { E, LINA5 } from "./histoire";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.18, contraste: 1.08, bloom: 0.2, seuil: 1.6, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export function teteA(c: { data: unknown; T: number }, id: string): V3 { const a = acteurs(N(c), c.T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 1.9, 0]; }
const nu = (c: { data: unknown; T: number }): V3 => nuageA(N(c), c.T).c;

export const PLANS_NUAGELOUE: PlanGen[] = [
  P("s1p1", "joue contre joue : elle serre les dents, il a les yeux pleins d'eau", 0, 0, (c) => v(m3([0.42, 1.96, 3.12], [0.44, 1.95, 2.86], lisse(c.p)), [0.42, 1.88, 0.2], 41, 0.5, 0.41, { flou: 0.85 })),
  P("s1p2", "la goutte tremble ; une main dessous, un doudou tendu", 0, 4, (c) => v(m3([0.62, 1.9, 3.2], [0.64, 1.88, 2.9], lisse(c.p)), [0.5, 1.72, 0.35], 39, 0.5, 0.45, { flou: 0.9 })),
  P("s2p1", "le loueur sous sa grande enseigne ; la laisse change de main", 1, 0, (c) => v(m3([1.0, 0.95, 2.6], [0.98, 0.98, 2.36], lisse(c.p)), [2.4, 2.5, -1.25], 58, 0.45, 0.52, { flou: 0.18 })),
  P("s2p2", "« tu l'fais pas pleurer » : le nuage regarde l'un puis l'autre", 1, 4, (c) => v(m3([1.62, 1.75, 3.6], [1.58, 1.75, 3.3], lisse(c.p)), [1.4, 1.98, -1.0], 48, 0.5, 0.4, { flou: 0.4 })),
  P("s3p1", "Lina en balade, le nuage trotte au bout de la laisse", 2, 0, (c) => { const q = teteA(c, "lina"); return v(m3([1.5, 1.3, 5.5], [1.3, 1.35, 5.2], c.p), [q[0] + 0.42, 1.62, q[2]], 45, 0.5, 0.42, { flou: 0.3 }); }),
  P("s3p2", "elle se penche : « t'es p'tit, toi ! » ; il se fige", 2, 2, (c) => { const e = E(N(c)), k = k01(c.T, e.fige - 0.02, e.fige + 0.22); return vue(melCam(viser(m3([0.3, 1.6, 5.0], [0.3, 1.6, 4.75], lisse(c.p)), [0.1, 1.55, 0.5], 41, 0.5, 0.42), viser([0.6, 1.55, 3.95], [0.24, 1.5, 0.6], 38, 0.5, 0.42), k), [0.45, 1.5, 0.9], { flou: 0.55 }); }),
  P("s4p1", "la lèvre du bas avance et tremble ; SENSIBLE", 3, 0, (c) => { const q = nu(c), k = lisse(c.p); return v([q[0] + mel(0.1, 0.02, k), q[1] + mel(0.02, -0.06, k), q[2] + mel(2.2, 1.95, k)], [q[0], q[1] - 0.12, q[2] + 0.4], 36, 0.5, 0.35, { flou: 0.95 }); }),
  P("s5p1", "toute la rue tourne la tête ; puis Lina, sourire de panique", 4, 0, (c) => { const a = c.t, k = k01(a, 1.35, 1.8); return vue(melCam(viser(m3([-0.05, 3.3, 5.9], [-0.05, 3.2, 5.7], lisse(a / 1.4)), [0.0, 1.6, -0.5], 47, 0.5, 0.44), viser([0.42, 2.0, 3.55], [0.42, 1.86, 1.0], 39, 0.5, 0.4), k), k > 0.5 ? [0.3, 1.9, 1.1] : [0, 1.8, -0.9], { flou: mel(0.04, 0.7, k) }); }),
  P("s5p2", "« t'es ÉNORME » : il gonfle, tout fier, et remplit la rue", 4, 9, (c) => v(m3([0.12, 0.8, 4.8], [0.05, 0.72, 5.05], lisse(c.p)), [-0.2, 2.6, -0.6], 60, 0.5, 0.42, { flou: 0.12 })),
  P("s6p1", "trop tard : le silence, puis l'averse géante", 5, 0, (c) => {
    const e = E(N(c)), T = c.T; if (T < e.deluge) return v(m3([-0.25, 0.95, 4.5], [-0.25, 0.98, 4.1], lisse((T - e.c("s6p1")) / (e.deluge - e.c("s6p1")))), [LINA5[0], 1.95, LINA5[2]], 56, 0.64, 0.5, { flou: 0.2 });
    const s = secousse(T, 0.05 * fen(T, e.deluge - 0.02, e.deluge + 0.02, e.deluge + 0.15, e.deluge + 0.5));
    if (T < e.coup) return v(plusV(m3([0.1, 2.15, 6.6], [0.12, 2.1, 6.2], (T - e.deluge) / 1.0), s), [0.0, 2.35, -0.6], 53, 0.5, 0.45, { flou: 0.1 });
    return v(m3([1.75, 1.72, 4.0], [1.6, 1.74, 3.7], lisse((T - e.coup) / 1.3)), [LINA5[0] - 0.05, 2.02, LINA5[2] + 0.1], 48, 0.5, 0.42, { flou: 0.4 });
  }),
  P("s7p1", "tout dégouline ; minuscule et tout blanc, il se frotte contre sa joue", 6, 0, (c) => v(m3([0.5, 1.9, 4.9], [0.6, 1.9, 4.5], lisse(c.p)), [0.36, 1.86, 1.0], 41, 0.5, 0.41, { flou: 0.6 })),
  P("s7p2", "et toi, tu lui aurais dit quoi ? tous nous regardent, trempés", 6, 5, (c) => v(m3([0.2, 2.5, 5.7], [0.2, 2.42, 5.35], lisse(c.p)), [0.24, 1.55, 1.0], 47, 0.5, 0.43, { flou: 0.22 })),
];
