/** Qui joue dans le lieu « munich » : Albert de 1 à 16 ans, ses proches (`GENS` commun), les gamins, les élèves, les passants. PUR. */
import { ALBERT, FOULE, GENS } from "../../commun";
import { F, alea, type Style } from "./outils";

/** Tailles d'Albert dans ce lieu. */
export const E = { bebe: 0.38, deux: 0.46, trois: 0.5, cinq: 0.58, six: 0.6, dix: 0.72, onze: 0.75, quinze: 0.88 };
export const QUI = {
  petit: ALBERT.petit, bebe: { ...ALBERT.petit, coupe: "tonsure", tenue: "chemise", haut: "#F2ECE0", bas: "#F2ECE0", pied: "#F2ECE0", c2: "#FFFFFF" } as Style,
  ecolier: ALBERT.ecolier, ado: { ...ALBERT.ecolier, coupe: "petard", tenue: "manteau", haut: "#7E6242", bas: "#4A3E38", c2: "#E6DAC2", c3: "#8A3E34", acc: ["echarpe"] } as Style, adoI: { ...ALBERT.ecolier, coupe: "petard", tenue: "veste", haut: "#8A6A44" } as Style,
  papa: GENS.papa, maman: GENS.maman, maja: GENS.maja, bonne: GENS.bonne, docteur: GENS.docteur, oncle: GENS.oncle, etudiant: GENS.etudiant, prof: GENS.prof,
  papaV: { ...GENS.papa, tenue: "manteau", haut: "#4E5A48", c2: "#D8CCB4", c3: "#3A4434", acc: ["chapeau"] } as Style, papaI: { ...GENS.papa, haut: "#8E8464", bas: "#7A7054" } as Style, mamanI: { ...GENS.maman, haut: "#A84A52", bas: "#94404A" } as Style,
};
/** Les tout-petits qui piaillent. */
export const GAMINS: Style[] = [
  { peau: "#F4D6BC", iris: "#5E7A9A", poil: "#D8A85E", coupe: "couettes", tenue: "robe", haut: "#C8604E", bas: "#C8604E", pied: "#3A2A22", c2: "#FFF4E2", c3: "#F2D060" },
  { peau: "#EFCBA8", iris: "#4A3A2A", poil: "#5E3E26", coupe: "petard", tenue: "salopette", haut: "#E6D8B8", bas: "#4C8A5E", pied: "#3A2A22", c2: "#FFF4E2" },
  { peau: "#F2D0B0", iris: "#6A5A3A", poil: "#A8622E", coupe: "court", tenue: "salopette", haut: "#D8B470", bas: "#7A5240", pied: "#3A2A22", c2: "#FFF4E2" },
  { peau: "#F6D8C0", iris: "#4E7256", poil: "#3A2A20", coupe: "tresses", tenue: "robe", haut: "#8A5E9A", bas: "#8A5E9A", pied: "#3A2A22", c2: "#FFF4E2", c3: "#E8C070" },
] as Style[];
/** Élèves de la classe : vestes sombres, cheveux bien coiffés. */
export const eleve = (i: number): Style => ({ peau: FOULE.peau[(i * 3) % 4], iris: ["#4A3A2A", "#5E7A9A", "#4E7256"][i % 3], poil: ["#C89A5E", "#6E4A2C", "#A8622E", "#D8B070", "#4A3020"][i % 5], coupe: (["court", "degrade", "carre", "court"] as const)[i % 4], tenue: "veste", haut: ["#4A5670", "#5A5048", "#4E6458", "#6A4A48"][i % 4], bas: "#3A3A44", pied: "#241C18", c2: "#F2EADC", c3: "#2A2E3A" }) as Style;
/** Passant ou voyageur d'époque. */
export const passant = (i: number, femme: boolean): Style => ({ peau: FOULE.peau[i % 4], poil: FOULE.poil[(i * 5) % 6], coupe: femme ? "chignon" : "court", tenue: "manteau", haut: FOULE.haut[Math.floor(alea(i * 7) * 7)], bas: femme ? FOULE.haut[Math.floor(alea(i * 11) * 7)] : "#2E2C32", pied: "#1E1A1C", c2: "#D0C4AE", c3: FOULE.haut[Math.floor(alea(i * 3) * 7)], acc: i % 2 ? ["chapeau"] : femme ? ["echarpe"] : ["casquette"] }) as Style;
export const V = {
  neutre: F("normal", "plat", "ferme"), doux: F("normal", "doux", "doux", undefined, ["joues"]), sourit: F("normal", "haut", "sourire", undefined, ["joues"]), rit: F("joie", "haut", "rire", undefined, ["joues"]), eclate: F("grand", "haut", "rire", undefined, ["joues"]),
  observe: F("grand", "doux", "ferme", undefined, ["joues"]), emue: F("grand", "doux", "doux", undefined, ["joues"]), inquiet: F("grand", "inquiet", "triste"), panique: F("grand", "inquiet", "o", undefined, ["sueur"]), peine: F("bas", "triste", "triste"), grave: F("normal", "triste", "pince"), sec: F("normal", "colere", "pince"), etonne: F("grand", "haut", "o", undefined, ["joues"]),
  grimace: F("plisse", "inquiet", "force"), ferme: F("ferme", "doux", "doux", undefined, ["joues"]), concentre: F("bas", "doux", "doux"), ennui: F("bas", "triste", "pince"), malin: F("normal", "haut", "sourire", undefined, ["joues"]), gene: F("normal", "inquiet", "sourire", undefined, ["joues"]),
};
