/**
 * « Le radar piéton » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de `npx tsx scripts/mots.ts humour-radar` ; « ! » et « ? »
 * sont des jetons à part) : aucun temps fixe. Coupes franches, petits coups de zoom (`zp`) sur les réactions et les « paf », éclair plein écran
 * à chaque flash du radar. Plans à texte (afficheur, tickets) : `flou: 0`.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ASSIS2, BOITE, G0, L1, L2, L3, P1, R, RADAR, acteur, eclair, radarPt, type Role } from "./histoire";
import { borne, centreTete, k01 } from "./poses";

/** État d'un plan de ce monde : `titre` (0..1) = titre d'accroche ; `compteur: false` cache le compteur d'amendes. */
export type EtatR = EtatConte & { titre?: number; compteur?: boolean };

const BASE: ReglageCine = { chaud: 0.05, sat: 1.2, contraste: 1.08, bloom: 0.3, seuil: 2.0, vignette: 0.2, ao: 1.0 };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Coup de zoom : resserre le champ de `a` (fraction) à l'instant t0, retour en 0,3 s. */
function zp(T: number, t0: number, a = 0.1): number {
  const u = T - t0;
  if (u < 0 || u > 0.9) return 1;
  return 1 - a * Math.min(1, u / 0.045) * Math.exp(-u / 0.2);
}
/** État : caméra, étalonnage, éclair plein écran du flash. */
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, o: { titre?: number; compteur?: boolean; eclat?: number } = {}): EtatConte {
  const d = R(c);
  const k = eclair(d.e, c.T) * (o.eclat ?? 0.5);
  const e: EtatR = { cam, ciel: "#8CC8F2", cine: { ...BASE, ...cine }, titre: o.titre, compteur: o.compteur };
  if (k > 0.01) e.fx = { flash: ["#FFFFFF", Math.round(k * 50) / 50] };
  return e;
}
/** Tête (monde) d'un personnage. */
function tete(c: CtxGen, id: Role): V3 {
  const a = acteur(R(c), c.T, id);
  return centreTete(a.p, a.ry, a.pose, 1, a.rx ?? 0);
}
const pieds = (c: CtxGen, id: Role): V3 => acteur(R(c), c.T, id).p;
/** Gros plan : caméra placée depuis la tête dans la direction monde `az` (0 : côté route, +π/2 : côté +x), à `d`, hauteur relative `h`. */
function gros(c: CtxGen, id: Role, az: number, d: number, fov: number, o: { h?: number; sy?: number; sx?: number; zoom?: number; cine?: ReglageCine; fige?: V3 } = {}): EtatConte {
  const t = o.fige ?? tete(c, id);
  d *= 1.38;
  const pos: V3 = [t[0] + Math.sin(az) * d, t[1] + (o.h ?? 0.15), t[2] + Math.cos(az) * d];
  return S(c, viser(pos, t, fov * (o.zoom ?? 1), o.sx ?? 0.5, o.sy ?? 0.4), { focus: dist(pos, t), ouverture: 0.0006, flou: 0.005, ...o.cine });
}
/** Plan sur la façade du radar (afficheur, écran-visage) : caméra devant le boîtier. */
function surRadar(c: CtxGen, loc: V3, d: number, fov: number, o: { lat?: number; h?: number; sy?: number; zoom?: number } = {}): EtatConte {
  const cible = radarPt(loc);
  const pos = radarPt([loc[0] + (o.lat ?? -1.1), loc[1] + (o.h ?? 0), loc[2] + d]);
  return S(c, viser(pos, cible, fov * (o.zoom ?? 1), 0.5, o.sy ?? 0.42), { focus: dist(pos, cible), ouverture: 0.0004, flou: 0 }, { eclat: 0.32 });
}
/** Plan large / moyen : caméra en `pos`, visée `cible`. */
function large(c: CtxGen, pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; cine?: ReglageCine; titre?: number; compteur?: boolean; eclat?: number } = {}): EtatConte {
  return S(c, viser(pos, cible, fov, o.sx ?? 0.5, o.sy ?? 0.45), { focus: dist(pos, cible), ouverture: 0.0003, ...o.cine }, { titre: o.titre, compteur: o.compteur, eclat: o.eclat });
}

const E = (c: CtxGen) => R(c).e;

export const PLANS_RADAR = [
  // ================================================================ 1 — LE PREMIER FLASH
  P("s1p1", "FLASH ! Le livreur figé en plein pas, vu par le radar (accroche, titre)", 0, 0, (c) => {
    const k = lisse(c.p);
    const titre = 1 - k01(c.T, 2.55, 2.85);
    const pos = radarPt([mel(1.45, 1.6, k), 2.75, mel(0.3, 0.45, k)]);
    return large(c, pos, [L1[0] - 0.1, 1.8, L1[2]], 48 * zp(c.T, E(c).flash1, 0.06), { sx: 0.56, sy: 0.52, titre, compteur: false, eclat: 0.7, cine: { flou: 0 } });
  }),
  P("s1p2", "« HALTE ! » Le policier surgit, sifflet aux lèvres", 0, 5, (c) => gros(c, "policier", -0.55, 4.6, 34, { zoom: zp(c.T, E(c).halte, 0.12), sy: 0.44 })),
  P("s1p3", "L'afficheur : 14", 0, 9, (c) => surRadar(c, BOITE.afficheur, mel(3.6, 3.1, lisse(c.p)), 40, { h: 0.3, sy: 0.55, zoom: zp(c.T, E(c).quatorze, 0.1) })),
  P("s1p4", "« Sur un trottoir. » Les deux face à face", 0, 16, (c) => large(c, [mel(-2.5, -2.9, c.p), 2.5, 11.2], [-2.75, 1.7, 1.25], 40, { sy: 0.47 })),
  P("s1p5", "« Quoi ?! Je livre une pizza, moi ! »", 0, 19, (c) => gros(c, "livreur", 0.85, 4.4, 36, { zoom: zp(c.T, E(c).quoi, 0.1), sy: 0.38 })),
  P("s1p6", "« C'est une caméra cachée ? »", 0, 27, (c) => gros(c, "livreur", 0.35, mel(4.6, 4.2, lisse(c.p)), 36, { sy: 0.38 })),
  P("s1p7", "« Non. » Le radar crache le ticket", 0, 32, (c) => large(c, [mel(-4.6, -4.2, c.p), 2.6, 9.2], [-1.0, 2.0, 0.1], 40, { sy: 0.44 })),
  P("s1p8", "PAF : première amende sur le torse ; « Pour avoir marché ?! »", 0, 36, (c) => {
    const L = pieds(c, "livreur");
    const k = lisse(k01(c.T, E(c).colle1 + 0.35, E(c).colle1 + 1.1));
    const pos: V3 = [L[0] + mel(1.6, 2.2, k), mel(2.2, 2.5, k), L[2] + mel(8.6, 5.6, k)];
    const cible: V3 = [L[0] + mel(0.7, 0.35, k), mel(2.05, 2.2, k), L[2]];
    return large(c, pos, cible, 38 * zp(c.T, E(c).colle1, 0.12) * zp(c.T, E(c).marche1 + 0.35, 0.06), { sy: mel(0.44, 0.36, k) });
  }),
  P("s1p10", "« Pour avoir marché vite. »", 0, 42, (c) => gros(c, "policier", -0.6, mel(4.6, 4.2, lisse(c.p)), 34, { sy: 0.42 })),

  // ================================================================ 2 — LE RALENTI
  P("s2p1", "« D'accord… » Ralenti extrême ; un escargot le double", 1, 0, (c) => {
    const k = lisse(c.p);
    return large(c, [mel(-3.9, -2.5, k), 1.7, 9.6], [mel(-3.4, -2.5, k), 1.35, 1.4], 40, { sy: 0.52 });
  }),
  P("s2p2", "FLASH. L'afficheur : 2", 1, 5, (c) => surRadar(c, [0, 2.75, 0.4], 3.9, 42, { h: 0.2, sy: 0.48, zoom: zp(c.T, E(c).flash2, 0.1) })),
  P("s2p3", "« Marche suspecte au ralenti. »", 1, 6, (c) => large(c, [mel(-1.9, -2.3, lisse(c.p)), 2.5, 11.0], [-2.4, 1.85, 1.6], 40, { sy: 0.46 })),
  P("s2p4", "PAF : la deuxième, sur le sac", 1, 10, (c) => {
    const L = pieds(c, "livreur");
    return large(c, [L[0] - 4.4, 2.5, L[2] - 3.0], [L[0] - 0.2, 1.95, L[2] - 0.3], 40 * zp(c.T, E(c).colle2, 0.12), { sy: 0.44 });
  }),
  P("s2p5", "« J'étais à deux à l'heure ! »", 1, 12, (c) => gros(c, "livreur", -0.7, 4.5, 36, { zoom: zp(c.T, E(c).deux, 0.08), sy: 0.38 })),
  P("s2p6", "« Justement. Vous bouchez le trottoir. »", 1, 18, (c) => gros(c, "policier", -0.1, mel(4.7, 4.3, lisse(c.p)), 34, { sy: 0.42 })),
  P("s2p7", "L'escargot, furieux, le fixe", 1, 23, (c) => {
    const k = lisse(c.p);
    return large(c, [mel(-3.5, -3.3, k), 1.1, mel(5.6, 5.2, k)], [-1.95, 0.8, 2.2], mel(40, 35, k), { sy: 0.55, cine: { ouverture: 0.0012, flou: 0.006 } });
  }),

  // ================================================================ 3 — LE PINGOUIN
  P("s3p1", "« Petits pas… » Le pingouin, les pigeons s'écartent", 2, 0, (c) => {
    const k = lisse(c.p);
    return large(c, [mel(-2.4, -1.5, k), 1.7, 10.2], [mel(-2.1, -1.4, k), 1.3, 1.6], 42, { sy: 0.52 });
  }),
  P("s3p2", "« …je suis une plume… » : les petons", 2, 7, (c) => {
    const L = pieds(c, "livreur");
    return large(c, [L[0] + 3.8, 0.5, L[2] + 4.6], [L[0] + 0.3, 0.45, L[2] + 0.2], 38, { sy: 0.62 });
  }),
  P("s3p3", "FLASH : 5 ; les pigeons s'envolent", 2, 12, (c) => large(c, [1.8, 2.3, 11.6], [-0.8, 1.9, 0.6], 46 * zp(c.T, E(c).flash3, 0.08), { sy: 0.46, eclat: 0.6 })),
  P("s3p4", "« Démarche non homologuée. »", 2, 13, (c) => gros(c, "policier", -0.15, 4.5, 36, { sy: 0.42 })),
  P("s3p5", "PAF : la troisième, sur la casquette", 2, 16, (c) => gros(c, "livreur", 0.5, 4.3, 38, { h: 0.35, sy: 0.42, zoom: zp(c.T, E(c).colle3, 0.12) })),
  P("s3p6", "« Et vous faites peur aux pigeons. »", 2, 18, (c) => gros(c, "policier", -0.5, mel(4.6, 4.2, lisse(c.p)), 34, { sy: 0.42 })),

  // ================================================================ 4 — LA STATUE
  P("s4p1", "« Bon. Je bouge plus. »", 3, 0, (c) => gros(c, "livreur", 0.1, mel(4.8, 4.4, lisse(c.p)), 36, { sy: 0.38 })),
  P("s4p2", "« Comme une statue. » Un pigeon se pose sur sa tête", 3, 7, (c) => {
    const L = pieds(c, "livreur");
    return large(c, [L[0] + 0.3, 2.2, L[2] + 9.6], [L[0] + 0.2, 1.95, L[2]], 38, { sy: 0.47 });
  }),
  P("s4p3", "FLASH : 0", 3, 10, (c) => surRadar(c, [0, 2.75, 0.4], 3.7, 42, { lat: -0.7, h: 0.15, sy: 0.48, zoom: zp(c.T, E(c).flash4, 0.1) })),
  P("s4p4", "« Stationnement gênant » : il tourne autour, comme une voiture mal garée", 3, 11, (c) => {
    const k = lisse(c.p);
    return large(c, [mel(0.2, -2.8, k), 7.4, mel(8.6, 9.2, k)], [-1.3, 0.9, 1.3], 40, { sy: 0.47 });
  }),
  P("s4p5", "PAF : la quatrième, en travers du torse", 3, 15, (c) => gros(c, "livreur", -0.6, 4.6, 38, { h: 0.4, sy: 0.4, zoom: zp(c.T, E(c).colle4, 0.12) })),
  P("s4p6", "« Je suis garé, moi ?! Je suis un piéton ! »", 3, 17, (c) => gros(c, "livreur", -0.3, 4.9, 38, { sy: 0.4, zoom: zp(c.T, E(c).pieton, 0.08) })),

  // ================================================================ 5 — LE CRAQUAGE
  P("s5p1", "« Et une cinquième… » sortie du carnet", 4, 0, (c) => large(c, [-3.2, 2.5, 10.2], [-0.8, 1.9, 1.5], 40 * zp(c.T, E(c).colle5, 0.1), { sy: 0.45 })),
  P("s5p2", "« …pour regard insistant… » : il fixe le radar", 4, 3, (c) => gros(c, "livreur", 0.15, mel(4.3, 3.8, lisse(c.p)), 34, { sy: 0.4 })),
  P("s5p3", "Le radar, gêné, regarde ailleurs", 4, 6, (c) => surRadar(c, BOITE.ecran, 2.9, 34, { lat: -0.8, h: 0.1, sy: 0.36 })),
  P("s5p4", "« STOP ! » Il explose : il arrache tout", 4, 9, (c) => {
    const L = pieds(c, "livreur");
    const s = secousse(c.T, 0.05 * Math.max(0, 1 - (c.T - E(c).stop) / 0.5));
    return large(c, plus([L[0] + 0.3, 2.4, L[2] + 8.4], s), [L[0] + 0.1, 2.3, L[2]], 40 * zp(c.T, E(c).stop, 0.14), { sy: 0.44 });
  }),
  P("s5p5", "« Je refuse de payer pour avoir des jambes ! »", 4, 15, (c) => {
    const L = pieds(c, "livreur");
    return large(c, [L[0] + 1.4, 2.0, L[2] + 8.2], [L[0] + 0.2, 1.7, L[2]], 40 * zp(c.T, E(c).jambes, 0.08), { sy: 0.47 });
  }),
  P("s5p6", "« Gardez vos papiers ! »", 4, 24, (c) => large(c, [-3.0, 2.5, 10.6], [-0.85, 1.8, 1.5], 40, { sy: 0.46 })),
  P("s5p7", "« …moi je cours ! » Les jambes en moulinet, il file", 4, 27, (c) => {
    const k = k01(c.T, E(c).depart, E(c).depart + 0.6);
    const L = pieds(c, "livreur");
    const x = mel(L3[0], L[0], k * 0.6);
    return large(c, [x + 0.6, 1.5, 7.8], [x - 0.1, 1.2, L3[2]], 40, { sy: 0.54 });
  }),

  // ================================================================ 6 — LA POURSUITE
  P("s6p1", "« Arrêtez-vous ! » Coup de sifflet", 5, 0, (c) => gros(c, "policier", -0.9, 4.4, 36, { sy: 0.42, zoom: zp(c.T, E(c).arretez, 0.1) })),
  P("s6p2", "Travelling : il saute le banc", 5, 2, (c) => {
    const L = pieds(c, "livreur");
    return large(c, [L[0] - 1.2, 1.9, 10.4], [L[0] - 0.8, 1.4, 1.3], 44, { sy: 0.52 });
  }),
  P("s6p3", "« Jamais ! Ma pizza refroidit ! » Face caméra, les amendes le rattrapent", 5, 9, (c) => {
    const L = pieds(c, "livreur");
    const pos: V3 = [L[0] - 7.4, 2.2, 2.9];
    const cible: V3 = [L[0], 1.85, 1.35];
    return S(c, viser(pos, cible, 40, 0.5, 0.46), { focus: dist(pos, cible), ouverture: 0.0005, flou: 0.004 });
  }),
  P("s6p4", "FLASH ! de très loin, le radar vise le policier", 5, 15, (c) => {
    const p = pieds(c, "policier");
    return large(c, mel3(radarPt([0.95, 3.45, -0.3]), radarPt([1.0, 3.5, -0.4]), lisse(c.p)), [p[0], 1.7, p[2]], 24, { sx: 0.45, sy: 0.5, eclat: 0.45 });
  }),
  P("s6p5", "L'afficheur : 22", 5, 18, (c) => surRadar(c, BOITE.afficheur, mel(3.4, 2.9, lisse(c.p)), 40, { h: 0.3, sy: 0.55, zoom: zp(c.T, E(c).vingt, 0.12) })),
  P("s6p6", "« …Moi ? »", 5, 20, (c) => gros(c, "policier", 1.45, 4.0, 34, { sy: 0.42, zoom: zp(c.T, E(c).moi, 0.1) })),

  // ================================================================ 7 — LE RETOURNEMENT
  P("s7p1", "Le radar parle : « Agent municipal. »", 6, 0, (c) => surRadar(c, [0, 2.62, 0.4], mel(3.8, 3.3, lisse(c.p)), 40, { lat: -0.9, h: 0.1, sy: 0.4 })),
  P("s7p2", "Il revient en courant ; le ticket pend", 6, 2, (c) => {
    const p = pieds(c, "policier");
    return large(c, [1.6, 2.3, 6.4], [mel(p[0], -0.4, 0.35), 1.8, mel(p[2], 0.5, 0.35)], 44, { sy: 0.46 });
  }),
  P("s7p3", "« Amende. » Le ticket, et lui derrière", 6, 7, (c) => {
    const f = radarPt([BOITE.fente[0], 1.95, BOITE.fente[2]]);
    const pos = radarPt([2.4, 2.4, 6.0]);
    const vise = radarPt([-0.2, 2.0, 0.7]);
    return S(c, viser(pos, vise, 36 * zp(c.T, E(c).amende6, 0.08), 0.5, 0.42), { focus: dist(pos, f), ouverture: 0.0005, flou: 0.004 });
  }),
  P("s7p4", "« Toi, tu ne me flashes pas. » Boulette", 6, 10, (c) => gros(c, "policier", 1.05, 4.5, 36, { sy: 0.42 })),
  P("s7p5", "Contravention pour délation de collègue, collée sur l'écran", 6, 16, (c) => large(c, radarPt([1.5, 2.7, 5.4]), radarPt([-0.3, 2.35, 0.6]), 42 * zp(c.T, E(c).colle7, 0.1), { sy: 0.44, compteur: true })),
  P("s7p6", "FLASH en pleine figure ; la huitième sur sa casquette", 6, 21, (c) => gros(c, "policier", 0.05, 4.1, 36, { sy: 0.44, zoom: zp(c.T, E(c).flash6, 0.14), cine: { flou: 0.003 } })),
  P("s7p7", "« Amende. »", 6, 25, (c) => gros(c, "policier", -0.25, 4.7, 36, { sy: 0.42 })),
  P("s7p8", "« …Je vais demander ma mutation. » La feuille tombe", 6, 26, (c) => {
    const g = G0;
    const k = lisse(c.p);
    return large(c, [g[0] - 0.4, mel(2.6, 2.4, k), g[2] + mel(10.6, 9.6, k)], [g[0] + 0.3, 1.8, g[2]], 38, { sy: 0.46 });
  }),
  P("s7p9", "« Dans un bureau. Assis. »", 6, 31, (c) => gros(c, "policier", 0.1, mel(4.4, 4.0, lisse(c.p)), 34, { sy: 0.42 })),

  // ================================================================ 8 — LA PIZZA
  P("s8p1", "« Finalement, la pizza, je la mange ici. »", 7, 0, (c) => {
    const k = lisse(c.p);
    return large(c, [ASSIS2[0] + mel(2.4, 1.8, k), 2.5, ASSIS2[2] + mel(10.4, 9.2, k)], [ASSIS2[0] + 0.1, 1.4, ASSIS2[2]], 40, { sy: 0.47 });
  }),
  P("s8p2", "« Et toi, tu aurais tenu combien d'amendes ? »", 7, 7, (c) => {
    const k = lisse(borne(c.t / 1.6));
    const a = acteur(R(c), c.T, "livreur");
    const t = centreTete(a.p, a.ry, a.pose, 1, a.rx ?? 0);
    const pos: V3 = [t[0] + 0.15, t[1] + 0.1, t[2] + mel(7.4, 6.4, k)];
    return S(c, viser(pos, [t[0], t[1] - 0.35, t[2]], 38, 0.5, 0.4), { focus: dist(pos, t), ouverture: 0.0006, flou: 0.004 });
  }),
];
void L1;
void L2;
void P1;
void RADAR;
