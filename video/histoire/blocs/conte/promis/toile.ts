/** « Règle n°21 » (promis) — textures dessinées (canevas, aucune image externe, aucune marque) : tarif du coiffeur, calendrier de l'avent, dessin d'enfant. */
import * as THREE from "three";
import { MAIN, ecrire, rr, texture, user } from "../atelier/toile";

export const texTarif = (): THREE.CanvasTexture => texture("pro-tarif", 440, 600, (c) => {
  c.fillStyle = "#23404A"; c.fillRect(0, 0, 440, 600);
  c.strokeStyle = "#E8B54A"; c.lineWidth = 12; rr(c, 14, 14, 412, 572, 18); c.stroke();
  ecrire(c, "TARIFS", 220, 80, 340, 74, "#FFE4A0");
  ["Coupe", "Barbe", "Promesse"].forEach((l, i) => { ecrire(c, l, 220, 190 + i * 130, 330, 56, "#FFFFFF", undefined, MAIN); ecrire(c, ["12 €", "8 €", "à vie"][i], 220, 244 + i * 130, 330, 46, "#FFD060", undefined, MAIN); });
});
export const texCalendrier = (): THREE.CanvasTexture => texture("pro-cal", 420, 530, (c) => {
  c.fillStyle = "#FFFBEF"; c.fillRect(0, 0, 420, 530); user(c, 420, 530, 9, 0.4);
  c.fillStyle = "#1F5A4C"; c.fillRect(0, 0, 420, 130);
  ecrire(c, "DÉCEMBRE", 210, 70, 360, 70, "#FFFBEF");
  ecrire(c, "24", 210, 310, 340, 260, "#23303E");
  ecrire(c, "papa ?", 210, 470, 260, 58, "#3A6AB8", undefined, MAIN);
});
/** Dessin d'enfant : la montagne, papa, Lina et le fil entre les deux. */
export const texEnfant = (): THREE.CanvasTexture => texture("pro-dessin", 512, 400, (c) => {
  c.fillStyle = "#FBF6E8"; c.fillRect(0, 0, 512, 400); user(c, 512, 400, 5, 0.4);
  c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = "#6A8AC0"; c.lineWidth = 10; c.beginPath(); c.moveTo(250, 250); c.lineTo(370, 80); c.lineTo(490, 250); c.stroke();
  const bon = (x: number, y: number, h: number, col: string) => { c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.arc(x, y - h, h * 0.26, 0, 7); c.moveTo(x, y - h * 0.74); c.lineTo(x, y - h * 0.3); c.moveTo(x, y - h * 0.3); c.lineTo(x - h * 0.2, y); c.moveTo(x, y - h * 0.3); c.lineTo(x + h * 0.2, y); c.moveTo(x - h * 0.28, y - h * 0.5); c.lineTo(x + h * 0.28, y - h * 0.62); c.stroke(); };
  bon(90, 350, 120, "#2E8A5A"); bon(380, 170, 90, "#2E4A8A");
  c.strokeStyle = "#E8182C"; c.lineWidth = 7; c.beginPath(); c.moveTo(124, 276); c.quadraticCurveTo(240, 300, 354, 122); c.stroke();
  c.fillStyle = "#F2C23C"; c.beginPath(); c.arc(90, 80, 36, 0, 7); c.fill();
});
