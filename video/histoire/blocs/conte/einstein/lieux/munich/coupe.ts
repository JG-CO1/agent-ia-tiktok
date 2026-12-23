/** Lieu « munich » : la table des plans [id, scène, mot], le décor de chaque plan et les instants clés, partagés par la mise en scène, les plans et le son. PUR. */
import { cut, f, horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // 0. L'ouverture à froid
  ["MUN-01", 0, 0], ["MUN-02", 0, 1], ["MUN-03", 0, 6], ["MUN-04", 0, 12], ["MUN-05", 0, 19], ["MUN-06", 0, 25], ["MUN-07", 0, 32], // il court après un rayon de lumière
  ["MUN-08", 0, 36], ["MUN-09", 0, 41], ["MUN-10", 0, 46], // l'espace se replie, le salon, le carton-titre
  // 1. La boussole
  ["MUN-11", 1, 0], ["MUN-12", 1, 4], ["MUN-13", 1, 8], // Ulm, le bébé
  ["MUN-14", 1, 16], ["MUN-15", 1, 22], ["MUN-16", 1, 30], ["MUN-17", 1, 41], ["MUN-18", 1, 53], // le silence, le docteur, la dame au tablier
  ["MUN-19", 1, 62], ["MUN-20", 1, 75], ["MUN-21", 1, 80], ["MUN-22", 1, 87], ["MUN-23", 1, 90], ["MUN-24", 1, 96], ["MUN-25", 1, 100], ["MUN-26", 1, 106], ["MUN-27", 1, 114], // la boussole
  ["MUN-28", 1, 118], ["MUN-29", 1, 127], // le violon
  ["MUN-30", 1, 133], ["MUN-31", 1, 136], ["MUN-32", 1, 147], ["MUN-33", 1, 156], ["MUN-34", 1, 168], // l'école
  ["MUN-35", 1, 172], ["MUN-36", 1, 178], // l'oncle
  ["MUN-37", 1, 183], ["MUN-38", 1, 196], ["MUN-39", 1, 204], // l'étudiant, le rêve
  ["MUN-40", 1, 213], ["MUN-41", 1, 225], ["MUN-42", 1, 231], // le contrat perdu, le train, seul
  ["MUN-43", 1, 243], ["MUN-44", 1, 254], // la fugue
  ["MUN-45", 1, 258], ["MUN-46", 1, 267], // l'Italie
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
/** Fin du lieu = première image du chapitre 2 (les autres lieux peuvent encore être vides : on ne se fie pas à la fin du dernier plan). */
export const finLieu = (d: Donnees): number => cut(d, 2, 0);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
export const fin = (d: Donnees, s: Seg): number => (s === "MUN-46" ? finLieu(d) : H.bornes(d, s)[1]);

export type Decor = "espace" | "salon" | "ulm" | "berceau" | "cabinet" | "chambre" | "musique" | "classe" | "atelier" | "repas" | "gare" | "vide" | "italie";
const n = (a: number, b: number, o: Decor) => Array.from({ length: b - a + 1 }, (_, i) => [`MUN-${String(a + i).padStart(2, "0")}`, o] as const);
export const OU = Object.fromEntries([
  ...n(1, 7, "espace"), ...n(8, 10, "salon"), ...n(11, 11, "ulm"), ...n(12, 13, "berceau"), ...n(14, 14, "salon"), ...n(15, 16, "cabinet"), ...n(17, 18, "salon"), ...n(19, 27, "chambre"),
  ...n(28, 29, "musique"), ...n(30, 34, "classe"), ...n(35, 36, "atelier"), ...n(37, 39, "repas"), ...n(40, 40, "atelier"), ...n(41, 42, "gare"), ...n(43, 44, "vide"), ...n(45, 46, "italie"),
]) as Record<Seg, Decor>;

function calcul(d: Donnees) {
  const o = (k: number) => t(d, 0, k), m = (k: number) => t(d, 1, k);
  return {
    // ouverture
    lumiere: o(8), tete: o(11), voir: o(14), question: o(24), telephone: o(28), ouTes: o(31), nom: o(34), nomFin: f(d, 0, 35), petit: o(40), probleme: o(47), parleFin: f(d, 0, 47),
    // Ulm, le bébé
    ulm: m(3), date: m(5), arrive: m(10), albert: m(11), pas: m(15),
    // silence
    deux: m(17), rien: m(21), docteur: m(29), met: m(35), pauses: m(39), bizarres: m(40), tendre: m(51), bete: m(61),
    // boussole
    file: m(72), cadeau: m(74), boussole: m(76), aiguille: m(79), bouge: m(83), seule: m(85), touche: m(89), tournes: m(91), revient: m(95), scotche: m(99), truc: m(102), invisible: m(103), pousse: m(105), lacher: m(113), retiens: m(114),
    // violon
    violon: m(126), fan: m(130), mozart: m(132),
    // école
    legende: m(139), nul: m(144), maths: m(146), faux: m(148), fort: m(151), maths2: m(154), apprend: m(164), saoule: m(167), comprendre: m(171),
    // oncle
    cote: m(177), montre: m(181), algebre: m(182),
    // étudiant
    etudiant: m(189), manger: m(192), ramene: m(199), livres: m(201), science: m(203), rever: m(210), lumiere2: m(212),
    // contrat
    boite: m(217), perd: m(221), contrat: m(224), part: m(228), laisse: m(235), seul: m(239), finir: m(241),
    // fugue
    tient: m(244), mot: m(251), docteur2: m(253), casse: m(257), parents: m(262), italie: m(264), diplome: m(266), disent: m(271), devenir: m(277),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);
