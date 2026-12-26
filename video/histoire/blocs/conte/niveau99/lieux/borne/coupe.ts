/**
 * Lieu « borne » : les instants. PUR. Tout part des repères de `../../histoire.ts` : un geste est écrit UNE fois et joue juste dans le film comme dans le Short.
 * `K(d)` = les secondes utiles (Infinity si le passage n'existe pas dans cette vidéo) ; `ouDe(passage)` = quel décor.
 */
import { bornes, film, passage, r, t, type Donnees, type Passage } from "../../temps";

export type Ou = "jour" | "soir" | "mur" | "pluie" | "neuf" | "encore" | "nuit" | "cour";
export const ouDe = (p: Passage): Ou => (({ premier: "soir", non: "soir", mur: "mur", pluie: "pluie", neuf: "neuf", encore: "encore", centun: "nuit" }) as Partial<Record<Passage, Ou>>)[p] ?? "jour";
export const pas = (d: Donnees, T: number): Passage => passage(d, T);

export type Instants = ReturnType<typeof calcule>;
function calcule(d: Donnees) {
  const F = film(d), b = (p: Passage) => bornes(d, p), m = (s: number, k: number) => (F ? t(d, s, k) : Infinity), un = F ? t(d, 1, 533) : t(d, 9, 24);
  const [n0] = b("non"), arrive = r(d, "arrive"), poing = r(d, "poingpluie");
  return {
    F,
    regle: { a: b("regle")[0], contact: F ? m(1, 29) - 0.04 : r(d, "main") - 0.05, sortie: r(d, "sort") + 0.04, plus: r(d, "plus1"), fin: b("regle")[1] },
    cent: { a: m(1, 49), cent: r(d, "cent100"), dore: r(d, "dore"), lui: m(1, 61), touche: m(1, 67), si: m(1, 71), donne: r(d, "tedonne"), descend: r(d, "descends"), alors: m(1, 81), personne: m(1, 83), fin: b("cent")[1] },
    premier: { a: b("premier")[0], pose: r(d, "pose"), contact: r(d, "pose") + 0.34, sortie: r(d, "sortie") + 0.04, penche: F ? m(1, 489) : r(d, "sortie") + 0.55, fin: b("premier")[1] },
    // il court, il arrive, le ciré, le poing, puis le mot s'efface
    pluie: { a: b("pluie")[0], court: F ? arrive - 0.35 : b("pluie")[0] - 0.35, arrive: F ? m(1, 511) - 0.1 : arrive - 0.06, montre: F ? m(1, 511) + 0.1 : arrive + 0.02, poing: poing + (F ? 0.4 : 0.02), mot: F ? m(1, 517) : arrive, eff0: F ? m(1, 522) : poing + 0.12, eff1: F ? m(1, 526) + 0.3 : poing + 0.86, loin: F ? m(1, 524) : poing + 0.46, fin: b("pluie")[1] },
    non: { a: n0, saut: F ? m(1, 527) + 0.06 : n0 + 0.3, plus: r(d, "plusun"), un, fin: b("non")[1] },
    mur: { a: b("mur")[0], serre: r(d, "serre"), onde: r(d, "craque") - 0.4, craque: r(d, "craque"), revient: F ? m(1, 543) - 0.06 : r(d, "n1") - 0.08, regarde: F ? m(1, 546) + 0.05 : r(d, "n1") + 0.55, fin: b("mur")[1] },
    neuf: { a: b("neuf")[0], voix: m(2, 5), jours: r(d, "jours"), neuf: r(d, "neuf9"), velo: r(d, "velo"), mamie: r(d, "mamie"), maman: r(d, "maman"), endort: r(d, "endort"), chaque: r(d, "chaque"), celui: m(2, 42), besoin: r(d, "besoin"), commence: r(d, "commence"), fin: b("neuf")[1] },
    encore: { a: b("encore")[0], n41: r(d, "n41"), compte: r(d, "compteplus"), pose: r(d, "pose41"), sort: m(3, 28), a1: r(d, "plus41a"), a2: r(d, "plus41b"), a3: r(d, "plus41c"), fin: b("encore")[1] },
    nuit: { a: b("centun")[0], allume: r(d, "allumee"), seule: m(4, 376), personne: r(d, "personne"), affiche: r(d, "affiche"), chiffre: m(4, 385), pas: m(4, 388), fin: d.fin },
  };
}
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => memo.get(d) ?? (memo.set(d, calcule(d)), memo.get(d)!);
