/** « Le parking des derniers voyages » (parking-voiture) — textures dessinées au canevas (aucune image externe, aucune marque) : panneaux, plaques, flèche au sol, numéros, carte routière, chips. Texte toujours mesuré. */
import type * as THREE from "three";
import { POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Le grand panneau suspendu : NIVEAU −7 / DERNIERS VOYAGES. */
export const texNiveau = (): THREE.Texture => texture("pk-niveau", 1200, 520, (c) => {
  c.fillStyle = "#12306E"; c.fillRect(0, 0, 1200, 520); c.strokeStyle = "#FFFFFF"; c.lineWidth = 16; rr(c, 22, 22, 1156, 476, 40); c.stroke();
  ecrire(c, "NIVEAU −7", 600, 158, 1040, 190, "#FFD23A"); ecrire(c, "DERNIERS", 600, 312, 1000, 128, "#FFFFFF"); ecrire(c, "VOYAGES", 600, 424, 1000, 128, "#FFFFFF");
});
/** La plaque de tôle au-dessus de l'ascenseur. */
export const texAsc = (): THREE.Texture => texture("pk-asc", 1200, 380, (c) => { c.fillStyle = "#12306E"; c.fillRect(0, 0, 1200, 380); c.strokeStyle = "#FFFFFF"; c.lineWidth = 14; rr(c, 18, 18, 1164, 344, 34); c.stroke(); ecrire(c, "NIVEAU −7", 600, 122, 1040, 150, "#FFD23A"); ecrire(c, "DERNIERS VOYAGES", 600, 274, 1080, 120, "#FFFFFF"); });
/** Afficheur d'étage (chiffres orange sur noir). */
export const texEtage = (n: string): THREE.Texture => texture(`pk-et|${n}`, 300, 200, (c) => { c.fillStyle = "#0A0806"; c.fillRect(0, 0, 300, 200); ecrire(c, n, 132, 106, 200, 160, "#FF8A2A"); c.fillStyle = "#FF8A2A"; c.beginPath(); c.moveTo(232, 80); c.lineTo(280, 80); c.lineTo(256, 126); c.closePath(); c.fill(); });
/** Marquage au sol : une flèche et ROULEZ DOUCEMENT (à lire en marchant vers −z). */
export const texFleche = (): THREE.Texture => texture("pk-fleche", 700, 1200, (c) => {
  c.clearRect(0, 0, 700, 1200); c.fillStyle = "#F4F0E0";
  c.beginPath(); c.moveTo(350, 30); c.lineTo(560, 330); c.lineTo(430, 330); c.lineTo(430, 700); c.lineTo(270, 700); c.lineTo(270, 330); c.lineTo(140, 330); c.closePath(); c.fill();
  ecrire(c, "ROULEZ", 350, 850, 660, 210, "#F4F0E0"); ecrire(c, "DOUCEMENT", 350, 1060, 680, 210, "#F4F0E0");
  c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + 0.5 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 700, al(i * 5) * 1200, 3 + 16 * al(i * 7), 2 + 6 * al(i * 11), al(i) * 3, 0, 7); c.fill(); } c.globalCompositeOperation = "source-over";
});
export const texPlaque = (s: string): THREE.Texture => texture(`pk-pl|${s}`, 512, 150, (c) => { c.fillStyle = "#FBFAF2"; c.fillRect(0, 0, 512, 150); c.strokeStyle = "#16181C"; c.lineWidth = 10; rr(c, 8, 8, 496, 134, 20); c.stroke(); ecrire(c, s, 256, 80, 440, 118, "#16181C"); });
export const texNumero = (s: string, fond = "#F2B21E"): THREE.Texture => texture(`pk-n|${s}|${fond}`, 256, 256, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 256, 256); user(c, 256, 256, s.length * 11, 0.7); ecrire(c, s, 128, 134, 214, 170, "#16181C"); });
/** La carte routière : des routes, une mer, une croix ; le titre est écrit vers le haut (la plaque est posée tête en bas dans la scène). */
export const texCarte = (): THREE.Texture => texture("pk-carte", 900, 620, (c) => {
  c.fillStyle = "#EAF2D8"; c.fillRect(0, 0, 900, 620); c.fillStyle = "#8ECDEE"; c.beginPath(); c.moveTo(0, 420); c.bezierCurveTo(200, 380, 320, 520, 520, 470); c.bezierCurveTo(700, 420, 800, 560, 900, 500); c.lineTo(900, 620); c.lineTo(0, 620); c.fill();
  c.fillStyle = "#BFE0A0"; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(al(i) * 900, 120 + al(i * 3) * 300, 40 + al(i * 5) * 60, 24 + al(i * 7) * 30, 0, 0, 7); c.fill(); }
  const route = (co: string, l: number, g: number) => { c.strokeStyle = co; c.lineWidth = l; c.beginPath(); c.moveTo(al(g) * 900, 90); for (let k = 1; k < 5; k++) c.lineTo(al(g + k * 3) * 900, 90 + k * 78); c.stroke(); };
  for (let i = 0; i < 6; i++) { route("#C8842A", 15, i * 13 + 2); route("#FFD24A", 9, i * 13 + 2); } route("#A8222A", 20, 91); route("#F0443A", 13, 91);
  c.fillStyle = "#1E4E9E"; c.fillRect(0, 0, 900, 96); ecrire(c, "VACANCES", 450, 50, 800, 84, "#FFFFFF"); ecrire(c, "LA MER", 460, 560, 400, 70, "#1E4E9E"); ecrire(c, "✕", 640, 470, 90, 90, "#D0202A");
  c.strokeStyle = "rgba(90,80,60,0.45)"; c.lineWidth = 4; for (const x of [225, 450, 675]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 620); c.stroke(); } c.beginPath(); c.moveTo(0, 310); c.lineTo(900, 310); c.stroke();
});
/** Dos de la carte (ce que l'on voit de face : le titre à l'envers, en gros). */
export const texChips = (): THREE.Texture => texture("pk-chips", 300, 380, (c) => { c.fillStyle = "#E23A2E"; c.fillRect(0, 0, 300, 380); c.fillStyle = "#FFD23A"; c.beginPath(); c.ellipse(150, 190, 130, 96, -0.2, 0, 7); c.fill(); ecrire(c, "CHIPS", 150, 192, 220, 96, "#A81E1A"); c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(24, 0, 16, 380); });
/** Papier peint de la cuisine : petites voitures ? non : pois et fleurs simples, sur 2 étages de panneaux. */
export const texPapier = (): THREE.Texture => texture("pk-papier", 512, 512, (c) => { c.fillStyle = "#F3D9A4"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const x = 64 + i * 128 + (k % 2 ? 64 : 0), y = 64 + k * 128; for (let q = 0; q < 5; q++) { const a = (q * 6.283) / 5 + k; c.fillStyle = "#E88A4A"; c.beginPath(); c.ellipse(x + Math.cos(a) * 17, y + Math.sin(a) * 17, 13, 13, 0, 0, 7); c.fill(); } c.fillStyle = "#FFF3C8"; c.beginPath(); c.ellipse(x, y, 11, 11, 0, 0, 7); c.fill(); } });
/** Dessin d'enfant sur le frigo : la voiture verte et le soleil. */
export const texDessin = (): THREE.Texture => texture("pk-dessin", 420, 320, (c: Ctx) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 420, 320); c.fillStyle = "#FFC21E"; c.beginPath(); c.arc(340, 70, 36, 0, 7); c.fill(); c.strokeStyle = "#FFC21E"; c.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i * 0.785; c.beginPath(); c.moveTo(340 + Math.cos(a) * 46, 70 + Math.sin(a) * 46); c.lineTo(340 + Math.cos(a) * 66, 70 + Math.sin(a) * 66); c.stroke(); } c.fillStyle = "#2FA356"; rr(c, 60, 150, 260, 90, 40); c.fill(); rr(c, 110, 90, 150, 90, 34); c.fill(); c.fillStyle = "#BFE8FA"; c.fillRect(126, 108, 54, 46); c.fillRect(192, 108, 54, 46); c.fillStyle = "#26262C"; for (const x of [120, 264]) { c.beginPath(); c.arc(x, 244, 30, 0, 7); c.fill(); } c.strokeStyle = "#5AAA3A"; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 282); c.lineTo(420, 278); c.stroke(); ecrire(c, "NOUS", 90, 52, 130, 50, "#D0405A", undefined, `"Comic Sans MS", ${POLICE}`); });
/** Les yeux de papa, tels qu'on les voit dans le rétroviseur : la bande des yeux du visage dessiné (même visage que dans la voiture). */
export function texRegard(cle: string, visage: THREE.Texture, peau: string): THREE.Texture {
  return texture(`pk-reg|${cle}`, 768, 270, (c) => { c.fillStyle = peau; c.fillRect(0, 0, 768, 270); const im = (visage as unknown as { image?: CanvasImageSource & { width: number; height: number } }).image; if (im && im.width) c.drawImage(im, 0, im.height * 0.17, im.width, im.height * 0.44, 48, 0, 672, 270); const G = c.createLinearGradient(0, 0, 0, 270); G.addColorStop(0, "rgba(255,240,200,0.22)"); G.addColorStop(0.5, "rgba(255,240,200,0)"); G.addColorStop(1, "rgba(40,20,10,0.18)"); c.fillStyle = G; c.fillRect(0, 0, 768, 270); });
}
/** Le numéro de l'étage, peint en jaune sur le mur du fond. */
export const texSept = (): THREE.Texture => texture("pk-sept", 700, 400, (c) => { c.clearRect(0, 0, 700, 400); ecrire(c, "−7", 350, 212, 660, 380, "#F2B21E"); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(0,0,0,${0.2 + 0.5 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 700, al(i * 5) * 400, 2 + 12 * al(i * 7), 2 + 5 * al(i * 11), al(i) * 3, 0, 7); c.fill(); } c.globalCompositeOperation = "source-over"; });
