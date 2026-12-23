/** « Le mur » — textures dessinées au canevas (aucune image externe, aucun logo) : traces de ballon et craie sur le mur, panneaux, cadre de la vieille photo. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texPanneau, texture, type Ctx } from "../atelier/toile";
import { PI, alea } from "../fleurs/poses";

const rond = (c: Ctx, x: number, y: number, r: number, a: number): void => {
  c.strokeStyle = `rgba(70,52,44,${a})`; c.lineWidth = r * 0.3; c.beginPath(); c.arc(x, y, r * 0.82, 0, PI * 2); c.stroke();
  c.fillStyle = `rgba(88,68,58,${a * 0.5})`; c.beginPath(); c.arc(x, y, r * 0.8, 0, PI * 2); c.fill();
  c.strokeStyle = `rgba(250,236,214,${a * 0.5})`; c.lineWidth = r * 0.1; for (let i = 0; i < 5; i++) { const b = i * 1.256 + x; c.beginPath(); c.moveTo(x + Math.cos(b) * r * 0.3, y + Math.sin(b) * r * 0.3); c.lineTo(x + Math.cos(b) * r * 0.72, y + Math.sin(b) * r * 0.72); c.stroke(); }
};
const craie = (c: Ctx, P: Array<[number, number]>, l: number, a = 0.9): void => {
  for (let q = 0; q < 3; q++) { c.strokeStyle = `rgba(255,252,240,${a * (0.75 - 0.2 * q)})`; c.lineWidth = l * (1 - 0.25 * q); c.lineJoin = "round"; c.lineCap = "round"; c.beginPath(); P.forEach(([x, y], i) => { const X = x + (alea(i * 3 + q) - 0.5) * l * 0.7, Y = y + (alea(i * 5 + q) - 0.5) * l * 0.7; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.stroke(); }
};
/** Le mur vu de la rue : 14 u × 5,6 u, des centaines de ronds de ballon et un but à la craie (transparent). */
export const texMarques = (): THREE.CanvasTexture => texture("mur|marques", 1792, 717, (c) => {
  c.clearRect(0, 0, 1792, 717);
  const g = (i: number) => (alea(i) + alea(i + 0.37) + alea(i + 0.71)) / 3; // en cloche : le centre du but est le plus usé
  for (let i = 0; i < 260; i++) rond(c, 1792 * (0.5 + (g(i * 7.3) - 0.5) * 1.5), 717 * (0.62 + (g(i * 3.1 + 9) - 0.5) * 1.3), 32 + 7 * alea(i * 5), 0.16 + 0.3 * alea(i * 11));
  const X = (x: number) => 896 + x * 128, Y = (y: number) => 717 - y * 128;
  craie(c, [[X(-2.45), Y(0.04)], [X(-2.42), Y(1.5)], [X(-2.45), Y(3.05)], [X(0), Y(3.12)], [X(2.45), Y(3.05)], [X(2.42), Y(1.5)], [X(2.46), Y(0.04)]], 13);
});
/** Score à la craie : le mur gagne toujours. */
export const texScore = (): THREE.CanvasTexture => texture("mur|score", 640, 400, (c) => {
  c.clearRect(0, 0, 640, 400);
  ecrire(c, "MOI  0", 320, 110, 560, 150, "rgba(255,252,240,0.95)", undefined, MAIN, 900);
  ecrire(c, "MUR 312", 320, 275, 590, 150, "rgba(255,252,240,0.95)", undefined, MAIN, 900);
  craie(c, [[60, 360], [320, 352], [585, 364]], 9);
});
/** Panneau officiel corrigé à la peinture par un enfant. */
export const texInterdit = (): THREE.CanvasTexture => texture("mur|interdit", 720, 480, (c) => {
  c.fillStyle = "#F6F4EC"; rr(c, 0, 0, 720, 480, 30); c.fill();
  c.strokeStyle = "#C8242E"; c.lineWidth = 22; rr(c, 20, 20, 680, 440, 22); c.stroke();
  ecrire(c, "JEUX DE BALLON", 360, 120, 600, 88, "#23262E");
  ecrire(c, "INTERDITS", 360, 235, 600, 112, "#C8242E");
  c.strokeStyle = "#1E7A3E"; c.lineWidth = 20; c.lineCap = "round"; c.beginPath(); c.moveTo(80, 250); c.lineTo(380, 218); c.lineTo(645, 244); c.stroke();
  ecrire(c, "OBLIGATOIRES", 360, 372, 610, 112, "#1E7A3E", undefined, MAIN, 900);
});
export const texCamion = (): THREE.CanvasTexture => texPanneau({ lignes: ["ON EMPORTE", "TOUT !"], fond: "#F07A22", encre: "#FFF8EA", bord: "#FFF8EA", ratio: 0.87, neuf: true });
export const texCarton = (): THREE.CanvasTexture => texPanneau({ lignes: ["MEILLEUR", "POTE"], fond: "#C89A62", encre: "#4A2E1A", bord: "#B8302A", titre: "FRAGILE", ratio: 0.8, police: MAIN });
export const texIci = (): THREE.CanvasTexture => texPanneau({ lignes: ["ICI, ON", "RENVOIE TOUT"], fond: "#8A5A34", encre: "#FFF2D0", bord: "#5E3A20", ratio: 0.33, police: MAIN });
/** Une branche d'étoile en tissu bleu, avec ses points de couture (pointe en haut). */
export const texBranche = (): THREE.CanvasTexture => texture("mur|branche", 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256); const p: Array<[number, number]> = [[128, 4], [186, 177], [128, 252], [70, 177]];
  c.fillStyle = "#2B62D8"; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  c.strokeStyle = "#FFFFFF"; c.lineWidth = 8; c.setLineDash([18, 13]); c.beginPath(); c.moveTo(88, 170); c.lineTo(128, 44); c.lineTo(168, 170); c.stroke(); c.setLineDash([]);
});
/** Contour dentelé d'un vieux tirage : centre transparent. */
export const texPhoto = (): THREE.CanvasTexture => texture("mur|photo", 720, 1280, (c) => {
  c.clearRect(0, 0, 720, 1280);
  c.fillStyle = "#5C4632"; c.fillRect(0, 0, 720, 1280);
  c.fillStyle = "#F4EEDF"; c.fillRect(26, 40, 668, 1200);
  c.fillStyle = "#5C4632";
  for (let i = 0; i < 40; i++) for (const x of [26, 694]) { c.beginPath(); c.arc(x, 55 + i * 30, 9, 0, PI * 2); c.fill(); }
  for (let i = 0; i < 22; i++) for (const y of [40, 1240]) { c.beginPath(); c.arc(42 + i * 30.3, y, 9, 0, PI * 2); c.fill(); }
  c.clearRect(74, 150, 572, 1010);
  ecrire(c, "Rosa, 1968", 360, 100, 420, 66, "#4A3A2C", undefined, MAIN, 700);
  c.fillStyle = "#2E2620"; for (const [x, y, sx, sy] of [[74, 150, 1, 1], [646, 150, -1, 1], [74, 1160, 1, -1], [646, 1160, -1, -1]]) { c.beginPath(); c.moveTo(x - 22 * sx, y - 22 * sy); c.lineTo(x + 58 * sx, y - 22 * sy); c.lineTo(x - 22 * sx, y + 58 * sy); c.closePath(); c.fill(); }
});
