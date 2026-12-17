/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — découpage. Chaque plan démarre sur un MOT de la voix
 * ([scène, mot], indices des mots du récit) : aucun temps fixe.
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (parking, rayons, rangée de caisses, colline) et MOYENS (personnages EN PIED) ;
 * trois gros plans (la plaque « 7 », le visage de « ce bébé, c'était moi », les deux mains sur la poignée), soit moins d'un plan sur six.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 * Le souvenir (S7) est étalonné sépia (saturation basse, chaud, voile ambré).
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { C_, acteur, caddie7, lieu, type Lieu } from "./histoire";
import { K } from "./monde";

const BASES: Record<Lieu, ReglageCine> = {
  parking: { chaud: 0.1, sat: 1.0, contraste: 1.05, bloom: 0.28, seuil: 1.5, vignette: 0.3, ao: 1.0, grain: 0.02, lumieres: [1.03, 1.0, 0.96] },
  colline: { chaud: 0.12, sat: 1.0, contraste: 1.05, bloom: 0.28, seuil: 1.5, vignette: 0.3, ao: 1.0, grain: 0.02, lumieres: [1.03, 1.0, 0.96] },
  magJour: { chaud: 0.04, sat: 1.0, contraste: 1.06, bloom: 0.28, seuil: 1.5, vignette: 0.3, ao: 1.0, expo: 0.92, grain: 0.02 },
  rueSoir: { chaud: 0.25, sat: 0.98, contraste: 1.08, bloom: 0.4, seuil: 1.2, vignette: 0.4, ao: 1.0, grain: 0.025, ombres: [0.92, 0.92, 1.08], lumieres: [1.08, 0.98, 0.9] },
  rueNuit: { chaud: -0.12, sat: 0.95, contraste: 1.1, bloom: 0.55, seuil: 1.1, vignette: 0.45, ao: 1.0, expo: 1.3, grain: 0.03, ombres: [0.86, 0.94, 1.16] },
  matin: { chaud: 0.25, sat: 1.02, contraste: 1.04, bloom: 0.42, seuil: 1.25, vignette: 0.32, ao: 1.0, grain: 0.02, lumieres: [1.08, 1.0, 0.92] },
  magSoir: { chaud: -0.04, sat: 0.95, contraste: 1.1, bloom: 0.55, seuil: 1.1, vignette: 0.45, ao: 1.0, expo: 1.05, grain: 0.03, ombres: [0.88, 0.94, 1.12], lumieres: [1.1, 1.0, 0.9] },
  flash: { chaud: 0.6, sat: 0.3, contraste: 0.98, bloom: 0.42, seuil: 1.2, vignette: 0.5, ao: 1.0, grain: 0.05 },
  annees: { chaud: 0.15, sat: 0.95, contraste: 1.06, bloom: 0.45, seuil: 1.2, vignette: 0.42, ao: 1.0, expo: 1.1, grain: 0.03, lumieres: [1.08, 1.0, 0.92] },
};
const BRUME: Record<Lieu, [string, number, number]> = {
  parking: ["#C8D2DC", 60, 420],
  colline: ["#C8D2DC", 80, 460],
  magJour: ["#D8D6D0", 30, 110],
  rueSoir: ["#6A5A70", 40, 200],
  rueNuit: ["#101420", 25, 150],
  matin: ["#E8D0B8", 50, 350],
  magSoir: ["#141822", 16, 70],
  flash: ["#E8DCC4", 40, 300],
  annees: ["#3A3630", 18, 80],
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const xK = (v: V3): V3 => [v[0] * K, v[1] * K, v[2] * K];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** État d'un plan : étalonnage du lieu, brouillard. Les plans sont écrits en unités du monde ; la caméra est rendue ×K (voir monde.ts). */
function S(c: CtxGen, cam0: Cam, cine: ReglageCine = {}): EtatConte {
  const l = lieu(C_(c), c.T);
  const b = BRUME[l];
  const cam: Cam = { pos: xK(cam0.pos as V3), look: xK(cam0.look as V3), fov: cam0.fov };
  const fx: FxConte | undefined = l === "flash" ? { teinte: ["#C89A5A", 0.48], vignette: 0.2 } : undefined;
  return {
    cam,
    ciel: b[0],
    brouillard: [b[0], b[1] * K, b[2] * K],
    fx,
    cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: 0.00028, flou: 0.0036, ...BASES[l], ...cine, ...(cine.focus !== undefined ? { focus: cine.focus * K } : {}) },
  };
}
/** Plan fixe ou travelling lent entre deux positions (et deux visées). */
function L(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, k = lisse(c.p)): EtatConte {
  return S(c, viser(mel3(a, b, k), mel3(ca, cb, k), fov, 0.5, sy), cine);
}
/** Position (pieds) d'un acteur à l'instant du plan. */
function pa(c: CtxGen, id: string, repli: V3 = [0, 0, 0]): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? a.p : repli;
}
/** Cadre « en pied » : caméra en `pos` (fixe ou glissant de a à b), le point `sol` posé à y = `pieds` de l'écran (≤ 0,65 : au-dessus des sous-titres). */
function pied(c: CtxGen, a: V3, b: V3, sol: V3, fov: number, pieds = 0.62, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sol, fov, sx, pieds), { focus: dist(pos, [sol[0], sol[1] + 1.4, sol[2]]), ...cine });
}
/** Caméra fixe (ou glissante) qui suit un sujet mobile (point du monde) placé en (sx, sy). */
function suit(c: CtxGen, a: V3, b: V3, sujet: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ...cine });
}
/** Le caddie 7 à l'instant du plan (repli : sa place à la caisse 7). */
function c7(c: CtxGen): { p: V3; ry: number } {
  const k = caddie7(C_(c), c.T);
  return k ? { p: k.p, ry: k.ry } : { p: [20.4, 0, -5.9], ry: 0 };
}

export const PLANS_SUPERMARCHE = [
  // ================================================================ S1 — La règle
  P("s1p1", "Le parking du MARCHÉ DU PONT ; un caddie roule tout seul entre les voitures", 0, 0, (c) => L(c, [9.0, 2.3, 29.0], [7.6, 2.2, 26.6], [1.0, 1.8, 9.0], [0.0, 1.7, 8.6], 46, 0.48)),
  P("s1p2", "Le caddie revient cogner les talons du client qui charge son coffre", 0, 6, (c) => pied(c, [5.0, 2.2, 16.6], [4.6, 2.1, 16.0], [-1.6, 0, 12.7], 44, 0.62, 0.5)),
  P("s1p3", "Le panneau de la règle, près de l'entrée", 0, 11, (c) => L(c, [-5.2, 2.5, 13.8], [-6.4, 2.3, 11.9], [-7.6, 1.9, 2.2], [-7.6, 1.9, 2.2], 44, 0.42, { flou: 0 })),
  // ================================================================ S2 — Tout le monde le sait
  P("s2p1", "Les clients rangent leur caddie dans l'abri, le vigile regarde", 1, 0, (c) => L(c, [-7.0, 3.2, 29.0], [-5.6, 3.0, 27.6], [3.5, 0.8, 18.0], [4.0, 0.8, 18.0], 46, 0.5)),
  P("s2p2", "Au crépuscule, le voisin rentre chez lui ; un caddie le suit", 1, 7, (c) => {
    const v = pa(c, "voisin", [140, 0, -5]);
    const sol: V3 = [v[0] - 1.5, 0, -5.0];
    return pied(c, add(sol, [9.6, 2.6, 5.0]), add(sol, [9.2, 2.6, 4.8]), sol, 44, 0.6, 0.5);
  }),
  P("s2p3", "La nuit, le caddie cogne contre sa porte ; le voisin ouvre, en peignoir", 1, 16, (c) => pied(c, [154.8, 2.3, 1.8], [154.3, 2.3, 1.3], [150.1, 0, -5.9], 44, 0.6, 0.5)),
  // ================================================================ S3 — Le caddie n°7
  P("s3p1", "Dans un rayon, le narrateur fait ses courses ; le caddie le suit", 2, 0, (c) => {
    const n = pa(c, "nar", [-5.75, 0, -15]);
    return pied(c, [n[0] + 0.7, 2.5, n[2] - 8.6], [n[0] + 0.7, 2.5, n[2] - 8.6], [n[0] + 0.25, 0, n[2] + 0.9], 44, 0.6, 0.5);
  }),
  P("s3p2", "Un vieux caddie rouillé, de trois quarts", 2, 7, (c) => {
    const k = c7(c);
    return pied(c, [k.p[0] + 0.9, 2.4, k.p[2] + 6.2], [k.p[0] + 0.9, 2.4, k.p[2] + 5.8], [k.p[0] - 0.2, 0, k.p[2] - 1.6], 44, 0.62, 0.5);
  }),
  P("s3p3", "GROS : la plaque « 7 » au-dessus de la poignée", 2, 11, (c) => {
    const k = c7(c);
    const s = Math.sin(k.ry);
    const co = Math.cos(k.ry);
    const pl: V3 = [k.p[0] - 0.6 * s, 1.27, k.p[2] - 0.6 * co];
    const cam: V3 = [pl[0] - 1.75 * s + 0.35 * co, 1.45, pl[2] - 1.75 * co - 0.35 * s];
    return S(c, viser(cam, pl, 40, 0.5, 0.42), { flou: 0, focus: 1.8 });
  }),
  P("s3p4", "Il se retourne, le caddie s'arrête net ; il hausse les épaules", 2, 13, (c) => pied(c, [-3.9, 2.4, -31.0], [-4.1, 2.4, -30.4], [-5.5, 0, -22.0], 44, 0.6, 0.5)),
  // ================================================================ S4 — S'en débarrasser
  P("s4p1", "Il pousse le caddie jusqu'à l'abri", 3, 0, (c) => {
    const n = pa(c, "nar", [0, 0, 14]);
    return pied(c, [1.2, 2.6, 26.0], [2.4, 2.6, 25.4], [n[0] + 0.5, 0, n[2] + 0.3], 44, 0.6, 0.5);
  }),
  P("s4p2", "Il l'enchaîne, cadenas", 3, 8, (c) => pied(c, [0.6, 2.2, 11.0], [0.8, 2.2, 11.3], [4.4, 0, 15.4], 42, 0.6, 0.4)),
  P("s4p3", "En haut de la colline, il le pousse dans la descente", 3, 13, (c) => pied(c, [-21.4, 17.6, 101.4], [-21.6, 17.9, 102.0], [-23.9, 13.3, 93.4], 46, 0.62, 0.42)),
  P("s4p4", "Il l'enferme dans la chambre froide", 3, 21, (c) => pied(c, [12.4, 2.8, -25.0], [12.2, 2.8, -25.6], [10.4, 0, -35.6], 44, 0.6, 0.5)),
  P("s4p5", "Chaque matin, derrière les portes automatiques, le caddie l'attend", 3, 26, (c) => pied(c, [-14.6, 2.3, -5.8], [-14.5, 2.3, -5.4], [-13.4, 0, 1.0], 44, 0.6, 0.5)),
  // ================================================================ S5 — Le soir où il l'a poussé
  P("s5p1", "Il marche plus vite ; le caddie lui cogne les talons", 4, 0, (c) => {
    const n = pa(c, "nar", [0.5, 0, -28]);
    return pied(c, [n[0] + 1.4, 2.5, n[2] + 7.6], [n[0] + 1.4, 2.5, n[2] + 7.6], [n[0] - 0.3, 0, n[2] - 1.2], 44, 0.6, 0.5);
  }),
  P("s5p2", "Un soir, dans le magasin à moitié éteint, le caddie le pousse", 4, 9, (c) => {
    const n = pa(c, "nar", [4, 0, -13.4]);
    return suit(c, [-5.0, 3.4, -11.7], [-4.4, 3.3, -11.8], [n[0], 1.0, n[2]], 46, 0.5, 0.5);
  }),
  P("s5p3", "De rayon en rayon, jusqu'à la caisse 7", 4, 19, (c) => {
    const n = pa(c, "nar", [18, 0, -10]);
    return suit(c, [12.0, 4.4, -1.4], [12.4, 4.2, -1.8], [n[0], 1.0, n[2]], 46, 0.52, 0.5);
  }),
  P("s5p4", "La rangée de caisses éteintes ; seule la 7 est allumée", 4, 27, (c) => L(c, [-7.0, 3.0, -4.2], [-5.0, 2.9, -4.6], [19.5, 1.2, -7.5], [19.5, 1.2, -7.5], 42, 0.5)),
  // ================================================================ S6 — La caissière
  P("s6p1", "Une vieille caissière sous la lampe ; elle lève les yeux", 5, 0, (c) => pied(c, [6.0, 2.9, -5.0], [6.4, 2.9, -5.1], [19.0, 0, -6.55], 40, 0.62, 0.5)),
  P("s6p2", "Elle se lève, pose la main sur la poignée", 5, 10, (c) => pied(c, [18.8, 2.6, -0.6], [18.95, 2.6, -0.9], [19.55, 0, -7.0], 46, 0.6, 0.5)),
  P("s6p3", "« C'est le caddie où je t'ai laissé »", 5, 22, (c) => pied(c, [11.0, 2.6, -5.5], [11.3, 2.6, -5.6], [20.1, 0, -5.75], 42, 0.64, 0.5)),
  // ================================================================ S7 — Le souvenir (sépia)
  P("s7p1", "Il y a vingt-cinq ans, une jeune mère arrive devant l'entrée, un bébé dans les bras", 6, 0, (c) => L(c, [-1.0, 2.8, 15.5], [-2.2, 2.6, 13.8], [-9.6, 1.4, 3.6], [-10.0, 1.2, 3.0], 46, 0.5)),
  P("s7p2", "Elle dépose le bébé dans le caddie 7, l'embrasse", 6, 13, (c) => pied(c, [-13.6, 2.3, 7.4], [-13.4, 2.3, 7.0], [-10.3, 0, 2.1], 44, 0.62, 0.5)),
  P("s7p3", "Elle s'en va en se retournant ; le bébé reste dans le caddie", 6, 20, (c) => {
    const m = pa(c, "mere", [-7, 0, 8]);
    return pied(c, [-13.9, 2.7, -1.8], [-13.9, 2.7, -1.9], [mel(-10.4, m[0], 0.75), 0, mel(3.4, m[2], 0.75)], 44, 0.62, 0.5);
  }),
  P("s7p4", "GROS : son visage — ce bébé, c'était moi", 6, 28, (c) => {
    const n = acteur(C_(c), c.T, "nar");
    const p = n?.p ?? [20.4, 0, -4.65];
    const ry = (n?.ry ?? Math.PI) + 1.0;
    const r = mel(2.6, 2.4, lisse(c.p));
    return S(c, viser([p[0] + Math.sin(ry) * r, 1.72, p[2] + Math.cos(ry) * r], [p[0], 1.62, p[2]], 40, 0.5, 0.4), { ouverture: 0.0005 });
  }),
  // ================================================================ S8 — Elle l'a attendu
  P("s8p1", "Il fait le tour du caddie, vient à côté d'elle", 7, 0, (c) => pied(c, [14.4, 2.5, -1.4], [14.8, 2.5, -1.8], [20.2, 0, -6.2], 44, 0.62, 0.5)),
  P("s8p2", "Le caddie entre eux deux, la plaque 7", 7, 8, (c) => pied(c, [18.8, 2.2, -0.8], [19.0, 2.2, -1.0], [20.3, 0, -6.4], 46, 0.62, 0.5)),
  P("s8p3", "Les années : l'hiver, elle regarde l'entrée", 7, 15, (c) => pied(c, [14.6, 2.3, -3.0], [14.8, 2.3, -3.2], [18.3, 0, -8.0], 42, 0.62, 0.5)),
  P("s8p4", "Le printemps, cheveux poivre et sel", 7, 20, (c) => pied(c, [14.7, 2.3, -3.1], [14.9, 2.3, -3.3], [18.3, 0, -8.0], 42, 0.62, 0.5)),
  P("s8p5", "L'automne, cheveux gris : elle regarde toujours l'entrée", 7, 25, (c) => pied(c, [14.8, 2.3, -3.2], [15.0, 2.3, -3.4], [18.3, 0, -8.0], 42, 0.62, 0.5)),
  // ================================================================ S9 — Le caddie s'arrête
  P("s9p1", "GROS : sa main à côté de la sienne sur la poignée", 8, 0, (c) => L(c, [20.35, 2.15, -5.15], [20.38, 2.1, -5.25], [20.4, 1.08, -6.45], [20.4, 1.08, -6.45], 40, 0.55, { ouverture: 0.0004 })),
  P("s9p2", "Tous les deux derrière le caddie", 8, 9, (c) => pied(c, [20.3, 2.4, -0.7], [20.3, 2.4, -0.9], [20.4, 0, -6.4], 48, 0.64, 0.5)),
  P("s9p3", "Pour la première fois, le caddie s'arrête", 8, 14, (c) => pied(c, [15.4, 2.0, -0.9], [15.6, 2.0, -1.1], [20.3, 0, -6.2], 44, 0.64, 0.5)),
  P("s9p4", "Final : la caisse 7 allumée dans le magasin sombre", 8, 23, (c) => {
    const k = lisse(c.p);
    return S(c, viser(mel3([16.0, 2.3, -2.0], [3.0, 5.4, -1.2], k), [20.0, 1.0, -6.4], mel(44, 48, k), 0.5, 0.5));
  }),
];
