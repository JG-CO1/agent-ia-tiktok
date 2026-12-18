/**
 * « Tout le monde a une musique d'entrée… sauf moi ! » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-musique-entree`) : aucun temps fixe. Règles : on DÉZOOME ; un plan toutes les 2 à 4 s (plus court sur
 * les gags) ; surtout des plans LARGES (personnages en pied) et MOYENS ; gros plans réservés aux gags (« C'est MA musique ! »,
 * « SAUF MOI ?! », le bouton HÉROS), ≤ 1 sur 6.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y ≈ 1344 ; pieds au plus à 65 % de la hauteur.
 * Caméras DEDANS : dans la pièce (|x − X| < L − 0,5, z < 8,4, sous le plafond) ; DEHORS : sur la place (z ∈ [NORD + 1 ; SUD − 1]).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { R, acteur, teteDe, type DonneesE } from "./histoire";
import { BOUL, BOUTON, CONSOLE, ENC_ARCHE, MAIRIE, NORD, OUEST, PIECE, TABLES, XC, XE, XH, XR, lieuDe } from "./monde";
import { lisse, mel } from "./poses";

export type EtatE = EtatConte;

const BASE: ReglageCine = { chaud: 0.05, sat: 1.18, contraste: 1.05, bloom: 0.24, seuil: 1.6, vignette: 0.14, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesE => R(c);
const CIEL = { place: "#8FCBF2", epicerie: "#F2E6D0", resto: "#F2E6D0", hall: "#F2E6D0", console: "#0A1434" } as const;
const ORIG = { place: 0, epicerie: XE, resto: XR, hall: XH, console: XC } as const;

/** Caméra toujours dans le lieu (dedans : sous le plafond, entre les murs, devant le fond). */
function borne(p: V3): V3 {
  const l = lieuDe(p[0]);
  if (l === "place") return [p[0], Math.max(0.6, p[1]), Math.min(33, Math.max(NORD + 1, p[2]))];
  const Pc = PIECE[l];
  const X = ORIG[l];
  return [Math.max(X - Pc.L + 0.5, Math.min(X + Pc.L - 0.5, p[0])), Math.max(0.6, Math.min(Pc.H - 0.5, p[1])), Math.max(Pc.F + 0.6, Math.min(l === "hall" ? 9.4 : 8.4, p[2]))];
}
/** Coup de zoom : resserre le champ (fraction `a`) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
function S(cam: Cam, cine: ReglageCine): EtatE {
  return { cam, ciel: CIEL[lieuDe(cam.pos[0])], cine: { ...BASE, ...(lieuDe(cam.pos[0]) === "console" ? { expo: 1.12, bloom: 0.34, seuil: 1.3 } : {}), ...cine } };
}
/** Plan large ou moyen : caméra en `pos` (bornée au lieu), visée `cible` (placée à `sy` de la hauteur de l'image). */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; flou?: number } = {}): EtatE {
  const p = borne(pos);
  return S(viser(p, cible, fov, o.sx ?? 0.5, (o.sy ?? 0.46) - 0.03), { focus: dist(p, cible), ouverture: 0.00025, flou: o.flou ?? 0.003 });
}
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, o: { sy?: number; zoom?: number } = {}): EtatE {
  const k = lisse(c.p);
  return large(mel3(a, b, k), mel3(ca, cb, k), fov * (o.zoom ?? 1), { sy: o.sy });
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
function face(c: CtxGen, id: string, d: number, fov: number, o: { lat?: number; dh?: number; sy?: number; T?: number; zoom?: number; dy?: number; ry?: number } = {}): EtatE {
  const a = acteur(D(c), o.T ?? c.T, id);
  const h = tete(c, id, o.T ?? c.T);
  const ry = (o.ry ?? a?.ry ?? 0) + (o.lat ?? 0);
  const pos = borne([h[0] + Math.sin(ry) * d, h[1] + (o.dh ?? 0.1), h[2] + Math.cos(ry) * d]);
  const cible: V3 = [h[0], h[1] + (o.dy ?? 0), h[2]];
  return S(viser(pos, cible, fov * (o.zoom ?? 1), 0.5, o.sy ?? 0.4), { focus: dist(pos, h), ouverture: 0.0005, flou: 0.004 });
}
/** Plan à deux, en pied : caméra au sud du milieu des deux (décalage `dx`, recul, hauteur `h`). */
function deux(c: CtxGen, a: string, b: string, o: { dx?: number; recul?: number; h?: number; fov?: number; sy?: number; cy?: number; T?: number; zoom?: number; glisse?: number } = {}): EtatE {
  const p = pieds(c, a, o.T ?? c.T);
  const q = pieds(c, b, o.T ?? c.T);
  const m: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
  const k = lisse(c.p);
  const g = (o.glisse ?? 0.4) * (k - 0.5);
  const pos: V3 = [m[0] + (o.dx ?? 0) + g, m[1] + (o.h ?? 2.6), m[2] + (o.recul ?? 10.5) - Math.abs(g) * 0.5];
  return large(pos, [m[0] + g * 0.3, m[1] + (o.cy ?? 1.4), m[2]], (o.fov ?? 46) * (o.zoom ?? 1), { sy: o.sy ?? 0.47 });
}
/** Plan moyen sur UN personnage : caméra à `cam` de ses pieds, visée à `vise` de ses pieds. */
function seul(c: CtxGen, id: string, cam: V3, vise: V3, fov = 44, o: { sy?: number; T?: number; zoom?: number } = {}): EtatE {
  const p = pieds(c, id, o.T ?? c.T);
  return large([p[0] + cam[0], p[1] + cam[1], p[2] + cam[2]], [p[0] + vise[0], p[1] + vise[1], p[2] + vise[2]], fov * (o.zoom ?? 1), { sy: o.sy ?? 0.47 });
}
const PM = MAIRIE.porte;

export const PLANS_ENTREE = [
  // ================================================================ S1 — LA PLACE : LE POLICIER
  P("s0p1", "« Dans ma ville… » BOURG-FANFARE, plan d'ensemble en grue : la place, l'arche, le héros au premier plan qui nous présente sa ville", 0, 0, (c) =>
    trav(c, [-10.0, 5.6, 19.5], [-10.3, 3.6, 18.0], [-4.7, 2.6, -12.5], [-4.7, 2.4, -12.5], 50, { sy: 0.42 }),
  ),
  P("s0p2", "« …ta musique d'entrée se déclenche. » L'arche : l'enceinte municipale, la banderole qui s'allume « ♪ SUPER-HÉROS », le policier passe les grilles", 0, 9, (c) =>
    trav(c, [2.6, 3.2, 13.0], [2.2, 3.2, 12.0], [0, 5.0, NORD], [0, 4.8, NORD], 48, { sy: 0.5 }),
  ),
  P("s0p3", "« Police municipale, bonjour à tous ! » Le policier en cape rouge, poitrine en avant, la foule applaudit", 0, 14, (c) => seul(c, "policier", [2.4, 2.2, 10.5], [0, 1.8, 0], 46)),
  P("s0p4", "« Le policier : musique de super-héros. » Le héros, bras croisés, jaloux, au premier plan ; le policier salue sous sa banderole", 0, 20, (c) =>
    trav(c, [-11.5, 2.8, 15.5], [-11.9, 2.8, 14.6], [-4.2, 2.6, -9], [-4.6, 2.6, -9], 48, { sy: 0.44 }),
  ),

  // ================================================================ S2 — LE BOULANGER (place) ET LE MAIRE (hall)
  P("s1p1", "« Le boulanger : guitare de rockstar. » La boulangerie, la foule qui attend devant la porte", 1, 0, (c) =>
    trav(c, [BOUL.porte + 5.5, 3.6, NORD + 21.5], [BOUL.porte + 5.0, 3.4, NORD + 20.5], [BOUL.porte, 3.6, NORD + 1], [BOUL.porte, 3.4, NORD + 1], 50, { sy: 0.44 }),
  ),
  P("s1p2", "RIFF : la porte s'ouvre en grand, fumée, projecteurs, le boulanger glisse à genoux, guitare-baguette ; « Qui veut des croissants ?! »", 1, 5, (c) =>
    large([BOUL.porte + 3.6, 2.6, NORD + 21.5], [BOUL.porte - 0.3, 3.4, NORD + 2.0], 48 * zp(c.T, E(c).trous.riff.a, 0.08), { sy: 0.44 }),
  ),
  P("s1p3", "« Le maire : un orchestre complet. » Le hall : la grande porte s'ouvre, confettis, le maire avance sur le tapis rouge", 1, 11, (c) =>
    trav(c, [XH + 2.4, 2.0, 9.3], [XH + 1.8, 2.0, 9.0], [XH, 3.6, -6], [XH, 3.4, -5], 50, { sy: 0.45 }),
  ),
  P("s1p4", "« Merci, merci, restez assis. » Le maire, modeste ; le public se lève, se rassoit… et se relève", 1, 17, (c) =>
    large([XH - 1.2, 2.0, 9.4], [XH, 3.4, -2.4], 50, { sy: 0.375 }),
  ),

  // ================================================================ S3 — L'ÉPICERIE : IMPRIMANTE N°1
  P("s2p1", "« Et moi ? » Devant l'épicerie, le héros se désigne, plein d'espoir", 2, 0, (c) => seul(c, "heros", [1.6, 2.4, 15.5], [0, 3.0, -3], 46, { sy: 0.45 })),
  P("s2p2", "« J'entre dans le magasin… » Il entre, fier… l'enceinte fait le BRUIT D'IMPRIMANTE EN PANNE, une feuille plane et se pose sur sa tête", 2, 3, (c) =>
    trav(c, [XE + 1.0, 3.0, 8.2], [XE + 0.4, 2.8, 8.0], [XE - 2.4, 2.6, -5], [XE - 2.0, 2.4, -4.6], 50, { sy: 0.46 }),
  ),
  P("s2p3", "« Euh… vous voulez votre ticket ? » La vendeuse se penche par-dessus le comptoir ; lui, la feuille sur la tête", 2, 7, (c) => deux(c, "heros", "vendeuse", { recul: 12.2, dx: -3.0, cy: 1.7, fov: 50 })),
  P("s2p4", "GROS PLAN (gag) « C'est pas un ticket ! C'est MA musique ! » Il explose, rouge, la feuille tremble", 2, 13, (c) => face(c, "heros", 3.6, 40, { sy: 0.42, zoom: zp(c.T, E(c).ma, 0.08) })),

  // ================================================================ S4 — LE RESTAURANT : IMPRIMANTE N°2
  P("s3p1", "« Au restaurant, j'entre tout doucement. » Sur la pointe des pieds… BOURRAGE : les feuilles volent dans les assiettes", 3, 0, (c) =>
    trav(c, [XR + 1.0, 3.2, 8.0], [XR + 0.6, 3.0, 7.6], [XR - 5.4, 2.6, -8.5], [XR - 3.4, 2.4, -4.2], 50, { sy: 0.47 }),
  ),
  P("s3p2", "« Bourrage papier, table quatre ! » Le serveur brandit la feuille ; la cliente du 4, une feuille dans son assiette", 3, 5, (c) =>
    large([XR + 7.6, 2.4, 8.3], [XR + 2.2, 2.3, -2.5], 48, { sy: 0.4 }),
  ),
  P("s3p3", "« Éteignez-le et rallumez-le ! » La cliente agite sa fourchette ; le serveur appuie sur le nez du héros : éteint… rallumé", 3, 10, (c) =>
    large([XR - 4.0, 2.5, 7.4], [XR - 1.4, 2.1, -3.8], 48 * zp(c.T, E(c).off, 0.06), { sy: 0.46 }),
  ),

  // ================================================================ S5 — LA MAIRIE : IMPRIMANTE N°3
  P("s4p1", "« À la mairie, je prends de l'élan… » Sur la place, en position de sprinter devant le perron… il s'élance", 4, 0, (c) =>
    trav(c, [OUEST + 28.5, 2.2, PM + 1.6], [OUEST + 27.5, 2.2, PM + 1.4], [OUEST, 3.2, PM], [OUEST, 3.2, PM], 48, { sy: 0.43 }),
  ),
  P("s4p2", "« …de l'élan… » Il déboule dans le hall : IMPRIMANTE, « PLUS D'ENCRE », la cartouche tombe — BONK — sur sa tête", 4, 6, (c) =>
    trav(c, [XH - 0.6, 1.8, 9.3], [XH - 0.8, 1.8, 9.2], [XH, 3.6, -5], [XH, 3.4, -3.8], 50, { sy: 0.42 }),
  ),
  P("s4p3", "« Monsieur… vous êtes en panne d'encre ? » Le maire, faussement poli ; le héros, la cartouche sur la tête", 4, 7, (c) => large([XH - 4.8, 2.4, 6.4], [XH + 0.9, 1.7, -2.5], 48, { sy: 0.45 })),
  P("s4p4", "« Je ne suis pas une imprimante ! » Il bondit de rage, la cartouche saute ; le public pouffe", 4, 14, (c) =>
    large([XH - 4.5, 1.8, 9.3], [XH - 0.6, 3.6, -2.8], 50, { sy: 0.38 }),
  ),

  // ================================================================ S6 — L'ENTRÉE DU SIÈCLE : IMPRIMANTE N°4
  P("s5p1", "« Alors j'ai préparé l'entrée du siècle. » La place : foule devant l'arche aux grilles fermées", 5, 0, (c) =>
    trav(c, [-15.0, 8.0, -2.0], [-13.0, 7.0, -4.0], [0, 4.8, NORD - 1], [0, 4.6, NORD - 1], 48, { sy: 0.5 }),
  ),
  P("s5p2", "« Fumée. Lunettes noires. » Derrière les grilles, la fumée monte ; il chausse ses lunettes noires", 5, 6, (c) =>
    trav(c, [0.6, 2.5, NORD + 11.0], [0.4, 2.5, NORD + 10.0], [0, 2.4, NORD - 4], [0, 2.4, NORD - 4], 46, { sy: 0.47 }),
  ),
  P("s5p3", "« Cape. » Les grilles s'ouvrent, cape violette au vent… IMPRIMANTE : l'enceinte géante crache une AVALANCHE de papier", 5, 9, (c) =>
    large([8.0, 7.5, NORD + 25], [0.5, 4.0, NORD + 0.5], 48, { sy: 0.47 }),
  ),
  P("s5p4", "« Il imprime quoi, là ? » Un habitant filme avec son téléphone, pince-sans-rire ; le tas de papier derrière", 5, 10, (c) => large([14.0, 4.2, -5.0], [5.2, 2.2, -16.0], 46, { sy: 0.4 })),
  P("s5p5", "« MAIS POURQUOI TOUT LE MONDE A UNE MUSIQUE DE STAR… » Il jaillit du tas, explosion de feuilles", 5, 15, (c) =>
    large([0.2, 2.8, NORD + 10.1], [0, 2.2, NORD + 1.4], 50 * zp(c.T, E(c).jaillit + 0.1, 0.08), { sy: 0.42 }),
  ),
  P("s5p6", "GROS PLAN (gag) « …SAUF MOI ?! » Le cri, lunettes de travers, feuilles qui retombent", 5, 25, (c) => face(c, "heros", 3.4, 40, { sy: 0.42, ry: 0 })),

  // ================================================================ S7 — LA CONSOLE (LA NUIT)
  P("s6p1", "« Cette nuit-là, j'ai forcé la console sonore municipale. » Il se faufile, lampe torche, puis force le panneau au pied-de-biche", 6, 0, (c) =>
    large(mel3([XC + 3.6, 2.8, 8.4], [XC + 2.6, 2.6, 8.2], lisse(c.p)), (() => { const h = pieds(c, "heros"); return [h[0] + 0.4, 2.3, h[2] - 0.6] as V3; })(), 50, { sy: 0.44 }),
  ),
  P("s6p2", "GROS PLAN (gag) « Un seul bouton : héros. » Il soulève le capot de verre du gros bouton rouge « HÉROS »", 6, 8, (c) => {
    const k = lisse(c.p);
    return S(viser([BOUTON[0] + mel(2.2, 1.9, k), BOUTON[1] + mel(1.5, 1.3, k), BOUTON[2] + mel(2.6, 2.3, k)], [BOUTON[0] - 0.1, BOUTON[1] + 0.3, BOUTON[2]], 44, 0.5, 0.45), { focus: 3.4, ouverture: 0.0004, flou: 0.002 });
  }),
  P("s6p3", "« Clic. » Les écrans basculent : tout le monde passe en IMPRIMANTE, lui en ÉPIQUE — lumière dorée", 6, 13, (c) =>
    large([XC + 4.3, 3.1, 4.4], [XC + 4.3, 2.9, CONSOLE.z - 0.78], 44, { sy: 0.5 }),
  ),
  P("s6p4", "« ENFIN ! » Face à nous dans la lumière dorée, cape au vent, il saute, poing levé", 6, 14, (c) => seul(c, "heros", [0.8, 2.0, 10.0], [0, 2.0, 0], 46, { T: E(c).enfin - 0.1, sy: 0.44 })),

  // ================================================================ S8 — TOUTE LA VILLE
  P("s7p1", "« Le lendemain, j'entre sur la place : » Il passe l'arche, cape au vent, sûr de lui", 7, 0, (c) =>
    trav(c, [6.0, 2.6, 6.5], [5.0, 2.4, 4.5], [0, 4.6, NORD - 6], [0, 3.8, NORD], 48, { sy: 0.48 }),
  ),
  P("s7p2", "« musique épique ! » Pose de star sous la banderole ÉPIQUE… puis l'IMPRIMANTE retentit : pour le policier !", 7, 7, (c) => large([5.0, 3.5, 8.0], [1.2, 3.6, -15.5], 48, { sy: 0.48 })),
  P("s7p3", "« Hé ! C'est quoi, ce bruit ?! » Le policier, une feuille sur la casquette", 7, 10, (c) => seul(c, "policier", [1.8, 2.2, 9.0], [0, 1.9, 0], 46, { sy: 0.43 })),
  P("s7p4", "« Mes croissants font bip ! » Le boulanger, son plateau de croissants qui clignotent et bipent", 7, 17, (c) => seul(c, "boulanger", [4.2, 2.8, 15.0], [0, 3.0, -1], 46, { sy: 0.455 })),
  P("s7p5", "« Qui a touché à la console ?! » Le maire sur le perron, furieux, sous l'enceinte qui imprime", 7, 22, (c) =>
    large([OUEST + 19.0, 2.4, PM + 6.0], [OUEST + 2.4, 4.6, PM + 0.2], 50, { sy: 0.45 }),
  ),
  P("s7p6", "« Toute la ville danse en rythme. » Grand plan d'ensemble : toute la place danse la DANSE DE L'IMPRIMANTE sous une pluie de papier", 7, 29, (c) =>
    trav(c, [9.0, 9.5, 15.5], [7.5, 8.0, 13.5], [0.4, 3.2, -12], [0.4, 3.0, -12], 50, { sy: 0.51 }),
  ),
  P("s7p7", "« Même la bagarre devant la boulangerie. » Le boulanger et son voisin se battent à la baguette… en rythme", 7, 35, (c) => deux(c, "boulanger", "fig20", { recul: 15.5, dx: 1.0, h: 2.4, cy: 2.8, sy: 0.46 })),
  P("s7p8", "« Bon… au moins maintenant, tout le monde est comme moi. » Le héros, ravi, au milieu de la foule… puis il danse avec eux", 7, 41, (c) => seul(c, "heros", [1.6, 2.2, 9.2], [0, 1.9, 0], 48, { sy: 0.42 })),
  P("s7p9", "« Et vous, ce serait quoi, votre musique d'entrée ? » Face à nous, il hoche la tête en rythme, la main tendue", 7, 51, (c) => seul(c, "heros", [0.6, 2.2, 9.0], [0, 1.9, 0], 46, { sy: 0.43 })),
  P("s7p10", "« …votre musique d'entrée ? » On s'éloigne : toute BOURG-FANFARE danse sous la pluie de papier, jusqu'au noir", 7, 57, (c) =>
    trav(c, [6.0, 2.4, 7.5], [5.0, 6.0, 20.0], [0, 1.9, -4.4], [0, 3.4, -9], 48, { sy: 0.46 }),
  ),
];
void ENC_ARCHE;
void NORD;
