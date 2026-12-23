/** Qui joue dans le lieu « varsovie » : styles et petites familles. PUR. */
import { ECH, FOULE, GENS, MARIE, barbe } from "../../commun";
import { alea, type ActeurM, type ListeO, type Style } from "./outils";

export { ECH };
export const QUI = {
  /** Maria toute petite, 5 ans environ */ petite: { ...MARIE.enfant, coupe: "couettes", haut: "#3F5C98", bas: "#3F5C98" } as Style,
  /** 11 ans, robe bleu nuit : le deuil, la classe */ onze: { ...MARIE.enfant, haut: "#34487A", bas: "#34487A" } as Style,
  jeune: MARIE.jeune, manteau: { ...MARIE.manteau, haut: "#8A6240", bas: "#5A4638" } as Style,
  /** la nuit de l'université volante : manteau bleu gris, écharpe rouge brique */ nuit: { ...MARIE.jeune, tenue: "manteau", haut: "#566A92", bas: "#465678", c2: "#D8CCB4", c3: "#B8503E", acc: ["echarpe"] } as Style,
  bronia: GENS.bronia, broniaM: { ...GENS.bronia, tenue: "manteau", haut: "#5E7A62", c2: "#E6D8BE", c3: "#C8903E", acc: ["echarpe"] } as Style,
  papa: GENS.papa, maman: GENS.maman,
  zosia: { peau: "#F2D0B0", iris: "#5A4634", poil: "#7A5230", coupe: "tresses", tenue: "chemise", haut: "#A8524E", bas: "#A8524E", pied: "#2E241C", c2: "#F2E8D8", c3: "#E8C060" } as Style,
  jozef: { peau: "#EFCBA8", iris: "#4A3A2A", poil: "#5E4028", coupe: "meche", tenue: "chemise", haut: "#D8C49A", bas: "#4A4A5E", pied: "#2E241C", c2: "#FFF6E4" } as Style,
  petiteBronia: { ...GENS.bronia, coupe: "couettes", c3: "#D8B050" } as Style,
  hela: { peau: "#F6D8C0", iris: "#6E7E90", poil: "#C89A5E", coupe: "carre", tenue: "chemise", haut: "#C8904A", bas: "#C8904A", pied: "#2E241C", c2: "#FFF0DC" } as Style,
  huissier: { ...GENS.savant, poil: "#8E8478", tenue: "manteau", haut: "#33395E", bas: "#262A44", c2: "#D0A64E", c3: "#33395E", acc: ["casquette"], carrure: 1.12 } as Style,
  prof: { ...GENS.savant, poil: "#9A9084", haut: "#5A4638", bas: "#3E3430", c3: "#7A2E2A", acc: ["noeud", "lunettes"] } as Style,
  cocher: { ...GENS.savant, tenue: "manteau", haut: "#5A3E2E", c2: "#8A6A4A", c3: "#3A2A22", acc: ["bonnet"] } as Style,
};
/** Barbe ou moustache en plus. */
export const poilu = (c: string, g: "courte" | "longue" | "moustache") => ({ plus: ((L: ListeO, sq: unknown) => barbe(L, sq as Parameters<typeof barbe>[1], c, g)) as ActeurM["plus"] });
const ROBES = ["#8A4E5A", "#5E6E9A", "#A8743E", "#6E5A8A", "#A85A46", "#4E6A8A", "#9A8248"], POIL = ["#4A3020", "#A8743E", "#2E2220", "#C89A5E", "#6E4A2C", "#8A3E22", "#3A2A22"], COUPES = ["chignon", "tresses", "chignon", "carre", "chignon", "queue", "chignon"] as const;
/** Une étudiante clandestine (jupe longue avec `femme`). */
export const eleve = (i: number): Style => ({ peau: FOULE.peau[i % 4], iris: ["#5A4634", "#5E7A9A", "#4A3A2A"][i % 3], poil: POIL[i % 7], coupe: COUPES[i % 7], tenue: "chemise", haut: ROBES[i % 7], bas: ROBES[i % 7], pied: "#2A201A", c2: "#F0E6D4", c3: ROBES[(i + 3) % 7] });
/** Écolière de la classe de Maria. */
export const ecoliere = (i: number): Style => ({ ...eleve(i), coupe: (["tresses", "couettes", "carre", "queue", "tresses", "couettes"] as const)[i % 6], haut: ["#4A5A86", "#6A4A6E", "#7A5240", "#46587A", "#6E4048", "#5A5A7E"][i % 6], bas: ["#4A5A86", "#6A4A6E", "#7A5240", "#46587A", "#6E4048", "#5A5A7E"][i % 6] });
/** Étudiant de l'université (garçon). */
export const etudiant = (i: number): Style => ({ peau: FOULE.peau[(i * 3) % 4], iris: "#4A3A2A", poil: FOULE.poil[(i * 2 + 1) % 5], coupe: (["court", "degrade", "meche", "court"] as const)[i % 4], tenue: i % 2 ? "manteau" : "costume", haut: ["#4E4438", "#3E4A66", "#6A4A3E", "#54566E", "#5A4E3A", "#44486A"][i % 6], bas: "#34323A", pied: "#1E1A1C", c2: "#D8CDB8", c3: ["#7A2E2A", "#2E4A7A", "#C8A040"][i % 3], acc: i % 2 ? ["casquette"] : ["cravate"] });
/** Passant ou voyageur d'époque. */
export const passant = (i: number, femme: boolean): Style => ({ peau: FOULE.peau[i % 4], poil: FOULE.poil[(i * 5) % 6], coupe: femme ? "chignon" : "court", tenue: "manteau", haut: FOULE.haut[Math.floor(alea(i * 7) * 7)], bas: femme ? FOULE.haut[Math.floor(alea(i * 11) * 7)] : "#2E2C32", pied: "#1E1A1C", c2: "#D0C4AE", c3: FOULE.haut[Math.floor(alea(i * 3) * 7)], acc: i % 2 ? ["chapeau"] : femme ? ["echarpe"] : ["casquette"] });
/** Les enfants de la maison où elle est gouvernante. */
export const GAMINS: Style[] = [
  { peau: "#F4D6BC", iris: "#5E7A9A", poil: "#D8A85E", coupe: "couettes", tenue: "robe", haut: "#C8604E", bas: "#C8604E", pied: "#3A2A22", c2: "#FFF4E2", c3: "#F2D060" },
  { peau: "#EFCBA8", iris: "#4A3A2A", poil: "#5E3E26", coupe: "petard", tenue: "salopette", haut: "#E6D8B8", bas: "#4E6A9A", pied: "#3A2A22", c2: "#FFF4E2" },
  { peau: "#F2D0B0", iris: "#6A5A3A", poil: "#A8622E", coupe: "court", tenue: "salopette", haut: "#D8B470", bas: "#7A5240", pied: "#3A2A22", c2: "#FFF4E2" },
];
