/** « Règle n°32 » (regle-vu) — textures peintes (canevas, aucune image externe, aucune marque, aucune application reconnaissable). */
import type * as THREE from "three";
import { ecrire, rr, texture, texHalo, texHaloChaud, texPanneau, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud, texPanneau };
const ENCRE = "#1B2755";
function bulle(c: Ctx, x: number, y: number, w: number, h: number, r: number, queue: number): void { rr(c, x, y, w, h, r); c.fill(); c.beginPath(); c.moveTo(x + w * 0.2, y + h - 6); c.lineTo(x + w * 0.16, y + h + queue); c.lineTo(x + w * 0.42, y + h - 6); c.closePath(); c.fill(); }
function vu(c: Ctx, x: number, y: number, r: number): void {
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = r * 0.09; c.strokeStyle = ENCRE; c.stroke();
  c.fillStyle = "#9A6230"; c.beginPath(); c.arc(x, y + r * 0.14, r * 0.5, 0, 7); c.fill(); c.fillStyle = "#17120F"; c.beginPath(); c.arc(x, y + r * 0.14, r * 0.32, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x + r * 0.14, y, r * 0.11, 0, 7); c.fill();
  c.fillStyle = "#24356F"; c.beginPath(); c.arc(x, y, r * 1.06, Math.PI * 1.13, Math.PI * 1.87); c.closePath(); c.fill();
}
/** Le panneau : « RÈGLE N°32 », une bulle de message avec un œil dedans, barrée ; dessous « RÉPONDS. » */
export const texRegle = (): THREE.CanvasTexture => texture("vu|regle32", 768, 1000, (c) => {
  c.fillStyle = "#FFF6E2"; c.fillRect(0, 0, 768, 1000); c.fillStyle = ENCRE; c.fillRect(0, 0, 768, 220); ecrire(c, "RÈGLE N°32", 384, 118, 668, 130, "#FFF6E2");
  c.fillStyle = "#6FA3F2"; bulle(c, 150, 284, 468, 356, 84, 74); vu(c, 384, 462, 140);
  c.strokeStyle = "#FFF6E2"; c.lineCap = "round"; c.lineWidth = 62; c.beginPath(); c.moveTo(168, 706); c.lineTo(606, 262); c.stroke(); c.strokeStyle = "#E0382E"; c.lineWidth = 36; c.beginPath(); c.moveTo(168, 706); c.lineTo(606, 262); c.stroke();
  ecrire(c, "RÉPONDS.", 384, 864, 660, 158, "#E0382E"); c.lineWidth = 22; c.strokeStyle = ENCRE; c.strokeRect(11, 11, 746, 978);
});
export const texRegle33 = (): THREE.CanvasTexture => texture("vu|regle33", 768, 1000, (c) => {
  c.fillStyle = "#FFF6E2"; c.fillRect(0, 0, 768, 1000); c.fillStyle = "#C8452F"; c.fillRect(0, 0, 768, 220); ecrire(c, "RÈGLE N°33", 384, 118, 668, 130, "#FFF6E2"); ecrire(c, "?", 384, 520, 500, 420, "#C8452F"); ecrire(c, "DEMAIN", 384, 868, 640, 150, ENCRE); c.lineWidth = 22; c.strokeStyle = "#C8452F"; c.strokeRect(11, 11, 746, 978);
});
export const texBouton = (): THREE.CanvasTexture => texture("vu|bouton", 1024, 300, (c) => { c.clearRect(0, 0, 1024, 300); c.fillStyle = "#E2352B"; rr(c, 6, 6, 1012, 288, 80); c.fill(); c.strokeStyle = "#FFF6E2"; c.lineWidth = 12; rr(c, 26, 26, 972, 248, 64); c.stroke(); ecrire(c, "JE M'ABONNE", 512, 158, 880, 150, "#FFFFFF"); });
/** Bulle de message (le brouillon du père) : ni logo ni application, juste du papier. */
export const texBulle = (txt: string, curseur: boolean): THREE.CanvasTexture => texture(`vu|bulle|${txt}|${curseur}`, 900, 420, (c) => { c.clearRect(0, 0, 900, 420); c.fillStyle = "#FFFFFF"; rr(c, 14, 14, 872, 300, 96); c.fill(); c.beginPath(); c.moveTo(170, 300); c.lineTo(120, 402); c.lineTo(330, 300); c.closePath(); c.fill(); if (txt) ecrire(c, txt, 450, 172, 780, 150, ENCRE); if (curseur) { c.font = "900 150px sans-serif"; c.fillStyle = "#E0673A"; c.fillRect(Math.min(846, 450 + (txt ? 0.5 * Math.min(780, txt.length * 84) : 0) + 14), 90, 12, 160); } });
/** Le père dans une petite fenêtre ronde (de loin) : 0 soleil, 1 pluie, 2 neige la nuit, 3 brouillard. */
export const texPapaRond = (m: number): THREE.CanvasTexture => texture(`vu|rond|${m}`, 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256); c.save(); c.beginPath(); c.arc(128, 128, 124, 0, 7); c.clip();
  const g = c.createLinearGradient(0, 0, 0, 256), C = [["#7FC4F2", "#FFE3A8"], ["#6E8098", "#A9B8C4"], ["#1A2656", "#4A5E9A"], ["#C8D0D2", "#EDE8DA"]][m % 4]; g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  c.fillStyle = m === 2 ? "#E8EEF8" : "#B89A74"; c.fillRect(0, 214, 256, 50); c.fillStyle = m === 2 ? "#2A3A70" : "#8A93A0"; c.fillRect(24, 60, 14, 160); c.fillRect(206, 40, 14, 180); c.fillRect(24, 92, 200, 10);
  c.fillStyle = "#4A5468"; rr(c, 62, 150, 132, 110, 26); c.fill(); c.fillStyle = "#FF7A1A"; rr(c, 72, 146, 112, 114, 20); c.fill(); c.fillStyle = "#F2F5F6"; c.fillRect(72, 206, 112, 14); c.fillRect(92, 148, 13, 60); c.fillRect(151, 148, 13, 60);
  c.fillStyle = "#BE8258"; rr(c, 84, 62, 88, 88, 14); c.fill(); c.fillStyle = "#2E2420"; if (m === 0 || m === 3) { rr(c, 80, 50, 96, 30, 10); c.fill(); } c.fillRect(84, 126, 88, 24); c.fillStyle = "#BE8258"; c.fillRect(106, 124, 44, 8);
  c.fillStyle = "#17120F"; c.fillRect(101, 94, 13, 16); c.fillRect(142, 94, 13, 16); c.strokeStyle = "#F6E4D4"; c.lineWidth = 6; c.beginPath(); c.arc(128, 122, 16, 0.25, 2.9); c.stroke();
  if (m === 1 || m === 2) { c.fillStyle = "#FFC72E"; c.beginPath(); c.arc(128, 68, 52, Math.PI, 0); c.fill(); c.fillRect(68, 64, 120, 11); } if (m === 2) { c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(128, 26, 34, 12, 0, 0, 7); c.fill(); rr(c, 58, 142, 40, 15, 8); c.fill(); rr(c, 158, 142, 40, 15, 8); c.fill(); for (let i = 0; i < 26; i++) { c.beginPath(); c.arc((i * 97) % 256, (i * 61) % 210, 4, 0, 7); c.fill(); } }
  if (m === 1) { c.strokeStyle = "#E4F0FF"; c.lineWidth = 3; for (let i = 0; i < 24; i++) { const x = (i * 83) % 256, y = (i * 47) % 200; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 30); c.stroke(); } }
  c.restore(); c.lineWidth = 9; c.strokeStyle = "#5E3A1C"; c.beginPath(); c.arc(128, 128, 122, 0, 7); c.stroke();
});
export const texVisagePapa = texPapaRond;
/** En-tête du calendrier : les jours de classe. */
export const texJours = (): THREE.CanvasTexture => texture("vu|jours", 1100, 210, (c) => { c.fillStyle = "#C8452F"; c.fillRect(0, 0, 1100, 210); ["LUN", "MAR", "MER", "JEU", "VEN"].forEach((j, i) => ecrire(c, j, 110 + i * 220, 112, 196, 92, "#FFF6E2")); });
export const texAffiche = (l: string[], fond: string, encre: string, ratio = 1.3): THREE.CanvasTexture => texPanneau({ lignes: l, fond, encre, bord: encre, ratio, neuf: true });
/** Petit écran d'accueil du père : un trait qui attend. */
export const texHorloge = (h: string): THREE.CanvasTexture => texture(`vu|h|${h}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#FFFDF4"; c.beginPath(); c.arc(128, 128, 122, 0, 7); c.fill(); c.lineWidth = 14; c.strokeStyle = "#22305F"; c.stroke(); c.lineCap = "round"; const [a, b] = h.split(":").map(Number), A = ((a % 12) + b / 60) * (Math.PI / 6) - Math.PI / 2, M = (b * Math.PI) / 30 - Math.PI / 2; for (let i = 0; i < 12; i++) { const w = (i * Math.PI) / 6; c.lineWidth = 7; c.beginPath(); c.moveTo(128 + Math.cos(w) * 96, 128 + Math.sin(w) * 96); c.lineTo(128 + Math.cos(w) * 108, 128 + Math.sin(w) * 108); c.stroke(); } c.lineWidth = 15; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(A) * 56, 128 + Math.sin(A) * 56); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(M) * 88, 128 + Math.sin(M) * 88); c.stroke(); });
