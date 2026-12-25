/** Humour-wifi — les gens, les chiens, les couleurs. PUR. */
import type { Style } from "../atelier/persos";

export const VERT = "#2FBF55", VERT_O = "#1F8E3E", CREME = "#FFF4DE", OR = "#F0C24A", PARCH = "#F6E7BE", PARCH_O = "#D9BE86", ENCRE = "#3A2A3E";
/** Tee-shirt jaune à rayures marine, casquette verte À L'ENVERS (dessinée dans acteurs.ts). */
export const TIAGO: Style = { peau: "#DDA173", poil: "#4A2A1C", coupe: "court", iris: "#4A7A3A", tenue: "tshirt", haut: "#FFC533", bas: "#3A62B4", pied: "#E8443A", c2: "#26366E", semelle: "#FFFFFF" };
export const RAYURE = "#26366E";
/** Blouse turquoise à fleurs, jupe prune, chaussons ; petite et ronde. */
export const MAMIE: Style = { peau: "#EBC0A0", poil: "#EDE8F2", coupe: "chignon", iris: "#3E78A8", tenue: "blouse", haut: "#1FA3A6", bas: "#C9A78E", pied: "#E0508E", c2: "#FFF4DE", c3: "#E0508E", jupe: "#6A3E8E", semelle: "#F4ECDC", carrure: 1.1 };
export const FLEURS = ["#FFD84A", "#FF7A9A", "#FFFFFF", "#FF9A3A"];

const P = ["#F0C8A4", "#C98E62", "#8A5638", "#E8B48A", "#6E4228", "#D8A078"], HA = ["#3A86E0", "#E8483A", "#F2A62A", "#8A5AC8", "#2EA86A", "#E0508E", "#F4ECDC", "#22A8B4", "#5A6AD0", "#FF8A5A"], PO = ["#3A2218", "#8A4E2A", "#1E1418", "#D89A3E", "#5A3420", "#B8542E", "#2A2A3A"];
const CO = ["court", "carre", "petard", "queue", "boucles", "meche", "couettes", "degrade", "afro", "long", "court", "tresses", "boucles", "queue"] as const, TE = ["hoodie", "tshirt", "pull", "chemise", "maillot", "hoodie", "salopette", "tshirt", "pull", "hoodie", "pyjama", "tshirt", "chemise", "maillot"] as const;
/** Quatorze cousins. n°9 : la barbe de trois jours ; n°4 : la pile de feuilles ; n°6 : celui qui cherche le tiret du bas ; n°10 : la petite dernière. */
export const COUSINS: Style[] = Array.from({ length: 14 }, (_, i) => ({ peau: P[(i * 5 + 1) % 6], poil: PO[(i * 3 + 2) % 7], coupe: CO[i], iris: "#4A3426", tenue: TE[i], haut: HA[(i * 3) % 10], bas: ["#3A4A7A", "#5A4A6A", "#4A5A4A", "#6A4A3A"][i % 4], pied: ["#F4ECDC", "#E8443A", "#2E6AB8", "#F2B83A"][i % 4], c2: HA[(i * 3 + 4) % 10], c3: HA[(i * 7 + 2) % 10], semelle: "#FFFFFF" }));
export const ECHC = [0.84, 0.78, 0.64, 0.74, 0.68, 0.74, 0.74, 0.62, 0.75, 0.74, 0.58, 0.7, 0.78, 0.74];
/** Coques de téléphone (aucune marque). */
export const COQUES = ["#E8443A", "#2E6AB8", "#F2B83A", "#2EA86A", "#8A5AC8", "#E0508E", "#22A8B4"];
