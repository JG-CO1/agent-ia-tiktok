/**
 * « Le permis de s'asseoir » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-permis-assis`) : aucun temps fixe. Règles : on DÉZOOME ; un plan toutes les 1 à 3 s (comédie à gags,
 * jamais plus de 4 s) ; surtout des plans LARGES (personnages en pied) et MOYENS ; gros plans réservés aux gags (le chien et sa carte,
 * le tampon sur le front, les jambes qui tremblent sous la plaque « 11 ANS DEBOUT »).
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y ≈ 1344 ; pieds au plus à 65 % de la hauteur.
 * Caméras toujours DANS le lieu (place : entre les façades ; salle des épreuves : entre les murs, sous le plafond).
 * À chaque coup de TAMPON : petit éclair rouge sur l'image et coup de zoom (même instant que le « KA-CHONK »).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { R, acteur, coups, teteDe, type DonneesE } from "./histoire";
import { EST, L, NORD, OUEST, SALLE, SUD } from "./monde";
import { lisse } from "./poses";

export type EtatE = EtatConte;

const BASE: ReglageCine = { chaud: 0.07, sat: 1.22, contraste: 1.06, bloom: 0.22, seuil: 1.6, vignette: 0.14, ao: 1.0 };
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesE => R(c);
const T0 = (c: CtxGen) => c.T - c.t;

/** Caméra toujours dans le lieu. */
function borne(p: V3): V3 {
  const o = L(1, 0, 0, 0);
  const x = p[0] - o[0];
  const z = p[2] - o[2];
  if (Math.abs(x) < 60 && Math.abs(z) < 60) return [o[0] + Math.max(SALLE.x0 + 0.8, Math.min(SALLE.x1 - 0.8, x)), Math.max(0.6, Math.min(SALLE.h - 0.8, p[1])), o[2] + Math.max(SALLE.z0 + 1, Math.min(15.5, z))];
  return [Math.max(OUEST + 1, Math.min(EST - 1, p[0])), Math.max(0.6, p[1]), Math.max(NORD + 1, Math.min(SUD - 1, p[2]))];
}
/** Éclair rouge bref à chaque coup de tampon. */
function eclair(c: CtxGen): FxConte | undefined {
  let k = 0;
  for (const x of coups(E(c))) {
    const u = c.T - x.t;
    if (u >= 0 && u < 0.5) k = Math.max(k, 0.14 * Math.exp(-u / 0.1));
  }
  return k > 0.01 ? { flash: ["#FF2A2A", k] } : undefined;
}
/** Coup de zoom comique : resserre le champ (fraction `a`) à l'instant t0, puis relâche doucement. */
function zp(T: number, t0: number, a = 0.12): number {
  const u = T - t0;
  if (u < 0) return 1;
  return 1 - a * Math.min(1, u / 0.06) * (u < 0.5 ? 1 : Math.exp(-(u - 0.5) / 0.6));
}
/** Zoom punch au coup de tampon le plus proche dans le plan. */
function zc(c: CtxGen, a = 0.12): number {
  let z = 1;
  for (const x of coups(E(c))) z = Math.min(z, zp(c.T, x.t, a));
  return z;
}
let ctxCourant: CtxGen | null = null;
/** Salle des épreuves (intérieur rose, z ≈ -300) : exposition plus basse, contraste et saturation remontés (sinon image laiteuse). */
const SALLE_CINE: ReglageCine = { expo: 0.8, contraste: 1.16, sat: 1.3, bloom: 0.1, seuil: 2.4 };
function S(cam: Cam, cine: ReglageCine): EtatE {
  const fx = ctxCourant ? eclair(ctxCourant) : undefined;
  const dedans = cam.pos[2] < -150;
  return { cam, ciel: "#7EC8F5", cine: { ...BASE, ...(dedans ? SALLE_CINE : {}), ...cine }, ...(fx ? { fx } : {}) };
}
/** Plan large ou moyen : caméra en `pos` (bornée), visée `cible` (placée à `sy` de la hauteur de l'image). */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; flou?: number } = {}): EtatE {
  const p = borne(pos);
  const z = ctxCourant ? zc(ctxCourant) : 1;
  return S(viser(p, cible, fov * z, o.sx ?? 0.5, (o.sy ?? 0.46) + 0.04), { ouverture: 0.00025, flou: o.flou ?? 0.003 });
}
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, o: { sy?: number; flou?: number } = {}): EtatE {
  const k = lisse(c.p);
  return large(mel3(a, b, k), mel3(ca, cb, k), fov, o);
}
/** Position (pieds) d'un acteur à l'instant T. */
function pieds(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? [a.p[0], Math.max(0, a.p[1]), a.p[2]] : L(0, 0, 0, 0);
}
/** Plan à deux (ou plus), en pied : caméra au sud du milieu des personnages (décalage `dx`, recul, hauteur `h`). */
function groupe(c: CtxGen, ids: string[], o: { dx?: number; recul?: number; h?: number; fov?: number; sy?: number; cy?: number; T?: number; glisse?: number; dz?: number; cx?: number } = {}): EtatE {
  const ps = ids.map((id) => pieds(c, id, o.T ?? c.T));
  const m: V3 = [ps.reduce((s, p) => s + p[0], 0) / ps.length, 0, ps.reduce((s, p) => s + p[2], 0) / ps.length + (o.dz ?? 0)];
  const k = lisse(c.p);
  const g = (o.glisse ?? 0.4) * (k - 0.5);
  const pos: V3 = [m[0] + (o.dx ?? 0) + g, o.h ?? 2.6, m[2] + (o.recul ?? 10.5) - Math.abs(g) * 0.5];
  return large(pos, [m[0] + (o.cx ?? 0) + g * 0.3, o.cy ?? 1.4, m[2]], o.fov ?? 46, { sy: o.sy ?? 0.5 });
}
/** Plan moyen sur UN personnage : caméra à `cam` de ses pieds, visée à `vise` de ses pieds (pieds pris à l'instant `T`). */
function seul(c: CtxGen, id: string, cam: V3, vise: V3, fov = 44, o: { sy?: number; T?: number; flou?: number; glisse?: number } = {}): EtatE {
  const p = pieds(c, id, o.T ?? c.T);
  const g = (o.glisse ?? 0.3) * (lisse(c.p) - 0.5);
  const k = 1.15; // recul général (cadrage dézoomé)
  return large([p[0] + cam[0] * k + g, p[1] + cam[1], p[2] + cam[2] * k - Math.abs(g) * 0.3], [p[0] + vise[0] + g * 0.3, p[1] + vise[1], p[2] + vise[2]], fov, { sy: o.sy ?? 0.5, flou: o.flou });
}
/** Gros plan (gag) : net, flou léger. */
function insert(pos: V3, cible: V3, fov: number, sy = 0.44, flou = 0.002): EtatE {
  const z = ctxCourant ? zc(ctxCourant, 0.08) : 1;
  return S(viser(borne(pos), cible, fov * z, 0.5, sy), { ouverture: 0.0004, flou });
}
/** Enveloppe : mémorise le contexte (pour l'éclair et le zoom des coups de tampon). */
const F = (f: (c: CtxGen) => EtatE) => (c: CtxGen) => {
  ctxCourant = c;
  const r = f(c);
  ctxCourant = null;
  return r;
};
const r0 = (x: number, y: number, z: number): V3 => L(0, x, y, z);
const r1 = (x: number, y: number, z: number): V3 => L(1, x, y, z);
const tete = (c: CtxGen, id: string, T = c.T): V3 => {
  const a = acteur(D(c), T, id);
  return a ? teteDe(a) : r0(0, 2.3, 0);
};

export const PLANS_ASSISE = [
  // ================================================================ S1 — LE BANC
  P("s0p1", "« Trois heures de marche… » Lucien traverse la place de Debout-les-Bains, épuisé, les pieds qui FUMENT", 0, 0, F((c) => {
    const p = pieds(c, "lucien");
    return large([p[0] + 5.5, 2.0, p[2] + 6.8], [p[0] + 0.3, 1.3, p[2]], 44, { sy: 0.47 });
  })),
  P("s0p2", "« Enfin un banc ! Juste deux minutes… » Il fonce vers le banc et se laisse descendre, extatique", 0, 8, F((c) =>
    trav(c, r0(2.4, 2.6, 8.4), r0(2.2, 2.5, 7.4), r0(-2.8, 1.4, -3.4), r0(-0.2, 1.3, -4.4), 46, { sy: 0.47 }),
  )),
  P("s0p3", "« HALTE ! Permis de s'asseoir ? » L'inspectrice surgit (coup de sifflet) et le fige à cinq centimètres du banc ; elle brandit sa carte", 0, 15, F((c) =>
    trav(c, r0(-3.2, 2.6, 7.6), r0(-2.6, 2.5, 7.0), r0(1.0, 1.5, -3.4), r0(1.1, 1.5, -3.8), 46, { sy: 0.47 }),
  )),
  P("s0p4", "« Le quoi ? » Lucien, accroupi dans le vide au-dessus du banc, la bouche ouverte", 0, 21, F((c) => seul(c, "lucien", [-1.8, 2.3, 8.0], [0.1, 1.3, 0], 42, { T: E(c).leperm + 0.1, sy: 0.44 }))),
  P("s0p5", "« ASSISE NON CONFORME ! » Il bondit ; KA-CHONK : le tampon géant s'abat sur le banc", 0, 26, F(() => large(r0(0.8, 2.6, 8.6), r0(0.0, 1.3, -4.2), 46, { sy: 0.46 }))),

  // ================================================================ S2 — TOUT LE MONDE EST ASSIS
  P("s1p1", "« Mais tout le monde est assis ! » Lucien sur la place ; la terrasse pleine derrière lui", 1, 0, F((c) =>
    groupe(c, ["lucien", "inspectrice"], { recul: 11.5, dx: -2.2, h: 2.8, fov: 48, cy: 1.5, cx: 1.2, sy: 0.47, T: T0(c) + 0.5 }),
  )),
  P("s1p2", "« Le monsieur, la dame… » La terrasse du Café du Repos : tout le monde assis, tasse à la main", 1, 8, F((c) =>
    trav(c, r0(3.0, 3.0, -0.4), r0(3.8, 3.0, -0.6), r0(8.4, 1.2, -9.6), r0(9.4, 1.2, -9.6), 46, { sy: 0.47 }),
  )),
  P("s1p3", "« Même le chien ! » Le chien, assis sur sa mini-chaise, la carte rose dans la gueule", 1, 13, F(() =>
    insert(r0(3.5, 1.75, -4.3), r0(3.0, 1.15, -7.35), 42, 0.46),
  )),
  P("s1p4", "« Le canapé du vieux… » Le passant en peignoir, vautré sur son canapé en pleine rue", 1, 17, F((c) =>
    trav(c, r0(-3.8, 2.4, 4.0), r0(-4.4, 2.4, 3.6), r0(-7.0, 1.1, -3.6), r0(-7.1, 1.1, -3.6), 46, { sy: 0.48 }),
  )),
  P("s1p5", "« Ils ont tous leur permis. » L'inspectrice, implacable, face à Lucien", 1, 20, F((c) => groupe(c, ["lucien", "inspectrice"], { recul: 11, dx: 0.6, h: 2.6, fov: 46, cy: 1.5, sy: 0.47, T: T0(c) + 0.3 }))),
  P("s1p6", "« Pas vous. Épreuves au guichet trois. » Elle désigne la préfecture rose derrière elle", 1, 25, F((c) => {
    const p = pieds(c, "inspectrice", T0(c));
    return trav(c, [p[0] + 5.5, 2.8, p[2] + 10.0], [p[0] + 4.8, 3.1, p[2] + 9.4], [p[0] - 1.6, 2.0, p[2] - 3.0], [p[0] - 3.0, 2.6, p[2] - 4.0], 46, { sy: 0.47 });
  })),

  // ================================================================ S3 — LA CHAISE INVISIBLE
  P("s2p1", "« Épreuve numéro un : la chaise invisible. » La salle des épreuves de la préfecture : damier, chronomètre géant", 2, 0, F((c) =>
    trav(c, r1(-1.0, 3.6, 8.4), r1(-1.8, 3.3, 7.6), r1(-5.2, 2.6, -5.0), r1(-6.4, 2.2, -5.0), 48, { sy: 0.46 }),
  )),
  P("s2p2", "« Une minute. » Lucien assis sur RIEN, de profil, bras tendus ; le chronomètre démarre", 2, 5, F((c) => seul(c, "lucien", [9.4, 2.3, 4.0], [0.2, 1.2, 0], 44, { T: E(c).chaise3 + 0.6, sy: 0.46 }))),
  P("s2p3", "« Mes genoux font du morse… » Les genoux tremblent, le chronomètre géant au fond ; il s'écroule", 2, 9, F(() => large(r1(-13.2, 2.5, 4.2), r1(-6.4, 1.4, -6.0), 46, { sy: 0.47 }))),
  P("s2p4", "« ASSISE NON CONFORME ! » KA-CHONK sur la feuille du pupitre ; Lucien par terre", 2, 15, F(() => large(r1(-5.8, 2.8, 6.8), r1(-6.4, 1.1, -5.0), 46, { sy: 0.47 }))),

  // ================================================================ S4 — LES CHAISES MUSICALES
  P("s3p1", "« Épreuve deux : les chaises musicales. » Le cercle de chaises, Lucien face au club des mamies en survêtement fluo", 3, 0, F((c) =>
    trav(c, r1(3.0, 4.8, 9.6), r1(3.4, 4.4, 8.8), r1(3.0, 1.1, -4.4), r1(3.2, 1.1, -4.4), 48, { sy: 0.47 }),
  )),
  P("s3p2", "« …contre le club des mamies. » Le manège tourne, caméra basse en orbite", 3, 4, F((c) => {
    const a = 0.55 - 0.9 * lisse(c.p);
    const o = r1(3.0, 0, -4.4);
    return large([o[0] + 11.0 * Math.sin(a), 2.6, o[2] + 11.0 * Math.cos(a)], [o[0], 1.3, o[2]], 48, { sy: 0.48 });
  })),
  P("s3p3", "« Pousse-toi, grand ! » La musique s'arrête : la cheffe le soulève et le LANCE hors du cercle", 3, 11, F((c) => {
    // la caméra suit le vol de Lucien (filé rapide), hauteur comprise
    // centre = milieu pieds–tête, lissé sur ±0,1 s ; recul large pour qu'il reste ENTIER dans le cadre
    const mil = (t: number): V3 => {
      const a = acteur(D(c), t, "lucien");
      if (!a) return r1(0, 1.2, 0);
      const h = teteDe(a);
      return [(a.p[0] + h[0]) / 2, (Math.max(0, a.p[1]) + h[1]) / 2, (a.p[2] + h[2]) / 2];
    };
    const ms = [mil(c.T - 0.1), mil(c.T), mil(c.T + 0.1)];
    const m: V3 = [0, 1, 2].map((i) => (ms[0][i] + 2 * ms[1][i] + ms[2][i]) / 4) as V3;
    return large([m[0] - 0.2, 2.4 + 0.4 * Math.max(0, m[1] - 1.3), m[2] + 13.0], [m[0] - 0.5, Math.min(2.8, Math.max(1.3, m[1])), m[2]], 50, { sy: 0.5 });
  })),
  P("s3p4", "« Quatre-vingt-dix ans… » Les mamies assises, triomphantes ; la cheffe croise les bras", 3, 15, F((c) => groupe(c, ["mamie0", "mamie1", "mamie2", "mamie3"], { recul: 10.5, h: 2.4, fov: 46, cy: 1.1, sy: 0.48 }))),
  P("s3p5", "« …ceinture noire. » Lucien assis par terre, sonné, la casquette de travers", 3, 18, F((c) => seul(c, "lucien", [2.2, 2.2, 8.4], [0.2, 0.9, 0], 44, { T: E(c).elle + 0.3, sy: 0.47 }))),
  P("s3p6", "« Elle m'a fait une prise de catch ! » L'inspectrice approche, le tampon à la main", 3, 24, F((c) => groupe(c, ["lucien", "inspectrice"], { recul: 11.5, dx: -2.4, h: 2.6, fov: 46, cy: 1.2, sy: 0.47, T: T0(c) + 0.2 }))),
  P("s3p7", "« ASSISE NON CONFORME ! » KA-CHONK sur le parquet, à côté de son nez", 3, 28, F((c) => {
    const p = pieds(c, "lucien", E(c).coup4);
    return large([p[0] - 2.4, 2.1, p[2] + 8.0], [p[0] + 0.7, 0.8, p[2]], 46, { sy: 0.5 });
  })),

  // ================================================================ S5 — LE TABOURET À UNE PATTE
  P("s4p1", "« Épreuve trois : le tabouret à une patte… » L'estrade bleue, le tabouret rouge et sa patte unique", 4, 0, F((c) =>
    trav(c, r1(5.0, 3.4, 8.0), r1(6.0, 3.2, 7.4), r1(8.6, 1.8, -4.0), r1(10.0, 1.8, -4.6), 48, { sy: 0.47 }),
  )),
  P("s4p2", "« …en récitant l'alphabet à l'envers. » Lucien perché sur le tabouret, qui vacille", 4, 8, F((c) => seul(c, "lucien", [1.6, 2.2, 8.2], [0.1, 1.3, 0], 44, { T: E(c).assis5 + 0.2, sy: 0.45 }))),
  P("s4p3", "« Z… » L'inspectrice, chronomètre en main, juge", 4, 13, F((c) => groupe(c, ["lucien", "inspectrice"], { recul: 13.5, dx: -1.2, h: 3.2, fov: 46, cy: 1.8, sy: 0.47, T: E(c).assis5 + 0.2 }))),
  P("s4p4", "« Y… X… » Ça vacille de plus en plus", 4, 15, F((c) => seul(c, "lucien", [-2.4, 2.8, 9.0], [0, 1.4, 0], 44, { T: E(c).assis5 + 0.2, sy: 0.46 }))),
  P("s4p5", "« …euh… W… » Gros effort : il transpire, les yeux exorbités", 4, 17, F((c) => seul(c, "lucien", [1.0, 2.8, 6.8], [0, 1.6, 0], 42, { T: E(c).assis5 + 0.2, sy: 0.44 }))),
  P("s4p6", "« AÏE ! » Le tabouret part, Lucien tombe ; le tabouret se relève TOUT SEUL… KA-CHONK dessus", 4, 19, F(() => large(r1(6.4, 2.8, 7.6), r1(10.8, 1.3, -4.0), 48, { sy: 0.47 }))),

  // ================================================================ S6 — LA BENNE
  P("s5p1", "« Ça suffit ! » Lucien jaillit de la préfecture, furieux", 5, 0, F((c) =>
    trav(c, r0(-12.5, 2.6, 2.0), r0(-10.5, 2.6, 2.6), r0(-10.0, 2.0, -10.0), r0(-3.5, 1.6, -5.4), 48, { sy: 0.47 }),
  )),
  P("s5p2", "« Alors… » Il s'arrête au milieu de la place, l'œil fou", 5, 9, F((c) => seul(c, "lucien", [1.4, 2.5, 8.4], [0.1, 1.5, 0], 44, { sy: 0.46 }))),
  P("s5p3", "« …PERSONNE ! » Il saute, les bras au ciel, caméra basse", 5, 14, F((c) => seul(c, "lucien", [2.6, 1.3, 8.3], [0.4, 1.9, 0], 48, { T: E(c).personne, sy: 0.47, glisse: 0 }))),
  P("s5p4", "« Chaises, tabourets… » Il arrache les chaises de la terrasse et les jette dans la benne jaune", 5, 16, F((c) =>
    trav(c, r0(2.0, 4.5, 4.0), r0(2.6, 4.5, 3.6), r0(8.4, 1.2, -7.0), r0(8.8, 1.2, -6.6), 48, { sy: 0.47 }),
  )),
  P("s5p5", "« …fauteuils, poufs… » Les clients tombent sur les fesses, les meubles volent", 5, 18, F((c) =>
    trav(c, r0(1.4, 5.2, 2.2), r0(1.9, 5.2, 1.8), r0(8.4, 1.2, -7.6), r0(8.6, 1.2, -7.3), 48, { sy: 0.47 }),
  )),
  P("s5p6", "« …à la benne ! » AVALANCHE : la montagne de meubles déborde de la benne", 5, 23, F(() => large(r0(5.0, 3.6, 9.6), r0(10.0, 2.2, -3.6), 48, { sy: 0.47 }))),
  P("s5p7", "« Voilà. Je m'assois par terre. » Lucien se pose sur le trottoir, apaisé", 5, 25, F((c) => seul(c, "lucien", [-1.6, 2.2, 7.6], [0.1, 1.0, 0], 44, { T: E(c).pose6 + 0.2, sy: 0.47 }))),
  P("s5p8", "« Pas besoin de permis pour le sol ! » La place vidée de ses chaises ; les clients assis par terre", 5, 30, F((c) =>
    trav(c, r0(1.0, 3.0, 8.6), r0(0.6, 3.4, 9.6), r0(6.4, 1.1, -4.4), r0(6.6, 1.1, -4.6), 48, { sy: 0.47 }),
  )),

  // ================================================================ S7 — STATIONNEMENT
  P("s6p1", "« Stationnement assis prolongé sur la voie publique. » L'inspectrice revient au pas", 6, 0, F((c) => groupe(c, ["lucien", "inspectrice"], { recul: 10.5, dx: -1.2, h: 2.6, fov: 46, cy: 1.3, sy: 0.47 }))),
  P("s6p2", "« Amende : trois jours… » La contravention sort du boîtier et se DÉROULE", 6, 5, F((c) => seul(c, "inspectrice", [2.0, 2.5, 7.4], [0.3, 1.6, 0], 44, { sy: 0.46 }))),
  P("s6p3", "« …debout. » Lucien par terre, effondré", 6, 9, F((c) => seul(c, "lucien", [-1.2, 2.0, 6.4], [0.1, 1.0, 0], 44, { sy: 0.47 }))),
  P("s6p4", "« Sur le TROTTOIR ! » Elle colle la contravention, l'index levé", 6, 13, F((c) => groupe(c, ["lucien", "inspectrice"], { recul: 9.0, dx: 1.4, h: 2.4, fov: 46, cy: 1.2, sy: 0.47 }))),
  P("s6p5", "« ASSISE NON CONFORME ! » KA-CHONK… sur le FRONT de Lucien", 6, 15, F((c) => {
    const h = tete(c, "lucien", E(c).coup7 + 0.1);
    return insert([h[0] + 2.0, h[1] + 0.3, h[2] + 4.4], [h[0] - 0.2, h[1] + 0.1, h[2]], 42, 0.44);
  })),

  // ================================================================ S8 — LA DERNIÈRE CHAISE
  P("s7p1", "« Et vous, madame ? Quand avez-vous passé le vôtre ? » Lucien se relève, le tampon sur le front", 7, 0, F((c) => groupe(c, ["lucien", "inspectrice"], { recul: 10.5, dx: 0.6, h: 2.6, fov: 46, cy: 1.5, sy: 0.47, T: T0(c) + 0.8 }))),
  P("s7p2", "« Jamais. » L'inspectrice, fière, menton levé", 7, 9, F((c) => seul(c, "inspectrice", [6.6, 2.6, 3.4], [0, 1.6, 0], 44, { sy: 0.46 }))),
  P("s7p3", "« Onze ans debout. » Ses jambes TREMBLENT sous la plaque « 11 ANS DEBOUT »", 7, 10, F((c) => {
    const p = pieds(c, "inspectrice", T0(c));
    return insert([p[0] + 4.2, 1.5, p[2] + 1.8], [p[0], 1.35, p[2]], 44, 0.5);
  })),
  P("s7p4", "« Tenez ! » Lucien file à la benne et en sort une chaise", 7, 16, F(() => large(r0(1.0, 3.2, 9.5), r0(5.6, 1.4, -2.0), 50, { sy: 0.47 }))),
  P("s7p5", "« La dernière chaise de la ville. » Il la pose devant elle, courtoisement", 7, 19, F((c) => groupe(c, ["lucien", "inspectrice"], { recul: 11.0, dx: 0.4, h: 2.6, fov: 46, cy: 1.3, sy: 0.47 }))),
  P("s7p6", "« Aaaah… » Elle s'assoit. Extase totale", 7, 23, F((c) => seul(c, "inspectrice", [6.0, 2.2, 3.6], [0, 1.2, 0], 44, { T: E(c).assoit8 + 0.3, sy: 0.47 }))),
  P("s7p7", "« Oh. Non. » Son bras se lève TOUT SEUL, le tampon au poing", 7, 24, F((c) => seul(c, "inspectrice", [4.6, 2.4, 5.0], [0, 1.4, 0], 44, { T: E(c).assoit8 + 0.3, sy: 0.46 }))),
  P("s7p8", "« ASSISE NON CONFORME ! » KA-CHONK sur sa PROPRE contravention", 7, 26, F((c) => groupe(c, ["lucien", "inspectrice"], { recul: 4.5, dx: 8.5, h: 2.4, fov: 46, cy: 1.1, sy: 0.47, T: E(c).coup8 }))),
  P("s7p9", "« Madame… » Lucien, sourire en coin", 7, 30, F((c) => seul(c, "lucien", [-5.6, 2.6, 4.8], [0, 1.6, 0], 44, { sy: 0.46 }))),
  P("s7p10", "« …vous venez de vous verbaliser. » L'inspectrice, assise, la contravention sur les genoux", 7, 35, F((c) => seul(c, "inspectrice", [6.0, 2.3, 3.8], [0, 1.1, 0], 50, { sy: 0.47 }))),
  P("s7p11", "« Et toi, tu as ton permis ? » Lucien se tourne vers nous", 7, 37, F((c) => seul(c, "lucien", [0.3, 2.5, 7.2], [0, 1.6, 0], 44, { T: T0(c) + 0.4, sy: 0.45 }))),
  P("s7p12", "« …permis de s'asseoir ? » On recule : la place, la benne pleine, l'inspectrice assise", 7, 43, F((c) =>
    trav(c, r0(4.6, 2.9, 9.0), r0(4.4, 4.8, 13.0), r0(4.2, 1.4, -1.4), r0(5.2, 1.6, -2.4), 46, { sy: 0.47 }),
  )),
];
