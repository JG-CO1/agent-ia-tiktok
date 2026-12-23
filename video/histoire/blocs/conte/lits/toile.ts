/** « Règle n°24 » (lits) — textures dessinées : le panneau de la règle (lit barré, éclair), l'écran du téléphone, le dessin de fusée, la toise. */
import type * as THREE from "three";
import { POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

function lit(c: Ctx, x: number, y: number, e: number, bois: string, drap: string): void {
  c.fillStyle = bois; rr(c, x - 2.1 * e, y - 1.35 * e, 0.36 * e, 2.7 * e, 0.12 * e); c.fill(); rr(c, x + 1.75 * e, y - 0.55 * e, 0.36 * e, 1.9 * e, 0.12 * e); c.fill(); rr(c, x - 2 * e, y + 0.35 * e, 4 * e, 0.4 * e, 0.12 * e); c.fill();
  c.fillStyle = drap; rr(c, x - 1.7 * e, y - 0.22 * e, 3.42 * e, 0.62 * e, 0.24 * e); c.fill(); c.fillStyle = "#FFFFFF"; c.strokeStyle = bois; c.lineWidth = 0.08 * e; rr(c, x - 1.66 * e, y - 0.66 * e, 1.0 * e, 0.52 * e, 0.22 * e); c.fill(); c.stroke();
}
export const RATIO_REGLE = 1.12;
export const texRegle = (): THREE.CanvasTexture => texture("lits-regle", 900, Math.round(900 * RATIO_REGLE), (c) => {
  const w = 900, h = Math.round(900 * RATIO_REGLE);
  c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, w, h); user(c, w, h, 24, 0.4);
  c.strokeStyle = "#27357A"; c.lineWidth = 26; rr(c, 24, 24, w - 48, h - 48, 44); c.stroke();
  c.fillStyle = "#27357A"; rr(c, 24, 24, w - 48, 190, 44); c.fill(); ecrire(c, "RÈGLE N°24", w / 2, 122, w * 0.8, 132, "#FFE27A");
  // le lit barré, l'éclair au-dessus
  const X = w / 2, Y = 470; c.fillStyle = "#FFE9B8"; c.beginPath(); c.arc(X, Y, 205, 0, 7); c.fill(); lit(c, X, Y + 58, 74, "#7A4526", "#FF8420");
  c.fillStyle = "#FFB400"; c.strokeStyle = "#7A4A00"; c.lineWidth = 9; c.beginPath(); c.moveTo(X + 34, Y - 178); c.lineTo(X - 52, Y - 72); c.lineTo(X - 4, Y - 72); c.lineTo(X - 36, Y + 8); c.lineTo(X + 62, Y - 100); c.lineTo(X + 12, Y - 100); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = "#D8261E"; c.lineWidth = 34; c.beginPath(); c.arc(X, Y, 205, 0, 7); c.stroke(); c.beginPath(); c.moveTo(X - 145, Y + 145); c.lineTo(X + 145, Y - 145); c.stroke();
  ecrire(c, "TE COUCHE JAMAIS", w / 2, 786, w * 0.84, 100, "#23264A"); ecrire(c, "FÂCHÉ", w / 2, 906, w * 0.8, 140, "#D8261E");
});
/** Petite enseigne de bois peinte à la main : une à quatre mots. `ratio` = hauteur / largeur. */
export const texEnseigne = (mots: string[], fond: string, encre: string, ratio: number): THREE.CanvasTexture => texture(`lits-ens|${mots.join("|")}|${fond}`, 640, Math.round(640 * ratio), (c) => {
  const w = 640, h = Math.round(640 * ratio); c.fillStyle = fond; c.fillRect(0, 0, w, h); user(c, w, h, mots.join("").length * 5, 0.5); c.strokeStyle = encre; c.lineWidth = 12; rr(c, 14, 14, w - 28, h - 28, 26); c.stroke();
  const dy = (h - 44) / mots.length; mots.forEach((m, i) => ecrire(c, m, w / 2, 22 + dy * (i + 0.5), w * 0.86, dy * 0.86, encre));
});
export const RATIO_TEL = 1.9;
export const texTel = (): THREE.CanvasTexture => texture("lits-tel", 420, 798, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 798); g.addColorStop(0, "#1B4B8C"); g.addColorStop(1, "#0F1F4A"); c.fillStyle = g; c.fillRect(0, 0, 420, 798);
  c.fillStyle = "#FFD9B0"; c.beginPath(); c.arc(210, 250, 104, 0, 7); c.fill(); c.fillStyle = "#2A1C16"; c.beginPath(); c.arc(210, 222, 106, Math.PI * 1.02, Math.PI * 1.98); c.fill(); c.fillStyle = "#1A1A1A"; for (const x of [-36, 36]) { c.beginPath(); c.arc(210 + x, 252, 11, 0, 7); c.fill(); } c.strokeStyle = "#5A2A1A"; c.lineWidth = 9; c.beginPath(); c.arc(210, 276, 34, 0.3, 2.84); c.stroke();
  ecrire(c, "NASSIM", 210, 446, 370, 104, "#FFFFFF"); ecrire(c, "appelle…", 210, 534, 300, 58, "#BFD8FF");
  c.fillStyle = "#E03A34"; c.beginPath(); c.arc(112, 682, 60, 0, 7); c.fill(); c.fillStyle = "#35B85A"; c.beginPath(); c.arc(308, 682, 60, 0, 7); c.fill();
  c.strokeStyle = "#FFFFFF"; c.lineWidth = 15; c.lineCap = "round"; c.beginPath(); c.moveTo(88, 658); c.lineTo(136, 706); c.moveTo(136, 658); c.lineTo(88, 706); c.stroke(); c.beginPath(); c.moveTo(282, 684); c.lineTo(302, 706); c.lineTo(336, 660); c.stroke();
});
export const texFusee = (): THREE.CanvasTexture => texture("lits-fusee", 400, 520, (c) => {
  c.fillStyle = "#1D2C66"; c.fillRect(0, 0, 400, 520); c.fillStyle = "#FFE9A0"; for (let i = 0; i < 34; i++) { c.beginPath(); c.arc((i * 97) % 400, (i * 61) % 520, 2 + (i % 4), 0, 7); c.fill(); }
  c.fillStyle = "#F4F0E6"; c.beginPath(); c.moveTo(200, 60); c.quadraticCurveTo(282, 170, 262, 350); c.lineTo(138, 350); c.quadraticCurveTo(118, 170, 200, 60); c.fill(); c.fillStyle = "#FF5A3C"; c.beginPath(); c.moveTo(200, 60); c.quadraticCurveTo(246, 118, 254, 176); c.lineTo(146, 176); c.quadraticCurveTo(154, 118, 200, 60); c.fill();
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(200 + s * 60, 270); c.lineTo(200 + s * 118, 384); c.lineTo(200 + s * 58, 350); c.fill(); } c.fillStyle = "#58B8E8"; c.beginPath(); c.arc(200, 236, 32, 0, 7); c.fill(); c.fillStyle = "#FFC23A"; c.beginPath(); c.moveTo(150, 356); c.lineTo(200, 480); c.lineTo(250, 356); c.fill();
});
export const texToise = (): THREE.CanvasTexture => texture("lits-toise", 220, 900, (c) => {
  c.fillStyle = "#FFF2D2"; c.fillRect(0, 0, 220, 900); c.strokeStyle = "#8A5A2A"; c.lineWidth = 8; c.strokeRect(6, 6, 208, 888); c.lineWidth = 5; for (let i = 0; i < 22; i++) { c.beginPath(); c.moveTo(10, 30 + i * 40); c.lineTo(i % 5 ? 46 : 78, 30 + i * 40); c.stroke(); }
  c.font = `900 40px ${POLICE}`; c.textAlign = "center"; for (const [y, n, k] of [[150, "Nassim", "#1F8E86"], [330, "Nassim", "#1F8E86"], [430, "Ilyes", "#D9531E"], [560, "Nassim", "#1F8E86"], [660, "Ilyes", "#D9531E"], [800, "Ilyes", "#D9531E"]] as Array<[number, string, string]>) { c.fillStyle = k; c.fillRect(60, y + 8, 146, 7); c.fillText(n, 134, y); }
});
