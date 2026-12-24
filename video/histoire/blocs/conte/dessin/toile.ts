/** « Règle n°30 » (dessin) — textures dessinées au canevas : panneau de la règle, plaques des portes, papier peint, photo de famille, plaque de rue, écriteau de la poubelle. Aucune image externe, aucune marque. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); };
const trait = (c: Ctx, P: Array<[number, number]>) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const ENCRE = "#1E4B7A";
/** Le panneau : une feuille avec deux petites jambes qui sort d'une corbeille. `mystere` : la règle de demain. */
export const texRegle = (n: string, mystere = false): THREE.CanvasTexture => texture(`des-regle|${n}|${mystere}`, 768, 900, (c) => {
  c.fillStyle = "#FFF6DF"; c.fillRect(0, 0, 768, 900); c.fillStyle = ENCRE; c.fillRect(0, 0, 768, 236); ecrire(c, `RÈGLE N°${n}`, 384, 124, 668, 132, "#FFF3DA"); c.lineWidth = 22; c.strokeStyle = ENCRE; c.strokeRect(11, 11, 746, 878);
  if (mystere) { ecrire(c, "?", 384, 590, 520, 460, ENCRE); return; }
  c.lineCap = "round"; c.lineJoin = "round";
  // la corbeille à grillage, un peu penchée
  c.save(); c.translate(236, 812); c.rotate(-0.1); c.strokeStyle = ENCRE; c.lineWidth = 16; c.beginPath(); c.moveTo(-140, -300); c.lineTo(-104, 0); c.lineTo(104, 0); c.lineTo(140, -300); c.stroke(); ell(c, 0, -300, 140, 30); c.stroke(); c.lineWidth = 8; for (let i = -2; i <= 2; i++) trait(c, [[i * 52, -276], [i * 38, -4]]); for (const y of [-200, -110]) trait(c, [[-128 + (y + 200) * -0.12, y], [128 + (y + 200) * 0.12, y]]); c.restore();
  // la feuille : un sourire, deux bras, deux petites jambes ; un pied encore dans la corbeille
  c.strokeStyle = ENCRE; c.lineWidth = 20; trait(c, [[430, 640], [392, 730], [352, 740]]); trait(c, [[540, 652], [574, 762], [628, 762]]); trait(c, [[372, 470], [300, 420]]); trait(c, [[606, 494], [690, 430]]);
  c.save(); c.translate(490, 476); c.rotate(0.1); c.fillStyle = "#FFFFFF"; c.lineWidth = 16; c.beginPath(); c.moveTo(-118, -170); c.lineTo(70, -170); c.lineTo(122, -118); c.lineTo(122, 170); c.lineTo(-118, 170); c.closePath(); c.fill(); c.stroke(); trait(c, [[70, -170], [70, -118], [122, -118]]); c.fillStyle = ENCRE; for (const s of [-1, 1]) { ell(c, s * 44, -26, 13, 18); c.fill(); } c.strokeStyle = "#E1362B"; c.lineWidth = 14; c.beginPath(); c.arc(0, 26, 58, 0.25, PI - 0.25); c.stroke(); c.restore();
});
/** Plaque de porte peinte à la main. */
export const texPlaque = (l: string, fond: string, encre: string): THREE.CanvasTexture => texture(`des-plaque|${l}|${fond}`, 512, 240, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 512, 240); c.lineWidth = 14; c.strokeStyle = encre; rr(c, 14, 14, 484, 212, 34); c.stroke(); ecrire(c, l, 256, 128, 420, 150, encre, undefined, MAIN, 900); });
export const texEnseigne = (l: string, fond: string, encre: string, w = 1024, h = 230): THREE.CanvasTexture => texture(`des-ens|${l}|${fond}|${w}|${h}`, w, h, (c) => { c.fillStyle = fond; c.fillRect(0, 0, w, h); c.lineWidth = h * 0.05; c.strokeStyle = encre; c.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16); ecrire(c, l, w / 2, h * 0.53, w * 0.86, h * 0.62, encre); });
export const texPoubelle = (): THREE.CanvasTexture => texture("des-poubelle", 512, 400, (c) => { c.fillStyle = "#FFF6DF"; c.fillRect(0, 0, 512, 400); c.lineWidth = 18; c.strokeStyle = "#C8372B"; c.strokeRect(12, 12, 488, 376); ecrire(c, "PAS DE", 256, 132, 420, 130, "#C8372B"); ecrire(c, "DESSINS !", 256, 272, 430, 130, "#C8372B"); });
/** Papier peint du couloir : rayures douces et petites feuilles ; un motif = 1 u. */
export const texPapierPeint = (nx: number, ny: number): THREE.CanvasTexture => texture("des-papier", 512, 512, (c) => {
  c.fillStyle = "#5E8FB4"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#6899BD" : "#578AB0"; c.fillRect(i * 128, 0, 128, 512); c.fillStyle = "rgba(255,240,205,0.34)"; c.fillRect(i * 128 - 3, 0, 6, 512); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = i * 128 + 64, y = j * 256 + (i % 2 ? 192 : 64); c.strokeStyle = "rgba(255,242,214,0.72)"; c.lineWidth = 5; c.lineCap = "round"; trait(c, [[x, y + 46], [x, y - 40]]); c.fillStyle = "rgba(255,242,214,0.72)"; for (const s of [-1, 1]) for (const q of [-18, 10, 34]) { ell(c, x + s * 17, y + q, 17, 7, s * -0.6); c.fill(); } ell(c, x, y - 46, 8, 13); c.fill(); }
}, [nx, ny]);
/** Photo de famille : Noah et Zoé (vraie photo, dessinée simplement). */
export const texPhoto = (k: number): THREE.CanvasTexture => texture(`des-photo|${k}`, 420, 340, (c) => {
  const G = c.createLinearGradient(0, 0, 0, 340); G.addColorStop(0, ["#9ED2F0", "#FFD9A0", "#BCE0C0"][k % 3]); G.addColorStop(1, ["#7CC06A", "#E8A06A", "#6AAE80"][k % 3]); c.fillStyle = G; c.fillRect(0, 0, 420, 340);
  const tete = (x: number, y: number, s: number, poil: string, haut: string, pal: boolean) => { c.fillStyle = haut; rr(c, x - 0.62 * s, y + 0.5 * s, 1.24 * s, 2.2 * s, 0.2 * s); c.fill(); c.fillStyle = "#F0C39A"; rr(c, x - 0.5 * s, y - 0.5 * s, s, s, 0.16 * s); c.fill(); c.fillStyle = poil; rr(c, x - 0.56 * s, y - 0.66 * s, 1.12 * s, 0.34 * s, 0.12 * s); c.fill(); if (pal) for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x + q * 0.34 * s, y - 0.6 * s); c.lineTo(x + q * 0.8 * s, y - 1.1 * s); c.lineTo(x + q * 0.2 * s, y - 1.1 * s); c.closePath(); c.fill(); } c.fillStyle = "#2A1E22"; for (const q of [-1, 1]) { ell(c, x + q * 0.2 * s, y - 0.06 * s, 0.06 * s, 0.09 * s); c.fill(); } c.strokeStyle = "#A83A30"; c.lineWidth = 0.07 * s; c.beginPath(); c.arc(x, y + 0.08 * s, 0.22 * s, 0.3, PI - 0.3); c.stroke(); };
  if (k % 3 === 2) { c.fillStyle = "#4E8A5A"; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(20 + i * 90, 300); c.lineTo(65 + i * 90, 90 + 30 * (i % 2)); c.lineTo(110 + i * 90, 300); c.closePath(); c.fill(); } return; }
  tete(150, 130, 104, "#7A4A28", "#8892A6", false); if (k % 3 === 0) tete(288, 196, 76, "#7A4A28", "#8748C6", true); else tete(290, 122, 100, "#4A2E1E", "#C8604A", false);
});
/** Le tapis du couloir. */
export const texTapis = (): THREE.CanvasTexture => texture("des-tapis", 256, 1024, (c) => { c.fillStyle = "#A8493E"; c.fillRect(0, 0, 256, 1024); c.lineWidth = 12; c.strokeStyle = "#F0C878"; c.strokeRect(22, 22, 212, 980); c.lineWidth = 5; c.strokeRect(40, 40, 176, 944); for (let i = 0; i < 9; i++) { c.save(); c.translate(128, 90 + i * 105.5); c.rotate(PI / 4); c.fillStyle = i % 2 ? "#F0C878" : "#2E5A78"; c.fillRect(-28, -28, 56, 56); c.fillStyle = "#A8493E"; c.fillRect(-13, -13, 26, 26); c.restore(); } user(c, 256, 1024, 3, 0.35); });
