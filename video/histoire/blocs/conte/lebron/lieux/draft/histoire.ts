/**
 * Lieu « draft » (vidéo LeBron, scène 3, mots 0 à 17 ; ≈ 176,6 à 184,0 s) — module SANS React. Cérémonie de draft FICTIVE : grande salle noire,
 * scène à liseré blanc, écran géant (« 26 JUIN 2003 », puis « PREMIER CHOIX »), pupitre générique sans logo, projecteurs mobiles, tables rondes du public.
 * Personnages : `draft.lbj` (T_LBJ_DRAFT, costume clair, échelle 1 ; ni casquette ni logo), trois proches à sa table (`draft.f0..2`, silhouettes génériques),
 * l'officiel au pupitre (`draft.off`, silhouette sombre, aucune parole), deux photographes (`draft.ph0..1`).
 * Repère : scène au nord (z ∈ [-15, -5], dessus à y = 1,2), marches au centre (z ≈ -4,6), tables du public z ∈ [0, 26].
 */
import type { V3 } from "../../../../geo";
import type { Pose, Tenue } from "../../../../avatar";
import type { Habitant } from "../../../../ville/foule";
import type { Emotion } from "../../../../textures";
import { T_LBJ_DRAFT, E_LBJ } from "../../cast";
import { PI, entre, k01, mel, poseDebout, poseMarche } from "../../outils-b/pure";
import { poseBanc, poseSalut } from "../../outils-b/poses";

type Mot = (s: number, k: number) => number;
type Ev = Record<string, number>;
export const SC = 3;
export const H_SCENE = 1.2;
export const TABLE_LBJ: V3 = [3.4, 0, 2.6];
/** Hauteur d'assise des chaises (les jambes de l'avatar sont calées dessus). */
export const H_CHAISE = 0.95;
export const PUPITRE: V3 = [-4.5, H_SCENE, -9.2];
export const MARCHES_Z = -3.6;
export const POINT_SALUT: V3 = [0.6, H_SCENE, -7.0];
export const ECRAN = { c: [0, 9.6, -15.3] as V3, l: 24, h: 9.6 };

export function evenements(mot: Mot): Ev {
  const m = (k: number) => mot(SC, k);
  return {
    draft_s0: m(0),
    draft_date: m(1),
    draft_choix: m(7),
    draft_leve: m(8),
    draft_premier: m(12),
    draft_fin: m(18),
  };
}

const PEAUX = ["#8A5A3C", "#C99873", "#6E4A33", "#5E3E2A"];
const tF = (i: number): Tenue => ({ genre: i === 1 ? "dame" : "figurant", peau: PEAUX[i % 4], haut: ["#2A2E3A", "#5A3A5E", "#3A3A44"][i % 3], bas: ["#22262E", "#2A2E3A", "#2E2E34"][i % 3], bas2: "#2A2E3A", chaussures: "#101014", cheveux: "#17120F" });
const T_OFF: Tenue = { genre: "figurant", peau: "#C99873", haut: "#16181E", bas: "#16181E", chaussures: "#0B0B10", cheveux: "#8A8A8A" };
const T_PH: Tenue = { genre: "figurant", peau: "#B58463", haut: "#1C1C20", bas: "#1C1C20", chaussures: "#101014", cheveux: "#17120F" };

export function habitants(_mot: Mot): Habitant[] {
  const h = (id: string, tenue: Tenue, p: V3, e: number, g: number): Habitant => ({ id, tenue, etapes: [{ t: 0, p, mode: "debout", ry: 0 }], graine: g, echelle: e });
  return [
    h("draft.lbj", T_LBJ_DRAFT, TABLE_LBJ, E_LBJ, 0.21),
    h("draft.f0", tF(0), TABLE_LBJ, 1.0, 0.31),
    h("draft.f1", tF(1), TABLE_LBJ, 0.95, 0.41),
    h("draft.f2", tF(2), TABLE_LBJ, 1.02, 0.51),
    h("draft.off", T_OFF, PUPITRE, 1.0, 0.61),
    h("draft.ph0", T_PH, [-4.4, 0, -3.3], 0.98, 0.71),
    h("draft.ph1", T_PH, [-1.8, 0, -3.7], 0.98, 0.81),
  ];
}

export type Etat = { p: V3; ry: number; pose: Pose; emotion: Emotion; echelle?: number; objet?: "appareil" };
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Places autour de la table ronde (rayon 1,95) ; tout le monde est tourné vers la scène (nord). */
export const ANGLES_PLACES = [PI + 0.55, PI / 2 + 0.35, -PI / 2 - 0.35, 0.3];
export const place = (i: number): { p: V3; ry: number } => {
  const a = ANGLES_PLACES[i];
  const p: V3 = [TABLE_LBJ[0] + Math.sin(a) * 1.95, 0, TABLE_LBJ[2] + Math.cos(a) * 1.95];
  return { p, ry: ryVers(p, [0, 0, -9]) };
};

/** LeBron : assis, se lève au mot « LeBron », serre les mains de sa table, marche vers la scène, monte les marches, salue. */
export function etatLbj(T: number, ev: Ev): Etat {
  const pl = place(0);
  const tl = ev.draft_leve;
  if (T < tl) return { p: pl.p, ry: pl.ry, pose: poseBanc(T, H_CHAISE + 0.25, false, 0.05), emotion: "attente" };
  if (T < tl + 0.5) {
    const k = k01(T, tl, tl + 0.5);
    const assis = poseBanc(T, H_CHAISE + 0.25, false, 0.05);
    const deb: Pose = { ...poseDebout(T, 1), tete: [0, -0.1] };
    return { p: pl.p, ry: pl.ry, pose: { ...deb, y: mel(assis.y ?? 0, 0, k), jambeG: mb(mel(-1.45, 0, k), 0, mel(1.3, 0, k)), jambeD: mb(mel(-1.45, 0, k), 0, mel(1.3, 0, k)) }, emotion: "sourire" };
  }
  // trajet : contourne la table (ouest), descend l'allée, marches, point de salut
  const pts: V3[] = [pl.p, [1.4, 0, -2.2], [0.6, 0, MARCHES_Z + 0.3], [0.6, H_SCENE, MARCHES_Z - 1.6], POINT_SALUT];
  const t0 = tl + 0.5;
  const v = 3.4;
  let t = t0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const dt = d / v;
    if (T < t + dt) {
      const k = entre(T, t, t + dt);
      const p: V3 = [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
      return { p, ry: ryVers(a, b), pose: poseMarche((T - t0) * v * 2.4), emotion: "sourire" };
    }
    t += dt;
  }
  // salut, face au public
  const k = k01(T, t, t + 0.5);
  return { p: POINT_SALUT, ry: PI * (1 - k), pose: k > 0.5 ? poseSalut(T) : poseDebout(T, 2), emotion: "sourire" };
}

export function etatFig(id: string, T: number, ev: Ev): Etat {
  const g = id.length * 0.37 + id.charCodeAt(id.length - 1) * 0.11;
  if (id === "draft.off") {
    // l'officiel au pupitre, immobile puis tourné vers LeBron qui monte (aucune parole)
    const lb = etatLbj(T, ev).p;
    const tourne = k01(T, ev.draft_premier + 0.8, ev.draft_premier + 1.6);
    return { p: PUPITRE, ry: mel(0, ryVers(PUPITRE, lb), tourne), pose: { ...poseDebout(T, g), brasG: mb(-0.7, 0.1, -0.6), brasD: mb(-0.7, 0.1, -0.6) }, emotion: "sourire" };
  }
  if (id.startsWith("draft.ph")) {
    const j = Number(id.slice(8));
    const p: V3 = j ? [-1.8, 0, -3.7] : [-4.4, 0, -3.3];
    const lb = etatLbj(T, ev).p;
    return { p, ry: ryVers(p, lb), pose: { ...poseDebout(T, g), brasD: mb(-1.5, -0.1, -1.4), brasG: mb(-1.5, 0.25, -1.5), tete: [0, 0.05] }, emotion: "neutre", objet: "appareil" };
  }
  // les proches : assis, ils se lèvent et applaudissent quand son nom est prononcé
  const j = Number(id.slice(7));
  const pl = place(j + 1);
  const leve = k01(T, ev.draft_leve + 0.15 + j * 0.12, ev.draft_leve + 0.8 + j * 0.12);
  if (leve < 0.5) return { p: pl.p, ry: pl.ry, pose: poseBanc(T, H_CHAISE + 0.25, false, 0.05), emotion: "attente" };
  const lb = etatLbj(T, ev).p;
  const s = Math.sin(T * 14 + j);
  return { p: pl.p, ry: ryVers(pl.p, lb), pose: { ...poseDebout(T, g), brasG: mb(-1.3, -0.25 + 0.2 * s, -0.9), brasD: mb(-1.3, -0.25 + 0.2 * s, -0.9) }, emotion: "sourire" };
}
