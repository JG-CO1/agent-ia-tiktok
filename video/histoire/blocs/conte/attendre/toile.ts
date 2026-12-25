/** « Règle n°34 » (regle-attendre) — ce qui est peint : le panneau, le cadran, le ballon, la plaque-bouton, le journal, les enseignes. */
import type * as THREE from "three";
import { ecrire, rr, texPanneau, texture, type Ctx } from "../atelier/toile";

const CREME = "#FFF6E2", ENCRE = "#1B2755", ROUGE = "#E0382E", P2 = Math.PI * 2;
const boite = (c: Ctx, x: number, y: number, w: number, h: number, r: number, f: string): void => { c.fillStyle = f; rr(c, x, y, w, h, r); c.fill(); };
const trait = (c: Ctx, p: Array<[number, number]>, l: number, f: string): void => { c.strokeStyle = f; c.lineWidth = l; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };

// ------------------------------------------------------------------ Le panneau : « RÈGLE N°34 », une silhouette seule sur un banc, barrée ; « JAMAIS TOUT SEUL »
function seul(c: Ctx, x: number, y: number, s: number, f: string): void {
  c.fillStyle = f; c.beginPath(); c.arc(x, y - 0.62 * s, 0.17 * s, 0, P2); c.fill(); // tête
  boite(c, x - 0.17 * s, y - 0.42 * s, 0.34 * s, 0.5 * s, 0.09 * s, f); // buste
  trait(c, [[x - 0.1 * s, y + 0.02 * s], [x - 0.12 * s, y + 0.1 * s], [x - 0.12 * s, y + 0.5 * s]], 0.13 * s, f); trait(c, [[x + 0.1 * s, y + 0.02 * s], [x + 0.12 * s, y + 0.1 * s], [x + 0.12 * s, y + 0.5 * s]], 0.13 * s, f);
  trait(c, [[x - 0.2 * s, y - 0.34 * s], [x - 0.24 * s, y - 0.02 * s]], 0.1 * s, f); trait(c, [[x + 0.2 * s, y - 0.34 * s], [x + 0.24 * s, y - 0.02 * s]], 0.1 * s, f);
  for (const dx of [-0.82, 0.82]) boite(c, x + dx * s - 0.05 * s, y - 0.2 * s, 0.1 * s, 0.74 * s, 0.03 * s, "#8A5428");
  boite(c, x - 0.95 * s, y + 0.1 * s, 1.9 * s, 0.1 * s, 0.04 * s, "#B8783A");
}
const cadre = (c: Ctx, f: string): void => { c.lineWidth = 22; c.strokeStyle = f; c.strokeRect(11, 11, 746, 978); };
export const texRegle = (): THREE.CanvasTexture => texture("att|regle34", 768, 1000, (c) => {
  c.fillStyle = CREME; c.fillRect(0, 0, 768, 1000); c.fillStyle = ENCRE; c.fillRect(0, 0, 768, 210); ecrire(c, "RÈGLE N°34", 384, 114, 668, 130, CREME);
  seul(c, 384, 520, 258, ENCRE);
  c.lineCap = "round"; c.strokeStyle = CREME; c.lineWidth = 60; c.beginPath(); c.arc(384, 516, 258, 0, P2); c.stroke(); c.strokeStyle = ROUGE; c.lineWidth = 40; c.beginPath(); c.arc(384, 516, 262, 0, P2); c.stroke();
  trait(c, [[206, 702], [562, 330]], 58, CREME); trait(c, [[202, 702], [566, 330]], 38, ROUGE);
  ecrire(c, "JAMAIS TOUT SEUL", 384, 890, 664, 112, ENCRE); cadre(c, ENCRE);
});
export const texRegle35 = (): THREE.CanvasTexture => texture("att|regle35", 768, 1000, (c) => { c.fillStyle = CREME; c.fillRect(0, 0, 768, 1000); c.fillStyle = "#2F7F78"; c.fillRect(0, 0, 768, 230); ecrire(c, "RÈGLE N°35", 384, 124, 668, 130, CREME); ecrire(c, "?", 384, 540, 500, 430, "#2F7F78"); ecrire(c, "DEMAIN", 384, 876, 640, 150, ENCRE); cadre(c, "#2F7F78"); });

// ------------------------------------------------------------------ L'horloge et la montre
export const texCadran = (nuit = false): THREE.CanvasTexture => texture(`att|cadran${nuit ? 1 : 0}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.fillStyle = nuit ? "#FFE9B4" : "#FFFBEE"; c.beginPath(); c.arc(256, 256, 252, 0, P2); c.fill(); c.strokeStyle = "#5A3A1E"; c.lineWidth = 12; c.beginPath(); c.arc(256, 256, 238, 0, P2); c.stroke();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * P2, g = i % 5 === 0; trait(c, [[256 + Math.sin(a) * 226, 256 - Math.cos(a) * 226], [256 + Math.sin(a) * (g ? 200 : 214), 256 - Math.cos(a) * (g ? 200 : 214)]], g ? 11 : 4, "#2A2230"); }
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * P2; ecrire(c, String(i), 256 + Math.sin(a) * 164, 260 - Math.cos(a) * 164, 80, i % 3 ? 50 : 72, "#2A2230"); }
});
export const texMontre = (): THREE.CanvasTexture => texture("att|montre", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#FFF8E4"; c.beginPath(); c.arc(128, 128, 126, 0, P2); c.fill(); for (let i = 0; i < 12; i++) { const a = (i / 12) * P2; trait(c, [[128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112], [128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90]], i % 3 ? 7 : 13, "#2A2230"); } });

// ------------------------------------------------------------------ Le ballon, les étoiles, la plaque
export const texAmis = (): THREE.CanvasTexture => texture("att|amis", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(256, 256, 250, 0, P2); c.fill(); ecrire(c, "MALO", 256, 140, 330, 120, "#1B2755"); ecrire(c, "+", 256, 254, 120, 120, ROUGE); ecrire(c, "THÉO", 256, 372, 330, 120, "#1B2755"); });
export const texEtoile = (f = "#FFE07A"): THREE.CanvasTexture => texture(`att|etoile${f}`, 128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * P2 - P2 / 4, r = i % 2 ? 27 : 60; c.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } c.closePath(); c.fill(); });
/** Petite plaque de bronze gravée ; `on` : elle s'allume. */
export const texBouton = (on: boolean): THREE.CanvasTexture => texture(`att|bouton${on ? 1 : 0}`, 1024, 340, (c) => {
  c.clearRect(0, 0, 1024, 340); boite(c, 4, 4, 1016, 332, 46, "#6A3E1C"); boite(c, 16, 16, 992, 308, 38, on ? "#FFC24A" : "#B8783A"); c.strokeStyle = on ? "#FFF2C0" : "#E0AC62"; c.lineWidth = 9; rr(c, 36, 36, 952, 268, 26); c.stroke();
  for (const [x, y] of [[66, 66], [958, 66], [66, 274], [958, 274]] as Array<[number, number]>) { c.fillStyle = "#7A4A22"; c.beginPath(); c.arc(x, y, 17, 0, P2); c.fill(); trait(c, [[x - 9, y - 6], [x + 9, y + 6]], 5, "#E8C080"); }
  ecrire(c, "JE M'ABONNE", 512, 178, 800, 150, on ? "#7A1E12" : "#FFF0CC");
});
export const texJournal = (): THREE.CanvasTexture => texture("att|journal", 640, 460, (c) => { c.fillStyle = "#F4EFE2"; c.fillRect(0, 0, 640, 460); ecrire(c, "LE MATIN D'ICI", 320, 52, 560, 70, "#2A2A34"); trait(c, [[30, 96], [610, 96]], 5, "#2A2A34"); boite(c, 40, 120, 250, 170, 4, "#B8A07A"); ecrire(c, "IL A BOUGÉ", 460, 160, 280, 56, "#2A2A34"); for (let i = 0; i < 9; i++) trait(c, [[330, 214 + i * 24], [600 - (i % 3) * 30, 214 + i * 24]], 7, "#9A9484"); for (let i = 0; i < 5; i++) trait(c, [[40, 320 + i * 24], [290 - (i % 2) * 40, 320 + i * 24]], 7, "#9A9484"); c.strokeStyle = "#CFC8B4"; c.lineWidth = 6; c.beginPath(); c.moveTo(320, 100); c.lineTo(320, 460); c.stroke(); });
export const texEnseigne = (l: string[], fond: string, encre: string, ratio = 0.26): THREE.CanvasTexture => texPanneau({ lignes: l, fond, encre, bord: encre, ratio, neuf: true });
