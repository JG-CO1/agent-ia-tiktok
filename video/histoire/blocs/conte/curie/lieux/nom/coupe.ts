/** Lieu « nom » : la table des plans [id, scène, mot] et les instants clés, partagés par le jeu, les plans et le son. PUR. */
import { horloge, t, type Donnees } from "../../../atelier/temps";

export const COUPE = [
  // 1903, la lettre de l'Académie
  ["LET-1", 4, 0], ["LET-2", 4, 3], ["LET-3", 4, 10], ["LET-4", 4, 20],
  // la ligne vide
  ["ABS-1", 4, 30], ["ABS-2", 4, 41], ["ABS-3", 4, 42], ["ABS-4", 4, 46], ["ABS-5", 4, 51],
  // Stockholm
  ["SUE-1", 4, 57], ["SUE-2", 4, 64], ["SUE-3", 4, 67],
  // Pierre écrit au comité
  ["COM-1", 4, 75], ["COM-2", 4, 84], ["COM-3", 4, 90],
  // le nom en or
  ["NOB-1", 4, 98], ["NOB-2", 4, 103], ["NOB-3", 4, 109],
  // le brevet
  ["BRE-1", 4, 114], ["BRE-2", 4, 123], ["BRE-3", 4, 133], ["BRE-4", 4, 138], ["BRE-5", 4, 145],
  // Ève
  ["EVE-1", 4, 156], ["EVE-2", 4, 161],
  // 19 avril 1906
  ["RUE-1", 4, 164], ["RUE-2", 4, 170], ["RUE-3", 4, 176], ["RUE-4", 4, 178], ["RUE-5", 4, 183],
  // seule
  ["SEU-1", 4, 190], ["SEU-2", 4, 194], ["SEU-3", 4, 197],
  // l'amphi
  ["AMP-1", 4, 204], ["AMP-2", 4, 213], ["AMP-3", 4, 217], ["AMP-4", 4, 221], ["AMP-5", 4, 226],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Fin d'un plan (le tout dernier s'arrête au chapitre 5). */
export const fin = (d: Donnees, s: Seg): number => (s === "AMP-5" ? t(d, 5, 0) - 0.06 : H.bornes(d, s)[1]);
export type Decor = "salon" | "macro" | "papier" | "stockholm" | "maison" | "or" | "chambre" | "rue" | "couloir" | "amphi";
const OU: Record<string, Decor> = { SUE: "stockholm", COM: "maison", NOB: "or", BRE: "maison", EVE: "chambre", RUE: "rue", SEU: "maison", AMP: "amphi" };
/** Décor de chaque plan. */
export const decorDe = (s: Seg): Decor => (s === "LET-1" || s === "LET-2" || s === "ABS-2" ? "salon" : s === "LET-3" || s === "LET-4" || s === "ABS-1" ? "macro" : s[0] === "A" && s[1] === "B" ? "papier" : s === "AMP-1" ? "couloir" : OU[s.slice(0, 3)]);

/** Instants clés (s) : tout est calé sur les mots. */
function calcul(d: Donnees) {
  const m = (k: number) => t(d, 4, k), D = (s: Seg) => deb(d, s);
  return {
    tampon: m(13) + 0.12, titre: m(19),
    lignes: [[m(22) - 0.12, m(23) + 0.62], [m(25) - 0.05, m(26) + 0.42], [m(28) - 0.05, m(29) + 0.62]] as Array<[number, number]>,
    et: m(30), rien: m(33), goutte: m(33) + 0.34, attends: m(41),
    chaudrons: m(43), mot: m(48), pasSonNom: m(55),
    abuse: m(66), repose: m(68) + 0.1, prend: m(71) - 0.55, ecritM: m(73) - 0.1, previent: m(73),
    lit: m(76), regarde: m(79), ecritP: m(85), pousse: m(91) - 0.1, ensemble: m(94), deux: m(97),
    nom0: m(99) + 0.12, nom1: m(103) + 0.02, premiere: m(105), vague: m(103) + 0.12, medaille: m(113) - 0.12,
    veut: m(122), brevet: m(127), billets: m(131) - 0.4, argent: m(132), non: m(135), methode: m(137), donnent: m(140), tous: m(142), peine: m(150), payer: m(153), cailloux: m(155),
    arrive: m(161), eve: m(163),
    traverse: m(173), glisse: m(177), tombe: m(180), sous: m(181), voiture: m(183), ans: m(189),
    mari: m(193), coequipier: m(196), fait: m(202), reprend: m(205), poste: m(207), sorbonne: m(212),
    entre: m(214), amphi: m(216), cahier: m(219) + 0.12, cours: m(220), leve: m(222) + 0.1, parle: m(224), prof: m(226), fini: D("AMP-5"),
  };
}
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const K = (d: Donnees) => memo.get(d) ?? (memo.set(d, calcul(d)), memo.get(d)!);

// ------------------------------------------------------------------ La lettre (décor « macro ») : feuille de 3,2 × 4,2 u, texture 1024 × 1344
export const LETTRE = { l: 3.2, h: 4.2, W: 1024, H: 1344, /** hauteurs des lignes dans la texture */ y: [520, 730, 940, 1150], /** début et largeur du texte */ x0: 150, w: [780, 600, 760] };
/** Position monde (x, z) d'un point de la texture de la lettre posée à plat, haut vers −z. */
export const surLettre = (x: number, y: number): [number, number] => [(x / LETTRE.W - 0.5) * LETTRE.l, (y / LETTRE.H - 0.5) * LETTRE.h];
/** Avancement de l'écriture de la ligne `i` (0..1). */
export const ecrit = (d: Donnees, T: number, i: number): number => { const [a, b] = K(d).lignes[i]; return Math.min(1, Math.max(0, (T - a) / (b - a))); };
