/** « Sous-titres » — les gens : couleurs, coupes, tenues. PUR. */
import type { Face, Style } from "../atelier/persos";

export const SACHA: Style = { peau: "#EDB98F", poil: "#5A2E1A", coupe: "petard", tenue: "pull", haut: "#C8283A", c2: "#F2B824", c3: "#1E8A86", bas: "#2E4E8E", pied: "#F6F0E2", semelle: "#1E8A86", iris: "#3E7A3A" };
/** à l'essayage : pantalon jaune, à l'envers */
export const SACHA5: Style = { ...SACHA, bas: "#E8A020" };
export const TATA: Style = { peau: "#E8B48E", poil: "#8A2A3E", coupe: "boucles", tenue: "robe", mhaut: "lisse", haut: "#7A3ABE", c2: "#F2C84A", bas: "#D9A27E", pied: "#F2C84A", iris: "#2E7A6A", acc: ["boucles"] };
export const PROF: Style = { peau: "#E2AE88", poil: "#A49A94", coupe: "couronne", tenue: "costume", haut: "#6E7A3E", c2: "#F4E8CC", c3: "#A8402E", bas: "#5A4A36", pied: "#4A2E1E", iris: "#4A5A6A", acc: ["lunettes"], carrure: 1.04 };
export const VENDEUSE: Style = { peau: "#8A5636", poil: "#1E1412", coupe: "chignon", c3: "#FFC81E", tenue: "chemise", haut: "#FF5E92", c2: "#FFE9F0", bas: "#2A2440", pied: "#FF5E92", iris: "#3A2014", acc: ["boucles"] };
export const MOMO: Style = { peau: "#A86E46", poil: "#1A1210", coupe: "degrade", tenue: "hoodie", haut: "#1F7AF0", c2: "#FFFFFF", c3: "#FF8A1E", bas: "#2A2E3E", pied: "#FFFFFF", semelle: "#1F7AF0", iris: "#2E1A10", acc: ["sac"] };
export const LISE: Style = { peau: "#F2C6A2", poil: "#2A1A20", coupe: "carre", tenue: "manteau", haut: "#12B098", c2: "#FFF0DA", bas: "#3A2E5A", pied: "#E8485A", semelle: "#FFF4E4", iris: "#6A4A2A" };
// ---- passants et élèves
export const MONSIEUR: Style = { peau: "#C98F66", poil: "#4A3426", coupe: "court", tenue: "costume", haut: "#2E6A9A", bas: "#2A3E5A", pied: "#3A2418", c2: "#FFF4E0", c3: "#E88A1E", acc: ["chapeau"], iris: "#3A2418" };
export const DAME: Style = { peau: "#F0C09A", poil: "#D8973E", coupe: "queue", c3: "#E8485A", tenue: "manteau", haut: "#E8485A", c2: "#FFE8D0", bas: "#3A2A3A", pied: "#8A2A34", iris: "#3A6A8A" };
export const HOMME: Style = { peau: "#7A4A2E", poil: "#16100E", coupe: "court", tenue: "veste", mhaut: "tissu", haut: "#F2A81E", c2: "#7A3A1E", bas: "#3A3A4C", pied: "#5A3420", iris: "#2E1A10" };
export const ELEVE1: Style = { peau: "#F2C6A2", poil: "#C8642A", coupe: "tresses", c3: "#2EA86A", tenue: "tshirt", haut: "#2EA86A", c2: "#FFFFFF", bas: "#3A4A86", pied: "#FFFFFF", iris: "#3A7A4A" };
export const ELEVE2: Style = { peau: "#8E5E40", poil: "#1A1210", coupe: "afro", tenue: "hoodie", haut: "#FF7A2E", c2: "#FFFFFF", bas: "#3A3A4C", pied: "#FFFFFF", iris: "#2E1A10" };
export const ELEVE3: Style = { peau: "#E8BC98", poil: "#3A281C", coupe: "meche", tenue: "pull", haut: "#3E8FD0", c2: "#FFFFFF", bas: "#5A4A3A", pied: "#E8E4DA", iris: "#4A3420" };
export const ELEVE4: Style = { peau: "#D9A078", poil: "#1E1512", coupe: "long", tenue: "tshirt", haut: "#E8508A", c2: "#FFFFFF", bas: "#2A3A66", pied: "#FFFFFF", iris: "#3A2418" };
export const TRAITS: Record<string, NonNullable<Face["traits"]>> = { sacha: ["taches"], tata: ["cils", "joues"], prof: ["cernes", "rides"], vendeuse: ["cils"], lise: ["cils"], monsieur: ["moustache"], affame: ["moustache"], homme: ["barbe"], serre2: ["barbe"], soeur: ["cils"], dame: ["cils"] };
