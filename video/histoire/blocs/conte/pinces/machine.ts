/** « Gaston » (pinces) — la machine à pinces : socle avec trappe, montants au néon, toit, joystick ; la pince ; la vitre (reflets, fissures, buée). */
import { PI, mel, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, pq, tube, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { FENTE, JOY, MX, MZ, PLANCHER, RAIL, TRAPPE, VITRE_H, type EtatPince } from "./histoire";
import { so } from "./peluches";
import { ROSE, TURQ, texFissures, texHaloDe, texNeon, texVitre } from "./toile";

const FR = "#C22A62", FR2 = "#8E1C4C", RO = "#FF6FBC", TU = "#5CF0E4";
/** Bâti fixe. `casse` : après l'explosion (plus de vitres, éclats restés dans les cadres). */
export function machine(L: ListeO, casse = false): void {
  const h = PLANCHER, z1 = MZ + 0.08, x1 = MX + 0.08;
  // socle creux : quatre faces, la trappe est un vrai trou
  bx(L, [0, h - 0.07, 0], [2 * x1, 0.14, 2 * z1], FR2, "lisse", undefined, null, undefined, "plancher");
  bx(L, [0, 0.05, 0], [2 * x1 + 0.1, 0.1, 2 * z1 + 0.1], "#3A1630", "lisse", undefined, null, undefined, "socle");
  bx(L, [0, h / 2, -z1 + 0.05], [2 * x1, h, 0.1], FR, "lisse", undefined, null, undefined, "socle");
  for (const s of [-1, 1]) bx(L, [s * (x1 - 0.05), h / 2, 0], [0.1, h, 2 * z1], FR, "lisse", undefined, null, undefined, "socle");
  const T0 = TRAPPE.x - TRAPPE.l / 2, T1 = TRAPPE.x + TRAPPE.l / 2;
  bx(L, [(-x1 + T0) / 2, h / 2, z1 - 0.05], [T0 + x1, h, 0.1], FR, "lisse", undefined, null, undefined, "socle");
  bx(L, [(T1 + x1) / 2, h / 2, z1 - 0.05], [x1 - T1, h, 0.1], FR, "lisse", undefined, null, undefined, "socle");
  bx(L, [TRAPPE.x, (TRAPPE.y1 + h) / 2, z1 - 0.05], [TRAPPE.l, h - TRAPPE.y1, 0.1], FR, "lisse", undefined, null, undefined, false);
  bx(L, [TRAPPE.x, 0.45, 0.4], [TRAPPE.l, 0.8, 0.05], "#1C0A1A", "mat", undefined, null, undefined, false); // fond noir de la trappe
  for (const x of [T0, T1]) bx(L, [x, 0.48, z1], [0.09, 0.86, 0.06], "#F2D06A", "metal", undefined, null, undefined, false);
  bx(L, [TRAPPE.x, TRAPPE.y1 + 0.02, z1], [TRAPPE.l + 0.16, 0.09, 0.07], "#F2D06A", "metal", undefined, null, undefined, false);
  bx(L, [TRAPPE.x, 0.09, z1 + 0.06], [TRAPPE.l + 0.16, 0.08, 0.2], "#F2D06A", "metal", undefined, null, undefined, false);
  // losanges et ampoules du socle
  for (let i = 0; i < 3; i++) bx(L, [0.12 + i * 0.42, 0.46, z1 + 0.012], [0.24, 0.24, 0.02], i % 2 ? "#5CC8C0" : "#F6D9E6", "lisse", [0, 0, PI / 4], null, undefined, false);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [s * (x1 + 0.012), 0.46, -1.05 + i * 0.7], [0.02, 0.26, 0.26], i % 2 ? "#5CC8C0" : "#F6D9E6", "lisse", [PI / 4, 0, 0], null, undefined, false);
  for (let i = 0; i < 5; i++) bx(L, [-1.2 + i * 0.6, 0.46, -z1 - 0.012], [0.28, 0.28, 0.02], i % 2 ? "#5CC8C0" : "#F6D9E6", "lisse", [0, 0, PI / 4], null, undefined, false);
  // montants et tubes au néon
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    bx(L, [x * MX, (h + VITRE_H) / 2, z * MZ], [0.13, VITRE_H - h, 0.13], "#D8DCE6", "metal", undefined, null, undefined, "montant");
    cy(L, [x * (MX + 0.09), (h + VITRE_H) / 2, z * (MZ + 0.09)], [0.075, VITRE_H - h - 0.12, 0.075], x * z > 0 ? TU : RO, "lum", undefined, null, 1.75, false);
  }
  for (const [y, c] of [[h + 0.03, RO], [VITRE_H - 0.03, TU]] as Array<[number, string]>) for (const s of [-1, 1]) {
    bx(L, [0, y, s * (MZ + 0.06)], [2 * MX, 0.09, 0.09], "#C8CCD6", "metal", undefined, null, undefined, false);
    bx(L, [s * (MX + 0.06), y, 0], [0.09, 0.09, 2 * MZ], "#C8CCD6", "metal", undefined, null, undefined, false);
    tube(L, [-MX, y, s * (MZ + 0.12)], [MX, y, s * (MZ + 0.12)], 0.05, c, "lum", 1.6);
    tube(L, [s * (MX + 0.12), y, -MZ], [s * (MX + 0.12), y, MZ], 0.05, c, "lum", 1.6);
  }
  // toit, plafonnier, neige, enseigne
  const t = VITRE_H;
  bx(L, [0, t + 0.2, 0], [3.56, 0.4, 3.12], FR, "lisse", undefined, null, undefined, "toit");
  bx(L, [0, t - 0.012, 0], [2.3, 0.03, 1.8], "#FFF0D8", "lum", undefined, null, 1.15, false);
  bx(L, [0, t + 0.45, -0.1], [3.62, 0.14, 2.9], "#EEF4FF", "neige", undefined, null, undefined, false);
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) so(L, [-1.62 + i * 0.25, t + 0.2, s * 1.59], [0.13, 0.13, 0.13], i % 2 ? "#FFD98A" : "#FFF6E0", "lum", undefined, null, 1.7);
  for (let i = 0; i < 11; i++) for (const s of [-1, 1]) so(L, [s * 1.81, t + 0.2, -1.3 + i * 0.26], [0.13, 0.13, 0.13], i % 2 ? "#FFD98A" : "#FFF6E0", "lum", undefined, null, 1.7);
  for (const s of [-1, 1]) { bx(L, [0, t + 1.0, s * 1.3], [3.5, 1.06, 0.16], "#3A1648", "lisse", undefined, null, undefined, "enseigne"); pq(L, [0, t + 1.0, s * 1.39], [3.4, 0.98], texNeon("LA GRANDE", "PINCE"), { r: [0, s > 0 ? 0 : PI, 0], lum: 1.25 }); }
  bx(L, [0, t + 1.56, 1.3], [3.56, 0.1, 0.3], "#EEF4FF", "neige", undefined, null, undefined, false);
  for (const z of [-0.55, 0.55]) bx(L, [0, RAIL + 0.1, z], [3.1, 0.07, 0.08], "#AEB4C0", "metal", undefined, null, undefined, false);
  // pupitre : joystick, bouton, fente
  bx(L, [JOY[0] + 0.1, 0.55, 1.75], [0.98, 1.1, 0.52], FR2, "lisse", undefined, null, undefined, "pupitre");
  bx(L, [JOY[0] + 0.1, 1.12, 1.76], [1.06, 0.08, 0.6], "#F2D06A", "metal", undefined, null, undefined, "pupitre");
  bx(L, [JOY[0] + 0.1, 1.42, 1.51], [0.98, 0.56, 0.1], "#5A1238", "lisse", undefined, null, undefined, "pupitre");
  bx(L, [FENTE[0], FENTE[1], FENTE[2] + 0.012], [0.26, 0.4, 0.05], "#D8DCE6", "metal", undefined, null, undefined, false);
  bx(L, [FENTE[0], FENTE[1] + 0.02, FENTE[2] + 0.04], [0.045, 0.27, 0.02], "#120812", "mat", undefined, null, undefined, false);
  tube(L, [FENTE[0] - 0.17, FENTE[1] + 0.23, FENTE[2] + 0.02], [FENTE[0] + 0.17, FENTE[1] + 0.23, FENTE[2] + 0.02], 0.03, TU, "lum", 1.7);
  cy(L, [JOY[0] + 0.36, 1.2, 1.84], [0.2, 0.1, 0.2], "#FF4A3A", "lum", undefined, null, 1.2, false);
  if (casse) for (let i = 0; i < 26; i++) { // éclats restés dans les cadres
    const z = i % 2 ? MZ : -MZ, a = (i * 0.618) % 1, haut = i % 3 === 0;
    bx(L, [mel(-1.5, 1.5, a), haut ? t - 0.12 : h + 0.13, z], [0.16 + 0.1 * a, 0.26, 0.02], "#D6F2FF", "verre", [0, 0, a * 3], null, undefined, false);
  }
}
/** Battant de la trappe : charnière en haut, ouvert de `a` vers l'extérieur. */
export function trappe(L: ListeO, a: number): void {
  const M = tr(null, [TRAPPE.x, TRAPPE.y1 - 0.02, MZ + 0.1], [-a, 0, 0]);
  bx(L, [0, -0.36, 0], [TRAPPE.l - 0.12, 0.7, 0.04], "#54D6CC", "lisse", undefined, M, undefined, false);
  bx(L, [0, -0.36, 0.03], [TRAPPE.l - 0.36, 0.44, 0.02], "#8CF0E8", "lisse", undefined, M, undefined, false);
  bx(L, [0, -0.62, 0.05], [0.4, 0.06, 0.06], "#F2D06A", "metal", undefined, M, undefined, false);
}
/** Manche du joystick penché de (ax, az) ; renvoie la boule. */
export function joystick(L: ListeO, ax: number, az: number): V3 {
  const M = tr(null, [JOY[0], 1.15, JOY[2]], [az, 0, ax]);
  cy(L, [0, 0.02, 0], [0.26, 0.06, 0.26], "#2A2630", "mat", undefined, M, undefined, false);
  cy(L, [0, 0.15, 0], [0.05, 0.28, 0.05], "#D8DCE6", "metal", undefined, M, undefined, false);
  so(L, [0, 0.32, 0], [0.19, 0.19, 0.19], "#FF4A3A", "lisse", undefined, M);
  return [JOY[0] - Math.sin(ax) * 0.32, 1.15 + 0.32, JOY[2] + Math.sin(az) * 0.32];
}
/** La pince : chariot, câble, moyeu, quatre griffes. */
export function pince(L: ListeO, e: EtatPince, T: number, rot = 0.4): void {
  const tx = e.tremble * 0.028 * Math.sin(T * 63), tz = e.tremble * 0.02 * Math.sin(T * 51);
  bx(L, [e.x, RAIL + 0.1, e.z], [0.16, 0.06, 1.3], "#C8CCD6", "metal", undefined, null, undefined, false);
  bx(L, [e.x, RAIL + 0.02, e.z], [0.5, 0.2, 0.42], "#F2C23C", "lisse", undefined, null, undefined, false);
  cy(L, [e.x, RAIL - 0.1, e.z], [0.2, 0.1, 0.2], "#3A3642", "metal", undefined, null, undefined, false);
  const l = RAIL - 0.12 - e.y, c: V3 = [e.x + Math.sin(e.bal) * l + tx, e.y, e.z + tz];
  const a: V3 = [e.x, RAIL - 0.12, e.z], m: V3 = [(a[0] + c[0]) / 2 + tx * 1.6, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2 + tz * 2];
  for (const [p, q] of [[a, m], [m, [c[0], c[1] + 0.2, c[2]] as V3]] as Array<[V3, V3]>) { tube(L, p, q, 0.055, "#E8ECF4", "metal"); }
  const M = tr(null, c, [tz * 3, rot + 0.1 * Math.sin(T * 2), -e.bal + tx * 2]);
  cy(L, [0, 0.16, 0], [0.2, 0.12, 0.2], "#8A8E9A", "metal", undefined, M, undefined, false);
  cy(L, [0, 0.03, 0], [0.42, 0.2, 0.42], "#E2E6EE", "metal", undefined, M, undefined, false);
  cy(L, [0, 0.05, 0], [0.45, 0.06, 0.45], RO, "lum", undefined, M, 1.8, false);
  so(L, [0, -0.08, 0], [0.34, 0.24, 0.34], "#B4BAC6", "metal", undefined, M);
  for (let i = 0; i < 4; i++) {
    const G = tr(M, [0, -0.03, 0], [0, (i * PI) / 2, 0]), o = mel(0.3, 1.0, e.ouv), r1 = 0.15 + Math.sin(o) * 0.4, y1 = -Math.cos(o) * 0.4 - 0.02, b = mel(-0.42, 0.12, e.ouv), r2 = r1 + Math.sin(b) * 0.4, y2 = y1 - Math.cos(b) * 0.4;
    const barre = (z0: number, y0: number, z1: number, yb: number, e0: number) => { const d = Math.hypot(z1 - z0, yb - y0); bx(L, [0, (y0 + yb) / 2, (z0 + z1) / 2], [e0, d + 0.03, 0.075], "#DDE2EC", "metal", [Math.atan2(z1 - z0, yb - y0), 0, 0], G, undefined, false); };
    barre(0.13, 0, r1, y1, 0.12); barre(r1, y1, r2, y2, 0.1);
    so(L, [0, y1, r1], [0.15, 0.15, 0.15], "#8A8E9A", "metal", undefined, G);
    barre(r2, y2, r2 - 0.11, y2 - 0.07, 0.1);
  }
}
type Cam = { pos: V3 };
/** Les quatre vitres : reflets légers, tournés vers la caméra ; `fiss` 0…5 sur la vitre avant ; `sauf` : vitre contre l'objectif, non dessinée. */
export function vitres(L: ListeO, cam: Cam, fiss = 0): void {
  const y = (PLANCHER + VITRE_H) / 2, h = VITRE_H - PLANCHER - 0.1;
  const pan = (p: V3, ry: number, l: number, g: number, n: V3) => {
    const k = (cam.pos[0] - p[0]) * n[0] + (cam.pos[2] - p[2]) * n[2];
    if (Math.abs(k) < 0.25) return;
    pq(L, p, [l, h], texVitre(g), { r: [0, k > 0 ? ry : ry + PI, 0], alpha: true, brut: 0.62 });
  };
  pan([0, y, MZ], 0, 2 * MX - 0.12, 0, [0, 0, 1]);
  pan([0, y, -MZ], PI, 2 * MX - 0.12, 0.5, [0, 0, -1]);
  pan([MX, y, 0], PI / 2, 2 * MZ - 0.12, 0.8, [1, 0, 0]);
  pan([-MX, y, 0], -PI / 2, 2 * MZ - 0.12, 0.3, [-1, 0, 0]);
  if (fiss > 0) pq(L, [0, y, MZ + (cam.pos[2] > MZ ? 0.01 : -0.01)], [2 * MX - 0.12, h], texFissures(Math.min(5, Math.ceil(fiss))), { r: [0, cam.pos[2] > MZ ? 0 : PI, 0], alpha: true, brut: 1.15 });
}
/** Buée ronde sur la vitre avant. */
export const buee = (L: ListeO, x: number, y: number, r: number, o: number, cam: Cam): void => { if (o > 0.02) pq(L, [x, y, MZ - 0.02], [r, r * 0.86], texHaloDe("226,240,250"), { r: [0, cam.pos[2] > MZ ? 0 : PI, 0], alpha: true, brut: 0.8, opac: Math.round(o * 20) / 20 }); };
/** Lueurs des néons sur l'air froid. */
export function lueurs(L: ListeO, cam: Cam, k: number): void {
  for (const [x, z, c] of [[-1.7, 1.5, ROSE], [1.7, 1.5, TURQ], [1.7, -1.5, ROSE], [-1.7, -1.5, TURQ]] as Array<[number, number, string]>) pq(L, [x, 3.0, z], [1.5, 5.2], texHaloDe(c), { r: [0, Math.atan2(cam.pos[0] - x, cam.pos[2] - z), 0], alpha: true, additif: true, brut: 0.5, opac: Math.round(0.3 * k * 20) / 20 });
}
export { nuance };
export type { M4 };
