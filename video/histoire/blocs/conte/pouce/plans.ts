/** Humour-pouce — les plans : coupes sur les mots, Ambre et les petits ENTIERS, chaque plan bouge ; UN grand mouvement, la caméra qui monte avec les feuilles. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import type { EtatA } from "../atelier/Scene";
import { BANC, E, N, SAL, XC, XD, borne, fen, k01, lisse, mel, type V3 } from "./histoire";
import { PB } from "./jeu";

type O = { flou?: number; texte?: number; focus?: number; vig?: number };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA { const q = o.flou ?? 0.2, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]); return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.16, contraste: 1.07, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.12, ao: 1.0 } }; }
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov = 50, sx = 0.5, sy = 0.48, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Petit choc de caméra à `t0`. */
const coup = (T: number, t0: number, a = 0.05): V3 => secousse(T, a * fen(T, t0, t0 + 0.02, t0 + 0.08, t0 + 0.3));
/** Cadre du canapé : Ambre entière ; `dz` recule. */
const divan = (p: number, a: V3, b: V3, y = 1.15, sy = 0.5, o: O & { fov?: number; x?: number } = {}): EtatA => v(m3(a, b, lisse(p)), [o.x ?? XC, y, -1.5], o.fov ?? 48, 0.5, sy, o);

/** LE GRAND MOUVEMENT : du pied d'Ambre jusqu'au ciel, d'une seule traite. */
export function grue(k: number): Cam { const q = lisse(borne(k)), w = q * q * (3 - 2 * q) * 0.35 + q * 0.65; const pos: V3 = [mel(0.5, 5.2, w), mel(1.0, 16.5, w), mel(6.6, 15.5, w)], s: V3 = [mel(0.05, 0.2, w), mel(1.75, 3.2, w), mel(0.8, -9.5, w)]; return viser(pos, s, mel(50, 56, w), 0.5, mel(0.5, 0.56, w)); }

export const PLANS_POUCE: PlanGen[] = [
  // 1. IL VA OÙ ?!
  P("s1p1", "le pouce saute du téléphone comme d'un camion, jette son badge, rattrape son casque", 0, 0, (c) => { const k = 1 - (1 - Math.min(1, c.T / 0.95)) ** 2.4; return vue(melCam(viser(plus([XC - 0.75, 2.6, 4.5], coup(c.T, 0.26, 0.04)), [XC + 0.1, 1.05, -0.3], 47, 0.5, 0.53), viser(plus([XC - 0.3, 2.05, 3.45], coup(c.T, E(N(c)).badge, 0.03)), [XC + 0.04, 1.0, -0.2], 49.5, 0.5, 0.53), k), [XC + 0.4, 0.9, 0.45], { flou: 0.1, texte: 1 }); }),
  P("s1p2", "l'écran, tout seul, défile encore, puis freine", 0, 4, (c) => { const e = E(N(c)); return v(plus(m3([XC + 0.1, 2.75, 1.25], [XC + 0.12, 2.5, 0.95], lisse(c.p)), coup(c.T, e.arret, 0.045)), [XC + 0.2, 0.8, -0.42], 41, 0.5, 0.42, { flou: 0.1, texte: 1 - k01(c.T, e.c("s2p1") - 0.12, e.c("s2p1") - 0.02) }); }),
  // 2. QUATORZE KILOMÈTRES
  P("s2p1", "« POSTE À POURVOIR » : elle regarde sa main, puis nous", 1, 0, (c) => divan(c.p, [XC - 0.1, 2.05, 4.15], [XC - 0.05, 1.95, 3.8], 1.22, 0.47, { fov: 46, flou: 0.05, x: XC + 0.06 })),
  P("s2p2", "quatorze kilomètres de papier autour du salon", 1, 4, (c) => v(m3([XC + 0.5, 2.7, 6.4], [XC + 0.3, 2.55, 6.9], lisse(c.p)), [XC, 1.5, -0.8], 50, 0.5, 0.44, { flou: 0.0 })),
  P("s2p3", "« J'suis un pouce, moi, pas un marathonien ! »", 1, 7, (c) => v(plus(m3([XC + 0.35, 1.6, 3.15], [XC + 0.18, 1.5, 2.75], lisse(c.p)), coup(c.T, E(N(c)).suis, 0.015)), [XC - 0.02, 1.02, 0.62], 47, 0.5, 0.52, { flou: 0.35 })),
  // 3. L'INDEX
  P("s3p1", "il prend sa valise, il salue, il saute", 2, 0, (c) => v(m3([XC - 0.1, 2.15, 3.9], [XC + 0.55, 2.05, 3.7], lisse(c.p)), [XC + mel(0.02, 0.22, lisse(borne(c.p * 1.5))), 1.12, -0.4], 54, 0.5, 0.47, { flou: 0.1 })),
  P("s3p2", "« J'ai demandé à l'index. »", 2, 5, (c) => v(m3([XC - 0.25, 2.3, 3.8], [XC - 0.15, 2.2, 3.5], lisse(c.p)), [XC - 0.02, 1.15, -0.5], 50, 0.5, 0.47, { flou: 0.1 })),
  P("s3p3", "« C'est pas dans mon contrat. »", 2, 9, (c) => v(m3([XC + 0.3, 2.3, 3.75], [XC + 0.34, 2.2, 3.4], lisse(c.p)), [XC + 0.24, 1.08, 0.2], 53, 0.5, 0.475, { flou: 0.15 })),
  // 4. LE NEZ, LE CŒUR, LE TÉLÉPHONE
  P("s4p1", "avec le nez : boing, boing", 3, 0, (c) => { const e = E(N(c)); return divan(c.p, plus([XC + 1.2, 1.5, 2.85], e.nez.reduce((s, x) => plus(s, coup(c.T, x, 0.02)), [0, 0, 0] as V3)), [XC + 1.0, 1.42, 2.5], 1.16, 0.47, { flou: 0.15, fov: 50 }); }),
  P("s4p2", "un cœur géant sort de l'écran", 3, 6, (c) => divan(c.p, plus([XC + 0.3, 1.7, 3.9], coup(c.T, E(N(c)).coeur, 0.04)), [XC + 0.15, 1.8, 4.1], 1.85, 0.42, { flou: 0.05 })),
  P("s4p3", "2019 : rouge jusqu'aux chaussettes", 3, 14, (c) => divan(c.p, [XC + 0.3, 1.6, 3.75], [XC + 0.25, 1.6, 3.5], 1.45, 0.43, { flou: 0.15, x: XC + 0.12 })),
  P("s4p4", "elle lance le téléphone : la plante, ravie", 3, 15, (c) => v(plus(m3([-1.55, 1.9, 5.3], [-1.7, 1.85, 4.9], lisse(c.p)), coup(c.T, E(N(c)).plante, 0.04)), [-1.58, 1.35, -1.2], 52, 0.5, 0.44, { flou: 0.05 })),
  // 5. LES JAMBES : le bas du corps monte au-dessus des sous-titres
  P("s5p1", "« mes jambes ont levé la main »", 4, 0, (c) => divan(c.p, [XC + 0.1, 1.7, 3.5], [XC + 0.05, 1.65, 3.05], 1.1, 0.4, { flou: 0.15 })),
  P("s5p2", "« Nous, on est libres ! »", 4, 8, (c) => divan(c.p, [XC - 0.6, 1.55, 2.75], [XC - 0.4, 1.5, 2.5], 1.08, 0.395, { flou: 0.1, fov: 54 })),
  P("s5p3", "« Depuis juillet ! »", 4, 13, (c) => v(m3([-1.45, 1.9, 4.6], [-1.6, 1.95, 4.3], lisse(c.p)), [-1.5, 2.0, -2.4], 52.5, 0.5, 0.36, { flou: 0.0 })),
  // 6. LE PROGRAMME
  P("s6p1", "elles se lèvent toutes seules ; le canapé garde sa forme", 5, 0, (c) => v(m3([0.5, 1.8, 4.4], [0.1, 1.8, 4.0], lisse(c.p)), [XC + 0.05, 1.3, -1.2], 48, 0.5, 0.42, { flou: 0.05 })),
  P("s6p2", "PAGE 1 : DEHORS", 5, 7, (c) => v(plus(m3([0.7, 1.95, 5.3], [0.72, 1.9, 4.95], lisse(c.p)), coup(c.T, E(N(c)).tourne + 0.3, 0.03)), [0.44, 1.4, -1.0], 53, 0.5, 0.415, { flou: 0.05 })),
  P("s6p3", "la porte s'ouvre : la lumière avale l'écran", 5, 14, (c) => v(m3([1.7, 1.95, 4.9], [2.1, 1.85, 3.9], lisse(c.p)), [2.25, 1.55, -2.4], 48, 0.5, 0.46, { flou: 0.0 })),
  // 7. DEHORS
  P("s7p1", "un arbre, du vent, des gens, en entier : la caméra monte avec les feuilles", 6, 0, (c) => { const e = E(N(c)), k = (c.T - e.arbre - 0.15) / Math.max(0.5, e.c("s7p2") - 0.12 - e.arbre), q = grue(k); return vue(q, [0.4, 1.5, 1.2], { flou: 0.0, focus: mel(5, 24, lisse(borne(k))), vig: 0.08 }); }),
  P("s7p2", "elle passe la main dans l'air : ce n'est pas un écran", 6, 8, (c) => v(m3([1.0, 1.5, 6.5], [0.85, 1.5, 6.05], lisse(c.p)), [0.55, 1.35, 1.2], 46, 0.5, 0.47, { flou: 0.25 })),
  P("s7p3", "deux doigts essaient d'agrandir un nuage", 6, 11, (c) => vue(viser([1.6, 2.1, 1.6], [mel(2.6, 2.0, c.p), mel(11.5, 12.2, c.p), -22], 50, 0.5, 0.45), [0, 12, -22], { flou: 0.0 })),
  // 8. LA GLACE
  P("s8p1", "sur un banc…", 7, 0, (c) => v(m3([2.9, 1.8, 11.0], [2.85, 1.7, 10.4], lisse(c.p)), [2.36, 1.2, 3.2], 46, 0.5, 0.52, { flou: 0.05 })),
  P("s8p2", "mon pouce. Il tenait une glace.", 7, 4, (c) => v(m3([PB[0] - 0.5, 1.4, PB[2] + 3.3], [PB[0] - 0.05, 1.15, PB[2] + 2.5], lisse(Math.min(1, c.p * 1.25))), [PB[0] + 0.12, 0.98, PB[2]], 44, 0.5, 0.48, { flou: 0.5 })),
  P("s8p3", "« Tenir une glace. »", 7, 10, (c) => v(m3([PB[0] + 0.75, 0.92, PB[2] + 2.3], [PB[0] + 0.6, 0.9, PB[2] + 2.1], lisse(c.p)), [PB[0] + 0.1, 0.96, PB[2]], 44, 0.5, 0.465, { flou: 0.5 })),
  P("s8p4", "« Ça, c'est un métier. »", 7, 13, (c) => v(m3([BANC[0] + 0.25, 1.6, 7.9], [BANC[0] + 0.1, 1.5, 7.35], lisse(c.p)), [BANC[0] - 0.42, 1.2, BANC[2]], 48, 0.5, 0.46, { flou: 0.25 })),
  // 9. ON A SIGNÉ
  P("s9p1", "on a signé : une poignée de main très compliquée", 8, 0, (c) => v(plus(m3([BANC[0] + 0.4, 1.7, 8.5], [BANC[0] + 0.25, 1.6, 7.95], lisse(c.p)), coup(c.T, E(N(c)).signe, 0.035)), [BANC[0] - 0.2, 1.15, BANC[2]], 52, 0.5, 0.47, { flou: 0.25 })),
  P("s9p2", "une heure par jour : la sonnerie, et il pose son casque", 8, 4, (c) => v(plus(m3([XC + 0.3, 2.85, 3.5], [XC + 0.22, 2.7, 3.15], lisse(c.p)), coup(c.T, E(N(c)).sonne, 0.03)), [XC + 0.24, 1.08, -0.4], 50, 0.5, 0.48, { flou: 0.05 })),
  P("s9p3", "le dimanche : dix pouces levés", 8, 10, (c) => v(m3([0.35, 5.0, 11.6], [0, 4.7, 10.9], lisse(c.p)), [0, 4.35, 0], 45, 0.5, 0.52, { flou: 0.0 })),
  // 10. ET TA BOUCHE ?
  P("s10p1", "je rentre ; mon petit frère me regarde", 9, 0, (c) => v(m3([0.7, 1.8, 5.0], [0.85, 1.7, 4.5], lisse(c.p)), [1.16, 1.25, -1.7], 54, 0.5, 0.45, { flou: 0.0 })),
  P("s10p2", "« Et ta bouche, elle démissionne quand ? »", 9, 7, (c) => v(m3([MIL[0] + 0.55, 1.45, 3.0], [MIL[0] + 0.3, 1.4, 2.35], lisse(c.p)), [MIL[0] + 0.05, 0.95, MIL[2]], 46, 0.5, 0.47, { flou: 0.2 })),
  P("s10p3", "à la place de sa bouche : rien", 9, 13, (c) => v(m3([1.52, 2.0, 1.75], [1.57, 2.0, 1.5], lisse(c.p)), [1.86, 1.72, -1.1], 46, 0.5, 0.45, { flou: 0.5 })),
  // 11. LA VALISE
  P("s11p1", "à la porte, une valise rose", 10, 0, (c) => v(plus(m3([XD - 0.45, 1.25, 1.0], [XD - 0.2, 1.1, 0.0], lisse(Math.min(1, c.p * 1.3))), coup(c.T, E(N(c)).valise, 0.02)), [XD, 0.72, SAL.zf + 0.7], 44, 0.5, 0.52, { flou: 0.1 })),
  P("s11p2", "« Vas-y, signe. »", 10, 6, (c) => v(m3([0.75, 1.75, 4.8], [0.8, 1.7, 4.35], lisse(c.p)), [1.08, 1.25, -1.5], 54, 0.5, 0.45, { flou: 0.0 })),
  // 12. ET TOI ?
  P("s12p1", "et toi, c'est quoi qui démissionnerait en premier ?", 11, 0, (c) => v(m3([MIL[0] - 0.2, 1.65, 3.5], [MIL[0] - 0.4, 1.6, 2.95], lisse(c.p)), [MIL[0] - 0.36, 1.35, -1.9], 53, 0.5, 0.49, { flou: 0.0 })),
];
const MIL: V3 = [XC + 0.95, 0, -1.7];
