/** « Compliments » — les 32 plans : coupes sur les mots, un gros plan sur trois, jamais deux fois le même cadre ; la caméra s'arrête quand Lina dit un truc vrai. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { acteurs, limoA, pieceA } from "./acteurs";
import { D9, E, H, H_C, MACHINE } from "./histoire";
import { planche } from "./vague";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
/** État complet : `flou` 0 = tout net, 1 = gros plan sur fond doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.22, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** milieu de la tête d'un acteur à l'instant T */
export function teteA(c: { data: unknown; T: number }, id: string): V3 { const a = acteurs(N(c), c.T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 2.2, 0]; }
const T2: V3 = [-0.12, 2.6, -1.1]; // tête de Dédé debout

export const PLANS_COMPLIMENTS: PlanGen[] = [
  // 1. BEAUX CHEVEUX ?
  P("s1p1", "le crâne-miroir : Lina s'y reflète, sourire forcé", 0, 0, (c) => {
    const e = 1 - Math.pow(1 - Math.min(1, c.T / 0.7), 3); // la caméra plonge vers le crâne dès l'image 0, puis avance doucement
    return v(m3([1.35, 3.75, 2.9], m3([-1.24, 3.2, 3.75], [-1.14, 3.16, 3.5], lisse(c.p)), e), m3([-0.7, 1.9, -0.7], [-1.12, 2.78, -0.7], e), 48 + 8 * (1 - e), 0.5, 0.42, { flou: 0.4, texte: 1 - k01(c.T, 1.4, 1.58) });
  }),
  P("s1p2", "la mouche patine sur le crâne", 0, 5, (c) => v(m3([-0.62, 3.45, 2.5], [-0.58, 3.4, 2.15], lisse(c.p)), [-0.55, 3.1, -0.75], 47, 0.5, 0.37, { flou: 0.6 })),
  // 2. LA RÈGLE DU MONDE
  P("s2p1", "FAUX ! gyrophare, Dédé vexé", 1, 0, (c) => { const e = E(N(c)), s = secousse(c.T, 0.035 * fen(c.T, e.faux - 0.02, e.faux + 0.02, e.faux + 0.35, e.faux + 0.8)); return v(plusV(m3([0.55, 2.35, 3.9], [0.5, 2.4, 3.5], lisse(c.p)), s), [0.52, 2.5, -0.5], 55, 0.5, 0.42, { flou: 0.35 }); }),
  P("s2p2", "Lina prend le public à témoin ; toute la file la fusille du regard", 1, 7, (c) => v(m3([-0.42, 2.35, -1.05], [-0.3, 2.3, -0.85], lisse(c.p)), [0.02, 1.9, 1.35], 52, 0.5, 0.46, { flou: 0.45 })),
  P("s2p3", "un client paye : VRAI, et la baguette arrive", 1, 13, (c) => v(m3([-0.25, 2.75, -3.3], [-0.2, 2.7, -3.0], lisse(c.p)), [0.82, 2.2, 0.75], 54, 0.5, 0.42, { flou: 0.3 })),
  P("s2p4", "« j'suis nulle » : le porte-compliments est vide", 1, 18, (c) => v(m3([-0.3, 2.2, -0.85], [-0.2, 2.15, -0.62], lisse(c.p)), [0.0, 1.84, 1.3], 51, 0.5, 0.39, { flou: 0.85 })),
  // 3. DES VRAIS
  P("s3p1", "la baguette : deux compliments", 2, 0, (c) => v(m3([-0.75, 1.95, 3.8], [-0.5, 2.0, 3.35], lisse(c.p)), [-0.02, 2.6, -1.1], 49, 0.5, 0.42, { flou: 0.4 })),
  P("s3p2", "« t'as une belle porte ? » : la porte se dégonde", 2, 7, (c) => { const e = E(N(c)), k = k01(c.T, e.montre - 0.1, e.montre + 0.35); return vue(melCam(viser(m3([-1.0, 2.15, -0.55], [-0.9, 2.15, -0.4], lisse(c.p)), [-0.55, 1.95, 1.35], 42, 0.5, 0.41), viser([-1.35, 2.35, -0.75], [-0.5, 1.98, 1.4], 48, 0.66, 0.42), k), [-0.55, 1.95, 1.35], { flou: mel(0.75, 0.15, k) }); }),
  P("s3p3", "dix centimes : la piécette roule, roule, roule", 2, 13, (c) => { const q = pieceA(N(c), c.T).p, k = lisse(c.p); return vue(viser(m3([0.0, 2.25, 2.75], [-0.4, 2.15, 2.5], k), [mel(0.05, -0.3, k), 1.95, -0.2], 56, 0.5, 0.48), [q[0], q[1], q[2]], { flou: 0.2 }); }),
  // 4. MAMIE ROSE
  P("s4p1", "entrée de star", 3, 0, (c) => { const q = teteA(c, "rose"), k = k01(c.T, E(N(c)).c("s4p1") + 0.6, E(N(c)).c("s4p1") + 2.6); return v(m3([-0.55, 2.35, -0.5], [-0.2, 2.45, -0.55], k), q, mel(44, 56, k), 0.5, 0.44, { flou: 0.55 }); }),
  P("s4p2", "Dédé fond : deux jets de larmes", 3, 11, (c) => v(m3([0.25, 2.85, 2.7], [0.05, 2.8, 2.25], lisse(c.p)), plusV(T2, [0, 0.2, 0.1]), 48, 0.5, 0.42, { flou: 0.4 })),
  P("s4p3", "« prenez l'FOUR ! » ; elle chausse ses lunettes de soleil", 3, 16, (c) => v(m3([0.1, 2.5, 7.5], [0.15, 2.5, 7.15], lisse(c.p)), [0.4, 2.35, 3.2], 53, 0.5, 0.41, { flou: 0.25 })),
  P("s4p4", "la limousine-caddie pleine de croissants", 3, 21, (c) => { const m = limoA(N(c), c.T); return v(m3([-0.75, 2.3, 7.0], [-0.45, 2.45, 6.4], lisse(c.p)), [0.0, 2.35, m.p[2] * 0.3 + 2.6], 52, 0.5, 0.42, { flou: 0.2 }); }),
  // 5. KÉVIN
  P("s5p1", "Kévin note tout, même les pigeons", 4, 0, (c) => v(m3([-1.35, 2.3, 4.6], [-1.6, 2.3, 4.0], lisse(c.p)), [-3.1, 2.2, 0.6], 46, 0.5, 0.42, { flou: 0.3 })),
  P("s5p2", "il dort dans un carton", 4, 7, (c) => v(m3([-1.5, 2.1, 5.3], [-1.7, 2.0, 4.8], lisse(c.p)), [-3.75, 1.45, 0.9], 50, 0.52, 0.48, { flou: 0.15 })),
  P("s5p3", "« Il est pas ouf, l'carton »", 4, 14, (c) => v(m3([-2.15, 1.95, 2.95], [-2.35, 1.9, 2.6], lisse(c.p)), [-4.0, 1.75, 0.5], 66, 0.5, 0.42, { flou: 0.6 })),
  // 6. LE LOYER
  P("s6p1", "trente compliments à trouver, et la porte s'ouvre", 5, 0, (c) => v(m3([-0.2, 2.15, 4.75], [-0.25, 2.12, 4.35], lisse(c.p)), [-0.72, 1.9, 1.2], 50, 0.53, 0.42, { flou: 0.35 })),
  P("s6p2", "« J't'écoute »", 5, 8, (c) => v(m3([0.4, 1.75, 2.1], [0.32, 1.78, 1.85], lisse(c.p)), [0, 2.42, -0.5], 45, 0.5, 0.41, { flou: 0.7 })),
  P("s6p3", "« Vous avez… »", 5, 9, (c) => v(m3([0.25, 2.25, -0.85], [0.16, 2.2, -0.65], lisse(c.p)), [0.02, 1.95, 1.15], 46, 0.5, 0.41, { flou: 0.6 })),
  P("s6p4", "elle vérifie une oreille, puis l'autre", 5, 11, (c) => v(m3([-0.35, 2.55, 2.95], [-0.12, 2.5, 2.45], lisse(c.p)), [0, 2.42, -0.5], 48, 0.5, 0.42, { flou: 0.6 })),
  P("s6p5", "« T'as jusqu'à demain »", 5, 15, (c) => v(m3([0.05, 2.3, 5.1], [0.0, 2.3, 4.85], lisse(c.p)), [-0.48, 2.12, 0.6], 54, 0.5, 0.42, { flou: 0.2 })),
  // 7. UN TRUC VRAI
  P("s7p1", "retour : elle ne cherche plus", 6, 0, (c) => { const q = teteA(c, "lina"), k = lisse(c.p); return v(m3([1.35, 2.35, 2.5], [-0.45, 2.15, -0.75], k), q, mel(40, 47, k), 0.5, 0.41, { flou: 0.45 }); }),
  P("s7p2", "Dédé relève la tête", 6, 9, (c) => v(m3([1.35, 2.6, 3.3], [1.3, 2.6, 3.1], lisse(c.p)), [-0.12, 2.6, -1.1], 46, 0.6, 0.42, { flou: 0.45 })),
  // la caméra s'arrête de bouger : plus un gag
  P("s7p3", "« Chef… tous les matins, j'fais un détour »", 6, 14, (c) => v(m3([-0.5, 2.21, -0.64], [-0.44, 2.18, -0.5], lisse(c.p)), [0.02, 1.87, 1.33], 47, 0.5, 0.415, { flou: 0.7, vig: 0.18 })),
  P("s7p4", "« parce que vous, vous… »", 6, 21, (c) => v(m3([-0.05, 2.05, -0.42], [-0.05, 2.05, -0.35], lisse(c.p)), [0.02, 1.9, 1.33], 38, 0.5, 0.42, { flou: 0.95, vig: 0.2 })),
  P("s7p5", "Dédé ne bouge plus : une larme, une seule", 6, 25, (c) => v(m3([0.1, 2.76, 2.22], [0.06, 2.74, 1.98], lisse(c.p)), plusV(T2, [0, 0.12, 0.1]), 44, 0.5, 0.41, { flou: 0.75, vig: 0.2 })),
  // 8. L'AVALANCHE
  P("s8p1", "« Oh là là là… » : la machine tremble, VRAI explose, la vague déferle", 7, 0, (c) => {
    const e = E(N(c)), T = c.T;
    if (T < e.gros) return v(m3([0.6, 2.6, 3.7], [0.62, 2.55, 3.3], k01(T, e.c("s8p1"), e.gros)), [0.62, 2.5, -0.5], 61, 0.5, 0.42, { flou: 0.35 });
    if (T < e.vague) { const k = k01(T, e.gros, e.boum), s = secousse(T, 0.05 * k + 0.06 * (T > e.boum ? 1 : 0)); return v(plusV(m3([0.75, 2.2, 2.6], [0.95, 2.2, 1.9], k), s), [MACHINE[0], H_C + 1.0, 0], 46, 0.5, 0.42, { flou: 0.4, fx: { flash: ["#C8FFD0", 0.42 * fen(T, e.boum - 0.01, e.boum, e.boum + 0.03, e.boum + 0.09)] } }); }
    const k = k01(T, e.vague, e.surf), s = secousse(T, 0.05); return v(plusV(m3([0.0, 3.15, 5.9], [0.0, 3.1, 6.25], k), s), [-0.3, 2.6, 0], 54, 0.5, 0.42, { flou: 0.1 });
  }),
  // 9. LA MONNAIE
  P("s9p1", "Lina surfe sur le comptoir ; Kévin trouve que ça manque de sel", 8, 0, (c) => { const M = planche(N(c), c.T), q = pt(M, [-1.3, 2.4, 0]), s = secousse(c.T, 0.025); return v(plusV(m3([0.1, 3.45, 5.9], [-0.05, 3.4, 6.2], lisse(c.p)), s), [mel(q[0], 0.55, 0.42), mel(q[1], 3.2, 0.5), q[2]], 54, 0.5, 0.35, { flou: 0.12 }); }),
  P("s9p2", "seule la tête de Dédé dépasse", 8, 4, (c) => v(m3([0.2, 2.95, 2.75], [0.08, 2.85, 2.3], lisse(c.p)), [D9[0] - 0.24, 2.13, -1.05], 51, 0.5, 0.43, { flou: 0.4 })),
  P("s9p3", "« T'es pas nulle, Lina »", 8, 8, (c) => v(m3([-0.35, 2.4, 1.75], [-0.22, 2.35, 1.4], lisse(c.p)), [D9[0], 1.87, -1.0], 46, 0.5, 0.45, { flou: 0.9 })),
  // 10. PAS D'POCHE ASSEZ GRANDE
  P("s10p1", "le compliment brille entre ses mains", 9, 0, (c) => v(m3([0.25, 2.2, -0.95], [0.12, 2.15, -0.7], lisse(c.p)), [0, 1.72, 1.35], 47, 0.5, 0.42, { flou: 0.7 })),
  // 11. ET TOI ?
  P("s11p1", "Lina, Dédé et Mamie Rose, un croissant dans les cheveux", 10, 0, (c) => v(m3([-0.6, 2.7, 6.35], [0.2, 2.38, 5.45], lisse(c.p)), m3([0.08, 2.2, 1.0], [0.05, 2.16, 1.0], lisse(c.p)), 50, 0.5, 0.42, { flou: 0.2 })),
];
export { H };
