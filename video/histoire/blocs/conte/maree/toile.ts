/** « La mer a sonné » — textures dessinées au canevas : enseignes inventées, paillasson, lettre d'enfant (vraie écriture maladroite et dessin), foulard à fleurs. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Coquillage (coquille en éventail) centré en x, y. */
function coquille(c: Ctx, x: number, y: number, r: number, clair: string, trait: string): void {
  c.save(); c.translate(x, y); c.lineWidth = r * 0.09; c.strokeStyle = trait; c.fillStyle = clair; c.lineJoin = "round";
  c.beginPath(); c.moveTo(-r * 0.2, r * 0.78);
  for (let i = 0; i <= 6; i++) { const a = PI + 0.32 + (i / 6) * (PI - 0.64), b = a + (PI - 0.64) / 12, R = r * 1.02; if (i < 6) { if (!i) c.lineTo(Math.cos(a) * R, Math.sin(a) * R * 0.95); c.quadraticCurveTo(Math.cos(b) * R * 1.22, Math.sin(b) * R * 1.18, Math.cos(a + (PI - 0.64) / 6) * R, Math.sin(a + (PI - 0.64) / 6) * R * 0.95); } }
  c.lineTo(r * 0.2, r * 0.78); c.closePath(); c.fill(); c.stroke();
  for (let i = 1; i < 6; i++) { const a = PI + 0.32 + (i / 6) * (PI - 0.64); c.beginPath(); c.moveTo(0, r * 0.7); c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.93); c.stroke(); }
  rr(c, -r * 0.34, r * 0.66, r * 0.68, r * 0.26, r * 0.08); c.fill(); c.stroke(); c.restore();
}
/** Le panneau de la règle : fond crème, bandeau bleu nuit, coquillage barré de rouge. */
export const texRegle = (n: string, mystere = false): THREE.CanvasTexture => texture(`mar-regle|${n}|${mystere}`, 768, 900, (c) => {
  c.fillStyle = "#F7F0DC"; c.fillRect(0, 0, 768, 900); c.fillStyle = "#143A66"; c.fillRect(0, 0, 768, 250); ecrire(c, `RÈGLE N°${n}`, 384, 130, 660, 132, "#FFF6DC");
  c.lineWidth = 22; c.strokeStyle = "#143A66"; c.strokeRect(11, 11, 746, 878);
  if (mystere) { ecrire(c, "?", 384, 580, 500, 420, "#143A66"); return; }
  coquille(c, 384, 520, 168, "#F2A98C", "#8A3E34"); c.lineWidth = 40; c.strokeStyle = "#D8242E"; c.beginPath(); c.arc(384, 535, 228, 0, PI * 2); c.stroke(); c.beginPath(); c.moveTo(384 - 160, 535 - 160); c.lineTo(384 + 160, 535 + 160); c.stroke();
  ecrire(c, "ON NE PREND RIEN", 384, 826, 640, 70, "#143A66");
});
export const texPaillasson = (): THREE.CanvasTexture => texture("mar-paill", 1024, 560, (c) => {
  c.fillStyle = "#B8824A"; c.fillRect(0, 0, 1024, 560); for (let i = 0; i < 2600; i++) { c.fillStyle = al(i) > 0.5 ? "rgba(70,40,14,0.28)" : "rgba(255,222,160,0.22)"; c.fillRect(al(i * 3) * 1024, al(i * 7) * 560, 4, 14); }
  c.lineWidth = 26; c.strokeStyle = "#4A2C14"; c.strokeRect(36, 36, 952, 488); ecrire(c, "PIEDS SECS", 512, 215, 840, 170, "#3A200C"); ecrire(c, "S.V.P.", 512, 380, 500, 130, "#3A200C");
});
/** Panneau de passage piéton : une vague qui traverse les bandes. */
export const texPassage = (): THREE.CanvasTexture => texture("mar-pass", 640, 820, (c) => {
  c.fillStyle = "#F4F6F2"; c.fillRect(0, 0, 640, 820); c.fillStyle = "#1C5FB0"; rr(c, 22, 22, 596, 776, 40); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(320, 70); c.lineTo(560, 480); c.lineTo(80, 480); c.closePath(); c.fill();
  c.fillStyle = "#12305E"; for (let i = 0; i < 4; i++) c.fillRect(158 + i * 88, 440, 54, 28);
  c.beginPath(); c.moveTo(220, 420); c.bezierCurveTo(230, 250, 300, 190, 390, 230); c.bezierCurveTo(450, 262, 430, 330, 380, 318); c.bezierCurveTo(340, 306, 350, 270, 372, 276); c.bezierCurveTo(320, 250, 310, 330, 340, 420); c.closePath(); c.fill();
  ecrire(c, "PASSAGE", 320, 580, 520, 100, "#FFFFFF"); ecrire(c, "DE VAGUES", 320, 695, 520, 100, "#FFFFFF");
});
export const texEnseigne = (t: string, fond: string, encre: string, w = 1024, h = 230, police = POLICE): THREE.CanvasTexture => texture(`mar-ens|${t}|${fond}|${w}|${h}`, w, h, (c) => { c.fillStyle = fond; c.fillRect(0, 0, w, h); c.lineWidth = h * 0.045; c.strokeStyle = encre; c.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h - h * 0.14); const L = t.split("|"); L.forEach((l, i) => ecrire(c, l, w / 2, (h * (i + 0.5)) / L.length + h * 0.02 + (L.length > 1 ? (i === 0 ? h * 0.04 : i === L.length - 1 ? -h * 0.04 : 0) : 0), w * 0.86, (h / L.length) * 0.66, encre, undefined, police)); });
/** Ticket ou afficheur de file d'attente. */
export const texNumero = (n: string, fond = "#120A08", encre = "#FF5A3A"): THREE.CanvasTexture => texture(`mar-num|${n}|${fond}`, 256, 190, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 256, 190); ecrire(c, n, 128, 100, 220, 170, encre); });

/** Dessin au crayon : une grande vague, une petite fille, une mamie ronde de l'autre côté. */
function dessin(c: Ctx, x: number, y: number, w: number, h: number): void {
  const X = (u: number) => x + u * w, Y = (v: number) => y + v * h; c.lineCap = "round"; c.lineJoin = "round";
  for (let k = 0; k < 6; k++) { c.strokeStyle = ["#2E8AD8", "#1C64B8", "#4AB4E0"][k % 3]; c.lineWidth = w * 0.012; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, m = Math.exp(-(((u - 0.5) / 0.17) ** 2)), v = 0.78 - m * (0.6 - k * 0.085) + 0.02 * Math.sin(i * 1.3 + k) + k * 0.022; if (i) c.lineTo(X(u), Y(v)); else c.moveTo(X(u), Y(v)); } c.stroke(); }
  const bon = (u: number, v: number, s: number, robe: string, tete: string, mamie: boolean) => { const q = s * h; c.fillStyle = robe; c.beginPath(); if (mamie) c.ellipse(X(u), Y(v), q * 0.52, q * 0.55, 0, 0, PI * 2); else { c.moveTo(X(u), Y(v) - q * 0.6); c.lineTo(X(u) + q * 0.42, Y(v) + q * 0.5); c.lineTo(X(u) - q * 0.42, Y(v) + q * 0.5); } c.closePath(); c.fill(); c.fillStyle = tete; c.beginPath(); c.arc(X(u), Y(v) - q * 0.85, q * 0.33, 0, PI * 2); c.fill(); c.strokeStyle = "#2A2A3A"; c.lineWidth = w * 0.008; c.stroke(); c.beginPath(); c.arc(X(u), Y(v) - q * 0.82, q * 0.17, 0.2, PI - 0.2); c.stroke(); c.fillStyle = "#2A2A3A"; for (const e of [-1, 1]) { c.beginPath(); c.arc(X(u) + e * q * 0.11, Y(v) - q * 0.93, q * 0.035, 0, PI * 2); c.fill(); c.beginPath(); c.moveTo(X(u) + e * q * 0.13, Y(v) + q * 0.5); c.lineTo(X(u) + e * q * 0.15, Y(v) + q * 0.78); c.stroke(); } c.beginPath(); c.moveTo(X(u) + (mamie ? -1 : 1) * q * 0.36, Y(v) - q * 0.15); c.lineTo(X(u) + (mamie ? -1 : 1) * q * 0.82, Y(v) - q * 0.5); c.stroke(); };
  bon(0.13, 0.72, 0.26, "#FFC81E", "#D89A6A", false); bon(0.86, 0.7, 0.28, "#E8508A", "#D89A6A", true);
  c.strokeStyle = "#F2A81E"; c.lineWidth = w * 0.014; c.beginPath(); c.arc(X(0.09), Y(0.14), h * 0.075, 0, PI * 2); c.stroke(); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; c.beginPath(); c.moveTo(X(0.09) + Math.cos(a) * h * 0.1, Y(0.14) + Math.sin(a) * h * 0.1); c.lineTo(X(0.09) + Math.cos(a) * h * 0.14, Y(0.14) + Math.sin(a) * h * 0.14); c.stroke(); }
}
/** Écriture d'enfant : chaque lettre penche, saute, change de taille. */
function scolaire(c: Ctx, t: string, x: number, y: number, taille: number, g: number, coul = "#1E3F9A"): void {
  let q = x; for (let i = 0; i < t.length; i++) { const s = taille * (0.9 + 0.26 * al(g + i * 3)); c.save(); c.font = `700 ${s}px ${MAIN}`; c.textAlign = "left"; c.textBaseline = "alphabetic"; const w = c.measureText(t[i]).width; c.translate(q + w / 2, y + taille * 0.12 * (al(g + i * 7) - 0.5)); c.rotate((al(g + i * 5) - 0.5) * 0.22); c.fillStyle = coul; c.fillText(t[i], -w / 2, 0); c.restore(); q += w * (t[i] === " " ? 1.1 : 0.98); }
}
export const texLettre = (): THREE.CanvasTexture => texture("mar-lettre", 900, 1200, (c) => {
  c.fillStyle = "#FBF4DF"; c.fillRect(0, 0, 900, 1200); c.strokeStyle = "rgba(90,140,200,0.4)"; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 150 + i * 96); c.lineTo(900, 150 + i * 96); c.stroke(); } c.strokeStyle = "rgba(220,70,80,0.5)"; c.beginPath(); c.moveTo(88, 0); c.lineTo(88, 1200); c.stroke();
  scolaire(c, "Chère mer", 110, 146, 100, 3); scolaire(c, "t'es entre moi", 110, 252, 84, 11); scolaire(c, "et ma mamie.", 110, 348, 84, 23); scolaire(c, "Tu peux", 110, 444, 84, 31); scolaire(c, "t'pousser ?", 110, 540, 92, 47, "#C8283A"); scolaire(c, "Lila 6 ans", 480, 640, 66, 59, "#2E7A4A");
  dessin(c, 60, 680, 780, 480);
  for (const [x, y, r] of [[760, 120, 60], [130, 610, 44], [820, 900, 70]]) { const G = c.createRadialGradient(x, y, r * 0.5, x, y, r); G.addColorStop(0, "rgba(150,180,200,0.05)"); G.addColorStop(0.9, "rgba(120,150,170,0.32)"); G.addColorStop(1, "rgba(120,150,170,0)"); c.fillStyle = G; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
  c.strokeStyle = "rgba(120,100,60,0.35)"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 660); c.lineTo(900, 654); c.moveTo(452, 0); c.lineTo(446, 1200); c.stroke();
});
export const texDessin = (): THREE.CanvasTexture => texture("mar-dessin", 800, 560, (c) => { c.fillStyle = "#FFFBEE"; c.fillRect(0, 0, 800, 560); dessin(c, 20, 40, 760, 480); });
/** Portrait au crayon de mamie, punaisé dans la chambre. */
export const texMamie = (): THREE.CanvasTexture => texture("mar-mamie", 600, 720, (c) => {
  c.fillStyle = "#FFF9EA"; c.fillRect(0, 0, 600, 720); c.fillStyle = "#E8508A"; c.beginPath(); c.ellipse(300, 560, 210, 180, 0, 0, PI * 2); c.fill(); c.fillStyle = "#D8405E"; c.beginPath(); c.ellipse(300, 250, 176, 180, 0, 0, PI * 2); c.fill(); for (let i = 0; i < 16; i++) { const a = i * 0.8; c.fillStyle = i % 2 ? "#FFE27A" : "#FFFFFF"; c.beginPath(); c.arc(300 + Math.cos(a) * 150, 240 + Math.sin(a) * 152, 13, 0, PI * 2); c.fill(); }
  c.fillStyle = "#D89A6A"; c.beginPath(); c.arc(300, 270, 128, 0, PI * 2); c.fill(); c.strokeStyle = "#2A2030"; c.lineWidth = 11; c.lineCap = "round"; for (const e of [-1, 1]) { c.beginPath(); c.arc(300 + e * 52, 258, 24, PI + 0.3, -0.3); c.stroke(); } c.beginPath(); c.arc(300, 290, 62, 0.25, PI - 0.25); c.stroke(); scolaire(c, "Mamie", 190, 90, 66, 5, "#1E3F9A");
});
/** Foulard : fond framboise, fleurs jaunes et blanches. */
export const texFoulard = (): THREE.CanvasTexture => texture("mar-foulard", 512, 512, (c) => {
  c.fillStyle = "#C8285A"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { const x = 40 + ((i * 97) % 440), y = 40 + ((i * 167) % 440), r = 20 + 12 * al(i), k = ["#FFE27A", "#FFF4E8", "#7FD8C8"][i % 3]; c.fillStyle = k; for (let j = 0; j < 5; j++) { const a = (j * 2 * PI) / 5 + i; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.46, 0, PI * 2); c.fill(); } c.fillStyle = "#F08A2A"; c.beginPath(); c.arc(x, y, r * 0.34, 0, PI * 2); c.fill(); }
});
