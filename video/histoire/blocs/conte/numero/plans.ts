/** « Règle n°33 » (regle-numero) — les plans : coupes sur les mots, personnages entiers, un mouvement autour de chaque coupe ; LE cadre de la table revient à six ans, neuf ans, treize ans, et à la fin. */
import type { PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { N } from "../atelier/temps";
import { P, secousse, viser, type Cam } from "../cam";
import { teteDe } from "./acteurs";
import { E, XB, XC, clarte, fen, k01, lisse, mel, t, type V3 } from "./histoire";
import { PAN } from "./lieux";

type O = { flou?: number; texte?: number; focus?: number; vig?: number; chaud?: number; sat?: number; bloom?: number; expo?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const q = o.flou ?? 0.2, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, cine: { focus: d, ouverture: mel(0.0002, 0.0016, q), flou: mel(0.003, 0.0105, q), chaud: o.chaud ?? 0.05, sat: o.sat ?? 1.18, contraste: 1.07, bloom: o.bloom ?? 0.14, seuil: 1.9, vignette: o.vig ?? 0.14, ao: 1.0, expo: o.expo ?? 1.04 } };
}
type C = { t: number; p: number; T: number; data?: unknown };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.44, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Démarre vite puis se pose (jamais un mouvement linéaire). */
const pose = (c: { t: number }, s = 0.6): number => 1 - (1 - Math.min(1, c.t / s)) ** 3;
const S = (c: C, id = "ines"): V3 => teteDe(N(c as never), id, c.T) ?? [0, 1.9, 0];
const e = (c: C) => E(N(c as never));
/** Ambiance de la cantine : froide quand elle est seule, chaude quand la tresse revient. */
const amb = (c: C): O => { const k = clarte(N(c as never), c.T); return { sat: mel(1.02, 1.2, k), chaud: mel(-0.01, 0.07, k), vig: mel(0.2, 0.13, k), bloom: mel(0.14, 0.2, k) }; };
/** LE cadre de la table. `k` = très léger resserrement. */
const TAB = (c: C, k = 0): EtatA => v([0, mel(2.35, 2.2, k), mel(8.1, 7.5, k)], [0, 1.36, -0.2], 49.5, 0.5, 0.48, { flou: 0.12, ...amb(c) });
/** LE plan large de la cantine : seule, puis toutes les deux. */
const SALLE = (c: C, k: number): EtatA => v(m3([0.9, 3.9, 13.6], [0.4, 4.6, 15.6], k), [0, 1.3, -1.2], 46, 0.5, 0.47, { flou: 0.0, ...amb(c) });

export const PLANS_NUMERO: PlanGen[] = [
  // 0. T'ES QUI ?
  P("claque", "la tresse de fils claque entre les deux filles et fouette l'air ; les petites images s'envolent", 0, 0, (c) => { const k = pose(c, 0.5); return v(plus(m3([2.4, 1.6, 6.2], [-0.6, 2.05, 8.2], k), secousse(c.T, 0.05 * Math.exp(-c.T / 0.09))), m3([0, 1.75, 0.2], [0, 1.55, 0.2], k), mel(54, 50, k), 0.5, 0.47, { flou: 0.05, texte: 1 }); }),
  P("polie", "Zoé, polie : elle penche la tête, elle ne la connaît pas", 0, 3, (c) => { const h = S(c, "zoe"), k = pose(c, 0.7); return v(m3([-0.2, 1.8, 5.0], [-0.35, 1.9, 4.3], k), [h[0] + 0.02, 1.62, 0.15], 42, 0.5, 0.47, { flou: 0.2, texte: 1 - k01(c.t, 0.35, 0.6) }); }),
  P("prenom", "elle lui tend la main : elle lui demande son prénom ; les images retombent", 0, 4, (c) => { const k = lisse(c.p); return v(m3([-2.4, 2.3, 8.2], [-1.5, 2.05, 8.0], k), [0.0, 1.52, 0.2], 49, 0.5, 0.45, { flou: 0.12 }); }),
  // 1. LA RÈGLE
  P("panneau", "le panneau de la règle n°33 : un doigt et une corbeille, barrés", 1, 0, (c) => { const k = pose(c, 1.2); return v(m3([1.2, 2.5, 9.0], [0.3, 2.05, 8.3], k), m3([0.4, 1.95, 0], [0.22, 1.75, 0], k), 48, 0.5, 0.45, { flou: 0.1 }); }),
  P("ciel", "la ville vue du ciel : des milliers de fils entre les gens, au-dessus des toits", 1, 7, (c) => { const k = lisse(c.p); return v(m3([7, 26, 22], [3.4, 30, 25.5], k), [0, 0.4, -5.5], 52, 0.5, 0.47, { flou: 0.0, vig: 0.1 }); }),
  P("eteint", "un seul fil s'éteint ; l'homme s'en va : il ne la connaît plus", 1, 12, (c) => { const k = 1 - (1 - Math.min(1, c.t / 0.75)) ** 3, l = lisse(c.p); return v(plus(m3([1.6, 7.5, 12.0], [mel(-0.7, 0.2, l), 2.15, mel(9.1, 8.8, l)], k), [0, 0, 0]), m3([0, 1.2, -1.5], [mel(0, 0.12, l), 1.6, 0], k), mel(50, 48.5, k), 0.5, 0.45, { flou: 0.08 }); }),
  // 2. DEPUIS LE CP
  P("six", "la table de la cantine, six ans : Zoé pousse le deuxième dessert", 2, 0, (c) => TAB(c, pose(c, 0.5))),
  P("neuf", "la même table, neuf ans : le même geste", 2, 7, (c) => TAB(c, 1)),
  P("place", "elle garde la place avec son sac : « c'est pris ! »", 2, 13, (c) => { const k = lisse(c.p); return v(m3([1.0, 2.35, 8.4], [0.5, 2.25, 8.2], k), [-0.05, 1.42, -0.5], 47, 0.5, 0.45, { flou: 0.08, ...amb(c) }); }),
  P("desserts", "la même table, treize ans : deux desserts, le même geste", 2, 18, (c) => TAB(c, 1)),
  P("chanson", "la chanson, à tue-tête", 2, 23, (c) => { const k = pose(c, 0.8); return v(m3([-0.9, 1.45, 8.0], [0.3, 1.75, 8.3], k), [0, 1.6, 0.1], 51, 0.5, 0.47, { flou: 0.12 }); }),
  P("secrete", "la poignée de main secrète, en cinq temps", 2, 27, (c) => { const k = lisse(c.p); return v(m3([0.9, 1.95, 7.2], [0.1, 1.85, 6.4], k), [0, 1.42, 0.1], 46, 0.5, 0.45, { flou: 0.12 }); }),
  // 3. POUR UN FEUTRE
  P("duel", "face à face, comme un duel ; entre elles, un feutre violet minuscule", 3, 0, (c) => { const k = pose(c, 1.0); return v(plus(m3([0, 2.9, 9.8], [0, 1.8, 8.9], k), secousse(c.T, 0.008)), [0, 1.42, 0.1], 49, 0.5, 0.45, { flou: 0.08, sat: 1.12 }); }),
  P("feutre", "le feutre roule, tombe ; personne ne le ramasse", 3, 5, (c) => { const k = lisse(c.p); return v(m3([0.5, 1.6, 9.0], [0.0, 1.05, 7.9], k), m3([0, 1.35, 0.1], [-0.15, 1.1, 0.1], k), 50, 0.5, 0.5, { flou: 0.12, sat: 1.12 }); }),
  // 4. EFFACER
  P("nuit", "la chambre, la nuit, l'écran seul ; le doigt hésite deux fois", 4, 0, (c) => { const k = lisse(c.p); return v(m3([1.2, 2.1, 6.6], [0.4, 1.8, 5.2], k), [0.15, 1.35, -0.7], 46, 0.5, 0.45, { flou: 0.15, sat: 1.1, chaud: 0, vig: 0.24, bloom: 0.2 }); }),
  P("ecran", "« Effacer » : le dessin de Zoé part en miettes", 4, 4, (c) => v(plus(m3([0.25, 1.6, 7.3], [0.05, 1.55, 6.9], pose(c, 0.5)), secousse(c.T, 0.02 * fen(c.T, e(c).clic, e(c).clic + 0.02, e(c).clic + 0.06, e(c).clic + 0.2))), [0, 1.5, 3], 46, 0.5, 0.38, { flou: 0.35, vig: 0.24 })),
  // 5. T'ES NOUVELLE ?
  P("lendemain", "le lendemain, Zoé vient vers elle", 5, 0, (c) => { const k = lisse(c.p); return v(m3([XB + 2.4, 2.2, 10.2], [XB + 0.6, 2.0, 8.9], k), m3([XB + 0.75, 1.5, -0.4], [XB + 0.06, 1.5, 0.2], k), 50, 0.5, 0.45, { flou: 0.08 }); }),
  P("nouvelle", "« Salut ! T'es nouvelle ? »", 5, 6, (c) => { const k = pose(c, 1.0); return v(m3([XB - 1.3, 2.0, 8.7], [XB - 0.9, 1.95, 8.4], k), [XB + 0.02, 1.5, 0.2], 49, 0.5, 0.45, { flou: 0.18 }); }),
  P("expres", "elle a cru qu'elle le faisait exprès… non", 5, 11, (c) => { const k = lisse(c.p), h = S(c); return v(m3([XB + 0.3, 1.95, 5.9], [XB - 0.35, 1.85, 5.2], k), [h[0] + 0.1, 1.4, 0.2], 45, 0.5, 0.45, { flou: 0.3 }); }),
  // 6. TOUT ESSAYÉ
  P("main", "la poignée de main, toute seule : Zoé regarde comme un tour de magie", 6, 0, (c) => { const k = pose(c, 1.0); return v(m3([XC + 1.0, 2.1, 8.1], [XC + 0.4, 1.95, 7.6], k), [XC + 0.18, 1.45, 0.15], 48, 0.5, 0.45, { flou: 0.1 }); }),
  P("photos", "la photo a un trou en forme d'Inès ; Zoé n'y voit qu'elle", 6, 6, (c) => { const k = pose(c, 0.9); return v(m3([XC - 0.7, 2.0, 8.4], [XC - 0.15, 1.9, 7.9], k), [XC + 0.14, 1.42, 0.3], 49, 0.5, 0.45, { flou: 0.08 }); }),
  P("chante", "leur chanson : elle applaudit, poliment ; deux élèves aussi", 6, 14, (c) => { const k = lisse(c.p); return v(m3([XC - 1.2, 1.85, 9.0], [XC + 0.9, 2.05, 8.8], k), [XC - 0.12, 1.5, 0], 51, 0.5, 0.45, { flou: 0.08 }); }),
  // 7. DANS L'AUTRE SENS
  P("remis", "elle a remis son numéro : un fil tout neuf jaillit de sa veste", 7, 0, (c) => { const k = pose(c, 0.8); return v(m3([-0.7, 1.7, 2.9], [-1.1, 1.85, 2.4], k), [-1.62, 1.3, -3.1], 46, 0.5, 0.45, { flou: 0.2 }); }),
  P("sens", "le fil traverse la cour… et ne trouve rien où s'accrocher", 7, 4, (c) => { const k = lisse(c.p); return v(m3([-1.0, 2.35, 8.3], [-0.3, 2.2, 8.0], k), [-0.02, 1.42, -1.6], 48, 0.5, 0.45, { flou: 0.0 }); }),
  // 8. TOUTE SEULE
  P("midi", "à midi, seule à la table ; elle pose le feutre devant elle", 8, 0, (c) => { const k = pose(c, 1.2); return v(m3([1.1, 2.2, 6.9], [0.5, 2.1, 6.2], k), [-0.45, 1.3, -0.2], 46, 0.5, 0.46, { flou: 0.15, ...amb(c) }); }),
  P("fond", "la cantine vit tout autour ; elle est au fond, minuscule", 8, 6, (c) => SALLE(c, 1 - (1 - c.p) ** 2)),
  // 9. UN PLATEAU
  P("plateau", "un plateau orange entre par le bord : deux mains, un pull rayé, DEUX crèmes caramel", 9, 0, (c) => { const k = lisse(c.p); return v(plus(m3([0.3, 2.85, 3.4], [0.36, 2.7, 3.2], k), secousse(c.T, 0.012 * fen(c.T, e(c).pose, e(c).pose + 0.02, e(c).pose + 0.05, e(c).pose + 0.2))), [0.42, 0.95, -0.25], 41, 0.5, 0.45, { flou: 0.15, ...amb(c) }); }),
  P("enface", "Zoé s'assied en face", 9, 6, (c) => { const k = pose(c, 0.9); return v(m3([-1.7, 2.25, 8.0], [-1.1, 2.1, 7.6], k), [0.03, 1.4, -0.2], 49, 0.5, 0.45, { flou: 0.12, ...amb(c) }); }),
  // 10. DEUX DESSERTS
  P("saispas", "« Je sais pas qui t'es. »", 10, 0, (c) => { const k = lisse(c.p); return v(m3([-0.9, 1.95, 5.0], [-0.6, 1.9, 4.5], k), [1.0, 1.45, -0.2], 42, 0.5, 0.45, { flou: 0.3, ...amb(c) }); }),
  P("deuxd", "« Mais j'ai pris deux desserts. »", 10, 5, (c) => { const k = pose(c, 0.9); return v(m3([0.6, 2.95, 7.7], [0.25, 3.05, 7.1], k), [0.02, 1.3, -0.25], 50, 0.5, 0.46, { flou: 0.12, ...amb(c) }); }),
  P("pourquoi", "« Et je sais pas pourquoi. »", 10, 10, (c) => { const k = lisse(c.p); return v(m3([1.5, 2.0, 7.9], [0.9, 1.95, 7.5], k), [0.06, 1.4, -0.2], 50.5, 0.5, 0.45, { flou: 0.18, ...amb(c) }); }),
  // 11. SA TÊTE, SES MAINS
  P("tete", "« Sa tête m'avait oubliée. »", 11, 0, (c) => { const k = lisse(c.p); return v(m3([0.6, 1.9, 4.9], [0.25, 1.85, 4.3], k), [-1.08, 1.4, -0.2], 43, 0.5, 0.45, { flou: 0.35, ...amb(c) }); }),
  P("effet", "L'EFFET : le même geste ; les trois âges se superposent ; un fil s'allume entre les deux cuillères", 11, 4, (c) => TAB(c, lisse(c.p))),
  // 12. ON A TOUT RECOMMENCÉ
  P("zoe", "« Moi, c'est Zoé. Et toi ? » : dix fils, cent fils, la cantine s'éclaire", 12, 0, (c) => { const k = lisse(c.p); return v(m3([-0.9, 2.0, 7.0], [-0.2, 2.5, 8.6], k), m3([0, 1.45, -0.2], [0, 1.85, -0.4], k), 47, 0.5, 0.46, { flou: 0.08, ...amb(c) }); }),
  P("recommence", "la poignée de main secrète repart toute seule… elles éclatent de rire", 12, 6, (c) => { const k = pose(c, 1.0); return v(m3([0.9, 1.9, 8.6], [0.3, 1.95, 7.9], k), [0, 1.5, 1.35], 47, 0.5, 0.46, { flou: 0.15, ...amb(c) }); }),
  P("debut", "depuis le début : toute la cantine reliée", 12, 10, (c) => SALLE(c, 1 - (1 - c.p) ** 2)),
  // 13. ET TOI ?
  P("abonne", "le bouton, pendu au bout d'un fil", 13, 0, (c) => { const k = pose(c, 1.2); return v(m3([0.7, 2.0, 9.9], [0.1, 1.95, 9.4], k), [0.02, 1.72, 0.4], 49.5, 0.5, 0.45, { flou: 0.12 }); }),
  P("demain", "le panneau pivote : règle n°34", 13, 6, (c) => { const k = pose(c, 1.0); return v(m3([PAN[0] - 1.8, 2.3, 8.2], [PAN[0] - 0.9, 2.05, 8.2], k), [0.22, 1.75, 0], 48, 0.5, 0.45, { flou: 0.1 }); }),
  P("question", "deux filles, deux desserts, un seul feutre au milieu : et toi ?", 13, 9, (c) => { const k = lisse(c.p); return v(m3([0.5, 2.5, 8.4], [0.05, 2.15, 7.6], k), [0, 1.36, -0.2], 49.5, 0.5, 0.45, { flou: 0.1, ...amb(c) }); }),
];
void t; void k01;
