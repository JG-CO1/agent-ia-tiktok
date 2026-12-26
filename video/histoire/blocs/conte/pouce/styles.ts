/** Humour-pouce — les couleurs : Ambre (lilas, chaussettes jaunes à pois), Milan (pyjama à dinosaures), les gens du parc. PUR. */
import type { Style } from "../atelier/persos";

export const PEAU = "#F2BC96", POIL = "#211B30", POIL2 = "#38304E", LILAS = "#B48CF2", CHAUSS = "#FFD23F", POIS = "#E8336F", GANT = "#FFFFFF", CORAIL = "#FF6B57", CREME = "#FFF1DA", JAUNE = "#FFC81E", BLEU = "#2F6FE0", VERT = "#1F9E94";
export const AMBRE: Style = { peau: PEAU, poil: POIL, coupe: "long", iris: "#C07A14", tenue: "hoodie", haut: LILAS, bas: "#3E55B8", pied: CHAUSS, c2: "#E8DAFF", semelle: CHAUSS };
export const MILAN: Style = { peau: "#F4C4A0", poil: "#2A2238", coupe: "petard", iris: "#3A7A4A", tenue: "pyjama", haut: "#7CCB52", bas: "#7CCB52", pied: "#FFFFFF", c2: "#FFF4C8", semelle: "#F4F0E8" };
export const ROUGEC = "#F0283C";
/** Ceux du parc : en entier, de la tête aux pieds. */
export const GENS: Style[] = [
  { peau: "#8A5A3E", poil: "#1E1A20", coupe: "afro", tenue: "tshirt", haut: "#FF7A14", bas: "#2A3A6A", pied: "#FFFFFF", c2: "#FFD8A8", court: true },
  { peau: "#F4C8A4", poil: "#B8642A", coupe: "queue", tenue: "maillot", haut: "#E8336F", bas: "#22304E", pied: "#FFE45A", c2: "#FFFFFF" },
  { peau: "#E8B48C", poil: "#E8E4EC", coupe: "chignon", tenue: "robe", haut: "#3F8FE0", bas: "#3F8FE0", pied: "#7A4A2A", c2: "#FFFFFF" },
  { peau: "#D8A07A", poil: "#4A3020", coupe: "degrade", tenue: "chemise", haut: "#FFFFFF", bas: "#C89A5A", pied: "#5A3A22", c2: "#BFE4FF" },
  { peau: "#F2C09A", poil: "#E8B84A", coupe: "couettes", tenue: "salopette", haut: "#FFE45A", bas: "#4E8CF0", pied: "#E3202B", c2: "#FFFFFF" },
  { peau: "#6E4630", poil: "#1A161C", coupe: "tresses", tenue: "pull", haut: "#1FA84C", bas: "#3A3F5C", pied: "#FFFFFF", c2: "#B8F09A" },
  { peau: "#F0C8A8", poil: "#8A8A90", coupe: "tonsure", tenue: "veste", haut: "#8A5AD0", bas: "#4A5060", pied: "#2A2A30", c2: "#E8DAFF" },
  { peau: "#E8B890", poil: "#5A3420", coupe: "boucles", tenue: "tshirt", haut: "#28B8C8", bas: "#6A4A8A", pied: "#FFFFFF", c2: "#FFFFFF" },
];
/** Le marchand de glaces. */
export const GLACIER: Style = { peau: "#E0A87E", poil: "#3A2418", coupe: "court", tenue: "tablier", haut: "#FF8FB4", bas: "#FFFFFF", pied: "#E3202B", c2: "#FFFFFF", acc: ["casquette"], c3: "#FF8FB4" };
const h2 = (n: number) => Math.round(n).toString(16).padStart(2, "0"), v = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
/** Mélange de deux couleurs (`k` par sixièmes : les visages sont des images gardées en mémoire). */
export const mixC = (a: string, b: string, k: number): string => { const q = Math.round(Math.min(1, Math.max(0, k)) * 6) / 6; return "#" + [0, 1, 2].map((i) => h2(v(a, i) + (v(b, i) - v(a, i)) * q)).join(""); };
