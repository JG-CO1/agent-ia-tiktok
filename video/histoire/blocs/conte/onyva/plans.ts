/** Humour-on-y-va — les plans : coupes sur les mots, les gens ENTIERS dans leur couloir, chaque plan bouge. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { DEC3 } from "./acteurs";
import { E, t } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; /** composition basse (place pour l'accroche) */ bas?: boolean };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA { const q = o.flou ?? 0.25, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]); return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.14, contraste: 1.07, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } }; }
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov = 50, sx = 0.5, sy = 0.48, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Petit choc de caméra à `t0`. */
const coup = (T: number, t0: number, a = 0.06): V3 => secousse(T, a * fen(T, t0, t0 + 0.02, t0 + 0.08, t0 + 0.3));
/** LE cadre de l'image 0, repris au retournement. */
const CADRE0: [V3, V3] = [[0.35, 1.75, 8.8], [0.24, 1.95, 0.4]];
/** LE cadre des trois « bon » : le même au centimètre. */
const bon = (n: number) => (c: { T: number; p: number; data: unknown }): EtatA => { const D: V3 = n === 2 ? DEC3 : [0, 0, 0], e = E(N(c)), t0 = [e.bon1, e.bon2, e.bon3][n]; return v(plus(plus(m3([-0.6, 1.85, 8.2], [-0.6, 1.8, 7.7], lisse(c.p)), D), coup(c.T, t0, 0.07)), plus([-0.78, 2.0, 0.2], D), 50, 0.5, 0.5, { flou: 0.2 }); };

export const PLANS_ONYVA: PlanGen[] = [
  // 1. Y'A TROIS HEURES
  P("s1p1", "elle coule le long du mur, le thermomètre éclate, papa rit au fond", 0, 0, (c) => { const k = 1 - (1 - Math.min(1, c.T / 0.72)) ** 1.8, z = lisse(c.T / 1.1); return v(plus(m3(CADRE0[0], [-0.55 - 0.12 * z, 1.75, 6.1 - 0.35 * z], k), coup(c.T + 0.02, 0, 0.05)), m3(CADRE0[1], [-0.62, 1.95, 0.4], k), 50, 0.5, 0.52, { flou: 0.15, texte: 1 }); }),
  P("s1p2", "papa, la main presque sur la porte", 0, 4, (c) => v(m3([1.0, 1.85, 4.2], [1.2, 1.85, 3.5], lisse(c.p)), [1.9, 1.8, -4.1], 50, 0.5, 0.5, { flou: 0.2, texte: 1 - k01(c.T, 1.6, 1.8) })),
  P("s1p3", "trois tours d'horloge ; elle fume, par terre", 0, 9, (c) => v(m3([-1.2, 1.9, 7.4], [-1.35, 1.75, 6.7], lisse(c.p)), m3([-1.2, 2.25, 0.3], [-1.22, 1.95, 0.4], lisse(c.p)), 50, 0.5, 0.48, { flou: 0.25 })),
  // 2. JE CUIS, LÀ
  P("s2p1", "« J'ai mis mon manteau. Mon bonnet. »", 1, 0, (c) => { const e = E(N(c)); return v(plus(m3([-0.15, 1.7, 7.2], [0.0, 1.75, 6.7], lisse(c.p)), coup(c.T, e.montreM, 0.02)), [-0.3, 1.65, 1.1], 50, 0.5, 0.52, { flou: 0.35 }); }),
  P("s2p2", "l'écharpe s'ouvre ; un voisin fait griller son chamallow", 1, 6, (c) => v(m3([0.35, 1.8, 7.9], [0.0, 1.75, 7.3], lisse(c.p)), [-0.35, 1.8, 1.15], 50, 0.5, 0.5, { flou: 0.35 })),
  P("s2p3", "« Attends, je t'ai pas raconté ! »", 1, 11, (c) => v(m3([0.95, 1.85, 4.1], [1.3, 1.8, 3.5], lisse(c.p)), [1.9, 1.75, -4.0], 50, 0.5, 0.5, { flou: 0.2 })),
  // 3. LES TROIS ÉTAPES
  P("s3p1", "ma ville : à chaque porte, un parent « part »", 2, 0, (c) => v(m3([-1.3, 1.95, 10.2], [0.5, 1.85, 9.6], lisse(c.p)), m3([-0.35, 1.85, 1.0], [0.15, 1.85, 1.0], lisse(c.p)), 50, 0.5, 0.5, { flou: 0.05 })),
  P("s3p2", "le panneau : BON, BON, BON", 2, 8, (c) => v(m3([0.45, 1.85, 9.0], [0.25, 1.85, 8.4], lisse(c.p)), [0.14, 1.8, 0.8], 50, 0.5, 0.5, { flou: 0.3 })),
  P("s3p3", "le « bon » sur les genoux", 2, 13, bon(0)), P("s3p4", "le « bon » debout", 2, 20, bon(1)), P("s3p5", "le « bon » devant la porte", 2, 26, bon(2)),
  P("s3p6", "« Le pire. »", 2, 31, (c) => v(m3([0.8, 1.8, 8.5], [0.85, 1.75, 7.8], lisse(c.p)), [0.72, 1.7, 0.6], 50, 0.5, 0.5, { flou: 0.2 })),
  // 4. QUARANTE
  P("s4p1", "dans le couloir…", 3, 0, (c) => v(m3([0.3, 1.8, 8.4], [0.2, 2.1, 10.2], lisse(c.p)), m3([0, 1.7, 2.6], [0, 1.9, 1.6], lisse(c.p)), 50, 0.5, 0.5, { flou: 0.05 })),
  P("s4p2", "quarante enfants en manteau, à perte de vue", 3, 3, (c) => v(m3([0.0, 2.6, 10.4], [0.0, 3.7, 13.4], lisse(c.p)), m3([0, 1.95, 1.2], [0, 1.95, -0.6], lisse(c.p)), 50, 0.5, 0.49, { flou: 0.0 })),
  // 5. L'ANCIEN
  P("s5p1", "« Moi, je suis venu pour un café. »", 4, 0, (c) => v(m3([0.5, 1.75, 8.6], [0.35, 1.7, 8.1], lisse(c.p)), [0.3, 1.75, -0.1], 50, 0.5, 0.5, { flou: 0.2 })),
  P("s5p2", "« J'étais en CE1. » : la toise", 4, 6, (c) => v(m3([0.1, 1.85, 8.5], [0.35, 1.9, 8.1], lisse(c.p)), [0.3, 1.85, -0.1], 50, 0.5, 0.5, { flou: 0.1 })),
  P("s5p3", "« Il a une barbe, le mec ! »", 4, 9, (c) => v(m3([0.55, 1.7, 9.0], [0.4, 1.7, 8.5], lisse(c.p)), [0.36, 1.7, 0.0], 50, 0.5, 0.5, { flou: 0.25 })),
  // 6. LA VILLE COULOIR
  P("s6p1", "l'école, sous la console", 5, 0, (c) => v(m3([0.35, 2.4, 9.5], [0.1, 2.3, 8.9], lisse(c.p)), [0.16, 1.75, -0.1], 50, 0.5, 0.5, { flou: 0.1 })),
  P("s6p2", "le marché, sur le meuble à chaussures", 5, 4, (c) => v(m3([0.45, 2.05, 9.3], [0.2, 2.0, 8.8], lisse(c.p)), [0.1, 1.95, 0.0], 50, 0.5, 0.5, { flou: 0.1 })),
  P("s6p3", "l'équipe de foot : la doudoune arrête tout", 5, 6, (c) => { const e = E(N(c)), k = k01(c.T, e.tir - 0.1, e.but); return v(plus(m3([0.5, 1.7, 6.0], [0.3, 1.75, 5.0], k), coup(c.T, e.but, 0.08)), [-0.1, 1.6, -1.6], 50, 0.5, 0.5, { flou: 0.05 }); }),
  P("s6p4", "les chips de l'apéro ; un bruit de clés : tout le monde se tourne", 5, 10, (c) => v(m3([0.0, 1.95, 9.3], [0.35, 1.9, 8.8], lisse(c.p)), [0.18, 1.85, 0.1], 50, 0.5, 0.5, { flou: 0.15 })),
  // 7. DEUX SECONDES
  P("s7p1", "le manteau tombe : la paix", 6, 0, (c) => { const e = E(N(c)); return v(plus(m3([0.35, 1.75, 7.4], [0.0, 1.65, 6.6], lisse(c.p)), coup(c.T, e.sol, 0.05)), [0, 1.6, 0.9], 50, 0.5, 0.5, { flou: 0.2 }); }),
  P("s7p2", "« Tu t'habilles pas ?! »", 6, 5, (c) => { const e = E(N(c)); return v(plus(m3([-0.25, 1.8, 9.3], [0.1, 1.75, 8.9], lisse(c.p)), coup(c.T, e.surgit + 0.22, 0.05)), [0.05, 1.7, 0.9], 50, 0.5, 0.5, { flou: 0.2 }); }),
  P("s7p3", "« Je le remets. »", 6, 13, (c) => v(m3([-0.55, 1.7, 7.0], [-0.35, 1.7, 6.6], lisse(c.p)), [-0.3, 1.6, 1.0], 50, 0.5, 0.5, { flou: 0.25 })),
  P("s7p4", "il est DÉJÀ rassis", 6, 16, (c) => v(m3([-0.6, 1.8, 8.2], [-0.6, 1.75, 7.7], lisse(c.p)), [-0.78, 1.85, 0.2], 50, 0.5, 0.5, { flou: 0.2 })),
  // 8. LA POIGNÉE
  P("s8p1", "« Et là… » : tout le couloir se tait", 7, 0, (c) => v(m3([-0.15, 1.9, -7.5], [-0.05, 1.85, -7.2], lisse(c.p)), [-0.04, 1.75, 0.2], 56, 0.5, 0.5, { flou: 0.1 })),
  P("s8p2", "il touche la poignée ; la lumière passe sous la porte", 7, 2, (c) => v(m3([0.7, 1.85, 0.9], [0.95, 1.75, -0.2], lisse(c.p)), m3([0.8, 1.8, -7.0], [0.95, 1.75, -7.0], lisse(c.p)), 50, 0.5, 0.5, { flou: 0.15, vig: 0.2 })),
  P("s8p3", "quarante enfants se lèvent d'un même mouvement", 7, 6, (c) => v(m3([0.05, 2.5, -7.3], [-0.05, 3.7, -7.5], lisse(c.p)), m3([-0.02, 1.8, 0.3], [-0.02, 1.75, 1.2], lisse(c.p)), 56, 0.5, 0.5, { flou: 0.0, vig: 0.18 })),
  P("s8p4", "« Ah ! Et le jardin… » : la lumière s'éteint", 7, 11, (c) => v(m3([-0.45, 1.85, 1.6], [-0.7, 1.8, 1.1], lisse(c.p)), [-0.64, 1.75, -6.8], 50, 0.5, 0.5, { flou: 0.15 })),
  P("s8p5", "les quarante pompons retombent en vague", 7, 16, (c) => v(m3([-0.05, 3.7, -7.5], [-0.05, 3.2, -7.4], lisse(c.p)), m3([-0.02, 1.75, 1.2], [-0.02, 1.7, 0.9], lisse(c.p)), 56, 0.5, 0.5, { flou: 0.0 })),
  P("s8p6", "« NON ! »", 7, 19, (c) => { const e = E(N(c)); return v(plus(m3([0.7, 1.95, -5.2], [0.9, 1.9, -4.4], k01(c.T, e.non - 0.1, e.non + 0.5)), coup(c.T, e.non, 0.06)), [0.94, 1.9, 0.0], 50, 0.5, 0.52, { flou: 0.45 }); }),
  // 9. LA VITRE
  P("s9p1", "enfin, la voiture", 8, 0, (c) => v(m3([-0.6, 2.0, 11.2], [0.1, 1.95, 10.6], lisse(c.p)), [0.72, 1.8, 0.6], 50, 0.5, 0.53, { flou: 0.1 })),
  P("s9p2", "le moteur tourne ; tonton court en chaussons", 8, 3, (c) => v(m3([-0.5, 2.0, 10.6], [-0.9, 1.95, 10.1], lisse(c.p)), m3([-0.2, 1.75, 0.2], [-0.55, 1.75, 0.3], lisse(c.p)), 50, 0.5, 0.54, { flou: 0.0 })),
  P("s9p3", "il tape à la vitre", 8, 7, (c) => { const e = E(N(c)); return v(plus(m3([-1.0, 1.95, 10.3], [-1.15, 1.95, 9.7], lisse(c.p)), coup(c.T, e.tape + 0.4, 0.03)), [-0.6, 1.75, 0.3], 50, 0.5, 0.54, { flou: 0.1 }); }),
  P("s9p4", "« Au fait ! »", 8, 11, (c) => v(m3([-0.9, 1.9, 10.2], [-1.15, 1.9, 9.6], lisse(c.p)), [-0.6, 1.75, 0.3], 50, 0.5, 0.54, { flou: 0.15 })),
  P("s9p5", "« Papa, baisse pas la vitre ! » : elle s'accroche à la manivelle", 8, 14, (c) => v(m3([-0.85, 2.1, 9.5], [-0.65, 2.1, 9.0], lisse(c.p)), [-0.55, 1.9, 0.2], 50, 0.5, 0.5, { flou: 0.1 })),
  P("s9p6", "trois millimètres", 8, 19, (c) => v(m3([-1.35, 2.35, 9.3], [-1.15, 2.35, 8.7], lisse(c.p)), [-0.75, 2.15, 0.3], 50, 0.5, 0.48, { flou: 0.05 })),
  P("s10p1", "« Mais vous vous êtes vus HIER ! »", 9, 0, (c) => { const e = E(N(c)); return v(plus(m3([-0.75, 2.3, 10.9], [-0.4, 2.35, 10.3], lisse(c.p)), coup(c.T, e.hier, 0.07)), [-0.5, 2.2, 0.2], 50, 0.5, 0.5, { flou: 0.1 }); }),
  // 11. PUISQUE C'EST ÇA
  P("s11p1", "« Bon. » : c'est elle qui claque ses genoux", 10, 0, (c) => { const e = E(N(c)); return v(plus(m3([-0.2, 1.75, 7.4], [0.1, 1.7, 6.8], lisse(c.p)), coup(c.T, e.bonS + 0.08, 0.05)), [0, 1.6, 0.9], 50, 0.5, 0.5, { flou: 0.2 }); }),
  P("s11p2", "« Moi, je retourne jouer. »", 10, 5, (c) => v(m3([0.1, 1.75, 7.6], [0.05, 1.75, 8.0], lisse(c.p)), m3([0.0, 1.65, 1.0], [0.15, 1.65, 1.0], lisse(c.p)), 50, 0.5, 0.5, { flou: 0.15 })),
  // 12. LE RETOURNEMENT
  P("s12p1", "le cadre du début : eux, en manteau, au même endroit", 11, 0, (c) => v(m3(CADRE0[0], [0.6, 1.75, 8.6], lisse(c.p)), CADRE0[1], 50, 0.5, 0.52, { flou: 0.1 })),
  P("s12p2", "« Encore cinq minutes ! »", 11, 5, (c) => v(m3([0.35, 1.75, 7.6], [-0.05, 1.75, 7.1], lisse(c.p)), [-0.05, 1.65, 1.0], 50, 0.5, 0.5, { flou: 0.2 })),
  P("s12p3", "« Ça fait trois heures qu'on t'attend ! »", 11, 9, (c) => v(m3([0.62, 1.75, 9.0], [0.35, 1.75, 8.5], lisse(c.p)), m3(CADRE0[1], [0.2, 1.92, 0.4], lisse(c.p)), 50, 0.5, 0.52, { flou: 0.1 })),
  P("s13p1", "elle nous regarde. Longuement. La porte s'ouvre toute seule.", 11, 15, (c) => v(m3([0.6, 1.75, 9.3], [0.45, 1.7, 8.4], lisse(c.p)), [-0.22, 1.7, 1.2], 50, 0.5, 0.5, { flou: 0.1 })),
  // 13. ET CHEZ TOI ?
  P("s14p1", "et chez toi, un « on y va » ? papa lève juste un doigt", 13, 0, (c) => { const d = N(c), k = lisse((c.T - t(d, 13, 0)) / 4.6); return v(m3([0.5, 1.8, 9.1], [0.2, 1.75, 8.4], k), [0.12, 1.75, 1.2], 50, 0.5, 0.5, { flou: 0.1 }); }),
];
