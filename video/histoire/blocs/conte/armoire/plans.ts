/** « Dans ma ville, quand ta mère cherche… » (humour-maman-trouve) — les plans : coupes sur les mots, personnages entiers, un mouvement autour de chaque coupe ; LE GESTE toujours dans le MÊME cadre (`cadreGeste`). */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";

import { E, GESTE, G_COURSES, G_MAMAN, G_PIRATE, G_YANIS, descente, type Lieu4 } from "./histoire";
import { FONT } from "./lieux";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; chaud?: number; contraste?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: 1.2, contraste: o.contraste ?? 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
/** Le cadre du GESTE, dans le repère de celui qui montre : la même image pour les quatre. */
const cadreGeste = (c: { p: number }, g: Lieu4, o: O = {}): EtatA => { const e = g.e, k = lisse(c.p), a = (q: V3): V3 => [g.p[0] + q[0] * e, g.p[1] + q[1] * e, g.p[2] + q[2] * e], C = GESTE.cam; return v(a([C[0], C[1], C[2] + 0.35 - 0.7 * k]), a(GESTE.vers), GESTE.fov, 0.5, 0.5, { flou: 0.12, vig: 0.2, contraste: 1.1, ...o }); };

export const PLANS_ARMOIRE: PlanGen[] = [
  // 1. ALLÔ, MAMAN ?
  P("s1p1", "Yanis en rappel le long d'une falaise de t-shirts : la corde file, un pull géant lui tombe dessus", 0, 0, (c) => { const y = descente(N(c), c.T), k = Math.min(1, c.t / 0.9); return v([mel(1.2, -1.1, k), y + mel(5.6, 3.1, k), mel(5.4, 6.0, k)], [-0.4, y + mel(1.3, 1.75, k), 0], mel(54, 52, k), 0.5, 0.5, { flou: 0.05, texte: 1 }); }),
  P("s1p2", "sa tête ressort par le col, dix tailles trop grand", 0, 3, (c) => { const y = descente(N(c), c.T), k = pose(c, 0.8); return v([mel(-1.9, -0.8, k), y + mel(1.7, 2.3, k), mel(7.0, 6.0, k)], [-0.48, y + 1.55, 0.2], 48, 0.5, 0.47, { flou: 0.25, texte: 1 - k01(c.T, E(N(c)).jette - 0.3, E(N(c)).jette - 0.1) }); }),
  P("s1p3", "le canyon, immense : le pull repart dans la brume", 0, 7, (c) => { const y = descente(N(c), c.T), k = lisse(c.p); return v([mel(-1.0, -2.6, k), y + mel(3.4, 4.6, k), mel(7.0, 9.4, k)], [mel(0.0, 0.25, k), y + mel(1.1, 0.6, k), -0.4], 54, 0.5, 0.46, { flou: 0.03, texte: 0 }); }),
  // 2. LE CAMP
  P("s2p1", "une corde, un casque : clic", 1, 0, (c) => v(m3([0.1, 1.9, 6.3], [0.75, 1.75, 5.9], pose(c, 0.9)), [0.75, 1.35, 0.9], 46, 0.5, 0.46, { flou: 0.35 })),
  P("s2p2", "un monsieur : il cherche ses chaussettes", 1, 5, (c) => v(m3([0.1, 1.95, 8.3], [-0.7, 1.8, 7.5], lisse(c.p)), [-0.52, 1.35, 0], 47, 0.5, 0.46, { flou: 0.2 })),
  P("s2p3", "« Depuis le CP. Courage, petit. »", 1, 13, (c) => v(m3([-0.95, 1.75, 7.3], [-0.6, 1.7, 6.6], lisse(c.p)), [-0.52, 1.35, -0.1], 47, 0.5, 0.46, { flou: 0.4 })),
  // 3. LES CRIS
  P("s3p1", "« MAMAAAN ! » : le pull pend juste derrière sa tente", 2, 0, (c) => { const e = E(N(c)); return v(plusV(m3([1.3, 2.1, 7.2], [1.3, 2.1, 8.0], pose(c, 0.8)), secousse(c.T, 0.03 * fen(c.T, e.maman, e.maman + 0.05, e.maman + 0.4, e.maman + 0.6))), [1.25, 1.75, 0], 49, 0.5, 0.46, { flou: 0.04 }); }),
  P("s3p2", "la mère essuie une assiette", 2, 8, (c) => v(m3([0.5, 1.9, 7.0], [0.05, 1.85, 6.2], lisse(c.p)), [-0.1, 1.5, 0.2], 45, 0.5, 0.47, { flou: 0.3 })),
  P("s3p3", "« OUI ! »", 2, 12, (c) => v(m3([0.7, 1.6, 7.0], [0.95, 1.6, 5.9], pose(c, 0.9)), [1.05, 1.35, 0.9], 48, 0.5, 0.46, { flou: 0.4 })),
  P("s3p4", "« Si je viens… » : le duel", 2, 15, (c) => v(m3([-0.9, 1.1, 7.4], [-0.3, 1.0, 6.2], lisse(c.p)), [-0.12, 1.45, 0.2], 46, 0.5, 0.49, { flou: 0.2, vig: 0.24, contraste: 1.12 })),
  P("s3p5", "le ciel du canyon s'assombrit", 2, 20, (c) => { const e = E(N(c)); return v(plusV(m3([0.1, 1.5, 7.2], [0.2, 1.3, 7.9], lisse(c.p)), secousse(c.T, 0.05 * fen(c.T, e.eclair, e.eclair + 0.04, e.eclair + 0.2, e.eclair + 0.5))), [0.15, 1.95, 0], 51, 0.5, 0.5, { flou: 0.04, vig: 0.24 }); }),
  // 4. LA VILLE
  P("s4p1", "la rue vit… et se fige sur « ça »", 3, 0, (c) => { const k = lisse(c.p); return v(m3([1.5, 2.8, 11.6], [0.2, 2.4, 9.6], k), [-0.1, 1.9, -0.4], 52.5, 0.5, 0.47, { flou: 0.04 }); }),
  P("s4p2", "même les pigeons s'arrêtent, main dans l'aile", 3, 8, (c) => { const k = pose(c, 1.4), a = mel(0.62, -0.12, 0.55 * k + 0.45 * c.p), C: V3 = [-0.24, 1.0, FONT[2] + 1.43]; return v([C[0] + 0.12 + 4.4 * Math.sin(a), mel(2.1, 1.55, k), C[2] + mel(5.2, 4.2, k) * Math.cos(a)], [C[0] + 0.05, C[1] + 0.1, C[2]], 45, 0.5, 0.46, { flou: 0.3 }); }),
  // 5. ELLE ARRIVE
  P("s5p1", "les portes du ciel s'ouvrent", 4, 0, (c) => v(m3([0.5, 1.5, 7.3], [0.7, 1.3, 7.9], pose(c, 0.7)), [0.8, 1.9, 0], 51, 0.5, 0.5, { flou: 0.02 })),
  P("s5p2", "une armoire, toute petite ; une seconde", 4, 2, (c) => cadreGeste({ p: 0 }, G_MAMAN, { flou: 0.08, vig: 0.13 })),
  P("s5p3", "« Et là, c'est quoi ? »", 4, 4, (c) => cadreGeste(c, G_MAMAN)),
  P("s6p1", "plié, repassé : son visage se vide", 5, 0, (c) => v(m3([-0.35, 1.85, 7.4], [0.2, 1.75, 6.6], lisse(c.p)), [0.42, 1.55, 0.2], 46, 0.5, 0.46, { flou: 0.15, vig: 0.18 })),
  P("s6p2", "la tente, plantée DEVANT", 5, 5, (c) => v(m3([1.2, 1.95, 8.9], [0.2, 1.85, 8.1], pose(c, 1.2)), [0.05, 1.5, 0.3], 49, 0.5, 0.46, { flou: 0.1 })),
  // 6. TOUTES LES MÈRES ; LE PIRATE
  P("s7p1", "un immeuble en coupe : six mères, six lumières", 6, 0, (c) => v(m3([1.4, 6.6, 15.2], [0.1, 5.6, 13.4], lisse(c.p)), [0, 5.35, 0], 47, 0.5, 0.47, { flou: 0.0 })),
  P("s7p2", "le pirate cherche… assis dessus", 6, 9, (c) => v(m3([-0.9, 1.8, 8.0], [0.5, 1.7, 7.0], lisse(c.p)), [0.55, 1.45, 0.3], 48, 0.5, 0.46, { flou: 0.12 })),
  P("s7p3", "sa mère est venue", 6, 17, (c) => v(m3([0.4, 1.7, 8.4], [-0.1, 1.75, 7.9], lisse(c.p)), [-0.15, 1.45, 0.4], 48, 0.5, 0.46, { flou: 0.1 })),
  P("s7p4", "« Et là, c'est quoi ? » (la mère du pirate)", 6, 21, (c) => cadreGeste(c, G_PIRATE)),
  P("s7p5", "il était assis dessus, le gars", 6, 26, (c) => v(m3([1.4, 1.75, 7.4], [0.4, 1.75, 8.4], pose(c, 1.1)), [0.24, 1.5, 0.4], 48, 0.5, 0.46, { flou: 0.12 })),
  // 7. LES SAVANTS
  P("s8p1", "trois savants, un œil chacun ; derrière eux, quelqu'un attend son tour", 7, 0, (c) => { const k = pose(c, 1.6); return v(m3([-1.4, 1.95, 7.9], [0.1, 1.9, 8.0], k), m3([0.1, 1.6, -1.0], [0.28, 1.6, -0.6], k), 48, 0.5, 0.46, { flou: 0.05, vig: 0.18 }); }),
  P("s8p2", "un télescope à deux milliards", 7, 5, (c) => v(m3([0.3, 2.2, 8.6], [-0.6, 1.4, 10.6], lisse(c.p)), m3([0.3, 2.4, -1], [0.4, 3.4, -1.2], lisse(c.p)), 54, 0.5, 0.48, { flou: 0.0, vig: 0.18 })),
  P("s8p3", "une maman passe avec ses courses", 7, 10, (c) => v(m3([-1.3, 1.9, 9.0], [-0.5, 2.0, 9.0], lisse(c.p)), m3([-0.55, 1.5, 0.3], [-0.35, 1.55, 0.3], lisse(c.p)), 49, 0.5, 0.46, { flou: 0.06, vig: 0.18 })),
  P("s8p4", "« Et là, c'est quoi ? » : « Bonjour. »", 7, 16, (c) => cadreGeste(c, G_COURSES)),
  P("s8p5", "« BONJOUR ?! »", 7, 22, (c) => v(plusV(m3([0.0, 1.7, 6.3], [0.15, 1.75, 7.0], pose(c, 0.4)), secousse(c.T, 0.03 * k01(c.t, 0.02, 0.05) * (1 - k01(c.t, 0.25, 0.5)))), [0.1, 1.5, 0.4], 50, 0.5, 0.46, { flou: 0.08, vig: 0.18 })),
  // 8. MAIS COMMENT VOUS FAITES ?!
  P("s9p1", "toutes les mères ; il tourne au milieu", 8, 0, (c) => { const a = mel(-0.42, 0.1, lisse(c.p)); return v([9.6 * Math.sin(a), mel(2.1, 2.5, c.p), 0.1 + 9.6 * Math.cos(a)], [0, 1.85, -0.4], 51, 0.5, 0.46, { flou: 0.02 }); }),
  P("s9p2", "« Ben… on regarde. » : les épaules, toutes ensemble", 8, 5, (c) => v(m3([0.35, 2.5, 10.2], [0.0, 2.35, 9.3], pose(c, 1.3)), [0, 1.85, -0.4], 51, 0.5, 0.46, { flou: 0.02 })),
  // 9. LES LUNETTES
  P("s10p1", "un matin, maman cherche ses lunettes", 9, 0, (c) => v(m3([0.9, 2.0, 8.4], [0.1, 1.9, 7.6], lisse(c.p)), [0.02, 1.55, 0.2], 48, 0.5, 0.46, { flou: 0.1 })),
  P("s10p2", "dans toute la maison", 9, 8, (c) => v(m3([-1.1, 2.0, 7.9], [-0.2, 2.1, 7.2], lisse(c.p)), [0.1, 1.65, 0.1], 50, 0.5, 0.46, { flou: 0.05 })),
  P("s10p3", "elles sont sur sa tête", 9, 12, (c) => v(m3([-0.4, 1.95, 8.2], [0.05, 1.9, 7.4], pose(c, 1.1)), [0.1, 1.35, 0.5], 47, 0.5, 0.46, { flou: 0.2 })),
  // 10. SON MOMENT
  P("s11p1", "au ralenti, la cape prend le vent", 10, 0, (c) => v(m3([-0.5, 0.9, 6.6], [-0.95, 0.75, 5.7], lisse(c.p)), m3([-0.8, 1.2, 0.5], [-0.75, 1.35, 0.5], lisse(c.p)), 48, 0.5, 0.48, { flou: 0.2, vig: 0.2, contraste: 1.1 })),
  P("s11p2", "tout le quartier est à sa fenêtre", 10, 4, (c) => v(m3([1.7, 3.8, 11.0], [0.2, 6.1, 12.6], lisse(c.p)), m3([0.1, 5.62, 0], [0, 6.05, 0], lisse(c.p)), 47, 0.5, 0.47, { flou: 0.0 })),
  P("s11p3", "« Et là… c'est quoi ? »", 10, 7, (c) => cadreGeste(c, G_YANIS, { vig: 0.3, contraste: 1.12 })),
  // 11. « C'ÉTAIT POUR VOIR SI TU REGARDAIS »
  P("s12p1", "elle baisse ses lunettes, lui tapote la joue ; le projecteur s'éteint", 11, 0, (c) => v(m3([0.25, 2.1, 7.8], [0.0, 1.95, 6.9], lisse(c.p)), [0.0, 1.65, 0.45], 46, 0.5, 0.46, { flou: 0.25, vig: 0.2 })),
  P("s12p2", "un bras entre, lui rend sa chaussette", 11, 6, (c) => v(m3([0.5, 1.75, 6.6], [0.1, 1.65, 7.1], lisse(c.p)), [0.18, 1.3, 0.6], 47, 0.5, 0.47, { flou: 0.4 })),
  // 12. ET TOI ?
  P("s13p1", "et toi ? derrière, la chaussette était sur l'oreille du chat", 12, 0, (c) => { const k = lisse(Math.min(1, c.p * 1.2)); return v(m3([-0.7, 1.85, 8.6], [0.25, 1.8, 7.9], k), m3([0.12, 1.45, 0.6], [0.2, 1.45, 0.6], k), 47, 0.5, 0.46, { flou: 0.1 }); }),
];
