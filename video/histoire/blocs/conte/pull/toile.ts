/** « Règle n°23 » (pull) — textures dessinées (canevas, aucune image externe, aucune marque) : panneau, billet, ticket de bus, calendrier, photo de papa, carte, réveil. */
import * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const cadeau = (c: Ctx, x: number, y: number, s: number): void => {
  c.fillStyle = "#EE5E9C"; rr(c, x - s * 0.5, y - s * 0.32, s, s * 0.82, s * 0.05); c.fill();
  c.fillStyle = "#D23F80"; c.fillRect(x - s * 0.56, y - s * 0.42, s * 1.12, s * 0.22);
  c.fillStyle = "#FFD24A"; c.fillRect(x - s * 0.09, y - s * 0.42, s * 0.18, s * 0.92);
  c.strokeStyle = "#FFD24A"; c.lineWidth = s * 0.08; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(x + q * s * 0.17, y - s * 0.55, s * 0.17, s * 0.1, q * 0.5, 0, 7); c.stroke(); }
  // étiquette de prix
  c.save(); c.translate(x + s * 0.5, y + s * 0.18); c.rotate(0.35); c.fillStyle = "#FFFFFF"; rr(c, -s * 0.05, -s * 0.16, s * 0.5, s * 0.32, s * 0.05); c.fill(); c.strokeStyle = "#23303E"; c.lineWidth = s * 0.025; c.stroke(); ecrire(c, "5 €", s * 0.23, s * 0.01, s * 0.36, s * 0.24, "#23303E"); c.restore();
};
export const texRegle23 = (): THREE.CanvasTexture => texture("pull-regle23", 900, 760, (c) => {
  c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, 900, 760);
  c.strokeStyle = "#1F4E6A"; c.lineWidth = 20; rr(c, 20, 20, 860, 720, 30); c.stroke();
  c.fillStyle = "#1F4E6A"; rr(c, 20, 20, 860, 170, 30); c.fill(); ecrire(c, "RÈGLE N°23", 450, 110, 780, 130, "#FFF6E0");
  cadeau(c, 440, 400, 270);
  c.strokeStyle = "#E03030"; c.lineWidth = 34; c.beginPath(); c.arc(450, 385, 186, 0, 7); c.stroke(); c.beginPath(); c.moveTo(320, 515); c.lineTo(580, 255); c.stroke();
  ecrire(c, "UN CADEAU, ÇA SE GARDE.", 450, 664, 790, 92, "#23303E");
});
export const texRegle24 = (): THREE.CanvasTexture => texture("pull-regle24", 900, 660, (c) => {
  c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, 900, 660);
  c.strokeStyle = "#1F4E6A"; c.lineWidth = 20; rr(c, 20, 20, 860, 620, 30); c.stroke();
  c.fillStyle = "#1F4E6A"; rr(c, 20, 20, 860, 190, 30); c.fill(); ecrire(c, "RÈGLE N°24", 450, 120, 780, 140, "#FFF6E0");
  ecrire(c, "DEMAIN", 450, 420, 760, 230, "#E03030");
});
/** Enseigne de la rue commerçante : la formule du vendeur… que ses cadeaux n'ont pas lue. */
export const texRepris = (): THREE.CanvasTexture => texture("pull-repris", 760, 480, (c) => {
  c.fillStyle = "#F4C542"; c.fillRect(0, 0, 760, 480); user(c, 760, 480, 21, 0.35); c.strokeStyle = "#7A2E22"; c.lineWidth = 22; rr(c, 22, 22, 716, 436, 34); c.stroke();
  ecrire(c, "NI REPRIS", 380, 160, 640, 150, "#7A2E22"); ecrire(c, "NI ÉCHANGÉ", 380, 326, 650, 140, "#7A2E22");
});
/** Panneau de danger de la ville : un paquet cadeau avec des jambes. */
export const texPassage = (): THREE.CanvasTexture => texture("pull-passage", 640, 760, (c) => {
  c.fillStyle = "#FFCE2E"; c.fillRect(0, 0, 640, 760); c.strokeStyle = "#23303E"; c.lineWidth = 22; rr(c, 22, 22, 596, 716, 40); c.stroke();
  c.fillStyle = "#23303E"; rr(c, 200, 130, 240, 180, 14); c.fill(); c.fillRect(180, 100, 280, 50); c.fillStyle = "#FFCE2E"; c.fillRect(304, 100, 32, 210); c.fillRect(200, 150, 240, 8);
  c.strokeStyle = "#23303E"; c.lineWidth = 20; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(320 + q * 44, 76, 40, 22, q * 0.5, 0, 7); c.stroke(); }
  c.lineCap = "round"; c.lineWidth = 26; c.beginPath(); c.moveTo(270, 310); c.lineTo(225, 380); c.lineTo(180, 370); c.moveTo(370, 310); c.lineTo(400, 390); c.lineTo(450, 396); c.stroke();
  ecrire(c, "PASSAGE", 320, 510, 540, 128, "#23303E"); ecrire(c, "DE CADEAUX", 320, 640, 550, 110, "#23303E");
});
/** Billet de cinq euros imaginaire : gris-vert, une arche, un gros 5. */
export const texBillet = (): THREE.CanvasTexture => texture("pull-billet", 640, 340, (c) => {
  const G = c.createLinearGradient(0, 0, 640, 0); G.addColorStop(0, "#B9C9BE"); G.addColorStop(0.5, "#DCE6D8"); G.addColorStop(1, "#A9BDB4"); c.fillStyle = G; c.fillRect(0, 0, 640, 340);
  c.strokeStyle = "#6E8A80"; c.lineWidth = 10; rr(c, 14, 14, 612, 312, 14); c.stroke();
  c.strokeStyle = "#8FA89C"; c.lineWidth = 14; c.beginPath(); c.arc(430, 230, 90, PI, 0); c.stroke(); c.beginPath(); c.arc(430, 230, 60, PI, 0); c.stroke(); c.fillStyle = "#8FA89C"; c.fillRect(330, 226, 30, 80); c.fillRect(500, 226, 30, 80);
  ecrire(c, "5", 150, 180, 200, 250, "#3E5E54"); ecrire(c, "€", 262, 210, 90, 110, "#3E5E54"); ecrire(c, "5 €", 560, 60, 100, 60, "#3E5E54");
});

export const texTicket = (): THREE.CanvasTexture => texture("pull-ticket", 620, 380, (c) => {
  c.fillStyle = "#F6EBC8"; c.fillRect(0, 0, 620, 380); user(c, 620, 380, 11, 0.7);
  c.fillStyle = "#2F6FA8"; c.fillRect(0, 0, 620, 92); ecrire(c, "TICKET DE BUS", 310, 50, 540, 66, "#FFF9E6");
  ecrire(c, "1 PULL", 170, 165, 260, 74, "#23303E"); ecrire(c, "ALLER SIMPLE", 180, 236, 290, 44, "#4A5866");
  ecrire(c, "→ MAISON", 200, 316, 340, 62, "#C8302E");
  c.save(); c.translate(480, 230); c.rotate(-0.2); c.strokeStyle = "#8A4AA0"; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 74, 0, 7); c.stroke(); ecrire(c, "742", 0, -14, 120, 54, "#8A4AA0"); ecrire(c, "KM", 0, 32, 100, 34, "#8A4AA0"); c.restore();
  c.fillStyle = "rgba(90,130,170,0.28)"; for (const [x, y, r] of [[70, 330, 46], [560, 350, 60], [380, 130, 24], [30, 130, 30]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.fillStyle = "#1C222A"; c.beginPath(); c.arc(590, 130, 15, 0, 7); c.fill();
});
export const texJour = (n: number): THREE.CanvasTexture => texture(`pull-jour-${n}`, 360, 420, (c) => {
  c.fillStyle = "#FFFBEF"; c.fillRect(0, 0, 360, 420); c.fillStyle = "#C8402E"; c.fillRect(0, 0, 360, 100); ecrire(c, "DÉCEMBRE", 180, 54, 320, 60, "#FFFBEF"); ecrire(c, String(n), 180, 262, 300, 240, "#23303E");
});
/** Photo de papa sur son bateau, bras grand ouverts, la petite Lou dans les bras. */
export const texPhoto = (): THREE.CanvasTexture => texture("pull-photo", 480, 560, (c) => {
  const G = c.createLinearGradient(0, 0, 0, 560); G.addColorStop(0, "#8CC8EE"); G.addColorStop(0.6, "#DDF0F8"); G.addColorStop(0.61, "#2F78A8"); G.addColorStop(1, "#1E5A88"); c.fillStyle = G; c.fillRect(0, 0, 480, 560);
  c.fillStyle = "#C8402E"; c.beginPath(); c.moveTo(20, 420); c.lineTo(460, 420); c.lineTo(400, 530); c.lineTo(80, 530); c.fill(); c.fillStyle = "#FFF6E0"; c.fillRect(20, 404, 440, 26);
  c.fillStyle = "#F2EEE4"; rr(c, 160, 230, 160, 190, 20); c.fill(); c.fillStyle = "#23365A"; for (let i = 0; i < 5; i++) c.fillRect(160, 252 + i * 34, 160, 13);
  c.strokeStyle = "#F2EEE4"; c.lineWidth = 46; c.lineCap = "round"; c.beginPath(); c.moveTo(170, 262); c.lineTo(52, 180); c.moveTo(310, 262); c.lineTo(428, 180); c.stroke(); c.fillStyle = "#E3AE86"; c.beginPath(); c.arc(40, 170, 26, 0, 7); c.arc(440, 170, 26, 0, 7); c.fill();
  c.fillStyle = "#E3AE86"; rr(c, 180, 96, 120, 130, 18); c.fill(); c.fillStyle = "#4A2E1E"; rr(c, 178, 170, 124, 64, 22); c.fill(); c.fillStyle = "#23365A"; rr(c, 172, 74, 136, 46, 14); c.fill(); c.fillStyle = "#17120F"; c.beginPath(); c.arc(214, 146, 7, 0, 7); c.arc(266, 146, 7, 0, 7); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 7; c.beginPath(); c.arc(240, 184, 17, 0.2, PI - 0.2); c.stroke();
});
/** Dessin de Lou punaisé dans la cabine : deux bonshommes, main dans la main. */
export const texDessinLou = (): THREE.CanvasTexture => texture("pull-dessin", 420, 380, (c) => {
  c.fillStyle = "#FBF6E8"; c.fillRect(0, 0, 420, 380); user(c, 420, 380, 5, 0.4); c.lineCap = "round";
  const bon = (x: number, y: number, h: number, col: string) => { c.strokeStyle = col; c.lineWidth = 11; c.beginPath(); c.arc(x, y - h, h * 0.24, 0, 7); c.moveTo(x, y - h * 0.76); c.lineTo(x, y - h * 0.3); c.lineTo(x - h * 0.2, y); c.moveTo(x, y - h * 0.3); c.lineTo(x + h * 0.2, y); c.stroke(); };
  bon(130, 330, 220, "#23365A"); bon(290, 330, 120, "#D8573A"); c.beginPath(); c.strokeStyle = "#23365A"; c.moveTo(130, 210); c.lineTo(212, 262); c.stroke(); c.strokeStyle = "#D8573A"; c.beginPath(); c.moveTo(290, 262); c.lineTo(212, 262); c.stroke();
  ecrire(c, "papa et moi", 210, 40, 330, 52, "#EE5E9C", undefined, MAIN);
});
/** Réveil à volets : deux gros nombres. */
export const texVolet = (n: string): THREE.CanvasTexture => texture(`pull-volet-${n}`, 300, 300, (c) => {
  c.fillStyle = "#17191F"; c.fillRect(0, 0, 300, 300); c.fillStyle = "#22252E"; c.fillRect(0, 0, 300, 150); ecrire(c, n, 150, 160, 270, 260, "#FFF3D8"); c.fillStyle = "#0A0B0E"; c.fillRect(0, 146, 300, 8);
});
/** Écran d'appel vidéo : le bandeau du bas (raccrocher, micro) sur fond transparent, sans logo. */
export const texAppel = (): THREE.CanvasTexture => texture("pull-appel", 480, 860, (c) => {
  c.clearRect(0, 0, 480, 860);
  c.fillStyle = "rgba(10,14,24,0.55)"; rr(c, 110, 18, 260, 58, 29); c.fill(); ecrire(c, "Papa", 240, 49, 200, 38, "#FFFFFF");
  c.fillStyle = "#E8413A"; c.beginPath(); c.arc(240, 790, 42, 0, 7); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 13; c.lineCap = "round"; c.beginPath(); c.arc(240, 812, 28, PI + 0.5, -0.5); c.stroke();
  for (const x of [120, 360]) { c.fillStyle = "rgba(255,255,255,0.3)"; c.beginPath(); c.arc(x, 790, 32, 0, 7); c.fill(); }
});
export const texEtiquette = (s: string): THREE.CanvasTexture => texture(`pull-prix-${s}`, 300, 180, (c) => {
  c.fillStyle = "#FFE14A"; c.fillRect(0, 0, 300, 180); c.strokeStyle = "#23303E"; c.lineWidth = 10; rr(c, 10, 10, 280, 160, 14); c.stroke(); ecrire(c, s, 150, 96, 240, 120, "#C8302E");
});
export const texColis = (): THREE.CanvasTexture => texture("pull-colis", 420, 260, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 420, 260); c.strokeStyle = "#23303E"; c.lineWidth = 6; c.strokeRect(8, 8, 404, 244); ecrire(c, "TRÈS LOIN", 210, 90, 340, 84, "#C8302E", undefined, MAIN); c.strokeStyle = "#8A97A4"; c.lineWidth = 7; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(50, 158 + i * 32); c.lineTo(300 - i * 40, 158 + i * 32); c.stroke(); }
});
