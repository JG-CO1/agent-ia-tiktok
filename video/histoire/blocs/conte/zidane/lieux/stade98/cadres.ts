/**
 * Recadrages de ce lieu (personnages ENTIERS dans l'image), calculés par scripts/recadrer.ts puis relus à l'œil ; appliqués ICI, dans plans.ts : rien dans cadrages/sportif-zidane.json.
 * `gros` : le cadre serré écrit dans le plan revient sur les dernières secondes (vrai cut).
 */
import type { Reglages } from "../../../../cadrage";

export const CADRES: Reglages = {
  "TUR-02": { r: 0.6549, c: 0, h: 0.5, l: -0.0234, t: -0.2041, k: 1.2026 },
  "TUR-04": { r: 0, c: 0, h: 0, l: 0.0209, t: -0.1283, k: 1.15 },
  "JOU-02": { r: 0.6017, c: 0, h: 0, l: -0.0039, t: -0.1222, k: 1.0686 },
  "NUI-02": { r: 1.1, c: 0, h: 0.15, l: -0.0085, t: -0.14, k: 1.1, main: true },
  "NUI-05": { r: 7.9177, c: -3.8732, h: 0, l: 0.3575, t: -0.0693, k: 0.6173, gros: 1.4 },
  "ETE-02": { r: 0.5776, c: 0, h: -0.5, l: -0.0035, t: -0.0557, k: 1.33 },
  "ETE-04": { r: 0.5809, c: 0, h: -0.5, l: 0.0035, t: -0.0137, k: 1.2155 },
  "FIN-03": { r: 3.7478, c: -1.1622, h: 0, l: 0.0049, t: -0.1058, k: 1.1151 },
  "B1-02": { r: 0, c: 0, h: -0.5, l: -0.0934, t: -0.1176, k: 1.1027 },
  "B1-03": { r: 0, c: 0, h: 0, l: -0.0365, t: -0.0713, k: 1.0173 },
  "TRU-01": { r: 0.5686, c: 0, h: 0, l: -0.0034, t: -0.12, k: 1.2427 },
  "TRU-02": { r: 2.0747, c: 0, h: -0.5, l: 0.0061, t: -0.0811, k: 1.2719 },
  "TRU-03": { r: 0, c: 0, h: 0, l: -0.0087, t: -0.2871, k: 0.9806 },
  "COP-01": { r: 0.5955, c: 0, h: 0, l: 0.0243, t: -0.1151, k: 1.3476 },
  "COP-02": { r: 0.5938, c: 0, h: 0, l: -0.0508, t: -0.0641, k: 1.2137 },
  "OR-01": { r: 1.8, c: 0, h: 0, l: -0.0024, t: -0.0743, k: 0.8599 },
  "OR-02": { r: 0, c: 0, h: 0, l: -0.0412, t: -0.1298, k: 0.8569 },
};
