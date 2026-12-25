/** Humour-on-y-va — textes et images dessinés au canevas (aucune image externe, aucune marque). */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texPanneau, texture, user } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;
type Tx = THREE.CanvasTexture;
export const texSigne = (lignes: string[], fond: string, encre: string, ratio = 0.4, bord = encre): Tx => texPanneau({ lignes, fond, encre, bord, ratio, neuf: true });
/** Papier peint : petits cintres et pois. */
export const texPapier = (fond: string, motif: string): Tx => texture(`oy-pap|${fond}|${motif}`, 768, 768, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768); c.strokeStyle = motif; c.fillStyle = motif; c.lineWidth = 9; c.lineCap = "round"; c.lineJoin = "round";
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 96 + i * 192 + (j % 2) * 96, y = 96 + j * 192; for (const X of [x, x - 768]) { c.beginPath(); c.moveTo(X, y - 14); c.lineTo(X - 44, y + 22); c.lineTo(X + 44, y + 22); c.closePath(); c.stroke(); c.beginPath(); c.arc(X + 7, y - 26, 12, PI * 0.9, PI * 2.4); c.stroke(); } c.beginPath(); c.arc((x + 96) % 768, y + 10, 9, 0, 2 * PI); c.fill(); }
});
/** LE mot : BON, en éclat de bande dessinée. */
export const texBon = (): Tx => texture("oy-bon", 1024, 560, (c) => {
  c.clearRect(0, 0, 1024, 560); c.beginPath(); for (let i = 0; i < 32; i++) { const a = (i / 32) * 2 * PI, r = i % 2 ? 0.74 : 1 - 0.1 * al(i); c[i ? "lineTo" : "moveTo"](512 + Math.cos(a) * 500 * r, 280 + Math.sin(a) * 270 * r); } c.closePath(); c.fillStyle = "#E8242E"; c.fill(); c.strokeStyle = "#14101C"; c.lineWidth = 16; c.lineJoin = "round"; c.stroke();
  ecrire(c, "BON.", 512, 290, 700, 270, "#FFFFFF", ["#14101C", 40]);
});
/** L'arrêt de bus du couloir. */
export const texArret = (): Tx => texture("oy-arret", 900, 640, (c) => {
  c.fillStyle = "#1C3F8E"; c.fillRect(0, 0, 900, 640); c.fillStyle = "#FFD23A"; c.fillRect(0, 0, 900, 236); ecrire(c, "ON Y VA", 450, 126, 800, 190, "#1C2A50");
  c.fillStyle = "#10182E"; rr(c, 40, 272, 820, 330, 26); c.fill(); ecrire(c, "3 H DE", 450, 362, 700, 150, "#FF8A2E"); ecrire(c, "RETARD", 450, 510, 740, 160, "#FF8A2E");
});
export const texCadran = (): Tx => texture("oy-cadran", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.fillStyle = "#FFFDF4"; c.beginPath(); c.arc(256, 256, 252, 0, 2 * PI); c.fill(); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; c.strokeStyle = "#1C2A50"; c.lineWidth = i % 3 ? 14 : 26; c.beginPath(); c.moveTo(256 + Math.sin(a) * 230, 256 - Math.cos(a) * 230); c.lineTo(256 + Math.sin(a) * 186, 256 - Math.cos(a) * 186); c.stroke(); } });
/** Le thermomètre du mur : on lit la température en mots. */
export const texThermo = (): Tx => texture("oy-thermo", 480, 900, (c) => {
  c.fillStyle = "#FFF8E8"; rr(c, 0, 0, 480, 900, 60); c.fill(); c.strokeStyle = "#B8452A"; c.lineWidth = 22; rr(c, 12, 12, 456, 876, 52); c.stroke();
  for (let i = 0; i < 15; i++) { c.strokeStyle = "#6A4A3A"; c.lineWidth = i % 5 ? 6 : 12; c.beginPath(); c.moveTo(178, 120 + i * 45); c.lineTo(i % 5 ? 206 : 224, 120 + i * 45); c.stroke(); }
  ecrire(c, "MANTEAU", 338, 130, 228, 66, "#D8242A"); ecrire(c, "CHAUD", 338, 355, 210, 66, "#E8772E"); ecrire(c, "TIÈDE", 338, 580, 200, 62, "#3A8AC8");
});
/** Les trois étapes. */
export const texEtapes = (): Tx => texture("oy-etapes", 800, 980, (c) => {
  c.fillStyle = "#1E57B8"; c.fillRect(0, 0, 800, 980); c.strokeStyle = "#FFFFFF"; c.lineWidth = 20; rr(c, 24, 24, 752, 932, 44); c.stroke(); ecrire(c, "« ON Y VA »", 400, 140, 660, 140, "#FFE03A"); c.fillStyle = "#FFFFFF"; c.fillRect(70, 232, 660, 12);
  for (let i = 0; i < 3; i++) { const y = 370 + i * 205; c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(170, y, 78, 0, 2 * PI); c.fill(); ecrire(c, String(i + 1), 170, y + 6, 110, 120, "#1E57B8"); ecrire(c, "BON.", 490, y + 4, 420, 170, "#FFFFFF"); }
});
/** L'entrée de la ville couloir. */
export const texVille = (): Tx => texture("oy-ville", 900, 460, (c) => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 900, 460); c.strokeStyle = "#D8242A"; c.lineWidth = 44; rr(c, 22, 22, 856, 416, 34); c.stroke(); ecrire(c, "LE COULOIR", 450, 168, 740, 160, "#1A1A22"); ecrire(c, "40 HABITANTS", 450, 326, 700, 104, "#1A1A22"); });
export const texTableau = (): Tx => texture("oy-tableau", 1100, 420, (c) => {
  c.fillStyle = "#1F4438"; c.fillRect(0, 0, 1100, 420); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,255,255,${0.012 + 0.03 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 1100, al(i * 5) * 420, 60 + 100 * al(i * 7), 10 + 14 * al(i * 9), al(i) * 3, 0, 2 * PI); c.fill(); } c.strokeStyle = "#B8854A"; c.lineWidth = 30; c.strokeRect(15, 15, 1070, 390);
  ecrire(c, "BON + BON + BON", 680, 138, 750, 112, "#FFFFFF", undefined, MAIN); ecrire(c, "= JAMAIS", 680, 288, 700, 150, "#FFE07A", undefined, MAIN);
});
/** La toise : on y lit toute une enfance passée à attendre. */
export const texToise = (): Tx => texture("oy-toise", 420, 1500, (c) => {
  c.fillStyle = "#FFF6DC"; c.fillRect(0, 0, 420, 1500); user(c, 420, 1500, 5, 0.5); c.strokeStyle = "#C8743A"; c.lineWidth = 18; c.strokeRect(9, 9, 402, 1482);
  for (let i = 0; i < 29; i++) { c.fillStyle = "#6A4A3A"; c.fillRect(18, 40 + i * 50, i % 5 ? 46 : 82, 7); }
  ([["BARBE", 110, "#D8242A"], ["BAC", 330, "#2E6AB8"], ["CM2", 660, "#2EA86A"], ["CE1", 980, "#E8772E"]] as const).forEach(([l, y, k]) => { c.fillStyle = k; c.fillRect(100, y + 46, 300, 12); ecrire(c, l, 252, y, 270, 96, k, undefined, MAIN); });
  ecrire(c, "J'ATTENDS", 220, 1330, 350, 90, "#3A2A22", undefined, MAIN);
});
/** Les jours comptés au feutre : des paquets de cinq, partout. */
export const texJours = (): Tx => texture("oy-jours", 900, 900, (c) => { c.clearRect(0, 0, 900, 900); c.strokeStyle = "#FFF4DE"; c.lineCap = "round"; c.lineWidth = 9; for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const x = 40 + i * 146, y = 40 + j * 124; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + k * 25, y + 4 * al(i + k)); c.lineTo(x + k * 25 + 5 * (al(j + k) - 0.5), y + 80); c.stroke(); } c.beginPath(); c.moveTo(x - 12, y + 64); c.lineTo(x + 88, y + 16); c.stroke(); } });
/** Le calendrier : HIER, entouré. */
export const texHier = (): Tx => texture("oy-hier", 820, 900, (c) => {
  c.fillStyle = "#FFFDF6"; c.fillRect(0, 0, 820, 900); c.fillStyle = "#D8242A"; c.fillRect(0, 0, 820, 190); for (let i = 0; i < 5; i++) { c.fillStyle = "#2A2430"; c.beginPath(); c.arc(130 + i * 140, 40, 20, 0, 2 * PI); c.fill(); } ecrire(c, "VUS :", 410, 122, 560, 110, "#FFFFFF");
  ecrire(c, "HIER", 410, 520, 620, 300, "#1A1A22"); c.strokeStyle = "#D8242A"; c.lineWidth = 34; c.lineCap = "round"; c.beginPath(); c.ellipse(410, 515, 360, 210, -0.06, 0.3, 2 * PI + 0.75); c.stroke(); ecrire(c, "(et avant-hier)", 410, 815, 640, 90, "#6A6A7A", undefined, MAIN);
});
/** Damier de la chemise de papa et des chaussons de tonton. */
export const texNuit = (): Tx => texture("oy-nuit", 512, 640, (c) => { const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#1A2350"); g.addColorStop(1, "#5A4A8A"); c.fillStyle = g; c.fillRect(0, 0, 512, 640); c.fillStyle = "#FFF6D8"; c.beginPath(); c.arc(370, 150, 58, 0, 2 * PI); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * al(i)})`; c.beginPath(); c.arc(al(i * 3) * 512, al(i * 5) * 420, 1.5 + 2 * al(i * 7), 0, 2 * PI); c.fill(); } });
export const texSourire = (): Tx => texture("oy-photo", 600, 440, (c) => { c.fillStyle = "#8AC8E8"; c.fillRect(0, 0, 600, 440); c.fillStyle = "#6AA85A"; c.fillRect(0, 300, 600, 140); for (const [x, k, p] of [[210, "#D8372E", "#D89C6C"], [390, "#3E7A52", "#E0A878"]] as const) { c.fillStyle = k; rr(c, x - 80, 270, 160, 170, 20); c.fill(); c.fillStyle = p; rr(c, x - 62, 130, 124, 130, 20); c.fill(); c.fillStyle = "#3E241A"; rr(c, x - 68, 106, 136, 44, 16); c.fill(); c.strokeStyle = "#2A1A1E"; c.lineWidth = 8; for (const s of [-28, 28]) { c.beginPath(); c.arc(x + s, 196, 12, PI * 1.1, PI * 1.9); c.stroke(); } c.fillStyle = "#7A1E2A"; c.beginPath(); c.arc(x, 214, 28, 0, PI); c.fill(); } });
void POLICE;
