/** Humour-cache-cache — les gens : styles. PUR. */
import type { Style } from "../atelier/persos";
export const PEAU_N = "#B4764E", CARRO = "#9ADAD8", CARRO2 = "#C4ECE8";
export const NAYA: Style = { peau: PEAU_N, poil: "#2A1712", coupe: "court", iris: "#4A2A16", tenue: "salopette", haut: "#FFC22E", bas: "#3E6FC4", pied: "#F04A48", c2: "#FFF3DC", c3: "#FF5A6E", mhaut: "tissu", semelle: "#FFF8EC" };
export const MONSIEUR: Style = { peau: "#E8C4B4", poil: "#EAF6FC", coupe: "degrade", iris: "#3A6AA0", tenue: "costume", haut: "#6A3E8E", bas: "#4A2C66", pied: "#2A1E30", c3: "#F0A02E", acc: ["noeud"], semelle: "#3A2A40" };
export const BOULANGERE: Style = { peau: "#F2C6A2", poil: "#B24E28", coupe: "chignon", iris: "#3E7A4A", tenue: "tablier", haut: "#E8587E", bas: "#5A3A5E", pied: "#FFF2E2", c2: "#FFFDF6", c3: "#E8587E", acc: ["toque"], carrure: 1.1 };
export const GEGE_S: Style = { peau: "#E2A680", poil: "#BDB4AC", coupe: "carre", iris: "#3A78B0", tenue: "chemise", haut: "#D8503A", bas: "#4A5E78", pied: "#7A4E2E", c2: "#F6D9A8", semelle: "#3A2A20" };
export const LAMPE_S: Style = { peau: "#D8A07A", poil: "#2A2026", coupe: "court", iris: "#4A3020", tenue: "costume", haut: "#46506A", bas: "#3A4258", pied: "#262C3A", c3: "#46506A", mhaut: "tole", mbas: "tole", semelle: "#1E222C" };
export const MARIEE: Style = { peau: "#8E5A3C", poil: "#1E1214", coupe: "chignon", iris: "#3A2414", tenue: "robe", haut: "#FFFDF8", bas: "#FFFDF8", pied: "#FFFFFF", c2: "#FFE8EC", c3: "#FFFFFF", semelle: "#F2E6E0" };
export const MARIE: Style = { peau: "#F0C09A", poil: "#8A4A22", coupe: "meche", iris: "#2E8A6A", tenue: "costume", haut: "#24407A", bas: "#1E3260", pied: "#1A1A24", c3: "#E8344A", acc: ["noeud"] };
/** Le pyjama est de la même matière et de la même couleur que le mur : du carrelage. */
export const CHORISTE = (peau: string, iris: string, poil: string): Style => ({ peau, poil, coupe: "chauve", iris, tenue: "pyjama", haut: CARRO, bas: CARRO, pied: CARRO, c2: CARRO2, c3: CARRO, mhaut: "carrelage", mbas: "carrelage", semelle: CARRO2 });
export const CHORALE: Style[] = [["#F2C8A4", "#3A5A8A", "#8A5A2E"], ["#8A5638", "#2A1810", "#1A1214"], ["#E8B48C", "#3E7A4A", "#B24E28"], ["#6A4028", "#2A1810", "#141012"], ["#F6D4B4", "#4A8AB0", "#D8A84A"], ["#C98A5C", "#4A2A16", "#2A1712"], ["#F0C09A", "#5A3A26", "#E8E4DC"], ["#A8683E", "#2A1810", "#2A1810"], ["#F2CBA8", "#2E8A8A", "#C8783A"], ["#D8A078", "#3A2414", "#3A2016"], ["#7A4A30", "#1E1214", "#1A1214"], ["#E8B890", "#3A5AA0", "#A8A09A"]].map(([a, b, c]) => CHORISTE(a, b, c));
const X = (peau: string, poil: string, coupe: Style["coupe"], tenue: Style["tenue"], haut: string, bas: string, pied: string, o: Partial<Style> = {}): Style => ({ peau, poil, coupe, tenue, haut, bas, pied, ...o });
export const VILLE: Style[] = [
  X("#8A5638", "#1A1214", "afro", "tshirt", "#FF8A3A", "#3A4A7A", "#F4F0E8", { c2: "#FFF0C0" }),
  X("#F0C8A4", "#C8783A", "tresses", "robe", "#3EB489", "#2E7A5E", "#FFF0E0", { c2: "#E8FFF0", c3: "#FFD23A" }),
  X("#D8A078", "#2A1C18", "court", "hoodie", "#7A5AD8", "#33456E", "#F4F0E8", { c2: "#E0D4FF" }),
  X("#F2D0B0", "#E8E4DC", "chignon", "manteau", "#E8486A", "#4A3A5A", "#5A2E2A", { c2: "#FFE0D0", c3: "#8A2A4A", mhaut: "laine" }),
  X("#B87A50", "#3A2016", "long", "tshirt", "#FFD23A", "#C8405A", "#FFF0E0", { c2: "#FFFFFF" }),
  X("#E8B890", "#8A5A2E", "petard", "pull", "#4AA8E0", "#5A4A3E", "#8A4A2E", { c2: "#E4F4FF", c3: "#FFF0DC" }),
  X("#6A4028", "#141012", "degrade", "chemise", "#F2F0E8", "#2E5AA8", "#2A2A34", { c2: "#FFD8B8" }),
  X("#F0C4A0", "#D8A84A", "couettes", "salopette", "#FF9AB0", "#5A8AE0", "#FFF0E0", { c2: "#FFFFFF", c3: "#FFD23A" }),
  X("#E8B48A", "#6A4028", "tonsure", "pull", "#C8452E", "#4A4A5A", "#4A2E22", { c2: "#8A2A1E", c3: "#F2D08A", carrure: 1.12 }),
  X("#A8683E", "#2A1810", "boucles", "veste", "#2E8A8A", "#5A3A2E", "#3A2418", { c2: "#FFF0D0" }),
];
