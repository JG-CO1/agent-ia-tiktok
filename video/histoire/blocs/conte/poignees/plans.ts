/**
 * « La police des poignées de main » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-poignees`) : aucun temps fixe. Règles : on DÉZOOME ; un plan toutes les 2 à 4 s (plus court sur les
 * gags) ; surtout des plans LARGES (personnages en pied) et MOYENS ; un seul vrai gros plan (l'écran « MODE : POIGNÉE DE PIED ») et deux
 * plans serrés de gag (la première morsure, « Noooon ! ») : 3 sur 38.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y ≈ 1344 ; pieds au plus à 65 % de la hauteur.
 * Caméras toujours sur la place (x ∈ [OUEST + 1 ; EST − 1], z ∈ [NORD + 1 ; SUD − 1]).
 * À chaque CLAC : un flash rouge bref sur l'image (même instant que le son). Mise au point : la distance caméra → point visé (aucun
 * `focus` imposé), ce qui vaut aussi pour les miniatures recomposées.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { R, acteur, appareil, instantsClac, teteDe, type DonneesE } from "./histoire";
import { EST, MAIRE_BALCON, NORD, OUEST, STATUE, SUD } from "./monde";
import { lisse } from "./poses";

export type EtatE = EtatConte;

const BASE: ReglageCine = { chaud: 0.06, sat: 1.2, contraste: 1.06, bloom: 0.22, seuil: 1.6, vignette: 0.14, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesE => R(c);

/** Caméra toujours sur la place. */
function borne(p: V3): V3 {
  return [Math.max(OUEST + 1, Math.min(EST - 1, p[0])), Math.max(0.6, p[1]), Math.max(NORD + 1, Math.min(SUD - 1, p[2]))];
}
/** Flash rouge bref à chaque CLAC (0,2 → 0 en 0,25 s). */
function flash(c: CtxGen): FxConte | undefined {
  let k = 0;
  for (const tc of instantsClac(E(c))) {
    const u = c.T - tc;
    if (u >= 0 && u < 0.5) k = Math.max(k, 0.2 * Math.exp(-u / 0.12));
  }
  return k > 0.01 ? { flash: ["#FF2A2A", k] } : undefined;
}
/** Coup de zoom : resserre le champ (fraction `a`) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
let ctxCourant: CtxGen | null = null;
function S(cam: Cam, cine: ReglageCine): EtatE {
  const fx = ctxCourant ? flash(ctxCourant) : undefined;
  return { cam, ciel: "#8FCBF2", cine: { ...BASE, ...cine }, ...(fx ? { fx } : {}) };
}
/** Plan large ou moyen : caméra en `pos` (bornée), visée `cible` (placée à `sy` de la hauteur de l'image). */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; flou?: number } = {}): EtatE {
  const p = borne(pos);
  return S(viser(p, cible, fov, o.sx ?? 0.5, (o.sy ?? 0.46) - 0.03), { ouverture: 0.00025, flou: o.flou ?? 0.003 });
}
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, o: { sy?: number; zoom?: number; flou?: number } = {}): EtatE {
  const k = lisse(c.p);
  return large(mel3(a, b, k), mel3(ca, cb, k), fov * (o.zoom ?? 1), { sy: o.sy, flou: o.flou });
}
function tete(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? teteDe(a) : [0, 2.3, -4];
}
function pieds(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? [a.p[0], 0, a.p[2]] : [0, 0, -4];
}
/** Visage d'un personnage, caméra devant lui (angle `lat` autour de son regard), à `d`. */
function face(c: CtxGen, id: string, d: number, fov: number, o: { lat?: number; dh?: number; sy?: number; T?: number; zoom?: number; dy?: number; ry?: number; flou?: number } = {}): EtatE {
  const a = acteur(D(c), o.T ?? c.T, id);
  const h = tete(c, id, o.T ?? c.T);
  const ry = (o.ry ?? a?.ry ?? 0) + (o.lat ?? 0);
  const pos = borne([h[0] + Math.sin(ry) * d, h[1] + (o.dh ?? 0.1), h[2] + Math.cos(ry) * d]);
  const cible: V3 = [h[0], h[1] + (o.dy ?? 0), h[2]];
  return S(viser(pos, cible, fov * (o.zoom ?? 1), 0.5, o.sy ?? 0.4), { ouverture: 0.0005, flou: o.flou ?? 0.004 });
}
/** Plan à deux (ou plus), en pied : caméra au sud du milieu des personnages (décalage `dx`, recul, hauteur `h`). */
function groupe(c: CtxGen, ids: string[], o: { dx?: number; recul?: number; h?: number; fov?: number; sy?: number; cy?: number; T?: number; zoom?: number; glisse?: number; dz?: number } = {}): EtatE {
  const ps = ids.map((id) => pieds(c, id, o.T ?? c.T));
  const m: V3 = [ps.reduce((s, p) => s + p[0], 0) / ps.length, 0, ps.reduce((s, p) => s + p[2], 0) / ps.length + (o.dz ?? 0)];
  const k = lisse(c.p);
  const g = (o.glisse ?? 0.4) * (k - 0.5);
  const pos: V3 = [m[0] + (o.dx ?? 0) + g, (o.h ?? 2.6), m[2] + (o.recul ?? 10.5) - Math.abs(g) * 0.5];
  return large(pos, [m[0] + g * 0.3, o.cy ?? 1.45, m[2]], (o.fov ?? 46) * (o.zoom ?? 1), { sy: o.sy ?? 0.47 });
}
/** Plan moyen sur UN personnage : caméra à `cam` de ses pieds, visée à `vise` de ses pieds. */
function seul(c: CtxGen, id: string, cam: V3, vise: V3, fov = 44, o: { sy?: number; T?: number; zoom?: number; flou?: number } = {}): EtatE {
  const p = pieds(c, id, o.T ?? c.T);
  return large([p[0] + cam[0], cam[1], p[2] + cam[2]], [p[0] + vise[0], vise[1], p[2] + vise[2]], fov * (o.zoom ?? 1), { sy: o.sy ?? 0.47, flou: o.flou });
}
/** Enveloppe : mémorise le contexte (pour le flash des CLAC). */
const F = (f: (c: CtxGen) => EtatE) => (c: CtxGen) => {
  ctxCourant = c;
  const r = f(c);
  ctxCourant = null;
  return r;
};

export const PLANS_POIGNEES = [
  // ================================================================ S1 — CONTRÔLE !
  P("s0p1", "« Police des poignées de main ! » La place de Saluville : deux habitants se serrent la main ; l'inspecteur Bertrand et Lola déboulent en courant", 0, 0, F((c) =>
    trav(c, [-4.8, 2.6, 8.2], [-0.6, 2.6, 7.6], [-6.4, 1.3, -1.4], [1.8, 1.3, -3.8], 48, { sy: 0.47 }),
  )),
  P("s0p2", "PLAN SERRÉ (gag) « Personne ne bouge ! » L'appareil jaune détend son cou… CLAC ! Les mâchoires mordent la poignée, l'écran flashe rouge, le BIP", 0, 8, F((c) =>
    trav(c, [4.2, 2.9, 1.1], [4.0, 2.8, 0.7], [1.7, 1.8, -3.6], [1.7, 1.8, -3.6], 44, { sy: 0.45 }),
  )),
  P("s0p3", "« Ici, chaque poignée de main doit être homologuée par la mairie. » Plan d'ensemble : le panneau SALUVILLE, la statue, la mairie", 0, 16, F((c) =>
    trav(c, [6.0, 3.6, 13.5], [5.0, 3.8, 12.6], [-2.0, 3.6, -12.0], [-2.4, 3.6, -12.0], 50, { sy: 0.46 }),
  )),
  P("s0p4", "« Et moi, je contrôle. » L'inspecteur brandit l'appareil, fier, les habitants verbalisés derrière", 0, 27, F((c) => seul(c, "inspecteur", [1.6, 2.3, 8.6], [0.2, 1.75, 0], 46, { sy: 0.45 }))),
  P("s0p5", "« Et moi, j'aide ! Enfin… j'essaie. » Lola salue, la casquette lui tombe sur les yeux… BONK dans le réverbère", 0, 31, F((c) => large([10.6, 2.6, -2.2], [0.0, 1.3, -8.4], 46, { sy: 0.46 }))),

  // ================================================================ S2 — DEUX DOIGTS
  P("s1p1", "« Bonjour chef ! » Le boulanger sort de sa boutique, deux doigts tendus", 1, 0, F((c) => seul(c, "boulanger", [2.2, 2.5, 9.8], [2.0, 1.4, 0], 46, { sy: 0.47 }))),
  P("s1p2", "« Deux doigts, c'est plus hygiénique ! » CLAC ! L'appareil mord les deux doigts ; le ticket sort", 1, 5, F((c) => groupe(c, ["boulanger", "inspecteur"], { recul: 8.4, dx: 1.0, h: 2.3, fov: 44, cy: 1.4, sy: 0.46 }))),
  P("s1p3", "« Amende de deux euros. Un euro par doigt ! » Lola, très sérieuse, compte sur ses doigts", 1, 15, F((c) => groupe(c, ["collegue", "boulanger"], { recul: 9.5, dx: -1.0, fov: 46 }))),
  P("s1p4", "« Deux euros ? C'est le prix d'une baguette ! » Le boulanger, rouge, brandit sa baguette", 1, 24, F((c) => large([-8.6, 2.5, 2.4], [-10.8, 1.5, -5.6], 46, { sy: 0.47 }))),

  // ================================================================ S3 — LE COUDE
  P("s2p1", "« Check du coude, c'est la mode ! » Le sportif arrive en trottinant, coude en avant… CLAC sur le coude", 2, 0, F((c) => groupe(c, ["sportif", "inspecteur"], { recul: 11.0, dx: 0.5, fov: 48 }))),
  P("s2p2", "« Poignée non conforme ! » Le long ticket sort ; le sportif, outré, bandeau de travers", 2, 9, F((c) => groupe(c, ["sportif", "inspecteur"], { recul: 8.6, dx: -1.2, h: 2.3, fov: 44 }))),
  P("s2p3", "« Attendez, je vous montre… » Lola s'avance, très sûre d'elle", 2, 13, F((c) => groupe(c, ["collegue", "inspecteur", "sportif"], { recul: 10.8, dx: -0.8, fov: 46 }))),
  P("s2p4", "« …comment on fait ! » Lola pivote coude en avant : BONG sur la tête de l'inspecteur (le képi s'envole), le sportif bascule dans la fontaine — PLOUF", 2, 17, F((c) =>
    large([12.0, 4.0, 10.2], [9.5, 1.3, -2.3], 50, { sy: 0.47 }),
  )),
  P("s2p5", "« Aïe ! Ma coiffure ! » Le sportif assis dans la fontaine, trempé ; l'inspecteur, cheveux en pétard, le képi de travers", 2, 21, F((c) => large([10.0, 2.7, 9.6], [10.3, 1.2, -2.6], 48, { sy: 0.47 }))),

  // ================================================================ S4 — LE GANT
  P("s3p1", "« Excusez le gant, mon petit… » Mamie arrive, gant de cuisine à carreaux et gratin fumant", 3, 0, F((c) => groupe(c, ["mamie", "inspecteur"], { recul: 11.5, dx: 0.6, fov: 48 }))),
  P("s3p2", "« …j'ai un gratin au four ! » CLAC sur le gant ; le RUBAN de tickets s'enroule autour de mamie", 3, 7, F((c) => groupe(c, ["mamie", "inspecteur"], { recul: 8.8, dx: 1.0, h: 2.4, fov: 46 }))),
  P("s3p3", "« Madame, c'est un gant, pas une main ! » L'inspecteur pointe le gant ; mamie emmaillotée de ruban", 3, 17, F((c) => seul(c, "inspecteur", [-5.0, 4.0, 7.0], [-1.4, 1.5, 0], 46, { sy: 0.5 }))),
  P("s3p4", "« Et vous, c'est une tête, pas un cerveau ! » Mamie tapote la tête de l'inspecteur avec son gant : BONG creux ; Lola pouffe", 3, 25, F((c) => large([1.4, 4.4, 3.6], [-4.4, 1.4, -6.0], 46, { sy: 0.5 }))),

  // ================================================================ S5 — À DISTANCE
  P("s4p1", "« Salut voisin ! Poignée à distance ! » Le voisin, de l'autre côté de la place, tend sa pince extensible… on suit la pince jusqu'à l'habitant : le cou de l'appareil s'allonge… CLAC", 4, 0, F((c) => {
    const e = E(c);
    const k = lisse(Math.max(0, Math.min(1, (c.T - (e.distance - 0.25)) / (e.clacs.c5a - 0.2 - (e.distance - 0.25)))));
    return large(mel3([10.2, 2.5, 9.6], [8.6, 2.5, 8.8], k), mel3([15.6, 1.45, 2.4], [4.2, 1.4, -3.2], k), 48, { sy: 0.47 });
  })),
  P("s4p2", "« Et une poignée en sautant, c'est festif ! » Le maire bondit comme un ressort… CLAC en plein vol", 4, 9, F((c) => large([-2.2, 3.0, 7.2], [2.9, 1.6, -3.6], 48, { sy: 0.47 }))),
  P("s4p3", "« Verbalisés ! Tout le monde ! » L'inspecteur tourne sur lui-même : les rubans fusent vers tout le monde", 4, 19, F((c) => large([3.8, 3.6, 10.5], [3.4, 1.7, -2.8], 50, { sy: 0.45 }))),
  P("s4p4", "« Les chiens aussi ! La statue aussi ! » Le chien et son ticket ; la statue emmaillotée, ticket géant pendu à sa main", 4, 25, F((c) =>
    trav(c, [7.4, 2.4, 5.4], [4.6, 3.4, 9.8], [5.0, 1.2, -1.0], [1.6, 2.0, -8.0], 48, { sy: 0.47 }),
  )),

  // ================================================================ S6 — IL CRAQUE
  P("s5p1", "« Chef, le poissonnier salue… » Le poissonnier arrive, un gros poisson à la main", 5, 0, F((c) => groupe(c, ["poissonnier", "inspecteur", "collegue"], { recul: 11.5, dx: 0.8, fov: 48 }))),
  P("s5p2", "(gag) « …avec un poisson. » SPLATCH : le poisson gifle l'inspecteur (coup de zoom)… CLAC sur le poisson", 5, 4, F((c) =>
    trav(c, [4.6, 2.4, 5.6], [4.4, 2.3, 5.1], [4.4, 1.45, -3.0], [4.4, 1.45, -3.0], 44, { sy: 0.47, zoom: zp(c.T, E(c).gifle, 0.1) }),
  )),
  P("s5p3", "« Plus personne ne se serre la main ! Plus jamais ! » L'inspecteur, couvert de tickets, hurle ; les pigeons s'envolent", 5, 9, F((c) => seul(c, "inspecteur", [1.2, 2.5, 8.4], [0.4, 2.0, 0], 48, { sy: 0.43 }))),
  P("s5p4", "« Tout le monde se salue de loin ! » Plan d'ensemble : toute la place se fait de grands signes de loin", 5, 20, F((c) =>
    trav(c, [2.0, 6.0, 20.0], [2.0, 7.0, 22.0], [1.6, 1.6, -4.0], [1.6, 1.8, -5.0], 50, { sy: 0.5 }),
  )),

  // ================================================================ S7 — LE RÉGLAGE
  P("s6p1", "« Chef… votre appareil… » Lola prend l'appareil, le retourne, plisse les yeux", 6, 0, F((c) => groupe(c, ["collegue", "inspecteur"], { recul: 8.6, dx: -0.6, fov: 46 }))),
  P("s6p2", "GROS PLAN (gag) « …réglé sur poignée de pied. » L'écran : MODE : POIGNÉE DE PIED, avec le petit pied", 6, 4, F((c) => {
    // caméra FIXE, calée sur l'appareil au début du plan (l'écran reste lisible même si Lola bouge un peu)
    const T0 = c.T - c.t + 0.35;
    const a = appareil(D(c), T0);
    const p: V3 = a ? a.corps : [-0.9, 1.3, -3.1];
    const l = acteur(D(c), T0, "collegue");
    const ry = l ? l.ry : 0;
    const pos: V3 = [p[0] + Math.sin(ry) * 2.7 + 0.15, p[1] + 0.4, p[2] + Math.cos(ry) * 2.7];
    return S(viser(pos, [p[0], p[1] + 0.12, p[2]], 40, 0.5, 0.42), { ouverture: 0.0002, flou: 0 });
  })),
  P("s6p3", "« Il refuse toutes les mains normales. » Lola lève le pied : l'appareil le mord… écran vert CONFORME, ding", 6, 9, F((c) => seul(c, "collegue", [1.4, 2.4, 9.0], [0.6, 1.5, 0], 46, { sy: 0.47 }))),
  P("s6p4", "« Hein ? Poignée de pied ?! » L'inspecteur, bouche bée, ticket au képi", 6, 15, F((c) => face(c, "inspecteur", 7.0, 44, { lat: 0.7, dh: 0.0, dy: -0.9, sy: 0.42 }))),
  P("s6p5", "« Contravention : l'inspecteur. Abus de contrôle. » L'appareil imprime la contravention ; Lola la colle sur le front de l'inspecteur", 6, 21, F((c) => groupe(c, ["collegue", "inspecteur"], { recul: 8.8, dx: 0.4, fov: 46, cy: 1.5 }))),
  P("s6p6", "« Brigadière Lola, vous êtes promue commandante ! » Le maire au balcon lance l'insigne doré : il se pose sur la poitrine de Lola", 6, 27, F((c) =>
    trav(c, [1.2, 2.6, 9.5], [0.6, 2.8, 8.8], [MAIRE_BALCON[0] - 0.4, 2.1, (NORD + STATUE[2]) / 2], [0.0, 1.8, -9.0], 50, { sy: 0.5 }),
  )),

  // ================================================================ S8 — COMMANDANTE
  P("s7p1", "« Inspecteur… serrez-moi la main. » Lola, insigne au cœur, tend la main ; l'appareil dans l'autre", 7, 0, F((c) => groupe(c, ["collegue", "inspecteur"], { recul: 8.8, dx: 1.6, h: 2.5, fov: 46, glisse: 0.2 }))),
  P("s7p2", "« Avec plaisir, commandante. » L'inspecteur hésite… serre la main… CLAC-BIP !", 7, 4, F((c) => large([-4.6, 2.4, 3.8], [0.0, 1.4, -3.6], 44, { sy: 0.47 }))),
  P("s7p3", "« Poignée non conforme ! » Le ruban s'enroule autour de l'inspecteur ; les pigeons revenus sur la statue", 7, 9, F((c) => large([-4.0, 2.8, 6.6], [0.4, 1.6, -3.4], 48, { sy: 0.47 }))),
  P("s7p4", "PLAN SERRÉ (gag) « Noooon ! » L'inspecteur à genoux, bras au ciel, emmailloté ; trombone triste", 7, 13, F((c) => trav(c, [1.3, 2.1, 2.7], [1.1, 1.9, 1.7], [0.8, 1.2, -3.1], [0.8, 1.2, -3.1], 44, { sy: 0.42 }))),
  P("s7p5", "« Et vous, vous m'auriez serré… » Lola se tourne vers nous, sourire en coin", 7, 15, F((c) => seul(c, "collegue", [-0.2, 2.4, 8.4], [0.3, 1.6, 0], 46, { sy: 0.46 }))),
  P("s7p6", "« …la main comment ? » On s'éloigne : toute la place, l'inspecteur emmailloté, la statue verbalisée", 7, 19, F((c) =>
    trav(c, [1.4, 2.6, 6.0], [2.2, 5.6, 16.0], [-0.2, 1.8, -3.6], [0.0, 3.2, -8.0], 48, { sy: 0.46 }),
  )),
];
void STATUE;
