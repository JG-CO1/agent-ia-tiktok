/** « Sapin » — les 32 plans : coupes sur les mots, un gros plan sur trois, jamais deux fois le même cadre ; plongée, contre-plongée, derrière l'épaule, travellings. */
import type { CtxGen, PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { E, FACE_K, H, K11, t } from "./histoire";
import { BUCHE, CAL, HORLOGE, PHOTOS } from "./lieux";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
/** État complet : `flou` 0 = tout net, 1 = gros plan sur fond doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.24, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** milieu de la tête d'un acteur */
export function teteA(c: { data: unknown; T: number }, id: string): V3 { const a = acteurs(N(c), c.T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 2.4, 0]; }

const MAMIE_9: V3 = [-0.64, 1.98, 3.75];
/** La famille de face, en rang, couverte de boules (l'objectif est à la place de Kenza). */
const RANG = (k: number): EtatA => v(m3([0, 3.0, 0.02], [0, 2.95, 0.2], k), [0, 2.2, 4.4], 71, 0.5, 0.42, { flou: 0.15 });

export const PLANS_SAPIN: PlanGen[] = [
  // 1. LE SAPIN, C'EST MOI
  P("s1p1", "Kenza-sapin clignote, la famille est en extase", 0, 0, (c) => v(m3([0.25, 2.45, 6.35], [0.05, 2.5, 5.7], lisse(c.p)), [0, 2.62, -0.3], 48, 0.5, 0.415, { flou: 0.4, texte: 1 - k01(c.T, 1.32, 1.5) })),
  P("s1p2", "« c'est moi »", 0, 7, (c) => v(m3([0.75, 2.65, 2.75], [0.55, 2.65, 2.4], lisse(c.p)), FACE_K, 49, 0.5, 0.445, { flou: 0.85 })),
  // 2. LE TIRAGE AU SORT
  P("s2p1", "le cercle de famille autour du chapeau", 1, 0, (c) => v(m3([-0.3, 2.85, 6.1], [0.2, 2.7, 5.4], lisse(c.p)), [-0.08, 1.75, -1.2], 58, 0.5, 0.485, { flou: 0.25 })),
  P("s2p2", "tous les papiers disent KENZA ; mamie, innocente", 1, 10, (c) => v(m3([0.45, 2.65, 1.75], [0.2, 2.5, 1.35], lisse(c.p)), [0, 1.78, -0.95], 48, 0.5, 0.42, { flou: 0.75 })),
  P("s2p3", "« Et c'est… KENZA ! »", 1, 16, (c) => v(m3([0.15, 2.45, 3.7], [-0.1, 2.4, 3.1], lisse(c.p)), [-0.62, 2.0, -1.1], 52, 0.5, 0.41, { flou: 0.45 })),
  P("s2p4", "« Encore ! » : trois ans de photos", 1, 20, (c) => {
    const a = H.bornes(N(c), "s2p4")[0], k = k01(c.T, a + 0.24, a + 0.36) + k01(c.T, a + 0.54, a + 0.66), z = mel(PHOTOS[0][2], PHOTOS[1][2], Math.min(1, k)) + (k > 1 ? (PHOTOS[2][2] - PHOTOS[1][2]) * (k - 1) : 0);
    return v([-2.75 - 0.35 * lisse(c.p), 3.05, z + 0.25], [-5.7, 2.98, z], 53, 0.5, 0.33, { flou: 0.35 });
  }),
  // 3. « TU CLIGNOTES »
  P("s3p1", "mamie passe Kenza en revue", 2, 0, (c) => v(m3([-1.5, 2.35, 6.3], [-1.35, 2.3, 5.6], lisse(c.p)), [0.4, 1.95, 0.2], 50, 0.5, 0.42, { flou: 0.35 })),
  P("s3p2", "« Et tu clignotes » : la fiche", 2, 7, (c) => v(m3([0.75, 2.1, 3.9], [0.85, 2.05, 3.4], lisse(c.p)), [1.42, 1.95, 0.95], 44, 0.5, 0.38, { flou: 0.9 })),
  P("s3p3", "« J'clignote COMMENT ?! » : la prise", 2, 10, (c) => {
    const e = E(N(c)), s = secousse(c.T, 0.05 * fen(c.T, e.zap - 0.01, e.zap, e.zap + 0.35, e.zap + 0.7)), z = k01(c.T, e.zap - 0.1, e.zap + 0.12);
    return v(plusV(m3(m3([0.35, 2.4, 6.2], [0.35, 2.4, 5.8], c.p), [0.2, 2.3, 5.1], z), s), [0.42, 2.35, -0.2], 51, 0.5, 0.42, { flou: 0.3, fx: { flash: ["#DFF4FF", 0.75 * fen(c.T, e.zap - 0.01, e.zap, e.zap + 0.03, e.zap + 0.16)] } });
  }),
  P("s3p4", "« Ah. OK. » : elle cligne avec la guirlande", 2, 13, (c) => v(m3([-0.5, 2.75, 2.75], [-0.3, 2.7, 2.3], lisse(c.p)), [0, 2.72, -0.3], 45, 0.5, 0.42, { flou: 0.9 })),
  // 4. LE CHAT
  P("s4p1", "le chat vise le sapin, bondit, grimpe", 3, 0, (c) => v(m3([1.75, 0.95, 6.0], [1.45, 1.35, 5.2], lisse(c.p)), m3([0.35, 1.55, 0.4], [0.25, 1.95, 0.2], lisse(c.p)), 54, 0.5, 0.44, { flou: 0.35 })),
  P("s4p2", "« Descends, gros ! » : il a pris la place de l'étoile", 3, 8, (c) => v(m3([0.75, 3.0, 4.1], [0.45, 3.0, 3.6], lisse(c.p)), [0, 3.05, -0.4], 48, 0.5, 0.385, { flou: 0.6 })),
  // 5. L'ARROSOIR
  P("s5p1", "Yanis, son tabouret, son arrosoir", 4, 0, (c) => v(m3([-1.05, 2.75, 5.1], [-0.85, 2.7, 4.6], lisse(c.p)), [0.66, 2.38, -0.2], 49, 0.5, 0.41, { flou: 0.4 })),
  P("s5p2", "joues gonflées… et petit jet", 4, 5, (c) => v(m3([-0.95, 2.6, 2.75], [-0.7, 2.62, 2.35], lisse(c.p)), [0.16, 2.6, -0.2], 45, 0.5, 0.42, { flou: 0.8 })),
  // 6. LES CADEAUX
  P("s6p1", "les cadeaux tombent à ses pieds", 5, 0, (c) => v(m3([-0.7, 4.0, 6.2], [-0.2, 3.5, 5.5], lisse(c.p)), [0, 1.55, 0.1], 54, 0.5, 0.45, { flou: 0.25 })),
  P("s6p2", "toutes les étiquettes… puis elle, pleine d'espoir", 5, 9, (c) => {
    const a = H.bornes(N(c), "s6p2")[0], k = k01(c.T, a - 0.2, a + 1.55), q = k01(c.T, a + 1.5, a + 2.05), A = viser(m3([-1.5, 1.15, 3.7], [0.85, 1.1, 3.55], k), m3([-1.15, 0.55, 1.1], [0.7, 0.62, 1.1], k), 44, 0.5, 0.46), B = viser([0.35, 2.35, 3.0], FACE_K, 44, 0.5, 0.42);
    return vue(melCam(A, B, q), m3([0, 0.55, 1.15], FACE_K, q), { flou: 0.6 });
  }),
  P("s6p3", "« T'es l'sapin » : le chat, lui, a son cadeau", 5, 21, (c) => v(m3([0.3, 1.8, 7.7], [0.5, 1.7, 7.15], lisse(c.p)), [0.85, 0.95, 2.8], 52, 0.47, 0.42, { flou: 0.35 })),
  P("s6p4", "« C'est chaud… » : une ampoule meurt", 5, 29, (c) => v(m3([0.55, 2.55, 2.4], [0.4, 2.6, 2.05], lisse(c.p)), FACE_K, 43, 0.5, 0.42, { flou: 0.95, vig: 0.2 })),
  // 7. ELLE PENCHE
  P("s7p1", "tonton cligne d'un œil, puis sort la scie", 6, 0, (c) => { const k = lisse(c.p); return v(m3([1.27, 2.76, -2.15], [1.15, 2.7, -1.88], k), [0.35, 2.35, 2.75], 44, 0.55, 0.45, { flou: 0.4 }); }),
  P("s7p2", "les deux pieds sur le bord du pot", 6, 11, (c) => { const e = E(N(c)), s = secousse(c.T, 0.03 * fen(c.T, e.bondit + 0.24, e.bondit + 0.27, e.bondit + 0.34, e.bondit + 0.5)); return v(plusV(m3([0.8, 0.85, 5.6], [0.65, 0.8, 5.15], lisse(c.p)), s), [0.72, 2.05, -0.2], 57, 0.5, 0.45, { flou: 0.25 }); }),
  // 8. LE NEZ
  P("s8p1", "minuit moins une", 7, 0, (c) => v(m3([-3.45, 3.35, -0.75], [-3.75, 3.5, -1.35], lisse(c.p)), HORLOGE, 48, 0.5, 0.42, { flou: 0.6 })),
  P("s8p2", "la famille émerveillée, vue par-dessus son épaule", 7, 3, (c) => v(m3([1.95, 3.35, -2.95], [1.7, 3.25, -2.55], lisse(c.p)), [0.15, 2.0, 2.7], 58, 0.5, 0.42, { flou: 0.45 })),
  P("s8p3", "le nez, la queue du chat", 7, 9, (c) => v(m3([0.3, 2.62, 1.75], [0.1, 2.62, 1.12], lisse(c.p)), [0.03, 2.66, -0.2], 45, 0.5, 0.42, { flou: 0.95 })),
  P("s8p4", "« Oh non… » : la famille recule", 7, 15, (c) => v(m3([0.12, 3.05, 3.55], [0.05, 3.0, 3.2], lisse(c.p)), [0, 2.88, -0.4], 47, 0.5, 0.42, { flou: 0.6 })),
  P("s8p5", "l'inspiration, le silence… ATCHOUM !", 7, 19, (c) => {
    const e = E(N(c)), T = c.T;
    if (T < e.boum) { const k = k01(T, e.inspire, e.silence + 0.1); return v(m3([0.1, 2.45, 4.0], [0.02, 2.5, 2.35], k), m3([0, 2.7, -0.4], [0, 2.8, -0.6], k), 46, 0.5, 0.42, { flou: 0.7, vig: mel(0.13, 0.3, k) }); }
    if (T < e.coupeFamille) { const k = k01(T, e.boum, e.coupeFamille), s = secousse(T, 0.07 * Math.exp(-(T - e.boum) / 0.18)); return v(plusV(m3([0.1, 2.35, 5.6], [0.1, 2.35, 6.1], k), s), [0, 2.3, -0.3], 54, 0.5, 0.46, { flou: 0.12, fx: { flash: ["#FFF6D8", 0.85 * (1 - k01(T, e.boum, e.boum + 0.13))] } }); }
    if (T < e.buche) { const k = (T - e.coupeFamille) / (e.buche - e.coupeFamille); return v(m3([1.15, 3.2, -1.75], [1.0, 3.1, -1.55], k), [0.05, 2.0, 2.8], 54, 0.5, 0.42, { flou: 0.3 }); }
    if (T < e.finBoum) return v([2.95, 2.3, 3.0], [BUCHE[0], BUCHE[1] + 0.35, BUCHE[2]], 42, 0.5, 0.42, { flou: 0.7 });
    return RANG(k01(T, e.finBoum, e.bon + 0.8));
  }),
  // 9. « BON. »
  P("s9p1", "mamie, imperturbable", 8, 0, (c) => {
    // d'abord toute la famille en rang, figée sous les boules ; puis un coup de zoom sur mamie
    const e = E(N(c)), z = t(N(c), 8, 1) - 0.08, a = RANG(k01(c.T, e.finBoum, e.bon + 0.8)), k = k01(c.T, z, z + 0.2), b = v(m3([-0.4, 2.05, 1.5], [-0.48, 2.03, 1.75], k01(c.T, z, H.bornes(N(c), "s9p1")[1])), MAMIE_9, 47, 0.5, 0.41, { flou: 0.8 });
    return { ...(k < 0.5 ? a : b), cam: melCam(a.cam, b.cam, k) };
  }),
  P("s9p2", "« on prend un vrai » — « Ah, on PEUT ?! »", 8, 3, (c) => {
    const e = E(N(c)); if (c.T < e.ah) return v(m3([-2.75, 2.95, -2.3], [-2.65, 2.9, -2.0], c.p * 2), [0.35, 2.15, 2.7], 58, 0.5, 0.45, { flou: 0.2 });
    return v(m3([0.35, 2.85, 3.0], [0.2, 2.75, 2.5], k01(c.T, e.ah, H.bornes(N(c), "s9p2")[1])), [0, 2.62, -0.3], 47, 0.5, 0.42, { flou: 0.7 });
  }),
  // 10. LE PIRE
  P("s10p1", "« l'pire, frérot »", 9, 0, (c) => v(m3([-0.95, 2.6, 3.1], [-0.7, 2.6, 2.5], lisse(c.p)), [0, 2.62, -0.3], 45, 0.5, 0.42, { flou: 0.75, vig: 0.2 })),
  P("s10p2", "les feuilles s'envolent : 6 JANVIER… le trottoir", 9, 6, (c) => {
    const e = E(N(c)); if (c.T < e.janvier) return v(m3([1.2, 2.75, -2.1], [1.3, 2.75, -2.55], k01(c.T, e.feuilles - 0.2, e.janvier)), [CAL[0], CAL[1], CAL[2]], 41, 0.5, 0.41, { flou: 0.5 });
    return v(m3([-0.75, 1.35, 4.6], [-0.95, 1.4, 4.2], k01(c.T, e.janvier, H.bornes(N(c), "s10p2")[1])), [K11[0] + 0.15, 2.1, 0], 52, 0.5, 0.41, { flou: 0.3 });
  }),
  // 11. LE TROTTOIR
  P("s11p1", "le voisin, pareil", 10, 0, (c) => v(m3([0.25, 2.45, 2.0], [0.05, 2.5, 1.55], lisse(c.p)), [-3.25, 2.6, -1.35], 57, 0.53, 0.41, { flou: 0.4 })),
  P("s11p2", "toute la rue est bordée de sapins humains", 10, 7, (c) => { const k = lisse(Math.min(1, c.p * 1.15)); return v(m3([-0.9, 2.7, -1.0], [-1.5, 3.1, 4.6], k), m3([-3.2, 2.5, -4.2], [-1.35, 2.2, -7.5], k), mel(48, 56, k), 0.5, 0.42, { flou: 0.05 }); }),
  // 12. LA QUESTION
  P("s12p1", "« C'est qui l'sapin, chez toi ? » : une boule tombe", 11, 0, (c) => {
    const e = E(N(c)), k = k01(c.T, e.chute - 0.1, e.chute + 0.45), z = k01(c.T, t(N(c), 11, 0) - 0.2, e.chute);
    return v(m3(m3([-1.55, 2.6, 3.0], [-1.8, 2.6, 2.55], z), [-1.5, 2.45, 3.3], k), [K11[0] + 0.18, mel(2.78, 2.62, k), 0.2], 46, 0.5, 0.42, { flou: 0.6 });
  }),
];
