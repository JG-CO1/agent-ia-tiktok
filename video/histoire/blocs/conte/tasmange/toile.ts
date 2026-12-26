/** « T'as mangé ? » (humour-tas-mange) — textures dessinées (canevas, aucune image externe). */
import type * as THREE from "three";
import { ecrire, rr, texture } from "../atelier/toile";
export { texHalo } from "../atelier/toile";

/** Vichy : tablier, nappe. */
export const texVichy = (a: string, b: string, n = 8): THREE.CanvasTexture => texture(`tm-vichy|${a}|${b}|${n}`, 512, 512, (c) => {
  const q = 512 / n; c.fillStyle = a; c.fillRect(0, 0, 512, 512); c.fillStyle = b; c.globalAlpha = 0.5;
  for (let i = 0; i < n; i += 2) { c.fillRect(i * q, 0, q, 512); c.fillRect(0, i * q, 512, q); }
  c.globalAlpha = 1;
});
/** L'onde du gong : un anneau doux, vu de face. */
export const texOnde = (): THREE.CanvasTexture => texture("tm-onde", 512, 512, (c) => {
  const g = c.createRadialGradient(256, 256, 150, 256, 256, 254); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.62, "rgba(90,70,40,1)"); g.addColorStop(0.8, "rgba(255,236,190,1)"); g.addColorStop(0.88, "rgba(120,90,50,1)"); g.addColorStop(1, "rgba(0,0,0,1)");
  c.fillStyle = "#000"; c.fillRect(0, 0, 512, 512); c.fillStyle = g; c.beginPath(); c.arc(256, 256, 254, 0, 7); c.fill();
});
/** L'ombre ronde qui monte sur le mur : un ballon avec quatre petits membres. */
export const texOmbreRonde = (): THREE.CanvasTexture => texture("tm-ombre", 512, 640, (c) => {
  c.clearRect(0, 0, 512, 640); c.filter = "blur(7px)"; c.fillStyle = "rgba(60,30,50,1)"; c.strokeStyle = "rgba(60,30,50,1)"; c.lineCap = "round"; c.lineWidth = 62;
  c.beginPath(); c.ellipse(256, 360, 165, 150, 0, 0, 7); c.fill(); rr(c, 180, 120, 152, 140, 34); c.fill();
  for (const [a, b, x, y] of [[120, 320, 42, 262], [392, 320, 470, 262], [200, 480, 168, 580], [312, 480, 344, 580]] as const) { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }
});
export const texEnseigne = (): THREE.CanvasTexture => texture("tm-enseigne", 1024, 192, (c) => { c.fillStyle = "#8A4A2A"; c.fillRect(0, 0, 1024, 192); c.strokeStyle = "#F4D9A0"; c.lineWidth = 8; rr(c, 14, 14, 996, 164, 26); c.stroke(); ecrire(c, "BOULANGERIE", 512, 100, 900, 128, "#FFE9B8"); });
/** Dessins d'enfant sur le frigo. */
export const texDessin = (k: number): THREE.CanvasTexture => texture(`tm-dessin|${k}`, 256, 256, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 256, 256); c.lineWidth = 9; c.lineCap = "round"; c.strokeStyle = ["#E86A4A", "#3A7AD8", "#4AA85A"][k % 3];
  if (k % 3 === 0) { c.beginPath(); c.arc(128, 96, 46, 0, 7); c.stroke(); c.beginPath(); c.moveTo(128, 142); c.lineTo(128, 236); c.stroke(); } else if (k % 3 === 1) { c.strokeRect(62, 110, 132, 110); c.beginPath(); c.moveTo(48, 112); c.lineTo(128, 36); c.lineTo(208, 112); c.stroke(); } else { c.beginPath(); c.arc(128, 128, 58, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; c.beginPath(); c.moveTo(128 + 74 * Math.cos(a), 128 + 74 * Math.sin(a)); c.lineTo(128 + 104 * Math.cos(a), 128 + 104 * Math.sin(a)); c.stroke(); } }
});
