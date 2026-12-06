/**
 * « Dans ce village… » — mise en scène plan par plan (récit : histoires/recits/village-pleurs.json). Chaque plan démarre sur un mot [scène, mot].
 * Lieux : LE VILLAGE (place pavée, fontaine au centre, clocher au nord, boulangerie à l'est, maison du narrateur à l'est-sud-est, cottage d'Odile au sud-ouest) et quatre
 * dioramas éloignés (cuisine, chambre, salle du maire, cimetière) où la caméra reste enfermée.
 * Images-clés : le gel qui court sur la place (s01p3), le boulanger et son lait suspendu (s02p3, s04p3), le cadran 21 h 37 et la cloche (s03p2-p3), le point moutarde vu d'en haut
 * (s03p6), les obsèques grises (s05p1-p4), la mère à sa fenêtre (s07p2-p3), la main sur la joue mouillée (s07p5), la grue sur le cercle (s08p5), la cloche qui se tait et le
 * dégel doré (s09p4-p5), la course et l'étreinte (s10p1-p3), la place calme tenue jusqu'à la question (s10p5).
 * Hors dioramas : la caméra ne traverse jamais un mur ni une tête (façades à 34 u du centre, maisons creuses : la cuisine du narrateur seule est ouverte).
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, plus, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, fondDe } from "./Decor";
import { BAT, CLOCHER, FONTAINE, MN, ci, cu, ch, ma, lieuDe, type Lieu } from "./monde";
import { BANC_O, BOL, FEN_M, FONT_G, PORTE_M, RENCONTRE, SRC_BEB2, STALL } from "./histoire";
import { CENTRE, SRC_BAMBIN, fenetres, gelGlobal } from "./temps";
import { acteurAff } from "./persos";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
type C = { T: number; p: number; data: unknown };

const bosse = (T: number, t0: number, dur: number) => Math.max(0, 1 - Math.abs(T - t0) / dur);
const decroit = (T: number, t0: number, dur: number) => (T < t0 ? 0 : Math.max(0, 1 - (T - t0) / dur));

/** Position de l'acteur dessiné. */
const posA = (c: C, id: string): V3 => acteurAff(D(c as never), id, c.T)?.p ?? [0, 0, 0];
/** Point dans le repère de l'acteur dessiné (+z devant lui, -x sa droite ; hauteur et distances à son échelle). */
const fA = (c: C, id: string, v: V3): V3 => {
  const a = acteurAff(D(c as never), id, c.T);
  if (!a) return v;
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
};
/** Visage de l'acteur (monde). */
const visage = (c: C, id: string, dh = 0): V3 => fA(c, id, [0, 2.4 + dh, 0.4]);
/** Dans le repère local d'un acteur fixe (ry donné) : caméra devant et visage visé. */
const devant = (c: C, id: string, d: number, h: number, cote = 0): V3 => fA(c, id, [cote, h, d]);

/** Caméra sur le côté du couple (a, b), du côté de la place (au centre) : renvoie [position, milieu]. */
function lateral(c: C, a: string, b: string, dist: number, h: number, dh = 2.5): [V3, V3] {
  const pa = posA(c, a);
  const pb = posA(c, b);
  const mx = (pa[0] + pb[0]) / 2;
  const mz = (pa[2] + pb[2]) / 2;
  let dx = pb[0] - pa[0];
  let dz = pb[2] - pa[2];
  const n = Math.hypot(dx, dz) || 1;
  dx /= n;
  dz /= n;
  let px = -dz;
  let pz = dx;
  if (px * (0 - mx) + pz * (0 - mz) < 0) {
    px = -px;
    pz = -pz;
  }
  return [[mx + px * dist, h, mz + pz * dist], [mx, dh, mz]];
}

/** Secousses de caméra : cloche, sanglots, étreinte. */
function tremble(c: C, ev: Ev): number {
  const T = c.T;
  let a = 0;
  for (const t of [ev.cloche, ev.cloche + 0.62, ev.cloche + 1.24]) a += 0.03 * decroit(T, t, 0.3);
  if (T >= ev.pleure9 - 0.1 && T < ev.bout + 0.6) a += 0.022 * (Math.sin(T * 17) > 0 ? 1 : 0.4);
  a += 0.04 * decroit(T, ev.bras, 0.5);
  a += 0.035 * decroit(T, ev.fige3, 0.4);
  return a;
}

function etat(c: C, cam: Cam, vignette = 0.36, extra: { brume?: [number, number]; teinte?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const lieu: Lieu = lieuDe(cam.pos);
  const amb = ambianceDe(T, ev, lieu);
  const f = fondDe(amb);
  const sh = tremble(c, ev);
  const cam2 = sh > 0.002 ? { ...cam, pos: plus(cam.pos, secousse(T, sh)) } : cam;
  const interieur = lieu !== "village" && lieu !== "cimetiere";
  const [n0, n1] = extra.brume ?? (lieu === "village" ? [150, 520] : interieur ? [60, 170] : [40, 160]);
  const fen = fenetres(ev);
  const gel = lieu === "village" || lieu === "maire" ? gelGlobal(T, fen) : 0;
  const fx: EtatConte["fx"] = { vignette: vignette + (lieu === "cimetiere" ? 0.18 : 0) };
  // teinte : glacier pendant le gel, gris des obsèques, miel de la cuisine
  if (extra.teinte) fx.teinte = extra.teinte;
  else if (gel > 0.05) fx.teinte = ["#6FA8E8", 0.6 * gel];
  else if (lieu === "cimetiere") fx.teinte = ["#8E96A8", 0.45];
  else if (lieu === "cuisine") fx.teinte = ["#FFB466", 0.25];
  // éclats : le gel qui tombe (blanc glacé), le dégel (or chaud), un souffle de lumière à chaque coup de cloche
  const fge = 0.55 * bosse(T, ev.fige3 + 0.1, 0.3);
  const fdeg = 0.55 * decroit(T, ev.tout9, 0.9) * (T >= ev.tout9 ? 1 : 0);
  const fcl = 0.1 * Math.max(...[ev.cloche, ev.cloche + 0.62, ev.cloche + 1.24].map((t) => bosse(T, t, 0.15)));
  if (fdeg > 0.02) fx.flash = ["#FFD890", fdeg];
  else if (fge > 0.02) fx.flash = ["#D8ECFF", fge];
  else if (fcl > 0.02) fx.flash = ["#FFE9B0", fcl];
  const fin = finV(c);
  if (T > fin - 0.9) fx.noir = lisse(entre(T, fin - 0.9, fin - 0.05));
  return { cam: cam2, brouillard: [f.brouillard, n0, n1], ciel: f.ciel, ambiance: amb, fx };
}
const t = (decor: string, persos: string, action: string, camera = "") => `Décor : ${decor} | Personnages : ${persos} | Action : ${action}${camera ? ` | Caméra : ${camera}` : ""}`;

const VIL = "place pavée du village de nuit, fontaine de pierre au centre, façades à colombages, lanternes à bougie, clocher au nord";
const TOUR = BAT.tour;
const FAC_TOUR: V3 = TOUR.L(0, 20, -0.8);
const CAD: V3 = TOUR.L(0, CLOCHER.cadranY, -0.8);
const CLOCHE_P: V3 = TOUR.L(0, CLOCHER.belvedereY + 4.8, -6.6);
const MI = BAT.mn;
const BO = BAT.boul;
const FEN_V: V3 = MI.L(MN.fenX, 4.1, 0.2);

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle : un bambin pleure, tout le monde s'arrête et ferme les yeux
  P("s01p1", t(VIL, "villageois du soir", "le village au crépuscule : lanternes allumées, lune immense, villageois qui vaquent", "grue descendante depuis le sud vers la place, clocher et lune au fond"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-10, 28, 62], [-7, 13, 46], k), mel3([-3, 15, -30], [-1, 8, -12], k), mel(62, 54, k), 0.5, 0.46), 0.4);
  }),
  P("s01p2", t(VIL, "le bambin qui hurle", "gros plan du bambin qui pleure, bras écartés", "poussée sur le visage, de face"), 0, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "xbam", mel(12.5, 9.5, k), 1.5), fA(c, "xbam", [0, 1.45, 0.3]), mel(40, 34, k), 0.5, 0.4), 0.45);
  }),
  P("s01p3", t(VIL, "tous les villageois, le bambin au centre", "« tout le monde s'arrête » : la vague de gel court sur la place", "plan large qui recule, le bambin petit au premier plan"), 0, 8, (c) => {
    const k = lisse(c.p);
    const b = posA(c, "xbam");
    return etat(c, viser(mel3([b[0] - 2, 4.0, b[2] + 10], [b[0] - 12, 10.5, b[2] + 24], k), mel3([b[0] + 1, 2.4, b[2] - 4], [b[0] + 1, 3.0, b[2] - 12], k), mel(62, 66, k), 0.5, 0.5), 0.4);
  }),
  P("s01p4", t(VIL, "Odile sur son banc", "les yeux se ferment : gros plan d'Odile figée, tricot arrêté", "plan rapproché, légère dérive"), 0, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "odi", mel(6.4, 5.0, k), 2.5, 1.0), visage(c, "odi", -0.2), 34, 0.5, 0.4), 0.46);
  }),
  P("s01p5", t(VIL, "le bambin qui se calme, villageois qui reprennent", "dégel : le bambin se tait, les villageois repartent", "plan moyen sur le bambin, vague chaude"), 0, 15, (c) => {
    const k = lisse(c.p);
    const b = posA(c, "xbam");
    return etat(c, viser(mel3([b[0] - 3, 3.6, b[2] + 12], [b[0] - 1, 3.2, b[2] + 8.5], k), [b[0], 1.9, b[2]], mel(52, 44, k), 0.5, 0.46), 0.4);
  }),

  // ============ SCÈNE 2 — un bébé hurle, la rue se fige : boulanger, chats, vent
  P("s02p1", t(VIL, "le bambin (autre coin de la place)", "un bébé hurle : gros plan sur le bébé, bouche grande ouverte", "plan rapproché de face, très légère poussée"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "xbam", mel(11, 8.4, k), 1.6, -1.2), fA(c, "xbam", [0, 1.5, 0.3]), 36, 0.5, 0.42), 0.46);
  }),
  P("s02p2", t(VIL, "villageois sur la route du sud", "la rue se fige : villageois arrêtés en pleine foulée, yeux fermés", "travelling avant bas le long de la route"), 1, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-3.0, 2.8, 30], [-1.4, 3.2, 17], k), mel3([1, 3.0, 8], [0, 3.0, -2], k), 56, 0.5, 0.5), 0.4);
  }),
  P("s02p3", t(VIL, "le boulanger", "le boulanger figé, carafe de lait inclinée, filet de lait suspendu", "plan moyen de face, poussée lente vers le filet"), 1, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(fA(c, "bou", [3.0, 3.5, 12]), fA(c, "bou", [2.2, 3.1, 9.2]), k), fA(c, "bou", [0, 1.8, 0.9]), mel(46, 40, k), 0.5, 0.46), 0.42);
  }),
  P("s02p4", t(VIL, "chat sur la fontaine", "un chat en plein bond au-dessus du bassin, suspendu", "plan bas, léger contre-plongée"), 1, 11, (c) => {
    const k = lisse(c.p);
    const ch1 = posAChat(c);
    return etat(c, viser(mel3([ch1[0] + 4.4, 1.4, ch1[2] + 8.0], [ch1[0] + 3.4, 1.6, ch1[2] + 6.5], k), [ch1[0], ch1[1] + 0.2, ch1[2]], mel(40, 34, k), 0.5, 0.46), 0.42);
  }),
  P("s02p5", t(VIL, "feuilles et poussières suspendues", "même le vent : feuilles figées en l'air sous la lune", "plongée vers le ciel à travers les feuilles, contre-plongée"), 1, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-7, 1.8, 15], [-6, 2.4, 13], k), mel3([-2, 11, 2], [-6, 16, -8], k), mel(54, 62, k), 0.5, 0.5), 0.42);
  }),
  P("s02p6", t(VIL, "le bambin seul au milieu", "celui qui pleure est seul : le bambin, la rue immobile autour", "poussée lente vers le bambin, villageois flous derrière"), 1, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "xbam", mel(15, 8.5, k), 2.4, 2.0), fA(c, "xbam", [0, 1.7, 0.2]), mel(50, 40, k), 0.5, 0.5), 0.44);
  }),
  P("s02p7", t(VIL, "toute la place gelée, bambin minuscule", "droit d'être seul : la place entière immobile sous la lune", "grue ascendante, vue plongeante sur la place"), 1, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([8, 6, 22], [0, 24, 29], k), mel3([-3, 3, 4], [-3, 1, 8], k), mel(54, 64, k), 0.5, 0.5), 0.42);
  }),

  // ============ SCÈNE 3 — 21 h 37 : la cloche, tout se fige, je suis le seul à bouger
  P("s03p1", t(VIL, "le narrateur (parka moutarde)", "il traverse la place de nuit, levant les yeux vers le clocher", "travelling latéral, dos et profil"), 2, 0, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, viser(mel3([g[0] + 6, 3.4, g[2] + 8], [g[0] + 4, 3.0, g[2] + 6.5], k), [g[0], 2.0, g[2]], mel(46, 40, k), 0.5, 0.46), 0.42);
  }),
  P("s03p2", t(VIL, "le clocher et son cadran", "chaque soir à 21 h 37 : le cadran éclairé, aiguilles lisibles", "plongée-contre-plongée : de la place vers le cadran, grand gros plan"), 2, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-1, 4, -8], [-3.4, 20, -19], k), mel3([-4, 12, -34], CAD, k), mel(60, 28, k), 0.5, 0.46), 0.4);
  }),
  P("s03p3", t(VIL, "la cloche dans le beffroi", "la cloche sonne : balancier ample, onde dorée", "contre-plongée sous le beffroi, léger travelling"), 2, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-1, 22, -18], [-3, 30, -23], k), mel3(CLOCHE_P, [CLOCHE_P[0], CLOCHE_P[1] - 0.4, CLOCHE_P[2]], k), mel(52, 40, k), 0.5, 0.46), 0.42);
  }),
  P("s03p4", t(VIL, "toute la place, vue du clocher", "et tout se fige : la vague bleue part de la tour et balaie la place", "plongée depuis le beffroi, large"), 2, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(TOUR.L(2, 21, 10), TOUR.L(2, 17, 15), k), mel3([2, 0, 6], [2, 0, 12], k), mel(66, 62, k), 0.5, 0.55), 0.4);
  }),
  P("s03p5", t(VIL, "le narrateur seul debout parmi les figés", "et moi, je suis le seul… : il se tourne, étonné, villageois yeux clos derrière", "plan rapproché, il traverse le champ"), 2, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "gar", [mel(-0.6, 0.6, k), 2.3, mel(5.2, 4.4, k)]), visage(c, "gar", -0.1), 38, 0.5, 0.42), 0.46);
  }),
  P("s03p6", t(VIL, "le point moutarde parmi les villageois figés", "le seul à bouger : vue plongeante, un petit point jaune qui marche", "plongée presque verticale, léger recul"), 2, 23, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, viser(mel3([g[0] - 7, 36, g[2] + 11], [g[0] - 3, 44, g[2] + 9], k), [g[0] + 1, 0, g[2] - 1], mel(48, 52, k), 0.5, 0.5), 0.44);
  }),

  // ============ SCÈNE 4 — je marche dans une photo : le boulanger, sa carafe, la voisine, un sanglot
  P("s04p1", t(VIL, "narrateur de dos, villageois figés", "il marche dans une photo : villageois arrêtés en pleine foulée", "travelling de suivi par l'arrière, bas"), 3, 0, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, viser(fA(c, "gar", [mel(-1.6, -2.4, k), mel(3.2, 3.6, k), -6.8]), [g[0] + 3.6, 2.2, g[2] - 6], mel(56, 60, k), 0.5, 0.5), 0.42);
  }),
  P("s04p2", t(VIL, "le boulanger", "le boulanger derrière son étal, bol, pains ; le narrateur de dos au premier plan", "plan moyen, léger travelling, cadre par-dessus l'épaule du narrateur"), 3, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "gar", [mel(-0.9, -0.5, k), 3.0, -2.2]), fA(c, "bou", [0, 2.5, 0.4]), mel(44, 38, k), 0.5, 0.45), 0.44);
  }),
  P("s04p3", t(VIL, "carafe et filet de lait", "la carafe de lait suspendue en l'air : le filet figé jusqu'au bol", "gros plan macro sur la carafe et le filet, dérive lente"), 3, 9, (c) => {
    const k = lisse(c.p);
    const p0 = fA(c, "bou", [-0.6, 2.7, 1.6]);
    return etat(c, viser(mel3(fA(c, "bou", [3.2, 3.4, 9.6]), fA(c, "bou", [2.2, 3.0, 7.4]), k), [(p0[0] + BOL[0]) / 2, (p0[1] + BOL[1]) / 2 + 0.3, (p0[2] + BOL[2]) / 2], mel(34, 28, k), 0.5, 0.46), 0.46);
  }),
  P("s04p4", t(VIL, "la voisine et le narrateur", "ma voisine, la main levée, yeux clos ; le narrateur en face", "plan moyen de côté, rapprochement"), 3, 16, (c) => {
    const k = lisse(c.p);
    const [pos, mid] = lateral(c, "gar", "voi", mel(12.5, 9.5, k), 3.2, 2.6);
    return etat(c, viser(pos, mid, mel(44, 40, k), 0.5, 0.46), 0.42);
  }),
  P("s04p5", t(VIL, "le narrateur, façades sombres", "quelqu'un sanglote, quelque part : il lève la tête, écoute", "plan rapproché puis relevé vers les toits"), 3, 21, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    const [pos] = lateral(c, "gar", "voi", -6.2, 2.7);
    return etat(c, viser(pos, mel3(visage(c, "gar", -0.1), [g[0] + (g[0] - pos[0]) * 3, 8.5, g[2] + (g[2] - pos[2]) * 3], lisse(entre(c.p, 0.45, 1))), mel(40, 50, k), 0.5, 0.44), 0.46);
  }),

  // ============ SCÈNE 5 — papa : obsèques grises, cuisine, oreiller trempé
  P("s05p1", t("cimetière gris sous la pluie fine, tombe fraîche, cercueil", "villageois en noir, le narrateur au premier rang", "plan large des obsèques, grue descendante lente"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(ci(-3, 15, 17), ci(-2, 7.5, 12), k), mel3(ci(0, 1.2, -1), ci(0, 2.2, 0.4), k), mel(60, 52, k), 0.5, 0.5), 0.48);
  }),
  P("s05p2", t("cimetière gris sous la pluie fine", "le cercueil et les fleurs blanches", "poussée lente vers le cercueil, vue par-dessus l'épaule du garçon"), 4, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(ci(-3.0, 3.8, 4.2), ci(-1.6, 2.9, 1.0), k), ci(0, 1.6, -3.0), mel(48, 40, k), 0.5, 0.46), 0.5);
  }),
  P("s05p3", t("cimetière gris", "des villageois en noir s'inclinent, parlent au garçon", "plan moyen de côté, les parapluies et les dos noirs"), 4, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(ci(7.5, 3.6, -4.8), ci(6.2, 3.4, -3.2), k), mel3(ci(0, 2.2, 1.2), ci(-0.8, 2.2, 1.4), k), mel(48, 42, k), 0.5, 0.46), 0.5);
  }),
  P("s05p4", t("cimetière gris", "le garçon raide, yeux secs, pluie sur le visage", "gros plan de face, poussée lente : « pas une larme »"), 4, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "gar", mel(9.0, 7.0, k), 2.0), visage(c, "gar", -0.4), mel(34, 28, k), 0.5, 0.42), 0.55);
  }),
  P("s05p5", t("cuisine du soir, évier, table", "la mère de dos à l'évier, le garçon assis à table, regard baissé", "plan large depuis l'entrée de la pièce, dérive lente"), 4, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(cu(11.4, 5.4, 4.9), cu(9.6, 4.6, 3.1), k), mel3(cu(-6.4, 3.4, -6.8), cu(-6.0, 3.3, -6.6), k), mel(52, 44, k), 0.5, 0.48), 0.42);
  }),
  P("s05p6", t("chambre du matin, lit, oreiller trempé", "aucun (l'oreiller seul)", "chaque matin, l'oreiller trempé : gouttes qui perlent", "gros plan sur l'oreiller, glissé lentement"), 4, 27, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(ch(8.5, 6.8, 1.5), ch(4.2, 5.0, -3.2), k), ch(-0.2, 3.1, -8.2), mel(54, 40, k), 0.5, 0.46), 0.4);
  }),
  P("s05p7", t("chambre du matin, fenêtre grande ouverte, ciel pur", "aucun", "il doit pleuvoir : on lève les yeux vers la fenêtre, ciel parfaitement bleu", "relevé lent de l'oreiller à la fenêtre"), 4, 34, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(ch(1.5, 5.2, 2.5), ch(0.4, 5.6, -1.0), k), mel3(ch(0, 3.4, -8.5), ch(0, 6.6, -10.4), k), mel(56, 52, k), 0.5, 0.46), 0.36);
  }),

  // ============ SCÈNE 6 — l'enquête : le maire et sa soupe, Odile, tous les yeux fermés
  P("s06p1", t(VIL, "le narrateur qui cherche, villageois figés", "cette nuit, j'ai cherché qui pleurait : il scrute les visages, un par un", "travelling bas devant lui, tête qui balaie"), 5, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "gar", [mel(2.2, 0.8, k), 2.6, 7.2]), visage(c, "gar", -0.1), mel(44, 38, k), 0.5, 0.44), 0.44);
  }),
  P("s06p2", t("salle à manger du maire, nappe à carreaux, soupe", "le maire, cuillère à mi-chemin, yeux fermés", "le maire figé devant sa soupe : plan moyen frontal, léger recul"), 5, 6, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(ma(mel(-1.2, 0.8, k), 3.8, mel(2.4, 4.4, k)), ma(0, 3.4, -4.4), mel(46, 50, k), 0.5, 0.44), 0.4);
  }),
  P("s06p3", t(VIL, "Odile sur son banc, main sur le cœur, yeux fermés", "la vieille Odile, la main sur le cœur", "plan rapproché, poussée lente, le narrateur de dos"), 5, 12, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "odi", mel(8.5, 5.4, k), 2.6, 1.8), fA(c, "odi", [0, 2.2, 0.4]), mel(44, 34, k), 0.5, 0.46), 0.44);
  }),
  P("s06p4", t(VIL, "visages aux yeux clos", "tous les yeux fermés : gros plan des paupières, glissé sur plusieurs visages", "macro, travelling latéral très lent"), 5, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "odi", mel(3.6, 3.0, k), 2.5, mel(-0.6, 0.6, k)), visage(c, "odi", -0.05), 24, 0.5, 0.42), 0.5);
  }),
  P("s06p5", t(VIL, "le narrateur désemparé, la place figée", "personne ne pleurait : il reste là, les bras ballants", "plan large qui recule et monte"), 5, 24, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, viser(mel3(fA(c, "gar", [-1, 3.4, 8]), [g[0] - 6, 14, g[2] + 26], k), [g[0], 1.9, g[2]], mel(52, 62, k), 0.5, 0.5), 0.46);
  }),

  // ============ SCÈNE 7 — la joue : la fontaine, la mère à sa fenêtre, une chaleur, la main trempée
  P("s07p1", t(VIL, "le narrateur au bord de la fontaine, eau figée en l'air", "à la fontaine : jets d'eau suspendus, le garçon au bord", "plan moyen bas, cadre sur l'eau gelée"), 6, 0, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, viser(mel3([g[0] - 8.5, 3.0, g[2] + 6.5], [g[0] - 7, 3.6, g[2] + 5], k), [g[0] - 2.4, 3.2, g[2] - 1.0], mel(54, 48, k), 0.5, 0.5), 0.42);
  }),
  P("s07p2", t(VIL, "la maison du narrateur, fenêtre éclairée, la mère", "maman, figée à sa fenêtre : cadre sur la fenêtre au miel", "zoom lent depuis la place, de loin vers la fenêtre"), 6, 3, (c) => {
    const k = lisse(c.p);
    const p0 = MI.L(MN.fenX - 3.4, 3.0, 24);
    const p1 = MI.L(MN.fenX - 0.8, 3.6, 13);
    return etat(c, viser(mel3(p0, p1, k), mel3(FEN_V, [FEN_V[0], FEN_V[1] + 0.4, FEN_V[2]], k), mel(40, 30, k), 0.5, 0.44), 0.42);
  }),
  P("s07p3", t("fenêtre éclairée de la maison", "la mère, yeux fermés, tournée vers lui", "gros plan de son visage clos derrière la vitre éclairée"), 6, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(fA(c, "mere", [0.5, 3.4, 8.2]), fA(c, "mere", [0.3, 3.3, 5.6]), k), fA(c, "mere", [0, 3.3, 0.4]), mel(32, 24, k), 0.5, 0.44), 0.46);
  }),
  P("s07p4", t(VIL, "le narrateur, visage de face, reflet chaud", "et quelque chose de chaud sur ma joue : sa joue luit", "gros plan frontal, légère poussée"), 6, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "gar", mel(5.6, 3.6, k), 2.3, 0.5), visage(c, "gar", -0.1), mel(34, 28, k), 0.5, 0.42), 0.5);
  }),
  P("s07p5", t(VIL, "la main du narrateur sur sa joue mouillée", "j'ai touché : elle était trempée — la main, la joue, les larmes", "macro sur la main et la joue, légère rotation"), 6, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "gar", [mel(-1.9, -1.2, k), 2.5, mel(3.0, 2.2, k)]), fA(c, "gar", [-0.3, 2.3, 0.5]), mel(30, 22, k), 0.5, 0.44), 0.52);
  }),

  // ============ SCÈNE 8 — moi : les larmes, le cercle du village, grue
  P("s08p1", t(VIL, "le narrateur, larmes qui coulent", "des larmes coulaient depuis le début : ruisseaux sur les joues", "gros plan de face, poussée très lente"), 7, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "gar", mel(4.8, 3.2, k), 2.3, 0.0), visage(c, "gar", -0.1), mel(32, 26, k), 0.5, 0.42), 0.52);
  }),
  P("s08p2", t(VIL, "le narrateur et quelques villageois figés", "celui qui pleurait : on recule, il est le seul qui bouge", "recul sur plan moyen, orbite lente"), 7, 6, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, orb([g[0], 2.2, g[2]], [4.8, 8.6], [-0.7, -1.3], [2.8, 4.0], k, 46, 0.46), 0.46);
  }),
  P("s08p3", t(VIL, "le narrateur", "c'était moi : yeux ronds, bouche tremblante", "gros plan serré"), 7, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "gar", mel(3.6, 3.0, k), 2.3, -0.3), visage(c, "gar", -0.1), 26, 0.5, 0.42), 0.55);
  }),
  P("s08p4", t(VIL, "le narrateur, fontaine et façades derrière", "trois ans que je pleurais sans le savoir : nuit, lanternes en bokeh", "orbite lente autour de lui, plan moyen"), 7, 11, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, orb([g[0], 2.1, g[2]], [6.4, 7.2], [1.6, 3.1], [2.5, 3.2], k, 44, 0.46), 0.46);
  }),
  P("s08p5", t(VIL, "le cercle de villageois figés autour du garçon", "tout un village retenait son souffle pour moi : ils sont en cercle, yeux clos", "grue ascendante au-dessus du cercle, de près à très haut"), 7, 19, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([CENTRE[0] - 3.0, 3.4, CENTRE[2] + 7.2], [CENTRE[0] - 11, 30, CENTRE[2] + 18], lisse(entre(c.p, 0.1, 1))), mel3([CENTRE[0], 2.3, CENTRE[2]], [CENTRE[0], 0.5, CENTRE[2]], k), mel(40, 62, k), 0.5, 0.5), 0.46);
  }),

  // ============ SCÈNE 9 — pour de vrai : à genoux, sanglots, la cloche se tait, le dégel
  P("s09p1", t(VIL, "le narrateur qui tombe à genoux, cercle autour", "alors je suis tombé à genoux : plan bas, il s'effondre", "plan moyen en légère contre-plongée, il descend dans le cadre"), 8, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "gar", [-1.4, mel(2.6, 1.7, k), 5.4]), fA(c, "gar", [0, mel(2.2, 1.4, k), 0.4]), mel(44, 40, k), 0.5, 0.46), 0.46);
  }),
  P("s09p2", t(VIL, "le narrateur à genoux, mains sur le visage", "j'ai pleuré pour de vrai : sanglots, épaules secouées", "gros plan serré, poussée lente, tremblement léger"), 8, 8, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(fA(c, "gar", [mel(-1.0, -0.4, k), 1.9, mel(4.8, 3.2, k)]), fA(c, "gar", [0, 1.55, 0.3]), mel(32, 26, k), 0.5, 0.44), 0.55);
  }),
  P("s09p3", t(VIL, "le garçon seul à genoux au centre, villageois en cercle", "jusqu'au bout : il pleure, le cercle immobile l'entoure", "recul large, légèrement plongeant"), 8, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([CENTRE[0] - 5.0, 3.4, CENTRE[2] + 9.5], [CENTRE[0] - 9, 8.2, CENTRE[2] + 17], k), [CENTRE[0], 1.4, CENTRE[2]], mel(48, 56, k), 0.5, 0.5), 0.46);
  }),
  P("s09p4", t(VIL, "le beffroi", "la cloche s'est tue : le balancier s'amortit, immobile", "contre-plongée sur le beffroi, plan fixe puis léger recul"), 8, 17, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(TOUR.L(1, 6, 16), TOUR.L(2, 8, 22), k), mel3(TOUR.L(0, 36, -6.6), TOUR.L(0, 34, -6.6), k), mel(46, 52, k), 0.5, 0.46), 0.44);
  }),
  P("s09p5", t(VIL, "le cercle de villageois, vague dorée", "tout le village… : la vague chaude part du garçon, les couleurs reviennent", "plan large sur le cercle, la vague d'or se propage"), 8, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([CENTRE[0] - 11, 6.0, CENTRE[2] + 12], [CENTRE[0] - 10, 5.4, CENTRE[2] + 10], k), [CENTRE[0], 1.8, CENTRE[2]], mel(58, 52, k), 0.5, 0.5), 0.4);
  }),
  P("s09p6", t("fenêtre éclairée de la maison", "la mère rouvre les yeux à sa fenêtre", "a rouvert les yeux : gros plan sur la mère, ses yeux s'ouvrent"), 8, 25, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(fA(c, "mere", [0.4, 3.4, 6.0]), fA(c, "mere", [0.2, 3.3, 4.4]), k), fA(c, "mere", [0, 3.3, 0.4]), mel(28, 22, k), 0.5, 0.44), 0.44);
  }),

  // ============ SCÈNE 10 — les bras : la course, l'étreinte, la question sur la place calme
  P("s10p1", t(VIL, "la mère qui court depuis sa porte", "maman a couru : elle sort en trombe, tablier au vent", "travelling bas devant elle, de face"), 9, 0, (c) => {
    const k = lisse(c.p);
    const m0 = posA(c, "mere");
    return etat(c, viser([mel(m0[0] - 9, m0[0] - 6.2, k), 2.2, mel(m0[2] - 3.4, m0[2] - 2.4, k)], [m0[0], 2.5, m0[2]], mel(52, 46, k), 0.5, 0.46), 0.42);
  }),
  P("s10p2", t(VIL, "la mère et le garçon qui s'étreignent", "dans ses bras : la mère l'enlace, il s'effondre contre elle", "plan moyen de profil, orbite lente"), 9, 3, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    const m0 = posA(c, "mere");
    const mid: V3 = [(g[0] + m0[0]) / 2, 2.4, (g[2] + m0[2]) / 2];
    return etat(c, orb(mid, [8.2, 6.4], [-2.2, -1.5], [2.8, 3.2], k, 46, 0.46), 0.4);
  }),
  P("s10p3", t(VIL, "mère et fils enlacés, mains sur le cœur", "on t'attendait : joue contre joue, mains sur le cœur", "gros plan sur les deux visages, très lente poussée"), 9, 9, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    const m0 = posA(c, "mere");
    const mid: V3 = [(g[0] + m0[0]) / 2, 2.7, (g[2] + m0[2]) / 2];
    return etat(c, viser([mid[0] - mel(5.4, 4.2, k), mel(2.9, 2.6, k), mid[2] + mel(1.8, 1.4, k)], mid, mel(34, 28, k), 0.5, 0.44), 0.44);
  }),
  P("s10p4", t(VIL, "les deux enlacés, la place derrière qui s'éveille", "et toi, quand as-tu pleuré… : on s'éloigne doucement du couple", "recul et montée lents, le couple s'éloigne"), 9, 14, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    const m0 = posA(c, "mere");
    const mid: V3 = [(g[0] + m0[0]) / 2, 2.6, (g[2] + m0[2]) / 2];
    return etat(c, viser([mid[0] - mel(4.4, 11, k), mel(2.8, 6.8, k), mid[2] + mel(2.0, 8.0, k)], mel3(mid, [mid[0], 2.2, mid[2]], k), mel(38, 50, k), 0.5, 0.46), 0.42);
  }),
  P("s10p5", t(VIL, "la place calme : villageois qui reprennent leur vie, lanternes, lune", "…sans que personne ne le sache ? : plan large tenu pour la question finale", "plan large tenu, dérive à peine perceptible"), 9, 22, (c) => {
    const k = c.p;
    return etat(c, viser(mel3([6, 9.6, 44], [4, 10.4, 47], k), mel3([8, 4, -2], [8, 4.4, -4], k), mel(56, 54, k), 0.5, 0.47), 0.4);
  }),
];

/** Chat de la fontaine (même formule que le décor) : position de la tête. */
import { posChat } from "./objets";
import { tVivant } from "./temps";
function posAChat(c: C): V3 {
  const ev = evD(c);
  const tv = tVivant(c.T, fenetres(ev));
  return posChat(tv, [FONTAINE.r + 0.4, FONTAINE.y + 0.3, 0.2], [FONTAINE.r + 3.2, 0, 3.2], [4.9]).p;
}
void [BANC_O, FEN_M, FONT_G, PORTE_M, RENCONTRE, SRC_BEB2, STALL, SRC_BAMBIN, cu, ma, mel, BO];
