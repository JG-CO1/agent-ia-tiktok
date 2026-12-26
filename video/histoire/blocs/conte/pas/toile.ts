/** « Les pas de mon frère » — textures dessinées (canevas, aucune image externe, aucune marque) : panneaux, enseignes, le 47 sous la semelle, le bouton dans le sable, la porte dans l'eau de pluie. */
import * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
import { contour } from "./sable";
import { S_PROFOND, S_RUBEN } from "./histoire";

/** Une semelle pleine, pointe en haut, dessinée depuis LA forme des empreintes. */
function semelle(c: Ctx, cx: number, cy: number, h: number, couleur: string, angle = 0, dents = true): void {
  const s = S_RUBEN, k = h / s.l; c.save(); c.translate(cx, cy); c.rotate(angle); c.fillStyle = couleur;
  const n = 90; c.beginPath(); for (const q of [1, -1]) for (let i = 0; i <= n; i++) { const v = (q > 0 ? 0.5 - i / n : i / n - 0.5) * s.l * 0.999; let u = 0; while (u < s.w && contour(u, v, s) < 0) u += 0.006; const X = q * u * k, Y = -v * k; if (i === 0 && q > 0) c.moveTo(X, Y); else c.lineTo(X, Y); } c.closePath(); c.fill();
  if (dents) { c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 8; i++) { const v = (i + 0.5) / 8 - 0.5; if (Math.abs(v + 0.1) < 0.07) continue; c.fillRect(-s.w * 0.3 * k, -v * h - h * 0.014, s.w * 0.6 * k, h * 0.028); } }
  c.restore();
}
/** RÈGLE N°37 : deux semelles barrées ; dessous : CE SONT LES SIENS. */
export const texRegle = (): THREE.CanvasTexture => texture("pas-regle", 900, 1080, (c) => {
  c.fillStyle = "#FBF4E2"; c.fillRect(0, 0, 900, 1080); user(c, 900, 1080, 5, 0.6); c.strokeStyle = "#1E4E8A"; c.lineWidth = 26; rr(c, 24, 24, 852, 1032, 40); c.stroke(); c.fillStyle = "#1E4E8A"; rr(c, 24, 24, 852, 214, 40); c.fill(); c.fillRect(24, 130, 852, 108);
  ecrire(c, "RÈGLE N°37", 450, 138, 780, 150, "#FFFFFF");
  const k = document.createElement("canvas"); k.width = 900; k.height = 1080; const q = k.getContext("2d") as Ctx; if (q) { semelle(q, 352, 596, 400, "#3A2A22", -0.1); semelle(q, 560, 540, 400, "#3A2A22", 0.1); c.drawImage(k as unknown as CanvasImageSource, 0, 0); }
  c.strokeStyle = "#DA2F2A"; c.lineWidth = 44; c.beginPath(); c.arc(450, 566, 278, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(450 - 196, 566 - 196); c.lineTo(450 + 196, 566 + 196); c.stroke();
  ecrire(c, "CE SONT LES SIENS", 450, 956, 780, 104, "#1E4E8A");
});
/** RÈGLE N°38 : la suite, encore cachée. */
export const tex38 = (): THREE.CanvasTexture => texture("pas-38", 900, 760, (c) => {
  c.fillStyle = "#FBF4E2"; c.fillRect(0, 0, 900, 760); user(c, 900, 760, 9, 0.6); c.strokeStyle = "#1E4E8A"; c.lineWidth = 26; rr(c, 24, 24, 852, 712, 40); c.stroke(); c.fillStyle = "#1E4E8A"; rr(c, 24, 24, 852, 214, 40); c.fill(); c.fillRect(24, 130, 852, 108);
  ecrire(c, "RÈGLE N°38", 450, 138, 780, 150, "#FFFFFF"); ecrire(c, "?", 450, 494, 500, 440, "#DA2F2A");
});
export const texEnseigne = (texte: string, fond: string, encre = "#FFFFFF", ratio = 0.24): THREE.CanvasTexture => texture(`pas-ens|${texte}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => {
  const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); user(c, 1024, h, texte.length * 3, 0.5); c.strokeStyle = encre; c.lineWidth = 10; rr(c, 16, 16, 992, h - 32, 18); c.stroke(); ecrire(c, texte, 512, h / 2 + 4, 900, h * 0.62, encre);
});
/** Sous la semelle de Ruben : 47. */
export const tex47 = (): THREE.CanvasTexture => texture("pas-47", 512, 1010, (c) => {
  c.clearRect(0, 0, 512, 1010); c.save(); c.translate(512, 1010); c.rotate(Math.PI); semelle(c, 256, 505, 1000, "#D8A24A"); c.fillStyle = "#D8A24A"; c.beginPath(); c.ellipse(256, 330, 176, 158, 0, 0, Math.PI * 2); c.fill(); ecrire(c, "47", 256, 336, 330, 280, "#3A2414"); c.restore();
});
/** Le mot, tracé au bâton dans le sable mouillé : un sillon brun, un bord clair. */
export const texBouton = (): THREE.CanvasTexture => texture("pas-bouton", 1536, 560, (c) => {
  c.clearRect(0, 0, 1536, 560); for (const [dx, dy, k] of [[5, 7, "rgba(255,236,200,0.85)"], [0, 0, "#7A4A26"]] as Array<[number, number, string]>) ecrire(c, "ABONNE-TOI", 768 + dx, 285 + dy, 1420, 300, k, [k, 16], MAIN, 900);
});
/** Une flaque dans une empreinte profonde : le ciel rose et la porte bleue, à l'envers, coupés à la forme de la semelle. `cote` = de quel côté tombe la porte. */
export const texFlaque = (cote: 1 | -1): THREE.CanvasTexture => texture(`pas-flaque|${cote}`, 512, 1024, (c) => {
  c.clearRect(0, 0, 512, 1024); const k = document.createElement("canvas"); k.width = 512; k.height = 1024; const q = k.getContext("2d") as Ctx; if (!q) return;
  const g = q.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#E8CFC4"); g.addColorStop(0.55, "#C9BCD2"); g.addColorStop(1, "#6F9CC8"); q.fillStyle = g; q.fillRect(0, 0, 512, 1024);
  const X = cote > 0 ? 60 : 160; q.fillStyle = "#D9C49C"; q.fillRect(X - 60, 0, 412, 640); q.fillStyle = "#1F5FAE"; q.fillRect(X, 0, 292, 560); q.fillStyle = "#3E82D0"; for (const y of [60, 310]) { rr(q, X + 36, y, 220, 200, 12); q.fill(); } q.fillStyle = "#FFD66A"; q.beginPath(); q.arc(X + (cote > 0 ? 40 : 252), 285, 17, 0, Math.PI * 2); q.fill();
  q.strokeStyle = "rgba(255,255,255,0.55)"; q.lineWidth = 7; for (let i = 0; i < 5; i++) { q.beginPath(); q.ellipse(300, 760, 60 + i * 60, 26 + i * 26, 0, 0, Math.PI * 2); q.stroke(); }
  q.globalCompositeOperation = "destination-in"; semelle(q, 256, 512, 1000, "#FFFFFF", 0, false); c.drawImage(k as unknown as CanvasImageSource, 0, 0);
});
export const FLAQUE: [number, number] = [(S_PROFOND.l * 1.024) / 2, S_PROFOND.l * 1.024];
/** Heures de l'horloge, posées par les aiguilles : un cadran blanc. */
export const texCadran = (): THREE.CanvasTexture => texture("pas-cadran", 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.fillStyle = "#FFFDF4"; c.beginPath(); c.arc(256, 256, 250, 0, Math.PI * 2); c.fill(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.save(); c.translate(256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); ecrire(c, String(i || 12), 0, 4, 80, 64, "#1A1E28", undefined, POLICE, 900); c.restore(); }
});
/** Dessins d'enfants aux fenêtres de l'école. */
export const texEnfant = (n: number): THREE.CanvasTexture => texture(`pas-enf|${n}`, 256, 256, (c) => {
  c.fillStyle = ["#FFF6DC", "#E8F4FF", "#FFE8E4"][n % 3]; c.fillRect(0, 0, 256, 256); c.lineCap = "round"; c.lineWidth = 14;
  if (n % 3 === 0) { c.fillStyle = "#FFC83A"; c.beginPath(); c.arc(128, 128, 52, 0, 7); c.fill(); c.strokeStyle = "#FF9A2E"; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; c.beginPath(); c.moveTo(128 + Math.cos(a) * 72, 128 + Math.sin(a) * 72); c.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); c.stroke(); } }
  else if (n % 3 === 1) { c.strokeStyle = "#2E7AC8"; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = 20; x <= 236; x += 8) c.lineTo(x, 150 + i * 34 + 12 * Math.sin(x / 18 + i)); c.stroke(); } c.fillStyle = "#E2503A"; c.beginPath(); c.moveTo(70, 120); c.lineTo(186, 120); c.lineTo(160, 152); c.lineTo(96, 152); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(128, 30); c.lineTo(128, 112); c.lineTo(186, 112); c.fill(); }
  else { c.fillStyle = "#E2503A"; c.beginPath(); c.moveTo(128, 210); c.bezierCurveTo(10, 120, 60, 30, 128, 92); c.bezierCurveTo(196, 30, 246, 120, 128, 210); c.fill(); }
});
