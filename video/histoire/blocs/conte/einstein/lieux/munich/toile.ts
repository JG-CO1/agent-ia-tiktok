/** Textures du lieu « munich » (canevas, aucune image externe) : calendrier, enseignes, la légende, le bulletin, le mot du docteur, planches et plans d'atelier. PUR côté texte : uniquement des noms, des dates et des traits d'encre. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, type Ctx } from "../../../atelier/toile";
import { alea } from "../../../fleurs/poses";

const PI = Math.PI, SERIF = "Georgia, 'Times New Roman', serif";
const papier = (c: Ctx, w: number, h: number, f = "#F2E6CA"): void => { c.fillStyle = f; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(120,86,40,0.10)"; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(alea(i) * w, alea(i * 3) * h, 40 + 70 * alea(i * 5), 20 + 40 * alea(i * 7), i, 0, 2 * PI); c.fill(); } };
/** Lignes d'encre illisibles (écriture à la plume). */
const encre = (c: Ctx, x: number, y: number, l: number, n: number, pas: number, g = 0, k = 1, col = "#3A2E4A"): void => {
  c.strokeStyle = col; c.lineWidth = 4; c.lineCap = "round";
  for (let i = 0; i < n * k; i++) { c.beginPath(); const w = l * (i === n - 1 ? 0.5 : 0.86 + 0.14 * alea(i + g)); for (let u = 0; u < w; u += 9) { const Y = y + i * pas + 6 * Math.sin(u * 0.16 + g + i) + 4 * Math.sin(u * 0.41 + i * 2); if (u % 108 < 9) c.moveTo(x + u, Y); else c.lineTo(x + u, Y); } c.stroke(); }
};
/** Éphéméride murale : « 14 MARS 1879 ». */
export const texDate = (): THREE.CanvasTexture => texture("munich-date", 512, 680, (c) => {
  papier(c, 512, 680, "#F6ECD4"); c.fillStyle = "#A8322E"; c.fillRect(0, 0, 512, 128); ecrire(c, "MARS", 256, 68, 420, 104, "#FFF6E4", undefined, SERIF);
  ecrire(c, "14", 256, 340, 440, 330, "#2A2220", undefined, SERIF); ecrire(c, "1879", 256, 578, 420, 130, "#A8322E", undefined, SERIF); c.strokeStyle = "#8A6A44"; c.lineWidth = 10; c.strokeRect(5, 5, 502, 670);
});
/** Enseigne peinte (mots simples). */
export const texEnseigne = (mot: string, fond = "#2E4A3E", e = "#F2DCA0"): THREE.CanvasTexture => texture(`munich-enseigne|${mot}|${fond}`, 768, 224, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 224); c.strokeStyle = e; c.lineWidth = 9; rr(c, 14, 14, 740, 196, 22); c.stroke(); ecrire(c, mot, 384, 116, 660, 128, e, undefined, SERIF);
});
/** La LÉGENDE : un faux tableau de notes, un énorme zéro rouge. */
export const texLegende = (): THREE.CanvasTexture => texture("munich-legende", 768, 640, (c) => {
  papier(c, 768, 640, "#EADCB8"); ecrire(c, "MATHS", 384, 112, 600, 132, "#2A2220", undefined, SERIF); c.fillStyle = "#6A5236"; c.fillRect(120, 188, 528, 8);
  c.strokeStyle = "#C62828"; c.lineWidth = 44; c.beginPath(); c.ellipse(384, 400, 116, 158, 0.06, 0, 2 * PI); c.stroke(); c.lineWidth = 16; c.beginPath(); c.moveTo(196, 594); c.quadraticCurveTo(390, 556, 590, 590); c.stroke();
});
/** Le vrai bulletin : trois lignes d'encre, MATHS tout en haut et une bonne coche. */
export const texBulletin = (k = 1): THREE.CanvasTexture => { const q = Math.round(k * 8) / 8; return texture(`munich-bulletin|${q}`, 640, 800, (c) => {
  papier(c, 640, 800, "#F8F0DA"); c.strokeStyle = "#8A6A44"; c.lineWidth = 10; c.strokeRect(18, 18, 604, 764); ecrire(c, "ALBERT", 320, 104, 460, 96, "#2A2A4A", undefined, SERIF); c.fillStyle = "#8A6A44"; c.fillRect(70, 170, 500, 6);
  ecrire(c, "MATHS", 230, 300, 340, 108, "#2A2220", undefined, SERIF); encre(c, 70, 460, 300, 4, 76, 3);
  c.strokeStyle = "#2E8A4A"; c.lineWidth = 30; c.lineCap = "round"; c.lineJoin = "round"; const u = Math.min(1, q * 1.4); c.beginPath(); c.moveTo(440, 300); if (u > 0.05) c.lineTo(440 + 44 * Math.min(1, u * 2.4), 300 + 46 * Math.min(1, u * 2.4)); if (u > 0.42) c.lineTo(484 + 96 * ((u - 0.42) / 0.58), 346 - 128 * ((u - 0.42) / 0.58)); c.stroke();
  c.lineWidth = 16; for (let i = 0; i < 4; i++) if (q > 0.4 + 0.12 * i) { c.beginPath(); c.moveTo(456, 462 + i * 76); c.lineTo(480, 486 + i * 76); c.lineTo(532, 424 + i * 76); c.stroke(); }
}); };
/** Lettre ou mot plié : en-tête, lignes d'encre, signature. `titre` : un seul mot. */
export const texMot = (titre: string, k = 1): THREE.CanvasTexture => { const q = Math.round(k * 8) / 8; return texture(`munich-mot|${titre}|${q}`, 512, 640, (c) => {
  papier(c, 512, 640, "#FAF2DE"); ecrire(c, titre, 256, 86, 400, 74, "#2A2A4A", undefined, SERIF); encre(c, 60, 180, 390, 6, 58, titre.length, q); if (q > 0.9) { c.strokeStyle = "#2A2A4A"; c.lineWidth = 6; c.beginPath(); c.moveTo(270, 560); c.bezierCurveTo(300, 480, 340, 640, 370, 540); c.bezierCurveTo(390, 500, 400, 610, 460, 548); c.stroke(); }
}); };
/** Contrat barré de rouge. */
export const texContrat = (k: number): THREE.CanvasTexture => { const q = Math.round(k * 8) / 8; return texture(`munich-contrat|${q}`, 512, 640, (c) => {
  papier(c, 512, 640, "#F4EAD0"); ecrire(c, "CONTRAT", 256, 90, 420, 82, "#2A2220", undefined, SERIF); encre(c, 60, 190, 390, 6, 56, 8); if (q > 0.02) { c.strokeStyle = "#C62828"; c.lineWidth = 34; c.lineCap = "round"; c.beginPath(); c.moveTo(66, 560); c.lineTo(66 + 380 * q, 560 - 440 * q); c.stroke(); }
}); };
/** Page de livre de science : un schéma d'onde et des lignes. `g` = variante. */
export const texPageScience = (g = 0): THREE.CanvasTexture => texture(`munich-page|${g}`, 512, 640, (c) => {
  papier(c, 512, 640, "#F8F0DC"); c.strokeStyle = "#7A4A24"; c.lineWidth = 7; c.beginPath(); if (g % 2) { c.arc(256, 190, 96, 0, 2 * PI); c.moveTo(256, 190); c.arc(256, 190, 46, 0, 2 * PI); } else for (let x = 60; x < 452; x += 6) { const y = 190 + 66 * Math.sin((x - 60) * 0.048); if (x === 60) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); encre(c, 56, 360, 400, 5, 48, g + 2, 1, "#4A3A2A");
});
/** Couverture de livre : un mot. */
export const texLivre = (mot: string, fond: string): THREE.CanvasTexture => texture(`munich-livre|${mot}|${fond}`, 640, 160, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 640, 160); c.fillStyle = "#E8C060"; c.fillRect(0, 14, 640, 7); c.fillRect(0, 139, 640, 7); ecrire(c, mot, 320, 84, 560, 96, "#F6E4B0", undefined, SERIF); });
/** Plan de dynamo au trait blanc sur papier bleu. */
export const texPlan = (): THREE.CanvasTexture => texture("munich-plan", 640, 480, (c) => {
  c.fillStyle = "#2E4E7E"; c.fillRect(0, 0, 640, 480); c.strokeStyle = "rgba(220,232,250,0.9)"; c.lineWidth = 5; c.strokeRect(20, 20, 600, 440); for (const r of [120, 84, 30]) { c.beginPath(); c.arc(230, 240, r, 0, 2 * PI); c.stroke(); } for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; c.beginPath(); c.moveTo(230 + 30 * Math.cos(a), 240 + 30 * Math.sin(a)); c.lineTo(230 + 84 * Math.cos(a), 240 + 84 * Math.sin(a)); c.stroke(); }
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(410, 120 + i * 40); c.lineTo(420 + 160 * alea(i + 3), 120 + i * 40); c.stroke(); }
});
/** Partition : cinq portées, des notes d'encre. */
export const texPartition = (): THREE.CanvasTexture => texture("munich-partition", 640, 480, (c) => {
  papier(c, 640, 480, "#FAF3E0"); ecrire(c, "MOZART", 320, 52, 300, 54, "#2A2220", undefined, SERIF); c.strokeStyle = "#4A3E34"; c.fillStyle = "#2A2220";
  for (let p = 0; p < 4; p++) { const y = 112 + p * 92; c.lineWidth = 2.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(40, y + i * 11); c.lineTo(600, y + i * 11); c.stroke(); } c.lineWidth = 4; for (let k = 0; k < 11; k++) { const x = 78 + k * 48, Y = y + 44 - 44 * alea(k * 3 + p * 17); c.beginPath(); c.ellipse(x, Y, 9, 6.5, -0.4, 0, 2 * PI); c.fill(); c.beginPath(); c.moveTo(x + 8, Y); c.lineTo(x + 8, Y - 38); c.stroke(); } }
});
/** Croquis au mur du cabinet : une bouche qui dit « A ». */
export const texAaa = (): THREE.CanvasTexture => texture("munich-aaa", 512, 640, (c) => {
  papier(c, 512, 640, "#F2EAD6"); c.fillStyle = "#EBC29C"; c.beginPath(); c.arc(256, 270, 170, 0, 2 * PI); c.fill(); c.fillStyle = "#2A1E1A"; for (const x of [194, 318]) { c.beginPath(); c.arc(x, 220, 18, 0, 2 * PI); c.fill(); } c.fillStyle = "#6A2A2A"; c.beginPath(); c.ellipse(256, 340, 58, 66, 0, 0, 2 * PI); c.fill(); c.fillStyle = "#E88A8A"; c.beginPath(); c.ellipse(256, 380, 38, 26, 0, 0, 2 * PI); c.fill(); ecrire(c, "AAA", 256, 548, 380, 130, "#3A5A7A", undefined, SERIF);
});
/** Tableau noir de la classe : de grandes additions à la craie. */
export const texArdoise = (n: number): THREE.CanvasTexture => texture(`munich-ardoise|${n}`, 1024, 560, (c) => {
  c.fillStyle = "#25392F"; c.fillRect(0, 0, 1024, 560); c.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(alea(i) * 1024, alea(i * 3) * 560, 160, 50, -0.4, 0, 2 * PI); c.fill(); }
  const X = ["a² + b² = c²", "3² + 4² = 5²", "9 + 16 = 25"]; X.forEach((l, i) => { const k = Math.min(1, Math.max(0, n / 8 - i)); if (k <= 0) return; c.save(); c.beginPath(); c.rect(0, 0, 90 + 880 * k, 560); c.clip(); ecrire(c, l, 512, 108 + i * 172, 860, 138, i === 2 ? "#FFE08A" : "#F6F2E2", undefined, MAIN, 700); c.restore(); });
});
/** Le grand X de craie de l'algèbre. */
export const texEquation = (): THREE.CanvasTexture => texture("munich-equation", 768, 320, (c) => { c.fillStyle = "#2A3A34"; c.fillRect(0, 0, 768, 320); ecrire(c, "x + 3 = 5", 384, 168, 640, 190, "#F6F2E2", undefined, MAIN, 700); void POLICE; });
