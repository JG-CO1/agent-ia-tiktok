/** Démonstration de l'atelier (matières, personnages, marche, physique) : sert de modèle aux mondes et d'essai visuel. Jamais publiée. */
import { acteur, F, type ActeurM, type Style } from "../atelier/persos";
import { ASSISE, affiche, arbre, banc, canape, carton, chaise, eclats, etagere, fenetre, lampadaire, maison, memo, mur, plante, porte as battant, poussiere, prise, repere, sol, suspension, table, tapis, tasse, touffes, vapeur, rai, pileLivres } from "./outils";
import { liste, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type DefMonde } from "../atelier/Scene";
import { N as _N, type Donnees } from "../atelier/temps";
import { texPanneau } from "../atelier/toile";
import { assisSur, porte, saisir, suit, trajet, regarde } from "../physique/mouvement";
import { debout, type V3 } from "../fleurs/poses";

const LEO: Style = { peau: "#E8B890", poil: "#3A2418", coupe: "meche", tenue: "hoodie", haut: "#2E8A7A", bas: "#33405E", pied: "#E8E4DA", c2: "#F2C23C", iris: "#4A6A3A" };
const LILA: Style = { peau: "#8E5E40", poil: "#1E1614", coupe: "tresses", tenue: "salopette", haut: "#F2B8C8", bas: "#4A6AB8", pied: "#C84A5A", c2: "#FFFFFF", c3: "#FFD84A" };
const PAPI: Style = { peau: "#F0C8A4", poil: "#F0ECE4", coupe: "couronne", tenue: "pull", haut: "#B8562E", bas: "#5A5048", pied: "#5A3420", c2: "#8A3A1E", c3: "#E8B04A", acc: ["lunettes"] };
const dedans = memo(() => {
  const L = liste();
  sol(L, 0, 0, 12, 9, "#B07A46");
  mur(L, [-6, -4.5], [6, -4.5], 5, { c: "#E8C9A0", soubassement: { h: 1.3, c: "#6E8A7A", k: "bois" }, ouv: [{ d: 7.4, l: 1.5, h: 3.3 }] });
  mur(L, [-6, 4.5], [-6, -4.5], 5, { c: "#DDBB92", soubassement: { h: 1.3, c: "#6E8A7A", k: "bois" }, ouv: [{ d: 3.6, l: 2, h: 2, y: 1.7 }] });
  fenetre(L, [-6, 2.7, -0.1], Math.PI / 2, 2, 2, { dehors: "#CFE6FF", lum: 1.6, rideau: "#D8604A" });
  etagere(L, repere([-3.6, 0, -4.05]), [2.4, 3.4, 0.6], 3);
  affiche(L, [-0.6, 3.1, -4.34], 0, [1.1, 1.4], texPanneau({ lignes: ["SAMEDI", "GÂTEAU"], titre: "À FAIRE", ratio: 1.27 }));
  canape(L, repere([-3.4, 0, -1.6], 0.25), 3.2);
  tapis(L, [0, 0, 0.2], [4.4, 3.2], "#B84A3A", "#F0DCB0");
  table(L, repere([3.4, 0, 0.2]), [2.2, 1.18, 1.4]);
  chaise(L, repere([4.95, 0, 0.2], -Math.PI / 2), ASSISE());
  tasse(L, [3.1, 1.18, 0.4]);
  pileLivres(L, [3.9, 1.18, -0.1], 4);
  plante(L, [5.2, 0, -3.8], 1.9, 0);
  carton(L, [1.1, 0, -3.8], [0.9, 0.7, 0.7], 0.3, true);
  prise(L, [-1.6, 0.5, -4.34], 0, [-1.2, 0.02, -3.2]);
  return L;
});
const dehors = memo(() => {
  const L = liste();
  sol(L, 0, -6, 60, 40, "#7AAE52", "herbe", -0.12);
  sol(L, 0, 2, 60, 7, "#8A8E96", "pave", 0);
  sol(L, 0, -3.2, 60, 3.4, "#C8C2B4", "carrelage", 0.14);
  maison(L, repere([-4.6, 0.14, -5]), { l: 7, h: 6.6, p: 6, c: "#E8B06A", toit: "#A84A36", volets: "#3A6A7A", lum: (i) => (i % 3 ? 0 : 0.9) });
  maison(L, repere([4.4, 0.14, -5]), { l: 8, h: 6.0, p: 6, c: "#D8D4C8", toit: "#4A5A6A", volets: "#7A3A3A", k: "brique" });
  lampadaire(L, [0.1, 0.14, -2.0], 0, 1);
  banc(L, repere([3.4, 0.14, -3.6]));
  arbre(L, [-9, 0, -3], 6.5, 0);
  touffes(L, 0, -0.9 + 9, 20, 2, 60, 0);
  return L;
});
const J = trajet([[-4.4, 1.9], [-0.4, 2.2], [2.1, 1.1]], 0.3, 2.2, { ryFin: 1.1 });
const J2 = trajet([[-7, 0.6], [6, 0.9]], 0, 2.0);
export const DEF: DefMonde<Donnees> = {
  lieu: (_d, T) => (T < 6 ? "dedans" : "dehors"),
  fixe: (ou) => (ou === "dedans" ? dedans() : dehors()),
  acteurs: (_d, T): ActeurM[] => {
    if (T < 6) {
      const m = suit(J, T, 0.86);
      const papi: V3 = [-3.45, 0, -1.45];
      const pLila: V3 = [4.75, 0, 0.2];
      const tete: V3 = [m.p[0], 2.1, m.p[2]];
      const ps = assisSur(T, ASSISE(), 1, 2);
      return [
        acteur("leo", m.p, m.ry, 0.86, m.pose, LEO, F("grand", "haut", "sourire", [0.3, 0]), { ouv: Math.floor(T * 7) % 3 }),
        acteur("papi", papi, 0.25, 1, { ...ps, tete: regarde(papi, 0.25, 1, tete, 0.8) }, PAPI, F("joie", "doux", "sourire", [0, 0], ["rides", "joues"]), { posture: "assis" }),
        acteur("lila", pLila, -Math.PI / 2, 1, assisSur(T, ASSISE(), 1, 5, saisir(pLila, -Math.PI / 2, 1, assisSur(T, ASSISE(), 1, 5), { g: [3.95, 1.3, 0.5], d: [3.95, 1.3, -0.1] })), LILA, F("normal", "doux", "doux", [-0.4, 0.2], ["cils"]), { posture: "assis" }),
      ];
    }
    const m = suit(J2, T - 6, 1);
    return [acteur("leo", m.p, m.ry, 1, m.pose, LEO, F("normal", "doux", "sourire")), acteur("papi", [2.0, 0, 3.6], -0.5, 1, debout(T, 1), PAPI, F("joie", "doux", "rire", [0, 0], ["rides"]))];
  },
  mobile: (_d, T, ou) => {
    const L = liste();
    if (ou === "dedans") { battant(L, [1.4, 0, -4.5], 0, -porte(T, [[1, 3]]) * 1.4, { c: "#5E7A8A" }); suspension(L, [3.4, 3.1, 0.2], 5, "#E0A030", 1, 0.03 * Math.sin(T * 1.4)); }
    return L;
  },
  effets: (_d, T, cam, ou) => {
    const L = liste();
    if (ou === "dedans") { poussiere(L, T, { c: [-3.6, 2.4, 0], s: [4, 3, 3] }, 50); vapeur(L, [3.1, 1.42, 0.4], T, cam.pos); rai(L, [-5.8, 3.4, -0.1], [-2.6, 0.2, 0.6], 1.2, cam.pos, 0.2); eclats(L, T, 3.2, [0.2, 1.4, 0.6], { n: 70 }); }
    return L;
  },
  lumiere: (_d, _T, ou) => (ou === "dedans" ? { ...ECLAIRAGES.interieur, lampes: [{ p: [3.4, 2.7, 0.2], c: "#FFC878", i: 9, dd: 10 }] } : { ...ECLAIRAGES.soir, lampes: [{ p: [0.1, 5.2, -0.9], c: "#FFC070", i: 26, dd: 13 }] }),
  accroche: ["TEST DE", "L'ATELIER"],
};
