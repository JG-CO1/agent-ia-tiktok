/** Lieu « banc » (dernier chapitre, 398,3 → 495,8 s) : la table des plans [id, scène, mot], le décor de chacun et les instants clés calés sur les mots. PUR. */
import { horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // les adieux à Madrid
  ["ADI-01", 6, 0], ["ADI-02", 6, 7], ["ADI-03", 6, 13], ["ADI-04", 6, 20], ["ADI-05", 6, 28], ["ADI-06", 6, 33], ["ADI-07", 6, 36],
  // l'été : le penalty, puis le carton
  ["PEN-01", 6, 37], ["PEN-02", 6, 48], ["PEN-03", 6, 54], ["ROU-01", 6, 57], ["ROU-02", 6, 64], ["ROU-03", 6, 68], ["ROU-04", 6, 75], ["ROU-05", 6, 79],
  // l'histoire ne s'arrête pas là
  ["COU-01", 6, 81], ["COU-02", 6, 87], ["COU-03", 6, 94], ["COU-04", 6, 97], ["COU-05", 6, 104], ["COU-06", 6, 109],
  // Guy Lacombe, trente ans après
  ["LAC-01", 6, 113], ["LAC-02", 6, 121], ["LAC-03", 6, 123], ["LAC-04", 6, 131],
  // de zéro
  ["ZER-01", 6, 135], ["ZER-02", 6, 140], ["ZER-03", 6, 142],
  // Madrid, trois coupes d'affilée
  ["REA-01", 6, 147], ["REA-02", 6, 153], ["REA-03", 6, 158], ["REA-04", 6, 168], ["REA-05", 6, 173], ["REA-06", 6, 181], ["REA-07", 6, 183],
  // sélectionneur
  ["SEL-01", 6, 190], ["SEL-02", 6, 195], ["SEL-03", 6, 198], ["SEL-04", 6, 202], ["SEL-05", 6, 207], ["SEL-06", 6, 217],
  // le gamin
  ["GAM-01", 6, 227], ["GAM-02", 6, 235], ["GAM-03", 6, 244], ["QUE-01", 6, 253], ["QUE-02", 6, 265],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => (s === "QUE-02" ? d.fin : H.bornes(d, s)[1]);

export type Ou = "madrid" | "berlin" | "couloir" | "salon" | "classe" | "herbe" | "tunnel" | "presse" | "rue" | "aube";
export const ouDe = (d: Donnees, T: number): Ou => {
  const s = H.seg(d, T);
  if (s.startsWith("ADI")) return "madrid";
  if (s === "ROU-04" || s === "ROU-05" || s === "COU-01") return "couloir";
  if (s.startsWith("PEN") || s.startsWith("ROU")) return "berlin";
  if (s === "COU-02" || s === "COU-03" || s === "SEL-05") return "salon";
  if (s.startsWith("COU") || s.startsWith("LAC")) return "classe";
  if (s.startsWith("ZER")) return "herbe";
  if (s === "REA-01" || s === "REA-02") return "tunnel";
  if (s.startsWith("REA")) return "madrid";
  if (s === "SEL-02") return "rue";
  return s === "SEL-01" || s === "SEL-03" || s === "SEL-04" ? "presse" : "aube";
};

function calcul(d: Donnees) {
  const m = (k: number) => t(d, 6, k) - 0.02, D = (s: Seg) => deb(d, s), fn = d.fin;
  return {
    // adieux
    vague: D("ADI-03") + 0.1, tifo: D("ADI-04") - 0.15, tete: m(35) + 0.02,
    // penalty : la louche, la barre, derrière la ligne
    pose: D("PEN-01") + 1.3, louche: D("PEN-03") - 0.46, barre: m(56) + 0.1, ligne: m(56) + 0.4,
    baisse: m(70), arret: D("ROU-01") + 0.9,
    // la suite
    porte: D("COU-01") + 0.12, chaussures: D("COU-01") + 1.25, non: D("COU-03"), leve: m(105), tampons: [m(110) + 0.05, m(111) + 0.02, m(112) + 0.12] as const,
    ouvre: D("LAC-01") + 0.35, seau: m(126) + 0.02, eponge: m(129) + 0.04,
    // plots, réserve
    plots: [D("ZER-01") + 0.22, D("ZER-01") + 0.66, D("ZER-01") + 1.1] as const,
    // les trois coupes
    c1: m(163) + 0.1, c2: m(172) + 0.05, c3: m(178) + 0.05, pied: m(186) - 0.05,
    // sélectionneur
    journaux: m(197) + 0.02, lettres: [m(208), m(210) + 0.02, m(213) - 0.05] as const, bleue: m(214),
    // le gamin
    assis: D("SEL-06") + 1.7, prend: D("GAM-01") + 0.55, regard: m(238), entre: D("GAM-03") - 0.5, choisit: m(249),
    pied2: m(256) + 0.06, front: m(262) - 0.05, retour: m(264) - 0.02, roule: m(269) - 0.05, arrive: m(273) + 0.35,
    /** la longue respiration : trois coupes après le dernier mot */ q1: m(274) + 0.62, q2: m(274) + 4.1, q3: m(274) + 8.0, fin: fn,
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
