/** Lieu « voyage » : textures dessinées au canevas. Textes courts, en français ; aucune marque, aucun logo, aucun anneau, aucun drapeau. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;
/** Petit avion à hélices, vu de profil. */
function avion(c: Ctx, x: number, y: number, e: number, coul: string): void {
  c.save(); c.translate(x, y); c.scale(e, e); c.fillStyle = coul;
  rr(c, -90, -16, 176, 34, 17); c.fill();
  c.beginPath(); c.moveTo(-86, -10); c.lineTo(-108, -52); c.lineTo(-82, -52); c.lineTo(-52, -10); c.fill();
  c.beginPath(); c.moveTo(-18, 4); c.lineTo(-52, 56); c.lineTo(-24, 56); c.lineTo(34, 4); c.fill();
  c.fillRect(88, -34, 6, 70); c.restore();
}
/** Arènes de Rome en ombre plate : trois étages d'arcs. */
function arenes(c: Ctx, x: number, y: number, w: number, h: number, coul: string, fond: string): void {
  c.fillStyle = coul; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * 0.42); c.lineTo(x + w * 0.24, y + h * 0.42); c.lineTo(x + w * 0.3, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.fill();
  c.fillStyle = fond;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const q = x + w * (0.05 + i * 0.105), b = y + h * (0.32 + r * 0.32), l = w * 0.055, hh = h * 0.19; if (r === 0 && i < 3) continue; c.beginPath(); c.moveTo(q, b); c.lineTo(q, b - hh + l / 2); c.arc(q + l / 2, b - hh + l / 2, l / 2, PI, 0); c.lineTo(q + l, b); c.fill(); }
}
export const texCalendrier = (): THREE.CanvasTexture => texture("ali-voy|cal", 512, 660, (c) => {
  c.fillStyle = "#F4EBD6"; c.fillRect(0, 0, 512, 660); c.fillStyle = "#B8362E"; c.fillRect(0, 0, 512, 292);
  ecrire(c, "1960", 256, 160, 450, 220, "#FFF3D8");
  for (let i = 0; i < 35; i++) { const x = 44 + (i % 7) * 62, y = 326 + Math.floor(i / 7) * 62; c.fillStyle = i % 7 === 6 ? "#E8B8A0" : "#E2D6BC"; rr(c, x, y, 52, 50, 8); c.fill(); if (i < 31) ecrire(c, String(i + 1), x + 26, y + 27, 40, 28, i % 7 === 6 ? "#A82A22" : "#5A4A3A", undefined, POLICE, 700); }
  user(c, 512, 660, 7, 0.5);
});
export const texEnveloppe = (): THREE.CanvasTexture => texture("ali-voy|env", 640, 400, (c) => {
  c.fillStyle = "#F2E6CC"; c.fillRect(0, 0, 640, 400);
  for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? "#B8362E" : "#2E5AA0"; const u = i * 34; c.save(); c.beginPath(); c.moveTo(u, 0); c.lineTo(u + 20, 0); c.lineTo(u + 10, 18); c.lineTo(u - 10, 18); c.fill(); c.beginPath(); c.moveTo(u, 382); c.lineTo(u + 20, 382); c.lineTo(u + 10, 400); c.lineTo(u - 10, 400); c.fill(); c.restore(); }
  c.fillStyle = "#D8A03A"; c.fillRect(506, 44, 94, 112); c.fillStyle = "#F2E6CC"; c.fillRect(514, 52, 78, 96); avion(c, 556, 102, 0.34, "#2E5AA0");
  c.strokeStyle = "rgba(60,50,60,0.6)"; c.lineWidth = 5; for (const r of [44, 32]) { c.beginPath(); c.arc(474, 120, r, 0, PI * 2); c.stroke(); }
  ecrire(c, "Cassius Clay", 270, 214, 400, 62, "#2A2A3A", undefined, MAIN, 700); ecrire(c, "Louisville, Kentucky", 270, 286, 400, 42, "#2A2A3A", undefined, MAIN, 700);
  user(c, 640, 400, 21, 0.6);
});
/** La convocation : Rome 1960, boxe… et, en bas, un petit avion. */
export const texBillet = (): THREE.CanvasTexture => texture("ali-voy|billet", 1024, 660, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 660); g.addColorStop(0, "#F6E6BE"); g.addColorStop(1, "#EFCB8A"); c.fillStyle = g; c.fillRect(0, 0, 1024, 660);
  c.strokeStyle = "#A8382C"; c.lineWidth = 14; rr(c, 22, 22, 980, 616, 26); c.stroke(); c.lineWidth = 4; rr(c, 42, 42, 940, 576, 18); c.stroke();
  arenes(c, 96, 336, 340, 176, "#C8693A", "#F3DAA6");
  ecrire(c, "JEUX OLYMPIQUES", 512, 118, 820, 96, "#A8382C"); ecrire(c, "ROME 1960", 512, 236, 760, 138, "#2A3A6A");
  ecrire(c, "CASSIUS CLAY", 716, 366, 450, 66, "#2A2622"); ecrire(c, "BOXE", 716, 438, 400, 60, "#A8382C");
  c.fillStyle = "#2A3A6A"; c.fillRect(56, 536, 912, 74); ecrire(c, "VOYAGE EN AVION", 470, 575, 560, 46, "#FBF0D2"); avion(c, 850, 573, 0.46, "#FBF0D2");
  user(c, 1024, 660, 33, 0.35);
});
/** Pancarte de bois peinte au pochoir. */
export const texPochoir = (lignes: string[], fond: string, encre: string, ratio: number): THREE.CanvasTexture => texture(`ali-voy|poch|${lignes.join("|")}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => {
  const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h);
  const dy = (h * 0.86) / lignes.length; lignes.forEach((l, i) => ecrire(c, l, 512, h * 0.07 + dy * (i + 0.5) + 4, 900, dy * 0.78, encre));
  c.fillStyle = fond; for (let i = 0; i < 8; i++) c.fillRect(90 + i * 118 + 20 * al(i), 0, 6, h); // ponts du pochoir
  c.strokeStyle = encre; c.lineWidth = 12; c.strokeRect(20, 20, 984, h - 40); user(c, 1024, h, 51, 0.7);
});
/** Banderole de toile. */
export const texBande = (txt: string, fond: string, encre: string, ratio: number): THREE.CanvasTexture => texture(`ali-voy|bande|${txt}|${fond}|${encre}|${ratio}`, 1280, Math.round(1280 * ratio), (c) => {
  const h = Math.round(1280 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1280, h); ecrire(c, txt, 640, h / 2 + 4, 1160, h * 0.66, encre); user(c, 1280, h, 61, 0.25);
});
/** Date au tableau, à la craie. */
export const texArdoise = (lignes: string[]): THREE.CanvasTexture => texture(`ali-voy|ardoise|${lignes.join("|")}`, 900, 620, (c) => {
  c.fillStyle = "#26423A"; c.fillRect(0, 0, 900, 620); c.fillStyle = "rgba(230,240,232,0.05)"; for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(al(i) * 900, al(i * 3) * 620, 120 + 90 * al(i * 5), 30, al(i) * 3, 0, 7); c.fill(); }
  const dy = 540 / lignes.length; lignes.forEach((l, i) => ecrire(c, l, 450, 40 + dy * (i + 0.5), 780, dy * 0.72, "#F0F0E4", undefined, MAIN, 700));
});
function silhouette(c: Ctx, x: number, y: number, e: number, s: 1 | -1, coul: string, gant: string, short: string): void {
  const B = (a: number, b: number, w: number, h: number, q: string, r = 6) => { c.fillStyle = q; rr(c, s > 0 ? x + a * e : x - (a + w) * e, y + b * e, w * e, h * e, r); c.fill(); };
  B(-24, -150, 48, 48, coul); B(-34, -98, 68, 78, coul); B(-34, -30, 68, 40, short); B(-32, 8, 26, 66, coul); B(8, 8, 26, 66, coul); B(-34, 66, 32, 16, "#16161A"); B(8, 66, 34, 16, "#16161A");
  B(20, -92, 44, 20, coul); B(54, -112, 32, 32, gant, 14); B(14, -118, 30, 30, gant, 14);
}
const PAPIERS: Array<[string, string, string]> = [["#F0D08A", "#B8362E", "#2A2622"], ["#E8DCC0", "#2E5A8A", "#22242C"], ["#F2B878", "#7A2A3A", "#2A1E1A"], ["#DCE0C8", "#3A6A4A", "#22262A"], ["#F0C8A0", "#3A4A8A", "#2A2226"], ["#EAD9A8", "#A8482A", "#2A2622"]];
/** Affiche de combat générique (aucun adversaire nommé). */
export const texAffiche = (i: number): THREE.CanvasTexture => texture(`ali-voy|aff|${i}`, 560, 780, (c) => {
  const [f, a, e] = PAPIERS[i % PAPIERS.length]; c.fillStyle = f; c.fillRect(0, 0, 560, 780); c.fillStyle = a; c.fillRect(0, 0, 560, 132); ecrire(c, "BOXE", 280, 72, 460, 112, f);
  c.fillStyle = "rgba(255,248,224,0.35)"; for (let k = 0; k < 14; k++) { const q = (k * PI) / 7; c.beginPath(); c.moveTo(280, 400); c.lineTo(280 + Math.cos(q) * 700, 400 + Math.sin(q) * 700); c.lineTo(280 + Math.cos(q + 0.2) * 700, 400 + Math.sin(q + 0.2) * 700); c.fill(); }
  c.fillStyle = a; c.fillRect(0, 0, 560, 132); ecrire(c, "BOXE", 280, 72, 460, 112, f);
  silhouette(c, 160, 440, 1.45, 1, "#7A4A30", "#B8262E", "#FBF6EA"); silhouette(c, 402, 440, 1.45, -1, ["#C89A74", "#5E3C2A", "#D8AA80", "#8A5838"][i % 4], a, e);
  c.fillStyle = e; c.fillRect(0, 610, 560, 170); ecrire(c, "CASSIUS CLAY", 280, 676, 500, 84, "#FBEFD0"); ecrire(c, "CE SOIR", 280, 742, 400, 40, f); user(c, 560, 780, 70 + i * 9, 0.8);
});
/** Tampon rouge, fond transparent. */
export const texTampon = (txt: string): THREE.CanvasTexture => texture(`ali-voy|tampon|${txt}`, 760, 260, (c) => {
  c.clearRect(0, 0, 760, 260); c.fillStyle = "rgba(250,240,214,0.94)"; rr(c, 14, 14, 732, 232, 26); c.fill(); c.strokeStyle = "#C41E26"; c.lineWidth = 20; rr(c, 26, 26, 708, 208, 20); c.stroke(); ecrire(c, txt, 380, 136, 640, 150, "#C41E26");
});
/** Page de carnet griffonnée : `n` lignes écrites sur 9. */
export const texCarnet = (n: number): THREE.CanvasTexture => texture(`ali-voy|carnet|${n}`, 600, 780, (c) => {
  c.fillStyle = "#CFC2A2"; c.fillRect(0, 0, 600, 780); c.strokeStyle = "#A2AEC0"; c.lineWidth = 3; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(24, 116 + i * 70); c.lineTo(576, 116 + i * 70); c.stroke(); }
  c.strokeStyle = "#2A2E44"; c.lineWidth = 6; c.lineJoin = "round";
  for (let i = 0; i < n; i++) { const y = 98 + i * 70, l = i % 3 === 2 ? 330 : 520; c.beginPath(); for (let x = 40; x < l; x += 9) { const k = al(x * 3 + i * 97); if (k > 0.88) { c.moveTo(x + 14, y); continue; } c.lineTo(x, y - 34 * k * (Math.sin(x * 0.37 + i) > 0 ? 1 : 0.4)); } c.stroke(); }
  user(c, 600, 780, 91, 0.4);
});
/** Une de journal générique : colonnes grises, photo en blocs. */
export const texJournal = (g = 0): THREE.CanvasTexture => texture(`ali-voy|journal|${g}`, 600, 780, (c) => {
  c.fillStyle = "#DDD8C8"; c.fillRect(0, 0, 600, 780); ecrire(c, "NOUVELLES DU JOUR", 300, 66, 500, 84, "#22242C"); c.fillStyle = "#22242C"; c.fillRect(30, 118, 540, 6);
  c.fillStyle = "#8A8E92"; c.fillRect(40, 150, 300, 230); silhouette(c, 190, 300, 0.95, 1, "#4A4E54", "#2A2C32", "#C8CCD0");
  c.fillStyle = "#6A6C70"; for (let i = 0; i < 17; i++) c.fillRect(370, 156 + i * 13.6, 190 * (0.7 + 0.3 * al(i + g)), 5); for (let k = 0; k < 3; k++) for (let i = 0; i < 22; i++) c.fillRect(40 + k * 180, 410 + i * 15, 160 * (0.7 + 0.3 * al(i * 3 + k + g)), 5);
});
/** Ombre portée géante : un champion, les deux poings levés. */
export const texOmbre = (): THREE.CanvasTexture => texture("ali-voy|ombre", 640, 900, (c) => {
  c.clearRect(0, 0, 640, 900); c.fillStyle = "rgba(14,10,20,1)"; c.shadowColor = "rgba(14,10,20,1)"; c.shadowBlur = 16;
  rr(c, 235, 210, 170, 170, 20); c.fill(); rr(c, 228, 190, 184, 60, 16); c.fill(); rr(c, 210, 386, 220, 250, 24); c.fill(); rr(c, 216, 610, 88, 290, 18); c.fill(); rr(c, 336, 610, 88, 290, 18); c.fill();
  for (const s of [-1, 1]) { c.save(); c.translate(320 + s * 122, 420); c.rotate(s * 0.3); rr(c, -44, -210, 88, 230, 22); c.fill(); c.restore(); c.save(); c.translate(320 + s * 186, 214); c.rotate(-s * 0.06); rr(c, -42, -170, 84, 180, 22); c.fill(); c.beginPath(); c.ellipse(0, -170, 60, 62, 0, 0, 7); c.fill(); c.restore(); }
});
/** Éclat d'impact : étoile à pointes, or et blanc, bord franc. */
export const texEclat = (): THREE.CanvasTexture => texture("ali-voy|eclat", 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512);
  for (const [r, q, n, coul] of [[250, 118, 14, "#F2A81E"], [196, 92, 14, "#FFD84A"], [120, 58, 14, "#FFF2C0"]] as Array<[number, number, number, string]>) { c.fillStyle = coul; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i * PI) / n, k = (i % 2 ? q : r) * (0.86 + 0.14 * al(i * 7 + r)); c.lineTo(256 + Math.cos(a) * k, 256 + Math.sin(a) * k); } c.fill(); }
});
/** Nappe à carreaux. */
export const texNappe = (): THREE.CanvasTexture => texture("ali-voy|nappe", 512, 512, (c) => { c.fillStyle = "#EFE6D2"; c.fillRect(0, 0, 512, 512); c.fillStyle = "rgba(184,54,46,0.55)"; for (let i = 0; i < 8; i++) { c.fillRect(i * 64, 0, 32, 512); c.fillRect(0, i * 64, 512, 32); } });
/** Écharpe de maire, en feutre. */
export const texEcharpe = (): THREE.CanvasTexture => texture("ali-voy|echarpe", 1024, 190, (c) => { c.fillStyle = "#F0B82E"; c.fillRect(0, 0, 1024, 190); c.fillStyle = "#2E6A9A"; c.fillRect(0, 0, 1024, 24); c.fillRect(0, 166, 1024, 24); ecrire(c, "LE MAIRE", 512, 98, 700, 120, "#1E2A4A"); });
