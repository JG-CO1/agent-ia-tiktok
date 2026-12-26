/** « T'as mangé ? » (humour-tas-mange) — le monde : quel lieu, quelles lumières. Fin d'après-midi dorée, nuit bleue chez Léo, puis la lampe chaude au-dessus de la table, et le grand soleil du dimanche. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { DI, fixe } from "./lieux";
import { E, FRIGO, PORTE_X, CUI, TAB, k01, lieuDe, planDe, type Donnees, type V3 } from "./histoire";

const S = ECLAIRAGES.soir, J = ECLAIRAGES.jour, N = ECLAIRAGES.interieurNuit, I = ECLAIRAGES.interieur;
/** Plans filmés dans l'autre sens (vers +z), ou de côté : le soleil passe du côté de la caméra, on lit toujours les visages. */
const SENS: Partial<Record<string, V3>> = { assiettes: [0.55, 0.5, -0.75], non: [0.55, 0.5, -0.75], gonfle: [0.55, 0.5, -0.75], envole: [0.6, 0.45, -0.6], boulanger: [-0.75, 0.5, 0.5], mange: [-0.75, 0.45, 0.5], auvent: [-0.75, 0.5, 0.5], queca: [0.7, 0.45, 0.5], ombre: [0.85, 0.42, -0.3], arrosoir: [0.7, 0.45, 0.55] };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = planDe(d, T);
  if (ou === "rue") return { ...S, ciel: { ...S.ciel, zen: "#3E7CC8", mil: "#8EB8DC", hor: "#FFDCA0", sol: [0.5, 0.3, -0.7], nuages: 0.45, halo: 0.35, disque: 0 }, envI: 0.46, hemi: ["#FFE4C0", "#B08A62", 0.86], soleil: { dir: SENS[p] ?? [0.5, 0.52, 0.72], c: "#FFCB88", i: 2.45, ombre: 0.7, zone: p === "ciel" || p === "vide" || p === "fuite" ? 26 : 15 }, appoint: ["#FFE8CC", 0.24] };
  if (ou === "rueSoir") return { ...S, ciel: { ...S.ciel, zen: "#3A4E9A", mil: "#C88AA8", hor: "#FFC890", sol: [0.4, 0.16, -0.8], nuages: 0.4, halo: 0.5, disque: 0 }, envI: 0.44, hemi: ["#D8C0E8", "#7A5E6A", 0.8], soleil: { dir: [0.45, 0.4, 0.8], c: "#FFBE94", i: 1.75, ombre: 0.6, zone: 18 }, appoint: ["#FFE0C8", 0.26], lampes: [{ p: [-1.9, 5.0, 1.9], c: "#FFC878", i: 9, dd: 8 }, { p: [3.6, 2.6, -1.6], c: "#FFC878", i: 7, dd: 7 }, { p: [-3.8, 2.4, -4], c: "#FFC878", i: 6, dd: 7 }] };
  if (ou === "tablee") return { ...I, envI: 0.42, hemi: ["#FFF0D8", "#C89A72", 0.86], soleil: { dir: [-0.5, 0.62, 0.72], c: "#FFE2B0", i: 1.75, ombre: 0.55, zone: 16 }, appoint: ["#FFF0DE", 0.24], lampes: [{ p: [-3.4, 3.2, 2.2], c: "#FFE0A8", i: 9, dd: 9 }, { p: [-3.4, 3.2, -1.9], c: "#FFE0A8", i: 9, dd: 9 }, { p: [0, 4.6, -3.0], c: "#FFE6C0", i: 9, dd: 8 }, { p: [DI.foyer[0], 0.8, DI.foyer[2] + 0.9], c: "#FF9A4A", i: 5, dd: 5 }] };
  // chez Léo : nuit bleue ; la lampe ne s'allume qu'une fois la table mise
  const chaud = ["plats", "decolle", "dehaut", "assvide", "ettoi", "arret", "yeux", "personne", "soupe"].includes(p) ? 1 : 0, porte = p === "porte" ? k01(T, e.porteO, e.porteF) : 0, fr = p === "frigo" ? 1 : p === "dedans" ? 1 : 0, nap = p === "nappe" ? k01(T, e.leve8, e.c("envers")) : p === "envers" ? 1 : 0;
  const dessous = ou === "dessous";
  return {
    ...N, ciel: { ...N.ciel, nuages: 0.25 }, envI: 0.26 + 0.08 * chaud, hemi: chaud ? ["#E0C8D8", "#8A6A6A", 0.66] : ["#8CA4F0", "#4A4E86", dessous ? 0.86 : 0.8],
    soleil: { dir: p === "ettoi" || p === "dehaut" || p === "assvide" ? [0.6, 0.8, 0.35] : p === "yeux" ? [-0.7, 0.6, 0.4] : dessous ? [0.25, 0.5, 0.9] : [0.3, 0.75, 0.75], c: chaud ? "#FFE2C0" : "#B4C6FF", i: chaud ? 0.95 : dessous ? 1.15 : 0.9, ombre: 0.5 },
    appoint: chaud ? ["#FFE4C8", 0.24] : ["#CFDAFF", dessous ? 0.3 : 0.2],
    lampes: [
      { p: [TAB.p[0], 3.75, TAB.p[2]], c: "#FFC478", i: 17 * chaud, dd: 9 }, { p: [PORTE_X + 1.35, 3.3, CUI.z0 - 1.5], c: "#A8C4FF", i: 17 * porte, dd: 9 }, { p: p === "dedans" ? [FRIGO[0] - 0.1, 2.0, FRIGO[2] - 0.35] : [FRIGO[0] - 0.2, 2.6, FRIGO[2] + 0.9], c: "#FFF4DC", i: (p === "dedans" ? 16 : 9) * fr, dd: 7 },
      { p: [0.12, 0.95, -2.5], c: "#FFD8A0", i: 5 * nap, dd: 5 }, { p: [-3.4, 2.4, 3.6], c: "#7A94F0", i: 6, dd: 8 }, p === "demitour" ? { p: [0.7, 0.4, -0.5], c: "#A8BCFF", i: 2.1, dd: 5 } : { p: [0.4, 0.5, -2.7], c: "#9AB4FF", i: dessous ? 5 : 0, dd: 5 },
    ],
  };
}
export const DEF: DefMonde<Donnees> = { acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, effets };
