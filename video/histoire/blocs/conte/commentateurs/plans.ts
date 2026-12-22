/**
 * « Dans ma ville, deux commentateurs sportifs commentent toute ma vie… » (humour, lot 33 C) — découpage. Chaque plan démarre sur un MOT
 * de la voix (indices de `npx tsx scripts/mots.ts humour-commentateurs`) : aucun temps fixe. Règles : on DÉZOOME ; comédie rapide (un plan
 * toutes les 1 à 3 s, jamais plus de 4 s) ; surtout des plans LARGES et MOYENS, personnages en pied ; gros plans (≤ 1 sur 6) réservés aux
 * gags : l’œil qui s’ouvre, la tartine en l’air, « bus », le papier DEDANS, les deux mains.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y ≈ 1344 ; pieds au plus à 65 % de la hauteur ; bandeaux
 * de retransmission entre y ≈ 160 et 430. Caméras de rue toujours ENTRE les façades.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel3, secousse, viser, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { R, acteur, papier, sceneA, surTete, teteDe, type DonneesE, type Ev } from "./histoire";
import { CHAMBRE, CUISINE, EST, NORD, OUEST, POUBELLE, SUD, TOILETTES, dans } from "./monde";

const RUE: ReglageCine = { chaud: 0.06, sat: 1.24, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: 0.14, ao: 1.0 };
const SOIR: ReglageCine = { chaud: 0.12, sat: 1.22, contraste: 1.12, bloom: 0.16, seuil: 1.9, vignette: 0.18, ao: 1.0 };
const DEDANS: ReglageCine = { chaud: 0.05, expo: 0.86, sat: 1.28, contraste: 1.14, bloom: 0.1, seuil: 2.2, vignette: 0.16, ao: 1.0 };
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesE => R(c);

function borne(p: V3): V3 {
  return [Math.max(OUEST + 1, Math.min(EST - 1, p[0])), Math.max(0.5, p[1]), Math.max(NORD + 1.6, Math.min(SUD - 1, p[2]))];
}
/** Instants des gags : petit coup de zoom + secousse. */
const gags = (e: Ev): Array<[number, number]> => [
  [e.splat3, 0.09],
  [e.demarre, 0.03],
  [e.sueur2, 0.03],
  [e.oh6, 0.05],
  [e.stop, 0.08],
  [e.et8, 0.08],
  [e.jaillit, 0.09],
  [e.pouf9, 0.09],
];
function gag(c: CtxGen): { z: number; s: V3 } {
  let z = 1;
  let s: V3 = [0, 0, 0];
  for (const [t0, amp] of gags(E(c))) {
    const u = c.T - t0;
    if (u < 0 || u > 1.4) continue;
    z = Math.min(z, 1 - 0.09 * Math.min(1, u / 0.06) * (u < 0.4 ? 1 : Math.exp(-(u - 0.4) / 0.4)));
    if (u < 0.35) s = secousse(c.T, amp * (1 - u / 0.35));
  }
  return { z, s };
}
/** Éclairs : flash blanc bref au but (Clémence) et à l'explosion de la poubelle ; jaune au splotch. */
function eclair(c: CtxGen): FxConte | undefined {
  const e = E(c);
  const f = (t0: number, coul: string, a: number): FxConte | undefined => {
    const u = c.T - t0;
    return u >= 0 && u < 0.28 ? { flash: [coul, a * Math.exp(-u / 0.08)] } : undefined;
  };
  return f(e.et8, "#FFFFFF", 0.3) ?? f(e.jaillit, "#FFF4C8", 0.3) ?? f(e.splat3, "#FFE86A", 0.16);
}
type O = { sy?: number; sx?: number; flou?: number; fov?: number; ouverture?: number; libre?: boolean };
/** Plan : caméra en `pos`, visée `cible` placée à (sx, sy) de l'image. */
function plan(c: CtxGen, pos: V3, cible: V3, o: O = {}): EtatConte {
  const s = sceneA(E(c), c.T);
  const dedans = s === 0 || s === 2 || s === 4;
  const soir = s >= 5 && s <= 7;
  const g = gag(c);
  const p0 = dedans || o.libre ? pos : borne(pos);
  const p: V3 = [p0[0] + g.s[0], p0[1] + g.s[1], p0[2] + g.s[2]];
  const fx = eclair(c);
  return { cam: viser(p, cible, (o.fov ?? 46) * g.z, o.sx ?? 0.5, o.sy ?? 0.48), ciel: soir ? "#FFCFA6" : "#7EC8F5", cine: { ...(dedans ? DEDANS : soir ? SOIR : RUE), ouverture: o.ouverture ?? 0.0003, flou: o.flou ?? 0.003 }, ...(fx ? { fx } : {}) };
}
/** Travelling doux entre deux positions. */
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3 = ca, o: O = {}): EtatConte {
  const k = lisse(c.p);
  return plan(c, mel3(a, b, k), mel3(ca, cb, k), o);
}
const ch = (x: number, y: number, z: number) => dans(CHAMBRE, x, y, z);
const cu = (x: number, y: number, z: number) => dans(CUISINE, x, y, z);
const wc = (x: number, y: number, z: number) => dans(TOILETTES, x, y, z);
const pieds = (c: CtxGen, id: string, T = c.T): V3 => {
  const a = acteur(D(c), T, id);
  return a ? [a.p[0], Math.max(0, a.p[1]), a.p[2]] : [0, 0, 0];
};

export const PLANS_COMMENTATEURS = [
  // ================================================================ S1 — LE RÉVEIL
  P("s0p1", "« ET IL OUVRE UN ŒIL ! » TRÈS gros plan : l'œil de Norbert s'ouvre, minuscule (gros plan)", 0, 0, (c) => {
    const a = acteur(D(c), E(c).oeil, "norbert")!;
    const k = lisse(c.p);
    return plan(c, surTete(a, [0.12, 0.5, 2.7 - 0.75 * k]), surTete(a, [0.12, 0.44, 0.4]), { fov: 30, sy: 0.44, ouverture: 0.0035, flou: 0.013 });
  }),
  P("s0p2", "« Le premier œil est ouvert, Brigitte ! » Contrechamp : au pied du lit, la table EN DIRECT ; Jacky hurle, Brigitte note", 0, 6, (c) => trav(c, ch(2.1, 4.1, -8.4), ch(1.7, 4.0, -7.9), ch(-0.05, 1.45, 1.0), undefined, { fov: 48, sy: 0.49 })),
  P("s0p3", "« Quel réveil, Jacky ! » Brigitte, l'index levé, admirative", 0, 13, (c) => trav(c, ch(-2.4, 2.7, -6.2), ch(-2.1, 2.7, -5.8), ch(0, 1.5, 2.1), undefined, { fov: 46, sy: 0.52 })),
  P("s0p4", "« Quel réveil. » Norbert, assis dans son lit, blasé, remonte la couette ; les commentateurs de dos", 0, 17, (c) => trav(c, ch(4.5, 3.9, 6.1), ch(4.2, 3.7, 5.7), ch(-0.3, 1.5, -2.8), undefined, { fov: 48, sy: 0.5 })),

  // ================================================================ S2 — LA RUE-STADE
  P("s1p1", "« Dans ma ville, deux commentateurs sportifs… » La rue-stade pastel ; Norbert en pyjama, la table le suit en triporteur", 1, 0, (c) =>
    trav(c, [4.6, 5.0, 13.6], [3.6, 4.2, 12.2], [0, 2.0, -4.5], [0, 1.8, -3.5], { fov: 50, sy: 0.48 })),
  P("s1p2", "« …commentent toute ma vie. » Norbert marche, Jacky et Brigitte hurlent dans son dos", 1, 6, (c) => {
    const n = pieds(c, "norbert");
    return plan(c, [n[0] - 3.8, 2.6, n[2] + 7.0], [n[0] + 0.1, 1.6, n[2] - 1.6], { fov: 47, sy: 0.47 });
  }),
  P("s1p3", "« Tout le monde trouve ça normal. » La OLA aux fenêtres et sur le trottoir, le chien et sa corne de brume", 1, 10, (c) => trav(c, [-1.4, 1.9, 6.6], [-1.9, 1.9, 6.0], [-5.4, 2.9, -13], undefined, { fov: 52, sy: 0.5 })),
  P("s1p4", "« Sauf moi. » Norbert, en pied, bras croisés", 1, 16, (c) => trav(c, [0.9, 2.1, 9.4], [0.7, 2.1, 8.9], [0, 1.35, 0.4], undefined, { sy: 0.51 })),

  // ================================================================ S3 — LA TARTINE
  P("s2p1", "« Norbert s'approche du grille-pain… » La cuisine : la table est SUR LE FRIGO ; murmure de golf", 2, 0, (c) => trav(c, cu(-0.4, 2.9, 10.4), cu(-0.5, 2.8, 9.8), cu(-0.1, 1.9, -3), undefined, { fov: 49, sy: 0.49 })),
  P("s2p2", "« Il tend la main… » Vers la tartine beurrée, avec amour", 2, 4, (c) => trav(c, cu(-2.6, 2.3, 6.2), cu(-2.4, 2.3, 5.7), cu(-1.6, 1.4, -2.3), undefined, { sy: 0.48 })),
  P("s2p3", "« OH NON ! » La tartine lui échappe : il jongle (gros plan)", 2, 8, (c) => plan(c, cu(-1.5, 2.3, 3.6), cu(-1.1, 2.3, -1.6), { fov: 42, sy: 0.46, flou: 0.002 })),
  P("s2p4", "« LA TARTINE ! » Elle tombe au ralenti ; Jacky debout sur la table, sur le frigo", 2, 12, (c) => trav(c, cu(-0.5, 2.5, 10.6), cu(-0.5, 2.4, 10.0), cu(0.0, 1.9, -2.6), undefined, { fov: 50, sy: 0.49 }), { continu: true }),
  P("s2p5", "« Côté beurre ! » SPLOTCH, au ras du sol", 2, 14, (c) => trav(c, cu(-2.9, 3.0, 5.6), cu(-2.7, 2.8, 5.2), cu(-1.1, 0.8, -1.5), undefined, { fov: 46, sy: 0.51 })),
  P("s2p6", "« Jacky… Côté beurre. » Les deux commentateurs, effondrés sur leur frigo", 2, 16, (c) => trav(c, cu(-1.0, 3.6, 5.2), cu(-0.8, 3.5, 4.7), cu(1.8, 2.9, -4.3), undefined, { fov: 45, sy: 0.47 })),
  P("s2p7", "« C'est terrible. » Norbert, les bras ballants, devant sa tartine", 2, 20, (c) => plan(c, cu(-2.7, 2.1, 5.9), cu(-1.1, 1.3, -1.9), { sy: 0.48 })),
  P("s2p8", "« C'est une tartine ! » Norbert, outré, vu depuis le frigo", 2, 21, (c) => trav(c, cu(3.4, 3.4, 4.0), cu(3.1, 3.2, 3.7), cu(-0.8, 1.4, -2.1), undefined, { sy: 0.48 })),
  P("s2p9", "« On revoit ça au ralenti. » RALENTI : la chute repasse, flèche de tactique à la craie", 2, 25, (c) => trav(c, cu(-1.2, 2.5, 7.8), cu(-1.2, 2.2, 6.9), cu(-1.15, 1.2, -1.7), undefined, { sy: 0.47 })),

  // ================================================================ S4 — LE BUS
  P("s3p1", "« Il court ! Le bus est là ! » Norbert sprinte vers nous, une chaussette verte, une rose", 3, 0, (c) => {
    const n = pieds(c, "norbert");
    return plan(c, [n[0] + 7.6, 2.0, n[2] - 0.9], [n[0], 1.4, n[2]], { fov: 47, sy: 0.48 });
  }),
  P("s3p2", "« Dix mètres ! Cinq mètres ! » De dos : le bus portes ouvertes, la table sur le toit de l'abribus", 3, 8, (c) => trav(c, [4.8, 2.0, -0.9], [8.6, 2.0, -0.7], [20.5, 2.5, -0.5], undefined, { fov: 50, sy: 0.47 })),
  P("s3p3", "« ET LE BUS DÉMARRE ! » Portes fermées au nez, le bus file, Norbert ventre à terre", 3, 14, (c) => trav(c, [33.4, 2.5, -1.2], [32.6, 2.4, -1.2], [24.4, 1.5, 1.7], undefined, { fov: 48, sy: 0.5 })),
  P("s3p4", "« Quatorzième défaite de suite contre le bus. » Norbert plié en deux, les commentateurs sur leur toit", 3, 19, (c) => trav(c, [11.6, 2.7, 4.4], [12.2, 2.6, 4.1], [22.6, 2.7, -0.5], undefined, { fov: 53, sy: 0.49 })),
  P("s3p5", "« Vous pouviez lui dire d'attendre ! » Norbert, furieux, le poing vers le toit", 3, 26, (c) => trav(c, [18.0, 2.2, 6.4], [18.5, 2.2, 6.1], [24.6, 1.45, 1.2], undefined, { sy: 0.48 })),
  P("s3p6", "« On reste neutres, Norbert. » Contre-plongée : Jacky, mains en l'air, sourire pincé", 3, 32, (c) => trav(c, [23.9, 1.8, 8.6], [23.7, 1.8, 8.1], [21.9, 3.3, -1.9], undefined, { fov: 47, sy: 0.51 })),

  // ================================================================ S5 — LE VESTIAIRE
  P("s4p1", "« Ah non. » Les deux têtes surgissent au-dessus de la porte des toilettes", 4, 0, (c) => trav(c, wc(0.7, 2.6, 8.6), wc(0.6, 2.6, 8.2), wc(-0.75, 1.8, -0.9), undefined, { fov: 50, sy: 0.49 })),
  P("s4p2", "« Pas aux toilettes ! » Norbert se dandine, genoux serrés", 4, 2, (c) => trav(c, wc(1.6, 2.1, 7.6), wc(1.4, 2.1, 7.2), wc(-1.3, 1.4, 0.7), undefined, { sy: 0.48 })),
  P("s4p3", "« Ambiance tendue dans le vestiaire. » Jacky chuchote, micro contre la moustache", 4, 6, (c) => trav(c, wc(1.3, 3.1, 6.6), wc(1.2, 3.1, 5.9), wc(0.2, 2.6, -1.6), undefined, { fov: 43, sy: 0.48 })),

  // ================================================================ S6 — CLÉMENCE
  P("s5p1", "« Et ce soir, enfin… » Lumière dorée : Norbert, transi, s'approche de Clémence", 5, 0, (c) => trav(c, [-1.2, 3.0, 9.8], [-1.8, 2.9, 9.2], [-4.2, 1.5, -5.4], [-4.7, 1.5, -5.4], { fov: 52, sy: 0.49 })),
  P("s5p2", "« …je parle à Clémence. » Elle arrose ses fleurs, se retourne ; des cœurs dans les yeux de Norbert", 5, 3, (c) => trav(c, [-8.4, 2.3, 4.8], [-8.0, 2.2, 4.2], [-5.9, 1.4, -5.3], [-5.8, 1.4, -5.3], { fov: 48, sy: 0.49 })),
  P("s5p3", "« Il transpire ! » La table surgit du BUISSON", 5, 8, (c) => trav(c, [-1.6, 2.7, 4.2], [-2.0, 2.6, 3.7], [-4.7, 1.6, -6.4], undefined, { fov: 46, sy: 0.48 })),
  P("s5p4", "« Des deux bras ! » Fontaines de sueur, Clémence curieuse", 5, 11, (c) => trav(c, [-5.8, 2.2, 5.0], [-5.6, 2.1, 4.4], [-5.0, 1.45, -5.2], undefined, { fov: 48, sy: 0.48 })),
  P("s5p5", "« Bonjour, je… » Norbert et Clémence, face à face", 5, 16, (c) => trav(c, [-4.0, 2.2, 4.4], [-4.3, 2.1, 3.9], [-5.8, 1.4, -5.2], undefined, { fov: 47, sy: 0.48 })),
  P("s5p6", "« …tu… bus. » Le visage de Norbert, perdu (gros plan)", 5, 18, (c) => {
    const h = teteDe(acteur(D(c), E(c).bus6 + 0.3, "norbert")!);
    return plan(c, [h[0] - 1.3, h[1] + 0.1, h[2] + 5.3 - 0.8 * lisse(c.p)], [h[0], h[1] - 0.1, h[2]], { fov: 40, sy: 0.44, flou: 0.002 });
  }),
  P("s5p7", "« OH LA BOULETTE ! » Jacky explose, Brigitte se cache le visage, le public se prend la tête", 5, 20, (c) => trav(c, [-6.0, 2.9, 3.6], [-6.0, 2.8, 3.1], [-5.35, 1.8, -8.8], undefined, { fov: 50, sy: 0.49 })),

  // ================================================================ S7 — LE CRAQUAGE
  P("s6p1", "« STOP ! » Norbert, bras en croix : tout se fige, même les gouttes", 6, 0, (c) => trav(c, [-4.4, 2.5, 5.8], [-4.5, 2.4, 5.2], [-4.75, 1.55, -5.6], undefined, { fov: 50, sy: 0.49 })),
  P("s6p2", "« Laissez-moi rater ma vie tranquille ! » Contre-plongée, il gesticule", 6, 3, (c) => trav(c, [-1.6, 1.4, 2.2], [-1.9, 1.3, 1.8], [-4.1, 1.45, -5], undefined, { sy: 0.48 })),
  P("s6p3", "« Alors, ils ont posé leurs micros. » Les deux, tête basse, posent leurs micros", 6, 8, (c) => trav(c, [2.9, 2.4, 2.4], [2.6, 2.3, 1.9], [0.5, 1.35, -6.9], undefined, { sy: 0.48 })),
  P("s6p4", "« Et ils sont partis. » Dos voûtés, ils emportent la table ; les micros restent par terre", 6, 14, (c) => trav(c, [-4.8, 2.7, 3.6], [-4.4, 2.6, 3.4], [3.2, 1.25, -2.8], [4.4, 1.25, -2.8], { fov: 48, sy: 0.48 })),
  P("s6p5", "« Et là, j'ai… » Norbert seul dans la rue vide, un papier à la main", 6, 18, (c) => trav(c, [-1.2, 2.5, 3.8], [-1.5, 2.4, 3.4], [-4.0, 1.4, -5], undefined, { fov: 46, sy: 0.48 })),
  P("s6p6", "« …lancé un papier dans la poubelle. » Vu de derrière la poubelle : la longue parabole", 6, 21, (c) => trav(c, [12.6, 3.4, -2.9], [12.2, 3.3, -3.0], [1.8, 2.5, -4.9], undefined, { fov: 46, sy: 0.49 })),
  P("s6p7", "« De dix mètres. » On suit le papier en l'air", 6, 27, (c) => {
    const b = papier(D(c), Math.min(c.T, E(c).vol1 - 0.02)) ?? [POUBELLE[0], 1.6, POUBELLE[2]];
    return plan(c, [b[0] - 1.8, 3.3, 4.2], [b[0] + 0.7, Math.max(1.6, b[1] * 0.75), b[2]], { fov: 46, sy: 0.45 });
  }),
  P("s6p8", "« Dedans. » Le papier tombe pile dans la poubelle ; le couvercle se referme tout seul (gros plan)", 6, 30, (c) => plan(c, [7.6, 4.3, 0.4], [6.0, 1.3, -5.0], { fov: 43, sy: 0.44, flou: 0.002 })),
  P("s6p9", "« Et personne n'a crié. » Norbert, bras levés puis ballants ; la rue vide, une feuille roule", 6, 31, (c) => trav(c, [-0.6, 3.6, 6.6], [0.2, 4.4, 9.0], [-3.4, 1.6, -5.2], [-2.6, 1.7, -5.2], { fov: 47, sy: 0.48 }), { continu: true }),

  // ================================================================ S8 — LE BUT
  P("s7p1", "« ET IL LA MET DEDANS ! » Clémence, debout sur son muret, hurle dans un micro", 7, 0, (c) => trav(c, [-3.2, 1.8, 2.6], [-3.4, 1.7, 2.1], [-6.6, 1.9, -7.0], undefined, { fov: 48, sy: 0.51 })),
  P("s7p2", "« DE DIX MÈTRES ! » Clémence en pied, contre-plongée", 7, 6, (c) => trav(c, [-7.0, 1.7, 1.2], [-7.2, 1.7, 0.7], [-8.4, 2.2, -7.8], undefined, { fov: 46, sy: 0.5 })),
  P("s7p3", "« QUEL HOMME ! » Norbert, bouche bée", 7, 10, (c) => trav(c, [-7.4, 2.1, 2.2], [-7.2, 2.1, 1.8], [-4.2, 1.4, -5], undefined, { sy: 0.48 })),
  P("s7p4", "« Clémence ? Toi aussi ? » Elle a sauté du muret, tout sourire", 7, 13, (c) => trav(c, [-4.4, 2.2, 4.2], [-4.6, 2.1, 3.7], [-4.95, 1.4, -5.1], undefined, { sy: 0.48 })),
  P("s7p5", "« ELLE LUI PREND… » La POUBELLE explose : Jacky et Brigitte jaillissent, couverts d'épluchures", 7, 18, (c) => trav(c, [3.0, 2.7, 4.6], [3.3, 2.6, 4.0], [5.7, 1.75, -5.0], undefined, { fov: 47, sy: 0.49 })),
  P("s7p6", "« …LA MAIN ! BRIGITTE ! » Les deux mains (gros plan)", 7, 22, (c) => plan(c, [-4.7, 1.8, -0.4 - 0.4 * lisse(c.p)], [-4.96, 1.3, -4.95], { fov: 37, sy: 0.45, flou: 0.002 }), { continu: true }),
  P("s7p7", "« On ne l'avait pas vu venir, Jacky ! » Confettis, toute la rue en fête", 7, 25, (c) => trav(c, [-14.2, 3.2, 2.0], [-13.6, 3.6, 2.6], [-0.2, 1.8, -6.0], undefined, { fov: 55, sy: 0.49 })),
  P("s7p8", "« Je pleure ! » Brigitte en larmes dans la poubelle, à côté de Jacky", 7, 33, (c) => trav(c, [7.6, 2.8, 4.0], [7.3, 2.7, 3.5], [6.0, 1.8, -5.0], undefined, { sy: 0.49 })),

  // ================================================================ S9 — À DEUX
  P("s8p1", "« Depuis, on commente à deux. » Vestes assorties, à LEUR table EN DIRECT", 8, 0, (c) => trav(c, [-29.8, 2.4, 5.2], [-29.4, 2.3, 4.7], [-26.3, 1.4, -4.0], undefined, { sy: 0.48 })),
  P("s8p2", "« Et Jacky descend l'escalier… » Il salue le public, tapis rouge, tribunes", 8, 5, (c) => trav(c, [-31.6, 3.0, 2.8], [-31.3, 2.9, 2.0], [-30.0, 2.3, -8.6], [-30.0, 2.1, -8.0], { fov: 48, sy: 0.48 })),
  P("s8p3", "« OH ! LA MARCHE ! » Il rate la marche : vrille complète, atterrissage dans le coussin rose", 8, 9, (c) => trav(c, [-33.0, 2.7, 4.6], [-32.8, 2.6, 4.2], [-29.8, 1.9, -6.8], undefined, { fov: 50, sy: 0.48 })),
  P("s8p4", "« On revoit ça au ralenti. » RALENTI : la vrille, flèche à la craie", 8, 13, (c) => trav(c, [-34.6, 2.7, 4.0], [-34.2, 2.6, 3.4], [-30.1, 1.8, -6.6], undefined, { fov: 48, sy: 0.49 })),
  P("s8p5", "« Et toi, quel moment de ta vie… » Norbert te montre du doigt, Clémence sourit", 8, 18, (c) => trav(c, [-29.0, 2.3, 4.0], [-28.8, 2.2, 3.4], [-26.2, 1.4, -4.2], undefined, { sy: 0.48 })),
  P("s8p6", "« …mérite un ralenti ? » Toute la ville : tribunes, escalier, confettis", 8, 27, (c) => trav(c, [-30.6, 4.2, 10.6], [-30.4, 5.2, 13.4], [-29.4, 2.0, -6.5], [-29.6, 2.2, -6.5], { fov: 52, sy: 0.48 })),
];
