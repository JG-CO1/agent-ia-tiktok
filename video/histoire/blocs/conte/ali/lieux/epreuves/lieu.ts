/**
 * Lieu « epreuves » : 1967 (recrutement, titre, licence, tribunal, porte géante, Chicago), juin 1971 (Cour suprême), 1981-1984 (vestiaire, annonce),
 * les enfants, Atlanta 1996 (la vasque), la médaille rendue, 1998. Qui joue : `jeu.ts` ; décors : `decor-a.ts`, `decor-b.ts` ; effets : `effets.ts`. PUR.
 */
import { liste } from "../../../atelier/dessin";
import type { LieuAtelier } from "../../../atelier/longue";
import { ECLAIRAGES, memoLieu, type Eclairage, type Lampe } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { cordes } from "../../commun";
import { H, K, ouDe, type Ou } from "./coupe";
import { DECOR_A, RCHI, RINGC } from "./decor-a";
import { DECOR_B, HUBLOT, VASQUE } from "./decor-b";
import { battants, dessinerEffets, feuVasque } from "./effets";
import { angleP, jeu, qui, saison, torcheM, inclinaison } from "./jeu";
import { k01, mel, pt, type V3 } from "./outils";

const J = ECLAIRAGES, DECOR = { ...DECOR_A, ...DECOR_B } as Record<Ou, () => ReturnType<typeof liste>>;
const lp = (p: V3, c: string, i: number, dd = 16): Lampe => ({ p, c, i, dd });
const mc = (a: string, b: string, k: number): string => { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16), f = (s: number) => Math.round(mel((n >> s) & 255, (m >> s) & 255, k)).toString(16).padStart(2, "0"); return `#${f(16)}${f(8)}${f(0)}`; };
const melE = (a: Eclairage, b: Eclairage, k: number): Eclairage => (k <= 0 ? a : k >= 1 ? b : {
  ciel: k < 0.5 ? a.ciel : b.ciel, envI: mel(a.envI, b.envI, k), hemi: [mc(a.hemi[0], b.hemi[0], k), mc(a.hemi[1], b.hemi[1], k), mel(a.hemi[2], b.hemi[2], k)],
  soleil: { dir: [mel(a.soleil.dir[0], b.soleil.dir[0], k), mel(a.soleil.dir[1], b.soleil.dir[1], k), mel(a.soleil.dir[2], b.soleil.dir[2], k)], c: mc(a.soleil.c, b.soleil.c, k), i: mel(a.soleil.i, b.soleil.i, k), ombre: mel(a.soleil.ombre ?? 0.7, b.soleil.ombre ?? 0.7, k), zone: a.soleil.zone }, appoint: [mc(a.appoint[0], b.appoint[0], k), mel(a.appoint[1], b.appoint[1], k)], lampes: k < 0.5 ? a.lampes : b.lampes,
});

const PORTE_MAX = 1.32;

// ------------------------------------------------------------------ Lumières
const GRIS: Eclairage = { ...J.gris, envI: 0.38, hemi: ["#CDD6DA", "#8E8E88", 0.95], soleil: { dir: [-0.35, 0.8, 0.75], c: "#EEF2F0", i: 1.15, ombre: 0.5 }, appoint: ["#FFF4E8", 0.26], lampes: [lp([-3, 6, 3.4], "#EAF2EE", 16), lp([4, 6, 3.4], "#EAF2EE", 16), lp([9, 5.4, 0.6], "#FFF0DC", 14)] };
const NUIT: Eclairage = { ...J.nuit, envI: 0.34, hemi: ["#7486C4", "#4A4452", 0.8], soleil: { dir: [0.5, 0.75, 0.75], c: "#AFC0F4", i: 1.05, ombre: 0.6 }, appoint: ["#D4D8FF", 0.26] };
const SAISONS: Eclairage[] = [
  { ...J.soir, ciel: { ...J.soir.ciel, zen: "#6A7AA8", mil: "#D8A078", hor: "#F2C890", disque: 0 }, hemi: ["#E8C8A8", "#7A5A44", 0.85], soleil: { dir: [-0.6, 0.5, 0.7], c: "#FFBE7A", i: 2.0, ombre: 0.65 }, appoint: ["#FFE6D0", 0.24] },
  { ...J.gris, hemi: ["#C4D4EC", "#A8B4C4", 1.05], soleil: { dir: [0.3, 0.8, 0.7], c: "#D8E6FF", i: 1.0, ombre: 0.4 }, appoint: ["#F4F4FF", 0.24] },
  { ...J.jour, hemi: ["#D4EAFF", "#B0A488", 0.9], soleil: { dir: [0.55, 0.7, 0.75], c: "#FFF2CC", i: 2.3, ombre: 0.7 }, appoint: ["#FFF6EA", 0.2] },
];
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const s = H.seg(d, T), k = K(d);
  switch (ou as Ou) {
    case "armee": return s === "PER-01" ? { ...GRIS, envI: 0.3, hemi: ["#B4C0CA", "#6E7076", 0.72], soleil: { dir: [0.25, 1, 0.55], c: "#F4F4EC", i: 1.7, ombre: 0.75 }, appoint: ["#FFF0E2", 0.28], lampes: [lp([0, 5.6, 1.6], "#FFF6E4", 26)] } : s === "ARM-04" ? { ...GRIS, soleil: { ...GRIS.soleil, dir: [0.5, 0.75, 0.5] }, appoint: ["#FFF4E8", 0.32] } : GRIS;
    case "vitrine": return { ...J.interieur, envI: 0.3, hemi: ["#E8DCC8", "#7A5A44", 0.62], soleil: { dir: [0.35, 0.85, 0.8], c: "#FFE2B4", i: 1.35, ombre: 0.7 }, appoint: ["#FFEEDC", 0.3], lampes: [lp([0, 4.5, 1.4], "#FFE0A8", 20), lp([-3.1, 4.7, -4.2], "#FFD090", 6, 7), lp([3.1, 4.7, -4.2], "#FFD090", 6, 7)] };
    case "bureau": return { ...J.interieur, envI: 0.26, hemi: ["#D8D0C0", "#6A5444", 0.6], soleil: { dir: [-0.6, 0.9, 0.35], c: "#FFE4BC", i: 1.25, ombre: 0.75 }, appoint: ["#FFF0E0", 0.16], lampes: [lp([-2.4, 2.4, 0.2], "#FFE0A0", 7, 8)] };
    case "tribunal": { const o = s === "PER-05" ? k01(T, k.fait, k.libre) : 1 - 0.3 * k01(T, k.cinq - 0.1, k.prison); return { ...J.interieur, envI: 0.26, hemi: ["#DCD0BC", "#7A6250", mel(0.6, 0.78, o)], soleil: { dir: [1, 0.3, 0.1], c: "#FFE2AE", i: 2.7, ombre: 0.86, zone: 13 }, appoint: ["#FFF0E0", 0.34], lampes: [lp([0, 5.6, -2], "#FFE6BC", 12), lp([0, 5.6, 6], "#FFE6BC", 12), lp([-2.6, 3.6, -1.8], "#FFEAD0", 9, 9)] }; }
    case "porte": {
      if (s === "POR-03") { const v = saison(d, T); return v < 1 ? melE(SAISONS[0], SAISONS[1], v) : melE(SAISONS[1], SAISONS[2], v - 1); }
      if (s === "POR-04") return { ...J.soir, hemi: ["#D8A8A0", "#5E4650", 0.62], soleil: { dir: [-0.42, 0.42, 1], c: "#FFB070", i: 2.9, ombre: 0.85, zone: 9 }, appoint: ["#FFE0CC", 0.24] };
      const o = Math.sin(Math.min(PORTE_MAX, angleP(d, T)) / PORTE_MAX * (Math.PI / 2)) ** 1.4, l = s === "POR-01" ? k.eteint.reduce((q, t0) => q - 0.24 * k01(T, t0 - 0.02, t0 + 0.05), 1) : 1;
      return { ...NUIT, lampes: [lp([0, 8, -12], "#FFDCA0", 150 * l, 34), lp([0, 4.6, -4.5], "#FFD296", 62 * o * l + 0.01, 26), lp([0, 2.7, 1.1], "#FFD8A0", (s === "POR-01" ? 5 : 13) * o * l + 0.01, 13), lp([-17.5, 5.6, 5.6], "#FFD8A0", 26, 18), lp([17, 5.6, 5.6], "#FFD8A0", 26, 18), lp(s === "POR-05" ? [0.5, 3.4, -1.5] : [-1.6, 5.4, 7.6], s === "POR-05" ? "#FFE2B4" : "#C8D4FF", s === "POR-05" ? 12 * o : 24, 16)] };
    }
    case "chicago": return { ...J.interieur, ciel: { ...J.gris.ciel, hor: "#C4D2E2" }, envI: 0.3, hemi: ["#C4D0E0", "#7A6050", 0.72], soleil: { dir: [0.35, 0.9, s === "CHI-01" ? -0.7 : 0.65], c: "#FFEAD0", i: 1.3, ombre: 0.7 }, appoint: ["#FFEEDC", s === "POR-02" ? 0.16 : 0.32], lampes: [lp([-2.6, 3.6, 1.4], "#FFCE8A", 13, 12), lp([RINGC[0], 4.0, RINGC[2]], "#FFDCA4", 20, 13), lp([-3.5, 2.9, -4.9], "#BCD4F4", 9, 9), lp([4.7, 2.9, -4.9], "#BCD4F4", 7, 9), lp([-2.2, 3.0, -2.8], "#FFE2BC", s === "CHI-01" ? 9 : 0.01, 9)] };
    case "cour": { const a = s === "COU-05" ? 1 : s === "COU-04" || s === "COU-03" ? k01(T, k.annule, k.annule + 0.9) : 0.25 * k01(T, k.leve - 0.4, k.leve + 0.5) * (s === "COU-02" ? 1 : 0);
      const G: Eclairage = { ...J.gris, ciel: { ...J.gris.ciel, zen: "#6E86A8", mil: "#A4B8CC", hor: "#D2D8DC" }, envI: 0.42, hemi: ["#C0D0E4", "#9A948C", 0.92], soleil: { dir: [-0.5, 0.75, 0.7], c: "#E6ECF2", i: 1.25, ombre: 0.5 }, appoint: ["#FFF4E8", 0.26] };
      const S: Eclairage = { ...J.jour, ciel: { ...J.jour.ciel, hor: "#F6E2B8", mil: "#94C4EC" }, envI: 0.42, hemi: ["#D8E6F6", "#C8AC84", 0.84], soleil: { dir: [-0.5, 0.75, 0.7], c: "#FFE2A8", i: 2.35, ombre: 0.72 }, appoint: ["#FFF4E4", 0.22], lampes: [lp([0, 7, -4.6], "#FFD48A", 60, 22)] };
      return melE(G, S, a); }
    case "vestiaire": return { ...J.interieur, envI: 0.26, hemi: ["#E8D4B4", "#6A5A4E", 0.62], soleil: { dir: [-0.75, 0.55, 0.65], c: "#FFC684", i: 1.75, ombre: 0.75 }, appoint: ["#FFEEDC", 0.3], lampes: [lp([1.4, 4.3, 0.2], "#FFE0AC", 16, 13), lp([-5.6, 3.8, 0.8], "#FFB868", 9, 9)] };
    case "table": { const v = s === "VES-06" ? k01(T, k.cacher, k.non2 + 0.2) : 0; return { ...J.interieur, envI: 0.3, hemi: [mc("#D4DCE2", "#F0E0C4", v), "#8A7262", 0.74], soleil: { dir: [0.45, 0.75, 0.85], c: mc("#F0EAE0", "#FFDDA8", v), i: mel(1.2, 1.75, v), ombre: 0.6 }, appoint: ["#FFF2E6", 0.28], lampes: [lp([-4.6, 3.8, -3.2], "#E4F0F4", 9, 9), lp([4.6, 3.8, -3.2], "#E4F0F4", 9, 9), lp([1.8, 3.6, 2.6], "#FFE4C0", mel(7, 14, v), 10)] }; }
    case "avion": return { ...J.soir, ciel: { ...J.soir.ciel, zen: "#3E6AB0", mil: "#8AB4DC", hor: "#FFD8A0", disque: 0, sol: [-0.7, 0.3, 0.6] }, envI: 0.5, hemi: ["#C4DCF6", "#E8B890", 0.95], soleil: { dir: [-0.55, 0.45, 0.8], c: "#FFD09A", i: 2.0, ombre: 0.6 }, appoint: ["#FFF0E0", 0.2], lampes: [lp([HUBLOT[0] - 0.25, 0.75, -0.75], "#FFE2B4", 2.2, 5)] };
    case "hopital": return { ...J.interieur, envI: 0.34, hemi: ["#FFF2DE", "#C8A888", 0.86], soleil: { dir: [-0.6, 0.8, 0.7], c: "#FFE8B8", i: 1.7, ombre: 0.6 }, appoint: ["#FFF4E8", 0.24], lampes: [lp([-3.9, 3.0, -3.6], "#FFF0C8", 9, 9), lp([1.5, 4.4, 2.2], "#FFEBCC", 14, 12)] };
    case "stade": {
      const f = feuVasque(d, T), v = 0.88 + 0.12 * Math.sin(T * 17) * Math.sin(T * 11.3), a = qui(jeu(d, T), "ali"), allume = s !== "VAS-01" && s !== "VAS-02" && s !== "VAS-03" && s !== "VAS-04", tp: V3 = allume && a ? pt(torcheM(a, "d", inclinaison(d, T, s)), [0.1, 1.15, 0.5]) : [0, 3, 3], sortie = s === "VAS-04" ? k01(T, k.lui - 0.55, k.lui) : 1;
      return { ...J.nuit, ciel: { ...J.nuit.ciel, zen: "#0C1438", mil: "#22326E", hor: "#4A5C9A" }, envI: 0.32, hemi: [mc("#8E9EDC", "#F0B070", 0.62 * f), mc("#66607A", "#8A5434", 0.6 * f), mel(0.88, 1.0, f)], soleil: { dir: f > 0.5 ? [-0.75, 0.9, 0.35] : [0.45, 0.8, 0.85], c: mc("#CCD8FF", "#FFBE70", f), i: mel(s === "VAS-04" ? mel(0.75, 1.35, sortie) : 1.3, 2.1, f), ombre: 0.65 }, appoint: [mc("#E8E8FF", "#FFE0BC", f), s === "VAS-04" ? mel(0.16, 0.32, sortie) : 0.32],
        lampes: [lp([VASQUE[0], VASQUE[1] + 3.4, VASQUE[2]], "#FF9E42", 900 * f * v + 0.01, 120), lp(tp, "#FFB25A", allume ? 5.5 * v : 0.01, 9), lp([0, 6.2, 2.4], "#FFF4E2", 24 * sortie * (1 - 0.4 * f), 14), lp([-4.6, 3.2, 3.6], "#9AB4FF", 10, 12), lp([1.8, 3.4, -3.8], mc("#8AA4FF", "#FFB060", f), 14, 10)] };
    }
    case "remise": return s === "VAS-10" ? { ...J.interieurNuit, envI: 0.26, hemi: ["#C8B4B8", "#5A3E44", 0.6], soleil: { dir: [0.4, 0.95, 0.6], c: "#FFE4BC", i: 1.45, ombre: 0.75 }, appoint: ["#FFEAD8", 0.2], lampes: [lp([-13.6, 3.9, 1.5], "#FFE8C0", 14, 9), lp([-15.6, 3.2, -1.2], "#FFD0A0", 7, 8), lp([-12.3, 2.9, 0.5], "#FFE2C0", 9, 6)] } : { ...J.interieur, envI: 0.32, hemi: ["#F0D8BC", "#8A6448", 0.7], soleil: { dir: [0.35, 0.85, 0.75], c: "#FFECC8", i: 1.65, ombre: 0.7 }, appoint: ["#FFF0E0", 0.26], lampes: [lp([-2.6, 5.4, 2.4], "#FFE2B0", 22, 14), lp([3, 4.6, -3.4], "#FFC47A", 15, 11)] };
    default: return { ...J.interieur, ciel: { ...J.interieur.ciel, zen: "#7AA6D4" }, envI: 0.36, hemi: ["#E0EEFA", "#8E9CAC", 0.84], soleil: { dir: [0.35, 0.85, 0.75], c: "#FFF4E0", i: 1.45, ombre: 0.55 }, appoint: ["#FFF4E8", 0.24], lampes: [lp([0, 4.6, -4.4], "#BFE2FF", 22, 16), lp([-2.4, 4.2, 2.2], "#FFEBCC", 13, 11)] };
  }
}

export const LIEU: LieuAtelier = {
  id: "epreuves",
  ou: (d, T) => ouDe(H.seg(d, T)),
  acteurs: (d, T) => jeu(d, T).acts,
  fixe: memoLieu((ou) => (DECOR[ou as Ou] ?? DECOR.armee)()),
  mobile: (d, T, ou) => {
    const L = liste();
    if (ou === "porte") battants(L, H.seg(d, T) === "POR-01" ? PORTE_MAX : H.seg(d, T) === "POR-03" || H.seg(d, T) === "POR-04" ? 0 : angleP(d, T));
    if (ou === "chicago") cordes(L, RINGC, T, RCHI);
    return L;
  },
  effets: (d, T, cam, ou) => dessinerEffets(d, T, cam, ou as Ou),
  lumiere,
};
