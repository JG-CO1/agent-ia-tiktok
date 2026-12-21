/**
 * « La voix du télésiège n°9 » (telesiege, lot 32 A) — découpage. Chaque plan démarre sur un MOT de la voix ([scène, mot]) : aucun temps
 * fixe. Unités du monde = unités du rendu (un adulte ≈ 2,9 u ; Léo ≈ 2,5 u).
 * Règle de cadrage : on DÉZOOME. Surtout des plans LARGES (la ligne, la montagne, la gare, la cabane) et MOYENS (le siège entier, les
 * personnages en pied) ; gros plans (moins d'un sur six) : l'autocollant « INTERDIT DE RÉPONDRE », Léo qui répond (« Papa ? C'est toi ? »),
 * la CANNE BLANCHE contre le pupitre (le twist, STING).
 * Les caméras qui accompagnent un siège sont calculées dans son repère (sans le balancement : c'est le siège qui se balance dans l'image).
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 */
import * as THREE from "three";
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { C_, E, acteur, ambiance, brume, cut, siegeDe, type Amb } from "./histoire";
import { CAB, CANNE_HAUT, CANNE_PIED, EMBARQUE, MICRO, PANNEAU_DM, PHOTO, PYLONES, SUSP, ZB, ZH, solY, yCableZ } from "./monde";
import { centreTete } from "./poses";

const BASES: Record<Amb, ReglageCine> = {
  couchant: { chaud: 0.2, sat: 1.16, contraste: 1.07, bloom: 0.8, seuil: 0.82, vignette: 0.38, ao: 1.0, expo: 1.08, grain: 0.03 },
  souvenir: { chaud: -0.12, sat: 0.62, contraste: 1.02, bloom: 0.45, seuil: 0.95, vignette: 0.55, ao: 1.0, expo: 1.12, grain: 0.07 },
  rose: { chaud: 0.12, sat: 1.14, contraste: 1.05, bloom: 0.8, seuil: 0.82, vignette: 0.38, ao: 1.0, expo: 1.08, grain: 0.03 },
  brume: { chaud: -0.12, sat: 0.95, contraste: 1.06, bloom: 0.6, seuil: 0.9, vignette: 0.45, ao: 1.0, expo: 1.25, grain: 0.04 },
  cabane: { chaud: 0.1, sat: 1.1, contraste: 1.1, bloom: 0.6, seuil: 0.88, vignette: 0.45, ao: 1.0, expo: 1.25, grain: 0.04 },
  nuit: { chaud: -0.1, sat: 1.15, contraste: 1.1, bloom: 0.9, seuil: 0.78, vignette: 0.42, ao: 1.0, expo: 1.25, grain: 0.04, ombres: [0.84, 0.95, 1.16] },
};
const BRUME: Record<Amb, [string, number, number]> = {
  couchant: ["#D8A890", 70, 520],
  souvenir: ["#A8B4C2", 35, 300],
  rose: ["#E0B8C8", 60, 460],
  brume: ["#6E7A92", 40, 320],
  cabane: ["#1E2840", 10, 80],
  nuit: ["#0A1228", 40, 320],
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** État d'un plan : étalonnage de l'ambiance, brouillard (épais quand la brume monte), voile froid pour le souvenir. */
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}): EtatConte {
  const d = C_(c);
  const a = ambiance(d, c.T);
  let b = BRUME[a];
  if (a === "brume") {
    const k = brume(d, c.T);
    b = [b[0], mel(40, 8, k), mel(320, 95, k)];
  }
  let fx: FxConte | undefined;
  if (a === "souvenir") fx = { teinte: ["#8AA0C0", 0.2], vignette: 0.5 };
  return {
    cam,
    ciel: b[0],
    brouillard: b,
    fx,
    cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: 0.00026, flou: 0.0032, ...BASES[a], ...cine },
  };
}
/** Travelling (ou plan fixe) de a à b, visée de ca à cb. */
function L(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, k = lisse(c.p)): EtatConte {
  const pos = mel3(a, b, k);
  const cib = mel3(ca, cb, k);
  return S(c, viser(pos, cib, fov, 0.5, sy), { focus: dist(pos, cib), ...cine });
}
/** Caméra (fixe ou glissante) qui place `sujet` en (sx, sy) de l'écran. */
function suit(c: CtxGen, a: V3, b: V3, sujet: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ...cine });
}
/** Centre de la tête d'un acteur. */
function tt(c: CtxGen, id: string, repli: V3): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? centreTete(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0) : repli;
}
// ---------------------------------------------------------------- caméras attachées à un siège
const M_ = new THREE.Matrix4();
const Q_ = new THREE.Quaternion();
const V_ = new THREE.Vector3();
const UN = new THREE.Vector3(1, 1, 1);
const EU = new THREE.Euler();
/** Point du repère (sans balancement) du siège i : +z devant les passagers, +x à gauche de Léo (place côté +1). */
function surS(c: CtxGen, i: number, v: V3): V3 {
  const s = siegeDe(C_(c), c.T, i);
  M_.compose(V_.set(s.p[0], s.p[1], s.p[2]), Q_.setFromEuler(EU.set(0, s.ry, 0)), UN);
  const p = new THREE.Vector3(v[0], v[1], v[2]).applyMatrix4(M_);
  return [p.x, p.y, p.z];
}
/** Caméra dans le repère du siège i : de `a` à `b` (repère local), visée `vise` (repère local) placée en (sx, sy). */
function siegeCam(c: CtxGen, i: number, a: V3, b: V3, vise: V3, fov: number, sy = 0.45, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const k = lisse(c.p);
  const pos = surS(c, i, mel3(a, b, k));
  const cib = surS(c, i, vise);
  return S(c, viser(pos, cib, fov, sx, sy), { focus: dist(pos, cib), ...cine });
}
/** Caméra fixe dans le monde qui suit le siège i (visée : un point de son repère). */
function regardeSiege(c: CtxGen, i: number, a: V3, b: V3, vise: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  const cib = surS(c, i, vise);
  return S(c, viser(pos, cib, fov, sx, sy), { focus: dist(pos, cib), ...cine });
}
/** Caméra décalée (monde) par rapport au siège i. */
function aCoteSiege(c: CtxGen, i: number, da: V3, db: V3, vise: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const s = siegeDe(C_(c), c.T, i);
  const k = lisse(c.p);
  const off = mel3(da, db, k);
  const pos: V3 = [s.p[0] + off[0], Math.max(solY(s.p[0] + off[0], s.p[2] + off[2]) + 1.2, s.p[1] + off[1]), s.p[2] + off[2]];
  const cib = surS(c, i, vise);
  return S(c, viser(pos, cib, fov, sx, sy), { focus: dist(pos, cib), ...cine });
}
const Y_ASSISE = -SUSP - 0.1;
const HP: V3 = [0, -SUSP + 1.78, -0.3];
const TETE_G: V3 = [0.62, -SUSP + 1.55, 0.1];
const TETE_D: V3 = [-0.62, -SUSP + 1.65, 0.1];
const zPyl = (k: number) => ZB - 130 * PYLONES[k];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const PLANS_TELESIEGE = [
  // ================================================================ S1 — Le couchant : la voix ; la skieuse répond ; l'arrêt en plein ciel
  P("s1p1", "ACCROCHE : la gare du 9 au couchant, le grand panneau « 9 », les sièges qui montent vers le sommet", 0, 0, (c) =>
    L(c, [6.0, 4.5, 30.0], [5.2, 4.8, 27.0], [0.5, 8.5, -20], [0.4, 9.0, -24], 46, 0.5),
  ),
  P("s1p2", "Sur le siège 4, une skieuse : le petit haut-parleur gris lui parle (ondes lumineuses)", 0, 7, (c) =>
    siegeCam(c, 4, [-0.3, Y_ASSISE + 1.3, 8.6], [-0.2, Y_ASSISE + 1.35, 7.8], [0.3, Y_ASSISE + 0.75, 0], 44, 0.5),
  ),
  P("s1p3", "Elle tourne la tête vers le haut-parleur et lui répond", 0, 12, (c) =>
    siegeCam(c, 4, [-0.3, Y_ASSISE + 1.8, 6.2], [-0.25, Y_ASSISE + 1.8, 5.7], [0.3, Y_ASSISE + 1.4, 0], 44, 0.42),
  ),
  P("s1p4", "Le télésiège s'arrête net : le siège 4 se balance au-dessus de la combe, en plein ciel", 0, 16, (c) =>
    regardeSiege(c, 4, [24, 21, -56], [23, 21.5, -57.5], [0, Y_ASSISE, 0], 46, 0.42),
  ),
  // ================================================================ S2 — Personne ne répond ; les moniteurs ; « INTERDIT DE RÉPONDRE »
  P("s2p1", "Sur les sièges suivants, les passagers serrent les lèvres, les yeux sur le haut-parleur", 1, 0, (c) =>
    siegeCam(c, 12, [0.2, Y_ASSISE + 1.3, 9.0], [0.15, Y_ASSISE + 1.3, 8.3], [0, Y_ASSISE + 0.85, 0], 44, 0.5),
  ),
  P("s2p2", "À la gare, deux moniteurs (combinaisons rouges) : l'un secoue la tête — « un vieil enregistrement »", 1, 4, (c) =>
    L(c, [7.6, 2.3, 12.5], [7.3, 2.3, 11.6], [5.2, 1.5, -0.6], [5.2, 1.5, -0.8], 44, 0.5),
  ),
  P("s2p3", "Le moniteur colle l'autocollant sur le dossier du siège 13, en gare", 1, 12, (c) =>
    regardeSiege(c, 13, [9.0, 2.6, -9.8], [8.6, 2.6, -9.2], [-0.6, Y_ASSISE + 0.7, 0], 44, 0.5),
  ),
  P("s2p4", "GROS PLAN : l'autocollant « INTERDIT DE RÉPONDRE » sur le dossier", 1, 22, (c) =>
    siegeCam(c, 13, [-0.5, Y_ASSISE + 0.95, 2.5], [-0.55, Y_ASSISE + 0.9, 2.2], [-0.62, Y_ASSISE + 0.78, -0.3], 40, 0.45),
  ),
  // ================================================================ S3 — Le souvenir : papa au départ du 9 ; l'avalanche ; « DISPARU »
  P("s3p1", "LE SOUVENIR : papa (blouson orange du conducteur) fait signe à Léo petit, devant la gare du 9", 2, 0, (c) =>
    L(c, [-5.0, 2.3, 17.5], [-4.4, 2.3, 16.6], [2.2, 1.6, 3.0], [2.2, 1.6, 3.0], 46, 0.52),
  ),
  P("s3p2", "Là-haut, l'avalanche dévale la face nord et recouvre la cabane de contrôle et la gare du sommet", 2, 8, (c) =>
    L(c, [-22, 70, -100], [-24, 71, -102], [7, 56, -138], [7, 55, -139], 48, 0.5),
  ),
  P("s3p3", "Léo petit, seul devant la gare, sous la neige ; sur le panneau, l'avis « DISPARU »", 2, 19, (c) =>
    L(c, [1.4, 1.5, 16.5], [1.1, 1.45, 15.8], [-3.6, 1.3, 6.6], [-3.6, 1.3, 6.6], 46, 0.5),
  ),
  // ================================================================ S4 — Aujourd'hui, le ciel rose : Léo prend le 9 ; « Tiens-toi bien, champion »
  P("s4p1", "Léo (doudoune bleue, bonnet rouge) attend au départ ; le siège n°9 arrive derrière lui et le prend", 3, 0, (c) =>
    L(c, [7.8, 2.2, -9.2], [7.3, 2.2, -8.4], [EMBARQUE[0], 1.3, EMBARQUE[2] + 0.6], [EMBARQUE[0], 1.4, EMBARQUE[2]], 44, 0.52),
  ),
  P("s4p2", "Léo seul sur le siège n°9 qui monte ; la barre baissée et son « 9 »", 3, 8, (c) =>
    siegeCam(c, 9, [0.3, Y_ASSISE + 1.3, 9.0], [0.2, Y_ASSISE + 1.35, 8.2], [0.25, Y_ASSISE + 0.85, 0], 44, 0.5),
  ),
  P("s4p3", "« Tiens-toi bien, champion. » Le haut-parleur s'illumine ; Léo sourit", 3, 18, (c) =>
    siegeCam(c, 9, [0.0, Y_ASSISE + 1.7, 5.8], [0.05, Y_ASSISE + 1.7, 5.3], [0.3, Y_ASSISE + 1.35, 0], 44, 0.42),
  ),
  P("s4p4", "Le siège n°9 dans le ciel rose, vers le sommet", 3, 21, (c) => aCoteSiege(c, 9, [16, -7, 7], [15, -6.5, 5], [0, Y_ASSISE + 0.6, 0], 46, 0.45)),
  // ================================================================ S5 — La brume : « DERNIÈRE MONTÉE » ; le brouillard ; le vent
  P("s5p1", "Ce soir, la gare : le panneau « DERNIÈRE MONTÉE », les moniteurs ; Léo au départ", 4, 0, (c) =>
    L(c, [6.6, 2.0, 15.0], [6.2, 2.0, 14.2], [3.4, 1.5, 2.0], [3.4, 1.5, 2.0], 46, 0.5),
  ),
  P("s5p2", "Dernière montée : Léo s'assoit sur le 9 ; le brouillard descend sur la ligne", 4, 8, (c) =>
    siegeCam(c, 9, [0.3, Y_ASSISE + 1.4, 9.5], [0.2, Y_ASSISE + 1.6, 8.0], [0.3, Y_ASSISE + 0.9, 0], 46, 0.5),
  ),
  P("s5p3", "Le vent : le siège n°9 dans le brouillard, les câbles grincent", 4, 13, (c) =>
    aCoteSiege(c, 9, [7.5, 0.3, -7], [7.0, 0.5, -5.5], [0.3, Y_ASSISE + 1.0, 0], 46, 0.45),
  ),
  P("s5p4", "« N'aie pas peur, champion. Garde la barre baissée. » Léo dans le brouillard serre la barre", 4, 20, (c) =>
    siegeCam(c, 9, [0.1, Y_ASSISE + 1.7, 4.8], [0.15, Y_ASSISE + 1.75, 4.2], [0.35, Y_ASSISE + 1.35, 0], 42, 0.44),
  ),
  // ================================================================ S6 — « Papa ? C'est toi ? » ; l'arrêt en plein ciel ; le silence ; « Léo ? »
  P("s6p1", "Alors j'ai désobéi : le siège n°9 seul dans le brouillard, au-dessus de la combe", 5, 0, (c) => aCoteSiege(c, 9, [-15, -5, -4], [-14, -4.5, -6], [0, Y_ASSISE + 0.6, 0], 46, 0.45)),
  P("s6p2", "GROS PLAN : Léo, en larmes, se tourne vers le haut-parleur : « Papa ? C'est toi ? »", 5, 3, (c) =>
    siegeCam(c, 9, [-0.05, Y_ASSISE + 1.6, 2.7], [0.0, Y_ASSISE + 1.6, 2.45], [0.5, Y_ASSISE + 1.5, 0.05], 38, 0.42, 0.55),
  ),
  P("s6p3", "Le télésiège s'arrête net en plein ciel : le siège n°9 se balance au-dessus du vide", 5, 8, (c) =>
    regardeSiege(c, 9, [-16, 22, -63], [-15.5, 22.5, -64.5], [0, Y_ASSISE + 0.4, 0], 48, 0.42),
  ),
  P("s6p4", "Plus un bruit. Léo, figé ; juste son cœur (la main sur la poitrine)", 5, 15, (c) =>
    siegeCam(c, 9, [0.4, Y_ASSISE + 1.4, 8.6], [0.35, Y_ASSISE + 1.6, 5.2], [0.45, Y_ASSISE + 1.2, 0], 42, 0.46),
  ),
  P("s6p5", "« Léo ? » Le haut-parleur s'allume dans le brouillard ; Léo tourne la tête", 5, 21, (c) =>
    siegeCam(c, 9, [-0.9, Y_ASSISE + 1.9, 4.4], [-0.8, Y_ASSISE + 1.9, 4.0], [0.25, Y_ASSISE + 1.65, -0.1], 42, 0.42),
  ),
  // ================================================================ S7 — Le sommet ; la cabane de contrôle : l'homme au micro, la CANNE BLANCHE
  P("s7p1", "Le siège repart vers le sommet, dans le brouillard", 6, 0, (c) => aCoteSiege(c, 9, [12, -9, 6], [11, -8, 2], [0, Y_ASSISE + 0.5, 0], 46, 0.45)),
  P("s7p2", "Au sommet, la nuit : Léo marche vers la cabane de contrôle éclairée", 6, 7, (c) =>
    suit(c, [0.6, 55.2, -116.5], [1.6, 55.2, -117.5], tt(c, "leo", [5.0, 53.4, -125.6]), 46, 0.5, 0.36),
  ),
  P("s7p3", "Dans la cabane : un homme en blouson orange, de dos, parle tout bas dans le micro ; le voyant « EN LIGNE » rouge", 6, 12, (c) =>
    L(c, [13.6, 55.0, -130.1], [13.3, 54.95, -130.3], [6.7, 53.4, -134.0], [6.7, 53.4, -134.0], 48, 0.5),
  ),
  P("s7p4", "GROS PLAN : contre le pupitre, une CANNE BLANCHE (STING)", 6, 17, (c) =>
    L(c, [7.7, 53.0, -130.4], [7.55, 52.9, -130.6], [6.15, 52.62, -132.1], [6.12, 52.6, -132.1], 40, 0.5, { bloom: 0.45 }),
  ),
  P("s7p5", "Papa (lunettes noires) se tourne vers Léo, par-dessus l'épaule de Léo", 6, 23, (c) => {
    const h = tt(c, "papa", [7.3, 53.9, -133.7]);
    return suit(c, [11.4, 55.0, -130.5], [11.3, 55.0, -130.6], h, 46, 0.42, 0.42);
  }),
  P("s7p6", "« J'arrêtais tout, pour écouter si c'était toi. » Papa parle à Léo", 6, 28, (c) => {
    const h = tt(c, "papa", [7.3, 53.9, -133.7]);
    return suit(c, [13.8, 54.4, -134.4], [13.6, 54.4, -134.3], h, 48, 0.4, 0.5);
  }),
  // ================================================================ S8 — Face à face ; la main ; la photo
  P("s8p1", "L'avalanche lui avait pris les yeux : papa se lève, face à Léo", 7, 0, (c) =>
    L(c, [13.9, 55.6, -136.4], [13.8, 55.5, -136.3], [9.4, 53.3, -132.6], [9.4, 53.3, -132.6], 50, 0.5),
  ),
  P("s8p2", "Il ne voulait pas que je le voie comme ça : papa baisse la tête", 7, 6, (c) => {
    const h = tt(c, "papa", [7.65, 54.7, -133.1]);
    return suit(c, [13.9, 54.6, -135.6], [13.7, 54.6, -135.5], h, 48, 0.42, 0.5);
  }),
  P("s8p3", "La cabane éclairée dans la nuit et le brouillard, au sommet de la ligne", 7, 16, (c) =>
    L(c, [19.0, 55.8, -117.5], [18.4, 55.9, -118.3], [10.0, 53.8, -131.5], [10.0, 53.8, -131.5], 46, 0.5),
  ),
  P("s8p4", "Face à face, Léo prend la main de son père ; entre eux, au mur, la photo de Léo enfant", 7, 21, (c) =>
    L(c, [8.2, 54.4, -129.9], [8.2, 54.35, -130.2], [8.2, 53.95, -133.0], [8.2, 53.95, -133.0], 48, 0.5),
  ),
  // ================================================================ S9 — La nuit : la descente à deux sur le 9 ; le village illuminé
  P("s9p1", "La nuit étoilée : le siège n°9 redescend, les lumières du village tout en bas", 8, 0, (c) => aCoteSiege(c, 9, [-6, 5, -16], [-5, 5.5, -14], [0, Y_ASSISE + 0.5, 0], 48, 0.42)),
  P("s9p2", "Léo et papa, côte à côte sur le siège numéro 9, la canne blanche sur les genoux", 8, 8, (c) =>
    siegeCam(c, 9, [1.8, Y_ASSISE + 1.3, 9.0], [1.7, Y_ASSISE + 1.35, 8.3], [0, Y_ASSISE + 0.95, 0], 44, 0.5),
  ),
  P("s9p3", "« Et cette fois, c'est moi qui lui ai dit : »", 8, 13, (c) =>
    siegeCam(c, 9, [1.4, Y_ASSISE + 1.8, 5.6], [1.3, Y_ASSISE + 1.8, 5.2], [0.3, Y_ASSISE + 1.4, 0], 44, 0.42),
  ),
  P("s9p4", "« Tiens-toi bien, champion. » Papa sourit", 8, 23, (c) =>
    siegeCam(c, 9, [-1.4, Y_ASSISE + 2.0, 5.4], [-1.3, Y_ASSISE + 2.0, 5.0], [-0.4, Y_ASSISE + 1.6, 0], 44, 0.42),
  ),
  P("s9p5", "Le siège n°9 descend dans la nuit, la neige tombe", 8, 26, (c) => aCoteSiege(c, 9, [13, -3, 7], [12, -2.5, 8], [0, Y_ASSISE + 0.4, 0], 46, 0.45)),
  P("s9p6", "« Et toi, tu aurais répondu à la voix ? » La caméra s'élève : le 9 s'éloigne vers le village illuminé", 8, 31, (c) =>
    aCoteSiege(c, 9, [-5, 5, -12], [-7, 14, -22], [0, Y_ASSISE, 8], 46, 0.5),
  ),
];
void E;
void cut;
void add;
void MICRO;
void PHOTO;
void CAB;
void ZH;
void HP;
void TETE_G;
void TETE_D;
void CANNE_HAUT;
void CANNE_PIED;
void PANNEAU_DM;
