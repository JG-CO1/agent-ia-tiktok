/** « Le mur » — ce qui bouge : ballon, fauteuil, lampadaire, camion, œil dans la fente, météo, chat sur la barre, et LE MUR QUI EXPLOSE brique par brique. PUR. */
import { feuilles, impacts, lampadaire, neige, nuance, pluie, poussiere, gouttes, eclats } from "../atelier/decors";
import { bx, cy, liste, pq, repereEcran, sp, tube, type ListeO } from "../atelier/dessin";
import { texHaloChaud } from "../atelier/toile";
import { PI, alea, borne, fen, k01, mel, tr, type V3 } from "../fleurs/poses";
import { chat } from "../sapin/objets";
import { boutJeune, cibleArret } from "./acteurs";
import { BANC, BUT, E, EP, FENTE, GANTS0, HM, LAMPE, balle, chaise, lampe, matChaise, seg, type Balle, type Donnees } from "./histoire";
import { PANNEAU, SCORE, cartons, panneau } from "./lieux";
import { C, ballonA, camion, fauteuil, gant, oeilFente } from "./objets";
import { texMarques, texPhoto, texScore } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const N = false as const;
const RUES = ["rue", "rueNeige", "crete", "tout"];

/** Le camion : il démarre et s'éloigne dans l'impasse. */
export const camionP = (d: Donnees, T: number): { p: V3; ry: number; roue: number } => { const u = T - E(d).c.pote, x = 0.9 * u + 0.4 * u * u; return { p: [2.7 + 0.42 * x, 0, 13.6 + 0.86 * x], ry: 0.44, roue: x / 0.5 }; };
// ------------------------------------------------------------------ Solides qui bougent
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = seg(d, T), c = chaise(d, T);
  if (RUES.includes(ou)) lampadaire(L, LAMPE, PI / 2, lampe(d, T), 5.6);
  if (c && ou !== "photoNB" && ou !== "photoC") fauteuil(L, matChaise(c), c.roue);
  if (s === "pote") { const q = camionP(d, T); camion(L, tr(null, q.p, [0, q.ry, 0]), q.roue, Math.sin(T * 8)); cartons(L); }
  return L;
}

// ------------------------------------------------------------------ Le mur qui explose
type Brique = { p: V3; c: string; t: number; v: V3; r: V3; s: V3 };
const IMPACT: V3 = [0.25, 2.5, 0];
const BRIQUES: Brique[] = (() => {
  const r: Brique[] = [], marche = (x: number) => (Math.abs(x) < 5.24 ? 0 : [1.4, 2.7, 3.9, 4.9, 5.7][Math.min(4, Math.floor((Math.abs(x) - 5.24) / 0.62))]);
  for (let j = 0; j < 23; j++) for (let i = -11; i <= 11; i++) {
    const x = i * 0.62 + (j % 2 ? 0.31 : 0), y = 0.13 + j * 0.26, k = r.length;
    if (y < marche(x) || (j < 2 && Math.abs(x - BANC.x) < 0.9)) continue;
    const dx = x - IMPACT[0], dy = y - IMPACT[1], q = Math.hypot(dx, dy), f = 1.25 / (1 + q * 0.13);
    r.push({ p: [x, y, 0], c: nuance("#B85A3E", 0.8 + 0.36 * alea(k * 3.7)), t: q / 24, v: [dx * (1.0 + 0.7 * alea(k)) + (alea(k * 5) - 0.5) * 2.2, 2.6 + dy * 0.9 + 3.2 * alea(k * 7), (3.6 + 4.6 * alea(k * 11)) * f], r: [alea(k * 13) * 9 - 4.5, alea(k * 17) * 7 - 3.5, alea(k * 19) * 9 - 4.5], s: [0.612, 0.252, EP * 2] });
  }
  for (let i = -8; i <= 8; i++) { const x = i * 0.9, k = 900 + i; r.push({ p: [x, HM - 0.04, 0], c: "#C9B9A2", t: Math.hypot(x, 3.5) / 24, v: [x * 1.1, 5.5 + 2 * alea(k), 5 + 3 * alea(k * 3)], r: [alea(k) * 6 - 3, 1, alea(k * 5) * 6 - 3], s: [0.86, 0.2, 0.9] }); }
  return r;
})();
/** Temps du ralenti : l'éclatement est franc, puis tout flotte, puis tout retombe. */
const ralenti = (u: number) => (u <= 0 ? 0 : u < 0.1 ? u : u < 1.05 ? 0.1 + (u - 0.1) * 0.34 : 0.423 + (u - 1.05) * 1.35);
export function briques(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const t0 = E(d).boum, G = 11;
  for (const [i, b] of BRIQUES.entries()) {
    const u = ralenti(T - t0 - b.t);
    if (u <= 0) { bx(L, b.p, b.s, b.c, "beton", undefined, null, undefined, N); continue; }
    let x = b.p[0] + b.v[0] * u, z = b.p[2] + b.v[2] * u, y = b.p[1] + b.v[1] * u - (G / 2) * u * u;
    // elles s'écartent d'Adam et de l'objectif
    const da = x + 0.95, za = 1 - borne(Math.abs(z - 6.6) / 2.6); if (za > 0 && Math.abs(da) < 1.35) x = -0.95 + Math.sign(da || 1) * mel(Math.abs(da), 1.35, za);
    const dc = Math.hypot(x - cam.pos[0], y - cam.pos[1], z - cam.pos[2]); if (dc < 2.7 || z > cam.pos[2] - 2.2) continue;
    const pose = y < 0.14; if (pose) { y = 0.13; const h = b.p[1] - 0.13, tc = (b.v[1] + Math.sqrt(b.v[1] ** 2 + 2 * G * h)) / G, ex = 0.25 * (1 - Math.exp(-(u - tc) * 5)); x = mel(x, b.p[0] + b.v[0] * (tc + ex), 1); z = b.p[2] + b.v[2] * (tc + ex); }
    if (Math.abs(x + 0.95) < 0.9 && Math.abs(z - 6.6) < 0.9) continue;
    const e = i % 3 === 0 ? 0.62 : 1;
    bx(L, [x, y, z], [b.s[0] * e, b.s[1], b.s[2] * (i % 2 ? 0.55 : 0.8)], b.c, "beton", pose ? [0, b.r[1] * 1.7, 0] : [b.r[0] * u, b.r[1] * u, b.r[2] * u], null, undefined, N);
  }
  const u = T - t0;
  if (u < 0) { pq(L, [0, 2.8, EP + 0.02], [14, 5.6], texMarques(), { alpha: true, rug: 0.95 }); panneau(L, tr(null, [PANNEAU[0], PANNEAU[1], EP + 0.1], [0, 0, -0.04])); pq(L, [SCORE[0], SCORE[1], EP + 0.03], [1.75, 1.1], texScore(), { alpha: true, rug: 0.95, r: [0, 0, 0.04] }); for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, w = 0.2 + 0.2 * alea(i * 3.1); bx(L, [s * (4.2 + 2.8 * alea(i * 1.3)), 5.9 - 3.4 * alea(i * 2.7) ** 1.6, EP + 0.08], [w, w * 0.9, 0.09], nuance("#3E7A34", 0.7 + 0.6 * alea(i * 5.3)), "herbe", [0, 0, alea(i * 9) * 1.5], null, undefined, N); } return; }
  { const w = ralenti(u - 0.1); panneau(L, tr(null, [PANNEAU[0] - 1.6 * w, Math.max(0.1, PANNEAU[1] + 4.6 * w - 5.5 * w * w), EP + 0.1 + 3.4 * w], [1.3 * w, 0.8 * w, -0.04 + 1.7 * w])); }
  // éclats de crépi, de lierre et de craie
  eclats(L, T, t0, [0.25, 2.6, 0.5], { n: 90, v: 7, dir: [0, 0.5, 0.9], c: ["#F2D8A8", "#C2684A", "#5E9A46", "#FFF6E0"], k: "mat", e: 0.2, temps: 0.42, plat: false });
  // poussière dorée : grosses bouffées qui s'ouvrent puis s'éclaircissent
  for (let i = 0; i < 30; i++) {
    const q = borne((u - 0.02 * (i % 6)) / (1.25 + 0.6 * alea(i))), a = alea(i * 3) * 2 * PI, r = 0.7 + 3.6 * alea(i * 7), x = 0.25 + Math.cos(a) * r * (0.5 + 0.8 * q), y = Math.max(0.4, 2.3 + Math.sin(a) * r * (0.45 + 0.4 * q)), z = 0.4 + 2.6 * q * alea(i * 11), e = (1.2 + 3.0 * q) * (0.7 + 0.6 * alea(i * 13)), o = 0.85 * k01(u, 0, 0.1) * (1 - q) ** 1.2;
    if (o < 0.03) continue;
    L.p.push({ m: tr(null, [x, y, z], [0, Math.atan2(cam.pos[0] - x, cam.pos[2] - z), 0], [e, e, 1]), tex: texHaloChaud(), alpha: true, opac: Math.round(o * 20) / 20, brut: 0.95 });
  }
  poussiere(L, T * 3, { c: [0, 2.6, 3], s: [7, 5, 7] }, 90, "#FFE09A", 1.5 * (1 - 0.6 * k01(u, 1.2, 2.4)));
}

/** Le tir de l'arrêt : il passe au ras de l'objectif et finit exactement dans le gant. */
function balleArret(d: Donnees, T: number): Balle | null {
  const e = E(d), q = cibleArret(d), a: V3 = [0.9, 0.7, 0.4], k = borne((T - e.tirFin) / (e.arret - e.tirFin)); if (T < e.tirFin) return null;
  const f = 1 - (1 - k) ** 1.25; return { p: [mel(a[0], q[0], f), mel(a[1], q[1], f) + 1.6 * f * (1 - f), mel(a[2], q[2], f)], rot: [-10 * (T - e.arret) + 0.2, 0.1, 0.3], etoile: true };
}
// ------------------------------------------------------------------ Tout le reste
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), s = seg(d, T), b = s === "arrete" ? balleArret(d, T) : balle(d, T);
  if (b && !(s === "arrete" && T >= e.arret)) ballonA(L, b);
  if (s === "affiche1") for (const c of [1, -1] as const) { const Q = tr(null, [-0.1 + c * 1.5, 5.75, -0.75], [PI, 0, -c * 0.26]); gant(L, tr(Q, [0, 0, 0], undefined, 3.1), c, 0.9); bx(L, [0, 1.1, 0], [0.85, 2.0, 0.6], C.survetR, "tissu", undefined, Q, undefined, N); }
  if (s === "affiche2") { bx(L, [FENTE[0], FENTE[1], EP + 0.02], [0.92, 0.4, 0.05], "#120E10", "mat", undefined, null, undefined, N); for (const c of [-1, 1]) bx(L, [FENTE[0] + 0.1 * c, FENTE[1] + 0.235 * c, EP + 0.04], [0.98, 0.09, 0.09], "#8E3E2A", "beton", [0, 0, 0.03], null, undefined, N); oeilFente(L, tr(null, [FENTE[0], FENTE[1], EP + 0.06], undefined, 1.75), 1, -0.6); }
  if (s === "crete") { // deux gants sortent de l'ombre ; ils viennent de renvoyer
    const k = k01(T, 0.05, 0.7), v = Math.sin(T * 9) * 0.05;
    for (const c of [1, -1] as const) {
      const M = tr(null, [GANTS0[0] - 0.25 * k, GANTS0[1] + 0.15 * v + 0.15 * (1 - k), GANTS0[2] + c * 0.52], [0, -PI / 2, 0]), Q = tr(M, [0, 0, 0], [PI + 0.35 - 0.5 * k, 0, c * (0.2 + 0.25 * k + v)]);
      gant(L, tr(Q, [0, 0, 0], undefined, 1.75), c, 0.9); bx(L, [0, 0.62, 0], [0.5, 1.1, 0.5], C.survetR, "tissu", undefined, Q, undefined, N); bx(L, [c * 0.26, 0.62, 0], [0.03, 1.1, 0.16], "#FFFFFF", "tissu", undefined, Q, undefined, N);
    }
    feuilles(L, T, { c: [0, 5, 1.5], s: [7, 7, 5] }, 10);
  }
  if (ou === "rue" || ou === "tout") feuilles(L, T, { c: [0, 3.2, 5], s: [11, 6.4, 9] }, 14, undefined, 0.8);
  if (["seul", "tape", "renvoie", "tire"].includes(s)) for (const [t0, p] of [[s === "seul" ? e.passe : s === "tape" ? e.tape1 : s === "tire" ? e.tire : e.renvoie, [-0.15, 0.1, 5]], ...(s === "tape" ? [[e.tape1 + 0.24, [0.75, 1.75, 0.5]], [e.tape2, [-0.15, 0.1, 5]], [e.tape2 + 0.24, [-0.7, 2.3, 0.5]], [e.tape3, [-0.15, 0.1, 5]]] : [])] as Array<[number, V3]>) eclats(L, T, t0, p, { n: 12, v: 2, dir: [0, 0.8, 0.3], c: ["#E0CDB0", "#C88A68"], k: "mat", e: 0.07, plat: false, sol: 0 });
  if (s === "revenu") { const k = fen(T, e.oeil, e.oeil + 0.07, e.oeil + 0.34, e.oeil + 0.42); oeilFente(L, tr(null, [FENTE[0], FENTE[1], EP + 0.05]), k, mel(-1, 1, k01(T, e.oeil + 0.12, e.oeil + 0.26))); }
  if (s === "vide") { // un corbeau s'envole du toit : il n'y a personne
    const k = k01(T, e.c.vide + 0.5, e.c.vide + 2.4), p: V3 = [mel(2.2, 6.5, k), mel(13.2, 16, k), -10.4], w = Math.sin(T * 17) * (k > 0.01 ? 0.7 : 0); sp(L, p, [0.34, 0.32, 0.62], "#1C1E28", "mat"); sp(L, [p[0] + 0.2, p[1] + 0.2, p[2] + 0.26], [0.26, 0.26, 0.26], "#1C1E28", "mat"); bx(L, [p[0] + 0.32, p[1] + 0.18, p[2] + 0.46], [0.08, 0.07, 0.2], "#F0A030", "mat", undefined, null, undefined, N); for (const c of [-1, 1]) bx(L, [p[0], p[1] + 0.1, p[2]], [1.0, 0.06, 0.4], "#262A38", "mat", [0, 0, c * w], tr(null, [c * 0.5, 0, 0]), undefined, N);
  }
  if (s === "herbe") for (let i = 0; i < 26; i++) { const x = 1.35 + 1.1 * alea(i * 3) + (i % 2 ? 0 : -2.9 - 0.4 * alea(i)), z = 5.0 + 0.9 * (alea(i * 5) - 0.5), h = 1.2 + 0.55 * alea(i * 7); bx(L, [x, h / 2, z], [0.12, h, 0.06], nuance("#8CB244", 0.8 + 0.4 * alea(i)), "herbe", [0.05 * Math.sin(T * 1.8 + i), alea(i) * 3, 0.12 * (alea(i * 9) - 0.5) + 0.05 * Math.sin(T * 1.5 + i)], null, undefined, N); }
  if (s === "lobe") { const k = T - e.ding; if (k > 0) eclats(L, T, e.ding, [-2.1, 5.55, 2.4], { n: 14, v: 2.4, c: ["#FFE8A0", "#FFFFFF"], k: "lum", e: 0.07, plat: false }); for (let i = 1; i < 7; i++) { const q = balle(d, T - i * 0.045); if (q && T - i * 0.045 > e.c.lobe + 0.02 && T < e.pied) sp(L, q.p, [0.42 - i * 0.05, 0.42 - i * 0.05, 0.42 - i * 0.05], "#FFD9A0", "verre"); } }
  if (s === "pluie") { pluie(L, T, { c: [0, 4, 4], s: [8, 9, 9] }, 260, "#D8E8FF", 0.14); impacts(L, T, { c: [0, 0, 5], s: [8, 1, 8] }, 40); gouttes(L, T, e.pluie1, [-0.4, 0.2, 4.8], { n: 30, v: 4, dir: [0, 0.9, -0.2], e: 0.11 }); }
  if (s === "neige") { neige(L, T, { c: [0, 4, 4], s: [8, 9, 9] }, 230, 1.5); gouttes(L, T, e.neige1, [-0.35, 1.2, 4.9], { n: 20, v: 2.4, dir: [0, 0.8, 0], c: "#FFFFFF", e: 0.11 }); }
  if (s === "creve") for (let i = 0; i < 9; i++) { const k = (T - e.creve - 0.03 * i) / 0.5; if (k > 0 && k < 1 && b) sp(L, [b.p[0] + (0.35 + 0.9 * k) * Math.cos(i * 0.7 - 0.4), 0.22 + 0.35 * k * alea(i), b.p[2] + (0.35 + 0.9 * k) * Math.sin(i * 0.7 - 0.4)], [0.16 * (1 - k) + 0.04, 0.16 * (1 - k) + 0.04, 0.16 * (1 - k) + 0.04], "#F6F2EA", "verre"); }
  if (s === "rustine") eclats(L, T, e.bond1, [0.35, 0.05, 7.5], { n: 12, v: 1.8, c: ["#E0CDB0"], k: "mat", e: 0.06, plat: false });
  if (s === "rien") { const k = T - e.attend - 0.1; if (k > -0.6) bx(L, [1.25 + 0.3 * Math.sin(k * 2.4), Math.max(0.02, 3.0 - 1.25 * (k + 0.6)), 8.2], [0.24, 0.02, 0.17], "#E8893A", "papier", [0.7 * Math.sin(k * 3), k * 2, 0.6 * Math.cos(k * 2.6)], null, undefined, N); for (let i = 0; i < 12; i++) { const x = ((alea(i) * 14 + T * 3.4 * (0.7 + alea(i * 3))) % 14) - 7; bx(L, [x, 0.12 + 0.3 * Math.abs(Math.sin(T * 5 + i)), 2 + 4.5 * alea(i * 5)], [0.17, 0.02, 0.12], ["#D8893A", "#B8542E"][i % 2], "papier", [T * 5 + i, i, T * 3], null, undefined, N); } }
  if (s === "grimpe") for (let i = 0; i < 4; i++) eclats(L, T, e.c.grimpe + 0.12 + i * 0.26, [-0.35 + (i % 2 ? 0.2 : -0.2), 1.6 + i * 1.1, 0.5], { n: 7, v: 1.2, dir: [0, -0.2, 0.7], c: ["#C2684A", "#E0CDB0"], k: "mat", e: 0.08, plat: false, g: i * 40 });
  if (["jardin", "tout"].includes(ou)) {
    for (let i = 0; i < 5; i++) { const x = -3 + 6 * alea(i * 3) + Math.sin(T * 0.9 + i * 2) * 1.1, y = (e.c.gaucher < T ? 3.1 : 1.3) + 0.5 * Math.sin(T * 1.7 + i), z = -3 - 3.5 * alea(i * 7) + Math.cos(T * 0.8 + i) * 0.7, w = 0.9 * Math.sin(T * 15 + i); for (const c of [-1, 1]) bx(L, [c * 0.08, 0, 0], [0.16, 0.02, 0.14], ["#FFFFFF", "#FFD23A"][i % 2], "papier", [0, 0, c * w], tr(null, [x, y, z], [0, T + i, 0]), undefined, N); }
    poussiere(L, T, { c: [0, 1.8, -4.5], s: [9, 3.4, 7] }, 40, "#FFF0C0", 1.2);
  }
  if (s === "fauteuil" && T > e.saute + 0.6) eclats(L, T, e.saute + 0.6, [-0.45, 0.1, -2.0], { n: 26, v: 2.6, dir: [0, 0.9, 0], c: ["#8CB244", "#C4BC5C", "#7A5530"], k: "mat", e: 0.12, plat: false });
  if (s === "gardienne") { if (T > e.couleur) eclats(L, T, e.couleur + 0.5, [0.3, 0.1, -0.2], { n: 34, v: 3, dir: [0.4, 0.8, 0.3], c: ["#72BE46", "#5AA83A", "#8A6A3E"], k: "mat", e: 0.12, plat: false }); L.p.push({ m: repereEcran(cam, 1.2, 0.5, 0.5, 1.02 + 0.55 * k01(T, e.couleur - 0.02, e.couleur + 0.42), 9 / 16), tex: texPhoto(), alpha: true, brut: 0.95, opac: 1, dessus: true }); const n = T < e.couleur, m = boutJeune(d, T), pr = 1 - k01(T, e.couleur + 0.05, e.couleur + 0.24), p: V3 = n ? [m[0] + 0.95, m[1] + 0.42, m[2] + 0.1] : [m[0] + 0.95 * pr, m[1] + 0.42 * pr, m[2] + 0.1]; ballonA(L, { p, rot: [T > e.couleur ? -5 * T : 0, 0, 0.3] }, 1); if (T < e.couleur) griser(L); }
  if (ou === "boum") briques(L, d, T, cam);
  if (["allez", "chat"].includes(s) || s === "arrete") leChat(L, d, T);
  if (s === "arrete") { // sillage du tir, herbe arrachée par la roue, gouttes de l'arrosage
    if (T < e.arret) for (let i = 1; i < 6; i++) { const q = balleArret(d, T - i * 0.03); if (q) sp(L, q.p, [0.5 - i * 0.07, 0.5 - i * 0.07, 0.5 - i * 0.07], "#FFE2B0", "verre"); }
    const c = chaise(d, T)!; for (let i = 0; i < 5; i++) eclats(L, T, e.tirFin + 0.18 + i * 0.1, [c.p[0] - 0.3 - 0.2 * i, 0.08, -7.1], { n: 14, v: 3.2, dir: [-0.6, 0.9, 0.5], c: ["#82C848", "#5AA83A", "#7A5530"], k: "mat", e: 0.13, plat: false, g: i * 50, temps: 0.8 });
    gouttes(L, T, e.arret, cibleArret(d), { n: 34, v: 3.4, dir: [-0.1, 0.5, 0.4], c: "#D8F2FF", e: 0.1 });
  }
  if (ou === "fete" || ou === "boum") { // confettis de fanions, papillons, ballons de baudruche
    if (s !== "boum" || T > e.boum + 0.5) for (const [i, c] of [C.orange, C.etoile, C.gant, "#E4506A"].entries()) { const x = (i % 2 ? 1 : -1) * (4.9 + 0.3 * i), y = 4.4 + 0.25 * Math.sin(T * 1.3 + i) + 0.3 * i, z = -4 - i * 1.1; sp(L, [x, y, z], [0.7, 0.86, 0.7], c, "lisse"); tube(L, [x, y - 0.44, z], [x * 0.97, 0.8, z], 0.03, "#FFFFFF"); }
    if (s === "question") poussiere(L, T, { c: [0, 1.8, -3], s: [8, 3.4, 8] }, 60, "#FFE2A0", 1.5);
  }
  if (s === "question") for (let i = 0; i < 6; i++) { const x = -4 + 8 * alea(i * 3) + 0.6 * T * (alea(i) - 0.3), y = 9 + 1.6 * alea(i * 5), w = 0.35 * Math.sin(T * 9 + i); for (const c of [-1, 1]) bx(L, [c * 0.17, 0, 0], [0.36, 0.03, 0.1], "#3A3048", "mat", [0, 0, c * (0.25 + w)], tr(null, [x, y, -12]), undefined, N); }
  return L;
}
/** Le chat de Rosa sur la barre ; d'un coup de patte il pousse une pelote : « il tire plus fort ». */
function leChat(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), p: V3 = [1.25, BUT.h + 0.1, BUT.z], k = fen(T, e.patte - 0.16, e.patte, e.patte + 0.2, e.patte + 0.5), v = T - e.patte, regard = T > e.arret - 0.6;
  chat(L, tr(null, p, [0, -0.25, 0], 0.98), { pose: "assis", tete: [regard ? 0.35 : -0.35 * fen(T, e.patte - 0.6, e.patte - 0.4, e.patte + 0.5, e.patte + 0.8) + 0.05 * Math.sin(T * 1.3), 0.15 + 0.35 * fen(T, e.patte - 0.1, e.patte + 0.1, e.patte + 0.6, e.patte + 0.9), 0.06], oeil: 0.2, q: T * 2.2, patte: k, bouche: 0 }, "#8A8E9A");
  const a: V3 = [0.55, BUT.h + 0.32, BUT.z + 0.14]; if (T > e.arret - 0.6) return;
  const vx = -0.5, vy = 1.5, vz = 3.4, q: V3 = v < 0 ? a : [a[0] + vx * v, Math.max(0.2, a[1] + vy * v - 6.5 * v * v), a[2] + vz * Math.min(v, 0.95)]; const M = tr(null, q, [v > 0 ? 7 * v : 0, 0, 0]); sp(L, [0, 0, 0], [0.42, 0.42, 0.42], "#E4506A", "laine", undefined, M); for (let i = 0; i < 5; i++) cy(L, [0, 0, 0], [0.435, 0.035, 0.435], i % 2 ? "#FF8AA0" : "#C23A54", "laine", [i * 0.7, 0, i * 1.1], M, undefined, N);
  if (v > 0) for (let i = 0; i < 6; i++) { const r = i / 6; sp(L, [mel(a[0], q[0], r), mel(a[1], q[1], r) + 0.5 * r * (1 - r) * Math.min(1, v * 2), mel(a[2], q[2], r)], [0.05, 0.05, 0.05], "#E4506A", "laine"); }
}
/** Photo en noir et blanc : le ballon perd ses couleurs. */
function griser(L: ListeO): void { for (const x of [...L.s, ...L.b]) { if (!x.c.startsWith("#")) continue; const n = parseInt(x.c.slice(1), 16), v = Math.round(0.3 * ((n >> 16) & 255) + 0.55 * ((n >> 8) & 255) + 0.15 * (n & 255)).toString(16).padStart(2, "0"); x.c = `#${v}${v}${v}`; } }
