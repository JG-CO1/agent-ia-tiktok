/** « Passer » — les gens : couleurs, coupes, tenues. Aucune marque, le maillot de Rayan n'a aucune inscription. PUR. */
import type { Face, Style } from "../atelier/persos";

/** le héros : maillot vert uni, cheveux courts */
export const RAYAN: Style = { peau: "#D09A6C", poil: "#1C1210", coupe: "degrade", tenue: "tshirt", mhaut: "tissu", haut: "#12A84E", c2: "#F6FFF2", bas: "#22346E", pied: "#FFFFFF", semelle: "#12A84E", iris: "#4A2A16", bras: true };
/** la scène : justaucorps bleu nuit, collants étoilés */
export const RAYAN_SC: Style = { ...RAYAN, tenue: "tshirt", mhaut: "lisse", haut: "#7A2AD8", c2: "#FFD23A", bas: "#7A2AD8", mbas: "lisse", pied: "#FFD23A", semelle: "#C88A1E" };
/** l'hiver, il a un manteau */
export const RAYAN_H: Style = { ...RAYAN, /* rien ne dépasse du bonnet */ coupe: "tonsure", tenue: "manteau", mhaut: "laine", haut: "#1E8A4A", c2: "#F2E8D2", c3: "#E8452E", acc: ["bonnet", "echarpe"], bras: false };
/** la tante : chemise à perroquets, grandes boucles d'oreilles */
export const TANTE: Style = { peau: "#E8B48C", poil: "#8A3A1E", coupe: "boucles", tenue: "chemise", mhaut: "tissu", haut: "#FF7A2E", c2: "#FFE24A", c3: "#FFD23A", bas: "#FFF6E6", pied: "#12A8A0", semelle: "#FFFFFF", iris: "#2E7A4A", acc: ["boucles"], bras: true };
/** le soir : un coup de soleil */
export const TANTE2: Style = { ...TANTE, peau: "#F2876C", haut: "#1EA8D8", c2: "#FFE24A", bas: "#FF5A8A" };
/** la photo du jour neuf : sous la douche, bonnet de bain et rideau */
export const TANTE_D: Style = { ...TANTE, coupe: "chauve", tenue: "robe", haut: "#BFEFFF", jupe: "#BFEFFF", c2: "#FFFFFF", bas: "#E8B48C", pied: "#FF8AB8", acc: [] };
export const INES: Style = { peau: "#A8683E", poil: "#1E1210", coupe: "queue", tenue: "veste", mhaut: "tissu", haut: "#FF6AA8", c2: "#FFFFFF", bas: "#3A5AA8", pied: "#FFFFFF", semelle: "#FF6AA8", iris: "#3A2214" };
export const INES_H: Style = { ...INES, coupe: "tonsure", tenue: "manteau", mhaut: "laine", haut: "#F03A8A", c3: "#FFFFFF", acc: ["bonnet", "echarpe"] };
export const KEVIN: Style = { peau: "#E6AE86", poil: "#D8862E", coupe: "tonsure", tenue: "hoodie", mhaut: "tissu", haut: "#FFC81E", c2: "#FFFFFF", c3: "#E8452E", bas: "#4A4E60", pied: "#E8452E", semelle: "#FFFFFF", iris: "#2E6AA8", acc: ["bonnet"] };
/** Papy : moustache blanche, gilet marron, yeux clairs */
export const PAPY: Style = { peau: "#EBC09C", poil: "#F4F2EC", coupe: "couronne", tenue: "pull", mhaut: "laine", haut: "#8A5432", c2: "#F2E4C8", bas: "#5A6478", pied: "#A8683E", semelle: "#5A3A22", iris: "#6AB4DC", acc: ["noeud"], c3: "#C83A2E" };
export const ONCLE: Style = { peau: "#D8A078", poil: "#3A2418", coupe: "tonsure", tenue: "chemise", haut: "#FFFFFF", c2: "#2E7AE8", bas: "#4A3A2E", pied: "#2A2020", iris: "#3A2418", carrure: 1.16 };
export const COUSINE: Style = { peau: "#F0C4A0", poil: "#E8B03A", coupe: "couettes", tenue: "robe", haut: "#FFD23A", jupe: "#FFD23A", c2: "#FFFFFF", bas: "#FFFFFF", pied: "#E8452E", iris: "#2E7A4A" };
export const BOULANGER: Style = { peau: "#F0BE98", poil: "#5A3A22", coupe: "court", tenue: "tablier", haut: "#FFFFFF", c2: "#F6EFE0", bas: "#3A4A6A", pied: "#FFFFFF", iris: "#3A2A1A", acc: ["toque"], c3: "#FFFFFF", carrure: 1.18 };
export const DAME: Style = { peau: "#EBB890", poil: "#C8C4C0", coupe: "chignon", tenue: "manteau", mhaut: "laine", haut: "#8A3AC8", c2: "#FFE0F0", bas: "#5A2A8A", pied: "#3A1A5A", iris: "#3A5A8A", acc: ["lunettes", "boucles"] };
export const HOMME: Style = { peau: "#8A5636", poil: "#1A100C", coupe: "court", tenue: "costume", haut: "#2E4A8A", c2: "#FFFFFF", c3: "#E8452E", bas: "#2E4A8A", pied: "#1A1A22", iris: "#2A180E", acc: ["cravate"] };
export const VOISINE: Style = { peau: "#D89A70", poil: "#4A2414", coupe: "carre", tenue: "salopette", haut: "#FF5A4A", c2: "#2E7AC8", bas: "#2E7AC8", pied: "#FFFFFF", iris: "#3A2214" };
export const JEUNE: Style = { peau: "#6E4226", poil: "#120A08", coupe: "afro", tenue: "hoodie", haut: "#1EB8A8", c2: "#FFFFFF", bas: "#2A2E48", pied: "#FFD23A", iris: "#20120A", acc: ["casque"], c3: "#F03A5A" };
export const AMI1: Style = { peau: "#F0C8A8", poil: "#7A3A1A", coupe: "carre", tenue: "pull", haut: "#2EC4E0", c2: "#FFFFFF", bas: "#4A3A7A", pied: "#FFFFFF", iris: "#3A6A3A", acc: ["lunettes"] };
export const AMI2: Style = { peau: "#5E3820", poil: "#140C08", coupe: "tresses", tenue: "tshirt", haut: "#FFB01E", c2: "#FFFFFF", bas: "#2A7A5A", pied: "#E8452E", iris: "#20120A" };
/** le public : quatre silhouettes simples, seules les couleurs changent */
export const PUBLIC: Array<[string, string, string]> = [["#E8B48C", "#8A3A1E", "#E8452E"], ["#8A5636", "#1A100C", "#2E8AE8"], ["#F0C8A8", "#E8C04A", "#2EB86A"], ["#C98A5E", "#2A1A12", "#FFB01E"], ["#F2C6A0", "#D8D4D0", "#A84AE0"], ["#6E4226", "#120A08", "#FF6AA8"], ["#EBC09C", "#5A3A22", "#1EB8B8"], ["#D09A6C", "#1C1210", "#F2F2F2"]];
export const TRAITS: Record<string, NonNullable<Face["traits"]>> = { rayan: [], tante: ["cils", "joues"], ines: ["cils"], kevin: ["taches"], papy: ["rides"], oncle: ["moustache"], cousine: ["joues", "cils"], boulanger: ["joues", "moustache"], dame: ["rides", "cils"], homme: [], voisine: ["cils"], jeune: [], ami1: [], ami2: ["cils"] };
export type Reg = { yeux: Face["yeux"] };
