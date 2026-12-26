/** Humour-demain — textures (canevas, aucune image externe, aucune marque) : papier peint soleils et lunes, volet des jours, calendrier, ardoise, pancarte, dossier, plâtre signé. Texte MESURÉ. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texHalo, texHaloChaud, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud };
type Tx = THREE.CanvasTexture;
const PI = Math.PI;
const rond = (c: Ctx, x: number, y: number, r: number, q: string) => { c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); };
/** Papier peint : un soleil, une lune, un soleil, une lune (les jours qui passent). */
export const texPapier = (fond: string, soleil: string, lune: string, point: string): Tx => texture(`de-pap|${fond}`, 768, 768, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768); c.lineCap = "round";
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) {
    const x = 96 + i * 384 + (j % 2) * 192, y = 96 + j * 192;
    for (const X of [x - 768, x, x + 768]) {
      if (X < -100 || X > 868) continue;
      if ((i + j) % 2) { rond(c, X, y, 40, lune); rond(c, X + 19, y - 12, 34, fond); }
      else { c.strokeStyle = soleil; c.lineWidth = 11; for (let k = 0; k < 10; k++) { const a = (k * PI) / 5; c.beginPath(); c.moveTo(X + 42 * Math.cos(a), y + 42 * Math.sin(a)); c.lineTo(X + 60 * Math.cos(a), y + 60 * Math.sin(a)); c.stroke(); } rond(c, X, y, 30, soleil); }
      rond(c, X + 192 > 768 ? X - 576 : X + 192, y, 10, point);
    }
  }
});
/** Moitié haute (0) ou basse (1) d'une plaque du volet des jours. */
export const texJour = (s: string, moitie: 0 | 1): Tx => texture(`de-jour|${s}|${moitie}`, 1024, 150, (c) => {
  c.fillStyle = "#1B1E2C"; c.fillRect(0, 0, 1024, 150); const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, moitie ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.10)"); g.addColorStop(1, moitie ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.12)"); c.fillStyle = g; c.fillRect(0, 0, 1024, 150);
  ecrire(c, s, 512, moitie ? 4 : 154, 940, 226, "#FFE45A");
  c.fillStyle = "rgba(0,0,0,0.55)"; c.fillRect(0, moitie ? 0 : 146, 1024, 4);
});
/** Feuille du calendrier : bandeau rouge, gros mot. */
export const texPage = (mot: string): Tx => texture(`de-page|${mot}`, 640, 640, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 640, 640); c.fillStyle = "#E3202B"; c.fillRect(0, 0, 640, 150); for (const x of [170, 470]) rond(c, x, 74, 22, "#FFFDF4");
  ecrire(c, mot, 320, 372, 580, 230, "#23202E"); c.strokeStyle = "#D8D0BC"; c.lineWidth = 10; c.strokeRect(5, 5, 630, 630);
});
export const texArdoise = (l1: string, l2: string): Tx => texture(`de-ard|${l1}|${l2}`, 768, 860, (c) => {
  c.fillStyle = "#22403A"; c.fillRect(0, 0, 768, 860); for (let i = 0; i < 24; i++) { c.fillStyle = `rgba(255,255,255,${0.012 + 0.014 * (i % 3)})`; c.beginPath(); c.ellipse(120 + ((i * 173) % 560), 90 + ((i * 97) % 700), 130, 34, (i * 0.7) % 3, 0, 2 * PI); c.fill(); }
  ecrire(c, l1, 384, 190, 640, 170, "#FFFFFF", undefined, MAIN); c.strokeStyle = "#FFE45A"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(130, 300); c.quadraticCurveTo(384, 322, 640, 296); c.stroke();
  ecrire(c, l2, 384, 520, 660, 250, "#FFE45A", undefined, MAIN);
});
export const texPancarte = (): Tx => texture("de-pancarte", 1024, 660, (c) => { c.fillStyle = "#FFF8E6"; c.fillRect(0, 0, 1024, 660); user(c, 1024, 660, 5, 0.4); c.strokeStyle = "#E3202B"; c.lineWidth = 26; rr(c, 26, 26, 972, 608, 26); c.stroke(); ecrire(c, "ET MOI", 512, 206, 880, 260, "#23202E"); ecrire(c, "ALORS ?", 512, 454, 880, 260, "#E3202B"); });
export const texDossier = (): Tx => texture("de-dossier", 800, 1000, (c) => { c.fillStyle = "#3F8FE0"; c.fillRect(0, 0, 800, 1000); c.fillStyle = "#FFFFFF"; rr(c, 70, 200, 660, 300, 26); c.fill(); ecrire(c, "EXPOSÉ", 400, 356, 600, 190, "#1E2F78"); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 10; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(120, 640 + i * 80); c.lineTo(680, 640 + i * 80); c.stroke(); } });
/** La page de l'exposé : le titre, et rien d'autre. */
export const texVide = (): Tx => texture("de-vide", 700, 900, (c) => { c.fillStyle = "#FFFEF8"; c.fillRect(0, 0, 700, 900); ecrire(c, "EXPOSÉ :", 380, 110, 480, 130, "#2F55B4", undefined, MAIN); c.strokeStyle = "#BCD4EE"; c.lineWidth = 6; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(40, 240 + i * 82); c.lineTo(660, 240 + i * 82); c.stroke(); } c.strokeStyle = "#F08A8A"; c.beginPath(); c.moveTo(110, 0); c.lineTo(110, 900); c.stroke(); });
/** Le plâtre signé par toute la classe. */
export const texPlatre = (g = 0): Tx => texture(`de-platre|${g}`, 512, 512, (c) => {
  c.fillStyle = "#FBF8F0"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "rgba(150,150,170,0.25)"; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 60 + i * 80); c.lineTo(512, 90 + i * 80); c.stroke(); }
  const P: Array<[string, number, number, string, number]> = g ? [["LÉA", 150, 110, "#E3202B", -0.15], ["ZOÉ", 350, 200, "#1FA84C", 0.2], ["BRAVO", 240, 330, "#2F6FE0", -0.08], ["TOM", 380, 440, "#8B3FD0", 0.14]] : [["NOÉ", 140, 120, "#2F6FE0", 0.16], ["OUÏE", 350, 150, "#E3202B", -0.12], ["MAX", 170, 300, "#1FA84C", -0.2], ["INÈS", 350, 360, "#FF7A14", 0.1], ["6B", 160, 440, "#8B3FD0", 0]];
  for (const [s, x, y, q, a] of P) { c.save(); c.translate(x, y); c.rotate(a); ecrire(c, s, 0, 0, 210, 92, q, undefined, MAIN); c.restore(); }
});
/** Dessin encadré : un soleil, une lune, une maison. */
export const texDessin = (g: number): Tx => texture(`de-dessin|${g}`, 420, 520, (c) => {
  const F = ["#2E4A9A", "#FFE08A", "#F28AA8", "#8AD0F0"][g % 4]; c.fillStyle = F; c.fillRect(0, 0, 420, 520);
  if (g % 4 === 0) { rond(c, 210, 220, 110, "#FFE45A"); rond(c, 256, 186, 96, F); for (let i = 0; i < 7; i++) rond(c, 60 + ((i * 97) % 320), 60 + ((i * 61) % 400), 8, "#FFFFFF"); }
  if (g % 4 === 1) { rond(c, 210, 250, 90, "#FF7A14"); c.strokeStyle = "#FF7A14"; c.lineWidth = 18; for (let k = 0; k < 10; k++) { const a = (k * PI) / 5; c.beginPath(); c.moveTo(210 + 112 * Math.cos(a), 250 + 112 * Math.sin(a)); c.lineTo(210 + 156 * Math.cos(a), 250 + 156 * Math.sin(a)); c.stroke(); } }
  if (g % 4 === 2) { c.fillStyle = "#FFFFFF"; c.fillRect(110, 260, 200, 180); c.fillStyle = "#E3202B"; c.beginPath(); c.moveTo(80, 262); c.lineTo(210, 130); c.lineTo(340, 262); c.fill(); c.fillStyle = "#FFC81E"; c.fillRect(182, 330, 56, 110); }
  if (g % 4 === 3) { for (let i = 0; i < 5; i++) { c.strokeStyle = ["#E3202B", "#FF7A14", "#FFE45A", "#1FA84C", "#8B3FD0"][i]; c.lineWidth = 22; c.beginPath(); c.arc(210, 400, 200 - i * 24, PI, 2 * PI); c.stroke(); } }
});
export const texCadran = (): Tx => texture("de-cadran", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); rond(c, 256, 256, 252, "#FFF9EC"); c.strokeStyle = "#2A2440"; c.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; c.lineWidth = i % 3 ? 10 : 20; c.beginPath(); c.moveTo(256 + 200 * Math.cos(a), 256 + 200 * Math.sin(a)); c.lineTo(256 + (i % 3 ? 226 : 216) * Math.cos(a), 256 + (i % 3 ? 226 : 216) * Math.sin(a)); c.stroke(); } });
export const texTablette = (): Tx => texture("de-tablette", 256, 256, (c) => { c.fillStyle = "#5A2C16"; c.fillRect(0, 0, 256, 256); });
