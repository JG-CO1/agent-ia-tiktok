/** « Règle n°38 » (regle-cle) — les images dessinées : panneau de la règle, celui de demain, papier peint aux fusées bleues, dessin d'enfant, enseignes, petits « toc » et « clac ». Aucune marque. */
import type { CanvasTexture } from "three";
import { MAIN, ecrire, rr, texture, type Ctx } from "../atelier/toile";
import { PI, alea } from "../fleurs/poses";

const NUIT = "#1B2440", ROUGE = "#D3222F", CREME = "#FFF8E6";
const plaque = (c: Ctx, w: number, h: number, titre: string) => { c.fillStyle = CREME; c.fillRect(0, 0, w, h); c.strokeStyle = NUIT; c.lineWidth = 18; rr(c, 16, 16, w - 32, h - 32, 40); c.stroke(); c.fillStyle = NUIT; rr(c, 16, 16, w - 32, 204, 40); c.fill(); c.fillRect(16, 120, w - 32, 100); ecrire(c, titre, w / 2, 122, w * 0.88, 128, "#FFFFFF"); };
/** RÈGLE N°38 : une clé barrée au-dessus d'une poubelle ; dessous, « ELLE REVIENDRA ». */
export const texRegle = (): CanvasTexture => texture("cl-regle38", 768, 900, (c) => {
  plaque(c, 768, 900, "RÈGLE N°38"); const x = 384, y = 478, r = 212; c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill();
  // la poubelle
  c.fillStyle = "#5E7086"; c.strokeStyle = NUIT; c.lineWidth = 11; c.lineJoin = "round"; c.beginPath(); c.moveTo(x - 86, y + 44); c.lineTo(x + 86, y + 44); c.lineTo(x + 68, y + 158); c.lineTo(x - 68, y + 158); c.closePath(); c.fill(); c.stroke();
  for (const k of [-36, 0, 36]) { c.beginPath(); c.moveTo(x + k, y + 62); c.lineTo(x + k * 0.86, y + 142); c.stroke(); } rr(c, x - 100, y + 20, 200, 30, 10); c.fill(); c.stroke();
  // la clé, au-dessus
  c.save(); c.translate(x, y - 74); c.rotate(-0.5); c.fillStyle = "#F2A81E"; c.lineWidth = 11; c.beginPath(); c.arc(-74, 0, 50, 0, 2 * PI); c.fill(); c.stroke(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(-80, 0, 19, 0, 2 * PI); c.fill(); c.stroke(); c.fillStyle = "#F2A81E"; c.beginPath(); c.moveTo(-26, -15); c.lineTo(118, -15); c.lineTo(118, 48); c.lineTo(92, 48); c.lineTo(92, 15); c.lineTo(70, 15); c.lineTo(70, 40); c.lineTo(46, 40); c.lineTo(46, 15); c.lineTo(-26, 15); c.closePath(); c.fill(); c.stroke(); c.restore();
  c.strokeStyle = ROUGE; c.lineWidth = 42; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.stroke(); c.lineCap = "round"; c.lineWidth = 26; c.beginPath(); c.moveTo(x - r * 0.68, y + r * 0.68); c.lineTo(x + r * 0.68, y - r * 0.68); c.stroke();
  ecrire(c, "ELLE REVIENDRA", 384, 792, 680, 116, NUIT);
});
export const texDemain = (): CanvasTexture => texture("cl-regle39", 768, 900, (c) => { plaque(c, 768, 900, "RÈGLE N°39"); ecrire(c, "?", 384, 500, 500, 430, ROUGE); ecrire(c, "DEMAIN", 384, 792, 640, 120, NUIT); });
export const texEnseigne = (l: string, fond: string, encre: string, ratio = 0.2): CanvasTexture => texture(`cl-ens|${l}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => { const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = encre; c.lineWidth = 8; rr(c, 12, 12, 1000, h - 24, 18); c.stroke(); ecrire(c, l, 512, h / 2 + 4, 930, h * 0.66, encre); });
/** Texte manuscrit sur un carton. */
export const texCarton = (l: string): CanvasTexture => texture(`cl-carton|${l}`, 512, 200, (c) => { c.clearRect(0, 0, 512, 200); ecrire(c, l, 256, 104, 470, 130, "#3A2A20", undefined, MAIN, 700); });
/** Plaque émaillée : numéro, « WC »… */
export const texPlaque = (l: string, fond = "#1E56A8", encre = "#FFFFFF", w = 256, h = 160): CanvasTexture => texture(`cl-plaque|${l}|${fond}|${encre}|${w}`, w, h, (c) => { c.fillStyle = fond; c.fillRect(0, 0, w, h); c.strokeStyle = encre; c.lineWidth = 8; rr(c, 10, 10, w - 20, h - 20, 16); c.stroke(); ecrire(c, l, w / 2, h / 2 + 4, w * 0.8, h * 0.68, encre); });
/** Le cœur gravé au couteau, tout en bas de la porte : bois clair au fond de l'entaille, lèvre de peinture. */
export const texCoeur = (): CanvasTexture => texture("cl-coeur", 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256); const trace = () => { c.beginPath(); c.moveTo(130, 214); c.bezierCurveTo(70, 168, 34, 130, 40, 88); c.bezierCurveTo(46, 46, 104, 38, 128, 84); c.bezierCurveTo(150, 38, 212, 44, 218, 90); c.bezierCurveTo(222, 132, 182, 172, 130, 214); };
  c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = "#0F3F86"; c.lineWidth = 40; trace(); c.stroke(); c.strokeStyle = "#F0C88C"; c.lineWidth = 25; trace(); c.stroke(); c.strokeStyle = "#C28A4E"; c.lineWidth = 6; c.setLineDash([20, 9]); trace(); c.stroke(); c.setLineDash([]);
});
function fusee(c: Ctx, x: number, y: number, a: number, s: number, bleu: string, clair: string, feu = "#F28A2E"): void {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineJoin = "round";
  c.fillStyle = feu; c.beginPath(); c.moveTo(-20, 62); c.lineTo(0, 118); c.lineTo(20, 62); c.closePath(); c.fill(); c.fillStyle = "#FFD65A"; c.beginPath(); c.moveTo(-10, 62); c.lineTo(0, 94); c.lineTo(10, 62); c.closePath(); c.fill();
  c.fillStyle = clair; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 26, 14); c.lineTo(q * 58, 70); c.lineTo(q * 26, 58); c.closePath(); c.fill(); }
  c.fillStyle = bleu; c.beginPath(); c.moveTo(0, -92); c.bezierCurveTo(44, -44, 36, 30, 27, 64); c.lineTo(-27, 64); c.bezierCurveTo(-36, 30, -44, -44, 0, -92); c.fill();
  c.fillStyle = clair; c.beginPath(); c.moveTo(0, -92); c.bezierCurveTo(18, -72, 26, -58, 30, -42); c.lineTo(-30, -42); c.bezierCurveTo(-26, -58, -18, -72, 0, -92); c.fill();
  c.fillStyle = "#FFFDF2"; c.beginPath(); c.arc(0, -8, 17, 0, 2 * PI); c.fill(); c.fillStyle = "#8FD0F4"; c.beginPath(); c.arc(0, -8, 11, 0, 2 * PI); c.fill(); c.restore();
}
const etoile = (c: Ctx, x: number, y: number, r: number, k: string) => { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * PI) / 5 - PI / 2, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };
/** Papier peint : les fusées bleues (un carreau de 2,6 u, raccord dans les deux sens). */
export const texFusees = (): CanvasTexture => texture("cl-fusees", 1024, 1024, (c) => {
  c.fillStyle = "#FBE9BC"; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#F8E1AA" : "#FBE9BC"; c.fillRect(i * 128, 0, 128, 1024); }
  for (const [x, y, a] of [[256, 250, 0.42], [768, 330, -0.36], [250, 770, -0.3], [772, 830, 0.46]]) fusee(c, x, y, a, 1.52, "#1F62C8", "#5AA6F0");
  for (let i = 0; i < 20; i++) etoile(c, 60 + 904 * alea(i * 3 + 1), 50 + 924 * alea(i * 5 + 2), 13 + 10 * alea(i), i % 3 ? "#F2B03A" : "#6FB2EE");
});
/** Le dessin d'Elio : sa fusée, sa maison à porte bleue. */
export const texDessin = (): CanvasTexture => texture("cl-dessin", 512, 640, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 512, 640); fusee(c, 330, 210, 0.4, 1.6, "#2A6FD6", "#6FB2EE"); for (let i = 0; i < 7; i++) etoile(c, 50 + 410 * alea(i * 2 + 9), 40 + 260 * alea(i * 7 + 3), 15, "#F2B03A");
  c.lineWidth = 9; c.strokeStyle = "#B8402E"; c.fillStyle = "#F6B48E"; c.beginPath(); c.rect(90, 420, 200, 160); c.fill(); c.stroke(); c.fillStyle = "#D8503A"; c.beginPath(); c.moveTo(66, 424); c.lineTo(190, 322); c.lineTo(314, 424); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#1F78D8"; c.fillRect(160, 486, 62, 94); c.strokeStyle = "#3E9A4A"; c.lineWidth = 14; c.beginPath(); c.moveTo(30, 588); c.lineTo(480, 588); c.stroke(); ecrire(c, "ELIO", 400, 520, 150, 74, "#3A2A20", undefined, MAIN, 700);
});
/** « toc », « clac » : écrits à la main, fond transparent. */
export const texBruit = (l: string, encre = "#FFFFFF", bord = "#1B2440"): CanvasTexture => texture(`cl-bruit|${l}|${encre}`, 512, 256, (c) => { c.clearRect(0, 0, 512, 256); ecrire(c, l, 256, 132, 430, 170, encre, [bord, 26], MAIN, 900); });
/** Chiffre rouge de l'ascenseur. */
export const texEtage = (l: string): CanvasTexture => texture(`cl-etage|${l}`, 256, 160, (c) => { c.fillStyle = "#241414"; c.fillRect(0, 0, 256, 160); ecrire(c, l, 128, 86, 200, 130, "#FF5A3C"); });
/** Pictogramme des toilettes (dame et monsieur, dessin générique). */
export const texToilettes = (): CanvasTexture => texture("cl-wc", 256, 320, (c) => {
  c.fillStyle = "#2F8C98"; c.fillRect(0, 0, 256, 320); c.strokeStyle = "#FFFFFF"; c.lineWidth = 8; rr(c, 10, 10, 236, 300, 18); c.stroke(); c.fillStyle = "#FFFFFF";
  for (const [x, f] of [[82, 1], [176, 0]]) { c.beginPath(); c.arc(x, 62, 20, 0, 2 * PI); c.fill(); if (f) { c.beginPath(); c.moveTo(x - 12, 90); c.lineTo(x + 12, 90); c.lineTo(x + 36, 158); c.lineTo(x - 36, 158); c.closePath(); c.fill(); } else c.fillRect(x - 24, 90, 48, 68); c.fillRect(x - 18, 156, 14, 44); c.fillRect(x + 4, 156, 14, 44); } ecrire(c, "TOILETTES", 128, 254, 210, 60, "#FFFFFF");
});
