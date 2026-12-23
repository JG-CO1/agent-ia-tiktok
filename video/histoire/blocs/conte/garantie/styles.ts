/** « Garantie » — qui est qui : couleurs, coiffures, vêtements. */
import type { Style } from "../atelier/persos";
export const THEO: Style = { peau: "#F0BE96", poil: "#4A2C18", coupe: "degrade", iris: "#6A3E1C", tenue: "hoodie", haut: "#FF7A1A", c2: "#FFD9A8", bas: "#2C4A7A", pied: "#F4F4F6", semelle: "#FFFFFF" };
export const MERE: Style = { peau: "#F2C4A0", poil: "#9A3E1C", coupe: "carre", iris: "#3A7A4A", tenue: "manteau", haut: "#1F9A62", c2: "#F6E8C8", bas: "#3A2E4A", pied: "#7A3A2A", acc: ["boucles"] };
export const MERE_NUIT: Style = { ...MERE, tenue: "pyjama", haut: "#F49AB8", c2: "#FFFFFF", bas: "#F49AB8", pied: "#FFFFFF", acc: [] };
/** le matin : pyjama sous le manteau, chaussons */
export const MERE_MATIN: Style = { ...MERE, bas: "#F49AB8", pied: "#FF8AB0", c2: "#F49AB8" };
export const VENDEUSE: Style = { peau: "#A8703E", poil: "#1C1620", coupe: "chignon", iris: "#3A2414", tenue: "chemise", haut: "#7A3FD0", c2: "#FFD23A", c3: "#FFD23A", bas: "#22242E", pied: "#1A1A20", acc: [] };
export const PARFAIT: Style = { peau: "#F7D4B6", poil: "#D8A238", coupe: "meche", iris: "#1E9AE8", tenue: "chemise", haut: "#BFE2FF", c2: "#FFFFFF", c3: "#1E3A8A", bas: "#1E2C52", pied: "#14141A", semelle: "#14141A", acc: ["noeud"] };
export const CLIENTE: Style = { peau: "#F0C8A8", poil: "#F2F0F4", coupe: "chignon", iris: "#4A7A9A", tenue: "manteau", haut: "#C03A7A", c2: "#FFE0EE", c3: "#8A2A5A", bas: "#6A5A6A", pied: "#4A3A3A", acc: ["echarpe"] };
/** ados voisins de rayon */
export const ADO1: Style = { peau: "#8A5A38", poil: "#17131A", coupe: "afro", iris: "#2A1A10", tenue: "tshirt", haut: "#22B8C8", c2: "#FFFFFF", bas: "#3A3A48", pied: "#E8E8EC" };
export const ADO2: Style = { peau: "#F6D2B8", poil: "#E04A9A", coupe: "long", iris: "#5A8A3A", tenue: "pull", haut: "#3A3A4A", c2: "#E04A9A", bas: "#22222C", pied: "#8A2A5A" };
export const ADO3: Style = { peau: "#D8A070", poil: "#2A1C14", coupe: "boucles", iris: "#3A2A1A", tenue: "hoodie", haut: "#5AB84A", c2: "#FFFFFF", bas: "#3A4A6A", pied: "#F0F0F0" };
/** la file : tout le monde rapporte quelque chose */
export const CLIENTS: Array<{ s: Style; ech: number; c: string; r: string }> = [
  { s: { peau: "#F0C6A2", poil: "#6A4A2E", coupe: "tonsure", tenue: "manteau", haut: "#3A5A8A", c2: "#22324A", bas: "#4A4238", pied: "#3A2A22", acc: ["echarpe"], c3: "#E8B02E" }, ech: 1.0, c: "#E8354A", r: "#FFFFFF" },
  { s: { peau: "#7A4E30", poil: "#141014", coupe: "tresses", tenue: "manteau", haut: "#F0B02A", c2: "#FFF0C8", c3: "#E0506A", bas: "#3A2A4A", pied: "#5A2A2A" }, ech: 0.93, c: "#2E9AD8", r: "#FFE04A" },
  { s: { peau: "#F2CBAA", poil: "#C8C4C0", coupe: "couronne", tenue: "veste", haut: "#8A4A2E", c2: "#E8DCC4", bas: "#4A4A52", pied: "#2A2A2A", acc: ["lunettes"] }, ech: 0.98, c: "#4AB85A", r: "#E8354A" },
  { s: { peau: "#E8B48A", poil: "#2A1A14", coupe: "queue", tenue: "pull", haut: "#D8487A", c2: "#FFFFFF", c3: "#FFFFFF", bas: "#2E3A5A", pied: "#E8E8E8" }, ech: 0.94, c: "#9A4AD0", r: "#FFD23A" },
  { s: { peau: "#C48A5A", poil: "#1E1612", coupe: "court", tenue: "manteau", haut: "#2E7A6A", c2: "#C8E0D8", bas: "#2A2A34", pied: "#3A2A22", acc: ["bonnet"], c3: "#E8602A" }, ech: 1.02, c: "#F08A1E", r: "#FFFFFF" },
  { s: { peau: "#F4D0B2", poil: "#E8C46A", coupe: "long", tenue: "manteau", haut: "#7A6AB8", c2: "#E8E0FF", bas: "#3A3A4A", pied: "#4A2A3A" }, ech: 0.95, c: "#E8354A", r: "#FFE04A" },
  { s: { peau: "#A8703E", poil: "#1A1418", coupe: "chignon", tenue: "pull", haut: "#2EB8A8", c2: "#FFFFFF", c3: "#FFD23A", bas: "#3A3A5A", pied: "#F0F0F0" }, ech: 0.96, c: "#FFB01E", r: "#7A3FD0" },
  { s: { peau: "#F2CBAA", poil: "#B8602A", coupe: "court", tenue: "hoodie", haut: "#4A6AD8", c2: "#FFFFFF", bas: "#2A2E3A", pied: "#E8E8E8" }, ech: 1.03, c: "#FF5AA0", r: "#FFFFFF" },
];
