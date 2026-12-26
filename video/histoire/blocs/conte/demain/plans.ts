/** Humour-demain — les plans : coupes sur les mots, les Théo ENTIERS, UN cadre fixe pour toutes les arrivées, chaque plan bouge. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import type { EtatA } from "../atelier/Scene";
import { E, N, TAB, fen, k01, lisse, mel, type V3 } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA { const q = o.flou ?? 0.2, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]); return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.14, contraste: 1.07, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } }; }
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Cadre par les PIEDS : le sol sous (x, z) tombe à 83 % de la hauteur. */
const sol = (pos: V3, x: number, z: number, o: O & { fov?: number; pied?: number } = {}): EtatA => vue(viser(pos, [x, 0, z], o.fov ?? 50, 0.5, o.pied ?? 0.835), [x, 1.5, z], o);
const v = (pos: V3, s: V3, fov = 50, sx = 0.5, sy = 0.48, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Petit choc de caméra à `t0`. */
const coup = (T: number, t0: number, a = 0.06): V3 => secousse(T, a * fen(T, t0, t0 + 0.02, t0 + 0.08, t0 + 0.3));
/** LE cadre des arrivées : la porte jaune, son volet et son ampoule, deux Théo au premier plan ; il avance à peine. */
const arrivee = (p: number, q: V3 = [0, 0, 0]): EtatA => sol(plus(m3([1.2, 2.05, 6.75], [1.2, 1.98, 6.35], lisse(p)), q), 1.2, -0.75, { pied: 0.85, flou: 0.05 });

export const PLANS_DEMAIN: PlanGen[] = [
  // 1. LE MOI DE DEMAIN
  P("s1p1", "la porte jaune s'ouvre d'un coup de pied : un autre Théo, une tour d'assiettes", 0, 0, (c) => { const k = 1 - (1 - Math.min(1, c.T / 0.95)) ** 2.4; return vue(melCam(viser(plus([-0.5, 1.45, 3.3], coup(c.T, 0.16, 0.05)), [0.75, 0, -1.9], 52, 0.5, 0.86), viser([0.7, 1.7, 4.75], [0.66, 0, -1.35], 50, 0.5, 0.86), k), [0.7, 1.6, -1.8], { flou: 0.05, texte: 1 }); }),
  P("s1p2", "nez à nez : même mèche, même grimace, au même instant", 0, 4, (c) => sol(m3([0.95, 1.6, 4.7], [0.62, 1.6, 4.25], lisse(c.p)), 0.6, -1.3, { pied: 0.87, flou: 0.2, texte: 1 })),
  P("s1p3", "la page du calendrier se colle sur sa figure", 0, 8, (c) => sol(plus(m3([0.2, 1.65, 4.9], [0.42, 1.6, 4.6], lisse(c.p)), coup(c.T, E(N(c)).colle, 0.05)), 0.6, -1.3, { pied: 0.875, flou: 0.15, texte: 1 - k01(c.T, E(N(c)).c("s2p1") - 0.12, E(N(c)).c("s2p1") - 0.02) })),
  // 2. C'EST MOI
  P("s2p1", "« Je ferai ça demain, je ferai ça… »", 1, 0, (c) => sol(m3([1.35, 1.75, 4.5], [0.95, 1.7, 4.0], lisse(c.p)), 0.66, -1.3, { flou: 0.2 })),
  P("s2p2", "l'assiette glisse, il la rattrape et la repose", 1, 5, (c) => sol(m3([0.1, 1.95, 4.6], [0.35, 1.85, 4.3], lisse(c.p)), 0.62, -1.3, { flou: 0.15 })),
  P("s2p3", "« Mais demain, c'est MOI ! »", 1, 10, (c) => sol(plus(m3([0.85, 1.65, 4.6], [0.72, 1.58, 4.0], lisse(c.p)), coup(c.T, E(N(c)).moi, 0.05)), 0.66, -1.3, { flou: 0.25 })),
  P("s2p4", "« Ah. »", 1, 15, (c) => v(m3([0.35, 1.8, 1.55], [0.3, 1.8, 1.3], lisse(c.p)), [0.12, 1.86, -1.2], 46, 0.5, 0.44, { flou: 0.7 })),
  // 3. LES TRUCS
  P("s3p1", "« C'est vrai que je lui laisse des trucs. »", 2, 0, (c) => sol(m3([3.5, 1.8, 5.2], [3.2, 1.8, 4.8], lisse(c.p)), 0.62, -0.75, { flou: 0.15 })),
  P("s3p2", "la vaisselle", 2, 9, (c) => sol(m3([-3.9, 1.8, 4.1], [-4.35, 1.8, 3.7], lisse(c.p)), -4.4, -2.0, { flou: 0.1 })),
  P("s3p3", "l'exposé : vide", 2, 11, (c) => sol(m3([-0.2, 1.75, 6.7], [-0.6, 1.7, 6.1], lisse(c.p)), -0.95, 1.2, { flou: 0.2 })),
  P("s3p4", "le yaourt", 2, 12, (c) => sol(m3([3.1, 1.85, 6.2], [3.4, 1.85, 5.8], lisse(c.p)), 3.15, -1.9, { flou: 0.1 })),
  P("s3p5", "« Quel yaourt ?! »", 2, 14, (c) => sol(m3([2.5, 1.7, 4.8], [2.75, 1.7, 4.4], lisse(c.p)), 2.72, -1.9, { flou: 0.2 })),
  P("s3p6", "derrière le radiateur, quelque chose bouge", 2, 17, (c) => sol(plus(m3([3.6, 1.85, 6.4], [3.2, 1.8, 6.0], lisse(c.p)), coup(c.T, E(N(c)).bouge, 0.05)), 2.95, -1.8, { flou: 0.05 })),
  // 4. APRÈS-DEMAIN
  P("s4p1", "la porte s'est rouverte : après-demain, en pyjama", 3, 0, (c) => arrivee(c.p)),
  P("s4p2", "« C'est qui qui a dit : après-demain, au pire ? »", 3, 6, (c) => sol(m3([1.4, 1.9, 6.3], [1.2, 1.85, 5.9], lisse(c.p)), 1.21, -1.3, { flou: 0.1 })),
  P("s4p3", "« C'est lui ! — C'est lui ! »", 3, 18, (c) => sol(plus(m3([1.05, 2.5, 5.6], [1.2, 2.45, 5.2], lisse(c.p)), coup(c.T, E(N(c)).lui2, 0.03)), 1.2, -0.7, { flou: 0.1 })),
  // 5. LE PLÂTRE
  P("s5p1", "mercredi claque, jeudi passe en skate, vendredi a un plâtre", 4, 0, (c) => { const e = E(N(c)); return arrivee(c.p, plus(coup(c.T, e.claque1 + 0.16, 0.05), plus(coup(c.T, e.claque2 + 0.15, 0.05), coup(c.T, e.platre + 0.8, 0.04)))); }),
  P("s5p2", "« Jeudi. Le skate. Évite. »", 4, 6, (c) => sol(m3([0.9, 1.75, 4.7], [0.7, 1.7, 4.35], lisse(c.p)), 0.62, -1.6, { flou: 0.05 })),
  // 6. LA PANCARTE
  P("s6p1", "la pancarte entre la première, et cogne", 5, 0, (c) => arrivee(c.p, coup(c.T, E(N(c)).cogne, 0.06))),
  // 7. ON A VOTÉ
  P("s7p1", "réunion très sérieuse, une louche pour maillet", 6, 0, (c) => { const e = E(N(c)); return sol(plus(m3([-1.6, 4.4, 10.0], [-2.1, 4.1, 9.5], lisse(c.p)), plus(coup(c.T, e.tape1, 0.03), coup(c.T, e.tape2, 0.03))), TAB[0], 1.3, { fov: 52, pied: 0.8, flou: 0.0 }); }),
  P("s7p2", "« HIER ! » : sept index vers le dessous de la table", 6, 10, (c) => sol(plus(m3([-2.2, 3.7, 10.7], [-2.2, 3.5, 10.2], lisse(Math.min(1, c.p * 1.5))), coup(c.T, E(N(c)).hier, 0.06)), TAB[0], 1.3, { fov: 52, pied: 0.8, flou: 0.0 })),
  // 8. HIER
  P("s8p1", "sous la nappe, hier dort", 7, 0, (c) => sol(m3([-2.2, 1.7, 10.6], [-2.2, 1.45, 10.1], lisse(c.p)), -2.2, 1.6, { fov: 48, pied: 0.68, flou: 0.05 })),
  P("s8p2", "un œil, un carré, et il le referme", 7, 6, (c) => v(m3([-2.6, 0.95, 5.9], [-2.75, 0.85, 5.5], lisse(c.p)), [-2.6, 0.42, 1.2], 50, 0.5, 0.57, { flou: 0.1 })),
  P("s8p3", "« Classique. »", 7, 9, (c) => sol(m3([-1.0, 1.6, 9.0], [-1.3, 1.55, 8.5], lisse(c.p)), -1.62, 1.3, { pied: 0.69, flou: 0.1 })),
  // 9. PARFAIT
  P("s9p1", "ma grande sœur est entrée", 8, 0, (c) => arrivee(c.p)),
  P("s9p2", "« Sept ? »", 8, 6, (c) => sol(m3([1.0, 2.9, 10.2], [1.3, 2.8, 9.7], lisse(c.p)), 1.2, 0.8, { pied: 0.8, flou: 0.0 })),
  P("s9p3", "« Parfait. Un par pièce. »", 8, 8, (c) => sol(m3([1.5, 2.3, 10.0], [1.25, 2.2, 9.4], lisse(c.p)), 1.2, 2.2, { pied: 0.835, flou: 0.1 })),
  // 10. DOUZE MINUTES
  P("s10p1", "douze minutes : tout vole, tout s'empile, tout se fige", 9, 0, (c) => { const e = E(N(c)), u = Math.min(1, (c.T - e.ballet) / (e.fige - e.ballet)), k = u < 1 ? 0.5 * u * u + 0.5 * u : 1, q = Math.max(0, c.T - e.fige), a = mel(-0.42, 0.3, k) + 0.035 * q, r = mel(7.4, 10.9, lisse(k)) - 0.22 * q, C: V3 = [mel(-3.5, -0.72, k), 0, -1.6]; return v([C[0] + r * Math.sin(a), mel(2.6, 3.0, k), C[2] + r * Math.cos(a)], [C[0], mel(1.7, 2.0, k), C[2]], 52, 0.5, 0.58, { flou: 0.0, vig: 0.15 }); }),
  P("s10p2", "« j'ai rien laissé à demain »", 9, 8, (c) => sol(m3([0.5, 1.7, 6.1], [0.95, 1.75, 5.7], lisse(c.p)), 1.2, -1.0, { flou: 0.05 })),
  P("s10p3", "« Merci, frérot. »", 9, 13, (c) => sol(m3([0.55, 2.0, 6.7], [0.25, 1.95, 6.25], lisse(c.p)), 0.55, -0.5, { flou: 0.05 })),
  // 11. SOIXANTE-DIX ANS
  P("s11p1", "la porte s'est rouverte ; l'ampoule grésille", 10, 0, (c) => arrivee(c.p)),
  P("s11p2", "« Moi. Soixante-dix ans. »", 10, 5, (c) => sol(m3([0.95, 1.8, 5.1], [0.75, 1.75, 4.75], lisse(c.p)), 0.74, -1.5, { flou: 0.15 })),
  P("s11p3", "« Dis-moi que t'as rendu l'exposé. »", 10, 8, (c) => sol(m3([-1.9, 2.35, 7.6], [-2.2, 2.25, 7.1], lisse(c.p)), -2.18, 1.0, { flou: 0.1, pied: 0.77 })),
  P("s11p4", "« J'le fais demain. » : l'ampoule saute", 10, 13, (c) => v(m3([-3.3, 2.9, 8.9], [-3.1, 2.85, 8.4], lisse(c.p)), [-1.66, 1.8, 0.0], 49, 0.5, 0.5, { flou: 0.0 })),
  // 12. ET TOI ?
  P("s12p1", "et toi, qu'est-ce que t'as laissé au toi de demain ?", 11, 0, (c) => v(m3([-3.1, 3.35, 9.0], [-2.75, 3.3, 8.4], lisse(c.p)), [-1.2, 1.55, 0.0], 38, 0.4, 0.545, { flou: 0.0 })),
];
