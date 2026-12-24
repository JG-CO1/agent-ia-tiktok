/** « Mes chaussures marchent toutes seules… » (cordonnerie-soeur) — textures dessinées au canevas : écriteaux, empreinte de lumière, papier peint, Anaïs à l'écran. Aucune marque, aucune image externe. */
import type * as THREE from "three";
import { ecrire, rr, texPanneau, texture, texHalo, texHaloChaud } from "../atelier/toile";
import { texVisage } from "../rires/toile";
export { texHalo, texHaloChaud };
const PI = Math.PI, al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Écriteau peint, lettres mesurées, bord de la couleur des lettres. */
export const panneau = (lignes: string[], fond: string, encre: string, ratio: number, bord = encre): THREE.CanvasTexture => texPanneau({ lignes, fond, encre, bord, ratio, neuf: true });
/** Semelle de lumière (additif) : fond noir, contour doux, dessins de la semelle. */
export const texEmpreinte = (): THREE.CanvasTexture => texture("cs-empreinte", 256, 384, (c) => {
  c.clearRect(0, 0, 256, 384);
  const forme = (e: number) => { c.beginPath(); c.ellipse(134, 128, 62 + e, 92 + e, 0.06, 0, 2 * PI); c.fill(); c.beginPath(); c.ellipse(120, 288, 46 + e, 62 + e, 0, 0, 2 * PI); c.fill(); c.fillRect(88 - e, 170, 78 + 2 * e, 90); };
  c.save(); c.filter = "blur(16px)"; c.fillStyle = "rgba(255,150,30,0.9)"; forme(10); c.restore();
  c.fillStyle = "#FFB92E"; forme(0); c.fillStyle = "#FFE28A"; forme(-14);
  c.strokeStyle = "#F09A1E"; c.lineWidth = 9; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(92, 66 + i * 26); c.quadraticCurveTo(134, 48 + i * 26, 178, 66 + i * 26); c.stroke(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(88, 262 + i * 20); c.lineTo(154, 262 + i * 20); c.stroke(); }
});
/** Lueur debout : or doux en bas, plus rien en haut ni sur les bords. */
export const texLueur = (): THREE.CanvasTexture => texture("cs-lueur", 128, 256, (c) => { c.clearRect(0, 0, 128, 256); const im = c.createImageData(128, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) { const u = (x - 63.5) / 64, v = y / 255, a = Math.max(0, 1 - u * u) ** 2 * v ** 1.6 * Math.min(1, (255 - y) / 22), i = (y * 128 + x) * 4; im.data[i] = 255; im.data[i + 1] = 188 + 40 * v; im.data[i + 2] = 60 + 60 * v; im.data[i + 3] = 255 * a; } c.putImageData(im, 0, 0); });
/** Papier peint à fleurettes ; les rectangles pâles = la place des affiches décrochées. */
export const texFleurettes = (): THREE.CanvasTexture => texture("cs-fleurettes", 512, 512, (c) => { c.fillStyle = "#8FC7C2"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 64 + i * 128 + (j % 2) * 64, y = 64 + j * 128; for (let k = 0; k < 5; k++) { const a = (k * 2 * PI) / 5; c.fillStyle = "#F6E7C2"; c.beginPath(); c.arc((x + 17 * Math.cos(a)) % 512, y + 17 * Math.sin(a), 12, 0, 2 * PI); c.fill(); } c.fillStyle = "#F0A048"; c.beginPath(); c.arc(x % 512, y, 9, 0, 2 * PI); c.fill(); } });
/** La ville d'Anaïs, le soir, par la fenêtre. */
export const texVille = (): THREE.CanvasTexture => texture("cs-ville", 640, 640, (c) => { const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#3A3A8C"); g.addColorStop(0.55, "#B0608E"); g.addColorStop(1, "#FFA866"); c.fillStyle = g; c.fillRect(0, 0, 640, 640); for (let i = 0; i < 8; i++) { const x = i * 84 - 12, h = 190 + 230 * al(i * 7); c.fillStyle = i % 2 ? "#2A2A5E" : "#38356E"; c.fillRect(x, 640 - h, 88, h); for (let k = 0; k < 24; k++) if (al(i * 31 + k) > 0.45) { c.fillStyle = "#FFD27A"; c.fillRect(x + 12 + (k % 3) * 24, 640 - h + 22 + Math.floor(k / 3) * 34, 13, 18); } } });
/** Les deux sœurs, dans un cadre. */
export const texSoeurs = (): THREE.CanvasTexture => texture("cs-soeurs", 384, 320, (c) => { c.fillStyle = "#BFE6F2"; c.fillRect(0, 0, 384, 320); c.fillStyle = "#8FCB6A"; c.fillRect(0, 230, 384, 90); const t = (x: number, y: number, r: number, h: string) => { c.fillStyle = "#D8622A"; rr(c, x - r * 1.15, y - r * 1.2, r * 2.3, r * 2.3, r * 0.3); c.fill(); c.fillStyle = "#F6CDAE"; rr(c, x - r, y - r * 0.75, r * 2, r * 1.8, r * 0.25); c.fill(); c.fillStyle = "#3A2A20"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.45, y, r * 0.13, 0, 2 * PI); c.fill(); } c.strokeStyle = "#A8402A"; c.lineWidth = r * 0.13; c.beginPath(); c.arc(x, y + r * 0.25, r * 0.42, 0.2, PI - 0.2); c.stroke(); c.fillStyle = h; rr(c, x - r * 1.2, y + r * 1.05, r * 2.4, r * 2.2, r * 0.2); c.fill(); }; t(245, 120, 48, "#A8203F"); t(135, 165, 40, "#2F9A56"); });
/** Anaïs, 18 ans, en appel : `n` 0 = elle décroche, 1 = elle baisse les yeux, 2 = elle sourit. */
export const texEcranAnais = (n: 0 | 1 | 2): THREE.CanvasTexture => texture(`cs-anais-${n}`, 540, 1080, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#5A4A8E"); g.addColorStop(1, "#C87A6A"); c.fillStyle = g; c.fillRect(0, 0, 540, 1080);
  c.fillStyle = "#FFD88A"; c.beginPath(); c.ellipse(95, 330, 70, 60, 0, 0, 2 * PI); c.fill(); c.fillStyle = "#3A2A4A"; c.fillRect(88, 380, 14, 340); c.fillStyle = "#2A2A5E"; c.fillRect(400, 170, 140, 260); for (let k = 0; k < 9; k++) { c.fillStyle = "#FFD27A"; c.fillRect(415 + (k % 3) * 42, 190 + Math.floor(k / 3) * 74, 22, 32); }
  const y = n === 1 ? 24 : 0;
  c.fillStyle = "#B84E1E"; rr(c, 78, 300 + y, 384, 560, 60); c.fill(); // cheveux longs, derrière
  c.fillStyle = "#3E5A9A"; rr(c, 40, 830, 460, 300, 60); c.fill(); c.fillStyle = "#A8203F"; rr(c, 118, 772, 304, 108, 40); c.fill(); c.fillStyle = "#C43A58"; rr(c, 110, 800, 320, 34, 16); c.fill(); c.fillStyle = "#A8203F"; rr(c, 300, 850, 92, 230, 16); c.fill();
  const v = texVisage({ peau: "#F6CDAE", yeux: n === 1 ? "bas" : n === 2 ? "joie" : "normal", sourcils: n === 1 ? "triste" : "doux", bouche: n === 2 ? "sourire" : "doux", regard: n === 1 ? [0, 0.6] : [0, 0], traits: ["taches", "cils", "joues"], poil: "#D8622A", iris: "#4A8A5A" }); c.fillStyle = "#F6CDAE"; rr(c, 110, 400 + y, 320, 372, 30); c.fill(); try { c.drawImage(v.image as CanvasImageSource, 110, 440 + y, 320, 320); } catch { /* contrôle sans canevas */ }
  c.fillStyle = "#D8622A"; rr(c, 92, 330 + y, 356, 110, 40); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? "#E87A3A" : "#D8622A"; rr(c, 104 + i * 66, 395 + y, 70, 84 - 14 * (i % 2), 18); c.fill(); } for (const s of [78, 422]) { c.fillStyle = "#D8622A"; rr(c, s, 400 + y, 42, 420, 20); c.fill(); }
  c.fillStyle = "rgba(20,20,40,0.42)"; rr(c, 130, 60, 280, 92, 40); c.fill(); ecrire(c, "ANAÏS", 270, 108, 220, 58, "#FFFFFF"); c.fillStyle = "#3AC86A"; c.beginPath(); c.arc(270, 1000, 40, 0, 2 * PI); c.fill();
});
/** Marelle à la craie. */
export const texMarelle = (): THREE.CanvasTexture => texture("cs-marelle", 384, 1024, (c) => { c.clearRect(0, 0, 384, 1024); c.lineWidth = 12; const C = ["#FFFFFF", "#FFD24A", "#FF8AB0", "#8AD8F0"], q = (x: number, y: number, n: string, i: number) => { c.strokeStyle = C[i % 4]; c.strokeRect(x, y, 120, 120); ecrire(c, n, x + 60, y + 64, 80, 80, C[i % 4]); }; q(132, 890, "1", 0); q(132, 764, "2", 1); q(132, 638, "3", 2); q(68, 512, "4", 3); q(194, 512, "5", 0); q(132, 386, "6", 1); q(68, 260, "7", 2); q(194, 260, "8", 3); c.strokeStyle = "#FFFFFF"; c.beginPath(); c.arc(192, 250, 120, PI, 0); c.stroke(); ecrire(c, "CIEL", 192, 190, 160, 60, "#FFFFFF"); });
/** Neige posée : blanc doux, bords fondus. */
export const texNeige = (): THREE.CanvasTexture => texture("cs-neige", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.save(); c.filter = "blur(14px)"; c.fillStyle = "#F4F8FF"; rr(c, 26, 26, 460, 460, 60); c.fill(); c.restore(); for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,0.7)" : "rgba(196,214,240,0.35)"; c.beginPath(); c.ellipse(50 + al(i) * 412, 50 + al(i * 3) * 412, 14 + 30 * al(i * 5), 9 + 16 * al(i * 7), al(i * 9) * 3, 0, 2 * PI); c.fill(); } });
