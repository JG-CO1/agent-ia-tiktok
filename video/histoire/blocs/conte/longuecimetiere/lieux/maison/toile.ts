/** Lieu « maison » : textures (canevas, aucune image externe) : calendrier, étiquettes, lettres, listes, fiche et enseigne de la bibliothèque. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user } from "../../toile";

/** Page de calendrier (0,86) : le 12 mars entouré, ou « DIMANCHE ». */
export const texJour = (haut: string, bas: string, rond = false): THREE.CanvasTexture => texture(`lcm-jour-${haut}-${bas}`, 516, 600, (c) => {
  c.fillStyle = "#FDFBF4"; c.fillRect(0, 0, 516, 600); c.fillStyle = "#C2452F"; c.fillRect(0, 0, 516, 170); ecrire(c, haut, 258, 92, 440, 120, "#FFFFFF"); ecrire(c, bas, 258, 380, 400, 270, "#2E2824");
  if (rond) { c.strokeStyle = "#E0382A"; c.lineWidth = 20; c.lineCap = "round"; c.beginPath(); c.ellipse(258, 376, 200, 170, -0.1, 0.3, 6.9); c.stroke(); }
});
/** Étiquette de pot, écrite à la main (1,5). */
export const texEtiquette = (l1: string, l2: string, encre = "#8A2A2A"): THREE.CanvasTexture => texture(`lcm-et-${l1}-${l2}`, 480, 320, (c) => {
  c.fillStyle = "#FBF3DC"; c.fillRect(0, 0, 480, 320); user(c, 480, 320, 5, 0.3); c.strokeStyle = encre; c.lineWidth = 9; rr(c, 18, 18, 444, 284, 22); c.stroke();
  if (l1) { ecrire(c, l1, 240, 104, 400, 84, "#4A3424", undefined, MAIN); ecrire(c, l2, 240, 206, 400, 100, encre, undefined, MAIN); } else ecrire(c, l2, 240, 160, 400, 120, encre, undefined, MAIN);
});
/** Une lettre : des lignes d'écriture serrée (0,75). `g` = graine. */
export const texLettre = (g: number): THREE.CanvasTexture => texture(`lcm-lettre-${g}`, 420, 560, (c) => {
  c.fillStyle = ["#FBF6E6", "#F6EFDA", "#F4F1EA"][g % 3]; c.fillRect(0, 0, 420, 560); user(c, 420, 560, g, 0.4); c.strokeStyle = ["#3A4A7A", "#4A3A34"][g % 2]; c.lineWidth = 5; c.lineCap = "round";
  for (let i = 0; i < 11; i++) { const y = 70 + i * 40, l = i === 10 ? 150 : 300 - ((i * 53 + g * 31) % 70); c.beginPath(); c.moveTo(56, y); for (let x = 0; x < l; x += 7) c.lineTo(56 + x, y + 9 * Math.sin(x * 0.42 + i * 2 + g) * (0.6 + 0.4 * Math.sin(x * 0.09 + g))); c.stroke(); }
});
/** Une liste de courses : tout y est en double (0,6). */
export const texListe = (g: number): THREE.CanvasTexture => texture(`lcm-liste-${g}`, 420, 700, (c) => {
  c.fillStyle = "#FFF9E0"; c.fillRect(0, 0, 420, 700); user(c, 420, 700, g + 9, 0.3); c.strokeStyle = "rgba(90,140,200,0.35)"; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 170 + i * 80); c.lineTo(420, 170 + i * 80); c.stroke(); }
  ecrire(c, "COURSES", 210, 80, 340, 74, "#C2452F", undefined, MAIN); (g % 2 ? ["2 citrons", "2 œufs", "2 cahiers", "2 bonnets", "du sucre"] : ["des citrons", "encore des citrons", "laine rouge", "laine rouge", "2 bougies"]).forEach((s, i) => ecrire(c, s, 210, 210 + i * 96, 360, 62, "#3A3A5A", undefined, MAIN));
});
/** La fiche de prêt déroulée (0,5) : des dates tamponnées, puis le tampon rouge. */
export const texFiche = (): THREE.CanvasTexture => texture("lcm-fiche", 520, 1040, (c) => {
  c.fillStyle = "#FBF4DE"; c.fillRect(0, 0, 520, 1040); user(c, 520, 1040, 21, 0.4); ecrire(c, "À RENDRE", 260, 70, 420, 84, "#2E4A3A"); c.strokeStyle = "rgba(40,70,55,0.5)"; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(40, 130 + i * 98); c.lineTo(480, 130 + i * 98); c.stroke(); }
  for (let i = 0; i < 8; i++) { c.save(); c.translate(150 + 200 * (i % 2), 180 + i * 98); c.rotate(0.1 * Math.sin(i * 2)); ecrire(c, ["MARS", "AVRIL", "MAI", "JUIN"][i % 4], 0, 0, 170, 52, "rgba(60,70,120,0.7)"); c.restore(); }
  c.save(); c.translate(260, 590); c.rotate(-0.16); c.strokeStyle = "#C8281E"; c.lineWidth = 16; rr(c, -232, -150, 464, 300, 26); c.fillStyle = "rgba(255,246,226,0.92)"; c.fill(); c.stroke(); ecrire(c, "11 ANS", 0, -58, 400, 130, "#C8281E"); ecrire(c, "DE RETARD", 0, 66, 400, 90, "#C8281E"); c.restore();
});
/** Enseigne de bois (5,2). */
export const texEnseigne = (mot: string): THREE.CanvasTexture => texture(`lcm-ens-${mot}`, 1040, 200, (c) => { const g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, "#2E5A44"); g.addColorStop(1, "#224434"); c.fillStyle = g; c.fillRect(0, 0, 1040, 200); c.strokeStyle = "#D8B45A"; c.lineWidth = 9; rr(c, 16, 16, 1008, 168, 20); c.stroke(); ecrire(c, mot, 520, 106, 920, 128, "#F6E8C0"); });
/** Couverture du livre en retard (0,72). */
export const texLivre = (): THREE.CanvasTexture => texture("lcm-livre", 360, 500, (c) => { c.fillStyle = "#A8382E"; c.fillRect(0, 0, 360, 500); user(c, 360, 500, 33, 0.6); c.strokeStyle = "#E8C46A"; c.lineWidth = 8; rr(c, 22, 22, 316, 456, 14); c.stroke(); ecrire(c, "MILLE", 180, 150, 270, 90, "#F6E2A8"); ecrire(c, "PRÉNOMS", 180, 250, 270, 84, "#F6E2A8"); c.fillStyle = "#E8C46A"; c.beginPath(); c.arc(180, 380, 34, 0, 7); c.fill(); });
