/** Lieu « colline » : textures (canevas, aucune image externe) : plaques des tombes, recette, partition, calendrier, sacs du fournil. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../../toile";

const pierre = (c: Ctx, l: number, h: number, a = "#C9C2B2", b = "#A79F90"): void => { const g = c.createLinearGradient(0, 0, l, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, l, h); user(c, l, h, 7, 0.6); };
/** Plaque gravée (largeur / hauteur = 1,9) : le nom, et un petit dessin en dessous. */
export const RATIO_NOM = 1.9;
export const texNom = (nom: string, signe: "pain" | "rose" | "main" | "coeur"): THREE.CanvasTexture => texture(`lcc-nom-${nom}`, 760, 400, (c) => {
  pierre(c, 760, 400); c.strokeStyle = "rgba(70,60,48,0.55)"; c.lineWidth = 7; rr(c, 22, 22, 716, 356, 26); c.stroke(); ecrire(c, nom, 380, 140, 640, 130, "#3E362C"); c.fillStyle = "#4A4034"; c.strokeStyle = "#4A4034"; c.lineWidth = 12; c.lineCap = "round";
  if (signe === "pain") { c.beginPath(); c.ellipse(380, 288, 128, 44, 0, 0, 7); c.fill(); c.strokeStyle = "#B8AE9C"; for (const x of [310, 380, 450]) { c.beginPath(); c.moveTo(x - 14, 314); c.lineTo(x + 16, 264); c.stroke(); } }
  else if (signe === "rose") { for (const [r, a] of [[56, 0], [38, 1.6], [20, 3.2]]) { c.beginPath(); c.arc(380, 282, r, a, a + 4.9); c.stroke(); } }
  else if (signe === "coeur") { c.beginPath(); c.moveTo(380, 336); c.bezierCurveTo(270, 262, 320, 206, 380, 254); c.bezierCurveTo(440, 206, 490, 262, 380, 336); c.fill(); }
  else { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(380 - s * 130, 292); c.lineTo(380 - s * 20, 284); c.stroke(); } rr(c, 338, 256, 84, 56, 22); c.fill(); }
});
/** La recette de la brioche, retrouvée dans le sabot (0,72). */
export const RATIO_RECETTE = 0.72;
export const texRecette = (): THREE.CanvasTexture => texture("lcc-recette", 576, 800, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, "#FBF0D2"); g.addColorStop(1, "#EFD9A8"); c.fillStyle = g; c.fillRect(0, 0, 576, 800); c.strokeStyle = "rgba(140,90,40,0.35)"; c.lineWidth = 4; for (const y of [266, 534]) { c.beginPath(); c.moveTo(0, y); c.lineTo(576, y + 6); c.stroke(); }
  ecrire(c, "MA BRIOCHE", 288, 96, 480, 104, "#B4501E"); c.fillStyle = "#E09A3A"; c.beginPath(); c.ellipse(288, 254, 118, 72, 0, 0, 7); c.fill(); c.fillStyle = "#C87828"; c.beginPath(); c.arc(288, 192, 52, 0, 7); c.fill(); c.fillStyle = "rgba(255,240,200,0.6)"; c.beginPath(); c.ellipse(262, 178, 18, 11, -0.5, 0, 7); c.fill();
  ["six œufs", "du beurre", "encore du beurre", "chut !"].forEach((s, i) => ecrire(c, s, 288, 408 + i * 92, 440, i === 3 ? 84 : 72, i === 3 ? "#B4501E" : "#4A3424", undefined, MAIN));
});
/** Partition : cinq lignes, quatre notes qui montent (largeur / hauteur = 1,4). */
export const RATIO_PARTITION = 1.4;
export const texPartition = (): THREE.CanvasTexture => texture("lcc-partition", 896, 640, (c) => {
  c.fillStyle = "#FBF8EE"; c.fillRect(0, 0, 896, 640); c.strokeStyle = "#3A342E"; c.lineWidth = 6; for (const y0 of [110, 380]) { for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(50, y0 + i * 36); c.lineTo(846, y0 + i * 36); c.stroke(); } }
  c.fillStyle = "#26201C"; [[190, 218], [370, 200], [550, 182], [730, 146], [190, 416], [370, 434], [550, 452], [730, 488]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 32, 24, -0.35, 0, 7); c.fill(); c.fillRect(x + 25, y - 124, 8, 122); });
});
/** La page du calendrier : « JOUR 365 ». */
export const texJour = (n: number): THREE.CanvasTexture => texture(`lcc-jour-${n}`, 512, 560, (c) => {
  c.fillStyle = "#FDFBF4"; c.fillRect(0, 0, 512, 560); c.fillStyle = "#C2452F"; c.fillRect(0, 0, 512, 150); ecrire(c, "JOUR", 256, 78, 400, 116, "#FFFFFF"); ecrire(c, String(n), 256, 348, 440, 280, "#2E2824");
});
/** Étiquette de sac ou de pot (largeur / hauteur = 1,5). */
export const texEtiquette = (mot: string, encre = "#7A4A1E", fond = "#F2E4C2"): THREE.CanvasTexture => texture(`lcc-et-${mot}`, 480, 320, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 480, 320); user(c, 480, 320, 5, 0.4); c.strokeStyle = encre; c.lineWidth = 8; rr(c, 20, 20, 440, 280, 18); c.stroke(); ecrire(c, mot, 240, 162, 390, 130, encre); });
