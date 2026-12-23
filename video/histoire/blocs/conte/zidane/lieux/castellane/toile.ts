/** Textures du lieu « castellane » (canevas, aucune image externe, aucune marque) : écriteau, tableau à la craie, schéma du geste, motifs berbères, affiche, page de carnet, Lune. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Trait de craie : plusieurs passes un peu décalées, grain. */
function craie(c: Ctx, P: Array<[number, number]>, w: number, coul: string, g = 0): void {
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = coul;
  for (let k = 0; k < 3; k++) { c.globalAlpha = [0.85, 0.4, 0.3][k]; c.lineWidth = w * [1, 1.35, 0.7][k]; c.beginPath(); P.forEach(([x, y], i) => { const X = x + (al(g + i * 3 + k * 7) - 0.5) * w * 0.35, Y = y + (al(g + i * 5 + k * 11) - 0.5) * w * 0.35; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.stroke(); }
  c.globalAlpha = 1;
}
const arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 26): Array<[number, number]> => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
/** Écriteau en carton, au feutre. */
export const texPanne = (): THREE.CanvasTexture => texture("cas-panne", 768, 512, (c) => {
  c.fillStyle = "#C9A26C"; c.fillRect(0, 0, 768, 512);
  ecrire(c, "ASCENSEUR", 384, 170, 660, 140, "#24201C", undefined, MAIN, 700); ecrire(c, "EN PANNE", 384, 340, 660, 170, "#B8242C", undefined, MAIN, 700);
  user(c, 768, 512, 3, 1.1);
});
/** Le tableau noir de la Coupe du monde des copains : titre, coupe dessinée, étoiles. `k` 0..1 = dernière étoile en train d'être dessinée. */
export const texTableau = (k = 1): THREE.CanvasTexture => texture(`cas-tab|${Math.round(k * 8)}`, 1280, 800, (c) => {
  c.fillStyle = "#24443A"; c.fillRect(0, 0, 1280, 800);
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(230,240,230,${0.02 + 0.035 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 1280, al(i * 5) * 800, 60 + 200 * al(i * 7), 20 + 60 * al(i * 9), al(i) * 3, 0, 7); c.fill(); }
  ecrire(c, "COUPE DU MONDE", 640, 130, 1140, 150, "#FFF6E0", undefined, MAIN, 700); ecrire(c, "DES COPAINS", 640, 270, 800, 110, "#FFD968", undefined, MAIN, 700);
  craie(c, [[180, 345], [1100, 338]], 8, "#F4F0E4", 3);
  // la coupe dessinée
  craie(c, [[520, 410], [545, 590], [600, 640], [680, 640], [735, 590], [760, 410], [520, 410]], 12, "#FFE9A8", 11);
  craie(c, arc(500, 480, 62, 66, -1.2, -4.9), 11, "#FFE9A8", 21); craie(c, arc(780, 480, 62, 66, -1.9, 1.8), 11, "#FFE9A8", 31);
  craie(c, [[640, 640], [640, 690]], 14, "#FFE9A8", 41); craie(c, [[550, 740], [560, 692], [720, 692], [730, 740], [550, 740]], 12, "#FFE9A8", 51);
  // deux équipes : des bonshommes, sans aucun chiffre
  const homme = (x: number, y: number, e: number, coul: string, g: number) => { craie(c, arc(x, y, 16 * e, 16 * e, 0, 6.4, 14), 6, coul, g); craie(c, [[x, y + 16 * e], [x, y + 62 * e]], 6, coul, g + 1); craie(c, [[x - 30 * e, y + 22 * e], [x, y + 34 * e], [x + 30 * e, y + 18 * e]], 6, coul, g + 2); craie(c, [[x - 22 * e, y + 104 * e], [x, y + 62 * e], [x + 26 * e, y + 100 * e]], 6, coul, g + 3); };
  for (let i = 0; i < 3; i++) { homme(140 + i * 105, 480 + (i % 2) * 40, 1.25, "#A8D8F4", i * 7); homme(930 + i * 105, 520 - (i % 2) * 40, 1.25, "#F4B0A0", 50 + i * 7); }
  const etoile = (x: number, y: number, r: number, u: number, g: number) => { const P: Array<[number, number]> = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }); const n = Math.max(1, Math.round(u * 5)); if (u > 0.05) craie(c, P.slice(0, n + 1), 9, "#FFD968", g); };
  etoile(400, 690, 42, 1, 61); etoile(880, 690, 42, k, 71);
});
/** La boucle du geste, en pixels du canevas 1024 × 768 : un tour sur soi, puis la fuite. */
const TRACE: Array<[number, number]> = [...arc(520, 400, 165, 150, Math.PI, Math.PI * 2.95, 40), ...Array.from({ length: 16 }, (_, i) => [365 + (i + 1) * 31, 420 - 170 * Math.sin((i + 1) * 0.12) - i * 6] as [number, number])];
/** Pointe de la craie à l'avancement `u` 0..1, en fractions de la plaque (−0,5..0,5 ; y vers le haut). */
export function pointeSchema(u: number): [number, number] { const x = Math.min(TRACE.length - 1.001, Math.max(0, u * TRACE.length - 1)), i = Math.floor(x), f = x - i, a = TRACE[i], b = TRACE[i + 1]; return [(a[0] + (b[0] - a[0]) * f) / 1024 - 0.5, 0.5 - (a[1] + (b[1] - a[1]) * f) / 768]; }
/** Schéma du geste à la craie, posé au sol, fond transparent. `k` 0..20 : avancement de la flèche. */
export const texSchema = (k: number): THREE.CanvasTexture => texture(`cas-sch|${k}`, 1024, 768, (c) => {
  c.clearRect(0, 0, 1024, 768);
  const semelle = (x: number, y: number, a: number, coul: string, g: number) => { const P = [...arc(0, -36, 24, 34, Math.PI, 2 * Math.PI, 10), ...arc(0, 40, 19, 24, 0, Math.PI, 8), [-24, -36] as [number, number]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)] as [number, number]); craie(c, P, 14, coul, g); };
  semelle(270, 560, 0.1, "#F4F2EA", 1); semelle(370, 590, -0.1, "#F4F2EA", 2);
  craie(c, arc(320, 400, 44, 44, 0, 6.5, 20), 16, "#FFFFFF", 5); craie(c, arc(320, 400, 16, 16, 0, 6.5, 12), 12, "#FFFFFF", 6);
  // la boucle : le tour sur soi, puis la fuite du ballon
  const Q = TRACE, n = Math.round((Q.length * Math.min(20, k)) / 20); if (n > 1) craie(c, Q.slice(0, n), 24, "#FFD23A", 9);
  if (k >= 20) { const [x, y] = Q[Q.length - 1]; craie(c, [[x - 52, y + 2], [x + 6, y - 8], [x - 22, y + 48]], 24, "#FFD23A", 15); }
  semelle(700, 560, 0.5, "#A8E0FF", 21); semelle(790, 610, 0.3, "#A8E0FF", 22);
});
/** Frises géométriques peintes : losanges, triangles, chevrons (poterie et tapis). */
export const texFrise = (fond = "#E8D4AE", a = "#8A2E22", b = "#2A2622"): THREE.CanvasTexture => texture(`cas-fri|${fond}|${a}|${b}`, 1024, 512, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 1024, 512);
  const tri = (x: number, y: number, w: number, h: number, k: string) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w / 2, y + h); c.closePath(); c.fill(); };
  for (const y of [18, 494]) { c.fillStyle = b; c.fillRect(0, y - 8, 1024, 14); }
  for (let i = 0; i < 16; i++) { tri(i * 64, 34, 64, 50, i % 2 ? a : b); tri(i * 64, 478, 64, -50, i % 2 ? b : a); }
  for (let i = 0; i < 8; i++) { const x = i * 128 + 64; for (const [r, k] of [[92, b], [70, fond], [54, a], [34, fond], [18, b]] as Array<[number, string]>) { c.fillStyle = k; c.beginPath(); c.moveTo(x, 256 - r * 1.5); c.lineTo(x + r * 0.66, 256); c.lineTo(x, 256 + r * 1.5); c.lineTo(x - r * 0.66, 256); c.closePath(); c.fill(); } }
  user(c, 1024, 512, 7, 0.5);
});
/** Affiche d'enfant : un footballeur en silhouette devant un soleil. Aucun mot, aucune marque. */
export const texFootballeur = (): THREE.CanvasTexture => texture("cas-foot", 512, 720, (c) => {
  c.fillStyle = "#2E6AA8"; c.fillRect(0, 0, 512, 720); c.fillStyle = "#F2C44A"; c.beginPath(); c.arc(256, 270, 170, 0, 7); c.fill(); c.fillStyle = "#3E8A4A"; c.fillRect(0, 560, 512, 160);
  const m = (P: Array<[number, number]>, w: number) => { c.strokeStyle = "#1C2030"; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  c.fillStyle = "#1C2030"; rr(c, 226, 170, 62, 66, 14); c.fill(); m([[256, 260], [246, 390]], 74); m([[250, 280], [160, 330], [120, 290]], 30); m([[262, 280], [350, 320], [390, 380]], 30); m([[236, 410], [220, 510], [230, 600]], 40); m([[256, 410], [330, 470], [420, 450]], 40);
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(452, 400, 36, 0, 7); c.fill();
  user(c, 512, 720, 12, 0.8);
});
/** Page du carnet du recruteur : gribouillis, un petit terrain, une flèche qui serpente (aucun mot lisible). */
export const texCarnet = (): THREE.CanvasTexture => texture("cas-carnet", 512, 640, (c) => {
  c.fillStyle = "#F8F2DE"; c.fillRect(0, 0, 512, 640); c.strokeStyle = "rgba(90,130,190,0.35)"; c.lineWidth = 3; for (let y = 60; y < 640; y += 38) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
  c.strokeStyle = "#2A3048"; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); for (let x = 46; x < 430 - 130 * al(i); x += 9) c.lineTo(x, 92 + i * 38 + 9 * Math.sin(x * 0.4 + i) * al(x + i)); c.stroke(); }
  c.strokeRect(70, 360, 370, 220); c.beginPath(); c.moveTo(255, 360); c.lineTo(255, 580); c.stroke(); c.beginPath(); c.arc(255, 470, 44, 0, 7); c.stroke();
  c.strokeStyle = "#C0392B"; c.lineWidth = 8; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(95 + i * 8, 470 + 60 * Math.sin(i * 0.55)); c.stroke();
});
/** Lune : disque crème à mers grises, fond transparent, halo. */
export const texLune = (): THREE.CanvasTexture => texture("cas-lune", 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); const G = c.createRadialGradient(256, 256, 150, 256, 256, 256); G.addColorStop(0, "rgba(220,230,255,0.55)"); G.addColorStop(1, "rgba(200,215,255,0)"); c.fillStyle = G; c.fillRect(0, 0, 512, 512);
  c.save(); c.beginPath(); c.arc(256, 256, 172, 0, 7); c.clip(); c.fillStyle = "#FFF8E4"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(150,150,170,${0.12 + 0.14 * al(i)})`; c.beginPath(); c.ellipse(110 + al(i * 3) * 290, 110 + al(i * 5) * 290, 14 + 46 * al(i * 7), 12 + 36 * al(i * 9), al(i) * 3, 0, 7); c.fill(); }
  c.restore();
});
/** Photo de montagnes (village de pierre, oliviers), tirage couleur passé. */
export const texMontagne = (): THREE.CanvasTexture => texture("cas-mont", 768, 512, (c) => {
  const G = c.createLinearGradient(0, 0, 0, 512); G.addColorStop(0, "#9CC4DC"); G.addColorStop(0.55, "#F2E2C0"); c.fillStyle = G; c.fillRect(0, 0, 768, 512);
  const crete = (y: number, a: number, k: string, g: number) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, 512); for (let x = 0; x <= 768; x += 32) c.lineTo(x, y - a * (0.5 + 0.5 * Math.sin(x * 0.011 + g)) - a * 0.4 * al(x + g)); c.lineTo(768, 512); c.fill(); };
  crete(270, 170, "#8FA2B8", 1); crete(330, 120, "#7E9A86", 3); crete(400, 80, "#6E8A4E", 5); crete(470, 40, "#8E7A46", 7);
  for (let i = 0; i < 15; i++) { const x = 250 + 270 * al(i * 3), y = 330 + 70 * al(i * 5); c.fillStyle = ["#E8D8B8", "#D8C09A", "#F2E6CC"][i % 3]; c.fillRect(x, y, 40, 30); c.fillStyle = "#B8603A"; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 20, y - 18); c.lineTo(x + 46, y); c.fill(); c.fillStyle = "#4A3A2E"; c.fillRect(x + 15, y + 12, 9, 18); }
  for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? "#4E6E3A" : "#6A8A4A"; c.beginPath(); c.arc(al(i * 7) * 768, 440 + 50 * al(i * 9), 12 + 12 * al(i), 0, 7); c.fill(); }
  user(c, 768, 512, 5, 0.6);
});
