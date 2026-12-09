/**
 * Lieu « lycee » (scène 1, mots 76 à 158) — le lycée Laney (aucun nom affiché) : un GYMNASE (origine), un COULOIR avec le panneau de liste d'équipe (décalé de OFF_C), et
 * le MUR de la chambre où se marque la croissance (décalé de OFF_R). Personnages, séquences et événements calés sur les mots (`npx tsx scripts/mots.ts sportif-jordan`).
 * Gymnase : parquet x ∈ [-26, 26], z ∈ [-16, 16] ; paniers aux extrémités (anneaux en x = ±20,8) ; gradins au nord. Couloir : axe x ∈ [-30, 30], z ∈ [-5, 5] ; panneau au bout ouest ; porte au sud en x = -20.
 */
import type { V3 } from "../../../../geo";
import type { Tenue, Pose } from "../../../../avatar";
import { type Habitant } from "../../../../ville/foule";
import { T_MJ_LYCEE, E_MJ_LYCEE } from "../../cast";
import { PI, alea, entre, k01, lisse, mel, joueurTir, poseAttend, poseCourse, poseDebout, poseJoie, poseLente, poseMarche, poseAdmire, poseDribble, melPose, type CfgTir, type EtatJoueur } from "../terrain/pure";

type Mot = (s: number, k: number) => number;
export const SC = 1;

export const HOOP_G: V3 = [20.8, 5.0, 0];
export const OFF_C: V3 = [0, 0, 80];
export const OFF_R: V3 = [0, 0, -80];
export const cor = (x: number, y: number, z: number): V3 => [OFF_C[0] + x, OFF_C[1] + y, OFF_C[2] + z];
export const mur = (x: number, y: number, z: number): V3 => [OFF_R[0] + x, OFF_R[1] + y, OFF_R[2] + z];
/** porte du couloir (sud) et planche d'affichage (bout ouest) */
export const PORTE_C: V3 = cor(-20, 0, 4.4);
export const X_PANNEAU = -30.0;
/** le mur des marques de croissance : plan z = OFF_R.z - 4, MJ debout contre lui */
export const POS_MUR: V3 = mur(0, 0, -3.7);
export const H_MARQUES = [1.7, 2.15, 2.55, 2.9];

export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(SC, k);
  return {
    lycee_s0: m(76),
    lycee_pourtant: m(76),
    lycee_deuxieme: m(86),
    lycee_mince: m(94),
    lycee_tente: m(95),
    lycee_equipe: m(98),
    lycee_nest: m(103),
    lycee_retenu: m(105),
    lycee_obstacles: m(106),
    lycee_continue: m(117),
    lycee_ete: m(123),
    lycee_mur: m(130),
    lycee_grandit: m(131),
    lycee_dizaine: m(133),
    lycee_integre: m(139),
    lycee_progress: m(141),
    lycee_visibles: m(148),
    lycee_meilleurs: m(150),
    lycee_pays: m(156),
    lycee_fin: m(159),
    lycee_marque1: m(133) + 1.1,
  };
}
/** Luminosité de l'ambiance (0,45 = triste et froid ; 1,25 = lumineux et chaud) : s'éclaircit tout du long, avec la nuit de la liste au plus bas. */
export function clarte(T: number, ev: Record<string, number>): number {
  const a = mel(0.7, 0.45, k01(T, ev.lycee_tente, ev.lycee_nest + 0.6));
  const b = mel(a, 0.85, k01(T, ev.lycee_continue, ev.lycee_ete));
  const c = mel(b, 1.05, k01(T, ev.lycee_grandit, ev.lycee_integre));
  return mel(c, 1.25, k01(T, ev.lycee_progress, ev.lycee_meilleurs + 0.6));
}

// ------------------------------------------------------------------ Tenues (fixes dans ce lieu)
const sk = ["#8A5A3C", "#C99873", "#6E4A33", "#E6B98F", "#A8734C", "#B58463"];
const eq = (i: number): Tenue => ({ genre: "figurant", peau: sk[i % 6], haut: "#E8E8E2", bas: "#2F5A45", chaussures: "#F2F2F2", cheveux: i % 2 ? "#17120F" : "#3A2A1E" });
const ad = (i: number): Tenue => ({ genre: "figurant", peau: sk[(i + 2) % 6], haut: "#7A2E3A", bas: "#8E949C", chaussures: "#F2F2F2", cheveux: i % 2 ? "#0C0A09" : "#4A3322" });
export const T_ELEVE1: Tenue = { genre: "figurant", peau: "#C99873", haut: "#4A7A9A", bas: "#3A3A44", chaussures: "#2A2A2E", cheveux: "#3A2A1E", sac: "#B8584A" };
export const T_ELEVE2: Tenue = { genre: "figurant", peau: "#8A5A3C", haut: "#8A6A3A", bas: "#2F3340", chaussures: "#F2F2F2", cheveux: "#0C0A09", sac: "#4A5A3A" };
const E_EQ = [1.12, 1.08, 1.14, 1.05, 1.1];
const E_AD = [1.1, 1.14, 1.06, 1.12, 1.08];

// ------------------------------------------------------------------ Habitants (positions de base ; les poses sont calculées par séquence dans `acteurAff`)
export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const v = 3.2;
  const t0 = ev.lycee_deuxieme - 1.8;
  const e1 = [{ t: t0, p: cor(-27, 0, -2.6), mode: "marche" as const, ry: PI / 2 }, { t: t0 + 52 / v, p: cor(25, 0, -2.6), mode: "marche" as const, ry: PI / 2 }, { t: t0 + 90, p: cor(25, 0, -2.6), mode: "debout" as const, ry: PI / 2 }];
  const e2 = [{ t: t0 + 0.6, p: cor(-27, 0, -3.9), mode: "marche" as const, ry: PI / 2 }, { t: t0 + 0.6 + 52 / v, p: cor(25, 0, -3.9), mode: "marche" as const, ry: PI / 2 }, { t: t0 + 90, p: cor(25, 0, -3.9), mode: "debout" as const, ry: PI / 2 }];
  const hs: Habitant[] = [
    { id: "lycee.mj", tenue: T_MJ_LYCEE, etapes: [{ t: 0, p: [0, 0, 11], mode: "debout", ry: PI }], graine: 1.1, echelle: E_MJ_LYCEE },
    { id: "lycee.eleve1", tenue: T_ELEVE1, etapes: e1, graine: 2.2, echelle: 1.08 },
    { id: "lycee.eleve2", tenue: T_ELEVE2, etapes: e2, graine: 3.3, echelle: 1.12 },
  ];
  for (let i = 0; i < 5; i++) {
    hs.push({ id: `lycee.eq${i}`, tenue: eq(i), etapes: [{ t: 0, p: [0, 0, 0], mode: "debout", ry: 0 }], graine: 4 + i, echelle: E_EQ[i] });
    hs.push({ id: `lycee.ad${i}`, tenue: ad(i), etapes: [{ t: 0, p: [0, 0, 0], mode: "debout", ry: 0 }], graine: 9 + i, echelle: E_AD[i] });
  }
  return hs;
}


// ------------------------------------------------------------------ Le garçon : séquences
export type EtatMJ = { p: V3; ry: number; pose: Pose; echelle: number; emotion: "neutre" | "triste" | "resolu" | "sourire" | "curieux"; balle: V3 | null; swish: number; lieu: "gym" | "cor" | "mur"; cache: boolean };
const SPOT_L5: V3 = [13, 0, 0];
const SPOT_L8: V3 = [11.5, 0, 2.4];
export const X_DEPART_COULOIR = -23.5;
export function cfgSolo(ev: Record<string, number>): CfgTir {
  return { spot: SPOT_L5, ry: PI / 2, hoop: HOOP_G, e: E_MJ_LYCEE, t0: ev.lycee_continue + 0.1, dribble: 0.52, tir: 0.9, vol: 0.85, graine: 1 };
}
const T_COURSE_MATCH = 1.3;
export function cfgMatch(ev: Record<string, number>): CfgTir {
  return { spot: SPOT_L8, ry: PI / 2 - 0.15, hoop: HOOP_G, e: 1.02, t0: ev.lycee_progress + T_COURSE_MATCH - 0.2, dribble: 0.52, tir: 0.9, vol: 0.85, graine: 2 };
}
const base: EtatMJ = { p: [0, 0, 0], ry: 0, pose: poseDebout(0), echelle: E_MJ_LYCEE, emotion: "neutre", balle: null, swish: -1, lieu: "gym", cache: false };
const CENTRE: V3 = [0, 0, 2.4];
export function etatMJ(T: number, ev: Record<string, number>): EtatMJ {
  // l1 : au bord du parquet, il regarde l'équipe s'entraîner
  if (T < ev.lycee_deuxieme - 0.06) {
    const turn = Math.sin(T * 0.8) * 0.25;
    return { ...base, p: [-9, 0, 11.4], ry: PI + 0.5 + turn, pose: { ...poseAttend(T, 1), tete: [turn * 0.8, 0.08] }, emotion: "neutre" };
  }
  // l2 : dans le couloir, mince, debout ; les élèves passent à côté de lui
  if (T < ev.lycee_tente - 0.06) {
    return { ...base, lieu: "cor", p: cor(X_DEPART_COULOIR, 0, 0.9), ry: PI / 2 - 0.1, pose: { ...poseDebout(T, 1), tete: [0.12 * Math.sin(T * 0.9), 0.1] }, emotion: "neutre" };
  }
  // l3 : il va au panneau, lit la liste, baisse la tête, se retourne
  if (T < ev.lycee_obstacles - 0.06) {
    const tMarche = ev.lycee_tente + 0.05;
    const xA = X_DEPART_COULOIR;
    const xB = X_PANNEAU + 2.7;
    const dur = Math.abs(xB - xA) / 2.6;
    const k = entre(T, tMarche, tMarche + dur);
    const x = mel(xA, xB, k);
    const baisse = k01(T, ev.lycee_nest, ev.lycee_nest + 0.5);
    const retourne = k01(T, ev.lycee_retenu - 0.1, ev.lycee_retenu + 0.5);
    const virage = k01(T, tMarche - 0.3, tMarche + 0.1);
    const ry = mel(PI / 2 - 0.1, -PI / 2, virage) + PI * retourne * 0.9;
    const marche = poseMarche(Math.abs(x - xA) * 2.86);
    const arret: Pose = { ...poseDebout(T, 1), tete: [0, 0.05 + 0.5 * baisse], torse: 0.1 * baisse, brasG: { x: 0.05, z: 0.05, pli: 0 }, brasD: { x: -0.9 * (1 - baisse), z: -0.1, pli: -1.3 * (1 - baisse) } };
    const pose = melPose(marche, arret, k >= 1 ? 1 : 0);
    return { ...base, lieu: "cor", p: cor(x, 0, 0.9), ry, pose: T < tMarche ? arret : pose, emotion: baisse > 0.5 ? "triste" : "curieux" };
  }
  // l4 : il repart seul, tête basse, le long du couloir
  if (T < ev.lycee_continue - 0.06) {
    const t0 = ev.lycee_obstacles + 0.35;
    const x0 = X_PANNEAU + 2.7;
    const v = 2.3;
    const x = x0 + Math.max(0, T - t0) * v;
    const ph = Math.max(0, T - t0) * v * 2.86;
    return { ...base, lieu: "cor", p: cor(x, 0, 0.9), ry: PI / 2, pose: poseLente(ph), emotion: "triste" };
  }
  // l5 : le gymnase vide, il s'entraîne seul
  if (T < ev.lycee_mur - 0.06) {
    const j = joueurTir(T, cfgSolo(ev));
    return { ...base, p: j.p, ry: j.ry, pose: j.pose, emotion: "resolu", balle: j.balle, swish: j.swish };
  }
  // l6 : contre le chambranle de la chambre, il grandit
  if (T < ev.lycee_integre - 0.06) {
    const k = k01(T, ev.lycee_grandit - 0.1, ev.lycee_dizaine + 1.0);
    const e = mel(E_MJ_LYCEE, 1.02, k);
    const reg = k01(T, ev.lycee_dizaine + 1.0, ev.lycee_dizaine + 1.5);
    return { ...base, lieu: "mur", p: POS_MUR, ry: 0, echelle: e, pose: { ...poseDebout(T, 1), brasG: { x: 0.06, z: 0.15, pli: 0 }, brasD: { x: 0.06, z: 0.15, pli: 0 }, tete: [0.3 * reg, -0.02 - 0.08 * reg] }, emotion: k > 0.7 ? "sourire" : "neutre" };
  }
  // l7 : il intègre l'équipe (cercle de joie)
  if (T < ev.lycee_progress - 0.06) {
    return { ...base, p: CENTRE, ry: 0.15, echelle: 1.02, pose: poseJoie(T, 0.9), emotion: "sourire" };
  }
  // l8 : le match — il court à sa place puis tire
  if (T < ev.lycee_meilleurs - 0.06) {
    const t1 = ev.lycee_progress - 0.06;
    const tArr = ev.lycee_progress + T_COURSE_MATCH - 0.2;
    if (T < tArr) {
      const k = lisse(entre(T, t1, tArr));
      const p: V3 = [mel(CENTRE[0], SPOT_L8[0], k), 0, mel(CENTRE[2], SPOT_L8[2], k)];
      return { ...base, p, ry: Math.atan2(SPOT_L8[0] - CENTRE[0], SPOT_L8[2] - CENTRE[2]), echelle: 1.02, pose: poseCourse(T * 6.6), emotion: "resolu" };
    }
    const j = joueurTir(T, cfgMatch(ev));
    return { ...base, p: j.p, ry: j.ry, echelle: 1.02, pose: j.pose, emotion: "resolu", balle: j.balle, swish: j.swish };
  }
  // l9 : il lève les bras au centre du parquet, la salle est debout
  const k = k01(T, ev.lycee_meilleurs, ev.lycee_meilleurs + 0.5);
  const dep = k01(T, ev.lycee_meilleurs - 0.3, ev.lycee_meilleurs + 0.4);
  const p0: V3 = SPOT_L8;
  const p: V3 = [mel(p0[0], 4, dep), 0, mel(p0[2], 4.5, dep)];
  return { ...base, p, ry: mel(PI / 2 - 0.15, 0, dep), echelle: 1.02, pose: melPose(poseDebout(T, 1), poseJoie(T, 1), k), emotion: "sourire" };
}

// ------------------------------------------------------------------ Les équipiers et adversaires (gymnase)
export type EtatFig = { p: V3; ry: number; pose: Pose; visible: boolean };
/** index 0-4 : équipe de MJ (« eq »), 5-9 : adversaires (« ad ») */
export function etatFig(i: number, T: number, ev: Record<string, number>): EtatFig {
  const adv = i >= 5;
  const j = i % 5;
  const cache: EtatFig = { p: [0, -50, 0], ry: 0, pose: poseDebout(T, i), visible: false };
  const courir = (cx: number, cz: number, ax: number, az: number, w: number, cadence = 1): EtatFig => {
    const ph = (adv ? 1.7 : 0.4) + j * 1.3;
    const x = cx + ax * Math.sin(w * T + ph);
    const z = cz + az * Math.sin(w * 1.3 * T + ph * 1.7);
    const dx = ax * w * Math.cos(w * T + ph);
    const dz = az * w * 1.3 * Math.cos(w * 1.3 * T + ph * 1.7);
    const sp = Math.hypot(dx, dz);
    const run = poseCourse(T * 6.4 * cadence + j);
    const walk = poseMarche(T * 5 * cadence + j);
    return { p: [x, 0, z], ry: Math.atan2(dx, dz), pose: sp > 3.4 ? run : sp > 0.6 ? walk : poseAttend(T, j), visible: true };
  };
  const cercle = (): EtatFig => {
    const a = (j / 5) * PI * 2 + 0.3;
    const p: V3 = [Math.sin(a) * 3.1, 0, 2.4 + Math.cos(a) * 3.1];
    return { p, ry: a + PI, pose: { ...poseJoie(T, 0.7 + j * 0.1 + 0.3), tete: [0, -0.3] }, visible: true };
  };
  const banc = (): EtatFig => {
    const p: V3 = [-12 + j * 2.2 + (adv ? 14 : 0), 0, 12.6];
    return { p, ry: PI, pose: poseAttend(T, j), visible: true };
  };
  const melange = (a: EtatFig, b: EtatFig, k: number): EtatFig => ({ p: [mel(a.p[0], b.p[0], k), 0, mel(a.p[2], b.p[2], k)], ry: k < 0.5 ? a.ry : b.ry, pose: k < 0.15 ? a.pose : b.pose, visible: true });
  // l1 : entraînement d'équipe, demi-terrain ouest, rythme modéré
  if (T < ev.lycee_deuxieme - 0.06) return adv ? cache : courir(-12 + j * 1.5, -3 + j * 1.6, 5.5, 4.0, 0.6, 0.7);
  if (T < ev.lycee_integre - 0.06) return cache;
  const matchRun = () => courir(adv ? 8 : -4, -2 + j * 1.8 - 4, 9.5, 5.5, 0.9, 1.1);
  // l7 : cercle de joie autour de MJ (équipe) ; les adversaires attendent sur leur banc
  if (T < ev.lycee_progress - 0.06) return adv ? banc() : cercle();
  // l8 : le match, les deux équipes se dispersent puis courent
  if (T < ev.lycee_meilleurs - 0.06) {
    const k = k01(T, ev.lycee_progress - 0.06, ev.lycee_progress + 1.4);
    return melange(adv ? banc() : cercle(), matchRun(), k);
  }
  // l9 : la salle est debout ; les équipiers l'entourent de chaque côté, les adversaires applaudissent derrière lui
  const dxE = [-6.5, -4.0, 4.0, 6.5, -9.0];
  const dzE = [0.8, -0.2, -0.2, 0.8, 1.4];
  const p: V3 = adv ? [4 + (j - 2) * 3.6, 0, 4.5 - 5.2 - (j % 2) * 1.3] : [4 + dxE[j], 0, 4.5 + dzE[j]];
  const fin: EtatFig = { p, ry: Math.atan2(4 - p[0], 4.5 - p[2]), pose: adv ? poseAdmire(T, j) : poseJoie(T + j * 0.37, 1), visible: true };
  return melange(matchRun(), fin, k01(T, ev.lycee_meilleurs - 0.06, ev.lycee_meilleurs + 0.9));
}
void alea;
void poseDribble;
void lisse;
void poseCourse;
