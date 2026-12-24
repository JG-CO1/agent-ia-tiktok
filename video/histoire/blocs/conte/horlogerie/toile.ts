/** « J'ai vendu mon dimanche » (horlogerie-heures) — enseignes, étiquettes, tapis, fenêtre : tout est dessiné au canevas (aucune image externe, aucune marque). */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";
const PI = Math.PI, al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SERIF = `Georgia, "DejaVu Serif", "Liberation Serif", ${POLICE}`;

/** Bois peint et lettres d'or. */
export const texEnseigne = (): THREE.CanvasTexture => texture("ho-enseigne", 1536, 560, (c) => {
  c.fillStyle = "#17352F"; c.fillRect(0, 0, 1536, 560); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.01 + 0.02 * al(i)})`; c.fillRect(0, al(i * 3) * 560, 1536, 2 + 5 * al(i * 5)); }
  c.strokeStyle = "#E9BC5C"; c.lineWidth = 16; rr(c, 26, 26, 1484, 508, 40); c.stroke(); c.lineWidth = 5; rr(c, 50, 50, 1436, 460, 28); c.stroke();
  ecrire(c, "ICI, ON ACHÈTE", 768, 186, 1300, 190, "#FFE7AE", ["#0A1A17", 14], SERIF); ecrire(c, "VOS HEURES", 768, 388, 1300, 200, "#FFD166", ["#0A1A17", 14], SERIF);
});
/** La plaque émaillée du comptoir. */
export const texEnnui = (): THREE.CanvasTexture => texture("ho-ennui", 1024, 420, (c) => {
  c.fillStyle = "#F7F0DC"; c.fillRect(0, 0, 1024, 420); c.strokeStyle = "#1E3A5C"; c.lineWidth = 22; rr(c, 22, 22, 980, 376, 46); c.stroke(); c.lineWidth = 5; rr(c, 48, 48, 928, 324, 34); c.stroke();
  ecrire(c, "ENNUI : 10 €", 512, 218, 850, 230, "#1E3A5C", undefined, SERIF);
});
/** Étiquette de bocal : un jour, une heure. */
export const texEtiquette = (a: string, b = "", encre = "#5A2E12"): THREE.CanvasTexture => texture(`ho-etq|${a}|${b}|${encre}`, 640, 440, (c) => {
  c.fillStyle = "#FBF1D6"; c.fillRect(0, 0, 640, 440); user(c, 640, 440, a.length * 5 + b.length, 0.5); c.strokeStyle = encre; c.lineWidth = 12; rr(c, 16, 16, 608, 408, 24); c.stroke();
  if (b) { ecrire(c, a, 320, 140, 560, 150, encre, undefined, SERIF); ecrire(c, b, 320, 300, 540, 190, encre, undefined, SERIF); } else ecrire(c, a, 320, 226, 560, 200, encre, undefined, SERIF);
});
/** Petite plaque de laiton gravée. */
export const texPlaque = (s: string): THREE.CanvasTexture => texture(`ho-plq|${s}`, 640, 180, (c) => { const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, "#F2CE7A"); g.addColorStop(0.5, "#D9A544"); g.addColorStop(1, "#B27F2C"); c.fillStyle = g; c.fillRect(0, 0, 640, 180); c.strokeStyle = "#6E4816"; c.lineWidth = 9; c.strokeRect(12, 12, 616, 156); ecrire(c, s, 320, 95, 560, 130, "#4A2C0A", undefined, SERIF); });
/** Le grand cadran, et le cadran de la montre de lumière. */
export const texCadran = (lum = false): THREE.CanvasTexture => texture(`ho-cadran|${lum}`, 768, 768, (c) => {
  c.clearRect(0, 0, 768, 768); const g = c.createRadialGradient(384, 340, 40, 384, 384, 380); if (lum) { g.addColorStop(0, "#FFF9E2"); g.addColorStop(0.75, "#FFE3A0"); g.addColorStop(1, "#FFC45C"); } else { g.addColorStop(0, "#FFF8E4"); g.addColorStop(1, "#E9D5A4"); }
  c.fillStyle = g; c.beginPath(); c.arc(384, 384, 378, 0, 2 * PI); c.fill(); c.strokeStyle = lum ? "#C97F1E" : "#3A2614"; c.lineWidth = 12; c.beginPath(); c.arc(384, 384, 352, 0, 2 * PI); c.stroke();
  for (let i = 0; i < 60; i++) { const a = (i * PI) / 30, gros = i % 5 === 0; c.lineWidth = gros ? 16 : 5; c.beginPath(); c.moveTo(384 + 340 * Math.sin(a), 384 - 340 * Math.cos(a)); c.lineTo(384 + (gros ? 296 : 322) * Math.sin(a), 384 - (gros ? 296 : 322) * Math.cos(a)); c.stroke(); }
  const R = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"]; R.forEach((s, i) => { const a = (i * PI) / 6; ecrire(c, s, 384 + 242 * Math.sin(a), 384 - 242 * Math.cos(a), 110, 74, lum ? "#B06A14" : "#3A2614", undefined, SERIF); });
});
/** Tapis-circuit : routes, passages piétons, maisons, mare. */
export const texTapis = (): THREE.CanvasTexture => texture("ho-tapis", 1024, 768, (c) => {
  c.fillStyle = "#5FAE5A"; c.fillRect(0, 0, 1024, 768); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(10,60,20,0.07)"; c.fillRect(al(i * 3) * 1024, al(i * 5) * 768, 26, 5); }
  const route = (f: (c: Ctx) => void) => { c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#E9E4D2"; c.lineWidth = 134; f(c); c.strokeStyle = "#555B66"; c.lineWidth = 116; f(c); c.strokeStyle = "#FFE27A"; c.lineWidth = 7; c.setLineDash([34, 30]); f(c); c.setLineDash([]); };
  route((q) => { q.beginPath(); rr(q, 130, 130, 764, 508, 150); q.stroke(); }); route((q) => { q.beginPath(); q.moveTo(512, 130); q.lineTo(512, 638); q.stroke(); });
  for (const [x, y] of [[512, 214], [512, 556]]) for (let i = -3; i < 4; i++) { c.fillStyle = "#F4F0E2"; c.fillRect(x + i * 16 - 6, y - 26, 10, 52); }
  for (const [x, y, k] of [[300, 300, "#E8604C"], [392, 470, "#F2B23C"], [640, 300, "#6C8BE0"], [745, 474, "#C96AB8"]] as Array<[number, number, string]>) { c.fillStyle = "#F6EBD0"; c.fillRect(x - 42, y - 30, 84, 66); c.fillStyle = k; c.beginPath(); c.moveTo(x - 56, y - 28); c.lineTo(x, y - 80); c.lineTo(x + 56, y - 28); c.fill(); c.fillStyle = "#6A4A32"; c.fillRect(x - 12, y, 24, 36); }
  c.fillStyle = "#6CC4E8"; c.beginPath(); c.ellipse(292, 452, 58, 38, 0, 0, 2 * PI); c.fill(); for (const [x, y] of [[640, 440], [716, 360], [382, 330], [70, 70], [956, 70], [70, 700], [956, 700]]) { c.fillStyle = "#2F7E3C"; c.beginPath(); c.arc(x, y, 28, 0, 2 * PI); c.fill(); c.fillStyle = "#4B9E50"; c.beginPath(); c.arc(x - 7, y - 8, 17, 0, 2 * PI); c.fill(); }
});
/** Les toits sous la pluie, par la fenêtre : 0 gris, 1 or, 2 soir. */
export const texToits = (n: 0 | 1 | 2): THREE.CanvasTexture => texture(`ho-toits|${n}`, 640, 640, (c) => {
  const C = [["#8E9DB0", "#B4BFCB", "#5E6B7E", "#4C586A", "#C9D2DB"], ["#F0B45A", "#FFE2A0", "#A8683A", "#8C5230", "#FFF0C0"], ["#1B2A62", "#5C5AA0", "#1C2550", "#141B3E", "#FFD27A"]][n], g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, C[0]); g.addColorStop(0.75, C[1]); c.fillStyle = g; c.fillRect(0, 0, 640, 640);
  for (let i = 0; i < 9; i++) { const x = i * 82 - 30, h = 150 + 130 * al(i * 7); c.fillStyle = i % 2 ? C[2] : C[3]; c.fillRect(x, 640 - h, 92, h); c.beginPath(); c.moveTo(x - 8, 640 - h); c.lineTo(x + 46, 590 - h); c.lineTo(x + 100, 640 - h); c.fill(); for (let k = 0; k < 8; k++) if (al(i * 31 + k) > (n === 0 ? 0.8 : 0.45)) { c.fillStyle = C[4]; c.fillRect(x + 16 + (k % 2) * 36, 668 - h + Math.floor(k / 2) * 40, 18, 24); } }
});
/** Le cahier : page vide, ou devoirs finis. */
export const texCahier = (fini: boolean): THREE.CanvasTexture => texture(`ho-cahier|${fini}`, 1024, 704, (c) => {
  c.fillStyle = "#FDFBF4"; c.fillRect(0, 0, 1024, 704); c.strokeStyle = "#B8CCE8"; c.lineWidth = 3; for (let y = 90; y < 690; y += 52) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); } c.strokeStyle = "#E88A9A"; c.lineWidth = 4; for (const x of [90, 602]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 704); c.stroke(); } c.fillStyle = "rgba(60,60,80,0.16)"; c.fillRect(500, 0, 24, 704);
  if (!fini) { ecrire(c, "Devoirs", 300, 60, 300, 62, "#2E4A8A", undefined, MAIN); return; }
  c.strokeStyle = "#2E4A8A"; c.lineWidth = 6; for (let p = 0; p < 2; p++) for (let i = 0; i < 9; i++) { c.beginPath(); const x0 = 112 + p * 512, l = 220 + 140 * al(i + p * 9); for (let x = 0; x < l; x += 9) c.lineTo(x0 + x, 128 + i * 52 - 8 * al(x + i * 37 + p)); c.stroke(); }
  ecrire(c, "20/20", 770, 560, 330, 170, "#E0283C", ["#FDFBF4", 26], MAIN);
});
/** Ardoise du collège. */
export const texArdoise = (s: string): THREE.CanvasTexture => texture(`ho-ard|${s}`, 768, 460, (c) => { c.fillStyle = "#26423A"; c.fillRect(0, 0, 768, 460); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${0.012 + 0.03 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 768, al(i * 5) * 460, 60, 14, al(i) * 3, 0, 2 * PI); c.fill(); } ecrire(c, s, 384, 236, 660, 240, "#FFFFFF", undefined, MAIN); });
/** L'écran de la console : un petit monde sans nom. */
export const texJeu = (): THREE.CanvasTexture => texture("ho-jeu", 512, 300, (c) => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#3A4AD0"); g.addColorStop(1, "#9A6AF0"); c.fillStyle = g; c.fillRect(0, 0, 512, 300); for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#3FD0B0" : "#2FA890"; c.fillRect(i * 78, 212 - 40 * al(i * 3), 78, 140); } c.fillStyle = "#FFE05A"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(80 + i * 86, 120 - 26 * al(i), 13, 0, 2 * PI); c.fill(); } c.fillStyle = "#FF6A7A"; c.fillRect(230, 138, 40, 40); });
/** Un billet imaginaire. */
export const texBillet = (): THREE.CanvasTexture => texture("ho-billet", 512, 260, (c) => { c.fillStyle = "#E9B7A0"; c.fillRect(0, 0, 512, 260); c.fillStyle = "#D98E78"; for (let i = 0; i < 12; i++) c.fillRect(i * 44, 0, 16, 260); c.strokeStyle = "#A84E40"; c.lineWidth = 10; c.strokeRect(14, 14, 484, 232); ecrire(c, "10", 256, 136, 300, 190, "#8A2E2A", ["#F7DCCB", 14]); });
