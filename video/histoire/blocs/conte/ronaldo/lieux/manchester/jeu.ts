/**
 * Lieu « manchester » (vidéo Ronaldo, agent C) — chorégraphie : pour chaque instant, le plan courant, le décor actif, les personnages (poses),
 * les ballons, l'écran géant, la pluie, l'ambiance lumineuse et les accessoires. Fonctions pures du temps (aucun React ; les objets portés sont
 * désignés par un nom). Ronaldo : `T_CR_MANCHESTER` (rouge uni), `T_CR_COSTUME` (en civil), échelle `E_CR`. Coéquipiers rouges génériques ;
 * adversaires génériques : blanc / bleu marine (2003 et championnat), bleu roi (finale de Moscou). L'entraîneur et tous les autres sont des
 * silhouettes génériques, jamais ressemblantes, sans visage réaliste. AUCUN geste de célébration signature : bras levés, sauts, coupe soulevée.
 */
import type { V3 } from "../../../../geo";
import type { Pose, Teinte, Tenue } from "../../../../avatar";
import type { Fig } from "./outils";
import type { EtatEcran } from "./toile";
import type { Forme } from "./trophees";
import { E_CR, T_CR_COSTUME, T_CR_MANCHESTER } from "../../cast";
import {
  poseApplaudit, poseAssisRecueilli, poseBrasEcartes, poseCelebre, poseCourse, poseDebout, poseEnfile, poseEpaules, poseFrappe, poseGardien,
  poseLace, poseMainsHanches, poseMarche, poseParapluie, posePlongeon, poseSac, poseSalue, poseSouleve, poseTete, poseTient, melPose,
} from "./poses";
import {
  AE, ALIGN_X, BALLE_SPOT, BANC, BUS_X, C02_A, C02_B, C02_C, C03_A, C03_B, C04_A, C04_B, C05_CR, COACH, COUPES_D04, D02_CR, D03_FIN, D04_T1,
  D04_T2, D05_BALLE, D05_CIBLE, D05_MUR_X, D06_CR, D09_CENTRE, D09_CIBLE, D09_CR, D09_TETE, D12_CR, D15_B0, D15_B1, GARDIEN_X, H_ASSISE, LIGNE_Z,
  PI, PORTE, R, R01_A, R01_B, SA, TR, TR_BUT_X, VE, avion, borne, busZ, conduite, kT, lisse, mel, mel3, trajet, type Ev,
} from "./pos";
import { DEBUTS } from "./histoire";

// ------------------------------------------------------------------ tenues
const PEAUX = ["#E8BE98", "#C9966C", "#8A5A3C", "#F0C8A4", "#A8714A", "#D9AE8B", "#6B4630"];
const CHEVS = ["#17120F", "#3A2A20", "#7A5A38", "#0C0A09", "#5A3A22", "#2A1E16", "#B08050"];
const ROUGE = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#BF2430", bas: "#F2F2F2", chaussures: "#1C1C1C", cheveux });
const BLANC = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#ECECEC", bas: "#1F2B4E", chaussures: "#1A1A1A", cheveux });
const ROI = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#2448AE", bas: "#2448AE", chaussures: "#F2F2F2", cheveux });
const tenues = (f: (p: string, c: string) => Tenue, n: number, g: number) => Array.from({ length: n }, (_, i) => f(PEAUX[(i * 3 + g) % PEAUX.length], CHEVS[(i * 5 + g) % CHEVS.length]));
const T_ROUGE = tenues(ROUGE, 10, 1);
const T_BLANC = tenues(BLANC, 10, 2);
const T_ROI = tenues(ROI, 10, 4);
const G_ROUGE: Tenue = { genre: "figurant", peau: "#E8BE98", haut: "#2C3036", bas: "#2C3036", chaussures: "#1A1A1A", cheveux: "#3A2A20" };
const G_ADV: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#D8C23A", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#17120F" };
const G_ROI: Tenue = { genre: "figurant", peau: "#F0C8A4", haut: "#3E4B5E", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#5A3A22" };
/** l'entraîneur : silhouette générique (long manteau sombre, écharpe), JAMAIS ressemblante */
const T_COACH: Tenue = { genre: "figurant", peau: "#D9AE8B", haut: "#1E2028", bas: "#22242A", chaussures: "#121214", cheveux: "#4A4038", manteau: "#1B1D24", echarpe: "#3A3D46" };
const T_REMPL: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#8E1C24", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#17120F" };
const PASSANTS: Tenue[] = [
  { genre: "figurant", peau: "#E8BE98", haut: "#3A4250", bas: "#2A2E36", chaussures: "#141414", cheveux: "#3A2A20", manteau: "#2E3542" },
  { genre: "dame", peau: "#F0C8A4", haut: "#6E4A5A", bas: "#2A2A30", bas2: "#2A2A30", chaussures: "#1A1A1A", cheveux: "#7A5A38", manteau: "#5A3E4A" },
  { genre: "figurant", peau: "#8A5A3C", haut: "#4A5A3A", bas: "#2E2E2E", chaussures: "#141414", cheveux: "#0C0A09", manteau: "#3E4A30" },
  { genre: "dame", peau: "#D9AE8B", haut: "#2F4A6A", bas: "#30343C", bas2: "#30343C", chaussures: "#1A1A1A", cheveux: "#2A1E16", manteau: "#2A3E58" },
  { genre: "figurant", peau: "#C9966C", haut: "#5A4A3A", bas: "#2A2E36", chaussures: "#141414", cheveux: "#5A3A22", manteau: "#4A3C2E" },
];
const ECH = [1.0, 1.03, 0.98, 1.05, 1.01, 0.99, 1.04, 1.02, 0.97, 1.06];
/** couleurs des plaques de l'écran géant */
export const C_ROUGE = "#C3222C";
export const C_BLANC = "#ECECEC";
export const C_ROI = "#2448AE";

// ------------------------------------------------------------------ état
export type Decor = "stade" | "rue" | "entr" | "vest" | "salle" | "aero" | "moscou";
export type Balle = { p: V3; roule: number; T: number; lueur?: number };
export type CoupeD = { p: V3; forme: Forme; allume: number; eclat: number; echelle?: number; sansSocle?: boolean };
export type EtatJeu = {
  tab: string;
  decor: Decor;
  figs: Fig[];
  balles: Balle[];
  trainee?: V3[];
  ecran: EtatEcran;
  /** gonflement des filets (stade : but −x, but +x ; terrain d'entraînement) */
  filet: [number, number];
  filetTR: number;
  /** intensité de la pluie (0..1) et temps de la pluie (ralenti) */
  pluie: number;
  Tp: number;
  foule: "assis" | "debout" | "bras";
  /** teinte générale du décor (gris de pluie, soir, nuit, été, crépuscule) et allumage des projecteurs (0..1) */
  teinte: Teinte;
  projecteurs: number;
  coupes: CoupeD[];
  veste?: boolean;
  bus?: number;
  avion?: { p: V3; tangage: number };
  /** porte du vestiaire : 0 = ouverte, 1 = fermée */
  porte?: number;
  confettis?: number;
  maillot?: boolean;
  titres: Array<{ t: string; sous?: string; o: number; y?: number; w?: number; dyn?: string }>;
};

const ID = DEBUTS.map((d) => d[0]);
export function tableau(T: number, ev: Ev): number {
  let n = 0;
  for (let i = 0; i < ID.length; i++) if (T >= ev[`man_${ID[i]}`]) n = i;
  return n;
}
const fen = (T: number, a: number, b: number, f = 0.35) => lisse((T - a) / f) * (1 - lisse((T - (b - f)) / f));

// teintes d'ambiance
const GRIS: Teinte = [0.84, 0.87, 0.94];
const FROID: Teinte = [0.66, 0.72, 0.84];
const NUIT: Teinte = [0.6, 0.64, 0.78];
const ETE: Teinte = [1.06, 1.03, 0.97];
const CREP: Teinte = [0.78, 0.66, 0.68];
const INT: Teinte = [0.95, 0.95, 0.98];
const melT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ aides
const RY_PX = PI / 2;
const RY_MX = -PI / 2;
function fig(id: string, tenue: Tenue, p: V3, ry: number, pose: Pose, echelle = 1, plus: Partial<Fig> = {}): Fig {
  return { id, tenue, p, ry, pose, echelle, graine: (id.length * 0.37 + id.charCodeAt(id.length - 1) * 0.013) % 1, ...plus };
}
const cr = (p: V3, ry: number, pose: Pose, plus: Partial<Fig> = {}, tenue: Tenue = T_CR_MANCHESTER) => fig("manchester.cr", tenue, p, ry, pose, E_CR, { emotion: "resolu", ...plus });
/** coureur rectiligne (course si rapide, marche sinon) */
function coureur(id: string, tenue: Tenue, ech: number, T: number, t0: number, t1: number, a: V3, b: V3, plus: Partial<Fig> = {}, final?: Pose): Fig {
  const tr = trajet(T, t0, t1, a, b);
  const course = tr.v > 3.4;
  const pose = tr.v > 0.01 ? (course ? poseCourse(tr.dist * 2.86 * 0.78) : poseMarche(tr.dist * 2.86)) : final ?? poseDebout(T, ech * 3);
  return fig(id, tenue, tr.p, tr.v > 0.01 ? tr.ry : plus.ry ?? tr.ry, pose, ech, plus);
}
/** joueur qui flâne autour d'un point (petits déplacements lents, regard vers `vise`) */
function flane(id: string, tenue: Tenue, ech: number, T: number, c: V3, vise: V3, g: number): Fig {
  const dx = Math.sin(T * 0.35 + g * 4.1) * 1.4;
  const dz = Math.cos(T * 0.29 + g * 2.7) * 1.1;
  const p: V3 = [c[0] + dx, 0, c[2] + dz];
  const v = Math.hypot(Math.cos(T * 0.35 + g * 4.1) * 0.49, Math.sin(T * 0.29 + g * 2.7) * 0.32);
  return fig(id, tenue, p, Math.atan2(vise[0] - p[0], vise[2] - p[2]), v > 0.25 ? poseMarche(T * 5 + g * 3, 0.6) : poseDebout(T, g * 5), ech);
}
/** points d'élan (S0) et d'appui (S1) d'une frappe depuis `spot` dans la direction `ry` */
function elan(spot: V3, ry: number): { S0: V3; S1: V3 } {
  const dir: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  return {
    S0: [spot[0] - dir[0] * 3.6 - dir[2] * 1.6, 0, spot[2] - dir[2] * 3.6 + dir[0] * 1.6],
    S1: [spot[0] - dir[0] * 0.75 - dir[2] * 0.35, 0, spot[2] - dir[2] * 0.75 + dir[0] * 0.35],
  };
}
/** Frappe : élan (tK − 0,8 → tK − 0,3), frappe à tK depuis `spot` (ballon) dans la direction `ry`. */
function frappeur(id: string, tenue: Tenue, ech: number, T: number, tK: number, spot: V3, ry: number, plus: Partial<Fig> = {}): Fig {
  const { S0, S1 } = elan(spot, ry);
  const ta = tK - 0.8;
  const tb = tK - 0.3;
  if (T < ta) return fig(id, tenue, S0, ry + 0.3, poseDebout(T, 1.3), ech, plus);
  if (T < tb) {
    const tr = trajet(T, ta, tb, S0, S1);
    return fig(id, tenue, tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78), ech, plus);
  }
  const k = borne((T - (tK - 0.33)) / 0.66);
  const base = poseFrappe(k);
  const pose = T < tK - 0.33 ? melPose(poseCourse(3.2 * 2.86 * 0.78), base, kT(T, tb, tK - 0.33)) : base;
  return fig(id, tenue, S1, ry - 0.08, pose, ech, plus);
}
/** Plusieurs frappes enchaînées par le même joueur : entre deux frappes, il revient (course ou marche) au point d'élan suivant. */
function enchaine(id: string, tenue: Tenue, ech: number, T: number, tirs: Array<{ tK: number; spot: V3; ry: number }>, plus: Partial<Fig> = {}): Fig {
  let i = tirs.findIndex((t) => T < t.tK + 0.45);
  if (i < 0) i = tirs.length - 1;
  const t = tirs[i];
  if (i > 0 && T < t.tK - 0.8) {
    const a = elan(tirs[i - 1].spot, tirs[i - 1].ry).S1;
    const b = elan(t.spot, t.ry).S0;
    const tr = trajet(T, tirs[i - 1].tK + 0.45, t.tK - 0.8, a, b);
    const pose = tr.v > 3.4 ? poseCourse(tr.dist * 2.86 * 0.78) : tr.v > 0.01 ? poseMarche(tr.dist * 2.86) : poseDebout(T, 0.4);
    return fig(id, tenue, tr.p, tr.v > 0.01 ? tr.ry : t.ry + 0.3, pose, ech, plus);
  }
  return frappeur(id, tenue, ech, T, t.tK, t.spot, t.ry, plus);
}
/** Ballon frappé de `a` vers `c` (durée `d`, flèche `h`), puis au fond du filet (fond à x = `fond`) et retombe ; immobile avant tK. */
function vol(T: number, tK: number, a: V3, c: V3, d: number, h: number, fond: number): V3 {
  if (T < tK) return a;
  const u = (T - tK) / d;
  if (u <= 1) {
    const p = mel3(a, c, u);
    return [p[0], p[1] + h * Math.sin(PI * u), p[2]];
  }
  const v = (T - tK - d) / 0.16;
  if (v < 1) return [mel(c[0], fond, v), c[1], c[2] + 0.3 * v];
  const w = Math.min(1, ((v - 1) * 0.16) / 0.45);
  return [fond - 0.5 * w, Math.max(R, c[1] * (1 - w * w)), c[2] + 0.3];
}
/** gonflement du filet après l'arrivée du ballon à `tN` */
const gonfle = (T: number, tN: number) => (T > tN ? Math.sin((T - tN) * 14) * Math.exp(-(T - tN) * 3) * 0.25 + 0.12 * Math.exp(-(T - tN) * 1.2) : 0);
/** gardien (attente puis plongeon vers z = côté) */
function gardien(id: string, tenue: Tenue, T: number, base: V3, ry: number, tD: number, cote: number, gants = "#E8E8E8"): Fig {
  if (T < tD) return fig(id, tenue, [base[0], 0, base[2] + Math.sin(T * 2.2) * 0.25], ry, poseGardien(T, 0.4), 1.04, { gants, emotion: "resolu" });
  const k = borne((T - tD) / 0.42);
  const lat = cote * 2.9 * lisse(k);
  const haut = 0.9 * Math.sin(PI * Math.min(1, k)) + (k >= 1 ? 0.42 : 0.42 * k);
  return fig(id, tenue, [base[0], haut, base[2] + lat], ry, posePlongeon(k), 1.04, { gants, emotion: "resolu", roulis: (ry > 0 ? -1 : 1) * cote * 1.45 * lisse(k), ombre: 0.3 });
}
/** Passants sous la pluie dans la rue (trottoirs x = ±10,6), parapluies ouverts (`ouvert` 0..1) ; `fuite` = ils sortent du champ. */
function passants(T: number, ouvert: number): Fig[] {
  const out: Fig[] = [];
  for (let i = 0; i < 12; i++) {
    const sg = i % 2 ? 1 : -1;
    const sens = i % 3 === 0 ? 1 : -1;
    const v = 2.4 + (i % 4) * 0.35;
    const z0 = 120 + ((i * 37.3) % 190);
    const z = 120 + ((((z0 - 120 + sens * v * T) % 200) + 200) % 200);
    const x = sg * (10.3 + ((i * 0.37) % 0.9));
    const ph = T * v * 1.9 + i;
    const pose = ouvert > 0.5 ? poseParapluie(ph) : poseMarche(ph, 0.8);
    out.push(fig(`manchester.pass${i}`, PASSANTS[i % PASSANTS.length], [x, 0, z], sens > 0 ? 0 : PI, pose, 0.95 + (i % 3) * 0.04, {
      objet: ouvert > 0.02 ? `parapluie${i % 4}` : undefined,
      objetPos: [-0.42, 1.65, 0.5],
      objetEchelle: Math.max(0.02, ouvert),
      ombre: 0.25,
    }));
  }
  return out;
}
/** Deux équipes réparties sur la pelouse (positions d'attente animées), sans le joueur central. */
function equipes(T: number, A: Tenue[], B: Tenue[], gA?: Tenue, gB?: Tenue, sauf: number[] = []): Fig[] {
  const out: Fig[] = [];
  const posA: Array<[number, number]> = [[-30, -14], [-32, 12], [-14, -26], [-12, 4], [-6, 22], [8, -8], [14, 14], [24, -4], [-22, 0], [30, 18]];
  const posB: Array<[number, number]> = [[34, -14], [36, 10], [18, -22], [16, 2], [10, 24], [-4, -12], [-10, 10], [-20, -6], [26, 0], [-26, 18]];
  posA.forEach(([x, z], i) => !sauf.includes(i) && out.push(flane(`manchester.a${i}`, A[i % A.length], ECH[i], T, [x, 0, z], [x + 20, 0, z * 0.6], i * 0.7)));
  posB.forEach(([x, z], i) => out.push(flane(`manchester.b${i}`, B[i % B.length], ECH[(i + 3) % 10], T, [x, 0, z], [x - 20, 0, z * 0.6], i * 0.9 + 3)));
  if (gA) out.push(fig("manchester.ga", gA, [-GARDIEN_X, 0, Math.sin(T * 0.7) * 1.5], RY_PX, poseGardien(T, 0.2), 1.04, { gants: "#E8E8E8" }));
  if (gB) out.push(fig("manchester.gb", gB, [GARDIEN_X, 0, Math.sin(T * 0.6) * 1.5], RY_MX, poseGardien(T, 0.6), 1.04, { gants: "#E8E8E8" }));
  return out;
}

// ------------------------------------------------------------------ tableaux
export function etatJeu(T: number, ev: Ev): EtatJeu {
  const ti = tableau(T, ev);
  const tab = ID[ti];
  const e: EtatJeu = {
    tab, decor: "stade", figs: [], balles: [], ecran: { ca: C_ROUGE, cb: C_BLANC }, filet: [0, 0], filetTR: 0, pluie: 0, Tp: T, foule: "debout",
    teinte: GRIS, projecteurs: 0.3, coupes: [], titres: [],
  };
  const F = e.figs;
  const t0 = ev[`man_${tab}`];
  const suivant = ti + 1 < ID.length ? ev[`man_${ID[ti + 1]}`] : ev.man_fin_r;
  const t1 = tab === "c05" ? ev.man_fin_c : tab === "d15" ? ev.man_fin_d : tab === "r03" ? ev.man_fin_r : suivant;
  const tit = (t: string, sous: string | undefined, a: number, b: number, y = 0.3, w = 0.42, dyn?: string) => e.titres.push({ t, sous, o: fen(T, a, b), y, w, dyn });

  switch (tab) {
    // ================================================================ SCÈNE 2 — arrivée en Angleterre
    case "c01": {
      // vue aérienne de la ville de briques jusqu'au stade ; les joueurs en place, Ronaldo prêt à entrer
      F.push(...equipes(T, T_ROUGE, T_BLANC, G_ROUGE, G_ADV));
      F.push(cr(C02_A, 0, poseDebout(T, 0.3)));
      e.balles.push({ p: [0, R, 0], roule: 0, T });
      e.ecran = { ca: C_ROUGE, cb: C_BLANC, a: "0", b: "0" };
      tit("16 AOÛT 2003", undefined, ev.man_aout03, t1 + 0.6, 0.3, 0.44);
      break;
    }
    case "c02": {
      // il entre en jeu, reçoit le ballon et l'emmène vers +x ; l'écran affiche « 4 – 0 »
      const tA = t0 + 1.1;
      const tB = t0 + 3.6;
      if (T < tA) {
        const tr = trajet(T, t0, tA, C02_A, C02_B);
        F.push(cr(tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78)));
        e.balles.push({ p: mel3([-16, R, -24], [C02_B[0] + 0.6, R, C02_B[2] + 0.6], 1 - (1 - kT(T, t0, tA)) ** 2), roule: 1.2, T });
      } else {
        const c = conduite(T, tA, tB, C02_B, C02_C);
        F.push(cr(c.p, c.ry, c.v > 0 ? poseCourse(c.dist * 2.86 * 0.78) : poseMainsHanches(T, 1)));
        e.balles.push({ p: c.balle, roule: c.v > 0 ? 1.6 : 0, T });
      }
      F.push(...equipes(T, T_ROUGE, T_BLANC, G_ROUGE, G_ADV, [5, 3]));
      F.push(coureur("manchester.d1", T_BLANC[7], 1.02, T, t0 + 1.0, t0 + 2.6, [12, 0, -10], [7, 0, -22]));
      F.push(coureur("manchester.d2", T_BLANC[8], 1.04, T, t0 + 1.6, t0 + 3.2, [20, 0, -8], [17, 0, -18]));
      const fin = T >= ev.man_40 - 0.05;
      e.ecran = { ca: C_ROUGE, cb: C_BLANC, a: fin ? "4" : "0", b: "0", flash: fen(T, ev.man_40 - 0.05, ev.man_40 + 0.9, 0.2) };
      e.foule = fin ? "bras" : "debout";
      break;
    }
    case "c03": {
      // l'entraîneur-silhouette applaudit au bord du terrain ; Ronaldo trottine, ballon au pied
      F.push(fig("manchester.coach", T_COACH, COACH, 0.15, poseApplaudit(T, 0.4), 1.0, { emotion: "sourire" }));
      for (let i = 0; i < 3; i++) F.push(fig(`manchester.rp${i}`, T_REMPL, [-16 - 4 + i * 3.2, 0, -52.5], 0, poseApplaudit(T + i, i), 0.98, { ombre: 0.2 }));
      const c = conduite(T, t0, t1, C03_A, C03_B);
      F.push(cr(c.p, c.ry, poseCourse(c.dist * 2.86 * 0.6)));
      e.balles.push({ p: c.balle, roule: 1.2, T });
      F.push(...equipes(T, T_ROUGE, T_BLANC, G_ROUGE, G_ADV, [2, 3]));
      e.ecran = { ca: C_ROUGE, cb: C_BLANC, a: "4", b: "0" };
      e.foule = "bras";
      break;
    }
    case "c04": {
      // la ville sous la pluie : rue de briques, parapluies, bus à impériale ; Ronaldo, sac sur l'épaule, marche vers le stade
      e.decor = "rue";
      e.pluie = 1;
      e.teinte = FROID;
      const tr = trajet(T, t0, t1, C04_A, C04_B);
      F.push(cr(tr.p, PI, poseSac(tr.dist * 2.86), { objet: "sac", objetPos: [-0.62, 1.3, -0.1] }));
      F.push(...passants(T, 1));
      e.bus = busZ(T, t0 + 0.2);
      break;
    }
    case "c05": {
      // seul sur le terrain d'entraînement trempé, il frappe des ballons, encore et encore
      e.decor = "entr";
      e.pluie = 1;
      e.teinte = FROID;
      const tirs = [t0 + 0.75, t0 + 2.55, t0 + 4.35];
      const spot: V3 = [C05_CR[0] + 0.9, R, C05_CR[2]];
      const cibles: V3[] = [[TR_BUT_X + 0.2, 1.3, -2.6], [TR_BUT_X + 0.2, 2.9, 3.0], [TR_BUT_X + 0.2, 0.9, 1.2]];
      F.push(enchaine("manchester.cr", T_CR_MANCHESTER, E_CR, T, tirs.map((tK) => ({ tK, spot, ry: RY_PX - 0.02 })), { emotion: "resolu" }));
      const tas: V3 = [C05_CR[0] - 2.2, R, C05_CR[2] - 2.6];
      tirs.forEach((tK, i) => {
        const tPose = i === 0 ? -1 : tirs[i - 1] + 0.7;
        let p: V3;
        if (T < tPose) p = [tas[0] + (i % 2) * 0.7, R, tas[2] + i * 0.7];
        else if (T < tK) p = mel3([tas[0], R, tas[2]], spot, lisse((T - tPose) / 0.55));
        else p = vol(T, tK, spot, [cibles[i][0], cibles[i][1], cibles[i][2]], 0.48, 0.35, TR_BUT_X + 2.3);
        e.balles.push({ p, roule: T > tK ? 2.4 : T > tPose ? 1 : 0, T });
      });
      for (let j = 0; j < 3; j++) e.balles.push({ p: [tas[0] + 0.7 + j * 0.72, R, tas[2] - 1.6 - (j % 2) * 0.6], roule: 0, T });
      e.filetTR = Math.max(...tirs.map((tK) => gonfle(T, tK + 0.48)));
      break;
    }
    // ================================================================ SCÈNE 3 — l'ascension
    case "d01": {
      // vestiaire : il lace ses crampons ; deux coéquipiers génériques ; la pluie sur les fenêtres hautes
      e.decor = "vest";
      e.teinte = INT;
      F.push(cr([VE[0] - 1.5, 0, VE[2] - 0.85], 0, poseLace(T, 1.25 / E_CR)));
      F.push(fig("manchester.v1", T_ROUGE[3], [VE[0] + 6.2, 0, VE[2] - 3.4], 0.3, poseEnfile(T), 1.02));
      F.push(fig("manchester.v2", T_ROUGE[6], [VE[0] - 9, 0, VE[2] - 0.85], 0.2, poseAssisRecueilli(T, 1.25, 0.2), 0.99));
      e.balles.push({ p: [VE[0] + 1.6, R, VE[2] + 0.9], roule: 0, T });
      e.pluie = 0.35;
      break;
    }
    case "d02": {
      // 2005 : le banc sous la pluie, la veste verte du père ; Ronaldo assis à l'autre bout, tête baissée (sobre)
      e.decor = "entr";
      e.pluie = 0.85;
      e.teinte = FROID;
      e.projecteurs = 0;
      e.veste = true;
      F.push(cr(D02_CR, PI, poseAssisRecueilli(T, H_ASSISE / E_CR, lisse((T - t0) / 1.5)), { emotion: "triste", ombre: 0.25 }));
      tit("2005", undefined, t0 + 0.15, ev.man_vingt, 0.3, 0.28);
      break;
    }
    case "d03": {
      // mais il continue d'avancer : il se relève et s'éloigne vers les lumières du stade ; la veste reste sur le banc
      e.decor = "entr";
      e.pluie = mel(0.8, 0.35, kT(T, t0, t1));
      e.teinte = melT(FROID, GRIS, kT(T, t0, t1));
      e.projecteurs = 0.6;
      e.veste = true;
      const tl = t0 + 0.85;
      if (T < tl) {
        const k = kT(T, t0 + 0.1, tl);
        F.push(cr(D02_CR, PI, melPose(poseAssisRecueilli(T, H_ASSISE / E_CR, 1 - k), poseDebout(T, 0.2), lisse(k * 1.2 - 0.2)), { emotion: "resolu" }));
      } else {
        const tr = trajet(T, tl, t1 + 0.8, D02_CR, D03_FIN);
        F.push(cr(tr.p, tr.ry, poseMarche(tr.dist * 2.86, 0.95), { emotion: "resolu" }));
      }
      e.balles.push({ p: [D02_CR[0] - 1.3, R, D02_CR[2] - 1.6], roule: 0, T });
      break;
    }
    case "d04": {
      // saison après saison : deux buts filmés derrière le filet, puis trois coupes génériques de champion s'allument (« 3 »)
      const tK1 = t0 + 0.75;
      const tK2 = t0 + 2.6;
      const fond = 73.2;
      const c1: V3 = [70.3, 1.5, -3.4];
      const c2: V3 = [70.3, 2.9, 4.1];
      F.push(enchaine("manchester.cr", T_CR_MANCHESTER, E_CR, T, [
        { tK: tK1, spot: [D04_T1[0] + 0.9, R, D04_T1[2]], ry: RY_PX - 0.25 },
        { tK: tK2, spot: [D04_T2[0] + 0.9, R, D04_T2[2]], ry: RY_PX + 0.25 },
      ]));
      e.balles.push({ p: vol(T, tK1, [D04_T1[0] + 0.9, R, D04_T1[2]], c1, 0.42, 0.25, fond), roule: T > tK1 ? 2.5 : 0, T });
      if (T > tK1 + 0.4) e.balles.push({ p: vol(T, tK2, [D04_T2[0] + 0.9, R, D04_T2[2]], c2, 0.42, 0.25, fond), roule: T > tK2 ? 2.5 : 0, T });
      const gk = T < tK2 - 0.3 ? gardien("manchester.gb", G_ADV, T, [GARDIEN_X, 0, 0], RY_MX, tK1 + 0.08, 1) : gardien("manchester.gb", G_ADV, T, [GARDIEN_X, 0, 0], RY_MX, tK2 + 0.08, -1);
      F.push(gk);
      F.push(flane("manchester.b1", T_BLANC[1], 1.02, T, [60, 0, 14], [50, 0, 0], 1));
      F.push(flane("manchester.b2", T_BLANC[2], 1.04, T, [62, 0, 10], [50, 0, 0], 2));
      F.push(flane("manchester.a1", T_ROUGE[1], 1.0, T, [44, 0, 16], [60, 0, 0], 3));
      e.filet = [0, Math.max(gonfle(T, tK1 + 0.42), gonfle(T, tK2 + 0.42))];
      e.foule = (T > tK1 + 0.42 && T < tK1 + 1.6) || T > tK2 + 0.42 ? "bras" : "debout";
      const ks = [ev.man_trois, ev.man_trois + 0.45, ev.man_trois + 0.9];
      COUPES_D04.forEach((p, i) => e.coupes.push({ p, forme: "coupe", allume: lisse((T - ks[i]) / 0.35), eclat: fen(T, ks[i], ks[i] + 0.7, 0.15), echelle: 1.15 }));
      e.ecran = { ca: C_ROUGE, cb: C_BLANC };
      tit("3", undefined, ks[2] + 0.2, t1 + 0.6, 0.3, 0.34);
      break;
    }
    case "d05": {
      // 2007-2008 : coup franc au-dessus du mur, en pleine lucarne (stade de nuit)
      e.teinte = NUIT;
      e.projecteurs = 1;
      const tK = t0 + 1.55;
      F.push(frappeur("manchester.cr", T_CR_MANCHESTER, E_CR, T, tK, D05_BALLE, Math.atan2(D05_CIBLE[0] - D05_BALLE[0], D05_CIBLE[2] - D05_BALLE[2])));
      // trajectoire : bézier quadratique au-dessus du mur (effet)
      const d = 0.8;
      const ctrl: V3 = [D05_MUR_X + 1, 7.4, -9.5];
      let p: V3 = D05_BALLE;
      if (T >= tK) {
        const u = Math.min(1, (T - tK) / d);
        const a = mel3(D05_BALLE, ctrl, u);
        const b = mel3(ctrl, D05_CIBLE, u);
        p = mel3(a, b, u);
        if (T > tK + d) {
          const v = Math.min(1, (T - tK - d) / 0.16);
          const w = Math.min(1, Math.max(0, (T - tK - d - 0.16) / 0.45));
          p = [mel(D05_CIBLE[0], 73.0, v) - 0.5 * w, Math.max(R, D05_CIBLE[1] * (1 - w * w)), D05_CIBLE[2] + 0.3 * v];
        }
      }
      e.balles.push({ p, roule: T > tK ? 3 : 0, T });
      if (T > tK && T < tK + d) e.trainee = [0.03, 0.06, 0.09].map((dt) => {
        const u = Math.max(0, (T - dt - tK) / d);
        return mel3(mel3(D05_BALLE, ctrl, u), mel3(ctrl, D05_CIBLE, u), u);
      });
      // le mur : quatre défenseurs qui sautent
      for (let i = 0; i < 4; i++) {
        const saut = T > tK + 0.08 ? Math.max(0, Math.sin(PI * Math.min(1, (T - tK - 0.08) / 0.55))) * 0.9 : 0;
        F.push(fig(`manchester.mur${i}`, T_BLANC[i], [D05_MUR_X, saut, -8.4 + i * 1.25], RY_MX - 0.25, melPose(poseDebout(T, i), poseCelebre(0, i), saut > 0.1 ? 0.6 : 0), ECH[i], { ombre: 0.3 }));
      }
      F.push(gardien("manchester.gb", G_ADV, T, [GARDIEN_X, 0, -1], RY_MX, tK + 0.35, 1));
      F.push(flane("manchester.a2", T_ROUGE[2], 1.02, T, [52, 0, 8], [60, 0, 0], 4));
      F.push(flane("manchester.a3", T_ROUGE[4], 1.0, T, [48, 0, -18], [60, 0, 0], 5));
      e.filet = [0, gonfle(T, tK + d)];
      e.foule = T > tK + d ? "bras" : "debout";
      e.ecran = { ca: C_ROUGE, cb: C_BLANC };
      tit("2007-2008", undefined, ev.man_0708, t1 + 0.5, 0.3, 0.42);
      break;
    }
    case "d06": {
      // trente-et-un buts en trente-quatre matchs, meilleur buteur : célébration sobre, compteurs
      e.teinte = NUIT;
      e.projecteurs = 1;
      F.push(cr(D06_CR, -2.4, poseBrasEcartes(T, 0.3), { emotion: "sourire" }));
      [[44, 0, 18], [50, 0, 2], [46, 0, 26]].forEach((a, i) => F.push(coureur(`manchester.a${i}`, T_ROUGE[i + 2], ECH[i], T, t0, t0 + 2.2, a as V3, [D06_CR[0] - 2.2 + i * 1.6, 0, D06_CR[2] - 2.6 + (i % 2) * 4.8], {}, poseCelebre(T, i))));
      e.balles.push({ p: [71.6, R, 1.8], roule: 0, T });
      e.foule = "bras";
      e.ecran = { ca: C_ROUGE, cb: C_BLANC };
      const m = Math.round(34 * kT(T, ev.man_34 - 0.05, ev.man_34 + 0.6));
      const texte = T < ev.man_34 - 0.05 ? "31 BUTS" : `31 BUTS · ${m} MATCHS`;
      e.titres.push({ t: texte, sous: T >= ev.man_meilleur - 0.1 ? "MEILLEUR BUTEUR" : undefined, o: fen(T, t0 + 0.05, t1 + 0.6), y: 0.3, w: 0.62, dyn: "d06" });
      break;
    }
    // ================================================================ MOSCOU 2008 (même cuvette, palette de nuit, pluie fine)
    case "d07": {
      e.decor = "moscou";
      e.teinte = NUIT;
      e.projecteurs = 1;
      e.pluie = 0.45;
      for (let i = 0; i < 9; i++) {
        F.push(fig(`manchester.a${i}`, i === 0 ? T_CR_MANCHESTER : T_ROUGE[i], [-2.6 - i * 2.3, 0, LIGNE_Z], 0, poseDebout(T, i), i === 0 ? E_CR : ECH[i]));
        F.push(fig(`manchester.b${i}`, T_ROI[i], [2.6 + i * 2.3, 0, LIGNE_Z], 0, poseDebout(T, i + 4), ECH[(i + 2) % 10]));
      }
      e.ecran = { ca: C_ROUGE, cb: C_ROI };
      e.balles.push({ p: [0, R, LIGNE_Z + 3], roule: 0, T });
      tit("FINALE", undefined, ev.man_finale, t1 + 0.6, 0.3, 0.36);
      break;
    }
    case "d08": {
      e.decor = "moscou";
      e.teinte = NUIT;
      e.projecteurs = 1;
      e.pluie = 0.45;
      for (let i = 0; i < 9; i++) {
        if (i === 0) F.push(cr([-2.6, 0, LIGNE_Z], 0, poseDebout(T, 0.1)));
        else F.push(fig(`manchester.a${i}`, T_ROUGE[i], [-2.6 - i * 2.3, 0, LIGNE_Z], 0, poseDebout(T, i), ECH[i]));
        F.push(fig(`manchester.b${i}`, T_ROI[i], [2.6 + i * 2.3, 0, LIGNE_Z], 0, poseDebout(T, i + 4), ECH[(i + 2) % 10]));
      }
      e.ecran = { ca: C_ROUGE, cb: C_ROI };
      e.balles.push({ p: [0, R, LIGNE_Z + 3], roule: 0, T });
      tit("MOSCOU — 2008", undefined, ev.man_moscou, t1 + 0.6, 0.3, 0.5);
      break;
    }
    case "d09": {
      // la tête, au RALENTI : centre venu de la droite, Ronaldo s'élève, le ballon file au fond ; « 1 – 0 », puis « 1 – 1 »
      e.decor = "moscou";
      e.teinte = NUIT;
      e.projecteurs = 1;
      const r0 = t0 + 0.1;
      const tau = T < r0 ? T : r0 + (T - r0) * 0.42;
      e.Tp = tau;
      e.pluie = 0.5;
      const tH = r0 + 0.75;
      const tC = tH - 0.95;
      // ballon : centre (tC → tH), tête (tH → tH + 0.45), filet
      let p: V3;
      if (tau < tC) p = D09_CENTRE;
      else if (tau < tH) {
        const u = (tau - tC) / (tH - tC);
        const q = mel3(D09_CENTRE, D09_TETE, u);
        p = [q[0], q[1] + 5.5 * Math.sin(PI * u), q[2]];
      } else p = vol(tau, tH, D09_TETE, D09_CIBLE, 0.45, 0, 73.1);
      e.balles.push({ p, roule: 2.2, T: tau });
      if (tau > tC && tau < tH + 0.45) e.trainee = [0.03, 0.06, 0.09].map((dt) => {
        const tt = Math.max(tC, tau - dt);
        if (tt < tH) {
          const u = (tt - tC) / (tH - tC);
          const q = mel3(D09_CENTRE, D09_TETE, u);
          return [q[0], q[1] + 5.5 * Math.sin(PI * u), q[2]] as V3;
        }
        return vol(tt, tH, D09_TETE, D09_CIBLE, 0.45, 0, 73.1);
      });
      // Ronaldo : course d'appel, saut, tête
      const ks = kT(tau, tH - 0.42, tH + 0.45);
      const saut = Math.sin(PI * ks) * 1.25;
      const appel = trajet(tau, tC, tH - 0.42, [D09_CR[0] - 4.5, 0, D09_CR[2] + 3.5], D09_CR);
      const ry = Math.atan2(D09_CENTRE[0] - D09_CR[0], D09_CENTRE[2] - D09_CR[2]) * 0.35 + RY_PX * 0.65;
      if (tau < tH - 0.42) F.push(cr(appel.p, appel.v > 0 ? appel.ry : ry, appel.v > 0 ? poseCourse(appel.dist * 2.2) : poseDebout(tau, 0.1)));
      else if (ks < 1) F.push(cr([D09_CR[0], saut, D09_CR[2]], ry, poseTete(ks), { ombre: 0.3 }));
      else F.push(cr(D09_CR, ry, poseCelebre(tau, 0.2)));
      // défenseur bleu roi qui saute trop tard, gardien
      const ks2 = kT(tau, tH - 0.3, tH + 0.5);
      F.push(fig("manchester.b1", T_ROI[1], [D09_CR[0] + 1.3, Math.sin(PI * ks2) * 0.8, D09_CR[2] + 1.4], RY_MX + 0.6, poseTete(ks2 * 0.8), 1.03, { ombre: 0.3 }));
      F.push(gardien("manchester.gb", G_ROI, tau, [GARDIEN_X, 0, -0.5], RY_MX, tH + 0.12, 1));
      F.push(flane("manchester.b2", T_ROI[2], 1.02, tau, [60, 0, 8], [56, 0, 0], 2));
      F.push(flane("manchester.a2", T_ROUGE[2], 1.0, tau, [50, 0, 10], [60, 0, 0], 3));
      F.push(coureur("manchester.a3", T_ROUGE[3], 1.01, tau, tC - 1, tC, [60, 0, -36], [62, 0, -31], {}, poseFrappe(kT(tau, tC - 0.33, tC + 0.33))));
      const but = tH + 0.45;
      e.filet = [0, gonfle(tau, but)];
      e.foule = tau > but ? "bras" : "debout";
      const un = T >= ev.man_11 - 0.05;
      e.ecran = tau > but ? { ca: C_ROUGE, cb: C_ROI, a: "1", b: un ? "1" : "0", flash: un ? fen(T, ev.man_11 - 0.05, ev.man_11 + 0.8, 0.2) : fen(tau, but, but + 0.6, 0.15) } : { ca: C_ROUGE, cb: C_ROI, a: "0", b: "0" };
      const tBut = r0 + (but - r0) / 0.42;
      tit("1 – 0", undefined, tBut + 0.1, ev.man_11 - 0.1, 0.3, 0.34);
      tit("1 – 1", undefined, ev.man_11, t1 + 0.5, 0.3, 0.34);
      break;
    }
    case "d10": {
      // il faut aller jusqu'aux tirs au but : alignés au rond central, bras sur les épaules
      e.decor = "moscou";
      e.teinte = NUIT;
      e.projecteurs = 1;
      e.pluie = 0.45;
      for (let i = 0; i < 6; i++) {
        const za = -1.4 - i * 2.0;
        if (i === 2) F.push(cr([ALIGN_X, 0, za], RY_PX, poseEpaules(T, i), { emotion: "inquiet" }));
        else F.push(fig(`manchester.a${i}`, T_ROUGE[i], [ALIGN_X, 0, za], RY_PX, poseEpaules(T, i), ECH[i]));
        F.push(fig(`manchester.b${i}`, T_ROI[i], [ALIGN_X, 0, 1.4 + i * 2.0], RY_PX, poseEpaules(T, i + 3), ECH[(i + 2) % 10]));
      }
      F.push(fig("manchester.ga", G_ROUGE, [GARDIEN_X, 0, 0], RY_MX, poseGardien(T, 0.4), 1.04, { gants: "#E8E8E8" }));
      e.balles.push({ p: BALLE_SPOT, roule: 0, T });
      e.ecran = { ca: C_ROUGE, cb: C_ROI, a: "1", b: "1", sous: "TIRS AU BUT" };
      tit("TIRS AU BUT", undefined, ev.man_tab - 0.25, t1 + 0.5, 0.3, 0.46);
      break;
    }
    case "d11": {
      // au bout du suspense : le dernier tir bleu est arrêté ; pastilles, « 6 – 5 TAB »
      e.decor = "moscou";
      e.teinte = NUIT;
      e.projecteurs = 1;
      e.pluie = 0.45;
      const tK = t0 + 0.95;
      const cible: V3 = [69.6, 0.9, 3.4];
      F.push(frappeur("manchester.b9", T_ROI[5], 1.03, T, tK, BALLE_SPOT, RY_PX + 0.05));
      F.push(gardien("manchester.ga", G_ROUGE, T, [GARDIEN_X, 0, 0], RY_MX, tK + 0.03, 1));
      // ballon arrêté : repoussé par le gardien
      let p: V3 = BALLE_SPOT;
      if (T >= tK) {
        const u = (T - tK) / 0.4;
        if (u <= 1) p = mel3(BALLE_SPOT, cible, u);
        else {
          const v = Math.min(1.6, (T - tK - 0.4) / 0.9);
          p = [cible[0] - 7 * v, R + Math.abs(Math.sin(v * 5)) * 1.6 * Math.exp(-v * 2), cible[2] + 5 * v];
        }
      }
      e.balles.push({ p, roule: T > tK ? 2.5 : 0, T });
      for (let i = 0; i < 5; i++) F.push(fig(`manchester.a${i}`, T_ROUGE[i], [ALIGN_X + 24, 0, -1.4 - i * 2.0], RY_PX, T > tK + 0.5 ? poseCelebre(T, i) : poseEpaules(T, i), ECH[i]));
      const fait = T >= tK + 0.55;
      e.ecran = { ca: C_ROUGE, cb: C_ROI, tabA: "vvrvvvv", tabB: fait ? "vvvvrvr" : "vvvvrv", a: T >= ev.man_65 - 0.05 ? "6" : undefined, b: T >= ev.man_65 - 0.05 ? "5" : undefined, flash: fen(T, ev.man_65 - 0.05, ev.man_65 + 0.9, 0.2) };
      e.foule = fait ? "bras" : "debout";
      tit("6 – 5 TAB", undefined, ev.man_65, t1 + 0.5, 0.33, 0.42);
      break;
    }
    case "d12": {
      // champion d'Europe : explosion de joie, confettis rouges, coupe générique aux grandes anses soulevée
      e.decor = "moscou";
      e.teinte = NUIT;
      e.projecteurs = 1;
      e.pluie = 0.3;
      e.confettis = kT(T, t0, t0 + 0.5);
      const k = kT(T, t0 + 0.5, t0 + 1.5);
      F.push(cr(D12_CR, 0.25, poseSouleve(T, k), { emotion: "sourire", mainD: undefined }));
      const anneau = [[-3.2, -1.2], [3.0, -1.6], [-4.6, 1.0], [4.8, 0.6], [-6.2, -2.6], [6.4, -2.2], [0, -3.6], [-1.8, -4.8]];
      anneau.forEach(([dx, dz], i) => F.push(fig(`manchester.a${i}`, T_ROUGE[i], [D12_CR[0] + dx, 0, D12_CR[2] + dz], Math.atan2(-dx, -dz), poseCelebre(T, i), ECH[i])));
      e.coupes.push({ p: [D12_CR[0] + Math.sin(0.25) * 0.45, 1.75 + 1.75 * lisse(k), D12_CR[2] + Math.cos(0.25) * 0.45], forme: "anses", allume: 1, eclat: 0.3 + 0.4 * fen(T, t0 + 1.4, t0 + 2.4, 0.3), echelle: 0.62, sansSocle: true });
      e.balles.push({ p: [D12_CR[0] + 4, R, D12_CR[2] - 4.5], roule: 0, T });
      e.foule = "bras";
      e.ecran = { ca: C_ROUGE, cb: C_ROI, a: "6", b: "5", sous: "TAB" };
      break;
    }
    case "d13": {
      // la même année : une sphère dorée générique (« 2008 »), Ronaldo en costume à côté
      e.decor = "salle";
      e.teinte = [1, 1, 1];
      const sx: V3 = [SA[0] + 1.6, 0.6, SA[2]];
      e.coupes.push({ p: sx, forme: "sphere", allume: lisse((T - ev.man_ballon + 0.1) / 0.4), eclat: fen(T, ev.man_ballon - 0.1, ev.man_ballon + 0.9, 0.2), echelle: 1.1 });
      F.push(cr([SA[0] - 1.6, 0.6, SA[2] + 0.4], 0.35, T > ev.man_ballon + 0.6 ? poseApplaudit(T, 0.2) : poseDebout(T, 0.2), { emotion: "sourire" }, T_CR_COSTUME));
      e.balles.push({ p: [SA[0] + 4.6, 0.6 + R, SA[2] - 2.2], roule: 0, T });
      tit("2008", undefined, ev.man_ballon, t1 + 0.5, 0.33, 0.3);
      break;
    }
    case "d14": {
      // après six saisons : plan très large du stade de briques illuminé au crépuscule
      e.teinte = CREP;
      e.projecteurs = 1;
      e.foule = "debout";
      F.push(cr([0, 0, 0], RY_PX, poseSalue(T)));
      e.balles.push({ p: [1.2, R, 0.6], roule: 0, T });
      e.ecran = { ca: C_ROUGE, cb: C_BLANC, k: 0.6 };
      break;
    }
    case "d15": {
      // un nouveau défi : le ballon roule sur le tarmac vers un avion qui décolle
      e.decor = "aero";
      e.teinte = CREP;
      const kb = 1 - (1 - kT(T, t0, t0 + 2.8)) ** 2;
      e.balles.push({ p: mel3(D15_B0, D15_B1, kb), roule: 1 - kT(T, t0, t0 + 2.8), T });
      e.avion = avion(T - (t0 + 1.4));
      break;
    }
    // ================================================================ SCÈNE 5 — retour, puis départ (2021-2022)
    case "r01": {
      e.teinte = ETE;
      e.projecteurs = 0.2;
      e.foule = "bras";
      const tA = t1 - 1.8;
      if (T < tA) {
        const tr = trajet(T, t0, tA, R01_A, R01_B);
        F.push(cr(tr.p, tr.ry, poseMarche(tr.dist * 2.86, 0.95), { emotion: "sourire" }));
      } else F.push(cr(R01_B, 0.4, poseSalue(T), { emotion: "sourire" }));
      F.push(coureur("manchester.a1", T_ROUGE[1], 1.0, T, t0 + 0.6, tA, [R01_A[0] - 2.4, 0, R01_A[2] - 2], [R01_B[0] - 3.2, 0, R01_B[2] - 3.5]));
      F.push(coureur("manchester.a2", T_ROUGE[2], 1.02, T, t0 + 1.0, tA, [R01_A[0] + 2.2, 0, R01_A[2] - 3], [R01_B[0] + 3.4, 0, R01_B[2] - 4]));
      e.balles.push({ p: mel3([14, R, -22], [R01_B[0] + 1.0, R, R01_B[2] + 0.7], 1 - (1 - kT(T, tA - 1.2, tA + 0.4)) ** 2), roule: 1 - kT(T, tA - 1.2, tA + 0.4), T });
      e.ecran = { ca: C_ROUGE, cb: C_BLANC, k: 0.8 };
      tit("31 AOÛT 2021", undefined, ev.man_aout21, ev.man_revele + 0.3, 0.3, 0.44);
      break;
    }
    case "r02": {
      // la pluie revient : la rue de briques et le stade au loin, le ciel s'assombrit (« NOVEMBRE 2022 »)
      e.decor = "rue";
      const k = kT(T, t0 + 0.2, t0 + 2.4);
      e.pluie = k;
      e.teinte = melT(ETE, FROID, k);
      F.push(...passants(T, kT(T, t0 + 0.8, t0 + 1.8)));
      e.bus = busZ(T, t0 + 0.6);
      tit("NOVEMBRE 2022", undefined, ev.man_nov22, t1 + 0.5, 0.3, 0.44);
      break;
    }
    default: {
      // r03 : le vestiaire qui se vide, un maillot rouge plié sur le banc, la porte se referme (sobre, aucun conflit montré)
      e.decor = "vest";
      e.teinte = INT;
      e.pluie = 0.3;
      e.maillot = true;
      const tS = t0 + 1.9;
      if (T < tS) {
        const tr = trajet(T, t0, tS, [VE[0] + 9.5, 0, VE[2] + 2.6], [PORTE[0] + 1.6, 0, PORTE[2]]);
        F.push(cr(tr.p, tr.ry, poseMarche(tr.dist * 2.86, 0.85), { emotion: "neutre", ombre: 0.2 }, T_CR_COSTUME));
      }
      e.porte = kT(T, tS - 0.2, tS + 1.0);
      e.balles.push({ p: [VE[0] - 6.5, R, VE[2] - 3.6], roule: 0, T });
      break;
    }
  }
  void AE;
  void TR;
  void BANC;
  void BUS_X;
  void poseTient;
  void poseSac;
  return e;
}
