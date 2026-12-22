/** « Règle n°18 » (chaise) — ambiances lumineuses par période (fichier PUR : lu par les plans et le décor). */
import type { Periode } from "./histoire";
import { nrm, type V3 } from "./monde";

export type Amb = { zen: string; mil: string; hor: string; hemiC: string; hemiS: string; hemiI: number; solC: string; solI: number; dir: V3; envI: number; brume: [string, number, number]; nuages: number; nuit: number; disque: number };
const JOUR: Amb = { zen: "#3E7AC8", mil: "#8CB8E4", hor: "#FFE4B8", hemiC: "#DCE8FF", hemiS: "#B49A7C", hemiI: 0.85, solC: "#FFDCA4", solI: 2.9, dir: nrm([-0.5, 1.0, 0.8]), envI: 0.36, brume: ["#DCE2EA", 45, 260], nuages: 0.3, nuit: 0, disque: 0 };
const SOIR: Amb = { zen: "#0C1A3E", mil: "#22386E", hor: "#5A6EA4", hemiC: "#6A84C8", hemiS: "#4A3A34", hemiI: 0.62, solC: "#A8BEF4", solI: 0.75, dir: nrm([-0.45, 0.8, 0.75]), envI: 0.2, brume: ["#2A3A66", 30, 190], nuages: 0.25, nuit: 1, disque: 0 };
export const AMBIANCE_CIEL: Record<Periode, Amb> = {
  matin: JOUR,
  noel: { ...SOIR, hemiC: "#E8B888", hemiS: "#6A4A34", hemiI: 0.75 },
  cuisine: { ...JOUR, hemiC: "#FFE2BC", hemiS: "#A87E54", hemiI: 0.72, solC: "#FFC884", solI: 2.5 },
  ecole: { ...JOUR, dir: nrm([-0.9, 0.7, 0.35]), hor: "#E8EAEE", solC: "#FFF0D8", solI: 2.4 },
  soir: SOIR,
  souvenir: { ...SOIR, hor: "#7A8ABC", hemiC: "#8298D8", hemiI: 0.7 },
  clair: { ...JOUR, solC: "#FFE8C4", solI: 3.0, hemiI: 0.95, hor: "#FFEED4" },
  crepuscule: { zen: "#283A7A", mil: "#8A6AA0", hor: "#FFA868", hemiC: "#C8A8D8", hemiS: "#6A4A44", hemiI: 0.85, solC: "#FFA060", solI: 1.5, dir: nrm([-0.85, 0.32, 0.55]), envI: 0.26, brume: ["#B07E94", 40, 230], nuages: 0.45, nuit: 0.3, disque: 0 },
};
