/**
 * Lieu « lycee » (vidéo LeBron, scène 2 entière, mots 0 à 189) — module SANS React (chargé aussi par la collecte des sons).
 * Quatre espaces éloignés les uns des autres (chaque plan reste dans le sien) :
 *  - GYMNASE (origine) : parquet x ∈ [-22, 22], z ∈ [-12, 12], paniers en x = ±20,3 ; grandes tribunes au nord, petite tribune + bord de terrain (recruteurs,
 *    caméras de télévision génériques, photographes) au sud ; trois bannières dorées « CHAMPION » (sans années) sur le mur nord ;
 *  - FAÇADE du lycée catholique fictif (décalée de OFF_F) : briques, tour centrale, perron, pelouse, allée ; après-midi puis crépuscule et nuit ;
 *  - TERRAIN DE FOOTBALL AMÉRICAIN (décalé de OFF_T) : nuit, pylônes d'éclairage, lignes blanches sans chiffres ;
 *  - STUDIO PHOTO (décalé de OFF_S) : fond vert et or, boîtes à lumière, photographes, grand cadre de couverture FICTIVE (« THE CHOSEN ONE », aucun logo).
 * Personnages : `lycee.lbj` (T_LBJ_LYCEE, échelle 0,92 qui grandit jusqu'à 1), coéquipiers `lycee.eq0..3` (vert et or), adversaires `lycee.ad0..3` (blanc et gris),
 * recruteurs `lycee.sc0..3`, cadreurs `lycee.tv0..1`, photographes `lycee.ph0..2`, élèves `lycee.el0..3`, joueurs de football `lycee.qb`, `lycee.df0..1`.
 * Toutes les poses et positions sont des fonctions pures du temps (`etatLbj`, `etatFig`), calées sur les mots (`npx tsx scripts/mots.ts sportif-lebron`).
 */
import type { V3 } from "../../../../geo";
import type { Pose, Tenue } from "../../../../avatar";
import type { Habitant } from "../../../../ville/foule";
import type { Emotion } from "../../../../textures";
import { T_LBJ_LYCEE, E_LBJ_LYCEE } from "../../cast";
import { PI, alea, balleMain, entre, joueurTir, k01, lisse, loc, mel, melPose, poseAttend, poseAdmire, poseCourse, poseDebout, poseDribble, poseJoie, poseMarche, type CfgTir } from "../../outils-b/pure";
import { brasBallonSous, poseBanc, poseBrasCroises, poseCelebre, poseContre, poseDefense, poseDunk, posePasse, poseRegardeHaut } from "../../outils-b/poses";
import { R_BALLE } from "../../../../ville/lieux";

type Mot = (s: number, k: number) => number;
type Ev = Record<string, number>;
export const SC = 2;

export const OFF_F: V3 = [0, 0, 240];
export const OFF_T: V3 = [0, 0, -260];
export const OFF_S: V3 = [300, 0, 0];
export const fa = (x: number, y: number, z: number): V3 => [OFF_F[0] + x, OFF_F[1] + y, OFF_F[2] + z];
export const fo = (x: number, y: number, z: number): V3 => [OFF_T[0] + x, OFF_T[1] + y, OFF_T[2] + z];
export const st = (x: number, y: number, z: number): V3 => [OFF_S[0] + x, OFF_S[1] + y, OFF_S[2] + z];

/** Anneau du panier est (gymnase) ; panneau en x = 21,5. */
export const RIM: V3 = [20.3, 5.0, 0];
export const RIM_O: V3 = [-20.3, 5.0, 0];
/** Table des trois trophées (plan s02l7) et banc (plan s02l14). */
export const TABLE: V3 = [0, 0, 8.6];
export const H_TABLE = 1.0;
/** Photographes du studio (x, z relatifs à OFF_S), hors de l'axe de la couverture. */
export const PHOTOGRAPHES: Array<[number, number]> = [[-5.2, 5.0], [5.0, 5.4], [-6.8, 8.6]];
export const BANC: V3 = [-9, 0, 14.2];
export const H_BANC = 0.95;
/** Bannières « CHAMPION » : centres x, haut y, plan z (mur nord). */
export const BANNIERES = { x: [-9.5, 0, 9.5], haut: 21.0, z: -31.4, l: 6.0, h: 7.6 };
/** Cadre de la couverture fictive (studio) : centre, largeur, hauteur. */
export const CADRE = { c: st(0, 2.45, 1.3), l: 3.7, h: 4.7 };

export function evenements(mot: Mot): Ev {
  const m = (k: number) => mot(SC, k);
  return {
    lycee_s0: m(0),
    lycee_gym1: m(9),
    lycee_dunk1: m(16) + 0.02,
    lycee_reveal: m(19),
    lycee_drive: m(29),
    lycee_passe: m(34),
    lycee_tech: m(37),
    lycee_swish: m(46),
    lycee_foot: m(49),
    lycee_lance: m(53) + 0.15,
    lycee_prise: m(58) + 0.05,
    lycee_ban: m(65),
    lycee_b1: m(73),
    lycee_b2: m(74) + 0.15,
    lycee_b3: m(76) + 0.1,
    lycee_troph: m(84),
    lycee_t1: m(87),
    lycee_t2: m(88),
    lycee_t3: m(89),
    lycee_studio: m(95),
    lycee_cover: m(108),
    lycee_cadre: m(111),
    lycee_cover2: m(116),
    lycee_chosen: m(128),
    lycee_attentes: m(132),
    lycee_scouts: m(140),
    lycee_dunk2p: m(149),
    lycee_exc: m(156),
    lycee_choix: m(161),
    lycee_leve: m(165),
    lycee_sortie: m(169),
    lycee_2003: m(170),
    lycee_monte: m(179),
    lycee_fin: mot(SC + 1, 0),
  };
}

// ------------------------------------------------------------------ Zones (un plan = une zone)
export type ZoneL = "facade" | "gym" | "foot" | "studio";
const A = 0.07; // les plans commencent 0,06 s avant leur mot
export function zoneDe(T: number, ev: Ev): ZoneL {
  if (T < ev.lycee_gym1 - A || T >= ev.lycee_sortie - A) return "facade";
  if (T >= ev.lycee_foot - A && T < ev.lycee_ban - A) return "foot";
  if (T >= ev.lycee_studio - A && T < ev.lycee_attentes - A) return "studio";
  return "gym";
}
/** Gymnase vide (le choix : plus de public, lumières baissées). */
export const gymVide = (T: number, ev: Ev) => T >= ev.lycee_choix - A && T < ev.lycee_sortie - A;
/** Façade au crépuscule / la nuit (fin de scène). */
export const facadeSoir = (T: number, ev: Ev) => T >= ev.lycee_sortie - A;

// ------------------------------------------------------------------ Tenues (fixes dans ce lieu ; aucune inscription, aucun numéro)
const PEAUX = ["#8A5A3C", "#C99873", "#6E4A33", "#E6B98F", "#A8734C", "#B58463", "#5E3E2A"];
const VERT = "#1F5A3A";
const OR = "#E8C14A";
const tEq = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[i % 7], haut: VERT, bas: VERT, chaussures: "#F2F2F2", cheveux: i % 2 ? "#17120F" : "#3A2A1E" });
const tAd = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[(i + 3) % 7], haut: "#E4E6EA", bas: "#6A7282", chaussures: "#2A2A2E", cheveux: i % 2 ? "#0C0A09" : "#4A3322" });
const tSc = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[(i + 1) % 7], haut: ["#2B3140", "#3A3A3A", "#4A3A2E", "#25303A"][i % 4], bas: "#22262E", chaussures: "#101014", cheveux: ["#6A6A6A", "#17120F", "#B9BCC4", "#3A2A1E"][i % 4] });
const tTv: Tenue = { genre: "figurant", peau: "#C99873", haut: "#2E2E34", bas: "#1E1E24", chaussures: "#101014", cheveux: "#3A2A1E", casquette: "#2E2E34" };
const tPh = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[(i + 4) % 7], haut: ["#1C1C20", "#3A3F4A", "#28242A"][i % 3], bas: "#1C1C20", chaussures: "#101014", cheveux: "#17120F" });
const tEl = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[(i + 2) % 7], haut: ["#F2F2F2", "#1F5A3A", "#C9B04A", "#4A6A8A"][i % 4], bas: ["#2F3340", "#6A5A44", "#2A3A5A", "#3A3A44"][i % 4], chaussures: "#2A2A2E", cheveux: i % 2 ? "#0C0A09" : "#5A4030", sac: ["#B8584A", "#3E5C86", "#4A5A3A", "#8A6A3A"][i % 4] });
const tQb: Tenue = { genre: "figurant", peau: "#C99873", haut: VERT, bas: OR, chaussures: "#F2F2F2", cheveux: "#3A2A1E" };
const tDf = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[(i + 5) % 7], haut: "#E4E6EA", bas: "#8A8F99", chaussures: "#2A2A2E", cheveux: "#17120F" });

export const E_EQ = [0.88, 0.9, 0.86, 0.89];
export const E_AD = [0.9, 0.88, 0.91, 0.87];

export function habitants(_mot: Mot): Habitant[] {
  const h = (id: string, tenue: Tenue, p: V3, e: number, g: number): Habitant => ({ id, tenue, etapes: [{ t: 0, p, mode: "debout", ry: 0 }], graine: g, echelle: e });
  const out: Habitant[] = [h("lycee.lbj", T_LBJ_LYCEE, [0, 0, 0], E_LBJ_LYCEE, 0.13)];
  for (let i = 0; i < 4; i++) {
    out.push(h(`lycee.eq${i}`, tEq(i), [0, 0, 0], E_EQ[i], 1 + i));
    out.push(h(`lycee.ad${i}`, tAd(i), [0, 0, 0], E_AD[i], 5 + i));
    out.push(h(`lycee.sc${i}`, tSc(i), [0, 0, 14], 1.0, 9 + i));
    out.push(h(`lycee.el${i}`, tEl(i), fa(0, 0, 10), 0.9, 13 + i));
  }
  for (let i = 0; i < 2; i++) out.push(h(`lycee.tv${i}`, tTv, [0, 0, 16], 1.0, 17 + i));
  for (let i = 0; i < 3; i++) out.push(h(`lycee.ph${i}`, tPh(i), [0, 0, 0], 0.98, 19 + i));
  out.push(h("lycee.qb", tQb, fo(0, 0, 0), 0.92, 23));
  for (let i = 0; i < 2; i++) out.push(h(`lycee.df${i}`, tDf(i), fo(0, 0, 0), 0.92, 24 + i));
  return out;
}

// ------------------------------------------------------------------ Outils de mouvement
export type Etat = { p: V3; ry: number; pose: Pose; emotion: Emotion; echelle?: number; cache?: boolean; balle?: V3 | null; swish?: number; objet?: "appareil" | "carnet" | "ballon-sous" | "ovale" };
const CACHE: Etat = { p: [0, -60, 0], ry: 0, pose: poseDebout(0), emotion: "neutre", cache: true };
const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const lerp3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const G = 16;
/** Hauteur d'un ballon lâché de `h0` : chute puis rebonds amortis. */
export function chute(t: number, h0: number): number {
  let y = h0;
  let v = 0;
  let tt = t;
  for (let n = 0; n < 7; n++) {
    const tf = (v + Math.sqrt(v * v + 2 * G * Math.max(0, y - R_BALLE))) / G;
    if (tt <= tf) return Math.max(R_BALLE, y + v * tt - 0.5 * G * tt * tt);
    tt -= tf;
    v = -(v - G * tf) * 0.55;
    y = R_BALLE;
    if (v < 0.7) return R_BALLE;
  }
  return R_BALLE;
}
/** Trajet a → b de t0 à t1 (course si rapide, marche sinon), arrêt ensuite (lacet `ryFin`). */
function trajet(T: number, a: V3, b: V3, t0: number, t1: number, ryFin: number, g = 0, emotion: Emotion = "resolu"): Etat {
  const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const v = d / Math.max(0.05, t1 - t0);
  if (T >= t1 || d < 0.05) return { p: b, ry: ryFin, pose: poseAttend(T, g), emotion };
  if (T <= t0) return { p: a, ry: ryVers(a, b), pose: poseAttend(T, g), emotion };
  const k = (T - t0) / (t1 - t0);
  const p = lerp3(a, b, k);
  const ph = k * d * (v > 4 ? 2.0 : 2.9) + g;
  return { p, ry: ryVers(a, b), pose: v > 4 ? poseCourse(ph) : poseMarche(ph), emotion };
}
/** Mouvement de jeu autour d'une base (allers-retours), course ou pas chassés. */
function erre(T: number, base: V3, ax: number, az: number, w: number, g: number, defense = false, face?: V3): Etat {
  const x = base[0] + ax * Math.sin(w * T + g);
  const z = base[2] + az * Math.sin(w * 1.3 * T + g * 1.7);
  const dx = ax * w * Math.cos(w * T + g);
  const dz = az * w * 1.3 * Math.cos(w * 1.3 * T + g * 1.7);
  const sp = Math.hypot(dx, dz);
  const p: V3 = [x, 0, z];
  const ry = face ? ryVers(p, face) : Math.atan2(dx, dz);
  const pose = defense ? poseDefense(T, g) : sp > 3.2 ? poseCourse(T * 6.4 + g) : sp > 0.5 ? poseMarche(T * 5 + g) : poseAttend(T, g);
  return { p, ry, pose, emotion: "resolu" };
}
/** Échelle de LeBron : 0,92 au début de la scène, ≈ 1 à la fin (il grandit). */
export const echelleLbj = (T: number, ev: Ev) => mel(E_LBJ_LYCEE, 1.0, k01(T, ev.lycee_s0, ev.lycee_sortie));

// ------------------------------------------------------------------ Dunk (course, appel, envol, suspension, réception)
type CfgDunk = { t0: number; tSaut: number; tDunk: number; depart: V3; appel: V3; rim: V3; haut: number };
export function etatDunk(T: number, d: CfgDunk, e: number): Etat & { balle: V3 | null; swish: number } {
  const dir = Math.sign(d.rim[0] - d.appel[0]) || 1;
  const sous: V3 = [d.rim[0] - dir * 1.15, 0, d.rim[2] + (d.appel[2] - d.rim[2]) * 0.12];
  const ry = ryVers(d.appel, d.rim);
  // course en dribble
  if (T < d.tSaut) {
    const k = entre(T, d.t0, d.tSaut);
    const p = lerp3(d.depart, d.appel, k);
    const r = ryVers(d.depart, d.appel);
    const dist = Math.hypot(d.appel[0] - d.depart[0], d.appel[2] - d.depart[2]) * k;
    const run = poseCourse(dist * 1.9);
    const tg = d.tSaut - T;
    if (tg < 0.34) {
      // ramassé : ballon contre la poitrine
      const pose: Pose = { ...run, brasG: { x: -1.3, z: 0.2, pli: -1.1 }, brasD: { x: -1.3, z: -0.2, pli: -1.1 }, torse: 0.25 };
      return { p, ry: r, pose, emotion: "resolu", balle: loc(p, r, e, [0, 1.55, 0.62]), swish: -1 };
    }
    const u = ((T - d.t0) * 2.35) % 1;
    const dr = poseDribble(T, u, 0.3);
    const pose: Pose = { ...dr.pose, jambeG: run.jambeG, jambeD: run.jambeD, y: run.y, torse: 0.3 };
    return { p, ry: r, pose, emotion: "resolu", balle: balleMain(p, r, e, dr.yBalle), swish: -1 };
  }
  // envol
  if (T < d.tDunk) {
    const k = entre(T, d.tSaut, d.tDunk);
    const h = d.haut * Math.sin((PI / 2) * k);
    const pb = lerp3(d.appel, sous, lisse(k));
    const p: V3 = [pb[0], h, pb[2]];
    const main = loc(p, ry, e, [-0.2, 3.95, 0.55]);
    const vers: V3 = [d.rim[0], d.rim[1] + 0.35, d.rim[2]];
    const kb = lisse(entre(k, 0.65, 1));
    return { p, ry, pose: poseDunk(k * 1.1), emotion: "resolu", balle: lerp3(main, vers, kb), swish: -1 };
  }
  const t = T - d.tDunk;
  const balle: V3 = [d.rim[0] - dir * 0.35 * Math.min(1, t / 1.2), chute(t, d.rim[1] - 0.1), d.rim[2] + 0.4 * Math.min(1, t / 1.2)];
  // suspendu au cercle
  if (t < 0.42) {
    const p: V3 = [sous[0], d.haut - 0.15 * k01(t, 0, 0.42), sous[2]];
    const pose: Pose = { ...poseDunk(1), brasG: { x: -3.0, z: 0.1, pli: 0 }, brasD: { x: -3.0, z: -0.1, pli: 0 }, jambeG: { x: -0.25, z: 0.1, pli: 0.5 }, jambeD: { x: -0.1, z: 0.1, pli: 0.4 } };
    return { p, ry, pose, emotion: "resolu", balle, swish: t };
  }
  // réception
  if (t < 0.85) {
    const k = entre(t, 0.42, 0.85);
    const p: V3 = [mel(sous[0], sous[0] - dir * 0.8, k), (d.haut - 0.15) * (1 - k * k), sous[2]];
    return { p, ry, pose: melPose(poseDunk(1), poseCelebre(T, 1), k), emotion: "sourire", balle, swish: t };
  }
  // célébration, il repart vers le centre en marchant
  const t2 = t - 0.85;
  const p0: V3 = [sous[0] - dir * 0.8, 0, sous[2]];
  const p1: V3 = [p0[0] - dir * 5.5, 0, p0[2] + 2.2];
  const k = entre(t2, 0.9, 3.4);
  const p = lerp3(p0, p1, lisse(k));
  const pose = k > 0.02 && k < 0.98 ? { ...poseMarche(t2 * 6), brasG: { x: -2.7, z: 0.5, pli: -0.1 }, brasD: { x: -2.7, z: -0.5, pli: -0.1 } } : poseCelebre(T, 1);
  return { p, ry: k > 0.02 && k < 0.98 ? ryVers(p0, p1) : ry - dir * 1.2, pose, emotion: "sourire", balle, swish: t };
}
/** Ralenti : à partir de `a`, le temps du personnage avance à la vitesse `s`. */
const ralenti = (T: number, a: number, s: number) => (T < a ? T : a + (T - a) * s);
export const RALENTI2 = { s: 0.4, avant: 0.72 };

export function cfgDunk1(ev: Ev): CfgDunk {
  return { t0: ev.lycee_gym1 - 0.1, tSaut: ev.lycee_dunk1 - 0.52, tDunk: ev.lycee_dunk1, depart: [-6, 0, 4.2], appel: [15.6, 0, 1.4], rim: RIM, haut: 1.85 };
}
export function cfgDunk2(ev: Ev): CfgDunk {
  const a = ev.lycee_exc + 0.1 - RALENTI2.avant;
  const tDunk = ralenti(ev.lycee_exc + 0.1, a, RALENTI2.s);
  return { t0: ev.lycee_dunk2p - 0.1, tSaut: tDunk - 0.55, tDunk, depart: [4.5, 0, -6.5], appel: [15.4, 0, -2.0], rim: RIM, haut: 2.0 };
}
export const tempsDunk2 = (T: number, ev: Ev) => ralenti(T, ev.lycee_exc + 0.1 - RALENTI2.avant, RALENTI2.s);

/** Tir en suspension au ralenti (plan s02l4) : cycle commencé avant le plan, filet calé sur « basketball ». */
export function cfgTir(ev: Ev, e: number): CfgTir {
  const dribble = 1.04;
  const tir = 1.35;
  const vol = 1.2;
  const t0 = ev.lycee_swish - (dribble + 0.3 + 0.62 * tir + vol);
  return { spot: [11.0, 0, 1.6], ry: PI / 2 - 0.08, hoop: RIM, e, t0, dribble, tir, vol, graine: 3 };
}
/** Point de la passe décisive (plan s02l3) : LeBron fonce, attire deux défenseurs, passe sans regarder vers eq0 qui marque. */
const DRIVE_A: V3 = [6.5, 0, -5.4];
const DRIVE_B: V3 = [15.2, 0, -2.2];
const RECEVEUR: V3 = [15.8, 0, 5.2];

// ------------------------------------------------------------------ LeBron
export function etatLbj(T: number, ev: Ev): Etat {
  const e = echelleLbj(T, ev);
  const z = zoneDe(T, ev);
  const out = (x: Etat): Etat => ({ ...x, echelle: e });
  if (z === "facade") {
    if (!facadeSoir(T, ev)) {
      // il arrive au lycée, ballon sous le bras, par l'allée
      const a = fa(1.6, 0, 30);
      const b = fa(0.8, 0, 4.4);
      const s = trajet(T, a, b, ev.lycee_s0 - 0.8, ev.lycee_gym1 + 0.4, PI, 0.2, "sourire");
      return out({ ...s, pose: { ...s.pose, ...brasBallonSous() }, objet: "ballon-sous", emotion: "sourire" });
    }
    // il sort du lycée (crépuscule), descend l'allée, puis s'arrête et regarde l'horizon
    const a = fa(0, 0, 3.9);
    const b = fa(0.2, 0, 15.5);
    const s = trajet(T, a, b, ev.lycee_sortie - 0.1, ev.lycee_monte + 0.6, 0, 0.7, "resolu");
    return out({ ...s, pose: { ...s.pose, ...brasBallonSous(), tete: T > ev.lycee_monte + 0.6 ? [0, -0.12] : [0, 0] }, objet: "ballon-sous", emotion: "resolu" });
  }
  if (z === "foot") {
    // receveur : course le long de la ligne, réception du ballon ovale, il continue
    const a = fo(-14, 0, 9.5);
    const b = fo(14, 0, 9.5);
    const t0 = ev.lycee_foot - 0.3;
    const t1 = ev.lycee_ban + 0.2;
    const k = entre(T, t0, t1);
    const p = lerp3(a, b, k);
    const run = poseCourse((T - t0) * 9.5);
    const tp = ev.lycee_prise;
    if (T > tp - 0.45 && T < tp + 0.25) {
      const kk = k01(T, tp - 0.45, tp - 0.05);
      return out({ p, ry: PI / 2 - 0.25 * kk, pose: { ...run, brasG: { x: mel(run.brasG.x, -2.8, kk), z: 0.35, pli: -0.2 }, brasD: { x: mel(run.brasD.x, -2.8, kk), z: -0.35, pli: -0.2 }, tete: [0.5 * kk, -0.4 * kk] }, emotion: "resolu" });
    }
    if (T >= tp + 0.25) return out({ p, ry: PI / 2, pose: { ...run, brasD: { x: -0.6, z: 0.15, pli: -1.5 } }, emotion: "sourire", objet: "ovale" });
    return out({ p, ry: PI / 2, pose: { ...run, tete: [0.6 * k01(T, tp - 1.4, tp - 0.9), 0] }, emotion: "resolu" });
  }
  if (z === "studio") {
    const p = st(0, 0, 0);
    if (T < ev.lycee_cover - A) {
      // séance photo : il change de pose à chaque flash (bras croisés, ballon sur la hanche, regard)
      const n = Math.floor((T - ev.lycee_studio) / 1.25);
      const poses: Pose[] = [poseBrasCroises(T), { ...poseDebout(T, 1), ...brasBallonSous(), tete: [0.3, -0.05] }, { ...poseBrasCroises(T), tete: [-0.25, 0.02] }];
      return out({ p, ry: n % 2 ? -0.25 : 0.12, pose: poses[((n % 3) + 3) % 3], emotion: "resolu", objet: n % 3 === 1 ? "ballon-sous" : undefined });
    }
    return out({ p, ry: 0, pose: { ...poseBrasCroises(T), tete: [0, -0.04] }, emotion: "resolu" });
  }
  // ----------------------------------------------------------------- gymnase
  if (T < ev.lycee_drive - A) {
    const d = etatDunk(T, cfgDunk1(ev), e);
    return out(d);
  }
  if (T < ev.lycee_tech - A) {
    // la percée et la passe sans regarder
    const t0 = ev.lycee_drive - 0.1;
    const tp = ev.lycee_passe;
    if (T < tp) {
      const k = entre(T, t0, tp);
      const p = lerp3(DRIVE_A, DRIVE_B, k);
      const r = ryVers(DRIVE_A, DRIVE_B);
      const run = poseCourse(k * 9.0 * 1.9);
      const u = ((T - t0) * 2.4) % 1;
      const dr = poseDribble(T, u, 0.5);
      return out({ p, ry: r, pose: { ...dr.pose, jambeG: run.jambeG, jambeD: run.jambeD, torse: 0.34 }, emotion: "resolu", balle: balleMain(p, r, e, dr.yBalle), swish: -1 });
    }
    const r = ryVers(DRIVE_A, DRIVE_B);
    const k = entre(T, tp, tp + 0.5);
    const p: V3 = [mel(DRIVE_B[0], DRIVE_B[0] + 0.8, k), 0, DRIVE_B[2]];
    return out({ p, ry: r, pose: { ...posePasse(k), tete: [0, -0.05] }, emotion: "resolu", balle: null });
  }
  if (T < ev.lycee_foot - A) {
    const j = joueurTir(T, cfgTir(ev, e));
    const fete = k01(T, ev.lycee_swish + 0.35, ev.lycee_swish + 0.8);
    return out({ p: j.p, ry: j.ry, pose: fete > 0 ? melPose(j.pose, poseCelebre(T, 2), fete) : j.pose, emotion: fete > 0.3 ? "sourire" : "resolu", balle: j.balle, swish: j.swish });
  }
  if (T < ev.lycee_troph - A) {
    // titres : l'équipe en cercle, il lève les bras, puis regarde les bannières
    const regard = k01(T, ev.lycee_b1 - 0.4, ev.lycee_b1 + 0.3);
    return out({ p: [0, 0, 2], ry: 0.2, pose: melPose(poseCelebre(T, 0.5), { ...poseRegardeHaut(T, 1), brasG: { x: -2.5, z: 0.6, pli: -0.1 }, brasD: { x: -2.5, z: -0.6, pli: -0.1 } }, regard), emotion: "sourire" });
  }
  if (T < ev.lycee_studio - A) {
    return out({ p: [TABLE[0] - 1.25, 0, TABLE[2] - 2.5], ry: 0, pose: { ...poseDebout(T, 2), brasG: { x: -0.4, z: 0.2, pli: -1.2 }, brasD: { x: -0.4, z: 0.2, pli: -1.2 }, tete: [0, 0.18] }, emotion: "sourire" });
  }
  if (T < ev.lycee_scouts - A) {
    // les attentes : il entre sur le parquet depuis le couloir ouest, sous les flashs
    const s = trajet(T, [-27.5, 0, 7.0], [-13.5, 0, 3.2], ev.lycee_attentes - 0.3, ev.lycee_scouts + 0.2, PI / 2, 0.4, "resolu");
    return out(s);
  }
  if (T < ev.lycee_dunk2p - A) {
    // match surveillé : dribble à la pointe, feinte, appel
    const base: V3 = [5.5 + 2.2 * Math.sin((T - ev.lycee_scouts) * 0.9), 0, -2.5 + 1.4 * Math.sin((T - ev.lycee_scouts) * 1.3)];
    const r = PI / 2 + 0.3 * Math.sin(T * 0.8);
    const u = (T * 2.2) % 1;
    const dr = poseDribble(T, u, 0.7);
    return out({ p: base, ry: r, pose: dr.pose, emotion: "resolu", balle: balleMain(base, r, e, dr.yBalle), swish: -1 });
  }
  if (T < ev.lycee_choix - A) {
    const d = etatDunk(tempsDunk2(T, ev), cfgDunk2(ev), e);
    return out(d);
  }
  // le choix : assis seul sur le banc du gymnase vide, ballon à ses pieds, puis il se lève
  const leve = k01(T, ev.lycee_leve - 0.2, ev.lycee_leve + 0.6);
  const assis = poseBanc(T, H_BANC / e + 0.25, false, mel(0.5, 0.15, k01(T, ev.lycee_choix + 0.6, ev.lycee_leve - 0.2)));
  const debout: Pose = { ...poseDebout(T, 1), tete: [0.35, -0.05] };
  return out({ p: [BANC[0], 0, BANC[2] - 0.35 - 0.5 * leve], ry: PI + 0.25 * leve, pose: melPose(assis, debout, leve), emotion: "resolu" });
}

/** Ballon du gymnase hors des mains de LeBron (passe, panier du receveur, ballon posé au pied du banc). */
export function balleGym(T: number, ev: Ev): { balle: V3 | null; swish: number; rim: "est" | "ouest" } {
  if (T >= ev.lycee_passe && T < ev.lycee_tech - A) {
    const tp = ev.lycee_passe;
    const tr = tp + 0.32;
    if (T < tr) {
      const k = entre(T, tp, tr);
      const a: V3 = [DRIVE_B[0] + 0.5, 1.55, DRIVE_B[2] + 0.6];
      const b: V3 = [RECEVEUR[0], 1.7, RECEVEUR[2] - 0.3];
      const p = lerp3(a, b, k);
      return { balle: [p[0], p[1] + 0.3 * Math.sin(PI * k), p[2]], swish: -1, rim: "est" };
    }
    const ts = tr + 0.55;
    if (T < ts) {
      const k = lisse(entre(T, tr + 0.1, ts));
      const a: V3 = [RECEVEUR[0], 1.8 + 0.8 * k01(T, tr, tr + 0.25), RECEVEUR[2] - 0.3];
      const b: V3 = [RIM[0], RIM[1] + 0.4, RIM[2]];
      const p = lerp3(a, b, k);
      return { balle: [p[0], p[1] + 0.9 * Math.sin(PI * k), p[2]], swish: -1, rim: "est" };
    }
    const t = T - ts;
    return { balle: [RIM[0] - 0.5 * Math.min(1, t), chute(t, RIM[1] - 0.1), RIM[2] + 0.3 * Math.min(1, t)], swish: t, rim: "est" };
  }
  if (gymVide(T, ev)) return { balle: [BANC[0] + 1.1, R_BALLE, BANC[2] - 1.2], swish: -1, rim: "est" };
  return { balle: null, swish: -1, rim: "est" };
}

/** Ballon ovale (football) : lancé par le quart-arrière, rattrapé par LeBron. Position et lacet (axe du ballon). */
export function ballonOvale(T: number, ev: Ev): { p: V3; ry: number } | null {
  if (zoneDe(T, ev) !== "foot") return null;
  const tl = ev.lycee_lance;
  const tp = ev.lycee_prise;
  if (T < tl) return null;
  if (T < tp) {
    const k = entre(T, tl, tp);
    const qb = etatFig("lycee.qb", tl, ev).p;
    const a: V3 = [qb[0] + 0.6, 3.2, qb[2] + 0.3];
    const lb = etatLbj(tp, ev);
    const b: V3 = [lb.p[0] + 0.5, 3.75 * (lb.echelle ?? 1), lb.p[2]];
    const p = lerp3(a, b, k);
    return { p: [p[0], p[1] + 7.5 * Math.sin(PI * k), p[2]], ry: ryVers(a, b) };
  }
  return null;
}

// ------------------------------------------------------------------ Figurants
const BASE_EQ_C: V3[] = [[14.5, 0, -8], [6.0, 0, 6.5], [18.6, 0, -4.5], [5.4, 0, -6.2]];
const BASE_AD_C: V3[] = [[16.0, 0, -6.6], [7.6, 0, 5.2], [19.2, 0, -2.8], [7.2, 0, -5.0]];
const CERCLE = (j: number): V3 => {
  const a = (j / 4) * PI * 2 + 0.6;
  return [Math.sin(a) * 3.3, 0, 2 + Math.cos(a) * 3.3];
};

export function etatFig(id: string, T: number, ev: Ev): Etat {
  const z = zoneDe(T, ev);
  const m = /^lycee\.(eq|ad|sc|el|tv|ph|df)(\d)$/.exec(id);
  const kind = m ? m[1] : id.slice(6);
  const j = m ? Number(m[2]) : 0;
  const g = j * 1.37 + (kind === "ad" ? 0.7 : 0);
  // ---------------- façade : élèves sur l'allée et le perron (l'après-midi seulement)
  if (kind === "el") {
    if (z !== "facade" || facadeSoir(T, ev)) return CACHE;
    const voies: Array<[V3, V3, number]> = [
      [fa(-3.2, 0, 26), fa(-2.0, 0, 3.6), -1.2],
      [fa(4.4, 0, 18), fa(3.0, 0, 2.6), 0.4],
      [fa(-6.5, 0, 9), fa(-5.0, 0, 6.5), 3.0],
      [fa(7.5, 0, 10), fa(6.8, 0, 11.5), 6.0],
    ];
    const [a, b, d] = voies[j];
    if (j >= 2) {
      // deux élèves discutent sur la pelouse
      return { p: a, ry: ryVers(a, b), pose: { ...poseDebout(T, g), tete: [Math.sin(T * 0.7 + g) * 0.2, 0.05] }, emotion: "sourire" };
    }
    return trajet(T, a, b, ev.lycee_s0 - 1 + d, ev.lycee_gym1 + 1.5 + d, PI, g, "neutre");
  }
  // ---------------- football
  if (kind === "qb" || kind === "df") {
    if (z !== "foot") return CACHE;
    if (kind === "qb") {
      const p = fo(-16, 0, -2.5);
      const kl = k01(T, ev.lycee_lance - 0.55, ev.lycee_lance + 0.15);
      const pose: Pose = { ...poseDebout(T, 1), torse: 0.1, brasD: { x: mel(0.6, -2.4, kl), z: -0.2, pli: mel(-1.6, -0.2, kl) }, brasG: { x: -1.0, z: 0.4, pli: -0.6 }, jambeG: { x: -0.35, z: 0.1, pli: 0.2 } };
      return { p, ry: ryVers(p, fo(6, 0, 9.5)), pose, emotion: "resolu" };
    }
    // deux défenseurs qui le poursuivent
    const lb = etatLbj(T, ev).p;
    const ret = 2.4 + j * 1.8;
    const p: V3 = [lb[0] - ret, 0, lb[2] - 1.5 - j * 2.4];
    return { p, ry: PI / 2 - 0.15, pose: poseCourse(T * 9.3 + j * 1.6), emotion: "effraye" };
  }
  // ---------------- studio : photographes (et photographes du gymnase)
  if (kind === "ph") {
    if (z === "studio" && T < ev.lycee_cover2 - A) {
      const P: V3[] = PHOTOGRAPHES.map(([x, z]) => st(x, 0, z));
      const p = P[j];
      const flash = ((T - ev.lycee_studio + j * 0.41) % 1.25) < 0.25;
      const pose: Pose = { ...poseDebout(T, g), y: j === 2 ? -0.35 : 0, jambeG: { x: j === 2 ? -0.9 : -0.1, z: 0.1, pli: j === 2 ? 1.2 : 0.1 }, jambeD: { x: j === 2 ? 0.2 : 0.05, z: 0.1, pli: j === 2 ? 0.9 : 0.05 }, brasD: { x: -1.5, z: -0.1, pli: -1.4 }, brasG: { x: -1.5, z: 0.25, pli: -1.5 }, torse: flash ? 0.12 : 0.05, tete: [0, 0.08] };
      return { p, ry: ryVers(p, st(0, 0, 0)), pose, emotion: "neutre", objet: "appareil" };
    }
    if (z === "gym" && !gymVide(T, ev) && j < 2) {
      // deux photographes accroupis sous le panier est
      const p: V3 = [24.2, 0, j ? 5.4 : -5.4];
      const pose: Pose = { y: -0.5, torse: 0.2, tete: [0, 0.05], jambeG: { x: -1.6, z: 0.1, pli: 2.2 }, jambeD: { x: -0.6, z: 0.1, pli: 1.6 }, brasD: { x: -1.5, z: -0.1, pli: -1.4 }, brasG: { x: -1.5, z: 0.25, pli: -1.5 } };
      return { p, ry: ryVers(p, [10, 0, 0]), pose, emotion: "neutre", objet: "appareil" };
    }
    return CACHE;
  }
  if (z !== "gym" || gymVide(T, ev)) return CACHE;
  // ---------------- recruteurs (assis au bord du terrain, carnet), cadreurs (derrière leur caméra)
  if (kind === "sc") {
    if (T < ev.lycee_attentes - A) return CACHE;
    const p: V3 = [2.4 + j * 2.5, 0, 14.4];
    const ecrit = Math.sin(T * 2.1 + g) > 0.2;
    const pose: Pose = { ...poseBanc(T, 0.95 + 0.25, false, ecrit ? 0.45 : 0.05), brasD: { x: -0.9, z: 0.1, pli: -1.2 + (ecrit ? 0.15 * Math.sin(T * 13 + g) : 0) }, brasG: { x: -0.8, z: 0.15, pli: -1.4 } };
    const r = PI + 0.3 * Math.sin(T * 0.6 + g) * (ecrit ? 0.3 : 1);
    return { p, ry: r, pose, emotion: ecrit ? "resolu" : "curieux", objet: "carnet" };
  }
  if (kind === "tv") {
    const p: V3 = j ? [12.5, 0, 16.4] : [-14.5, 0, 16.4];
    const vise = etatLbj(T, ev).p;
    return { p, ry: ryVers(p, vise) + 0.15, pose: { ...poseDebout(T, g), brasD: { x: -1.2, z: -0.2, pli: -1.0 }, brasG: { x: -1.0, z: 0.3, pli: -1.2 }, tete: [0, 0.1] }, emotion: "neutre" };
  }
  // ---------------- coéquipiers / adversaires
  const eq = kind === "eq";
  if (T < ev.lycee_drive - A) {
    // contre-attaque : les coéquipiers suivent, les adversaires reviennent trop tard ; puis fête autour de lui
    const td = ev.lycee_dunk1;
    if (eq) {
      if (T < td + 0.6) return trajet(T, [-12 - j * 2.5, 0, -6.4 + j * 2.2], [8 + j * 1.5, 0, -7 + j * 2.4], ev.lycee_gym1 - 0.1, td + 0.6, PI / 2, g);
      const lb = etatLbj(T, ev).p;
      const cible: V3 = [lb[0] - 1.8 - j * 0.6, 0, lb[2] + (j - 1.5) * 2.2];
      const s = trajet(T, [8 + j * 1.5, 0, -7 + j * 2.4], cible, td + 0.6, td + 1.9 + j * 0.2, ryVers(cible, lb), g, "sourire");
      return T > td + 1.9 + j * 0.2 ? { ...s, pose: poseCelebre(T, g), emotion: "sourire", ry: ryVers(s.p, lb) } : { ...s, emotion: "sourire" };
    }
    if (T < td + 0.3) return trajet(T, [2 + j * 2.4, 0, -8 + j * 1.4], [10 + j * 2.0, 0, -7.6 + j * 1.5], ev.lycee_gym1 - 0.1, td + 0.3, PI / 2, g, "surpris");
    const p0: V3 = [10 + j * 2.0, 0, -7.6 + j * 1.5];
    const s = trajet(T, p0, [p0[0] - 7, 0, p0[2]], td + 1.2, td + 4.5, -PI / 2, g, "triste");
    return { ...s, pose: T < td + 1.2 ? { ...poseDebout(T, g), tete: [0, -0.3] } : s.pose };
  }
  if (T < ev.lycee_tech - A) {
    const tp = ev.lycee_passe;
    if (eq && j === 0) {
      // le receveur : prise de balle puis double pas
      const tr = tp + 0.32;
      if (T < tr) return { p: RECEVEUR, ry: ryVers(RECEVEUR, DRIVE_B), pose: { ...poseAttend(T, g), brasG: { x: -1.4, z: 0.3, pli: -0.4 }, brasD: { x: -1.4, z: -0.3, pli: -0.4 } }, emotion: "resolu" };
      const k = entre(T, tr + 0.1, tr + 0.55);
      const h = 1.25 * Math.sin(PI * Math.min(1, k * 1.1));
      return { p: [mel(RECEVEUR[0], 18.6, k), h, mel(RECEVEUR[2], 2.0, k)], ry: ryVers(RECEVEUR, RIM), pose: poseDunk(k), emotion: "resolu" };
    }
    if (!eq && j < 2) {
      // deux défenseurs aspirés par la percée
      const lb = etatLbj(T, ev).p;
      const p: V3 = [lb[0] + 2.0 + j * 0.4, 0, lb[2] + (j ? 1.6 : -1.4)];
      return { p, ry: ryVers(p, lb), pose: T > tp ? poseContre() : poseDefense(T, g), emotion: "surpris" };
    }
    const b: V3[] = eq ? [RECEVEUR, [4.5, 0, 5.8], [9.5, 0, -9.0], [2.5, 0, -1.5]] : [[0, 0, 0], [0, 0, 0], [12.0, 0, -8.0], [5.0, 0, -3.0]];
    return erre(T, b[j], 1.2, 0.8, 1.4, g, !eq);
  }
  if (T < ev.lycee_foot - A) {
    if (!eq && j === 0) {
      // le défenseur direct : il saute trop tard
      const lb = etatLbj(T, ev).p;
      const p: V3 = [lb[0] + 2.1, 0, lb[2] + 0.1];
      const c = cfgTir(ev, 1);
      const tl = c.t0 + (c.dribble ?? 1) + 0.3 + 0.62 * (c.tir ?? 1);
      const k = entre(T, tl - 0.35, tl + 0.6);
      const h = 0.7 * Math.sin(PI * k);
      return { p: [p[0], h, p[2]], ry: -PI / 2, pose: k > 0 && k < 1 ? poseContre() : poseDefense(T, g), emotion: k > 0.6 ? "surpris" : "resolu" };
    }
    const fete = T > ev.lycee_swish + 0.3 && eq;
    const s = erre(T, eq ? BASE_EQ_C[j] : BASE_AD_C[j], 0.9, 0.7, 1.1, g, !eq, eq ? undefined : etatLbj(T, ev).p);
    return fete ? { ...s, pose: poseCelebre(T, g), emotion: "sourire" } : s;
  }
  if (T < ev.lycee_troph - A) {
    if (!eq) return CACHE;
    const p = CERCLE(j);
    return { p, ry: ryVers(p, [0, 0, 2]) + PI * 0.0, pose: k01(T, ev.lycee_b1 - 0.4, ev.lycee_b1 + 0.3) > 0.5 && j % 2 ? poseRegardeHaut(T, g) : poseCelebre(T, g), emotion: "sourire" };
  }
  if (T < ev.lycee_studio - A) {
    if (!eq) return CACHE;
    const p: V3 = [TABLE[0] + (j - 1.5) * 2.4 + (j > 1 ? 1.4 : -1.4), 0, TABLE[2] - 3.4 - (j % 2) * 0.6];
    return { p, ry: 0, pose: poseAdmire(T, g), emotion: "sourire" };
  }
  if (T < ev.lycee_scouts - A) {
    // l'entrée : les coéquipiers suivent en file ; les adversaires s'échauffent à l'est
    if (eq) {
      const d = (j + 1) * 2.2;
      const s = trajet(T, [-27.5 - d, 0, 7.0 + (j % 2) * 0.8], [-13.5 - d, 0, 3.2 + (j % 2) * 1.4], ev.lycee_attentes - 0.3, ev.lycee_scouts + 0.2, PI / 2, g, "resolu");
      return s;
    }
    return erre(T, [10 + j * 2.4, 0, -4 + j * 2.6], 1.0, 1.0, 1.2, g);
  }
  if (T < ev.lycee_dunk2p - A) {
    return erre(T, eq ? [[12, 0, -7], [11, 0, 6], [16, 0, 2.5], [2, 0, 4]][j] as V3 : [[9.2, 0, -2.0], [13, 0, 4.6], [17, 0, -1.5], [4, 0, 1.8]][j] as V3, 1.1, 0.9, 1.3, g, !eq, eq ? undefined : etatLbj(T, ev).p);
  }
  // dunk au ralenti : un adversaire tente de contrer, les autres regardent
  const Tw = tempsDunk2(T, ev);
  const d = cfgDunk2(ev);
  if (!eq && j === 0) {
    const k = entre(Tw, d.tSaut - 0.1, d.tDunk + 0.3);
    const p: V3 = [18.2, 1.3 * Math.sin(PI * k), -3.6];
    return { p, ry: ryVers(p, [14, 0, -1]), pose: k > 0 && k < 1 ? poseContre() : poseDefense(Tw, g), emotion: "surpris" };
  }
  const b: V3 = eq ? ([[8, 0, -8], [6, 0, 5], [12, 0, 7.5], [-1, 0, 0]][j] as V3) : ([[0, 0, 0], [10.5, 0, 3.0], [13.5, 0, -8.0], [5, 0, -2]][j] as V3);
  const lb = etatLbj(T, ev).p;
  const apres = Tw > d.tDunk + 0.4;
  return { p: b, ry: ryVers(b, lb), pose: apres ? (eq ? poseCelebre(Tw, g) : poseAdmire(Tw, g)) : poseAttend(Tw, g), emotion: apres ? (eq ? "sourire" : "surpris") : "resolu" };
}

/** Agitation de la foule du gymnase (0 = assise et calme, 1 = debout, bondissante). */
export function agitation(T: number, ev: Ev): number {
  if (gymVide(T, ev)) return 0;
  const pics = [ev.lycee_dunk1, ev.lycee_passe + 0.9, ev.lycee_swish, ev.lycee_b2, ev.lycee_exc + 0.1];
  let a = 0.25;
  for (const t of pics) a = Math.max(a, 1 - Math.max(0, Math.abs(T - t - 0.9) - 0.9) / 1.8);
  if (T >= ev.lycee_ban - A && T < ev.lycee_studio - A) a = Math.max(a, 0.85);
  if (T >= ev.lycee_attentes - A && T < ev.lycee_scouts) a = Math.max(a, 0.7);
  return Math.min(1, a);
}
void alea;
