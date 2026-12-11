/**
 * Lieu « akron » (vidéo LeBron) — instants clés calés sur les mots (`npx tsx scripts/mots.ts sportif-lebron`), personnages, et états animés
 * (ballons, porte, bus, balle cubique) en fonctions PURES du temps (mêmes valeurs pour l'image et pour les sons).
 * Trois plages : scène 1 (mots 0–198, enfance), scène 6 (mots 49–110, école I PROMISE), scène 6 (mots 198–310 + queue, conclusion).
 * Chaque personnage n'existe que dans sa fenêtre de temps (`plages(ev)`), en dehors il est caché par le décor.
 */
import type { V3 } from "../../../../geo";
import type { Pose, Tenue } from "../../../../avatar";
import { type Etape, type Habitant, type Mode } from "../../../../ville/foule";
import { T_GLORIA, E_GLORIA, T_LBJ_ENFANT, E_LBJ_ENFANT, T_LBJ_LYCEE, E_LBJ_LYCEE, T_LBJ_CLEVELAND, E_LBJ, T_LBJ_LA, E_LBJ_ADULTE, T_LBJ_COSTUME } from "../../cast";
import type { MotFn } from "../../../longue/contrat";
import { PI, alea, entre, joueurDribble, joueurTir, k01, lisse, loc, mel, poseCourse, poseDebout, poseTir, R_BALLE, type CfgTir, type EtatJoueur } from "./pure";
import { BUREAU_VIDE, CLASSE, COULOIR, COULOIR_L, ENTREE_ECOLE, HOOP_E, HOOP_JOUET, R } from "./monde";

type Ev = Record<string, number>;
const S1 = 1;
const S6 = 6;

export function evenements(mot: MotFn): Ev {
  const a = (k: number) => mot(S1, k);
  const b = (k: number) => mot(S6, k);
  return {
    // scène 1 — enfance
    akron_s1: a(0),
    akron_date: a(5),
    akron_akron: a(9),
    akron_gloria: a(14),
    akron_pauvrete: a(25),
    akron_voiture: a(30),
    akron_stab: a(35),
    akron_vivre: a(44),
    akron_ecole: a(53),
    akron_cm1: a(59),
    akron_jours: a(63),
    akron_familles: a(66),
    akron_sixieme: a(74),
    akron_trouvent: a(87),
    akron_appart: a(89),
    akron_lycee: a(95),
    akron_sport0: a(105),
    akron_sport: a(120),
    akron_panier: a(122),
    akron_plastique: a(131),
    akron_basket: a(139),
    akron_foot: a(145),
    akron_capacites: a(150),
    akron_jeu: a(158),
    akron_avenir: a(166),
    akron_imaginer: a(179),
    akron_attention: a(191),
    akron_fin1: mot(2, 0),
    // scène 6 — école I PROMISE
    akron_heritage: b(49),
    akron_2011: b(60),
    akron_promise: b(67),
    akron_destine: b(69),
    akron_date2018: b(78),
    akron_ouvre: b(86),
    akron_eleves: b(91),
    akron_garcon: b(96),
    akron_manque: b(98),
    akron_ouvreEcole: b(105),
    akron_fin2: b(111),
    // scène 6 — conclusion
    akron_mais: b(198),
    akron_quatre: b(208),
    akron_commence: b(216),
    akron_mere: b(225),
    akron_pression: b(234),
    akron_titres: b(248),
    akron_question: b(260),
    akron_sommet: b(278),
    akron_reponse: b(280),
    akron_unecole: b(294),
    akron_car: b(295),
    akron_trophees: b(300),
    akron_autres: b(301),
    akron_dernier: b(310),
    akron_queue: b(311),
  };
}

// ------------------------------------------------------------------ Tenues des figurants (propres au lieu, sans inscription)
const tf = (peau: string, haut: string, bas: string, extra: Partial<Tenue> = {}): Tenue => ({ genre: "figurant", peau, haut, bas, chaussures: "#2A2A2E", cheveux: "#17120F", ...extra });
export const T_VOISINS: Tenue[] = [
  tf("#6E4632", "#C8752E", "#3A3A40"),
  { ...tf("#8A5A3C", "#3A7A6A", "#4A4048"), genre: "dame", bas2: "#4A4048" },
  tf("#C99873", "#5A6A9A", "#2F3340", { casquette: "#8A3A2E" }),
  { ...tf("#5E3A28", "#B8584A", "#3E5C86"), genre: "dame", bas2: "#3E5C86" },
  tf("#A8714E", "#6B7A3A", "#3A3A40"),
];
export const T_ENFANTS: Tenue[] = [
  tf("#8A5A3C", "#E8754A", "#2F3A55", { chaussures: "#F2F2F2" }),
  tf("#5E3A28", "#F2C94C", "#4A4048", { chaussures: "#F2F2F2" }),
  tf("#C99873", "#4A8AC8", "#5A4A3A", { chaussures: "#F2F2F2" }),
  tf("#7A4E34", "#6BAA5A", "#2A2A30", { chaussures: "#F2F2F2" }),
  tf("#E6B98F", "#C8485A", "#2F3A55", { chaussures: "#F2F2F2" }),
  tf("#6E4632", "#8A6AC8", "#3E5C86", { chaussures: "#F2F2F2" }),
];
export const SACS = ["#C8352B", "#2D78D6", "#F2A93C", "#3A9A5A", "#7A3AA8", "#222228"];
export const T_MAITRESSE: Tenue = { ...tf("#8A5A3C", "#E2B33C", "#3E4A6A"), genre: "dame", bas2: "#3E4A6A" };
export const T_ENTRAINEUR: Tenue = tf("#6E4632", "#2E3A4E", "#2E3A4E", { casquette: "#2E3A4E" });
export const E_BEBE = 0.46;
export const E_ENFANT_JEUNE = 0.6;

// ------------------------------------------------------------------ Repères
export const SPOT_TIR: V3 = [67.4, 0, -24.6];
export const RY_EST = PI / 2;
export const SPOT_NUIT: V3 = [66.2, 0, -27.2];
export const SPOT_BEBE: V3 = [-15.6, 0, -8.9];
export const SALUT_ADULTE: V3 = [71.6, 0, 28.6];
/** les quatre maisons du « défilé » (côté sud), dans l'ordre de passage de la caméra */
export const DEFILE_X = [-92, -76, -60, -44, -28];

// ------------------------------------------------------------------ Fenêtres de présence (s globales)
export function plages(ev: Ev): Record<string, [number, number]> {
  const P: Record<string, [number, number]> = {};
  const set = (ids: string[], a: number, b: number) => ids.forEach((id) => (P[id] = [a, b]));
  set(["akron.gloria_porche", "akron.bebe_porche"], ev.akron_gloria - 0.3, ev.akron_pauvrete);
  set(["akron.gloria_bus", "akron.lbj_bus"], ev.akron_pauvrete - 0.3, ev.akron_stab);
  set(["akron.gloria_defile", "akron.lbj_defile"], ev.akron_stab - 0.3, ev.akron_ecole);
  set(["akron.lbj_ecole", "akron.ecolier0", "akron.ecolier1", "akron.ecolier2", "akron.ecolier3", "akron.ecolier4"], ev.akron_ecole - 0.3, ev.akron_cm1);
  set(["akron.gloria_table", "akron.lbj_table", "akron.voisin0", "akron.voisin1", "akron.voisin2", "akron.voisin3", "akron.voisin4", "akron.gamin0", "akron.gamin1"], ev.akron_familles - 0.3, ev.akron_sixieme);
  set(["akron.gloria_appart", "akron.lbj_appart"], ev.akron_sixieme - 0.3, ev.akron_sport0);
  set(["akron.lbj_terrain"], ev.akron_sport0 - 0.3, ev.akron_panier);
  set(["akron.bebe", "akron.gloria_souvenir"], ev.akron_panier - 0.3, ev.akron_basket);
  set(["akron.lbj_terrain", "akron.copain0", "akron.copain1"], ev.akron_sport0 - 0.3, ev.akron_attention);
  set(["akron.lbj_foot", "akron.qb", "akron.def0", "akron.def1"], ev.akron_foot - 0.3, ev.akron_jeu);
  set(["akron.lbj_couloir", "akron.coach0", "akron.coach1"], ev.akron_attention - 0.3, ev.akron_fin1 + 0.2);
  // scène 6
  set(["akron.f0", "akron.f1", "akron.f2", "akron.f3", "akron.f4", "akron.mentor0", "akron.mentor1"], ev.akron_2011 - 0.3, ev.akron_destine);
  set(["akron.aide", "akron.eleve_aide"], ev.akron_destine - 0.3, ev.akron_date2018);
  set(["akron.lbj_ecole2018"], ev.akron_date2018 - 0.3, ev.akron_manque);
  for (let i = 0; i < 10; i++) P[`akron.file${i}`] = [ev.akron_date2018 - 0.3, ev.akron_manque];
  set(["akron.eleve_bureau", "akron.lbj_classe", "akron.maitresse"], ev.akron_manque - 0.3, ev.akron_fin2 + 0.2);
  // conclusion
  set(["akron.age0", "akron.age1", "akron.age2", "akron.age3"], ev.akron_mais - 0.3, ev.akron_commence);
  set(["akron.gloria_fin", "akron.lbj_fin"], ev.akron_commence - 0.3, ev.akron_pression);
  set(["akron.lbj_adulte"], ev.akron_pression - 0.3, ev.akron_reponse);
  set(["akron.lbj_regard"], ev.akron_reponse - 0.3, ev.akron_car);
  set(["akron.lbj_balle", "akron.gloria_balle"], ev.akron_car - 0.3, ev.akron_queue + 12);
  return P;
}

const ec = (t: number, p: V3, ry: number, mode: Mode = "debout", extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, ...extra });
const H = (id: string, tenue: Tenue, etapes: Etape[], graine: number, echelle = 1): Habitant => ({ id, tenue, etapes, graine, echelle });

export function habitants(mot: MotFn): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  // ---- s1p2 : le porche (Gloria assise au bord du porche, le petit debout devant elle)
  out.push(H("akron.gloria_porche", T_GLORIA, [ec(0, [-21.6, 0, -15.3], 0, "assis", { h: 1.3, emotion: "sourire" })], 1.1, E_GLORIA));
  out.push(H("akron.bebe_porche", T_LBJ_ENFANT, [ec(0, [-20.0, 0, -14.1], -PI * 0.78, "debout", { emotion: "sourire" })], 1.7, E_BEBE));
  // ---- s1p3 : l'arrêt de bus (aucune voiture : ils attendent le bus)
  out.push(H("akron.gloria_bus", T_GLORIA, [ec(0, [-6.6, 0.27, 8.6], PI * 1.0, "debout", { emotion: "attente" })], 2.1, E_GLORIA));
  out.push(H("akron.lbj_bus", T_LBJ_ENFANT, [ec(0, [-5.3, 0.27, 8.2], PI * 0.9, "debout", { emotion: "neutre" })], 2.7, E_ENFANT_JEUNE));
  // ---- s1p4 : le défilé des logements (positions par Decor : time-lapse)
  out.push(H("akron.gloria_defile", T_GLORIA, [ec(0, [DEFILE_X[0], 0, 12], PI)], 3.1, E_GLORIA));
  out.push(H("akron.lbj_defile", T_LBJ_ENFANT, [ec(0, [DEFILE_X[0], 0, 12], PI)], 3.7, 0.64));
  // ---- s1p5 : la vieille école ; l'enfant reste sur le trottoir (carton à ses pieds), les écoliers entrent
  out.push(H("akron.lbj_ecole", T_LBJ_ENFANT, [ec(0, [-117.5, 0.18, 6.6], -0.23, "debout", { emotion: "inquiet" })], 4.1, 0.66));
  for (let i = 0; i < 5; i++) {
    const t0 = ev.akron_ecole - 0.4 + i * 0.35;
    const x0 = -131 + i * 2.6;
    out.push(H(`akron.ecolier${i}`, { ...T_ENFANTS[i], sac: SACS[i] }, [ec(t0, [x0, 0.05, 9.5 + (i % 2) * 1.4], 0, "marche"), ec(t0 + 9, [-123 + (i - 2) * 0.9, 0.05, 31], 0, "marche")], 4.5 + i, 0.62 + alea(i) * 0.08));
  }
  // ---- s1p7 : la table partagée (bancs à z = -20 ± 2,4, assise à 1,1)
  const t7 = ev.akron_familles - 0.3;
  const assis = (id: string, tenue: Tenue, x: number, s: number, g: number, e = 1, emo: Etape["emotion"] = "sourire") =>
    out.push(H(id, tenue, [ec(t7, [x, 0, -20 + s * 2.55], s > 0 ? PI : 0, "assis", { h: 1.12 / e, emotion: emo })], g, e));
  assis("akron.gloria_table", T_GLORIA, -36.4, 1, 5.1, E_GLORIA);
  assis("akron.lbj_table", T_LBJ_ENFANT, -38.4, 1, 5.3, 0.66);
  assis("akron.voisin0", T_VOISINS[0], -40.6, 1, 5.5);
  assis("akron.voisin1", T_VOISINS[1], -41.0, -1, 5.7);
  assis("akron.voisin2", T_VOISINS[2], -38.6, -1, 5.9);
  assis("akron.voisin3", T_VOISINS[3], -36.2, -1, 6.1);
  out.push(H("akron.voisin4", T_VOISINS[4], [ec(t7, [-34.0, 0, -18.6], -PI / 2 - 0.3, "debout", { emotion: "sourire" })], 6.3));
  assis("akron.gamin0", T_ENFANTS[1], -34.1, -1, 6.5, 0.62);
  out.push(H("akron.gamin1", T_ENFANTS[3], [ec(t7, [-43.0, 0, -17.6], PI / 2 + 0.4, "debout", { emotion: "sourire" })], 6.7, 0.6));
  // ---- s1p8–p9 : l'appartement stable (marche jusqu'à la porte, la clé, la porte s'ouvre, ils entrent)
  const tA = ev.akron_sixieme - 0.3;
  const tP = ev.akron_appart + 1.2; // la porte est ouverte : ils entrent
  out.push(H("akron.gloria_appart", T_GLORIA, [ec(tA, [-91, 0.2, -6.6], PI / 2, "marche"), ec(tA + 4.6, [-77.6, 0.2, -6.9], PI / 2, "marche"), ec(tA + 6.4, [-76.6, 0.2, -12.6], PI, "marche"), ec(ev.akron_trouvent, [-76.6, 0.2, -14.2], PI, "debout", { emotion: "sourire" }), ec(tP, [-76.6, 0.2, -14.2], PI, "marche"), ec(tP + 2.4, [-76.4, 0.2, -21.5], PI, "debout")], 7.1, E_GLORIA));
  out.push(H("akron.lbj_appart", T_LBJ_ENFANT, [ec(tA, [-92.6, 0.2, -6.2], PI / 2, "marche"), ec(tA + 4.6, [-79.4, 0.2, -6.4], PI / 2, "marche"), ec(tA + 6.4, [-74.8, 0.2, -12.0], PI, "marche"), ec(ev.akron_trouvent, [-74.9, 0.2, -13.4], PI, "debout", { emotion: "surpris" }), ec(tP + 0.5, [-74.9, 0.2, -13.4], PI, "marche"), ec(tP + 3.0, [-75.8, 0.2, -21.5], PI, "debout")], 7.3, E_LBJ_ENFANT));
  // ---- s1p10–p16 : le terrain du quartier (positions et poses par `etatTerrain`)
  out.push(H("akron.lbj_terrain", T_LBJ_ENFANT, [ec(0, SPOT_TIR, RY_EST)], 8.1, E_LBJ_ENFANT));
  out.push(H("akron.copain0", T_ENFANTS[0], [ec(0, [70.2, 0, -22.4], -PI / 2)], 8.3, 0.7));
  out.push(H("akron.copain1", T_ENFANTS[2], [ec(0, [62.0, 0, -30.0], PI / 2)], 8.5, 0.74));
  // ---- s1p11 : souvenir — le petit (deux ans) et le panier en plastique ; Gloria sur le porche
  out.push(H("akron.bebe", T_LBJ_ENFANT, [ec(0, SPOT_BEBE, PI)], 9.1, E_BEBE));
  out.push(H("akron.gloria_souvenir", T_GLORIA, [ec(0, [-20.6, 1.2, -16.2], PI * 0.82, "debout", { emotion: "sourire" })], 9.3, E_GLORIA));
  // ---- s1p13 : football américain (positions par `etatFoot`)
  out.push(H("akron.lbj_foot", T_LBJ_ENFANT, [ec(0, [110, 0, -24], PI)], 10.1, E_LBJ_ENFANT));
  out.push(H("akron.qb", T_ENFANTS[4], [ec(0, [102, 0, -40], 0)], 10.3, 0.72));
  out.push(H("akron.def0", T_ENFANTS[5], [ec(0, [118, 0, -30], 0)], 10.5, 0.72));
  out.push(H("akron.def1", T_ENFANTS[1], [ec(0, [124, 0, -42], 0)], 10.7, 0.7));
  // ---- s1p17 : le couloir, les portes du gymnase, deux entraîneurs qui se retournent
  const [cx, , cz] = COULOIR;
  const tC = ev.akron_attention - 0.3;
  out.push(H("akron.lbj_couloir", T_LBJ_ENFANT, [ec(tC, [cx + 0.6, 0, cz - 10], PI, "marche"), ec(tC + 7.5, [cx + 0.3, 0, cz - COULOIR_L + 5.5], PI, "debout")], 11.1, 0.78));
  out.push(H("akron.coach0", T_ENTRAINEUR, [ec(0, [cx - 1.3, 0, cz - COULOIR_L - 1.0], 0.15)], 11.3));
  out.push(H("akron.coach1", T_VOISINS[2], [ec(0, [cx + 1.5, 0, cz - COULOIR_L - 1.6], -0.2)], 11.5));

  // ================================================================== scène 6 — I PROMISE
  // s6q2 : des enfants d'Akron (sacs à dos) et deux adultes qui les accompagnent, sur le trottoir sud vers l'est
  const t2 = ev.akron_2011 - 0.3;
  for (let i = 0; i < 5; i++) {
    const x0 = 8 + i * 2.3 + (i % 2) * 0.6;
    const z = 6.4 + (i % 2) * 1.2;
    out.push(H(`akron.f${i}`, { ...T_ENFANTS[i], sac: SACS[i] }, [ec(t2, [x0, 0.18, z], PI / 2, "marche"), ec(t2 + 14, [x0 + 38, 0.18, z], PI / 2, "marche")], 12 + i, 0.6 + alea(i + 3) * 0.08));
  }
  out.push(H("akron.mentor0", T_VOISINS[1], [ec(t2, [4.5, 0.18, 7.0], PI / 2, "marche"), ec(t2 + 14, [42.5, 0.18, 7.0], PI / 2, "marche")], 13.1));
  out.push(H("akron.mentor1", T_VOISINS[4], [ec(t2, [20.5, 0.18, 7.4], PI / 2, "marche"), ec(t2 + 14, [58.5, 0.18, 7.4], PI / 2, "marche")], 13.3));
  // s6q3 : dans la classe, une adulte aide un élève (livre ouvert)
  out.push(H("akron.eleve_aide", T_ENFANTS[3], [ec(0, [BUREAU_VIDE[0], 0, BUREAU_VIDE[2] + 1.05], PI, "assis", { h: 1.42, emotion: "curieux" })], 14.1, 0.66));
  out.push(H("akron.aide", T_MAITRESSE, [ec(0, [BUREAU_VIDE[0] + 1.45, 0, BUREAU_VIDE[2] + 0.5], -PI * 0.62, "debout", { emotion: "sourire" })], 14.3));
  // s6q4–q5 : l'école ouvre ses portes ; LeBron adulte (en civil) à l'entrée ; une file d'élèves entre
  out.push(H("akron.lbj_ecole2018", T_LBJ_COSTUME, [ec(0, SALUT_ADULTE, PI + 0.15, "debout", { emotion: "sourire" })], 15.1, E_LBJ_ADULTE));
  const tO = ev.akron_ouvre + 0.2;
  for (let i = 0; i < 10; i++) {
    const t0 = tO + i * 0.42;
    const z0 = 8.6 - i * 0.0;
    out.push(H(`akron.file${i}`, { ...T_ENFANTS[i % T_ENFANTS.length], sac: SACS[(i + 2) % SACS.length] }, [ec(0, [76 + (i % 2 ? 0.8 : -0.8), 0.05, z0 + 0.0 - i * 1.7 + 17], PI, "debout"), ec(t0, [76 + (i % 2 ? 0.8 : -0.8), 0.05, 25 - i * 1.7], 0, "marche"), ec(t0 + 4.2, [76 + (i % 2 ? 0.5 : -0.5), 0.05, ENTREE_ECOLE[2] - 0.5], 0, "marche"), ec(t0 + 4.9, [76, 0.05, ENTREE_ECOLE[2] + 3], 0, "debout")], 16 + i, 0.6 + alea(i + 20) * 0.1));
  }
  // s6q6 : le bureau vide se remplit ; LeBron adulte au fond de la classe
  const tB = ev.akron_manque - 0.3;
  const bv = BUREAU_VIDE;
  out.push(H("akron.eleve_bureau", T_ENFANTS[0], [ec(tB, [bv[0] + 3.6, 0, bv[2] + 3.6], -PI / 2, "marche"), ec(tB + 1.3, [bv[0] + 0.1, 0, bv[2] + 2.4], PI, "marche"), ec(tB + 1.8, [bv[0], 0, bv[2] + 1.05], PI, "assis", { h: 1.42, emotion: "sourire" })], 17.1, 0.66));
  out.push(H("akron.lbj_classe", T_LBJ_COSTUME, [ec(0, [CLASSE[0] - 8.2, 0, CLASSE[2] - 1.6], PI * 0.36, "debout", { emotion: "sourire" })], 17.3, E_LBJ_ADULTE));
  out.push(H("akron.maitresse", T_MAITRESSE, [ec(0, [CLASSE[0] - 3.0, 0, CLASSE[2] - 5.6], 0.1, "debout", { emotion: "sourire" })], 17.5));

  // ================================================================== conclusion
  // les quatre âges, l'un derrière l'autre, traversent le terrain d'est en ouest (contre-jour)
  const tQ = ev.akron_mais - 0.4;
  const ages: Array<[Tenue, number]> = [[T_LBJ_ENFANT, E_LBJ_ENFANT], [T_LBJ_LYCEE, E_LBJ_LYCEE], [T_LBJ_CLEVELAND, E_LBJ], [T_LBJ_LA, E_LBJ_ADULTE]];
  ages.forEach(([t, e], i) => {
    const x0 = 60 + i * 3.6;
    out.push(H(`akron.age${i}`, t, [ec(tQ, [x0, 0, -24.4], -PI / 2, "marche"), ec(tQ + 14, [x0 - 40, 0, -24.4], -PI / 2, "marche")], 20 + i, e));
  });
  // la mère et l'enfant, main dans la main, sur le trottoir nord (vers l'ouest, face à la caméra)
  const tM = ev.akron_commence - 0.3;
  out.push(H("akron.gloria_fin", T_GLORIA, [ec(tM, [0, 0.2, -5.7], -PI / 2, "marche"), ec(tM + 6.4, [-16, 0.2, -5.7], -PI / 2, "marche")], 21.1, E_GLORIA));
  out.push(H("akron.lbj_fin", T_LBJ_ENFANT, [ec(tM, [0.1, 0.2, -6.75], -PI / 2, "marche"), ec(tM + 6.4, [-15.9, 0.2, -6.75], -PI / 2, "marche")], 21.3, E_LBJ_ENFANT));
  // il regarde l'école I PROMISE, de dos, depuis la cour
  out.push(H("akron.lbj_regard", T_LBJ_COSTUME, [ec(0, [74.6, 0.05, 15.5], 0.06, "debout", { emotion: "apaise" })], 22.7, E_LBJ_ADULTE));
  // l'adulte seul au centre du terrain (pluie, puis lumières dorées, puis regard vers l'école)
  out.push(H("akron.lbj_adulte", T_LBJ_COSTUME, [ec(0, [58, 0, -25.4], PI, "debout", { emotion: "resolu" })], 22.1, E_LBJ_ADULTE));
  // la balle du début revient : l'enfant la rattrape, sa mère derrière lui
  out.push(H("akron.lbj_balle", T_LBJ_ENFANT, [ec(0, [60.2, 0, -22.2], PI * 0.75, "debout", { emotion: "sourire" })], 23.1, E_LBJ_ENFANT));
  out.push(H("akron.gloria_balle", T_GLORIA, [ec(0, [56.6, 0, -21.0], 1.89, "debout", { emotion: "sourire" })], 23.3, E_GLORIA));
  return out;
}

// ================================================================== États animés (fonctions pures du temps)
/** Le bus de ville (générique, sans inscription) : arrive de l'ouest et s'arrête devant l'abri. Renvoie x (centre). */
export function busX(T: number, ev: Ev): number {
  const t0 = ev.akron_pauvrete - 0.3;
  const arret = -6.5;
  const u = lisse(entre(T, t0, ev.akron_voiture + 1.3));
  return mel(-70, arret, 1 - (1 - u) * (1 - u));
}
/** Ouverture de la porte de l'appartement (0 fermée → 1 ouverte). */
export const porteAppart = (T: number, ev: Ev) => k01(T, ev.akron_appart + 0.1, ev.akron_appart + 1.3);
/** Éclat de la clé dans la main de Gloria. */
export const eclatCle = (T: number, ev: Ev) => Math.max(0, 1 - Math.abs(T - (ev.akron_trouvent + 0.3)) / 0.7);
/** Ouverture des portes du gymnase au bout du couloir. */
export const porteGym = (T: number, ev: Ev) => k01(T, ev.akron_attention + 0.6, ev.akron_attention + 1.8);
/** Ouverture des portes vitrées de l'école I PROMISE. */
export const porteEcole = (T: number, ev: Ev) => k01(T, ev.akron_ouvre - 0.1, ev.akron_ouvre + 0.9);

/** Le défilé : maison courante (0..4) et opacité du couple devant elle. */
export function defile(T: number, ev: Ev): { i: number; o: number; k: number } {
  const t0 = ev.akron_stab - 0.06;
  const d = (ev.akron_ecole - 0.06 - t0) / DEFILE_X.length;
  const u = (T - t0) / d;
  const i = Math.max(0, Math.min(DEFILE_X.length - 1, Math.floor(u)));
  const f = u - i;
  const o = i === 0 ? Math.min(1, (1 - f) / 0.18) : Math.min(1, f / 0.18, (1 - f) / 0.18);
  return { i, o: Math.max(0, Math.min(1, i === DEFILE_X.length - 1 ? f / 0.18 : o)), k: f };
}

// ------------------------------------------------------------------ Le terrain du quartier (s1p10 à p16) : l'enfant, le ballon, les copains
export type EtatTerrain = EtatJoueur & { visible: boolean; copains: boolean; balles: Array<V3 | null> };
const cfgTir = (ev: Ev, t0: number, spot: V3 = SPOT_TIR, graine = 2, dribble = 1.04): CfgTir => ({ spot, ry: RY_EST, hoop: HOOP_E, e: E_LBJ_ENFANT, t0, dribble, graine });
export function etatTerrain(T: number, ev: Ev): EtatTerrain {
  const base = { visible: true, copains: false, balles: [] as Array<V3 | null> };
  // s1p10 : un ballon roule sur le terrain jusqu'à ses pieds ; il le ramasse sur « le sport »
  if (T < ev.akron_panier - 0.06) {
    const tR = ev.akron_sport0 + 0.4;
    const tP = ev.akron_sport - 0.25;
    const pied: V3 = [62.8, 0, -24.2];
    const ry = -PI / 2 + 0.3;
    if (T < tP) {
      const u = 1 - Math.pow(1 - entre(T, tR, tP), 2);
      const b: V3 = [mel(46, pied[0] - 1.2, u), R_BALLE, mel(-31.5, pied[2] + 0.2, u)];
      return { ...base, p: pied, ry: ry - 0.5 + 0.5 * entre(T, tR, tP), pose: poseDebout(T, 3), emotion: "curieux", balle: b, swish: -1, mode: "attente" };
    }
    const k = lisse(entre(T, tP, tP + 0.6));
    const tp = poseTir(0);
    const b0: V3 = [pied[0] - 1.2, R_BALLE, pied[2] + 0.2];
    const b1 = loc(pied, ry, E_LBJ_ENFANT, tp.balle ?? [0, 1.35, 0.62]);
    const accroupi: Pose = { y: -0.38, torse: 0.55, tete: [0, 0.3], jambeG: { x: -1.5, pli: 2.0 }, jambeD: { x: -1.5, pli: 2.0 }, brasG: { x: -1.2, z: 0.15, pli: -0.2 }, brasD: { x: -1.2, z: -0.15, pli: -0.2 } };
    const kk = entre(T, tP, tP + 0.35);
    const pose = kk < 1 ? accroupi : tp.pose;
    const bal: V3 = kk < 1 ? b0 : [mel(b0[0], b1[0], k), mel(b0[1], b1[1], k), mel(b0[2], b1[2], k)];
    return { ...base, p: pied, ry, pose, emotion: "sourire", balle: bal, swish: -1, mode: "prise" };
  }
  // s1p12 : il joue au basket avec les copains (dribble, tir)
  if (T < ev.akron_jeu - 0.06) {
    const j = joueurTir(T, cfgTir(ev, ev.akron_basket - 0.5, SPOT_TIR, 2));
    return { ...j, ...base, copains: true };
  }
  // s1p14 : seul, il tire encore et encore (fin d'après-midi)
  if (T < ev.akron_avenir - 0.06) {
    const j = joueurTir(T, cfgTir(ev, ev.akron_jeu - 0.3, [66.0, 0, -27.8], 5, 0.52));
    return { ...j, ...base };
  }
  // s1p15 : sous les lampes, il dribble (apprendre) puis tire (progresser)
  if (T < ev.akron_imaginer - 0.06) {
    if (T < ev.akron_avenir + 1.6) {
      const j = joueurDribble(T, SPOT_NUIT, RY_EST - 0.25, E_LBJ_ENFANT, ev.akron_avenir, 4, 0.42);
      return { ...j, ...base };
    }
    const j = joueurTir(T, cfgTir(ev, ev.akron_avenir + 1.6 - 1.04, SPOT_NUIT, 6));
    return { ...j, ...base };
  }
  // s1p16 : vu de haut, il tire encore, petit au milieu du terrain
  const j = joueurTir(T, cfgTir(ev, ev.akron_imaginer - 0.3, [64.6, 0, -25.0], 7));
  return { ...j, ...base };
}
/** Le copain qui défend (s1p12) et celui qui attend le rebond. */
export function etatCopains(T: number): { p0: V3; ry0: number; d0: number; p1: V3; ry1: number } {
  const s = Math.sin(T * 2.6);
  return { p0: [70.0 + 0.3 * s, 0, -23.6 + 0.6 * Math.sin(T * 1.7)], ry0: -PI / 2, d0: s, p1: [61.6, 0, -29.4], ry1: PI / 2 - 0.5 };
}

/** Le petit panier en plastique (s1p11) : tirs en boucle du petit de deux ans (balle de mousse plus petite). */
export const R_MOUSSE = 0.17;
export function etatBebe(T: number, ev: Ev): EtatJoueur {
  const j = joueurTir(T, { spot: SPOT_BEBE, ry: PI, hoop: [HOOP_JOUET[0], HOOP_JOUET[1] + 0.02, HOOP_JOUET[2]], e: E_BEBE, t0: ev.akron_panier + 0.1, dribble: 0.52, tir: 0.9, vol: 0.55, graine: 9 });
  // balle de mousse : on la pose au sol (le trajet suppose un ballon de basket de rayon R_BALLE)
  if (j.balle) {
    const y = j.balle[1];
    const ab = (R_BALLE - R_MOUSSE) * Math.max(0, Math.min(1, 1 - (y - R_BALLE) / 0.6));
    j.balle = [j.balle[0], y - ab, j.balle[2]];
  }
  return j;
}

// ------------------------------------------------------------------ Football américain (s1p13) : passe du quarterback, réception, course
export type EtatFoot = { lbj: { p: V3; ry: number; pose: Pose; tient: boolean }; qb: { p: V3; ry: number; pose: Pose }; def: Array<{ p: V3; ry: number; pose: Pose }>; ballon: V3; rot: number };
export function etatFoot(T: number, ev: Ev): EtatFoot {
  const t0 = ev.akron_foot - 0.06;
  const lache = t0 + 1.25;
  const recoit = lache + 1.1;
  // course de l'enfant : d'abord vers le nord-est, puis plein est après la réception
  const A: V3 = [104, 0, -23];
  const B: V3 = [114.5, 0, -33.5];
  const Cc: V3 = [140, 0, -36];
  let p: V3;
  let ry: number;
  const ph = (T - t0) * 10;
  if (T < recoit) {
    const u = entre(T, t0, recoit);
    p = [mel(A[0], B[0], u), 0, mel(A[2], B[2], u)];
    ry = Math.atan2(B[0] - A[0], B[2] - A[2]);
  } else {
    const u = entre(T, recoit, recoit + 3.2);
    p = [mel(B[0], Cc[0], u), 0, mel(B[2], Cc[2], u)];
    ry = Math.atan2(Cc[0] - B[0], Cc[2] - B[2]);
  }
  const course = poseCourse(ph);
  const tient = T >= recoit - 0.08;
  const bras: Pose = T > recoit - 0.35 && T < recoit + 0.15 ? { ...course, brasG: { x: -2.2, z: 0.2, pli: -0.3 }, brasD: { x: -2.2, z: -0.2, pli: -0.3 }, tete: [0, -0.3] } : tient ? { ...course, brasD: { x: -0.9, z: -0.1, pli: -1.6 } } : course;
  // le quarterback : recul, armé, lancer
  const qp: V3 = [102 - 1.5 * lisse(entre(T, t0, lache - 0.4)), 0, -38];
  const kL = entre(T, lache - 0.5, lache + 0.25);
  const qb: Pose = { y: -0.05, torse: 0.1 - 0.25 * kL, tete: [0, -0.05], jambeG: { x: -0.3 * kL, z: 0.12 }, jambeD: { x: 0.2, z: 0.12 }, brasD: { x: mel(0.6, -2.4, lisse(kL)), z: -0.25, pli: mel(-1.7, -0.2, lisse(kL)) }, brasG: { x: -0.9, z: 0.3, pli: -0.4 } };
  const qry = Math.atan2(B[0] - qp[0], B[2] - qp[2]);
  // le ballon : dans la main du QB, en vol (parabole), puis serré contre l'enfant
  let ballon: V3;
  const main = loc(qp, qry, 0.72, [-0.7, 2.6, 0.2]);
  if (T < lache) ballon = main;
  else if (T < recoit) {
    const u = (T - lache) / (recoit - lache);
    const cible = loc(B, ry, E_LBJ_ENFANT, [0, 2.9, 0.5]);
    ballon = [mel(main[0], cible[0], u), mel(main[1], cible[1], u) + Math.sin(u * PI) * 4.2, mel(main[2], cible[2], u)];
  } else ballon = loc(p, ry, E_LBJ_ENFANT, [-0.35, 1.5, 0.45]);
  // deux défenseurs qui courent derrière lui
  const def = [0, 1].map((i) => {
    const q: V3 = [p[0] - 4.5 - i * 3.2, 0, p[2] + (i ? -3.0 : 2.6)];
    const s = T < recoit ? 0.4 : 1;
    const pp: V3 = [mel(118 + i * 6, q[0], s * lisse(entre(T, t0, recoit + 0.6))), 0, mel(-30 - i * 12, q[2], s * lisse(entre(T, t0, recoit + 0.6)))];
    return { p: pp, ry: ry + (i ? 0.2 : -0.2), pose: poseCourse(ph * 0.95 + i * 1.7) };
  });
  return { lbj: { p, ry, pose: bras, tient }, qb: { p: qp, ry: qry, pose: qb }, def, ballon, rot: T < recoit ? (T - lache) * 9 : 0 };
}

// ------------------------------------------------------------------ La balle du début (conclusion) : rebonds au ralenti sur le terrain d'Akron, puis l'enfant l'attrape
export const COTE_CUBE = 0.56;
export function balleFinale(T: number, ev: Ev): { p: V3; rot: [number, number, number]; tenue: boolean } {
  const t0 = ev.akron_car - 0.3;
  const attrape = ev.akron_autres + 0.9;
  const lent = 0.55; // ralenti
  if (T < attrape) {
    const t = Math.max(0, T - t0) * lent;
    // rebonds amortis vers l'enfant (x 66 → 61), hauteurs 3,2 → 0,6
    const hs = [3.2, 2.2, 1.5, 1.0, 0.7];
    let tt = t;
    let i = 0;
    const per = (h: number) => 2 * Math.sqrt((2 * h) / 9.81);
    while (i < hs.length - 1 && tt > per(hs[i])) {
      tt -= per(hs[i]);
      i++;
    }
    const h = hs[i];
    const P = per(h);
    const v = Math.sqrt(2 * 9.81 * h);
    const y = COTE_CUBE / 2 + Math.max(0, v * Math.min(tt, P) - 0.5 * 9.81 * Math.min(tt, P) ** 2);
    const u = Math.min(1, t / 3.2);
    return { p: [mel(66.5, 61.4, u), y, mel(-25.2, -22.8, u)], rot: [t * 2.2, t * 1.3, 0.3], tenue: false };
  }
  return { p: [61.0, 0, -22.4], rot: [0, 0.4, 0], tenue: true };
}
/** Instants des rebonds de la balle finale (pour les sons). */
export function rebondsFinale(ev: Ev): number[] {
  const out: number[] = [];
  let y0 = Infinity;
  let y1 = Infinity;
  for (let T = ev.akron_car - 0.3; T < ev.akron_autres + 0.9; T += 1 / 240) {
    const y = balleFinale(T, ev).p[1];
    if (y1 < y0 && y1 <= y && y1 < COTE_CUBE / 2 + 0.02) out.push(T - 1 / 240);
    y0 = y1;
    y1 = y;
  }
  return out;
}

/** Ballon posé au pied du poteau (s6q1), terrain vide. */
export const BALLON_POSE: V3 = [73.2, R_BALLE, -23.4];
/** Point visé utile : centre du terrain. */
export const CENTRE_TERRAIN: V3 = R.terrain;
void COULOIR;
