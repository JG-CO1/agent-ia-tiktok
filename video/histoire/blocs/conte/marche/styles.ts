/** « Marché » — les gens : couleurs, coupes, tenues. PUR. */
import type { Face, Style } from "../atelier/persos";

/** le héros : doudoune rouge, grosses lunettes rondes, trop gentil */
export const YANIS: Style = { peau: "#C98A5E", poil: "#1E1410", coupe: "boucles", tenue: "veste", mhaut: "lisse", haut: "#E02A2E", c2: "#FFD23A", bas: "#2B4C9A", pied: "#FFFFFF", semelle: "#E02A2E", iris: "#4A2A16" };
export const BRUNO: Style = { peau: "#EDB48C", poil: "#3A2015", coupe: "court", tenue: "tablier", haut: "#FFF6E6", c2: "#1F9A4C", bas: "#4A5A7A", pied: "#5A3420", semelle: "#2A1A12", iris: "#3E6A3A", bras: true, carrure: 1.16 };
export const MAMIE: Style = { peau: "#D9A074", poil: "#E9E6EC", coupe: "court", tenue: "manteau", haut: "#2E2A5E", c2: "#F2C84A", bas: "#4A3E6A", pied: "#2A2030", semelle: "#1A141E", iris: "#5A3218" };
export const PROF: Style = { peau: "#F0C3A0", poil: "#8A4A2A", coupe: "chignon", c3: "#12A090", tenue: "blouse", haut: "#12A090", c2: "#FFF4DC", bas: "#3A3450", pied: "#C8283A", iris: "#2E6A5A" };
export const INES: Style = { peau: "#7A4A30", poil: "#15100E", coupe: "tresses", c3: "#FFD23A", tenue: "hoodie", haut: "#8A3AD8", c2: "#FFD23A", bas: "#F2EEE6", pied: "#FF7A2E", iris: "#2E1A10" };
export const PAPA: Style = { peau: "#B87A50", poil: "#1E1410", coupe: "degrade", tenue: "chemise", haut: "#D8433A", c2: "#FFF2DE", bas: "#3A4A6A", pied: "#7A5A3A", iris: "#3A2214" };
// ---- la foule
export const VIEILLE: Style = { peau: "#F2CDB0", poil: "#C9B8E8", coupe: "boucles", tenue: "robe", mhaut: "laine", haut: "#3E9AD8", c2: "#FFF0DA", bas: "#E8C0A0", pied: "#7A3ABE", iris: "#4A6A8A", acc: ["boucles"] };
export const DAME: Style = { peau: "#F0C09A", poil: "#D8973E", coupe: "queue", c3: "#12A090", tenue: "manteau", haut: "#FF8A1E", c2: "#FFF0D8", bas: "#3A2A3A", pied: "#8A2A34", iris: "#3A6A8A" };
export const HOMME: Style = { peau: "#7A4A2E", poil: "#16100E", coupe: "court", tenue: "pull", haut: "#FFC81E", c2: "#1E6AB8", bas: "#3A3A4C", pied: "#5A3420", iris: "#2E1A10" };
export const CUISTO: Style = { peau: "#E8B896", poil: "#6A3A20", coupe: "court", tenue: "tablier", haut: "#FFFFFF", c2: "#FF5E8A", bas: "#4A4A5E", pied: "#2A2A32", iris: "#3A5A3A", acc: ["toque"], bras: true, carrure: 1.06 };
export const JEUNE: Style = { peau: "#8E5E40", poil: "#1A1210", coupe: "afro", tenue: "hoodie", haut: "#12B098", c2: "#FFFFFF", bas: "#2A2E3E", pied: "#FFFFFF", iris: "#2E1A10" };
export const MONSIEUR: Style = { peau: "#C98F66", poil: "#4A3426", coupe: "court", tenue: "costume", haut: "#7A4AA8", bas: "#4A2E6A", pied: "#3A2418", c2: "#FFF4E0", c3: "#5A2E86", acc: ["chapeau"], iris: "#3A2418" };
// ---- les élèves, les mariés, les bébés
export const ELEVE0: Style = { peau: "#F2C6A2", poil: "#E0742A", coupe: "petard", tenue: "tshirt", haut: "#2EA86A", c2: "#FFFFFF", bas: "#3A4A86", pied: "#FFFFFF", iris: "#3A7A4A" };
export const ELEVE1: Style = { peau: "#E8BC98", poil: "#3A281C", coupe: "carre", tenue: "pull", haut: "#FF7AA8", c2: "#FFFFFF", bas: "#5A4A7A", pied: "#E8E4DA", iris: "#4A3420" };
export const EPOUX: Style = { peau: "#E2AE88", poil: "#2A1A14", coupe: "meche", tenue: "costume", haut: "#22305E", c2: "#FFFFFF", bas: "#22305E", pied: "#15151C", iris: "#4A5A6A" };
export const MARIEE: Style = { peau: "#8A5636", poil: "#1E1412", coupe: "long", tenue: "robe", mhaut: "lisse", haut: "#FFF8F0", c2: "#F2C84A", bas: "#8A5636", pied: "#FFFFFF", iris: "#3A2014" };
export const BEBE0: Style = { peau: "#F4CBAA", poil: "#E8B04A", coupe: "chauve", tenue: "pyjama", haut: "#7AD0F0", c2: "#FFFFFF", bas: "#7AD0F0", pied: "#FFFFFF", iris: "#3A7AB0" };
export const BEBE1: Style = { peau: "#9A6440", poil: "#1A1210", coupe: "chauve", tenue: "pyjama", haut: "#FFD84A", c2: "#FFFFFF", bas: "#FFD84A", pied: "#FFFFFF", iris: "#2E1A10" };
export const TRAITS: Record<string, NonNullable<Face["traits"]>> = { yanis: ["joues"], bruno: ["joues"], mamie: ["rides"], prof: ["cils"], ines: ["cils"], papa: ["barbe"], vieille: ["rides", "lunettes"], dame: ["cils"], homme: ["barbe"], monsieur: ["moustache"], cuisto: ["moustache"], eleve0: ["taches"], marie: ["cils", "joues"], bebe0: ["joues"], bebe1: ["joues"] };
