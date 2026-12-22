/** « Règle n°19 » (rires) — ambiances lumineuses par période (fichier PUR : lu par les plans et le décor). */
import type { Periode } from "./histoire";
import { nrm, type V3 } from "./monde";

export type Amb = { zen: string; mil: string; hor: string; hemiC: string; hemiS: string; hemiI: number; solC: string; solI: number; dir: V3; envI: number; brume: [string, number, number]; nuages: number; nuit: number; appoint: number; appC: string };
export const AMBIANCE_CIEL: Record<Periode, Amb> = {
  crep: { zen: "#3A2A6E", mil: "#8A5AA8", hor: "#F0A0A8", hemiC: "#B8A0E0", hemiS: "#5A4460", hemiI: 0.72, solC: "#FFB0A0", solI: 0.95, dir: nrm([-0.55, 0.7, 0.75]), envI: 0.24, brume: ["#A87AA8", 45, 230], nuages: 0.4, nuit: 0.4, appoint: 0.36, appC: "#FFE0D8" },
  bleu: { zen: "#26306E", mil: "#5868B0", hor: "#A8A4D0", hemiC: "#8CA4E0", hemiS: "#443E5C", hemiI: 0.72, solC: "#A8BCF4", solI: 0.7, dir: nrm([-0.5, 0.75, 0.8]), envI: 0.22, brume: ["#6A74AC", 45, 230], nuages: 0.4, nuit: 0.4, appoint: 0.4, appC: "#C8D4FF" },
  nuit: { zen: "#141440", mil: "#34387E", hor: "#7A6AA8", hemiC: "#7486D4", hemiS: "#42365A", hemiI: 0.55, solC: "#A0B4F4", solI: 0.5, dir: nrm([-0.45, 0.7, 0.85]), envI: 0.17, brume: ["#40407E", 40, 210], nuages: 0.3, nuit: 0.8, appoint: 0.26, appC: "#C4CCFF" },
  or: { zen: "#2A2466", mil: "#7A4E9E", hor: "#FFB070", hemiC: "#D8B0C8", hemiS: "#7A5444", hemiI: 0.85, solC: "#FFC890", solI: 0.9, dir: nrm([-0.5, 0.7, 0.8]), envI: 0.26, brume: ["#B07A8E", 50, 260], nuages: 0.4, nuit: 0.6, appoint: 0.45, appC: "#FFE8C4" },
};
