/** Lieu « retour » : textures (canevas, aucune image externe) : fond du portrait du mari, bande de pierre fraîchement taillée (SANS aucune lettre : le prénom reste à lui), paillasson, plaque de rue. */
import type * as THREE from "three";
import { ecrire, rr, texture, user, type Ctx } from "../../toile";

const R = (c: Ctx, x: number, y: number, l: number, h: number, r: number, k: string) => { c.fillStyle = k; rr(c, x, y, l, h, r); c.fill(); };
/** Fond du portrait (l / h = 0,8) : le visage lui-même est la texture de visage du film, posée dessus (`photoMari`) : ce sont exactement les yeux de sa fille. */
export const RATIO_MARI = 0.8;
export const texMari = (): THREE.CanvasTexture => texture("lcr-mari", 512, 640, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#F4E4C0"); g.addColorStop(1, "#D8B888"); c.fillStyle = g; c.fillRect(0, 0, 512, 640);
  R(c, 62, 452, 388, 240, 60, "#7A4A34"); c.fillStyle = "#F6F0E2"; c.beginPath(); c.moveTo(196, 448); c.lineTo(316, 448); c.lineTo(256, 580); c.fill(); R(c, 240, 470, 32, 130, 8, "#2E7A6A"); R(c, 206, 420, 100, 60, 16, "#C8946C");
  R(c, 92, 74, 328, 356, 34, "#E8E2D6"); // les cheveux blancs dépassent autour du visage
});
/** Bande de pierre claire, taillée de frais : un filet, une feuille à chaque bout, des coups de ciseau. Au milieu, là où est le prénom, rien n'est dessiné : c'est sa main qu'on voit. */
export const RATIO_BANDE = 2.3;
export const texBande = (): THREE.CanvasTexture => texture("lcr-bande", 690, 300, (c) => {
  const g = c.createLinearGradient(0, 0, 690, 300); g.addColorStop(0, "#E4DDCE"); g.addColorStop(1, "#CFC7B6"); c.fillStyle = g; c.fillRect(0, 0, 690, 300);
  c.strokeStyle = "rgba(120,108,90,0.35)"; c.lineWidth = 4; for (let i = 0; i < 46; i++) { const x = (i * 137) % 690, y = (i * 71) % 300; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 22, y - 14); c.stroke(); }
  c.strokeStyle = "#5A5246"; c.lineWidth = 7; rr(c, 14, 14, 662, 272, 26); c.stroke();
  c.fillStyle = "#4A4438"; for (const s of [-1, 1]) for (const [dx, dy, a] of [[0, 0, 0.5], [26, 34, 1.1], [26, -34, -0.1]]) { c.save(); c.translate(345 + s * (292 - dx), 150 + dy); c.rotate(s * a); c.beginPath(); c.ellipse(0, 0, 21, 9, 0, 0, 7); c.fill(); c.restore(); }
});
/** Le paillasson (l / h = 1,9). */
export const RATIO_PAILLASSON = 1.9;
export const texPaillasson = (): THREE.CanvasTexture => texture("lcr-paillasson", 760, 400, (c) => {
  c.fillStyle = "#B98A4E"; c.fillRect(0, 0, 760, 400); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? "rgba(80,50,20,0.16)" : "rgba(255,226,170,0.16)"; c.fillRect((i * 97) % 760, (i * 53) % 400, 14, 4); }
  c.strokeStyle = "#3E5E3A"; c.lineWidth = 20; rr(c, 24, 24, 712, 352, 18); c.stroke(); ecrire(c, "BIENVENUE", 380, 204, 600, 150, "#3A2A1A"); user(c, 760, 400, 9, 0.8);
});
/** Plaque de rue émaillée (3,2) et numéro. */
export const texRue = (): THREE.CanvasTexture => texture("lcr-rue", 640, 200, (c) => { c.fillStyle = "#1F4E86"; c.fillRect(0, 0, 640, 200); c.strokeStyle = "#F4F2EA"; c.lineWidth = 9; rr(c, 14, 14, 612, 172, 16); c.stroke(); ecrire(c, "RUE DU PUITS", 320, 104, 540, 96, "#F8F6EE"); });
export const texNumero = (): THREE.CanvasTexture => texture("lcr-7", 200, 200, (c) => { c.clearRect(0, 0, 200, 200); R(c, 14, 14, 172, 172, 30, "#1F4E86"); c.strokeStyle = "#F4F2EA"; c.lineWidth = 9; rr(c, 22, 22, 156, 156, 24); c.stroke(); ecrire(c, "7", 100, 106, 120, 120, "#F8F6EE"); });
