/** Humour-on-y-va — les gens : couleurs, tenues, et la peau de Salomé qui rougit. PUR. */
import type { Style } from "../atelier/persos";
import { mel } from "../fleurs/poses";

export const JAUNE = "#FFC21E", JAUNE_O = "#E89A10", BONNET = "#E8443A", ECHARPE = "#2FB3A6", CREME = "#FFF4DE";
export const melC = (a: string, b: string, k: number): string => { const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return `#${A.map((x, i) => Math.round(mel(x, B[i], k)).toString(16).padStart(2, "0")).join("")}`; };
const PEAU_S = "#E2AA7C";
/** Sous le manteau : t-shirt corail à éclair blanc, jean. `cuit` 0..1 : la peau rougit (cinq teintes). */
export const salomeS = (cuit: number): Style => ({ peau: melC(PEAU_S, "#EE6A50", 0.62 * (Math.round(cuit * 5) / 5)), poil: "#5A2E1E", coupe: "tresses", iris: "#3E7A46", tenue: "tshirt", haut: "#FF6A8A", bas: "#3E5FA8", pied: "#8A4A2A", c2: "#FFFFFF", c3: BONNET, semelle: "#4A2E22", mhaut: "tissu" });
export const PAPA: Style = { peau: "#D89C6C", poil: "#3E241A", coupe: "meche", iris: "#4A2E1C", tenue: "chemise", haut: "#D8372E", bas: "#2E3A5E", pied: "#6A3E24", c2: "#F8E8D8", semelle: "#E8DCC8", mhaut: "tissu" };
export const PAPA_M: Style = { ...PAPA, tenue: "manteau", haut: "#2E4A7E", c2: "#D8372E", c3: "#F2F0E8", acc: ["echarpe"] };
export const TONTON: Style = { peau: "#E0A878", poil: "#6A4A34", coupe: "couronne", iris: "#3E5A3A", tenue: "chemise", haut: "#F2EAD8", bas: "#8A5E3A", pied: "#C8323A", c2: "#FFFFFF", carrure: 1.12, semelle: "#F4ECDC", mbas: "laine" };
export const TONTON_M: Style = { ...TONTON, tenue: "manteau", haut: "#3E7A52", c2: "#F2EAD8", c3: "#E8772E", acc: ["echarpe"], carrure: 1.12 };
export const ANCIEN: Style = { peau: "#E8BC98", poil: "#E4E0D8", coupe: "long", iris: "#5A7A9A", tenue: "pull", haut: "#8E9CB0", bas: "#4E5668", pied: "#7A4A2E", c2: "#6E7C92", c3: "#2E6AB8", court: true, semelle: "#E8DCC8" };
/** Les manteaux des quarante (jamais jaune : le jaune est à Salomé). */
export const MANTEAUX = ["#E8483A", "#3A86E0", "#2EA86A", "#F2862A", "#8A5AC8", "#E0508E", "#22A8B4", "#C8D0DC", "#B83A5A", "#5A6AD0"];
export const BONNETS = ["#F2EAD8", "#E8443A", "#2E4A9A", "#F28AB0", "#3AA86A", "#8A5AC8", "#F2862A", "#22A8B4"];
export const PEAUX = ["#F0C8A4", "#C98E62", "#8A5638", "#E8B48A", "#6E4228", "#D8A078"];
