/** « Règle n°29 » (retourne) — textures dessinées au canevas : panneau de la règle, toise de la famille, dessins d'enfant, afficheur du train, enseignes inventées. Aucune image externe, aucune marque. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); };
const trait = (c: Ctx, P: Array<[number, number]>) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const fleche = (c: Ctx, x: number, y0: number, y1: number, w: number, coul: string) => { c.fillStyle = coul; c.fillRect(x - w / 2, y1 + w * 1.1, w, y0 - y1 - w * 1.1); c.beginPath(); c.moveTo(x, y1); c.lineTo(x + w * 1.35, y1 + w * 1.35); c.lineTo(x - w * 1.35, y1 + w * 1.35); c.closePath(); c.fill(); };

/** Une silhouette de dos, valise à la main. */
function deDos(c: Ctx, x: number, y: number, s: number, encre: string): void {
  c.fillStyle = encre; ell(c, x, y - 2.52 * s, 0.36 * s, 0.38 * s); c.fill(); rr(c, x - 0.46 * s, y - 2.08 * s, 0.92 * s, 1.12 * s, 0.2 * s); c.fill();
  for (const k of [-1, 1]) { rr(c, x + k * 0.23 * s - 0.17 * s, y - 1.05 * s, 0.34 * s, 1.05 * s, 0.1 * s); c.fill(); }
  c.lineCap = "round"; c.strokeStyle = encre; c.lineWidth = 0.24 * s; trait(c, [[x - 0.5 * s, y - 1.92 * s], [x - 0.68 * s, y - 1.12 * s]]); trait(c, [[x + 0.5 * s, y - 1.92 * s], [x + 0.72 * s, y - 1.1 * s]]);
  rr(c, x + 0.5 * s, y - 0.86 * s, 0.66 * s, 0.84 * s, 0.09 * s); c.fill(); c.lineWidth = 0.08 * s; c.strokeRect(x + 0.68 * s, y - 1.04 * s, 0.3 * s, 0.2 * s);
}
/** Le panneau : bandeau prune, silhouette de dos, valise, flèche tout droit. `mystere` : la règle de demain. */
export const texRegle = (n: string, mystere = false): THREE.CanvasTexture => texture(`ret-regle|${n}|${mystere}`, 768, 900, (c) => {
  c.fillStyle = "#FBF3DF"; c.fillRect(0, 0, 768, 900); c.fillStyle = "#5A2350"; c.fillRect(0, 0, 768, 240); ecrire(c, `RÈGLE N°${n}`, 384, 126, 668, 132, "#FFF3DA");
  c.lineWidth = 22; c.strokeStyle = "#5A2350"; c.strokeRect(11, 11, 746, 878);
  if (mystere) { ecrire(c, "?", 384, 590, 520, 460, "#5A2350"); return; }
  deDos(c, 276, 770, 154, "#5A2350"); fleche(c, 584, 780, 330, 84, "#2FA35A"); ecrire(c, "TOUT DROIT", 384, 832, 560, 78, "#2FA35A");
});
/** La toise clouée à côté de la porte : 1 u = 200 px ; `H` = hauteurs (u) au-dessus du perron. */
export const TOISE_H = 3.35, TOISE_L = 1.12, REPERES: Array<[number, string, string, string]> = [[2.98, "ZOÉ", "18 ANS", "#2F6FD6"], [1.72, "ZOÉ", "6 ANS", "#E23A2E"]];
export const texToise = (): THREE.CanvasTexture => texture("ret-toise", Math.round(TOISE_L * 300), Math.round(TOISE_H * 300), (c) => {
  const w = TOISE_L * 300, h = TOISE_H * 300; c.fillStyle = "#FFF4DA"; c.fillRect(0, 0, w, h); user(c, w, h, 5, 0.3); c.strokeStyle = "#B4824A"; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16);
  c.fillStyle = "#B4824A"; for (let i = 1; i < 34; i++) c.fillRect(16, h - i * 30, i % 5 ? 20 : 38, 4);
  for (const [y, nom, age, k] of REPERES) { const Y = h - y * 300; c.fillStyle = k; c.fillRect(14, Y - 7, w - 28, 14); const h2 = y > 2; ecrire(c, nom, w / 2 + 16, Y + (h2 ? 56 : -126), w * 0.72, h2 ? 92 : 74, k, undefined, MAIN, 800); ecrire(c, age, w / 2 + 16, Y + (h2 ? 136 : -52), w * 0.74, h2 ? 76 : 72, k, undefined, MAIN, 800); }
});
export const texEnseigne = (l: string, fond: string, encre: string, w = 1024, h = 230): THREE.CanvasTexture => texture(`ret-ens|${l}|${fond}|${w}|${h}`, w, h, (c) => { c.fillStyle = fond; c.fillRect(0, 0, w, h); c.lineWidth = h * 0.05; c.strokeStyle = encre; c.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16); ecrire(c, l, w / 2, h * 0.53, w * 0.86, h * 0.64, encre); });
export const texDroit = (): THREE.CanvasTexture => texture("ret-droit", 600, 760, (c) => { c.fillStyle = "#2FA35A"; c.fillRect(0, 0, 600, 760); c.lineWidth = 22; c.strokeStyle = "#FFFFFF"; rr(c, 24, 24, 552, 712, 44); c.stroke(); fleche(c, 300, 500, 70, 104, "#FFFFFF"); ecrire(c, "REGARDE", 300, 570, 480, 96, "#FFFFFF"); ecrire(c, "DEVANT", 300, 662, 480, 104, "#FFFFFF"); });
export const texBoite = (): THREE.CanvasTexture => texture("ret-boite", 420, 260, (c) => { c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, 420, 260); c.lineWidth = 12; c.strokeStyle = "#2E6A5E"; c.strokeRect(8, 8, 404, 244); ecrire(c, "LILA", 210, 82, 330, 104, "#2FA35A", undefined, MAIN, 800); ecrire(c, "& ZOÉ", 210, 186, 330, 100, "#E23A2E", undefined, MAIN, 800); });
/** Afficheur du train : le temps qui reste avant de la rendre. */
export const texHeures = (n: string): THREE.CanvasTexture => texture(`ret-heures|${n}`, 1100, 210, (c) => { c.fillStyle = "#10141E"; c.fillRect(0, 0, 1100, 210); ecrire(c, n === "0" ? "TERMINUS" : "ARRIVÉE DANS", n === "0" ? 550 : 380, 110, n === "0" ? 800 : 660, 104, "#FFC23C"); if (n !== "0") ecrire(c, `${n} H`, 902, 110, 300, 158, "#FFE9A8"); c.fillStyle = "rgba(16,20,30,0.34)"; for (let x = 0; x < 1100; x += 10) c.fillRect(x, 0, 2.4, 210); for (let y = 0; y < 210; y += 10) c.fillRect(0, y, 1100, 2.4); });
/** Deux sœurs qui se tiennent la main (rouge et vert, puis rouge et bleu). */
function soeurs(c: Ctx, x: number, y: number, s: number, a: string, b: string, ha = 0.72, hb = 0.5): void {
  const bon = (dx: number, h: number, robe: string, coif: string) => { const X = x + dx * s; c.fillStyle = robe; c.beginPath(); c.moveTo(X, y - h * s); c.lineTo(X + 0.24 * s, y); c.lineTo(X - 0.24 * s, y); c.closePath(); c.fill(); c.fillStyle = "#F2C49A"; ell(c, X, y - (h + 0.18) * s, 0.2 * s, 0.2 * s); c.fill(); c.strokeStyle = coif; c.lineWidth = 0.09 * s; c.beginPath(); c.arc(X, y - (h + 0.2) * s, 0.2 * s, PI * 1.05, PI * 1.95); c.stroke(); c.lineWidth = 0.05 * s; trait(c, [[X, y - (h + 0.38) * s], [X + 0.06 * s, y - (h + 0.56) * s], [X + 0.16 * s, y - (h + 0.5) * s]]); c.strokeStyle = "#3A2A3A"; c.lineWidth = 0.035 * s; c.beginPath(); c.arc(X, y - (h + 0.16) * s, 0.1 * s, 0.25, PI - 0.25); c.stroke(); for (const k of [-1, 1]) { c.fillStyle = "#3A2A3A"; ell(c, X + k * 0.07 * s, y - (h + 0.22) * s, 0.02 * s, 0.03 * s); c.fill(); } };
  bon(-0.4, ha, a, "#4A2A1A"); bon(0.36, hb, b, "#C8602A"); c.strokeStyle = "#3A2A3A"; c.lineWidth = 0.04 * s; c.lineCap = "round"; trait(c, [[x - 0.3 * s, y - 0.44 * s], [x, y - 0.34 * s], [x + 0.28 * s, y - 0.32 * s]]);
}
/** Les dessins de la petite : 0 deux sœurs, 1 arc-en-ciel, 2 chat, 3 fleur, 4 maison, 5 soleil, 6 train, 7 oiseau. */
export const NB_DESSINS = 8;
export const texDessin = (k: number): THREE.CanvasTexture => texture(`ret-dessin|${k}`, 420, 340, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 420, 340); c.lineCap = "round"; c.lineJoin = "round";
  if (k === 0) { c.fillStyle = "#8ACB6A"; c.fillRect(0, 280, 420, 60); soeurs(c, 206, 286, 190, "#2FA35A", "#E23A2E"); c.fillStyle = "#FFD02E"; ell(c, 356, 62, 34, 34); c.fill(); }
  else if (k === 1) { ["#E23A2E", "#F78A2E", "#FFD02E", "#4EB85A", "#2F8FE0", "#8A4AC8"].forEach((q, i) => { c.strokeStyle = q; c.lineWidth = 22; c.beginPath(); c.arc(210, 296, 188 - i * 23, PI, 0); c.stroke(); }); }
  else if (k === 2) { c.fillStyle = "#F78A2E"; ell(c, 210, 236, 92, 78); c.fill(); ell(c, 210, 134, 66, 58); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(210 + s * 62, 118); c.lineTo(210 + s * 60, 48); c.lineTo(210 + s * 14, 84); c.closePath(); c.fill(); } c.fillStyle = "#2A1E22"; for (const s of [-1, 1]) { ell(c, 210 + s * 24, 128, 8, 11); c.fill(); } c.strokeStyle = "#2A1E22"; c.lineWidth = 6; for (const s of [-1, 1]) { trait(c, [[210 + s * 26, 154], [210 + s * 92, 146]]); trait(c, [[210 + s * 26, 164], [210 + s * 90, 172]]); } }
  else if (k === 3) { c.strokeStyle = "#4EB85A"; c.lineWidth = 16; trait(c, [[210, 330], [210, 180]]); c.fillStyle = "#E8508A"; for (let i = 0; i < 7; i++) { ell(c, 210 + 58 * Math.cos(i * 0.898), 128 + 58 * Math.sin(i * 0.898), 36, 36); c.fill(); } c.fillStyle = "#FFD02E"; ell(c, 210, 128, 34, 34); c.fill(); }
  else if (k === 4) { c.fillStyle = "#2F8FE0"; c.fillRect(110, 160, 200, 150); c.fillStyle = "#E23A2E"; c.beginPath(); c.moveTo(80, 166); c.lineTo(210, 54); c.lineTo(340, 166); c.closePath(); c.fill(); c.fillStyle = "#FFD02E"; c.fillRect(136, 190, 50, 48); c.fillRect(236, 190, 50, 48); c.fillStyle = "#8A4A24"; c.fillRect(186, 246, 48, 64); }
  else if (k === 5) { c.fillStyle = "#FFD02E"; ell(c, 210, 170, 78, 78); c.fill(); c.strokeStyle = "#F7A02E"; c.lineWidth = 16; for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; trait(c, [[210 + Math.cos(a) * 98, 170 + Math.sin(a) * 98], [210 + Math.cos(a) * 138, 170 + Math.sin(a) * 138]]); } c.strokeStyle = "#8A4A10"; c.lineWidth = 9; c.beginPath(); c.arc(210, 172, 40, 0.3, PI - 0.3); c.stroke(); c.fillStyle = "#8A4A10"; for (const s of [-1, 1]) { ell(c, 210 + s * 28, 146, 8, 11); c.fill(); } }
  else if (k === 6) { for (let i = 0; i < 3; i++) { c.fillStyle = ["#E23A2E", "#2FA35A", "#2F8FE0"][i]; rr(c, 36 + i * 122, 130, 108, 96, 14); c.fill(); c.fillStyle = "#FFF6C0"; c.fillRect(56 + i * 122, 150, 66, 34); c.fillStyle = "#2A1E22"; for (const q of [0, 1]) { ell(c, 62 + i * 122 + q * 56, 238, 18, 18); c.fill(); } } c.strokeStyle = "#2A1E22"; c.lineWidth = 8; trait(c, [[10, 262], [410, 262]]); }
  else { c.strokeStyle = "#2F8FE0"; c.lineWidth = 18; for (const [x, y, s] of [[130, 120, 1], [270, 80, 0.8], [250, 210, 1.1]]) { c.beginPath(); c.arc(x - 32 * s, y, 34 * s, PI * 1.1, PI * 1.95); c.stroke(); c.beginPath(); c.arc(x + 32 * s, y, 34 * s, PI * 1.05, PI * 1.9); c.stroke(); } }
});
/** Page blanche : à peine un reste de trait gommé. */
export const texPage = (): THREE.CanvasTexture => texture("ret-page", 360, 460, (c) => { c.fillStyle = "#FBFCFF"; c.fillRect(0, 0, 360, 460); c.strokeStyle = "rgba(120,140,180,0.35)"; c.lineWidth = 4; c.strokeRect(14, 14, 332, 432); });
/** Un timbre collé sur la valise. */
export const texValise = (l: string, fond: string): THREE.CanvasTexture => texture(`ret-val|${l}`, 420, 240, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 420, 240); c.lineWidth = 12; c.strokeStyle = "#FFFFFF"; c.strokeRect(14, 14, 392, 212); ecrire(c, l, 210, 124, 340, 120, "#FFFFFF"); });
export { MAIN };
