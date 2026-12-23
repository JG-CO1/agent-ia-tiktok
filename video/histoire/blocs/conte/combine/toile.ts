/** « Règle n°26 » (combine) — textures dessinées : le panneau (combiné barré), les enseignes, les photos qui pâlissent, le cadran, le calendrier. */
import type * as THREE from "three";
import { ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

/** Combiné de vieux téléphone, dessiné à plat ; `e` = demi-longueur. */
function combine2d(c: Ctx, x: number, y: number, e: number, a: number, coul: string, bord: string): void {
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = coul; c.strokeStyle = bord; c.lineWidth = e * 0.07; c.lineJoin = "round";
  c.beginPath(); c.moveTo(-e, 0.36 * e); c.lineTo(-e, -0.12 * e); c.quadraticCurveTo(-0.96 * e, -0.5 * e, -0.5 * e, -0.5 * e); c.lineTo(0.5 * e, -0.5 * e); c.quadraticCurveTo(0.96 * e, -0.5 * e, e, -0.12 * e); c.lineTo(e, 0.36 * e);
  c.lineTo(0.46 * e, 0.36 * e); c.lineTo(0.46 * e, 0.06 * e); c.quadraticCurveTo(0.42 * e, -0.12 * e, 0.24 * e, -0.12 * e); c.lineTo(-0.24 * e, -0.12 * e); c.quadraticCurveTo(-0.42 * e, -0.12 * e, -0.46 * e, 0.06 * e); c.lineTo(-0.46 * e, 0.36 * e); c.closePath(); c.fill(); c.stroke();
  c.restore();
}
/** Fil tire-bouchon dessiné. */
function ressort(c: Ctx, x: number, y: number, l: number, r: number, n: number, coul: string, ep: number): void {
  c.strokeStyle = coul; c.lineWidth = ep; c.lineCap = "round"; c.beginPath();
  for (let i = 0; i <= n * 16; i++) { const a = (i / 16) * Math.PI * 2, X = x + (l * i) / (n * 16) + r * 0.7 * Math.cos(a), Y = y + r * Math.sin(a); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }
  c.stroke();
}
export const RATIO_REGLE = 1.12;
export const texRegle = (): THREE.CanvasTexture => texture("combine-regle", 900, Math.round(900 * RATIO_REGLE), (c) => {
  const w = 900, h = Math.round(900 * RATIO_REGLE);
  c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, w, h); user(c, w, h, 26, 0.4);
  c.strokeStyle = "#27357A"; c.lineWidth = 26; rr(c, 24, 24, w - 48, h - 48, 44); c.stroke();
  c.fillStyle = "#27357A"; rr(c, 24, 24, w - 48, 190, 44); c.fill(); ecrire(c, "RÈGLE N°26", w / 2, 122, w * 0.8, 132, "#FFE27A");
  const X = w / 2, Y = 470; c.fillStyle = "#FFE9B8"; c.beginPath(); c.arc(X, Y, 205, 0, 7); c.fill();
  // le combiné, son socle, et la flèche qui le repose : barrés
  ressort(c, X - 120, Y + 128, 210, 22, 8, "#E0A000", 11); c.fillStyle = "#4A3A2A"; rr(c, X - 96, Y + 26, 192, 74, 22); c.fill(); c.fillStyle = "#FFF6E0"; c.beginPath(); c.arc(X, Y + 62, 25, 0, 7); c.fill();
  combine2d(c, X, Y - 40, 138, -0.1, "#FFC21A", "#7A4A00");
  c.strokeStyle = "#D8261E"; c.lineWidth = 34; c.beginPath(); c.arc(X, Y, 205, 0, 7); c.stroke(); c.beginPath(); c.moveTo(X - 145, Y + 145); c.lineTo(X + 145, Y - 145); c.stroke();
  ecrire(c, "RACCROCHE JAMAIS", w / 2, 786, w * 0.84, 100, "#23264A"); ecrire(c, "LE PREMIER", w / 2, 906, w * 0.8, 140, "#D8261E");
});
/** Petite enseigne peinte à la main : une à quatre mots. `ratio` = hauteur / largeur. */
export const texEnseigne = (mots: string[], fond: string, encre: string, ratio: number, tel = false): THREE.CanvasTexture => texture(`combine-ens|${mots.join("|")}|${fond}|${tel}`, 640, Math.round(640 * ratio), (c) => {
  const w = 640, h = Math.round(640 * ratio); c.fillStyle = fond; c.fillRect(0, 0, w, h); user(c, w, h, mots.join("").length * 5, 0.5); c.strokeStyle = encre; c.lineWidth = 12; rr(c, 14, 14, w - 28, h - 28, 26); c.stroke();
  const ht = tel ? 0.3 * h : 0; if (tel) combine2d(c, w / 2, 26 + ht * 0.62, ht * 0.62, -0.12, encre, encre);
  const dy = (h - 44 - ht) / mots.length; mots.forEach((m, i) => ecrire(c, m, w / 2, 22 + ht + dy * (i + 0.5), w * 0.86, dy * 0.86, encre));
});
export type Portrait = { peau: string; poil: string; haut: string; barbe?: boolean; long?: boolean; toque?: boolean; sourcils?: boolean; triste?: boolean };
/** Bonhomme en blocs, de face, buste compris ; `e` = côté de la tête. */
function bonhomme(c: Ctx, x: number, y: number, e: number, p: Portrait): void {
  c.fillStyle = p.haut; rr(c, x - 0.8 * e, y + 0.62 * e, 1.6 * e, 1.5 * e, 0.16 * e); c.fill();
  if (p.long) { c.fillStyle = p.poil; rr(c, x - 0.64 * e, y - 0.6 * e, 1.28 * e, 1.5 * e, 0.2 * e); c.fill(); }
  c.fillStyle = p.peau; rr(c, x - 0.5 * e, y - 0.5 * e, e, 1.06 * e, 0.1 * e); c.fill();
  c.fillStyle = p.poil; rr(c, x - 0.56 * e, y - 0.64 * e, 1.12 * e, 0.34 * e, 0.1 * e); c.fill();
  if (p.toque) { c.fillStyle = "#FFFFFF"; rr(c, x - 0.56 * e, y - 1.16 * e, 1.12 * e, 0.62 * e, 0.24 * e); c.fill(); }
  if (p.barbe) { c.fillStyle = p.poil; rr(c, x - 0.5 * e, y + 0.2 * e, e, 0.44 * e, 0.12 * e); c.fill(); }
  c.fillStyle = "#1A1414"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 0.22 * e, y - 0.02 * e, 0.075 * e, 0, 7); c.fill(); }
  c.fillStyle = p.poil; const h = p.sourcils ? 0.12 : 0.06; for (const s of [-1, 1]) c.fillRect(x + s * 0.22 * e - 0.15 * e, y - 0.23 * e, 0.3 * e, h * e);
  c.strokeStyle = "#7A2A20"; c.lineWidth = 0.07 * e; c.lineCap = "round"; c.beginPath(); if (p.triste) c.arc(x, y + 0.42 * e, 0.16 * e, Math.PI * 1.2, Math.PI * 1.8); else c.arc(x, y + 0.2 * e, 0.17 * e, 0.3, 2.84); c.stroke();
}
/** Photo de deux personnes ; `k` (0..1) efface la première : il ne reste que sa place vide. */
export const texDuo = (cle: string, a: Portrait, b: Portrait, fond: string, k = 0, legende = ""): THREE.CanvasTexture => { const q = Math.round(Math.min(1, Math.max(0, k)) * 12) / 12; return texture(`combine-duo|${cle}|${q}`, 560, 480, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, fond); g.addColorStop(1, "#F4E6C8"); c.fillStyle = g; c.fillRect(0, 0, 560, 480);
  c.fillStyle = "rgba(255,255,255,0.5)"; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((i * 137) % 560, (i * 71) % 230, 7 + (i % 4) * 5, 0, 7); c.fill(); }
  c.globalAlpha = 1 - q; bonhomme(c, 180, 210, 158, a); c.globalAlpha = 1; bonhomme(c, 380, 210, 158, b);
  if (q > 0.5) { c.setLineDash([16, 14]); c.strokeStyle = `rgba(90,70,50,${(q - 0.5) * 1.6})`; c.lineWidth = 7; rr(c, 100, 126, 160, 176, 16); c.stroke(); rr(c, 56, 310, 246, 180, 20); c.stroke(); c.setLineDash([]); }
  if (legende) { c.fillStyle = "rgba(255,250,236,0.92)"; c.fillRect(0, 404, 560, 76); ecrire(c, legende, 280, 443, 500, 56, "#5A3A22"); }
}); };
/** Les deux frères petits, même maillot rayé, bras dessus bras dessous. */
export const texFreres = (): THREE.CanvasTexture => texture("combine-freres", 640, 520, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, "#9CD0F0"); g.addColorStop(0.62, "#DDEFD8"); g.addColorStop(1, "#8CBF6A"); c.fillStyle = g; c.fillRect(0, 0, 640, 520);
  c.fillStyle = "#FFE680"; c.beginPath(); c.arc(550, 80, 44, 0, 7); c.fill();
  const P = { peau: "#C08A5E", poil: "#2A1C16", sourcils: true };
  bonhomme(c, 212, 226, 160, { ...P, haut: "#2F6FB8" }); bonhomme(c, 428, 226, 160, { ...P, haut: "#2F9A56" });
  c.fillStyle = "#C08A5E"; rr(c, 240, 332, 170, 44, 20); c.fill(); // le bras passé autour du cou
  ressort(c, 60, 470, 500, 16, 18, "#FFC21A", 9);
  c.fillStyle = "rgba(255,250,236,0.94)"; c.fillRect(0, 0, 640, 0);
});
/** Calendrier mural : le gros chiffre des années. */
export const texCalendrier = (n: number | string, mot = "ANS"): THREE.CanvasTexture => texture(`combine-cal|${n}|${mot}`, 360, 420, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 360, 420); c.fillStyle = "#D8322A"; c.fillRect(0, 0, 360, 92); c.fillStyle = "#FFFFFF"; for (const x of [90, 270]) { c.beginPath(); c.arc(x, 44, 15, 0, 7); c.fill(); }
  ecrire(c, String(n), 180, 226, 300, 210, "#23264A"); ecrire(c, mot, 180, 364, 260, 74, "#D8322A");
});
export const texCadran = (): THREE.CanvasTexture => texture("combine-cadran", 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256); c.fillStyle = "#FFFBEC"; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = "#3A2A18"; c.lineWidth = 8; c.stroke();
  for (let i = 0; i < 10; i++) { const a = -0.6 - i * 0.52, x = 128 + 88 * Math.cos(a), y = 128 + 88 * Math.sin(a); c.fillStyle = "#3A2A18"; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); ecrire(c, String((i + 1) % 10), x, y + 1, 26, 26, "#FFFBEC"); }
  c.fillStyle = "#FFC21A"; c.beginPath(); c.arc(128, 128, 42, 0, 7); c.fill();
});
/** Une saison vue par la fenêtre (0 printemps, 1 été, 2 automne, 3 hiver). */
export const texSaison = (i: 0 | 1 | 2 | 3): THREE.CanvasTexture => texture(`combine-saison|${i}`, 320, 320, (c) => {
  const C = [["#A8D8F4", "#8ED07A", "#FFB6D0", "#F58CB4"], ["#5AB4F0", "#4FAE4A", "#3E9A40", "#2E8234"], ["#F0C08A", "#C08A4A", "#F08A2A", "#D85A22"], ["#C4D4EA", "#F4F8FF", "#FFFFFF", "#DCE8FA"]][i];
  const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, C[0]); g.addColorStop(1, "#FFF6E4"); c.fillStyle = g; c.fillRect(0, 0, 320, 320); c.fillStyle = C[1]; c.beginPath(); c.ellipse(160, 330, 230, 90, 0, 0, 7); c.fill();
  c.fillStyle = "#6A4630"; c.fillRect(146, 150, 28, 130); for (const [x, y, r] of [[160, 110, 66], [106, 142, 48], [214, 142, 48], [134, 76, 40], [190, 78, 40]]) { c.fillStyle = (x + y) % 3 ? C[2] : C[3]; c.beginPath(); c.arc(x, y, i === 3 ? r * 0.62 : r, 0, 7); c.fill(); }
  if (i === 1) { c.fillStyle = "#FFE050"; c.beginPath(); c.arc(268, 48, 32, 0, 7); c.fill(); }
  c.fillStyle = i === 3 ? "#FFFFFF" : C[2]; if (i !== 1) for (let k = 0; k < 26; k++) { c.beginPath(); c.arc((k * 89) % 320, (k * 53) % 320, i === 3 ? 6 : 5, 0, 7); c.fill(); }
});
