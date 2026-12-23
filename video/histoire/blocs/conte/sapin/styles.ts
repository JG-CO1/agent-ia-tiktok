/** « Sapin » — les gens : couleurs, coupes, tenues ; et les trois photos encadrées de Kenza en sapin, année après année. PUR. */
import { PI, tr, type M4, type Pose } from "../fleurs/poses";
import { F, acteur, personnage, type Face, type Style } from "../atelier/persos";
import type { ListeO } from "../atelier/dessin";
import { boules, etoileTete, pot, sapin } from "./objets";
import { bx } from "../atelier/dessin";

export const KENZA: Style = { peau: "#C98F66", poil: "#2C1B14", coupe: "tresses", tenue: "pull", mhaut: "laine", haut: "#1E9A4A", c2: "#156E36", bas: "#33508E", pied: "#FFFFFF", semelle: "#E8202E", c3: undefined, iris: "#6A4420" };
export const KENZA_CIVIL: Style = { ...KENZA, tenue: "hoodie", haut: "#F2C230", c2: "#FFFFFF" };
export const MAMIE: Style = { peau: "#EEC6A4", poil: "#DCDCE4", coupe: "chignon", tenue: "robe", haut: "#8A3AB0", bas: "#6A5A70", c2: "#FFF2E0", c3: "#E8306A", pied: "#E8306A", iris: "#3A7AA8", acc: ["lunettes", "boucles"] };
export const YANIS: Style = { peau: "#C98F66", poil: "#1E1512", coupe: "petard", tenue: "hoodie", haut: "#F27A1E", bas: "#2A3A66", c2: "#FFE04A", pied: "#2E8AC8", iris: "#5A3A1E" };
export const TONTON: Style = { peau: "#D9A27A", poil: "#4A2A18", coupe: "couronne", tenue: "chemise", mhaut: "lisse", haut: "#18A8C0", bas: "#2A2438", c2: "#FFE04A", c3: "#E8202E", pied: "#2A1A14", carrure: 1.12, acc: ["noeud"], iris: "#4A3018" };
export const PAPA: Style = { peau: "#B97E58", poil: "#241712", coupe: "court", tenue: "pull", mhaut: "laine", haut: "#D8283C", c2: "#FFFFFF", c3: "#FFFFFF", bas: "#4A4A5A", pied: "#5A3420", iris: "#4A3018" };
export const TATA: Style = { peau: "#A8704A", poil: "#5A2418", coupe: "long", tenue: "robe", mhaut: "lisse", haut: "#1E6AD8", c2: "#FFD43B", bas: "#7A4A34", pied: "#FFD43B", iris: "#3A5A3A", acc: ["boucles"] };
export const VOISIN: Style = { peau: "#8E5E40", poil: "#16100E", coupe: "degrade", tenue: "pull", mhaut: "laine", haut: "#3E7A3A", c2: "#2A5628", bas: "#4A4A52", pied: "#D8D8D8", iris: "#3A2418" };
export const arbre = (T: number, g = 0, l = 0): Pose => { const r = 0.02 * Math.sin(T * 1.7 + g); return { bg: [-0.14 + r, 0.98 + r + l, -0.34], bd: [-0.14 - r, 0.98 + r + l, -0.34], jg: [0], jd: [0], pg: 0, pd: 0, torse: 0.015 * Math.sin(T * 1.5 + g), tete: [0, 0, 0] }; };
/** Photo n° i (0 = sourire, 1 = rire jaune, 2 = résignée) : petite Kenza-sapin en volume, posée dans le cadre. */
export function photo(L: ListeO, M: M4, i: number): void {
  const e = 0.245, face: Face = [F("joie", "haut", "sourire", [0, 0], ["joues"]), F("grand", "inquiet", "force", [0, 0], ["sueur"]), F("plisse", "plat", "ferme", [0, 0], ["cernes"])][i];
  const N = tr(M, [0, -0.56, 0.1], [0, 0, 0], e), a = acteur(`photo${i}`, [0, 0.42, 0], 0, 0.95, { ...arbre(i, i), tete: [0, 0, [0.06, 0, -0.12][i]] }, KENZA, { ...face, traits: ["cils", ...(face.traits ?? [])] });
  // le squelette est calculé à l'échelle du cadre
  for (const [k, m] of Object.entries(a.sq) as Array<[keyof typeof a.sq, M4 | undefined]>) if (m) (a.sq as Record<string, M4>)[k] = m.clone().premultiply(N);
  a.plus = (l, sq) => { sapin(l, sq, i * 1.3, { boules: boules(sq, i * 1.3), lum: () => 0.8, g: i * 100 }); etoileTete(l, sq, { pen: [0, 0.12, -0.3][i] }); };
  personnage(L, a, i);
  pot(L, [0, 0, 0], {}, N);
  bx(L, [0, -0.6, 0.02], [0.96, 0.12, 0.2], "#8A5A34", "bois", undefined, M, undefined, false);
}
export { PI };
