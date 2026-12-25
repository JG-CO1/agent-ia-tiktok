/** Textures communes du film (canevas, aucune image externe) : l'œil peint, le panneau de la règle, l'enseigne du kiosque. Un lieu met les siennes dans son dossier. */
import type { CanvasTexture } from "three";
import { ecrire, rr, texture, type Ctx } from "../atelier/toile";

export { MAIN, POLICE, ecrire, rr, texHalo, texHaloChaud, texPanneau as texAffiche, texture, user, type Ctx } from "../atelier/toile";
export { RATIO_GLACES, texGlaces } from "../plage/toile";

/** L'œil peint à la main par un enfant de cinq ans : ovale blanc un peu de travers, iris bleu, pupille, trois cils, une coulure. Fond transparent, 1:1. */
export function texOeil(): CanvasTexture {
  return texture("lm-oeil", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.translate(128, 132); c.rotate(-0.09);
    c.fillStyle = "#1C2A44"; c.beginPath(); c.ellipse(0, 0, 112, 84, 0, 0, 7); c.fill();
    c.fillStyle = "#FFFDF4"; c.beginPath(); c.ellipse(2, 1, 99, 71, 0.03, 0, 7); c.fill();
    c.fillStyle = "#2E7AB8"; c.beginPath(); c.ellipse(10, 4, 47, 50, 0, 0, 7); c.fill();
    c.fillStyle = "#12182A"; c.beginPath(); c.ellipse(12, 5, 25, 28, 0, 0, 7); c.fill();
    c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(1, -12, 11, 10, 0, 0, 7); c.fill();
    c.strokeStyle = "#1C2A44"; c.lineWidth = 12; c.lineCap = "round";
    for (const [x, a] of [[-58, -0.5], [-4, -0.05], [54, 0.45]]) { c.beginPath(); c.moveTo(x, -76 + Math.abs(x) * 0.2); c.lineTo(x + a * 26, -112 + Math.abs(x) * 0.16); c.stroke(); }
    c.fillStyle = "#1C2A44"; rr(c, 34, 74, 9, 40, 4); c.fill();
  });
}
/** Silhouette de dos devant des vagues, barrée de rouge. */
function interdit(c: Ctx, x: number, y: number, r: number): void {
  c.strokeStyle = "#2E7AB8"; c.lineWidth = r * 0.09; c.lineCap = "round";
  for (const dy of [0.3, 0.5]) { c.beginPath(); for (let a = -0.8; a <= 0.8; a += 0.04) { const yy = y + dy * r + Math.sin(a * 11) * r * 0.06; if (a === -0.8) c.moveTo(x + a * r, yy); else c.lineTo(x + a * r, yy); } c.stroke(); }
  c.fillStyle = "#1A1A22"; c.beginPath(); c.arc(x, y - 0.5 * r, 0.19 * r, 0, 7); c.fill();
  for (const [dx, dy, w, h] of [[-0.25, -0.27, 0.5, 0.52], [-0.4, -0.25, 0.12, 0.46], [0.28, -0.25, 0.12, 0.46], [-0.22, 0.24, 0.19, 0.5], [0.03, 0.24, 0.19, 0.5]]) { rr(c, x + dx * r, y + dy * r, w * r, h * r, 0.06 * r); c.fill(); }
  c.strokeStyle = "#D42A2A"; c.lineWidth = 0.17 * r; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(x - 0.7 * r, y - 0.7 * r); c.lineTo(x + 0.7 * r, y + 0.7 * r); c.stroke();
}
/** « INTERDIT DE TOURNER LE DOS À LA MER », hauteur / largeur = 1,25. */
export const RATIO_REGLE = 1.25;
export function texRegle(): CanvasTexture {
  return texture("lm-regle", 640, 800, (c) => {
    c.fillStyle = "#F6F2E4"; c.fillRect(0, 0, 640, 800);
    c.strokeStyle = "#1E3A6A"; c.lineWidth = 18; rr(c, 16, 16, 608, 768, 34); c.stroke();
    interdit(c, 320, 268, 186);
    ecrire(c, "INTERDIT DE TOURNER", 320, 566, 540, 84, "#1A1A22");
    ecrire(c, "LE DOS À LA MER", 320, 682, 540, 100, "#C42020");
  });
}
