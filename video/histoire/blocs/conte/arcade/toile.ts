/** « La salle d'arcade » (arcade-souvenir) — textures dessinées au canevas : aucune image externe, aucune marque, aucun jeu existant (des formes, des chiffres, des petits blocs). */
import * as THREE from "three";
import { POLICE, ecrire, rr, texHalo, texHaloChaud, texture, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud };
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const etoile = (c: Ctx, x: number, y: number, r: number, n = 5, a0 = -Math.PI / 2, creux = 0.45) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + (i * Math.PI) / n, q = i % 2 ? r * creux : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

/** La moquette d'arcade : étoiles, planètes et serpentins fluo sur bleu nuit. */
export const texMoquette = (rep: [number, number]): THREE.CanvasTexture => texture("arc-moq", 512, 512, (c) => {
  c.fillStyle = "#1B1446"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${al(i) > 0.5 ? "90,70,190" : "10,6,40"},${0.1 + 0.14 * al(i * 3)})`; c.fillRect(al(i * 5) * 512, al(i * 7) * 512, 3, 3); }
  const C = ["#2FD8C8", "#C84AE0", "#FFB23E", "#FF5C8A", "#5E7BFF"];
  const pose = (f: (x: number, y: number) => void, x: number, y: number) => { for (const a of [-512, 0, 512]) for (const b of [-512, 0, 512]) f(x + a, y + b); };
  for (let i = 0; i < 13; i++) { const x = al(i * 11 + 2) * 512, y = al(i * 13 + 5) * 512, r = 15 + 20 * al(i * 17), k = C[i % 5]; pose((X, Y) => { c.fillStyle = k; etoile(c, X, Y, r, 5, al(i) * 6); c.fill(); }, x, y); }
  for (let i = 0; i < 7; i++) { const x = al(i * 19 + 1) * 512, y = al(i * 23 + 9) * 512, k = C[(i + 2) % 5]; pose((X, Y) => { c.strokeStyle = k; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); for (let q = 0; q <= 24; q++) c.lineTo(X + q * 4 - 48, Y + Math.sin(q * 0.75) * 11); c.stroke(); }, x, y); }
  for (let i = 0; i < 4; i++) { const x = al(i * 29 + 3) * 512, y = al(i * 31 + 7) * 512, k = C[(i + 1) % 5]; pose((X, Y) => { c.fillStyle = k; c.beginPath(); c.arc(X, Y, 19, 0, 7); c.fill(); c.strokeStyle = C[(i + 3) % 5]; c.lineWidth = 5; c.beginPath(); c.ellipse(X, Y, 34, 9, 0.5, 0, 7); c.stroke(); }, x, y); }
}, rep);

/** Enseigne au néon (tube de couleur, cœur blanc) sur un panneau sombre. */
export const RATIO_NEON = 0.3;
export const texNeon = (ligne: string, coul: string, fond = "#140C2C"): THREE.CanvasTexture => texture(`arc-neon|${ligne}|${coul}`, 1024, Math.round(1024 * RATIO_NEON), (c) => {
  const h = 1024 * RATIO_NEON; c.fillStyle = fond; c.fillRect(0, 0, 1024, h);
  c.strokeStyle = coul; c.lineWidth = 9; c.shadowColor = coul; c.shadowBlur = 22; rr(c, 20, 20, 984, h - 40, 46); c.stroke();
  ecrire(c, ligne, 512, h / 2 + 8, 880, 172, coul, [coul, 14]); c.shadowBlur = 0; ecrire(c, ligne, 512, h / 2 + 8, 880, 172, "#FFFFFF");
});
/** Le fronton de la borne. */
export const texFronton = (): THREE.CanvasTexture => texture("arc-fronton", 1024, 460, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, "#FFF6DC"); g.addColorStop(1, "#FFD98A"); c.fillStyle = g; c.fillRect(0, 0, 1024, 460);
  c.strokeStyle = "#B01E3C"; c.lineWidth = 22; rr(c, 22, 22, 980, 416, 50); c.stroke();
  ecrire(c, "1 PARTIE", 512, 140, 860, 190, "#B01E3C"); ecrire(c, "= 1 SOUVENIR", 512, 322, 880, 176, "#3A1450");
});

// ------------------------------------------------------------------ L'œil de la borne
const rond = (c: Ctx, n = 512) => { c.clearRect(0, 0, n, n); c.beginPath(); c.arc(n / 2, n / 2, n / 2 - 3, 0, 7); c.clip(); };
export const texGlobe = (): THREE.CanvasTexture => texture("arc-globe", 512, 512, (c) => { rond(c); const g = c.createRadialGradient(256, 230, 40, 256, 256, 256); g.addColorStop(0, "#FFFDF2"); g.addColorStop(0.72, "#F6EBD0"); g.addColorStop(1, "#B98F86"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); });
export const texIris = (or: boolean): THREE.CanvasTexture => texture(`arc-iris|${or}`, 512, 512, (c) => {
  rond(c); const g = c.createRadialGradient(256, 256, 60, 256, 256, 256); if (or) { g.addColorStop(0, "#FFF2A8"); g.addColorStop(0.6, "#FFB428"); g.addColorStop(1, "#8A3E08"); } else { g.addColorStop(0, "#A8FFF2"); g.addColorStop(0.6, "#22C4C0"); g.addColorStop(1, "#0A4A66"); }
  c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.lineWidth = 5; for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283; c.strokeStyle = i % 2 ? "rgba(255,255,255,0.26)" : "rgba(0,20,40,0.2)"; c.beginPath(); c.moveTo(256 + Math.cos(a) * 118, 256 + Math.sin(a) * 118); c.lineTo(256 + Math.cos(a) * (190 + 46 * al(i)), 256 + Math.sin(a) * (190 + 46 * al(i))); c.stroke(); }
  c.fillStyle = "#0A0714"; c.beginPath(); c.arc(256, 256, 118, 0, 7); c.fill();
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(196, 190, 44, 0, 7); c.fill(); c.beginPath(); c.arc(318, 322, 19, 0, 7); c.fill();
});
/** Paupières rouges : `k` de 0 (grand ouvert) à 10 (fermé) ; `rit` : celle du bas remonte. */
export const texPaupiere = (k: number, rit: boolean, coul = "#C22642"): THREE.CanvasTexture => texture(`arc-paup|${k}|${rit}|${coul}`, 256, 256, (c) => {
  rond(c, 256); const h = (k / 10) * (rit ? 150 : 214), b = (k / 10) * (rit ? 126 : 48) + (rit ? 26 : 0);
  c.fillStyle = coul; c.strokeStyle = "#5A0C20"; c.lineWidth = 9;
  c.beginPath(); c.moveTo(-10, -10); c.lineTo(266, -10); c.lineTo(266, h * 0.72); c.quadraticCurveTo(128, h * 1.28, -10, h * 0.72); c.closePath(); if (h > 1) { c.fill(); c.stroke(); }
  c.beginPath(); c.moveTo(-10, 266); c.lineTo(266, 266); c.lineTo(266, 256 - b * 0.8); c.quadraticCurveTo(128, 256 - b * 1.25, -10, 256 - b * 0.8); c.closePath(); if (b > 1) { c.fill(); c.stroke(); }
});
/** Mots affichés dans l'œil (écran rond). */
export const texMots = (lignes: string[], coul: string[], fond = "#0C0826"): THREE.CanvasTexture => texture(`arc-mots|${lignes.join("|")}|${coul.join()}|${fond}`, 512, 512, (c) => {
  rond(c); c.fillStyle = fond; c.fillRect(0, 0, 512, 512); const n = lignes.length, dy = n === 1 ? 0 : n === 2 ? 150 : 124;
  lignes.forEach((l, i) => ecrire(c, l, 256, 262 + (i - (n - 1) / 2) * dy, i === 0 || i === n - 1 ? (n > 2 ? 330 : 400) : 450, n === 1 ? 170 : n === 2 ? 150 : 128, coul[i % coul.length]));
  c.fillStyle = "rgba(255,255,255,0.05)"; for (let y = 0; y < 512; y += 8) c.fillRect(0, y, 512, 3);
});
export const texBouton = (l: string, fond: string): THREE.CanvasTexture => texture(`arc-btn|${l}|${fond}`, 128, 128, (c) => { rond(c, 128); c.fillStyle = fond; c.fillRect(0, 0, 128, 128); ecrire(c, l, 64, 68, 96, 62, "#FFFFFF", ["rgba(0,0,0,0.45)", 7]); });

// ------------------------------------------------------------------ Les petites bornes : six écrans inventés
export const texJeu = (i: number): THREE.CanvasTexture => texture(`arc-jeu|${i}`, 256, 208, (c) => {
  const F = ["#0B1440", "#2A0A3A", "#06302E", "#33102A", "#101038", "#2B1A06"][i % 6], C = ["#FF5C8A", "#2FD8C8", "#FFC23E", "#8A7BFF", "#7CF08A"]; c.fillStyle = F; c.fillRect(0, 0, 256, 208);
  if (i % 6 === 0) for (let x = 0; x < 11; x++) { const h = 1 + Math.floor(al(x * 7 + 3) * 7); for (let y = 0; y < h; y++) { c.fillStyle = C[(x + y) % 5]; c.fillRect(12 + x * 21, 184 - y * 21, 18, 18); } }
  else if (i % 6 === 1) for (let k = 0; k < 9; k++) { c.strokeStyle = C[k % 5]; c.lineWidth = 7; c.beginPath(); c.arc(128, 104, 10 + k * 14, k * 0.7, k * 0.7 + 4.4); c.stroke(); }
  else if (i % 6 === 2) { for (let x = 0; x < 8; x++) for (let y = 0; y < 6; y++) if (al(x * 13 + y * 5) > 0.42) { c.fillStyle = C[(x * 2 + y) % 5]; c.beginPath(); c.arc(24 + x * 30, 26 + y * 31, 10, 0, 7); c.fill(); } }
  else if (i % 6 === 3) for (let k = 0; k < 7; k++) { c.fillStyle = C[k % 5]; c.beginPath(); c.moveTo(20 + k * 34, 180 - 90 * al(k)); c.lineTo(54 + k * 34, 180 - 90 * al(k)); c.lineTo(37 + k * 34, 140 - 90 * al(k)); c.fill(); }
  else if (i % 6 === 4) { c.strokeStyle = C[1]; c.lineWidth = 5; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(128, 74); c.lineTo(-90 + k * 62, 208); c.stroke(); } for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(0, 90 + k * k * 7); c.lineTo(256, 90 + k * k * 7); c.stroke(); } c.fillStyle = C[2]; c.beginPath(); c.arc(128, 70, 26, 0, 7); c.fill(); }
  else for (let k = 0; k < 16; k++) { c.fillStyle = C[k % 5]; c.fillRect(20 + ((k * 47) % 210), 20 + ((k * 31) % 160), 26, 12); }
  ecrire(c, String(1200 + i * 730), 200, 20, 90, 26, "#FFFFFF");
});
export const texHorloge = (h: number, m: number): THREE.CanvasTexture => texture(`arc-hor|${h}|${m}`, 256, 256, (c) => {
  rond(c, 256); c.fillStyle = "#FFF6E4"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#C84AE0"; c.lineWidth = 18; c.beginPath(); c.arc(128, 128, 116, 0, 7); c.stroke(); c.strokeStyle = "#2A1A4A"; c.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; c.lineWidth = i % 3 ? 5 : 10; c.beginPath(); c.moveTo(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94); c.lineTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); c.stroke(); }
  const aig = (a: number, l: number, w: number, k: string) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); c.stroke(); };
  aig(((h + m / 60) / 12) * 6.283, 50, 15, "#2A1A4A"); aig((m / 60) * 6.283, 76, 9, "#E0365C"); c.fillStyle = "#2A1A4A"; c.beginPath(); c.arc(128, 128, 11, 0, 7); c.fill();
});
/** Affiche de la salle (formes seulement). */
export const texAfficheA = (i: number): THREE.CanvasTexture => texture(`arc-aff|${i}`, 256, 360, (c) => {
  const C = [["#FF5C8A", "#3A1070", "#FFD23E"], ["#2FD8C8", "#0E2A5E", "#FF9A3E"], ["#FFC23E", "#5A1046", "#5CE0FF"]][i % 3]; c.fillStyle = C[1]; c.fillRect(0, 0, 256, 360); c.strokeStyle = C[0]; c.lineWidth = 12; c.strokeRect(12, 12, 232, 336);
  c.fillStyle = C[2]; if (i % 3 === 0) { etoile(c, 128, 150, 78); c.fill(); } else if (i % 3 === 1) { c.beginPath(); c.arc(128, 150, 66, 0, 7); c.fill(); c.strokeStyle = C[0]; c.lineWidth = 16; c.beginPath(); c.ellipse(128, 150, 104, 26, -0.4, 0, 7); c.stroke(); } else for (let k = 0; k < 5; k++) c.fillRect(48 + k * 34, 210 - k * 26, 28, 28);
  ecrire(c, ["JOUE", "ENCORE", "CHUT"][i % 3], 128, 300, 190, 58, "#FFFFFF");
});
void POLICE;
