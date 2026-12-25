/** Humour-avis — les plans : coupes sur les mots, les gens ENTIERS et leur panneau au-dessus de la tête, chaque plan bouge. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import type { EtatA } from "../atelier/Scene";
import { E, N, fen, k01, lisse, mel, type V3 } from "./histoire";

type O = { flou?: number; texte?: number; focus?: number; vig?: number };
/** `flou` 0 = tout net, 1 = fond très doux. */
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA { const q = o.flou ?? 0.25, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]); return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: 0.05, sat: 1.14, contraste: 1.07, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } }; }
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Cadre par les PIEDS : le sol sous (x, z) tombe à 83 % de la hauteur, les têtes et les panneaux prennent le reste. */
const sol = (pos: V3, x: number, z: number, o: O & { fov?: number; pied?: number } = {}): EtatA => vue(viser(pos, [x, 0, z], o.fov ?? 52, 0.5, o.pied ?? 0.835), [x, 1.5, z], o);
const v = (pos: V3, s: V3, fov = 50, sx = 0.5, sy = 0.48, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Petit choc de caméra à `t0`. */
const coup = (T: number, t0: number, a = 0.06): V3 => secousse(T, a * fen(T, t0, t0 + 0.02, t0 + 0.08, t0 + 0.3));

export const PLANS_AVIS: PlanGen[] = [
  // 1. DEUX ÉTOILES
  P("s1p1", "un panneau de cinq étoiles tombe du plafond et s'accroche ; trois étoiles s'éteignent", 0, 0, (c) => { const e = E(N(c)), k = 1 - (1 - Math.min(1, c.T / (e.accroche * 2.0))) ** 2.2; let q: V3 = [0, 0, 0]; for (const x of [e.accroche, ...e.clacs]) q = plus(q, coup(c.T, x, 0.035)); return vue(melCam(viser(plus([0.75, 4.7, 5.1], q), [-0.2, 3.95, 0.6], 50, 0.5, 0.5), viser(plus([0.28, 1.85, 7.5], q), [0.32, 0, 1.0], 50, 0.5, 0.85), k), [-0.25, 1.9, 1.0], { flou: 0.15, texte: 1 }); }),
  P("s1p2", "sa mère, d'un doigt très sérieux", 0, 4, (c) => sol(m3([-0.4, 1.7, 5.9], [-0.1, 1.65, 5.4], lisse(c.p)), 0.2, 0.75, { fov: 50, pied: 0.79, flou: 0.45, texte: 1 })),
  P("s1p3", "« Sur cinq. »", 0, 6, (c) => sol(m3([0.45, 1.75, 8.4], [0.14, 1.7, 7.9], lisse(c.p)), 0.12, 0.95, { flou: 0.2, texte: 1 - k01(c.T, E(N(c)).publie - 0.1, E(N(c)).publie) })),
  // 2. NON CONFORME
  P("s2p1", "« Chambre non conforme à la photo. » : la photo, puis la chambre", 1, 0, (c) => { const e = E(N(c)), k = k01(c.T, e.recule - 0.1, e.recule + 0.75); return vue(melCam(viser([-0.18, 1.7, 3.0], [-0.18, 1.62, 1.1], 52, 0.5, 0.42), viser(m3([0.2, 1.8, 8.1], [0.0, 1.75, 7.7], lisse(c.p)), [-0.12, 0, 0.5], 52, 0.5, 0.835), k), m3([-0.18, 1.62, 1.1], [-0.1, 1.75, 0.6], k), { flou: 0.05 }); }),
  P("s2p2", "« Quelle photo ?! » : un pull tombe du lustre", 1, 6, (c) => sol(plus(m3([-0.45, 2.0, 9.1], [-0.1, 2.1, 8.8], lisse(c.p)), coup(c.T, E(N(c)).pull + 0.6, 0.03)), 0.03, 0.95, { flou: 0.0 })),
  // 3. DANS MA VILLE
  P("s3p1", "dans ma ville, tout le monde a sa note", 2, 0, (c) => sol(m3([-1.0, 1.9, 9.2], [-0.15, 1.75, 8.6], lisse(c.p)), mel(-0.35, -0.05, lisse(c.p)), 1.1, { flou: 0.05 })),
  P("s3p2", "en dessous de trois étoiles : pas d'dessert", 2, 10, (c) => sol(plus(m3([1.0, 1.75, 7.8], [1.45, 1.65, 7.3], lisse(c.p)), coup(c.T, E(N(c)).rideau + 0.3, 0.06)), 1.36, -0.35, { flou: 0.05 })),
  // 4. TIÈDE
  P("s4p1", "« Bonjour reçu à huit heures. Tiède. »", 3, 0, (c) => sol(m3([-0.35, 1.85, 8.8], [0.2, 1.8, 8.4], lisse(c.p)), 0.17, 0.7, { flou: 0.25 })),
  P("s4p2", "« Tiède ?! »", 3, 6, (c) => sol(m3([-0.6, 1.6, 8.7], [-0.25, 1.65, 8.3], lisse(c.p)), 0.12, 1.0, { flou: 0.3 })),
  // 5. LE CHIEN
  P("s5p1", "même le chien l'a notée : une étoile", 4, 0, (c) => { const e = E(N(c)); return sol(plus(m3([-0.6, 1.9, 7.9], [-0.2, 1.8, 7.2], lisse(c.p)), coup(c.T, e.coupe, 0.03)), -0.17, 0.0, { flou: 0.15 }); }),
  P("s5p2", "« Croquettes : trois minutes de retard »", 4, 7, (c) => sol(m3([0.7, 1.6, 8.7], [0.4, 1.55, 8.1], lisse(c.p)), 0.4, 1.0, { flou: 0.2, pied: 0.81 })),
  P("s5p3", "« Il sait même pas écrire ! »", 4, 13, (c) => sol(m3([-0.5, 1.75, 9.0], [-0.2, 1.7, 8.6], lisse(c.p)), -0.14, 0.85, { flou: 0.2 })),
  P("s5p4", "« Il a fait une vidéo. »", 4, 19, (c) => sol(m3([1.7, 1.75, 7.8], [2.05, 1.75, 7.4], lisse(c.p)), 2.3, -0.75, { flou: 0.05 })),
  // 6. J'AI TOUT DONNÉ
  P("s6p1", "« Alors j'ai tout donné. »", 5, 0, (c) => sol(m3([0.45, 1.45, 7.7], [0.28, 1.5, 7.9], lisse(c.p)), 0.24, mel(-1.2, 1.05, lisse(c.p)), { fov: 50, flou: 0.2 })),
  P("s6p2", "la vaisselle", 5, 4, (c) => sol(m3([0.35, 1.65, 7.1], [0.08, 1.65, 6.7], lisse(c.p)), 0, 0.5, { flou: 0.35 })),
  P("s6p3", "le sourire", 5, 6, (c) => sol(m3([-0.4, 1.7, 7.7], [-0.05, 1.7, 7.2], lisse(c.p)), 0.16, 1.0, { flou: 0.35 })),
  P("s6p4", "elle tient la porte à un escargot", 5, 8, (c) => sol(m3([0.1, 1.65, 7.7], [0.25, 1.5, 7.3], lisse(c.p)), 0.4, 0.5, { flou: 0.1 })),
  // 7. DIX-HUIT MINUTES
  P("s7p1", "dix-huit minutes : la nuit tombe, la minuterie s'éteint, il fait demi-tour", 6, 0, (c) => sol(m3([0.25, 1.5, 7.3], [0.15, 1.55, 7.6], lisse(c.p)), 0.4, 0.5, { flou: 0.1 })),
  // 8. DEUX VIRGULE NEUF
  P("s8p1", "« Deux virgule neuf ! »", 7, 0, (c) => sol(m3([0.45, 1.85, 9.6], [0.2, 1.8, 9.0], lisse(c.p)), 0.12, 1.0, { flou: 0.2 })),
  P("s8p2", "« Allez, allez, allez… » : un brin de laine", 7, 4, (c) => sol(m3([-0.5, 1.55, 8.7], [-0.15, 1.6, 8.2], lisse(c.p)), 0.12, 1.0, { flou: 0.25 })),
  P("s8p3", "« ATCHOUM ! »", 7, 7, (c) => sol(plus(m3([0.25, 1.85, 8.3], [0.1, 1.8, 9.1], lisse(Math.min(1, c.p * 1.6))), coup(c.T, E(N(c)).atchoum, 0.1)), 0.12, 1.0, { flou: 0.1 })),
  P("s8p4", "« On n'a pas été prévenus. »", 7, 9, (c) => sol(m3([0.6, 1.75, 8.2], [0.3, 1.75, 7.7], lisse(c.p)), -0.02, 0.8, { flou: 0.3 })),
  // 9. PAS UN GRILLE-PAIN
  P("s9p1", "« MAIS J'SUIS PAS UN GRILLE-PAIN ! »", 8, 0, (c) => { const e = E(N(c)); return sol(plus(m3([0.2, 1.6, 8.9], [0.05, 1.75, 8.3], lisse(c.p)), secousse(c.T, 0.025 * fen(c.T, e.crie, e.crie + 0.1, e.crie + 1.6, e.crie + 1.9))), 0.05, 0.6, { fov: 54, pied: 0.81, flou: 0.1 }); }),
  P("s9p2", "« Ah non. » : mamie ne lève pas les yeux", 8, 6, (c) => sol(m3([0.08, 1.75, 9.5], [0.22, 1.75, 9.1], lisse(c.p)), 0.22, 0.6, { flou: 0.2 })),
  P("s9p3", "« Lui, il a quatre virgule huit. »", 8, 8, (c) => sol(m3([-0.15, 1.8, 7.8], [-0.42, 1.85, 6.9], lisse(c.p)), -0.44, 0.6, { flou: 0.15 })),
  // 10. CINQ ÉTOILES
  P("s10p1", "la cuisine s'éteint, cinq étoiles s'allument, montent, et la cuisine devient un ciel", 9, 0, (c) => { const e = E(N(c)), k = k01(c.T, e.murs - 0.15, e.murs + 1.35), q = Math.max(0, c.T - e.murs - 1.2); return vue(melCam(viser(m3([0.5, 1.85, 8.3], [0.35, 1.85, 7.8], lisse((c.T - e.noir) / 1.2)), [0.55, 0, 1.0], 52, 0.5, 0.79), viser([0.25 - 0.12 * q, 3.3, 14.6 + 0.25 * q], [0.1, 0, 0.6], 50, 0.5, 0.625), k), m3([0.4, 1.9, 0.6], [0.1, 3.4, 0.2], k), { flou: 0.0, vig: 0.16 }); }),
  P("s10p2", "elle le laisse gagner à la console", 9, 10, (c) => sol(m3([0.0, 1.85, 8.0], [0.2, 1.8, 7.5], lisse(c.p)), 0.24, 1.2, { flou: 0.2, pied: 0.82 })),
  P("s10p3", "« Elle croit que je l'vois pas. »", 9, 14, (c) => sol(m3([0.6, 1.7, 7.5], [0.05, 1.65, 7.1], lisse(c.p)), -0.18, 1.2, { flou: 0.3, pied: 0.82 })),
  // 11. LES TÉLÉPHONES
  P("s11p1", "plus personne a parlé", 10, 0, (c) => v(m3([-1.9, 6.4, 7.6], [-1.2, 6.1, 7.2], lisse(c.p)), [0.0, 1.15, 0.2], 50, 0.5, 0.56, { flou: 0.0 })),
  P("s11p2", "sa mère a changé son avis", 10, 4, (c) => v(m3([1.7, 4.1, 8.7], [1.2, 3.9, 8.2], lisse(c.p)), [0.0, 1.3, 0.3], 52, 0.5, 0.58, { flou: 0.05 })),
  P("s11p3", "son père aussi ; et le chien : une étoile et demie", 10, 10, (c) => sol(m3([1.6, 2.0, 8.2], [1.35, 1.95, 7.7], lisse(c.p)), 0.8, 2.4, { flou: 0.15 })),
  // 12. SPONSORISÉ
  P("s12p1", "« C'est trop mignon. Merci, frérot. »", 11, 0, (c) => sol(m3([0.4, 1.85, 8.9], [0.1, 1.8, 8.5], lisse(c.p)), -0.03, 0.9, { flou: 0.25 })),
  P("s12p2", "« De rien. C'est sponsorisé. »", 11, 5, (c) => sol(m3([-2.6, 1.6, 8.6], [-2.2, 1.65, 8.2], lisse(c.p)), -0.22, 0.9, { flou: 0.2 })),
  P("s12p3", "« Par qui ?! »", 11, 9, (c) => sol(m3([2.4, 1.75, 8.0], [2.1, 1.75, 7.7], lisse(c.p)), -0.03, 0.9, { flou: 0.2 })),
  P("s12p4", "« Par tes frites. »", 11, 12, (c) => v(m3([0.4, 4.4, 8.2], [0.05, 4.1, 7.8], lisse(c.p)), [-0.14, 1.35, 0.35], 50, 0.5, 0.53, { flou: 0.05 })),
  // 13. ET TOI ?
  P("s13p1", "et toi, ta famille, elle te mettrait combien d'étoiles ? le grille-pain se vexe", 12, 0, (c) => sol(m3([0.35, 1.85, 9.1], [0.02, 1.85, 8.4], lisse(c.p)), -0.02, 0.9, { flou: 0.1 })),
];
