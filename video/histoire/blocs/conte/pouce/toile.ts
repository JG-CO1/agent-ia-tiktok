/** Humour-pouce — textures (canevas, aucune image externe, aucune application reconnaissable, aucune marque) : papier peint à feuilles, panneaux, contrat, photo, tableau. Texte MESURÉ. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texHalo, texHaloChaud, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud };
type Tx = THREE.CanvasTexture;
const PI = Math.PI;
const rond = (c: Ctx, x: number, y: number, r: number, q: string, ry = r) => { c.fillStyle = q; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 2 * PI); c.fill(); };
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const feuille = (c: Ctx, x: number, y: number, a: number, l: number, q: string, nerv: string) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = q; c.beginPath(); c.moveTo(0, -l); c.quadraticCurveTo(l * 0.62, -l * 0.1, 0, l); c.quadraticCurveTo(-l * 0.62, -l * 0.1, 0, -l); c.fill(); c.strokeStyle = nerv; c.lineWidth = l * 0.07; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -l * 0.7); c.lineTo(0, l * 1.35); c.stroke(); c.restore(); };
/** Papier peint : des feuilles (le dehors, déjà dans le salon, et personne ne le regarde). */
export const texPapier = (fond: string, a: string, b: string): Tx => texture(`po-pap|${fond}`, 768, 768, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 96 + i * 192 + (j % 2) * 96, y = 96 + j * 192; for (const X of [x, x - 768]) if (X > -90) feuille(c, X, y, ((i * 2 + j) % 4) * 0.8 - 1.1, (i + j) % 2 ? 58 : 46, (i + j) % 2 ? a : b, fond); rond(c, (x + 96) % 768, y, 8, b); }
});
/** Petit panneau planté sur la main. */
export const texPoste = (): Tx => texture("po-poste", 900, 560, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 900, 560); c.strokeStyle = "#E3202B"; c.lineWidth = 34; rr(c, 22, 22, 856, 516, 34); c.stroke(); ecrire(c, "POSTE", 450, 170, 760, 240, "#E3202B"); ecrire(c, "À POURVOIR", 450, 380, 770, 180, "#23202E"); });
/** Le contrat de l'index : une ligne encadrée. `k` = entouré (0 ou 1). */
export const texContrat = (k: 0 | 1): Tx => texture(`po-contrat|${k}`, 640, 1180, (c) => {
  c.fillStyle = "#FFFBEA"; c.fillRect(0, 0, 640, 1180); user(c, 640, 1180, 4, 0.3); ecrire(c, "CONTRAT", 320, 110, 540, 130, "#23202E"); c.fillStyle = "#E3202B"; c.fillRect(70, 190, 500, 12);
  const L: Array<[string, string, string]> = [["MONTRER", "OUI", "#1F8E44"], ["APPUYER", "OUI", "#1F8E44"], ["GRATTER", "OUI", "#1F8E44"], ["SCROLLER", "NON", "#E3202B"]]; L.forEach(([a, b, q], i) => { const y = 310 + i * 150; ecrire(c, a, 230, y, 340, 78, "#23202E"); ecrire(c, b, 520, y, 170, 92, q); });
  if (k) { c.strokeStyle = "#E3202B"; c.lineWidth = 16; c.beginPath(); c.ellipse(320, 760, 306, 74, -0.03, 0, 2 * PI); c.stroke(); } c.fillStyle = "#B8AE98"; for (let i = 0; i < 8; i++) c.fillRect(70, 890 + i * 34, 300 + 200 * al(i), 10);
});
/** Suite du contrat : des lignes, encore des lignes. */
export const texLignes = (): Tx => texture("po-lignes", 512, 1024, (c) => { c.fillStyle = "#FFFBEA"; c.fillRect(0, 0, 512, 1024); c.fillStyle = "#B8AE98"; for (let i = 0; i < 28; i++) c.fillRect(50, 26 + i * 36, 180 + 220 * al(i * 3), 11); });
/** La photo de 2019 : une coupe au bol, trois dents en moins, un pull à bonhomme de neige. Aucune interface reconnaissable. */
export const texPhoto = (): Tx => texture("po-photo", 540, 1010, (c) => {
  c.fillStyle = "#FFF6FB"; c.fillRect(0, 0, 540, 1010); const g = c.createLinearGradient(0, 180, 0, 760); g.addColorStop(0, "#8FD8FF"); g.addColorStop(1, "#D8F4C0"); c.fillStyle = g; rr(c, 26, 170, 488, 610, 34); c.fill(); ecrire(c, "2019", 270, 92, 440, 150, "#E8336F");
  c.fillStyle = "#C83A4A"; rr(c, 110, 560, 320, 220, 60); c.fill(); rond(c, 270, 700, 44, "#FFFFFF"); rond(c, 270, 640, 30, "#FFFFFF"); c.fillStyle = "#F2BC96"; rr(c, 150, 300, 240, 260, 40); c.fill(); c.fillStyle = "#6A4326"; c.beginPath(); c.arc(270, 390, 160, PI, 2 * PI); c.fill(); c.fillRect(110, 385, 320, 22); c.fillRect(110, 385, 52, 120); c.fillRect(378, 385, 52, 120);
  for (const s of [-1, 1]) { rond(c, 270 + s * 56, 446, 26, "#FFFFFF"); rond(c, 270 + s * 46, 448, 13, "#23202E"); } c.fillStyle = "#5A1A22"; c.beginPath(); c.arc(270, 486, 56, 0, PI); c.fill(); c.fillStyle = "#FFFFFF"; c.fillRect(232, 486, 24, 20); c.fillRect(288, 486, 22, 20);
  c.fillStyle = "#E3202B"; c.beginPath(); c.moveTo(270, 962); c.bezierCurveTo(140, 880, 200, 790, 270, 850); c.bezierCurveTo(340, 790, 400, 880, 270, 962); c.fill();
});
export const texFerme = (): Tx => texture("po-ferme", 540, 1010, (c) => { c.fillStyle = "#8A93A8"; c.fillRect(0, 0, 540, 1010); for (let i = 0; i < 25; i++) { c.fillStyle = i % 2 ? "#7A8398" : "#9AA4B8"; c.fillRect(0, i * 41, 540, 34); } c.save(); c.translate(270, 480); c.rotate(-0.12); c.fillStyle = "#FFFDF4"; rr(c, -230, -110, 460, 220, 26); c.fill(); c.strokeStyle = "#E3202B"; c.lineWidth = 18; c.stroke(); ecrire(c, "FERMÉ", 0, 6, 400, 150, "#E3202B"); c.restore(); });
/** Calendrier resté bloqué. */
export const texMois = (): Tx => texture("po-mois", 640, 780, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 640, 780); c.fillStyle = "#FF7A14"; c.fillRect(0, 0, 640, 240); ecrire(c, "JUILLET", 320, 128, 570, 170, "#FFFFFF"); c.strokeStyle = "#D8D0BC"; c.lineWidth = 5; for (let i = 0; i <= 7; i++) { c.beginPath(); c.moveTo(40 + i * 80, 280); c.lineTo(40 + i * 80, 740); c.stroke(); } for (let i = 0; i <= 5; i++) { c.beginPath(); c.moveTo(40, 280 + i * 92); c.lineTo(600, 280 + i * 92); c.stroke(); } for (let i = 0; i < 31; i++) ecrire(c, String(i + 1), 80 + (i % 7) * 80, 328 + Math.floor(i / 7) * 92, 60, 46, i % 7 > 4 ? "#FF7A14" : "#6A6478"); });
export const texToile = (): Tx => texture("po-toile", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 5; for (let i = 0; i < 7; i++) { const a = (i * PI) / 12; c.beginPath(); c.moveTo(6, 6); c.lineTo(6 + 500 * Math.cos(a), 6 + 500 * Math.sin(a)); c.stroke(); } for (let k = 1; k < 7; k++) { c.beginPath(); for (let i = 0; i < 7; i++) { const a = (i * PI) / 12, r = k * 72; if (!i) c.moveTo(6 + r, 6); else { const b = a - PI / 24; c.quadraticCurveTo(6 + r * 0.86 * Math.cos(b), 6 + r * 0.86 * Math.sin(b), 6 + r * Math.cos(a), 6 + r * Math.sin(a)); } } c.stroke(); } });
/** Le tableau à feuilles des jambes. */
export const texFeuille = (n: 0 | 1): Tx => texture(`po-feuille|${n}`, 800, 940, (c) => {
  c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 800, 940); if (!n) { ecrire(c, "LE", 400, 230, 500, 190, "#23202E", undefined, MAIN); ecrire(c, "PROGRAMME", 400, 440, 700, 190, "#2F6FE0", undefined, MAIN); for (const s of [-1, 1]) { c.fillStyle = "#E8336F"; rr(c, 400 + s * 130 - 50, 600, 100, 170, 40); c.fill(); rr(c, 400 + s * 130 - 50, 700, 170, 90, 40); c.fill(); } }
  else { ecrire(c, "PAGE 1 :", 400, 130, 600, 150, "#6A6478", undefined, MAIN); ecrire(c, "DEHORS", 400, 340, 720, 260, "#E8336F"); rond(c, 610, 560, 80, "#FFC81E"); c.strokeStyle = "#FFC81E"; c.lineWidth = 16; c.lineCap = "round"; for (let k = 0; k < 10; k++) { const a = (k * PI) / 5; c.beginPath(); c.moveTo(610 + 104 * Math.cos(a), 560 + 104 * Math.sin(a)); c.lineTo(610 + 140 * Math.cos(a), 560 + 140 * Math.sin(a)); c.stroke(); } c.fillStyle = "#8A5A34"; c.fillRect(216, 660, 48, 200); rond(c, 240, 590, 130, "#4EB83A"); c.fillStyle = "#4EB83A"; c.fillRect(60, 856, 680, 22); }
});
/** Fanion des kilomètres. */
export const texKm = (s: string): Tx => texture(`po-km|${s}`, 640, 300, (c) => { c.fillStyle = "#E3202B"; c.fillRect(0, 0, 640, 300); c.strokeStyle = "#FFFFFF"; c.lineWidth = 18; rr(c, 18, 18, 604, 264, 26); c.stroke(); ecrire(c, s, 320, 156, 540, 200, "#FFFFFF"); });
export const texDamier = (): Tx => texture("po-damier", 512, 128, (c) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#23202E" : "#FFFFFF"; c.fillRect(i * 32, j * 32, 32, 32); } });
/** Enseigne pleine : fond, texte, liseré. */
export const texEnseigne = (s: string, fond: string, encre: string, bord: string, ratio = 0.24): Tx => texture(`po-ens|${s}|${fond}`, 1024, Math.round(1024 * ratio), (c) => { const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = bord; c.lineWidth = 16; rr(c, 14, 14, 996, h - 28, 30); c.stroke(); ecrire(c, s, 512, h / 2 + 6, 900, h * 0.72, encre); });
/** La forme d'Ambre, restée dans le canapé : un creux très doux. `m` 0 = dossier, 1 = assise. */
export const texCreux = (m: 0 | 1): Tx => texture(`po-creux|${m}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); const F = (x: number, y: number, w: number, h: number, r: number) => { rr(c, x, y, w, h, r); c.fill(); }; c.shadowColor = "rgba(96,14,20,0.9)"; c.shadowBlur = 26; c.fillStyle = "rgba(120,22,28,0.62)";
  if (!m) { F(176, 20, 160, 168, 54); F(146, 176, 220, 330, 44); F(66, 196, 96, 250, 44); F(350, 196, 96, 250, 44); } else { F(120, 20, 272, 210, 60); F(120, 170, 118, 330, 46); F(274, 170, 118, 330, 46); }
  c.shadowBlur = 0; c.strokeStyle = "rgba(255,214,200,0.55)"; c.lineWidth = 6; if (!m) { rr(c, 176, 20, 160, 168, 54); c.stroke(); }
});
/** Petit dinosaure du pyjama. */
export const texDino = (q: string): Tx => texture(`po-dino|${q}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = q; c.beginPath(); c.ellipse(120, 160, 62, 42, 0, 0, 2 * PI); c.fill(); rr(c, 158, 70, 34, 100, 16); c.fill(); rr(c, 158, 58, 66, 44, 20); c.fill(); c.beginPath(); c.moveTo(74, 140); c.quadraticCurveTo(20, 150, 14, 190); c.quadraticCurveTo(50, 184, 84, 184); c.fill(); for (const x of [82, 136]) { rr(c, x, 180, 28, 44, 10); c.fill(); } for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(78 + i * 24, 126); c.lineTo(92 + i * 24, 98); c.lineTo(106 + i * 24, 126); c.fill(); } rond(c, 202, 76, 6, "#FFFFFF"); });
export const texLivre = (): Tx => texture("po-livre", 640, 820, (c) => { c.fillStyle = "#2F6FE0"; c.fillRect(0, 0, 640, 820); c.strokeStyle = "#FFE45A"; c.lineWidth = 18; rr(c, 28, 28, 584, 764, 30); c.stroke(); ecrire(c, "LE SILENCE", 320, 150, 520, 110, "#FFE45A"); rond(c, 320, 450, 160, "#FFFFFF"); for (const x of [250, 390]) rond(c, x, 420, 20, "#23202E"); c.strokeStyle = "#23202E"; c.lineWidth = 16; c.lineCap = "round"; c.beginPath(); c.moveTo(270, 520); c.lineTo(370, 520); c.stroke(); ecrire(c, "TOME 4", 320, 710, 400, 80, "#FFFFFF"); });
export const texTableau = (g: number): Tx => texture(`po-tab|${g}`, 420, 520, (c) => {
  const F = ["#FFE08A", "#BFE4FF", "#FFC2C2"][g % 3]; c.fillStyle = F; c.fillRect(0, 0, 420, 520);
  if (g % 3 === 0) { for (let i = 0; i < 5; i++) feuille(c, 90 + (i % 2) * 200 + 20 * i, 110 + i * 78, i * 1.3, 60, ["#1FA84C", "#7ACB3A"][i % 2], F); }
  if (g % 3 === 1) { rond(c, 280, 130, 60, "#FFC81E"); c.fillStyle = "#FFFFFF"; for (const [x, y, r] of [[120, 250, 50], [180, 230, 66], [250, 256, 50]] as const) rond(c, x, y, r, "#FFFFFF"); c.fillStyle = "#4EB83A"; c.fillRect(0, 400, 420, 120); }
  if (g % 3 === 2) { c.strokeStyle = "#1FA84C"; c.lineWidth = 22; c.lineCap = "round"; c.beginPath(); c.moveTo(214, 250); c.quadraticCurveTo(190, 370, 214, 470); c.stroke(); feuille(c, 150, 400, 0.7, 62, "#7ACB3A", F); feuille(c, 272, 374, 2.4, 62, "#1FA84C", F); for (let i = 0; i < 7; i++) rond(c, 214 + 78 * Math.cos((i * 2 * PI) / 7), 190 + 78 * Math.sin((i * 2 * PI) / 7), 46, i % 2 ? "#FF7A14" : "#E8336F"); rond(c, 214, 190, 50, "#FFC81E"); }
});
/** Lueur blanche : pleine au centre, douce au bord. */
export const texBlanc = (): Tx => texture("po-blanc", 512, 512, (c) => { const g = c.createRadialGradient(256, 256, 30, 256, 256, 256); g.addColorStop(0, "rgba(255,252,240,1)"); g.addColorStop(0.55, "rgba(255,248,224,0.72)"); g.addColorStop(1, "rgba(255,244,210,0)"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); });
export const texPlein = (q: string): Tx => texture(`po-plein|${q}`, 8, 8, (c) => { c.fillStyle = q; c.fillRect(0, 0, 8, 8); });
/** Peau lisse, là où il y avait une bouche : bords fondus dans la joue. */
export const texLisse = (peau: string): Tx => texture(`po-lisse|${peau}`, 256, 128, (c) => { c.clearRect(0, 0, 256, 128); c.fillStyle = peau; c.filter = "blur(10px)"; rr(c, 26, 22, 204, 84, 36); c.fill(); c.filter = "none"; });
