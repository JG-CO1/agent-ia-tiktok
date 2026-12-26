/**
 * Textures communes de la longue du cimetière (canevas, aucune image externe). Celles du Short sont reprises telles quelles : arche, règle, pierres, « 12 MARS »,
 * vitrail, lierre, brume, poussière, halo doré. En plus : le portrait de maman (robe jaune, deux barrettes, deux boutons), l'onde dorée très fine, le panneau « ON N'ARRÊTE PAS UNE CLOCHE AVEC LA MAIN ».
 */
import type * as THREE from "three";
import { ecrire, rr, texture, user } from "../atelier/toile";

export { MAIN, POLICE, ecrire, rr, texHalo, texHaloChaud, texPanneau, texture, user, type Ctx } from "../atelier/toile";
export { RATIO_ARCHE, RATIO_PETITE, RATIO_REGLE, texArche, texBrume, texCalendrier, texHaloOr, texLierre, texPetite, texPierre, texPoussiere, texRegle, texVitrail } from "../cimetiere/toile";

/** L'onde d'une cloche : un anneau très fin, or clair, avec une lueur douce à l'intérieur. */
export const texOnde = (): THREE.CanvasTexture => texture("lc-onde", 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512);
  const g = c.createRadialGradient(256, 256, 150, 256, 256, 252);
  for (const [k, a] of [[0, 0], [0.62, 0.05], [0.84, 0.22], [0.9, 1], [0.925, 0.95], [0.955, 0.2], [1, 0]] as Array<[number, number]>) g.addColorStop(k, `rgba(255,${206 + Math.round(26 * a)},${110 + Math.round(60 * a)},${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
});
/** La règle du cimetière, clouée à l'intérieur (hauteur / largeur = 0,56). */
export const RATIO_MAIN = 0.56;
export const texMain = (): THREE.CanvasTexture => texture("lc-main", 1200, 672, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 672);
  g.addColorStop(0, "#6A4A30"); g.addColorStop(1, "#523822");
  c.fillStyle = g; c.fillRect(0, 0, 1200, 672);
  for (let i = 0; i < 5; i++) { c.fillStyle = "rgba(20,10,4,0.55)"; c.fillRect(0, 134 * i - 3, 1200, 6); }
  user(c, 1200, 672, 91, 0.8);
  c.strokeStyle = "#C9A66A"; c.lineWidth = 8; rr(c, 30, 30, 1140, 612, 22); c.stroke();
  ecrire(c, "ON N'ARRÊTE PAS", 600, 170, 1020, 170, "#F4ECD8");
  ecrire(c, "UNE CLOCHE", 600, 345, 1020, 190, "#FFD27A");
  ecrire(c, "AVEC LA MAIN", 600, 520, 1020, 170, "#F4ECD8");
});
/** Le portrait de maman (largeur / hauteur = 0,8) : la même qu'à l'image, robe jaune citron, cheveux châtains relevés, tout en double du même côté. */
export const RATIO_PHOTO = 0.8;
export const texPhoto = (): THREE.CanvasTexture => texture("lc-photo", 640, 800, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, "#CFE4EE"); g.addColorStop(1, "#F6E7C4"); c.fillStyle = g; c.fillRect(0, 0, 640, 800);
  const R = (x: number, y: number, l: number, h: number, r: number, k: string) => { c.fillStyle = k; rr(c, x, y, l, h, r); c.fill(); };
  R(250, 62, 140, 120, 40, "#7A4A28"); R(172, 140, 296, 330, 46, "#8A5630"); R(120, 548, 400, 300, 50, "#F7DC4A"); R(270, 470, 100, 110, 20, "#E4B48E"); R(222, 570, 44, 260, 6, "#F6F0E2"); R(374, 570, 44, 260, 6, "#F6F0E2"); R(214, 690, 212, 140, 8, "#F6F0E2");
  R(194, 206, 252, 280, 40, "#EFC6A2"); c.fillStyle = "#8A5630"; c.beginPath(); c.moveTo(186, 280); c.lineTo(186, 176); c.lineTo(454, 176); c.lineTo(454, 250); c.quadraticCurveTo(330, 268, 262, 214); c.quadraticCurveTo(236, 262, 186, 280); c.fill();
  c.lineCap = "round"; c.strokeStyle = "#3A2418"; c.lineWidth = 11; for (const x of [262, 378]) { c.beginPath(); c.arc(x, 346, 27, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
  c.fillStyle = "rgba(232,120,96,0.42)"; for (const x of [226, 414]) { c.beginPath(); c.arc(x, 394, 27, 0, 7); c.fill(); }
  c.fillStyle = "#8A2E2E"; c.beginPath(); c.moveTo(262, 396); c.quadraticCurveTo(320, 412, 378, 396); c.quadraticCurveTo(366, 462, 320, 462); c.quadraticCurveTo(274, 462, 262, 396); c.fill(); R(274, 398, 92, 18, 8, "#FFFFFF");
  for (const i of [0, 1]) { R(424, 232 + 40 * i, 56, 22, 10, "#D8504A"); c.fillStyle = "#D8504A"; c.beginPath(); c.arc(462, 628 + 50 * i, 17, 0, 7); c.fill(); }
  const v = c.createRadialGradient(320, 400, 280, 320, 400, 560); v.addColorStop(0, "rgba(90,60,30,0)"); v.addColorStop(1, "rgba(90,60,30,0.34)"); c.fillStyle = v; c.fillRect(0, 0, 640, 800);
});
