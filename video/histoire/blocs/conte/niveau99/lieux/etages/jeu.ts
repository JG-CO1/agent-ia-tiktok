/**
 * Lieu « etages » : qui joue, où, comment. PUR, fonction de (d, T) : le film et un futur Short regardent les mêmes gestes.
 * Le 40 frappe tout ce qui bouge, puis rencontre un inconnu dans un miroir. La 60 est polie, absente ; sa tête a oublié, son corps non. Nino (41) cherche un prénom, et monte.
 */
import type { ActeurM } from "../../../atelier/persos";
import { liste } from "../../../atelier/dessin";
import { PI, alea, borne, fen, k01, lisse, mel, mixP, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { jambeVers, melAngle, plante, regarde, respire, saisir, squelette, suit, trajet, type P2 } from "../../../physique/mouvement";
import { ECH, F, FACE, perso, type Donnees, type Face } from "../../commun";
import { doux } from "../../doux";
import { H, K, deb, fin, parle, sonne, type Seg } from "./coupe";
import { ESC, VIS, Z_G, surVis, yEsc, yVis } from "./decor";
import { D4, duel40, enDuel4, mouche4 } from "./duel40";
import { duel60, rampe60 } from "./duel60";
import { v2 } from "../../temps";

export const EN = ECH.nino, E4 = ECH.g40, E6 = ECH.g60;
const EST = PI / 2;
const P0 = (o: Partial<Pose> = {}): Pose => ({ bg: [0.02, 0.08, -0.08], bd: [0.02, 0.08, -0.08], jg: [0], jd: [0], tete: [0, 0, 0], ...o });
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mb = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
type Corps = { p: V3; ry: number; pose: Pose; face: Face; ouv?: 0 | 1 | 2; rx?: number; etat?: ActeurM["etat"]; posture?: ActeurM["posture"]; plus?: ActeurM["plus"]; n?: number };
type Etat = NonNullable<ActeurM["etat"]>;

// ------------------------------------------------------------------ Le 40
/** Le miroir posé devant lui : pied, lacet ; `N4` = vers le 40, `T4` = le bord côté caméra. */
export const MI: V3 = [-0.6, 0, 0.2], RYM = 0.8;
const N4: V3 = [Math.sin(RYM), 0, Math.cos(RYM)], T4: V3 = [-Math.cos(RYM), 0, Math.sin(RYM)];
/** Un point du sol repéré depuis le miroir : `n` devant la vitre, `t` vers le bord côté caméra. */
export const pres = (n: number, t: number, y = 0): V3 => [MI[0] + n * N4[0] + t * T4[0], y, MI[2] + n * N4[2] + t * T4[2]];
const FACE_MIROIR = RYM + PI;
/** Un coup de poing sec dans l'air : 0 → 1 → 0 ; et le bras armé juste avant. */
const jab = (T: number, t0: number): { a: number; v: number } => ({ a: fen(T, t0 - 0.24, t0 - 0.08, t0 - 0.05, t0 + 0.02), v: k01(T, t0 - 0.05, t0 + 0.05) * (1 - k01(T, t0 + 0.15, t0 + 0.42)) });
const GARDE: { bg: Mb; bd: Mb } = { bg: [-0.95, 0.12, -1.75], bd: [-0.85, 0.12, -1.85] };
/** En garde, qui boxe aux instants `ts` (un poing sur deux). `haut` = tangage du coup (−1,5 = tout droit). */
function boxe(T: number, p: V3, ry: number, base: Pose, ts: number[], haut = -1.62): Pose {
  let q: Pose = { ...base, ...GARDE, y: -0.09, torse: 0.12 };
  ts.forEach((t0, i) => { const { a, v } = jab(T, t0), c = i % 2 ? "bg" : "bd"; q = { ...q, [c]: mb(mb(q[c], [0.5, 0.25, -1.9], a), [haut, 0.02, -0.04], v), torse: (q.torse ?? 0) + 0.2 * v - 0.08 * a, y: (q.y ?? 0) - 0.05 * v }; });
  return plante(p, ry, E4, q, 0.34);
}
/** Les coups de poing du 40, par instants (les bruitages et la mouche les lisent). */
export const coups40 = (d: Donnees): number[] => { const a = deb(d, "QUA-1"), k = K(d); return [a + 0.32, a + 1.02, a + 1.8, k.frappe + 0.34]; };
export const pietine40 = (d: Donnees): number[] => { const k = K(d); return [k.bouge + 0.16, k.bouge + 0.47]; };
/** La mouche : un petit point têtu, toujours un peu plus vite que lui ; à la fin, elle se pose sur son épaule. */
export function mouche(d: Donnees, T: number, s = H.seg(d, T) as Seg): V3 | null {
  if (enDuel4(d, T)) return mouche4(d, T);
  const k = K(d), w = T * 4.4;
  if (s === "QUA-1") return [0.95 + 1.6 * Math.sin(w), 3.2 + 0.6 * Math.sin(w * 1.7), -2.7 + 2.2 * Math.abs(Math.sin(w))];
  if (s === "QUA-2") { const u = k01(T, k.frappe + 0.1, k.frappe + 0.6); return [mel(7.0, 8.0, u) + 0.2 * Math.sin(w * 2), 3.5 + 1.2 * u + 0.3 * Math.sin(w * 1.7), -4.1 + 1.2 * u]; }
  if (s === "QUA-4") return [2.55 + 0.45 * Math.sin(w), 3.2 + 0.5 * Math.sin(w * 1.7), 0.9 + 0.5 * Math.cos(w * 1.2)];
  if (s === "QUA-7") { const j = corps40(d, T, s)!, b = pt(squelette(j.p, j.ry, j.pose, E4).torse, [0.44, 1.08, -0.02]), u = k01(T, k.attend + 0.1, k.attend + 0.95); return [b[0] + (1 - u) * (0.9 + 0.3 * Math.sin(w * 2)), b[1] + 0.05 + (1 - u) * (1.0 + 0.2 * Math.sin(w * 3)), b[2] + (1 - u) * 0.8]; }
  return null;
}
/** Le rideau encaisse le coup : où et combien. */
export const coupRideau = (d: Donnees, T: number): { p: V3; k: number } => { const t = K(d).frappe + 0.34; return { p: [4.75, 2.7, Z_G], k: T < t - 0.05 ? 0 : k01(T, t - 0.05, t + 0.06) * Math.exp(-Math.max(0, T - t - 0.2) / 0.35) * Math.cos(Math.max(0, T - t - 0.2) * 7) }; };
export const P_RIDEAU: V3 = [5.25, 0, -3.95];

function corps40(d: Donnees, T: number, s: Seg): Corps | null {
  if (!s.startsWith("QUA")) return null;
  const k = K(d), a = deb(d, s), b0 = respire(P0({ bg: [0.05, 0.12, -0.25], bd: [0.05, 0.12, -0.25] }), T, 2), nez = (p: V3, ry: number, c: V3, f = 1) => regarde(p, ry, E4, c, f);
  if (s === "QUA-1") {
    const p: V3 = [0.9, 0, -1.5], m = mouche(d, T - 0.09, s)!, ry = 0.25 + 0.42 * Math.sin((T - 0.16) * 4.4), pose = boxe(T, p, ry, b0, coups40(d).slice(0, 3), -1.75);
    return { p, ry, pose: { ...pose, tete: nez(p, ry, m) }, face: F("normal", "colere", "force"), etat: { glisse: true } };
  }
  if (s === "QUA-2") { // le rideau, puis son ombre
    const p: V3 = [...P_RIDEAU], t = k.frappe + 0.34, tour = borne((T - t - 0.13) / (k.bouge + 0.05 - t - 0.13)), ry = melAngle(PI - 0.12, -0.6, tour), pose = boxe(T, p, ry, b0, [t - 9, t], -1.55); // du gauche : le côté de la caméra
    let q: Pose = tour < 0.5 ? { ...pose, tete: nez(p, ry, [5.25, 3.2, Z_G]) } : plante(p, ry, E4, { ...b0, ...GARDE, y: -0.1, torse: 0.18, tete: [0.06, 0.24, 0] }, 0.34);
    for (const u of pietine40(d)) { const h = fen(T, u - 0.26, u - 0.1, u - 0.06, u + 0.02), f = fen(T, u - 0.02, u + 0.03, u + 0.1, u + 0.3); if (h + f < 0.01) continue; const c: V3 = [p[0] - Math.cos(ry) * 0.34 * E4 * 0.5 + Math.sin(ry) * 0.42 * (h + f), 0.72 * h, p[2] + Math.sin(ry) * 0.34 * E4 * 0.5 + Math.cos(ry) * 0.42 * (h + f)]; q = { ...q, jd: jambeVers(squelette(p, ry, q, E4), "d", c), torse: (q.torse ?? 0) - 0.1 * h + 0.12 * f, bg: mb(q.bg, [-0.6, 0.9, -1.0], h), bd: mb(q.bd, [-0.6, 0.9, -1.0], h) }; }
    return { p, ry, pose: q, face: tour > 0.5 ? F("grand", "colere", "force", [0, 0.3]) : F("normal", "colere", "force"), etat: { glisse: true, saisit: ["rideau", "mur", "appui"] } };
  }
  if (s === "QUA-3") { // il longe les cadres : personne ne lui dit rien
    const j = trajet([[4.6, -3.95], [0.75, -3.95]], a - 0.5, 1.75, { arrivee: k.visages - 0.15, ryFin: -EST - 0.25 }), q = suit(j, T, E4, undefined, { amp: 0.7 }), to = k01(T, k.visages - 0.45, k.visages + 0.05) * (1 - k01(T, k.tous - 0.1, k.tous + 0.3)), ry = melAngle(q.ry, 0.35, k01(T, k.tous - 0.12, k.tous + 0.4));
    let pose: Pose = { ...q.pose, tete: T > j.t1 ? [mel(-0.75, 0.05, k01(T, k.tous - 0.05, k.tous + 0.4)), 0.02, 0.16 * k01(T, k.visages, k.visages + 0.4)] : [-0.8 + 0.5 * Math.sin((T - a) * 2.3), -0.1, 0] };
    if (T > j.t1 + 0.2) pose = plante(q.p, ry, E4, pose, 0.26); if (to > 0) pose = saisir(q.p, ry, E4, pose, { d: [q.p[0] - 0.42, 2.72, Z_G + 0.16] }, to);
    const h = k01(T, k.tous + 0.05, k.tous + 0.4) * 0.8; if (h > 0) pose = { ...pose, bg: mb(pose.bg, [-0.5, 0.42, -1.15], h), bd: mb(pose.bd, [-0.5, 0.42, -1.15], h) };
    return { p: q.p, ry, pose, face: T > k.tous - 0.1 ? F("normal", "triste", "ferme") : FACE.loin, etat: { saisit: ["mur"], glisse: T > j.t1 } };
  }
  if (s === "QUA-4") { // il boxe encore la mouche, puis quelque chose de grand bouge derrière lui
    const p = pres(1.35, -0.9), tour = borne((T - k.devant + 0.05) / 0.5), m = mouche(d, T - 0.09, s)!, ry0 = 0.75 + 0.35 * Math.sin((T - 0.16) * 4.4), ry = mel(ry0, FACE_MIROIR - 2 * PI, tour), t = fin(d, s), pose = boxe(T, p, ry, b0, [a + 0.35, a + 1.05, a + 1.75], -1.7), ar = k01(T, k.devant + 0.15, t);
    return { p, ry, pose: { ...pose, bg: mb(pose.bg, [0.55, 0.28, -1.95], ar), torse: mel(pose.torse ?? 0, 0.02, ar), tete: tour > 0.3 ? [0, 0, 0] : nez(p, ry, m) }, face: tour > 0.3 ? F("grand", "colere", "force") : F("normal", "colere", "force"), etat: { glisse: true } };
  }
  const col = pres(s === "QUA-5" ? 1.35 : 1.05, -0.9), ry = FACE_MIROIR;
  if (s === "QUA-5") { // le poing s'arrête à dix centimètres ; l'autre aussi
    const va = v2(d) ? k01(T, a + 0.14, k.arrete) ** 2 : k01(T, a, k.arrete2 - 0.12), bas = k01(T, k.arrete2 + 0.35, k.demande + 0.25), tr1 = fen(T, k.demande + 0.2, k.demande + 0.6, k.miroir2 - 0.55, k.miroir2 - 0.15), tr2 = k01(T, k.miroir2 - 0.45, k.miroir2 + 0.1);
    let q: Pose = { ...b0, y: -0.12 * (1 - bas), torse: 0.05 + 0.12 * va * (1 - bas) + 0.07 * tr2, bg: mb(mb([0.55, 0.28, -1.95], [-1.4, 0.12, -0.78], va), b0.bg, bas), bd: mb(GARDE.bd, b0.bd, bas), tete: [0, 0.02 + 0.05 * tr2, 0.26 * tr1 - 0.24 * tr2] };
    q = plante(col, ry, E4, q, 0.32); return { p: col, ry, pose: q, face: T < (v2(d) ? k.arrete : k.arrete2) ? F("grand", "colere", "force") : bas < 0.8 ? FACE.etonne : F("normal", "inquiet", "ferme"), etat: { saisit: ["miroir"], glisse: true } };
  }
  // la paume contre la vitre ; il attend
  const mi = s === "QUA-6" ? k01(T, k.tesqui - 0.02, k.tesqui + 0.42) : 1, dodo = s === "QUA-7" ? 0.1 * Math.sin((T - a) * 0.9) : 0; let q = plante(col, ry, E4, { ...b0, torse: 0.1, tete: [0.06 + dodo, 0.03 + 0.02 * Math.sin(T * 1.7), -0.24 + 0.32 * k01(T, k.finToi - 0.1, k.finToi + 0.5) + dodo * 0.5] }, 0.3);
  q = saisir(col, ry, E4, q, { g: main40(T) }, mi); return { p: col, ry, pose: q, face: s === "QUA-6" ? F("normal", "inquiet", "ferme") : F("normal", "triste", "ferme"), ouv: parle(d, T, "etesqui", "efintoi"), etat: { saisit: ["miroir"] } };
}
/** Là où sa paume touche la vitre (et celle de l'autre). */
const main40 = (T: number): V3 => pres(0.08, -0.12, 2.02 + 0.012 * Math.sin(T * 1.7));

/** Le reflet : un second acteur, de l'autre côté de la vitre, qui fait tout à l'envers. */
export function reflet(d: Donnees, T: number): ActeurM | null {
  const s = H.seg(d, T) as Seg; if (!s.startsWith("QUA-") || miroir(d, T).pose < 0.98 || enDuel4(d, T)) return null; const c = la40(d, T)!, q = c.pose, t = q.tete ?? [0, 0, 0];
  const e = (c.p[0] - MI[0]) * N4[0] + (c.p[2] - MI[2]) * N4[2], p: V3 = [c.p[0] - 2 * e * N4[0], c.p[1], c.p[2] - 2 * e * N4[2]], f: V3 = [Math.sin(c.ry), 0, Math.cos(c.ry)], g = 2 * (f[0] * N4[0] + f[2] * N4[2]);
  const pose: Pose = { ...q, roulis: -(q.roulis ?? 0), tete: [-t[0], t[1], -(t[2] ?? 0)], bg: q.bd, bd: q.bg, jg: q.jd, jd: q.jg, pg: q.pd, pd: q.pg };
  return perso("g40", p, Math.atan2(f[0] - g * N4[0], f[2] - g * N4[2]), pose, c.face, { id: "reflet", n: 40, ouv: c.ouv ?? 0, habit: habit40(d, T) });
}

// ------------------------------------------------------------------ Le miroir
/** Où est le miroir (pied du cadre, lacet, roulis) ; `pose` = il tient tout seul sur sa béquille. */
export function miroir(d: Donnees, T: number): { p: V3; ry: number; rz: number; pose: number } {
  const s = H.seg(d, T) as Seg; if (s === "QUA-1" || s === "QUA-2" || s === "QUA-3" || (v2(d) && T < D4(d).prise)) return { p: [-2.6, 0.1, Z_G + 0.16], ry: 0, rz: 0, pose: 0 };
  if (s !== "QUA-4") return { p: [MI[0], 0, MI[2]], ry: RYM, rz: 0, pose: 1 };
  const k = K(d), q = suit(jPorte(d), T, EN), po = k01(T, k.devant - 0.12, k.devant + 0.04), dec = k01(T, deb(d, s) - 0.1, k.decroche + 0.2), ry = melAngle(melAngle(0, q.ry, k01(T, k.decroche, k.miroir)), RYM, k01(T, k.mis - 0.3, k.devant)), av = 0.66;
  const y = 0.1 + 0.3 * dec + 0.05 * Math.abs(Math.sin((T - k.decroche) * 8)) * (1 - po); return { p: [q.p[0] + Math.sin(ry) * av, y * (1 - po), q.p[2] + Math.cos(ry) * av], ry, rz: 0.05 * Math.sin((T - k.decroche) * 5.2) * (1 - po), pose: po };
}
/** Nino traverse la galerie derrière le miroir. */
const FIN_PORTE = pres(-0.66, 0);
const jPorte = (d: Donnees) => { const k = K(d); return trajet([[-2.6, Z_G + 0.72], [-2.45, -4.2], [FIN_PORTE[0], FIN_PORTE[2]]], k.decroche + 0.18, 2.6, { arrivee: k.devant - 0.02, ry0: 0, ryFin: RYM }); };

// ------------------------------------------------------------------ La 60
export const P6: V3 = [0, 0, -1.2];
/** Mains jointes, bien droite, le menton haut. */
const POLIE = (T: number): Pose => respire(P0({ bg: [-0.62, -0.3, -0.86], bd: [-0.62, -0.3, -0.86], tete: [0, -0.04, 0], torse: -0.02 }), T, 1);
/** À genoux : cuisses droites, tibias couchés derrière. */
const GENOUX: Partial<Pose> = { y: 0.63 - 0.95, jg: [-0.04, 0.05, 1.56], jd: [-0.04, 0.05, 1.56], pg: 1.35, pd: 1.35 };
/** Les trois chutes de Nino : l'instant où elle lève la main. */
export const chutes = (d: Donnees): number[] => { const k = K(d); return [k.q60 + 0.12, k.par + 0.24, k.trois + 0.26]; };
const HUG: { bg: Mb; bd: Mb } = { bg: [-0.38, -0.4, -0.98], bd: [-0.38, -0.4, -0.98] };
function corps60(d: Donnees, T: number, s: Seg): Corps | null {
  if (!s.startsWith("SOI") && !s.startsWith("QUI")) return null;
  const k = K(d), a = deb(d, s), p: V3 = [...P6]; let q = POLIE(T), ry = 0, face: Face = FACE.loin, posture: Corps["posture"] = "debout", etat: Etat = {}, ouv: 0 | 1 | 2 = 0;
  if (s === "SOI-1" || s === "SOI-2" || s === "SOI-3") { // un seul geste, sans regarder
    const i = s === "SOI-1" ? 0 : s === "SOI-2" ? 1 : 2, t0 = chutes(d)[i], g = fen(T, t0 - 0.14, t0 - 0.01, t0 + 0.22, t0 + 0.55), c = i === 1 ? "bg" : "bd", autre = i === 1 ? "bd" : "bg", ch = i === 0 ? k01(T, t0 + 0.4, t0 + 0.75) : i === 1 ? k01(T, a, a + 0.25) : k01(T, t0 + 0.2, t0 + 0.55);
    ry = i === 1 ? 0.16 : -0.16; q = { ...q, [c]: mb(q[c], [-1.36, 0.42, -0.12], g), tete: [(i === 1 ? -0.3 : 0.28), -0.08, 0.03] };
    if (i !== 2) q = { ...q, [autre]: mb(q[autre], [-2.42, 0.18, -2.2], ch) }; else q = { ...q, bg: mb(q.bg, [-0.95, -0.62, -1.35 + 0.12 * Math.sin(T * 12)], ch) }; // elle se recoiffe ; puis elle époussette sa manche
    face = F("bas", "plat", "ferme");
  } else if (s === "SOI-4" || s === "SOI-5") {
    const l = 0.42 * Math.sin((T - deb(d, "SOI-4")) * 0.8 + 0.5); q = { ...q, tete: [l, -0.03, 0.03 * Math.sin(T * 0.9)] }; ry = 0.12; face = F("normal", "plat", "ferme", [0.35 * Math.sin(T * 0.7), -0.1]);
  } else if (s === "SOI-7") { // la main part toute seule vers le combiné, s'arrête, fait semblant de se recoiffer
    const v = fen(T, a + 0.15, a + 0.62, k.jamais + 0.1, k.jamais + 0.55), c = k01(T, k.jamais + 0.15, k.jamais + 0.65) * (1 - k01(T, k.cqui + 0.3, k.cqui + 0.8)); ry = -0.06; q = { ...q, tete: [-0.12 * k01(T, k.cqui, k.cqui + 0.4), mel(-0.04, 0.22, k01(T, k.cqui, k.cqui + 0.4)), 0] };
    q = saisir(p, ry, E6, { ...plante(p, ry, E6, q, 0.17), bd: mb(q.bd, [-2.42, 0.18, -2.2], c) }, { d: telA(p, ry, q, [-0.2 - 0.06 * Math.sin(T * 23) * v, 0.62, 0.5]) }, 0.9 * v); face = v > 0.4 && c < 0.4 ? F("normal", "haut", "ferme", [0, 0.5]) : FACE.loin; q = { ...plante(p, ry, E6, q, 0.17), bg: q.bg, bd: q.bd };
    return { p, ry, pose: q, face };
  } else if (s === "SOI-8") { // elle sourit poliment ; son pied avance sans elle
    const pi = k01(T, k.numero - 0.32, k.numero + 0.12), vu = k01(T, k.numero + 0.2, k.numero + 0.55); ry = 0.16; q = { ...q, tete: [mel(-0.2, 0.1, k01(T, a + 0.2, a + 0.8)), mel(0.12, 0.42, vu), 0.05] }; q = plante(p, ry, E6, q, 0.17);
    const c: V3 = [p[0] - Math.cos(ry) * 0.22 + Math.sin(ry) * 0.5 * pi, 0.13 * Math.sin(PI * pi), p[2] + Math.sin(ry) * 0.22 + Math.cos(ry) * 0.5 * pi]; q = { ...q, y: -0.05 * pi, bg: mb(q.bg, [-0.35, 0.2, -0.7], vu), bd: mb(q.bd, [-0.3, 0.02, -0.75], vu) }; const sq = squelette(p, ry, q, E6); q.jd = jambeVers(sq, "d", c); q.jg = jambeVers(sq, "g", [p[0] + Math.cos(ry) * 0.22, 0, p[2] - Math.sin(ry) * 0.22]);
    face = vu > 0.4 ? F("normal", "haut", "ferme", [-0.2, 0.6]) : F("normal", "doux", "doux", [0.3, -0.25]); return { p, ry, pose: q, face, ouv: parle(d, T, "equelquun", "enumero"), etat: { glisse: true } };
  } else if (s === "SOI-9" || s === "SOI-10") { // Nino décroche ; la main de la 60 sait quoi faire, elle non
    const pr = s === "SOI-9" ? k01(T, k.leve + 0.3, k.leve + 0.72) : 1, pe = 0.1 * (s === "SOI-9" ? 1 - k01(T, k.leve + 0.75, k.leve + 1.35) : 0), se = s === "SOI-10" ? k01(T, k.quand - 0.1, k.quand + 0.4) : 0;
    ry = s === "SOI-9" ? 0.1 : 0.04; if (s === "SOI-9") q.bd = [0.06, 0.16, -0.22]; q = { ...q, torse: pe, tete: [mel(-0.25, 0.08, pr), mel(0.2 * (pe / 0.1), 0.02, s === "SOI-10" ? 1 : 0) + 0.05 * se, 0.12 * (s === "SOI-10" ? 1 : pr) + 0.03 * Math.sin(T * 1.1)] }; q = plante(p, ry, E6, q, 0.17);
    q = saisir(p, ry, E6, q, { d: combineA(d, T, s, squelette(p, ry, q, E6)) }, pr); q.bg = mb(q.bg, [-0.95, -0.2, -1.35], se); face = s === "SOI-9" ? (T > k.leve ? F("normal", "haut", "ferme", [-0.3, 0.3]) : FACE.loin) : T > k.maman + 0.4 ? F("normal", "inquiet", "ferme", [0.35 * Math.sin((T - k.maman) * 1.5), -0.2]) : FACE.loin; etat = { touche: ["nino"] };
  } else {
    // ---- elle tombe à genoux, et ses bras se referment tout seuls
    const g = s === "SOI-11" ? borne((T - (k.tombe - 0.12)) / 0.62) ** 1.7 : 1, choc = T > k.genoux + 0.2 ? Math.exp(-(T - k.genoux - 0.2) / 0.16) : 0, hug = s === "SOI-11" ? 0 : s === "SOI-12" ? k01(T, k.tete - 0.05, k.oublie + 0.4) : 1, ber = hug * (s === "SOI-12" ? 1 : 0.45) * Math.sin(T * 1.9);
    const debo = plante(p, ry, E6, q, 0.17); q = mixP(debo, { ...debo, ...GENOUX, torse: 0.1 + 0.08 * choc }, g); if (g > 0.02 && g < 0.98) { q.jg = mb(debo.jg, GENOUX.jg!, g); q.jd = mb(debo.jd, GENOUX.jd!, g); }
    q = { ...q, torse: (q.torse ?? 0) + 0.07 * hug, roulis: 0.055 * ber, tete: [0.05, 0.08 + 0.08 * g + 0.04 * hug, 0.1 + 0.05 * ber], bg: mb([-0.95, -0.2, -1.35], HUG.bg, Math.max(hug, 0.4 * g)), bd: mb(q.bd, HUG.bd, hug) };
    if (hug < 1) { const sq = squelette(p, ry, q, E6); q = { ...saisir(p, ry, E6, q, { d: combineA(d, T, s, sq) }, 1 - hug), bg: q.bg }; }
    face = s === "SOI-11" ? (T < k.tombe - 0.1 ? F("normal", "inquiet", "ferme", [0.3 * Math.sin(T * 1.6), 0]) : F("grand", "inquiet", "o")) : s === "SOI-12" ? F(T > k.pasle - 0.1 ? "ferme" : "bas", "inquiet", "ferme") : F("bas", "triste", "ferme", [0.1, 0.2]); posture = g > 0.5 ? "genoux" : "debout"; etat = { glisse: true, enLair: g > 0.02 && g < 0.98 };
    if (s === "QUI-1") { const l = k01(T, k.monter, k.et); q.tete = [mel(0.05, 0.62, l), mel(0.26, 0.05, l), 0.06]; face = l > 0.5 ? F("normal", "inquiet", "ferme", [0.4, 0]) : face; }
    if (s === "QUI-2" || s === "QUI-3") { ry = 0.7; const l = k01(T, k.sappelle - 0.1, k.celui); q.tete = [mel(0.72, 0.6, l), 0.03, 0.08]; face = F("normal", "doux", "ferme", [0.45, 0.05]); ouv = parle(d, T, "eettoi", "evenges"); }
    return { p, ry, pose: q, face, posture, etat, ouv };
  }
  return { p, ry, pose: s === "SOI-9" || s === "SOI-10" ? q : { ...plante(p, ry, E6, q, 0.17), bg: q.bg, bd: q.bd }, face, posture, etat, ouv };
}
/** Un point repéré dans le buste de la 60 (monde). */
function telA(p: V3, ry: number, pose: Pose, q: V3): V3 { return pt(squelette(p, ry, pose, E6).torse, q); }
export const BERCEAU: V3 = [0, 0.56, 0.41];
/** Où est le combiné : raccroché ; dans la main levée de Nino ; à l'oreille de la 60 ; contre son cœur. Le centre, et son inclinaison. */
export function combineA(d: Donnees, T: number, s: Seg, sq: ActeurM["sq"]): V3 {
  const k = K(d), c0 = pt(sq.torse, BERCEAU), or = pt(sq.tete, [-0.4, 0.3, 0.12]), coeur = pt(sq.torse, [0.02, 0.74, 0.47]);
  if (s === "SOI-9") { const l = k01(T, k.leve - 0.12, k.leve + 0.32), o = k01(T, k.leve + 0.72, k.leve + 1.3), haut: V3 = [c0[0] - 0.26, c0[1] + 0.06, c0[2] + 0.34]; return m3(m3(c0, haut, l), or, o); }
  if (s === "SOI-10") return or; if (s === "SOI-11") return or; if (s === "SOI-12") return m3(or, coeur, k01(T, k.tete - 0.05, k.oublie + 0.4)); return coeur;
}
/** Le combiné est-il décroché ? */
export const decroche = (d: Donnees, T: number): boolean => { const s = H.seg(d, T) as Seg; return s === "SOI-9" ? T > K(d).leve - 0.12 : s === "SOI-10" || s === "SOI-11" || s === "SOI-12" || s.startsWith("QUI"); };

// ------------------------------------------------------------------ Nino
const VOL: Pose = P0({ torse: 0.55, tete: [0, 0.1, 0], bg: [-1.75, 0.35, -0.12], bd: [-1.6, 0.25, -0.2], jg: [-1.25, 0.12, 0.35], jd: [-1.05, 0.2, 0.2], pg: -0.2, pd: -0.2 });
const PAR_TERRE: Pose = { y: 0.23 - 0.95, torse: -0.12, tete: [0, 0.1, 0], bg: [0.35, 0.5, -0.35], bd: [0.35, 0.5, -0.35], jg: [-1.42, 0.22, 0.22], jd: [-1.42, 0.2, 0.5], pg: -0.3, pd: -0.2 };
/** Assis par terre après la troisième chute, puis debout à côté d'elle. */
export const ASSIS_N: V3 = [-2.7, 0, 0.3], N1: V3 = [-1.85, 0, -0.55], N2: V3 = [-0.62, 0, -0.14];
/** Une chute : il court, elle lève une main, il repart en arrière et glisse assis. `c` = de quel côté il vient (−1 gauche). */
function tombe(T: number, t0: number, c: 1 | -1, loin: number): Corps {
  const z = -0.35, x0 = c * 1.95, x1 = c * loin, ry = -c * EST, j = trajet([[c * 7.4, 0.9], [c * 3.6, 0.1], [x0, z]], t0 - 1.35, 5, { arrivee: t0 + 0.22 }), q = suit(j, Math.min(T, t0), EN, undefined, { amp: 1.2 });
  if (T < t0) return { p: q.p, ry: q.ry, pose: { ...q.pose, torse: (q.pose.torse ?? 0) + 0.1, tete: [0, -0.1, 0] }, face: FACE.decide };
  const u = borne((T - t0) / 0.46), g = 1 - (1 - borne((T - t0) / 0.78)) ** 2.2, p: V3 = [mel(q.p[0], x1, g), 0.55 * Math.sin(PI * u ** 0.85), mel(q.p[2], 0.25, g)], po = k01(T, t0 + 0.3, t0 + 0.5), so = T - t0 - 0.62, w: Pose = { ...VOL, bg: [-1.75 + 0.35 * Math.sin(T * 17), 0.35, -0.12], bd: [-1.6 + 0.35 * Math.sin(T * 19 + 1), 0.25, -0.2] };
  let pose = mixP(mixP(q.pose, w, k01(T, t0 - 0.02, t0 + 0.12)), PAR_TERRE, po); if (so > 0) pose = { ...pose, tete: [0.4 * Math.sin(so * 13) * Math.exp(-so / 0.4), 0.1, 0] };
  return { p, ry: melAngle(q.ry, ry, k01(T, t0, t0 + 0.2)), pose, face: po > 0.6 ? F("plisse", "inquiet", "pince") : FACE.peur, posture: po > 0.5 ? "assis" : "debout", etat: { enLair: u < 1, glisse: true, recule: true, saisit: ["sol"] } };
}
/** Sur les marches, il s'arrête ici pour répondre. */
export const REPOND: V3 = [ESC.x0 + ESC.p * 2.5, ESC.h * 3, ESC.z + 0.1];
/** Ce qui le fait respirer : trois mèches, deux cordons de capuche, l'ourlet des manches ; `v` = vent. */
const vivant = (v: number): ActeurM["plus"] => (L, sq, T) => {
  const V = (g: number) => v * (0.24 * Math.sin(T * 2.3 + g) + 0.13 * Math.sin(T * 4.1 + 2 * g)); const c = "#4A2C1A", push = (M: ReturnType<typeof tr>, s: V3, q: string, k: "mat" | "laine" | "tissu") => L.b.push({ m: tr(M, [0, -s[1] / 2, 0], undefined, s), c: q, k, nom: false });
  for (const [x, z, g, l] of [[-0.3, 0.38, 0, 0.17], [0.12, 0.42, 1.4, 0.2], [0.36, 0.3, 2.6, 0.16]] as const) push(tr(sq.tete, [x, 0.86, z], [-2.45 + V(g), 0, 0.3 * x - 0.35 + V(g + 1)]), [0.1, l, 0.06], c, "mat");
  for (const s of [-1, 1]) push(tr(sq.torse, [s * 0.11, 0.8, 0.29], [-0.12 + 0.6 * V(s), 0, s * 0.05 + 0.9 * V(s + 3)]), [0.035, 0.3, 0.035], "#FFF6D8", "laine");
};
const jMonte = (d: Donnees) => { const k = K(d); return trajet([[1.95, 0.5], [2.0, -3.7], [2.35, ESC.z + 0.1], [REPOND[0], REPOND[2]]], deb(d, "QUI-1") - 0.35, 2.5, { arrivee: k.et + 0.12, ryFin: EST }); };
/** Sur la vis : l'angle où il s'arrête pour la photo, puis où il va. */
export const A_PHOTO = VIS.a0 + VIS.da * 14.5;
const surArc = (a0: number, a1: number): P2[] => Array.from({ length: 13 }, (_, i) => surVis(mel(a0, a1, i / 12)));
/** Le pied se pose sur la marche que sa pointe touche. */
const solVis = (x: number, z: number): number => { const a = Math.atan2(x, -z) + 0.034, r = Math.hypot(x, z); return Math.max(yVis(x, z), yVis(r * Math.sin(a), -r * Math.cos(a))); };
const jVis = (d: Donnees) => trajet(surArc(-0.62, 0.62), deb(d, "GRA-3") - 0.5, 2.3);
/** Le niveau de Nino ici : 41, puis tout ce qu'il donne en montant, jusqu'à 97 (la voix le dit au plan d'après). */
export const niveau = (d: Donnees, T: number): number => { const a = deb(d, "GRA-3"); return mel(41, 97, lisse((T - a - 0.1) / 1.25)); };

function corpsNino(d: Donnees, T: number, s: Seg): Corps {
  const k = K(d), a = deb(d, s), b0 = respire(P0({}), T, 0), nez = (p: V3, ry: number, c: V3, f = 1) => regarde(p, ry, EN, c, f);
  if (s === "QUA-1") { // sur la pointe des pieds ; il lit le panneau, il ne bouge plus
    const j = trajet([[-9.9, -5.0], [-9.3, -3.2], [-4.9, -0.7]], a - 1.75, 2.0, { ryFin: 1.25 }), q = suit(j, T, EN, undefined, { amp: 0.4, haut: { bg: [-0.35, 0.75, -0.9], bd: [-0.35, 0.75, -0.9] } }), fr = k01(T, j.t1 + 0.05, j.t1 + 0.3), t: [number, number, number] = [mel(0.1, 0.5, fr), 0.05 - 0.15 * fr, 0];
    return { p: q.p, ry: q.ry, pose: { ...q.pose, tete: t }, face: fr > 0.4 ? F("grand", "haut", "pince") : FACE.cherche };
  }
  if (s === "QUA-2") { const p: V3 = [-4.6, 0, -1.2], ry = 1.7; return { p, ry, pose: plante(p, ry, EN, { ...b0, bg: [-0.4, 0.6, -1.0], bd: [-0.4, 0.6, -1.0], tete: nez(p, ry, [5.2, 2.6, -4], 0.8) }, 0.24), face: F("grand", "haut", "pince") }; }
  if (s === "QUA-3") { // il regarde les cadres, le 40, puis le miroir : l'idée
    const p: V3 = [-5.35, 0, -3.35], id = k01(T, k.visages + 0.35, k.visages + 0.8), ry = melAngle(1.1, 0.95, id), c = m3([1.2, 3.2, -4], [-2.6, 2.6, Z_G + 1.2], id); return { p, ry, pose: plante(p, ry, EN, { ...b0, y: 0.03 * fen(T, k.tous - 0.05, k.tous + 0.08, k.tous + 0.1, k.tous + 0.3), tete: nez(p, ry, c, 0.75), bg: mb([-0.2, 0.2, -0.5], [-1.35, -0.35, -0.7], id) }, 0.24), face: id > 0.5 ? F("grand", "haut", "sourire") : FACE.triste };
  }
  if (s === "QUA-4") { // derrière le miroir : on ne voit que ses jambes, et son chiffre
    const q = suit(jPorte(d), T, EN), m = miroir(d, T), M = tr(null, m.p, [0, m.ry, m.rz]); const f = 0.98; return { p: q.p, ry: q.ry, pose: saisir(q.p, q.ry, EN, { ...q.pose, torse: v2(d) ? -0.16 : 0.1, tete: [0, v2(d) ? 0.16 : 0.05, 0] }, { g: pt(M, [0.42, 1.38, v2(d) ? -0.16 : -0.13]), d: pt(M, [-0.42, 1.38, v2(d) ? -0.16 : -0.13]) }, f), face: FACE.force, etat: { saisit: ["miroir", "mur"], glisse: true } };
  }
  if (s === "QUA-5" || s === "QUA-6") { // il dépasse du bord, une main sur le cadre
    const p = s === "QUA-6" ? pres(-1.0, 4.6) : pres(-0.5, 2.28), ry = RYM - 0.1, so = k01(T, k.demande - 0.1, k.demande + 0.4), pe = s === "QUA-5" ? so : 1; let q = plante(p, ry, EN, { ...b0, torse: 0.04, roulis: 0.03 + 0.12 * pe, tete: nez(p, ry, [1.2, 3.3, 0.3], 0.75), bd: [-0.4, 0.15, -1.0] }, 0.24); if (s === "QUA-5") q = saisir(p, ry, EN, q, { d: pres(-0.06, 1.77, 1.52) });
    return { p, ry, pose: q, face: s === "QUA-5" && T < k.demande ? F("ferme", "inquiet", "pince") : s === "QUA-6" ? F("normal", "triste", "ferme") : F("grand", "haut", "pince"), etat: { saisit: ["miroir"], touche: ["g40"] } };
  }
  if (s === "QUA-7") { // il s'en va sur la pointe des pieds, et se retourne
    const j = trajet([[1.6, 2.5], [4.6, 1.9], [6.6, 0.2]], a - 0.55, 2.2, { arrivee: k.reponse - 0.12, ryFin: 0.6 }), q = suit(j, T, EN, undefined, { amp: 0.4, haut: { bg: [-0.35, 0.7, -0.9], bd: [-0.35, 0.7, -0.9] } }), l = nez(q.p, q.ry, [0.7, 3.2, -0.4], 0.8), v = k01(T, k.reponse - 0.35, k.reponse + 0.15); return { p: q.p, ry: q.ry, pose: { ...q.pose, tete: [l[0] * v, l[1] * v, 0] }, face: v > 0.3 ? FACE.triste : F("normal", "inquiet", "pince") };
  }
  if (s === "SOI-1") return tombe(T, chutes(d)[0], -1, 3.7); if (s === "SOI-2") return tombe(T, chutes(d)[1], 1, 3.1); if (s === "SOI-3") return tombe(T, chutes(d)[2], -1, 2.8);
  if (s === "SOI-4" || s === "SOI-5") { // assis, puis il se relève, les yeux sur le téléphone
    const lv = s === "SOI-5" ? k01(T, k.sonne2 + 0.1, k.sonne2 + 0.75) : 0, ry = 1.25, p: V3 = s === "SOI-5" ? [...ASSIS_N] : [-6.2, 0, 4.4], l = nez([p[0], -0.5 * (1 - lv), p[2]], ry, [0, 2.1, -0.7], 0.8), as: Pose = { ...PAR_TERRE, tete: l }, db = plante(p, ry, EN, { ...b0, torse: 0.35 * Math.sin(PI * lv), tete: l }, 0.24);
    return { p, ry, pose: { ...mixP(as, db, lv), y: mel(as.y ?? 0, db.y ?? 0, lv) + 0.42 * Math.sin(PI * lv) }, face: lv > 0.2 ? FACE.etonne : F("normal", "haut", "ferme"), posture: lv < 0.03 ? "assis" : "debout", etat: { saisit: ["sol"], glisse: true, enLair: lv > 0.02 && lv < 0.98 } };
  }
  if (s === "SOI-7" || s === "SOI-8" || s === "SOI-10" || s === "SOI-11" || s === "SOI-12") {
    const p: V3 = s === "SOI-10" || s === "SOI-11" ? [-2.05, 0, -0.5] : s === "SOI-8" ? [-2.1, 0, -0.5] : s === "SOI-12" ? [-2.3, 0, 0.35] : [...N1], ry = s === "SOI-12" ? 1.35 : s === "SOI-7" ? 0.55 : 0.85, h = s === "SOI-11" || s === "SOI-12" ? 2.4 : 3.1, l: [number, number, number] = s === "SOI-7" ? [0.3, -0.22, 0] : nez(p, ry, [0, h, -1.1], s === "SOI-12" ? 0.8 : 0.62) as [number, number, number], mo = s === "SOI-7" ? fen(T, k.cqui - 0.25, k.cqui + 0.05, k.finCqui + 0.3, k.finCqui + 0.7) : 0, re = s === "SOI-11" ? fen(T, k.genoux - 0.1, k.genoux + 0.15, k.genoux + 0.5, k.genoux + 0.9) : 0;
    let q: Pose = { ...b0, torse: -0.08 * re, tete: l, bd: mb(b0.bd, [-1.15, 0.0, -0.5], mo), bg: mb(b0.bg, [-0.6, 0.35, -0.9], re) }; if (s === "SOI-10") q.bg = [-0.5, -0.1, -1.0]; if (s === "SOI-12") q = { ...q, bg: [-0.2, 0.1, -0.35] };
    return { p, ry, pose: plante(p, ry, EN, q, 0.23), face: s === "SOI-7" ? (mo > 0.1 ? F("normal", "haut", "ferme") : FACE.etonne) : s === "SOI-8" ? (T > k.quelquun + 1.1 ? F("normal", "inquiet", "ferme") : F("normal", "haut", "ferme")) : s === "SOI-10" ? FACE.inquiet : s === "SOI-11" ? (re > 0.2 ? FACE.etonne : FACE.triste) : FACE.triste, ouv: s === "SOI-7" ? parle(d, T, "ecqui", "efincqui") : 0, etat: { glisse: true } };
  }
  if (s === "SOI-9") { // sur la pointe des pieds : il décroche à sa place
    const j = trajet([[N1[0] + 0.35, 0.05], [N2[0], N2[2]]], a - 0.25, 2.4, { arrivee: k.leve - 0.45, ryFin: 2.45 }), q = suit(j, T, EN), po = k01(T, k.leve - 0.5, k.leve - 0.14), la = k01(T, k.leve + 0.6, k.leve + 0.95), po2 = po * (1 - la); let pose: Pose = q.pose; const g = corps60(d, T, s)!, c = combineA(d, Math.min(T, k.leve + 0.66), s, squelette(g.p, g.ry, g.pose, E6));
    pose = { ...pose, tete: nez(q.p, q.ry, [0, 2.5, -0.8], 0.9), torse: 0.12 * po2 }; if (T > j.t1 - 0.1) { const pe = 0.1 * po2, st = plante([q.p[0], 0, q.p[2]], q.ry, EN, { ...pose, y: pe }, 0.2); pose = { ...st, pg: 0.5 * po2, pd: 0.5 * po2 }; } if (po2 > 0) pose = saisir(q.p, q.ry, EN, pose, { d: c }, po2);
    return { p: q.p, ry: q.ry, pose, face: T > k.leve - 0.2 ? FACE.etonne : FACE.decide, etat: { touche: ["g60"], glisse: true, enLair: po2 > 0.05 } };
  }
  if (s === "QUI-1" || s === "QUI-2" || s === "QUI-3") {
    const j = jMonte(d), q = suit(j, T, EN, (x, z) => Math.max(yEsc(x, z), yEsc(x + 0.14, z))), arr = k01(T, k.et + 0.1, k.et + 0.65); if (s === "QUI-1") { const ry = melAngle(q.ry, 0.1, arr); return { p: q.p, ry, pose: T > j.t1 + 0.1 ? plante(q.p, ry, EN, { ...b0, tete: nez(q.p, ry, [0, 2.2, -1.2], arr * 0.8) }, 0.2) : q.pose, face: arr > 0.4 ? F("normal", "haut", "ferme") : FACE.decide, plus: vivant(0.5), etat: { glisse: arr > 0 } }; }
    const p: V3 = [...REPOND], ry = s === "QUI-2" ? -0.38 : -0.2;
    if (s === "QUI-2") return { p, ry, pose: plante(p, ry, EN, { ...b0, tete: nez(p, ry, [0, 2.4, -1.2], 0.75) }, 0.2), face: F("normal", "haut", "ferme"), plus: vivant(0.6) };
    // le silence : il va répondre (c'est facile), il ouvre la bouche… et il n'y a rien
    const t0 = k.finVenges, ins = fen(T, t0 - 0.35, t0 + 0.25, t0 + 0.7, t0 + 1.5), ouvre = fen(T, t0 + 0.32, t0 + 0.6, t0 + 1.55, t0 + 1.9), ch = k01(T, t0 + 0.9, t0 + 1.3), bas = k01(T, t0 + 1.85, t0 + 2.5), g = 0.42 * Math.sin((T - t0 - 0.9) * 2.1) * ch * (1 - bas), le = fen(T, t0 + 0.15, t0 + 0.75, t0 + 1.7, t0 + 2.6), res = 0.02 * Math.sin(T * 1.9);
    const pose = plante(p, ry, EN, { ...b0, y: 0.012 * ins, torse: -0.07 * ins + 0.09 * bas + res, tete: [-0.22 * (1 - ch) + 0.5 * g, -0.05 * ins - 0.1 * ch * (1 - bas) + 0.24 * bas, 0.05 * g], bd: mb([0.02, 0.1, -0.2], [-0.62, 0.02, -1.15], le), bg: [0.04 + res, 0.1, -0.22 - 0.1 * bas] }, 0.2);
    const face = T < t0 + 0.32 ? F("normal", "haut", "ferme", [-0.3, 0]) : bas > 0.45 ? F("bas", "triste", "ferme", [0, 0.5]) : ch > 0.4 ? F("haut", "inquiet", ouvre > 0.4 ? "o" : "pince", [borne(1.6 * g, -0.6, 0.6), -0.45]) : F("normal", "haut", "o", [-0.2, 0]);
    return { p, ry, pose, face, plus: vivant(1), etat: { glisse: true } };
  }
  // ---- la vis : la photo, puis il monte
  const [x, z] = surVis(A_PHOTO), y = yVis(x, z), p: V3 = [x, y, z];
  if (s === "GRA-2") { // il lève la photo devant lui : le grand n'a plus de visage
    const ry = EST - 0.15, q = plante(p, ry, EN, { ...b0, torse: 0.02, tete: [-0.2, 0.06 + 0.012 * Math.sin(T * 1.8), 0.03] }, 0.2), bt = squelette(p, ry, q, EN).torse; return { p, ry, pose: saisir(p, ry, EN, q, { d: pt(bt, [LEVEE[0] - 0.3, LEVEE[1] - 0.38, LEVEE[2] - 0.05]) }, 1), face: FACE.triste, plus: vivant(0.8), etat: { saisit: ["marche"] } };
  }
  if (s === "GRA-1") {
    const so = k01(T, a + 0.1, a + 0.75), ry = EST - 0.7, q = plante(p, ry, EN, { ...b0, torse: 0.05, tete: [0.02, mel(0.1, 0.44, so) + 0.01 * Math.sin(T * 1.8), 0], bg: mb([0.05, 0.1, -0.4], [-0.72, -0.12, -1.0], so), bd: mb([0.05, 0.1, -0.4], [-0.72, -0.12, -1.0], so) }, 0.2); const bt = squelette(p, ry, q, EN).torse, pm = PHOTO(so);
    return { p, ry, pose: saisir(p, ry, EN, q, { g: pt(bt, [0.45, pm[1] - 0.06, pm[2] - 0.05]), d: pt(bt, [-0.45, pm[1] - 0.06, pm[2] - 0.05]) }, 1), face: F("bas", "inquiet", "ferme"), plus: vivant(0.8), etat: { saisit: ["marche"] } };
  }
  const q = suit(jVis(d), T, EN, solVis, { amp: 0.6 }); return { p: q.p, ry: q.ry, pose: { ...q.pose, torse: (q.pose.torse ?? 0) + 0.07, tete: [0.25, 0.12, 0] }, face: FACE.vide, plus: vivant(0.8), n: niveau(d, T) };
}
/** Où est la photo, dans le repère de son buste (`so` 0 → 1 : il la sort). */
export const PHOTO = (so: number): V3 => [0, mel(0.42, 0.6, so), mel(0.72, 0.92, so)];
/** Puis il la lève à hauteur d'œil, de la main droite. */
export const LEVEE: V3 = [-0.94, 1.3, 0.78];
/** D'où part ce qu'il lâche en montant, à l'instant `t`. */
export const lache = (d: Donnees, t: number, i: number): V3 => { const q = suit(jVis(d), t, EN, solVis, { amp: 0.6 }), c = i % 2 ? 1 : -1; return [q.p[0] - 0.15 + 0.34 * c * -Math.sin(q.ry) * 0, q.p[1] + 0.85 + 0.25 * alea(i), q.p[2] + 0.38 * c]; };
export type Joueurs = { nino: ActeurM; g40: ActeurM | null; g60: ActeurM | null };
/** Le téléphone de la 60 : il tremble quand il sonne ; décroché, son combiné n'est plus dessus (il est dessiné par `objets.ts`). */
function telephone(a: ActeurM, tremble: number, sans: boolean): ActeurM {
  const p0 = a.plus; if (!p0) return a; return { ...a, plus: (L, sq, T) => {
    const G = liste(); p0(G, sq, T); const J = tr(tr(sq.torse, [0, 0.36, 0.4]), [0.014 * tremble * Math.sin(T * 71), 0.016 * tremble * Math.abs(Math.sin(T * 63)), 0], [0, 0, 0.12 * tremble * Math.sin(T * 66)]).multiply(tr(sq.torse, [0, 0.36, 0.4]).invert()), bouge = <X extends { m: typeof J }>(x: X): X => (tremble ? { ...x, m: x.m.clone().premultiply(J) } : x), n = G.b.length;
    G.b.forEach((x, i) => { if (sans && i >= n - 3) return; L.b.push(i >= n - 5 ? bouge(x) : x); }); G.c.forEach((x) => L.c.push(bouge(x))); L.s.push(...G.s); L.p.push(...G.p);
  } };
}
const CACHE = new WeakMap<object, { T: number; j: Joueurs }>();
/** Elle, sans à-coup (la vraie et son reflet). */
/** Version 2 : le masque. Il le relève lui-même devant la vitre, juste avant « T'es qui, toi ? ». */
const habit40 = (d: Donnees, T: number): { masque: number; vent: V3 } => { const k = K(d), u = v2(d) ? T - k.arrete - 0.02 : -1, w = u > 0 ? Math.exp(-u / 0.4) : 0; return { masque: 1 - k01(T, k.miroir2 + 0.12, k.miroir2 + 0.55), vent: [-1.9 * w + 0.05, 0.3 * w, -1.9 * w + 0.1] }; };
function la40(d: Donnees, T: number): Corps | null { return doux(d, T, "etages-40", (t) => corps40(d, t, H.seg(d, t) as Seg), ECH.g40); }
export function jeu(d: Donnees, T: number): Joueurs {
  const c = CACHE.get(d); if (c && c.T === T) return c.j; const D60 = duel60(d, T), D40 = duel40(d, T); if (D60) { const j: Joueurs = { nino: D60.nino, g40: null, g60: D60.g60 }; CACHE.set(d, { T, j }); return j; }
  const s = H.seg(d, T) as Seg, a = doux(d, T, "etages-nino", (t) => corpsNino(d, t, H.seg(d, t) as Seg), ECH.nino)!, b = la40(d, T), g = doux(d, T, "etages-60", (t) => corps60(d, t, H.seg(d, t) as Seg), ECH.g60), f = (q: Corps) => ({ ouv: q.ouv ?? 0, rx: q.rx, etat: q.etat, posture: q.posture, plus: q.plus });
  const j: Joueurs = { nino: D40?.nino ?? rampe60(d, T) ?? perso("nino", a.p, a.ry, a.pose, a.face, { ...f(a), n: a.n ?? 41, ...(v2(d) && s.startsWith("QUA-") && T > D4(d).prise ? { habit: { capuche: 0 } } : {}) }), g40: D40?.g40 ?? (b && perso("g40", b.p, b.ry, b.pose, b.face, { ...f(b), n: 40, habit: habit40(d, T) })), g60: g && telephone(perso("g60", g.p, g.ry, g.pose, g.face, { ...f(g), n: 60 }), decroche(d, T) ? 0 : sonne(d, T), decroche(d, T)) };
  CACHE.set(d, { T, j }); return j;
}
