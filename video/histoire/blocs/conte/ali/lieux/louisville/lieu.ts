/**
 * Lieu « louisville » : l'enfance (1942-1960), New York, le défilé, le restaurant, puis le centre (2005), l'adieu et le cortège (juin 2016), la petite salle.
 * Acteurs : `gens.ts` ; décors : `decor-rue.ts`, `decor-salle.ts`, `decor-enfance.ts`, `decor-ville.ts` ; le vélo rouge : `velo.ts`. PUR.
 */
import { feuilles, gouttes, impacts, neige, pluie, porte, poussiere, rai, repere, table, vapeur, eclats } from "../../../atelier/decors";
import { fondre, liste, pq } from "../../../atelier/dessin";
import type { LieuAtelier } from "../../../atelier/longue";
import { personnage } from "../../../atelier/persos";
import { ECLAIRAGES, type Eclairage } from "../../../atelier/Scene";
import { cut, type Donnees } from "../../../atelier/temps";
import { texHalo } from "../../../atelier/toile";
import { alea, fen, mel } from "../../../fleurs/poses";
import { cordes, foule, gantsPendus, impact, photos, point, rampe, tabouret } from "../../commun";
import { passage } from "../../temps";
import { COULOIR, GALA, PUBLIC_GALA, chambre, classe, conseil, couloir, fontaines, gala, poseBulletin, poseDiplome } from "./decor-enfance";
import { LYCEE_X, POTEAU, PORTE_SALLE, SALLE_X, SALLE_Z, TROTTOIR, rue } from "./decor-rue";
import { PLACE_VELO, PORTE, RINGLET, arene, reflet, refletSalle, sac, salle, vitres } from "./decor-salle";
import { PUBLIC_DEFILE, RESTO, TABLES, centre, defile, hall, mosaique, newyork, restaurant } from "./decor-ville";
import { DIPLOME, FRAPPES, M1, M2, M6, X_FOULE, SAC1, SAC2, acteurs, champion, coupsGala, corbillard, marcheNY, poingFin, poingLeve, reve, reveFin, veloRue, voitureDefile, zCorb, zCouloir } from "./gens";
import { PI, bouquet, bx, cy, k01, pq0, pt, sp, tr, tube, voiture, type ListeO, type V3 } from "./outils";
import { texBuee, texOmbre, texPoing } from "./toile";
import { chaine, poseVelo, velo } from "./velo";

/** Nuage de rêve de la classe (plan LOU-29). */
const REVE_X = 3.95;
type Vue = { pos: V3; look: V3; fov: number };
// ------------------------------------------------------------------ Quel décor
export function ou(d: Donnees, T: number): string {
  switch (passage(d, T)) {
    case "naissance": return T < cut(d, 1, 4) ? "rue42" : "chambre";
    case "separation": return T < cut(d, 1, 34) ? "rue" : "fontaines";
    case "velo": return "rue";
    case "policier": return T >= cut(d, 1, 102) && T < cut(d, 1, 113) ? "salle" : "rue";
    case "gants": return "salle";
    case "premier-combat": return "gala";
    case "ecole": return T < cut(d, 1, 186) ? "classe" : T < cut(d, 1, 195) ? "couloir" : T < cut(d, 1, 224) ? "conseil" : "couloir";
    case "new-york-rue": return "newyork";
    case "defile": return "defile";
    case "restaurant": return "restaurant";
    case "centre": return T < cut(d, 6, 145) ? "centre" : "musee";
    case "cortege": return "rue16";
    case "salle-fin": return T < cut(d, 6, 227) ? "rue16" : "salle";
    default: return "salle"; // adieu, question
  }
}
const fixe = (o: string): ListeO => o.startsWith("rue") ? rue(o) : ({ chambre, fontaines, salle, gala, classe, couloir, conseil, newyork, defile, restaurant, centre, musee: hall } as Record<string, (x: string) => ListeO>)[o](o);

/** Kiosque à journaux derrière lequel le petit grandit. */
export const KIOSQUE: V3 = [-0.05, TROTTOIR, -0.62];
/** Ouverture de la porte du bout du couloir 0..1. */
const finCouloir = (d: Donnees, T: number) => (T < cut(d, 1, 224) ? 0 : k01(T, cut(d, 1, 229) - 0.05, cut(d, 1, 229) + 1.0));
/** Allumage de la mosaïque 0..1. */
export const allume = (d: Donnees, T: number) => 0.12 * k01(T, cut(d, 6, 153), cut(d, 6, 153) + 1.2) + 0.9 * k01(T, cut(d, 6, 161) - 0.1, cut(d, 6, 161) + 1.75);
const jet = (d: Donnees, i: number) => cut(d, 6, 197) + 0.28 + 0.12 * ((i * 3) % 5);

// ------------------------------------------------------------------ Objets mobiles
function mobile(d: Donnees, T: number, o: string): ListeO {
  const L = liste(), P = passage(d, T);
  if (o === "rue") {
    if (P === "separation") { // kiosque
      const [x, y, z] = KIOSQUE; bx(L, [x, y + 1.35, z], [1.7, 2.7, 0.8], "#2E6A5A", "bois", undefined, null, undefined, "kiosque"); bx(L, [x, y + 2.86, z], [2.1, 0.3, 1.35], "#24544A", "bois", undefined, null, undefined, false); for (let i = 0; i < 9; i++) bx(L, [x - 0.98 + i * 0.245, y + 2.55, z + 0.78], [0.245, 0.34, 0.06], i % 2 ? "#F2EAD6" : "#C8443A", "tissu", [0.35, 0, 0], null, undefined, false);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { bx(L, [x - 0.6 + i * 0.4, y + 0.75 + k * 0.6, z + 0.42], [0.33, 0.46, 0.02], ["#F4EEDC", "#EDE2C4", "#F2EEE4"][(i + k) % 3], "papier", [-0.08, 0, 0], null, undefined, false); bx(L, [x - 0.6 + i * 0.4, y + 0.86 + k * 0.6, z + 0.437], [0.24, 0.14, 0.01], ["#4A6A8A", "#A8443A", "#6A7A4A", "#C8923A"][(i * 2 + k) % 4], "papier", [-0.08, 0, 0], null, undefined, false); for (let r = 0; r < 3; r++) bx(L, [x - 0.6 + i * 0.4, y + 0.72 - r * 0.045 + k * 0.6, z + 0.442], [0.24, 0.015, 0.01], "#8A8478", "papier", [-0.08, 0, 0], null, undefined, false); }
    }
    const V = veloRue(d, T); if (V) velo(L, V.M, { roue: V.roue, ped: V.ped, guidon: V.guidon, vent: V.vent, T });
    if (P === "velo" && T >= cut(d, 1, 62)) { chaine(L, POTEAU, k01(T, M1(d, 65) - 0.06, M1(d, 65) + 0.4), 0.24); }
    // battant de la petite salle : fermé, puis poussé par Joe
    const a = P === "policier" ? k01(T, cut(d, 1, 131) - 0.12, cut(d, 1, 131) + 0.75) : 0;
    porte(L, [PORTE_SALLE.x + PORTE_SALLE.l / 2 - 0.03, TROTTOIR, SALLE_Z + 0.08], PI, 1.5 * a, { l: PORTE_SALLE.l - 0.06, h: PORTE_SALLE.h, c: "#7A2A24" });
  }
  if (o === "rue42" || o === "rue16") porte(L, [PORTE_SALLE.x + PORTE_SALLE.l / 2 - 0.03, TROTTOIR, SALLE_Z + 0.08], PI, o === "rue16" ? 0.5 * k01(T, cut(d, 6, 225) + 0.2, cut(d, 6, 227)) : 0, { l: PORTE_SALLE.l - 0.06, h: PORTE_SALLE.h, c: "#7A2A24" });
  if (o === "rue16") voiture(L, repere([corbillard(d, T), 0, zCorb], PI / 2), { c: "#1E2026", corbillard: true, moderne: true, vitres: "#4A5058", phares: 0.8, roue: corbillard(d, T) / 0.52 });
  if (o === "salle") {
    const fin = P === "salle-fin" || P === "question", ent = P === "policier";
    sol(L, 8.7, 2.55); // palier dehors
    const a = fin ? mel(0.05, 1.45, k01(T, cut(d, 6, 227) - 0.35, cut(d, 6, 227) + 0.45)) : 0;
    porte(L, [PORTE.x, 0, PORTE.z0 + 0.02], -PI / 2, a, { l: PORTE.z1 - PORTE.z0 - 0.06, h: PORTE.h, c: "#7A2A24" });
    const q = FRAPPES(T, 0, 0.5), t1 = q.u * 0.5; // le sac recule sous le poing puis revient
    sac(L, SAC1, ent ? 0.03 * Math.sin(T * 5) : 0.01 * Math.sin(T * 1.1), ent ? -0.09 * Math.exp(-Math.max(0, t1 - 0.12) * 5) * k01(t1, 0.08, 0.16) - 0.02 * Math.sin(T * 6) : 0.008 * Math.sin(T * 0.9)); sac(L, SAC2, 0.02 * Math.sin(T * 1.6), 0.02 * Math.cos(T * 1.3), "#5A4634", 1.5);
    cordes(L, RINGLET.c, T, { r: RINGLET.r, h: RINGLET.h });
    if (P === "adieu") { gantsPendus(L, [0.88, 2.42, -0.06], 0.05 * Math.sin(T * 1.35), "#A82028", 1.05); tabouret(L, [2.1, RINGLET.h, -2.5], 0.6); }
    if (fin) velo(L, poseVelo(PLACE_VELO, 0.04, 0.17), { roue: 0.3, ped: 0.9, guidon: 0.32, vent: 0.12 + 0.08 * Math.sin(T * 0.8), T });
  }
  if (o === "gala") cordes(L, [0, 0, 0], T, { r: GALA.r, h: GALA.h });
  if (o === "conseil") { poseBulletin(L, [0.12, 1.205, 0.12], 0.05); const D = DIPLOME(d, T); poseDiplome(L, [D.x, 1.212, D.z], D.r); }
  if (o === "couloir") {
    const a = 1.75 * finCouloir(d, T), z = COULOIR.z0 + 0.25; porte(L, [-1.85, 0, z], 0, a, { l: 1.84, h: 3.95, c: "#8A5A34", vitre: true }); porte(L, [1.85, 0, z], PI, -a, { l: 1.84, h: 3.95, c: "#8A5A34", vitre: true });
    bx(L, [0, -0.35, z - 60], [140, 0.5, 119], "#C8A85A", "herbe", undefined, null, undefined, "sol"); bx(L, [0, -0.08, z - 4], [7, 0.16, 8], "#D8C8A4", "pierre", undefined, null, undefined, "sol");
  }
  if (o === "newyork") {
    const u = T - cut(d, 2, 180), Q: Array<[number, number, number, number, Parameters<typeof voiture>[2]]> = [[-4.0, 14, -5.2, PI, { c: "#F2B62C", taxi: true }], [-4.0, 32, -5.2, PI, { c: "#4A6A5A", toit: "#EDE6D4" }], [-4.0, -8, -5.2, PI, { c: "#F2B62C", taxi: true }], [-0.9, -44, 6.4, 0, { c: "#F2B62C", taxi: true, phares: 0.6 }], [-0.9, -24, 6.4, 0, { c: "#8A2E34", phares: 0.4 }], [-0.9, -66, 6.4, 0, { c: "#F2B62C", taxi: true, phares: 0.6 }]];
    for (const [x, z, v, r, s] of Q) voiture(L, repere([x + 0.9, 0, z + v * u], r), { ...s, roue: Math.abs(v * u) / 0.52, solide: false });
  }
  if (o === "defile") { const v = voitureDefile(d, T); voiture(L, repere(v), { c: "#F2EEE2", decap: true, toit: "#B8323A", roue: v[2] / 0.52 }); const M = repere(v); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) sp(L, pt(M, [s * 1.36, 1.2 + 0.05 * (i % 2), -2.9 + i * 0.66]), [0.22, 0.2, 0.22], ["#D8283A", "#FFFFFF", "#F2C23C"][i % 3], "tissu"); }
  if (o === "restaurant") {
    const a = cut(d, 2, 202), k = k01(T, a - 0.7, a - 0.1) * (1 - k01(T, a + 1.9, a + 2.6)); porte(L, [RESTO.porte.x0 + RESTO.porte.l - 0.03, 0, RESTO.zv], PI, 1.8 * k, { l: RESTO.porte.l - 0.06, h: 3.5, c: "#2E4A44", vitre: true });
    bx(L, [-1.9, 2.6, RESTO.zv], [7.4, 2.9, 0.03], "#C8DCE4", "verre", undefined, null, undefined, "vitrine"); for (const x of [-3.75, -0.05]) bx(L, [x, 2.6, RESTO.zv], [0.1, 2.9, 0.16], "#2E4A44", "bois", undefined, null, undefined, false);
  }
  if (o === "centre") { const k = k01(T, cut(d, 6, 138) + 0.25, cut(d, 6, 138) + 1.5); for (const s of [-1, 1]) { const x = 2.0 + s * (0.98 + 1.8 * k); bx(L, [x, 2.1, -1.8], [1.9, 4.2, 0.06], "#CFE6EE", "verre", undefined, null, undefined, "porte vitree"); for (const e of [-0.92, 0.92]) bx(L, [x + e, 2.1, -1.8], [0.09, 4.2, 0.1], "#E8ECF0", "metal", undefined, null, undefined, false); bx(L, [x, 2.1, -1.74], [1.8, 0.12, 0.05], "#B87A4A", "metal", undefined, null, undefined, false); } }
  return L;
}
const sol = (L: ListeO, x: number, z: number) => bx(L, [x, -0.15, z], [4.2, 0.3, 4.2], "#A89A88", "pierre", undefined, null, undefined, "sol");

// ------------------------------------------------------------------ Effets
const ROSES = ["#D8283A", "#F6EEE4", "#F2B8C8", "#E8485A"], FETE = ["#C8323A", "#F6F2E6", "#2E5AA8", "#F2C23C"];
const halo = (L: ListeO, p: V3, s: [number, number], op: number, cam: Vue, br = 0.9) => { if (op > 0.02) L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [s[0], s[1], 1]), tex: texHalo(), alpha: true, additif: true, opac: Math.round(op * 20) / 20, brut: br }); };
/** La foule du cortège, devant le lieu montré par le plan. */
function fouleCortege(L: ListeO, d: Donnees, T: number): void {
  const c = (k: number) => cut(d, 6, k), x0 = T >= c(218) ? SALLE_X - 3 : T >= c(215) ? LYCEE_X : 0, serre = T >= c(197) && T < c(207), haute = T >= c(186) && T < c(197);
  const n = haute ? 62 : 44, r = haute ? 4 : 3;
  if (T < c(225)) foule(L, T, { c: [x0, TROTTOIR, serre ? -1.75 : -0.55], ry: 0, rangs: serre ? 2 : T >= c(218) ? 1 : r - 1, parRang: n, marche: 0, energie: 0.55, g: 30, nuit: 0.1, pas: 0.92 });
  foule(L, T, { c: [x0, TROTTOIR, 10.6], ry: PI, rangs: r, parRang: n, marche: 0, energie: 0.55, g: 730, nuit: 0.1, pas: 0.92 });
}
function rose(L: ListeO, p: V3, r: V3, c: string, e = 1): void { const M = tr(null, p, r, e); tube(L, pt(M, [0, -0.28, 0]), pt(M, [0, 0.0, 0]), 0.022 * e, "#3E7A3A"); bx(L, [0.05, -0.12, 0], [0.1, 0.02, 0.05], "#4E8E3E", "mat", [0, 0, 0.5], M, undefined, false); sp(L, [0, 0.03, 0], [0.14, 0.13, 0.14], c, "tissu", undefined, M); sp(L, [0, 0.07, 0], [0.09, 0.08, 0.09], c, "tissu", undefined, M); }

function effets(d: Donnees, T: number, cam0: { pos: V3; look: V3; fov: number }, o: string): ListeO {
  const L = liste(), cam = cam0 as Vue, P = passage(d, T);
  switch (o) {
    case "rue42": neige(L, T, { c: [cam.look[0] * 0.6 + cam.pos[0] * 0.4, 4.5, (cam.pos[2] + cam.look[2]) / 2 + 1], s: [24, 10, 18] }, 300, 1.0); vapeur(L, [2.2, 8.0, -12.9], T, cam.pos, { n: 7, h: 4.2, r: 1.3, force: 0.55, vite: 0.16 }); { const a = acteurs(d, T)[0], h = pt(a.sq.tete, [0, 0.25, 0.75]); vapeur(L, h, T, cam.pos, { n: 3, h: 0.5, r: 0.35, force: 0.35, vite: 0.6 }); } break;
    case "chambre": {
      poussiere(L, T, { c: [0, 2.2, 0.2], s: [7, 3.6, 5] }, 60, "#FFE6BC", 1.05); rai(L, [-2.9, 3.6, -3.4], [-0.6, 0.2, 0.6], 1.2, cam.pos, 0.2);
      if (T >= cut(d, 1, 18)) { // l'ombre du petit poing devient celle d'un champion
        const a = cut(d, 1, 18), k = k01(T, M1(d, 20) - 0.1, M1(d, 23)), h = poingLeve(d, T), e = mel(1, 1.35, k01(T, a, a + 3)), y = 2.15 + 0.12 * h, x = 1.55, z = -3.6;
        if (k < 0.98) pq(L, [x, y + 0.12 * Math.sin(T * 5) * (1 - k), z], [1.9 * e, 2.4 * e], texPoing(), { alpha: true, opac: Math.round((1 - k) * 12) / 20, brut: 1 });
        if (k > 0.03) pq(L, [x, 2.55, z + 0.01], [mel(1.6, 2.75, k), mel(2.0, 3.44, k)], texOmbre(), { alpha: true, opac: Math.round(k * 13) / 20, brut: 1 });
      }
      break;
    }
    case "rue": {
      feuilles(L, T, { c: [cam.look[0], 3, 0], s: [16, 6, 8] }, 7, ["#8AAA4A", "#A8B85A", "#D8C06A"], 0.5); poussiere(L, T, { c: [cam.look[0], 2, (cam.pos[2] + cam.look[2]) / 2], s: [9, 4, 6] }, 46, "#FFF2CC", 1.05);
      // linge qui bat au vent, à côté de la maison
      { let q: V3 = [4.6, 2.9, -6.2]; for (let i = 1; i <= 8; i++) { const u = i / 8, p: V3 = [4.6 + 3.0 * u, 2.9 - 0.7 * u * (1 - u), -6.2 - 0.5 * u]; tube(L, q, p, 0.025, "#F2EEE4"); q = p; } for (const x of [4.6, 7.6]) tube(L, [x, 0, x > 5 ? -6.7 : -6.2], [x, 3.0, x > 5 ? -6.7 : -6.2], 0.09, "#8A6A4A", "bois"); ([["#FFFFFF", 0.8, 1.0], ["#9AC0E0", 0.55, 0.7], ["#F2D8A0", 0.6, 0.8], ["#E89A8A", 0.5, 0.62]] as Array<[string, number, number]>).forEach(([c, l, h], i) => { const x = 5.05 + i * 0.72, w = 0.16 + 0.16 * Math.sin(T * 2.4 + i * 1.3); for (let k = 0; k < 4; k++) bx(L, [x, 2.68 - (k + 0.5) * (h / 4), -6.3 - i * 0.12 + w * ((k + 0.5) / 4) ** 1.4], [l, h / 4 + 0.01, 0.03], c, "tissu", [-w * 0.6, 0, 0], null, undefined, false); }); }
      if (P === "velo" && T >= cut(d, 1, 62)) { // la trace vide, puis le cornet qui tombe
        for (const x of [5.05, 6.45]) bx(L, [x, TROTTOIR + 0.006, -0.36], [0.62, 0.008, 0.07], "#8A8070", "mat", undefined, null, undefined, false);
        const t0 = M1(d, 69) + 0.02;
        if (T >= cut(d, 1, 68)) { const A = acteurs(d, Math.min(T, t0)).find((a) => a.id === "ali")!, m = pt(A.sq.coudeD, [0, -0.6, 0.1]), u = Math.max(0, T - t0), y = Math.max(TROTTOIR + 0.12, m[1] - 7 * u * u), sl = y <= TROTTOIR + 0.13 ? 1 : Math.min(1, u * 2.2), M = tr(null, [m[0] + 0.12 * Math.min(u, 0.45), y, m[2] + 0.5 * Math.min(u, 0.45)], [sl * 1.45, 0.4, 0]); for (let i = 0; i < 4; i++) bx(L, [-0.105 + i * 0.07, 0, 0], [0.07, 0.36, 0.26], i % 2 ? "#F6F0E0" : "#D8342E", "papier", undefined, M, undefined, false); if (u < 0.42) for (let i = 0; i < 12; i++) sp(L, [-0.1 + 0.07 * (i % 4), 0.2 + 0.03 * (i % 3), -0.08 + 0.08 * (i % 3)], [0.09, 0.09, 0.09], "#FFF2C8", "laine", undefined, M); if (u > 0.36) eclats(L, T, t0 + 0.36, [m[0], TROTTOIR + 0.3, m[2] + 0.25], { n: 26, v: 1.5, dir: [0, 1.2, 0.3], c: ["#FFF2C8", "#FFE8A8"], k: "laine", e: 0.1, sol: TROTTOIR, plat: false }); }
      }
      if (P === "policier" && T >= cut(d, 1, 131)) { const k = k01(T, cut(d, 1, 131), cut(d, 1, 131) + 0.7); halo(L, [PORTE_SALLE.x - 0.1, 2.0, SALLE_Z + 0.5], [4.6, 6], 0.55 * k, cam); rai(L, [PORTE_SALLE.x, 2.6, SALLE_Z], [PORTE_SALLE.x - 0.3, 0.2, -1.2], 1.6, cam.pos, 0.4 * k); poussiere(L, T, { c: [PORTE_SALLE.x, 1.8, -2.6], s: [2.4, 3.2, 3] }, 70, "#FFE0A0", 1.6 * k); }
      break;
    }
    case "fontaines": {
      gouttes(L, T, Math.floor(T / 0.9) * 0.9, [2.8, 1.92, -2.55], { n: 4, v: 0.3, dir: [0, -0.2, 0.2], e: 0.08, sol: 1.36, duree: 0.3 }); // le tuyau goutte
      for (let i = 0; i < 9; i++) { const u = i / 8, w = 0.02 * Math.sin(T * 14 + i); sp(L, [-2.54 - 0.3 * u, 2.1 + 0.42 * u - 0.72 * u * u + w * 0.3, -2.33 + 0.08 * u], [0.06, 0.07, 0.06], "#DDF2FC", "lisse"); } // le jet clair
      poussiere(L, T, { c: [0, 2.6, 1.2], s: [12, 4.5, 5] }, 50, "#FFF2CC", 1.0); feuilles(L, T, { c: [-4, 3, 0.5], s: [9, 6, 4] }, 5, ["#8AAA4A", "#C8B85A"], 0.5);
      break;
    }
    case "salle": effetsSalle(L, d, T, cam, P); break;
    case "gala": {
      const g = M1(d, 175), joie = k01(T, g - 0.05, g + 0.3);
      for (const p of PUBLIC_GALA) if (p.c[2] < 5 || cam.pos[2] < 6.4) foule(L, T, { ...p, energie: Math.min(1, (p.energie ?? 0.4) + 0.6 * joie + 0.25 * fen(T, M1(d, 157), M1(d, 158), M1(d, 163), M1(d, 164))) });
      rampe(L, [0, 0, 0], 7.0, 0.6, 2.6); photos(L, T, { c: [0, 2, -7], s: [16, 2, 2] }, 2);
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) rai(L, [-1.6 + i * 3.2, 6.7, s * 2.1], [-0.8 + i * 1.6, 0.8, s * 0.6], 1.5, cam.pos, 0.09); vapeur(L, [0, 3.6, -4], T, cam.pos, { n: 6, h: 2.6, r: 3.2, force: 0.12, vite: 0.05 });
      const A = acteurs(d, T); for (const c of coupsGala(d)) if (!c.rate && T >= c.t && T < c.t + 0.8) { const G = acteurs(d, c.t).find((a) => a.id === c.de); if (G) impact(L, T, c.t, point(G, c.cote === "g" ? "gantG" : "gantD"), G.ry, 0.8 * (c.force ?? 0.8)); } void A;
      if (T > g) { eclats(L, T, g, [-1.3, 4.6, -0.4], { n: 150, v: 5, dir: [0.1, 0.7, 0.35], c: FETE, k: "papier", e: 0.17, sol: GALA.h, temps: 0.42 }); }
      break;
    }
    case "classe": { poussiere(L, T, { c: [2.6, 2.4, 0.8], s: [6, 3.4, 6] }, 80, "#FFF0C8", 1.15); for (const z of [-0.8, 4.2]) rai(L, [5.7, 3.8, z], [1.6, 0.2, z - 0.6], 1.6, cam.pos, z < 0 ? 0.03 : 0.16); // celui de devant croise la caméra : à peine visible, sinon il voile les visages
      const k = k01(T, cut(d, 1, 182) - 0.02, cut(d, 1, 182) + 0.22), y = 2.86 + 0.04 * Math.sin(T * 3), E = 0.72; // le nuage de rêve, derrière lui : une paire de gants
      if (k > 0.02) { for (const [x, dy, e] of [[-0.75, -0.05, 0.8], [-0.3, 0.3, 1.0], [0.3, 0.32, 1.05], [0.8, 0.0, 0.85], [0.35, -0.35, 0.8], [-0.3, -0.35, 0.8], [0, 0, 1.2]]) sp(L, [REVE_X + x * k * E, y + dy * k * E, 2.7], [e * k * E, e * 0.86 * k * E, 0.5 * k], "#FFFFFF", "lum", undefined, null, 1.0); for (const [x, dy, e] of [[-0.25, -0.95, 0.26], [-0.4, -1.25, 0.16]]) sp(L, [REVE_X + x * E, y + dy * E, 2.3], [e * k * E, e * k * E, e * k * E], "#FFFFFF", "lum", undefined, null, 1.0); gantsPendus(L, [REVE_X, y + 0.42, 2.32], 0.12 * Math.sin(T * 5), "#D8222C", 0.62 * k); }
      break; }
    case "couloir": {
      const z = zCouloir(d, T), k = finCouloir(d, T); poussiere(L, T, { c: [0, 2.4, k > 0 ? -20 : z + 1], s: [5, 4, 14] }, 70, k > 0.1 ? "#FFE0A0" : "#FFF0D0", k > 0.1 ? 1.7 : 1.0);
      if (k > 0.02) { halo(L, [0, 2.3, COULOIR.z0 - 0.5], [10, 9], 0.75 * k, cam); halo(L, [0, 2.2, COULOIR.z0 + 2], [5, 6], 0.5 * k, cam); for (const x of [-1.1, 0, 1.1]) rai(L, [x, 3.6, COULOIR.z0], [x * 1.6, 0.05, COULOIR.z0 + 9], 1.8, cam.pos, 0.35 * k); // la lumière avance sur le sol depuis la porte qui s'ouvre (jamais plus sombre que le carrelage)
        for (let i = 0; i < 9; i++) { const u = Math.min(1, Math.max(0, k * 9.4 - i)); if (u > 0.02) bx(L, [0, 0.012 + i * 0.0005, COULOIR.z0 + 0.2 + i * 1.6 + 0.8 * u], [3.4 + 0.1 * i, 0.004, 1.6 * u], "#FFE2AC", "lum", undefined, null, 1.12 - 0.034 * i, false); } }
      break;
    }
    case "conseil": poussiere(L, T, { c: [-2, 2.4, 0.3], s: [7, 3, 5] }, 60, "#FFE8BC", 1.1); rai(L, [-5.9, 3.8, 0.1], [-1.6, 0.4, 0.5], 1.7, cam.pos, 0.28); vapeur(L, [1.0, 1.4, -0.62], T, cam.pos, { n: 3, h: 0.5, r: 0.16, force: 0.3 }); break;
    case "newyork": { const m = marcheNY(d, T).p; vapeur(L, [1.6, 0.1, -3.4], T, cam.pos, { n: 9, h: 5, r: 1.5, force: 0.4, vite: 0.22 }); vapeur(L, [-2.6, 0.1, m[2] - 12], T, cam.pos, { n: 7, h: 4, r: 1.3, force: 0.35, vite: 0.2 }); poussiere(L, T, { c: [m[0], 2.6, m[2] + 1], s: [6, 4, 7] }, 50, "#FFE2A8", 1.2); for (let i = 0; i < 6; i++) { const u = (T * 0.09 + i * 0.17) % 1, x = -30 + 60 * u, y = 24 + 3 * Math.sin(i * 2 + T), z = -34 - i * 3, w = Math.sin(T * 9 + i) * 0.5; for (const s of [-1, 1]) bx(L, [x + s * 0.3, y + 0.12 * Math.abs(w), z], [0.6, 0.05, 0.22], "#3A3438", "mat", [0, 0, s * w], null, undefined, false); } break; }
    case "defile": {
      const v = voitureDefile(d, T); for (const p of PUBLIC_DEFILE) foule(L, T, p);
      feuilles(L, T, { c: [0, 5, v[2] + 1], s: [15, 11, 18] }, 260, FETE, 1.5); for (let i = 0; i < 16; i++) { const u = (T * 0.33 + alea(i)) % 1, s = i % 2 ? 1 : -1; let q: V3 | null = null; for (let k = 0; k < 9; k++) { const a = k * 0.8 + T * 5 + i, p: V3 = [s * (8 - 7 * u) + 0.14 * Math.cos(a) - s * k * 0.16, 9.5 - 8.5 * u * u - k * 0.05 + 0.14 * Math.sin(a), v[2] - 7 + alea(i * 7) * 15]; if (q) tube(L, q, p, 0.05, FETE[i % 4], "papier"); q = p; } }
      photos(L, T, { c: [0, 2.2, v[2] + 3], s: [14, 1, 10] }, 3); break;
    }
    case "restaurant": {
      const dehors = T >= cut(d, 2, 232), nuit = T >= cut(d, 2, 224);
      for (const t0 of TABLES) vapeur(L, [t0.p[0] + 0.3, 1.25, t0.p[2]], T, cam.pos, { n: 3, h: 0.7, r: 0.24, force: 0.25 });
      poussiere(L, T, { c: [0.5, 2.6, 1], s: [9, 3.4, 6] }, 40, "#FFDCA0", 1.0);
      for (const [x, z] of [[-3.6, 0.3], [0.9, 1.5], [4.6, -0.9]]) halo(L, [x, 3.55, z], [1.7, 1.7], 0.3, cam);
      if (nuit) { pluie(L, T, { c: [0, 3.6, 8.6], s: [20, 8, 5.6] }, dehors ? 340 : 160, "#CFE4FF", 0.1, 12); impacts(L, T, { c: [-1, 0.01, 7.6], s: [13, 0, 4] }, 40); }
      if (dehors) { pq(L, [-1.9, 2.6, RESTO.zv + 0.05], [7.3, 2.85], texBuee(), { alpha: true, brut: 0.8, opac: 0.95 }); bx(L, [-1, 0.006, 7.4], [16, 0.006, 4.4], "#8A98B0", "verre", undefined, null, undefined, false); }
      break;
    }
    case "centre": { for (let i = 0; i < 9; i++) { const u = T * 1.6 + i * 1.1, x = -16 + ((T * 2.4 + i * 3.1) % 34), y = 13 + 1.6 * Math.sin(i * 2.1 + T * 0.5), z = -9 - 2 * (i % 3), w = 0.7 * Math.sin(u * 6); for (const s of [-1, 1]) bx(L, [x, y + 0.14 * Math.abs(w), z + s * 0.3], [0.22, 0.05, 0.6], "#F6F2EA", "mat", [s * w, 0, 0], null, undefined, false); bx(L, [x, y, z], [0.5, 0.12, 0.14], "#F6F2EA", "mat", undefined, null, undefined, false); } feuilles(L, T, { c: [2, 3.6, 4], s: [18, 7, 9] }, 10, ["#8ABA5A", "#C8D88A"], 0.6); halo(L, [2, 2.4, -1.4], [7, 6.4], 0.4 * k01(T, cut(d, 6, 138) + 0.3, cut(d, 6, 138) + 1.6), cam); break; }
    case "musee": { const k = allume(d, T); mosaique(L, T, k); poussiere(L, T, { c: [0, 3, 0], s: [14, 5, 12] }, 60, "#FFE6B0", 1.2); if (k > 0.3) { halo(L, [0, 5.6, -7], [16, 14], 0.5 * k01(k, 0.3, 1), cam); for (let i = 0; i < 60; i++) { const u = (T * (0.25 + 0.2 * alea(i)) + alea(i * 3)) % 1, e = 0.05 * (1 - u) * k; sp(L, [-6 + 12 * alea(i * 5) + 0.4 * Math.sin(T + i), 0.8 + 9 * u, -7 + 2.4 * alea(i * 7)], [e, e, e], "#FFD070", "lum", undefined, null, 2.2); } } break; }
    case "rue16": effetsCortege(L, d, T, cam); break;
  }
  return L;
}
function effetsCortege(L: ListeO, d: Donnees, T: number, cam: Vue): void {
  const x = corbillard(d, T), c = (k: number) => cut(d, 6, k), M = repere([x, 0, zCorb], PI / 2);
  fouleCortege(L, d, T);
  // roses posées sur le capot, le toit et la chaussée
  for (let i = 0; i < 34; i++) { const a = alea(i * 3), b = alea(i * 7), toit = i % 3 !== 0, p = toit ? pt(M, [(a - 0.5) * 1.5, 2.46, -3.3 + 4.4 * b]) : pt(M, [(a - 0.5) * 1.2, 1.56, 1.9 + 1.9 * b]); rose(L, p, [PI / 2, a * 6, 0], ROSES[i % 4], 1.15); }
  for (const [z, e] of [[-3.0, 1.4], [-1.2, 1.7], [0.7, 1.4]]) bouquet(L, pt(M, [0, 2.5, z]), e, ROSES[z < -2 ? 0 : z < 0 ? 1 : 2], z);
  for (let i = 0; i < 150; i++) { const q = x - 14 + alea(i * 5) * 34, z = 0.6 + 8.8 * alea(i * 11); if (Math.abs(q - x) < 4.6 && Math.abs(z - zCorb) < 1.5) continue; if (i % 3) bx(L, [q, 0.018, z], [0.17, 0.012, 0.12], ROSES[i % 4], "tissu", [0, i, 0], null, undefined, false); else rose(L, [q, 0.07, z], [PI / 2, i, 0], ROSES[i % 4]); }
  // fleurs lancées des deux trottoirs : arcs lents qui finissent sur la voiture ou devant elle
  const lent = T >= c(197) && T < c(202) ? 0.5 : 0.8, n = T >= c(197) && T < c(202) ? 60 : 44, dur = 1.35 / lent;
  for (let i = 0; i < n; i++) {
    const ph = T / dur + alea(i * 13), u = ph - Math.floor(ph), g = Math.floor(ph) * 31 + i, s = i % 2 ? 1 : -1, x0 = x - 6 + 15 * alea(g * 3), x1 = x0 + (x - x0) * 0.45 + 1.5 * lent, z0 = s > 0 ? 10.3 : -0.4, z1 = zCorb + s * 1.2 * alea(g * 5), y = mel(2.0, 1.9, u) + (3.0 + 1.6 * alea(g * 7)) * 4 * u * (1 - u) * 0.62;
    rose(L, [mel(x0, x1, u), y, mel(z0, z1, u)], [T * 4 * lent + i, i, T * 3 * lent + i * 2], ROSES[g % 4], 1.35);
  }
  if (T >= c(197) && T < c(202)) for (let i = 0; i < 7; i++) { // les fleurs du premier rang partent des mains
    const t0 = jet(d, i), u = (T - t0) / 2.1; if (u < 0 || u > 1) continue; const e = [1, 0.62, 0.97, 1.03, 0.94, 0.7, 1][i], X = X_FOULE(i);
    for (let r = 0; r < 5; r++) rose(L, [X - 0.3 + (r - 2) * 0.16 + (0.5 + 0.35 * (r - 2)) * u, 0.14 + 2.7 * e + (2.2 + 0.25 * r) * u * 1.5 - 4.0 * u * u, 0.4 + 5.2 * u * (0.9 + 0.05 * r)], [u * 6 + r, r * 2, u * 5], ROSES[(i + r) % 4], 1.4);
  }
  feuilles(L, T, { c: [(cam.look[0] + cam.pos[0]) / 2, 4.4, (cam.look[2] + cam.pos[2]) / 2], s: [20, 9, 16] }, 130, ROSES, 0.75);
  poussiere(L, T, { c: [cam.look[0], 2.6, cam.look[2]], s: [10, 5, 7] }, 40, "#FFF2CC", 1.1);
}
/** Le miroir : reflet de la pièce et des gens, ou l'arène du futur champion. */
function effetsSalle(L: ListeO, d: Donnees, T: number, cam: Vue, P: string): void {
  const fin = P === "salle-fin" || P === "question", soir = P === "adieu", k = P === "gants" ? reve(d, T) : P === "question" ? reveFin(d, T) : 0;
  const LU = lumSalle(d, T, P); vitres(L, LU.vitre[0], LU.vitre[1]);
  if (k > 0.02) { arene(L, T, k); personnage(L, P === "question" ? champion(T, [-4.42, 0.8, -6.9], poingFin(d, T)) : champion(T), T); halo(L, [-3.8, 3.4, -9.6], [9, 9], (P === "question" ? 0.18 : 0.26) * k, cam); if (P === "question") for (let i = 0; i < 70; i++) { const u = (T * 0.22 + alea(i)) % 1; bx(L, [-6.6 + 5.6 * alea(i * 3), 5.6 - 5 * u, -9.4 + 2.6 * alea(i * 5)], [0.1, 0.1, 0.02], ["#FFD070", "#FFF2D0", "#F2B040"][i % 3], "lum", [T * 3 + i, i, T * 2], null, 1.3 * k, false); } }
  else { fondre(L, refletSalle("salle")); const R = liste(); for (const a of acteurs(d, T)) personnage(R, a, T); if (fin) velo(R, poseVelo(PLACE_VELO, 0.04, 0.17), { roue: 0.3, ped: 0.9, guidon: 0.32, vent: 0.12, T }, false); vitres(R, LU.vitre[0], LU.vitre[1]); fondre(L, reflet(R)); }
  // rais des hautes fenêtres et poussière
  const f = LU.rai * (P === "question" ? 1 - 0.6 * k : 1); for (const z of [2.9, -1.3]) for (const q of [-0.5, 0.5]) rai(L, [-6.5, 4.2, z + q * 1.2], [-6.5 + LU.portee, 0.1, z + q * 1.4 + 0.5], 1.25, cam.pos, f);
  poussiere(L, T, { c: [-2.8, 2.5, 0.8], s: [8, 4.4, 7] }, fin ? 130 : 90, soir ? "#FFB878" : "#FFE8BC", soir ? 1.2 : 1.4);
  if (P === "gants" && k > 0.02) halo(L, [-3.8, 2.4, -4.7], [5, 5], 0.35 * k, cam);
  if (fin) { const a = k01(T, cut(d, 6, 227) - 0.3, cut(d, 6, 227) + 0.4); bx(L, [13.5, 4, 2.6], [0.2, 12, 16], "#FFE9BE", "lum", undefined, null, 1.35 * a, false); halo(L, [6.7, 2.0, 2.55], [5, 6.4], 0.5 * a, cam); rai(L, [6.6, 3.2, 2.5], [2.6, 0.1, 2.9], 1.5, cam.pos, 0.35 * a); feuilles(L, T, { c: [5.2, 1.8, 2.6], s: [5, 3.6, 2.4] }, 9, ROSES, 0.45); for (let i = 0; i < 14; i++) bx(L, [6.2 - 3.4 * alea(i * 3) ** 1.5, 0.014, 1.7 + 1.9 * alea(i * 7)], [0.17, 0.012, 0.12], ROSES[i % 4], "tissu", [0, i, 0], null, undefined, false); }
}

// ------------------------------------------------------------------ Lumières
const E = ECLAIRAGES;
type LumSalle = { vitre: [string, number]; rai: number; portee: number };
function lumSalle(d: Donnees, T: number, P: string): LumSalle {
  if (P === "adieu") { const k = k01(T, cut(d, 6, 174), cut(d, 6, 178)); return { vitre: ["#FF9A58", mel(1.7, 0.75, k)], rai: mel(0.42, 0.15, k), portee: 7.5 }; }
  if (P === "salle-fin" || P === "question") return { vitre: ["#FFE2A8", 1.8], rai: 0.36, portee: 4.6 };
  return { vitre: ["#FFEFC8", 1.6], rai: 0.15 * (1 - 0.7 * (P === "gants" ? reve(d, T) : 0)), portee: 4.2 };
}
function lumiere(d: Donnees, T: number, o: string): Eclairage {
  const P = passage(d, T);
  switch (o) {
    case "rue42": return { ciel: { ...E.soir.ciel, zen: "#5A78A8", mil: "#A8BCD8", hor: "#F6D8C0", sol: [-0.6, 0.12, -0.6], solC: "#FFD8B0", halo: 0.35, disque: 0, nuages: 0.7 }, envI: 0.5, hemi: ["#C8D8F0", "#B8B8C8", 0.85], soleil: { dir: [-0.55, 0.42, 0.62], c: "#FFD8B4", i: 1.9, ombre: 0.62 }, appoint: ["#FFE8D8", 0.12], lampes: [{ p: [-2.7, 2.4, -5.6], c: "#FFB860", i: 9, dd: 7 }, { p: [2.7, 2.4, -5.6], c: "#FFB860", i: 9, dd: 7 }, { p: [0, 3.4, -5.2], c: "#FFC878", i: 7, dd: 6 }] };
    case "chambre": { const om = T >= cut(d, 1, 18); return { ...E.interieur, envI: 0.3, hemi: ["#FFE8CC", "#8A6A54", om ? 0.5 : 0.62], soleil: { dir: [-0.42, 0.72, 0.62], c: "#FFE2B8", i: om ? 1.15 : 1.5, ombre: 0.72, zone: 9 }, appoint: ["#FFE6CC", 0.16], lampes: [{ p: [-3.5, 2.5, 1.7], c: "#FFB45A", i: 6, dd: 8 }, { p: [1.6, 3.4, om ? -0.6 : 1.6], c: "#FFD8A0", i: om ? 13 : 8, dd: 8 }, { p: [-2.9, 2.8, -2.9], c: "#CFE0FF", i: 7, dd: 6 }] }; }
    case "rue": {
      if (P === "separation") return { ...E.jour, soleil: { dir: [-0.45, 0.72, 0.6], c: "#FFEBC8", i: 2.5, ombre: 0.72 } };
      if (P === "velo") { const nu = T >= cut(d, 1, 68); return { ...E.jour, ciel: { ...E.jour.ciel, hor: "#FBEBCB" }, hemi: nu ? ["#C8D8EE", "#A89A8A", 0.85] : E.jour.hemi, soleil: { dir: [0.5, 0.62, 0.62], c: nu ? "#FFE6CC" : "#FFE8BE", i: nu ? 2.2 : 2.7, ombre: 0.74 } }; }
      const ou1 = k01(T, cut(d, 1, 131), cut(d, 1, 131) + 0.7); return { ...E.soir, ciel: { ...E.soir.ciel, zen: "#5A7AB8", mil: "#C8B0B8", hor: "#FFD8A0", sol: [-0.7, 0.2, 0.5] }, hemi: ["#E8CDC0", "#8A6A5A", 0.8], soleil: { dir: [-0.5, 0.5, 0.66], c: "#FFCE96", i: 2.2, ombre: 0.68 }, appoint: ["#FFE4D0", 0.16], lampes: [{ p: [PORTE_SALLE.x, 2.2, SALLE_Z + 1.2], c: "#FFC468", i: 26 * ou1, dd: 9 }, { p: [SALLE_X + 1.6, 2.4, SALLE_Z + 1.6], c: "#FFC878", i: 7, dd: 6 }] };
    }
    case "fontaines": return { ...E.jour, ciel: { ...E.jour.ciel, nuages: 0.25 }, soleil: { dir: [-0.62, 0.78, 0.42], c: "#FFEFD0", i: 2.7, ombre: 0.8 }, hemi: ["#D8E6F8", "#C8B08A", 0.75], appoint: ["#FFF2E2", 0.14] };
    case "salle": {
      if (P === "adieu") { const k = k01(T, cut(d, 6, 174), cut(d, 6, 178) + 0.2); return { ...E.soir, ciel: { ...E.soir.ciel, zen: "#3A3A6A" }, envI: 0.22, hemi: ["#C88A80", "#4A3440", mel(0.5, 0.3, k)], soleil: { dir: [-0.86, mel(0.5, 0.4, k), 0.12], c: "#FF9A50", i: mel(2.6, 1.0, k), ombre: 0.8, zone: 12 }, appoint: ["#FFC8A0", 0.08], lampes: [{ p: [-4.6, 3.4, 1.8], c: "#FF9A50", i: mel(18, 6, k), dd: 12 }, { p: [4.6, 3.6, 2.6], c: "#7A78C8", i: 9, dd: 11 }] }; }
      if (P === "salle-fin" || P === "question") { const k = P === "question" ? reveFin(d, T) : 0; return { ...E.interieur, ciel: { ...E.interieur.ciel, zen: "#7AA0D0", hor: "#FFE8C0" }, envI: 0.34, hemi: ["#FFE8C8", "#8A6A50", 0.62], soleil: { dir: [-0.66, 0.66, 0.36], c: "#FFD898", i: 2.4, ombre: 0.74, zone: 13 }, appoint: ["#FFEAD0", 0.17], lampes: [{ p: [6.9, 2.6, 2.6], c: "#FFDC9A", i: 18, dd: 9 }, { p: [1.6, 4.4, 4.6], c: "#FFE2B8", i: 13, dd: 10 }, { p: [-3.8, 3.2, -3.4], c: "#FFC870", i: 6 + 12 * k, dd: 9 }, { p: [-4.4, 3.8, 2.2], c: "#FFDDA0", i: 11, dd: 8 }, { p: [-3.8, 6.2, -6.4], c: "#FFE8C0", i: 26 * k, dd: 14 }, { p: [-6.4, 4.4, -10.4], c: "#FFB850", i: 30 * k, dd: 12 }] }; }
      const r = P === "gants" ? reve(d, T) : 0; return { ...E.interieur, envI: 0.32, hemi: ["#FFEAD0", "#7A5E48", mel(0.62, 0.3, r)], soleil: { dir: [-0.66, 0.68, 0.32], c: "#FFE2AE", i: mel(2.2, 0.7, r), ombre: 0.74, zone: 13 }, appoint: ["#FFEBD6", mel(0.17, 0.08, r)], lampes: [{ p: [1.4, 4.5, 3.4], c: "#FFE0B0", i: mel(14, 3, r), dd: 11 }, { p: [3.4, 4.2, -1.0], c: "#FFDCA8", i: mel(10, 2, r), dd: 9 }, { p: [-3.8, 3.0, -3.6], c: "#FFD080", i: 5 + 12 * r, dd: 8 }, { p: [-3.8, 6.2, -6.4], c: "#FFF0D4", i: 30 * r, dd: 14 }, { p: [-6.6, 4.4, -10.4], c: "#6A9AFF", i: 40 * r, dd: 12 }] };
    }
    case "gala": { const j = k01(T, M1(d, 175), M1(d, 175) + 0.3); return { ...E.interieurNuit, ciel: { ...E.interieurNuit.ciel, zen: "#140C10", mil: "#1E1218", hor: "#2A1A1E", nuit: 0, nuages: 0 }, envI: 0.24, hemi: ["#F0C8A0", "#4A2E2A", 0.45], soleil: { dir: [0.18, 1, 0.42], c: "#FFEACB", i: 1.75, ombre: 0.76, zone: 9 }, appoint: ["#FFE2C8", 0.12], lampes: [{ p: [0, 6.4, 0.6], c: "#FFE6BE", i: 24 + 14 * j, dd: 14 }, { p: [-7.5, 4.4, -5.5], c: "#C84A4A", i: 26, dd: 13 }, { p: [7.5, 4.4, -5.5], c: "#5A7AD8", i: 26, dd: 13 }, { p: [0, 3.4, 7.8], c: "#FFD8A8", i: 13, dd: 8 }, { p: [0, 6.8, -7.6], c: "#FFD8A0", i: 22, dd: 8 }] }; }
    case "classe": return { ...E.interieur, envI: 0.36, hemi: ["#FFF2DC", "#A88A6A", 0.72], soleil: { dir: [0.78, 0.62, 0.12], c: "#FFEBC0", i: 2.5, ombre: 0.72, zone: 12 }, appoint: ["#FFF2E4", 0.2], lampes: [{ p: [-1, 4.4, 3], c: "#FFF0D8", i: 12, dd: 11 }, { p: [4.6, 3.4, 1.6], c: "#FFF0CC", i: 7, dd: 6 }] };
    case "couloir": {
      const z = T < cut(d, 1, 195) ? zCouloir(d, T) : T < cut(d, 1, 229) ? -9.5 - 2.5 * (T - cut(d, 1, 224)) : -22, k = finCouloir(d, T);
      return { ciel: { ...E.soir.ciel, zen: "#5A8AC8", mil: "#F2C890", hor: "#FFE0A0", sol: [0, 0.13, -1], solC: "#FFD27A", halo: 0.6, disque: 1, nuages: 0.35, nuit: 0 }, envI: 0.34, hemi: ["#FFEFD6", "#A89070", mel(0.75, 0.42, k)], soleil: { dir: [0.1, 0.22, -1], c: "#FFC870", i: 2.4 * k, ombre: 0.7, zone: 16 }, appoint: ["#FFEEDC", mel(0.2, 0.05, k)], lampes: [{ p: [0, 4.2, z + 3.2], c: "#FFEBC8", i: mel(18, 5, k), dd: 11 }, { p: [0, 4.2, z - 3.6], c: "#FFEBC8", i: mel(16, 6, k), dd: 11 }, { p: [-1.4, 3.4, z + 8], c: "#FFE2B8", i: 12 * (1 - k), dd: 10 }, { p: [0, 4.2, z - 10], c: "#FFEBC8", i: 14 * (1 - k), dd: 11 }, { p: [0, 2.6, COULOIR.z0 + 1.2], c: "#FFC868", i: 30 * k, dd: 16 }] };
    }
    case "conseil": return { ...E.interieur, envI: 0.32, hemi: ["#FFEBD0", "#7A5A44", 0.62], soleil: { dir: [-0.74, 0.62, 0.32], c: "#FFDDA4", i: 2.0, ombre: 0.74, zone: 10 }, appoint: ["#FFEAD4", 0.18], lampes: [{ p: [0.4, 4.3, 2.2], c: "#FFE0B0", i: 15, dd: 10 }, { p: [3.95, 3.6, -6.0], c: "#FFF2D8", i: 14, dd: 7 }, { p: [-4.4, 3.4, 1.4], c: "#FFD89A", i: 9, dd: 7 }] };
    case "newyork": return { ...E.soir, ciel: { ...E.soir.ciel, zen: "#5A86C4", mil: "#E8C8A8", hor: "#FFDCA0", sol: [0.1, 0.16, -1], solC: "#FFC880", halo: 0.5, disque: 0 }, envI: 0.48, hemi: ["#E8D8D8", "#8A7468", 0.85], soleil: { dir: [0.14, 0.5, 0.86], c: "#FFD296", i: 2.3, ombre: 0.66, zone: 26 }, appoint: ["#FFEAD4", 0.18], lampes: [{ p: [-11.4, 2.6, marcheNY(d, T).p[2] + 1], c: "#FFC878", i: 12, dd: 8 }] };
    case "defile": return { ...E.jour, soleil: { dir: [0.25, 0.8, 0.55], c: "#FFF0D0", i: 2.6, ombre: 0.7, zone: 22 } };
    case "restaurant": { const de = T >= cut(d, 2, 232), nu = T >= cut(d, 2, 224); return { ...E.nuit, ciel: { ...E.nuit.ciel, zen: "#1E2A4A", mil: "#3A4A70", hor: "#6A7490", nuit: 0, nuages: 0.8 }, envI: 0.26, hemi: de ? ["#7A92C8", "#3A3440", 0.62] : ["#FFDDB0", "#6A4A3A", nu ? 0.5 : 0.62], soleil: { dir: [0.28, 0.85, de ? 0.62 : 0.5], c: de ? "#9AB4F0" : "#FFDCA8", i: de ? 0.75 : nu ? 1.1 : 1.5, ombre: 0.7, zone: 12 }, appoint: de ? ["#FFD8B0", 0.1] : ["#FFE4C8", 0.16], lampes: [{ p: [-3.6, 3.2, 0.5], c: "#FFC070", i: 15, dd: 9 }, { p: [0.9, 3.2, 1.7], c: "#FFC878", i: de ? 26 : 11, dd: 9 }, { p: [4.6, 3.2, -0.7], c: "#FFC070", i: 13, dd: 9 }, { p: [-0.9, 3.4, -3.0], c: "#FFD090", i: 12, dd: 7 }, { p: [-1.6, 3.4, RESTO.zv + 1.0], c: "#FFB868", i: de ? 14 : 0, dd: 8 }, { p: [6.4, 5.2, 9.6], c: "#FFD08A", i: de ? 26 : 6, dd: 11 }] }; }
    case "centre": return { ...E.jour, ciel: { ...E.jour.ciel, zen: "#5A9ADC", mil: "#B8D8EE", hor: "#FFE8C4", sol: [0.7, 0.2, 0.5], nuages: 0.45 }, soleil: { dir: [0.5, 0.52, 0.72], c: "#FFE4B4", i: 2.5, ombre: 0.68 }, hemi: ["#D8E8FA", "#D0C0A0", 0.85], lampes: [{ p: [2, 3.0, -0.8], c: "#FFE0A8", i: 14, dd: 7 }] };
    case "musee": { const k = allume(d, T); return { ...E.interieurNuit, ciel: { ...E.interieurNuit.ciel, zen: "#20283E", mil: "#2A3450", hor: "#3A4664", nuit: 0, nuages: 0 }, envI: 0.34, hemi: ["#C8D4F4", "#4A4454", 0.55], soleil: { dir: [-0.8, 0.62, 0.4], c: "#FFEBC8", i: 1.5, ombre: 0.66, zone: 14 }, appoint: ["#FFF0E0", 0.14], lampes: [{ p: [-6.4, 4.4, 5.0], c: "#FFE2B0", i: 16, dd: 8 }, { p: [-3.4, 4.4, 6.6], c: "#FFE2B0", i: 11, dd: 7 }, { p: [0, 5.4, -4.4], c: "#FFC25A", i: 70 * k, dd: 18 }, { p: [2.6, 4.6, 4.8], c: "#E8ECFF", i: 15, dd: 10 }, { p: [0.4, 3.9, -1.4], c: "#FFE8CC", i: 17 * (1 - k), dd: 9 }, { p: [0, 1.6, -4.6], c: "#FFC25A", i: 20 * k, dd: 9 }] }; }
    case "rue16": { const s = T >= cut(d, 6, 218); return { ...E.jour, ciel: { ...E.jour.ciel, hor: s ? "#FFE2B0" : "#F2EFE0", nuages: 0.5 }, hemi: ["#D8E6F4", "#C8B89A", 0.85], soleil: { dir: s ? [-0.5, 0.52, 0.7] : [-0.35, 0.78, 0.58], c: s ? "#FFDCA0" : "#FFEFD0", i: 2.4, ombre: 0.66 }, lampes: s ? [{ p: [PORTE_SALLE.x, 2.2, SALLE_Z + 1.4], c: "#FFC468", i: 10, dd: 7 }] : undefined }; }
  }
  return E.jour;
}
export const LIEU: LieuAtelier = { id: "louisville", ou, acteurs, fixe, mobile, effets, lumiere };
void [table, M2, M6, cy, pq0];
