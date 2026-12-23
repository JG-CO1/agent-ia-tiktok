/** « Les objets ont la rage » (humour-objets) — textes et images dessinés au canevas (aucune image externe, aucune marque). */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texPanneau, texture, user, type Ctx } from "../atelier/toile";
export { texHalo } from "../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;

/** L'ardoise du frigo : le compte des visites de la nuit, cinq bâtons (le sixième est tracé en direct). */
export const texArdoise = (): THREE.CanvasTexture => texture("ob-ardoise", 768, 560, (c) => {
  c.fillStyle = "#26352F"; c.fillRect(0, 0, 768, 560); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.012 + 0.03 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 768, al(i * 5) * 560, 40 + 90 * al(i * 7), 8 + 14 * al(i * 9), al(i) * 3, 0, 2 * PI); c.fill(); }
  ecrire(c, "FRIGO OUVERT", 384, 118, 660, 120, "#F6F2E4", undefined, MAIN); ecrire(c, "cette nuit :", 384, 222, 420, 72, "#FFD85A", undefined, MAIN, 700);
  c.strokeStyle = "#F6F2E4"; c.lineWidth = 22; c.lineCap = "round"; for (let i = 0; i < 4; i++) { const x = 150 + i * 72; c.beginPath(); c.moveTo(x + 6 * al(i), 300); c.lineTo(x - 8 * al(i * 3), 486); c.stroke(); } c.beginPath(); c.moveTo(118, 462); c.lineTo(402, 318); c.stroke();
});
export const texNote = (): THREE.CanvasTexture => texture("ob-note", 768, 900, (c) => {
  c.fillStyle = "#FFF4C8"; c.fillRect(0, 0, 768, 900); user(c, 768, 900, 5, 0.5); ecrire(c, "RÉUNION", 384, 170, 660, 190, "#D02A2A", undefined, MAIN); ecrire(c, "CE SOIR", 384, 345, 600, 160, "#D02A2A", undefined, MAIN);
  c.strokeStyle = "#2A2430"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(110, 455); c.quadraticCurveTo(384, 430, 660, 462); c.stroke(); ecrire(c, "Sujet :", 384, 560, 480, 120, "#2A2430", undefined, MAIN); ecrire(c, "ELLE", 384, 735, 600, 230, "#2A2430", undefined, MAIN);
});
export const texOrdre = (): THREE.CanvasTexture => texture("ob-ordre", 768, 960, (c) => {
  c.fillStyle = "#FBF6E8"; c.fillRect(0, 0, 768, 960); user(c, 768, 960, 9, 0.35); c.fillStyle = "#D8403A"; c.fillRect(0, 0, 768, 210); ecrire(c, "ORDRE DU JOUR", 384, 112, 690, 130, "#FFFFFF");
  ["1. ELLE", "2. ELLE", "3. ELLE"].forEach((l, i) => ecrire(c, l, 384, 350 + i * 215, 620, 190, "#22262E", undefined, MAIN));
});
export const texPetit = (lignes: string[], fond: string, encre: string, ratio = 0.6): THREE.CanvasTexture => texPanneau({ lignes, fond, encre, bord: encre, ratio, neuf: true });
/** Chiffres verts de la plaque de cuisson. */
export const texHeure = (h: string, c0 = "#7CFFB2"): THREE.CanvasTexture => texture(`ob-heure|${h}|${c0}`, 384, 160, (c) => { c.fillStyle = "#0E1412"; c.fillRect(0, 0, 384, 160); ecrire(c, h, 192, 84, 330, 130, c0, undefined, "monospace"); });
/** Le dessin d'enfant collé sur le frigo : une petite fille, un frigo, un cœur. */
export const texDessin = (): THREE.CanvasTexture => texture("ob-dessin", 512, 640, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 512, 640); c.lineCap = "round"; c.lineWidth = 11;
  c.fillStyle = "#FFD33A"; c.beginPath(); c.arc(80, 80, 46, 0, 2 * PI); c.fill(); c.strokeStyle = "#5AAE4A"; for (let i = 0; i < 22; i++) { c.beginPath(); c.moveTo(14 + i * 23, 560); c.lineTo(20 + i * 23, 528 - 14 * al(i)); c.stroke(); }
  c.fillStyle = "#E2483C"; rr(c, 268, 190, 170, 350, 22); c.fill(); c.strokeStyle = "#2A2A30"; c.beginPath(); c.moveTo(268, 300); c.lineTo(438, 300); c.stroke(); for (const x of [318, 388]) { c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x, 246, 20, 0, 2 * PI); c.fill(); c.fillStyle = "#1A1A20"; c.beginPath(); c.arc(x, 248, 9, 0, 2 * PI); c.fill(); }
  c.beginPath(); c.arc(353, 340, 36, 0.2 * PI, 0.8 * PI); c.stroke(); c.strokeStyle = "#8A4FC8"; c.beginPath(); c.arc(150, 300, 44, 0, 2 * PI); c.stroke(); c.beginPath(); c.moveTo(150, 344); c.lineTo(150, 470); c.moveTo(150, 390); c.lineTo(80, 350); c.moveTo(150, 390); c.lineTo(262, 372); c.moveTo(150, 470); c.lineTo(110, 540); c.moveTo(150, 470); c.lineTo(190, 540); c.stroke(); c.beginPath(); c.arc(150, 304, 20, 0.15 * PI, 0.85 * PI); c.stroke();
  c.fillStyle = "#F0506E"; c.beginPath(); c.moveTo(212, 190); c.bezierCurveTo(160, 130, 180, 90, 212, 122); c.bezierCurveTo(246, 90, 264, 130, 212, 190); c.fill(); ecrire(c, "MON FRIGO", 256, 598, 420, 70, "#8A4FC8", undefined, MAIN);
});
export const texYaourt = (): THREE.CanvasTexture => texture("ob-yaourt", 640, 420, (c) => {
  c.fillStyle = "#FFF2F4"; c.fillRect(0, 0, 640, 420); c.fillStyle = "#F0709A"; c.fillRect(0, 0, 640, 60); c.fillRect(0, 360, 640, 60); ecrire(c, "LE DERNIER", 320, 160, 590, 130, "#C8285A"); 
  for (const [x, y] of [[230, 285], [320, 295], [410, 285]]) { c.fillStyle = "#E8283A"; c.beginPath(); c.moveTo(x, y + 48); c.bezierCurveTo(x - 52, y + 4, x - 34, y - 34, x, y - 24); c.bezierCurveTo(x + 34, y - 34, x + 52, y + 4, x, y + 48); c.fill(); c.fillStyle = "#4AA84A"; c.beginPath(); c.ellipse(x, y - 28, 26, 9, 0, 0, 2 * PI); c.fill(); }
});
/** La ville la nuit, vue par la fenêtre. */
export const texNuit = (): THREE.CanvasTexture => texture("ob-nuit", 640, 640, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#0C1238"); g.addColorStop(0.65, "#2C3E86"); g.addColorStop(1, "#5A66B0"); c.fillStyle = g; c.fillRect(0, 0, 640, 640);
  c.fillStyle = "#FFF4D0"; c.beginPath(); c.arc(470, 130, 52, 0, 2 * PI); c.fill(); for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * al(i)})`; c.fillRect(al(i * 3) * 640, al(i * 5) * 330, 3, 3); }
  for (let i = 0; i < 8; i++) { const x = i * 84 - 12, h = 170 + 150 * al(i * 7); c.fillStyle = i % 2 ? "#141B42" : "#1B2450"; c.fillRect(x, 640 - h, 88, h); for (let k = 0; k < 18; k++) if (al(i * 31 + k) > 0.62) { c.fillStyle = "#FFCF6A"; c.fillRect(x + 12 + (k % 3) * 24, 640 - h + 22 + Math.floor(k / 3) * 34, 13, 18); } }
});
/** Papier peint : petits motifs (losanges ou pois). */
export const texPapier = (fond: string, motif: string, pois = false): THREE.CanvasTexture => texture(`ob-pap|${fond}|${motif}|${pois}`, 768, 768, (c: Ctx) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768); c.fillStyle = motif; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = 48 + i * 96 + (j % 2) * 48, y = 48 + j * 96; c.beginPath(); if (pois) c.arc(x, y, 14, 0, 2 * PI); else { c.moveTo(x, y - 26); c.lineTo(x + 15, y); c.lineTo(x, y + 26); c.lineTo(x - 15, y); } c.fill(); }
});
/** Petits cadres de famille, dessinés en blocs (aucune photo réelle). */
export const texCadre = (n: number): THREE.CanvasTexture => texture(`ob-cadre|${n}`, 320, 400, (c) => {
  const F = ["#BFE0F0", "#FFE0B0", "#D8F0C8", "#F4D0E0"][n % 4]; c.fillStyle = F; c.fillRect(0, 0, 320, 400); c.fillStyle = "#5AA04A"; c.fillRect(0, 300, 320, 100);
  c.fillStyle = "#3A2418"; rr(c, 100, 90, 120, 60, 26); c.fill(); c.fillStyle = "#C98E62"; rr(c, 108, 112, 104, 104, 16); c.fill(); c.fillStyle = "#2A1E22"; c.fillRect(134, 150, 12, 18); c.fillRect(174, 150, 12, 18); c.fillStyle = "#FFFFFF"; c.fillRect(140, 188, 40, 10); c.fillStyle = ["#F0506E", "#35B27A", "#F2B93A", "#4A7AD0"][n % 4]; rr(c, 96, 216, 128, 120, 16); c.fill();
});
