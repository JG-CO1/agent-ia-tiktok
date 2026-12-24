/** Humour-cache-cache — textes et images dessinés au canevas (aucune image externe, aucune marque, aucune institution réelle). */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texPanneau, texture, user } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";
const PI = Math.PI, al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const texSigne = (lignes: string[], fond: string, encre: string, ratio = 0.5, bord = encre): THREE.CanvasTexture => texPanneau({ lignes, fond, encre, bord, ratio, neuf: true });
export const texEnseigne = (l: string, fond: string, encre = "#FFF4DC", r = 0.18): THREE.CanvasTexture => texture(`ca-ens|${l}|${fond}`, 1024, Math.round(1024 * r), (c) => { const q = Math.round(1024 * r); c.fillStyle = fond; c.fillRect(0, 0, 1024, q); c.strokeStyle = encre; c.lineWidth = 9; rr(c, 12, 12, 1000, q - 24, 24); c.stroke(); ecrire(c, l, 512, q / 2 + 6, 880, q * 0.62, encre); });
/** Banderole tendue en travers de la rue (coins arrondis, pois sur les bords). */
export const texBanderole = (l: string, fond = "#E8344A", encre = "#FFFFFF"): THREE.CanvasTexture => texture(`ca-band|${l}|${fond}`, 1536, 250, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 1536, 250); c.fillStyle = "rgba(255,255,255,0.9)"; c.fillRect(0, 14, 1536, 9); c.fillRect(0, 227, 1536, 9); ecrire(c, l, 768, 130, 1380, 170, encre); });
/** Feutre épais sur un carton. */
export const texFeutre = (l: string, encre = "#3A2414"): THREE.CanvasTexture => texture(`ca-feutre|${l}`, 640, 260, (c) => { c.clearRect(0, 0, 640, 260); ecrire(c, l, 320, 134, 590, 190, encre, undefined, MAIN); });
/** Le diplôme pour rire. */
export const texDiplome = (): THREE.CanvasTexture => texture("ca-diplome", 900, 660, (c) => {
  c.fillStyle = "#FFF6DA"; c.fillRect(0, 0, 900, 660); user(c, 900, 660, 5, 0.5); c.strokeStyle = "#C8963A"; c.lineWidth = 18; c.strokeRect(26, 26, 848, 608); c.lineWidth = 6; c.strokeRect(50, 50, 800, 560);
  ecrire(c, "BAC", 450, 140, 700, 170, "#B02A3A"); ecrire(c, "LAMPADAIRE", 450, 300, 740, 150, "#2A2430"); ecrire(c, "OPTION AMPOULE", 450, 440, 700, 92, "#2A5A8A");
  c.fillStyle = "#FFC23A"; c.beginPath(); c.arc(450, 540, 44, 0, 2 * PI); c.fill(); c.fillStyle = "#8A8E9A"; c.fillRect(430, 580, 40, 26); c.strokeStyle = "#FFC23A"; c.lineWidth = 9; for (let i = 0; i < 7; i++) { const a = PI + (i / 6) * PI; c.beginPath(); c.moveTo(450 + 58 * Math.cos(a), 540 + 58 * Math.sin(a)); c.lineTo(450 + 82 * Math.cos(a), 540 + 82 * Math.sin(a)); c.stroke(); }
});
// ------------------------------------------------------------------ Les bâtons
/** Un trait de craie : bord irrégulier, grain, petite reprise. Toujours la même pente à deux degrés près. */
function trait(c: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, g: number, ep = 11): void {
  const n = 26; for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(255,252,240,${0.5 + 0.2 * k})`; c.lineWidth = ep * (1 - 0.26 * k); c.lineCap = "round"; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, w = 2.6 * (al(g * 31 + i * 3 + k * 7) - 0.5); if (i) c.lineTo(x + dx * u + w, y + dy * u); else c.moveTo(x + w, y); } c.stroke(); }
}
/** Une plaque de bâtons : quatre droits, un en travers, bien rangés en lignes. Fond transparent : la brique reste visible. */
export type Trou = readonly [i0: number, i1: number, j0: number, j1: number];
/** `trou` : les cases laissées propres, là où quelqu'un est en train d'écrire. */
export const texBatons = (k: number, serre = false, trou?: Trou): THREE.CanvasTexture => texture(`ca-batons|${k}|${serre}|${trou?.join() ?? ""}`, 1024, 1024, (c) => {
  c.clearRect(0, 0, 1024, 1024); const lig = serre ? 9 : 6, col = serre ? 7 : 5, H = 1024 / lig, W = 1024 / col;
  for (let j = 0; j < lig; j++) for (let i = 0; i < col; i++) { if (trou && i >= trou[0] && i <= trou[1] && j >= trou[2] && j <= trou[3]) continue; const g = k * 997 + j * 41 + i * 7, x0 = (i + 0.5) * W + 8 * (al(g) - 0.5), y0 = (j + 0.5) * H + 8 * (al(g + 1) - 0.5), hh = H * 0.66, p = W * 0.155; for (let q = 0; q < 4; q++) trait(c, x0 + (q - 1.5) * p + 3 * (al(g + q) - 0.5), y0 - hh / 2 + 7 * (al(g + q * 3) - 0.5), 4 * (al(g + q * 5) - 0.5), hh, g + q, serre ? 9 : 12); trait(c, x0 - W * 0.36, y0 + hh * 0.3, W * 0.72, -hh * 0.6, g + 9, serre ? 9 : 12); }
});
/** L'ardoise du compteur. */
export const texArdoise = (n: string): THREE.CanvasTexture => texture(`ca-ardoise|${n}`, 900, 300, (c) => { c.fillStyle = "#24303A"; c.fillRect(0, 0, 900, 300); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * al(i)})`; c.fillRect(al(i * 3) * 900, al(i * 5) * 300, 160, 14); } ecrire(c, n, 450, 158, 820, 190, "#FFFBEA", undefined, MAIN); });
/** Marque de la brique sur un front : trois joints rouges. */
export const texMarque = (): THREE.CanvasTexture => texture("ca-marque", 512, 200, (c) => { c.clearRect(0, 0, 512, 200); c.strokeStyle = "rgba(190,52,40,0.85)"; c.lineWidth = 15; c.lineCap = "round"; c.beginPath(); c.moveTo(24, 56); c.lineTo(488, 52); c.moveTo(24, 146); c.lineTo(488, 150); c.moveTo(170, 58); c.lineTo(172, 146); c.moveTo(372, 56); c.lineTo(370, 148); c.stroke(); });
// ------------------------------------------------------------------ Effets
export const texEtoile = (q = "#FFE24A"): THREE.CanvasTexture => texture(`ca-etoile|${q}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 52 : 116, a = (i / 10) * 2 * PI - PI / 2; c.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); } c.closePath(); c.fillStyle = q; c.lineJoin = "round"; c.strokeStyle = "#FFFFFF"; c.lineWidth = 20; c.stroke(); c.fill(); });
export const texBuee = (): THREE.CanvasTexture => texture("ca-buee", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 8, 128, 128, 126); g.addColorStop(0, "rgba(236,248,255,0.95)"); g.addColorStop(0.5, "rgba(226,243,255,0.5)"); g.addColorStop(1, "rgba(226,243,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
export const texPoussiere = (): THREE.CanvasTexture => texture("ca-poussiere", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 8, 128, 128, 126); g.addColorStop(0, "rgba(246,226,190,0.95)"); g.addColorStop(0.55, "rgba(240,214,172,0.5)"); g.addColorStop(1, "rgba(240,214,172,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
/** Journal : deux trous pour les yeux sont découpés en volume ; ici, des colonnes et un gros titre. */
export const texJournal = (): THREE.CanvasTexture => texture("ca-journal", 700, 520, (c) => { c.fillStyle = "#F6F0E0"; c.fillRect(0, 0, 700, 520); ecrire(c, "RIEN À VOIR", 350, 70, 620, 96, "#2A2630"); c.fillStyle = "#2A2630"; c.fillRect(30, 124, 640, 6); c.fillStyle = "rgba(42,38,48,0.45)"; for (let k = 0; k < 4; k++) for (let i = 0; i < 15; i++) c.fillRect(36 + k * 162, 152 + i * 24, 110 + 34 * al(i + k * 20), 9); });
export const texNuages = (): THREE.CanvasTexture => texture("ca-vitre", 256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#6AB4F0"); g.addColorStop(1, "#D8F0FF"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = "rgba(255,255,255,0.92)"; for (const [x, y, r] of [[60, 90, 26], [92, 80, 32], [126, 92, 24], [180, 170, 22], [206, 162, 26]]) { c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); } });
