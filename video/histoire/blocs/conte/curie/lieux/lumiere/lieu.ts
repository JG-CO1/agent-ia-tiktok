/**
 * Lieu « lumiere » — chapitre 6 (429,6 → 516,2 s) : la vitrine à 100 000 dollars, le voyage de 1921, les mains, la poche qui luit, le labo vide au matin,
 * Stockholm 1935, le Panthéon, les cahiers sous le plomb ; puis la grande porte de Varsovie s'ouvre sur la rue où son nom est écrit partout, et l'aube.
 * Décors : decor-a / b / c ; personnages : jeu.ts ; caméras : plans.ts. PUR.
 */
import { neige as neigeN, poussiere as poussiereN, rai, vapeur } from "../../../atelier/decors";
import { ECLAIRAGES, memoLieu, type Eclairage, type Lampe } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { LUEUR, lampeRadium, poudre, tubeRadium } from "../../commun";
import { texNom } from "../../toile";
import { battants } from "../varsovie/porte";
import { H, K, deb, decorDe, fin, type Decor } from "./coupe";
import { TUBE_V, cloche, mer, mouette, pont, poseTag, vagues, vitrine } from "./decor-a";
import { BOITE, BUREAU, CAHIER_L, CERC_M, CIERGES, FENETRE, POCHE_C, VIDE, archives, archivesMobile, blousePendue, cahierOuvert, crypte, labo, laboMobile, lisere, lunettesPosees, nef, parvis, plumePosee, portePlomb, pupitre, stockholm } from "./decor-b";
import { MARIA_Z, Y, feuillets, noms, porteEtRue } from "./decor-c";
import { PAUME, ecrit, jeu, plumeMain, sonde, tubeChaine } from "./jeu";
import { PI, alea, bx, etiquette, k01, liste, m3, mel, pq, sp, pt, tr, tube, type ListeO, type V3 } from "./outils";
import { texCarnet, texTremble } from "./toile";
import { texHaloChaud, texture } from "../../../atelier/toile";
import * as THREE from "three";

/** Ouverture de la grande porte [gauche, droite], 0…1. */
export function kPorte(d: Donnees, T: number): [number, number] {
  const k = K(d), s = H.seg(d, T);
  if (s === "PET-1") return [0, 0];
  if (s === "PET-2") { const v = 0.055 * k01(T, k.pousse, fin(d, s)); return [v * 0.7, v]; }
  const u = k01(T, k.ouvre - 0.02, k.ouvre + 0.75), f = u * (1 + 0.03 * Math.sin((T - k.ouvre) * 9) * Math.exp(-Math.max(0, T - k.ouvre - 0.7) * 3)); return [mel(0.04, 1, f), mel(0.06, 1, f)];
}
const q = (x: number, n: number) => Math.round(x * n) / n;
const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
/** Avancée de l'aube (par petits paliers : peu de cartes de ciel différentes). */
export const aube = (d: Donnees, T: number): number => { const k = K(d); return q(k01(T, k.aube0, k.aube1), 60); };
const vert = (d: Donnees, T: number): number => 1 - k01(T, K(d).eteint, K(d).eteint + 3.4);
const PUPIT = (d: Donnees, T: number) => k01(T, K(d).nomFille - 0.1, K(d).nomFille + 0.75);

/** Grains d'air et flocons : jamais collés à l'objectif, jamais devant un visage. */
type Vue = { pos: V3; look: V3; fov: number };
function propre(L: ListeO, t: ListeO, d: Donnees, T: number, cam: Vue, pres: number): void {
  const H = jeu(d, T).map((a) => pt(a.sq.tete, [0, 0.42, 0])), D = (a: V3): V3 => [a[0] - cam.pos[0], a[1] - cam.pos[1], a[2] - cam.pos[2]];
  for (const b of t.b) { const e = b.m.elements, v = D([e[12], e[13], e[14]]), n = Math.hypot(...v); if (n < pres) continue;
    if (H.some((h) => { const u = D(h), m = Math.hypot(...u); if (n > m + 0.6) return false; const c = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (m * n); return Math.acos(Math.min(1, c)) < Math.atan(0.95 / m); })) continue; L.b.push(b); }
}
const poussiere = (L: ListeO, d: Donnees, T: number, cam: Vue, z: Parameters<typeof poussiereN>[2], n: number, c: string, lum: number, pres = 2.4) => { const t = liste(); poussiereN(t, T, z, n, c, lum); propre(L, t, d, T, cam, pres); };
const neige = (L: ListeO, d: Donnees, T: number, cam: Vue, z: Parameters<typeof neigeN>[2], n: number, v: number, pres = 3) => { const t = liste(); neigeN(t, T, z, n, v); propre(L, t, d, T, cam, pres); };

// ------------------------------------------------------------------ Lumières
const L0 = (p: V3, c: string, i: number, dd: number): Lampe => ({ p, c, i, dd });
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const s = H.seg(d, T), k = K(d), E = ECLAIRAGES;
  switch (ou as Decor) {
    case "vitrine": {
      const ch = s === "AME-3", P = ch ? tubeChaine(d, T) : TUBE_V;
      return { ...E.soir, ciel: { ...E.soir.ciel, zen: "#2C3568", mil: "#7C689A", hor: "#F0A884", sol: [-0.8, 0.1, 0.3], disque: 0 }, envI: 0.42, hemi: ["#B4B0DC", "#7A6066", 0.78], soleil: { dir: [-0.5, 0.62, 0.66], c: "#FFC296", i: s === "GRA-3" ? 0.7 : 1.25, ombre: 0.6 }, appoint: ["#FFE2C8", s === "GRA-3" ? 0.24 : 0.2],
        lampes: [L0([0, 3.4, -0.5], "#FFD79A", s === "GRA-2" ? 6 : 8, 9), lampeRadium([P[0], P[1] + 0.05, P[2] + (ch ? 0.45 : 0.16)], T, ch ? 1.7 : s === "GRA-3" ? 1.7 : 1.1), L0([0, 4.0, 1.5], "#FFDCA8", 5, 9), L0([-6.6, 4.7, 1.9], "#FFD08A", 12, 12), L0([8.6, 4.7, 1.9], "#FFD08A", 12, 12), L0([0.5, 3.0, -0.4], "#FFE6C4", s === "GRA-3" ? 3.4 : 0, 6)] };
    }
    case "mer": case "pont": return { ...E.soir, ciel: { ...E.soir.ciel, zen: "#5E86C8", mil: "#F2B79A", hor: "#FFDFA6", sol: [-0.62, 0.15, -0.72], solC: "#FFC078", halo: 0.6, disque: ou === "mer" ? 1 : 0.6, nuages: 0.55 }, envI: 0.5, hemi: ["#E6D2D0", "#7A7A8A", 0.95], soleil: { dir: ou === "mer" ? [-0.7, 0.5, 0.55] : [-0.75, 0.55, 0.62], c: "#FFD09A", i: 2.1, ombre: 0.62, zone: ou === "mer" ? 46 : undefined }, appoint: ["#FFE8D0", 0.2] };
    case "labo": {
      if (s.startsWith("DEP")) return { ...E.interieur, ciel: { ...E.interieur.ciel, zen: "#8FB6DC", mil: "#F2DCC0", hor: "#FFEBC8" }, envI: 0.36, hemi: ["#FFF0DC", "#A08468", 0.72], soleil: { dir: [0.34, 0.62, -0.72], c: "#FFE0AE", i: 2.4, ombre: 0.72 }, appoint: ["#FFF0E0", 0.13], lampes: [L0([POCHE_C[0], POCHE_C[1], POCHE_C[2] + 0.42], LUEUR, 0.62 * (1 + 0.05 * Math.sin(T * 2.3)), 4), L0([FENETRE[0], 3.0, -2.4], "#FFE2B4", 5, 7)] };
      const m = jeu(d, T)[0], h = m ? m.p : ([0, 0, 0] as V3);
      return { ...E.interieurNuit, ciel: { ...E.interieurNuit.ciel, zen: "#3A4078", mil: "#7A74A4", hor: "#C89A90" }, envI: 0.3, hemi: ["#C6B4C0", "#7A6054", 0.72], soleil: { dir: [-0.5, 0.75, 0.7], c: "#FFD6A8", i: 0.85, ombre: 0.55 }, appoint: ["#FFE6CC", 0.21], lampes: [L0([0.86, 2.5, 0.36], "#FFCF8A", 3.6, 9), L0([-2.6, 3.6, 1.6], "#FFD8A4", 6, 9), ...(s === "MAI-3" || s === "MAI-4" ? [L0([h[0] - 0.05, 1.62, h[2] + 0.78], LUEUR, s === "MAI-4" ? 0.42 : 0.5, 4), L0([h[0] - 1.6, 3.2, h[2] + 2.2], "#FFDDB4", 4.2, 7)] : [])] };
    }
    case "stockholm": return { ...E.interieur, ciel: { ...E.interieur.ciel, zen: "#1A2450", mil: "#2E3E74", hor: "#5A6A9A" }, envI: 0.36, hemi: ["#FFEAD0", "#8A6A54", 0.82], soleil: { dir: [-0.3, 0.75, 0.75], c: "#FFE2B4", i: 1.35, ombre: 0.55 }, appoint: ["#FFF0E0", 0.2], lampes: [L0([-3.4, 6.2, -2.4], "#FFDDA4", 20, 15), L0([3.4, 6.2, -2.4], "#FFDDA4", 20, 15), L0([0, 6.6, -7.4], "#FFE2B0", 14, 12), L0([VIDE[0], 3.6, VIDE[2] + 0.1], "#FFF0D0", 5.5, 5), L0([0, 6.4, 4], "#FFDDA4", 12, 14)] };
    case "parvis": return { ...E.jour, ciel: { ...E.jour.ciel, sol: [-0.5, 0.8, 0.5], nuages: 0.6 }, soleil: { dir: [-0.62, 0.72, 0.6], c: "#FFEAC4", i: 2.6, ombre: 0.75, zone: 42 } };
    case "nef": return { ...E.interieur, ciel: { ...E.interieur.ciel, zen: "#A8C4E0", mil: "#E8DCC4", hor: "#F4E8D0" }, envI: 0.4, hemi: ["#FFF2DC", "#9A8874", 0.86], soleil: { dir: [-0.25, 0.9, 0.42], c: "#FFE9C4", i: 1.7, ombre: 0.32, zone: 30 }, appoint: ["#FFF2E0", 0.17], lampes: [L0([CERC_M[0] + 0.3, 6.4, CERC_M[2] + 1.6], "#FFE8BC", 26, 13), L0([-1.6, 6.2, -8.2], "#FFE2B4", 15, 12), L0([CIERGES[0][0], 2.7, CIERGES[0][2]], "#FFC878", 2.2, 5), L0([CIERGES[1][0], 2.7, CIERGES[1][2]], "#FFC878", 2.2, 5), L0([0, 17, -8.8], "#FFF0D0", 90, 24)] };
    case "crypte": { const o = kPlomb(d, T), z = kLisere(d, T); return { ...E.interieurNuit, envI: 0.26, hemi: ["#D8C4AC", "#6A5C50", s === "PAN-5" ? 0.46 : 0.62], soleil: { dir: [0.4, 0.8, 0.75], c: "#FFDDB0", i: s === "PAN-5" ? 0.5 : 0.85, ombre: 0.6 }, appoint: ["#FFE8D0", 0.12], lampes: [L0([-2.62, 3.05, 0.6], "#FFCE88", 5.5, 7), L0([2.62, 3.05, 0.6], "#FFCE88", 5.5, 7), L0([0.2, 1.5, -0.5], LUEUR, 7.5 * o, 7), L0([0, 0.62, 1.15], LUEUR, 0.95 * z, 4.5)] }; }
    case "archives": { const l = s === "CAH-1" ? k01(T, k.couvercle + 0.1, k.couvercle + 0.9) : 1; return { ...E.gris, envI: 0.34, hemi: ["#DCE6F0", "#7E8288", s === "CAH-3" ? 0.5 : 0.72], soleil: { dir: [-0.35, 0.8, 0.6], c: "#F4F0E6", i: s === "CAH-3" ? 0.6 : 1.15, ombre: 0.55 }, appoint: ["#FFF4E8", s === "CAH-2" ? 0.25 : 0.17], lampes: [L0([-2.2, 4.1, 0.6], "#FFF0D8", s === "CAH-3" ? 4 : 9, 9), L0([2.2, 4.1, 0.6], "#FFF0D8", s === "CAH-3" ? 7 : 9, 9), L0([BOITE[0], BOITE[1] + (s === "CAH-3" ? 0.86 : 0.72), BOITE[2] + (s === "CAH-2" ? 0.1 : 0)], LUEUR, (s === "CAH-3" ? 1.5 * mel(0.5, 1, k01(T, deb(d, s), k.encore)) : s === "CAH-1" ? 0.52 : 0.8) * l * (1 + 0.06 * Math.sin(T * 2.3)), 5)] }; }
    default: {
      if (s === "PET-1" || s === "PET-2") { const o = s === "PET-2" ? k01(T, k.pousse, fin(d, s)) : 0; return { ...E.gris, ciel: { ...E.gris.ciel, zen: "#3E4C7C", mil: "#6E7CA4", hor: "#A8AFC8" }, envI: 0.42, hemi: ["#B4C4EC", "#76748A", 0.86], soleil: { dir: [0.5, 0.62, 0.7], c: "#D8E2FF", i: 1.05, ombre: 0.5 }, appoint: ["#FFEFE0", 0.2], lampes: [L0([-3.35, 5.0, 1.5], "#FFCB80", 7, 9), L0([3.35, 5.0, 1.5], "#FFCB80", 7, 9), L0([0.2, 2.6, 0.24], "#FFDDA0", 5 * o, 6)] }; }
      const A = aube(d, T), g = vert(d, T), arr = s === "PET-3" ? 1 - k01(T, k.ouvre + 0.5, k.ouvre + 1.5) : 0, M: V3 = [0.5, 3.7, MARIA_Z + 2.6];
      return { ciel: { zen: mixC("#1E2658", "#3E74C4", A), mil: mixC("#4A5096", "#EC8E7E", A), hor: mixC("#B88AA0", "#FFC070", A), sol: [0.1, mel(0.02, 0.175, A), -1], solC: mixC("#FF9A6A", "#FFD78E", A), halo: q(mel(0.1, 0.34, A), 10), disque: A > 0.35 ? 1 : 0, nuages: 0.5, eclair: 0, nuit: 0 }, envI: mel(0.34, 0.5, A), hemi: [mixC("#A6A8E4", "#FFE8D2", A), mixC("#7A5E70", "#C8A88C", A), mel(0.8, 0.86, A)], soleil: { dir: [-0.42, 0.66, mel(0.62, 0.5, A)], c: mixC("#C8C4F4", "#FFE0AE", A), i: mel(0.85, 2.1, A), ombre: 0.55 }, appoint: [mixC("#FFE4C8", "#FFF0D8", A), 0.2],
        lampes: s === "PET-3" ? [L0([0, 8.2, -7], "#FFD48A", 14 * arr + 8, 18), L0([-4.3, 4.2, -9.2], "#FFD48A", 9, 11), L0([4.3, 4.2, -9.2], "#FFD48A", 9, 11), L0([0, 5.4, -19], "#FFDCA0", 14, 14), L0([0, 5.4, -31], "#FFDCA0", 14, 14)] : [L0(M, "#FFDFB0", mel(4.6, 3.4, A), 9), L0([PAUME[0] + 0.1, PAUME[1] + 0.34, PAUME[2] + 0.26], LUEUR, 0.8 * g, 4), L0([-4.3, 4.2, MARIA_Z + 4.6], "#FFD48A", mel(8, 2, A), 10), L0([4.3, 4.2, MARIA_Z + 4.6], "#FFD48A", mel(8, 2, A), 10), L0([0, 5.6, MARIA_Z - 8], "#FFDCA0", mel(12, 4, A), 14), L0([0, 5.4, MARIA_Z + 12], "#FFDCA0", mel(12, 4, A), 14)] };
    }
  }
}
export const kPlomb = (d: Donnees, T: number): number => (H.seg(d, T) === "PAN-5" ? 0 : 1 - k01(T, deb(d, "PAN-4") + 0.35, K(d).clac));
export const kLisere = (d: Donnees, T: number): number => k01(T, K(d).clac - 0.05, K(d).clac + 0.3) * (H.seg(d, T) === "PAN-5" ? mel(0.35, 1, k01(T, K(d).lisere, K(d).lisere + 1.6)) : 0.35);
export const aiguille = (d: Donnees, T: number): number => { const k = K(d); if (H.seg(d, T) === "CAH-3") { const u = k01(T, deb(d, "CAH-3") + 0.15, k.encore); return Math.min(1, mel(0.22, 0.93, u) + 0.035 * Math.sin(T * 41) * Math.sin(T * 12.3)); } const u = k01(T, k.crache - 0.45, k.crache + 0.12); return Math.max(0, Math.min(1, u * 0.86 + (u > 0.1 ? 0.1 * Math.sin(T * 38) * Math.sin(T * 13.7) : 0.02 * Math.sin(T * 9)))); };
export const nPrix = (d: Donnees, T: number): number => (T < deb(d, "GRA-2") ? 7 : poseTag(T, K(d).prix));

const FIXE = memoLieu((ou) => ({ vitrine, mer, pont, labo, stockholm, parvis, nef, crypte, archives, porte: porteEtRue })[ou as Decor]());
export const LIEU: LieuAtelier = {
  id: "lumiere",
  ou: (d, T) => decorDe(H.seg(d, T)),
  acteurs: (d, T) => jeu(d, T),
  fixe: (ou) => FIXE(ou),
  mobile: (d, T, ou) => {
    const L = liste(), s = H.seg(d, T), k = K(d);
    switch (ou as Decor) {
      case "vitrine": {
        const ch = s === "AME-3"; cloche(L, ch ? 0.72 : 0, ch ? 0.5 : 0, s === "GRA-2" ? nPrix(d, T) : 7, ch ? 1 : 0);
        const P: V3 = ch ? tubeChaine(d, T) : TUBE_V; tubeRadium(L, tr(null, P, ch ? [0.06, 0, 0.12 * Math.sin(T * 3)] : [0, 0, 0], ch ? 0.92 : 1.12), T); break;
      }
      case "labo": {
        const jour = s.startsWith("DEP"); laboMobile(L, T, jour ? 1 : 0, jour ? 1 : 0.12);
        if (s === "MAI-1" || s === "MAI-2") { cahierOuvert(L, CAHIER_L, texCarnet(1), texTremble(s === "MAI-1" ? ecrit(d, T) : 0.86)); if (s === "MAI-1") plumeMain(L, d, T); else plumePosee(L, [-1.02, 1.21, -0.38], 0.5); }
        if (s === "MAI-3" || s === "MAI-4") { cahierOuvert(L, CAHIER_L, texCarnet(1), texTremble(0.86)); plumePosee(L, [-1.02, 1.21, -0.38], 0.5); }
        if (jour) { blousePendue(L, T); cahierOuvert(L, [BUREAU[0] + 0.02, CAHIER_L[1], CAHIER_L[2] + 0.2], texCarnet(1), texTremble(0.86)); lunettesPosees(L, tr(null, [BUREAU[0] + 0.3, BUREAU[1] + 0.083, 0.02], [0, 0.35, 0])); plumePosee(L, [-1.0, 1.21, -0.1], 0.7); }
        break;
      }
      case "stockholm": if (s === "FIL-3") pupitre(L, PUPIT(d, T)); break;
      case "crypte": portePlomb(L, kPlomb(d, T)); break;
      case "archives": archivesMobile(L, T, 0.82 * k01(T, k.couvercle, k.couvercle + 0.95), s === "CAH-1" ? 0.04 : aiguille(d, T), s !== "CAH-1", s === "CAH-3"); break;
      case "porte": battants(L, kPorte(d, T)); break;
      default: break;
    }
    return L;
  },
  effets: (d, T, cam, ou) => {
    const L = liste(), s = H.seg(d, T), k = K(d), a = deb(d, s);
    switch (ou as Decor) {
      case "vitrine": {
        const ch = s === "AME-3", P: V3 = ch ? tubeChaine(d, T) : TUBE_V; poudre(L, T, [P[0], P[1] - 0.1, P[2]], ch ? 16 : 10, ch ? 0.3 : 0.24, ch ? 0.8 : 0.6);
        if (s === "GRA-1") for (let i = 0; i < 9; i++) { const u = (T * 0.09 + alea(i)) % 1; bx(L, [8 - 14 * u, 0.05 + 0.5 * Math.abs(Math.sin(T * 1.4 + i * 2)) * alea(i * 3), 2.2 + 3 * alea(i * 7)], [0.16, 0.014, 0.12], ["#C8803A", "#A8542E", "#D8A84A"][i % 3], "mat", [T * 2 + i, i, T], null, undefined, false); }
        break;
      }
      case "mer": vagues(L, T); for (let i = 0; i < 5; i++) mouette(L, [-13 + i * 3.4 + 1.2 * Math.sin(T * 0.6 + i), 6.4 + 1.6 * alea(i) + 0.3 * Math.sin(T + i), -6 - 3 * i], T, i, 1.1, 0.3); break;
      case "pont": for (let i = 0; i < 4; i++) mouette(L, [-4.6 - i * 1.6 + 0.9 * (T - a), 3.6 + 0.8 * alea(i) + 0.2 * Math.sin(T * 1.3 + i), -7 - 3 * i], T, i + 3, 0.9, PI); for (let i = 0; i < 6; i++) { const u = (T * 0.14 + i / 6) % 1, e = 1.2 + 3 * u; sp(L, [4.6 + u * 12, 15.6 + u * 3, -8.5 - u * 3], [e * 1.3, e * 0.8, e], "#D8C0B4", "sans"); } break;
      case "labo": {
        if (!s.startsWith("DEP")) { poussiere(L, d, T, cam, { c: [-0.2, 2.3, 0.4], s: [3, 1.8, 2] }, 18, "#FFDFA8", 0.7); if (s === "MAI-1") vapeur(L, [0.42, 1.44, 0.3], T, cam.pos, { n: 3, h: 0.5, r: 0.14, force: 0.12 }); break; }
        rai(L, [FENETRE[0], 3.7, -3.0], [0.7, 0.2, 1.7], 0.8, cam.pos, 0.12); rai(L, [FENETRE[0] - 0.6, 3.7, -3.0], [-0.6, 0.2, 1.5], 0.6, cam.pos, 0.08); poussiere(L, d, T, cam, { c: [0.9, 1.9, -0.9], s: [3.4, 2.8, 3.0] }, 46, "#FFE6B8", 0.95, s === "DEP-1" ? 2.2 : 1.1);
        if (s === "DEP-2") poudre(L, T, [POCHE_C[0], POCHE_C[1] - 0.08, POCHE_C[2] + 0.12], 7, 0.13, 0.55); break;
      }
      case "stockholm": poussiere(L, d, T, cam, { c: [0, 4.4, -3.4], s: [9, 4, 6] }, 40, "#FFE0A8", 0.8); rai(L, [VIDE[0] + 0.5, 6.6, VIDE[2] - 0.6], [VIDE[0], 0.5, VIDE[2]], 0.5, cam.pos, 0.1); break;
      case "parvis": for (let i = 0; i < 7; i++) mouette(L, [-9 + 2.4 * (T - a) + i * 2.1, 13 + 2.4 * alea(i) + 0.5 * Math.sin(T * 1.2 + i), 3 - i], T * 1.2, i, 0.55, PI); break;
      case "nef": { rai(L, [-2.6, 23, -10], [0.8, 0.4, -6.4], 1.7, cam.pos, 0.14); rai(L, [1.8, 23, -10.5], [-1.6, 0.4, -8.8], 1.3, cam.pos, 0.1); poussiere(L, d, T, cam, { c: [0, 4.5, -5.5], s: [7, 7, 7] }, 60, "#FFEBC0", 0.9); CIERGES.forEach((p, i) => { const v = 0.9 + 0.1 * Math.sin(T * 12 + i * 2); sp(L, [p[0] + 0.01 * Math.sin(T * 5 + i), p[1], p[2]], [0.09, 0.2 * v, 0.09], "#FFC060", "lum", undefined, null, 2); }); break; }
      case "crypte": lisere(L, T, kLisere(d, T)); poudre(L, T, [0, 0.03, 0.35], s === "PAN-5" ? 14 : 5, 0.7, 0.5 * kLisere(d, T) + (s === "PAN-4" ? 0.3 * kPlomb(d, T) : 0)); break;
      case "archives": {
        if (s === "CAH-3") { const u = k01(T, k.page - 0.1, k.page + 0.7); poudre(L, T, [BOITE[0], BOITE[1] + 0.3, BOITE[2]], 22, 0.42, 0.8 * u); pq(L, [BOITE[0], BOITE[1] + 0.2, BOITE[2]], [1.16, 0.84], texHaloVert(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, brut: 0.9, opac: q(0.46 * u * (1 + 0.07 * Math.sin(T * 2.3)), 40) }); break; }
        const u = s === "CAH-1" ? k01(T, k.couvercle + 0.1, k.couvercle + 0.9) : 1; poudre(L, T, [BOITE[0], BOITE[1] + 0.34, BOITE[2] - (s === "CAH-1" ? 0.34 : 0)], s === "CAH-1" ? 8 : 14, s === "CAH-1" ? 0.3 : 0.42, 0.65 * u);
        if (s === "CAH-2") { const p = sonde(d, T), F: V3 = [p[0] - 0.3, p[1] - 0.12, p[2] + 0.2]; tube(L, p, F, 0.09, "#2E3238", "lisse"); tube(L, m3(p, F, 0.72), F, 0.13, "#B8C0C8", "metal"); let u0: V3 = p; for (let i = 1; i <= 8; i++) { const w = i / 8, v: V3 = [mel(p[0], 1.4, w), mel(p[1], 1.5, w) - 0.5 * w * (1 - w), mel(p[2], 0.1, w)]; tube(L, u0, v, 0.035, "#24262C"); u0 = v; } }
        break;
      }
      case "porte": {
        if (s === "PET-1") { neige(L, d, T, cam, { c: [0.4, 4.4, 5], s: [16, 9, 6.4] }, 90, 0.75); vapeur(L, [-0.35, 2.55, 2.35], T, cam.pos, { n: 3, h: 0.35, r: 0.18, force: 0.14 }); }
        if (s === "PET-2") { const o = k01(T, k.pousse, fin(d, s)); neige(L, d, T, cam, { c: [0.6, 3.4, 3.4], s: [7, 5, 1.6] }, 26, 0.75);
          etiquette(L, tr(null, [1.0, Y + 1.66, 0.155], [0, 0, 0]), 0.86, texNom("", 1, { vide: true })); for (const q of [-1, 1]) sp(L, [1.0 + q * 0.39, Y + 1.72, 0.17], [0.035, 0.035, 0.03], "#C8983E", "metal");
          if (o > 0.01) { bx(L, [0.0, Y + 4.5, -0.42], [0.5, 8.9, 0.02], "#FFE2A0", "lum", undefined, null, 1.9 * o, false); pq(L, [0, Y + 2.6, 0.2], [2.2 * o, 7], texHaloChaud(), { alpha: true, additif: true, brut: 0.9, opac: q(0.3 * o, 20) }); } }
        if (s === "PET-3" || s.startsWith("QUE")) {
          const A = aube(d, T); noms(L, T, k.ouvre, A); feuillets(L, T, s === "PET-3" ? k01(T, k.ouvre + 0.2, k.ouvre + 0.9) : 1);
          if (s === "PET-3") { const h = 1 - k01(T, k.ouvre + 0.25, k.ouvre + 1.05); if (h > 0.02) pq(L, [0, Y + 4.4, -2.8], [9, 13], texHaloChaud(), { alpha: true, additif: true, brut: 1.1, opac: q(0.42 * h, 20) }); /* lampe d'appoint, près de la caméra : une page qui la frôle brûle, on l'efface en douceur */ const AP: V3 = [cam.pos[0] + (cam.look[0] - cam.pos[0]) * 0.2 + 0.7, cam.pos[1] + (cam.look[1] - 0.4 - cam.pos[1]) * 0.2 + 0.8, cam.pos[2] + (cam.look[2] - cam.pos[2]) * 0.2]; for (let i = 0; i < 22; i++) { const u = (T - k.ouvre - 0.1 - 0.25 * alea(i)) * (0.8 + 0.5 * alea(i * 3)); if (u < 0 || u > 1.7) continue; const M = tr(null, [(alea(i * 5) - 0.5) * (1.6 + 7 * u), Y + 2.2 + 3.4 * alea(i * 7) + 2.2 * u - 0.9 * u * u, -3 + 8 * u * alea(i * 11)], [u * 5 + i, i + u * 3, u * 4]); if (Math.hypot(M.elements[12] - cam.pos[0], M.elements[13] - cam.pos[1], M.elements[14] - cam.pos[2]) < 1.3) continue; const e = k01(Math.hypot(M.elements[12] - AP[0], M.elements[13] - AP[1], M.elements[14] - AP[2]), 1.9, 3.1); if (e > 0.02) bx(L, [0, 0, 0], [0.4 * e, 0.012, 0.52 * e], "#E9DFC6", "papier", undefined, M, undefined, false); } }
          if (s.startsWith("QUE")) { const g = vert(d, T); if (g > 0.05) poudre(L, T, [PAUME[0], PAUME[1] + 0.1, PAUME[2] + 0.04], 6, 0.12, 0.6 * g); if (A > 0.05) poussiere(L, d, T, cam, { c: [0, 3.4, MARIA_Z + 5], s: [8, 5, 10] }, 40, "#FFE2A4", 1.1 * A); for (let i = 0; i < 9; i++) mouette(L, [-16 + ((T * 1.5 + i * 4.3) % 34), 13 + 3 * alea(i) + 0.5 * Math.sin(T * 1.1 + i), MARIA_Z - 18 - 5 * alea(i * 3)], T, i, 0.7 * k01(A, 0.15, 0.5), PI); }
        }
        break;
      }
      default: break;
    }
    return L;
  },
  lumiere,
};
/** Halo vert doux (radium sur une page). */
const texHaloVert = () => texture("lumiere-halo-vert", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const G = c.createRadialGradient(128, 128, 4, 128, 128, 126); G.addColorStop(0, "rgba(140,255,210,0.9)"); G.addColorStop(0.5, "rgba(96,226,178,0.4)"); G.addColorStop(1, "rgba(80,200,160,0)"); c.fillStyle = G; c.fillRect(0, 0, 256, 256); });
