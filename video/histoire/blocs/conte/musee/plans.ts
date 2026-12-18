/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — découpage. Chaque plan démarre sur un MOT de la voix
 * ([scène, mot], indices des mots du récit) : aucun temps fixe.
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la grande salle des cœurs, le hall, la galerie, le couloir) et MOYENS (personnages EN PIED) ;
 * trois gros plans (l'étiquette « 214 — THÉO, 8 ANS », la cicatrice, le visage de « Moi. »), soit moins d'un plan sur six.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 * Le souvenir (S7) est étalonné sépia (saturation basse, chaud, voile ambré) ; l'alarme teinte l'image de rouge par éclats.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { C_, acteur, alarme, gyro, lieu, poitrine, type Lieu } from "./histoire";
import { GARDE_P, K, NAR_ARRET, V214, SOCLE } from "./monde";

const NUIT: ReglageCine = { chaud: -0.06, sat: 1.05, contraste: 1.1, bloom: 0.7, seuil: 0.95, vignette: 0.45, ao: 1.0, expo: 1.25, grain: 0.03, ombres: [0.88, 0.92, 1.14] };
const SEPIA: ReglageCine = { chaud: 0.6, sat: 0.3, contraste: 0.98, bloom: 0.42, seuil: 1.2, vignette: 0.5, ao: 1.0, grain: 0.05 };
const BASES: Record<Lieu, ReglageCine> = {
  salleJour: { chaud: 0.04, sat: 1.05, contraste: 1.08, bloom: 0.6, seuil: 1.0, vignette: 0.4, ao: 1.0, expo: 1.1, grain: 0.025 },
  hall: { chaud: 0.08, sat: 1.0, contraste: 1.05, bloom: 0.3, seuil: 1.4, vignette: 0.3, ao: 1.0, grain: 0.02, lumieres: [1.03, 1.0, 0.96] },
  galerie: { chaud: -0.1, sat: 0.95, contraste: 1.1, bloom: 0.55, seuil: 1.1, vignette: 0.45, ao: 1.0, expo: 1.3, grain: 0.03, ombres: [0.86, 0.94, 1.16] },
  salleNuit: NUIT,
  annees: { ...NUIT, sat: 0.92 },
  facade: SEPIA,
  hopital: SEPIA,
};
const BRUME: Record<Lieu, [string, number, number]> = {
  salleJour: ["#160A10", 30, 120],
  hall: ["#E2DCD2", 40, 160],
  galerie: ["#0C0E18", 14, 60],
  salleNuit: ["#0A0810", 28, 110],
  annees: ["#0A0A12", 28, 110],
  facade: ["#E8DCC4", 40, 300],
  hopital: ["#E8DCC4", 30, 120],
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const xK = (v: V3): V3 => [v[0] * K, v[1] * K, v[2] * K];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** État d'un plan : étalonnage du lieu, brouillard, voile (sépia, alarme). Les plans sont écrits en unités du monde ; la caméra est rendue ×K. */
function S(c: CtxGen, cam0: Cam, cine: ReglageCine = {}): EtatConte {
  const d = C_(c);
  const l = lieu(d, c.T);
  const b = BRUME[l];
  const cam: Cam = { pos: xK(cam0.pos as V3), look: xK(cam0.look as V3), fov: cam0.fov };
  const a = alarme(d, c.T);
  let fx: FxConte | undefined;
  if (l === "facade" || l === "hopital") fx = { teinte: ["#C89A5A", 0.48], vignette: 0.2 };
  else if (a > 0.02) fx = { flash: ["#FF1A1A", Math.round(0.12 * a * gyro(c.T) * 100) / 100] };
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
  return S(c, viser(mel3(a, b, k), mel3(ca, cb, k), fov, 0.5, sy), { focus: dist(mel3(a, b, k), mel3(ca, cb, k)), ...cine });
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
/** Caméra fixe (ou glissante) qui vise un point (sujet) placé en (sx, sy). */
function suit(c: CtxGen, a: V3, b: V3, sujet: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ...cine });
}
const MILIEU = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
/** Étiquette de la 214 (centre, monde). */
const ETIQ: V3 = [V214[0], 0.62, V214[2] + SOCLE.l / 2 + 0.06];

export const PLANS_MUSEE = [
  // ================================================================ S1 — La règle
  P("s1p1", "La grande salle : des milliers de cœurs rouges qui battent dans leurs vitrines ; un visiteur lève les yeux", 0, 0, (c) =>
    pied(c, [1.2, 1.0, -9.5], [1.0, 1.2, -11.0], [-1.6, 0, -20.5], 50, 0.64, 0.4),
  ),
  P("s1p2", "Le hall du musée : le panneau « DEUX CŒURS IDENTIQUES : INTERDIT »", 0, 12, (c) =>
    L(c, [-2.05, 1.95, 16.9], [-2.4, 1.9, 16.2], [-3.4, 1.85, 12.2], [-3.4, 1.85, 12.2], 44, 0.42, { flou: 0 }),
  ),
  // ================================================================ S2 — La borne
  P("s2p1", "Une visiteuse pose la main sur la plaque de verre de la borne", 1, 0, (c) => pied(c, [-2.0, 2.4, 15.6], [-1.7, 2.3, 14.8], [0.1, 0, 9.1], 44, 0.62, 0.5)),
  P("s2p2", "Une lumière rouge s'échappe de la borne et file vers la grande salle", 1, 11, (c) => pied(c, [1.6, 3.4, 17.0], [1.2, 3.2, 15.8], [0.0, 0, 9.35], 46, 0.66, 0.5)),
  P("s2p3", "Dans la salle, la lumière se pose dans une vitrine du balcon, au milieu des milliers d'autres", 1, 17, (c) => {
    const cible: V3 = [-15.4, 7.6, -17.6];
    return suit(c, [11.0, 8.2, -8.4], [10.4, 8.6, -9.6], cible, 50, 0.45, 0.42);
  }),
  // ================================================================ S3 — L'alarme
  P("s3p1", "Le narrateur s'avance à la borne et pose la main", 2, 0, (c) => pied(c, [-6.2, 2.4, 5.6], [-5.9, 2.4, 6.0], [-0.4, 0, 9.6], 44, 0.62, 0.5)),
  P("s3p2", "Toutes les alarmes hurlent : gyrophares, écran « ALERTE : CŒUR EN DOUBLE », les gardiens accourent", 2, 9, (c) =>
    suit(c, [-4.0, 3.0, 17.6], [-3.4, 3.0, 16.8], [1.0, 1.2, 8.6], 48, 0.5, 0.5, { flou: 0 }),
  ),
  P("s3p3", "Dans la salle, une seule vitrine s'allume sous un cône de lumière : la 214", 2, 16, (c) => L(c, [-0.8, 3.0, -22.0], [-0.8, 2.8, -24.0], [0.8, 1.4, -40], [0.8, 1.4, -40], 44, 0.5)),
  P("s3p4", "La vitrine 214 sur son socle, le cœur bat plus fort que les autres", 2, 19, (c) => L(c, [-3.4, 2.1, -35.4], [-3.1, 2.0, -35.8], [0.3, 1.3, -40], [0.3, 1.3, -40], 42, 0.45)),
  P("s3p5", "GROS : l'étiquette « 214 — THÉO, 8 ANS », le cœur au-dessus", 2, 27, (c) => {
    const n: V3 = [0, 0.247, 0.969];
    const d0 = 3.3;
    const d1 = 2.95;
    const k = lisse(c.p);
    const dd = d0 + (d1 - d0) * k;
    const cam: V3 = [ETIQ[0] + 0.12, ETIQ[1] + n[1] * dd, ETIQ[2] + n[2] * dd];
    return S(c, viser(cam, ETIQ, 40, 0.5, 0.58), { flou: 0, focus: dd });
  }),
  // ================================================================ S4 — On m'a interdit l'entrée ; la nuit
  P("s4p1", "Deux gardiens raccompagnent le narrateur vers la sortie du hall", 3, 0, (c) => {
    const n = pa(c, "nar", [0, 0, 11]);
    return pied(c, [-1.4, 2.4, 19.6], [-1.3, 2.4, 19.4], [n[0], 0, n[2]], 48, 0.64, 0.5);
  }),
  P("s4p2", "La nuit, la porte de service de la galerie s'ouvre : il entre, une torche à la main", 3, 5, (c) => {
    const n = pa(c, "nar", [-22.2, 0, 12.5]);
    return pied(c, [-21.0, 2.3, 2.4], [-21.2, 2.3, 3.0], [n[0], 0, n[2]], 46, 0.62, 0.5);
  }),
  P("s4p3", "Il remonte l'allée de la salle obscure, vers la 214 dans son cône de lumière", 3, 10, (c) => {
    const n = pa(c, "nar", [0.5, 0, -26]);
    return pied(c, [n[0] + 1.4, 2.2, n[2] + 8.6], [n[0] + 1.4, 2.2, n[2] + 8.6], [n[0], 0, n[2]], 46, 0.64, 0.45);
  }),
  P("s4p4", "Derrière la vitrine : la 214 bat fort ; plus loin, la torche approche ; une silhouette sombre devant le verre", 3, 15, (c) =>
    L(c, [0.9, 3.4, -47.0], [0.7, 3.2, -46.4], [0.3, 1.3, -37.0], [0.3, 1.3, -37.0], 46, 0.5),
  ),
  P("s4p5", "Toutes les lumières de la salle se mettent à battre avec elle : une vague rouge", 3, 19, (c) =>
    L(c, [0.5, 1.3, -14.0], [0.5, 3.0, -17.0], [0, 6.0, -50], [0, 6.0, -50], 50, 0.5),
  ),
  // ================================================================ S5 — La gardienne
  P("s5p1", "Clic : une torche s'allume. Devant la vitrine, une gardienne de nuit", 4, 0, (c) => pied(c, [3.6, 2.6, -22.5], [3.4, 2.6, -23.0], [0.3, 0, -35.2], 46, 0.62, 0.5)),
  P("s5p2", "La gardienne de nuit, la main sur le verre de la 214", 4, 7, (c) => pied(c, [-5.2, 2.2, -45.8], [-4.9, 2.2, -45.4], [0.08, 0, -38.95], 44, 0.62, 0.5)),
  P("s5p3", "Sa main posée sur le verre ; le cœur bat contre sa paume", 4, 15, (c) => pied(c, [3.0, 2.0, -44.6], [2.7, 1.95, -44.1], [0.08, 0, -38.95], 44, 0.64, 0.5)),
  // ================================================================ S6 — La cicatrice
  P("s6p1", "Elle se retourne vers lui", 5, 0, (c) => pied(c, [-9.5, 2.4, -37.5], [-9.3, 2.4, -37.6], [0.3, 0, -37.8], 44, 0.62, 0.5)),
  P("s6p2", "GROS : la cicatrice sur sa poitrine", 5, 7, (c) => {
    const n = acteur(C_(c), c.T, "nar");
    const p: V3 = n ? poitrine(n) : [0.55, 1.4, -36.85];
    const cam: V3 = [p[0] - 0.1, p[1] + 0.05, p[2] - 1.4 - 0.08 * lisse(c.p)];
    return S(c, viser(cam, [p[0], p[1] - 0.04, p[2]], 40, 0.5, 0.42), { focus: 1.45, flou: 0.002 });
  }),
  P("s6p3", "Il pose la main sur sa cicatrice ; elle le regarde", 5, 11, (c) => pied(c, [-6.4, 2.2, -42.6], [-6.2, 2.2, -42.3], [0.3, 0, -37.8], 44, 0.62, 0.5)),
  P("s6p4", "Elle se met à pleurer, les mains sur la bouche", 5, 19, (c) => suit(c, [-1.0, 2.0, -34.9], [-0.95, 1.98, -35.2], [GARDE_P[0], 1.55, GARDE_P[2]], 42, 0.4, 0.5)),
  // ================================================================ S7 — Le souvenir (sépia)
  P("s7p1", "Souvenir : une jeune mère et son fils à casquette jaune, main dans la main, devant le musée", 6, 0, (c) => {
    const m = pa(c, "mere", [-4, 0, 27]);
    return suit(c, [-3.0, 2.4, 36.5], [-1.6, 2.4, 36.5], [m[0] + 0.4, 0, 26.6], 46, 0.62, 0.5);
  }),
  P("s7p2", "Un couloir d'hôpital : la mère seule sur un banc, la casquette jaune dans les mains", 6, 4, (c) => pied(c, [200.5, 2.2, 1.9], [200.0, 2.2, 1.8], [195.0, 0, -2.0], 44, 0.62, 0.5)),
  P("s7p3", "Une infirmière devant elle ; elle dit oui", 6, 9, (c) => pied(c, [189.4, 1.9, -0.4], [189.7, 1.9, -0.45], [195.2, 0, -1.6], 44, 0.62, 0.5)),
  P("s7p4", "Théo, en lumière dorée ; son cœur s'en va", 6, 16, (c) => pied(c, [195.6, 1.5, 0.9], [195.1, 1.5, 0.8], [190.5, 0, 0], 44, 0.62, 0.5)),
  P("s7p5", "La lumière dorée se pose sur un bébé dans sa couveuse", 6, 23, (c) => L(c, [214.6, 2.5, 1.6], [214.8, 2.4, 1.4], [216.5, 0.95, 0], [216.5, 0.95, 0], 42, 0.5)),
  P("s7p6", "GROS : son visage — « Moi. »", 6, 27, (c) => {
    const n = pa(c, "nar", NAR_ARRET);
    const tete: V3 = [n[0], 1.55, n[2]];
    const cam: V3 = add(tete, [-1.2, 0.0, -2.1 + 0.15 * lisse(c.p)]);
    return S(c, viser(cam, tete, 38, 0.5, 0.42), { focus: 1.75, flou: 0.002 });
  }),
  // ================================================================ S8 — Les années
  P("s8p1", "Il y a longtemps : l'hiver, la neige dans les rayons de lune ; elle, la main sur le verre", 7, 5, (c) => suit(c, [-6.0, 4.5, -30.5], [-5.6, 4.4, -31.0], [0, 0.8, -39.5], 46, 0.6)),
  P("s8p2", "Puis la pluie sur la verrière ; elle revient, chaque soir", 7, 10, (c) => suit(c, [6.0, 3.0, -33.0], [5.7, 3.0, -33.4], [0, 0.8, -39.5], 46, 0.6)),
  P("s8p3", "Aujourd'hui, cheveux gris, elle lève les yeux vers le gyrophare éteint", 7, 14, (c) => suit(c, [-5.5, 1.2, -41.2], [-5.3, 1.25, -41.0], [GARDE_P[0], 1.2, GARDE_P[2]], 44, 0.45, 0.5)),
  // ================================================================ S9 — Il entend son fils
  P("s9p1", "Elle pose la main sur sa poitrine", 8, 0, (c) => pied(c, [-8.5, 2.2, -37.2], [-8.3, 2.2, -37.3], [0.3, 0, -37.4], 44, 0.62, 0.5)),
  P("s9p2", "Sa poitrine s'allume au rythme de la 214", 8, 8, (c) => L(c, [9.6, 2.1, -38.2], [9.2, 2.1, -38.25], [0.3, 1.3, -37.4], [0.3, 1.3, -37.4], 46, 0.45)),
  P("s9p3", "Elle ferme les yeux, elle sourit : elle entend son fils", 8, 15, (c) => suit(c, [-1.0, 1.6, -34.9], [-0.95, 1.6, -35.2], [GARDE_P[0], 1.62, -38.15], 36, 0.42, 0.5)),
  P("s9p4", "Toute la salle bat avec eux ; deux silhouettes sous le cône de lumière", 8, 20, (c) => L(c, [-12.5, 8.0, -21.0], [-12.0, 7.8, -21.6], [0.3, 0.8, -38], [0.3, 0.8, -38], 46, 0.55)),
  P("s9p5", "La caméra s'élève : des milliers de cœurs battent ensemble", 8, 25, (c) => L(c, [0, 2.4, -26.0], [0, 6.8, -19.0], MILIEU([0, 1.6, -38], [0, 1.6, -38]), [0, 2.4, -38], 46, 0.55)),
];
