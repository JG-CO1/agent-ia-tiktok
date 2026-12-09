/**
 * Lieu « baseball » — personnages et événements calés sur les MOTS de la scène 6 (indice 5, mots 0 à 39 ; `npx tsx scripts/mots.ts sportif-jordan`).
 *   baseball.mj        Michael Jordan (cast.ts : uniforme gris, casquette rouge) : sort de l'abri, prend la batte, élan, court vers la première base
 *   baseball.lanceur   lanceur adverse (uniforme blanc, casquette marine)
 *   baseball.recev     réceptionneur ; baseball.arbitre ; champ : baseball.ss, .b1, .b2, .b3, .cf, .lf, .rf ; abris : baseball.eq1…, baseball.adv1…
 * Chronologie : sortie de l'abri (m6) → marche vers le marbre (arrive ≈ m16) → deux élans d'essai → le lancer (m31) → frappe faible (≈ m35) → balle roulée
 * vers l'arrêt-court, relance vers la première base, Jordan court (m36 → fin de scène).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { T_MJ_BASEBALL, E_MJ } from "../../cast";

type Mot = (s: number, k: number) => number;
export const S = 5;

const PEAU = ["#E6B98F", "#B98056", "#8A5A3C", "#F1CDA6"];
const blanc = (i: number, casquette = "#1F2F5C"): Tenue => ({ genre: "figurant", peau: PEAU[i % 4], haut: "#F1F1EC", bas: "#E4E4DC", chaussures: "#1B1B1F", cheveux: ["#17120F", "#4A3322", "#8A6A3C", "#2B2B2B"][i % 4], casquette });
const gris = (i: number): Tenue => ({ genre: "figurant", peau: PEAU[(i + 1) % 4], haut: "#D2D6DC", bas: "#B1B6BF", chaussures: "#1B1B1F", cheveux: ["#17120F", "#4A3322", "#2B2B2B"][i % 3], casquette: "#243A6B" });
const T_ARBITRE: Tenue = { genre: "figurant", peau: "#E0B898", haut: "#2A2D35", bas: "#3B3F49", chaussures: "#141418", cheveux: "#7A7A7A", casquette: "#1D2027" };

// ------------------------------------------------------------------ Repères
/** Banc de l'abri côté troisième base (équipe de Jordan) : centre (18,9 ; 3,7), le long de la direction (0,707 ; 0,707). */
const banc3 = (xl: number): V3 => [18.9 + xl * 0.7071, 0, 3.7 + xl * 0.7071];
/** Banc de l'abri côté première base (adversaires) : centre (-18,9 ; 3,7), le long de la direction (0,707 ; -0,707). */
const banc1 = (xl: number): V3 => [-18.9 + xl * 0.7071, 0, 3.7 - xl * 0.7071];
export const DUGOUT_J: V3 = banc3(3);
export const BOITE: V3 = [3.4, 0, 0.1]; // pieds du frappeur (côté troisième base, face au marbre)
export const RY_FRAPPE = -Math.PI / 2;
export const POS_LANCEUR: V3 = [0, 0.9, 17];
export const POS_RECEV: V3 = [0, 0, -3.5];
export const POS_ARBITRE: V3 = [0, 0, -6.4];
export const POS_B1: V3 = [-19.0, 0, 18.4];
export const POS_SS: V3 = [11.5, 0, 28];
export const POS_SS_PRISE: V3 = [9.2, 0, 13.4];
/** Trajet de Jordan de l'abri au marbre : points et durée totale (vitesse 3,6). */
const TRAJET: V3[] = [DUGOUT_J, [18.2, 0, 8.6], [10.5, 0, 6.0], BOITE];
const V_JM = 3.6;
const dureeTrajet = () => TRAJET.slice(1).reduce((t, p, i) => t + duree(TRAJET[i], p, V_JM), 0);

/** Instants clés (secondes globales). */
export function evenements(mot: Mot): Record<string, number> {
  const lancerDebut = mot(S, 31) - 0.55;
  const lancerRel = lancerDebut + 0.66 * 1.45;
  const marbre = lancerRel + 0.52;
  const elanDebut = marbre - 0.55 * 0.8;
  const sort = mot(S, 6) + 0.2;
  const arrive = sort + 0.5 + dureeTrajet();
  return {
    baseball_s: mot(S, 0),
    baseball_sort: sort,
    baseball_arrive: arrive,
    baseball_essai1: arrive + 0.9,
    baseball_essai2: arrive + 3.6,
    baseball_lancer: lancerDebut,
    baseball_relache: lancerRel,
    baseball_marbre: marbre,
    baseball_elan: elanDebut,
    baseball_contact: marbre + 0.02,
    baseball_prise: marbre + 1.3,
    baseball_relance: marbre + 1.45,
    baseball_arrivee1: marbre + 2.25,
    baseball_fin: mot(S, 40),
  };
}

const st = (p: V3, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ...e });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.baseball_s;
  const h: Habitant[] = [];
  // ----- Jordan : assis dans l'abri, puis marche jusqu'à la boîte du frappeur (batte à la main), élans d'essai, frappe, course vers la première base
  const tSort = ev.baseball_sort;
  const tCourse = ev.baseball_contact + 0.3;
  const dCourse = 2.9;
  const marche: Etape[] = [];
  let tt = tSort + 0.5;
  for (let i = 1; i < TRAJET.length; i++) {
    tt += duree(TRAJET[i - 1], TRAJET[i], V_JM);
    marche.push(st(TRAJET[i], tt, { mode: "marche" }));
  }
  h.push({
    id: "baseball.mj",
    tenue: T_MJ_BASEBALL,
    graine: 0.31,
    echelle: E_MJ,
    etapes: [
      st(DUGOUT_J, t0 - 1, { ry: -0.785 }),
      st(DUGOUT_J, tSort + 0.01, { ry: -0.785 }),
      ...marche.slice(0, -1),
      { ...marche[marche.length - 1], ry: RY_FRAPPE },
      st(BOITE, tCourse - 0.01, { ry: RY_FRAPPE }),
      st([BOITE[0] - 1.8, 0, 1.3], tCourse + 0.35, { mode: "course" }),
      st([-9.0, 0, 11.0], tCourse + dCourse * 0.55, { mode: "course" }),
      st([-18.2, 0, 19.2], tCourse + dCourse, { mode: "course" }),
      st([-18.2, 0, 19.2], tCourse + dCourse + 6, { ry: 0.8 }),
    ],
  });
  // ----- lanceur, réceptionneur, arbitre
  h.push({ id: "baseball.lanceur", tenue: blanc(1), graine: 0.12, echelle: 1.02, etapes: [st(POS_LANCEUR, t0 - 1, { ry: Math.PI })] });
  h.push({ id: "baseball.recev", tenue: { ...blanc(2), casquette: undefined }, graine: 0.44, etapes: [st(POS_RECEV, t0 - 1, { ry: 0 })] });
  h.push({ id: "baseball.arbitre", tenue: T_ARBITRE, graine: 0.7, etapes: [st(POS_ARBITRE, t0 - 1, { ry: 0 })] });
  // ----- champ : première base, deuxième, troisième, arrêt-court (qui va chercher la balle), voltigeurs
  h.push({ id: "baseball.b1", tenue: blanc(3), graine: 0.2, etapes: [st(POS_B1, t0 - 1, { ry: 2.4 })] });
  h.push({ id: "baseball.b2", tenue: blanc(0), graine: 0.9, etapes: [st([-9.5, 0, 29.5], t0 - 1, { ry: 3.3 })] });
  h.push({ id: "baseball.b3", tenue: blanc(2), graine: 0.5, etapes: [st([19.5, 0, 17.0], t0 - 1, { ry: 3.9 })] });
  const tPrise = ev.baseball_prise;
  h.push({
    id: "baseball.ss",
    tenue: blanc(1),
    graine: 0.66,
    etapes: [
      st(POS_SS, t0 - 1, { ry: Math.PI }),
      st(POS_SS, ev.baseball_contact - 0.05, { ry: Math.PI }),
      st(POS_SS_PRISE, tPrise - 0.1, { mode: "course", ry: 3.0 }),
      st(POS_SS_PRISE, tPrise + 5, { ry: -2.6 }),
    ],
  });
  h.push({ id: "baseball.lf", tenue: blanc(0), graine: 0.3, etapes: [st([-32, 0, 52], t0 - 1, { ry: 3.4 })] });
  h.push({ id: "baseball.cf", tenue: blanc(3), graine: 0.8, etapes: [st([2, 0, 64], t0 - 1, { ry: 3.1 })] });
  h.push({ id: "baseball.rf", tenue: blanc(2), graine: 0.1, etapes: [st([33, 0, 50], t0 - 1, { ry: 2.8 })] });
  // ----- abris : coéquipiers de Jordan (gris), adversaires (blanc) ; la pose assise est donnée par la retouche (poseBanc)
  const banc = (id: string, p: V3, ry: number, tenue: Tenue, g: number) => h.push({ id, tenue, graine: g, etapes: [st(p, t0 - 1, { ry })] });
  banc("baseball.eq1", banc3(-0.5), -0.785, gris(0), 0.15);
  banc("baseball.eq2", banc3(-3.2), -0.785, gris(1), 0.35);
  banc("baseball.eq3", banc3(1.0), -0.785, gris(2), 0.85);
  banc("baseball.adv1", banc1(1.0), 0.785, blanc(1, "#1F2F5C"), 0.25);
  banc("baseball.adv2", banc1(-2.0), 0.785, blanc(0, "#1F2F5C"), 0.55);
  return h;
}
