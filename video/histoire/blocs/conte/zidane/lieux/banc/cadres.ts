/**
 * Recadrages du lieu « banc » (personnages ENTIERS dans l'image) : calculés par le programme de scripts/recadrer.ts, puis relus à l'œil avant / après et retouchés à la main.
 * Appliqués ICI, dans plans.ts : rien dans cadrages/sportif-zidane.json (sinon le réglage serait appliqué deux fois).
 * `gros` : le cadre serré écrit dans le plan revient sur les dernières secondes (vrai cut, 1,5 s au plus).
 */
import type { Reglages } from "../../../../cadrage";

export const CADRES: Reglages = {
  "ADI-01": { r: 0.9, c: 0, h: 0, l: 0.025, t: -0.101, k: 1.018 },
  "ADI-02": { r: 0.606, c: 0, h: 0, l: 0.042, t: -0.154, k: 1.5 },
  "ADI-04": { r: 0, c: 0, h: 0, l: -0.268, t: -0.173, k: 0.897 },
  "ADI-05": { r: 0.9, c: 0, h: 0.5, l: 0.152, t: -0.118, k: 1.219 },
  "ADI-06": { r: 0.9, c: -0.735, h: 0.5, l: 0.106, t: -0.188, k: 0.929 },
  "ADI-07": { r: 0, c: 0, h: 0, l: 0.015, t: -0.02, k: 1.17 },
  "PEN-02": { r: 0, c: 0, h: 0, l: 0.069, t: -0.069, k: 1.32 },
  "ROU-01": { r: 0.573, c: 0, h: 0, l: -0.109, t: -0.014, k: 1.171 },
  "ROU-03": { r: 0, c: 0, h: 0.5, l: -0.041, t: -0.034, k: 1.088 },
  "COU-01": { r: 0.9, c: -0.735, h: 0.5, l: 0.058, t: -0.03, k: 1.225 },
  "COU-02": { r: 0, c: 0, h: 0, l: -0.021, t: 0.084, k: 0.94 },
  "COU-05": { r: 0.652, c: 0, h: 0.5, l: 0.015, t: -0.286, k: 1.075 },
  "COU-06": { r: 0, c: 0, h: 0, l: -0.005, t: 0.177, k: 0.796 },
  "LAC-01": { r: 0.625, c: 0.694, h: 0, l: -0.215, t: -0.149, k: 1.051 },
  "LAC-02": { r: 0.633, c: 0, h: 0, l: 0.03, t: -0.066, k: 1.193 },
  "LAC-03": { r: 0, c: 0, h: 0, l: -0.034, t: -0.059, k: 1.257 },
  "LAC-04": { r: 0, c: 0, h: 0, l: -0.004, t: -0.109, k: 1.289 },
  "REA-02": { r: 1.444, c: 0, h: 0, l: -0.005, t: -0.104, k: 1.12 },
  "REA-04": { r: 1.449, c: 0, h: 0, l: 0.018, t: -0.086, k: 1.057 },
  "REA-05": { r: 0.89, c: 0, h: 0, l: 0.0, t: -0.077, k: 1.131 },
  "REA-06": { r: 0, c: 0, h: 0, l: 0.011, t: -0.125, k: 1.688 },
  "SEL-03": { r: 0, c: 0.6, h: 0, l: -0.126, t: -0.026, k: 1.087 },
  "SEL-04": { r: 0, c: 0, h: 0, l: 0.001, t: -0.062, k: 1.0 },
  "GAM-01": { r: 0, c: 0, h: 0, l: -0.035, t: -0.038, k: 1.128 },
  "GAM-02": { r: 0, c: 0, h: 0, l: 0.111, t: -0.022, k: 0.961 },
  "GAM-03": { r: 0, c: 0, h: 0.5, l: 0.068, t: -0.142, k: 1.119 },
};
