/** « Le nuage à louer » — les 12 plans : coupes sur les mots, chacun vu de la tête aux pieds, deux gros plans courts (la lèvre, le câlin).
 * Accroche, trois idées : (1) joue contre joue, immobiles : trop posé ; (2) le nuage soulève Lina du sol : le gag de « t'es ÉNORME » serait éventé ;
 * (3) GARDÉE : à l'image 0 un nuage en laisse, les yeux pleins d'eau, tire une fille qui court derrière lui ; puis la goutte qui tremble ; puis « NUAGES À LOUER ». */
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
  P("s1p1", "déjà en pleine course : un nuage en laisse, les yeux pleins d'eau, tire Lina vers nous", 0, 0, (c) => { const k = lisse(c.p); return v(plusV(m3([1.75, 0.95, 5.1], [1.5, 1.05, 4.85], k), secousse(c.T, 0.02 * (1 - k))), [mel(0.96, 0.32, k), mel(1.45, 1.4, k), mel(-1.7, 0.5, k)], mel(35, 47, k), 0.5, 0.46, { flou: 0.45 }); }),
  P("s1p2", "elle s'arrête net : la goutte tremble ; une main dessous, un doudou tendu", 0, 4, (c) => v(m3([-0.2, 0.8, 5.3], [0.0, 0.9, 4.85], lisse(c.p)), [0.36, 1.25, 0.2], 45, 0.5, 0.47, { flou: 0.6 })),
  P("s2p1", "le loueur sous sa grande enseigne ; la laisse change de main", 1, 0, (c) => v(m3([1.5, 0.95, 4.0], [1.62, 1.0, 3.7], lisse(c.p)), [2.35, 2.05, -1.25], 58, 0.48, 0.49, { flou: 0.18 })),
  P("s2p2", "« tu l'fais pas pleurer » : le nuage regarde l'un puis l'autre", 1, 4, (c) => v(m3([1.75, 1.6, 5.1], [1.65, 1.6, 4.75], lisse(c.p)), [1.42, 1.25, -1.0], 50, 0.5, 0.46, { flou: 0.4 })),
  P("s3p1", "Lina en balade, le nuage trotte au bout de la laisse", 2, 0, (c) => { const q = teteA(c, "lina"); return v(m3([1.7, 1.2, 5.9], [1.45, 1.25, 5.7], c.p), [q[0] + 0.45, 1.2, q[2]], 45, 0.5, 0.45, { flou: 0.3 }); }),
  P("s3p2", "elle se penche : « t'es p'tit, toi ! » ; il se fige", 2, 2, (c) => { const e = E(N(c)), k = k01(c.T, e.fige - 0.02, e.fige + 0.2); return v(m3([-0.7, 1.5, 5.9], [0.0, 1.35, mel(5.75, 5.3, k)], lisse(c.p)), [0.1, 1.1, 0.5], 46, 0.5, 0.46, { flou: 0.5 }); }),
  // écrit en gros plan ; le réglage `gros` (cadrages/test-reel.json) montre d'abord Lina et le nuage entiers, puis coupe sur la lèvre
  P("s4p1", "la lèvre du bas avance et tremble ; SENSIBLE", 3, 0, (c) => { const q = nu(c), k = lisse(c.p); return v([q[0] + mel(0.1, 0.02, k), q[1] + mel(0.02, -0.06, k), q[2] + mel(2.2, 1.95, k)], [q[0], q[1] - 0.12, q[2] + 0.4], 36, 0.5, 0.35, { flou: 0.95 }); }),
  P("s5p1", "toute la rue tourne la tête ; puis Lina, sourire de panique", 4, 0, (c) => { const a = c.t, k = k01(a, 1.35, 1.75); return vue(melCam(viser(m3([-0.05, 3.3, 6.3], [-0.05, 3.2, 6.0], lisse(a / 1.4)), [0.2, 1.4, -0.5], 48, 0.5, 0.4), viser([0.7, 1.15, 5.25], [0.42, 1.25, 1.0], 47, 0.5, 0.47), k), k > 0.5 ? [0.3, 1.9, 1.1] : [0, 1.8, -0.9], { flou: mel(0.04, 0.6, k) }); }),
  P("s5p2", "« t'es ÉNORME » : il gonfle, tout fier, et remplit la rue", 4, 9, (c) => v(m3([0.25, 0.75, 6.0], [0.2, 0.68, 6.4], lisse(c.p)), [-0.3, 2.55, -0.6], 61, 0.5, 0.47, { flou: 0.12 })),
  P("s6p1", "trop tard : le silence, puis l'averse géante", 5, 0, (c) => {
    const e = E(N(c)), T = c.T; if (T < e.deluge) return v(m3([-0.55, 1.3, 6.6], [-0.4, 1.2, 6.0], lisse((T - e.c("s6p1")) / (e.deluge - e.c("s6p1")))), [-0.42, 2.5, -0.4], 61, 0.5, 0.47, { flou: 0.16 });
    const s = secousse(T, 0.05 * fen(T, e.deluge - 0.02, e.deluge + 0.02, e.deluge + 0.15, e.deluge + 0.5));
    if (T < e.coup) return v(plusV(m3([-0.1, 2.1, 7.6], [-0.08, 2.0, 7.1], (T - e.deluge) / 1.0), s), [-0.4, 2.75, -0.6], 59, 0.5, 0.47, { flou: 0.1 });
    return v(m3([1.75, 3.05, 4.9], [1.5, 3.0, 4.6], lisse((T - e.coup) / 1.3)), [LINA5[0], 1.2, LINA5[2] + 0.05], 49, 0.5, 0.46, { flou: 0.35 });
  }),
  // écrit serré ; le réglage `gros` montre d'abord la rue trempée et tout le monde entier
  P("s7p1", "tout dégouline ; minuscule et tout blanc, il se frotte contre sa joue", 6, 0, (c) => v(m3([0.5, 1.9, 4.9], [0.6, 1.9, 4.5], lisse(c.p)), [0.47, 1.84, 1.0], 40, 0.5, 0.42, { flou: 0.6 })),
  P("s7p2", "et toi, tu lui aurais dit quoi ? tous nous regardent, trempés", 6, 5, (c) => v(m3([0.2, 2.5, 5.9], [0.2, 2.35, 5.45], lisse(c.p)), [0.24, 1.35, 1.0], 47, 0.5, 0.45, { flou: 0.22 })),
];
