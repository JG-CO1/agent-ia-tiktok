/**
 * Lieu « campus » — personnages et événements calés sur les MOTS de la scène 3 (indice 2, mots 0 à 175 ; `npx tsx scripts/mots.ts sportif-jordan`).
 *   QUAD : campus.mjq (Jordan, sac sur l'épaule, va au gymnase), campus.etu* (étudiants), campus.mjq3 (Jordan au panier extérieur, saisons), campus.mjq2 (il quitte le campus)
 *   GYM  : campus.mjg (Jordan), campus.s1-s3 (aînés, plus grands), campus.coach
 *   ARENE: campus.mj (Jordan), campus.eq1-3 (coéquipiers, maillot bleu ciel), campus.ad1-4 (adversaires gris / rouge sombre ; ad1 = grand joueur adverse), campus.arb, campus.coachA/B
 * Chronologie arène : entre-deux (m44) → course et jeu (m52-m69) → tableau « 63 – 62 » (m67-69) → « moins de vingt secondes » (m70) → passe (m76) → tir décisif au ralenti
 * (prise m78, lâcher ≈ m81, filet ≈ m85) → joie, étreintes (m86-m103) → trophée levé (m104-m123).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { T_MJ_UNIV, E_MJ } from "../../cast";
import { AX, GX, Y_PANIER, Z_PANIER_ARENE, Z_PANIER_GYM } from "./monde";

type Mot = (s: number, k: number) => number;
export const S = 2;

const PEAU = ["#E6B98F", "#B98056", "#8A5A3C", "#F1CDA6", "#6E4630"];
const CHEV = ["#17120F", "#4A3322", "#8A6A3C", "#2B2B2B", "#0C0A09"];
const bleu = (i: number): Tenue => ({ ...T_MJ_UNIV, peau: PEAU[i % 5], cheveux: CHEV[(i + 2) % 5] });
const aine = (i: number): Tenue => ({ genre: "figurant", peau: PEAU[(i + 1) % 5], haut: "#4F86C8", bas: "#E8EEF8", chaussures: "#F2F2F2", cheveux: CHEV[(i + 3) % 5] });
const gris = (i: number): Tenue => ({ genre: "figurant", peau: PEAU[(i + 2) % 5], haut: "#8E949F", bas: "#7B1F2E", chaussures: "#1B1B1F", cheveux: CHEV[i % 5] });
const T_ARBITRE: Tenue = { genre: "figurant", peau: "#E0B898", haut: "#2A2D35", bas: "#3B3F49", chaussures: "#101014", cheveux: "#7A7A7A" };
const T_COACH_A: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#26324F", bas: "#1F2740", chaussures: "#101014", cheveux: "#8A8A8A" };
const T_COACH_B: Tenue = { genre: "figurant", peau: "#D6A47E", haut: "#3A3A42", bas: "#2A2A32", chaussures: "#101014", cheveux: "#2B2B2B" };
const T_COACH_G: Tenue = { genre: "figurant", peau: "#E0B898", haut: "#2E5AA8", bas: "#23262F", chaussures: "#F2F2F2", cheveux: "#9A9A9A" };
const pull = (i: number): Tenue => ({ genre: "figurant", peau: PEAU[i % 5], haut: ["#C8622B", "#7A8C3E", "#4A6FA5", "#B8404A", "#D9A23A"][i % 5], bas: ["#3A3F4E", "#5A4A3A", "#2F3A55"][i % 3], chaussures: "#2A2420", cheveux: CHEV[(i + 1) % 5], sac: i % 2 ? "#6A4A2E" : undefined });
const T_MJ_SAC: Tenue = { ...T_MJ_UNIV, haut: "#C9CCD4", bas: "#2F3A55", sac: "#3A5A8F" }; // arrivée sur le campus : civil (pas encore de maillot)

// ------------------------------------------------------------------ Repères
export const G = (x: number, z: number): V3 => [GX + x, 0, z];
export const A = (x: number, z: number): V3 => [AX + x, 0, z];
export const GYM_PORTE_Q: V3 = [37.0, 0, -2];
export const POS_TIR_ARENE: V3 = A(5.9, 15.2);
export const PANIER_ARENE: V3 = [AX, Y_PANIER, Z_PANIER_ARENE];
export const PANIER_GYM_S: V3 = [GX, Y_PANIER, Z_PANIER_GYM];
export const PANIER_GYM_N: V3 = [GX, Y_PANIER, -Z_PANIER_GYM];
export const POS_TIR_GYM_J: V3 = G(2.6, -8.3);
export const POS_TIR_GYM_S1: V3 = G(2.2, 5.3);
export const PANIER_Q: V3 = [-21, Y_PANIER, 24.5];
export const POS_TIR_Q: V3 = [-21 + 1.6, 0, 31.5];

export function evenements(mot: Mot): Record<string, number> {
  const catcher = mot(S, 78) + 0.05;
  const rise = catcher + 0.2;
  const rel = mot(S, 81) + 0.35;
  return {
    campus_s: mot(S, 0),
    campus_gym: mot(S, 10),
    campus_gymTir: mot(S, 28),
    campus_coup: mot(S, 24),
    campus_ext: mot(S, 40),
    campus_toss: mot(S, 44) + 0.5,
    campus_tip: mot(S, 44) + 1.7,
    campus_tableau: mot(S, 66),
    campus_chrono: mot(S, 70),
    campus_passe: mot(S, 76),
    campus_prise: catcher,
    campus_rise: rise,
    campus_rel: rel,
    campus_net: mot(S, 85) + 0.05,
    campus_land: 2 * rel - rise,
    campus_pts: mot(S, 88),
    campus_joie: mot(S, 86),
    campus_trophee: mot(S, 104),
    campus_trophee1: mot(S, 114),
    campus_saison: mot(S, 124),
    campus_tr83: mot(S, 142),
    campus_tr84: mot(S, 145),
    campus_depart: mot(S, 146),
    campus_fin: mot(S, 175) + 1.6,
    campus_ext2: mot(S, 133),
  };
}

const st = (p: V3, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ...e });
/** Suite d'étapes qui relie des points à vitesse `v` à partir de `t0` (mode marche ou course selon la vitesse demandée). */
function trajet(pts: V3[], t0: number, v: number, mode: "marche" | "course" = "marche", ryFin?: number): Etape[] {
  const out: Etape[] = [st(pts[0], t0)];
  let t = t0;
  for (let i = 1; i < pts.length; i++) {
    t += duree(pts[i - 1], pts[i], v);
    out.push(st(pts[i], t, { mode, ...(i === pts.length - 1 && ryFin !== undefined ? { ry: ryFin } : {}) }));
  }
  return out;
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.campus_s - 1;
  const tEnd = ev.campus_fin + 8;
  const h: Habitant[] = [];

  // ================= QUAD
  // Jordan arrive à pied (civil, sac sur l'épaule) et rejoint le gymnase
  h.push({ id: "campus.mjq", tenue: T_MJ_SAC, graine: 0.31, echelle: E_MJ, etapes: [...trajet([[10, 0, 1.2], [30, 0, -0.4], GYM_PORTE_Q], t0, 3.9), st(GYM_PORTE_Q, ev.campus_gym + 3, { ry: PI2 })] });
  // étudiants : promenades lentes sur les allées
  h.push({ id: "campus.etu1", tenue: pull(0), graine: 0.12, etapes: trajet([[2, 0, 88], [2, 0, 1], [2, 0, -46]], t0, 2.6) });
  h.push({ id: "campus.etu2", tenue: pull(1), graine: 0.52, etapes: trajet([[-2.4, 0, -44], [-2.4, 0, 20], [-2.4, 0, 96]], t0 + 8, 2.5) });
  h.push({ id: "campus.etu3", tenue: pull(2), graine: 0.74, etapes: trajet([[-42, 0, 2.4], [-5, 0, 2.4], [28, 0, 2.4]], t0 - 8, 2.4) });
  h.push({ id: "campus.etu4", tenue: pull(3), graine: 0.33, etapes: trajet([[30, 0, -2.4], [3, 0, -2.4], [-36, 0, -2.4]], t0 - 4, 2.4) });
  h.push({ id: "campus.etu5", tenue: pull(4), graine: 0.91, etapes: trajet([[3.2, 0, 70], [3.2, 0, 30], [3.2, 0, -30]], t0 + 20, 2.5) });
  h.push({ id: "campus.etu6", tenue: pull(5), graine: 0.61, etapes: trajet([[-30, 0, 5.2], [10, 0, 5.2], [38, 0, 5.2]], t0 + 30, 2.3) });
  // Jordan au panier extérieur pendant les deux saisons supplémentaires
  h.push({ id: "campus.mjq3", tenue: T_MJ_UNIV, graine: 0.45, echelle: E_MJ, etapes: [st(POS_TIR_Q, ev.campus_saison - 1, { ry: Math.PI + 0.04 }), st(POS_TIR_Q, tEnd, { ry: Math.PI + 0.04 })] });
  // Jordan quitte le campus : grande allée vers le portail, sac sur l'épaule
  h.push({ id: "campus.mjq2", tenue: T_MJ_SAC, graine: 0.77, echelle: E_MJ, etapes: [st([0.4, 0, 22], ev.campus_depart - 3, { ry: 0 }), ...trajet([[0.4, 0, 22], [0.4, 0, 30], [0.2, 0, 78]], ev.campus_depart + 1.4, 3.2)] });

  // ================= GYMNASE
  // aînés : l'un tire en cycle, un autre dribble, le troisième attend
  h.push({ id: "campus.s1", tenue: aine(0), graine: 0.2, echelle: 1.08, etapes: [st(POS_TIR_GYM_S1, ev.campus_gym - 1, { ry: Math.atan2(PANIER_GYM_S[0] - POS_TIR_GYM_S1[0], PANIER_GYM_S[2] - POS_TIR_GYM_S1[2]) }), st(POS_TIR_GYM_S1, tEnd)] });
  h.push({ id: "campus.s2", tenue: aine(1), graine: 0.4, echelle: 1.1, etapes: [st(G(-4.2, 0.5), ev.campus_gym - 1, { ry: 0.5 }), st(G(-4.2, 0.5), tEnd)] });
  h.push({ id: "campus.s3", tenue: aine(2), graine: 0.65, echelle: 1.07, etapes: [st(G(4.8, 1.8), ev.campus_gym - 1, { ry: -2.2 }), st(G(4.8, 1.8), tEnd)] });
  h.push({ id: "campus.coach", tenue: T_COACH_G, graine: 0.9, etapes: [st(G(-10.6, 4.0), ev.campus_gym - 1, { ry: 1.45 }), st(G(-10.6, 4.0), tEnd)] });
  // Jordan : d'abord au fond, ballon sous le bras ; puis au panier du bout
  const tMarcheGym = ev.campus_gymTir - 1.6;
  h.push({
    id: "campus.mjg",
    tenue: T_MJ_UNIV,
    graine: 0.31,
    echelle: E_MJ,
    etapes: [
      st(G(8.2, 7.8), ev.campus_gym - 1, { ry: 2.2 }),
      st(G(8.2, 7.8), tMarcheGym),
      ...trajet([G(8.2, 7.8), G(7.0, -2.0), POS_TIR_GYM_J], tMarcheGym, 3.4, "marche", Math.atan2(PANIER_GYM_N[0] - POS_TIR_GYM_J[0], PANIER_GYM_N[2] - POS_TIR_GYM_J[2])).slice(1),
      st(POS_TIR_GYM_J, tEnd),
    ],
  });

  // ================= ARENE : positions de départ (entre-deux), course vers le panier nord (z = -20), retour vers le panier sud, mise en place
  const tipEnd = ev.campus_tip + 0.8;
  const tCourse1 = tipEnd + 0.2;
  const tPose = ev.campus_chrono - 0.6; // tout le monde en place
  const mi = (id: string, tenue: Tenue, g: number, depart: V3, mid: V3, fin: V3, ech = 1): Habitant => ({
    id,
    tenue,
    graine: g,
    echelle: ech,
    etapes: [
      st(depart, t0, { ry: 0 }),
      st(depart, tCourse1),
      st(mid, tCourse1 + duree(depart, mid, 6.2), { mode: "course" }),
      st(mid, ev.campus_tableau - 1.5, { ry: 0 }),
      st(fin, ev.campus_tableau - 1.5 + duree(mid, fin, 5.2), { mode: "course" }),
      st(fin, tPose - 0.001, { ry: undefined }),
      st(fin, ev.campus_joie - 0.01),
    ],
  });
  const fin = (id: string, p: V3, ry: number) => ({ p, ry });
  void fin;
  // Jordan : reste dans le jeu puis prend sa position d'ailier
  h.push({
    id: "campus.mj",
    tenue: T_MJ_UNIV,
    graine: 0.31,
    echelle: E_MJ,
    etapes: [
      st(A(4.5, -3.6), t0, { ry: 2.4 }),
      st(A(4.5, -3.6), tCourse1),
      st(A(7.0, -13.5), tCourse1 + duree(A(4.5, -3.6), A(7.0, -13.5), 6.4), { mode: "course" }),
      st(A(7.0, -13.5), ev.campus_tableau - 1.5),
      st(A(6.4, 12.0), ev.campus_tableau - 1.5 + duree(A(7.0, -13.5), A(6.4, 12.0), 5.4), { mode: "course" }),
      st(POS_TIR_ARENE, tPose, { mode: "marche", ry: Math.atan2(PANIER_ARENE[0] - POS_TIR_ARENE[0], PANIER_ARENE[2] - POS_TIR_ARENE[2]) }),
      st(POS_TIR_ARENE, ev.campus_land + 0.1),
      // joie : il court retrouver ses coéquipiers au centre pour le trophée
      ...trajet([POS_TIR_ARENE, A(2.8, 8), A(0.7, 1.5)], ev.campus_land + 0.4, 5.6, "course", Math.PI).slice(1),
      st(A(0.7, 1.5), tEnd),
    ],
  });
  h.push(mi("campus.eq1", bleu(1), 0.14, A(-0.9, -0.9), A(-1.5, -9.0), A(-1.8, 7.5), 1.07));
  h.push(mi("campus.eq2", bleu(2), 0.28, A(-5.2, 2.8), A(-7.5, -11.0), A(-7.2, 15.5)));
  h.push(mi("campus.eq3", bleu(3), 0.57, A(2.0, 5.6), A(0.5, -16.0), A(-1.0, 17.8)));
  h.push(mi("campus.ad1", gris(0), 0.36, A(0.9, 0.9), A(1.5, -12.5), A(1.2, 18.6), 1.12));
  h.push(mi("campus.ad2", gris(1), 0.49, A(-6.0, -4.0), A(-3.5, -10.0), A(3.6, 12.8)));
  h.push(mi("campus.ad3", gris(2), 0.83, A(6.4, 3.2), A(4.5, -9.0), A(-4.5, 12.0)));
  h.push(mi("campus.ad4", gris(3), 0.71, A(-3.4, 9.0), A(-5.0, -14.0), A(-6.0, 19.2)));
  // arbitre : suit le jeu de loin sur le côté, puis hors-champ
  h.push({ id: "campus.arb", tenue: T_ARBITRE, graine: 0.5, etapes: [st(A(0, 0), t0, { ry: 0 }), st(A(0, 0), tCourse1), st(A(-9.5, -6.0), tCourse1 + 2.4, { mode: "course" }), st(A(-9.5, 9.0), ev.campus_tableau, { mode: "marche" }), st(A(-9.8, 10.0), tEnd, { ry: 1.5 })] });
  h.push({ id: "campus.coachA", tenue: T_COACH_A, graine: 0.21, etapes: [st(A(-15.2, -7.0), t0, { ry: 1.4 }), st(A(-15.2, -7.0), tEnd)] });
  h.push({ id: "campus.coachB", tenue: T_COACH_B, graine: 0.61, etapes: [st(A(15.2, 3.5), t0, { ry: -1.4 }), st(A(15.2, 3.5), tEnd)] });

  // après la joie : coéquipiers au centre pour le trophée (ils courent vers lui)
  const ct = ev.campus_land + 0.2;
  const cible: Record<string, V3> = { "campus.eq1": A(-1.8, 2.6), "campus.eq2": A(-2.6, -0.8), "campus.eq3": A(2.9, -0.2), "campus.ad2": A(-8.5, 12.5), "campus.ad3": A(8.0, 10.5) };
  for (const hh of h) {
    const c = cible[hh.id];
    if (!c) continue;
    const dernier = hh.etapes[hh.etapes.length - 1];
    hh.etapes.push(st(dernier.p, ct, { ry: dernier.ry }), ...trajet([dernier.p, c], ct, 5.4, "course", Math.PI * 0.8).slice(1), st(c, tEnd));
  }
  return h;
}
const PI2 = Math.PI / 2;
