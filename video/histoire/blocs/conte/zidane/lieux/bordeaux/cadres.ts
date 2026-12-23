/**
 * Recadrages du lieu « bordeaux » (personnages ENTIERS dans l'image) : calculés par le programme de scripts/recadrer.ts, relus à l'œil, retouchés à la main.
 * Appliqués ICI, par plans.ts, et jamais dans cadrages/sportif-zidane.json (fichier partagé par six lieux).
 * `gros` : le cadre serré écrit dans le plan revient sur les dernières secondes (vrai cut).
 */
import type { Reglages } from "../../../../cadrage";

export const CADRES: Reglages = {
  "TAL-04": { r: 0, c: 0, h: 0, l: 0.3977, t: 0.0007, k: 0.671 },
  "TAL-06": { r: 1.3975, c: 0, h: 0.5, l: 0.0927, t: -0.1078, k: 0.902 },
  "TAL-07": { r: 1.0587, c: 0, h: -0.5, l: -0.0032, t: -0.0376, k: 1.4117 },
  "BLE-01": { r: 4.5, c: 0, h: 0, l: 0.1739, t: 0.1607, k: 1.1099 },
  "BLE-02": { r: 2.881, c: 0, h: 0, l: -0.0034, t: -0.0645, k: 1.127 },
  "BLE-06": { r: 3, c: 2.275, h: 0.5, l: -0.373, t: -0.1175, k: 0.9487 },
  "BLE-07": { r: 1.5, c: 0, h: 0, l: -0.27, t: -0.06, k: 0.86 },
  "BLE-09": { r: 0.9, c: 0, h: -0.5, l: 0.001, t: -0.0266, k: 0.9421 },
  "BLE-10": { r: 0.5691, c: 0, h: -0.5, l: -0.0678, t: -0.062, k: 1.3462 },
  "LOB-02": { r: 5.5408, c: 0, h: 0.5, l: -0.1493, t: -0.1162, k: 1.1053 },
  "LOB-03": { r: 1.7266, c: 0, h: 0, l: 0.1777, t: -0.1313, k: 0.9641 },
  "MUN-01": { r: 0, c: 0, h: 0, l: 0.0062, t: -0.1146, k: 0.9536 },
  "MUN-02": { r: 2.2, c: 1.5, h: -0.2, l: -0.06, t: -0.07, k: 0.95 },
  "MUN-03": { r: 1.8, c: 0.87, h: 0, l: -0.0295, t: -0.0948, k: 0.9714 },
  "TUR-B": { r: 0, c: 0, h: 0, l: 0.0037, t: -0.0856, k: 1.0879 },
  "TUR-C": { r: 0, c: -1.3, h: 0, l: 0.2, t: -0.1405, k: 0.9251 },
  "TUR-D": { r: 1.111, c: 0, h: -0.5, l: 0.0097, t: -0.0451, k: 1.2679, gros: 1.31 },
};
