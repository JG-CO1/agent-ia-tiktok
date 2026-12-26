/** Textures de la maison : le tableau brodé, les deux toises, l'ardoise de la cuisine, le dessin d'enfant, l'affiche de la rue, le chronomètre. Aucune marque. */
import type { CanvasTexture } from "three";
import { MAIN, POLICE, bonhomme, ecrire, rr, texture } from "../../toile";

/** « ICI ON SE SOUVIENT », au point de croix. */
export const texBrode = (): CanvasTexture => texture("n99m-brode", 1024, 420, (c) => {
  c.fillStyle = "#F6F1E2"; c.fillRect(0, 0, 1024, 420); c.fillStyle = "rgba(150,140,120,0.18)"; for (let x = 0; x < 1024; x += 8) for (let y = (x / 8) % 2 ? 0 : 4; y < 420; y += 8) c.fillRect(x, y, 4, 4);
  const croix = (x: number, y: number, q: string) => { c.strokeStyle = q; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 7, y - 7); c.lineTo(x + 7, y + 7); c.moveTo(x + 7, y - 7); c.lineTo(x - 7, y + 7); c.stroke(); };
  for (let i = 0; i < 49; i++) { const q = i % 4 < 2 ? "#3E7FA8" : "#4E9A7A"; croix(32 + i * 20, 32, q); croix(32 + i * 20, 388, q); } for (let i = 1; i < 18; i++) { const q = i % 4 < 2 ? "#3E7FA8" : "#4E9A7A"; croix(32, 32 + i * 20, q); croix(992, 32 + i * 20, q); }
  ecrire(c, "ICI ON SE SOUVIENT", 512, 212, 850, 132, "#2E4F86", undefined, POLICE);
  for (const x of [140, 884]) { c.fillStyle = "#4E9A7A"; c.fillRect(x - 4, 300, 8, 46); c.fillStyle = "#7FA6DA"; for (const [a, b] of [[-14, 292], [14, 292], [0, 276], [0, 306]]) { c.beginPath(); c.arc(x + a, b, 13, 0, 7); c.fill(); } }
});
/** Une toise : le prénom, le niveau, des traits de crayon. */
export const texToise = (nom: string, niveau: string, traits: number[], c0: string): CanvasTexture => texture(`n99m-toise|${nom}`, 256, 1024, (c) => {
  c.fillStyle = "#EFE6D2"; c.fillRect(0, 0, 256, 1024); c.fillStyle = c0; c.fillRect(0, 0, 256, 210); ecrire(c, nom, 128, 66, 220, 84, "#FFFFFF", undefined, POLICE); ecrire(c, niveau, 128, 152, 200, 96, "#FFFFFF", undefined, POLICE);
  c.fillStyle = "#6A6256"; for (let i = 0; i < 40; i++) { const y = 1010 - i * 20; c.fillRect(0, y, i % 5 ? 34 : 66, 4); }
  traits.forEach((t, i) => { const y = 1010 - t * 780; c.fillStyle = "#2E4F86"; c.fillRect(70, y, 150, 6); ecrire(c, `${i + 1}`, 190, y - 24, 60, 40, "#2E4F86", undefined, MAIN); });
});
/** L'ardoise des courses. */
export const texArdoise = (): CanvasTexture => texture("n99m-ardoise", 512, 640, (c) => {
  c.fillStyle = "#33424C"; c.fillRect(0, 0, 512, 640); c.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 9; i++) c.fillRect(20, 40 + i * 64, 470, 22);
  ecrire(c, "CE SOIR", 256, 84, 380, 86, "#F2F6F4", undefined, MAIN); ["PÂTES AU BEURRE", "BASILIC", "LAIT", "DORMIR TÔT"].forEach((t, i) => ecrire(c, t, 256, 206 + i * 98, 430, 62, i === 3 ? "#A9D6C4" : "#DCE8EE", undefined, MAIN));
});
/** Dessin d'enfant punaisé : deux bonshommes, un poing contre un poing. */
export const texDessin = (): CanvasTexture => texture("n99m-dessin", 512, 420, (c) => {
  c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 512, 420); c.fillStyle = "#BFE0F2"; c.fillRect(0, 0, 512, 250); c.fillStyle = "#A9D39A"; c.fillRect(0, 300, 512, 120);
  bonhomme(c, 176, 352, 230, { peau: "#EFC39C", poil: "#4A2C1A", haut: "#2E4A94", bas: "#56637E", bras: 1 }); bonhomme(c, 330, 352, 150, { peau: "#EFC39C", poil: "#4A2C1A", haut: "#FFE617", bas: "#3E70B6", bras: -1 });
  ecrire(c, "MON FRÈRE", 256, 390, 420, 50, "#2E4F86", undefined, MAIN);
});
/** Petite affiche de la rue, collée près de la porte. */
export const texAvis = (): CanvasTexture => texture("n99m-avis", 420, 560, (c) => {
  c.fillStyle = "#F1EFE4"; c.fillRect(0, 0, 420, 560); c.fillStyle = "#3F6C9A"; c.fillRect(0, 0, 420, 110); ecrire(c, "AVIS", 210, 60, 320, 86, "#FFFFFF", undefined, POLICE);
  ["LA BORNE", "EST OUVERTE", "JOUR ET NUIT"].forEach((t, i) => ecrire(c, t, 210, 190 + i * 76, 360, 56, "#2A3A54", undefined, POLICE)); c.fillStyle = "#9DB6D2"; rr(c, 160, 420, 100, 110, 16); c.fill(); c.fillStyle = "#F1EFE4"; c.beginPath(); c.arc(210, 462, 24, 0, 7); c.fill();
});
/** Le chronomètre : cadran rond, aiguille, « 0:01 ». Rien à voir avec les niveaux : plat, noir et blanc. */
export const texChrono = (s: number): CanvasTexture => texture(`n99m-chrono|${s}`, 512, 200, (c) => {
  c.clearRect(0, 0, 512, 200); c.fillStyle = "rgba(14,20,34,0.72)"; rr(c, 6, 6, 500, 188, 94); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 9; c.beginPath(); c.arc(100, 100, 58, 0, 7); c.stroke(); c.fillStyle = "#FFFFFF"; c.fillRect(90, 20, 20, 16);
  c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.moveTo(100, 100); c.arc(100, 100, 50, -Math.PI / 2, -Math.PI / 2 + (s * Math.PI) / 2); c.fill(); c.lineCap = "round"; c.beginPath(); c.moveTo(100, 100); c.lineTo(100 + 44 * Math.sin((s * Math.PI) / 2), 100 - 44 * Math.cos((s * Math.PI) / 2)); c.stroke();
  ecrire(c, `0:0${s}`, 325, 106, 270, 128, "#FFFFFF", undefined, POLICE);
});
/** Version 2 : le même, au centième (« 01.42 »). `n` = centièmes. */
export const texChrono100 = (n: number): CanvasTexture => texture(`n99m-chrono100|${n}`, 512, 200, (c) => {
  const s = n / 100, a = s * 2 * Math.PI; c.clearRect(0, 0, 512, 200); c.fillStyle = "rgba(14,20,34,0.78)"; rr(c, 6, 6, 500, 188, 94); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 9; c.beginPath(); c.arc(100, 100, 58, 0, 7); c.stroke(); c.fillStyle = "#FFFFFF"; c.fillRect(90, 20, 20, 16);
  c.lineCap = "round"; c.beginPath(); c.moveTo(100, 100); c.lineTo(100 + 46 * Math.sin(a), 100 - 46 * Math.cos(a)); c.stroke(); ecrire(c, `0${Math.floor(s)}.${String(n % 100).padStart(2, "0")}`, 325, 106, 290, 118, "#FFFFFF", undefined, POLICE);
});
