/**
 * Lieu « campus » — personnages et événements calés sur les MOTS de la scène 3 (indice 2, mots 0 à 175 ; `npx tsx scripts/mots.ts sportif-jordan`).
 *   QUAD  : campus.mjq (Jordan arrive à pied vers le gymnase), campus.etu1-6 (étudiants), campus.mjq3 (il tire au panier extérieur, saisons), campus.mjq2 (il quitte le campus)
 *   GYM   : campus.mjg (Jordan), campus.s1-s3 (aînés, plus grands), campus.coach
 *   ARENE : campus.mj (Jordan), campus.eq1-3 (coéquipiers, maillot bleu ciel), campus.ad1-4 (adversaires gris / rouge sombre ; ad1 = grand joueur), campus.arb, campus.coachA/B
 * Chronologie arène : entre-deux (m48) → course et jeu → tableau « 63 – 62 » (m67) → « moins de vingt secondes » (m70) → passe (m74) → prise du ballon (m78)
 * → tir décisif au ralenti (élan m78+, lâcher ≈ m81, filet ≈ m85) → joie, étreintes → trophée levé (m104-m123).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { T_MJ_UNIV, E_MJ } from "../../cast";
import { AX, GX, Y_PANIER, Z_PANIER_ARENE, Z_PANIER_GYM } from "./monde";
import { cycles, type Tir } from "./tir";

type Mot = (s: number, k: number) => number;
export const S = 2;
const PI = Math.PI;

const PEAU = ["#E6B98F", "#B98056", "#8A5A3C", "#F1CDA6", "#6E4630"];
const CHEV = ["#17120F", "#4A3322", "#8A6A3C", "#2B2B2B", "#0C0A09"];
const bleu = (i: number): Tenue => ({ genre: "figurant", peau: PEAU[i % 5], haut: "#7FB2E5", bas: "#F2F2F2", chaussures: "#F2F2F2", cheveux: CHEV[(i + 2) % 5] });
const aine = (i: number): Tenue => ({ genre: "figurant", peau: PEAU[(i + 1) % 5], haut: "#4F86C8", bas: "#E8EEF8", chaussures: "#F2F2F2", cheveux: CHEV[(i + 3) % 5] });
const gris = (i: number): Tenue => ({ genre: "figurant", peau: PEAU[(i + 2) % 5], haut: "#8E949F", bas: "#7B1F2E", chaussures: "#1B1B1F", cheveux: CHEV[i % 5] });
const T_ARBITRE: Tenue = { genre: "figurant", peau: "#E0B898", haut: "#2A2D35", bas: "#3B3F49", chaussures: "#101014", cheveux: "#7A7A7A" };
const T_COACH_A: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#26324F", bas: "#1F2740", chaussures: "#101014", cheveux: "#8A8A8A" };
const T_COACH_B: Tenue = { genre: "figurant", peau: "#D6A47E", haut: "#3A3A42", bas: "#2A2A32", chaussures: "#101014", cheveux: "#2B2B2B" };
const T_COACH_G: Tenue = { genre: "figurant", peau: "#E0B898", haut: "#2E5AA8", bas: "#23262F", chaussures: "#F2F2F2", cheveux: "#9A9A9A" };
const pull = (i: number): Tenue => ({ genre: "figurant", peau: PEAU[i % 5], haut: ["#C8622B", "#7A8C3E", "#4A6FA5", "#B8404A", "#D9A23A"][i % 5], bas: ["#3A3F4E", "#5A4A3A", "#2F3A55"][i % 3], chaussures: "#2A2420", cheveux: CHEV[(i + 1) % 5], sac: i % 2 ? "#6A4A2E" : undefined });
const T_MJ_SAC: Tenue = { ...T_MJ_UNIV, haut: "#C9CCD4", bas: "#2F3A55", sac: "#3A5A8F" }; // civil, sac sur l'épaule

// ------------------------------------------------------------------ Repères
export const G = (x: number, z: number): V3 => [GX + x, 0, z];
export const A = (x: number, z: number): V3 => [AX + x, 0, z];
export const GYM_PORTE_Q: V3 = [37.0, 0, -2];
export const POS_TIR_ARENE: V3 = A(5.9, 15.2);
export const PANIER_ARENE: V3 = [AX, Y_PANIER, Z_PANIER_ARENE];
export const PANIER_GYM_S: V3 = [GX, Y_PANIER, Z_PANIER_GYM];
export const PANIER_GYM_N: V3 = [GX, Y_PANIER, -Z_PANIER_GYM];
export const POS_TIR_GYM_J: V3 = G(2.4, -8.2);
export const POS_TIR_GYM_S1: V3 = G(-2.0, 7.4);
export const PANIER_Q: V3 = [-21, Y_PANIER, 24.5];
export const POS_TIR_Q: V3 = [-21 + 1.2, 0, 30.2];
export const REPOS_GYM_J: V3 = G(7.4, -1.2);
const ry = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

export function evenements(mot: Mot): Record<string, number> {
  const prise = mot(S, 78);
  const rise = prise + 0.25;
  const rel = mot(S, 81) + 0.35;
  const net = mot(S, 85) + 0.05;
  return {
    campus_s: mot(S, 0),
    campus_gym: mot(S, 14),
    campus_walk: mot(S, 24),
    campus_gymTir: mot(S, 30),
    campus_gymFin: mot(S, 40),
    campus_ext: mot(S, 40),
    campus_toss: mot(S, 48) + 0.3,
    campus_tip: mot(S, 48) + 1.0,
    campus_tableau: mot(S, 67),
    campus_chrono: mot(S, 70),
    campus_passe: mot(S, 74) + 0.3,
    campus_prise: prise,
    campus_rise: rise,
    campus_rel: rel,
    campus_net: net,
    campus_land: 2 * rel - rise,
    campus_pts: mot(S, 88),
    campus_joie: net + 0.05,
    campus_trophee: mot(S, 104),
    campus_trophee1: mot(S, 114),
    campus_saison: mot(S, 124),
    campus_ext2: mot(S, 133),
    campus_tr83: mot(S, 135),
    campus_pl83: mot(S, 141),
    campus_tr84: mot(S, 143),
    campus_pl84: mot(S, 145),
    campus_depart: mot(S, 146),
    campus_fin: mot(S, 175) + 1.6,
  };
}

/** Tir décisif de l'arène (ralenti). */
export const tirDecisif = (ev: Record<string, number>): Tir => ({ p: POS_TIR_ARENE, h: PANIER_ARENE, tG: ev.campus_prise, tRise: ev.campus_rise, tRel: ev.campus_rel, tNet: ev.campus_net, tLand: ev.campus_land, tNext: ev.campus_net + 4, saut: 1.15, arc: 2.3 });
/** Tirs d'entraînement du gymnase : Jordan (panier nord) et un aîné (panier sud). */
export const tirsGymJ = (ev: Record<string, number>): Tir[] => cycles(POS_TIR_GYM_J, PANIER_GYM_N, ev.campus_gymTir, ev.campus_gymTir + 8, 2.7, 1.0);
export const tirsGymS1 = (ev: Record<string, number>): Tir[] => cycles(POS_TIR_GYM_S1, PANIER_GYM_S, ev.campus_gym - 1.2, ev.campus_gym + 14, 2.9, 0.9);
/** Tirs de Jordan au panier extérieur du quad (deux saisons de plus). */
export const tirsQuad = (ev: Record<string, number>): Tir[] => cycles(POS_TIR_Q, PANIER_Q, ev.campus_saison - 0.2, ev.campus_ext2 + 1, 2.6, 1.0);

const st = (p: V3, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ...e });
/** Suite d'étapes qui relie des points à vitesse `v` à partir de `t0`. */
function trajet(pts: V3[], t0: number, v: number, mode: "marche" | "course" = "marche", ryFin?: number): Etape[] {
  const out: Etape[] = [st(pts[0], t0)];
  let t = t0;
  for (let i = 1; i < pts.length; i++) {
    t += duree(pts[i - 1], pts[i], v);
    out.push(st(pts[i], t, { mode, ...(i === pts.length - 1 && ryFin !== undefined ? { ry: ryFin } : {}) }));
  }
  return out;
}
/** Va-et-vient entre des points jusqu'à `tFin` (les passants ne s'arrêtent jamais). */
function allerRetour(pts: V3[], t0: number, v: number, tFin: number): Etape[] {
  const seq: V3[] = [...pts];
  for (let i = 0; i < 12; i++) seq.push(...(i % 2 ? pts.slice(1) : pts.slice(0, -1).reverse().slice(0)));
  const e = trajet(seq, t0, v);
  return e.filter((x, i) => x.t <= tFin || (e[i - 1] && e[i - 1].t <= tFin));
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.campus_s - 1;
  const tEnd = ev.campus_fin + 8;
  const h: Habitant[] = [];

  // ================= QUAD
  // Jordan arrive à pied (civil, sac sur l'épaule) et rejoint la porte du gymnase
  h.push({ id: "campus.mjq", tenue: T_MJ_SAC, graine: 0.31, echelle: E_MJ, etapes: [st([15.5, 0, 3.4], t0, { ry: PI / 2 }), ...trajet([[15.5, 0, 3.4], [28, 0, 1.2], GYM_PORTE_Q], ev.campus_s, 3.35), st(GYM_PORTE_Q, tEnd, { ry: PI / 2 })] });
  // étudiants : promenades sur les allées, en va-et-vient
  h.push({ id: "campus.etu1", tenue: pull(0), graine: 0.12, etapes: allerRetour([[2.6, 0, 70], [2.6, 0, 3], [2.6, 0, -46]], t0 - 20, 2.6, tEnd) });
  h.push({ id: "campus.etu2", tenue: pull(1), graine: 0.52, etapes: allerRetour([[-2.4, 0, -44], [-2.4, 0, 20], [-2.4, 0, 90]], t0, 2.5, tEnd) });
  h.push({ id: "campus.etu3", tenue: pull(2), graine: 0.74, etapes: allerRetour([[-42, 0, 2.6], [-5, 0, 2.6], [28, 0, 2.6]], t0 - 8, 2.4, tEnd) });
  h.push({ id: "campus.etu4", tenue: pull(3), graine: 0.33, etapes: allerRetour([[30, 0, -2.6], [3, 0, -2.6], [-36, 0, -2.6]], t0 - 4, 2.4, tEnd) });
  h.push({ id: "campus.etu5", tenue: pull(4), graine: 0.91, etapes: allerRetour([[3.4, 0, 70], [3.4, 0, 30], [3.4, 0, -30]], t0 + 6, 2.5, tEnd) });
  h.push({ id: "campus.etu6", tenue: pull(5), graine: 0.61, etapes: allerRetour([[-30, 0, 5.4], [10, 0, 5.4], [38, 0, 5.4]], t0 + 14, 2.3, tEnd) });
  // Jordan au panier extérieur pendant les deux saisons supplémentaires
  h.push({ id: "campus.mjq3", tenue: T_MJ_UNIV, graine: 0.45, echelle: E_MJ, etapes: [st(POS_TIR_Q, ev.campus_saison - 1, { ry: ry(POS_TIR_Q, PANIER_Q) }), st(POS_TIR_Q, tEnd, { ry: ry(POS_TIR_Q, PANIER_Q) })] });
  // Jordan quitte le campus : grande allée vers le portail, sac sur l'épaule
  h.push({ id: "campus.mjq2", tenue: T_MJ_SAC, graine: 0.77, echelle: E_MJ, etapes: [st([0.5, 0, 6], ev.campus_depart - 1.6, { ry: 0 }), ...trajet([[0.5, 0, 6], [0.5, 0, 30], [0.2, 0, 80]], ev.campus_depart - 1.6, 3.0)] });

  // ================= GYMNASE
  h.push({ id: "campus.s1", tenue: aine(0), graine: 0.2, echelle: 1.08, etapes: [st(POS_TIR_GYM_S1, ev.campus_gym - 1, { ry: ry(POS_TIR_GYM_S1, PANIER_GYM_S) }), st(POS_TIR_GYM_S1, tEnd)] });
  h.push({ id: "campus.s2", tenue: aine(1), graine: 0.4, echelle: 1.1, etapes: [st(G(-6.2, -1.0), ev.campus_gym - 1, { ry: 0.6 }), st(G(-6.2, -1.0), tEnd)] });
  h.push({ id: "campus.s3", tenue: aine(2), graine: 0.65, echelle: 1.07, etapes: [st(G(5.2, 5.8), ev.campus_gym - 1, { ry: -2.4 }), st(G(5.2, 5.8), tEnd)] });
  h.push({ id: "campus.coach", tenue: T_COACH_G, graine: 0.9, etapes: [st(G(-12.4, 4.0), ev.campus_gym - 1, { ry: 1.45 }), st(G(-12.4, 4.0), tEnd)] });
  // Jordan : au fond avec le ballon sous le bras ; puis il rejoint le panier du bout
  h.push({
    id: "campus.mjg",
    tenue: T_MJ_UNIV,
    graine: 0.31,
    echelle: E_MJ,
    etapes: [
      st(REPOS_GYM_J, ev.campus_gym - 1, { ry: 2.0 }),
      st(REPOS_GYM_J, ev.campus_walk),
      ...trajet([REPOS_GYM_J, POS_TIR_GYM_J], ev.campus_walk, 2.4, "marche", ry(POS_TIR_GYM_J, PANIER_GYM_N)).slice(1),
      st(POS_TIR_GYM_J, tEnd, { ry: ry(POS_TIR_GYM_J, PANIER_GYM_N) }),
    ],
  });

  // ================= ARENE
  const tCourse1 = ev.campus_tip + 0.8;
  const tBack = ev.campus_tableau - 3.5;
  const tPose = ev.campus_chrono - 0.6;
  const tJoie = ev.campus_net + 0.15;
  const mi = (id: string, tenue: Tenue, g: number, depart: V3, mid: V3, fin: V3, cible: V3, ech = 1): Habitant => {
    const e: Etape[] = [
      st(depart, t0, { ry: PI * 0.5 }),
      st(depart, tCourse1),
      st(mid, tCourse1 + duree(depart, mid, 6.0), { mode: "course" }),
      st(mid, tBack),
      st(fin, tBack + duree(mid, fin, 5.4), { mode: "course" }),
      st(fin, tJoie, { ry: ry(fin, PANIER_ARENE) }),
      st(fin, tJoie + 0.1),
      ...trajet([fin, cible], tJoie + 0.1, 5.0, "course", PI * 0.9).slice(1),
      st(cible, tEnd),
    ];
    return { id, tenue, graine: g, echelle: ech, etapes: e };
  };
  const CENTRE = A(0.4, 1.2);
  // Jordan : jeu, retour, position d'ailier, tir, puis il court retrouver ses coéquipiers
  const MJ_MID = A(7.0, -13.5);
  const MJ_RET = A(6.6, 12.2);
  h.push({
    id: "campus.mj",
    tenue: T_MJ_UNIV,
    graine: 0.31,
    echelle: E_MJ,
    etapes: [
      st(A(4.5, -3.6), t0, { ry: 2.4 }),
      st(A(4.5, -3.6), tCourse1),
      st(MJ_MID, tCourse1 + duree(A(4.5, -3.6), MJ_MID, 6.2), { mode: "course" }),
      st(MJ_MID, tBack),
      st(MJ_RET, tBack + duree(MJ_MID, MJ_RET, 5.4), { mode: "course" }),
      st(POS_TIR_ARENE, tPose, { mode: "marche", ry: ry(POS_TIR_ARENE, PANIER_ARENE) }),
      st(POS_TIR_ARENE, ev.campus_land + 0.25, { ry: ry(POS_TIR_ARENE, PANIER_ARENE) }),
      ...trajet([POS_TIR_ARENE, A(2.8, 8.0), A(1.6, 3.4)], ev.campus_land + 0.25, 5.6, "course", PI).slice(1),
      st(A(1.6, 3.4), tEnd, { ry: PI }),
    ],
  });
  h.push(mi("campus.eq1", bleu(1), 0.14, A(-0.95, -0.95), A(-1.5, -9.0), A(-1.8, 8.0), A(-1.4, 4.0), 1.07));
  h.push(mi("campus.eq2", bleu(2), 0.28, A(-5.2, 2.8), A(-7.5, -11.0), A(-7.0, 15.0), A(-2.8, 1.4)));
  h.push(mi("campus.eq3", bleu(3), 0.57, A(2.0, 5.6), A(0.5, -16.0), A(-1.2, 17.0), A(3.2, 1.8)));
  h.push(mi("campus.ad1", gris(0), 0.36, A(0.95, 0.95), A(1.5, -12.5), A(3.9, 16.9), A(-6.4, 11.0), 1.12));
  h.push(mi("campus.ad2", gris(1), 0.49, A(-6.0, -4.0), A(-3.5, -10.0), A(-4.0, 12.6), A(-9.2, 6.8)));
  h.push(mi("campus.ad3", gris(2), 0.83, A(6.4, 3.2), A(4.5, -9.0), A(-1.2, 10.4), A(8.4, 6.8)));
  h.push(mi("campus.ad4", gris(3), 0.71, A(-3.4, 9.0), A(-5.0, -14.0), A(-6.6, 18.8), A(7.4, 11.0)));
  // arbitre : en bord de terrain
  h.push({ id: "campus.arb", tenue: T_ARBITRE, graine: 0.5, etapes: [st(A(0, 0), t0, { ry: 0 }), st(A(0, 0), tCourse1 - 0.6), st(A(-9.5, -6.0), tCourse1 + 1.4, { mode: "course" }), st(A(-9.5, 9.0), tBack + 1.0, { mode: "marche" }), st(A(-9.6, 10.0), tEnd, { ry: 1.5 })] });
  h.push({ id: "campus.coachA", tenue: T_COACH_A, graine: 0.21, etapes: [st(A(-15.2, -7.0), t0, { ry: 1.4 }), st(A(-15.2, -7.0), ev.campus_trophee - 4), ...trajet([A(-15.2, -7.0), A(-6.0, 0.4), A(-1.4, 1.8)], ev.campus_trophee - 4, 3.6, "marche", -0.6).slice(1), st(A(-1.4, 1.8), tEnd, { ry: -0.6 })] });
  h.push({ id: "campus.coachB", tenue: T_COACH_B, graine: 0.61, etapes: [st(A(15.2, 3.5), t0, { ry: -1.4 }), st(A(15.2, 3.5), tEnd)] });
  return h;
}
