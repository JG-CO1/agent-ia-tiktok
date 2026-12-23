/**
 * Recadrages du lieu « cannes » (personnages ENTIERS dans l'image) : calculés par scripts/recadrer.ts, relus à l'œil, retouchés à la main.
 * Appliqués ICI, par plans.ts : Longue.tsx lit PLANS directement et ignore cadrages/sportif-zidane.json (vu sur une vraie planche le 23 décembre).
 * `gros` : le cadre serré écrit dans le plan revient sur les dernières secondes (vrai cut).
 */
import type { Reglages } from "../../../../cadrage";

export const RECADRES: Reglages = {
  "ARR-2": { r: 1.0099, c: 0, h: -0.5, l: -0.087, t: -0.0501, k: 1.2408, gros: 1.4 },
  "FRI-7": { r: 0.5495, c: 0, h: 0, l: -0.0288, t: -0.0822, k: 1.24 },
  "FRI-8": { r: 1.3003, c: 0, h: 0, l: -0.0652, t: -0.2224, k: 1.86 },
  "SUS-1": { r: 2.4566, c: 0, h: 0.5, l: -0.3407, t: -0.0278, k: 0.9063 },
  "SUS-3": { r: 2.1388, c: 0, h: 0, l: -0.1206, t: -0.0923, k: 0.8957 },
  "LAC-1": { r: 0, c: 0, h: -0.5, l: 0.0461, t: -0.0041, k: 1.1289 },
  "LAC-3": { r: 3.4005, c: 0, h: 0, l: -0.0912, t: -0.1182, k: 0.83 },
  "LAC-4": { r: 1.203, c: 0, h: -0.5, l: 0.106, t: 0.0021, k: 1.25 },
  "LAC-6": { r: 2.3588, c: 2.0666, h: 0, l: -0.3671, t: -0.1165, k: 0.99 },
  "LAC-7": { r: 0.6807, c: 0.7021, h: 0, l: -0.1618, t: -0.0299, k: 1.0 },
  "SEA-2": { r: 0, c: 0, h: 0, l: 0.0634, t: -0.0386, k: 1.23 },
  "SEA-3": { r: 0, c: 0, h: 0, l: -0.0313, t: 0.1014, k: 0.8649 },
  "SEA-4": { r: 0, c: 0, h: -0.5, l: 0.0949, t: 0.0007, k: 1.5 },
  "SEA-6": { r: 0, c: 0, h: 0, l: -0.0462, t: -0.0327, k: 1.39 },
  "DEB-2": { r: 1.2117, c: 0, h: 0, l: 0.1252, t: -0.1148, k: 0.9028 },
  "DEB-3": { r: 0, c: 0, h: 0, l: 0.0011, t: -0.0891, k: 1.0054 },
  "DEB-4": { r: 0, c: 0, h: 0, l: 0.0364, t: -0.0478, k: 1.1421 },
  "NAN-3": { r: 0.5178, c: 0, h: -0.5, l: 0.0834, t: 0.0321, k: 1.5 },
};
