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
const OR: Et = { chaud: 0.1, sat: 1.16, contraste: 1.08, bloom: 0.6, seuil: 1.0, vignette: 0.36, expo: 1.32, lumieres: [1.1, 1.0, 0.86], ombres: [0.9, 0.92, 1.12] };
const NEON: Et = { chaud: 0.0, sat: 1.12, contraste: 1.05, bloom: 0.4, seuil: 1.1, vignette: 0.26, expo: 1.16, ombres: [0.94, 1.0, 1.06] };
const NUIT: Et = { chaud: 0.05, sat: 1.12, contraste: 1.08, bloom: 0.58, seuil: 1.02, vignette: 0.42, expo: 1.42, lumieres: [1.08, 1, 0.9], ombres: [0.86, 0.9, 1.2] };
const BLEU: Et = { chaud: -0.06, sat: 1.02, contraste: 1.05, bloom: 0.42, seuil: 1.08, vignette: 0.4, expo: 1.36, lumieres: [0.97, 1, 1.06], ombres: [0.86, 0.94, 1.18] };
const DOUX: Et = { chaud: 0.07, sat: 1.14, contraste: 1.05, bloom: 0.46, seuil: 1.05, vignette: 0.32, expo: 1.24, lumieres: [1.06, 1, 0.92], ombres: [0.94, 0.94, 1.1] };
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
    const s = secousse(c.T, 0.03 + 0.05 * (1 - saut0(c.T) / 0.3)), k = E0(c.p);
    return v(tr3([mel(-0.75, -0.55, k), 1.15, mel(-0.55, -1.1, k)], s), [mel(0.12, 0.16, k), 1.32, -5.3], 60, OR, { sy: 0.44, texte: c.T < 1.32 ? 1 : 1 - lisse((c.T - 1.32) / 0.18), flou: 0.003 });
  }),
  // 1 — gros plan : Zoé éclairée d'or
  P("zoeOr", "Zoé, stupéfaite, éclairée d'or", 0, 8, (c) => v(tr3([mel(-0.42, -0.2, lisse(c.p)), 1.86, mel(-5.25, -5.1, c.p)], secousse(c.T, 0.012)), [0.1, 1.98, -3.75], 46, OR, { gros: true, sy: 0.42 })),
  // 2 — la laverie vue de la rue, sous la pluie
  P("facade", "La façade sous la pluie", 1, 0, (c) => v([mel(-1.5, -0.7, lisse(c.p)), mel(1.5, 1.7, c.p), mel(17.4, 16.6, c.p)], [0.35, 3.0, 7.1], 46, NUIT, { sy: 0.4, flou: 0.003 })),
  // 3 — les douze
  P("douze", "Douze machines normales", 1, 6, (c) => v([mel(0.7, 0.35, lisse(c.p)), mel(2.5, 2.35, c.p), mel(5.0, 4.1, lisse(c.p))], [0, 1.5, -2.5], 60, NEON, { sy: 0.44, flou: 0.003 })),
  // 4 — la treize : travelling jusqu'au cadenas
  P("treize", "Et la treize", 1, 10, (c) => {
    const q = lisse(Math.min(1, c.p * 1.12)), pos = mel3([0.75, 1.9, -0.7], [0.42, 1.5, -3.75], q), s = mel3([0, 1.75, -5.6], [0.0, 1.32, -5.4], q);
    return v(pos, s, mel(48, 42, q), NEON, { sy: mel(0.42, 0.4, q), gros: c.p > 0.55, flou: mel(0.003, 0.009, q) });
  }),
  // 5 — le client pose son panier, papi le retire
  P("client", "Le panier sur la treize", 2, 5, (c) => v([mel(-1.55, -1.2, lisse(c.p)), 3.05, mel(-7.0, -6.9, c.p)], [mel(0.25, 0.4, c.p), 2.02, -4.9], 62, NEON, { sy: 0.45, flou: 0.0035 })),
  // 6 — gros plan : « Pas sur elle. »
  P("pasSurElle", "« Pas sur elle. »", 2, 19, (c) => v([mel(-0.85, -0.72, c.p), 2.28, mel(-3.55, -3.62, c.p)], [0.95, 2.36, -4.7], 41, NEON, { gros: true, sy: 0.4 })),
  // 7 — gros plan : Zoé n'est pas convaincue
  P("zoeDoute", "Genre… c'est quelqu'un ?", 3, 0, (c) => v([mel(-0.42, -0.5, lisse(c.p)), 2.0, mel(-4.95, -4.85, c.p)], [-1.5, 1.98, -3.2], 45, NEON, { gros: true, sy: 0.41 })),
  // 8 — le soir
  P("soir", "Papi s'assoit devant elle", 4, 0, (c) => v([mel(1.15, 0.85, lisse(c.p)), 1.45, mel(1.9, 1.15, lisse(c.p))], [0.05, 1.75, -5.0], 44, NUIT, { sy: 0.44, flou: 0.004 })),
  // 9 — gros plan : il lui raconte sa journée
  P("raconte", "Il lui raconte sa journée", 4, 10, (c) => v([mel(0.98, 0.8, c.p), 1.72, -5.32], [0, 1.98, -3.9], 50, NUIT, { gros: true, sy: 0.4, flou: 0.0075 })),
  // 10 — Zoé l'épie derrière une rangée
  P("epie", "Zoé l'épie", 4, 16, (c) => v([mel(2.35, 2.5, lisse(c.p)), 2.16, mel(0.35, 0.55, c.p)], [3.4, 1.92, 2.9], 40, NUIT, { gros: true, sy: 0.42, flou: 0.0075 })),
  // 11 — la clé dans la veste
  P("veste", "La clé dans la veste", 5, 0, (c) => {
    const e = E(D(c)), z = lisse((c.T - e.cle + 0.5) / 0.9);
    return v(mel3([1.75, 2.0, 5.35], [2.45, 2.0, 5.05], z), mel3([3.35, 1.72, 3.2], [3.58, 1.92, 3.7], z), mel(48, 36, z), NUIT, { sy: 0.42, flou: mel(0.0045, 0.008, z) });
  }),
  // 12 — gros plan : Clic.
  P("clic", "Clic.", 5, 10, (c) => v([-0.6, 1.28, mel(-4.28, -4.34, c.p)], [0.1, 0.99, -5.12], 40, OR, { gros: true, sy: 0.42, flou: 0.007 })),
  // 13 — elle tire… tout explose
  P("tire", "Elle tire, et tout explose", 5, 12, (c) => {
    const e = E(D(c)), u = c.T - e.boum, s = secousse(c.T, u > 0 ? 0.16 * Math.exp(-u / 0.35) : 0.012 + 0.02 * c.p);
    return v(tr3([mel(-1.5, -1.62, lisse(Math.max(0, u) / 0.6)), 1.5, mel(-2.35, -1.55, lisse(Math.max(0, u) / 0.6))], s), [0.35, 1.38, -5.05], 52, OR, { sy: 0.42, flou: 0.0035 });
  }),
  // 14 — au ralenti : Zoé emportée jusqu'au banc
  P("vague", "Tout est sorti d'un coup", 6, 0, (c) => {
    const d = D(c), q = projetee(vecu(d, c.T)), k = lisse(c.p), zc = Math.max(-5.3, q.p[2] - mel(2.6, 3.3, k));
    return v(tr3([mel(1.55, 1.25, k), mel(1.75, 1.35, k), zc], secousse(c.T, 0.015)), [q.p[0] - 0.05, q.p[1] + mel(1.3, 1.0, k), q.p[2]], mel(52, 47, k), OR, { sy: 0.43, flou: 0.0045 });
  }),
  // 15 — papi arrive en courant
  P("accourt", "Papi arrive en courant", 7, 0, (c) => v(tr3([mel(0.35, 0.6, lisse(c.p)), 1.15, -3.0], secousse(c.T, 0.012)), [mel(1.0, 1.05, c.p), 1.45, 1.4], 46, BLEU, { sy: 0.42, flou: 0.0035 })),
  // 16 — gros plan : il ne crie pas, il regarde la machine
  P("regard", "Il regardait la machine", 7, 5, (c) => v([mel(1.0, 1.25, lisse(c.p)), 2.18, mel(-1.0, -0.82, c.p)], [1.78, 2.36, 1.12], 43, BLEU, { gros: true, sy: 0.4 })),
  // 17 — plus un bruit
  P("silence", "Plus un bruit", 7, 14, (c) => v([mel(-0.75, -0.6, c.p), 0.62, mel(-1.55, -1.75, c.p)], [0.0, 1.5, -5.7], 52, BLEU, { sy: 0.4, flou: 0.0035 })),
  // 18 — « C'est ta mamie qui l'a lancée. »
  P("mamie", "C'est ta mamie qui l'a lancée", 8, 0, (c) => {
    const d = D(c), b = lisse((c.T - t(d, 8, 6) + 0.25) / 0.7), pos = mel3([0.78, 1.95, -1.75], [0.86, 2.0, -2.0], lisse(c.p));
    return v(pos, mel3([0.98, 2.4, -4.8], [0.62, 2.72, -5.4], b), mel(43, 43, b), BLEU, { sy: mel(0.4, 0.4, b), gros: true, flou: 0.0065, focus: mel(dist(pos, [1.34, 2.36, -4.7]), dist(pos, [0, 3.55, -7.37]), b) });
  }),
  // 19 — gros plan : le bouton
  P("bouton", "Le dernier bouton qu'elle a touché", 8, 12, (c) => v([mel(0.22, 0.34, c.p), mel(2.42, 2.34, c.p), mel(-4.5, -4.62, c.p)], [BOUTON[0] + 0.02, BOUTON[1] - 0.02, BOUTON[2]], 36, BLEU, { gros: true, sy: 0.4, flou: 0.006 })),
  // 20 — gros plan : les larmes
  P("larmes", "J'ai jamais pu l'arrêter", 8, 19, (c) => v([mel(-0.42, -0.3, c.p), 2.12, mel(-3.6, -3.66, c.p)], [1.3, 2.34, -4.72], 42, BLEU, { gros: true, sy: 0.4 })),
  // 21 — Zoé honteuse
  P("honte", "Trop bête", 9, 0, (c) => {
    const q = lisse(c.p * 1.1);
    return v([mel(1.35, 1.15, q), mel(1.75, 1.95, q), mel(-5.15, -5.35, q)], mel3([-0.35, 1.62, -2.8], [-0.4, 1.62, -4.15], lisse((c.T - t(D(c), 9, 5)) / 1.0)), mel(48, 58, q), BLEU, { sy: 0.42, flou: 0.005 });
  }),
  // 22 — du fond du tambour : un éclat rouge
  P("fond", "Un truc rouge, au fond", 9, 8, (c) => v([0.02, mel(1.5, 1.44, c.p), mel(-6.98, -6.86, c.p)], [0.04, mel(1.32, 1.2, lisse(c.p)), -5.6], 66, BLEU, { sy: 0.46, flou: 0.004, focus: mel(1.7, 1.05, lisse((c.T - E(D(c)).rouge + 0.7) / 0.6)) })),
  // 23 — le pull, avec son prénom
  P("pull", "Un pull, avec mon prénom", 10, 0, (c) => v([mel(0.3, 0.12, lisse(c.p)), 1.7, mel(-0.35, -0.75, lisse(c.p))], [0, 1.5, -3.75], 38, DOUX, { sy: 0.43, flou: 0.0045 })),
  // 24 — gros plan : pas un trou
  P("trou", "Même pas un trou", 10, 6, (c) => v([mel(-0.55, -0.4, c.p), 2.0, mel(-2.05, -2.2, c.p)], [mel(0.05, 0.16, c.p), 1.93, -4.1], 43, DOUX, { gros: true, sy: 0.4 })),
  // 25 — « mais il est immense ! »
  P("immense", "Mais il est immense !", 11, 0, (c) => {
    const o = lisse((c.T - E(D(c)).immense + 0.15) / 0.45);
    return v([mel(0.05, 0.3, o), mel(1.95, 1.7, o), mel(-1.75, -0.35, o)], [mel(0.4, 0.36, o), mel(2.02, 1.95, o), -4.45], mel(42, 52, o), DOUX, { sy: mel(0.41, 0.42, o), flou: 0.0045 });
  }),
  // 26 — l'ombre de mamie
  P("ombre", "Et elle rigolait", 11, 14, (c) => {
    const q = lisse((c.T - t(D(c), 11, 18) + 0.25) / 0.8);
    return v(mel3([2.0, 1.75, -1.5], [0.55, 2.0, -1.0], q), mel3([-3.1, 2.5, -2.6], [-2.1, 2.36, -1.72], q), mel(50, 44, q), DOUX, { sy: 0.42, flou: mel(0.003, 0.0055, q), focus: mel(4.6, 2.75, q) });
  }),
  // 27 — le pull lui va pile
  P("enfile", "Je l'ai enfilé, tout trempé", 12, 0, (c) => v([mel(0.1, 0.22, c.p), 1.72, mel(-0.05, -0.35, lisse(c.p))], [0.28, 1.5, -4.0], 44, DOUX, { sy: 0.43, flou: 0.0042 })),
  // 28 — gros plan : le câlin
  P("calin", "Le câlin", 12, 4, (c) => v([mel(0.45, 0.25, lisse(c.p)), 2.15, mel(-1.55, -1.75, c.p)], [0.05, 2.1, -3.95], 44, DOUX, { gros: true, sy: 0.41, flou: 0.008 })),
  // 29 — la chaîne au mur, puis la treize qui lave une chemise
  P("trophee", "Plus de chaîne", 13, 0, (c) => {
    const q = lisse((c.T - t(D(c), 13, 7) + 0.75) / 1.0);
    return v(mel3([1.95, 2.55, -4.35], [0.55, 1.5, -3.35], q), mel3([TROPHEE[0], TROPHEE[1] - 0.05, TROPHEE[2]], [HUB[0], 1.42, HUB[2]], q), mel(46, 40, q), DOUX, { sy: 0.42, flou: 0.005 });
  }),
  // 30 — côte à côte devant elle
  P("ensemble", "Il lui raconte toujours sa journée. Et moi aussi", 13, 12, (c) => {
    const d = D(c), a = lisse((c.T - t(d, 13, 15) + 0.6) / 1.9), z = lisse((c.T - t(d, 13, 21) + 0.5) / 0.8);
    const an = mel(0.12, 2.12, a), r = mel(4.6, 3.0, a), pos: V3 = [mel(Math.sin(an) * r, 1.35, z), mel(2.25, 1.95, a), mel(-3.8 + Math.cos(an) * r, -5.35, z)];
    return v(pos, mel3([0, mel(1.9, 1.85, a), mel(-4.6, -3.8, a)], [-0.78, 1.86, -3.85], z), mel(mel(46, 52, a), 40, z), DOUX, { sy: 0.42, flou: mel(0.004, 0.0075, z) });
  }),
  // 31 — « Et toi ? »
  P("fin", "Et toi ?", 14, 0, (c) => v([mel(-0.12, -0.28, lisse(c.p)), 1.95, mel(-0.7, -1.05, lisse(c.p))], [mel(-0.36, -0.42, c.p), 1.97, -3.1], 42, DOUX, { sy: 0.4, sx: 0.44, flou: 0.0055 })),
];
