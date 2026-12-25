/** Humour-wifi — textes et images dessinés au canevas (aucune image externe, aucune marque, aucun vrai code). */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texPanneau, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;
type Tx = THREE.CanvasTexture;
export const texSigne = (lignes: string[], fond: string, encre: string, ratio = 0.4, bord = encre): Tx => texPanneau({ lignes, fond, encre, bord, ratio, neuf: true });
const rond = (c: Ctx, x: number, y: number, r: number, k: string) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); };
const fleur = (c: Ctx, x: number, y: number, r: number, k: string, k2: string, a0 = 0) => { for (let i = 0; i < 5; i++) { const a = a0 + (i * 2 * PI) / 5; rond(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.46, k); } rond(c, x, y, r * 0.34, k2); };
/** Papier peint de mamie : grosses fleurs, feuilles, pois. Se raccorde dans les deux sens. */
export const texPapier = (fond: string, m1: string, m2: string, coeur: string): Tx => texture(`wf-pap|${fond}|${m1}|${m2}`, 768, 768, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768);
  const poser = (x: number, y: number, r: number, f: (x: number, y: number) => void) => { for (const X of [x - 768, x, x + 768]) for (const Y of [y - 768, y, y + 768]) if (X > -r && X < 768 + r && Y > -r && Y < 768 + r) f(X, Y); };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const x = 192 + i * 384 + (j % 2) * 192, y = 96 + j * 192; poser(x, y, 90, (X, Y) => { c.strokeStyle = m2; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(X, Y + 30); c.quadraticCurveTo(X + 30, Y + 60, X + 8, Y + 92); c.stroke(); c.fillStyle = m2; c.beginPath(); c.ellipse(X + 40, Y + 62, 22, 10, -0.6, 0, 2 * PI); c.fill(); fleur(c, X, Y, 52, m1, coeur, i + j); }); poser(x + 192, y, 40, (X, Y) => { fleur(c, X, Y, 22, m2, coeur, j); }); }
});
/** Une ligne d'écriture : on voit que c'est écrit, on ne lit rien. */
function griffe(c: Ctx, x0: number, x1: number, y: number, g: number, h: number): void {
  let x = x0; c.beginPath(); for (let i = 0; x < x1; i++) { const w = 26 + 70 * al(g + i * 3); c.moveTo(x, y); for (let u = 0; u < w; u += 9) { const k = al(g * 3 + i * 17 + u), haut = k > 0.82 ? 1.9 : k < 0.12 ? -0.9 : 1; c.quadraticCurveTo(x + u + 2, y - h * 0.6 * haut, x + u + 5, y - h * 0.1); c.quadraticCurveTo(x + u + 7, y + h * 0.12, x + u + 9, y); } x += w + 17; } c.stroke();
}
const teteChien = (c: Ctx, x: number, y: number, r: number) => { c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * r * 1.05, y + r * 0.1, r * 0.32, r * 0.7, s * -0.25, 0, 2 * PI); c.stroke(); rond(c, x + s * r * 0.38, y - r * 0.15, r * 0.11, "#3A2A3E"); } c.beginPath(); c.ellipse(x, y + r * 0.32, r * 0.22, r * 0.15, 0, 0, 2 * PI); c.fillStyle = "#3A2A3E"; c.fill(); c.beginPath(); c.arc(x, y + r * 0.5, r * 0.28, 0.2, PI - 0.2); c.stroke(); };
/** Longueur d'une page du parchemin (u, pour une largeur de 1,3 u). */
export const PAGE = 4.8;
/** LE parchemin : trois pages à la file. Seuls les titres se lisent. */
export const texParche = (): Tx => texture("wf-parche", 512, 5670, (c) => {
  c.fillStyle = "#F6E7BE"; c.fillRect(0, 0, 512, 5670);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(150,105,40,${0.02 + 0.05 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 512, al(i * 5) * 5670, 14 + 60 * al(i * 7), 8 + 34 * al(i * 9), al(i) * 3, 0, 2 * PI); c.fill(); }
  for (const x of [0, 512]) { const g = c.createLinearGradient(x, 0, x ? 452 : 60, 0); g.addColorStop(0, "rgba(140,90,30,0.42)"); g.addColorStop(1, "rgba(140,90,30,0)"); c.fillStyle = g; c.fillRect(x ? 452 : 0, 0, 60, 5670); }
  for (let p = 0; p < 3; p++) {
    const y0 = p * 1890; c.fillStyle = "#D8372E"; rr(c, 60, y0 + 34, 392, 150, 26); c.fill(); ecrire(c, `PAGE ${p + 1}`, 256, y0 + 114, 340, 112, "#FFF6DC");
    if (!p) ecrire(c, "LE CODE", 256, y0 + 268, 420, 116, "#3A2A3E", undefined, MAIN);
    c.strokeStyle = "#3A2A3E"; c.lineWidth = 6; c.lineCap = "round"; c.lineJoin = "round"; const d = p ? 268 : 372;
    for (let i = 0; y0 + d + i * 66 < y0 + 1840; i++) { const y = y0 + d + i * 66, dessin = i % 9 === 5 || i % 9 === 6; c.strokeStyle = i % 7 === 3 ? "#B8322A" : "#3A2A3E"; c.lineWidth = 6; griffe(c, 52, dessin ? 300 : 440 - 90 * al(i * 7 + p), y, i * 13 + p * 97, 30); if (i % 9 === 5) { c.strokeStyle = "#3A2A3E"; teteChien(c, 390, y + 24, 44); } }
    c.setLineDash([22, 16]); c.strokeStyle = "rgba(90,60,30,0.5)"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y0 + 1884); c.lineTo(512, y0 + 1884); c.stroke(); c.setLineDash([]);
  }
});
/** Tranche du rouleau : une spirale. */
export const texSpirale = (): Tx => texture("wf-spirale", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); rond(c, 128, 128, 126, "#E8D4A0"); c.strokeStyle = "#A8834A"; c.lineWidth = 6; c.beginPath(); for (let a = 0; a < 11 * PI; a += 0.12) { const r = 8 + a * 3.35; c[a ? "lineTo" : "moveTo"](128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.stroke(); });
/** Dentelle ronde (napperon) ; `t` : morceau qui retombe, pointe en bas. */
export const texDentelle = (): Tx => texture("wf-dent", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.fillStyle = "#FFFDF6"; for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; rond(c, 256 + Math.cos(a) * 214, 256 + Math.sin(a) * 214, 40, "#FFFDF6"); } rond(c, 256, 256, 214, "#FFFDF6"); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI; rond(c, 256 + Math.cos(a) * 216, 256 + Math.sin(a) * 216, 15, "#000"); } for (const [r, n, q] of [[164, 16, 19], [112, 12, 16], [62, 8, 13]] as const) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 2 * PI; rond(c, 256 + Math.cos(a) * r, 256 + Math.sin(a) * r, q, "#000"); } c.globalCompositeOperation = "source-over"; });
export const texRetombe = (): Tx => texture("wf-ret", 512, 300, (c) => { c.clearRect(0, 0, 512, 300); c.fillStyle = "#FFFDF6"; c.beginPath(); c.moveTo(0, 0); c.lineTo(512, 0); for (let i = 0; i <= 8; i++) { const x = 512 - i * 64, y = i % 2 ? 285 : 235; c.lineTo(x, y); } c.closePath(); c.fill(); c.globalCompositeOperation = "destination-out"; for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) rond(c, 32 + i * 56 + (j % 2) * 28, 36 + j * 56, 13 - j, "#000"); c.globalCompositeOperation = "source-over"; });
export const texCadran = (): Tx => texture("wf-cadran", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); rond(c, 256, 256, 252, "#FFFDF4"); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; c.strokeStyle = "#4A2A3E"; c.lineWidth = i % 3 ? 14 : 28; c.beginPath(); c.moveTo(256 + Math.sin(a) * 230, 256 - Math.cos(a) * 230); c.lineTo(256 + Math.sin(a) * 184, 256 - Math.cos(a) * 184); c.stroke(); } });
/** L'écran du téléphone : la photo qui ne part pas (`n` : 0, 1, 2 points). */
export const texEnvoi = (n: number): Tx => texture(`wf-envoi|${n}`, 540, 960, (c) => {
  c.fillStyle = "#1B2340"; c.fillRect(0, 0, 540, 960); c.fillStyle = "#8AD0F0"; rr(c, 50, 90, 440, 470, 30); c.fill(); c.fillStyle = "#6AB85A"; c.fillRect(50, 420, 440, 140); rond(c, 270, 330, 105, "#DDA173"); c.fillStyle = "#2FBF55"; rr(c, 160, 205, 220, 74, 34); c.fill(); for (const s of [-1, 1]) rond(c, 270 + s * 40, 325, 13, "#2A1A1E"); c.strokeStyle = "#7A1E2A"; c.lineWidth = 12; c.beginPath(); c.arc(270, 350, 46, 0.2, PI - 0.2); c.stroke();
  c.strokeStyle = "#FFFFFF"; c.lineWidth = 12; c.beginPath(); c.arc(270, 325, 172, -PI / 2, -PI / 2 + 0.12); c.stroke(); ecrire(c, `ENVOI${".".repeat(1 + n)}`, 270, 660, 430, 104, "#FFFFFF"); c.fillStyle = "#3A4672"; rr(c, 60, 740, 420, 44, 22); c.fill(); ecrire(c, "0 %", 270, 868, 300, 120, "#FFE03A");
});
export const texEcranC = (g: number): Tx => texture(`wf-ec|${g}`, 270, 480, (c) => { c.fillStyle = "#16203E"; c.fillRect(0, 0, 270, 480); c.fillStyle = "#EAF2FF"; rr(c, 22, 60, 226, 96, 18); c.fill(); for (let i = 0; i < 7; i++) rond(c, 48 + i * 29, 108, 9, i < 3 + (g % 4) ? "#26366E" : "#B8C4DE"); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { c.fillStyle = "#5A74C0"; rr(c, 20 + i * 39, 220 + j * 58, 32, 44, 7); c.fill(); } });
export const texConnecte = (): Tx => texture("wf-conn", 540, 960, (c) => { c.fillStyle = "#1FA85A"; c.fillRect(0, 0, 540, 960); c.strokeStyle = "#FFFFFF"; c.lineCap = "round"; c.lineWidth = 46; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(270, 470, 90 + i * 95, PI * 1.25, PI * 1.75); c.stroke(); } rond(c, 270, 465, 38, "#FFFFFF"); ecrire(c, "CONNECTÉ !", 270, 680, 480, 130, "#FFFFFF"); });
/** 1 %. */
export const texBatterie = (): Tx => texture("wf-bat", 540, 960, (c) => { c.fillStyle = "#14101E"; c.fillRect(0, 0, 540, 960); c.strokeStyle = "#FFFFFF"; c.lineWidth = 22; rr(c, 110, 190, 320, 520, 46); c.stroke(); c.fillStyle = "#FFFFFF"; rr(c, 200, 140, 140, 50, 16); c.fill(); c.fillStyle = "#FF3A34"; rr(c, 136, 640, 268, 44, 14); c.fill(); ecrire(c, "1 %", 270, 440, 280, 230, "#FF5A4A"); ecrire(c, "BATTERIE", 270, 820, 430, 110, "#FFFFFF"); });
/** La plaque du tracteur : il manque un chiffre. */
export const texPlaque = (): Tx => texture("wf-plaque", 900, 400, (c) => { c.fillStyle = "#E8DCC0"; c.fillRect(0, 0, 900, 400); user(c, 900, 400, 9, 1.4); c.strokeStyle = "#8A4A22"; c.lineWidth = 26; rr(c, 20, 20, 860, 360, 30); c.stroke(); ecrire(c, "N° 4", 270, 210, 380, 250, "#3A2A22"); c.setLineDash([26, 20]); c.strokeStyle = "#B8542E"; c.lineWidth = 14; rr(c, 480, 90, 150, 220, 20); c.stroke(); c.setLineDash([]); ecrire(c, "?", 555, 212, 120, 170, "#B8542E"); ecrire(c, "7", 740, 210, 150, 250, "#3A2A22"); });
/** Une touche du clavier. */
export const texLettre = (l: string, c1 = "#FFF6E0"): Tx => texture(`wf-let|${l}|${c1}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); ecrire(c, l, 128, 136, 210, 190, c1); });
/** Façade de touche : des fenêtres allumées. */
export const texFenetres = (g: number, fond: string): Tx => texture(`wf-fen|${g}|${fond}`, 384, 1024, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 384, 1024); for (let j = 0; j < 12; j++) for (let i = 0; i < 4; i++) { const k = al(g * 31 + j * 7 + i * 3); c.fillStyle = k > 0.48 ? (k > 0.8 ? "#FFE9A8" : "#FFC760") : "#26305E"; rr(c, 36 + i * 84, 40 + j * 82, 56, 52, 8); c.fill(); } });
/** Le panneau de la ville : elle est introuvable depuis toujours. */
export const texAvis = (): Tx => texture("wf-avis", 700, 900, (c) => { c.fillStyle = "#FFF6DC"; c.fillRect(0, 0, 700, 900); user(c, 700, 900, 3, 0.7); ecrire(c, "PERDU", 350, 130, 600, 190, "#D8242A"); c.fillStyle = "#26366E"; rr(c, 90, 260, 520, 330, 40); c.fill(); c.fillStyle = "#FFFFFF"; rr(c, 200, 490, 300, 42, 12); c.fill(); ecrire(c, "TIRET", 350, 690, 560, 150, "#26366E"); ecrire(c, "DU BAS", 350, 820, 560, 130, "#26366E"); });
export const texNuit = (): Tx => texture("wf-nuit", 512, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#10183E"); g.addColorStop(1, "#3E3A7E"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); rond(c, 400, 96, 44, "#FFF6D8"); for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * al(i)})`; c.beginPath(); c.arc(al(i * 3) * 512, al(i * 5) * 380, 1.5 + 2 * al(i * 7), 0, 2 * PI); c.fill(); } c.fillStyle = "#0E1430"; c.beginPath(); c.moveTo(0, 512); c.lineTo(0, 440); for (let i = 0; i <= 8; i++) c.lineTo(i * 64, 440 - 40 * al(i * 11)); c.lineTo(512, 512); c.fill(); });
/** Cahier ouvert, page griffonnée. */
export const texCahier = (g = 0): Tx => texture(`wf-cah|${g}`, 400, 520, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 400, 520); c.strokeStyle = "#3A4A8E"; c.lineWidth = 5; c.lineCap = "round"; for (let i = 0; i < 8; i++) griffe(c, 40, 340 - 80 * al(i + g), 74 + i * 56, i * 7 + g * 31, 24); });
void POLICE;
