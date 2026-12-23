/** « Le nuage à louer » — les gens : couleurs, coupes, tenues. PUR. */
import type { Face, Style } from "../atelier/persos";

export const ST: Record<string, Style> = {
  lina: { peau: "#E2A87E", poil: "#3A1F16", coupe: "couettes", c3: "#E3182B", tenue: "salopette", mbas: "tissu", haut: "#FFF3DC", c2: "#FFF3DC", bas: "#FFC21E", pied: "#E3182B", semelle: "#FFF4E0", iris: "#5A3418" },
  loueur: { peau: "#EDB48C", poil: "#4A2616", coupe: "court", tenue: "tablier", mhaut: "tissu", haut: "#FFF6E6", c2: "#6EC3F2", bas: "#3E4A78", pied: "#5A3322", c3: "#F2454A", acc: ["casquette"], iris: "#2E6A8A" },
  fleuriste: { peau: "#B97A52", poil: "#4E281A", coupe: "chignon", tenue: "tablier", haut: "#F06A9A", c2: "#4FA862", bas: "#3A5A7A", pied: "#7A3A2A", acc: ["boucles"], c3: "#FFD24A", iris: "#3A2418" },
  papi: { peau: "#F0C4A4", poil: "#F2EEE8", coupe: "couronne", tenue: "veste", mhaut: "laine", haut: "#3F8F7A", c2: "#F6E6C0", bas: "#7A5A44", pied: "#4A2E22", acc: ["lunettes", "noeud"], c3: "#E8503E", iris: "#3A5A7A" },
  dame: { peau: "#8E5A3C", poil: "#5E3022", coupe: "carre", tenue: "manteau", haut: "#8A4FC0", c2: "#FFD8EC", bas: "#4A2A5A", pied: "#E8A02E", acc: ["boucles"], c3: "#FFD24A", iris: "#3A2418" },
  noe: { peau: "#F2C09A", poil: "#C8602A", coupe: "petard", tenue: "tshirt", haut: "#2E9AE0", c2: "#FFFFFF", bas: "#D8843A", pied: "#FFFFFF", bras: true, court: true, iris: "#3A7A4A" },
  zoe: { peau: "#C98A60", poil: "#24140E", coupe: "tresses", tenue: "robe", haut: "#FF7A4A", c2: "#FFE8B0", bas: "#C98A60", pied: "#3AAE9A", c3: "#3AAE9A", bras: true, iris: "#3A2418" },
  livreur: { peau: "#A86E48", poil: "#1E1512", coupe: "degrade", tenue: "chemise", haut: "#F2B22E", c2: "#8A4A1E", bas: "#4A5A7A", pied: "#F4EEE2", acc: ["bandeau"], c3: "#E3482E", iris: "#3A2418" },
};
const f = (c: string, k: number): string => { const n = parseInt(c.slice(1), 16), g = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return `#${g((n >> 16) & 255)}${g((n >> 8) & 255)}${g(n & 255)}`; };
/** trempé : tissus foncés et brillants, cheveux plaqués */
export const mouille = (s: Style): Style => ({ ...s, poil: f(s.poil, 0.72), haut: f(s.haut, 0.8), bas: f(s.bas, 0.82), c2: s.c2 && f(s.c2, 0.84), coupe: s.coupe === "petard" ? "court" : s.coupe, mhaut: "cuir" });
export const TRAITS: Record<string, NonNullable<Face["traits"]>> = { lina: ["joues", "taches"], loueur: ["joues"], fleuriste: ["cils"], papi: ["rides", "moustache"], dame: ["cils"], noe: ["taches", "joues"], zoe: ["cils", "joues"], livreur: ["barbe"] };
