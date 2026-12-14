/**
 * « Il faut un PERMIS POUR PARLER dans cette ville » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-permis-parler`) : aucun temps fixe. Règles de cadrage : on DÉZOOME ; un plan toutes les 2 à 4 s
 * (plus court sur les gags) ; surtout des plans LARGES (personnages en pied dans la rue) et MOYENS (les deux protagonistes en pied ou
 * à mi-cuisse) ; gros plans et inserts réservés aux gags (contravention sur le front, document tamponné, affiche de la loi…), ≤ 1 sur 6.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y ≈ 1344 ; rien d'important sous la pastille (haut
 * gauche), le compteur AMENDES (haut droite) ni le bandeau d'accroche (haut, scène 1). Caméras toujours entre les façades (|z| < 11,6).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { AFFICHE, NUAGE, PLAQUE_RUE, R, acteur, pigeon, teteDe, type DonneesB } from "./histoire";
import { repereDocument } from "./persos";
import { lisse, mel, pt } from "./poses";

/** État d'un plan de ce monde : `centre` (zone d'ombres du soleil). */
export type EtatB = EtatConte & { lieu?: number; centre?: V3 };

const BASE: ReglageCine = { chaud: 0.03, sat: 1.2, contraste: 1.05, bloom: 0.16, seuil: 2.0, vignette: 0.14, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesB => R(c);

/** Coup de zoom : resserre le champ (fraction `a`) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
function S(cam: Cam, cine: ReglageCine, cible: V3): EtatB {
  return { cam, ciel: "#8CC4F2", cine: { ...BASE, ...cine }, centre: [cible[0], 0, cible[2]] };
}
/** Plan large ou moyen : caméra en `pos`, visée `cible` (placée à `sy` de la hauteur de l'image). */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; flou?: number } = {}): EtatB {
  return S(viser(pos, cible, fov, o.sx ?? 0.5, o.sy ?? 0.46), { focus: dist(pos, cible), ouverture: 0.00025, flou: o.flou ?? 0.003 }, cible);
}
/** Travelling doux de `a` vers `b` (positions), visée de `ca` vers `cb`. */
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, o: { sy?: number; zoom?: number } = {}): EtatB {
  const k = lisse(c.p);
  return large(mel3(a, b, k), mel3(ca, cb, k), fov * (o.zoom ?? 1), { sy: o.sy });
}
/** Tête d'un personnage. */
function tete(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? teteDe(a) : [0, 2.3, -6];
}
/** Pieds d'un personnage. */
function pieds(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? a.p : [0, 0, -6];
}
/** Visage d'un personnage, caméra devant lui (angle `lat` autour de son regard), à `d` ; gros plan / plan rapproché. */
function face(c: CtxGen, id: string, d: number, fov: number, o: { lat?: number; dh?: number; sy?: number; T?: number; zoom?: number; dy?: number } = {}): EtatB {
  const a = acteur(D(c), o.T ?? c.T, id);
  const h = tete(c, id, o.T ?? c.T);
  const ry = (a?.ry ?? 0) + (o.lat ?? 0);
  const pos: V3 = [h[0] + Math.sin(ry) * d, h[1] + (o.dh ?? 0.1), h[2] + Math.cos(ry) * d];
  const cible: V3 = [h[0], h[1] + (o.dy ?? 0), h[2]];
  return S(viser(pos, cible, fov * (o.zoom ?? 1), 0.5, o.sy ?? 0.4), { focus: dist(pos, h), ouverture: 0.0005, flou: 0.004 }, cible);
}
/** Milieu (au sol) de deux personnages. */
function milieu(c: CtxGen, a: string, b: string, T = c.T): V3 {
  const p = pieds(c, a, T);
  const q = pieds(c, b, T);
  return [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2];
}
/** Plan à deux, en pied : caméra au sud du milieu des deux (décalage `dx`, recul `recul`, hauteur `h`). */
function deux(c: CtxGen, a: string, b: string, o: { dx?: number; recul?: number; h?: number; fov?: number; sy?: number; cy?: number; T?: number; zoom?: number; glisse?: number } = {}): EtatB {
  const m = milieu(c, a, b, o.T ?? c.T);
  const k = lisse(c.p);
  const g = (o.glisse ?? 0.4) * (k - 0.5);
  const pos: V3 = [m[0] + (o.dx ?? 0) + g, o.h ?? 2.6, m[2] + (o.recul ?? 11) - Math.abs(g) * 0.5];
  return large(pos, [m[0] + g * 0.3, o.cy ?? 1.45, m[2]], (o.fov ?? 46) * (o.zoom ?? 1), { sy: o.sy ?? 0.47 });
}

/** Plan moyen sur UN personnage (en pied ou presque) : caméra à (`dx`, `h`, `dz`) de ses pieds, visée à (`vx`, `vy`, `vz`). */
function seul(c: CtxGen, id: string, cam: V3, vise: V3, fov = 44, o: { sy?: number; T?: number } = {}): EtatB {
  const p = pieds(c, id, o.T ?? c.T);
  return large([p[0] + cam[0] * 1.3, cam[1], p[2] + cam[2] * 1.3], [p[0] + vise[0], vise[1], p[2] + vise[2]], fov, { sy: o.sy ?? 0.47 });
}

export const PLANS_PERMISPARLER = [
  // ================================================================ S1 — L'ACCROCHE
  P("s0p1", "« Dans cette ville… » La RUE DE LA PAROLE, plan d'ensemble ; le policier planté sur le trottoir, bras croisés", 0, 0, (c) =>
    trav(c, [-18.4, 4.0, 8.0], [-19.3, 3.6, 7.0], [-20.6, 1.9, -8.0], [-20.7, 1.8, -7.8], 50, { sy: 0.5 }),
  ),
  P("s0p2", "« …parler sans permis est interdit. » Le panneau PERMIS DE PARLER OBLIGATOIRE et le policier, menton levé", 0, 5, (c) =>
    trav(c, [-22.6, 2.7, 3.8], [-22.2, 2.6, 3.2], [-22.1, 1.9, -7.8], [-22.0, 1.9, -7.8], 46, { sy: 0.5 }),
  ),
  P("s0p3", "« Et c'est MOI qui contrôle. » Plan moyen : il pointe la caméra (coup de zoom sur « moi »)", 0, 8, (c) =>
    large([-20.6, 2.4, mel(2.6, 2.0, lisse(c.p))], [-20.6, 1.55, -6.9], 46 * zp(c.T, E(c).moi0, 0.1), { sy: 0.47 }),
  ),

  // ================================================================ S2 — BONJOUR
  P("s1p1", "« Bonjour ! » Le passant arrive en sweat violet, tout sourire, et salue", 1, 0, (c) =>
    trav(c, [-26.6, 2.8, 5.2], [-25.9, 2.7, 4.6], [-24.8, 1.45, -6.5], [-24.2, 1.45, -6.5], 48, { sy: 0.48 }),
  ),
  P("s1p2", "« Vous avez le permis pour dire ça ? » Le policier SURGIT d'un bond, carnet en main", 1, 2, (c) => deux(c, "passant", "policier", { T: E(c).vous1 + 0.1 })),
  P("s1p3", "« Cent cinquante euros. » La contravention déchirée, COLLÉE sur le sweat ; le passant fixe le papier", 1, 10, (c) => seul(c, "passant", [2.0, 2.1, 7.4], [0.7, 1.35, 0], 44, { T: E(c).salut })),

  // ================================================================ S3 — LA MAMIE
  P("s2p1", "« Ça va ? » La mamie sur son banc tend la joue ; le policier arrive, le passant sonné au fond", 2, 0, (c) =>
    trav(c, [-19.4, 3.0, 4.6], [-18.9, 2.9, 4.0], [-18.8, 1.35, -8.4], [-18.3, 1.35, -8.4], 48, { sy: 0.48 }),
  ),
  P("s2p2", "« Vous avez le permis pour dire ça ? » Les deux, en pied, devant le fleuriste", 2, 3, (c) => deux(c, "mamie", "policier", { cy: 1.3 })),
  P("s2p3", "« Trois cents euros. » Contravention sur le gilet de la mamie", 2, 11, (c) => seul(c, "mamie", [1.8, 1.9, 7.0], [0.6, 1.1, 0], 44)),
  P("s2p4", "« Je ne sais pas… » De trois quarts : la mamie hausse les épaules, le policier ressort son carnet", 2, 17, (c) => deux(c, "mamie", "policier", { dx: 3.6, recul: 10.4, cy: 1.3 })),
  P("s2p5", "« Cinq cents euros. » GROS PLAN : la contravention arrive en plein FRONT de la mamie ; elle louche dessus", 2, 21, (c) => face(c, "mamie", 4.2, 40, { lat: 0.1, dh: 0.2, dy: 0.1, sy: 0.44, T: E(c).euros2b + 0.1 })),
  P("s2p6", "« Absence de réponse certifiée. » Plan large : la mamie figée, le papier sur le front ; le passant planté derrière", 2, 24, (c) =>
    trav(c, [-19.9, 3.4, 6.2], [-20.3, 3.5, 6.8], [-19.8, 1.35, -7.8], [-20.0, 1.35, -7.8], 50, { sy: 0.48 }),
  ),

  // ================================================================ S4 — LA BOULANGERIE
  P("s3p1", "« Une baguette bien cuite ? » La boulangerie, le boulanger tend une baguette ; le policier arrive", 3, 0, (c) =>
    trav(c, [-11.2, 3.2, 4.6], [-10.6, 3.1, 4.0], [-10.6, 1.7, -9.4], [-10.1, 1.7, -9.4], 48, { sy: 0.5 }),
  ),
  P("s3p2", "« Vous avez le permis pour dire ça ? » Les deux en pied devant la vitrine", 3, 5, (c) => deux(c, "boulanger", "policier")),
  P("s3p3", "« Huit cents euros. Adjectif non autorisé. » La contravention collée sur la BAGUETTE", 3, 13, (c) => seul(c, "boulanger", [2.8, 2.1, 7.2], [0.9, 1.4, 0.3], 44)),
  P("s3p4", "« Mais je vends du pain ! » Le boulanger brandit la baguette, furieux", 3, 19, (c) => deux(c, "boulanger", "policier", { dx: -3.6, recul: 10.4, cy: 1.55 })),
  P("s3p5", "« Publicité orale ! » Plan large : il bombarde la VITRINE de contraventions", 3, 25, (c) =>
    trav(c, [-9.4, 2.7, 1.4], [-9.7, 2.8, 0.8], [-10.0, 1.9, -11.0], [-10.1, 1.9, -11.0], 48, { sy: 0.5 }),
  ),
  P("s3p6", "« Neuf cents euros ! » La vitrine couverte de papiers jaunes, le boulanger en sueur", 3, 28, (c) =>
    large([-13.4, 2.5, -1.0], [-10.6, 1.75, -10.6], 46 * zp(c.T, E(c).euros3b, 0.06), { sy: 0.48 }),
  ),

  // ================================================================ S5 — ATCHOUM
  P("s4p1", "« Atchoum ! » L'enfant éternue : l'arbre en bac perd TOUTES ses feuilles", 4, 0, (c) =>
    trav(c, [-4.6, 2.6, 4.0], [-4.4, 2.6, 3.4], [-4.2, 1.3, -7.6], [-4.0, 1.3, -7.6], 48, { sy: 0.5 }),
  ),
  P("s4p2", "« Mille euros. » Le policier arrive sur l'enfant, carnet ouvert", 4, 2, (c) => deux(c, "enfant", "policier", { recul: 10.4, cy: 1.3 })),
  P("s4p3", "« Éternuement sans sous-titres. » L'enfant fixe la contravention sur sa salopette", 4, 4, (c) => seul(c, "enfant", [1.4, 1.8, 6.4], [0.3, 1.0, 0], 44)),

  // ================================================================ S6 — ZEN, LE PIGEON, LE MIME
  P("s5p1", "« Bon. Je reste calme. Je respire. » Face à nous, yeux fermés, mains jointes : le policier ZEN", 5, 0, (c) =>
    trav(c, [0.3, 2.5, 4.8], [0.2, 2.4, 3.4], [0.1, 1.45, -6.1], [0.1, 1.45, -6.1], 46, { sy: 0.48 }),
  ),
  P("s5p2", "« Vous, le pigeon ! » Il BONDIT vers le pigeon qui picore", 5, 6, () => large([-1.4, 1.7, 3.6], [0.9, 1.15, -5.6], 48, { sy: 0.5 })),
  P("s5p3", "« Vous avez le permis pour roucouler ? » GROS PLAN : le pigeon, et le policier penché au-dessus", 5, 10, (c) => {
    const k = lisse(c.p);
    return large([mel(3.8, 3.5, k), 2.1, mel(0.2, -0.2, k)], [1.1, 1.1, -5.4], 46, { sy: 0.5 });
  }),
  P("s5p4", "« Deux mille euros ! » Le pigeon s'envole avec sa contravention dans les pattes", 5, 17, (c) => {
    const g = pigeon(D(c), c.T);
    const v: V3 = g ? [Math.min(9, g.p[0]), Math.min(9, g.p[1] + 0.4), g.p[2]] : [3, 3, -5];
    return large([0.0, 2.2, 4.4], [mel(2.0, v[0], 0.85), Math.max(1.6, v[1]), mel(-5.3, v[2], 0.85)], 50, { sy: 0.5 });
  }),
  P("s5p5", "« Et vous ! Silence non déclaré ! » Il se tourne vers le MIME (mur invisible)", 5, 21, (c) => deux(c, "policier", "mime", { recul: 10.4 })),
  P("s5p6", "« Trois mille euros ! » Le mime pleure en silence, la contravention sur la marinière", 5, 28, (c) => seul(c, "mime", [-1.0, 2.1, 7.4], [-0.2, 1.4, 0], 44)),

  // ================================================================ S7 — LE COLLÈGUE
  P("s6p1", "« Chef, un café ? » Le collègue sort du café avec deux gobelets", 6, 0, (c) =>
    trav(c, [0.9, 3.0, 5.5], [0.8, 2.9, 4.8], [0.6, 1.6, -7.2], [0.8, 1.6, -7.0], 48, { sy: 0.5 }),
  ),
  P("s6p2", "« Vous avez le permis pour dire ça ? » Les deux policiers, en pied", 6, 4, (c) => deux(c, "collegue", "policier", { cy: 1.55 })),
  P("s6p3", "« Café non homologué ! » La contravention « INTERDIT » collée sur le gobelet", 6, 12, (c) => seul(c, "collegue", [1.8, 2.3, 7.4], [0.5, 1.6, 0], 44)),
  P("s6p4", "« Mais chef, c'est moi, votre collègue ! » Contrechamp : il se désigne lui-même", 6, 16, (c) => deux(c, "collegue", "policier", { dx: -3.6, recul: 10.4, cy: 1.55 })),
  P("s6p5", "« Collègue non déclaré ! » GROS PLAN : la contravention collée sur ses LUNETTES", 6, 23, (c) => face(c, "collegue", 4.2, 40, { lat: -0.35, dh: 0.1, sy: 0.43, T: E(c).euros6 + 0.1 })),

  // ================================================================ S8 — LA QUESTION, LE CRAQUAGE
  P("s7p1", "« Et vous, monsieur, » L'enfant s'avance vers le policier, tout innocent", 7, 0, (c) =>
    trav(c, [0.6, 2.6, 4.6], [0.8, 2.5, 4.0], [0.6, 1.35, -6.2], [0.9, 1.35, -6.2], 46, { sy: 0.48 }),
  ),
  P("s7p2", "« vous l'avez, le permis de parler ? » Contre-plongée à hauteur d'enfant : le policier, carnet en main", 7, 3, () => large([-1.6, 1.2, 0.8], [1.5, 1.85, -6.4], 46, { sy: 0.48 })),
  P("s7p3", "« MOI ?! » GROS PLAN : il devient rouge écarlate, la veine qui bat", 7, 10, (c) => face(c, "policier", 5.2, 40, { lat: 0.55, dh: 0.05, sy: 0.42, dy: -0.25, zoom: zp(c.T, E(c).moi7, 0.08) })),
  P("s7p4", "« …LA LOI ! » Contre-plongée : il saute sur place, les bras en l'air", 7, 14, () => large([0.4, 0.8, 2.2], [1.8, 2.1, -6.5], 48, { sy: 0.47 })),
  P("s7p5", "« TOUT LE MONDE EST VERBALISÉ ! » Plan large le long de la rue : il tourne comme une toupie, les papiers volent ; la voiture, le lampadaire", 7, 17, (c) =>
    trav(c, [12.6, 5.0, 8.6], [12.0, 5.3, 9.0], [5.0, 1.0, -5.0], [4.8, 1.1, -5.2], 50, { sy: 0.5 }),
  ),
  P("s7p6", "« LA RUE ! » La plaque RUE DE LA PAROLE reçoit sa contravention", 7, 23, () => large([-4.0, 3.4, -4.4], [PLAQUE_RUE[0] + 0.1, 4.6, -11.6], 46, { sy: 0.47 })),
  P("s7p7", "« LES ARBRES ! » L'arbre verbalisé (une contravention dans le feuillage)", 7, 26, () => large([5.6, 2.3, 4.8], [9.2, 3.3, -4.0], 46, { sy: 0.45 })),
  P("s7p8", "« LES NUAGES ! » De dos, il lance une contravention vers le ciel… qui va se coller sur le gros nuage au bout de la rue", 7, 29, (c) => {
    const k = lisse(c.p);
    // Derrière lui, côté nord (l'arbre de la tempête hors champ, au sud) : lui de dos au centre, le nuage au-dessus.
    const cam: V3 = [mel(13.0, 12.4, k), 2.2, mel(-8.2, -8.1, k)];
    return large(cam, [NUAGE[0] + 2.85, NUAGE[1] - 1.0, NUAGE[2] + 1.6], 50, { sx: 0.42, sy: 0.25 });
  }),

  // ================================================================ S9 — SUPPRIMÉ
  P("s8p1", "« Chef ! Le permis de parler… » Le collègue arrive en COURANT, le document officiel à la main", 8, 0, (c) => {
    const p = pieds(c, "collegue");
    const x = Math.max(-7.5, Math.min(0.9, p[0] + 1.4));
    return large([x, 2.7, 4.6], [x, 1.45, -6.3], 48, { sy: 0.48 });
  }),
  P("s8p2", "« …vient d'être supprimé. » INSERT : TCHAC ! le tampon rouge SUPPRIMÉ sur le document", 8, 6, (c) => {
    const a = acteur(D(c), E(c).supp, "collegue");
    if (!a) return large([0, 2.4, 2.0], [0, 1.5, -6.2], 46);
    const M = repereDocument(a, "d");
    const o = pt(M, [0, 0, 0]);
    const n = pt(M, [0, 0, 1]);
    const v: V3 = [n[0] - o[0], n[1] - o[1], n[2] - o[2]];
    const d = mel(1.75, 1.5, lisse(c.p));
    return S(viser([o[0] + v[0] * d, o[1] + v[1] * d, o[2] + v[2] * d], o, 44 * zp(c.T, E(c).supp, 0.08), 0.5, 0.45), { flou: 0 }, o);
  }),
  P("s8p3", "« Supprimé ?! » Le policier, bouche bée, en pied face au collègue", 8, 9, (c) => deux(c, "collegue", "policier", { cy: 1.55 })),
  P("s8p4", "« Mais c'est impossible, je… » Il transpire, mains en avant", 8, 11, (c) => seul(c, "policier", [-1.0, 2.3, 7.6], [-0.3, 1.5, 0], 44)),
  P("s8p5", "« Vous avez le permis pour dire ça ? » Contrechamp : le collègue sort SON carnet", 8, 15, (c) => deux(c, "collegue", "policier", { dx: 3.4, recul: 10.4, cy: 1.55 })),
  P("s8p6", "« Cinquante euros. » La contravention en plein front du chef : il se fige et louche", 8, 23, (c) => face(c, "policier", 4.8, 42, { lat: 0.95, dh: 0.1, sy: 0.4, T: E(c).euros8 + 0.1, dy: -0.4 })),

  // ================================================================ S10 — LE CARNET
  P("s9p1", "« MAIS QUI M'A DONNÉ CE CARNET ?! » GROS PLAN : il hurle face à nous, la contravention toujours sur le front", 9, 0, (c) => face(c, "policier", 4.2, 40, { lat: 0.0, dh: 0.05, sy: 0.42, T: E(c).mais9 + 0.25, zoom: mel(1, 0.94, lisse(c.p)) })),
  P("s9p2", "« Vous-même. » Plan large : le collègue, impassible, posté à côté de l'affiche, la montre du bras", 9, 7, () => large([5.2, 3.0, 6.4], [5.0, 1.6, -8.0], 50, { sy: 0.48 })),
  P("s9p3", "« Vous avez créé… » INSERT : l'affiche « LOI DU PERMIS DE PARLER — PROPOSÉE PAR : LUI-MÊME — HIER »", 9, 8, (c) => {
    const k = lisse(c.p);
    const A: V3 = [AFFICHE[0], 2.25, AFFICHE[2]];
    const ry = -0.2;
    const d = mel(6.4, 5.9, k);
    return S(viser([A[0] + Math.sin(ry) * d, 2.4, A[2] + Math.cos(ry) * d], A, 44, 0.5, 0.45), { flou: 0 }, A);
  }),
  P("s9p4", "« …la loi hier. » Il s'évanouit, raide comme une planche, sur le banc ; la pluie de contraventions commence", 9, 12, () => large([4.4, 3.2, 5.0], [4.4, 1.1, -8.0], 50, { sy: 0.48 })),
  P("s9p5", "« Et toi, ta première contravention… » L'enfant revient vers nous, malicieux ; le policier évanoui derrière", 9, 14, (c) => {
    const p = pieds(c, "enfant");
    const k = lisse(c.p);
    return large([p[0] + 0.5, 1.9, p[2] + mel(7.0, 6.4, k)], [p[0] + 0.7, 1.0, p[2] - 0.5], 44, { sy: 0.52 });
  }),
  P("s9p6", "« …ce serait pour quelle phrase ? » Plan d'ensemble final : la rue couverte de papiers jaunes", 9, 19, (c) => {
    const k = lisse(c.p);
    return large([mel(0.6, 1.0, k), mel(5.0, 7.2, k), mel(6.5, 9.6, k)], [1.6, 0.6, -6.0], mel(48, 52, k), { sy: 0.48 });
  }),
];
