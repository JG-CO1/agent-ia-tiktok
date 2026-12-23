/** Tous les acteurs du lieu « louisville », passage par passage, calés sur les mots. Les morceaux de temps (`M1`, `M2`, `M6`) sont en secondes de la vidéo entière. PUR. */
import { passage } from "../../temps";
import { bavarde, cut, t, type Donnees } from "../../../atelier/temps";
import { ASSISE } from "../../../atelier/decors";
import { paume } from "../../../atelier/persos";
import { G, alea, borne, debout, lisse, mel, mixM } from "../../../fleurs/poses";
import { bond, enFile, flechit, jambeVers, mixP, plante, regarde, saisir, squelette, suit, trajet, type P2 } from "../../../physique/mouvement";
import { ALI, boxeur, duel, ecartCombat, garde, victoire, type Coup } from "../../commun";
import { CHAMPION, RINGLET } from "./decor-salle";
import { GALA, PUPITRES } from "./decor-enfance";
import { RESTO, TABLES } from "./decor-ville";
import { POTEAU, SALLE_Z, TROTTOIR, VERANDA } from "./decor-rue";
import { F, PI, QUI, acteur, bx, crie, cy, k01, passant, pose, pq0, pt, sp, tient, tr, tube, type ActeurM, type ListeO, type M4, type Mb, type Pose, type Style, type V3 } from "./outils";
import { poseVelo, prisesVelo } from "./velo";
import { texVisage } from "../../../rires/toile";
import { texBroderie } from "./toile";

const EN = 0.74, JE = 0.97;
const S = TROTTOIR;
export const M1 = (d: Donnees, k: number) => t(d, 1, k);
export const M2 = (d: Donnees, k: number) => t(d, 2, k);
export const M6 = (d: Donnees, k: number) => t(d, 6, k);

// ------------------------------------------------------------------ Le bébé (dessiné dans les bras de sa mère)
export const BEBE: V3 = [-1.0, 1.24, -0.98];
export const POING_BEBE = (T: number, h: number): V3 => [BEBE[0] - 0.1 + 0.03 * Math.sin(T * 2.3), BEBE[1] + mel(0.2, 0.5, h) + 0.02 * Math.sin(T * 3.1), BEBE[2] + 0.12];
function bebe(L: ListeO, T: number, h: number, yeux: boolean): void {
  const M = tr(null, BEBE, [-0.25, 0.12, 0.16]), H = tr(M, [-0.42, 0.14, 0.02], [-0.42, 0.1, 0.12]), r = 0.012 * Math.sin(T * 2.1);
  sp(L, [0.12, 0, 0], [1.05, 0.42 + r, 0.46], "#F4EEDF", "laine", undefined, M); bx(L, [0.2, 0.02, 0.0], [0.72, 0.34, 0.44], "#E8DCC4", "laine", [0.1, 0, -0.08], M, undefined, false); sp(L, [-0.4, 0.05, -0.06], [0.56, 0.5, 0.52], "#F4EEDF", "laine", undefined, M);
  for (const x of [0.02, 0.3, 0.52]) bx(L, [x, 0.02, 0.0], [0.05, 0.4, 0.47], "#C86A5A", "laine", [0.1, 0, -0.08], M, undefined, false);
  pq0(L, [0.2, 0.05, 0.242], [0.56, 0.175], texBroderie(), M, [0.1, 0, -0.05]);
  bx(L, [0, 0, 0], [0.36, 0.34, 0.34], "#A9714A", "peau", undefined, H, undefined, false); bx(L, [0, 0.17, -0.02], [0.34, 0.06, 0.32], "#1A1210", "laine", undefined, H, undefined, false); for (let i = 0; i < 5; i++) sp(L, [-0.12 + i * 0.06, 0.2, 0.06 * (i % 2)], [0.1, 0.08, 0.1], "#1A1210", "laine", undefined, H);
  for (const s of [-1, 1]) bx(L, [s * 0.185, 0, 0], [0.04, 0.09, 0.08], "#A06A44", "peau", undefined, H, undefined, false);
  pq0(L, [0, -0.005, 0.172], [0.34, 0.33], texVisage({ peau: "#A9714A", yeux: yeux ? "grand" : "ferme", sourcils: "doux", bouche: yeux ? "o" : "doux", traits: ["joues"], poil: "#1A1210", iris: "#3A2416" }), H);
  // petit bras qui se lève, poing fermé
  const p = POING_BEBE(T, h), e = pt(M, [-0.12, 0.14, 0.1]); tube(L, e, p, 0.13, "#F4EEDF", "laine"); bx(L, p, [0.145, 0.14, 0.14], "#A9714A", "peau", [0.2, 0.2, 0.1], null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [p[0] - 0.04 + i * 0.04, p[1] + 0.02, p[2] + 0.075], [0.034, 0.08, 0.02], "#B47C54", "peau", undefined, null, undefined, false);
}
/** Hauteur du petit poing levé (0..1). */
export const poingLeve = (d: Donnees, T: number) => mel(0.25, 1, k01(T, M1(d, 14), M1(d, 17))) * (0.92 + 0.08 * Math.sin(T * 5));

function naissance(d: Donnees, T: number): ActeurM[] {
  if (T < cut(d, 1, 4)) { // janvier : le père fait les cent pas sur la véranda
    const m = suit(trajet([[2.9, -5.85], [-1.2, -5.85]], cut(d, 1, 0) - 0.2, 1.75), T, 1, () => VERANDA, { g: 1 });
    return [acteur("pere", m.p, m.ry, 1, m.pose, { ...QUI.pere, tenue: "manteau", haut: "#5A4A3E", c2: "#3E332B", acc: ["chapeau"], c3: "#3A2E26" }, F("normal", "inquiet", "ferme"))];
  }
  const pm: V3 = [-0.95, 0, -1.46], b: V3 = BEBE, h = poingLeve(d, T), ombre = T > cut(d, 1, 18), reg: V3 = [b[0] - 0.4, b[1] + 0.2, b[2] + 0.1];
  const base = pose("mere", pm, 0, 0.97, ASSISE(), QUI.mere, F("bas", "doux", "sourire", [-0.2, 0.4], ["cils", "joues"]), T, { torse: 0.12, tete: [-0.32, 0.34 + 0.02 * Math.sin(T * 1.4), 0.1] });
  const mere = acteur("mere", pm, 0, 0.97, saisir(pm, 0, 0.97, base.pose, { g: [b[0] + 0.42, b[1] - 0.16, b[2] + 0.02], d: [b[0] - 0.34, b[1] - 0.16, b[2] + 0.12] }), QUI.mere, base.face, { posture: "assis", etat: { touche: ["pere"] }, plus: (L) => bebe(L, T, h, T > M1(d, 9)) });
  const pp: V3 = [-2.42, 0, -1.12], ry = 1.15, u = k01(T, M1(d, 9), M1(d, 11));
  const p0: Pose = { ...debout(T, 2), torse: 0.16 + 0.1 * u, tete: regarde(pp, ry, 1, ombre ? [1.4, 2.6 + 0.4 * k01(T, M1(d, 20), M1(d, 25)), -3.6] : reg, 1), bg: [-0.5, 0.1, -0.7], bd: [-0.35, 0.12, -0.5] };
  const pp1 = plante(pp, ry, 1, saisir(pp, ry, 1, p0, { g: [-1.62, 1.72, -1.5] }, 0.9));
  return [mere, acteur("pere", pp, ry, 1, pp1, QUI.pere, ombre ? F("grand", "haut", "sourire") : F("joie", "doux", "sourire", [0, 0], ["joues"]), { etat: { touche: ["mere"] } })];
}

function separation(d: Donnees, T: number): ActeurM[] {
  if (T < cut(d, 1, 34)) { // il grandit : tout petit derrière le kiosque, plus grand quand il en ressort
    const j = trajet([[-5.4, -2.15], [5.0, -2.15]], cut(d, 1, 27) - 0.35, 4.3), petit = T < j.t0 + 0.32 + (5.4 - 0.45 - 0.7) / 4.3, e = petit ? 0.44 : 0.62;
    const m = suit(j, T, e, () => S, { haut: { bg: [-0.2 + 0.2 * Math.sin(T * 7), 1.25 + 0.2 * Math.sin(T * 7), -0.1], bd: [-0.2 - 0.2 * Math.sin(T * 7), 1.25 - 0.2 * Math.sin(T * 7), -0.1] } });
    return [acteur(petit ? "tout-petit" : "ali", m.p, m.ry, e, m.pose, petit ? QUI.petit : ALI.enfant, F("joie", "haut", "rire", [0, 0], ["joues"])),
      tient("mere", [2.6, VERANDA, -5.4], -0.35, 0.97, QUI.mere, F("joie", "doux", "sourire", [0, 0], ["cils"]), T, { regard: m.p, bg: [-2.5 + 0.25 * Math.sin(T * 8), 0.3, -0.3] })];
  }
  // le mur aux deux fontaines
  const e = 0.6, t2 = M1(d, 43) - 0.15, a = trajet([[0.05, 6.0], [0.05, 1.9]], cut(d, 1, 34) - 0.25, 2.5, { ryFin: PI }), b = trajet([[0.05, 1.9], [1.45, -0.35]], t2, 2.4, { ry0: PI, ryFin: PI - 0.12 });
  const m = suit(T < t2 - 0.13 ? a : b, T, e), g = k01(T, M1(d, 38), M1(d, 39)), dr = k01(T, M1(d, 40) + 0.1, M1(d, 42)), cible: V3 = T > t2 ? [2.7, mel(3.5, 1.2, k01(T, M1(d, 51), M1(d, 53))), -2.7] : dr > 0 ? [2.7 * dr - 2.7 * (1 - dr), 3.2, -2.6] : [-2.7 * g, mel(1.4, 3.2, g), -2.6];
  const pa: V3 = [-2.7, 0, -0.98];
  return [
    acteur("ali", m.p, m.ry, e, { ...m.pose, tete: regarde(m.p, m.ry, e, cible, 1) }, ALI.enfant, T > M1(d, 46) ? F("normal", "inquiet", "triste", [0, T > M1(d, 51) ? 0.35 : -0.35], ["joues"]) : F("grand", "haut", "ferme", [0, 0], ["joues"])),
    acteur("monsieur", pa, PI, 1, plante(pa, PI, 1, saisir(pa, PI, 1, { ...debout(T, 3), torse: 0.5, tete: [0, 0.2, 0], y: -0.06 }, { g: [-3.1, 1.84, -1.85], d: [-2.25, 1.84, -1.85] })), { ...passant(4), peau: "#F0C8A4", tenue: "costume", haut: "#7A8A9A", bas: "#6A7484", acc: undefined, coupe: "degrade" }, F("bas", "plat", "o"), { etat: { saisit: ["fontaine"] } }),
    tient("garcon", [-4.55, 0, -0.35], 0.95, 0.58, { peau: "#F2CDAA", poil: "#C8A060", iris: "#4A7AA0", coupe: "meche", tenue: "tshirt", haut: "#6A9AC8", bas: "#C8B48A", pied: "#F4F0E8", c2: "#FFFFFF", court: true }, F("grand", "haut", "ferme", [0, 0], ["taches"]), T, { regard: m.p, g: 3 }),
    tient("ancien", [5.9, 0, -0.5], -1.25, 1, { peau: "#6E4630", poil: "#C8C4BC", coupe: "couronne", tenue: "costume", haut: "#6A5A4A", bas: "#5A4C40", pied: "#2A2018", c2: "#F4F0E8", c3: "#4A3E34", acc: ["chapeau"] }, F("normal", "triste", "ferme", [0, 0], ["rides"]), T, { regard: m.p, g: 5, torse: 0.08 }),
  ];
}

// ------------------------------------------------------------------ Le vélo rouge
export type EtatVelo = { M: M4; roue: number; ped: number; vent: number; bequille?: boolean; guidon?: number };
/** Le vélo dans la rue : conduit (fierté), appuyé au réverbère, arraché par le voleur, disparu. */
export function veloRue(d: Donnees, T: number): EtatVelo | null {
  const a = cut(d, 1, 54), b = cut(d, 1, 62), v = M1(d, 65) - 0.02;
  if (T < a || T > M1(d, 68) - 0.02) return null;
  if (T < b) { const x = -7.6 + 4.7 * (T - a), w = 0.05 * Math.sin((T - a) * 3.4); return { M: poseVelo([x, 0, 4.6 + 0.12 * Math.sin((T - a) * 1.7)], PI / 2, w), roue: -x / 0.44, ped: x / 0.95, vent: 0.9, guidon: -w }; }
  const th = voleur(d, T), x = th.p[0] + 0.3, k = k01(T, v, v + 0.25);
  return { M: poseVelo([x, S - S * k01(x, 6.4, 7) * 0, -0.36], PI / 2, -0.13 * (1 - k)), roue: -(x - 5.6) / 0.44, ped: 0.7, vent: 0.7 * k, guidon: 0.12 * (1 - k) };
}
const voleur = (d: Donnees, T: number) => suit(trajet([[5.3, -1.72], [17, -1.72]], M1(d, 65) - 0.08, 4.6), T, 1, () => S, { haut: { torse: 0.28 } });
export function cycliste(d: Donnees, T: number, V: EtatVelo): ActeurM {
  const G0 = prisesVelo(V.M, V.ped, V.guidon ?? 0), ry = PI / 2, p = pt(V.M, [0, 0, -0.27]); p[1] = 0;
  const base: Pose = { ...debout(T, 1), y: (0.75 + 0.21 * EN) / EN - 0.95, torse: 0.16, roulis: 0.03 * Math.sin(V.ped), tete: [-0.42 * k01(T, cut(d, 1, 54) + 0.2, cut(d, 1, 54) + 0.6), -0.05, 0], jg: [0], jd: [0] };
  const h = saisir(p, ry, EN, base, { g: G0.gG, d: G0.gD }), sq = squelette(p, ry, h, EN);
  return acteur("ali", p, ry, EN, { ...h, jg: jambeVers(sq, "g", G0.pG), jd: jambeVers(sq, "d", G0.pD), pg: 0.1, pd: 0.1 }, ALI.enfant, F("joie", "haut", "rire", [0, 0], ["joues"]), { posture: "assis", etat: { enLair: true, glisse: true } });
}
export const DEVANT_VIDE: V3 = [6.15, S, -2.35];
function leVelo(d: Donnees, T: number): ActeurM[] {
  const b = cut(d, 1, 62), c = cut(d, 1, 68), r = cut(d, 1, 71);
  if (T < b) return [cycliste(d, T, veloRue(d, T)!), tient("voisin", [-6.2, S, -1.7], 0.5, 1, passant(12), F("joie", "doux", "sourire"), T, { regard: [-7.6 + 4.7 * (T - cut(d, 1, 54)), 1.4, 4.6], figurant: true, bd: [-2.4 + 0.3 * Math.sin(T * 9), 0.35, -0.3] }), tient("mere", [2.6, VERANDA, -5.4], -0.2, 0.97, QUI.mere, F("joie", "doux", "sourire", [0, 0], ["cils"]), T, { figurant: true, bg: G.hanche() })];
  if (T < c) { const m = voleur(d, T), V = veloRue(d, T); return [acteur("voleur", m.p, m.ry, 1, V ? saisir(m.p, m.ry, 1, m.pose, { d: prisesVelo(V.M, V.ped, V.guidon ?? 0).gG }) : m.pose, QUI.voleur, F("plisse", "plat", "pince"), { etat: { touche: [] } })]; }
  if (T < r) { // il revient avec son cornet : plus rien
    const m = suit(trajet([[3.7, -2.45], [DEVANT_VIDE[0], DEVANT_VIDE[2]]], c - 0.75, 2.5, { ryFin: -0.12 }), T, EN, () => S, { haut: { bd: [-1.0, 0.0, -1.0] } }), l = k01(T, M1(d, 69) - 0.05, M1(d, 69) + 0.15);
    return [acteur("ali", m.p, m.ry, EN, { ...m.pose, bd: mixM(m.pose.bd, [-0.12, 0.12, -0.15], l), tete: [0.14 * Math.sin((T - c) * 6) * l, 0.36 * l, 0] }, ALI.enfant, F("grand", l > 0.4 ? "inquiet" : "doux", l > 0.4 ? "o" : "sourire", [0, 0], ["joues"]))];
  }
  const q = Math.sin(T * 31) * 0.02, k = k01(T, r, r + 0.35);
  return [tient("ali", DEVANT_VIDE, 0.05, EN, ALI.enfant, F("plisse", "colere", "force", [0, 0], [], 1), T, { torse: 0.1 + 0.08 * k, y: -0.03 * k, tete: [q, 0.05 - 0.1 * k, q], bg: [-0.85 * k + q, 0.2, -1.7 * k], bd: [-0.85 * k - q, 0.2, -1.7 * k] })];
}

// ------------------------------------------------------------------ Le policier, la salle du coin
export const JOE: V3 = [19.72, S, -1.75], PETIT: V3 = [17.85, S, -1.6];
function policier(d: Donnees, T: number): ActeurM[] {
  const a = cut(d, 1, 77), dit = cut(d, 1, 84), sauf = cut(d, 1, 95), rep = cut(d, 1, 113), ouvre = cut(d, 1, 131);
  if (T >= cut(d, 1, 102) && T < rep) return entrainement(T);
  if (T < sauf || (T >= rep && T < ouvre) || T < cut(d, 1, 102)) {
    const m = suit(trajet([[12.2, -1.6], [PETIT[0], PETIT[2]]], a - 0.25, 3.5, { ryFin: PI / 2 }), T, EN, () => S, { amp: 1.3 });
    const parle = T > M1(d, 87) && T < M1(d, 94) + 0.4, poing = parle ? Math.max(0, Math.sin((T - M1(d, 90)) * 9)) * k01(T, M1(d, 89), M1(d, 90)) : 0, ecoute = T >= rep;
    let pa: Pose = m.pose; const tj: V3 = [JOE[0], T >= rep ? 1.95 : 2.5, JOE[2]];
    if (T > a + 1.9) pa = plante(PETIT, PI / 2, EN, { ...debout(T, 1), torse: ecoute ? 0.02 : 0.08 + 0.12 * poing, tete: ecoute ? (T < cut(d, 1, 126) - 1e-6 ? [-0.88, 0.1, 0] : [-0.34, -0.12, 0]) : regarde(PETIT, PI / 2, EN, tj, 1), bg: ecoute ? [-0.1, 0.08, -0.2] : [-0.9, -0.1, -1.7], bd: ecoute ? [-0.1, 0.08, -0.2] : mixM([-0.6, 0.0, -1.9], [-1.6, -0.2, -0.05], poing) });
    const ali = acteur("ali", T > a + 1.9 ? PETIT : m.p, T > a + 1.9 ? PI / 2 : m.ry, EN, pa, ALI.enfant, ecoute ? (T > cut(d, 1, 126) ? F(T > M1(d, 129) ? "grand" : "normal", T > M1(d, 129) ? "haut" : "inquiet", "ferme", [0, -0.2]) : F("normal", "triste", "triste", [0, -0.2])) : F("plisse", "colere", "force", [0, -0.2]), { ouv: parle ? bavarde(T, M1(d, 87), M1(d, 94) + 0.4) : 0, etat: { touche: ["joe"] } });
    // Joe Martin : carnet, puis il écoute, sourit, se penche à sa hauteur
    const s = -PI / 2, h = k01(T, rep - 0.5, rep + 0.35), lit = 1 - k01(T, a + 0.7, a + 1.3), sourit = T > M1(d, 99) - 0.1;
    let pj: Pose = { ...debout(T, 4), torse: 0.05 + 0.08 * h, tete: lit > 0.5 ? [0, 0.42, 0] : regarde(JOE, s, 1, [PETIT[0], 1.75 + S, PETIT[2]], 1), bg: mixM(G.hanche(), [-0.5, 0.1, -0.6], h), bd: mixM(G.lire(), [0.25, 0.5, -1.45], 1 - lit) };
    if (h > 0) pj = { ...pj, tete: [0.3 * h + 0.04 * Math.sin(T * 5) * h, mel(0.4, -0.06, h), 0.03 * h] };
    pj = h > 0.02 ? flechit(JOE, s, 1, pj, 0.4 * h) : plante(JOE, s, 1, pj);
    if (h > 0.05) pj = saisir(JOE, s, 1, pj, { g: [PETIT[0] + 0.34, S + 1.38, PETIT[2] + 0.36] }, h);
    const joe = acteur("joe", JOE, s, 1, pj, QUI.policier, T >= rep ? F("normal", "doux", "sourire", [0, 0.1]) : sourit ? F("plisse", "haut", "sourire", [0, 0.2]) : F("normal", T > M1(d, 91) ? "haut" : "plat", "ferme", [0, 0.2]), {
      ouv: T >= M1(d, 120) ? bavarde(T, M1(d, 120), M1(d, 135) + 0.4) : 0, etat: { touche: ["ali"] },
      plus: (L, sq) => { cy(L, [0.26, 0.72, 0.3], [0.2, 0.04, 0.2], "#E8C860", "metal", [PI / 2, 0, 0], sq.torse, undefined, false); bx(L, [0, 0.02, 0], [1.06, 0.12, 0.6], "#1A1A20", "cuir", undefined, sq.torse, undefined, false); bx(L, [0, 0.02, 0.31], [0.16, 0.13, 0.03], "#D8B44A", "metal", undefined, sq.torse, undefined, false); cy(L, [0, 0.98, 0.5], [0.16, 0.03, 0.16], "#E8C860", "metal", [PI / 2, 0, 0], sq.tete, undefined, false); if (lit > 0.4) { const C = paume(sq, "d", [0, 0, 0.06], [0.6, 0, 0]); bx(L, [0, 0, 0.08], [0.3, 0.03, 0.4], "#F6F0DC", "papier", undefined, C, undefined, false); } },
    });
    return [ali, joe];
  }
  // la porte de la salle s'ouvre
  const m = suit(trajet([[21.0, -0.7], [21.25, -2.55]], ouvre + 0.35, 1.7, { ry0: PI - 0.1, ryFin: PI }), T, EN, () => S), pj: V3 = [23.15, S, SALLE_Z + 1.35], r = -2.35;
  return [acteur("ali", m.p, m.ry, EN, { ...m.pose, tete: [0.1, -0.16, 0] }, ALI.enfant, F("grand", "haut", "o")),
    acteur("joe", pj, r, 1, plante(pj, r, 1, { ...debout(T, 4), torse: 0.08, tete: regarde(pj, r, 1, [m.p[0], 1.6, m.p[2]], 1), bd: G.hanche(), bg: mixM([-0.2, 0.1, -0.3], [-1.15, 0.35, -0.3], k01(T, ouvre - 0.1, ouvre + 0.35)) }), QUI.policier, F("joie", "doux", "sourire"), { etat: { saisit: ["porte"] } })];
}
/** Les gamins de la salle : sac, corde à sauter, mini-ring, pattes d'ours. */
export const FRAPPES = (T: number, g: number, pas = 0.62) => { const n = Math.floor(T / pas + g), u = T / pas + g - n; return { n, u, k: Math.max(0, Math.sin(PI * Math.min(1, u * 1.9))) * (u < 0.53 ? 1 : 0) }; };
function gosse(g: number): Style { const P = ["#F0C8A4", "#7A5038", "#E8B48C", "#8E5E40", "#D8A070"], C = ["#D8B04A", "#4A8A6A", "#C8523A", "#E8E4DA", "#5A7AB8"]; return { peau: P[g % 5], poil: ["#8A5E34", "#17110F", "#2A1E18"][g % 3], coupe: (["court", "afro", "meche", "degrade"] as const)[g % 4], tenue: "tshirt", haut: C[(g * 3) % 5], bas: "#4A4A56", pied: "#F0ECE4", c2: "#F6F2E6", c3: ["#8E2A2A", "#23418E", "#6A3A24"][g % 3], court: true, acc: ["gants"] }; }
export const SAC1: V3 = [-1.15, 0, -2.5], SAC2: V3 = [4.7, 0, 5.5];
function entrainement(T: number): ActeurM[] {
  const L: ActeurM[] = [], e = 0.74;
  // au sac
  { const q = FRAPPES(T, 0, 0.5), p: V3 = [SAC1[0] - 0.1, 0, SAC1[2] + 1.42], g0 = garde(T, 1, 0.8), c = q.n % 2; L.push(tient("g-sac", p, PI, e, gosse(1), F("plisse", "colere", "force"), T, { torse: 0.12 + 0.1 * q.k, bg: c ? mixM(g0.bg, [-1.62, -0.2, -0.06], q.k) : g0.bg, bd: c ? g0.bd : mixM(g0.bd, [-1.62, -0.2, -0.06], q.k), etat: { saisit: ["~sac"] } })); }
  // corde à sauter
  { const per = 0.46, u = (T / per) % 1, y = 0.24 * Math.max(0, Math.sin(PI * Math.min(1, u * 1.6))), p: V3 = [-3.7, 0, 1.5]; L.push(acteur("g-corde", [p[0], y, p[2]], 0.5, e, { ...debout(T), y: -0.02 - 0.06 * (y < 0.02 ? 1 : 0), bg: [-0.35, 0.5, -0.7], bd: [-0.35, 0.5, -0.7], jg: [-0.12, 0, 0.24], jd: [-0.12, 0, 0.24] }, { ...gosse(3), acc: undefined }, F("joie", "haut", "sourire"), { etat: { enLair: true }, plus: (Q) => { const a = u * 2 * PI, N = 14; let o: V3 | null = null; for (let i = 0; i <= N; i++) { const w = (i / N) * PI, x = Math.cos(w) * 0.78, r = Math.sin(w) * 1.02, q: V3 = [p[0] + x * Math.cos(0.5) + Math.sin(0.5) * r * Math.sin(a), 0.98 + r * Math.cos(a), p[2] - x * Math.sin(0.5) + Math.cos(0.5) * r * Math.sin(a)]; if (o) tube(Q, o, q, 0.028, "#F2E6C0", "tissu"); o = q; } } })); }
  // deux gamins dans le mini-ring
  { const co: Coup[] = [0, 1, 2, 3, 4].map((i) => ({ t: 55.6 + i * 0.55, de: i % 2 ? "g-r2" : "g-r1", vers: i % 2 ? "g-r1" : "g-r2", cote: i % 3 ? "g" : "d", genre: "direct", rate: true, force: 0.6 })), D = duel([RINGLET.c[0], RINGLET.h, RINGLET.c[2]], -PI / 2 + 0.25 * Math.sin(T), ecartCombat(T, co, 1.72, 1.42)); L.push(boxeur(T, { id: "g-r1", p: D.p1, ry: D.ry1, ech: 0.72, style: { ...gosse(0), c3: "#8E2A2A" }, face: F("plisse", "plat", "pince") }, co), boxeur(T, { id: "g-r2", p: D.p2, ry: D.ry2, ech: 0.72, style: { ...gosse(6), c3: "#23418E" }, face: F("plisse", "plat", "pince") }, co)); }
  // Joe tient les pattes d'ours, un gamin tape
  { const q = FRAPPES(T, 0.3, 0.58), pj: V3 = [2.55, 0, 2.35], pk: V3 = [1.05, 0, 2.6], rj = -PI / 2 + 0.16, rk = PI / 2 + 0.16, g0 = garde(T, 2, 0.7), c = q.n % 2; const cible = (s: number): V3 => [pj[0] - 0.72, 1.78, pj[2] + s * 0.36];
    L.push(acteur("joe", pj, rj, 1, plante(pj, rj, 1, saisir(pj, rj, 1, { ...debout(T, 2), torse: 0.2, y: -0.14, tete: regarde(pj, rj, 1, [pk[0], 1.7, pk[2]]) }, { g: cible(1), d: cible(-1) })), QUI.coach, F("joie", "haut", "sourire"), { ouv: bavarde(T, 55, 58), etat: { touche: ["g-pattes"] }, plus: (Q, sq) => { for (const s of ["g", "d"] as const) { const C = paume(sq, s, [0, 0, 0.1]); cy(Q, [0, 0, 0.1], [0.52, 0.14, 0.52], "#8A5A34", "cuir", [PI / 2, 0, 0], C, undefined, false); cy(Q, [0, 0, 0.18], [0.2, 0.02, 0.2], "#F2E6CC", "cuir", [PI / 2, 0, 0], C, undefined, false); } } }));
    L.push(tient("g-pattes", pk, rk, e, gosse(4), F("plisse", "colere", "force"), T, { torse: 0.14 + 0.1 * q.k, bg: c ? mixM(g0.bg, [-1.75, -0.16, -0.02], q.k) : g0.bg, bd: c ? g0.bd : mixM(g0.bd, [-1.75, -0.16, -0.02], q.k), etat: { touche: ["joe"] } })); }
  return L;
}

// ------------------------------------------------------------------ « Imagine » : le miroir, puis les gants
/** 0..1 : le miroir montre l'arène du futur champion. */
export function reve(d: Donnees, T: number): number { return k01(T, M1(d, 137) - 0.02, M1(d, 137) + 0.2) * (1 - k01(T, M1(d, 142) - 0.1, M1(d, 144) + 0.35)); }
export function reveFin(d: Donnees, T: number): number { const f = M6(d, 259); return k01(T, f + 4.3, f + 5.6); }
export const DEVANT_MIROIR: V3 = [-3.8, 0, -2.75];
/** Le champion adulte, dans le miroir seulement (dessin, hors physique). */
export const champion = (T: number, p: V3 = CHAMPION, poing = 0): ActeurM => { const v = victoire(T, 1), y = 0.06 * Math.abs(Math.sin(T * 5)) * (1 - poing); return acteur("champion", [p[0], p[1] + y, p[2]], 0, 1.02, { ...v, bd: mixM(v.bd, POING_HAUT, poing), bg: mixM(v.bg, [-0.7, 0.1, -1.8], poing), tete: [0.12 * Math.sin(T * 1.7), -0.14, 0] }, ALI.adulte, F("joie", "haut", "rire", [0, 0]), { ouv: poing > 0.5 ? 0 : crie(T, 2) }); };
const POING_HAUT: Mb = [-2.85, 0.12, -0.1];
/** Le dernier geste : le gamin lève le poing (celui du bébé de 1942), et le champion, dans le miroir, fait pareil. */
export const poingFin = (d: Donnees, T: number) => { const f = M6(d, 259); return k01(T, f + 9.7, f + 10.15); };
/** Un gant trop grand autour de l'avant-bras `C` ; `dz` = distance entre la main et le gant pendant qu'on l'enfile. */
function grosGant(L: ListeO, C: M4, s: 1 | -1, dz: number, e = 1.32): void {
  const M = tr(C, [0, -0.02 - dz, 0], undefined, e), c = "#9E2430"; sp(L, [0, -0.5, 0.03], [0.56, 0.56, 0.6], c, "cuir", undefined, M); bx(L, [0, -0.42, 0.02], [0.46, 0.36, 0.5], c, "cuir", undefined, M, undefined, false); sp(L, [-s * 0.23, -0.4, 0.17], [0.22, 0.36, 0.26], "#B82C38", "cuir", [0.35, 0, 0], M);
  bx(L, [0, -0.22, 0], [0.45, 0.16, 0.46], "#F4EEDF", "cuir", undefined, M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0, -0.3 + i * 0.06, 0.245], [0.16, 0.02, 0.02], "#F6F2EA", "tissu", [0, 0, i % 2 ? 0.4 : -0.4], M, undefined, false); for (const q of [-1, 1]) tube(L, pt(M, [q * 0.03, -0.16, 0.25]), pt(M, [q * 0.09, 0.06, 0.36]), 0.016, "#F6F2EA", "tissu");
}
export const ENFILE: V3 = [-0.4, 0, 1.4];
function gants(d: Donnees, T: number): ActeurM[] {
  if (T < cut(d, 1, 146)) { const k = k01(T, M1(d, 137), M1(d, 137) + 0.5) * (1 - k01(T, M1(d, 143), M1(d, 145))); return [tient("ali", DEVANT_MIROIR, PI, EN, ALI.enfant, F("grand", "haut", k > 0.3 ? "o" : "ferme"), T, { tete: [0, -0.2 * k, 0], bg: mixM([-0.05, 0.08, -0.1], [-0.7, 0.05, -1.7], k), bd: mixM([-0.05, 0.08, -0.1], [-0.7, 0.05, -1.7], k) })]; }
  const a = M1(d, 147), k = k01(T, a, a + 0.75), tap = Math.max(0, 1 - Math.abs(T - (M1(d, 150) + 0.02)) / 0.16), p = ENFILE, dz = 0.62 * (1 - k), y = 1.1;
  const G1: V3 = [p[0] + mel(0.34, 0.4 - 0.13 * tap, k), y + 0.02, p[2] + 0.54], D1: V3 = [p[0] - mel(0.22, 0.4 - 0.13 * tap, k), y - 0.04 + 0.08 * (1 - k), p[2] + 0.54];
  const b = plante(p, 0, EN, { ...debout(T, 1), torse: 0.04, tete: [0, mel(0.4, -0.02, k01(T, a + 0.8, a + 1.1)), 0] }), c = saisir(p, 0, EN, b, { g: G1, d: D1 });
  return [acteur("ali", p, 0, EN, c, { ...ALI.enfantBoxe, acc: undefined }, T > a + 0.85 ? F("joie", "haut", "sourire", [0, 0], ["joues"]) : F("bas", "haut", "pince", [0, 0.3], ["joues"]), { plus: (L, sq) => { grosGant(L, sq.coudeG, 1, dz); grosGant(L, sq.coudeD, -1, 0); } })];
}

// ------------------------------------------------------------------ Premier combat (1954)
export const coupsGala = (d: Donnees): Coup[] => { const a = M1(d, 157); return [{ t: a + 0.3, de: "ali", vers: "rival", cote: "g", genre: "direct", rate: true, force: 0.5 }, { t: a + 0.62, de: "ali", vers: "rival", cote: "d", genre: "direct", force: 0.7 }, { t: a + 1.08, de: "rival", vers: "ali", cote: "d", genre: "direct", rate: true, force: 0.7 }, { t: a + 1.52, de: "ali", vers: "rival", cote: "g", genre: "crochet", force: 0.9 }, { t: a + 1.92, de: "ali", vers: "rival", cote: "d", genre: "direct", force: 1 }, { t: a - 1.1, de: "rival", vers: "ali", cote: "g", genre: "direct", rate: true, force: 0.5 }]; };
export function duelGala(d: Donnees, T: number) { const a = cut(d, 1, 151); return duel([0, GALA.h, 0.1], -PI / 2 - 0.35 + 0.22 * (T - a), ecartCombat(T, coupsGala(d), 1.8, 1.42)); }
function combat(d: Donnees, T: number): ActeurM[] {
  const h = GALA.h, j0 = M1(d, 166), juges: ActeurM[] = [];
  const JS: Style[] = [{ peau: "#F0C8A4", poil: "#8E8A86", coupe: "couronne", tenue: "costume", haut: "#4A4A56", bas: "#3A3A44", pied: "#1E1E22", c2: "#FFFFFF", c3: "#7A2A2E", acc: ["cravate", "lunettes"] }, { peau: "#7A5038", poil: "#2A2220", coupe: "court", tenue: "costume", haut: "#6A5240", bas: "#5A4636", pied: "#1E1E22", c2: "#FFFFFF", c3: "#2E5A8A", acc: ["noeud"] }, { peau: "#E8B48C", poil: "#5A4030", coupe: "degrade", tenue: "costume", haut: "#3E5A4A", bas: "#34483C", pied: "#1E1E22", c2: "#FFFFFF", c3: "#C8A03A", acc: ["cravate"] }];
  for (let i = 0; i < 3; i++) {
    const x = 1.85 - i * 1.85, p: V3 = [x, 0, 6.0], tl = j0 + [0.0, 0.42, 0.78][i], k = k01(T, tl, tl + 0.22), rouge = i !== 1, u = k01(T, M1(d, 170), M1(d, 171));
    const b = pose(`juge${i}`, p, PI, 1, ASSISE(), JS[i], k > 0.5 ? (i === 1 ? F("plisse", "colere", "pince") : F("normal", "haut", "ferme")) : F("normal", "plat", "ferme"), T, { g: i, regard: u > 0.2 ? [i === 1 ? 1.85 : 0, 1.9, 5.8] : [0, 2.2, 0] });
    const m: V3 = [x - 0.42, mel(1.32, 2.35, k) + 0.02 * Math.sin(T * 6 + i), 5.42];
    juges.push(acteur(`juge${i}`, p, PI, 1, saisir(p, PI, 1, b.pose, { d: [x + 0.42, mel(1.32, 2.3, k) + 0.02 * Math.sin(T * 6 + i), 5.45], g: [x - 0.34, 1.32, 5.35] }), JS[i], b.face, { posture: "assis", etat: { saisit: ["table des juges"] }, plus: (L, sq) => { if (k < 0.05) return; const C = paume(sq, "d"), q = pt(C, [0, 0, 0]); tube(L, q, [q[0], q[1] + 0.42, q[2]], 0.07, "#8A6038", "bois"); cy(L, [q[0], q[1] + 0.72, q[2]], [0.82, 0.05, 0.82], "#F6F2E6", "lisse", [PI / 2, 0, 0], null, undefined, false); cy(L, [q[0], q[1] + 0.72, q[2] - 0.035], [0.7, 0.03, 0.7], rouge ? "#D0242E" : "#2458B8", "lisse", [PI / 2, 0, 0], null, undefined, false); } }));
    void m;
  }
  if (T >= cut(d, 1, 171)) { // l'arbitre tient les deux poignets, puis lève celui de Cassius
    const g = M1(d, 175), k = k01(T, g - 0.12, g + 0.14), pr: V3 = [0, h, -0.1], pa: V3 = [-1.3, h, 0], pv: V3 = [1.3, h, 0], A: V3 = [pa[0] + mel(0.52, 0.5, k), h + mel(1.02, 2.02, k), mel(0.3, 0.14, k)], B: V3 = [pv[0] - 0.52, h + 1.02, 0.3], bo = k > 0.9 ? 0.05 * Math.abs(Math.sin((T - g) * 9)) : 0;
    const ra = saisir(pa, 0.1, EN, plante(pa, 0.1, EN, { ...debout(T, 1), y: -0.02 - bo, tete: k > 0.5 ? [0.1, -0.2, 0.06] : [0.2, 0.05, 0], bd: mixM([-0.1, 0.12, -0.3], [-2.7, 0.3, -0.3], k) }), { g: A }), rv = saisir(pv, -0.1, EN, plante(pv, -0.1, EN, { ...debout(T, 2), tete: [-0.15, mel(0, 0.3, k), 0] }), { d: B });
    return [...juges, acteur("ali", pa, 0.1, EN, ra, ALI.enfantBoxe, k > 0.4 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("normal", "inquiet", "pince", [0.3, 0], ["sueur"]), { ouv: k > 0.4 ? crie(T, 1) : 0, etat: { touche: ["arbitre"] } }), acteur("rival", pv, -0.1, EN, rv, QUI.rival, k > 0.4 ? F("bas", "triste", "ferme", [0, 0], ["sueur"]) : F("normal", "inquiet", "pince", [-0.3, 0], ["sueur"]), { etat: { touche: ["arbitre"] } }),
      acteur("arbitre", pr, 0, 1, plante(pr, 0, 1, saisir(pr, 0, 1, { ...debout(T, 3), torse: 0.03, tete: k > 0.3 ? [-0.5, 0, 0] : [0, 0.05, 0] }, { d: [A[0], A[1] + 0.12, A[2] - 0.02], g: [B[0], B[1] + 0.12, B[2] - 0.02] })), QUI.arbitre, F("normal", "haut", k > 0.3 ? "rire" : "ferme"), { ouv: k > 0.3 ? 1 : 0, etat: { touche: ["ali", "rival"] } })];
  }
  const D = duelGala(d, T), co = coupsGala(d), lD = Math.hypot(D.p2[0] - D.p1[0], D.p2[2] - D.p1[2]), sD = D.p2[0] >= D.p1[0] ? 1 : -1; // le regard de Cassius glisse vers la caméra (plan LOU-25)
  const vu: V3 | undefined = T >= cut(d, 1, 157) && T < cut(d, 1, 164) ? [D.p2[0] - (sD * (D.p2[2] - D.p1[2]) * 1.0) / lD, 2.25, D.p2[2] + (sD * (D.p2[0] - D.p1[0]) * 1.0) / lD] : undefined;
  const jug = T >= cut(d, 1, 164), z = jug ? -1.0 : 0;
  const at = (p: V3): V3 => [p[0], p[1], p[2] + z], pr: V3 = [1.0, h, jug ? -2.1 : -1.95];
  return [...juges, boxeur(T, { id: "ali", p: at(D.p1), ry: D.ry1, ech: EN, style: ALI.enfantBoxe, face: vu ? F("normal", "colere", "sourire", [0, 0], ["sueur"]) : F("plisse", "colere", "pince", [0, 0], ["sueur"]), regard: vu, garde: vu ? -1.1 : undefined }, co), boxeur(T, { id: "rival", p: at(D.p2), ry: D.ry2, ech: EN, style: QUI.rival, face: F("plisse", "plat", "pince", [0, 0], ["sueur"]), jeu: "pesant" }, co), tient("arbitre", pr, -0.3, 1, QUI.arbitre, F("normal", "plat", "ferme"), T, { regard: [0, 2, 0], torse: 0.2, bg: [-0.5, 0.3, -0.5], bd: [-0.5, 0.3, -0.5] })];
}

// ------------------------------------------------------------------ L'école
export const COULEUR_PULL = ["#C8523A", "#4A7A9A", "#7A8A4A", "#D8A84A", "#8A5A8A", "#5A8A7A"];
const eleve = (g: number): Style => ({ peau: ["#8E5E40", "#7A5038", "#A9714A", "#5E3C2A", "#96623E"][g % 5], poil: "#17110F", coupe: (["court", "carre", "degrade", "queue", "tresses", "court"] as const)[g % 6], tenue: g % 2 ? "pull" : "chemise", haut: COULEUR_PULL[g % 6], bas: "#3E4250", pied: "#2A2220", c2: "#F4EEDF" });
export const COUPS_COULOIR = (d: Donnees): Coup[] => { const a = cut(d, 1, 186); return Array.from({ length: 9 }, (_, i) => ({ t: a + 0.18 + i * 0.25, de: "ali", vers: "ombre", cote: i % 2 ? "d" : "g", genre: (["direct", "direct", "crochet", "uppercut"] as const)[i % 4], rate: true, force: 0.9 })); };
export const zCouloir = (d: Donnees, T: number) => { const a = cut(d, 1, 186); return T < cut(d, 1, 195) ? -9.5 + 2.3 * (T - a) : 0; };
function ecole(d: Donnees, T: number): ActeurM[] {
  if (T < cut(d, 1, 186)) {
    const L: ActeurM[] = [], e = 0.92, hs = ASSISE(0.92), p = PUPITRES[2], pp: V3 = [1.72, 0, 0.35];
    const base = pose("ali", p, PI, e, hs, QUI.lyceen, F("joie", "doux", "sourire"), T, { torse: 0.2 });
    const tc: V3 = [12.2, 4.6, 0.2], q: Pose = { ...base.pose, tete: [regarde([p[0], -0.5, p[2]], PI, e, tc)[0], -0.2 + 0.03 * Math.sin(T * 1.3), 0.14] };
    L.push(acteur("ali", p, PI, e, saisir(p, PI, e, q, { d: [p[0] + 0.3, 1.46, p[2] - 0.52], g: [p[0] - 0.36, 1.2, p[2] - 0.72] }), QUI.lyceen, F("haut", "doux", "sourire", [-0.35, -0.3], ["joues"]), { posture: "assis", etat: { saisit: ["pupitre"], touche: ["prof"] } }));
    PUPITRES.forEach((v, i) => { if (i === 2) return; const u = k01(T, M1(d, 180) + 0.1 * i, M1(d, 180) + 0.3 + 0.1 * i); const b = pose(`eleve${i}`, v, PI, e, hs, eleve(i), F(u > 0.5 ? "joie" : "bas", "doux", u > 0.5 ? "sourire" : "ferme"), T, { g: i, tete: u > 0.05 ? undefined : [0, 0.3, 0], regard: u > 0.05 ? [p[0], 1.8, p[2]] : undefined, figurant: true, etat: { saisit: ["pupitre"] } }); L.push(acteur(b.id, v, PI, e, saisir(v, PI, e, b.pose, { d: [v[0] + 0.3, 1.22, v[2] - 0.8], g: [v[0] - 0.36, 1.22, v[2] - 0.75] }), b.style, b.face, { posture: "assis", figurant: true, etat: { saisit: ["pupitre"] } })); });
    L.push(tient("prof", pp, 2.25, 0.98, QUI.prof, F("plisse", "colere", "pince"), T, { regard: [p[0] - 0.2, 1.7, p[2] - 0.9], bg: G.hanche(), bd: G.hanche(), torse: 0.06, etat: { touche: ["ali"] } }));
    return L;
  }
  if (T < cut(d, 1, 195)) {
    const z = zCouloir(d, T), p: V3 = [0.25 * Math.sin((T - 81) * 3), 0, z], ali = boxeur(T, { id: "ali", p, ry: 0.1 * Math.sin(T * 3), ech: JE, style: QUI.lyceen, face: F("plisse", "haut", "sourire"), garde: 0.5 }, COUPS_COULOIR(d));
    const a = cut(d, 1, 186), E: ActeurM[] = [ali];
    const st = (id: string, q: V3, ry: number, g: number, o: Parameters<typeof tient>[7] = {}) => E.push(tient(id, q, ry, 0.94, eleve(g), F("grand", "haut", "sourire"), T, { regard: [p[0], 2.1, p[2]], g, ...o }));
    st("fille1", [-1.82, 0, -7.4], PI / 2 - 0.2, 3, { bg: G.croise(), bd: G.croise(), plus: (L, sq) => bx(L, [0, 0.55, 0.42], [0.62, 0.5, 0.18], "#8A3A3A", "papier", undefined, sq.torse, undefined, false) }); st("gars1", [1.7, 0, -5.2], -PI / 2 + 0.2, 2, { torse: -0.02 - 0.05 * k01(T, a + 1, a + 1.4), bg: [-0.9 * k01(T, a + 1, a + 1.3), 0.3, -0.7] }); st("fille2", [-1.85, 0, -3.0], PI / 2 + 0.3, 4); st("gars2", [1.85, 0, -9.8], -PI / 2 - 0.3, 5); st("gars3", [1.8, 0, -1.4], -PI / 2 - 0.5, 0, { bd: [-2.5 + 0.2 * Math.sin(T * 9), 0.2, -0.3] });
    return E;
  }
  if (T < cut(d, 1, 224)) return leConseil(d, T);
  // il ira loin : vers la grande porte ouverte sur la lumière
  const a = cut(d, 1, 224), b = cut(d, 1, 229);
  if (T < b) { const co: Coup[] = [0, 1, 2, 3].map((i) => ({ t: a + 0.3 + i * 0.3, de: "ali", vers: "ombre", cote: i % 2 ? "d" : "g", genre: i === 2 ? "crochet" : "direct", rate: true, force: 0.8 })); return [boxeur(T, { id: "ali", p: [0.2 * Math.sin(T * 2.6), 0, -9.5 - 2.5 * (T - a)], ry: PI + 0.12 * Math.sin(T * 2.6), ech: JE, style: QUI.lyceen, face: F("joie", "haut", "sourire"), garde: 0.4 }, co), ...temoins(T, -9.5 - 2.5 * (T - a))]; }
  const j = trajet([[0, -13.5], [0, -27.6]], b - 0.3, 5.6), saut = M1(d, 230), m = suit(j, T, JE), B = bond(T, saut + 0.05, 0.95), air = B.enLair, kk = k01(T, saut - 0.02, saut + 0.15) * (1 - k01(T, B.t1 + 0.4, B.t1 + 0.8));
  const ps: Pose = air ? { ...m.pose, jg: [-0.9, 0.05, 1.3], jd: [0.4, 0.05, 0.7], pg: 0.3, pd: 0.5 } : m.pose;
  return [acteur("ali", [m.p[0], m.p[1] + B.y, m.p[2]], m.ry, JE, { ...ps, bd: mixM(ps.bd, [-2.85, 0.12, -0.1], kk), bg: mixM(ps.bg, [-0.7, 0.1, -1.8], kk) }, QUI.lyceen, F("joie", "haut", "rire"), { etat: { enLair: T > saut - 0.05 && T < B.t1 + 0.1, glisse: T >= B.t1 && T < B.t1 + 0.6 } })];
}
const temoins = (T: number, z: number): ActeurM[] => [tient("fille2", [-1.85, 0, -7.0], PI / 2 + 0.5, 0.94, eleve(4), F("joie", "haut", "sourire"), T, { regard: [0, 2, z], g: 1, bg: G.croise(), bd: G.croise() }), tient("gars2", [1.85, 0, -9.0], -PI / 2 - 0.5, 0.94, eleve(2), F("joie", "haut", "sourire"), T, { regard: [0, 2, z], g: 4, bg: [-2.4 + 0.25 * Math.sin(T * 8), 0.3, -0.3] })];
export const DIPLOME = (d: Donnees, T: number): { x: number; z: number; r: number } => { const a = k01(T, M1(d, 204) - 0.15, M1(d, 204) + 0.35), b = k01(T, M1(d, 215) - 0.05, M1(d, 215) + 0.55); return { x: mel(mel(0.75, 2.0, a), -1.95, b), z: mel(mel(0.2, 0.28, a), 0.18, b), r: 0.05 + 0.12 * a - 0.35 * b * (1 - 0.7 * b) }; };
function leConseil(d: Donnees, T: number): ActeurM[] {
  const L: ActeurM[] = [], h = ASSISE(), non = T > cut(d, 1, 200) - 0.1 && T < cut(d, 1, 209) + 0.3, pa: V3 = [-1.55, 0, -1.5], pb: V3 = [0.35, 0, -1.5], pc: V3 = [3.42, 0, 0.05], D = DIPLOME(d, T), dir = T >= cut(d, 1, 209), fin = T >= cut(d, 1, 218);
  const na = (g: number, v = 7) => (non ? 0.34 * Math.sin(T * v + g) : 0), qui: V3 = dir ? [-3.4, 2.4, 0.1] : [D.x, 1.3, D.z];
  const A = pose("prof", pa, 0, 0.97, h, QUI.prof, dir ? F("grand", "haut", "o") : F("plisse", "colere", "pince"), T, { g: 1, regard: qui }), B = pose("prof3", pb, 0, 0.97, h, QUI.prof3, dir ? F("grand", "haut", "ferme") : F("plisse", "plat", "triste"), T, { g: 3, regard: qui }), C = pose("prof2", pc, -PI / 2, 1, h, QUI.prof2, dir ? F("normal", "inquiet", "ferme") : F("plisse", "colere", "pince"), T, { g: 5, regard: qui });
  const crayon = T < cut(d, 1, 200), r = k01(T, cut(d, 1, 195), cut(d, 1, 200)), pen: V3 = [mel(-0.1, 0.32, r) + 0.03 * Math.sin(T * 14), 1.34, 0.66];
  const fini = (a: ActeurM, m: { g?: V3; d?: V3 }, ex: Partial<ActeurM> = {}) => L.push(acteur(a.id, a.p, a.ry, a.ech, { ...saisir(a.p, a.ry, a.ech, a.pose, m), tete: [(a.pose.tete?.[0] ?? 0) + na(a.id.length), a.pose.tete?.[1] ?? 0, 0] }, a.style, a.face, { posture: "assis", ...ex, etat: { saisit: ["table"] } }));
  fini(A, crayon ? { g: [-1.05, 1.32, -0.72], d: [-1.95, 1.32, -0.72] } : { g: [-1.2, 1.34, -0.7], d: [-1.9, 1.34, -0.7] }); void pen;
  fini(B, { g: [0.75, 1.34, -0.72], d: [0.0, 1.34, -0.72] });
  fini(C, T > M1(d, 204) - 0.6 && T < M1(d, 215) + 0.1 ? { d: [Math.min(2.65, D.x + 0.62), 1.33, D.z - 0.1], g: [2.72, 1.33, 0.55] } : { d: [2.72, 1.33, -0.35], g: [2.72, 1.33, 0.55] });
  if (!fin) { // le directeur se lève au bout de la table et pose la main
    const p: V3 = [-3.55, 0, 0.1], s = PI / 2, pose0 = k01(T, M1(d, 213) - 0.35, M1(d, 213) + 0.02), leve = k01(T, cut(d, 1, 209) - 0.2, cut(d, 1, 209) + 0.35), parle = T > M1(d, 214);
    const b = { ...debout(T, 2), torse: 0.04 + 0.3 * pose0, tete: regarde(p, s, 1, dir ? [3.4, 1.9 - 0.2 * pose0, -0.3] : [D.x, 1.2, D.z], 1), bg: G.croise(), bd: G.croise() } as Pose;
    L.push(acteur("directeur", p, s, 1.0, plante(p, s, 1.0, saisir(p, s, 1.0, b, { g: [-2.62, 1.36, -0.42], d: [-2.62, 1.36, 0.5] }, pose0)), QUI.directeur, leve > 0.5 ? F("normal", "colere", "ferme", [0.1, 0]) : F("normal", "inquiet", "ferme"), { ouv: parle ? bavarde(T, M1(d, 214), M1(d, 217) + 0.3) : 0, etat: { saisit: ["table"] } }));
  } else { // il le regarde par la vitre de la porte
    const p: V3 = [3.5, 0, -3.15], s = PI - 0.1; L.push(tient("directeur", p, s, 1, QUI.directeur, T > M1(d, 221) ? F("joie", "doux", "sourire") : F("normal", "doux", "doux"), T, { regard: [3.6, 2.4, -6.4], bg: G.hanche(), bd: [-0.1, 0.08, -0.2] }));
    const co: Coup[] = [0, 1, 2, 3, 4, 5].map((i) => ({ t: cut(d, 1, 218) + 0.15 + i * 0.27, de: "ali", vers: "ombre", cote: i % 2 ? "d" : "g", genre: i % 3 === 2 ? "crochet" : "direct", rate: true, force: 0.8 }));
    L.push(boxeur(T, { id: "ali", p: [4.6 + 0.1 * Math.sin(T * 3), 0, -5.15], ry: 2.75, ech: JE, style: QUI.lyceen, face: F("joie", "haut", "sourire"), garde: 0.4 }, co));
  }
  return L;
}

// ------------------------------------------------------------------ La médaille
const MED: Style = ALI.medaille;
export const marcheNY = (d: Donnees, T: number) => (T < cut(d, 2, 186) ? suit(trajet([[-8.4, -12], [-8.4, 10]], cut(d, 2, 180) - 1.2, 2.3), T, JE, () => 0.16, { amp: 0.8 }) : suit(trajet([[-8.4, -8.4], [-8.4, 10]], cut(d, 2, 186) - 1.0, 2.2), T, JE, () => 0.16, { amp: 0.9 }));
function newYork(d: Donnees, T: number): ActeurM[] {
  const m = marcheNY(d, T), a = cut(d, 2, 180), u = Math.sin((T - a) * 1.3), L: ActeurM[] = [acteur("ali", m.p, m.ry, JE, { ...m.pose, tete: [0.3 * u, -0.1, 0] }, MED, F("joie", "haut", "sourire", [0, 0], ["joues"]))];
  const P: Array<[number, number, number, number]> = [[-10.3, 7, -1, 2.0], [-10.35, 2.2, -1, 1.8], [-11.35, -9, 1, 1.6], [-11.4, -17, 1, 1.5], [-7.3, 21, -1, 2.0], [-11.35, -23, 1, 1.5], [8.6, 4, -1, 2.1], [10.4, -14, 1, 2.0], [9.4, -6, 1, 1.9], [-7.0, -9.5, -1, 1.9]];
  P.forEach(([x, z, s, v], i) => { const q = suit(trajet([[x, z], [x, z + s * 24]], a - 1.5, v), T, 0.94 + 0.03 * (i % 4), () => 0.16, { g: i, regard: Math.abs(z + s * v * (T - a) - m.p[2]) < 6 && x < 0 ? [m.p[0], 1.9, m.p[2]] : undefined }); L.push(acteur(`passant${i}`, q.p, q.ry, 0.94 + 0.03 * (i % 4), q.pose, passant(i * 3 + 5), F("normal", "haut", i % 2 ? "sourire" : "doux"), { figurant: true })); });
  return L;
}
export const voitureDefile = (d: Donnees, T: number): V3 => [0, 0, -5.2 + 1.5 * (T - cut(d, 2, 196))];
function leDefile(d: Donnees, T: number): ActeurM[] {
  const v = voitureDefile(d, T), pa: V3 = [0, 1.06, v[2] - 1.86], w = Math.sin(T * 6), a = pose("ali", pa, 0, JE, 0.5, MED, F("joie", "haut", "rire", [0, 0], ["joues"]), T);
  const pc: V3 = [0.6, 0.7, v[2] - 0.15], c = pose("chauffeur", pc, 0, 0.98, 0.46, { ...passant(9), peau: "#8A5838", tenue: "costume", haut: "#3A3A44", acc: ["chapeau"], coupe: "court" }, F("joie", "doux", "sourire"), T);
  return [acteur("ali", pa, 0, JE, { ...a.pose, torse: 0.0, tete: [0.35 * Math.sin(T * 1.6), -0.12, 0], bg: [-2.75 + 0.12 * w, 0.34, -0.25], bd: [-2.65 - 0.2 * w, 0.4 + 0.12 * w, -0.3] }, MED, a.face, { posture: "assis", ouv: crie(T, 1), etat: { enLair: true, glisse: true, saisit: ["arriere de la voiture"] } }), acteur("chauffeur", pc, 0, 0.98, saisir(pc, 0, 0.98, c.pose, { g: [pc[0] + 0.24, 1.75, pc[2] + 0.72], d: [pc[0] - 0.24, 1.75, pc[2] + 0.72] }), c.style, c.face, { posture: "assis", figurant: true, etat: { enLair: true, glisse: true, saisit: ["voiture"] } })];
}
export const ENTREE: V3 = [2.85, 0, 2.55], SERVEUR: V3 = [2.95, 0, 0.72], DEHORS: V3 = [-1.9, 0, 6.75];
function leRestaurant(d: Donnees, T: number): ActeurM[] {
  const L: ActeurM[] = [], a = cut(d, 2, 202), refus = cut(d, 2, 212), noir = cut(d, 2, 218), droit = cut(d, 2, 224), out = cut(d, 2, 232), dehors = T >= out;
  // les clients : ils mangent, se retournent, puis baissent les yeux
  const vus: V3 = dehors ? [0, 0, 0] : [ENTREE[0], 2.1, ENTREE[2]]; let g = 0;
  for (const t0 of TABLES) for (const [x, z, r] of t0.sieges) {
    g++; const p: V3 = [x, 0, z], u = k01(T, refus + 0.05 * g, refus + 0.4 + 0.05 * g) * (1 - k01(T, M2(d, 225) + 0.08 * g, M2(d, 226) + 0.35 + 0.08 * g)), st: Style = { ...passant(g * 7 + 1), peau: g % 2 ? "#F0C8A4" : "#EBBE98", poil: ["#8A5E34", "#5A4030", "#C8A060"][g % 3], acc: undefined }, b = pose(`client${g}`, p, r, 0.98, ASSISE(), st, dehors ? F("joie", "doux", "sourire") : u > 0.5 ? F("grand", "haut", "ferme") : T > droit ? F("bas", "plat", "pince") : F("normal", "doux", "doux"), T, { g });
    const lat = regarde(p, r, 0.98, vus, u, 1.25), c = Math.sin(r), s = Math.cos(r), mange = 0.5 + 0.5 * Math.sin(T * 2.2 + g * 2), dv = (f: number, l: number, y: number): V3 => [x + c * f + s * l, y, z + s * f - c * l];
    L.push(acteur(`client${g}`, p, r, 0.98, { ...saisir(p, r, 0.98, b.pose, { g: dv(0.84, 0.34, 1.34), d: dv(0.84 - 0.2 * mange * (1 - u), -0.3, 1.34 + 0.45 * mange * (1 - u) * (T > droit && !dehors ? 0 : 1)) }), tete: [lat[0], mel(T > droit && !dehors ? 0.42 : 0.16, 0, u), 0] }, st, b.face, { posture: "assis", etat: { saisit: ["table"] } }));
  }
  // le serveur
  if (!dehors) {
    const m = suit(trajet([[2.95, -1.5], [SERVEUR[0], SERVEUR[2]]], a + 1.5, 1.9, { ryFin: 0 }), T, 1), non = k01(T, refus, refus + 0.2), sort = k01(T, droit - 0.1, droit + 0.35);
    const tete: [number, number, number] = [0.3 * Math.sin((T - refus) * 6.5) * non * (1 - k01(T, noir + 0.6, noir + 1)), 0.02, 0], ps: Pose = { ...m.pose, tete, bg: mixM(mixM([-0.5, -0.1, -1.6], [-1.35, 0.05, -0.75], non * (1 - sort)), [-1.1, 0.75, -0.2], sort), bd: [-0.7, -0.35, -1.75] };
    const oeil = T >= noir - 1e-6 && T < droit - 1e-6; // la caméra est à sa place
    L.push(acteur("serveur", m.p, m.ry, 1, ps, QUI.serveur, T > refus - 0.1 ? F("normal", "inquiet", "pince") : F("grand", "haut", "ferme"), { ouv: bavarde(T, refus + 0.35, refus + 1.2) as 0 | 1 | 2, plus: (Q, sq) => { if (oeil) return; const C = paume(sq, "d", [0.02, 0.05, 0.12], [0.3, 0, 0.1]); bx(Q, [0, 0.12, 0.06], [0.66, 0.9, 0.04], "#7A1E28", "cuir", [0.2, 0, 0], C, undefined, false); bx(Q, [0, 0.2, 0.09], [0.4, 0.1, 0.01], "#E8C860", "metal", [0.2, 0, 0], C, undefined, false); bx(Q, [0, -0.3, 0.3], [0.84, 0.72, 0.04], "#FBF8F0", "tissu", undefined, sq.bassin, undefined, false); } }));
  }
  // lui
  if (!dehors) {
    const m = suit(trajet([[3.95, 7.2], [3.95, 3.7], [ENTREE[0], ENTREE[2]]], a - 0.35, 2.05, { ryFin: PI }), T, JE), triste = k01(T, refus + 0.7, noir + 0.5), bas = k01(T, M2(d, 222) - 0.1, M2(d, 223));
    L.push(acteur("ali", m.p, m.ry, JE, { ...m.pose, torse: (m.pose.torse ?? 0) + 0.05 * bas, tete: T < refus - 0.3 ? [0.35 * Math.sin((T - a) * 2), -0.05, 0] : [0, mel(0, 0.4, bas), 0] }, MED, triste > 0.8 ? F(bas > 0.5 ? "bas" : "normal", "triste", "triste") : triste > 0.25 ? F("normal", "inquiet", "ferme") : T > refus ? F("grand", "haut", "doux") : F("joie", "haut", "sourire", [0, 0], ["joues"])));
  } else {
    const q = M2(d, 235) - 0.2, m = suit(trajet([[DEHORS[0], DEHORS[2]], [6, 7.1]], q, 1.6, { ry0: PI - 0.15 }), T, JE, () => 0), k = 1 - k01(T, q - 0.2, q + 0.2);
    let ps = m.pose; if (k > 0.02) ps = saisir(m.p, m.ry, JE, ps, { d: [m.p[0] - 0.02, 1.5, m.p[2] - 0.42] }, k * k01(T, out - 0.6, out + 0.4));
    L.push(acteur("ali", m.p, m.ry, JE, { ...ps, torse: (ps.torse ?? 0) + 0.06, tete: k > 0.5 ? [0.1, 0.05 + 0.2 * k01(T, M2(d, 234), M2(d, 235)), 0] : [0, 0.34, 0] }, MED, F("bas", "triste", "ferme")));
  }
  return L;
}

// ------------------------------------------------------------------ 2005 : le centre
function leCentre(d: Donnees, T: number): ActeurM[] {
  const a = cut(d, 6, 130), b = cut(d, 6, 138), v = cut(d, 6, 145), u = cut(d, 6, 153), w = cut(d, 6, 161), J: Style[] = [QUI.fille, QUI.gars, QUI.ado, passant(3, false), passant(8, false), passant(17, false), passant(23, false)];
  if (T < b) return [[-7.5, 13, 0.0, 10.5], [-9.4, 14.8, -1.2, 11.9], [-5.4, 16.0, 1.9, 11.5], [10.6, 10.8, 3.4, 5.5], [12.4, 9.6, 4.2, 4.0], [3.2, 16.2, 2.2, 6.2]].map(([x, z, x1, z1], i) => { const e = i < 3 ? 0.86 : 1, m = suit(trajet([[x, z], [x1, Math.min(z1, z - 3)]] as P2[], a - 0.8 + 0.1 * i, i < 3 ? 2.7 : 2.0), T, e); return acteur(`v${i}`, m.p, m.ry, e, { ...m.pose, tete: [0, -0.1, 0] }, J[i], F("joie", "haut", "sourire"), { figurant: i > 2 }); });
  if (T < v) { // il ouvre son centre, dignement, à côté de sa femme
    const p: V3 = [2.0, 0, 0.35], f: V3 = [3.5, 0, 0.45], k = k01(T, b + 0.35, b + 0.7), tr0 = 0.012 * Math.sin(T * 17), L: ActeurM[] = [
      acteur("ali", p, 0, 1.02, plante(p, 0, 1.02, { ...debout(T, 1), torse: 0.05, tete: [0.08, 0.02 - 0.06 * k, 0], bg: [-0.12, 0.1, -0.2], bd: [-0.85 + tr0, -0.05 + tr0, -1.15 + tr0] }), ALI.age, F("normal", "doux", "sourire", [0, 0], ["rides"]), { etat: { touche: ["femme"] } }),
      acteur("femme", f, -0.35, 0.95, plante(f, -0.35, 0.95, saisir(f, -0.35, 0.95, { ...debout(T, 3), tete: [-0.5, 0, 0] }, { d: [2.9, 1.62, 0.52] })), { peau: "#A9714A", poil: "#2A1E1A", coupe: "carre", tenue: "veste", haut: "#F2EAD8", bas: "#F2EAD8", pied: "#8A6A4A", c2: "#E8DCC4", jupe: "#F2EAD8" }, F("joie", "doux", "sourire", [0, 0], ["cils"]), { etat: { touche: ["ali"] } })];
    [[-1.0, 0.9, 0.7], [-2.5, 0.3, 0.8], [-2.2, 2.2, 0.8], [5.2, 1.5, -0.9], [6.9, 1.9, -0.9]].forEach(([x, z, r], i) => { const c = Math.sin(T * 13 + i) * 0.1; L.push(tient(`v${i}`, [x, 0, z], r, i < 3 ? 0.84 : 1, J[i], F("joie", "haut", "rire", [0, 0], ["joues"]), T, { regard: [p[0], 2.2, p[2]], bg: [-1.25, -0.42 + c, -0.85], bd: [-1.25, -0.42 + c, -0.85], ouv: crie(T, i) })); });
    return L;
  }
  // le hall : les jeunes entrent, lèvent les yeux, l'une d'eux se met en garde
  const X = [0.25, 1.75, -1.25, 3.2], L: ActeurM[] = [], e = [0.8, 0.88, 0.92, 0.84], ST = [QUI.fille, QUI.gars, QUI.ado, passant(29, false)], fin = T >= w;
  for (let i = 0; i < 4; i++) {
    const t0 = T < u ? v + 0.1 : u - 0.8, m = suit(trajet([[X[i], 9.8 + 0.7 * (i % 2)], [X[i], i === 0 ? 0.2 : 1.8 + 0.9 * (i % 2)]], T < u ? v - 0.5 + 0.15 * i : u - 1.6 + 0.12 * i, T < u ? 1.6 : 2.1, { ryFin: PI }), T, e[i]); void t0;
    const p: V3 = fin ? [X[i] * 1.2, 0, i === 0 ? -0.8 : 0.6 + 0.8 * (i % 2)] : m.p, k = fin ? k01(T, M6(d, 163) - 0.1 + (i ? 0.5 : 0), M6(d, 163) + 0.4 + (i ? 0.5 : 0)) : 0, g0 = garde(T, i, 0.5), hv = victoire(T, i);
    const ps: Pose = fin ? plante(p, PI, e[i], { ...debout(T, i), tete: [0, -0.32, 0], bg: i === 0 ? mixM(g0.bg, hv.bg, k) : mixM([-0.05, 0.08, -0.1], hv.bg, i === 2 ? k : 0), bd: i === 0 ? mixM(g0.bd, hv.bd, k) : mixM([-0.05, 0.08, -0.1], hv.bd, i === 2 ? k : 0) }) : { ...m.pose, tete: [0.1 * Math.sin(T + i), -0.3 * k01(T, u, u + 0.6), 0] };
    L.push(acteur(`j${i}`, p, fin ? PI : m.ry, e[i], ps, ST[i], T > u + 0.6 ? F("grand", "haut", i % 2 ? "sourire" : "o") : F("joie", "doux", "sourire")));
  }
  return L;
}

// ------------------------------------------------------------------ Le cortège (juin 2016)
export const zCorb = 5;
/** Position du corbillard : une reprise par plan, toujours au pas. */
export function corbillard(d: Donnees, T: number): number {
  const c = (k: number) => cut(d, 6, k);
  if (T < c(186)) return -13 + 2.3 * (T - c(178));
  if (T < c(197)) return -8.5 + 2.2 * (T - c(186));
  if (T < c(207)) return -4 + 2 * (T - c(197));
  if (T < c(215)) return -3.6 + 2.3 * (T - c(207));
  if (T < c(218)) return -47 + 2.4 * (T - c(215));
  return 16.8 + 2.3 * (T - c(218));
}
export const X_FOULE = (i: number) => -5.5 + i * 1.95;
const FACES = [F("ferme", "triste", "triste", [0, 0], [], 1), F("normal", "triste", "doux"), F("normal", "triste", "ferme", [0, 0], [], 1), F("ferme", "inquiet", "doux"), F("normal", "inquiet", "doux")];
function leCortege(d: Donnees, T: number): ActeurM[] {
  const L: ActeurM[] = [], j = cut(d, 6, 197), n = cut(d, 6, 202), m = cut(d, 6, 207), ly = cut(d, 6, 215);
  if (T >= j && T < m) for (let i = 0; i < 7; i++) { // premier rang, trottoir nord, face à la chaussée
    const jet = T < n, x = X_FOULE(i), e = [1, 0.62, 0.97, 1.03, 0.94, 0.7, 1][i], p: V3 = [x, S, -0.6 - 0.12 * (i % 2)], st = [passant(31, false), QUI.fille, { ...QUI.mere, tenue: "robe" as const, haut: "#3A3A4A", bas: "#3A3A4A" }, passant(37, false), passant(44, false), QUI.gars, { ...QUI.pere, poil: "#C8C4BC", haut: "#F4F0E8" }][i] as Style, t0 = j + 0.28 + 0.12 * ((i * 3) % 5), q = k01(T, t0 - 0.28, t0 - 0.06) * (1 - k01(T, t0 - 0.04, t0 + 0.12)), l = k01(T, t0 - 0.04, t0 + 0.12), w = Math.sin(T * 7 + i * 1.3);
    const bd: Mb = jet ? mixM(mixM([-0.6, 0.1, -1.0], [0.5, 0.3, -1.6], q), [-1.9, 0.05, -0.15], l) : i % 3 === 2 ? [-0.75, -0.62, -1.75] : [-2.75 + 0.18 * w, 0.2, -0.25], bg: Mb = jet ? [-0.75, -0.2, -1.4] : i % 3 === 0 ? [-2.75 - 0.18 * w, 0.2, -0.25] : [-0.7, -0.4, -1.6];
    L.push(tient(`foule${i}`, p, 0.06 * (3 - i), e, st, jet ? FACES[(i * 2) % 5] : FACES[(i * 2 + 1) % 5], T, { g: i, regard: [jet ? x + 0.6 : corbillard(d, T) + 2, 1.9, 5], bd, bg, torse: jet ? 0.12 * l : 0.05, ouv: jet ? 0 : crie(T, i), plus: jet ? (Q, sq) => { if (l < 0.3) for (let r = 0; r < 3; r++) { const C = paume(sq, "d", [0.05 * (r - 1), -0.05, 0.05]); const o = pt(C, [0, 0, 0]); tube(Q, o, pt(C, [0.05 * (r - 1), -0.35, 0.1]), 0.02, "#3E7A3A"); sp(Q, pt(C, [0.06 * (r - 1), -0.4, 0.12]), [0.15, 0.15, 0.15], ["#D8283A", "#FFFFFF", "#F2B8C8"][r], "tissu"); } } : undefined }));
  }
  if (T >= m && T < ly) { // une famille sur la véranda de la maison d'enfance, main sur le cœur
    [[-1.9, QUI.mere, 0.97], [-0.55, QUI.fille, 0.66], [2.0, QUI.pere, 1]].forEach(([x, st, e], i) => L.push(tient(`veranda${i}`, [x as number, VERANDA, -5.25], 0.05, e as number, st as Style, F("normal", "triste", "ferme"), T, { g: i, regard: [corbillard(d, T), 1.6, 5], bd: [-0.75, -0.62, -1.75] })));
  }
  return L;
}

// ------------------------------------------------------------------ Le gamin de la fin
export const FACE_NOUS: V3 = [0.85, 0, 2.7];
function finale(d: Donnees, T: number): ActeurM[] {
  const G1: Style = QUI.gamin, e = EN, e1 = cut(d, 6, 245);
  if (T < e1) {
    const a = cut(d, 6, 227), m = suit(trajet([[9.4, 2.55], [5.4, 2.6], [2.3, 3.1]], a - 0.1, 1.75), T, e), bike = T >= cut(d, 6, 238);
    if (bike) return [tient("gamin", [-4.7, 0, -1.75], -0.42, e, { ...G1, acc: undefined }, F("grand", "haut", "doux"), T, { regard: [-5.7, 1, 0.3] })];
    return [acteur("gamin", m.p, m.ry, e, { ...m.pose, tete: [0.45 * Math.sin((T - a) * 1.5), -0.14, 0] }, { ...G1, acc: undefined }, F("grand", "haut", "o"))];
  }
  const f = M6(d, 259), p = FACE_NOUS, r0 = -0.05, leve = k01(T, M6(d, 246), M6(d, 248) + 0.1), g0 = garde(T, 1, 0.55), gd = k01(T, M6(d, 250), M6(d, 252)), v = k01(T, f + 4.6, f + 5.5) * (1 - k01(T, f + 7.4, f + 8.2)), s = victoire(T, 2);
  let bg = mixM([-0.75, -0.1, -1.35], g0.bg, gd), bd = mixM([-0.75, -0.1, -1.35], g0.bd, gd), torse = 0.05, ry = r0;
  const J = [f + 1.7, f + 2.05, f + 2.4, f + 3.1, f + 3.4]; // il boxe dans le vide, face à nous
  J.forEach((q, i) => { const k = k01(T, q - 0.12, q) * (1 - k01(T, q + 0.05, q + 0.26)); if (i % 2) bd = mixM(bd, [-1.68, -0.28, -0.05], k); else bg = mixM(bg, [-1.68, -0.28, -0.05], k); torse += 0.12 * k; ry += (i % 2 ? 0.22 : -0.22) * k; });
  bg = mixM(bg, s.bg, v); bd = mixM(bd, s.bd, v);
  const pf = poingFin(d, T); bd = mixM(bd, POING_HAUT, pf); bg = mixM(bg, [-0.7, 0.1, -1.8], pf); torse -= 0.06 * pf;
  const calme = k01(T, f + 7.9, f + 8.5), b = 0.05 * Math.abs(Math.sin(T * 5.2)) * k01(T, M6(d, 256), f + 0.6) * (1 - calme) * (1 - 0.5 * v);
  const face3 = 1 - k01(T, cut(d, 6, 256) - 0.02, cut(d, 6, 256)); // plan de trois quarts : il parle à la caméra des yeux
  const reg = -0.95 * calme * (1 - k01(T, f + 9.3, f + 9.8)) + 0.5 * face3 * leve + 0.06 * Math.sin(T * 0.9);
  return [tient("gamin", p, ry, e, G1, T < M6(d, 247) ? F("bas", "doux", "ferme", [0, 0.3]) : v > 0.4 || pf > 0.6 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : T > f + 0.6 ? F("normal", "haut", "sourire", [0, 0], ["joues"]) : F("normal", "doux", "doux"), T, { torse, y: -0.05 - b, tete: [reg, mel(0.42, 0.02 - 0.12 * v, leve), 0.03 * Math.sin(T * 1.3)], bg, bd, ecart: 0.27 })];
}

export function acteurs(d: Donnees, T: number): ActeurM[] {
  switch (passage(d, T)) {
    case "naissance": return naissance(d, T);
    case "separation": return separation(d, T);
    case "velo": return leVelo(d, T);
    case "policier": return policier(d, T);
    case "gants": return gants(d, T);
    case "premier-combat": return combat(d, T);
    case "ecole": return ecole(d, T);
    case "new-york-rue": return newYork(d, T);
    case "defile": return leDefile(d, T);
    case "restaurant": return leRestaurant(d, T);
    case "centre": return leCentre(d, T);
    case "cortege": return leCortege(d, T);
    case "salle-fin": return T < cut(d, 6, 227) ? leCortege(d, T) : finale(d, T);
    case "question": return finale(d, T);
    default: return [];
  }
}
