/** « Dans ma ville, quand ta mère cherche… » (humour-maman-trouve) — textes et images dessinés au canevas (aucune image externe, aucune marque). */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texPanneau, texture, user, type Ctx } from "../atelier/toile";
export { texEcran, texHalo, texHaloChaud, texPanneau } from "../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;
function poly(c: Ctx, P: Array<[number, number]>, coul: string, trait?: [string, number]): void { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (trait) { c.lineJoin = "round"; c.strokeStyle = trait[0]; c.lineWidth = trait[1]; c.stroke(); } c.fillStyle = coul; c.fill(); }
function etoile(c: Ctx, x: number, y: number, r: number, coul: string): void { const P: Array<[number, number]> = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.45 : r; P.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } poly(c, P, coul); }
export type Motif = "eclair" | "etoile" | "coeur" | "rayures" | "sept" | "pois" | "fraise";
/** Imprimé d'un vêtement (fond transparent). */
export const texMotif = (m: Motif, c1 = "#FFD93A", c2 = "#FFFFFF"): THREE.CanvasTexture => texture(`ar-mot|${m}|${c1}|${c2}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512);
  if (m === "eclair") poly(c, [[300, 20], [120, 290], [240, 290], [190, 492], [400, 200], [275, 200], [350, 20]], c1, [c2, 34]);
  else if (m === "etoile") { etoile(c, 256, 262, 236, c2); etoile(c, 256, 262, 190, c1); }
  else if (m === "coeur") { c.fillStyle = c1; c.beginPath(); c.moveTo(256, 456); c.bezierCurveTo(-60, 230, 90, 20, 256, 156); c.bezierCurveTo(422, 20, 572, 230, 256, 456); c.fill(); }
  else if (m === "rayures") { c.fillStyle = c1; for (let i = 0; i < 4; i++) c.fillRect(0, 30 + i * 128, 512, 62); }
  else if (m === "sept") ecrire(c, "7", 256, 276, 460, 520, c1, [c2, 40]);
  else if (m === "pois") { c.fillStyle = c1; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(52 + i * 102 + (j % 2) * 40 - 20, 52 + j * 102, 27, 0, 2 * PI); c.fill(); } }
  else { poly(c, [[256, 480], [70, 210], [130, 120], [382, 120], [442, 210]], "#E8283C"); c.fillStyle = "#3E9A46"; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(136 + i * 60, 120, 44, 24, (i - 2) * 0.35, 0, 2 * PI); c.fill(); } c.fillStyle = "#FFE28A"; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(150 + al(i) * 212, 180 + al(i * 3) * 170, 7, 11, 0, 0, 2 * PI); c.fill(); } }
});
/** Les traits de comptage, cinq par cinq, sur la boîte à chaussures. */
export const texTraits = (): THREE.CanvasTexture => texture("ar-traits", 1024, 460, (c) => {
  c.fillStyle = "#D9A05E"; c.fillRect(0, 0, 1024, 460); user(c, 1024, 460, 11, 0.7);
  c.fillStyle = "#FFF6E0"; rr(c, 250, 22, 524, 120, 18); c.fill(); c.strokeStyle = "#8A5A2A"; c.lineWidth = 8; c.stroke(); ecrire(c, "DEPUIS LE CP", 512, 86, 480, 96, "#B8262E", undefined, MAIN);
  c.strokeStyle = "#3A2212"; c.lineCap = "round"; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = 44 + i * 108, y = 172 + j * 94; c.lineWidth = 8; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + k * 18 + 4 * al(i + k + j), y + 5 * al(k * 3 + i)); c.lineTo(x + k * 18 + 5 * al(i * 3 + k), y + 62 + 6 * al(j + k)); c.stroke(); } c.beginPath(); c.moveTo(x - 10, y + 52); c.lineTo(x + 66, y + 12); c.stroke(); }
});
/** Écriteau de bois peint à la main. */
export const texBois = (lignes: string[], ratio = 0.6, encre = "#FFF4D8", fond = "#8A5230"): THREE.CanvasTexture => texture(`ar-bois|${lignes.join("|")}|${ratio}|${fond}`, 900, Math.round(900 * ratio), (c) => {
  const h = Math.round(900 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 900, h); for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(40,20,8,${0.08 + 0.12 * al(i)})`; c.lineWidth = 2 + 4 * al(i * 3); const y = al(i * 7) * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + 14 * (al(i) - 0.5), 600, y - 14 * (al(i * 5) - 0.5), 900, y + 6); c.stroke(); }
  c.strokeStyle = "#4A2814"; c.lineWidth = 22; c.strokeRect(11, 11, 878, h - 22); const dy = (h - 50) / lignes.length; lignes.forEach((l, i) => ecrire(c, l, 450, 25 + dy * (i + 0.5) + 6, 800, dy * 0.86, encre, ["#3A1E0E", 14], MAIN));
});
/** Étiquette géante de vêtement. */
export const texEtiquette = (l1: string, l2: string): THREE.CanvasTexture => texture(`ar-eti|${l1}|${l2}`, 768, 520, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 768, 520); c.strokeStyle = "#D8263C"; c.lineWidth = 16; rr(c, 26, 26, 716, 468, 40); c.stroke(); c.setLineDash([26, 18]); c.lineWidth = 5; rr(c, 52, 52, 664, 416, 30); c.stroke(); c.setLineDash([]);
  ecrire(c, l1, 384, 170, 560, 120, "#6A5A4A", undefined, POLICE, 700); ecrire(c, l2, 384, 330, 620, 210, "#D8263C");
});
/** Faisceau de projecteur vu de côté : étroit en haut, large en bas, bords doux (à poser en additif). */
export const texCone = (): THREE.CanvasTexture => texture("ar-cone", 512, 1024, (c) => {
  c.clearRect(0, 0, 512, 1024); const img = c.createLinearGradient(0, 0, 0, 1024); img.addColorStop(0, "rgba(255,244,206,0.95)"); img.addColorStop(0.35, "rgba(255,236,180,0.55)"); img.addColorStop(0.86, "rgba(255,226,150,0.30)"); img.addColorStop(1, "rgba(255,220,140,0)");
  for (let i = 0; i < 16; i++) { const k = i / 15, h = 34 + 206 * (1 - 0.62 * k), b = 20 + 18 * (1 - k); c.globalAlpha = 0.1; c.fillStyle = img; c.beginPath(); c.moveTo(256 - b, 0); c.lineTo(256 + b, 0); c.lineTo(256 + h, 1024); c.lineTo(256 - h, 1024); c.closePath(); c.fill(); }
  c.globalAlpha = 1;
});
export const texDisque = (): THREE.CanvasTexture => texture("ar-disque", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); const g = c.createRadialGradient(256, 256, 60, 256, 256, 250); g.addColorStop(0, "rgba(255,238,184,0.95)"); g.addColorStop(0.72, "rgba(255,226,150,0.75)"); g.addColorStop(0.9, "rgba(255,214,120,0.22)"); g.addColorStop(1, "rgba(255,210,110,0)"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); });
/** Un éclat à quatre branches. */
export const texEclat = (): THREE.CanvasTexture => texture("ar-eclat", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 4, 128, 128, 126); g.addColorStop(0, "rgba(255,255,240,1)"); g.addColorStop(0.3, "rgba(255,240,180,0.55)"); g.addColorStop(1, "rgba(255,230,150,0)"); c.fillStyle = g; for (let i = 0; i < 2; i++) { c.save(); c.translate(128, 128); c.rotate((i * PI) / 2); c.beginPath(); c.moveTo(0, -126); c.quadraticCurveTo(10, -10, 22, 0); c.quadraticCurveTo(10, 10, 0, 126); c.quadraticCurveTo(-10, 10, -22, 0); c.quadraticCurveTo(-10, -10, 0, -126); c.fill(); c.restore(); } });
/** La carte au trésor. */
export const texCarte = (): THREE.CanvasTexture => texture("ar-carte", 768, 560, (c) => {
  c.fillStyle = "#EBD29A"; c.fillRect(0, 0, 768, 560); user(c, 768, 560, 5, 1.2); c.fillStyle = "#C8A860"; c.beginPath(); c.ellipse(390, 300, 270, 170, 0.1, 0, 2 * PI); c.fill(); c.strokeStyle = "#6A4420"; c.lineWidth = 9; c.stroke();
  c.setLineDash([26, 18]); c.lineWidth = 10; c.strokeStyle = "#5A3418"; c.beginPath(); c.moveTo(190, 370); c.quadraticCurveTo(300, 200, 420, 330); c.quadraticCurveTo(470, 390, 545, 262); c.stroke(); c.setLineDash([]);
  c.strokeStyle = "#D8202E"; c.lineWidth = 26; c.lineCap = "round"; c.beginPath(); c.moveTo(510, 210); c.lineTo(592, 300); c.moveTo(592, 210); c.lineTo(510, 300); c.stroke(); ecrire(c, "TRÉSOR", 384, 66, 420, 86, "#5A3418", undefined, MAIN); c.fillStyle = "#4E8E3E"; for (const [x, y] of [[250, 250], [330, 400], [620, 380]]) { c.beginPath(); c.arc(x, y, 26, 0, 2 * PI); c.fill(); }
});
/** Tissu écossais (cabas, couverture du camp). */
export const texEcossais = (a = "#C8283A", b = "#1E3A6A", r = "#F2C84A"): THREE.CanvasTexture => texture(`ar-eco|${a}|${b}`, 512, 512, (c) => { c.fillStyle = a; c.fillRect(0, 0, 512, 512); c.globalAlpha = 0.55; c.fillStyle = b; for (let i = 0; i < 4; i++) { c.fillRect(i * 128 + 20, 0, 48, 512); c.fillRect(0, i * 128 + 20, 512, 48); } c.globalAlpha = 0.9; c.fillStyle = r; for (let i = 0; i < 4; i++) { c.fillRect(i * 128 + 96, 0, 7, 512); c.fillRect(0, i * 128 + 96, 512, 7); } c.globalAlpha = 1; });
export const texNumero = (l: string): THREE.CanvasTexture => texture(`ar-num|${l}`, 400, 300, (c) => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 400, 300); c.strokeStyle = "#E8483A"; c.lineWidth = 14; c.strokeRect(10, 10, 380, 280); ecrire(c, "N°", 200, 70, 200, 80, "#E8483A"); ecrire(c, l, 200, 190, 340, 170, "#1E2430"); });
/** Toile de tente vue de face : le triangle, l'entrée sombre, les deux pans relevés. */
export const texTente = (coul: string, coul2: string): THREE.CanvasTexture => texture(`ar-tente|${coul}`, 512, 512, (c) => { c.clearRect(0, 0, 512, 512); poly(c, [[256, 4], [508, 508], [4, 508]], coul); poly(c, [[256, 96], [392, 508], [120, 508]], "#2A1C2E"); poly(c, [[256, 96], [236, 200], [120, 508], [66, 508]], coul2); poly(c, [[256, 96], [276, 200], [392, 508], [446, 508]], coul2); c.strokeStyle = "rgba(255,255,255,0.55)"; c.setLineDash([16, 12]); c.lineWidth = 5; c.beginPath(); c.moveTo(24, 492); c.lineTo(256, 28); c.lineTo(488, 492); c.stroke(); });
/** Papier peint. */
export const texPapier = (fond: string, motif: string, genre: "losange" | "pois" | "fleur" | "raie" = "losange"): THREE.CanvasTexture => texture(`ar-pap|${fond}|${motif}|${genre}`, 768, 768, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768); c.fillStyle = motif; if (genre === "raie") { for (let i = 0; i < 8; i++) c.fillRect(i * 96 + 20, 0, 34, 768); return; }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = 48 + i * 96 + (j % 2) * 48, y = 48 + j * 96; if (genre === "pois") { c.beginPath(); c.arc(x, y, 14, 0, 2 * PI); c.fill(); } else if (genre === "fleur") for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 13 * Math.cos(k * 1.256), y + 13 * Math.sin(k * 1.256), 9, 0, 2 * PI); c.fill(); } else { c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x + 15, y); c.lineTo(x, y + 26); c.lineTo(x - 15, y); c.fill(); } }
});
/** Affiche de la chambre : une montagne de linge, un petit drapeau. */
export const texAffiche = (): THREE.CanvasTexture => texture("ar-affiche", 512, 700, (c) => { const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, "#2E4E9A"); g.addColorStop(0.6, "#F28A6A"); g.addColorStop(1, "#FFD98A"); c.fillStyle = g; c.fillRect(0, 0, 512, 700); poly(c, [[30, 560], [250, 170], [480, 560]], "#4A3A7A"); poly(c, [[180, 294], [250, 170], [322, 294], [280, 268], [250, 306], [216, 264]], "#FFFFFF"); c.strokeStyle = "#20182A"; c.lineWidth = 7; c.beginPath(); c.moveTo(250, 172); c.lineTo(250, 104); c.stroke(); poly(c, [[250, 104], [318, 126], [250, 148]], "#E8283C"); ecrire(c, "TOUT EN HAUT", 256, 628, 450, 84, "#2A1C3E"); });
export const texTarif = (l: string[]): THREE.CanvasTexture => texPanneau({ lignes: l, fond: "#24433E", encre: "#FFF4D8", bord: "#D8A65A", ratio: 0.5, police: MAIN });
