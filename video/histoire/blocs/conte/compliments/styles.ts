/** « Compliments » — les gens : couleurs, coupes, tenues. PUR. */
import type { Face, Style } from "../atelier/persos";

export const LINA: Style = { peau: "#D9A078", poil: "#2C1A14", coupe: "couettes", c3: "#F0503E", tenue: "veste", mhaut: "tissu", haut: "#FFC41A", c2: "#F0503E", bas: "#3458A8", pied: "#F0503E", semelle: "#FFF4E0", iris: "#5A3418" };
export const DEDE: Style = { peau: "#F0B08A", poil: "#4A2A1A", coupe: "chauve", tenue: "tablier", haut: "#3E8FD0", c2: "#FFEFD2", bas: "#4A4A5E", pied: "#3A2A22", carrure: 1.24, iris: "#3A6A9A" };
export const ROSE: Style = { peau: "#F0C4A4", poil: "#D8CCE8", coupe: "boucles", tenue: "robe", mhaut: "lisse", haut: "#E8288A", c2: "#FFD24A", bas: "#E0B090", pied: "#FFD24A", iris: "#2E8AA8", acc: ["boucles"] };
export const KEVIN: Style = { peau: "#C98F66", poil: "#3A281C", coupe: "meche", tenue: "hoodie", haut: "#6E5CB8", c2: "#C8BCF0", bas: "#3A3A4C", pied: "#E8E4DA", iris: "#4A3420" };
export const PROPRIO: Style = { peau: "#E8B896", poil: "#8A1E2E", coupe: "chignon", tenue: "costume", mhaut: "tissu", haut: "#0E8A78", jupe: "#0E8A78", c2: "#0A6A5C", c3: "#F2C230", bas: "#4A3444", pied: "#1E1A24", iris: "#2E6A4A", acc: ["boucles"] };
export const MONSIEUR: Style = { peau: "#8E5E40", poil: "#E4E0DC", coupe: "court", tenue: "costume", haut: "#C8743A", bas: "#7A4A2E", pied: "#3A2418", c2: "#FFE8C0", c3: "#8A3A2A", acc: ["chapeau"], iris: "#3A2418" };
export const ADO: Style = { peau: "#E8BC98", poil: "#C8642A", coupe: "petard", tenue: "hoodie", haut: "#2EA86A", c2: "#FFFFFF", bas: "#2A3A66", pied: "#FFFFFF", iris: "#3A7A4A" };
export const DAME: Style = { peau: "#C98F66", poil: "#1E1512", coupe: "carre", tenue: "manteau", haut: "#D83A4A", c2: "#FFE8D0", bas: "#3A2A3A", pied: "#8A2A34", iris: "#3A2418", acc: ["boucles"] };
export const LIVREUR: Style = { peau: "#A8704A", poil: "#1E1512", coupe: "degrade", tenue: "chemise", haut: "#F0E0B8", c2: "#E87A2E", c3: "#E87A2E", bas: "#5A4A3A", pied: "#5A3420", iris: "#3A2418", acc: ["casquette"] };
export const CHAUFFEUR: Style = { peau: "#D9A27A", poil: "#2A1E18", coupe: "court", tenue: "costume", haut: "#23232E", c2: "#F2C84A", c3: "#23232E", bas: "#23232E", pied: "#16161C", iris: "#4A3420", acc: ["casquette"] };
export const TRAITS: Record<string, NonNullable<Face["traits"]>> = { lina: ["taches"], dede: ["moustache", "joues"], rose: ["rides", "cils"], kevin: ["cernes"], proprio: ["cils"], monsieur: ["rides"], dame: ["cils"], ado: ["taches"], livreur: ["barbe"], chauffeur: ["moustache"] };
