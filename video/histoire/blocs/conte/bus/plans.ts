/** « Le bus » (bus) — 32 plans, coupes sur les mots. Cadres 1080×1920 : personnages entiers, rien d'important entre 62 % et 78 % (sous-titres). */
import type { EtatA } from "../atelier/Scene";
import type { Donnees } from "../atelier/temps";
import { P, lisse, mel, mel3, secousse, viser, type V3 } from "../cam";
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import { courseIlyan, voisinMarche } from "./acteurs";
import { E } from "./histoire";
import { RT } from "./communs";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
// Étalonnages : nuit bleue et bus doré, rue de neige, intérieur chaud, feu rouge, noir bleu du manque
const NUIT: Et = { chaud: 0.03, sat: 1.13, contraste: 1.05, bloom: 0.17, seuil: 1.42, vignette: 0.28, expo: 1.14, ombres: [0.94, 0.97, 1.1], lumieres: [1.03, 1, 0.96] };
const RUE: Et = { chaud: 0.0, sat: 1.14, contraste: 1.06, bloom: 0.18, seuil: 1.4, vignette: 0.28, expo: 1.16, ombres: [0.93, 0.97, 1.12], lumieres: [1.02, 1, 0.98] };
const DORE: Et = { chaud: 0.05, sat: 1.12, contraste: 1.04, bloom: 0.16, seuil: 1.45, vignette: 0.27, expo: 1.12, ombres: [0.98, 0.97, 1.06], lumieres: [1.04, 1, 0.94] };
const NOIR: Et = { chaud: -0.04, sat: 1.02, contraste: 1.05, bloom: 0.14, seuil: 1.4, vignette: 0.36, expo: 1.14, ombres: [0.92, 0.97, 1.14] };
const ROUGE: Et = { chaud: 0.06, sat: 1.12, contraste: 1.05, bloom: 0.18, seuil: 1.4, vignette: 0.32, expo: 1.12 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: { sx?: number; sy?: number; flou?: number; texte?: number; focus?: number } = {}): EtatA => ({
  cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.42), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: 0.0004, flou: o.flou ?? 0.0026, ...et },
});
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vif = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2.4;

export const PLANS_BUS: PlanGen[] = [
  P("face", "Un bus énorme pile à la fenêtre", 0, 0, (c) => { const k = vif(c.t / 1.0); return v(plus([mel(0.0, 0.25, k), mel(1.45, 1.8, k), mel(-7.6, -7.0, k)], secousse(c.T, 0.07 * Math.exp(-Math.max(0, c.T - 0.4) / 0.25))), [mel(0.15, 0.55, k), 1.6, -2.0], mel(64, 61, k), NUIT, { sy: mel(0.43, 0.485, k), flou: 0.0012, texte: c.T < 1.02 ? 1 : 1 - lisse((c.T - 1.02) / 0.16) }); }),
  P("museau", "Papa essuie la buée du pare-brise", 0, 4, (c) => v([mel(-0.7, -0.35, lisse(c.p)), 1.9, mel(-7.7, -7.15, vif(c.p))], [mel(0.6, 0.55, lisse(c.p)), 1.7, -1.4], 61, NUIT, { sy: 0.42, flou: 0.0012 })),
  P("arret", "Douze mètres de bus devant le pavillon", 1, 0, (c) => { const k = lisse(c.p); return v([mel(11.6, 13.6, k), mel(1.7, 3.7, k), mel(14.2, 17.2, k)], [mel(5.9, 4.7, k), mel(1.0, 1.3, k), 3.4], mel(54, 57, k), RUE, { sy: 0.42, flou: 0.0006 }); }),
  P("douze", "Le voisin mesure les douze mètres", 1, 7, (c) => { const m = voisinMarche(D(c), c.T).p; return v([mel(10.6, 11.4, lisse(c.p)), 1.1, m[2] - mel(4.6, 3.4, c.p)], [m[0] - 0.3, 0.75, m[2] + 0.2], 54, RUE, { sy: 0.44, flou: 0.0012 }); }),
  P("pere", "C'est mon père, il conduit le bus de nuit", 2, 0, (c) => v([mel(1.5, 0.35, lisse(c.p)), mel(2.1, 2.3, c.p), mel(-5.9, -5.2, lisse(c.p))], [-0.85, 1.4, 2.4], 52, DORE, { sy: 0.43, flou: 0.002 })),
  P("leve", "Il dort quand je me lève, il est parti quand je rentre", 2, 8, (c) => { const e = E(D(c)), a = lisse((c.T - e.part + 0.95) / 0.8), b = lisse((c.T - e.part - 0.55) / 1.15); return v([mel(mel(-2.6, 2.4, a), 0, b), mel(mel(2.9, 2.7, a), 3.6, b), mel(6.6 - 0.25 * c.t, 14.2, b)], [mel(mel(-2.55 + 0.06 * c.t, 2.1, a), 0, b), mel(1.5, 1.95, b), -1.6], mel(48, 56, b), DORE, { sy: 0.44, flou: 0.0006 }); }),
  P("gare", "Vingt heures douze, les phares arrivent", 3, 0, (c) => v([mel(0.75, 0.55, lisse(c.p)), mel(2.1, 1.9, c.p), mel(-7.7, -7.0, lisse(c.p))], [mel(-0.25, -0.1, lisse(c.p)), 1.5, -1.7], 58, NUIT, { sy: 0.44, flou: 0.001 })),
  P("mains", "Nos mains de chaque côté de la vitre", 3, 7, (c) => v([mel(-0.35, -0.2, lisse(c.p)), 1.85, mel(-6.7, -6.0, lisse(c.p))], [0.9, 1.68, -0.4], 56, NUIT, { sy: 0.42, flou: 0.0012 })),
  P("repart", "Et il repart", 3, 12, (c) => v([mel(-0.6, -1.0, lisse(c.p)), 1.9, mel(-6.2, -7.0, lisse(c.p))], [0.48, 1.6, -0.6], 61, NUIT, { sy: 0.42, flou: 0.0012 })),
  P("potes", "Mardi, il y avait mes potes", 4, 0, (c) => v([mel(-2.5, -2.2, lisse(c.p)), mel(2.75, 2.55, c.p), mel(-7.1, -6.8, lisse(c.p))], [mel(0.0, -0.12, lisse(c.p)), 1.1, -3.4], 65, NUIT, { sy: 0.43, flou: 0.0008 })),
  P("rire", "Morts de rire", 4, 6, (c) => v([mel(-2.0, -1.8, lisse(c.p)), 2.5, mel(-0.6, -0.72, c.p)], [-0.12, 1.05, -5.0], 69, NUIT, { sy: 0.44, flou: 0.001 })),
  P("crie", "Arrête de t'arrêter !", 4, 11, (c) => { const e = E(D(c)), k = lisse((c.T - e.cri + 0.5) / 0.9); return v([mel(0.95, 0.6, k), mel(2.45, 2.2, k), mel(6.6, 5.1, k)], [mel(-0.25, 0.1, k), mel(1.65, 1.7, k), -0.6], mel(52, 48, k), DORE, { sy: 0.42, flou: 0.0012 }); }),
  P("honte", "Sa main redescend", 4, 20, (c) => v([mel(-0.35, -0.5, lisse(c.p)), 1.95, mel(-6.6, -5.9, lisse(c.p))], [0.3, 1.8, 0.4], 58, NUIT, { sy: 0.42, flou: 0.0016, focus: 8.5 })),
  P("lendemain", "Le lendemain, il attend", 5, 0, (c) => v([mel(0.85, 0.7, lisse(c.p)), 1.75, mel(-6.7, -6.2, lisse(c.p))], [0.35, 1.55, -2.0], 58, NOIR, { sy: 0.45, flou: 0.001 })),
  P("passe", "Le bus ralentit, et il passe", 5, 5, (c) => { const e = E(D(c)), k = lisse((c.T - e.ralenti + 0.2) / 2.0), q = lisse((c.T - e.passe + 0.1) / 2.3); return v([mel(mel(0.7, -0.9, k), -0.45, q), mel(1.75, 1.95, k), mel(mel(-6.2, -7.0, k), -6.1, q)], [mel(mel(0.35, 0.55, k), 0.6, q), 1.55, mel(-2.0, -1.5, k)], mel(58, 60, k), NOIR, { sy: 0.45, flou: 0.0008 }); }),
  P("couru", "Il saute par la fenêtre", 6, 1, (c) => v([mel(5.0, 5.6, vif(c.p)), mel(-0.1, 0.0, c.p), mel(9.6, 10.2, vif(c.p))], [mel(0.9, 1.7, lisse(c.p)), mel(1.3, 0.6, lisse(c.p)), 2.2], 54, RUE, { sy: 0.45, flou: 0.0012 })),
  P("chaussettes", "En chaussettes dans la neige", 6, 3, (c) => { const m = courseIlyan(D(c), c.T).p, k = lisse((c.t - 0.2) / 0.85); return v([m[0] + mel(2.2, 4.0, k), mel(0.62, 1.25, k), mel(4.0, 6.9, k)], [m[0] + mel(0.05, 0.3, k), mel(0.75, 1.2, k), 0.5], mel(50, 50, k), RUE, { sy: 0.44, flou: 0.002 }); }),
  P("effet", "La vague d'eau et de lumière", 6, 8, (c) => { const m = courseIlyan(D(c), c.T).p, k = lisse(c.p); return v([m[0] + mel(4.6, 3.6, k), mel(1.35, 1.1, k), mel(6.0, 6.6, k)], [m[0] + 0.45, mel(1.35, 1.6, k), 0.0], 58, RUE, { sy: 0.45, flou: 0.001 }); }),
  P("monte", "Je suis monté", 7, 0, (c) => v([mel(40.0, 40.35, lisse(c.p)), 1.7, mel(5.8, 4.8, lisse(c.p))], [RT.stop - 1.5, 1.75, -1.6], 54, RUE, { sy: 0.44, flou: 0.0014 })),
  P("dame", "Une dame que je n'avais jamais vue", 7, 2, (c) => v([6.4, mel(2.3, 2.05, lisse(c.p)), mel(3.7, 4.5, lisse(c.p))], [-0.55, 1.3, mel(4.85, 4.55, lisse(c.p))], 56, DORE, { sy: 0.44, flou: 0.0014 })),
  P("cestoi", "Oh ! C'est toi, Ilyan ?", 7, 13, (c) => v([mel(-0.36, -0.16, lisse(c.p)), 2.3, mel(-2.4, -1.8, lisse(c.p))], [0.1, 1.4, 4.2], 53, DORE, { sy: 0.41, flou: 0.0024 })),
  P("gars", "Le but contre son camp !", 8, 0, (c) => { const k = lisse(c.p); return v([mel(0.55, 1.05, k), mel(2.15, 1.95, k), mel(-3.5, -4.0, k)], [mel(0.1, 0.02, k), 1.3, mel(5.0, 4.4, k)], mel(50, 54, k), DORE, { sy: 0.43, flou: 0.0012 }); }),
  P("maths", "Et alors, ton contrôle de maths ?", 8, 10, (c) => v([mel(6.6, 6.2, lisse(c.p)), 2.05, mel(3.0, 3.6, lisse(c.p))], [-0.3, 1.3, mel(4.8, 4.5, lisse(c.p))], 56, DORE, { sy: 0.44, flou: 0.0014 })),
  P("prenom", "Tout le bus connaît mon prénom", 9, 0, (c) => { const k = lisse(c.p); return v([mel(1.0, 0.2, k), mel(6.4, 8.8, k), mel(-3.4, -4.8, k)], [-0.3, 0.8, mel(4.4, 5.8, k)], 60, DORE, { sy: 0.44, flou: 0.0006 }); }),
  P("feu", "À chaque feu rouge, il parle de moi", 9, 5, (c) => v([mel(0.12, -0.1, lisse(c.p)), 2.35, mel(9.4, 8.6, lisse(c.p))], [0.02, 1.4, 2.4], 50, ROUGE, { sy: 0.42, flou: 0.0018 })),
  P("photos", "Les photos d'Ilyan sur le tableau de bord", 9, 11, (c) => v([mel(-0.75, -0.3, lisse(c.p)), mel(1.9, 1.95, c.p), mel(2.75, 2.55, lisse(c.p))], [mel(0.05, 0.3, lisse(c.p)), 1.52, 0.12], 46, ROUGE, { sy: 0.4, flou: 0.0028 })),
  P("retro", "Papa dans le rétroviseur", 10, 0, (c) => v([mel(0.75, 0.55, lisse(c.p)), 2.4, mel(8.0, 7.1, lisse(c.p))], [-0.14, 1.75, 1.95], 61, DORE, { sy: 0.4, flou: 0.0014 })),
  P("assis", "Assis devant, à côté de lui", 10, 5, (c) => v([mel(-0.35, 0.45, lisse(c.p)), 2.2, mel(-5.3, -4.7, lisse(c.p))], [-0.14, 1.25, 2.7], 62, DORE, { sy: 0.44, flou: 0.0016 })),
  P("ligne", "On a fait toute la ligne", 10, 12, (c) => v([mel(2.6, -0.9, lisse(c.p)), mel(1.5, 2.2, lisse(c.p)), mel(-7.6, -6.2, lisse(c.p))], [0.1, 2.15, 0.6], 54, RUE, { sy: 0.44, flou: 0.0012 })),
  P("encore", "Il s'arrête encore, 20 h 12", 11, 0, (c) => v([mel(0.95, 0.5, lisse(c.p)), mel(2.4, 3.7, lisse(c.p)), mel(-7.5, -7.2, lisse(c.p))], [0.2, 1.6, -1.6], 60, NUIT, { sy: 0.45, flou: 0.0008 })),
  P("tous", "Tout le bus me fait coucou", 11, 8, (c) => v([mel(-0.45, 0.2, lisse(c.p)), mel(4.05, 3.85, c.p), mel(-7.2, -6.5, lisse(c.p))], [0.06, 1.8, -0.8], 58, NUIT, { sy: 0.44, flou: 0.0006 })),
  P("question", "Et toi, qui parle de toi quand t'es pas là ?", 12, 0, (c) => { const k = lisse(c.p); return v([mel(-0.15, -0.95, k), mel(1.7, 1.9, k), mel(-7.1, -6.3, k)], [mel(0.12, 0.05, k), 1.45, -1.9], mel(60, 56, k), NUIT, { sy: 0.415, flou: 0.0012 }); }),
];
