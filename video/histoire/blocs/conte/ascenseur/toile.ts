/** « Dans cet ascenseur, les boutons, c'est des âges » (ascenseur-ages) — textures au canevas : numéros des boutons, lentille, cadran, lettres de laiton, écran flou, hublot, dessins d'enfants. Aucune marque, aucune interface réelle. */
import * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud, texPanneau } from "../atelier/toile";
import { TAB, alea } from "./histoire";

const PI = Math.PI;
/** Les cent numéros, d'un seul tenant (fond transparent), au pas du tableau. */
export const texNumeros = (): THREE.CanvasTexture => texture("asc-num", 1060, 1180, (c) => {
  c.clearRect(0, 0, 1060, 1180); for (let i = 0; i < 100; i++) ecrire(c, String(i + 1), 53 + 106 * (i % 10), 59 + 118 * (9 - Math.floor(i / 10)) + 3, 66, 54, "#3A1E0C");
});
export const NUM_L: [number, number] = [TAB.px * 10, TAB.py * 10];
/** La grosse lentille : le numéro sombre sur un verre doré. */
export const texLentille = (n: number): THREE.CanvasTexture => texture(`asc-len-${n}`, 384, 384, (c) => {
  c.clearRect(0, 0, 384, 384); const g = c.createRadialGradient(192, 170, 20, 192, 192, 190); g.addColorStop(0, "#FFF4C8"); g.addColorStop(0.55, "#FFD467"); g.addColorStop(1, "#F09A1E");
  c.fillStyle = g; c.beginPath(); c.arc(192, 192, 188, 0, 7); c.fill(); ecrire(c, String(n), 192, 204, n > 99 ? 300 : 270, 250, "#3A1606");
});
/** Cadran en demi-lune (ratio 0,56), gradué comme une horloge. */
export const texCadran = (): THREE.CanvasTexture => texture("asc-cadran", 800, 448, (c) => {
  c.clearRect(0, 0, 800, 448); c.fillStyle = "#FFF1CC"; c.beginPath(); c.arc(400, 420, 384, PI, 0); c.lineTo(784, 440); c.lineTo(16, 440); c.fill(); c.strokeStyle = "#7A4A1A"; c.lineWidth = 12; c.beginPath(); c.arc(400, 420, 376, PI, 0); c.stroke();
  for (let i = 0; i <= 20; i++) { const a = PI + (PI * (i + 0.5)) / 21, r = i % 4 ? 346 : 326; c.lineWidth = i % 4 ? 6 : 12; c.beginPath(); c.moveTo(400 + Math.cos(a) * 366, 420 + Math.sin(a) * 366); c.lineTo(400 + Math.cos(a) * r, 420 + Math.sin(a) * r); c.stroke(); }
  ["1", "20", "40", "60", "80", "100"].forEach((s, i) => { const a = PI + (PI * (i * 4 + 0.5)) / 21; ecrire(c, s, 400 + Math.cos(a) * 268, 420 + Math.sin(a) * 268 + (i === 0 || i === 5 ? -10 : 4), 110, 72, "#4A2A10"); });
});
export const texLettre = (l: string): THREE.CanvasTexture => texture(`asc-let-${l}`, 200, 240, (c) => { c.fillStyle = "#1E3A5E"; c.fillRect(0, 0, 200, 240); c.strokeStyle = "#F2C860"; c.lineWidth = 12; c.strokeRect(10, 10, 180, 220); if (l !== "Â") { ecrire(c, l, 100, 130, 150, 190, "#FFE9B0"); return; } ecrire(c, "A", 100, 148, 150, 158, "#FFE9B0"); c.strokeStyle = "#FF4A3A"; c.lineWidth = 22; c.lineJoin = "round"; c.beginPath(); c.moveTo(56, 72); c.lineTo(100, 32); c.lineTo(144, 72); c.stroke(); });
/** Une plume : tuyau et barbes, sur fond transparent. */
export const texPlume = (): THREE.CanvasTexture => texture("asc-plume", 160, 360, (c) => {
  c.clearRect(0, 0, 160, 360); c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(84, 300); c.bezierCurveTo(10, 250, 6, 110, 96, 8); c.bezierCurveTo(160, 90, 158, 230, 84, 300); c.fill();
  c.strokeStyle = "#D6D2E2"; c.lineWidth = 4; for (let i = 0; i < 11; i++) { const y = 70 + i * 20; c.beginPath(); c.moveTo(88, y + 14); c.lineTo(88 - 46 + Math.abs(i - 5) * 4, y - 8); c.moveTo(88, y + 14); c.lineTo(88 + 42 - Math.abs(i - 5) * 4, y - 8); c.stroke(); }
  c.strokeStyle = "#E8DCC0"; c.lineWidth = 9; c.beginPath(); c.moveTo(92, 40); c.quadraticCurveTo(96, 200, 76, 352); c.stroke();
});
/** Écran allumé : des lignes floues qui défilent (rien de lisible, aucune interface réelle). */
export const texFlou = (ph: number): THREE.CanvasTexture => texture(`asc-flou-${ph}`, 180, 330, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, "#BFE0FF"); g.addColorStop(1, "#6FA8F8"); c.fillStyle = g; c.fillRect(0, 0, 180, 330); c.fillStyle = "rgba(255,255,255,0.75)";
  for (let i = -1; i < 8; i++) { rr(c, 20 + (i % 2 ? 24 : 0), i * 52 - ph * 26 + 14, 90 + 26 * alea(i + 3), 30, 14); c.fill(); }
});
export const texPorte = (n: number): THREE.CanvasTexture => texture(`asc-porte-${n}`, 128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.fillStyle = "#F2C860"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); ecrire(c, String(n), 64, 70, 90, 70, "#3A1E0C"); });
/** Le ciel dans la fenêtre ronde du bout du couloir. */
export const texHublot = (nuit: boolean): THREE.CanvasTexture => texture(`asc-hublot-${nuit}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.save(); c.beginPath(); c.arc(256, 256, 254, 0, 7); c.clip();
  const g = c.createLinearGradient(0, 0, 0, 512); if (nuit) { g.addColorStop(0, "#1A2458"); g.addColorStop(1, "#6A5AA0"); } else { g.addColorStop(0, "#5AA8EC"); g.addColorStop(0.7, "#FFE2A8"); g.addColorStop(1, "#FFC070"); }
  c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.fillStyle = nuit ? "#FFF2C0" : "rgba(255,255,255,0.9)";
  if (nuit) { for (let i = 0; i < 40; i++) c.fillRect(alea(i) * 512, alea(i * 3) * 360, 5, 5); c.beginPath(); c.arc(340, 140, 52, 0, 7); c.fill(); } else for (const [x, y, r] of [[130, 190, 60], [190, 170, 76], [260, 200, 58], [360, 110, 40], [410, 120, 50]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.55, 0, 0, 7); c.fill(); }
  c.fillStyle = nuit ? "#2A2A5A" : "#8A6A8A"; for (let i = 0; i < 9; i++) c.fillRect(i * 60 - 10, 380 + 60 * alea(i * 7), 54, 200); c.restore();
});
/** Le pull de Noël : sapin, bandes, flocons (motif original). */
export const texPull = (): THREE.CanvasTexture => texture("asc-pull", 400, 400, (c) => {
  c.fillStyle = "#1E8A4C"; c.fillRect(0, 0, 400, 400); for (const y of [22, 352]) { c.fillStyle = "#D8263A"; c.fillRect(0, y, 400, 34); c.fillStyle = "#FFFFFF"; for (let i = 0; i < 10; i++) c.fillRect(8 + i * 40, y + 10, 18, 14); }
  c.fillStyle = "#FFFFFF"; for (let i = 0; i < 16; i++) c.fillRect(alea(i) * 380, 70 + alea(i * 5) * 260, 13, 13); c.fillStyle = "#0E5A30"; for (const [y, l] of [[90, 60], [150, 92], [215, 124]]) { c.beginPath(); c.moveTo(200, y - 26); c.lineTo(200 + l, y + 74); c.lineTo(200 - l, y + 74); c.fill(); }
  c.fillStyle = "#7A4A1A"; c.fillRect(182, 288, 36, 40); c.fillStyle = "#FFD23A"; c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * PI) / 5 - PI / 2, r = k % 2 ? 13 : 32; c.lineTo(200 + r * Math.cos(a), 62 + r * Math.sin(a)); } c.fill(); ["#FF5A4A", "#FFD23A", "#5AB8FF", "#FF8AC0"].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(150 + i * 34, 250 - (i % 2) * 74, 13, 0, 7); c.fill(); });
});
const trait = (c: Ctx, P: Array<[number, number]>, k: string, l = 9): void => { c.strokeStyle = k; c.lineWidth = l; c.lineJoin = c.lineCap = "round"; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
/** Dessins au feutre sur le carton de la cabane : 0 = deux bonshommes main dans la main, 1 = un soleil, 2 = un ascenseur et une fusée. */
export const texDessin = (i: number): THREE.CanvasTexture => texture(`asc-dessin-${i}`, 400, 400, (c) => {
  c.clearRect(0, 0, 400, 400);
  if (i === 0) { for (const [x, e, k] of [[125, 1, "#2C5CC8"], [275, 1.25, "#E8A010"]] as Array<[number, number, string]>) { c.strokeStyle = k; c.lineWidth = 10; c.beginPath(); c.arc(x, 250 - 110 * e, 36, 0, 7); c.stroke(); trait(c, [[x, 250 - 74 * e], [x, 270]], k); trait(c, [[x - 34, 350], [x, 270], [x + 34, 350]], k); trait(c, [[x - 58, 230 - 20 * e], [x, 250 - 44 * e], [x + 58, 230 - 20 * e]], k); trait(c, [[x - 12, 254 - 104 * e], [x, 262 - 104 * e], [x + 12, 254 - 104 * e]], k, 6); } trait(c, [[118, 96], [130, 60]], "#2C5CC8", 8); return; }
  if (i === 1) { c.strokeStyle = "#F0A010"; c.lineWidth = 13; c.beginPath(); c.arc(200, 200, 74, 0, 7); c.stroke(); for (let k = 0; k < 10; k++) { const a = (k * PI) / 5; trait(c, [[200 + 98 * Math.cos(a), 200 + 98 * Math.sin(a)], [200 + 156 * Math.cos(a), 200 + 156 * Math.sin(a)]], "#F0A010", 12); } trait(c, [[168, 214], [200, 236], [232, 214]], "#F0A010", 9); return; }
  trait(c, [[120, 340], [120, 120], [200, 30], [280, 120], [280, 340], [120, 340]], "#D8263A", 12); trait(c, [[120, 270], [60, 340], [120, 330]], "#D8263A"); trait(c, [[280, 270], [340, 340], [280, 330]], "#D8263A"); c.strokeStyle = "#2C5CC8"; c.lineWidth = 11; c.beginPath(); c.arc(200, 160, 36, 0, 7); c.stroke(); trait(c, [[160, 350], [200, 396], [240, 350]], "#F0A010", 13);
});
export const texPancarte = (): THREE.CanvasTexture => texture("asc-pancarte", 640, 300, (c) => { c.fillStyle = "#F6E8C8"; c.fillRect(0, 0, 640, 300); user(c, 640, 300, 5, 0.5); ecrire(c, "INTERDIT", 320, 96, 540, 130, "#D8263A", undefined, MAIN); ecrire(c, "AUX GRANDS", 320, 212, 560, 116, "#2C5CC8", undefined, MAIN); });
/** Reflets en biais sur le miroir. */
export const texReflet = (): THREE.CanvasTexture => texture("asc-reflet", 256, 384, (c) => { c.clearRect(0, 0, 256, 384); for (const [x, w, a] of [[40, 46, 0.55], [104, 16, 0.4], [196, 30, 0.35]]) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.moveTo(x + 60, 0); c.lineTo(x + 60 + w, 0); c.lineTo(x - 60 + w, 384); c.lineTo(x - 60, 384); c.fill(); } });
/** Rond doux, bouton géant du premier plan. */
export const texGros = (n: number, on: boolean): THREE.CanvasTexture => texture(`asc-gros-${n}-${on}`, 384, 384, (c) => { c.clearRect(0, 0, 384, 384); const g = c.createRadialGradient(192, 180, 10, 192, 192, 190); if (on) { g.addColorStop(0, "#FFF6CC"); g.addColorStop(0.6, "#FFCE4E"); g.addColorStop(1, "#F08A10"); } else { g.addColorStop(0, "#FFF8E8"); g.addColorStop(1, "#D8BE90"); } c.fillStyle = g; c.beginPath(); c.arc(192, 192, 188, 0, 7); c.fill(); ecrire(c, String(n), 192, 206, 270, 250, on ? "#7A1E06" : "#5A4028"); });
