/**
 * « Dans cette piscine, le couloir 6 » (piscine) — découpage. Chaque plan démarre sur un MOT de la voix ([scène, mot], indices des mots du
 * récit) : aucun temps fixe. Les plans sont écrits en unités du monde ; la caméra est rendue ×K.
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la halle de nuit, le bassin, le hall, la rue) et MOYENS (personnages EN PIED) ;
 * gros plans : le capteur (détail), la vitrine (la photo du champion), le visage d'Inès, le visage de Papi Jo — moins d'un plan sur six.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 * Avant la révélation (S5, « C'étaient des lettres »), on ne survole jamais le couloir 6 : vu en rasant, le prénom n'est qu'une ligne noire.
 * Sous l'eau : brouillard bleu profond, étalonnage froid. Le souvenir du chantier (S7) est doré.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { C_, E, acteur, cut, jourK, lieu, type Lieu } from "./histoire";
import { BANC_HALL, BASSIN, CAPTEUR, EAU_Y, FOND_Y, HORLOGE, HORLOGE_R, K, PANNEAU, TABLEAU, VITRINE, X6, zLettre } from "./monde";
import { centreTete } from "./poses";

const NUIT: ReglageCine = { chaud: -0.14, sat: 1.15, contraste: 1.12, bloom: 0.85, seuil: 0.85, vignette: 0.45, ao: 1.0, expo: 1.2, grain: 0.03, ombres: [0.84, 0.95, 1.16] };
const BASES: Record<Lieu, ReglageCine> = {
  nuit: NUIT,
  soir: { chaud: 0.03, sat: 1.1, contraste: 1.06, bloom: 0.55, seuil: 1.05, vignette: 0.35, ao: 1.0, expo: 1.1, grain: 0.02 },
  hall: { chaud: 0.1, sat: 1.02, contraste: 1.05, bloom: 0.35, seuil: 1.3, vignette: 0.32, ao: 1.0, grain: 0.02, lumieres: [1.03, 1.0, 0.95] },
  rue: { chaud: 0.02, sat: 1.05, contraste: 1.1, bloom: 0.7, seuil: 0.95, vignette: 0.45, ao: 1.0, expo: 1.3, grain: 0.03, ombres: [0.86, 0.92, 1.14] },
  vest: { chaud: -0.06, sat: 1.05, contraste: 1.08, bloom: 0.6, seuil: 1.0, vignette: 0.42, ao: 1.0, expo: 1.2, grain: 0.03 },
  chantier: { chaud: 0.75, sat: 0.95, contraste: 1.02, bloom: 0.65, seuil: 0.9, vignette: 0.55, ao: 1.0, expo: 0.92, grain: 0.05, lumieres: [1.06, 0.98, 0.82] },
};
const SOUS: ReglageCine = { chaud: -0.4, sat: 1.2, contraste: 1.04, bloom: 0.9, seuil: 0.75, vignette: 0.55, ao: 0.6, expo: 1.35, grain: 0.035, ombres: [0.6, 0.92, 1.25] };
const BRUME: Record<Lieu, [string, number, number]> = {
  nuit: ["#03080E", 30, 110],
  soir: ["#C8D8DC", 45, 160],
  hall: ["#E2D6C4", 30, 120],
  rue: ["#0A0E18", 25, 120],
  vest: ["#0A1218", 20, 80],
  chantier: ["#F2DCB0", 40, 160],
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const xK = (v: V3): V3 => [v[0] * K, v[1] * K, v[2] * K];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** État d'un plan : étalonnage du lieu (ou sous l'eau), brouillard, voile (doré pour le souvenir). */
function S(c: CtxGen, cam0: Cam, cine: ReglageCine = {}): EtatConte {
  const d = C_(c);
  // le soir, une fois les rangées éteintes, la halle est étalonnée comme la nuit
  const l0 = lieu(d, c.T);
  const l: Lieu = l0 === "soir" && jourK(d, c.T) <= 0.5 ? "nuit" : l0;
  const sous = (cam0.pos as V3)[1] < EAU_Y;
  const b: [string, number, number] = sous ? ["#04324C", 1.2, 15] : BRUME[l];
  const cam: Cam = { pos: xK(cam0.pos as V3), look: xK(cam0.look as V3), fov: cam0.fov };
  let fx: FxConte | undefined;
  if (l === "chantier") fx = { teinte: ["#E89A3A", 0.36], vignette: 0.3 };
  else if (sous) fx = { teinte: ["#0A6A9A", 0.12] };
  return {
    cam,
    ciel: b[0],
    brouillard: [b[0], b[1] * K, b[2] * K],
    fx,
    cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: 0.00028, flou: 0.0036, ...(sous ? SOUS : BASES[l]), ...cine, ...(cine.focus !== undefined ? { focus: cine.focus * K } : {}) },
  };
}
/** Plan fixe ou travelling lent entre deux positions (et deux visées). */
function L(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, k = lisse(c.p)): EtatConte {
  return S(c, viser(mel3(a, b, k), mel3(ca, cb, k), fov, 0.5, sy), { focus: dist(mel3(a, b, k), mel3(ca, cb, k)), ...cine });
}
/** Position (pieds) d'un acteur à l'instant du plan. */
function pa(c: CtxGen, id: string, repli: V3 = [0, 0, 0]): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? a.p : repli;
}
/** Centre de la tête d'un acteur (monde). */
function tt(c: CtxGen, id: string, repli: V3 = [0, 1, 0]): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0) : repli;
}
/** Cadre « en pied » : caméra en `pos` (fixe ou glissant de a à b), le point `sol` posé à y = `pieds` de l'écran (≤ 0,65). */
function pied(c: CtxGen, a: V3, b: V3, sol: V3, fov: number, pieds = 0.62, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sol, fov, sx, pieds), { focus: dist(pos, [sol[0], sol[1] + 1.4, sol[2]]), ...cine });
}
/** Caméra fixe (ou glissante) qui vise un point (sujet) placé en (sx, sy). */
function suit(c: CtxGen, a: V3, b: V3, sujet: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ...cine });
}
const MIL = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
/** Milieu (z) du prénom au fond du couloir 6. */
const Z_MIL = (zLettre(0) + zLettre(3)) / 2;

export const PLANS_PISCINE = [
  // ================================================================ S1 — La règle : la nuit, seul le couloir 6 brille
  P("s1p1", "ACCROCHE : la halle de nuit, au ras de l'eau ; seul le couloir 6 brille, turquoise, caustiques au plafond", 0, 0, (c) =>
    L(c, [X6 + 1.9, 0.55, 16.6], [X6 + 1.6, 0.5, 14.6], [X6 - 0.2, 2.4, -14], [X6 - 0.2, 2.6, -14], 54, 0.5),
  ),
  P("s1p2", "La halle entière plongée dans le noir : un seul couloir allumé au milieu des lignes d'eau sombres", 0, 3, (c) =>
    L(c, [-17.6, 6.4, 15.0], [-16.4, 6.1, 13.6], [X6 - 1, 0.5, -5], [X6 - 1, 0.5, -6], 52, 0.5),
  ),
  P("s1p3", "Le panneau rouge « COULOIR 6 : INTERDIT APRÈS LA FERMETURE » devant le bassin", 0, 12, (c) =>
    L(c, [PANNEAU[0] + 0.5, 1.95, PANNEAU[2] + 3.3], [PANNEAU[0] + 0.35, 1.95, PANNEAU[2] + 2.9], [PANNEAU[0], 1.75, PANNEAU[2]], [PANNEAU[0], 1.75, PANNEAU[2]], 42, 0.45, { flou: 0 }),
  ),
  P("s1p4", "La ronde des maîtres-nageurs, torches à la main : ils contournent le plot du couloir 6 sans le regarder", 0, 16, (c) => {
    const m = pa(c, "maitre", [X6, 0, -16]);
    return pied(c, [X6 + 4.2, 2.0, -7.6], [X6 + 3.0, 2.0, -7.9], [mel(m[0], X6, 0.5), 0, -16.2], 48, 0.62, 0.5);
  }),
  // ================================================================ S2 — Vingt heures
  P("s2p1", "Le soir : la halle allumée, les nageurs ; l'horloge marque 20 h, le tableau « FERMETURE 20 H 00 »", 1, 0, (c) =>
    L(c, [-7.0, 3.6, 17.0], [-6.4, 3.8, 15.6], [-2.4, 3.6, -19.5], [-2.0, 3.8, -19.5], 56, 0.42),
  ),
  P("s2p2", "Clac, clac, clac : les rangées de lampes du plafond s'éteignent une à une", 1, 4, (c) =>
    L(c, [9.6, 1.4, 17.8], [9.4, 1.5, 17.2], [-3, 10.5, -8], [-3, 10.2, -9], 62, 0.5),
  ),
  P("s2p3", "Il ne reste que la lueur turquoise du couloir 6 ; les nageurs, immobiles, regardent", 1, 10, (c) =>
    L(c, [X6 - 2.6, 1.3, 18.4], [X6 - 2.2, 1.2, 17.4], [X6, -0.4, -4], [X6, -0.4, -5], 50, 0.5),
  ),
  P("s2p4", "La maître-nageuse, sifflet à la bouche, crie : « Couloir six fermé ! Tout le monde dehors ! »", 1, 16, (c) => {
    const m = pa(c, "maitre", [X6 + 1.9, 0, BASSIN.z1 + 1.4]);
    return pied(c, [m[0] - 2.6, 1.7, m[2] - 6.0], [m[0] - 2.3, 1.7, m[2] - 5.4], m, 46, 0.62, 0.5);
  }),
  P("s2p5", "Les nageurs sortent de l'eau et filent vers les vestiaires ; le couloir 6 reste seul allumé", 1, 21, (c) =>
    L(c, [15.0, 3.6, 10.5], [14.6, 3.4, 11.2], [-6, 0.4, 16.5], [-8, 0.4, 17], 54, 0.55),
  ),
  // ================================================================ S3 — Papi Jo, dans le hall
  P("s3p1", "Le hall de la piscine : Inès (sweat violet) entre et va vers le banc où attend un vieil homme au bonnet rouge", 2, 0, (c) => {
    const i = pa(c, "ines", [5, 0, 31]);
    return pied(c, [-0.6, 2.1, 24.4], [-0.2, 2.1, 24.8], [mel(i[0], BANC_HALL[0], 0.5), 0, mel(i[2], BANC_HALL[2], 0.5)], 46, 0.63, 0.5);
  }),
  P("s3p2", "La vitrine : la coupe dorée et la vieille photo « CHAMPION — JO · 100 M NAGE LIBRE »", 2, 4, (c) =>
    L(c, [VITRINE[0] + 3.2, 1.7, VITRINE[2] - 0.2], [VITRINE[0] + 2.7, 1.65, VITRINE[2] - 0.25], [VITRINE[0], 1.45, VITRINE[2] - 0.15], [VITRINE[0], 1.45, VITRINE[2] - 0.2], 40, 0.5, { flou: 0 }),
  ),
  P("s3p3", "Sur le banc, côte à côte : Papi Jo (bonnet rouge, peignoir marine, sac) et Inès", 2, 8, (c) =>
    pied(c, [-3.4, 1.45, 30.5], [-3.3, 1.45, 30.1], [BANC_HALL[0], 0, BANC_HALL[2] + 0.5], 36, 0.64, 0.5),
  ),
  P("s3p4", "Papi Jo se tourne vers elle, poli : « Bonjour mademoiselle. » Il ne la reconnaît pas", 2, 15, (c) =>
    pied(c, [-1.9, 1.45, 32.5], [-1.6, 1.45, 32.3], [BANC_HALL[0], 0, BANC_HALL[2] + 0.55], 36, 0.64, 0.5),
  ),
  P("s3p5", "GROS : le visage d'Inès, les yeux qui se remplissent de larmes", 2, 17, (c) => {
    const h = tt(c, "ines", [BANC_HALL[0], 1.3, BANC_HALL[2] + 1.05]);
    const cam: V3 = [h[0] - 2.3, h[1] + 0.1, h[2] - 0.28];
    return S(c, viser(mel3(cam, add(cam, [0.22, 0, 0]), lisse(c.p)), h, 38, 0.5, 0.4), { focus: 1.5, ouverture: 0.0005 });
  }),
  P("s3p6", "Dehors, à 20 h, Papi Jo s'en va sous les réverbères, sac à l'épaule, son bonnet rouge", 2, 23, (c) => {
    const p = pa(c, "papi", [-6, 0, 36.6]);
    return pied(c, [p[0] + 3.4, 1.5, 44.5], [p[0] + 4.4, 1.5, 44.2], p, 46, 0.63, 0.45);
  }),
  // ================================================================ S4 — Cachée ; le plongeon
  P("s4p1", "Les vestiaires : Inès accroupie derrière un banc ; la maître-nageuse passe avec sa torche", 3, 0, (c) =>
    pied(c, [-7.4, 1.9, 30.8], [-7.8, 1.9, 30.4], [-13.2, 0, 24.4], 50, 0.62, 0.48),
  ),
  P("s4p2", "Les néons s'éteignent ; dans le noir, la porte de la halle luit en turquoise ; Inès se lève et y va", 3, 10, (c) => {
    const i = pa(c, "ines", [-13.9, 0, 24.2]);
    return pied(c, [-12.0, 1.7, 31.2], [-12.1, 1.7, 30.4], [mel(i[0], -12, 0.5), 0, mel(i[2], 21.4, 0.5)], 50, 0.62, 0.5);
  }),
  P("s4p3", "Sur le plot du couloir 6, Inès (bonnet blanc, lunettes) plonge dans l'eau turquoise", 3, 14, (c) =>
    pied(c, [X6 + 5.4, 1.25, -10.6], [X6 + 5.0, 1.15, -10.9], [X6, 0, -13.4], 48, 0.65, 0.5),
  ),
  // ================================================================ S5 — Sous l'eau ; le bip ; 9 000 ; la ligne
  P("s5p1", "Sous l'eau : bleu profond, bulles, rayons ; Inès glisse, le silence", 4, 0, (c) => {
    const h = tt(c, "ines", [X6, -1.2, -10]);
    return suit(c, [X6 + 3.3, -1.2, h[2] - 0.5], [X6 + 3.3, -1.3, h[2] - 0.2], [X6 - 0.1, h[1] - 0.2, h[2] - 0.35], 56, 0.5, 0.5);
  }),
  P("s5p2", "Détail : le capteur de mouvement au bord du plongeoir ; son voyant passe du rouge au vert — bip", 4, 3, (c) =>
    L(c, [CAPTEUR[0] + 0.55, 0.92, CAPTEUR[2] + 1.35], [CAPTEUR[0] + 0.45, 0.88, CAPTEUR[2] + 1.15], [CAPTEUR[0] - 0.05, 0.58, CAPTEUR[2]], [CAPTEUR[0] - 0.05, 0.58, CAPTEUR[2]], 40, 0.42, { flou: 0 }),
  ),
  P("s5p3", "Sur le mur, sous l'horloge, le chronomètre du couloir se lance : 00:00.0, 00:01.2…", 4, 8, (c) =>
    L(c, [HORLOGE[0] + 0.6, 2.6, -10.8], [HORLOGE[0] + 0.4, 2.7, -11.6], [HORLOGE[0], HORLOGE[1] - HORLOGE_R - 1.0, HORLOGE[2]], [HORLOGE[0], HORLOGE[1] - HORLOGE_R - 1.0, HORLOGE[2]], 46, 0.56, { flou: 0 }),
  ),
  P("s5p4", "Le tableau d'affichage s'allume : « COULOIR 6 » … « 9 000 LONGUEURS » ; en bas, l'eau turquoise", 4, 13, (c) =>
    L(c, [TABLEAU[0] + 0.4, 0.75, 3.6], [TABLEAU[0] + 0.3, 0.8, 2.4], [TABLEAU[0], TABLEAU[1] - 0.05, TABLEAU[2]], [TABLEAU[0], TABLEAU[1] - 0.05, TABLEAU[2]], 50, 0.36, { flou: 0 }),
  ),
  P("s5p5", "Sous l'eau, au ras du fond : la ligne noire, sous Inès, n'est pas droite — elle tourne", 4, 19, (c) => {
    const i = pa(c, "ines", [X6, -1.5, -10]);
    return suit(c, [X6 + 1.7, FOND_Y + 0.55, -2.6], [X6 + 1.5, FOND_Y + 0.6, -3.6], [X6, FOND_Y + 0.6, mel(i[2], zLettre(0), 0.4)], 52, 0.55, 0.5);
  }),
  P("s5p6", "Sous l'eau, vue d'au-dessus : les carreaux noirs forment des lettres — un I, puis un N", 4, 28, (c) =>
    L(c, [X6 + 0.9, -0.75, zLettre(0) + 4.4], [X6 + 0.7, -0.7, zLettre(0) + 3.6], [X6, FOND_Y, zLettre(0) + 0.6], [X6, FOND_Y, zLettre(0) + 0.2], 58, 0.42),
  ),
  // ================================================================ S6 — Le prénom ; « Sors de là ! »
  P("s6p1", "Inès nage le long des lettres, les yeux grands ouverts : I, N…", 5, 0, (c) => {
    const h = tt(c, "ines", [X6, -1.5, -6]);
    return suit(c, [X6 + 1.6, -0.95, h[2] + 2.4], [X6 + 1.6, -0.95, h[2] + 2.4], [h[0], FOND_Y + 0.5, h[2] - 0.2], 58, 0.5, 0.5);
  }),
  P("s6p2", "Sous l'eau : l'È avec son accent, puis le S ; Inès les survole", 5, 7, (c) => {
    const i = pa(c, "ines", [X6, -1.5, 4]);
    // caméra au sud, face à Inès qui arrive : les lettres se lisent debout, de haut en bas (È puis S)
    return suit(c, [X6 + 0.4, -0.8, i[2] + 3.6], [X6 + 0.4, -0.8, i[2] + 3.6], [X6, FOND_Y + 0.2, i[2] + 0.4], 60, 0.5, 0.5);
  }),
  P("s6p3", "VUE PLONGEANTE : au fond du couloir 6 qui brille, les lettres noires « INÈS » ; Inès remonte", 5, 13, (c) =>
    L(c, [X6 + 0.15, 8.2, Z_MIL + 6.2], [X6 + 0.1, 10.4, Z_MIL + 4.4], [X6, FOND_Y, Z_MIL + 1.5], [X6, FOND_Y, Z_MIL + 1.3], 92, 0.42, { flou: 0 }),
  ),
  P("s6p4", "Inès sort la tête de l'eau ; la porte claque : la maître-nageuse surgit, torche braquée : « Sors de là ! »", 5, 16, (c) => {
    const m = pa(c, "maitre", [9, 0, 19]);
    return suit(c, [X6 - 1.0, 0.35, 7.2], [X6 - 0.9, 0.35, 7.7], [mel(X6, m[0], 0.45), 0.9, mel(BASSIN.z1 - 1.6, m[2], 0.4)], 50, 0.38, 0.5);
  }),
  // ================================================================ S7 — Le jour de ta naissance (souvenir doré)
  P("s7p1", "La maître-nageuse s'accroupit au bord, la voix douce ; Inès, dans l'eau, l'écoute", 6, 0, (c) =>
    suit(c, [X6 + 6.6, 1.1, 13.3], [X6 + 6.2, 1.05, 13.5], [X6 + 0.2, 0.45, 13.6], 50, 0.55, 0.5),
  ),
  P("s7p2", "Souvenir doré : le bassin vide en chantier ; deux ouvriers posent les carreaux noirs de l'È ; Papi Jo, jeune, tient le bébé", 6, 9, (c) =>
    L(c, [X6 + 0.9, FOND_Y + 4.6, zLettre(2) - 6.4], [X6 + 0.7, FOND_Y + 4.5, zLettre(2) - 5.9], [X6 + 0.6, FOND_Y + 0.8, zLettre(2) + 1.8], [X6 + 0.6, FOND_Y + 0.8, zLettre(2) + 1.9], 50, 0.5),
  ),
  P("s7p3", "Les soirs d'après : Papi Jo, seul dans le couloir 6, nage sous la lueur turquoise", 6, 16, (c) => {
    const p = pa(c, "papi", [X6, -0.4, 6]);
    return suit(c, [X6 + 3.0, 1.9, p[2] - 3.4], [X6 + 3.0, 1.9, p[2] - 3.0], [X6, EAU_Y, p[2] - 0.9], 50, 0.5, 0.5);
  }),
  P("s7p4", "Dans la rue, les voisins le saluent ; le gardien lui tient la porte de la piscine", 6, 22, (c) => {
    const p = pa(c, "papi", [3, 0, 36.6]);
    return pied(c, [p[0] - 2.6, 1.6, 44.8], [p[0] - 1.8, 1.6, 44.4], [mel(p[0], 9.0, 0.3), 0, 36.2], 48, 0.63, 0.5);
  }),
  P("s7p5", "À chaque longueur, le tableau compte : « 8 998 » … « 8 999 LONGUEURS » ; Papi Jo nage dessous", 6, 30, (c) =>
    L(c, [X6 + 1.6, 1.8, 8.5], [X6 + 1.4, 1.85, 7.9], [TABLEAU[0] + 0.3, -0.15, TABLEAU[2]], [TABLEAU[0] + 0.3, -0.1, TABLEAU[2]], 64, 0.5, { flou: 0 }),
  ),
  // ================================================================ S8 — Papi Jo plonge ; « Inès ? C'est toi, ma puce ? »
  P("s8p1", "La porte s'ouvre : Papi Jo entre, peignoir et bonnet rouge ; Inès, dans l'eau, le regarde arriver", 7, 0, (c) => {
    const p = pa(c, "papi", [8, 0, 18]);
    return pied(c, [X6 - 3.4, 2.4, 3.6], [X6 - 3.0, 2.3, 4.4], [mel(p[0], X6, 0.35), 0, p[2]], 50, 0.6, 0.5);
  }),
  P("s8p2", "Papi Jo plonge dans le couloir 6, à côté d'elle", 7, 6, (c) =>
    pied(c, [X6 + 5.6, 1.2, 10.6], [X6 + 5.3, 1.15, 10.9], [X6 - 0.5, 0, 13.0], 50, 0.6, 0.5),
  ),
  P("s8p3", "Sous l'eau : Papi Jo (bonnet rouge) nage au-dessus des lettres, les yeux sur le prénom ; Inès à côté", 7, 11, (c) => {
    const p = pa(c, "papi", [X6, -1.4, 6]);
    const i = pa(c, "ines", [X6, -1.4, p[2] + 3]);
    // derrière eux (au sud), juste sous la surface : les lettres devant Papi Jo se lisent debout
    return suit(c, [X6 + 0.5, -0.8, i[2] + 2.8], [X6 + 0.5, -0.8, i[2] + 2.8], [X6 - 0.2, FOND_Y + 0.3, p[2] - 2.2], 62, 0.5, 0.5);
  }),
  P("s8p4", "Au bout nord, Papi Jo sort la tête de l'eau ; puis Inès, à côté de lui", 7, 19, (c) =>
    suit(c, [X6 + 0.4, 0.75, -7.4], [X6 + 0.3, 0.7, -8.4], [X6, 0.0, BASSIN.z0 + 1.4], 46, 0.46, 0.5),
  ),
  P("s8p5", "GROS : le visage de Papi Jo, mouillé, sous le bonnet rouge ; il la reconnaît : « Inès ? »", 7, 27, (c) => {
    const h = tt(c, "papi", [X6 - 0.6, 0.3, BASSIN.z0 + 1.4]);
    const cam: V3 = [h[0] + 1.75, h[1] + 0.2, h[2] + 2.3];
    return S(c, viser(mel3(cam, add(cam, [-0.1, 0, -0.12]), lisse(c.p)), h, 38, 0.5, 0.42), { focus: 1.6, ouverture: 0.0005 });
  }),
  P("s8p6", "« C'est toi, ma puce ? » Ils s'enlacent dans l'eau, au bout du couloir 6", 7, 30, (c) => {
    const a = tt(c, "papi", [X6 - 0.4, 0.3, BASSIN.z0 + 1.4]);
    const b = tt(c, "ines", [X6 + 0.4, 0.3, BASSIN.z0 + 1.4]);
    const m = MIL(a, b);
    return suit(c, [m[0] + 0.5, m[1] + 0.5, m[2] + 3.4], [m[0] + 0.4, m[1] + 0.45, m[2] + 3.0], [m[0], m[1] - 0.25, m[2]], 44, 0.5, 0.5);
  }),
  // ================================================================ S9 — Côte à côte
  P("s9p1", "Ils nagent côte à côte dans le couloir 6 ; la maître-nageuse les regarde, bras croisés", 8, 0, (c) => {
    const i = pa(c, "ines", [X6, -0.4, -10]);
    return suit(c, [X6 + 3.4, 3.0, -17.4], [X6 + 3.0, 3.1, -17.0], [X6, -0.3, i[2] + 2.0], 50, 0.5, 0.5);
  }),
  P("s9p2", "Le panneau « COULOIR 6 : INTERDIT APRÈS LA FERMETURE » ; derrière, les deux nageurs approchent", 8, 5, (c) =>
    L(c, [PANNEAU[0] + 1.3, 1.95, PANNEAU[2] + 3.2], [PANNEAU[0] + 1.1, 1.95, PANNEAU[2] + 2.8], [PANNEAU[0] - 0.2, 1.4, PANNEAU[2] - 4], [PANNEAU[0] - 0.2, 1.4, PANNEAU[2] - 4], 46, 0.42),
  ),
  P("s9p3", "Sous l'eau, vus d'en dessous : leurs deux silhouettes au-dessus des lettres, contre la surface qui brille", 8, 10, (c) => {
    const m = MIL(pa(c, "papi", [X6, -0.5, 0]), pa(c, "ines", [X6, -0.5, 0]));
    return suit(c, [X6 + 0.3, FOND_Y + 0.55, m[2] + 4.6], [X6 + 0.3, FOND_Y + 0.6, m[2] + 4.2], [X6, EAU_Y - 0.1, m[2] + 1.2], 62, 0.42, 0.5);
  }),
  P("s9p4", "Grue finale : on s'élève au-dessus du couloir 6 ; les deux nageurs passent sur « INÈS », le tableau « 9 001 »", 8, 14, (c) =>
    L(c, [X6 + 1.6, 1.6, 17.4], [X6 + 0.2, 11.6, 4.0], [X6, 0.4, -6], [X6, FOND_Y, Z_MIL + 2.6], 68, 0.5, { flou: 0 }),
  ),
];
void E;
void cut;
