/**
 * « Règle n°19 : les rires » (rires) — découpage. Chaque plan démarre sur un MOT de la voix (table `DECOUPE` de histoire.ts, partagée avec la
 * mise en scène) : aucun temps fixe. Étalonnage par période (crépuscule mauve, bleu du printemps, nuit, or), mise au point sur le sujet,
 * `flou: 0` quand un texte doit se lire. Cadrage : surtout des plans LARGES et MOYENS, personnages en pied ; gros plans rares (le livre, la
 * cuillère dans l'oreille, l'oreille à la porte, le rire forcé de Tom). La maison de Nina se filme en coupe, comme une maison de poupée.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen, PlanGen } from "../../types";
import { P, lisse, mel, viser, type Cam, type V3 } from "../cam";
import { AMBIANCE_CIEL } from "./ciel";
import type { EtatR } from "./Decor";
import { DECOUPE, N, TOM_RY, periode, scene, teteDe, type Periode, type Seg } from "./histoire";
import { BX, FX, HX, JX, MX, TOM } from "./monde";
import { pt } from "./poses";

// ------------------------------------------------------------------ Étalonnages
const G: Record<Periode, ReglageCine> = {
  crep: { chaud: 0.03, sat: 1.14, contraste: 1.06, bloom: 0.55, seuil: 1.05, vignette: 0.34, expo: 1.14, lumieres: [1.08, 1.0, 0.94], ombres: [0.94, 0.9, 1.12], grain: 0.025 },
  bleu: { chaud: -0.05, sat: 1.04, contraste: 1.06, bloom: 0.4, seuil: 1.1, vignette: 0.42, expo: 1.22, lumieres: [0.98, 1.0, 1.04], ombres: [0.88, 0.94, 1.16], grain: 0.03 },
  nuit: { chaud: 0.03, sat: 1.12, contraste: 1.07, bloom: 0.55, seuil: 1.05, vignette: 0.42, expo: 1.42, lumieres: [1.08, 1.0, 0.92], ombres: [0.88, 0.9, 1.18], grain: 0.03 },
  or: { chaud: 0.07, sat: 1.14, contraste: 1.05, bloom: 0.62, seuil: 1.05, vignette: 0.3, expo: 1.08, lumieres: [1.08, 1.01, 0.92], ombres: [0.98, 0.92, 1.06], grain: 0.02 },
};
const NET: ReglageCine = { flou: 0, ouverture: 0 };

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mv = (a: V3, b: V3, q: number): V3 => [mel(a[0], b[0], q), mel(a[1], b[1], q), mel(a[2], b[2], q)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
type Opt = { texte?: number };
/** Caméra fixe, mise au point sur le sujet. */
function vue(c: CtxGen, pos: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatR {
  const per = periode(N(c), c.T);
  const a = AMBIANCE_CIEL[per];
  const cam: Cam = viser(pos, look, fov, 0.5, sy);
  return { cam, texte: o.texte, ciel: a.hor, brouillard: a.brume, cine: { ...G[per], focus: dist(pos, look), ouverture: 0.0003, flou: 0.003, ...cine } };
}
/** Travelling de `a` vers `b`, visée fixe. */
const trv = (c: CtxGen, a: V3, b: V3, look: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatR => vue(c, mv(a, b, lisse(c.p)), look, fov, sy, cine, o);
/** Travelling, visée qui glisse de `la` à `lb`. */
function trv2(c: CtxGen, a: V3, b: V3, la: V3, lb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, o: Opt = {}): EtatR {
  const q = lisse(c.p);
  return vue(c, mv(a, b, q), mv(la, lb, q), fov, sy, cine, o);
}
/** Repère de la maison en coupe / d'une pièce. */
const h = (x: number, y: number, z: number): V3 => [HX + x, y, z];
const b = (x: number, y: number, z: number): V3 => [BX + x, y, z];
const j = (x: number, y: number, z: number): V3 => [JX + x, y, z];
const f = (x: number, y: number, z: number): V3 => [FX + x, y, z];
const w = (x: number, y: number, z: number): V3 => [MX + x, y, z];

type Fn = (c: CtxGen) => EtatR;
const PL: Record<Seg, [string, Fn]> = {
  // ---------------------------------------------------------------- 1 La règle
  s1p1: ["« Règle n°19 de la ville » (accroche) : au balcon, la boulangère éclate de rire et TOUTE sa maison s'allume d'or ; puis une deuxième, une troisième", (c) => trv(c, [0.7, 2.7, 12.4], [0.5, 2.7, 9.6], [-1.9, 3.0, -6], 52, 0.6, { ...NET, ao: 0 }, { texte: 1 })],
  s1p2: ["« interdit d'allumer une lampe » : un homme tend la main vers l'interrupteur condamné par une croix en bois ; panneau RÈGLE N°19", (c) => trv(c, w(0.7, 2.6, 11.0), w(0.5, 2.6, 10.4), w(0.42, 2.9, 0), 47, 0.345, NET)],
  s1p3: ["« Ici, seuls les rires éclairent les maisons » : la ruelle qui monte s'allume maison après maison", (c) => trv2(c, [0.9, 3.6, 7.5], [0.6, 4.4, 4.5], [-0.6, 4.4, -18], [-0.2, 6.0, -24], 52, 0.5)],
  // ---------------------------------------------------------------- 2 Les gags
  s2p1: ["« Chez la boulangère » : son mari danse avec une baguette en guise de moustache ; elle est pliée de rire", (c) => trv(c, b(0.6, 2.1, 6.6), b(0.4, 2.0, 6.0), b(0.0, 1.5, -2.6), 47, 0.44)],
  s2p2: ["« on voit comme en plein jour » : devant la vitrine éblouissante, un passant se protège derrière ses lunettes noires", (c) => trv(c, [3.7, 2.1, 6.4], [3.4, 2.0, 5.9], [-2.75, 1.75, -2.4], 49, 0.45)],
  s2p3: ["« Les jumeaux du 8 se chatouillent »", (c) => trv(c, j(0.6, 2.1, 5.0), j(0.4, 2.0, 4.5), j(0, 1.3, -2.9), 46, 0.44)],
  s2p4: ["« pour finir leurs devoirs » : ils écrivent à toute vitesse, la lumière baisse, un coup de plume la rallume", (c) => trv(c, j(-1.0, 2.0, 3.9), j(-0.8, 1.95, 3.5), j(0, 1.25, -2.8), 46, 0.44)],
  s2p5: ["« Et monsieur Fernand… » : seul dans le noir, il cherche sa bouche avec sa cuillère", (c) => trv(c, f(0.9, 2.2, 5.2), f(0.7, 2.1, 4.7), f(0, 1.55, -3), 47, 0.44, { expo: 1.35 })],
  s2p6: ["« …mange à tâtons » (gros plan) : la cuillère finit dans son oreille", (c) => trv(c, f(-1.3, 2.2, 1.1), f(-1.2, 2.15, 0.8), f(-0.1, 1.95, -3.4), 44, 0.44, { expo: 1.35 })],
  // ---------------------------------------------------------------- 3 Papi
  s3p1: ["« Chez nous, la lumière, c'était papi » : dans son fauteuil, papi lit ; toute la famille autour", (c) => trv(c, h(-2.4, 2.3, 5.8), h(-2.6, 2.2, 5.3), h(-3.42, 1.5, -4.0), 48, 0.45)],
  s3p2: ["« Il avait un livre de cent blagues » (gros plan) : couverture jaune usée, une moustache dessinée", (c) => {
    const l = scene(N(c), c.T).livre;
    const p = l ? pt(l.M, [0, 0, 0]) : h(-3.4, 1.7, -3.6);
    return trv(c, add(p, [0.85, 0.3, 3.1]), add(p, [0.75, 0.25, 2.8]), p, 42, 0.54, NET);
  }],
  s3p3: ["« toutes nulles » : Nina se cache les yeux, papa lève les siens au ciel", (c) => trv(c, h(-4.3, 2.0, 5.6), h(-4.1, 1.95, 5.2), h(-3.4, 1.5, -4.0), 49, 0.45)],
  s3p4: ["« On riait si fort » : toute la famille explose, le salon déborde d'or", (c) => trv(c, h(-1.9, 2.5, 5.9), h(-2.1, 2.4, 5.2), h(-3.45, 1.6, -4.0), 49, 0.45)],
  s3p5: ["« que ça éclairait la rue » : dehors, l'or jaillit des fenêtres ; les passants s'arrêtent", (c) => trv(c, [-3.0, 2.5, 6.2], [-2.7, 2.5, 5.6], [3.7, 2.7, -5.0], 52, 0.48)],
  // ---------------------------------------------------------------- 4 Le printemps
  s4p1: ["« Au printemps, papi est mort » : le fauteuil vide, le livre posé dessus ; la lumière s'éteint", (c) => trv(c, h(-2.1, 2.2, 4.0), h(-2.5, 2.0, 2.8), h(-3.5, 1.4, -4.4), 46, 0.45, NET)],
  s4p2: ["« Et plus personne n'a ri » : trois silhouettes à table, dans le bleu", (c) => trv(c, h(0.1, 2.2, 5.2), h(-0.1, 2.1, 4.7), h(-0.5, 1.35, -4.2), 47, 0.45)],
  s4p3: ["« Pas une seule fois » : une maison noire au milieu des maisons d'or", (c) => trv(c, [-1.0, 3.2, 12.6], [-0.8, 3.2, 11.4], [2.2, 3.4, -9], 52, 0.5)],
  // ---------------------------------------------------------------- 5 La lumière sous le plancher
  s5p1: ["« Pourtant, chaque nuit » : dans son lit, Nina relève la tête", (c) => trv(c, h(-2.0, 7.1, 2.8), h(-2.3, 7.0, 2.3), h(-3.9, 6.3, -4.0), 46, 0.45)],
  s5p2: ["« la maison se rallumait » : la maison endormie, une lueur qui tremble tout en bas", (c) => trv(c, h(0.6, 4.4, 24), h(0.4, 4.0, 22), h(0.1, 3.4, -3), 48, 0.46)],
  s5p3: ["« Une toute petite lumière » : au salon, des rais orangés entre les lattes ; sur le fauteuil, plus de livre", (c) => trv(c, h(-1.7, 2.2, 6.6), h(-1.9, 2.1, 6.0), h(-2.2, 1.35, -3.2), 47, 0.45, NET)],
  s5p4: ["« qui tremblait sous le plancher » : à genoux, Nina regarde entre les lattes, éclairée par en dessous", (c) => trv(c, h(-0.9, 1.7, 3.2), h(-1.1, 1.6, 2.7), h(-1.95, 0.95, -2.5), 45, 0.45)],
  // ---------------------------------------------------------------- 6 La cave
  s6p1: ["« Samedi, à minuit » : l'horloge ; Nina traverse le salon sur la pointe des pieds", (c) => trv(c, h(-0.8, 2.1, 7.6), h(-0.2, 2.1, 7.2), h(0.3, 1.45, -2.2), 47, 0.45)],
  s6p2: ["« je suis descendue à la cave » : elle descend l'escalier", (c) => trv2(c, h(2.7, -1.0, 6.8), h(2.3, -2.1, 6.3), h(3.8, -0.9, -2.6), h(2.6, -2.8, -2.6), 48, 0.45)],
  s6p3: ["« Derrière la porte, quelqu'un riait » : une lueur tremble sous la porte", (c) => trv(c, h(5.2, -3.0, 5.0), h(4.9, -3.1, 4.5), h(1.7, -3.85, -2.6), 46, 0.44)],
  s6p4: ["« Un rire bizarre » (gros plan) : l'oreille contre la porte", (c) => trv(c, h(3.0, -3.0, 0.9), h(2.9, -3.05, 0.6), h(1.6, -3.2, -2.4), 43, 0.4)],
  s6p5: ["« Un rire qui n'a pas envie de rire » : sa main va vers la poignée", (c) => trv(c, h(4.3, -3.2, 3.2), h(4.0, -3.25, 2.7), h(1.55, -3.85, -2.6), 46, 0.44)],
  // ---------------------------------------------------------------- 7 Tom
  s7p1: ["« J'ai ouvert » : vue de la cave, la porte pivote ; le visage de Nina s'éclaire", (c) => trv(c, h(-4.7, -3.2, 3.0), h(-4.2, -3.3, 2.5), h(0.35, -3.85, -2.65), 46, 0.44)],
  s7p2: ["« C'était Tom, mon petit frère » : minuscule sur sa caisse, dans la grande cave", (c) => trv(c, h(-1.3, -2.9, 5.6), h(-1.7, -3.0, 4.9), h(-2.65, -3.7, -4.0), 48, 0.44)],
  s7p3: ["« Six ans. Le livre de papi sur les genoux »", (c) => trv(c, h(-2.0, -3.6, 1.1), h(-2.3, -3.75, 0.5), h(-3.2, -4.3, -4.05), 46, 0.45, NET)],
  s7p4: ["« Il riait, les joues pleines de larmes » (gros plan)", (c) => {
    const a = scene(N(c), c.T).acts.find((x) => x.id === "tom");
    const p = a ? teteDe({ ...a, pose: { ...a.pose, y: a.pose.y, tete: [0, 0, 0], torse: 0.06 } }) : h(-3.3, -4, -4);
    const q = 0.84 - 0.1 * lisse(c.p);
    return vue(c, add(p, [1.05 * q, 0.12, 2.05 * q]), add(p, [0, -0.14, 0]), 42, 0.46, NET);
  }],
  s7p5: ["« Je comprends pas les blagues, Nina » : Tom nous parle, face à nous", (c) => {
    const a = TOM_RY + 0.2;
    const v = (l: number, y: number): V3 => h(TOM[0] + l * Math.sin(a), y, TOM[2] + l * Math.cos(a));
    return trv(c, v(5.2, -3.75), v(4.6, -3.85), h(-3.25, -4.3, -4.1), 45, 0.45, NET);
  }],
  s7p6: ["« Mais si j'arrête, il va faire noir » : il s'arrête, la lueur meurt ; Nina, sur le seuil, a compris", (c) => trv(c, h(-0.7, -3.1, 4.6), h(-0.9, -3.2, 4.0), h(-1.95, -3.95, -3.8), 50, 0.44, { expo: 1.5 })],
  // ---------------------------------------------------------------- 8 Toutes les nuits
  s8p1: ["« Toutes les nuits » : Tom descend l'escalier en chaussettes trop grandes, le livre contre lui", (c) => trv2(c, h(2.6, -1.9, 4.2), h(2.2, -2.8, 3.8), h(3.8, -1.7, -2.6), h(2.75, -3.2, -2.6), 46, 0.45)],
  s8p2: ["« il se forçait à rire, tout seul » : il s'endort sur le livre, la lueur baisse ; il se secoue et recommence", (c) => trv(c, h(-3.6, -3.6, 1.2), h(-3.5, -3.7, 0.7), h(-3.2, -4.25, -4.05), 46, 0.45)],
  s8p3: ["« pour qu'on ait encore de la lumière » : toute la maison endormie au-dessus de lui", (c) => trv(c, h(0.4, 2.4, 29), h(0.3, 2.2, 27), h(0.1, 1.8, -3), 48, 0.42)],
  // ---------------------------------------------------------------- 9 La blague
  s9p1: ["« Alors je me suis assise, et j'ai lu » : Nina s'assied, prend le livre", (c) => trv(c, h(-2.2, -3.3, 3.6), h(-2.4, -3.4, 2.9), h(-2.5, -4.0, -4.0), 47, 0.45)],
  s9p2: ["« Quel est le comble de l'électricien ? » : elle lit la blague", (c) => trv(c, h(-1.9, -3.4, 2.7), h(-2.1, -3.5, 2.2), h(-2.6, -4.1, -4.05), 47, 0.45)],
  s9p3: ["« Ne pas être au courant » : silence ; ils froncent les sourcils", (c) => trv(c, h(-3.6, -3.5, 2.2), h(-3.4, -3.55, 1.8), h(-2.6, -4.1, -4.05), 47, 0.45)],
  s9p4: ["« J'ai pas compris. — Moi non plus. » : ils se regardent, pouffent", (c) => trv(c, h(-2.5, -3.6, 1.9), h(-2.55, -3.65, 1.5), h(-2.6, -4.05, -4.1), 47, 0.45)],
  s9p5: ["« Et on a ri » : l'explosion d'or", (c) => trv(c, h(-2.5, -3.5, 1.9), h(-2.4, -3.3, 3.6), h(-2.5, -4.0, -4.1), 49, 0.45)],
  s9p6: ["« Pour de vrai » : l'or monte par l'escalier, remplit la maison, réveille papa qui rit aussi", (c) => trv(c, h(0.4, 2.2, 29), h(0.3, 2.6, 31), h(0.1, 1.9, -3), 48, 0.42)],
  s9p7: ["« Cette nuit-là, on a éclairé toute la ville » : fenêtre après fenêtre, jusqu'en haut de la colline", (c) => trv2(c, [0.6, 4.0, 10.5], [0.3, 7.0, 12.5], [0.4, 4.6, -16], [0, 8.6, -30], 52, 0.48)],
  s9p8: ["« toute la ville » : dans la lumière, monsieur Fernand découvre qu'il mangeait du savon", (c) => trv(c, f(0.9, 2.2, 4.0), f(0.8, 2.15, 3.6), f(0.05, 1.65, -3.2), 46, 0.44)],
  // ---------------------------------------------------------------- 10 L'appel, la fin
  s10p1: ["« Deviens habitant de la ville, abonne-toi » : toute la ruelle nous salue", (c) => trv(c, [0.4, 2.4, 10.8], [0.2, 2.3, 10.0], [0, 1.65, -0.6], 49, 0.46)],
  s10p2: ["« Règle n°20, demain » : l'affiche RÈGLE N°20 / DEMAIN / ?", (c) => trv(c, w(-0.5, 2.7, 10.9), w(-0.3, 2.7, 10.2), w(0, 3.0, 0), 47, 0.345, NET)],
  s10p3: ["« Et toi » : dans le fauteuil de papi, Nina lit ; Tom et papa rient aux éclats", (c) => trv(c, h(-2.4, 2.3, 5.7), h(-2.6, 2.2, 5.1), h(-3.4, 1.6, -4.0), 48, 0.46)],
  s10p4: ["« qui rallume la lumière chez toi ? » : la caméra s'élève au-dessus de la ville d'or", (c) => trv2(c, [0.6, 2.8, 8.5], [0.2, 8.6, 15.5], [0, 3.0, -10], [0, 1.4, -26], 52, 0.48)],
};
export const PLANS_RIRES: PlanGen[] = DECOUPE.map(([id, s, m]) => P(id, PL[id][0], s, m, PL[id][1]));
