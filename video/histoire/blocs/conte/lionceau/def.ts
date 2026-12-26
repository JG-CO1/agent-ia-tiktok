/** « Petit rugissement ? » (humour-lionceau) — le monde : quel lieu, quelles lumières. Rue dorée, chambre bleue, armoire noire, jardin sous la lune, matin clair de la photo. */
import { ECLAIRAGES, type DefMonde, type Eclairage } from "../atelier/Scene";
import { acteurs } from "./acteurs";
import { effets, mobile } from "./effets";
import { fixe } from "./lieux";
import { ARMO, E, MAI, k01, lieuDe, planDe, type Donnees, type V3 } from "./histoire";

const S = ECLAIRAGES.soir, N = ECLAIRAGES.interieurNuit, I = ECLAIRAGES.interieur, NU = ECLAIRAGES.nuit;
const SENS: Partial<Record<string, V3>> = { question: [0.75, 0.5, 0.5], facteur: [-0.4, 0.5, 0.75], signal: [0.7, 0.5, 0.55], boulanger: [-0.75, 0.5, 0.5], passe: [0.7, 0.45, 0.5], clocher: [0.4, 0.5, 0.75], arret: [0.3, 0.5, 0.8] };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), p = planDe(d, T);
  if (ou === "rue") return { ...S, ciel: { ...S.ciel, zen: "#3E7CC8", mil: "#8EB8DC", hor: "#FFDCA0", sol: [0.5, 0.3, -0.7], nuages: 0.45, halo: 0.35, disque: 0 }, envI: 0.46, hemi: ["#FFE4C0", "#B08A62", 0.86], soleil: { dir: SENS[p] ?? [0.5, 0.52, 0.72], c: "#FFCB88", i: 2.45, ombre: 0.7, zone: p === "vide" || p === "course" || p === "clocher" ? 26 : 15 }, appoint: ["#FFE8CC", p === "course" ? 0.03 : 0.26] }; // la course : on frôle la caméra, sa petite lumière brûlerait les manches
  if (ou === "nuit") { const u = T - e.cri3, k = u > 0 ? Math.min(1, u * 8) * (1 - k01(u, 1.9, 2.4)) : 0; return { ...NU, ciel: { ...NU.ciel, zen: "#101C4E", mil: "#2A3E86", hor: "#5A6EB0" }, envI: 0.34, hemi: ["#8298E4", "#3E4470", 0.86], soleil: { dir: [0.42, 0.6, 0.7], c: "#BCCBFF", i: 1.35, ombre: 0.55, zone: 20 }, appoint: ["#C8D4FF", 0.2], lampes: [{ p: [0, MAI.h + 1.2, -1], c: "#FFD48A", i: 46 * k, dd: 14 }, { p: [0, 2.2, 2.2], c: "#FFD9A0", i: 4, dd: 7 }] }; }
  if (ou === "classe" || ou === "studio") return { ...I, envI: 0.42, hemi: ["#FFF2DC", "#C89A72", 0.88], soleil: { dir: [0.35, 0.62, 0.85], c: "#FFE8BE", i: 1.85, ombre: 0.55, zone: 14 }, appoint: ["#FFF2E0", 0.24], lampes: [{ p: ou === "classe" ? [-3.4, 5.4, 3] : [-2.2, 3.4, 1.6], c: "#FFE8C0", i: 9, dd: 10 }, { p: ou === "classe" ? [3.4, 5.4, 3] : [2.4, 3.6, 1.8], c: "#FFE0B0", i: 9, dd: 10 }] };
  if (ou === "chambre") { const inv = p === "raie" || p === "casque"; return { ...N, ciel: { ...N.ciel, nuages: 0.25 }, envI: 0.28, hemi: ["#94AAF4", "#565A92", 0.84], soleil: { dir: inv ? [0.45, 0.55, -0.75] : [0.35, 0.7, 0.75], c: "#C0CEFF", i: 1.05, ombre: 0.5 }, appoint: ["#D4DEFF", 0.24], lampes: [{ p: inv ? [-0.6, 2.7, -2.6] : [-2.7, 2.6, 1.4], c: "#FFD29A", i: 7, dd: 7 }, { p: [ARMO.x, 2.2, 0.9], c: "#9AB4FF", i: 5, dd: 6 }, { p: [-1.3, 2.7, -3.0], c: "#C8D4FF", i: p === "miroir" ? 7 : 2, dd: 5 }] }; }
  // dans l'armoire : un rai de lune par la fente ; Gaston sort du noir quand les manteaux s'écartent
  const g = p === "dedans" ? k01(T, e.ecarte + 0.02, e.ecarte + 0.4) : 1; return { ...N, envI: 0.16 + 0.05 * g, hemi: ["#7A90E4", "#3E3A66", 0.5 + 0.18 * g], soleil: { dir: [-0.35, 0.6, 0.9], c: "#B8C8FF", i: 0.8, ombre: 0.5, zone: 8 }, appoint: ["#C8D6FF", 0.2], lampes: [{ p: [-0.5, 2.5, 2.4], c: "#A8BEFF", i: 6.5, dd: 6 }, { p: [1.0, 2.5, 1.3], c: "#FFDCA8", i: 7 * g, dd: 5 }, { p: [-1.2, 0.8, 1.9], c: "#8AA0FF", i: 2.5, dd: 4 }] };
}
export const DEF: DefMonde<Donnees> = { acteurs, lieu: lieuDe, fixe: (ou) => fixe(ou), mobile, lumiere, effets };
