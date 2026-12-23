/** « La treize » (laverie) — 32 plans, coupes sur les mots, un plan sur trois en gros plan. Cadres 1080×1920 : rien d'important sous 62 % (sous-titres). */
import type { EtatA } from "../atelier/Scene";
import { t } from "../atelier/temps";
import { P, lisse, mel, mel3, secousse, viser, type V3 } from "../cam";
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import { E, projetee, saut0, vecu } from "./histoire";
import { BOUTON, HUB, TROPHEE } from "./monde";
import type { Donnees } from "../atelier/temps";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
// Étalonnages : une couleur par émotion
const OR: Et = { chaud: 0.06, sat: 1.12, contraste: 1.1, bloom: 0.12, seuil: 1.7, vignette: 0.34, expo: 1.12, lumieres: [1.05, 1.0, 0.92], ombres: [0.9, 0.93, 1.14] };
const NEON: Et = { chaud: 0.0, sat: 1.12, contraste: 1.07, bloom: 0.1, seuil: 1.7, vignette: 0.26, expo: 1.06, ombres: [0.94, 1.0, 1.06] };
const NUIT: Et = { chaud: 0.04, sat: 1.12, contraste: 1.08, bloom: 0.13, seuil: 1.6, vignette: 0.4, expo: 1.3, lumieres: [1.05, 1, 0.94], ombres: [0.86, 0.9, 1.2] };
const BLEU: Et = { chaud: -0.06, sat: 1.02, contraste: 1.05, bloom: 0.12, seuil: 1.5, vignette: 0.4, expo: 1.32, lumieres: [0.97, 1, 1.06], ombres: [0.86, 0.94, 1.18] };
const DOUX: Et = { chaud: 0.05, sat: 1.12, contraste: 1.06, bloom: 0.12, seuil: 1.6, vignette: 0.32, expo: 1.16, lumieres: [1.04, 1, 0.94], ombres: [0.94, 0.94, 1.1] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran ; `gros` = arrière-plan très flou. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number } = {}): EtatA => ({
  cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.42), texte: o.texte ?? 0,
  cine: { focus: o.focus ?? dist(pos, s), ouverture: o.gros ? 0.0009 : 0.0004, flou: o.flou ?? (o.gros ? 0.0095 : 0.0042), ...et },
});
const tr3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const E0 = (k: number) => 1 - (1 - k) ** 2.4;

export const PLANS_LAVERIE: PlanGen[] = [
  // 0 — l'impossible est déjà en train d'arriver
  P("saute", "La treize saute, papi tire sur la chaîne", 0, 0, (c) => {
    const s = secousse(c.T, 0.03 + 0.03 * (1 - saut0(c.T) / 0.22)), k = E0(c.p);
    return v(tr3([mel(-0.1, 0.02, k), 1.75, mel(-1.2, -1.45, k)], s), [0.06, 1.3, -5.4], 62, { ...OR, expo: 1.2 }, { sy: 0.69, texte: c.T < 1.32 ? 1 : 1 - lisse((c.T - 1.32) / 0.18), flou: 0.0025 });
  }),
  // 1 — gros plan : Zoé éclairée d'or
  P("zoeOr", "Zoé, stupéfaite, éclairée d'or", 0, 8, (c) => v(tr3([mel(-0.3, -0.12, lisse(c.p)), 1.88, mel(-5.3, -5.22, c.p)], secousse(c.T, 0.012)), [0.1, 1.97, -3.35], 46, OR, { gros: true, sy: 0.42, sx: 0.47 })),
  // 2 — la laverie vue de la rue, sous la pluie
  P("facade", "La façade sous la pluie", 1, 0, (c) => v([mel(-1.2, -0.5, lisse(c.p)), mel(1.6, 1.8, c.p), mel(17.2, 16.2, c.p)], [0.12, 3.0, 7.1], 50, NUIT, { sy: 0.4, flou: 0.0025 })),
  // 3 — les douze
  P("douze", "Douze machines normales", 1, 6, (c) => v([mel(-1.75, -1.35, lisse(c.p)), mel(2.1, 1.9, c.p), mel(1.6, 0.9, lisse(c.p))], [mel(1.02, 0.98, c.p), 1.72, -3.9], 68, NEON, { sy: 0.43, flou: 0.0022, focus: 4.6 })),
  // 4 — la treize : travelling jusqu'au cadenas
  P("treize", "Et la treize", 1, 10, (c) => {
    const q = lisse(Math.min(1, c.p * 1.12)), pos = mel3([0.75, 1.9, -0.7], [0.42, 1.5, -3.75], q), s = mel3([0, 1.75, -5.6], [0.0, 1.32, -5.4], q);
    return v(pos, s, mel(48, 42, q), NEON, { sy: mel(0.42, 0.4, q), gros: c.p > 0.55, flou: mel(0.003, 0.009, q) });
  }),
  // 5 — le client pose son panier, papi le retire
  P("client", "Le panier sur la treize", 2, 5, (c) => {
    // la caméra reste devant la machine et suit le panier du regard : visage du client, puis visage de papi
    const e = E(D(c)), b = lisse((c.T - e.pose - 0.35) / (e.prend - e.pose - 0.2)), x = mel(-1.05, 1.2, b);
    return v([mel(0.55, -0.65, b), 1.85, -1.4], [x, 2.15, -6.0], 55, NEON, { sy: 0.4, flou: 0.0035 });
  }),
  // 6 — gros plan : « Pas sur elle. »
  P("pasSurElle", "« Pas sur elle. »", 2, 19, (c) => v([mel(1.02, 1.12, c.p), 2.28, mel(-3.42, -3.5, c.p)], [1.92, 2.34, -5.42], 46, NEON, { gros: true, sy: 0.4, sx: 0.5 })),
  // 7 — gros plan : Zoé n'est pas convaincue
  P("zoeDoute", "Genre… c'est quelqu'un ?", 3, 0, (c) => v([mel(-0.42, -0.48, lisse(c.p)), 2.0, mel(-4.98, -4.9, c.p)], [-1.46, 1.99, -3.24], 48, NEON, { gros: true, sy: 0.41, sx: 0.5 })),
  // 8 — le soir
  P("soir", "Papi s'assoit devant elle", 4, 0, (c) => v([mel(-3.95, -3.5, lisse(c.p)), 2.2, mel(-2.6, -3.7, lisse(c.p))], mel3([1.45, 1.8, -1.9], [0.0, 1.75, -3.4], lisse(Math.min(1, c.p * 1.5))), 54, NUIT, { sy: 0.44, flou: 0.003 })),
  // 9 — gros plan : il lui raconte sa journée
  P("raconte", "Il lui raconte sa journée", 4, 10, (c) => v([mel(0.86, 0.68, c.p), 1.86, -5.3], [0.0, 2.12, -3.06], 43, NUIT, { gros: true, sy: 0.39, flou: 0.0075 })),
  // 10 — Zoé l'épie derrière une rangée
  P("epie", "Zoé l'épie", 4, 16, (c) => v([mel(2.35, 2.5, lisse(c.p)), 2.16, mel(0.35, 0.55, c.p)], [3.38, 1.92, 2.8], 40, NUIT, { gros: true, sy: 0.38, flou: 0.0075 })),
  // 11 — la clé dans la veste
  P("veste", "La clé dans la veste", 5, 0, (c) => {
    // la caméra est du côté de la porte : elle guette vers nous, puis lève la clé
    const e = E(D(c)), z = lisse((c.T - e.cle + 0.5) / 0.9);
    return v(mel3([3.45, 2.05, 6.0], [3.42, 2.02, 5.28], z), mel3([3.62, 1.86, 3.2], [3.56, 1.98, 3.3], z), mel(47, 52, z), NUIT, { sy: 0.4, sx: mel(0.5, 0.27, z), flou: mel(0.004, 0.007, z) });
  }),
  // 12 — gros plan : Clic.
  P("clic", "Clic.", 5, 10, (c) => v([mel(-0.42, -0.36, c.p), 1.16, mel(-3.72, -3.82, c.p)], [0.07, 1.02, -5.1], 37, OR, { gros: true, sy: 0.4, flou: 0.006 })),
  // 13 — elle tire… tout explose
  P("tire", "Elle tire, et tout explose", 5, 12, (c) => {
    const e = E(D(c)), u = c.T - e.boum, s = secousse(c.T, u > 0 ? 0.14 * Math.exp(-u / 0.35) : 0.012 + 0.02 * c.p), q = lisse(Math.max(0, u + 0.1) / 0.55);
    return v(tr3([mel(-1.5, 0.25, q), 1.65, mel(-2.5, 0.5, q)], s), [mel(0.52, 0.4, q), mel(1.62, 1.5, q), -5.05], 54, OR, { sy: 0.42, flou: 0.003 });
  }),
  // 14 — au ralenti : Zoé emportée jusqu'au banc
  P("vague", "Tout est sorti d'un coup", 6, 0, (c) => {
    const d = D(c), q = projetee(vecu(d, c.T)), k = lisse(c.p), zc = Math.max(-5.3, q.p[2] - mel(2.6, 3.3, k));
    return v(tr3([mel(1.55, 1.25, k), mel(1.75, 1.35, k), zc], secousse(c.T, 0.015)), [q.p[0] - 0.05, q.p[1] + mel(1.3, 1.0, k), q.p[2]], mel(52, 47, k), OR, { sy: 0.43, flou: 0.0045 });
  }),
  // 15 — papi arrive en courant
  P("accourt", "Papi arrive en courant", 7, 0, (c) => v(tr3([mel(0.5, 0.7, lisse(c.p)), 1.25, -3.2], secousse(c.T, 0.012)), [mel(0.64, 0.66, c.p), 1.6, 0.9], 58, BLEU, { sy: 0.41, flou: 0.003 })),
  // 16 — gros plan : il ne crie pas, il regarde la machine
  P("regard", "Il regardait la machine", 7, 5, (c) => v([mel(1.0, 1.3, lisse(c.p)), 2.2, mel(-1.05, -0.95, c.p)], [mel(1.66, 1.8, lisse((c.p - 0.5) * 3)), 2.31, 1.05], 52, BLEU, { gros: true, sy: 0.41 })),
  // 17 — plus un bruit
  P("silence", "Plus un bruit", 7, 14, (c) => v([mel(-0.75, -0.6, c.p), 0.62, mel(-1.55, -1.75, c.p)], [0.0, 1.5, -5.7], 52, BLEU, { sy: 0.4, flou: 0.0035 })),
  // 18 — « C'est ta mamie qui l'a lancée. »
  P("mamie", "C'est ta mamie qui l'a lancée", 8, 0, (c) => {
    const d = D(c), b = lisse((c.T - t(d, 8, 6) + 0.25) / 0.7), pos = mel3([0.72, 1.95, -1.75], [0.86, 2.0, -1.95], lisse(c.p));
    return v(pos, mel3([1.18, 2.36, -4.72], [0.96, 2.74, -4.76], b), mel(41, 52, b), BLEU, { sy: 0.4, gros: true, flou: 0.0055, focus: mel(dist(pos, [1.25, 2.35, -4.5]), dist(pos, [0, 3.55, -7.37]) - 0.8, b) });
  }),
  // 19 — gros plan : le bouton
  P("bouton", "Le dernier bouton qu'elle a touché", 8, 12, (c) => v([mel(0.22, 0.34, c.p), mel(2.42, 2.34, c.p), mel(-4.5, -4.62, c.p)], [BOUTON[0] + 0.02, BOUTON[1] - 0.02, BOUTON[2]], 36, BLEU, { gros: true, sy: 0.4, flou: 0.006 })),
  // 20 — gros plan : les larmes
  P("larmes", "J'ai jamais pu l'arrêter", 8, 19, (c) => v([mel(-0.48, -0.38, c.p), 2.14, mel(-3.5, -3.56, c.p)], [mel(1.2, 1.16, c.p), 2.33, -4.7], 50, BLEU, { gros: true, sy: 0.4 })),
  // 21 — Zoé honteuse
  P("honte", "Trop bête", 9, 0, (c) => v([mel(0.72, 0.5, lisse(c.p)), 1.86, mel(-1.75, -2.05, lisse(c.p))], [mel(-0.18, -0.22, c.p), 1.92, -4.15], 45, BLEU, { gros: true, sy: 0.4, sx: 0.47, flou: 0.0045 })),
  // 22 — du fond du tambour : un éclat rouge
  P("fond", "Un truc rouge, au fond", 9, 8, (c) => v([0.02, mel(1.5, 1.44, c.p), mel(-6.98, -6.86, c.p)], [0.04, mel(1.32, 1.2, lisse(c.p)), -5.6], 66, BLEU, { sy: 0.46, flou: 0.004, focus: mel(1.7, 1.05, lisse((c.T - E(D(c)).rouge + 0.7) / 0.6)) })),
  // 23 — le pull, avec son prénom
  P("pull", "Un pull, avec mon prénom", 10, 0, (c) => v([mel(0.3, 0.16, lisse(c.p)), 1.75, mel(-0.35, -0.65, lisse(c.p))], [0.34, 1.55, -3.9], 51, DOUX, { sy: 0.43, flou: 0.004 })),
  // 24 — gros plan : pas un trou
  P("trou", "Même pas un trou", 10, 6, (c) => v([mel(-0.6, -0.48, c.p), 2.0, mel(-1.98, -2.1, c.p)], [mel(0.02, 0.08, c.p), 1.98, -4.1], 45, DOUX, { gros: true, sy: 0.41 })),
  // 25 — « mais il est immense ! »
  P("immense", "Mais il est immense !", 11, 0, (c) => {
    const o = lisse((c.T - E(D(c)).immense + 0.15) / 0.45);
    return v([mel(0.05, 0.08, o), mel(2.0, 1.75, o), mel(-1.75, 0.35, o)], [mel(0.42, 0.08, o), mel(2.2, 2.05, o), -4.45], mel(43, 65, o), DOUX, { sy: 0.4, flou: 0.0042 });
  }),
  // 26 — l'ombre de mamie
  P("ombre", "Et elle rigolait", 11, 14, (c) => {
    const q = lisse((c.T - t(D(c), 11, 18) + 0.25) / 0.8);
    return v(mel3([2.4, 1.75, -1.4], [0.55, 2.0, -1.0], q), mel3([-3.0, 2.62, -2.35], [-1.86, 2.3, -1.52], q), mel(54, 44, q), DOUX, { sy: 0.4, flou: mel(0.0025, 0.0055, q), focus: mel(5.0, 2.4, q) });
  }),
  // 27 — le pull lui va pile
  P("enfile", "Je l'ai enfilé, tout trempé", 12, 0, (c) => v([mel(0.1, 0.22, c.p), 1.78, mel(0.1, -0.25, lisse(c.p))], [0.24, 1.62, -4.0], 52, DOUX, { sy: 0.42, flou: 0.004 })),
  // 28 — gros plan : le câlin
  P("calin", "Le câlin", 12, 4, (c) => v([mel(0.5, 0.3, lisse(c.p)), 2.15, mel(-1.3, -1.5, c.p)], [-0.04, 2.16, -3.9], 51, DOUX, { gros: true, sy: 0.4, flou: 0.007 })),
  // 29 — la chaîne au mur, puis la treize qui lave une chemise
  P("trophee", "Plus de chaîne", 13, 0, (c) => {
    const q = lisse((c.T - t(D(c), 13, 7) + 0.75) / 1.0);
    return v(mel3([1.95, 2.55, -4.35], [0.55, 1.5, -3.35], q), mel3([TROPHEE[0], TROPHEE[1] - 0.05, TROPHEE[2]], [HUB[0], 1.42, HUB[2]], q), mel(46, 40, q), DOUX, { sy: 0.42, flou: 0.005 });
  }),
  // 30 — côte à côte devant elle
  P("ensemble", "Il lui raconte toujours sa journée. Et moi aussi", 13, 12, (c) => {
    const d = D(c), a = lisse((c.T - t(d, 13, 15) + 0.6) / 1.9), z = lisse((c.T - t(d, 13, 21) + 0.5) / 0.8);
    const an = mel(2.12, 2.36, a), r = mel(3.45, 2.85, a), pos: V3 = [mel(Math.sin(an) * r, 0.3, z), mel(2.25, 1.95, a), mel(-3.1 + Math.cos(an) * r, -5.28, z)];
    return v(pos, mel3([mel(0.35, 0.2, a), mel(1.9, 1.97, a), mel(-3.12, -3.17, a)], [-0.88, 1.87, -3.17], z), mel(62, 41, z), DOUX, { sy: 0.4, flou: mel(0.0035, 0.007, z) });
  }),
  // 31 — « Et toi ? »
  P("fin", "Et toi ?", 14, 0, (c) => v([mel(-0.12, -0.26, lisse(c.p)), 1.95, mel(-0.7, -0.98, lisse(c.p))], [-0.5, 1.98, -3.05], 47, DOUX, { sy: 0.4, sx: 0.38, flou: 0.005 })),
];
