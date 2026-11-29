/**
 * « Tout le monde porte un masque » — personnages (habitants), événements calés sur les mots et mécanique du regard.
 * Repères [scène, mot] : voir histoires/recits/masques.json (scène 1 = indice 0).
 *
 * La règle du récit : le masque d'un porteur ne montre sa « vraie » expression que si (1) le porteur fait face à Noé ET (2) Noé le
 * regarde. Tout est calculé à partir de l'orientation réelle des corps à chaque instant (fonction pure du temps) : si Noé se
 * détourne, ou si le porteur se détourne, le sourire peint revient. Léa est l'exception : son masque reste radieux en face de lui,
 * seul son reflet pleure. Les reflets (vitrine, miroir) sont scénarisés (voir `etatReflet`).
 */
import type { V3 } from "../../geo";
import type { Tenue, Pose } from "../../avatar";
import { poseMarche } from "../../avatar";
import { type Acteur, type Etape, type Habitant, type Mode, evaluer } from "../../ville/foule";
import { borne, entre, lisse, mel } from "../../maths";
import type { Emotion } from "../../textures";
import type { Expr, Forme } from "./toile";
import { poseAbattu, poseAjuste, poseFixe, poseRecule, poseSalue, poseServeuse } from "./poses";
import { PL, RL, V } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;

// ------------------------------------------------------------------ Tenues et masques (apparence FIXE d'un plan à l'autre)
const T = (haut: string, bas: string, cheveux: string, peau = "#E6B98F", plus: Partial<Tenue> = {}): Tenue => ({ genre: "figurant", peau, haut, bas, chaussures: "#2B2233", cheveux, ...plus });
export const T_NOE: Tenue = T("#F6C21C", "#3C4A6E", "#8A5A3A", "#E6B98F", { chaussures: "#F2F2EE" });
export const T_LEA: Tenue = T("#2FA36B", "#F1E6D6", "#C4501D", "#F0C8A6", { robe: "#2FA36B", chaussures: "#FFFFFF" });
export const T_BOUL: Tenue = T("#F6E8D8", "#6A4636", "#6E4326", "#E9BE98", { tablier: "#FFFFFF", bandeau: "#FFFFFF" });

export type ConfMasque = { forme: Forme; couleur: string; vrai: Expr; suite?: Expr[] };
const BLEU = "#4E86D6";
const OR = "#E8B94A";
const NACRE = "#F7F1F7";
const ROUGE = "#D8453F";
const LAV = "#B79BE0";
const MENTHE = "#69C9A8";
const ROSE = "#F4A8C8";
export const MASQUES: Record<string, ConfMasque> = {
  noe: { forme: "ovale", couleur: "#A9C8F0", vrai: "larmes" },
  lea: { forme: "ovale", couleur: NACRE, vrai: "larmes" },
  boul: { forme: "rond", couleur: ROSE, vrai: "degout" },
  p0: { forme: "ovale", couleur: OR, vrai: "colere" },
  p1: { forme: "carre", couleur: NACRE, vrai: "mepris" },
  p2: { forme: "rond", couleur: BLEU, vrai: "triste" },
  p3: { forme: "long", couleur: ROUGE, vrai: "colere" },
  p4: { forme: "ovale", couleur: LAV, vrai: "mepris" },
  p5: { forme: "rond", couleur: MENTHE, vrai: "triste" },
  p6: { forme: "carre", couleur: OR, vrai: "mepris" },
  p7: { forme: "angle", couleur: NACRE, vrai: "colere" },
  p8: { forme: "ovale", couleur: ROSE, vrai: "triste" },
  p9: { forme: "long", couleur: OR, vrai: "mepris" },
  p10: { forme: "carre", couleur: BLEU, vrai: "colere" },
  p11: { forme: "rond", couleur: ROUGE, vrai: "triste" },
  p12: { forme: "ovale", couleur: "#FFFFFF", vrai: "mepris" },
  p13: { forme: "long", couleur: LAV, vrai: "colere" },
  a3: { forme: "ovale", couleur: "#7FD4C8", vrai: "mepris" },
  a0: { forme: "ovale", couleur: OR, vrai: "mepris" },
  a1: { forme: "carre", couleur: ROSE, vrai: "colere" },
  a2: { forme: "rond", couleur: BLEU, vrai: "triste" },
};
const suiteDe = (c: ConfMasque): Expr[] => c.suite ?? (c.vrai === "degout" ? ["sourire", "plisse", "tord", "degout"] : c.vrai === "larmes" ? ["sourire", "triste", "larmes"] : ["sourire", "plisse", c.vrai]);

/** Passants : gabarits, vêtements et accessoires variés (mêmes corps en blocs ; seul le masque change). */
const PASSANTS: Array<{ id: string; tenue: Tenue; echelle: number }> = [
  { id: "p0", tenue: T("#D9534F", "#2E3550", "#2A1E18"), echelle: 1.0 },
  { id: "p1", tenue: T("#4A74D0", "#3A3A4A", "#C8A560", "#F0C9A8"), echelle: 1.0 },
  { id: "p2", tenue: T("#3E9E7C", "#2E3A4E", "#1F1F26", "#B98562"), echelle: 1.06 },
  { id: "p3", tenue: T("#B24C9A", "#33304A", "#4A2C1E", "#D9AE8B", { longs: "#4A2C1E" }), echelle: 0.98 },
  { id: "p4", tenue: T("#E39A3A", "#3A3F55", "#2A1E18", "#E6B98F", { casquette: "#35507A" }), echelle: 1.0 },
  { id: "p5", tenue: T("#7ED06B", "#4A5A8A", "#8A5A3A", "#F0C9A8"), echelle: 0.78 },
  { id: "p6", tenue: T("#2D3A5A", "#5B4A3A", "#6A4A30", "#D9AE8B", { feutre: "#5A3C2A" }), echelle: 1.02 },
  { id: "p7", tenue: T("#C85A7C", "#2E4A3E", "#1F1F26", "#8E5E3E"), echelle: 1.0 },
  { id: "p8", tenue: T("#6D4BA8", "#6D4BA8", "#2A1A12", "#E6B98F", { robe: "#6D4BA8", longs: "#2A1A12" }), echelle: 0.98 },
  { id: "p9", tenue: T("#7A6A58", "#4A4038", "#CFCFCF", "#E6B98F", { lunettes: "#6B6B7A" }), echelle: 0.93 },
  { id: "p10", tenue: T("#2FB5B0", "#3A3A4A", "#2A1E18", "#B98562"), echelle: 1.04 },
  { id: "p11", tenue: T("#F28A5A", "#3A4A7A", "#B8741E", "#F0C9A8"), echelle: 0.8 },
  { id: "p12", tenue: T("#8E8EF0", "#403048", "#D2B070", "#D9AE8B", { capuche: "#8E8EF0" }), echelle: 1.0 },
  { id: "p13", tenue: T("#D8C03A", "#3A4A3E", "#7A3A24", "#E6B98F"), echelle: 1.0 },
];
export const ECHELLE_NOE = 0.9;
export const ECHELLE_LEA = 0.9;
export const IDS_GENS = ["lea", ...PASSANTS.map((p) => p.id)];

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  return {
    porte: mot(0, 12) - 0.5, // « sort de chez lui » : un habitant sort et pose son masque
    pose: mot(0, 13) + 0.05,
    hookTourne0: 0.3, // le masque du premier plan se tourne vers la caméra
    hookTourne1: 1.15,
    saluts0: mot(0, 22), // « pour que personne ne se dispute » : têtes qui s'inclinent poliment
    noeArrive: mot(1, 0) + 1.3,
    boul0: mot(1, 11) + 0.3, // le sourire de la boulangère commence à bouger
    boul1: mot(1, 13) + 0.15, // « plisser »
    boul2: mot(1, 15) + 0.3, // « tordre »
    boul3: mot(1, 19) + 0.2, // « grimace de dégoût » : grimace complète
    recule0: mot(1, 20) - 0.05,
    recule1: mot(1, 21) + 0.1,
    tourne0: mot(2, 3) - 0.15, // « retourné »
    tourne1: mot(2, 3) + 0.5,
    foule0: mot(2, 5) + 0.05, // les passants se tournent vers lui (« tous »)
    detourne0: mot(2, 22) - 0.2, // « détournais les yeux »
    detourne1: mot(2, 22) + 0.5,
    teleVit: mot(3, 0) - 0.3,
    leaArrive: mot(3, 4) - 0.1,
    leaBouge: mot(3, 10) - 0.05, // Léa fait un pas de côté, derrière lui
    noeVitre0: mot(3, 10) - 0.35, // Noé se tourne vers la vitrine
    noeVitre1: mot(3, 10) + 0.2,
    larmes0: mot(3, 20) + 0.05, // « son masque pleurait »
    larmes1: mot(3, 23) + 0.2,
    teleRue: mot(4, 0) - 0.06, // égale au début du premier plan de la scène 5 (aucune image ne voit le saut)
    vrai0: mot(4, 3) - 0.1, // « Les masques ne cachent rien » : tous montrent le vrai visage
    vrai1: mot(4, 25) + 0.3,
    flash: mot(4, 2) + 0.0, // « compris »
    teleRuelle: mot(5, 0) - 0.06,
    telePlace: mot(5, 3) - 0.06,
    arrive: mot(5, 7) - 0.04, // Noé arrive devant le miroir
    pleure0: mot(5, 10) - 0.1, // « fixait »
    pleure1: mot(5, 16) + 0.1, // « larmes »
    foulePlace: mot(5, 20),
  };
}

// ------------------------------------------------------------------ Habitants
const stop = (t: number, p: V3, mode: Mode = "debout", extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ...extra });
const marche = (t: number, p: V3, extra: Partial<Etape> = {}): Etape => ({ t, p, mode: "marche", ...extra });

/** Emplacements de la foule dans la rue au moment où Noé se retourne (trois rangées face à lui). */
const NOE_RUE: V3 = [-3.4, 0, 6];
const SPOTS: Record<string, V3> = {
  p3: [0.1, 0, 3.5], p1: [-0.2, 0, 5.2], p8: [0.2, 0, 6.9], p10: [-0.1, 0, 8.6],
  p0: [3.0, 0, 1.4], p2: [3.4, 0, 4.0], p4: [3.0, 0, 6.5], p6: [3.4, 0, 9.0], p9: [3.0, 0, 11.5],
  p5: [6.2, 0, 0.8], p7: [6.0, 0, 3.6], p11: [6.4, 0, 6.6], p12: [6.0, 0, 9.4], p13: [6.2, 0, 12.4],
};
/** Départs (t = 0) : une moitié vient du nord (côté caméra), l'autre du sud, tous dans la grand-rue. */
const DEPARTS: Record<string, V3> = {
  p0: [-1.2, 0, -16], p6: [4.0, 0, -13], p7: [-2.0, 0, -11], p9: [2.4, 0, -9], p12: [-3.2, 0, -7.5], p13: [-4.4, 0, -5],
  p1: [-4.4, 0, 24], p3: [-3.6, 0, 27], p8: [-4.0, 0, 31], p10: [2.6, 0, 26], p2: [4.2, 0, 29], p4: [5.0, 0, 23], p5: [3.2, 0, 21], p11: [-2.4, 0, 33],
};
/** Anneau de la scène 5 (rue, autour de Noé) et flancs de la place (scène 6). */
export const CENTRE_ANNEAU: V3 = [0.0, 0, 12];
const anneau = (k: number, n: number): V3 => {
  const a = 0.3 + (k / n) * PI * 2;
  const r = 4.7 + ((k * 7) % 3) * 0.3;
  return [CENTRE_ANNEAU[0] + Math.sin(a) * r, 0, CENTRE_ANNEAU[2] + Math.cos(a) * r];
};
export const NOE_PLACE: V3 = PL([0, 0, 3.4]);
const flancPlace = (k: number): V3 => {
  const gauche = k % 2 === 0;
  const rang = Math.floor(k / 2);
  return PL([(gauche ? -1 : 1) * (4.5 + (rang % 2) * 1.4), 0, 1.9 + rang * 1.75 + (gauche ? 0 : 0.5)]);
};

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const H: Habitant[] = [];
  const nGens = PASSANTS.length + 1; // 15 : passants + Léa
  const gensIds = [...PASSANTS.map((p) => p.id), "lea"];

  // --- Noé
  H.push({
    id: "noe", tenue: T_NOE, graine: 1, echelle: ECHELLE_NOE, sansClin: false,
    etapes: [
      marche(0, [2.0, 0, 34], { emotion: "neutre" }),
      marche(6.0, [1.4, 0, 14]),
      marche(ev.noeArrive + 8.0 - 8.0, [-5.0, 0, 6.2], {}),
      stop(ev.noeArrive + 0.1, [-5.0, 0, 6.2], "debout", { ry: -PI / 2, emotion: "neutre" }),
      stop(ev.boul0 + 0.4, [-5.0, 0, 6.2], "debout", { ry: -PI / 2, emotion: "inquiet" }),
      stop(ev.boul2, [-5.0, 0, 6.2], "debout", { ry: -PI / 2, emotion: "surpris" }),
      stop(ev.recule0, [-5.0, 0, 6.2], "debout", { ry: -PI / 2, emotion: "effraye" }),
      marche(ev.recule1 + 0.35, NOE_RUE, { emotion: "effraye" }),
      stop(ev.recule1 + 0.4, NOE_RUE, "debout", { ry: PI / 2, emotion: "effraye" }),
      stop(ev.teleVit, NOE_RUE, "debout", { ry: PI, emotion: "inquiet" }),
      // vitrine : arrive, rencontre Léa, se tourne vers le verre
      marche(ev.teleVit, V([-7, 0, -4.5]), { emotion: "neutre" }),
      marche(ev.leaArrive - 0.3, V([-7, 0, -0.8]), { emotion: "curieux" }),
      stop(ev.leaArrive - 0.25, V([-7, 0, -0.8]), "debout", { ry: 0, emotion: "sourire" }),
      stop(ev.noeVitre1 + 0.4, V([-7, 0, -0.8]), "debout", { ry: -PI / 2, emotion: "curieux" }),
      stop(ev.larmes0, V([-7, 0, -0.8]), "debout", { ry: -PI / 2, emotion: "surpris" }),
      stop(ev.teleRue, V([-7, 0, -0.8]), "debout", { ry: -PI / 2, emotion: "effraye" }),
      // scène 5 : au centre de la rue, entouré
      stop(ev.teleRue, CENTRE_ANNEAU, "debout", { ry: 0, emotion: "effraye" }),
      stop(ev.teleRuelle, CENTRE_ANNEAU, "debout", { ry: 0, emotion: "effraye" }),
      // ruelle : il court
      marche(ev.teleRuelle, RL([0, 0, 33]), { emotion: "effraye" }),
      marche(ev.telePlace, RL([0, 0, 28.5]), { emotion: "effraye" }),
      // place : court jusqu'au miroir
      marche(ev.telePlace, PL([0.4, 0, 13.5]), { emotion: "effraye" }),
      { t: ev.arrive, p: NOE_PLACE, mode: "debout", ry: PI, emotion: "inquiet" },
      stop(ev.pleure0 + 0.4, NOE_PLACE, "debout", { ry: PI, emotion: "triste" }),
      stop(ev.pleure1 + 4, NOE_PLACE, "debout", { ry: PI, emotion: "triste" }),
    ],
  });
  // les marches de Noé contiennent des étapes ponctuelles : on supprime les doublons de temps
  H[0].etapes = H[0].etapes.sort((a, b) => a.t - b.t);

  // --- Boulangère (à son comptoir, de face vers la rue)
  const stall: V3 = [-10.8, 0, 6];
  H.push({
    id: "boul", tenue: T_BOUL, graine: 7, echelle: 1.0,
    etapes: [stop(0, stall, "debout", { ry: PI / 2, emotion: "neutre" })],
  });

  // --- Passants
  PASSANTS.forEach((p, i) => {
    const spot = SPOTS[p.id];
    const dep = DEPARTS[p.id];
    const dxz = Math.hypot(spot[0] - dep[0], spot[2] - dep[2]);
    // arrivée au spot à 14.6 s : approche en deux temps (marche le long de la rue, puis légère déviation)
    const mid: V3 = [dep[0] + (spot[0] - dep[0]) * 0.8, 0, dep[2] + (spot[2] - dep[2]) * 0.8];
    const et: Etape[] = [marche(0, dep), marche(13.0, mid), marche(14.6, spot)];
    void dxz;
    et.push(stop(ev.teleRue, spot, "debout"));
    // scène 5 : anneau autour de Noé dans la grand-rue
    et.push(stop(ev.teleRue, anneau(i, nGens), "debout"));
    et.push(stop(ev.teleRuelle, anneau(i, nGens), "debout"));
    // scène 6 : colonnes de part et d'autre de l'allée du miroir
    et.push(stop(ev.teleRuelle, flancPlace(i), "debout"));
    et.push(stop(ev.pleure1 + 4, flancPlace(i), "debout"));
    H.push({ id: p.id, tenue: p.tenue, graine: 11 + i * 3, echelle: p.echelle, etapes: et });
  });

  // --- Léa (présente dans la vitrine, puis dans l'anneau, puis sur la place)
  H.push({
    id: "lea", tenue: T_LEA, graine: 5, echelle: ECHELLE_LEA,
    etapes: [
      stop(0, V([-7, 0, 9]), "debout", { ry: PI, emotion: "sourire" }),
      stop(ev.teleVit, V([-7, 0, 7]), "debout", { ry: PI, emotion: "sourire" }),
      marche(ev.leaArrive, V([-7, 0, 2.6]), { emotion: "sourire" }),
      stop(ev.leaArrive + 0.05, V([-7, 0, 2.6]), "debout", { ry: PI, emotion: "sourire" }),
      marche(ev.leaBouge + 0.5, V([-4.6, 0, 3.4]), { emotion: "sourire" }),
      stop(ev.leaBouge + 0.55, V([-4.6, 0, 3.4]), "debout", { emotion: "sourire" }),
      stop(ev.teleRue, V([-4.6, 0, 3.4]), "debout", { emotion: "sourire" }),
      stop(ev.teleRue, anneau(14, nGens), "debout", { emotion: "sourire" }),
      stop(ev.teleRuelle, anneau(14, nGens), "debout", { emotion: "sourire" }),
      stop(ev.teleRuelle, flancPlace(14), "debout", { emotion: "sourire" }),
      stop(ev.pleure1 + 4, flancPlace(14), "debout", { emotion: "sourire" }),
    ],
  });
  void gensIds;

  // --- Habitant qui sort de chez lui et pose son masque (premier plan sur « sort de chez lui »), puis longe le trottoir
  H.push({
    id: "a3", tenue: T("#E8704F", "#34415E", "#3A2A1E", "#E6B98F", { chaussures: "#2B2233" }), graine: 61, echelle: 1.0,
    etapes: [
      stop(0, [-10.4, 0, 29], "debout", { ry: PI / 2 }),
      stop(ev.porte, [-10.4, 0, 29], "debout", { ry: PI / 2 }),
      marche(ev.porte + 0.9, [-7.3, 0, 29]),
      stop(ev.pose + 0.6, [-7.3, 0, 29], "debout", { ry: PI / 2 }),
      marche(ev.pose + 1.6, [-7.3, 0, 27.6], {}),
      marche(40, [-7.3, 0, 110], {}),
      stop(70, [-7.3, 0, 110], "debout"),
    ],
  });
  // --- Guetteurs de la ruelle (immobiles, tournés vers l'entrée par laquelle Noé court)
  const T_A = [T("#C85A7C", "#2E4A3E", "#1F1F26"), T("#4A74D0", "#3A3A4A", "#C8A560"), T("#3E9E7C", "#2E3A4E", "#4A2C1E", "#B98562")];
  [[-3.0, 8.0], [3.0, 3.0], [-3.1, -4.0]].forEach(([x, z], i) => {
    H.push({ id: `a${i}`, tenue: T_A[i], graine: 40 + i, echelle: 1.0, etapes: [stop(0, RL([x, 0, 28 + z]), "debout", { ry: x < 0 ? PI / 2 : -PI / 2 })] });
  });
  return H;
}

// ------------------------------------------------------------------ Acteurs ajustés (rotation fluide, poses, regards)
const angleVers = (de: V3, vers: V3) => Math.atan2(vers[0] - de[0], vers[2] - de[2]);
function melAngle(a: number, b: number, k: number) {
  let d = b - a;
  while (d > PI) d -= 2 * PI;
  while (d < -PI) d += 2 * PI;
  return a + d * k;
}
const sst = (x: number) => {
  const k = borne(x);
  return k * k * (3 - 2 * k);
};

export type EtatMasque = { suite: Expr[]; u: number };
export type DonneesMasques = {
  acteur: (id: string, T: number) => Acteur | null;
  masque: (id: string, T: number) => EtatMasque;
  /** expression d'un reflet (vitrine, miroir) : id → état à l'instant T */
  reflet: (id: string, T: number) => EtatMasque;
};

/** Construit les fonctions d'acteurs ajustés et d'états de masques (déterministes). */
export function creerAjusteur(hab: Habitant[], ev: Record<string, number>) {
  const idx = new Map(hab.map((h) => [h.id, h]));
  const base = (id: string, T: number) => {
    const h = idx.get(id);
    return h ? evaluer(h, T, 0) : null;
  };
  const ryNoe = (T: number): number | null => {
    if (T >= ev.recule0 && T < ev.tourne0) return -PI / 2;
    if (T >= ev.tourne0 && T < ev.detourne0) return melAngle(-PI / 2, PI / 2, lisse(entre(T, ev.tourne0, ev.tourne1)));
    if (T >= ev.detourne0 && T < ev.teleVit) return melAngle(PI / 2, PI, lisse(entre(T, ev.detourne0, ev.detourne1)));
    if (T >= ev.noeVitre0 && T < ev.teleRue) return melAngle(0, -PI / 2, lisse(entre(T, ev.noeVitre0, ev.noeVitre1)));
    if (T >= ev.teleRue && T < ev.teleRuelle) return -0.9 + (T - ev.teleRue) * 0.55;
    return null;
  };
  /** instant où chaque passant se tourne vers Noé (étalé pour que la foule se retourne en cascade) */
  const tFace = (id: string): number => {
    if (id === "lea") return ev.leaArrive + 0.05;
    const i = Number(id.slice(1));
    return ev.foule0 + ((i * 5) % 9) * 0.045;
  };
  const marcheSync = (T: number, v: number): Pose => poseMarche(T * 5.2, Math.min(1.05, Math.max(0.45, v / 2.4)));

  const acteur = (id: string, T: number): Acteur | null => {
    const a = base(id, T);
    if (!a) return null;
    let { ry, pose } = a;
    const out: Acteur = { ...a };
    if (id === "noe") {
      const r = ryNoe(T);
      if (r !== null) ry = r;
      const nn = base("noe", T + 0.05);
      const bouge = nn ? Math.hypot(nn.p[0] - a.p[0], nn.p[2] - a.p[2]) > 0.02 : false;
      if (T >= ev.recule0 && T < ev.recule1 + 0.5 && bouge) pose = poseMarche(T * 5, 0.8);
      else if (!bouge && T >= ev.recule1 && T < ev.teleVit) pose = poseRecule(T);
      else if (!bouge && T >= ev.arrive && T < ev.pleure0 + 3) pose = poseAbattu(T);
    } else if (id === "boul") {
      pose = poseServeuse(T, 3);
    } else if (id === "lea") {
      const t0 = tFace("lea");
      const noe = base("noe", T);
      const k = lisse(entre(T, t0, t0 + 0.45));
      if (noe && T > ev.leaArrive - 0.3) {
        const r = angleVers(a.p, noe.p);
        ry = melAngle(ry, r, k);
      }
      if (T >= ev.leaArrive && T < ev.leaBouge + 0.3) pose = poseSalue(T);
      else if (T >= ev.leaBouge + 0.5 && T < ev.teleRue) pose = poseFixe(T, 5);
      else if (T >= ev.teleRue) pose = poseFixe(T, 5);
    } else if (id === "a3") {
      if (T >= ev.porte + 0.4 && T < ev.pose + 0.7) pose = poseAjuste(T, 2);
    } else if (id[0] === "p") {
      const marcheTemps = T < 14.6;
      const vit = (() => {
        const nn = base(id, T + 0.05);
        return nn ? Math.hypot(nn.p[0] - a.p[0], nn.p[2] - a.p[2]) / 0.05 : 0;
      })();
      const bouge = vit > 0.4;
      if (bouge && marcheTemps) pose = marcheSync(T, vit);
      else if (!bouge && T >= tFace(id)) pose = poseFixe(T, a.graine);
      // se tourne vers Noé (cascade) puis ne le quitte plus des yeux
      const t0 = tFace(id);
      if (T >= t0) {
        const noe = base("noe", T);
        if (noe) ry = melAngle(ry, angleVers(a.p, noe.p), lisse(entre(T, t0, t0 + 0.45)));
      }
      // salut poli (tête qui s'incline) pendant « pour que personne ne se dispute »
      if (T > ev.saluts0 && T < ev.saluts0 + 2.2) {
        const tg = pose.tete ?? [0, 0];
        pose = { ...pose, tete: [tg[0], 0.2 * Math.max(0, Math.sin((T - ev.saluts0) * 2.6 + a.graine))] };
      }
      // plan d'ouverture : la tête de p0 pivote vers la caméra
      if (id === "p0" && T < ev.hookTourne1 + 0.5) {
        pose = { ...pose, tete: [mel(1.25, 0, lisse(entre(T, ev.hookTourne0, ev.hookTourne1))), 0] };
      }
    }
    out.ry = ry;
    out.pose = pose;
    return out;
  };

  // ---- gaze : le masque ne montre sa vraie expression que s'il est regardé
  const regard = (de: Acteur, vers: V3) => {
    const dx = vers[0] - de.p[0];
    const dz = vers[2] - de.p[2];
    const d = Math.hypot(dx, dz);
    if (d < 0.01) return 1;
    return (Math.sin(de.ry) * dx + Math.cos(de.ry) * dz) / d;
  };
  const lisseCle = (T: number, cles: Array<[number, number]>) => {
    if (T <= cles[0][0]) return cles[0][1];
    for (let i = 0; i < cles.length - 1; i++) {
      if (T < cles[i + 1][0]) return mel(cles[i][1], cles[i + 1][1], lisse(entre(T, cles[i][0], cles[i + 1][0])));
    }
    return cles[cles.length - 1][1];
  };
  const masque = (id: string, T: number): EtatMasque => {
    const conf = MASQUES[id];
    const suite = suiteDe(conf);
    const n = suite.length - 1;
    if (id === "noe" || id === "lea" || id[0] === "a") return { suite, u: 0 };
    const w = acteur(id, T);
    const noe = acteur("noe", T);
    if (!w || !noe) return { suite, u: 0 };
    // Noé et le porteur doivent se faire face
    const vers = regard(w, noe.p);
    let fW = sst((vers - 0.55) / 0.3);
    let fN = sst((regard(noe, w.p) - 0.55) / 0.25);
    if (T >= ev.vrai0 && T < ev.vrai1) fN = Math.max(fN, sst(entre(T, ev.vrai0, ev.vrai0 + 0.25)) * (1 - sst(entre(T, ev.vrai1 - 0.2, ev.vrai1))));
    if (id === "boul") {
      // la boulangère : déformation par étapes (plisse, tord, dégoût), seulement quand Noé la regarde
      const pos = lisseCle(T, [[ev.boul0, 0], [ev.boul1, 1], [ev.boul1 + 0.3, 1.05], [ev.boul2, 2], [ev.boul2 + 0.3, 2.05], [ev.boul3, 3]]);
      return { suite, u: (pos / 3) * fW * fN };
    }
    // les autres : actifs à partir de la scène 3
    const act = sst(entre(T, ev.tourne0, ev.tourne0 + 0.4));
    void n;
    return { suite, u: fW * fN * act };
  };
  /** Reflets : vitrine (Léa pleure) et miroir (Noé pleure). */
  const reflet = (id: string, T: number): EtatMasque => {
    const conf = MASQUES[id];
    const suite = suiteDe(conf);
    if (id === "lea") return { suite, u: lisse(entre(T, ev.larmes0, ev.larmes1)) };
    if (id === "noe") return { suite, u: lisse(entre(T, ev.pleure0, ev.pleure1)) };
    return { suite, u: 0 };
  };
  return { acteur, masque, reflet };
}
void poseAjuste;
void ({} as Emotion);
