/**
 * « Dans ce phare… » (phare, lot 34 A) — découpage. Chaque plan démarre sur un MOT de la voix ([scène, mot]) : aucun temps fixe.
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (le phare, la baie, le port) et MOYENS (personnages en pied) ; gros plans
 * (moins d'un sur six) : la lampe rouge « M + Y », Malo qui crie, les yeux de Malo au reflet rouge.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { C_, acteur, allume, ambiance, azimut, boutLampe, bascules, type Amb } from "./histoire";
import { COLLINE, COMMODE, GAL, LUM_Y, MAIS, MALO_B, OPT, QUAI_Y, ROC_Y, ROSE_B, TIROIR_Y } from "./monde";
import { centreTete } from "./poses";

const NUIT: ReglageCine = { chaud: -0.08, sat: 1.18, contraste: 1.08, bloom: 0.8, seuil: 0.82, vignette: 0.34, ao: 1.0, expo: 1.45, grain: 0.03, ombres: [0.86, 0.96, 1.16] };
const BASES: Record<Amb, ReglageCine> = {
  nuit: NUIT,
  lanterne: { chaud: 0.12, sat: 1.14, contraste: 1.06, bloom: 0.7, seuil: 0.9, vignette: 0.36, ao: 1.0, expo: 1.12, grain: 0.03 },
  crepuscule: { chaud: 0.08, sat: 1.16, contraste: 1.05, bloom: 0.7, seuil: 0.86, vignette: 0.34, ao: 1.0, expo: 1.15, grain: 0.03 },
  pluie: { chaud: -0.12, sat: 0.86, contraste: 1.04, bloom: 0.4, seuil: 0.95, vignette: 0.42, ao: 1.0, expo: 1.15, grain: 0.04 },
  maison: { chaud: 0.02, sat: 0.98, contraste: 1.05, bloom: 0.5, seuil: 0.92, vignette: 0.4, ao: 1.0, expo: 1.2, grain: 0.03 },
  maisonNuit: { chaud: 0.12, sat: 1.14, contraste: 1.06, bloom: 0.6, seuil: 0.9, vignette: 0.38, ao: 1.0, expo: 1.3, grain: 0.03 },
  escalier: { chaud: 0.1, sat: 1.12, contraste: 1.06, bloom: 0.6, seuil: 0.9, vignette: 0.4, ao: 1.0, expo: 1.35, grain: 0.03 },
};
const BRUME: Record<Amb, [string, number, number]> = {
  nuit: ["#14306A", 110, 900],
  lanterne: ["#14306A", 110, 900],
  crepuscule: ["#E8A0A0", 90, 700],
  pluie: ["#98A4AE", 50, 420],
  maison: ["#8A97A2", 60, 500],
  maisonNuit: ["#14306A", 60, 500],
  escalier: ["#1A2444", 40, 300],
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}, fx?: FxConte): EtatConte {
  const d = C_(c);
  const a = ambiance(d, c.T);
  const b = BRUME[a];
  // le souvenir (crépuscule) baigne dans un voile rose
  const f = fx ?? (a === "crepuscule" ? { teinte: ["#FF9AB0", 0.12] as [string, number], vignette: 0.25 } : undefined);
  return { cam, ciel: b[0], brouillard: b, fx: f, cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: 0.00022, flou: 0.0026, ...BASES[a], ...cine } };
}
/** Travelling de a à b, visée de ca à cb. */
function L(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, sx = 0.5): EtatConte {
  const k = lisse(c.p);
  const pos = mel3(a, b, k);
  const cib = mel3(ca, cb, k);
  return S(c, viser(pos, cib, fov, sx, sy), { focus: dist(pos, cib), ...cine });
}
/** Centre de la tête d'un acteur. */
function tt(c: CtxGen, id: string, repli: V3): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech, a.rx ?? 0) : repli;
}
/** Lampe tenue par un acteur. */
function lampeDe(c: CtxGen, id: string, repli: V3): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? boutLampe(a) : repli;
}
const SANS: ReglageCine = { flou: 0 };
const M0 = MALO_B;
/** Entre Malo et Rose, à hauteur de poitrine. */
const DUO: V3 = [(M0[0] + ROSE_B[0]) / 2, GAL + 1.5, (M0[2] + ROSE_B[2]) / 2];

export const PLANS_PHARE = [
  // ================================================================ S1 — Le phare s'éteint, c'est interdit de demander pourquoi
  P("s1p1", "ACCROCHE : le phare rayé et son faisceau doré qui balaie la mer ; sur « s'éteint », noir net, les étoiles surgissent", 0, 0, (c) =>
    L(c, [25, 7, 51], [23.5, 7.5, 48], [3.5, 21, -4], [3.2, 21.5, -4], 52, 0.47, { expo: 1.5 }),
  ),
  P("s1p2", "Dix secondes de nuit : la grande baie bleue, le phare éteint vu de haut, la Voie lactée", 0, 6, (c) =>
    L(c, [-30, 46, 44], [-26, 47, 40], [7, 29, -20], [8, 29, -24], 52, 0.52, { expo: 1.6 }),
  ),
  P("s1p3", "À la porte du phare : le panneau « INTERDIT DE DEMANDER POURQUOI » ; Malo hausse les épaules", 0, 10, (c) =>
    L(c, [2.9, ROC_Y + 2.2, 19.4], [2.9, ROC_Y + 2.15, 18.7], [2.85, ROC_Y + 1.7, 8.8], [2.85, ROC_Y + 1.7, 8.8], 46, 0.47, SANS),
  ),
  // ================================================================ S2 — 22 heures ; les pêcheurs retiennent leur souffle
  P("s2p1", "22 h 00 à l'horloge de laiton du port ; derrière, le phare tourne", 1, 0, (c) =>
    L(c, [56.5, 3.2, 38.4], [55.6, 3.3, 37.4], [41.0, 9.8, 25], [41.0, 9.8, 25], 50, 0.42, SANS),
  ),
  P("s2p2", "Le port entier : le faisceau s'éteint, tout devient noir (bleu nuit), le quai se tait", 1, 4, (c) =>
    L(c, [60, 12, 36], [58, 12.3, 34.5], [16, 14, 4], [16, 14, 4], 52, 0.46, { expo: 1.6 }),
  ),
  P("s2p3", "Quatre pêcheurs en rang : joues gonflées, ils comptent jusqu'à dix sur leurs doigts", 1, 7, (c) =>
    L(c, [28.0, 3.6, 18.4], [28.6, 3.6, 18.9], [39, QUAI_Y + 1.6, 27.25], [39, QUAI_Y + 1.6, 27.25], 48, 0.47, { expo: 1.6 }),
  ),
  P("s2p4", "Plus près : deux d'entre eux, tout rouges, sans respirer", 1, 12, (c) =>
    L(c, [31.4, 3.6, 21.0], [31.8, 3.6, 21.3], [39, QUAI_Y + 1.6, 27.25], [39, QUAI_Y + 1.6, 27.25], 44, 0.47, { expo: 1.6 }),
  ),
  P("s2p5", "La lumière revient : ils soufflent… et reprennent comme si de rien n'était", 1, 14, (c) =>
    L(c, [28.2, 4.0, 18.8], [27.4, 4.2, 18.2], [39, QUAI_Y + 1.6, 27.25], [39, QUAI_Y + 1.6, 27.25], 48, 0.47),
  ),
  // ================================================================ S3 — Rose, la lentille, la réponse
  P("s3p1", "Dans la lanterne : Rose frotte la grande lentille dorée, Malo l'admire", 2, 0, (c) =>
    L(c, [0.5, GAL + 2.6, -12.6], [0.4, GAL + 2.5, -11.9], [0.18, GAL + 1.85, -1.6], [0.18, GAL + 1.85, -1.6], 48, 0.48, { flou: 0.0014 }),
  ),
  P("s3p2", "Vu de la mer : le balcon tout en haut, Rose et Malo nous font signe, le faisceau passe", 2, 8, (c) =>
    L(c, [5, GAL + 3.2, -24], [4.4, GAL + 3.0, -21.5], [1.2, GAL + 1.6, -6], [1.2, GAL + 1.6, -6], 46, 0.5),
  ),
  P("s3p3", "Malo pose sa question avec les yeux ; Rose s'essuie les mains, malicieuse", 2, 15, (c) =>
    L(c, [0.3, GAL + 2.4, -12.6], [0.2, GAL + 2.3, -12.0], [0, GAL + 1.65, -2.8], [0, GAL + 1.65, -2.8], 46, 0.47, { flou: 0.0014 }),
  ),
  P("s3p4", "« Un jour, tu regarderas du bon côté » : elle glisse un regard vers la baie", 2, 25, (c) =>
    L(c, [-3.0, GAL + 2.4, -11.3], [-2.9, GAL + 2.35, -10.8], [-0.15, GAL + 1.65, -2.8], [-0.2, GAL + 1.65, -2.8], 45, 0.47, { flou: 0.0014 }),
  ),
  // ================================================================ S4 — Le souvenir : deux lampes rouges, trois éclairs
  P("s4p1", "Crépuscule rose : Malo et Yanis, bras dessus bras dessous sur le quai", 3, 0, (c) => {
    const a = tt(c, "malo", [36, QUAI_Y + 2, 26]);
    const k = lisse(c.p);
    const pos: V3 = [a[0] + mel(9.2, 8.6, k), 3.2, a[2] + mel(3.0, 2.0, k)];
    const cib: V3 = [a[0] + 0.45, QUAI_Y + 1.6, a[2] - 0.55];
    return S(c, viser(pos, cib, 46, 0.5, 0.47), { focus: dist(pos, cib) });
  }),
  P("s4p2", "Chaque soir, d'un bord à l'autre du port : trois éclairs rouges, trois éclairs en réponse", 3, 6, (c) =>
    L(c, [8.6, 5.9, 8.8], [9.2, 5.8, 8.4], [22, 4.6, 4.2], [22, 4.6, 4.2], 50, 0.46, SANS, 0.45),
  ),
  P("s4p3", "GROS PLAN : la lampe rouge, gravée « M + Y »", 3, 12, (c) => {
    const p = lampeDe(c, "malo", [19, 5, 5]);
    const k = lisse(c.p);
    const pos: V3 = [p[0] - 0.42, p[1] + 0.4, p[2] + mel(2.9, 2.5, k)];
    return S(c, viser(pos, [p[0] - 0.5, p[1] + 0.02, p[2]], 40, 0.5, 0.43), { focus: dist(pos, p), flou: 0.001 });
  }),
  P("s4p4", "Malo sur son rocher, en pied : un, deux, trois éclairs", 3, 16, (c) =>
    L(c, [26.6, 4.9, 1.6], [26.0, 4.9, 2.0], [18.2, 4.55, 4.9], [18.2, 4.55, 4.9], 46, 0.46),
  ),
  P("s4p5", "En face, sur le môle, Yanis répond : « je suis là »", 3, 18, (c) =>
    L(c, [54.2, 4.3, 4.8], [54.8, 4.3, 4.5], [62.4, 3.9, 1.1], [62.4, 3.9, 1.1], 46, 0.46),
  ),
  // ================================================================ S5 — Il a déménagé ; plus de nouvelles ; la lampe au tiroir
  P("s5p1", "Jour gris, pluie : le camion de déménagement s'en va, Yanis salue à la fenêtre", 4, 0, (c) =>
    L(c, [36.1, 5.0, 10.4], [37.1, 5.0, 10.0], [34.5, QUAI_Y + 2.0, 28.5], [36.3, QUAI_Y + 2.0, 28.5], 54, 0.47),
  ),
  P("s5p2", "Au bout du môle, face à la grande baie grise : Malo fait trois éclairs ; rien ne répond", 4, 5, (c) =>
    L(c, [66.6, 5.7, -2.6], [66.3, 5.6, -3.2], [63.3, 3.3, -12.6], [63.3, 3.3, -12.6], 48, 0.47),
  ),
  P("s5p3", "Un an passe : les feuilles du calendrier s'envolent, Malo a cessé de regarder la mer", 4, 11, (c) =>
    L(c, [MAIS[0] + 0.3, 2.8, 6.6], [MAIS[0] + 0.3, 2.75, 6.1], [MAIS[0] + 0.3, 1.75, -2.4], [MAIS[0] + 0.3, 1.75, -2.4], 48, 0.46, SANS),
  ),
  P("s5p4", "Il jette sa lampe rouge dans un tiroir", 4, 14, (c) =>
    L(c, [COMMODE[0] + 4.7, 3.2, 7.0], [COMMODE[0] + 4.4, 3.1, 6.5], [COMMODE[0] + 1.3, 1.35, -0.6], [COMMODE[0] + 1.3, 1.35, -0.6], 44, 0.47, SANS),
  ),
  P("s5p5", "Rose ouvre la bouche : il se bouche les oreilles", 4, 21, (c) =>
    L(c, [MAIS[0] + 0.1, 2.7, 9.0], [MAIS[0] + 0.1, 2.6, 8.4], [MAIS[0], 1.5, 0.2], [MAIS[0], 1.5, 0.2], 46, 0.47),
  ),
  // ================================================================ S6 — Hier soir : il monte, il crie ; « Retourne-toi »
  P("s6p0", "Hier soir : Malo boude, dos au phare allumé", 5, 0, (c) =>
    L(c, [7.6, 6.4, 25.4], [7.2, 6.4, 24.8], [3.0, 5.75, 15.5], [3.0, 5.75, 15.5], 46, 0.46),
  ),
  P("s6p1", "Le phare entier s'éteint d'un coup ; en bas, Malo fonce vers la porte", 5, 2, (c) =>
    L(c, [18, 6.8, 47], [17, 6.8, 45], [2.0, 21, 0], [2.0, 20.5, 0], 52, 0.47, { expo: 1.55 }),
  ),
  P("s6p2", "Il grimpe l'escalier en colimaçon quatre à quatre", 5, 6, (c) => {
    const p = acteur(C_(c), c.T, "malo")?.p ?? [400, 0, 2.7];
    const cib: V3 = [400 + (p[0] - 400) * 0.6, p[1] + 1.4, 1.5];
    const pos: V3 = [400.4, p[1] + 2.4, 12.4];
    return S(c, viser(pos, cib, 46, 0.5, 0.47), { focus: 10 });
  }),
  P("s6p3", "Il débouche sur le balcon, dos à la mer, face à Rose", 5, 10, (c) =>
    L(c, [-7.0, GAL + 3.6, -14.6], [-7.6, GAL + 3.3, -13.6], [0.5, GAL + 1.6, -6.4], [0.3, GAL + 1.6, -6.4], 48, 0.47, { expo: 1.55 }),
  ),
  P("s6p4", "GROS PLAN : Malo crie « Pourquoi tu fais ça ? »", 5, 14, (c) => {
    const h = tt(c, "malo", [M0[0], GAL + 2, M0[2]]);
    const k = lisse(c.p);
    const pos: V3 = [h[0] - mel(3.5, 3.1, k), h[1] + 0.1, h[2] + mel(0.8, 0.7, k)];
    return S(c, viser(pos, [h[0], h[1] - 0.2, h[2]], 44, 0.52, 0.42), { focus: dist(pos, h), expo: 1.55 });
  }),
  P("s6p5", "Rose tend le doigt derrière lui : « Retourne-toi, Malo »", 5, 19, (c) =>
    L(c, [-3.4, GAL + 2.9, -16.0], [-3.2, GAL + 2.8, -15.4], [DUO[0], DUO[1], DUO[2]], [DUO[0], DUO[1], DUO[2]], 46, 0.46, { expo: 1.55 }),
  ),
  // ================================================================ S7 — TWIST : la petite lumière rouge, de l'autre côté de l'eau
  P("s7p1", "Il se retourne, face à la mer (face à nous) ; Rose derrière lui ; silence", 6, 0, (c) =>
    L(c, [2.2, GAL + 2.6, -17.6], [2.0, GAL + 2.5, -16.6], [0.7, GAL + 1.65, -7], [0.7, GAL + 1.65, -7], 46, 0.47, { expo: 1.6 }),
  ),
  P("s7p2", "La grande baie bleue sous les étoiles, par-dessus son épaule : rien… rien…", 6, 3, (c) => baie(c, 0)),
  P("s7p3", "TWIST : de l'autre côté de l'eau, une petite lumière ROUGE (STING)", 6, 10, (c) => baie(c, 1)),
  P("s7p4", "Un éclair. Le visage de Malo s'éclaire de rouge", 6, 17, (c) => {
    const h = tt(c, "malo", [M0[0], GAL + 2, M0[2]]);
    const k = lisse(c.p);
    const pos: V3 = [h[0] + 1.1, h[1] + 0.05, h[2] - mel(4.0, 3.5, k)];
    return S(c, viser(pos, [h[0], h[1] - 0.25, h[2]], 44, 0.5, 0.42), { focus: dist(pos, h), expo: 1.55 });
  }),
  P("s7p5", "Deux. Trois. La baie répond : la lumière bat comme un cœur", 6, 19, (c) => baie(c, 2)),
  // ================================================================ S8 — L'explication ; Yanis, chaque nuit ; Rose et le grand interrupteur
  P("s8p1", "Rose à côté de lui, un bras sur son épaule, face à la baie", 7, 0, (c) =>
    L(c, [1.6, GAL + 2.5, -16.2], [1.4, GAL + 2.45, -15.6], [0.5, GAL + 1.6, -7.5], [0.5, GAL + 1.6, -7.5], 45, 0.47, { expo: 1.55 }),
  ),
  P("s8p2", "Démonstration : phare allumé, rien sur l'autre rive ; phare éteint, la petite lampe apparaît", 7, 5, (c) =>
    L(c, [20, 27, 62], [19, 27, 59], [4.5, 21, -20], [4.5, 21, -20], 52, 0.5, { expo: 1.45 }),
  ),
  P("s8p3", "Sur l'autre rive : Yanis sous la pluie, sa lampe rouge tendue", 7, 15, (c) => yanisLa(c, 0)),
  P("s8p4", "… sous la neige", 7, 18, (c) => yanisLa(c, 1)),
  P("s8p5", "… et l'été, au milieu des lucioles : « je suis là »", 7, 21, (c) => yanisLa(c, 2)),
  P("s8p6", "Rose abaisse le grand interrupteur, en regardant Malo du coin de l'œil", 7, 27, (c) =>
    L(c, [-0.2, GAL + 2.6, -12.8], [-0.3, GAL + 2.5, -12.2], [-0.15, GAL + 1.65, -2.2], [-0.15, GAL + 1.65, -2.2], 46, 0.47, { flou: 0.0014 }),
  ),
  P("s8p7", "Elle éteint un phare entier : tout le phare devient noir, la petite lampe rouge brille au loin", 7, 31, (c) =>
    L(c, [-17, 14, 58], [-16.5, 14.5, 55.5], [4, 23, -20], [4, 23, -20], 52, 0.48, { expo: 1.5 }),
  ),
  P("s8p8", "Malo serre sa tante contre lui", 7, 34, (c) =>
    L(c, [1.0, GAL + 2.5, -15.0], [0.9, GAL + 2.4, -14.2], [0.1, GAL + 1.6, -6.6], [0.1, GAL + 1.6, -6.6], 44, 0.47, { expo: 1.55 }),
  ),
  // ================================================================ S9 — Il répond ; la joie ; vingt secondes
  P("s9p1", "Il dévale l'escalier", 8, 0, (c) => {
    const p = acteur(C_(c), c.T, "malo")?.p ?? [400, 0, 2.7];
    const pos: V3 = [400.4, p[1] + 2.4, 12.4];
    return S(c, viser(pos, [400 + (p[0] - 400) * 0.6, p[1] + 1.4, 1.5], 46, 0.5, 0.47), { focus: 10 });
  }),
  P("s9p2", "Le tiroir s'ouvre : la lampe rouge", 8, 3, (c) =>
    L(c, [COMMODE[0] + 4.5, 3.1, 6.7], [COMMODE[0] + 4.3, 3.0, 6.4], [COMMODE[0] + 1.4, 1.4, -0.6], [COMMODE[0] + 1.4, 1.4, -0.6], 44, 0.47, SANS),
  ),
  P("s9p3", "Au balcon, bras tendu vers la baie : trois éclairs rouges", 8, 5, (c) =>
    L(c, [5.0, GAL + 2.6, -15.6], [4.6, GAL + 2.5, -15.0], [0.6, GAL + 1.65, -7.4], [0.6, GAL + 1.65, -7.4], 46, 0.47, { expo: 1.55 }),
  ),
  P("s9p4", "En face, Yanis saute de joie et agite sa lampe comme un fou", 8, 7, (c) => yanisLa(c, 3)),
  P("s9p5", "Le port : le phare s'éteint, les pêcheurs lancent leurs bonnets", 8, 10, (c) =>
    L(c, [27.6, 3.4, 18.0], [28.2, 3.4, 18.5], [39, QUAI_Y + 2.3, 27.25], [39, QUAI_Y + 2.3, 27.25], 50, 0.47, { expo: 1.55 }),
  ),
  P("s9p6", "Dix secondes pour lui : la lampe de Yanis au loin, par-dessus l'épaule de Malo", 8, 15, (c) => baie(c, 3)),
  P("s9p7", "Dix pour moi : Malo, rayonnant, répond en rouge", 8, 18, (c) =>
    L(c, [3.6, GAL + 2.4, -15.4], [3.3, GAL + 2.35, -14.8], [0.4, GAL + 1.6, -7.4], [0.4, GAL + 1.6, -7.4], 45, 0.47, { expo: 1.55 }),
  ),
  P("s9p8", "FINAL : le phare éteint sous les étoiles, entre deux petites lumières rouges qui se répondent", 8, 21, (c) =>
    L(c, [21, 15, 68], [20, 15.5, 63], [5, 23.5, -20], [5, 23.5, -20], 50, 0.46, { expo: 1.55 }),
  ),
];

/** La baie, par-dessus l'épaule de Malo (la caméra avance doucement d'un plan à l'autre). */
function baie(c: CtxGen, q: 0 | 1 | 2 | 3): EtatConte {
  const k = lisse(c.p);
  const [za, zb, xa, fov] = [[0.6, -0.2, 2.35, 50], [-0.8, -1.4, 2.2, 42], [-1.2, -1.8, 2.15, 40], [-1.6, -2.0, 0.6, 52]][q];
  const pos: V3 = [mel(xa, xa - 0.1, k), GAL + (q === 0 ? 3.9 : 3.5), mel(za, zb, k)];
  // on place la petite lumière dans le tiers haut de l'écran ; Malo de dos, dessous
  return S(c, viser(pos, LUM_Y, fov, q === 3 ? 0.48 : 0.62, 0.37), { focus: 60, flou: 0.0012, expo: 1.6 });
}
/** Yanis sur sa colline : pluie, neige, été, joie. */
function yanisLa(c: CtxGen, q: 0 | 1 | 2 | 3): EtatConte {
  const [x, y, z] = COLLINE;
  const a: V3[] = [[x + 4.6, y + 2.6, z + 8.6], [x - 4.4, y + 2.7, z + 8.6], [x + 2.6, y + 2.4, z + 9.6], [x - 2.4, y + 2.4, z + 10.2]];
  const k = lisse(c.p);
  const pos: V3 = [a[q][0] * 1, a[q][1], a[q][2] - 0.7 * k];
  const cib: V3 = [x - 0.1, y + (q === 3 ? 1.8 : 1.5), z + 0.3];
  return S(c, viser(pos, cib, 46, 0.5, 0.47), { focus: dist(pos, cib), expo: q === 2 ? 1.5 : 1.55 });
}
void allume;
void azimut;
void bascules;
void OPT;
void TIROIR_Y;
