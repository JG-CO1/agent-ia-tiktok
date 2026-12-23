/**
 * Recadrages de ce lieu (personnages ENTIERS dans l'image), calculés par scripts/recadrer.ts puis relus à l'œil ; appliqués ICI, dans plans.ts : rien dans cadrages/sportif-zidane.json.
 * `gros` : le cadre serré écrit dans le plan revient sur les dernières secondes (vrai cut).
 */
import type { Reglages } from "../../../../cadrage";

export const CADRES: Reglages = {
  "PER-03": { r: 1.2639, c: 0, h: 0, l: -0.1704, t: -0.1124, k: 0.7943 },
  "MAD-02": { r: 1.1847, c: 0, h: 0, l: -0.0211, t: -0.0941, k: 0.9457 },
  "MAD-04": { r: 0.7219, c: 0, h: 0, l: -0.0332, t: -0.094, k: 0.9537 },
  "GLA-06": { r: 1.2207, c: 0, h: 0, l: -0.0612, t: -0.0994, k: 1.2212, gros: 1.0 },
  "CLO-02": { r: 0.8011, c: 0, h: 0, l: -0.0086, t: -0.1146, k: 1.295 },
  "VOL-09": { r: 0, c: 0, h: 0.5, l: -0.2555, t: -0.2748, k: 1.0971 },
  "CAS-01": { r: 1.2285, c: 0, h: 0, l: -0.1252, t: -0.1263, k: 0.8557 },
  "CAS-03": { r: 0.8592, c: 0.7289, h: 0.5, l: -0.1561, t: -0.2364, k: 1.0674 },
  "CAS-05": { r: 0, c: 0, h: 0, l: 0.0074, t: -0.1647, k: 0.8817 },
  "GLA-09": { r: 1.9516, c: 0, h: 0, l: 0.0545, t: -0.1195, k: 1.0735, gros: 1.2 },
  "MEI-02": { r: 1.1818, c: 0, h: -0.5, l: 0.0041, t: 0.0195, k: 0.9037 },
};
