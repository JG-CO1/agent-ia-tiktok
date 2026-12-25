/** « Règle n°33 » (regle-numero) — textures peintes (canevas, aucune image externe, aucune marque, aucune application reconnaissable, aucun numéro lisible). */
import type * as THREE from "three";
import { ecrire, rr, texture, texHalo, texHaloChaud, texPanneau, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud };
const ENCRE = "#1B2755", CREME = "#FFF6E2", ROUGE = "#E0382E", P2 = Math.PI * 2;
const rond = (c: Ctx, x: number, y: number, r: number, f?: string) => { if (f) c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, P2); c.fill(); };
const boite = (c: Ctx, x: number, y: number, w: number, h: number, r: number, f: string) => { c.fillStyle = f; rr(c, x, y, w, h, r); c.fill(); };
const trait = (c: Ctx, P: number[][], l: number, s: string) => { c.strokeStyle = s; c.lineWidth = l; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
/** Une tête en blocs : 0 = Inès (cheveux noirs, barrette), 1 = Zoé (boucles blondes). `s` = taille. */
export function bobine(c: Ctx, x: number, y: number, s: number, q: 0 | 1, rire = true): void {
  if (q) { for (let i = 0; i < 12; i++) { const a = Math.PI * (0.92 + (i / 11) * 1.16); rond(c, x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.6 + s * 0.06, s * 0.25, i % 2 ? "#F2B632" : "#FFD25E"); } for (const w of [-1, 1]) for (let k = 0; k < 3; k++) rond(c, x + w * s * 0.64, y + s * (0.05 + 0.24 * k), s * 0.21, k % 2 ? "#FFD25E" : "#F2B632"); } else boite(c, x - s * 0.62, y - s * 0.66, s * 1.24, s * 1.1, s * 0.16, "#17151C");
  boite(c, x - s * 0.5, y - s * 0.46, s, s * 0.98, s * 0.14, q ? "#F6CDA8" : "#D39A70"); if (!q) { boite(c, x - s * 0.55, y - s * 0.6, s * 1.1, s * 0.24, s * 0.08, "#17151C"); boite(c, x + s * 0.18, y - s * 0.5, s * 0.3, s * 0.1, s * 0.04, "#FFD23A"); } else for (let i = 0; i < 4; i++) rond(c, x - s * 0.36 + i * s * 0.24, y - s * 0.46, s * 0.17, i % 2 ? "#F2B632" : "#FFD25E");
  c.fillStyle = "#17120F"; for (const w of [-1, 1]) { rr(c, x + w * s * 0.22 - s * 0.07, y - s * 0.12, s * 0.14, s * 0.2, s * 0.05); c.fill(); }
  c.strokeStyle = "#7A2A2A"; c.lineWidth = s * 0.07; c.lineCap = "round"; c.beginPath(); if (rire) { c.fillStyle = "#7A2A2A"; c.arc(x, y + s * 0.2, s * 0.17, 0, Math.PI); c.fill(); } else { c.moveTo(x - s * 0.12, y + s * 0.28); c.lineTo(x + s * 0.12, y + s * 0.28); c.stroke(); }
}
/** Un buste sous une tête. */
function buste(c: Ctx, x: number, y: number, s: number, q: 0 | 1): void { if (q) { boite(c, x - s * 0.62, y, s * 1.24, s * 1.3, s * 0.18, "#2FA866"); c.fillStyle = "#FFFFFF"; for (let i = 0; i < 3; i++) c.fillRect(x - s * 0.62, y + s * (0.26 + 0.34 * i), s * 1.24, s * 0.15); } else { boite(c, x - s * 0.62, y, s * 1.24, s * 1.3, s * 0.18, "#4A78B8"); c.fillStyle = "#F4F0E6"; c.fillRect(x - s * 0.13, y, s * 0.26, s * 1.3); rond(c, x + s * 0.36, y + s * 0.4, s * 0.13, "#FFD23A"); } }

// ------------------------------------------------------------------ Les souvenirs accrochés comme du linge
export const NB_IMAGES = 8;
const W = 240, HH = 280;
const SCENES: Array<(c: Ctx) => void> = [
  // le vélo à deux
  (c) => { c.fillStyle = "#9ED8F4"; c.fillRect(0, 0, W, HH); c.fillStyle = "#7CC25A"; c.fillRect(0, 214, W, 70); for (const x of [66, 176]) { c.strokeStyle = "#22222A"; c.lineWidth = 11; c.beginPath(); c.arc(x, 202, 37, 0, P2); c.stroke(); } trait(c, [[66, 202], [100, 148], [152, 148], [176, 202], [118, 202], [100, 148]], 10, ROUGE); trait(c, [[152, 148], [150, 126], [170, 122]], 9, "#22222A"); bobine(c, 84, 82, 46, 1); bobine(c, 146, 70, 46, 0); },
  // la soupe renversée
  (c) => { c.fillStyle = "#FFE9B4"; c.fillRect(0, 0, W, HH); c.fillStyle = "#B98046"; c.fillRect(0, 206, W, 74); c.fillStyle = "#E8662A"; c.beginPath(); c.ellipse(128, 224, 96, 22, 0, 0, P2); c.fill(); c.save(); c.translate(168, 168); c.rotate(0.9); c.fillStyle = "#4F8AD8"; c.beginPath(); c.arc(0, 0, 44, 0, Math.PI); c.fill(); c.restore(); for (let i = 0; i < 5; i++) rond(c, 60 + i * 26, 190 - (i % 2) * 22, 8, "#E8662A"); bobine(c, 92, 100, 72, 0); rond(c, 78, 76, 12, "#E8662A"); rond(c, 116, 92, 9, "#E8662A"); },
  // le déguisement raté (un fantôme trop grand)
  (c) => { c.fillStyle = "#4A3A7A"; c.fillRect(0, 0, W, HH); c.fillStyle = "#2A2150"; c.fillRect(0, 232, W, 50); c.fillStyle = "#F6F4FF"; c.beginPath(); c.moveTo(40, 246); c.quadraticCurveTo(52, 56, 116, 56); c.quadraticCurveTo(182, 56, 196, 246); for (let i = 0; i < 5; i++) c.quadraticCurveTo(181 - i * 31, 216, 165 - i * 31, 246); c.fill(); rond(c, 96, 118, 15, "#17120F"); rond(c, 142, 128, 19, "#17120F"); trait(c, [[88, 246], [84, 268]], 13, "#F6CDA8"); trait(c, [[146, 246], [150, 268]], 13, "#F6CDA8"); c.fillStyle = "#FF9A3A"; c.beginPath(); c.moveTo(150, 30); c.lineTo(178, 70); c.lineTo(126, 66); c.fill(); },
  // la glace tombée
  (c) => { c.fillStyle = "#FFD0DC"; c.fillRect(0, 0, W, HH); c.fillStyle = "#F2B870"; c.beginPath(); c.moveTo(72, 126); c.lineTo(168, 126); c.lineTo(120, 252); c.fill(); rond(c, 92, 104, 38, "#FFF6E2"); rond(c, 148, 104, 38, "#8A4A2A"); rond(c, 120, 66, 38, "#FF7F9C"); rond(c, 128, 28, 12, ROUGE); },
  // les deux têtes, la même grimace
  (c) => { c.fillStyle = "#FFD23A"; c.fillRect(0, 0, W, HH); buste(c, 76, 164, 70, 1); buste(c, 170, 164, 70, 0); bobine(c, 74, 120, 74, 1); bobine(c, 170, 116, 74, 0); },
  // la cabane sous la pluie
  (c) => { c.fillStyle = "#7FA6C8"; c.fillRect(0, 0, W, HH); c.fillStyle = "#5E9A46"; c.fillRect(0, 222, W, 60); c.fillStyle = "#E0503A"; c.beginPath(); c.moveTo(120, 66); c.lineTo(212, 228); c.lineTo(28, 228); c.fill(); c.fillStyle = "#3A2430"; c.beginPath(); c.moveTo(120, 128); c.lineTo(160, 228); c.lineTo(80, 228); c.fill(); for (let i = 0; i < 9; i++) trait(c, [[20 + i * 26, 20 + (i % 3) * 18], [14 + i * 26, 48 + (i % 3) * 18]], 5, "#E4F2FF"); for (const x of [106, 134]) rond(c, x, 188, 8, "#FFFFFF"); },
  // le gâteau d'anniversaire
  (c) => { c.fillStyle = "#B4E6D8"; c.fillRect(0, 0, W, HH); boite(c, 42, 150, 156, 84, 12, "#FFF3DC"); boite(c, 42, 150, 156, 26, 10, "#FF7F9C"); boite(c, 70, 104, 100, 50, 10, "#FFF3DC"); boite(c, 70, 104, 100, 18, 8, "#FF7F9C"); for (let i = 0; i < 4; i++) { trait(c, [[84 + i * 24, 102], [84 + i * 24, 72]], 7, ["#4F8AD8", "#FFD23A"][i % 2]); rond(c, 84 + i * 24, 60, 8, "#FF9A2A"); } },
  // le chat dans le cartable
  (c) => { c.fillStyle = "#F2E0C4"; c.fillRect(0, 0, W, HH); boite(c, 44, 142, 152, 116, 26, "#F7C531"); boite(c, 64, 188, 112, 54, 14, "#E0A81E"); c.fillStyle = "#E8893A"; for (const w of [-1, 1]) { c.beginPath(); c.moveTo(120 + w * 48, 98); c.lineTo(120 + w * 40, 34); c.lineTo(120 + w * 6, 72); c.fill(); } rond(c, 120, 106, 50, "#E8893A"); for (const w of [-1, 1]) rond(c, 120 + w * 19, 100, 8, "#17120F"); trait(c, [[112, 122], [120, 128], [128, 122]], 5, "#17120F"); },
];
export const texSouvenir = (k: number): THREE.CanvasTexture => texture(`num|sv|${k}`, W, HH, (c) => { SCENES[k % NB_IMAGES](c); c.strokeStyle = "#FFFDF6"; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, HH - 14); });

// ------------------------------------------------------------------ Le panneau : « RÈGLE N°33 », un doigt et une corbeille, barrés
function corbeille(c: Ctx, x: number, y: number, s: number, f: string, d: string): void { boite(c, x - s * 0.52, y - s * 0.62, s * 1.04, s * 0.15, s * 0.06, f); boite(c, x - s * 0.18, y - s * 0.78, s * 0.36, s * 0.2, s * 0.06, f); c.fillStyle = f; c.beginPath(); c.moveTo(x - s * 0.44, y - s * 0.4); c.lineTo(x + s * 0.44, y - s * 0.4); c.lineTo(x + s * 0.34, y + s * 0.66); c.lineTo(x - s * 0.34, y + s * 0.66); c.closePath(); c.fill(); for (const w of [-1, 0, 1]) trait(c, [[x + w * s * 0.2, y - s * 0.22], [x + w * s * 0.16, y + s * 0.48]], s * 0.07, d); }
/** Une main qui appuie : index au bord du poing, trois doigts repliés, pouce couché. */
function doigt(c: Ctx, x: number, y: number, s: number, f: string, o: string): void { c.save(); c.translate(x, y); c.rotate(0.62); c.lineWidth = s * 0.05; c.strokeStyle = o; const b = (a: number, e: number, w: number, h: number, r: number) => { c.fillStyle = f; rr(c, a * s, e * s, w * s, h * s, r * s); c.fill(); c.stroke(); }; b(-0.34, -0.1, 0.88, 0.62, 0.16); b(-0.34, -0.86, 0.27, 0.98, 0.13); for (let i = 0; i < 3; i++) b(-0.05 + i * 0.2, -0.2, 0.19, 0.42, 0.09); b(-0.46, 0.12, 0.6, 0.22, 0.1); b(-0.26, 0.54, 0.7, 0.3, 0.06); c.restore(); }
export const texRegle = (): THREE.CanvasTexture => texture("num|regle33", 768, 1000, (c) => {
  c.fillStyle = CREME; c.fillRect(0, 0, 768, 1000); c.fillStyle = ENCRE; c.fillRect(0, 0, 768, 230); ecrire(c, "RÈGLE N°33", 384, 124, 668, 130, CREME);
  corbeille(c, 270, 660, 270, "#4F7FC8", CREME); doigt(c, 520, 470, 250, "#F2B98C", ENCRE);
  c.lineCap = "round"; c.strokeStyle = CREME; c.lineWidth = 78; c.beginPath(); c.arc(384, 612, 306, 0, P2); c.stroke(); c.strokeStyle = ROUGE; c.lineWidth = 44; c.beginPath(); c.arc(384, 612, 312, 0, P2); c.stroke(); trait(c, [[174, 836], [596, 386]], 72, CREME); trait(c, [[170, 836], [600, 386]], 44, ROUGE);
  c.lineWidth = 22; c.strokeStyle = ENCRE; c.strokeRect(11, 11, 746, 978);
});
export const texRegle34 = (): THREE.CanvasTexture => texture("num|regle34", 768, 1000, (c) => { c.fillStyle = CREME; c.fillRect(0, 0, 768, 1000); c.fillStyle = "#C8452F"; c.fillRect(0, 0, 768, 230); ecrire(c, "RÈGLE N°34", 384, 124, 668, 130, CREME); ecrire(c, "?", 384, 540, 500, 430, "#C8452F"); ecrire(c, "DEMAIN", 384, 876, 640, 150, ENCRE); c.lineWidth = 22; c.strokeStyle = "#C8452F"; c.strokeRect(11, 11, 746, 978); });
export const texBouton = (): THREE.CanvasTexture => texture("num|bouton", 1024, 300, (c) => { c.clearRect(0, 0, 1024, 300); boite(c, 6, 6, 1012, 288, 80, "#E2352B"); c.strokeStyle = CREME; c.lineWidth = 12; rr(c, 26, 26, 972, 248, 64); c.stroke(); ecrire(c, "JE M'ABONNE", 512, 158, 880, 150, "#FFFFFF"); });
export const texAffiche = (l: string[], fond: string, encre: string, ratio = 1.3): THREE.CanvasTexture => texPanneau({ lignes: l, fond, encre, bord: encre, ratio, neuf: true });
/** Le menu de la cantine, à la craie. */
export const texMenu = (): THREE.CanvasTexture => texture("num|menu", 900, 520, (c) => { c.fillStyle = "#274A3E"; c.fillRect(0, 0, 900, 520); ecrire(c, "AU MENU", 450, 84, 760, 96, "#FFE08A"); trait(c, [[230, 146], [670, 146]], 7, "#FFE08A"); ecrire(c, "PURÉE", 450, 232, 760, 104, "#FFFDF4"); ecrire(c, "CRÈME CARAMEL", 450, 368, 800, 110, "#FFC46A"); c.lineWidth = 26; c.strokeStyle = "#A8743E"; c.strokeRect(13, 13, 874, 494); });
export const texHorloge = (h: string): THREE.CanvasTexture => texture(`num|h|${h}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); rond(c, 128, 128, 122, "#FFFDF4"); c.lineWidth = 14; c.strokeStyle = "#22305F"; c.stroke(); const [a, b] = h.split(":").map(Number), A = ((a % 12) + b / 60) * (Math.PI / 6) - Math.PI / 2, M = (b * Math.PI) / 30 - Math.PI / 2; for (let i = 0; i < 12; i++) { const w = (i * Math.PI) / 6; trait(c, [[128 + Math.cos(w) * 96, 128 + Math.sin(w) * 96], [128 + Math.cos(w) * 108, 128 + Math.sin(w) * 108]], 7, "#22305F"); } trait(c, [[128, 128], [128 + Math.cos(A) * 56, 128 + Math.sin(A) * 56]], 15, "#22305F"); trait(c, [[128, 128], [128 + Math.cos(M) * 88, 128 + Math.sin(M) * 88]], 9, "#22305F"); });
/** La fiche de Zoé : un dessin, cinq paires de points à la place des chiffres, un gros bouton. `e` = 0..4 : elle s'efface en miettes. `a` = bouton enfoncé. */
export const texFiche = (e: number, a: boolean): THREE.CanvasTexture => texture(`num|fiche|${e}|${a}`, 540, 960, (c) => {
  c.fillStyle = "#FFF3E0"; c.fillRect(0, 0, 540, 960); rond(c, 270, 270, 178, "#BFE6D4"); c.save(); c.beginPath(); c.arc(270, 270, 178, 0, P2); c.clip(); buste(c, 270, 368, 170, 1); bobine(c, 270, 262, 176, 1); c.restore();
  ecrire(c, "ZOÉ", 270, 520, 400, 116, ENCRE); for (let i = 0; i < 10; i++) rond(c, 78 + i * 36 + Math.floor(i / 2) * 15, 616, 12, "#8A93B0");
  boite(c, 48, a ? 722 : 712, 444, 156, 44, a ? "#A8241C" : ROUGE); if (!a) { c.fillStyle = "#A8241C"; rr(c, 48, 846, 444, 34, 17); c.fill(); boite(c, 48, 712, 444, 146, 44, ROUGE); } ecrire(c, "EFFACER", 270, a ? 804 : 788, 400, 84, "#FFFFFF");
  if (e) for (let y = 0; y < 17; y++) for (let x = 0; x < 14; x++) { const r = Math.sin(x * 91.7 + y * 37.3) * 43758.5; if (r - Math.floor(r) < e / 4) { c.fillStyle = "#FFF3E0"; c.fillRect(x * 39, 72 + y * 34, 40, 35); } }
});
/** Le dos des téléphones, ou un écran vu de loin. */
export const texEcranLoin = (): THREE.CanvasTexture => texture("num|loin", 180, 320, (c) => { c.fillStyle = "#FFF3E0"; c.fillRect(0, 0, 180, 320); bobine(c, 90, 96, 60, 1); boite(c, 20, 224, 140, 56, 16, ROUGE); });
/** La corbeille qui saute du téléphone (image 0) : comprise sans lire. */
export const texCorbeille = (): THREE.CanvasTexture => texture("num|corb", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); rond(c, 128, 128, 122, ROUGE); c.lineWidth = 10; c.strokeStyle = "#FFFFFF"; c.beginPath(); c.arc(128, 128, 112, 0, P2); c.stroke(); corbeille(c, 128, 138, 108, "#FFFFFF", ROUGE); });
/** La photo : Zoé à la plage… et un trou net en forme d'Inès (transparent : on voit la cour au travers). */
export const texPhotoTrou = (): THREE.CanvasTexture => texture("num|photo", 900, 660, (c) => {
  c.fillStyle = "#FFFDF6"; c.fillRect(0, 0, 900, 660); const g = c.createLinearGradient(0, 36, 0, 500); g.addColorStop(0, "#6FC4F2"); g.addColorStop(1, "#CDEEFF"); c.fillStyle = g; c.fillRect(36, 36, 828, 400); c.fillStyle = "#3E9AC8"; c.fillRect(36, 330, 828, 110); c.fillStyle = "#F6DC9A"; c.fillRect(36, 420, 828, 204); rond(c, 770, 120, 48, "#FFE27A");
  buste(c, 290, 372, 200, 1); bobine(c, 290, 260, 210, 1); boite(c, 40, 520, 150, 100, 12, "#E8662A"); trait(c, [[70, 520], [115, 470], [160, 520]], 10, "#B8461A");
  // le trou : tête, cheveux courts, buste, bras autour de la copine
  c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; rr(c, 470, 118, 260, 246, 40); c.fill(); rr(c, 476, 352, 248, 300, 40); c.fill(); rr(c, 690, 392, 88, 220, 36); c.fill(); rr(c, 424, 392, 90, 180, 36); c.fill(); c.globalCompositeOperation = "source-over";
  c.setLineDash([16, 14]); c.strokeStyle = "#8A93B0"; c.lineWidth = 7; rr(c, 462, 110, 276, 262, 44); c.stroke(); c.setLineDash([]);
});
/** Note de musique, pour la chanson. */
export const texNote = (k: number): THREE.CanvasTexture => texture(`num|note|${k}`, 128, 128, (c) => { c.clearRect(0, 0, 128, 128); const f = ["#FF7F9C", "#FFC33E", "#54D6C4"][k % 3]; c.save(); c.translate(48, 92); c.rotate(-0.35); c.fillStyle = f; c.beginPath(); c.ellipse(0, 0, 25, 18, 0, 0, P2); c.fill(); c.restore(); trait(c, [[70, 86], [70, 22], k % 2 ? [102, 40] : [96, 30]], 10, f); });
export const texBonMatin = (): THREE.CanvasTexture => texAffiche(["FIL", "FRAGILE"], "#FFD23A", ENCRE, 0.7);
