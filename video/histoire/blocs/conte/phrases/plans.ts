/**
 * « Dans ma ville, personne ne finit ses phrases… » (humour, lot 34 C) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-phrases`) : aucun temps fixe. On DÉZOOME : plans larges et moyens, personnages en pied ; gros plans
 * (≤ 1 sur 6) réservés aux gags. Les disparitions se passent DERRIÈRE, jamais au centre — sauf celles de S7 et la boulangerie (S8).
 * Zones de l'écran : visages y ≈ 450–1150 ; sous-titres y ≈ 1344 ; pieds à 65–72 % au plus.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel3, secousse, viser, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { ECLAIRS, R, eclairA, type Ev } from "./histoire";

const JOUR: ReglageCine = { chaud: 0.05, sat: 1.24, contraste: 1.1, bloom: 0.12, seuil: 2.0, vignette: 0.13, ao: 1.0 };
const E = (c: CtxGen): Ev => R(c).e;
const CIEL = "#7FD0F7";

const gags = (e: Ev): Array<[number, number]> => [
  [e.splash1, 0.07],
  [e.effet3, 0.05],
  [e.boum4, 0.13],
  [e.stop7, 0.07],
  [e.point7, 0.08],
  [e.pouf8, 0.1],
  [e.retour.find((p) => p.id === "boulange")!.t, 0.07],
];
function gag(c: CtxGen): { z: number; s: V3 } {
  let z = 1;
  let s: V3 = [0, 0, 0];
  for (const [t0, amp] of gags(E(c))) {
    const u = c.T - t0;
    if (u < 0 || u > 1.2) continue;
    z = Math.min(z, 1 - 0.07 * Math.min(1, u / 0.06) * (u < 0.35 ? 1 : Math.exp(-(u - 0.35) / 0.35)));
    if (u < 0.35) s = secousse(c.T, amp * (1 - u / 0.35));
  }
  return { z, s };
}
function eclat(c: CtxGen): FxConte | undefined {
  const e = E(c);
  const f = (t0: number, coul: string, a: number): FxConte | undefined => {
    const u = c.T - t0;
    return u >= 0 && u < 0.28 ? { flash: [coul, a * Math.exp(-u / 0.08)] } : undefined;
  };
  return f(e.boum4, "#FFD9A0", 0.4) ?? f(e.pouf8, "#FFFFFF", 0.3);
}
type O = { sy?: number; sx?: number; flou?: number; fov?: number; ouverture?: number };
function plan(c: CtxGen, pos: V3, cible: V3, o: O = {}): EtatConte {
  const g = gag(c);
  const p: V3 = [pos[0] + g.s[0], pos[1] + g.s[1], pos[2] + g.s[2]];
  const fx = eclat(c);
  return { cam: viser(p, cible, (o.fov ?? 46) * g.z, o.sx ?? 0.5, o.sy ?? 0.48), ciel: CIEL, cine: { ...JOUR, ouverture: o.ouverture ?? 0.0003, flou: o.flou ?? 0.002 }, ...(fx ? { fx } : {}) };
}
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3 = ca, o: O = {}): EtatConte {
  const k = lisse(c.p);
  return plan(c, mel3(a, b, k), mel3(ca, cb, k), o);
}

export const PLANS_PHRASES = [
  // ================================================================ S1 — LE TROU
  P("s0p1", "« Margot ! Attention au… » Gontran agite les bras ; Margot marche vers nous sans regarder ; le trou d'eau au premier plan", 0, 0, (c) => trav(c, [1.7, 4.2, 13.2], [1.4, 4.0, 12.8], [-0.35, 1.3, 1.2], undefined, { fov: 47, sy: 0.5 })),
  P("s0p2", "« Au quoi ? » Contrechamp : elle recule d'un pas de trop… SPLASH", 0, 4, (c) => trav(c, [2.1, 2.7, -6.0], [1.9, 2.6, -5.6], [0, 1.35, 3.6], undefined, { fov: 47, sy: 0.49 })),
  P("s0p3", "« Au TROU, Gontran ! » La tête ressort, un canard de bain dessus", 0, 7, (c) => trav(c, [0.9, 2.5, 12.4], [0.7, 2.4, 11.8], [-0.4, 1.35, 4.2], undefined, { fov: 42, sy: 0.49 })),
  P("s0p4", "« Au trou ! » De côté : Margot dans l'eau, Gontran penaud", 0, 11, (c) => trav(c, [4.4, 2.6, 11.0], [4.2, 2.5, 10.6], [-1.45, 1.35, 2.0], undefined, { fov: 46, sy: 0.49 })),

  // ================================================================ S2 — SAUF MOI
  P("s1p1", "« Dans ma ville, personne ne finit ses phrases. Jamais. » Margot trempée, la place ; derrière, premier pouf (l'arbre)", 1, 0, (c) => trav(c, [1.4, 3.0, 12.6], [1.1, 2.8, 11.8], [-0.1, 1.75, 0.5], undefined, { fov: 48, sy: 0.48 })),
  P("s1p2", "« Et tout le monde trouve ça normal. » Pouf : le lampadaire", 1, 9, (c) => trav(c, [-1.7, 2.4, 11.4], [-1.4, 2.3, 10.8], [0.2, 1.5, 2.0], undefined, { fov: 47, sy: 0.48 })),
  P("s1p3", "« Sauf moi. » Margot, le pouce vers elle ; pouf : la statue, l'arbre orange", 1, 16, (c) => trav(c, [0.4, 2.2, 10.6], [0.3, 2.1, 10.0], [0.05, 1.5, 2.3], undefined, { fov: 46, sy: 0.49 })),

  // ================================================================ S3 — LA BAGUETTE
  P("s2p1", "« Et voilà votre baguette ! » Devant la BOULANGE", 2, 0, (c) => trav(c, [-5.0, 2.8, 3.8], [-5.2, 2.7, 3.3], [-6.2, 1.7, -7.6], undefined, { fov: 48, sy: 0.48 })),
  P("s2p2", "« Surtout, ne la mangez jamais avec… » Gontran, le doigt levé ; la bulle « … » tombe", 2, 5, (c) => trav(c, [-4.8, 2.4, 2.5], [-5.0, 2.3, 2.0], [-6.55, 1.85, -7.6], undefined, { fov: 48, sy: 0.49 })),
  P("s2p3", "« Avec quoi ? » Margot, la baguette en main", 2, 11, (c) => trav(c, [-3.5, 2.3, 2.4], [-3.7, 2.2, 2.0], [-5.1, 1.45, -7.2], undefined, { fov: 46, sy: 0.48 })),
  P("s2p4", "« Bonne journée ! » Elle croque… BOING", 2, 14, (c) => trav(c, [-5.2, 2.8, 4.6], [-5.1, 2.7, 4.2], [-5.85, 1.65, -7.3], undefined, { fov: 47, sy: 0.48 })),
  P("s2p5", "« AVEC QUOI, GONTRAN ? » Cheveux triplés, joues bleues ; pouf : le COIFFEUR", 2, 17, (c) => trav(c, [-7.3, 2.3, 1.7], [-7.1, 2.2, 1.2], [-4.75, 1.7, -7.2], undefined, { fov: 47, sy: 0.49 })),

  // ================================================================ S4 — LA TARTE
  P("s3p1", "« Le secret de ma tarte, ma chérie… » La cuisine-terrasse de tatie Huguette", 3, 0, (c) => trav(c, [-12.3, 2.9, 4.8], [-12.6, 2.8, 4.2], [-13.7, 1.6, -6.0], undefined, { fov: 48, sy: 0.48 })),
  P("s3p2", "« …c'est de ne jamais, jamais… » Huguette, tarte en mains ; la bulle", 3, 7, (c) => trav(c, [-13.0, 2.4, 3.7], [-13.2, 2.3, 3.2], [-15.0, 1.8, -5.7], undefined, { fov: 48, sy: 0.49 })),
  P("s3p3", "« Jamais quoi, tatie Huguette ? » Elle claque la porte du four… BOUM", 3, 12, (c) => trav(c, [-14.5, 2.7, 4.2], [-14.2, 2.6, 3.7], [-13.6, 1.55, -6.2], undefined, { fov: 48, sy: 0.48 })),
  P("s3p4", "« Ah oui. » Noires de suie, les yeux qui clignent ; pouf : la maison violette", 3, 17, (c) => trav(c, [-14.0, 2.3, 3.8], [-13.9, 2.2, 3.4], [-13.75, 1.55, -5.6], undefined, { fov: 46, sy: 0.48 })),
  P("s3p5", "« Jamais ça. » Contre-plongée ; pouf : le clocher", 3, 19, (c) => trav(c, [-15.4, 1.8, 4.8], [-15.3, 1.8, 4.3], [-13.4, 1.9, -5.6], undefined, { fov: 50, sy: 0.49 })),

  // ================================================================ S5 — STEEVE
  P("s4p1", "« Margot… depuis le premier jour… » Steeve à genoux, violon, pétales, fontaine en trois points", 4, 0, (c) => trav(c, [10.2, 2.8, 10.0], [9.9, 2.7, 9.4], [9.1, 1.6, -0.9], undefined, { fov: 48, sy: 0.48 })),
  P("s4p2", "« …je voulais te dire que je… » Steeve ; la bulle", 4, 5, (c) => trav(c, [10.7, 2.1, 9.0], [10.5, 2.0, 8.5], [8.75, 1.6, -0.4], undefined, { fov: 46, sy: 0.48 })),
  P("s4p3", "« Oui, Steeve ? » Margot, des cœurs dans les yeux (gros plan) ; pouf : le banc-virgule", 4, 11, (c) => trav(c, [8.6, 2.3, 4.1], [8.8, 2.25, 3.6], [10.08, 2.0, -0.2], undefined, { fov: 38, sy: 0.49 })),
  P("s4p4", "« Voilà. Ça fait du bien. » Il se relève, soulagé, et s'en va ; poufs : le violoniste, la fontaine", 4, 14, (c) => trav(c, [8.7, 2.7, 9.6], [8.9, 2.6, 9.0], [9.0, 1.6, -0.9], undefined, { fov: 48, sy: 0.48 })),
  P("s4p5", "« QU'EST-CE QUI FAIT DU BIEN, STEEVE ? » Margot, des pétales sur la tête ; pouf : la PHARMA", 4, 19, (c) => trav(c, [8.9, 2.3, 8.6], [9.0, 2.2, 8.0], [10.5, 1.6, -0.3], undefined, { fov: 47, sy: 0.49 })),

  // ================================================================ S6 — PARTOUT
  P("s5p1", "« Au cinéma, ils jouent… » Margot sous la marquise", 5, 0, (c) => trav(c, [5.0, 2.5, 5.4], [5.2, 2.4, 4.8], [6.1, 2.7, -8.5], undefined, { fov: 50, sy: 0.45 })),
  P("s5p2", "« …Le Retour du. » L'affiche inachevée", 5, 5, (c) => trav(c, [8.6, 2.3, 5.8], [8.4, 2.3, 5.2], [6.6, 3.1, -9.5], undefined, { fov: 49, sy: 0.43 })),
  P("s5p3", "« Sur le pont, un panneau dit… » Le pont coupé en deux", 5, 8, (c) => trav(c, [-2.9, 3.0, 3.4], [-3.0, 2.9, 4.0], [-3.75, 1.7, 18.4], undefined, { fov: 49, sy: 0.48 })),
  P("s5p4", "« Danger, ne pas. » Un passant, le pied au-dessus du vide", 5, 15, (c) => trav(c, [-4.3, 2.6, 7.6], [-4.4, 2.6, 8.2], [-4.95, 1.85, 19.4], undefined, { fov: 46, sy: 0.47 })),
  P("s5p5", "« Et mon roman policier finit par… » Margot lit sur le banc-virgule", 5, 18, (c) => trav(c, [-19.9, 2.3, 9.8], [-20.1, 2.2, 9.3], [-21.0, 1.4, 1.2], undefined, { fov: 45, sy: 0.48 })),
  P("s5p6", "« …l'assassin, c'est. » La dernière page (gros plan)", 5, 25, (c) => trav(c, [-20.7, 1.9, 7.0], [-20.8, 1.85, 6.5], [-21.0, 1.6, 1.6], undefined, { fov: 41, sy: 0.45, flou: 0 })),
  P("s5p7", "« Même mon docteur m'a dit… » Il lui tapote l'épaule, la radio à la main", 5, 27, (c) => trav(c, [18.2, 2.6, 4.4], [18.4, 2.5, 3.9], [19.2, 1.55, -5.5], undefined, { fov: 46, sy: 0.48 })),
  P("s5p8", "« Rassurez-vous, vous avez juste. » Et il s'en va", 5, 33, (c) => trav(c, [21.0, 2.5, 4.6], [21.2, 2.4, 4.2], [19.4, 1.55, -5.5], [19.7, 1.55, -5.5], { fov: 47, sy: 0.48 })),

  // ================================================================ S7 — LE CRAQUAGE
  P("s6p1", "« STOP ! » Bras en croix ; pouf : la piscine", 6, 0, (c) => trav(c, [8.7, 2.2, 10.8], [8.8, 2.2, 10.3], [10.7, 1.7, 2.0], undefined, { fov: 47, sy: 0.49 })),
  P("s6p2", "« Finissez vos phrases ! » Tous les quatre ; pouf : une tour", 6, 2, (c) => trav(c, [10.3, 3.4, 15.6], [10.2, 3.3, 15.0], [9.6, 1.9, 0], undefined, { fov: 52, sy: 0.48 })),
  P("s6p3", "« Sujet ! » Le poing dans la paume : le CINÉMA s'évapore", 6, 6, (c) => plan(c, [12.9, 2.2, 11.0], [10.2, 2.0, 2.0], { fov: 49, sy: 0.46 })),
  P("s6p4", "« Verbe ! Complément ! » Deux tours, l'une après l'autre", 6, 8, (c) => trav(c, [9.6, 2.1, 11.6], [9.7, 2.0, 11.0], [10.8, 2.3, 2.0], undefined, { fov: 52, sy: 0.45 })),
  P("s6p5", "« POINT ! » Le cabinet du DOCTE disparaît", 6, 12, (c) => plan(c, [7.3, 2.1, 10.4], [10.9, 2.1, 2.0], { fov: 50, sy: 0.45 })),
  P("s6p6", "« Elle a raison, on devrait… » Huguette ; la bulle", 6, 14, (c) => trav(c, [6.7, 2.4, 7.8], [6.8, 2.3, 7.3], [7.45, 1.75, -1.7], undefined, { fov: 47, sy: 0.49 })),
  P("s6p7", "« Oui, tous ensemble, on pourrait… » Steeve ; la bulle", 6, 19, (c) => trav(c, [15.2, 2.4, 7.2], [15.0, 2.3, 6.7], [13.3, 1.75, -1.5], undefined, { fov: 47, sy: 0.49 })),
  P("s6p8", "« AAAAAAH ! » Contre-plongée sur ciel : le hurlement (gros plan)", 6, 24, (c) => trav(c, [10.35, 1.2, 6.4], [10.45, 1.1, 5.7], [10.6, 2.15, 2.1], undefined, { fov: 44, sy: 0.46 })),

  // ================================================================ S8 — LA VÉRITÉ
  P("s7p1", "« Bon. Margot. » Gontran, à contrecœur, devant sa boulangerie", 7, 0, (c) => trav(c, [-5.2, 2.6, 4.2], [-5.3, 2.5, 3.8], [-5.75, 1.65, -7.0], undefined, { fov: 46, sy: 0.48 })),
  P("s7p2", "« À chaque phrase finie… » Margot fronce les sourcils", 7, 2, (c) => trav(c, [-3.0, 2.3, 3.4], [-3.2, 2.2, 3.0], [-4.8, 1.5, -5.6], undefined, { fov: 45, sy: 0.48 })),
  P("s7p3", "« …un bâtiment disparaît. » Silence… POUF : plus de boulangerie", 7, 6, (c) => trav(c, [-4.6, 3.0, 5.4], [-4.7, 2.9, 4.9], [-5.8, 1.9, -6.6], undefined, { fov: 49, sy: 0.46 })),
  P("s7p4", "« …Ma boulangerie. » Il ne lui reste que la baguette… et pouf", 7, 9, (c) => trav(c, [-5.2, 2.5, 4.4], [-5.3, 2.4, 3.8], [-5.75, 1.65, -7.0], undefined, { fov: 45, sy: 0.48 })),
  P("s7p5", "« Attendez. Il y avait une piscine, ici. » TRAVELLING ARRIÈRE : plus de ville, un champ et quatre personnes", 7, 12, (c) => trav(c, [-4.3, 2.4, 3.6], [-3.4, 6.6, 15.5], [-4.6, 1.5, -5.6], [-5.4, 1.6, -7.0], { fov: 49, sy: 0.49 })),
  P("s7p6", "« Un cinéma. Des gens ! » Margot, au milieu du champ", 7, 19, (c) => trav(c, [-6.7, 2.4, 3.8], [-6.5, 2.3, 3.3], [-3.85, 1.5, -5.4], undefined, { fov: 47, sy: 0.48 })),
  P("s7p7", "« Donc, depuis le début… » Flash-back : les poufs qu'elle n'avait pas vus", 7, 24, (c) => {
    const f = eclairA(E(c), c.T) ?? { i: ECLAIRS.length - 1, u: 1 };
    const x = ECLAIRS[f.i];
    const s = plan(c, x.cam, x.vise, { fov: x.fov - 3 * f.u, sy: 0.48 });
    return { ...s, cine: { ...JOUR, sat: 0.72, chaud: 0.22, vignette: 0.4 }, fx: { flash: ["#FFFFFF", 0.42 * Math.exp(-f.u / 0.12)] } };
  }),
  P("s7p8", "« …c'est moi qui… » Elle plaque ses mains sur sa bouche", 7, 28, (c) => trav(c, [-4.0, 2.4, 4.6], [-4.1, 2.3, 4.0], [-4.55, 1.85, -5.4], undefined, { fov: 46, sy: 0.48 })),

  // ================================================================ S9 — BRAVO
  P("s8p1", "« Elle l'a fait ! Elle n'a pas fini ! » Huguette saute de joie, tous applaudissent", 8, 0, (c) => trav(c, [-5.0, 2.9, 6.8], [-5.1, 2.8, 6.2], [-5.65, 1.6, -6.3], undefined, { fov: 49, sy: 0.48 })),
  P("s8p2", "« Bravo, Margot ! » Gontran, les bras au ciel", 8, 9, (c) => trav(c, [-4.7, 2.7, 5.0], [-4.9, 2.6, 4.6], [-5.75, 1.7, -6.8], undefined, { fov: 47, sy: 0.49 })),
  P("s8p3", "« On est tellement… » POP : la boulangerie revient", 8, 12, (c) => trav(c, [-6.2, 3.2, 6.4], [-6.1, 3.2, 7.0], [-5.75, 2.4, -7.0], undefined, { fov: 51, sy: 0.47 })),
  P("s8p4", "« Margot, je t'… » Steeve et Margot ; la fontaine revient", 8, 15, (c) => trav(c, [9.9, 2.6, 9.2], [9.7, 2.5, 8.6], [9.3, 1.7, -0.5], undefined, { fov: 47, sy: 0.49 })),
  P("s8p5", "« Moi aussi, je… » Le violoniste, le cinéma reviennent", 8, 18, (c) => trav(c, [11.9, 2.6, 9.2], [11.7, 2.5, 8.6], [9.5, 1.85, -0.5], undefined, { fov: 48, sy: 0.49 })),
  P("s8p6", "« Et toi, la phrase que tu ne finis jamais… » Margot, face à nous", 8, 21, (c) => trav(c, [0.6, 2.4, 11.4], [0.5, 2.3, 10.8], [0, 1.5, 2.0], undefined, { fov: 46, sy: 0.48 })),
  P("s8p7", "« …c'est… » Elle se bouche la bouche, clin d'œil ; toute la ville revient d'un pop", 8, 30, (c) => trav(c, [0.4, 2.4, 11.0], [0.5, 2.9, 12.4], [0, 1.6, 1.6], [0, 2.0, 0.8], { fov: 48, sy: 0.48 })),
];
