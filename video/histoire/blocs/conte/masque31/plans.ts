/** « Règle n°31 » (masque31) — les plans, coupes sur les mots. Personnages entiers par défaut ; vues de l'intérieur du masque : bords ovales, image plus nette et plus dure. Cadres 1080×1920 : rien d'important sous 64 % (sous-titres à 70 %). */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, mel3, secousse, viser } from "../cam";
import { suit } from "../physique/mouvement";
import { acteurs, jJade } from "./acteurs";
import { surVisage } from "./objets";
import { pt } from "../fleurs/poses";
import { BANC, BANCV, E, EJ, H, J0, L0, LMIR, VIDE, XM, ZM, battement, borne, caseMur, dansGlace, forceBat, oeil, type Donnees, type V3 } from "./histoire";

const D = (c: { data: unknown }) => c.data as Donnees;
type Et = Partial<ReglageCine>;
const JOUR: Et = { chaud: 0.03, sat: 1.13, contraste: 1.06, bloom: 0.1, seuil: 1.7, vignette: 0.22, expo: 1.08, ombres: [0.95, 0.98, 1.07] };
const VEST: Et = { chaud: 0.03, sat: 1.12, contraste: 1.05, bloom: 0.12, seuil: 1.6, vignette: 0.24, expo: 1.12, lumieres: [1.03, 1, 0.96], ombres: [0.96, 0.98, 1.06] };
/** Le ventre qui se serre : un peu plus froid, un peu plus dur. */
const MAL: Et = { chaud: -0.02, sat: 1.06, contraste: 1.09, bloom: 0.1, seuil: 1.6, vignette: 0.32, expo: 1.1, lumieres: [1.0, 1, 1.01], ombres: [0.94, 0.96, 1.1] };
/** Par les yeux de Jade : trop net, trop contrasté. */
const NET: Et = { chaud: -0.03, sat: 1.16, contraste: 1.16, bloom: 0.06, seuil: 1.9, vignette: 0.1, expo: 1.1, lumieres: [1.0, 1.01, 1.03], ombres: [0.92, 0.96, 1.12] };
/** Quand elle voit Lina : tout devient doux et doré. */
const OR: Et = { chaud: 0.08, sat: 1.14, contraste: 1.0, bloom: 0.22, seuil: 1.35, vignette: 0.16, expo: 1.1, lumieres: [1.06, 1.01, 0.92], ombres: [1.0, 0.96, 1.02] };
const SOIR: Et = { chaud: 0.06, sat: 1.15, contraste: 1.04, bloom: 0.16, seuil: 1.5, vignette: 0.24, expo: 1.12, lumieres: [1.05, 1.0, 0.94], ombres: [0.97, 0.95, 1.07] };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
type O = { sx?: number; sy?: number; gros?: boolean; flou?: number; texte?: number; focus?: number; ouverture?: number };
/** Plan : caméra en `pos`, sujet net en `s`, placé à (sx, sy) de l'écran. */
const v = (pos: V3, s: V3, fov: number, et: Et, o: O = {}): EtatA => ({ cam: viser(pos, s, fov, o.sx ?? 0.5, o.sy ?? 0.53), texte: o.texte ?? 0, cine: { focus: o.focus ?? dist(pos, s), ouverture: o.ouverture ?? (o.gros ? 0.0009 : 0.0004), flou: o.flou ?? (o.gros ? 0.006 : 0.0024), ...et } });
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Travelling simple : de `a` vers `b`, en visant de `sa` vers `sb`. */
const tv = (a: V3, b: V3, sa: V3, sb: V3, fa: number, fb: number, et: Et, o: O = {}) => (c: { p: number }): EtatA => { const k = lisse(c.p); return v(mel3(a, b, k), mel3(sa, sb, k), mel(fa, fb, k), et, o); };
const mix = (a: Et, b: Et, k: number): Et => { const r: Record<string, unknown> = {}; for (const q of Object.keys(a) as Array<keyof Et>) { const x = a[q], y = b[q] ?? x; r[q] = typeof x === "number" ? mel(x, y as number, k) : (x as number[] | undefined)?.map((w, i) => mel(w, (y as number[] | undefined)?.[i] ?? w, k)); } return r as Et; };
/** Le cœur des casiers secoue à peine l'image. */
const coeur = (d: Donnees, T: number, a = 0.03): V3 => { const k = forceBat(d, T) * battement(T) * a; return [0, 0.4 * k, -k]; };
/** LE cadre de la moquerie : le même aux scènes 2 et 6. */
const moque = (k: number): EtatA => v(mel3([-0.55, 1.7, 7.0], [-0.35, 1.65, 6.7], k), [0.0, 1.3, 0.2], 47, JOUR, { sy: 0.54, flou: 0.0018 });

export const PLANS_MASQUE31: PlanGen[] = [
  P("pose", "Le masque arrive", 0, 0, (c) => { const k = 1 - Math.exp(-c.T / 0.3); return v(plus([mel(-0.1, -0.35, k), mel(1.85, 2.0, k), mel(3.1, 2.1, k)], secousse(c.T, 0.02 * Math.exp(-Math.abs(c.T - E(D(c)).entre) / 0.08))), [-0.3, 1.95, -2.1], mel(48, 54, k), NET, { sy: 0.5, flou: 0, texte: c.T < 0.7 ? 1 : 0 }); }),
  P("dehors", "Lina, le masque de Jade", 0, 3, (c) => { const k = 1 - Math.exp(-c.t / 0.3); return v([mel(0.1, -0.35, k), mel(1.95, 1.7, k), mel(2.9, 4.7, k)], [0.02, mel(1.5, 1.28, k), -0.75], mel(46, 47, k), VEST, { sy: mel(0.5, 0.54, k) }); }),
  P("entend", "J'entends ce qu'elle pense", 0, 5, tv([-0.15, 2.0, 3.3], [0.0, 1.95, 2.6], [-0.05, 1.45, -0.9], [-0.05, 1.55, -0.9], 58, 56, NET, { sy: 0.52, flou: 0 })),
  P("regle", "La règle n°31", 1, 0, tv([-0.3, 1.8, 4.9], [-0.55, 1.85, 4.3], [-0.78, 1.62, -2.7], [-0.8, 1.62, -2.7], 52, 52, JOUR, { sy: 0.52, flou: 0.0014 })),
  P("chacun", "Chacun son masque", 1, 7, tv([-0.7, 1.7, 4.6], [0.1, 1.65, 4.2], [0.1, 1.38, -2.9], [0.1, 1.38, -2.9], 49, 49, JOUR, {})),
  P("autres", "Celui des autres", 1, 10, tv([0.7, 1.75, 3.6], [0.35, 1.7, 3.2], [0.08, 1.42, -3.0], [0.08, 1.42, -3.0], 46, 46, JOUR, {})),
  P("jamais", "Jamais", 1, 14, tv([0.5, 1.75, 5.2], [0.3, 1.7, 4.7], [0.36, 1.42, -1.6], [0.36, 1.42, -1.6], 48, 48, JOUR, { flou: 0.0012 })),
  P("celuila", "Celui de Jade", 2, 0, (c) => { const m = suit(jJade(D(c)), c.T, EJ).p, k = lisse(c.p); return v([mel(-0.35, 0.15, k), mel(1.35, 1.45, k), mel(5.4, 4.9, k)], [m[0], mel(1.5, 1.42, k), m[2]], mel(40, 48, k), JOUR, { sy: 0.53 }); }),
  P("reine", "La reine du collège", 2, 7, (c) => { const m = suit(jJade(D(c)), c.T, EJ).p, k = lisse(c.p); return v([mel(0.9, 0.55, k), mel(0.75, 0.95, k), mel(5.6, 6.4, k)], [mel(m[0], 0.35, 0.5), mel(1.5, 1.4, k), m[2]], mel(46, 47, k), JOUR, { sy: 0.53 }); }),
  P("moque", "De tout le monde", 2, 11, tv([0.0, 1.65, 8.6], [0.45, 1.65, 8.2], [0.36, 1.35, 0.4], [0.36, 1.35, 0.4], 49, 49, JOUR, {})),
  P("rire", "De mon rire", 2, 18, tv([-0.2, 1.6, 7.1], [0.05, 1.6, 6.7], [0.1, 1.4, 0.4], [0.08, 1.4, 0.4], 47, 47, JOUR, {})),
  P("sandwich", "De mon sandwich", 2, 21, tv([BANC[0] + 0.6, 1.6, 8.6], [BANC[0] + 0.4, 1.55, 8.2], [BANC[0] + 0.12, 1.25, 2.0], [BANC[0] + 0.12, 1.25, 2.0], 45, 45, JOUR, {})),
  P("chauss", "De mes chaussures", 2, 24, tv([0.75, 0.62, 5.0], [0.35, 0.45, 4.6], [-0.1, 1.2, 0.6], [-0.1, 1.2, 0.6], 46, 47, JOUR, { sy: 0.51 })),
  P("droles", "Elles sont drôles", 2, 27, (c) => moque(lisse(c.p))),
  P("humains", "Pour les humains ?", 2, 32, tv([-0.1, 1.8, 8.2], [0.25, 1.7, 8.0], [0.42, 1.35, -0.2], [0.42, 1.35, -0.2], 49, 49, JOUR, {})),
  P("vestiaire", "Au vestiaire", 3, 0, tv([1.5, 1.9, 6.0], [1.2, 1.85, 5.3], [-1.75, 1.4, 0.4], [-1.05, 1.45, -0.8], 50, 49, VEST, {})),
  P("depasse", "Son masque dépasse", 3, 3, tv([1.5, 1.85, 4.4], [1.0, 1.9, 3.3], [-0.85, 1.45, -1.0], [-0.75, 1.55, -1.1], 48, 47, VEST, { sy: 0.53 })),
  P("minute", "Juste une minute", 3, 12, tv([0.1, 1.75, 4.1], [-0.1, 1.75, 3.7], [-0.52, 1.35, -0.7], [-0.52, 1.35, -0.7], 46, 46, VEST, {})),
  P("lareine", "Faire la reine", 3, 15, tv([0.2, 1.5, 4.7], [-0.35, 1.35, 4.3], [-0.25, 1.32, -0.5], [-0.25, 1.32, -0.5], 46, 46, VEST, {})),
  P("ventre", "Mal au ventre", 4, 0, (c) => { const d = D(c), k = lisse(c.p); return v(plus([mel(-0.7, -0.35, k), mel(1.75, 1.5, k), mel(4.9, 4.4, k)], coeur(d, c.T)), [0.02, 1.25, -0.5], 48, mix(VEST, MAL, k), { sy: 0.53 }); }),
  P("controle", "Comme avant un contrôle", 4, 7, tv([1.5, 1.7, 2.7], [1.2, 1.65, 2.3], [BANCV[0] + 0.2, 1.45, 0.25], [BANCV[0] + 0.2, 1.4, 0.25], 46, 46, MAL, { sy: 0.54 })),
  P("arrete", "Ça s'arrête pas", 4, 11, (c) => { const d = D(c), k = lisse(c.p); return v(plus([mel(-1.5, -1.25, k), mel(2.3, 2.0, k), mel(6.8, 5.4, k)], coeur(d, c.T, 0.05)), [-1.35, mel(1.75, 1.5, k), -0.4], 49, MAL, { sy: 0.52, flou: 0.0014 }); }),
  P("voix", "Sa voix", 5, 0, tv([0.5, 1.7, 4.7], [0.15, 1.7, 4.2], [-0.58, 1.35, -0.35], [-0.58, 1.38, -0.35], 47, 47, MAL, {})),
  P("dedans", "Dedans", 5, 6, (c) => { const d = D(c), e = E(d), k = lisse(borne((c.T - e.plonge + 0.25) / (H.bornes(d, "dedans")[1] - e.plonge + 0.2))), M = surVisage(acteurs(d, c.T)[0].sq), o = pt(M, [0.138, 0.037, 0]), n = pt(M, [0.138, 0.037, 1]), w: V3 = [n[0] - o[0], n[1] - o[1], n[2] - o[2]], q = 0.16 / Math.hypot(...w); return v(mel3([-0.45, 1.85, 3.1], [o[0] + w[0] * q, o[1] + w[1] * q, o[2] + w[2] * q], k ** 0.8), mel3([-0.6, 1.62, -0.35], o, Math.min(1, k * 1.8)), 45, mix(MAL, NET, k), { sy: 0.5, gros: true, flou: 0.002 }); }),
  P("ilsvont", "Ils vont voir", 5, 7, tv([0.05, 2.0, 4.7], [0.1, 1.95, 4.0], [0.0, 1.55, -0.6], [0.0, 1.6, -0.6], 57, 55, NET, { sy: 0.51, flou: 0 })),
  P("nulle", "Que je suis nulle", 5, 13, tv([-0.35, 1.85, 4.9], [-0.1, 1.95, 4.6], [0.1, 1.32, -0.3], [0.1, 1.3, -0.3], 47, 47, MAL, {})),
  P("blague", "Fais une blague", 5, 17, tv([0.1, 1.95, 4.6], [0.1, 1.9, 4.2], [0.0, 1.55, -0.2], [0.0, 1.6, -0.2], 58, 57, NET, { sy: 0.51, flou: 0 })),
  P("vite", "Vite", 5, 20, tv([0.5, 1.6, 5.0], [-0.3, 1.8, 4.6], [0.1, 1.35, -0.3], [0.1, 1.35, -0.3], 48, 48, MAL, {})),
  P("peur1", "La même moquerie", 6, 0, (c) => { const e = E(D(c)); return moque(lisse(borne((c.T - e.c("peur1")) / (e.c("humains") - e.c("droles"))))); }),
  P("peur2", "C'était de la peur", 6, 3, tv([3.35, 1.75, -3.55], [3.0, 1.6, -3.1], [J0[0], 1.35, J0[2]], [J0[0], 1.3, J0[2]], 46, 45, MAL, { sy: 0.52, sx: 0.55 })),
  P("journee", "Toute la journée", 6, 7, tv([-0.9, 1.65, 5.9], [0.5, 1.6, 5.7], [-0.7, 1.4, -0.6], [0.7, 1.4, -0.6], 47, 47, mix(JOUR, MAL, 0.5), {})),
  P("jours", "Tous les jours", 6, 10, tv([BANC[0] + 0.9, 1.7, 6.9], [BANC[0] + 0.5, 2.0, 7.7], [BANC[0], 1.3, 1.7], [BANC[0], 1.45, 1.7], 45, 46, SOIR, {})),
  P("passe", "Devant le miroir", 7, 0, tv([0.0, 1.8, 5.0], [1.1, 1.75, 4.7], [-0.1, 1.4, -0.7], [2.2, 1.45, -1.0], 49, 49, VEST, {})),
  P("yeux", "Avec ses yeux à elle", 7, 7, (c) => { const d = D(c), p = dansGlace(d, c.T), k = lisse(c.p); return v(oeil(d, c.T), [p[0], mel(1.55, 1.4, k), p[2]], mel(44, 42, k), mix(NET, OR, k), { sy: 0.53, flou: 0 }); }),
  P("vois", "Moi", 7, 13, (c) => { const d = D(c), p = dansGlace(d, c.T); return v(oeil(d, c.T), [p[0], 1.34, p[2]], 42, OR, { sy: 0.53, flou: 0.0012 }); }),
  P("elle", "Elle rit pour de vrai", 7, 17, tv([-0.5, 1.85, 3.7], [-0.3, 1.8, 3.2], [2.48, 1.4, -2.3], [2.5, 1.4, -2.3], 48, 48, OR, { flou: 0.001 })),
  P("aimerais", "J'aimerais tellement", 7, 23, tv([1.95, 2.0, -0.95], [2.1, 2.0, -1.15], [XM - 0.02, 1.8, 2 * ZM - LMIR[2]], [XM - 0.02, 1.82, 2 * ZM - LMIR[2]], 42, 41, OR, { sy: 0.46, gros: true, flou: 0.002 })),
  P("copine", "Être sa copine", 7, 25, tv([-1.2, 1.75, 0.8], [-1.0, 1.7, 0.45], [2.76, 1.35, -2.68], [2.76, 1.38, -2.68], 49, 48, OR, { flou: 0.001 })),
  P("enleve", "J'ai enlevé le masque", 8, 0, tv([-0.3, 1.8, 3.2], [0.1, 1.85, 3.0], [2.5, 1.4, -2.3], [2.52, 1.42, -2.0], 48, 47, mix(OR, VEST, 0.6), { flou: 0.001 })),
  P("derriere", "Derrière moi", 8, 4, (c) => { const d = D(c), p = dansGlace(d, c.T), k = lisse(c.p); return v(oeil(d, c.T), [p[0] - mel(0.15, 0.6, k), 1.36, p[2]], 43, VEST, { sy: 0.53, flou: 0.0008 }); }),
  P("sans", "Jamais vue sans", 8, 8, tv([1.3, 1.75, 5.7], [1.5, 1.75, 5.1], [1.86, 1.4, -0.8], [1.84, 1.42, -0.8], 47, 46, VEST, {})),
  P("repeter", "J'aurais pu tout répéter", 9, 0, tv([-3.3, 2.2, 11.0], [-3.7, 2.3, 10.3], [BANC[0], 1.7, 2.2], [BANC[0], 1.75, 2.2], 47, 47, mix(JOUR, MAL, 0.7), {})),
  P("dit", "J'ai juste dit", 9, 8, tv([1.95, 1.75, 5.2], [1.88, 1.75, 4.9], [1.85, 1.38, -0.8], [1.85, 1.38, -0.8], 46, 46, VEST, {})),
  P("moitie", "La moitié de mon sandwich", 9, 12, tv([2.1, 1.75, 5.1], [1.75, 1.75, 4.6], [1.85, 1.4, -0.8], [1.85, 1.42, -0.8], 46, 46, VEST, {})),
  P("quoi", "Il est à quoi ?", 10, 0, tv([BANC[0] + 0.5, 1.6, 8.5], [BANC[0] + 0.3, 1.6, 8.1], [BANC[0], 1.35, 1.9], [BANC[0], 1.35, 1.9], 43, 43, SOIR, {})),
  P("thon", "Thon-banane", 10, 5, tv([BANC[0] - 0.3, 1.6, 7.9], [BANC[0] - 0.15, 1.6, 7.6], [BANC[0], 1.35, 1.9], [BANC[0], 1.35, 1.9], 43, 43, SOIR, {})),
  P("bizarre", "T'es vraiment bizarre", 10, 6, tv([BANC[0] + 0.1, 1.6, 7.7], [BANC[0] + 0.15, 1.65, 7.3], [BANC[0], 1.35, 1.9], [BANC[0], 1.38, 1.9], 43, 43, SOIR, {})),
  P("ri", "Elle a ri, pour de vrai", 10, 9, tv([BANC[0] - 0.35, 1.55, 7.7], [BANC[0] + 0.1, 1.6, 8.3], [BANC[0], 1.35, 1.9], [BANC[0], 1.42, 1.9], 43, 44, SOIR, {})),
  P("abonne", "T'es de la ville", 11, 0, tv([-0.4, 1.6, 4.6], [0.1, 1.7, 5.0], [0.1, 1.6, -3.0], [0.1, 1.6, -3.0], 49, 49, JOUR, { flou: 0.0018 })),
  P("demain", "Règle n°32", 11, 6, tv([-0.35, 1.8, 4.7], [-0.6, 1.75, 4.2], [-0.8, 1.62, -2.7], [-0.8, 1.62, -2.7], 52, 52, JOUR, { sy: 0.52, flou: 0.0014 })),
  P("question", "Le masque de qui ?", 11, 9, (c) => { const d = D(c), e = E(d), k = lisse(borne((c.T - e.c("question")) / 2.8)), q = caseMur(...VIDE); return v([mel(-0.5, 0.1, k), mel(2.5, 2.3, k), mel(7.6, 6.6, k)], [mel(0, 0.12, k), mel(2.0, 2.0, k), -0.6 + 0 * q[0]], mel(48, 47, k), VEST, { sy: 0.5, flou: 0.0012 }); }),
];
export { L0 };
