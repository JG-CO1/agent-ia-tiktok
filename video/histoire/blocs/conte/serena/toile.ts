/** Textures partagées de Serena Williams (canevas, aucune image externe, aucun logo, aucune marque) : filet, grillage, tableau, écran de télé, panneau. */
import type * as THREE from "three";
import { POLICE, ecrire, rr, texture } from "../atelier/toile";

export { texChiffre, texFoule, texMot, texUne } from "../bolt/toile";
/** Mailles de filet, fond transparent. `trous` : mailles arrachées (Compton). À poser avec `alpha: true`. */
export const texFilet = (trous = false): THREE.CanvasTexture => texture(`se-filet|${trous}`, 1024, 256, (c) => {
  c.clearRect(0, 0, 1024, 256); c.strokeStyle = "#1E2228"; c.lineWidth = 3; for (let x = 0; x <= 1024; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); } for (let y = 0; y <= 256; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
  if (trous) for (const [x, y, w, h] of [[120, 90, 130, 120], [430, 40, 90, 216], [690, 130, 170, 90], [900, 20, 60, 110]] as const) { c.clearRect(x, y, w, h); c.beginPath(); c.moveTo(x + 8, y); c.lineTo(x + 26, y + h * 0.45); c.moveTo(x + w - 10, y); c.lineTo(x + w - 34, y + h * 0.6); c.stroke(); }
});
/** Grillage losange de terrain public, fond transparent. À poser avec `alpha: true`. */
export const texGrillage = (c0 = "#8A949C"): THREE.CanvasTexture => texture(`se-gril|${c0}`, 1024, 512, (c) => { c.clearRect(0, 0, 1024, 512); c.strokeStyle = c0; c.lineWidth = 3.5; for (let i = -512; i < 1024; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 512, 512); c.moveTo(i + 512, 0); c.lineTo(i, 512); c.stroke(); } });
/** Tableau lumineux de stade : `gros` au milieu (« 2002 », « 23 », « N° 1 »), petites lignes en haut et en bas. Uniquement ce que la voix dit. */
export const texTableau = (gros: string, haut = "", bas = "", c1 = "#FFD84A", fond = "#0E1626"): THREE.CanvasTexture => texture(`se-tab|${gros}|${haut}|${bas}|${c1}|${fond}`, 1024, 576, (c) => {
  c.fillStyle = fond; rr(c, 0, 0, 1024, 576, 28); c.fill(); c.strokeStyle = "#3A4660"; c.lineWidth = 12; rr(c, 14, 14, 996, 548, 20); c.stroke();
  const y = haut && bas ? 292 : haut ? 336 : bas ? 240 : 296; if (haut) ecrire(c, haut, 512, 92, 920, 84, "#DCE6F4", undefined, POLICE); ecrire(c, gros, 512, y, 930, haut && bas ? 260 : 320, c1, undefined, POLICE); if (bas) ecrire(c, bas, 512, 492, 930, 84, "#7CF0D0", undefined, POLICE);
});
/** Panneau peint (nom d'un terrain, d'une maison) : lignes de texte, liseré. */
export const texPanneau = (lignes: string[], fond = "#1E5A8A", encre = "#FFFFFF"): THREE.CanvasTexture => texture(`se-pan|${lignes.join("/")}|${fond}|${encre}`, 1024, 448, (c) => { c.fillStyle = fond; rr(c, 0, 0, 1024, 448, 30); c.fill(); c.strokeStyle = encre; c.lineWidth = 10; rr(c, 20, 20, 984, 408, 20); c.stroke(); const h = 370 / lignes.length; lignes.forEach((l, i) => ecrire(c, l, 512, 42 + h * (i + 0.5), 930, Math.min(170, h * 0.82), encre, undefined, POLICE)); });
/** Écran de télé des années 80 : un court, deux silhouettes, une balle. `u` = instant (0..1) ; `cheque` : la championne et son grand chèque de 40 000 dollars. */
export const texTele = (u: number, cheque = false): THREE.CanvasTexture => { const k = Math.round(u * 12); return texture(`se-tele|${k}|${cheque}`, 512, 384, (c) => {
  c.fillStyle = cheque ? "#3A6EA8" : "#2E7A5A"; c.fillRect(0, 0, 512, 384); if (!cheque) { c.strokeStyle = "#F4F4EC"; c.lineWidth = 6; c.beginPath(); c.moveTo(110, 90); c.lineTo(402, 90); c.lineTo(480, 350); c.lineTo(32, 350); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(70, 200); c.lineTo(442, 200); c.stroke(); }
  const corps = (x: number, y: number, e: number, t: string) => { c.fillStyle = t; c.fillRect(x - 16 * e, y - 50 * e, 32 * e, 50 * e); c.fillStyle = "#E8B894"; c.fillRect(x - 13 * e, y - 78 * e, 26 * e, 26 * e); };
  if (cheque) { corps(256, 330, 3, "#FFFFFF"); c.fillStyle = "#FBF6E0"; rr(c, 70, 214, 372, 130, 8); c.fill(); c.strokeStyle = "#2A3A5A"; c.lineWidth = 6; rr(c, 80, 224, 352, 110, 6); c.stroke(); ecrire(c, "40 000 $", 256, 282, 320, 84, "#1E3A2A", undefined, POLICE); }
  else { const v = k / 12, b = v < 0.5 ? v * 2 : 2 - v * 2; corps(200 + 60 * v, 150, 0.9, "#FFFFFF"); corps(320 - 60 * v, 330, 1.5, "#FFFFFF"); c.fillStyle = "#F0FF5A"; c.beginPath(); c.arc(220 + 80 * b, 120 + 150 * b, 6 + 5 * b, 0, 7); c.fill(); }
  c.fillStyle = "rgba(0,0,0,0.13)"; for (let y = 0; y < 384; y += 6) c.fillRect(0, y, 512, 2);
}); };
