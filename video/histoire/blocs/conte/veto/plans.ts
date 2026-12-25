/** « Une vétérinaire prête une voix aux animaux » (veto-une-minute) — les plans : coupes sur les mots, personnages entiers, un mouvement autour de chaque coupe. */
import type { PlanGen } from "../../types";
import { P, secousse, viser, type Cam } from "../cam";
import { N, t } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { CHIOT, E, SAB, TORTUE_AV } from "./histoire";
import { FEN_F } from "./lieux";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; chaud?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: 1.2, contraste: 1.08, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 1.0 } };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plusV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
/** Balancement de caméra portée, minuscule. */
const main = (T: number, a = 0.02): V3 => [a * Math.sin(T * 1.1), a * Math.sin(T * 1.7 + 1), 0];

export const PLANS_VETO: PlanGen[] = [
  // 1. IL A DIT QUOI ?!
  P("s1p1", "le sablier du collier se retourne, s'allume : Biscotte sursaute de sa voix, Nino bondit, les gants volent", 0, 0, (c) => { const k = pose(c, 0.75); return v(plusV(m3([1.15, 1.95, 4.6], [0.3, 1.7, 7.1], k), secousse(c.T, 0.05 * fen(c.T, 0.05, 0.1, 0.3, 0.6))), m3([-0.02, 1.35, 0], [-0.3, 1.2, 0], k), mel(54, 60, k), 0.5, mel(0.5, 0.51, k), { flou: 0.08, texte: 1 - k01(c.T, 1.1, 1.28) }); }),
  P("s1p2", "une minute : Nino bouche bée, un gant lui retombe sur la tête", 0, 4, (c) => { const k = pose(c, 0.6); return v(m3([1.7, 1.7, 5.0], [1.55, 1.75, 4.6], k), [-1.46, 1.15, 0.1], 46, 0.5, 0.5, { flou: 0.25 }); }),
  P("s1p3", "pas une de plus : le sablier coule entre eux", 0, 6, (c) => { const k = lisse(c.p); return v(m3([1.5, 1.6, 7.2], [0.8, 1.4, 6.7], k), [-0.12, 1.15, 0], 53, 0.5, 0.53, { flou: 0.2 }); }),
  // 2. ICI, ON PRÊTE UNE VOIX
  P("s2p1", "la docteure pressée longe ses sabliers, en choisit un, il s'allume", 1, 0, (c) => { const k = lisse(c.p); return v(m3([-0.9, 1.9, 3.7], [0.1, 1.8, 3.3], k), m3([1.9, 1.9, -2.1], [0.7, 1.85, -2.0], pose(c, 1.5)), 54, 0.5, 0.45, { flou: 0.2 }); }),
  P("s2p2", "un tour de sablier : la tortue ouvre la bouche… trop tard", 1, 10, (c) => { const k = lisse(c.p); return v(m3([0.6, 1.7, 7.9], [0.3, 1.6, 7.4], k), [TORTUE_AV[0] - 0.02, 1.25, 0], 55, 0.5, 0.52, { flou: 0.2 }); }),
  // 3. LA SALLE D'ATTENTE
  P("s3p1", "la chatte tend sa gamelle vide de saumon", 2, 0, (c) => { const k = pose(c, 1.0); return v(m3([-0.9, 1.75, 4.9], [-1.35, 1.65, 4.2], k), [-2.5, 1.2, 0.7], 46, 0.5, 0.45, { flou: 0.4 }); }),
  P("s3p2", "le poisson rouge a oublié sa question", 2, 4, (c) => { const k = lisse(c.p); return v(m3([-0.9, 1.75, 4.2], [-1.15, 1.65, 3.7], k), [-0.98, 1.2, -0.4], 52, 0.5, 0.47, { flou: 0.5 }); }),
  P("s3p3", "le perroquet lève une aile : non merci", 2, 12, (c) => { const k = lisse(c.p); return v(m3([1.7, 1.85, 5.9], [2.0, 1.85, 5.4], k), [1.98, 1.32, -1.4], 52, 0.5, 0.49, { flou: 0.25 }); }),
  // 4. TROIS HEURES
  P("s4p1", "Nino et Biscotte attendent leur tour", 3, 0, (c) => { const k = lisse(c.p); return v(m3([0.25, 1.5, 3.6], [0.12, 1.35, 3.0], k), [-0.02, 1.0, -1.9], 50, 0.5, 0.5, { flou: 0.4 }); }),
  P("s4p2", "la nuit, Biscotte aboie devant la chambre", 3, 5, (c) => { const e = E(N(c)), k = lisse(c.p); let s = 0; for (const x of e.wouf4) s += fen(c.T, x, x + 0.05, x + 0.1, x + 0.3); return v(plusV(m3([-1.9, 1.3, 3.8], [-1.45, 1.05, 3.1], k), secousse(c.T, 0.025 * s)), [0.05, 1.05, -0.7], 50, 0.5, 0.46, { flou: 0.25 }); }),
  P("s4p3", "3:00 : le réveil claque, Nino l'oreiller sur les oreilles", 3, 11, (c) => { const e = E(N(c)), k = k01(c.T, e.clac + 0.12, e.clac + 0.7); return v(m3([0.75, 2.0, 0.6], [0.35, 1.7, 4.4], k), m3([0.5, 1.95, -2.5], [-0.2, 1.4, -1.2], k), mel(46, 46, k), 0.5, mel(0.42, 0.45, k), { flou: 0.3 }); }),
  P("s4p4", "tout l'immeuble se réveille, fenêtre après fenêtre", 3, 18, (c) => { const k = lisse(c.p); return v(m3([1.6, 6.2, 17.2], [0.5, 6.8, 20.6], k), [0, 6.9, 0], 50, 0.5, 0.45, { flou: 0.02, vig: 0.18 }); }),
  // 5. SOIT IL PART
  P("s5p1", "les voisins en bonnet de nuit, bras croisés", 4, 0, (c) => { const k = lisse(c.p); return v(m3([0.6, 1.8, 7.9], [0.1, 1.6, 7.4], k), [-0.04, 1.2, -0.8], 53, 0.5, 0.52, { flou: 0.12 }); }),
  P("s5p2", "soit il part : une toute petite valise", 4, 9, (c) => { const k = lisse(c.p); return v(m3([1.3, 1.25, 4.1], [1.2, 1.05, 3.2], k), [0.86, 0.7, -1.4], 50, 0.5, 0.46, { flou: 0.45 }); }),
  // 6. UNE MINUTE
  P("s6p1", "la docteure retourne le sablier entre eux", 5, 0, (c) => { const k = pose(c, 1.2); return v(m3([0.9, 1.9, 7.4], [0.4, 1.6, 6.8], k), [-0.1, 1.2, -0.2], 53, 0.5, 0.52, { flou: 0.15 }); }),
  P("s7p1", "pourquoi t'aboies, la nuit ?", 6, 0, (c) => { const k = lisse(c.p); return v(m3([1.95, 1.7, 6.7], [1.45, 1.55, 6.4], k), [-0.1, 1.15, 0], 52, 0.5, 0.52, { flou: 0.3 }); }),
  P("s7p2", "ben… pour les cauchemars", 6, 5, (c) => { const k = lisse(c.p); return v(m3([-1.1, 0.72, 6.7], [-0.6, 0.62, 6.2], k), [-0.08, 1.1, 0], 53, 0.5, 0.52, { flou: 0.3 }); }),
  // 7. IL Y A HUIT ANS
  P("s8p1", "le cauchemar coule de l'armoire", 7, 0, (c) => { const k = lisse(c.p); return v(m3([-0.7, 0.9, 7.2], [-0.4, 0.8, 7.8], k), m3([-0.05, 0.9, 0], [0.05, 0.8, 0], k), 59, 0.5, 0.58, { flou: 0.15, vig: 0.18 }); }),
  P("s8p2", "il se penche sur le lit ; un chiot minuscule se plante devant", 7, 3, (c) => { const k = lisse(c.p); return v(plusV(m3([-1.2, 0.5, 7.2], [-0.95, 0.46, 6.5], k), main(c.T, 0.015)), [0.05, 0.48, 0], 60, 0.5, 0.6, { flou: 0.12, vig: 0.18 }); }),
  P("s8p3", "il aboie : le cauchemar éclate et s'en va en étoiles", 7, 7, (c) => { const e = E(N(c)), k = k01(c.T, e.eclate - 0.05, e.eclate + 0.7); return v(plusV(m3([-0.95, 0.46, 6.5], [-0.5, 0.75, 7.7], k), secousse(c.T, 0.09 * fen(c.T, e.eclate, e.eclate + 0.04, e.eclate + 0.15, e.eclate + 0.5))), m3([0.05, 0.48, 0], [0.05, 0.75, 0], k), 60, 0.5, mel(0.6, 0.58, k), { flou: 0.05, vig: 0.15 }); }),
  P("s8p4", "seul au milieu du tapis, il tremble encore", 7, 11, (c) => { const k = lisse(c.p); return v(m3([0.5, 0.95, 5.2], [0.2, 0.75, 4.3], k), [CHIOT[0], 0.45, CHIOT[2]], 46, 0.5, 0.54, { flou: 0.4 }); }),
  P("s8p5", "gros plan : les pattes tremblent ; une petite main se pose sur son dos", 7, 14, (c) => { const T0 = t(N(c), 7, 14), k = k01(c.T, T0 + 0.6, T0 + 1.25); return v(m3([0.12, 0.86, 3.1], [0.35, 1.15, 4.7], k), m3([CHIOT[0] + 0.04, 0.44, CHIOT[2] + 0.1], [CHIOT[0] - 0.42, 0.55, CHIOT[2]], k), mel(32, 45, k), 0.5, 0.45, { flou: 0.45 }); }),
  // 8. DE RIEN
  P("s9p1", "mais… j'en fais plus, des cauchemars", 8, 0, (c) => { const k = lisse(c.p); return v(m3([1.5, 1.75, 5.0], [1.25, 1.65, 4.4], k), [-0.75, 1.2, 0.05], 46, 0.5, 0.46, { flou: 0.35 }); }),
  P("s9p2", "depuis des années !", 8, 6, (c) => { const k = lisse(c.p); return v(m3([1.5, 3.1, 6.9], [1.1, 2.8, 6.4], k), [-0.12, 1.15, 0], 52, 0.5, 0.52, { flou: 0.18 }); }),
  P("s9p3", "je sais. De rien. Nino se met à sa hauteur", 8, 10, (c) => { const e = E(N(c)), k = k01(c.T, e.genou - 0.2, e.genou + 0.9); return v(plusV(m3([-1.0, 1.0, 6.7], [-0.2, 0.8, 6.3], k), main(c.T)), m3([-0.05, 1.1, 0], [-0.1, 0.95, 0], k), mel(52, 51, k), 0.5, 0.52, { flou: 0.28 }); }),
  // 9. DIX SECONDES
  P("s10p1", "les dix derniers grains ; mille questions", 9, 0, (c) => { const e = E(N(c)), k = k01(c.T, e.ouvre - 0.55, e.ouvre + 0.1), z = lisse(c.p); return v(m3([mel(0.5, 0.7, z), 1.25, mel(3.3, 3.0, z)], [mel(1.6, 1.1, z), 1.2, mel(6.6, 6.0, z)], k), m3([SAB[0] + 0.05, 1.15, SAB[2] + 0.4], [SAB[0], 0.95, 0], k), mel(46, 55, k), 0.5, mel(0.47, 0.52, k), { flou: 0.25 }); }),
  P("s10p2", "lui, il en avait une", 9, 7, (c) => { const k = lisse(c.p); return v(m3([-0.9, 1.15, 6.4], [-0.45, 1.05, 5.9], k), [-0.1, 0.95, 0], 55, 0.5, 0.52, { flou: 0.28 }); }),
  P("s11p1", "le matin, tu pars : la porte vue à hauteur de chien", 10, 0, (c) => { const k = lisse(c.p); return v(m3([0.6, 1.0, 5.9], [0.45, 0.9, 5.5], k), [0.62, 1.1, -1.0], 52, 0.5, 0.5, { flou: 0.22 }); }),
  P("s11p2", "le soleil traverse le tapis ; la porte s'ouvre", 10, 4, (c) => { const k = lisse(c.p); return v(m3([-0.1, 1.05, 5.8], [0.2, 1.0, 6.1], k), [0.82, 1.05, -1.0], 52, 0.5, 0.5, { flou: 0.2 }); }),
  P("s11p3", "toujours : front contre front", 10, 9, (c) => { const k = lisse(c.p); return v(m3([0.5, 1.4, 7.0], [0.15, 1.2, 6.4], k), [0.08, 0.98, 0.5], 53, 0.5, 0.52, { flou: 0.3 }); }),
  // 10. VIDE
  P("s12p1", "le dernier grain ; le collier s'éteint", 11, 0, (c) => { const k = lisse(c.p); return v(m3([0.2, 2.3, 6.7], [-0.1, 2.0, 6.2], k), [-0.1, 0.98, 0], 54, 0.5, 0.52, { flou: 0.25 }); }),
  P("s12p2", "un vrai aboiement, et la queue", 11, 4, (c) => { const k = lisse(c.p); return v(m3([0.9, 1.5, 6.3], [1.5, 1.6, 6.6], k), [-0.08, 1.05, 0], 53, 0.5, 0.52, { flou: 0.15 }); }),
  // 11. MERCI
  P("s13p1", "3:00 : cette fois, Nino sourit", 12, 0, (c) => { const k = lisse(c.p); return v(m3([1.1, 2.35, 4.3], [0.7, 2.2, 3.9], k), [-0.2, 1.4, -1.2], 47, 0.5, 0.45, { flou: 0.3 }); }),
  P("s13p2", "il aboie, une fois, deux fois", 12, 4, (c) => { const k = lisse(c.p); return v(m3([-0.6, 1.1, 4.2], [-0.9, 1.05, 3.7], k), [0.3, 1.05, -0.7], 48, 0.5, 0.46, { flou: 0.25 }); }),
  P("s13p3", "personne ne râle : une main tire un rideau", 12, 8, (c) => { const k = lisse(c.p); return v(m3([0.7, FEN_F.y + 0.5, 8.6], [0.2, FEN_F.y + 0.2, 7.4], k), [0, FEN_F.y + 0.1, 0], 48, 0.5, 0.45, { flou: 0.1, vig: 0.18 }); }),
  P("s13p4", "papa pose un coussin devant la porte", 12, 11, (c) => { const k = lisse(c.p); return v(m3([0.5, 1.7, 7.9], [-0.05, 1.5, 7.5], k), [0.06, 1.1, -0.6], 58, 0.5, 0.57, { flou: 0.18 }); }),
  P("s13p5", "Nino s'assoit à côté de lui ; au fond, un tout petit cauchemar fait demi-tour ; merci", 12, 19, (c) => { const k = lisse(c.p); return v(m3([4.5, 1.75, 1.75], [4.2, 1.6, 1.6], k), [-0.3, 0.95, -0.4], 56, 0.5, 0.5, { flou: 0.12 }); }),
  // 12. LA QUESTION
  P("s14p1", "et toi, ton animal ?", 13, 0, (c) => { const k = lisse(Math.min(1, c.t / 3)); return v(m3([0.7, 1.5, 6.6], [0.5, 1.4, 5.9], k), [0.52, 1.1, -0.6], 51, 0.5, 0.52, { flou: 0.12 }); }),
];
