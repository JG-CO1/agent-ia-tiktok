/**
 * Recadrages de ce lieu (personnages ENTIERS dans l'image), calculés par scripts/recadrer.ts puis relus à l'œil.
 * Ils sont appliqués ICI, dans plans.ts, et non dans cadrages/sportif-zidane.json : le composant Longue.tsx lit PLANS directement et ignore ce fichier partagé.
 * `gros` : le cadre serré écrit dans le plan revient sur les dernières secondes (vrai cut).
 */
import type { Reglages } from "../../../../cadrage";

export const CADRES: Reglages = {
  "BEB-03": { r: 0, c: 0, h: 0.5, l: 0.0275, t: -0.138, k: 1.0165 },
  "RUE-02": { r: 0, c: 0, h: -0.5, l: 0, t: 0, k: 1 },
  "RUE-03": { r: 1.0264, c: 0.754, h: 0.5, l: -0.1572, t: -0.1028, k: 0.9414 },
  "GES-01": { r: 0, c: -0.6, h: 0.5, l: -0.1539, t: -0.1318, k: 1.1436 },
  "GES-02": { r: 1.9, c: 0.3, h: 0.25, l: 0, t: 0.06, k: 1.55, gros: 1.1 },
  "CDC-01": { r: 1.05, c: 0, h: 0.1, l: 0, t: -0.05, k: 1.15, gros: 1.2 },
  "CDC-03": { r: 0.8771, c: 0.7316, h: 0.5, l: -0.1818, t: -0.1996, k: 1.0879 },
  "CDC-04": { r: 1.5831, c: 0.8375, h: 0, l: -0.0844, t: -0.059, k: 0.9098 },
  "STA-01": { r: 0.9856, c: 0, h: 0.5, l: 0.0161, t: -0.1056, k: 1.5 },
  "STA-02": { r: 3, c: 1.05, h: 0.5, l: -0.0332, t: -0.0963, k: 1.0411 },
  "DRI-04": { r: 1.7793, c: 0, h: 0.5, l: -0.0545, t: -0.1788, k: 1.0129 },
  "SAC-02": { r: 1.2181, c: 0, h: -0.5, l: -0.2988, t: -0.1787, k: 1.4707, gros: 1 },
};
