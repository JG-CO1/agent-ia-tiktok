/** Humour-wifi — les plans : coupes sur les mots, les gens ENTIERS, chaque plan bouge. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import type { EtatA } from "../atelier/Scene";
import { ZG, fauteuilG } from "./acteurs";
import { TIR_Z } from "./effets";
import { E, MEDOR2, N, PAS, fen, k01, lisse, mel, type V3 } from "./histoire";
import { PRO } from "./lieux";

type O = { flou?: number; texte?: number; focus?: number; vig?: number };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA { const q = o.flou ?? 0.25, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]); return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.14, contraste: 1.07, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } }; }
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov = 50, sx = 0.5, sy = 0.48, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Petit choc de caméra à `t0`. */
const coup = (T: number, t0: number, a = 0.06): V3 => secousse(T, a * fen(T, t0, t0 + 0.02, t0 + 0.08, t0 + 0.3));

export const PLANS_WIFI: PlanGen[] = [
  // 1. TROIS PAGES
  P("s1p1", "le parchemin dévale l'escalier, un chat surfe dessus ; Tiago saute par-dessus", 0, 0, (c) => { const e = E(N(c)), u = c.T * e.vit, k = 1 - (1 - Math.min(1, u / 1.4)) ** 2.4; return v(plus(m3([2.1, 3.5, 7.0], [0.25, 1.9, 9.3], k), coup(c.T, e.vase, 0.05)), m3([0.0, 1.95, -0.6], [-0.05, 1.75, 0.2], k), 50, 0.5, 0.5, { flou: 0.05, texte: 1 }); }),
  P("s1p2", "trois pages, de l'escalier jusqu'à nous", 0, 5, (c) => v(m3([0.1, 4.6, 8.6], [-0.05, 4.2, 9.3], lisse(c.p)), m3([-0.05, 1.85, 0.4], [-0.05, 2.05, -0.4], lisse(c.p)), 55, 0.5, 0.47, { flou: 0.0, texte: 1 - k01(c.T, 1.6, 1.8) })),
  // 2. JUSTE UNE PHOTO
  P("s2p1", "« Moi, je voulais juste envoyer une photo. »", 1, 0, (c) => v(m3([0.25, 1.75, 8.2], [0.05, 1.7, 7.5], lisse(c.p)), [0.05, 1.65, 0.6], 50, 0.5, 0.5, { flou: 0.3 })),
  P("s2p2", "« Tu notes ? »", 1, 7, (c) => v(m3([0.35, 1.75, 7.9], [0.17, 1.7, 7.3], lisse(c.p)), [0.05, 1.5, 1.1], 55, 0.5, 0.5, { flou: 0.35 })),
  P("s2p3", "« Majuscule ! » : le stylo, le cahier, le classeur", 1, 10, (c) => { const e = E(N(c)); return v(plus(m3([-0.45, 1.8, 7.9], [-0.2, 1.75, 7.3], lisse(c.p)), coup(c.T, e.canne, 0.05)), [0.0, 1.55, 1.1], 54, 0.5, 0.5, { flou: 0.25 }); }),
  // 3. DANS MA VILLE
  P("s3p1", "dans ma ville, à chaque fenêtre, une mamie", 2, 0, (c) => v(m3([-0.9, 1.9, 9.6], [0.2, 2.1, 9.0], lisse(c.p)), m3([-0.1, 2.1, 0.2], [0.0, 2.3, -0.2], lisse(c.p)), 53, 0.5, 0.52, { flou: 0.05 })),
  P("s3p2", "« ça donne pas un code »", 2, 5, (c) => v(m3([0.3, 1.75, 8.1], [0.1, 1.75, 7.6], lisse(c.p)), [-0.08, 1.55, 0.0], 55, 0.5, 0.5, { flou: 0.25 })),
  P("s3p3", "« Ça le raconte. » : les parchemins tombent des fenêtres", 2, 10, (c) => v(m3([0.1, 2.0, 9.6], [-0.1, 3.0, 12.2], lisse(c.p)), m3([0.0, 2.4, 0.0], [0.0, 3.6, -1.6], lisse(c.p)), 50, 0.5, 0.5, { flou: 0.0 })),
  // 4. LE PRÉNOM DU CHIEN
  P("s4p1", "« Ensuite, le prénom de mon chien. »", 3, 0, (c) => v(m3([1.9, 1.95, 5.4], [2.35, 1.85, 4.9], lisse(c.p)), m3([2.85, 1.85, -1.8], [2.95, 1.85, -1.8], lisse(c.p)), 50, 0.5, 0.5, { flou: 0.15 })),
  P("s4p2", "« Lequel ? » : tous les chiens se tournent vers lui", 3, 6, (c) => v(m3([3.22, 2.15, 4.7], [3.17, 2.4, 5.9], lisse(c.p)), m3([3.22, 2.3, -2.0], [3.17, 2.6, -2.4], lisse(c.p)), 53, 0.5, 0.5, { flou: 0.0 })),
  P("s4p3", "« Assieds-toi. » : le fauteuil arrive tout seul", 3, 8, (c) => { const e = E(N(c)); return v(plus(m3([2.35, 1.7, 5.3], [2.7, 1.65, 4.77], lisse(c.p)), coup(c.T, e.colle + 0.2, 0.06)), [3.1, 1.45, -1.7], 55, 0.5, 0.5, { flou: 0.15 }); }),
  // 5. DIX-SEPT
  P("s5p1", "dix-sept chiens : le fauteuil file devant les cadres", 4, 0, (c) => { const x = fauteuilG(N(c), c.T).x; return v([x + mel(-0.9, 0.5, lisse(c.p)), 1.95, 7.2], [x - 0.35, 2.0, ZG], 50, 0.5, 0.5, { flou: 0.15 }); }),
  P("s5p2", "dix-sept histoires : la pile de classeurs monte", 4, 2, (c) => { const x = 6.5 * PAS + 1.15; return v(m3([x + 0.1, 1.8, 8.8], [x - 0.25, 1.9, 9.1], lisse(c.p)), [x - 0.3, 1.75, ZG + 0.3], 50, 0.5, 0.5, { flou: 0.2 }); }),
  P("s5p3", "Médor Deux", 4, 4, (c) => v(m3([MEDOR2 - 0.9, 2.0, 10.6], [MEDOR2 + 0.1, 2.2, 10.37], lisse(c.p)), m3([MEDOR2 - 0.75, 2.2, 0], [MEDOR2 + 0.02, 2.45, -0.2], lisse(c.p)), 55, 0.5, 0.5, { flou: 0.05 })),
  P("s5p4", "« C'était le premier. »", 4, 11, (c) => v(m3([MEDOR2 - 1.77, 1.7, 6.3], [MEDOR2 - 1.57, 1.65, 5.6], lisse(c.p)), [MEDOR2 - 1.09, 1.75, ZG + 0.2], 50, 0.5, 0.49, { flou: 0.45 })),
  // 6. LE TRACTEUR
  P("s6p1", "« Maintenant, le numéro du tracteur. »", 5, 0, (c) => v(m3([-0.75, 1.85, 9.32], [-0.3, 1.8, 8.9], lisse(c.p)), [-0.15, 1.8, 1.0], 55, 0.5, 0.5, { flou: 0.15 })),
  P("s6p2", "« Quel tracteur ?! » : le lierre tombe", 5, 5, (c) => { const e = E(N(c)); return v(plus(m3([0.44, 1.75, 8.42], [0.24, 1.95, 9.45], lisse(c.p)), coup(c.T, e.lierre + 0.5, 0.05)), m3([0.04, 1.7, 0.8], [-0.06, 1.85, 0.0], lisse(c.p)), 55, 0.5, 0.5, { flou: 0.05 }); }),
  P("s6p3", "« Prends des bottes. »", 5, 8, (c) => v(m3([-0.77, 1.7, 7.6], [-0.57, 1.6, 7.0], lisse(c.p)), [-0.54, 1.45, 0.2], 52, 0.5, 0.5, { flou: 0.2 })),
  // 7. QUATORZE COUSINS
  P("s7p1", "dans le salon, y'a mes cousins", 6, 0, (c) => v(m3([0.07, 1.95, 3.7], [-0.23, 1.95, 3.18], lisse(c.p)), [-0.43, 1.5, -1.6], 55, 0.5, 0.5, { flou: 0.1 })),
  P("s7p2", "quatorze", 6, 6, (c) => { const k = lisse(Math.min(1, c.p * 1.15)); return v(m3([-0.23, 1.95, 3.18], [0.0, 5.0, 12.0], k), m3([-0.43, 1.5, -1.6], [0.0, 1.3, -1.3], k), 55, 0.5, 0.52, { flou: 0.0 }); }),
  P("s7p3", "le sapin ET les œufs de Pâques", 6, 8, (c) => v(m3([0.8, 3.2, 5.5], [0.6, 3.0, 5.0], lisse(c.p)), [-1.15, 1.75, -2.8], 55, 0.5, 0.5, { flou: 0.05 })),
  // 8. LE TIRET DU BAS
  P("s8p1", "« Le tiret du bas… »", 7, 0, (c) => { const p = c.p; return v(m3([0.95, 2.05, 2.7], [0.8, 1.95, 2.1], lisse(p)), [0.42, 1.55, -4.0], 50, 0.5, 0.5, { flou: 0.2 }); }),
  P("s8p2", "« … il est OÙ ?! » : le clavier est une ville", 7, 4, (c) => v(m3([0.2, 3.2, 8.9], [0.1, 3.9, 10.2], lisse(c.p)), m3([-0.3, 0.9, 0.0], [-0.35, 0.3, -1.4], lisse(c.p)), 50, 0.5, 0.48, { flou: 0.0, vig: 0.18 })),
  P("s8p3", "« Personne sait. »", 7, 8, (c) => v(m3([-0.82, 1.95, 9.86], [-0.42, 1.8, 9.31], lisse(c.p)), [-0.12, 1.0, 0.4], 55, 0.5, 0.5, { flou: 0.1, vig: 0.18 })),
  P("s8p4", "tout au fond, un petit tiret nous regarde… et se cache", 7, 10, (c) => v(m3([-0.42, -1.2, 2.9], [-0.45, -5.1, 2.1], lisse(Math.min(1, c.p * 2.4))), m3([-0.1, -2.9, -2.6], [-0.42, -6.15, TIR_Z], lisse(Math.min(1, c.p * 2.4))), 50, 0.5, 0.48, { flou: 0.0, vig: 0.2 })),
  // 9. PLUS COURT
  P("s9p1", "« MAMIE ! T'as pas un code plus court ?! »", 8, 0, (c) => { const e = E(N(c)); return v(plus(m3([0.24, 1.95, 8.5], [-0.01, 1.9, 8.0], lisse(c.p)), coup(c.T, e.mamie, 0.05)), [-0.06, 1.75, -0.3], 53, 0.5, 0.5, { flou: 0.15 }); }),
  P("s9p2", "« Si. »", 8, 9, (c) => v(m3([-0.63, 1.7, 7.7], [-0.78, 1.65, 7.3], lisse(c.p)), [-0.1, 1.6, 0.0], 54, 0.5, 0.5, { flou: 0.35 })),
  P("s9p3", "les aiguilles s'arrêtent", 8, 11, (c) => v(m3([-0.1, 1.8, 8.6], [0.05, 1.75, 8.1], lisse(c.p)), [0.06, 1.65, -0.2], 50, 0.5, 0.5, { flou: 0.15 })),
  // 10. AH.
  P("s10p1", "« Ah. » : la chaise vide", 9, 0, (c) => v(m3([0.52, 1.75, 9.99], [0.52, 1.74, 9.79], c.p), [0.42, 1.5, 0.1], 54, 0.5, 0.53, { flou: 0.1 })),
  P("s10p2", "il pose le téléphone, face contre table", 9, 1, (c) => v(m3([0.3, 2.1, 7.4], [0.1, 2.15, 6.8], lisse(c.p)), [-0.3, 1.45, 0.1], 50, 0.5, 0.5, { flou: 0.2 })),
  P("s10p3", "quatorze téléphones, comme des dominos", 9, 5, (c) => v(m3([0.2, 5.0, 11.8], [0.0, 4.4, 10.9], lisse(c.p)), [0.0, 1.25, -1.2], 50, 0.5, 0.53, { flou: 0.0 })),
  P("s10p4", "« … et après Médor Deux, y'a eu qui ? »", 9, 9, (c) => v(m3([-0.35, 1.75, 8.3], [-0.15, 1.7, 7.8], lisse(c.p)), [0.0, 1.5, 0.4], 50, 0.5, 0.54, { flou: 0.25 })),
  // 11. MÉDOR UN
  P("s11p1", "« Ah ! Médor Un ! »", 10, 0, (c) => { const e = E(N(c)); return v(plus(m3([0.3, 1.7, 8.3], [0.05, 1.65, 7.78], lisse(c.p)), coup(c.T, e.medor1 + 0.05, 0.03)), [-0.02, 1.45, 0.5], 55, 0.5, 0.53, { flou: 0.25 }); }),
  P("s11p2", "on a ri jusqu'à minuit", 10, 5, (c) => v(m3([-0.4, 2.35, 8.5], [0.2, 2.45, 9.0], lisse(c.p)), m3([0, 2.0, -0.2], [0, 2.2, -0.4], lisse(c.p)), 50, 0.5, 0.5, { flou: 0.1 })),
  // 12. CONNECTÉ
  P("s12p1", "la dernière lettre", 11, 0, (c) => v(m3([0.01, 2.1, 8.97], [0.21, 2.0, 8.22], lisse(c.p)), m3([-0.01, 1.75, -0.1], [0.03, 1.7, 0.0], lisse(c.p)), 55, 0.5, 0.5, { flou: 0.15 })),
  P("s12p2", "« Connecté ! OUI ! »", 11, 4, (c) => { const e = E(N(c)); return v(plus(m3([0.1, 2.1, 8.76], [0.45, 2.3, 9.58], lisse(c.p)), coup(c.T, e.connecte + 0.03, 0.05)), m3([0.2, 2.1, 0.4], [0.25, 2.25, 0.2], lisse(c.p)), 55, 0.5, 0.5, { flou: 0.0 }); }),
  P("s12p3", "batterie : un pour cent", 11, 8, (c) => v(m3([0.5, 2.05, 4.7], [0.42, 2.05, 4.5], lisse(c.p)), [0.3, 2.0, -1.0], 50, 0.5, 0.5, { flou: 0.7, focus: 1.62 })),
  P("s12p4", "il s'éteint, avec un petit soupir", 11, 10, (c) => v(m3([-0.27, 1.95, 9.05], [0.08, 1.85, 8.25], lisse(c.p)), m3([-0.07, 1.75, 0.2], [0.03, 1.7, 0.3], lisse(c.p)), 55, 0.5, 0.5, { flou: 0.15 })),
  // 13. LE CHARGEUR A UN CODE
  P("s13p1", "« J'ai un chargeur. »", 12, 0, (c) => v(m3([-0.4, 1.9, 9.34], [-0.55, 1.88, 8.8], lisse(c.p)), [0.1, 1.6, 0.7], 55, 0.5, 0.5, { flou: 0.2 })),
  P("s13p2", "« Mais il a un code. »", 12, 6, (c) => v(m3([-0.85, 2.15, 8.9], [-0.7, 2.12, 8.3], lisse(c.p)), [0.12, 1.55, 0.6], 55, 0.5, 0.5, { flou: 0.2 })),
  P("s13p3", "il nous regarde… et il s'assoit", 12, 10, (c) => v(m3([0.3, 1.85, 9.0], [0.12, 1.8, 8.4], lisse(c.p)), [0.12, 1.65, 0.7], 55, 0.5, 0.5, { flou: 0.15 })),
  // 14. ET CHEZ TOI ?
  P("s14p1", "et toi, chez ta mamie, ça capte ? le parchemin remonte tout seul", 13, 0, (c) => { const e = E(N(c)), k = lisse((c.T - e.question) / 4.2); return v(m3([0.35, 2.1, 8.4], [-0.1, 2.15, 7.7], k), m3([0.0, 1.75, 0.2], [0.0, 1.85, 0.0], k), 50, 0.5, 0.5, { flou: 0.05 }); }),
];
void PRO;
