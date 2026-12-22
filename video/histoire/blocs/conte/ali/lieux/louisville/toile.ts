/** Textures du lieu « louisville » (canevas, aucune image externe, aucune marque) : éphéméride, prénom brodé, silhouettes, panneaux, tableau noir, bulletin, diplôme, buée, enseignes. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texPanneau, texture, user, type Ctx } from "../../../atelier/toile";

/** Éphéméride du 17 janvier 1942. */
export const texJour = (): THREE.CanvasTexture => texture("lou-jour", 512, 620, (c) => {
  c.fillStyle = "#FBF6E8"; c.fillRect(0, 0, 512, 620);
  c.fillStyle = "#B8282E"; c.fillRect(0, 0, 512, 150);
  ecrire(c, "JANVIER", 256, 80, 440, 92, "#FFF8EA");
  ecrire(c, "17", 256, 330, 430, 300, "#22201E");
  ecrire(c, "1942", 256, 545, 430, 104, "#B8282E");
  user(c, 512, 620, 5, 0.5);
});
/** Prénom brodé sur la couverture. */
export const texBroderie = (): THREE.CanvasTexture => texture("lou-brode", 640, 200, (c) => {
  c.clearRect(0, 0, 640, 200);
  ecrire(c, "Cassius", 320, 100, 590, 150, "#C8323A", ["#FFF6E2", 10], MAIN, 700);
  c.setLineDash([9, 6]); c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 3; c.font = `700 ${150}px ${MAIN}`;
});
/** Silhouette d'un champion bras levés, gants fermés : ombre douce (`flou` en px), fond transparent. */
export const texOmbre = (couleur = "rgba(38,18,14,1)", flou = 10): THREE.CanvasTexture => texture(`lou-ombre|${couleur}|${flou}`, 512, 640, (c) => {
  c.clearRect(0, 0, 512, 640);
  c.filter = `blur(${flou}px)`;
  champion(c, couleur);
  c.filter = "none";
});
/** Ombre d'un petit bras levé, poing fermé (l'ombre du bébé sur le mur). */
export const texPoing = (couleur = "rgba(38,18,14,1)", flou = 9): THREE.CanvasTexture => texture(`lou-poing|${couleur}|${flou}`, 512, 640, (c) => {
  c.clearRect(0, 0, 512, 640); c.filter = `blur(${flou}px)`; c.fillStyle = couleur; c.strokeStyle = couleur; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 116;
  c.beginPath(); c.moveTo(250, 700); c.lineTo(236, 470); c.lineTo(256, 270); c.stroke();
  rr(c, 158, 110, 196, 178, 58); c.fill(); for (let i = 0; i < 4; i++) { rr(c, 162 + i * 47, 92, 45, 74, 22); c.fill(); } rr(c, 142, 170, 60, 100, 28); c.fill();
  c.filter = "none";
});
function champion(c: Ctx, k: string): void {
  c.fillStyle = k; c.strokeStyle = k; c.lineCap = "round"; c.lineJoin = "round";
  rr(c, 208, 150, 96, 104, 26); c.fill();                       // tête
  c.beginPath(); c.moveTo(150, 268); c.lineTo(362, 268); c.lineTo(326, 440); c.lineTo(186, 440); c.closePath(); c.fill(); // buste
  c.lineWidth = 50;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 92, 290); c.lineTo(256 + s * 150, 200); c.lineTo(256 + s * 142, 110); c.stroke(); c.beginPath(); c.ellipse(256 + s * 140, 72, 42, 46, 0, 0, 7); c.fill(); }
  c.beginPath(); c.moveTo(178, 432); c.lineTo(334, 432); c.lineTo(352, 548); c.lineTo(270, 548); c.lineTo(256, 490); c.lineTo(242, 548); c.lineTo(160, 548); c.closePath(); c.fill(); // short
  c.lineWidth = 46;
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 52, 540); c.lineTo(256 + s * 58, 620); c.stroke(); }
}
/** Même silhouette lue comme une grille (mosaïque du centre) : vrai si la case (u, v) 0..1 est dans le corps. */
export function dansChampion(u: number, v: number): boolean {
  const x = u * 512, y = v * 640, seg = (ax: number, ay: number, bx: number, by: number, r: number) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - k * dx, y - ay - k * dy) < r; };
  if (x > 200 && x < 312 && y > 140 && y < 262) return true;
  if (y > 262 && y < 440 && Math.abs(x - 256) < 108 - (y - 262) * 0.2) return true;
  if (y >= 440 && y < 550 && Math.abs(x - 256) < 80 + (y - 440) * 0.2 && !(y > 505 && Math.abs(x - 256) < 14)) return true;
  for (const s of [-1, 1]) { if (seg(256 + s * 92, 290, 256 + s * 150, 200, 30) || seg(256 + s * 150, 200, 256 + s * 142, 110, 30) || Math.hypot(x - 256 - s * 140, y - 74) < 50 || seg(256 + s * 52, 540, 256 + s * 58, 625, 28)) return true; }
  return false;
}
/** Panneaux de la ségrégation : sobres, émaillés, usés. */
export const texBlancs = () => texPanneau({ lignes: ["BLANCS"], ratio: 0.32, fond: "#F7F4EA", encre: "#1E2430", bord: "#1E2430", neuf: true });
export const texNoirs = () => texPanneau({ lignes: ["NOIRS"], ratio: 0.32, fond: "#E4DAC0", encre: "#2A2622", bord: "#2A2622" });
export const texEnseigne = (l: string, fond: string, encre: string, ratio = 0.2) => texture(`lou-ens|${l}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => {
  const h = Math.round(1024 * ratio);
  c.fillStyle = fond; c.fillRect(0, 0, 1024, h);
  c.strokeStyle = encre; c.lineWidth = 8; rr(c, 14, 14, 996, h - 28, 18); c.stroke();
  ecrire(c, l, 512, h / 2 + 4, 900, h * 0.62, encre);
  user(c, 1024, h, l.length * 5, 0.6);
});
/** Lettres seules, fond transparent (façade). */
export const texLettres = (l: string, encre: string, ratio = 0.14) => texture(`lou-let|${l}|${encre}|${ratio}`, 1400, Math.round(1400 * ratio), (c) => { c.clearRect(0, 0, 1400, 1400 * ratio); ecrire(c, l, 700, 700 * ratio + 4, 1360, 1400 * ratio * 0.8, encre); });
/** Affiche de boxe générique : deux silhouettes, une date ; aucun nom. */
export const texAfficheBoxe = (g: number): THREE.CanvasTexture => texture(`lou-aff|${g}`, 420, 600, (c) => {
  const F = [["#E8C98A", "#8E2A22"], ["#D8E0DA", "#22386E"], ["#F0D8B8", "#2A2622"], ["#C8523A", "#FFF0D8"]][g % 4];
  c.fillStyle = F[0]; c.fillRect(0, 0, 420, 600);
  c.fillStyle = F[1]; c.fillRect(0, 0, 420, 118); c.fillRect(0, 520, 420, 80);
  ecrire(c, "BOXE", 210, 62, 360, 104, F[0]);
  ecrire(c, ["SAMEDI SOIR", "GRAND GALA", "ENTRÉE LIBRE", "TROIS ROUNDS"][g % 4], 210, 561, 360, 46, F[0]);
  for (const s of [-1, 1]) { c.save(); c.translate(210 + s * 86, 330); c.scale(s * 0.62, 0.62); c.fillStyle = F[1]; c.strokeStyle = F[1]; c.lineCap = "round";
    rr(c, -40, -170, 84, 90, 22); c.fill(); rr(c, -56, -76, 112, 170, 30); c.fill(); c.lineWidth = 40; c.beginPath(); c.moveTo(-40, -40); c.lineTo(-96, 0); c.lineTo(-104, -76); c.stroke(); c.beginPath(); c.arc(-108, -96, 36, 0, 7); c.fill(); c.beginPath(); c.moveTo(-26, 90); c.lineTo(-44, 220); c.moveTo(28, 90); c.lineTo(56, 220); c.stroke(); c.restore(); }
  user(c, 420, 600, g * 9 + 3, 1);
});
/** Tableau noir : quelques lignes à la craie. */
export const texTableau = (): THREE.CanvasTexture => texture("lou-tab", 1200, 520, (c) => {
  c.fillStyle = "#264A3C"; c.fillRect(0, 0, 1200, 520);
  for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,255,255,${0.012 + 0.02 * ((i * 37) % 10) / 10})`; c.beginPath(); c.ellipse((i * 211) % 1200, (i * 97) % 520, 120, 34, 0.3, 0, 7); c.fill(); }
  ecrire(c, "Leçon n° 12", 250, 84, 420, 66, "#F4F2E6", undefined, MAIN, 600);
  c.strokeStyle = "#F4F2E6"; c.lineWidth = 4; c.beginPath(); c.moveTo(60, 128); c.lineTo(440, 132); c.stroke();
  ecrire(c, "x + 7 = 19", 270, 230, 400, 76, "#FFF6C8", undefined, MAIN, 600);
  ecrire(c, "3 × 14 = ?", 270, 350, 400, 76, "#F4F2E6", undefined, MAIN, 600);
  c.beginPath(); c.moveTo(700, 420); c.lineTo(1080, 420); c.lineTo(880, 120); c.closePath(); c.stroke();
  ecrire(c, "A", 672, 440, 60, 54, "#F4F2E6", undefined, MAIN, 600); ecrire(c, "B", 1110, 440, 60, 54, "#F4F2E6", undefined, MAIN, 600); ecrire(c, "C", 880, 84, 60, 54, "#F4F2E6", undefined, MAIN, 600);
});
/** Bulletin : matières, appréciations en rouge (aucune note chiffrée inventée). */
export const texBulletin = (): THREE.CanvasTexture => texture("lou-bul", 760, 1000, (c) => {
  c.fillStyle = "#FBF7EA"; c.fillRect(0, 0, 760, 1000);
  ecrire(c, "BULLETIN", 380, 88, 560, 104, "#22386E");
  ecrire(c, "Cassius Clay", 380, 184, 560, 64, "#2A2622", undefined, MAIN, 600);
  c.strokeStyle = "#22386E"; c.lineWidth = 5; c.strokeRect(30, 26, 700, 948);
  const M = ["Lecture", "Calcul", "Histoire", "Sciences", "Conduite"], N = ["insuffisant", "insuffisant", "à revoir", "insuffisant", "rêve !"];
  M.forEach((m, i) => {
    const y = 300 + i * 118;
    c.strokeStyle = "rgba(34,56,110,0.4)"; c.lineWidth = 3; c.beginPath(); c.moveTo(54, y + 56); c.lineTo(706, y + 56); c.stroke();
    c.textAlign = "left"; c.textBaseline = "middle"; c.font = `800 52px ${POLICE}`; c.fillStyle = "#2A2622"; c.fillText(m, 66, y);
    ecrire(c, N[i], 548, y, 320, 62, "#D0202A", undefined, MAIN, 700);
  });
  c.strokeStyle = "#D0202A"; c.lineWidth = 9; c.beginPath(); c.moveTo(420, 905); c.bezierCurveTo(500, 850, 560, 960, 690, 880); c.stroke();
  user(c, 760, 1000, 3, 0.35);
});
export const texDiplome = (): THREE.CanvasTexture => texture("lou-dip", 1000, 700, (c) => {
  c.fillStyle = "#FBF3DC"; c.fillRect(0, 0, 1000, 700);
  c.strokeStyle = "#B08A3A"; c.lineWidth = 16; c.strokeRect(34, 34, 932, 632); c.lineWidth = 4; c.strokeRect(58, 58, 884, 584);
  ecrire(c, "DIPLÔME", 500, 190, 760, 150, "#2A2622");
  ecrire(c, "Cassius Clay", 500, 360, 700, 100, "#22386E", undefined, MAIN, 600);
  for (const y of [470, 520]) { c.fillStyle = "rgba(42,38,34,0.35)"; c.fillRect(200, y, 600, 8); }
  c.fillStyle = "#C0282E"; c.beginPath(); c.arc(820, 570, 58, 0, 7); c.fill(); c.fillStyle = "#E05A50"; c.beginPath(); c.arc(820, 570, 40, 0, 7); c.fill();
});
/** Buée sur la vitre, un rond essuyé à la main, coulures. */
export const texBuee = (): THREE.CanvasTexture => texture("lou-buee", 1024, 560, (c) => {
  const G = c.createLinearGradient(0, 0, 0, 560); G.addColorStop(0, "rgba(214,226,238,0.34)"); G.addColorStop(0.55, "rgba(206,220,234,0.5)"); G.addColorStop(1, "rgba(196,212,228,0.72)");
  c.fillStyle = G; c.fillRect(0, 0, 1024, 560);
  c.globalCompositeOperation = "destination-out";
  c.filter = "blur(14px)"; c.fillStyle = "rgba(0,0,0,0.95)"; c.beginPath(); c.ellipse(610, 250, 210, 120, -0.1, 0, 7); c.fill(); c.filter = "blur(1.5px)";
  for (let i = 0; i < 34; i++) { const x = (i * 173) % 1024, y = (i * 97) % 380, l = 60 + ((i * 61) % 180); c.strokeStyle = "rgba(0,0,0,0.6)"; c.lineWidth = 2 + (i % 3); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 6, y + l * 0.3, x - 6, y + l * 0.6, x + 2, y + l); c.stroke(); }
  c.filter = "none"; c.globalCompositeOperation = "source-over";
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${0.12 + 0.2 * ((i * 31) % 10) / 10})`; c.beginPath(); c.arc((i * 389) % 1024, (i * 211) % 560, 1.5 + (i % 4), 0, 7); c.fill(); }
});
/** Façade lointaine : fenêtres allumées en damier (gratte-ciel, immeubles). */
export const texFenetres = (g: number, fond: string, allume: string, eteint: string, nx = 10, ny = 24, part = 0.4): THREE.CanvasTexture => texture(`lou-fen|${g}|${fond}|${allume}|${eteint}|${nx}|${ny}|${part}`, 512, 1024, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 512, 1024);
  const w = 512 / nx, h = 1024 / ny;
  for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) { const q = Math.sin((g + i * 7.3 + k * 13.7) * 12.9898) * 43758.5453, a = q - Math.floor(q); c.fillStyle = a < part ? allume : eteint; c.globalAlpha = a < part ? 0.55 + 0.45 * ((a * 97) % 1) : 1; c.fillRect(i * w + w * 0.2, k * h + h * 0.18, w * 0.6, h * 0.6); }
  c.globalAlpha = 1;
});
