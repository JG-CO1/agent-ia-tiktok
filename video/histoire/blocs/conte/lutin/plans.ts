/**
 * « Le lutin a pété un câble » (humour, Noël) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-lutin`) : aucun temps fixe. Règles : on DÉZOOME ; un plan toutes les 2 à 4 s (plus court sur les gags) ;
 * surtout des plans LARGES (pièce entière, personnages en pied) et MOYENS ; gros plans réservés aux gags (carte « JOYEUX PIED ! »,
 * étiquette de la chaise, cloche arrachée, « Moi ? », nœud de travers), ≤ 1 sur 6.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 400 et 1150 ; sous-titres à y ≈ 1344 ; rien d'important sous la pastille (haut
 * gauche), le compteur SURPRISES (haut droite) ni le bandeau d'accroche (haut, scène 1). Caméras DEDANS : z < 6,6 et dans la pièce du sujet
 * (les cloisons ne laissent passer le regard que par le grand passage) ; DEHORS : au nord du jardin (z > −35), regard vers la maison.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { R, acteur, chaise, teteDe, type DonneesL } from "./histoire";
import { CHAISE, FAUTEUIL, FRIGO, MAISON, SUSPENDU, TABLE, TRAINEAU, TRAINEAU_T, Y_NEIGE } from "./monde";
import { devant } from "./persos";
import { lisse, mel, pt } from "./poses";

/** État d'un plan de ce monde. */
export type EtatL = EtatConte;

const BASE: ReglageCine = { chaud: 0.06, sat: 1.18, contraste: 1.05, bloom: 0.22, seuil: 1.7, vignette: 0.16, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesL => R(c);
const ZMAX = MAISON.AVANT - 0.45;
/** Caméra dedans : jamais dans le mur de devant. */
const dedans = (p: V3): V3 => [p[0], p[1], Math.min(ZMAX, p[2])];

/** Coup de zoom : resserre le champ (fraction `a`) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
function S(cam: Cam, cine: ReglageCine, cible: V3): EtatL {
  return { cam, ciel: "#BFD8F2", cine: { ...BASE, ...cine } };
  void cible;
}
/** Plan large ou moyen : caméra en `pos`, visée `cible` (placée à `sy` de la hauteur de l'image). */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; flou?: number } = {}): EtatL {
  // −0,03 : les personnages en pied remontent un peu (pieds au-dessus des sous-titres, visages entre y ≈ 450 et 1150)
  return S(viser(pos, cible, fov, o.sx ?? 0.5, (o.sy ?? 0.46) - 0.03), { focus: dist(pos, cible), ouverture: 0.00025, flou: o.flou ?? 0.003 }, cible);
}
/** Travelling doux de `a` vers `b` (positions), visée de `ca` vers `cb`. */
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, o: { sy?: number } = {}): EtatL {
  const k = lisse(c.p);
  return large(mel3(a, b, k), mel3(ca, cb, k), fov, { sy: o.sy });
}
function tete(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? teteDe(a) : [0, 2.3, -6];
}
function pieds(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? a.p : [0, 0, -6];
}
/** Visage d'un personnage, caméra devant lui (angle `lat` autour de son regard), à `d`. */
function face(c: CtxGen, id: string, d: number, fov: number, o: { lat?: number; dh?: number; sy?: number; T?: number; zoom?: number; dy?: number } = {}): EtatL {
  const a = acteur(D(c), o.T ?? c.T, id);
  const h = tete(c, id, o.T ?? c.T);
  const ry = (a?.ry ?? 0) + (o.lat ?? 0);
  const pos: V3 = [h[0] + Math.sin(ry) * d, h[1] + (o.dh ?? 0.1), h[2] + Math.cos(ry) * d];
  const cible: V3 = [h[0], h[1] + (o.dy ?? 0), h[2]];
  return S(viser(pos, cible, fov * (o.zoom ?? 1), 0.5, o.sy ?? 0.4), { focus: dist(pos, h), ouverture: 0.0005, flou: 0.004 }, cible);
}
/** Insert sur un objet tenu (point `lp` du repère frontal de la main), caméra en face, à `d`. */
function insert(c: CtxGen, id: string, cote: "g" | "d", lp: V3, d: number, fov: number, o: { T?: number; sy?: number; dh?: number; lat?: number } = {}): EtatL {
  const a = acteur(D(c), o.T ?? c.T, id);
  if (!a) return large([0, 2.4, 2], [0, 1.5, -6], 46);
  const M = devant(a, cote);
  const p = pt(M, lp);
  const ry = a.ry + (o.lat ?? 0);
  const pos: V3 = [p[0] + Math.sin(ry) * d, p[1] + (o.dh ?? 0.1), p[2] + Math.cos(ry) * d];
  return S(viser(pos, p, fov, 0.5, o.sy ?? 0.45), { focus: d, ouverture: 0.0004, flou: 0.002 }, p);
}
/** Plan à deux, en pied : caméra au sud du milieu des deux (décalage `dx`, recul `recul`, hauteur `h`). */
function deux(c: CtxGen, a: string, b: string, o: { dx?: number; recul?: number; h?: number; fov?: number; sy?: number; cy?: number; T?: number; zoom?: number; glisse?: number; nord?: boolean } = {}): EtatL {
  const p = pieds(c, a, o.T ?? c.T);
  const q = pieds(c, b, o.T ?? c.T);
  const m: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
  const k = lisse(c.p);
  const g = (o.glisse ?? 0.4) * (k - 0.5);
  const s = o.nord ? -1 : 1;
  const pos: V3 = [m[0] + (o.dx ?? 0) + g, m[1] + (o.h ?? 2.6), m[2] + s * ((o.recul ?? 10.5) - Math.abs(g) * 0.5)];
  return large(o.nord ? pos : dedans(pos), [m[0] + g * 0.3, m[1] + (o.cy ?? 1.4), m[2]], (o.fov ?? 46) * (o.zoom ?? 1), { sy: o.sy ?? 0.47 });
}
/** Plan moyen sur UN personnage : caméra à (`dx`, `h`, `dz`) de ses pieds, visée à (`vx`, `vy`, `vz`). */
function seul(c: CtxGen, id: string, cam: V3, vise: V3, fov = 44, o: { sy?: number; T?: number; zoom?: number } = {}): EtatL {
  const p = pieds(c, id, o.T ?? c.T);
  const pos: V3 = [p[0] + cam[0], p[1] + cam[1], p[2] + cam[2]];
  return large(p[2] > MAISON.FOND ? dedans(pos) : pos, [p[0] + vise[0], p[1] + vise[1], p[2] + vise[2]], fov * (o.zoom ?? 1), { sy: o.sy ?? 0.47 });
}
const TOIT = TRAINEAU[1] + 0.55 + TRAINEAU_T.h + 0.5;

export const PLANS_LUTIN = [
  // ================================================================ S1 — LA CUISINE : LES COUVERTS AU PLAFOND
  P("s0p1", "« J'ai engagé un lutin perfectionniste. » La cuisine de Noël, plan d'ensemble : le héros en pyjama, tasse en main, bâille", 0, 0, (c) =>
    trav(c, [-4.2, 3.6, 6.4], [-5.0, 3.3, 5.6], [-8.4, 1.7, -6.0], [-8.0, 1.6, -5.6], 52, { sy: 0.5 }),
  ),
  P("s0p2", "« SURPRISE ! » DING : le lutin JAILLIT dans un nuage d'étincelles, le héros bondit (la tasse s'envole)", 0, 5, (c) =>
    deux(c, "heros", "lutin", { T: E(c).surp1 + 0.6, recul: 10.2, dx: 0.8, zoom: zp(c.T, E(c).surp1, 0.1) }),
  ),
  P("s0p3", "« Pourquoi mes couverts ont déménagé ? » Contre-plongée : des dizaines de couverts PENDUS AU PLAFOND, le héros en dessous", 0, 7, (c) => {
    const k = lisse(c.p);
    return large([mel(-3.4, -3.8, k), 1.0, 4.6], [-7.6, mel(3.5, 3.8, k), -5.5], 60, { sy: 0.46 });
  }),
  P("s0p4", "« Rangement vertical. » Le lutin, fier, mains sur les hanches", 0, 13, (c) => seul(c, "lutin", [1.0, 1.3, 7.6], [0, 1.7, 0], 50, { sy: 0.52 })),
  P("s0p5", "« Ça libère les tiroirs ! » Les tiroirs s'ouvrent tout seuls, VIDES… une cuillère tombe : BONK sur la tête du héros", 0, 15, (c) =>
    trav(c, [-1.0, 3.2, 0.4], [-1.2, 3.2, 0.0], [-8.9, 1.2, -6.2], [-8.9, 1.2, -6.4], 54, { sy: 0.5 }),
  ),

  // ================================================================ S2 — LE DRESSING EMBALLÉ
  P("s1p1", "« Bon. Je m'habille, et je sors vite d'ici. » Le héros entre dans la chambre et file vers l'armoire", 1, 0, (c) =>
    trav(c, [-17.4, 3.6, 6.4], [-18.0, 3.5, 6.2], [-21.0, 1.5, -5.6], [-21.8, 1.5, -6.4], 54, { sy: 0.5 }),
  ),
  P("s1p2", "« …je sors vite d'ici. » Il ouvre grand les battants de l'armoire", 1, 5, () => large([-19.4, 2.9, 2.4], [-22.6, 1.9, -9.6], 52, { sy: 0.47 })),
  P("s1p3", "« Dressing prêt à offrir ! » DING : le lutin surgit entre les vêtements EMBALLÉS ; le héros recule d'un bond", 1, 8, (c) =>
    deux(c, "heros", "lutin", { recul: 9.6, dx: 1.4, cy: 1.5, zoom: zp(c.T, E(c).dressing, 0.08) }),
  ),
  P("s1p4", "« Je veux m'habiller, pas me déballer ! » Le héros brandit son pull emballé, furieux", 1, 13, (c) => seul(c, "heros", [-1.4, 2.3, 8.6], [0.2, 1.5, 0], 46, { sy: 0.5 })),
  P("s1p5", "« Même vos chaussettes ont une carte. » Le lutin tend les chaussettes nouées de ruban, la grande carte", 1, 20, (c) => deux(c, "heros", "lutin", { recul: 8.6, dx: -1.2, cy: 1.5 })),
  P("s1p6", "« Elle dit quoi ? » Le héros se penche, plisse les yeux", 1, 26, (c) => seul(c, "heros", [2.6, 2.4, 7.8], [0.6, 1.5, 0], 46, { sy: 0.48 })),
  P("s1p7", "« Joyeux pied ! » INSERT : la carte « JOYEUX PIED ! »", 1, 30, (c) => {
    const a = acteur(D(c), E(c).joyeux + 0.1, "lutin");
    const cote = a?.gauche === "chaussettes" ? "g" : "d";
    return insert(c, "lutin", cote, [0, 0.95, 0.5], 3.2, 42, { T: E(c).joyeux + 0.1, sy: 0.43 });
  }),

  // ================================================================ S3 — LA CHAISE D'ANNIVERSAIRE
  P("s2p1", "« Au moins, je peux m'asseoir. » Le salon : sapin, cheminée, la chaise emballée ; le héros s'approche", 2, 0, (c) =>
    trav(c, [4.2, 3.4, 6.4], [4.6, 3.2, 5.6], [5.2, 1.6, -5.4], [5.6, 1.5, -5.2], 50, { sy: 0.48 }),
  ),
  P("s2p2", "« SURPRISE ! » DING : le lutin tire la chaise… le héros tombe sur les fesses, jambes en l'air", 2, 5, () =>
    large([CHAISE[0] + 2.6, 2.0, CHAISE[2] + 8.4], [CHAISE[0] + 0.4, 1.1, CHAISE[2] + 0.4], 48, { sy: 0.5 }),
  ),
  P("s2p3", "« Ma chaise a un anniversaire ? » Par terre, il pointe la chaise du doigt", 2, 7, (c) => deux(c, "heros", "lutin", { recul: 8.8, dx: -2.0, h: 1.9, cy: 1.0 })),
  P("s2p4", "« Elle a un an. » INSERT : l'étiquette « NE PAS OUVRIR AVANT MINUIT »", 2, 13, (c) => {
    const k = lisse(c.p);
    const ch = chaise(E(c), c.T).p;
    const Pt: V3 = [ch[0], 2.0, ch[2] - 0.3];
    return S(viser([ch[0] + 0.2, 2.75, ch[2] + mel(3.9, 3.5, k)], Pt, 44, 0.5, 0.45), { flou: 0 }, Pt);
  }),
  P("s2p5", "« On ne la déballe pas avant minuit. » Le lutin, catégorique ; le héros par terre, consterné", 2, 17, (c) =>
    trav(c, [2.8, 2.9, 5.6], [3.2, 2.8, 5.0], [6.4, 1.2, -4.8], [6.4, 1.2, -4.8], 48, { sy: 0.48 }),
  ),

  // ================================================================ S4 — LE PARCOURS DE GUIRLANDES
  P("s3p1", "« Laisse-moi passer, c'est urgent ! » Le héros, jambes croisées, sautille face au lutin (chronomètre en main)", 3, 0, (c) =>
    deux(c, "heros", "lutin", { recul: 10.6, dx: 1.0, cy: 1.4, fov: 50, T: E(c).laisse + 0.4 }),
  ),
  P("s3p2", "« Parcours homologué ! » Le PARCOURS DE GUIRLANDES jusqu'aux toilettes, le panneau « PARCOURS HOMOLOGUÉ »", 3, 5, (c) =>
    trav(c, [7.4, 3.0, 5.8], [7.8, 3.0, 5.4], [12.6, 2.2, -5.0], [12.8, 2.2, -5.2], 54, { sy: 0.47 }),
  ),
  P("s3p3", "« Je voulais aller aux toilettes ! » Il a plongé : SUSPENDU tête en bas dans les guirlandes", 3, 8, () =>
    large([SUSPENDU[0] - 3.2, 2.6, SUSPENDU[2] + 9.6], [SUSPENDU[0] - 0.6, 2.4, SUSPENDU[2]], 48, { sy: 0.45 }),
  ),
  P("s3p4", "« Le papier toilette est emballé aussi. » DING : le lutin surgit sous lui avec le rouleau emballé", 3, 14, (c) =>
    large([SUSPENDU[0] - 2.4, 2.2, SUSPENDU[2] + 8.6], [SUSPENDU[0] - 2.3, 1.8, SUSPENDU[2] + 0.8], 46 * zp(c.T, E(c).le4, 0.08), { sy: 0.47 }),
  ),
  P("s3p5", "« Ne le déchirez pas, » Le lutin brandit le rouleau étiqueté « N°001 »", 3, 20, (c) => seul(c, "lutin", [-0.6, 1.5, 5.2], [0, 1.0, 0], 42, { sy: 0.46 })),
  P("s3p6", "« il est numéroté. » Plan large : le héros pendu pleure, le lutin brandit le N°001", 3, 24, (c) =>
    trav(c, [12.4, 3.2, 4.8], [12.8, 3.4, 5.6], [14.2, 2.0, -6.0], [14.2, 2.0, -6.0], 50, { sy: 0.47 }),
  ),

  // ================================================================ S5 — LES CÉRÉALES TRIÉES, LE FRIGO NOUÉ
  P("s4p1", "« Je veux juste un bol de céréales, s'il te plaît ! » La cuisine : le héros, bol à la main, guirlande au cou ; le lutin sur la table", 4, 0, (c) =>
    trav(c, [-3.6, 3.4, 6.2], [-4.4, 3.3, 5.8], [-7.6, 1.5, -5.0], [-7.9, 1.5, -5.2], 56, { sy: 0.48 }),
  ),
  P("s4p2", "« Triées par couleur, par taille et par humeur. » Plongée sur la table : les céréales en rangées, les drapeaux d'humeur", 4, 11, (c) => {
    const k = lisse(c.p);
    return large([TABLE[0] - 0.8, 4.6, TABLE[2] + mel(8.8, 8.3, k)], [TABLE[0] - 0.2, 1.6, TABLE[2]], 48, { sy: 0.47 });
  }),
  P("s4p3", "« Et j'ai noué le frigo pour garder le froid. » Le FRIGO noué d'un ruban géant (nœud au-dessus de la tête du héros, qui tire dessus)", 4, 19, () =>
    large([FRIGO[0] - 3.0, 2.7, FRIGO[2] + 9.6], [FRIGO[0] - 0.4, 2.4, FRIGO[2] + 1.0], 50, { sy: 0.47 }),
  ),
  P("s4p4", "« Le désordre est organisé. » Le lutin, mains jointes, sourire angélique", 4, 28, (c) => seul(c, "lutin", [1.4, 1.5, 6.4], [0, 1.0, 0], 44, { sy: 0.46 })),
  P("s4p5", "« C'EST TOI, LE DÉSORDRE ! » Le héros EXPLOSE : rouge, fumée, les couverts s'agitent au plafond", 4, 32, (c) =>
    seul(c, "heros", [0.4, 2.4, 8.4], [0, 1.7, 0], 48, { zoom: zp(c.T, E(c).cest, 0.1), sy: 0.46 }),
  ),

  // ================================================================ S6 — LA DÉMISSION
  P("s5p1", "« SURPRI… » Le lutin, debout sur la table, lève sa cloche ; le héros se jette dessus", 5, 0, (c) => deux(c, "heros", "lutin", { recul: 10.6, dx: -1.0, cy: 1.6, fov: 52 })),
  P("s5p2", "« FINI, LES SURPRISES ! » GROS PLAN : le héros ARRACHE la cloche et la brandit", 5, 1, (c) =>
    face(c, "heros", 6.6, 44, { lat: -0.2, dh: 0.1, dy: 0.25, sy: 0.47, T: E(c).arrache + 0.15, zoom: zp(c.T, E(c).arrache, 0.08) }),
  ),
  P("s5p3", "« Je démissionne. » Le lutin saute de la table, la LETTRE DE DÉMISSION se déroule jusqu'au sol", 5, 5, (c) =>
    seul(c, "lutin", [-1.0, 2.0, 7.4], [0, 1.2, 0], 46, { T: E(c).demission + 0.4 }),
  ),
  P("s5p4", "« Votre maison ne respecte pas mes standards. » Plan large : le lutin, menton levé, le héros abasourdi", 5, 7, (c) => deux(c, "heros", "lutin", { recul: 10.6, dx: -1.2, cy: 1.4 })),
  P("s5p5", "« Ma maison ? Tu as emballé mon chat, » Le salon : le CHAT emballé (double nœud) sur son coussin", 5, 14, (c) =>
    trav(c, [9.4, 4.4, -4.6], [9.6, 4.2, -5.2], [11.0, 0.7, -10.2], [11.0, 0.7, -10.3], 48, { sy: 0.5 }),
  ),
  P("s5p6", "« …et ma grand-mère ! » La GRAND-MÈRE emballée dans son fauteuil fait coucou", 5, 22, (c) => {
    const k = lisse(c.p);
    return large([mel(3.0, 3.2, k), 2.8, mel(-1.4, -1.8, k)], [FAUTEUIL[0] + 0.2, 1.6, FAUTEUIL[2]], 48, { sy: 0.46 });
  }),
  P("s5p7", "« Avec un double nœud. Ils ont adoré. » Le lutin s'en va, tête haute ; la porte CLAQUE", 5, 26, (c) =>
    trav(c, [8.4, 3.2, 6.4], [9.4, 3.1, 6.2], [10.6, 1.5, -2.6], [13.6, 1.5, -1.4], 50, { sy: 0.48 }),
  ),

  // ================================================================ S7 — LE PÈRE NOËL
  P("s6p1", "« Ho ho ho ! » La porte d'entrée s'ouvre : le PÈRE NOËL entre, la neige derrière lui", 6, 0, (c) =>
    trav(c, [21.2, 3.0, 4.2], [21.6, 2.9, 3.4], [23.0, 2.0, -9.6], [23.0, 2.0, -9.0], 50, { sy: 0.47 }),
  ),
  P("s6p2", "« Il a démissionné. Tu le remplaces ? » Le Père Noël, main sur l'épaule du héros", 6, 4, (c) => deux(c, "heros", "pere_noel", { recul: 9.6, dx: -0.6, cy: 1.6 })),
  P("s6p3", "« Moi ? » GROS PLAN : le héros se désigne, yeux ronds", 6, 11, (c) => face(c, "heros", 5.2, 44, { lat: 0.25, dh: 0.0, dy: -0.45, sy: 0.47, zoom: zp(c.T, E(c).moi, 0.08) })),
  P("s6p4", "« Tu as survécu à sa formation. » Les deux, en pied, dans l'entrée", 6, 13, (c) => deux(c, "heros", "pere_noel", { recul: 10.4, dx: 2.2, cy: 1.6 })),
  P("s6p5", "« Et tu as pris sa cloche. » Le Père Noël pointe la cloche ; le héros la regarde, la cache derrière son dos", 6, 19, (c) => seul(c, "heros", [-1.4, 2.2, 6.6], [0.3, 1.4, 0], 44)),
  P("s6p6", "« Chez nous, ça vaut contrat. » Le BONNET VERT de lutin atterrit sur la tête du héros", 6, 25, (c) =>
    deux(c, "heros", "pere_noel", { recul: 9.0, dx: -1.6, cy: 1.7, zoom: zp(c.T, E(c).bonnet, 0.06) }),
  ),

  // ================================================================ S8 — LE TRAÎNEAU EMBALLÉ
  P("s7p1", "« SURPRISE ! » Le jardin enneigé : DING, le héros (bonnet vert) JAILLIT en secouant la cloche devant le traîneau emballé", 7, 0, (c) => {
    const k = lisse(c.p);
    return large([mel(23.8, 23.4, k), Y_NEIGE + 4.2, -42.0], [23.0, Y_NEIGE + 1.9, -23.5], 50, { sy: 0.47 });
  }),
  P("s7p2", "« Mon traîneau ! Il est… emballé ? » Le Père Noël, bouche bée, devant le paquet géant", 7, 2, (c) => {
    const p = pieds(c, "pere_noel");
    const k = lisse(c.p);
    return large([p[0] + mel(1.2, 1.8, k), Y_NEIGE + 2.8, p[2] - 11.5], [p[0] + 1.6, Y_NEIGE + 1.7, p[2] + 1.0], 46, { sy: 0.46 });
  }),
  P("s7p3", "« Prêt à offrir ! » Le héros ouvre grand les bras devant le traîneau emballé", 7, 9, (c) => {
    const p = pieds(c, "heros");
    return large([p[0] - 0.6, Y_NEIGE + 2.9, p[2] - 11.8], [p[0] - 1.6, Y_NEIGE + 1.8, p[2] + 0.8], 48, { sy: 0.46 });
  }),
  P("s7p4", "« Le nœud est de travers ! » DING : le lutin réapparaît SUR le paquet et pointe le NŒUD DE TRAVERS", 7, 13, (c) => {
    const k = lisse(c.p);
    return large([mel(24.4, 24.2, k), TOIT + 1.4, mel(-32.0, -31.4, k)], [24.2, TOIT + 0.5, -22.6], 46 * zp(c.T, E(c).le8, 0.06), { sy: 0.47 });
  }),
  P("s7p5", "« Vous le garderiez, ce lutin ? » Le héros se tourne vers nous", 7, 19, (c) => seul(c, "heros", [1.0, 3.0, -12.0], [-0.8, 2.2, 0], 48, { sy: 0.5 })),
  P("s7p6", "« …ce lutin ? » Plan d'ensemble final : la maison sous la neige, le traîneau emballé, les trois personnages", 7, 23, (c) => {
    const k = lisse(c.p);
    return large([mel(23.2, 22.8, k), Y_NEIGE + mel(4.4, 6.0, k), mel(-43.0, -47.0, k)], [23.0, Y_NEIGE + 2.4, -21.0], 50, { sy: 0.5 });
  }),
];
