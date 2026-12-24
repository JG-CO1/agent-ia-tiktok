/** Humour-gps — les gens : styles. PUR. */
import type { Style } from "../atelier/persos";
export const PEAU_K = "#C98A5C", ORANGE = "#FF7A1E";
export const KENZA: Style = { peau: PEAU_K, poil: "#3A1E16", coupe: "queue", iris: "#5A3418", tenue: "veste", haut: ORANGE, bas: "#2E3E78", pied: "#E8344A", c2: "#FFF0DC", c3: "#3AC8B8", mhaut: "tissu", semelle: "#FFF6E8" };
/** Trempée : tout fonce d'un ton. */
export const KENZA_M: Style = { ...KENZA, poil: "#24120E", haut: "#E0600E", bas: "#22305E", pied: "#C02838", c2: "#E8DCCC" };
export const KEVIN: Style = { peau: "#F0C09A", poil: "#D8A44A", coupe: "degrade", iris: "#2E8A8A", tenue: "chemise", haut: "#F4F8FF", bas: "#C8A878", pied: "#8A5232", c2: "#9ABCE8", c3: "#2E5AA8", semelle: "#FFF6E8" };
export const MAMIE: Style = { peau: "#EFC4A2", poil: "#8E5AC8", coupe: "boucles", iris: "#3A6A4A", tenue: "robe", haut: "#2E8A7A", bas: "#E8D8C0", pied: "#7A3A6A", c2: "#FFE8C8", c3: "#E8486A", carrure: 1.12, mhaut: "laine", semelle: "#F4F0E8" };
export const VOISIN: Style = { peau: "#E8B48A", poil: "#6A4028", coupe: "tonsure", iris: "#3A4A6A", tenue: "pull", haut: "#7A4AB8", bas: "#4A4A5A", pied: "#4A2E22", c2: "#5A3292", c3: "#F2D08A", carrure: 1.12 };
export const PERDUE: Style = { peau: "#8E5A3C", poil: "#1E1214", coupe: "carre", iris: "#3A2414", tenue: "manteau", haut: "#2E9AB8", bas: "#5A3A6A", pied: "#F2A03A", c2: "#FFF0C8", c3: "#FFD21E", acc: ["bonnet"], mhaut: "laine", semelle: "#FFF6E8" };
export const ENZO: Style = { peau: "#F2CBA8", poil: "#B8482E", coupe: "long", iris: "#3E8A5A", tenue: "robe", haut: "#F2688A", bas: "#C84A6A", pied: "#FFF0E0", c2: "#FFE0E8", c3: "#FFD23A", court: true, bras: true, mhaut: "tissu", semelle: "#F2688A" };
export const CREPIER: Style = { peau: "#D89A6A", poil: "#2A1A16", coupe: "boucles", iris: "#4A3020", tenue: "tablier", haut: "#FFF6E8", bas: "#3A3E58", pied: "#2A2A30", c2: "#D8452E", c3: "#D8452E", acc: ["toque"] };
const S = (peau: string, poil: string, coupe: Style["coupe"], tenue: Style["tenue"], haut: string, bas: string, pied: string, o: Partial<Style> = {}): Style => ({ peau, poil, coupe, tenue, haut, bas, pied, ...o });
export const GENS: Style[] = [
  S("#8A5638", "#1A1214", "afro", "tshirt", "#F2C23A", "#3A4A7A", "#F4F0E8", { c2: "#FFF0C0" }),
  S("#F0C8A4", "#C8783A", "tresses", "salopette", "#FFF0DC", "#3E8A6A", "#E8486A", { c2: "#FFD8B0", c3: "#FFD23A" }),
  S("#D8A078", "#2A1C18", "court", "costume", "#3E5A9A", "#33456E", "#2A2026", { acc: ["cravate"], c3: "#E8486A" }),
  S("#F2D0B0", "#E8E4DC", "chignon", "manteau", "#C84A6A", "#4A3A5A", "#5A2E2A", { c2: "#FFE0D0", c3: "#8A2A4A", mhaut: "laine" }),
  S("#B87A50", "#3A2016", "long", "robe", "#4AB0A0", "#2E7A70", "#FFF0E0", { c2: "#E8FFF4", court: true }),
  S("#E8B890", "#8A5A2E", "meche", "hoodie", "#8AC04A", "#5A4A3E", "#F4F0E8", { c2: "#E4F4C0" }),
  S("#6A4028", "#141012", "degrade", "pull", "#E8643A", "#2E3448", "#F4F0E8", { c2: "#FFD8B8", c3: "#FFF0DC" }),
  S("#F0C4A0", "#D8A84A", "couettes", "tshirt", "#6A8AE0", "#C85A8A", "#FFF0E0", { c2: "#FFFFFF", c3: "#FFD23A" }),
];
/** Le trio du petit concert. */
export const TRIO: Style[] = [
  S("#A8683E", "#2A1810", "boucles", "chemise", "#E8B03A", "#5A3A2E", "#3A2418", { c2: "#FFF0D0", acc: ["chapeau"], c3: "#8A4A2A" }),
  S("#F2C8A4", "#5A2E1E", "petard", "pull", "#C8405A", "#3A3E5A", "#2A2026", { c2: "#FFD8D8", c3: "#FFE0B0" }),
  S("#7A4A30", "#1A1214", "tresses", "robe", "#7A5AC8", "#4A3A8A", "#FFD8A0", { c2: "#E8D8FF", c3: "#FFD23A" }),
];
