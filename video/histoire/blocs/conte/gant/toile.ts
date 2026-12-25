/** « Règle n°35 » (regle-gant) — les images dessinées : panneau de la règle, celui de demain, enseignes, étiquette cousue, téléphone, photo des deux frères, toile cirée. Aucune marque. */
import { ecrire, rr, texture, type Ctx } from "../atelier/toile";
import { PI, alea } from "../fleurs/poses";
import type { CanvasTexture } from "three";

const NUIT = "#1B2440", ROUGE = "#D3222F", CREME = "#FFF8E6";
/** Un gant à plat (paume), centré en (x, y), hauteur h. */
export function gantPlat(c: Ctx, x: number, y: number, h: number, coul: string, fonce: string, r = 0): void {
  const u = h / 10; c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = coul; c.strokeStyle = fonce; c.lineWidth = u * 0.32; c.lineJoin = "round";
  const piece = (X: number, Y: number, l: number, H: number, a: number, q = 1) => { c.save(); c.translate(X * u, Y * u); c.rotate(a); rr(c, (-l / 2) * u, -H * u, l * u, (H + 0.6) * u, (l / 2) * u * q); c.fill(); c.stroke(); c.restore(); };
  piece(-1.95, -0.4, 1.35, 3.0, -0.16); piece(-0.65, -0.7, 1.4, 3.8, -0.04); piece(0.72, -0.7, 1.4, 3.5, 0.05); piece(2.0, -0.4, 1.25, 2.7, 0.17); piece(2.5, 2.4, 1.4, 3.0, 0.95);
  rr(c, -2.75 * u, -1.0 * u, 5.5 * u, 4.8 * u, 1.2 * u); c.fill(); c.fillRect(-2.5 * u, -1.6 * u, 5 * u, 2 * u);
  c.fillStyle = fonce; rr(c, -2.75 * u, 3.6 * u, 5.5 * u, 1.7 * u, 0.5 * u); c.fill(); c.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 6; i++) c.fillRect((-2.3 + i * 0.86) * u, 3.75 * u, 0.3 * u, 1.4 * u);
  c.restore();
}
const plaque = (c: Ctx, w: number, h: number, titre: string) => { c.fillStyle = CREME; c.fillRect(0, 0, w, h); c.strokeStyle = NUIT; c.lineWidth = 18; rr(c, 16, 16, w - 32, h - 32, 40); c.stroke(); c.fillStyle = NUIT; rr(c, 16, 16, w - 32, 204, 40); c.fill(); c.fillRect(16, 120, w - 32, 100); ecrire(c, titre, w / 2, 122, w * 0.88, 128, "#FFFFFF"); };
export const texRegle = (): CanvasTexture => texture("gt-regle35", 768, 900, (c) => {
  plaque(c, 768, 900, "RÈGLE N°35"); const x = 384, y = 478, r = 212; c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); gantPlat(c, x - 14, y + 6, 262, "#E8313C", "#9C1622", -0.08);
  c.strokeStyle = ROUGE; c.lineWidth = 44; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.stroke(); c.lineCap = "round"; c.lineWidth = 36; c.beginPath(); c.moveTo(x - r * 0.68, y - r * 0.68); c.lineTo(x + r * 0.68, y + r * 0.68); c.stroke();
  ecrire(c, "ON LE RAMÈNE", 384, 792, 660, 110, NUIT);
});
export const texDemain = (): CanvasTexture => texture("gt-regle36", 768, 900, (c) => { plaque(c, 768, 900, "RÈGLE N°36"); ecrire(c, "?", 384, 500, 500, 430, ROUGE); ecrire(c, "DEMAIN", 384, 792, 640, 120, NUIT); });
export const texEnseigne = (l: string, fond: string, encre: string, ratio = 0.2, bord = encre): CanvasTexture => texture(`gt-ens|${l}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => { const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = bord; c.lineWidth = 8; rr(c, 12, 12, 1000, h - 24, 18); c.stroke(); ecrire(c, l, 512, h / 2 + 4, 930, h * 0.66, encre); });
/** L'étiquette cousue sur la moufle : elle EST le bouton. */
export const texEtiquette = (): CanvasTexture => texture("gt-etiquette", 900, 420, (c) => { c.fillStyle = "#FFFDF4"; rr(c, 0, 0, 900, 420, 46); c.fill(); c.fillStyle = ROUGE; rr(c, 40, 40, 820, 340, 60); c.fill(); c.setLineDash([26, 18]); c.strokeStyle = "#FFFFFF"; c.lineWidth = 9; rr(c, 64, 64, 772, 292, 44); c.stroke(); c.setLineDash([]); ecrire(c, "TU VIENS ?", 450, 214, 690, 150, "#FFFFFF"); });
export const texTelephone = (): CanvasTexture => texture("gt-tel", 480, 900, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, "#1E6FD8"); g.addColorStop(1, "#0E2F78"); c.fillStyle = g; c.fillRect(0, 0, 480, 900); ecrire(c, "PETIT", 240, 120, 430, 132, "#FFFFFF"); ecrire(c, "FRÈRE", 240, 250, 430, 132, "#FFFFFF");
  c.fillStyle = "#F0C49A"; c.beginPath(); c.arc(240, 480, 130, 0, 2 * PI); c.fill(); c.fillStyle = "#F4F1EA"; c.beginPath(); c.arc(240, 430, 128, PI, 0); c.fill(); c.fillStyle = "#2A1A14"; for (const s of [-1, 1]) { c.lineWidth = 12; c.strokeStyle = "#2A1A14"; c.beginPath(); c.arc(240 + s * 50, 480, 22, PI, 0); c.stroke(); } c.fillStyle = "#8A2430"; c.beginPath(); c.arc(240, 520, 52, 0, PI); c.fill();
  for (const [x, k] of [[120, "#E0384A"], [360, "#2FBF5A"]] as Array<[number, string]>) { c.fillStyle = k; c.beginPath(); c.arc(x, 750, 70, 0, 2 * PI); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 20; c.lineCap = "round"; c.beginPath(); c.arc(x, 775, 34, PI * 1.15, PI * 1.85); c.stroke(); }
});
/** La photo encadrée : deux petits garçons devant un manège, l'un a des gants rouges. */
export const texPhoto = (): CanvasTexture => texture("gt-photo", 700, 560, (c) => {
  c.fillStyle = "#E9D7B0"; c.fillRect(0, 0, 700, 560); c.fillStyle = "#F6EBD0"; c.fillRect(0, 400, 700, 160); c.fillStyle = "#C2574A"; c.beginPath(); c.moveTo(150, 190); c.lineTo(350, 50); c.lineTo(550, 190); c.closePath(); c.fill(); c.fillStyle = "#F9EFD6"; c.beginPath(); c.moveTo(250, 190); c.lineTo(350, 50); c.lineTo(450, 190); c.closePath(); c.fill(); c.fillStyle = "#B08A4A"; for (const x of [170, 290, 410, 530]) c.fillRect(x - 6, 190, 12, 210); c.fillStyle = "#8E6A3A"; c.fillRect(140, 390, 420, 24);
  for (const [x, h, k, p] of [[285, 250, "#7C8490", "#5A3A24"], [425, 200, "#4A78B8", "#8A5E38"]] as Array<[number, number, string, string]>) { const y = 520; c.fillStyle = k; rr(c, x - 42, y - h * 0.62, 84, h * 0.5, 16); c.fill(); c.fillStyle = "#4A4038"; c.fillRect(x - 32, y - h * 0.16, 26, h * 0.16); c.fillRect(x + 6, y - h * 0.16, 26, h * 0.16); c.fillStyle = "#EDC09A"; rr(c, x - 40, y - h, 80, h * 0.36, 18); c.fill(); c.fillStyle = p; c.fillRect(x - 42, y - h - 6, 84, 24); c.fillStyle = "#2A1A14"; c.fillRect(x - 20, y - h * 0.84, 9, 13); c.fillRect(x + 11, y - h * 0.84, 9, 13); c.fillRect(x - 13, y - h * 0.72, 26, 7); }
  c.fillStyle = ROUGE; c.beginPath(); c.arc(355, 455, 20, 0, 2 * PI); c.fill(); c.beginPath(); c.arc(232, 455, 18, 0, 2 * PI); c.fill();
});
/** Toile cirée à carreaux et cerises. */
export const texCiree = (): CanvasTexture => texture("gt-ciree", 1000, 600, (c) => { c.fillStyle = "#FBF3DF"; c.fillRect(0, 0, 1000, 600); for (let i = 0; i < 20; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) { c.fillStyle = "#BFDCD6"; c.fillRect(i * 50, j * 50, 50, 50); } for (let i = 0; i < 20; i++) for (let j = 0; j < 12; j++) if ((i * 3 + j * 5) % 11 === 0) { const x = i * 50 + 25, y = j * 50 + 25; c.strokeStyle = "#4E8A46"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 9, y + 8); c.lineTo(x + 2, y - 16); c.lineTo(x + 11, y + 8); c.stroke(); c.fillStyle = "#D8384A"; for (const s of [-9, 11]) { c.beginPath(); c.arc(x + s, y + 11, 9, 0, 2 * PI); c.fill(); } } });
/** Papier peint de la cuisine. */
export const texPapier = (): CanvasTexture => texture("gt-papier", 512, 512, (c) => { c.fillStyle = "#DDE6C9"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) { c.fillStyle = "#D2DDBB"; c.fillRect(i * 128, 0, 64, 512); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + (j % 2 ? 96 : 32), y = j * 128 + 64; c.fillStyle = "#8FAE7A"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 13, y + 16, 12, 6, s * 0.7, 0, 2 * PI); c.fill(); } c.fillStyle = "#E89A7A"; for (let k = 0; k < 5; k++) { const a = k * 1.257; c.beginPath(); c.arc(x + Math.sin(a) * 9, y - Math.cos(a) * 9, 7, 0, 2 * PI); c.fill(); } c.fillStyle = "#F6D86A"; c.beginPath(); c.arc(x, y, 5, 0, 2 * PI); c.fill(); } });
/** Vitre de la cuisine : la nuit tombe sur les toits. */
export const texVitre = (): CanvasTexture => texture("gt-vitre", 512, 600, (c) => { const g = c.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, "#1D2C66"); g.addColorStop(0.6, "#5A6CB8"); g.addColorStop(1, "#E8A88A"); c.fillStyle = g; c.fillRect(0, 0, 512, 600); for (let i = 0; i < 6; i++) { const x = i * 96 - 20, h = 130 + 70 * alea(i * 3); c.fillStyle = "#2A3560"; c.fillRect(x, 600 - h, 100, h); c.fillStyle = "#E8EEFA"; c.beginPath(); c.moveTo(x - 8, 600 - h); c.lineTo(x + 50, 540 - h); c.lineTo(x + 108, 600 - h); c.closePath(); c.fill(); c.fillStyle = "#FFD27A"; c.fillRect(x + 30, 640 - h, 24, 30); } });
export const texCarrelage = (): CanvasTexture => texture("gt-carreau", 512, 512, (c) => { c.fillStyle = "#E9F6F8"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#A8D2DC"; c.lineWidth = 6; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 512); c.moveTo(0, i * 64); c.lineTo(512, i * 64); c.stroke(); } });
