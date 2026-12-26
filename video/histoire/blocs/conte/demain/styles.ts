/** Humour-demain — les gens et les couleurs : UN SEUL Théo, sept jours (couleur, accessoire). PUR. */
import type { Style } from "../atelier/persos";

export const PEAU = "#F0BE94", POIL = "#6A3B1E", POIL2 = "#8A5230", CREME = "#FFF4DE", JAUNE = "#FFC81E", ROUGE = "#E3202B", CHOCO = "#5A2C16";
export type Jour = "auj" | "demain" | "apres" | "jeudi" | "vendredi" | "samedi" | "hier";
export const JOURS: Jour[] = ["auj", "demain", "apres", "jeudi", "vendredi", "samedi", "hier"];
const base: Style = { peau: PEAU, poil: POIL, coupe: "court", iris: "#4A7A3A", tenue: "tshirt", haut: JAUNE, bas: "#2F55A8", pied: "#FFFFFF", c2: "#FFE89A" };
export const STYLE: Record<Jour, Style> = {
  auj: { ...base },
  demain: { ...base, tenue: "manteau", haut: ROUGE, mhaut: "lisse", bas: "#26355E", pied: "#FFC81E", c2: "#FF6A5E", semelle: "#8A5A12" },
  apres: { ...base, tenue: "pyjama", haut: "#7CC0FF", bas: "#7CC0FF", pied: "#FFFFFF", c2: "#E6F0FF", acc: ["bandeau"], c3: "#1E2F78", semelle: "#C8D8F4" },
  jeudi: { ...base, tenue: "tshirt", haut: "#1FA84C", bas: "#3A3F4C", pied: "#FFFFFF", c2: "#B8F09A", semelle: "#1FA84C" },
  vendredi: { ...base, tenue: "hoodie", haut: "#8B3FD0", bas: "#3A3358", pied: "#FFFFFF", c2: "#C99AF4", semelle: "#5A2A90" },
  samedi: { ...base, tenue: "pull", haut: "#FF7A14", bas: "#4A5A6A", pied: "#7A3A1E", c2: "#FFC08A", c3: "#FFE0B8" },
  hier: { ...base, haut: "#F2B91C" },
};
export const TEINTE: Record<Jour, string> = { auj: JAUNE, demain: ROUGE, apres: "#7CC0FF", jeudi: "#1FA84C", vendredi: "#8B3FD0", samedi: "#FF7A14", hier: "#D89A3A" };
/** La grande sœur : 17 ans, tresse haute, tablier. */
export const SOEUR: Style = { peau: PEAU, poil: POIL, coupe: "court", iris: "#4A7A3A", tenue: "tablier", haut: "#F2478C", bas: "#33406E", pied: "#FFFFFF", c2: "#FFF4DE", c3: "#FFC81E", semelle: "#F2478C" };
/** Théo à soixante-dix ans : la même mèche, blanche, gilet jaune. */
export const VIEUX: Style = { peau: "#E8B48A", poil: "#F4F1F6", coupe: "court", iris: "#4A7A3A", tenue: "veste", haut: JAUNE, mhaut: "laine", bas: "#7A5A44", pied: "#FFFFFF", c2: "#E4EEF8" };
/** Chaussettes dépareillées (les mêmes à treize et à soixante-dix ans). */
export const CHAUSS: [string, string] = ["#E8343E", "#28A85A"];
