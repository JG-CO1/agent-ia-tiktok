/**
 * Lieu « olympique » — personnages et événements calés sur les MOTS de la scène 5 (indice 4, mots 78 à 161 ; `npx tsx scripts/mots.ts sportif-jordan`).
 *   olympique.mj          Michael Jordan (cast.ts, tenue olympique : maillot et short bleu marine, sans numéro ni inscription)
 *   olympique.c1..c11     les onze coéquipiers (maillots marine/blanc génériques)
 *   olympique.coach       l'entraîneur : silhouette sombre au bord du terrain (jamais de dialogue)
 *   olympique.a1..a3      trois adversaires aux couleurs génériques (turquoise/gris) pour le match rapide
 * Déroulé : 78 arrivée (Jordan sort du tunnel) → 87 la sélection en ligne → 95 l'entraîneur → 107 match (dribble, passe, dunk) → 120 trio de joie →
 * 131 podium doré qui monte → 138 huit pastilles → 148 « +44 » → 152 médailles (1992, puis 1984 qui s'ajoute).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { T_MJ_OLYMPIQUE, E_MJ } from "../../cast";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;
export const S = 4; // indice de la scène

const SEC = { fonce: "#6B4430", brun: "#8A5A3C", mi: "#A06A45", clair: "#C98F63", pale: "#E6B48C" };
const MARINE = "#1F3F8F";
const BLANC = "#F2F2F2";
const tm = (peau: string, cheveux: string, inverse = false): Tenue => ({
  genre: "figurant",
  peau,
  haut: inverse ? BLANC : MARINE,
  bas: inverse ? MARINE : BLANC,
  chaussures: "#F2F2F2",
  cheveux,
});
export const T_COACH: Tenue = { genre: "figurant", peau: "#6A4A38", haut: "#10142A", bas: "#10142A", chaussures: "#0B0B10", cheveux: "#B9BCC4" };
export const T_ADV: Tenue = { genre: "figurant", peau: "#B07A52", haut: "#1FA3A8", bas: "#D8DCE2", chaussures: "#F2F2F2", cheveux: "#17120F" };
const COEQUIPIERS: Array<{ t: Tenue; e: number; slot: number }> = [
  { t: tm(SEC.fonce, "#0C0A09"), e: 1.04, slot: 0 },
  { t: tm(SEC.pale, "#6A4A28", true), e: 1.06, slot: 1 },
  { t: tm(SEC.brun, "#0C0A09"), e: 1.0, slot: 2 }, // c3 : le dunkeur
  { t: tm(SEC.clair, "#17120F", true), e: 1.08, slot: 3 },
  { t: tm(SEC.fonce, "#0C0A09"), e: 1.1, slot: 4 },
  { t: tm(SEC.pale, "#C8A25A"), e: 1.03, slot: 5 }, // c6 : blond
  { t: tm(SEC.mi, "#0C0A09", true), e: 1.05, slot: 7 },
  { t: tm(SEC.brun, "#17120F"), e: 1.0, slot: 8 },
  { t: tm(SEC.clair, "#3A2A20"), e: 1.07, slot: 9 },
  { t: tm(SEC.fonce, "#0C0A09", true), e: 1.12, slot: 10 },
  { t: tm(SEC.mi, "#17120F"), e: 1.02, slot: 11 },
];

// ------------------------------------------------------------------ Repères
export const LIGNE_Z = -3;
export const slotX = (i: number) => -14.5 + i * 2.64;
export const SLOT_MJ = 6;
export const TUNNEL: V3 = [-7.8, 0, -17.5];
export const BANC_Z = -10.3;
export const COACH_P: V3 = [3.0, 0, -9.9];
export const RIM_X = 20.3;
export const PODIUM = { gauche: [-4.3, 2.4] as [number, number], centre: [0, 3.2] as [number, number], droite: [4.3, 1.8] as [number, number] }; // [x, hauteur du dessus]

const st = (p: V3, ry: number | undefined, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...e });
/** Déplacement instantané (caché par la coupe) : deux étapes à 1 ms d'écart. */
const saute = (e: Etape[], p: V3, t: number, ry?: number, extra: Partial<Etape> = {}) => {
  const d = e[e.length - 1];
  e.push({ ...d, t: t - 0.001, ry: d.ry, mode: "debout" }, st(p, ry, t, extra));
};

export function evenements(mot: Mot): Record<string, number> {
  return {
    olympique_s: mot(S, 78),
    olympique_entre: mot(S, 79) + 0.55,
    olympique_ligne: mot(S, 87),
    olympique_coach: mot(S, 95),
    olympique_action: mot(S, 107),
    olympique_dribble: mot(S, 107) + 0.35,
    olympique_passe: mot(S, 114),
    olympique_prise: mot(S, 114) + 0.5,
    olympique_saut: mot(S, 119) - 0.42,
    olympique_dunk: mot(S, 119),
    olympique_trio: mot(S, 120),
    olympique_podium: mot(S, 131),
    olympique_monte: mot(S, 133) + 0.2,
    olympique_pastilles: mot(S, 138),
    olympique_huit: mot(S, 141),
    olympique_ecart: mot(S, 148),
    olympique_medaille1: mot(S, 152),
    olympique_medaille2: mot(S, 156),
    olympique_fin: mot(S, 161) + 1.7,
  };
}

const BANC_X = (i: number) => -2.0 + 1.5 * i;
const ARC: Array<[number, number]> = [[-8, 3], [-5.6, 5.4], [-2.6, 6.4], [2.6, 6.4], [5.6, 5.4], [8, 3], [-6.2, -4.2], [-3, -5.4], [6.2, -4.2]];

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.olympique_s - 1;
  const tAct = ev.olympique_action - 0.062;
  const tTrio = ev.olympique_trio - 0.062;
  const tPod = ev.olympique_podium - 0.062;
  const tMont = ev.olympique_monte + 0.7;
  const tFin = ev.olympique_fin + 3;
  const out: Habitant[] = [];

  // ---------- Michael Jordan : sort du tunnel, rejoint la ligne, dribble, passe, célèbre avec deux coéquipiers, monte sur la marche du centre
  {
    const e: Etape[] = [st(TUNNEL, 0, ev.olympique_entre - 0.2)];
    const ligne: V3 = [slotX(SLOT_MJ), 0, LIGNE_Z];
    e.push(st(TUNNEL, 0, ev.olympique_entre));
    e.push(st([TUNNEL[0], 0, -13.4], undefined, ev.olympique_entre + 1.3, { mode: "marche" }));
    e.push(st(ligne, undefined, ev.olympique_entre + 1.3 + duree([TUNNEL[0], 0, -13.4], ligne, 3.2), { mode: "marche" }));
    e.push(st(ligne, 0, tAct - 0.003, { emotion: "resolu" }));
    // match : dribble de gauche à droite jusqu'à la passe, puis regarde le dunk
    saute(e, [-13, 0, 1.4], tAct, PI / 2);
    e.push(st([-13, 0, 1.4], PI / 2, ev.olympique_dribble));
    e.push(st([2.5, 0, 1.4], undefined, ev.olympique_passe, { mode: "course" }));
    e.push(st([4.6, 0, 1.4], undefined, ev.olympique_dunk + 0.3, { mode: "marche" }));
    e.push(st([5.2, 0, 1.4], PI / 2, tTrio - 0.003));
    saute(e, [0, 0, 0], tTrio, 0);
    e.push(st([0, 0, 0], 0, tPod - 0.003));
    saute(e, [0, 0, 3.6], tPod, 0);
    e.push(st([0, 0, 3.6], 0, tMont));
    e.push(st([0, PODIUM.centre[1], 0], 0, tMont + 0.9, { mode: "marche" }));
    e.push(st([0, PODIUM.centre[1], 0], 0, tFin));
    out.push({ id: "olympique.mj", tenue: T_MJ_OLYMPIQUE, graine: 0.11, echelle: E_MJ, etapes: e });
  }

  // ---------- Coéquipiers : ligne → banc (match) → [trio] → regroupement autour du podium → marches
  COEQUIPIERS.forEach((c, i) => {
    const id = `olympique.c${i + 1}`;
    const ligne: V3 = [slotX(c.slot), 0, LIGNE_Z];
    const e: Etape[] = [st(ligne, 0, t0, { emotion: "resolu" }), st(ligne, 0, tAct - 0.003)];
    const banc: V3 = [BANC_X(i), 0, BANC_Z + 0.3];
    if (i === 2) {
      // c3 : le dunkeur — rejoint le jeu, reçoit la passe, s'envole à l'anneau
      saute(e, [7.5, 0, -7.0], tAct, 0);
      e.push(st([7.5, 0, -7.0], 0, ev.olympique_dribble));
      e.push(st([10.5, 0, -4.8], undefined, ev.olympique_passe - 0.3, { mode: "marche" }));
      e.push(st([13.5, 0, -2.2], undefined, ev.olympique_prise, { mode: "course" }));
      e.push(st([19.4, 0, 0.0], PI / 2, ev.olympique_saut, { mode: "course" }));
      e.push(st([19.4, 0, 0.0], PI / 2, tTrio - 0.003));
    } else {
      saute(e, banc, tAct, 0);
      e.push(st(banc, 0, tTrio - 0.003));
    }
    // pendant le trio : c5 et c6 entourent Jordan
    if (i === 4 || i === 5) {
      const tr: V3 = [i === 4 ? -3.3 : 3.3, 0, 0];
      saute(e, tr, tTrio, 0);
      e.push(st(tr, 0, tPod - 0.003));
    } else if (i === 2) {
      saute(e, [banc[0] + 3, 0, banc[2]], tTrio, 0);
      e.push(st([banc[0] + 3, 0, banc[2]], 0, tPod - 0.003));
    } else {
      e.push(st(banc, 0, tPod - 0.003));
    }
    // regroupement autour du podium
    let pre: V3;
    if (i === 0) pre = [PODIUM.gauche[0], 0, 3.6];
    else if (i === 1) pre = [PODIUM.droite[0], 0, 3.6];
    else {
      const k = i - 2; // c3 → 0 … c11 → 8
      pre = [ARC[k][0], 0, ARC[k][1]];
    }
    saute(e, pre, tPod, i < 2 ? 0 : pre[2] > 0 ? PI : 0);
    if (i === 0 || i === 1) {
      const top: V3 = [i === 0 ? PODIUM.gauche[0] : PODIUM.droite[0], i === 0 ? PODIUM.gauche[1] : PODIUM.droite[1], 0];
      e.push(st(pre, 0, tMont + (i === 0 ? -0.2 : 0.1)));
      e.push(st(top, 0, tMont + 0.8 + (i === 0 ? -0.2 : 0.1), { mode: "marche" }));
    }
    const dernier = e[e.length - 1];
    out.push({ id, tenue: c.t, graine: 0.2 + i * 0.07, echelle: c.e, etapes: [...e, st(dernier.p, dernier.ry ?? 0, tFin)] });
  });

  // ---------- Entraîneur : silhouette immobile près du banc, bras croisés (aucune parole)
  out.push({ id: "olympique.coach", tenue: T_COACH, graine: 0.6, echelle: 1.02, etapes: [st(COACH_P, 0, t0)] });

  // ---------- Adversaires du match rapide : trois joueurs turquoise qui défendent (visibles seulement pendant le match)
  const adv = (id: string, a: V3, b: V3, c: V3, g: number): Habitant => ({
    id,
    tenue: { ...T_ADV, peau: g > 0.5 ? "#C98F63" : "#6B4430" },
    graine: g,
    etapes: [
      st(a, PI / 2, tAct),
      st(b, undefined, ev.olympique_passe, { mode: "course" }),
      st(c, undefined, ev.olympique_dunk + 0.1, { mode: "course" }),
      st(c, -PI / 2, tTrio - 0.06),
    ],
  });
  out.push(adv("olympique.a1", [-9.5, 0, -0.6], [1.0, 0, -0.4], [9.0, 0, 0.8], 0.31));
  out.push(adv("olympique.a2", [-4.5, 0, 4.2], [4.0, 0, 3.4], [12.0, 0, 3.0], 0.62));
  out.push(adv("olympique.a3", [12.0, 0, -3.8], [14.5, 0, -2.4], [17.0, 0, -3.2], 0.85));
  return out;
}
