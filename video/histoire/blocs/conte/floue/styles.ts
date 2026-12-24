/** « Règle floue » — les gens : couleurs, coupes, tenues. PUR. */
import type { Face, Style } from "../atelier/persos";

export const SACHA: Style = { peau: "#F2C09A", poil: "#D8481E", coupe: "petard", tenue: "pyjama", haut: "#2EA860", c2: "#F4FFF0", bas: "#2EA860", pied: "#FFC928", semelle: "#FFF4E0", iris: "#2E7A4A" };
export const MERE: Style = { peau: "#F2C6A2", poil: "#8A3414", coupe: "chignon", c3: "#FF6A9A", tenue: "peignoir", mhaut: "laine", haut: "#FFC21E", c2: "#FFF0C0", bas: "#FFC21E", pied: "#FF8AAE", semelle: "#FFFFFF", iris: "#3A7A52" };
/** sur la plage, il y a huit ans */
export const PETIT: Style = { ...SACHA, tenue: "tshirt", haut: "#FFC928", c2: "#FFFFFF", bas: "#E8283A", court: true, pied: "#F2C09A", semelle: "#E0A880" };
export const MERE_ETE: Style = { ...MERE, tenue: "robe", mhaut: "tissu", bras: true, haut: "#FFC21E", c2: "#FFFFFF", bas: "#F2C6A2", pied: "#C8743A", semelle: "#8A4A22" };
export const VOISIN: Style = { peau: "#E8B48E", poil: "#B8B4AC", coupe: "couronne", tenue: "pyjama", haut: "#4A7AC8", c2: "#FFFFFF", bas: "#4A7AC8", pied: "#C8283A", semelle: "#8A1E2A", iris: "#4A5A6A" };
// ---- habitants
export const HOMME: Style = { peau: "#C98F66", poil: "#2E1E16", coupe: "court", tenue: "costume", haut: "#7A3ABE", c2: "#FFFFFF", c3: "#FFC928", bas: "#3A2A5A", pied: "#3A2418", acc: ["noeud"], iris: "#3A2418" };
export const DAME: Style = { peau: "#8A5636", poil: "#1E1412", coupe: "carre", tenue: "manteau", haut: "#E8283A", c2: "#FFE8D0", bas: "#2A2A3E", pied: "#FFC928", iris: "#2E1A10" };
export const MONSIEUR: Style = { peau: "#E8BC98", poil: "#6A4A2E", coupe: "court", tenue: "pull", haut: "#2E7AE8", c2: "#FFFFFF", c3: "#FFC928", bas: "#4A3A2E", pied: "#5A3420", iris: "#3A5A7A" };
export const PASSANTE: Style = { peau: "#F2C6A2", poil: "#E8A83A", coupe: "queue", c3: "#12908A", tenue: "robe", haut: "#12A898", c2: "#FFFFFF", bas: "#F2C6A2", pied: "#E8508A", iris: "#3A6A8A" };
export const PASSANT: Style = { peau: "#7A4A2E", poil: "#16100E", coupe: "degrade", tenue: "veste", mhaut: "tissu", haut: "#FF8A1E", c2: "#FFF0DA", bas: "#2A3E5A", pied: "#FFFFFF", iris: "#2E1A10" };
// ---- aux fenêtres
export const FEN: Style[] = [
  { peau: "#8A5636", poil: "#1E1412", coupe: "boucles", tenue: "blouse", haut: "#FF6A9A", c2: "#FFFFFF", bas: "#3A2A4A", pied: "#FFFFFF", iris: "#2E1A10" },
  { peau: "#E8BC98", poil: "#3A2418", coupe: "court", tenue: "tshirt", haut: "#2E7AE8", c2: "#FFFFFF", bas: "#2A3A66", pied: "#FFFFFF", iris: "#3A5A7A" },
  { peau: "#F0C8A8", poil: "#F0EEE8", coupe: "couronne", tenue: "pull", haut: "#8A5A2E", c2: "#F2D8A8", c3: "#E8A02E", bas: "#4A4A5A", pied: "#5A3420", iris: "#4A6A8A", acc: ["lunettes"] },
  { peau: "#D9A078", poil: "#1E1512", coupe: "chignon", c3: "#FFC928", tenue: "tablier", haut: "#12A898", c2: "#FFFFFF", bas: "#2A3A66", pied: "#FFFFFF", iris: "#3A2418" },
  { peau: "#F2C6A2", poil: "#C8642A", coupe: "long", tenue: "robe", haut: "#7A5AD8", c2: "#FFF0DA", bas: "#F2C6A2", pied: "#FFFFFF", iris: "#3A7A4A" },
  { peau: "#6A4028", poil: "#D8D4CE", coupe: "afro", tenue: "robe", haut: "#E8508A", c2: "#FFE07A", bas: "#6A4028", pied: "#FFFFFF", iris: "#2E1A10", acc: ["boucles"] },
];
export const TRAITS: Record<string, NonNullable<Face["traits"]>> = { sacha: ["taches"], petit: ["taches"], mere: ["cils", "joues"], voisin: ["moustache", "rides"], homme: ["moustache"], dame: ["cils"], passante: ["cils"], monsieur: ["barbe"], fen0: ["cils"], fen1: ["barbe"], fen2: ["rides", "moustache"], fen3: ["cils"], fen4: ["cils"], fen5: ["cils", "rides"] };
