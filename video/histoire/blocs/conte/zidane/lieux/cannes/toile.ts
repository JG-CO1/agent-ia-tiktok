/** Textures du lieu « cannes » : bande « YAZID », calendriers, carte postale, 1989 peint au mur. Aucune marque, aucun écusson, aucune citation. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Bout de sparadrap écrit au feutre ; sans texte : un gribouillis illisible (les autres). */
export const texBande = (mot = "", g = 0): THREE.CanvasTexture => texture(`cn-bande|${mot}|${g}`, 768, 256, (c) => {
  c.fillStyle = "#F7F2E2"; c.fillRect(0, 0, 768, 256);
  c.fillStyle = "rgba(120,100,60,0.12)"; for (let i = 0; i < 40; i++) c.fillRect(i * 20, 0, 3, 256);
  if (mot) ecrire(c, mot, 384, 136, 690, 230, "#1B2A6A", undefined, MAIN, 700);
  else { c.strokeStyle = "#5A5E6E"; c.lineWidth = 16; c.lineCap = "round"; c.beginPath(); c.moveTo(110, 140); for (let i = 0; i < 9; i++) c.quadraticCurveTo(130 + i * 60, 60 + 150 * al(g + i), 160 + i * 60, 130 + 30 * al(g * 3 + i)); c.stroke(); }
  user(c, 768, 256, 3 + g, 0.5);
});
/** Page de calendrier : un bandeau, un gros mot, une grille de jours. */
export const texCalendrier = (gros: string, c1 = "#C8323A", grille = true): THREE.CanvasTexture => texture(`cn-cal|${gros}|${c1}|${grille}`, 640, 768, (c) => {
  c.fillStyle = "#FBF8EE"; c.fillRect(0, 0, 640, 768);
  c.fillStyle = c1; c.fillRect(0, 0, 640, 150);
  c.fillStyle = "#FFFFFF"; for (const x of [150, 320, 490]) { c.beginPath(); c.arc(x, 40, 16, 0, Math.PI * 2); c.fill(); }
  ecrire(c, gros, 320, grille ? 262 : 440, 580, grille ? 150 : 210, "#22252E", undefined, POLICE);
  if (grille) for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) { c.fillStyle = i > 4 ? "#F0D8D0" : "#E6E2D4"; rr(c, 34 + i * 83, 380 + r * 74, 72, 62, 8); c.fill(); if (r * 7 + i < 17) { c.strokeStyle = "#C8323A"; c.lineWidth = 6; c.beginPath(); c.moveTo(46 + i * 83, 392 + r * 74); c.lineTo(94 + i * 83, 430 + r * 74); c.stroke(); } }
  user(c, 640, 768, gros.length, 0.35);
});
/** Carte postale : la mer, un palmier, le soleil. Aucun mot. */
export const texCarte = (): THREE.CanvasTexture => texture("cn-carte", 1024, 704, (c) => {
  c.fillStyle = "#FDFBF4"; c.fillRect(0, 0, 1024, 704);
  const g = c.createLinearGradient(0, 40, 0, 420); g.addColorStop(0, "#4AA0E0"); g.addColorStop(1, "#FCE2B0"); c.fillStyle = g; c.fillRect(40, 40, 944, 400);
  c.fillStyle = "#FFF2B8"; c.beginPath(); c.arc(730, 250, 78, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#1E74B8"; c.fillRect(40, 380, 944, 150); c.fillStyle = "rgba(255,255,255,0.75)"; for (let i = 0; i < 26; i++) c.fillRect(70 + al(i) * 860, 396 + al(i * 3) * 120, 40 + 60 * al(i * 5), 6);
  c.fillStyle = "#F0D49A"; c.beginPath(); c.moveTo(40, 664); c.lineTo(40, 530); c.quadraticCurveTo(480, 480, 984, 560); c.lineTo(984, 664); c.closePath(); c.fill();
  c.strokeStyle = "#7A5430"; c.lineWidth = 34; c.beginPath(); c.moveTo(270, 590); c.quadraticCurveTo(250, 380, 330, 210); c.stroke();
  c.strokeStyle = "#2E7A42"; c.lineWidth = 26; c.lineCap = "round"; for (let i = 0; i < 8; i++) { const a = -2.9 + i * 0.42; c.beginPath(); c.moveTo(330, 210); c.quadraticCurveTo(330 + 130 * Math.cos(a), 200 + 130 * Math.sin(a), 330 + 210 * Math.cos(a), 250 + 120 * Math.sin(a)); c.stroke(); }
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(560, 430); c.lineTo(560, 330); c.lineTo(626, 430); c.closePath(); c.fill(); c.fillStyle = "#C8323A"; c.fillRect(530, 434, 110, 16);
  c.strokeStyle = "#FDFBF4"; c.lineWidth = 80; c.strokeRect(0, 0, 1024, 704);
});
/** « 1989 » peint au pochoir. */
export const texAnnee = (mot: string, encre = "#FFFFFF"): THREE.CanvasTexture => texture(`cn-an|${mot}|${encre}`, 1024, 384, (c) => {
  c.clearRect(0, 0, 1024, 384); ecrire(c, mot, 512, 200, 960, 330, encre);
  c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(0,0,0,${0.2 + 0.5 * al(i)})`; c.fillRect(al(i * 3) * 1024, al(i * 5) * 384, 4 + 26 * al(i * 7), 3 + 6 * al(i * 9)); } c.globalCompositeOperation = "source-over";
});
/** Portrait d'enfant dans un cadre : visage en blocs, pull de couleur, fond pastel. `zz` : c'est lui. */
export const texPortrait = (i: number, zz = false): THREE.CanvasTexture => texture(`cn-portrait|${i}|${zz}`, 384, 480, (c) => {
  const P = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#E8B48C"], C = ["#17110F", "#5E4630", "#C2934E", "#2A1E18", "#8A5A34"], H = ["#3A7AA8", "#3E8A5A", "#E8B83A", "#7A4A9A", "#E87A3A", "#5A6A7A"], F = ["#BFD8E8", "#E8D8B8", "#D8E4C8", "#E8CCC8", "#D4D0E8"];
  const peau = zz ? "#E0B088" : P[Math.floor(al(i * 3 + 1) * 5)], poil = zz ? "#2A1E18" : C[Math.floor(al(i * 5 + 2) * 5)], haut = zz ? "#C8262E" : H[i % 6];
  const g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, F[i % 5]); g.addColorStop(1, "#F6F0E2"); c.fillStyle = g; c.fillRect(0, 0, 384, 480);
  c.fillStyle = haut; rr(c, 62, 330, 260, 190, 36); c.fill(); c.fillStyle = peau; c.fillRect(160, 300, 64, 50);
  c.fillStyle = peau; rr(c, 98, 130, 188, 190, 22); c.fill(); c.fillRect(84, 206, 18, 48); c.fillRect(282, 206, 18, 48);
  c.fillStyle = poil; const n = zz ? 0 : i % 4; rr(c, 90, 96, 204, n === 2 ? 92 : 62, n === 1 ? 40 : 14); c.fill(); if (n === 1) { rr(c, 80, 110, 34, 190, 16); c.fill(); rr(c, 270, 110, 34, 190, 16); c.fill(); }
  for (const s of [-1, 1]) { c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(192 + s * 42, 216, 22, 24, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = zz ? "#3E5E3A" : "#2A1E18"; c.beginPath(); c.arc(192 + s * 42, 218, 11, 0, Math.PI * 2); c.fill(); c.fillStyle = poil; c.fillRect(192 + s * 42 - 24, 176, 48, 9); }
  c.strokeStyle = "#8A3A34"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.arc(192, 256 - (i % 3) * 3, 34, 0.35, Math.PI - 0.35); c.stroke();
  user(c, 384, 480, i, 0.3);
});
/** Tableau noir du vestiaire : flèches et ronds de tactique, aucun mot. */
export const texTactique = (): THREE.CanvasTexture => texture("cn-tactique", 768, 512, (c) => {
  c.fillStyle = "#2E4A3E"; c.fillRect(0, 0, 768, 512); c.strokeStyle = "#E8EEE8"; c.lineWidth = 6; c.strokeRect(50, 40, 668, 432); c.beginPath(); c.moveTo(384, 40); c.lineTo(384, 472); c.stroke(); c.beginPath(); c.arc(384, 256, 70, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 9; i++) { const x = 110 + al(i) * 540, y = 90 + al(i * 3) * 330; c.strokeStyle = i % 2 ? "#FFD84A" : "#FFFFFF"; c.beginPath(); if (i % 2) { c.moveTo(x - 16, y - 16); c.lineTo(x + 16, y + 16); c.moveTo(x + 16, y - 16); c.lineTo(x - 16, y + 16); } else c.arc(x, y, 18, 0, Math.PI * 2); c.stroke(); if (i < 4) { c.beginPath(); c.moveTo(x + 26, y); c.quadraticCurveTo(x + 70, y - 50, x + 120, y - 10); c.stroke(); } }
  user(c, 768, 512, 7, 0.6);
});
