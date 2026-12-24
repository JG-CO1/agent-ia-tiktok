/** Humour-batterie — les gens : styles, couleurs qui s'en vont (mode économie), invités. PUR. */
import type { Style } from "../atelier/persos";
import { mel } from "../fleurs/poses";

export const PEAU_J = "#B87A50", ROBE = "#5B3BE8";
export const JADE: Style = { peau: PEAU_J, poil: "#2A1A1E", coupe: "queue", iris: "#4A2C18", tenue: "robe", haut: ROBE, bas: "#3A2A7A", pied: "#F4F0E8", c2: "#C9B8FF", c3: "#FFD23A", semelle: "#FF5A8A", bras: true, court: true, mhaut: "tissu" };
export const LINA: Style = { peau: "#F2C6A2", poil: "#E8B24A", coupe: "chignon", iris: "#3A7A4A", tenue: "manteau", haut: "#F27FB4", bas: "#2E3A5A", pied: "#7A3A9A", c2: "#FFF0F6", c3: "#3AC8C0", mhaut: "laine", semelle: "#F4F0E8" };
export const SERVEUR: Style = { peau: "#E8B48A", poil: "#3A2618", coupe: "meche", iris: "#2E4A6A", tenue: "tablier", haut: "#F6F2E8", bas: "#22242E", pied: "#1A1A20", c2: "#8E2436", c3: "#1E1E28", acc: ["noeud"] };
export const PAPI: Style = { peau: "#EBC3A0", poil: "#F2F0EA", coupe: "couronne", iris: "#5A7A9A", tenue: "pull", haut: "#3E7A5E", bas: "#5A4A3E", pied: "#8A3A2E", c2: "#2E5E48", c3: "#E8DCB8", semelle: "#D8C8A8", mbas: "laine" };
export const TATA: Style = { peau: "#E8A880", poil: "#C23E1E", coupe: "boucles", iris: "#2E7A4A", tenue: "robe", haut: "#F2B01E", bas: "#C8861A", pied: "#D8283A", c2: "#FFE48A", c3: "#D8283A", acc: ["boucles"], carrure: 1.1, mhaut: "lisse", court: true, bras: true, semelle: "#F2B01E" };
const S = (peau: string, poil: string, coupe: Style["coupe"], tenue: Style["tenue"], haut: string, bas: string, pied: string, o: Partial<Style> = {}): Style => ({ peau, poil, coupe, tenue, haut, bas, pied, ...o });
/** Invités dessinés en détail (premier rang) et passants. */
export const INVITES: Style[] = [
  S("#8A5638", "#1A1214", "degrade", "chemise", "#E8483A", "#22283A", "#F4F0E8", { c2: "#FFD8C8" }),
  S("#F2CBA8", "#5A3420", "long", "robe", "#1FA88C", "#187A68", "#F2B832", { c2: "#B8F2E4", court: true }),
  S("#D89A6A", "#3A2418", "court", "costume", "#2E3A6E", "#242E58", "#2A1E1A", { acc: ["cravate"], c3: "#F2B832" }),
  S("#6E4228", "#120C0E", "afro", "pull", "#F28A2A", "#3A4A6A", "#FFFFFF", { c2: "#FFD27A", c3: "#FFF0C8" }),
  S("#F0C09A", "#C8762E", "carre", "robe", "#E0407A", "#A82A58", "#FFFFFF", { c2: "#FFC2D8", court: true }),
  S("#C98A5E", "#2A1A14", "tresses", "hoodie", "#3A8AE0", "#2A3048", "#F2F2F2", { c2: "#D8ECFF", c3: "#FFD23A" }),
  S("#EEC4A0", "#D8D4CC", "couronne", "costume", "#6A3A6E", "#4A2A50", "#2A1E1A", { acc: ["noeud"], c3: "#F2B832" }),
  S("#A86C44", "#241612", "petard", "tshirt", "#F2C93A", "#2E5A8A", "#E8483A", { c2: "#FFFFFF" }),
];
/** Les dormeurs de la file, en tenue d'hiver. */
export const DORMEURS: Style[] = [
  S("#E8B890", "#5A4030", "court", "manteau", "#3E6AA8", "#2A3040", "#3A2A20", { acc: ["echarpe"], c3: "#E8483A", c2: "#D8E4F4" }),
  S("#8A5A3C", "#1A1214", "afro", "manteau", "#C8463A", "#2A2E3E", "#2A1E1A", { c2: "#FFE0B0" }),
  S("#F0C8A8", "#B8542A", "tresses", "hoodie", "#4AA87A", "#38425E", "#F4F0E8", { acc: ["bonnet"], c3: "#F2B832", c2: "#FFF0D0" }),
  S("#D8A078", "#8A8680", "couronne", "costume", "#5A5E6E", "#484C5A", "#1E1A18", { acc: ["cravate"], c3: "#C8283A" }),
  S("#B87A50", "#2A1A1E", "carre", "manteau", "#E8A02A", "#3A3048", "#5A2A3A", { c2: "#FFF4D8" }),
  S("#F2CBA8", "#E0B050", "couettes", "pull", "#8A5AC8", "#2E3A5A", "#F4F0E8", { c2: "#E4D4FF", c3: "#FFFFFF" }),
  S("#7A4A30", "#120C0E", "degrade", "veste", "#2A2A32", "#3A4A6A", "#FFFFFF", { acc: ["casque"], c3: "#3AC8C0" }),
];
const melC = (a: string, b: string, k: number): string => { const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return `#${A.map((x, i) => Math.round(mel(x, B[i], k)).toString(16).padStart(2, "0")).join("")}`; };
const gris1 = (c: string): string => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), v = Math.round(0.35 * r + 0.5 * g + 0.15 * b), w = Math.round(mel(v, 128, 0.18)); return `#${[w, w, Math.min(255, w + 4)].map((x) => x.toString(16).padStart(2, "0")).join("")}`; };
export const versGris = (c: string, k: number): string => { const q = Math.round(k * 5) / 5; return q <= 0 ? c : melC(c, gris1(c), q); };
/** La couleur s'en va, des pieds à la tête (`k` 0..1). */
export function delave(s: Style, k: number): Style {
  if (k <= 0) return s; const a = (x: number) => Math.min(1, Math.max(0, (k - x) / 0.25)), g = (c: string | undefined, x: number) => (c ? versGris(c, a(x)) : c);
  return { ...s, pied: g(s.pied, 0)!, semelle: g(s.semelle, 0), bas: g(s.bas, 0.15)!, haut: g(s.haut, 0.35)!, c2: g(s.c2, 0.35), peau: g(s.peau, 0.6)!, iris: g(s.iris, 0.6), c3: g(s.c3, 0.75), poil: g(s.poil, 0.75)! };
}
