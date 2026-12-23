/**
 * « Règle n°22 » (fenetre) — 32 plans, tous coupés sur un mot (table DECOUPE de histoire.ts). Image 0 et « dehors » ont le MÊME cadrage : d'abord un œil de
 * pierre regarde un garçon tout seul, puis ce garçon regarde sa mamie toute seule. La bande S'ABONNER (51 à 64 %) reste sans visage au plan « abonne ».
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import type { EtatA } from "../atelier/Scene";
import { P, lisse, mel, viser, type V3 } from "../cam";
import { k01, pt } from "../fleurs/poses";
import { glisseVerre, sqDe, tremble } from "./acteurs";
import { FOND_TRACE, SOCLE } from "./decors";
import { BOUL, DAME, DECOUPE, E, FEN_CH, FEN_MA, N, RENE, TABLE, type Donnees, type Plan } from "./histoire";
import { rig, surTete } from "./rig";
import { POINT, statueA } from "./statueA";

type Amb = "bleu" | "dedans" | "nuit" | "or" | "aube" | "jour";
const G: Record<Amb, ReglageCine> = {
  bleu: { chaud: 0.0, sat: 1.14, contraste: 1.07, bloom: 0.5, seuil: 1.1, vignette: 0.36, expo: 1.3, lumieres: [1.06, 1.0, 0.94], ombres: [0.87, 0.93, 1.18], grain: 0.024 },
  dedans: { chaud: 0.035, sat: 1.12, contraste: 1.05, bloom: 0.42, seuil: 1.14, vignette: 0.3, expo: 1.12, lumieres: [1.06, 1.0, 0.94], ombres: [0.96, 0.94, 1.08], grain: 0.02 },
  nuit: { chaud: 0.02, sat: 1.15, contraste: 1.07, bloom: 0.6, seuil: 1.08, vignette: 0.34, expo: 1.34, lumieres: [1.08, 1.0, 0.92], ombres: [0.88, 0.93, 1.18], grain: 0.024 },
  or: { chaud: 0.05, sat: 1.16, contraste: 1.05, bloom: 0.6, seuil: 1.08, vignette: 0.3, expo: 1.32, lumieres: [1.08, 1.01, 0.92], ombres: [0.92, 0.93, 1.13], grain: 0.022 },
  aube: { chaud: 0.03, sat: 1.12, contraste: 1.05, bloom: 0.36, seuil: 1.18, vignette: 0.26, expo: 1.0, lumieres: [1.06, 1.0, 0.95], ombres: [0.95, 0.95, 1.1], grain: 0.018 },
  jour: { chaud: 0.0, sat: 1.06, contraste: 1.06, bloom: 0.28, seuil: 1.2, vignette: 0.28, expo: 0.98, lumieres: [1.03, 1.0, 0.97], ombres: [0.94, 0.97, 1.08], grain: 0.018 },
};
const NET: ReglageCine = { flou: 0, ouverture: 0 };
/** Dehors : sujet proche, la rue floue derrière ; ou sujet lointain (la statue), un rien de flou autour. */
const FOND: ReglageCine = { ouverture: 0.0005, flou: 0.0045 }, LOIN: ReglageCine = { ouverture: 0.0002, flou: 0.002 };
/** Gros plan : fond franchement flou. */
const GP: ReglageCine = { ouverture: 0.0011, flou: 0.0075 };
const MOY: ReglageCine = { ouverture: 0.0005, flou: 0.0045 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mv = (a: V3, b: V3, q: number): V3 => [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Opt = { texte?: number; sx?: number; fx?: EtatA["fx"]; foyer?: V3 };
function vue(amb: Amb, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatA {
  return { cam: viser(pos, look, fov, o.sx ?? 0.5, sy), texte: o.texte, fx: o.fx, cine: { ...G[amb], focus: dist(pos, o.foyer ?? look), ...MOY, ...cine } };
}
const trv = (c: CtxGen, amb: Amb, a: V3, b: V3, la: V3, lb: V3, fov: number | [number, number], sy = 0.45, cine: ReglageCine = {}, o: Opt = {}, k = lisse(c.p)): EtatA => vue(amb, mv(a, b, k), mv(la, lb, k), typeof fov === "number" ? fov : mel(fov[0], fov[1], k), sy, cine, o);
const tete = (d: Donnees, T: number, id: string, p: V3 = [0, 0.4, 0]): V3 => { const s = sqDe(d, T, id); return s ? pt(s.tete, p) : [0, 2, 0]; };
const secoue = (T: number, t0: number, a: number, tau = 0.35): V3 => { if (T < t0) return [0, 0, 0]; const k = a * Math.exp(-(T - t0) / tau); return [Math.sin(T * 71) * k, Math.sin(T * 59 + 1) * k, Math.sin(T * 47 + 2) * k * 0.5]; };
const visage = (d: Donnees, T: number, p: V3 = [0, 0, 0.9]): V3 => { const q = statueA(d, T); return q ? surTete(rig(q), p) : [0, 12, 0]; };

type Fn = (c: CtxGen) => EtatA;
/** Un instant entre deux images (la vidéo tombe toujours sur un trentième de seconde) : seule l'image brute de miniature en demande un ; elle se rend sans l'accroche. */
const horsGrille = (T: number) => Math.abs(T * 30 - Math.round(T * 30)) > 0.2;
/** Le cadrage commun à l'image 0 (chambre) et à « dehors » (salle à manger) : la fenêtre en haut, quelqu'un tout seul en bas. */
const MIROIR = { pos: [0.12, 1.85, 6.5] as V3, fov: 45 };
const PL: Record<Plan, [string, Fn]> = {
  // ---------------------------------------------------------------- 1 L'œil
  oeil: ["IMAGE 0 — « J'ai regardé par la fenêtre » (accroche) : la fenêtre de la chambre est remplie par un ŒIL DE PIERRE géant ; il cherche, puis se pose sur Nino, minuscule, son téléphone à la main", (c) => {
    const k = lisse(c.p), a = 1 - lisse(c.T / 0.6); return vue("bleu", add([0.55 * a, 1.85 + 0.12 * a, 5.55 + 0.75 * a - 0.3 * k], secoue(c.T, 0, 0.05, 0.25)), [-0.2 + 0.1 * a, FEN_CH, 0], MIROIR.fov, 0.3, { ouverture: 0.0003, flou: 0.0028 }, { texte: horsGrille(c.T) ? 0 : c.T < 1.38 ? 1 : Math.max(0, 1 - (c.T - 1.38) / 0.1) });
  }],
  pupille: ["« Et y'avait un œil » (gros plan) : la pupille se resserre, la paupière de pierre cligne, Nino n'ose plus bouger", (c) => { const k = lisse(c.p); return vue("bleu", mv([0.7, 2.9, 3.9], [0.55, 3.0, 3.4], k), mv([0.12, 3.14, 0], [0.14, 3.2, 0], k), 40, 0.44, { ouverture: 0.0006, flou: 0.004 }, { foyer: [0.05, 3.3, -0.6] }); }],
  // ---------------------------------------------------------------- 2 La règle
  regle: ["« C'est la règle n°22, dans ma ville » : le panneau dans la neige, la rue de Noël, tous les volets fermés", (c) => trv(c, "nuit", [-0.3, 2.1, 28.4], [-0.5, 2.3, 27.4], [-1.36, 2.75, 21.2], [-1.36, 2.75, 21.2], 50, 0.36, FOND)],
  volets: ["« Le soir de Noël, tu regardes pas dehors. Jamais. Même si ça tremble » : quatre fenêtres, quatre volets qui claquent sur les mots ; puis toute la façade tremble", (c) => { const e = E(N(c)); return vue("nuit", add(mv([0.35, 3.5, 13.4], [0.1, 3.3, 12.0], lisse(c.p)), secoue(c.T, e.secoue, 0.07, 0.6)), [0, 3.62, 0], 46, 0.475, NET); }],
  // ---------------------------------------------------------------- 3 Boum
  verre: ["« Et ça tremble, j'te jure » (gros plan) : le verre tremble au premier plan, des ronds dans l'eau ; mamie, inquiète, le retient d'un doigt", (c) => { const d = N(c), p = glisseVerre(d, c.T), k = lisse(c.p), v = tremble(d, c.T); return vue("dedans", add(mv([2.3, 2.15, 5.1], [2.0, 2.1, 4.7], k), [0.012 * v * Math.sin(c.T * 63), 0.012 * v * Math.sin(c.T * 71), 0]), mv([-0.42, 1.72, 2.7], [-0.4, 1.72, 2.7], k), 40, 0.45, { ouverture: 0.0005, flou: 0.0035 }, { foyer: mv(p, [-1.1, 2, 2.55], 0.4) }); }],
  boum: ["« Boum. Boum. Boum. » : trois pas ; un pied de pierre nu, sous une robe de pierre, se pose au milieu de la rue, tout doucement, et la rue saute", (c) => { const e = E(N(c)), k = lisse(c.p), b = e.boums; let q: V3 = mv([-1.3, 1.0, 12.6], [-1.1, 0.95, 11.8], k); b.forEach((t, i) => (q = add(q, secoue(c.T, t, 0.07 + 0.05 * i, 0.22)))); return vue("nuit", q, mv([0.4, 1.7, 0], [0.4, 1.35, 2], k), 52, 0.45, LOIN); }],
  traces: ["« Et le matin, y'a des traces dans la neige. Grandes comme des baignoires » : à l'aube, Nino debout dans l'empreinte ; il s'y assoit et se frotte le dos avec une brosse", (c) => { const e = E(N(c)), k = lisse((c.T - e.c.traces) / 3.0); return vue("aube", mv([0.5, 5.2, 8.6], [0.75, 2.4, 6.5], k), mv([-0.3, 0.1, -1.6], [0.02, FOND_TRACE + 1.02, 1.7], k), mel(54, 44, k), mel(0.5, 0.45, k), { ouverture: 0.0003, flou: 0.003 }); }],
  // ---------------------------------------------------------------- 4 Chez mamie
  mamie: ["« Moi, j'étais chez ma mamie. J'm'ennuyais trop » : le menton dans les mains, les yeux sur son téléphone, la fenêtre derrière lui ; elle lui tend une assiette, il ne la voit pas", (c) => trv(c, "dedans", [0.5, 2.0, 8.5], [0.45, 1.95, 7.6], [-0.08, 1.95, 1.4], [0.02, 1.9, 1.4], 40, 0.42, { ouverture: 0.0004, flou: 0.0035 })],
  tel: ["« J'étais resté dans ma chambre, sur mon téléphone » : par terre contre le lit, le visage bleu de l'écran, un gros soupir", (c) => trv(c, "bleu", [1.15, 1.7, 6.3], [0.95, 1.55, 5.5], [0.22, 1.3, 2.2], [0.22, 1.2, 2.2], 42, 0.45, { ouverture: 0.0005, flou: 0.004 })],
  leve: ["« Alors j'ai regardé » (gros plan) : une ombre glisse derrière lui, une lueur d'ambre sur sa joue ; il lève les yeux, puis tourne la tête", (c) => { const k = lisse(c.p); return vue("bleu", mv([0.35, 2.15, 4.7], [0.45, 2.2, 4.35], k), mv([-0.5, 2.15, 1.5], [-0.42, 2.25, 1.5], k), 39, 0.43, { ouverture: 0.0009, flou: 0.006 }); }],
  // ---------------------------------------------------------------- 5 Chut
  elle: ["« C'était elle » : l'œil recule… c'est un visage. Une femme de pierre, de la neige sur les cheveux", (c) => trv(c, "bleu", [0.2, 2.5, 4.4], [0.15, 2.5, 4.9], [0, 3.1, 0], [0, 3.05, 0], 44, 0.4, { ouverture: 0.0004, flou: 0.003 }, { foyer: [0, 3.2, -2] })],
  place: ["« La statue d'la place. Celle à qui on parle jamais » : en plein jour, sur son socle, les bras ouverts ; trois passants, pas un regard ; ses yeux les suivent", (c) => trv(c, "jour", [2.6, 1.3, 17.4], [1.6, 1.4, 15.8], [0, 7.4, SOCLE[2]], [0, 7.7, SOCLE[2]], [58, 56], 0.44, LOIN)],
  chut: ["« Elle m'a fait : chut. Et elle est repartie » : un doigt de pierre devant la bouche, un clignement ; puis elle se tourne et s'en va dans la rue", (c) => { const e = E(N(c)), k = lisse(c.p), r = k01(c.T, e.repart + 0.1, e.repart + 1.0); return vue("bleu", mv([0.15, 2.55, 4.9], [-0.1, 2.55, 4.7], k), mv([0.0, 3.05, 0], [0.12, 2.95, 0], r), 45, 0.4, { ouverture: 0.0004, flou: 0.003 }, { foyer: [0, 3.1, -2.2] }); }],
  // ---------------------------------------------------------------- 6 En pyjama
  suit: ["« J'l'ai suivie. En pyjama, ouais. » : le pied géant se pose devant nous ; derrière, Nino court dans ses bottes trop grandes, s'arrête, hausse les épaules", (c) => { const e = E(N(c)), k = lisse((c.T - e.c.suit) / 1.7); return vue("nuit", add(mv([-0.35, 1.3, 11.8], [-0.75, 1.5, 9.2], k), secoue(c.T, e.pied, 0.1, 0.2)), mv([-0.1, 1.9, 3], [-0.8, 1.55, 3.9], k), mel(50, 43, k), 0.46, { ouverture: 0.0003, flou: 0.003 }); }],
  maisons: ["« Elle passe devant les maisons. Mais elle s'arrête pas partout » : haute comme un immeuble, elle soulève une guirlande à deux doigts pour passer dessous ; Nino trotte derrière", (c) => trv(c, "nuit", [-3.2, 2.0, -3.2], [-2.6, 2.4, -1.2], [0.1, 7.1, -28], [0.2, 7.2, -21], [52, 56], 0.46, LOIN)],
  // ---------------------------------------------------------------- 7 La main sur le toit
  rene: ["« Chez l'vieux René » : une petite maison, une fenêtre noire ; la main descend sur le toit", (c) => { const e = E(N(c)); return trv(c, "nuit", add([-0.6, 2.0, RENE.z + 14.2], secoue(c.T, e.mR, 0.03)), [-0.9, 2.1, RENE.z + 13.2], [-5.2, 6.4, RENE.z - 1], [-5.3, 6.4, RENE.z - 1], 56, 0.45, LOIN); }],
  dame: ["« Chez la dame du quatrième » : tout en haut d'un immeuble, elle se hisse et pose la main au bord du toit", (c) => trv(c, "nuit", [0.2, 9.2, DAME.z + 11.6], [0.6, 9.8, DAME.z + 10.6], [6.1, 12.2, DAME.z - 1.5], [6.1, 12.3, DAME.z - 1.5], 50, 0.44, NET)],
  boulanger: ["« Chez l'boulanger » : le geste s'élargit ; la vitrine passe du noir à l'or, la neige glisse du toit", (c) => trv(c, "nuit", [0.6, 1.6, BOUL.z + 15.0], [0.2, 1.7, BOUL.z + 14.0], [-4.6, 6.3, BOUL.z - 1], [-4.7, 6.3, BOUL.z - 1], 57, 0.45, LOIN)],
  main: ["« Elle pose sa main sur l'toit, tout doucement » (gros plan) : cinq doigts de pierre dans la neige épaisse, un paquet qui glisse, une lueur qui monte", (c) => { const p = POINT("rene"), k = lisse(c.p); return vue("nuit", mv([p[0] + 6.4, p[1] + 2.5, p[2] + 6.0], [p[0] + 5.5, p[1] + 2.1, p[2] + 5.0], k), mv([p[0] + 0.5, p[1] + 0.6, p[2] + 0.2], [p[0] + 0.45, p[1] + 0.2, p[2] + 0.2], k), 38, 0.44, { ouverture: 0.0005, flou: 0.004 }, { foyer: p }); }],
  lampe: ["« Et dedans, ça s'allume » (gros plan) : le vieux René, seul devant sa soupe, relève la tête dans la lumière d'or", (c) => { const e = E(N(c)), h = tete(N(c), c.T, "rene"), k = lisse((c.T - e.or) / 1.0); return vue("dedans", mv([1.05, 2.1, 4.9], [0.8, 1.95, 4.5], lisse(c.p)), mv([0, 1.75, 0.2], [h[0], h[1] - 0.2, h[2]], 0.6), 42, 0.43, { ouverture: 0.0006, flou: 0.0045, expo: mel(1.16, 1.12, k) }); }],
  // ---------------------------------------------------------------- 8 Tout seuls
  capte: ["« Et là, j'ai capté » (gros plan) : l'or de la vitrine sur sa joue ; il se tourne vers nous, il a compris", (c) => { const h = tete(N(c), c.T, "nino"), k = lisse(c.p); return vue("or", add(h, mv([0.55, 0.05, 3.5], [0.35, 0.02, 3.0], k)), add(h, [0.02, -0.14, 0]), 40, 0.42, GP); }],
  effet: ["EFFET — « C'est que les gens qui mangent tout seuls, ce soir » (vue de haut) : une à une, derrière elle, les fenêtres s'allument, une traînée d'or dans la neige", (c) => trv(c, "or", [3, 34, 27], [-1, 46, 34], [1.5, 0, -16], [0, 0, -24], [50, 54], 0.4, { ...NET, bloom: 0.75 })],
  // ---------------------------------------------------------------- 9 Chez nous
  chez: ["« Sauf que… pourquoi elle s'était arrêtée chez nous ? » : il se retourne ; derrière lui, la grande main est posée sur LEUR toit", (c) => trv(c, "nuit", [1.5, 0.55, 28.7], [1.6, 0.5, 29.1], [6.9, 7.6, 16.4], [6.9, 7.8, 16.4], [64, 66], 0.42, NET)],
  // ---------------------------------------------------------------- 10 De dehors
  dehors: ["« J'ai regardé par la fenêtre. Mais de dehors » : le même cadrage que l'image 0, à l'envers ; le nez de Nino contre la vitre, et mamie, toute seule, au premier plan", (c) => { const k = lisse(c.p); return vue("dedans", [-0.1, 2.75, 8.7 - 0.45 * k], [-0.12, FEN_MA, 0], MIROIR.fov, 0.335, { ouverture: 0.0002, flou: 0.002 }); }],
  seule: ["« Et j'ai vu mamie. Toute seule à table » : par la fenêtre givrée, elle regarde la chaise d'en face", (c) => trv(c, "dedans", [0.95, 2.6, -6.6], [0.85, 2.5, -5.0], [-0.02, FEN_MA, 0], [-0.1, 2.25, 0], [44, 42], 0.42, { ouverture: 0.0002, flou: 0.002 }, { foyer: [-1.0, 2, 2.5] })],
  assiettes: ["« Avec deux assiettes » (gros plan) : le rond de serviette « Nino », la bougie ; elle redresse la fourchette de la chaise vide ; derrière la vitre, il voit", (c) => { const k = lisse(c.p); return vue("dedans", mv([1.2, 2.75, 7.5], [1.1, 2.65, 7.0], k), mv([-0.24, 1.74, 2.4], [-0.22, 1.72, 2.4], k), 47, 0.46, { ouverture: 0.0004, flou: 0.003 }, { foyer: [TABLE[0] + 0.5, 1.3, TABLE[2]] }); }],
  // ---------------------------------------------------------------- 11 En face
  courant: ["« J'suis rentré en courant. J'me suis assis en face » : la porte claque, la neige entre avec lui, il se jette sur la chaise vide", (c) => { const e = E(N(c)), d = N(c), h = tete(d, c.T, "nino"), k = lisse((c.T - e.assis + 0.5) / 0.75), a = lisse(c.p); return vue("dedans", add(mv([-2.5, 2.15, 7.6], [-0.1, 2.05, 10.0], k), secoue(c.T, e.ouvre + 0.1, 0.05)), mv([Math.min(h[0], 3.7), 1.75, h[2]], [0.14, 1.75, 2.55], k), mel(47, 45, a), 0.45, { ouverture: 0.0002, flou: 0.0025 }); }],
  deranger: ["MAMIE (gros plan) : « J'voulais pas t'déranger, mon grand. » : les yeux qui brillent, elle pose sa main sur la sienne", (c) => { const h = tete(N(c), c.T, "mamie"), k = lisse(c.p); return vue("dedans", mv([1.7, 2.35, 5.0], [1.35, 2.25, 4.6], k), [h[0] + 0.26, h[1] - 0.24, h[2]], 38, 0.41, GP); }],
  // ---------------------------------------------------------------- 12 Regarde dedans
  part: ["« En fait la règle, c'est pas “regarde pas dehors” » : une part de bûche, un rire, la lumière monte ; derrière la vitre, l'œil de pierre est revenu, tout doux", (c) => trv(c, "or", [0.2, 2.35, 10.4], [0.15, 2.35, 9.7], [0.1, 1.95, 2.4], [0.1, 2.0, 2.2], 44, 0.46, { ouverture: 0.0002, flou: 0.002, expo: 1.12 })],
  regarde: ["« C'est : regarde DEDANS » (gros plan) : penchée vers la fenêtre dorée, la statue sourit", (c) => { const f = visage(N(c), c.T, [0, -0.05, 0.9]), k = lisse(c.p); return vue("or", mv([7.4, 5.0, 24.2], [7.2, 5.1, 23.6], k), add(f, [0.35, 0.1, 0]), 42, 0.4, { ouverture: 0.0004, flou: 0.004 }); }],
  // ---------------------------------------------------------------- 13 Et toi ?
  abonne: ["« Abonne-toi, et t'es d'la ville. Demain, règle n°23 » : la statue, bras ouverts sur la place ; à ses pieds, ceux qui mangeaient seuls sont ensemble", (c) => trv(c, "or", [0.25, 0.42, 14.6], [0.15, 0.42, 14.3], [0.0, 6.2, -3], [0.0, 6.2, -3], 60, 0.46, NET)],
  question: ["« Et toi, tu connais quelqu'un qui mange tout seul, ce soir ? » : à la fenêtre, vus de dehors, Nino et mamie nous regardent", (c) => { const k = lisse(c.p); return vue("or", mv([0.3, 2.45, -4.6], [0.08, 2.4, -3.9], k), [0.02, 2.28, 0.5], 42, 0.42, { ouverture: 0.0003, flou: 0.0025, expo: 1.2 }); }],
};
export const PLANS_FENETRE: PlanGen[] = DECOUPE.map(([id, s, m]) => P(id, PL[id][0], s, m, PL[id][1]));
