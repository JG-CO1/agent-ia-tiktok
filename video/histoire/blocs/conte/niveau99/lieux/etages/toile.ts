/** Lieu « etages » : les panneaux d'histoire, le dessin d'enfant, le compteur d'appels, le reflet du miroir (canevas, aucune image externe, aucune marque). */
import type { CanvasTexture } from "three";
import { MAIN, POLICE, bonhomme, ecrire, rr, texture, user } from "../../toile";

/** Le panneau d'un étage, le même bois peint qu'au premier (« 1er ÉTAGE : FRAPPEZ FORT »). Hauteur / largeur = 0,5. */
export const RATIO_ETAGE = 0.5;
export const texEtage = (n: 2 | 3): CanvasTexture => texture(`n99-etages-panneau|${n}`, 1024, 512, (c) => {
  c.fillStyle = "#F2ECDC"; c.fillRect(0, 0, 1024, 512); user(c, 1024, 512, 40 + n);
  c.strokeStyle = "#24406E"; c.lineWidth = 20; rr(c, 22, 22, 980, 468, 26); c.stroke(); c.fillStyle = "#24406E"; rr(c, 22, 22, 980, 176, 26); c.fill();
  ecrire(c, `${n}e ÉTAGE`, 512, 116, 800, 138, "#F2ECDC"); ecrire(c, n === 2 ? "NE BOUGEZ PAS" : "SILENCE", 512, 342, 890, 190, "#1E2A44");
});
/** La plaque sous le miroir. Hauteur / largeur = 0,26. */
export const RATIO_PLAQUE = 0.26;
export const texPlaque = (): CanvasTexture => texture("n99-etages-plaque", 1024, 266, (c) => {
  c.fillStyle = "#33415E"; c.fillRect(0, 0, 1024, 266); c.strokeStyle = "#C9D6EA"; c.lineWidth = 10; rr(c, 18, 18, 988, 230, 16); c.stroke();
  ecrire(c, "NE PAS DÉCROCHER", 512, 140, 900, 128, "#F1F5FB");
});
/** Le compteur d'appels manqués de la 60. Hauteur / largeur = 0,62. */
export const RATIO_APPELS = 0.62;
export const texAppels = (n: number): CanvasTexture => texture(`n99-etages-appels|${n}`, 768, 476, (c) => {
  c.fillStyle = "#EFE8D6"; c.fillRect(0, 0, 768, 476); user(c, 768, 476, 23, 0.5); c.strokeStyle = "#17606E"; c.lineWidth = 22; c.strokeRect(14, 14, 740, 448);
  ecrire(c, "APPELS MANQUÉS", 384, 108, 640, 92, "#17606E");
  const s = String(n).padStart(4, "0"); for (let i = 0; i < 4; i++) { c.fillStyle = "#27333C"; rr(c, 78 + i * 158, 186, 138, 210, 18); c.fill(); c.fillStyle = "rgba(255,255,255,0.10)"; c.fillRect(78 + i * 158, 186, 138, 104); ecrire(c, s[i], 147 + i * 158, 296, 120, 190, "#F6F2E6"); c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect(78 + i * 158, 289, 138, 5); }
});
/** Un dessin d'enfant : une grande, un petit, « POUR MAMAN ». Hauteur / largeur = 0,8. */
export const RATIO_DESSIN = 0.8;
export const texDessin = (): CanvasTexture => texture("n99-etages-dessin", 640, 512, (c) => {
  c.fillStyle = "#FBF8EE"; c.fillRect(0, 0, 640, 512); c.strokeStyle = "#7FA878"; c.lineWidth = 16; c.lineCap = "round"; c.beginPath(); for (let x = 30; x < 620; x += 22) { c.moveTo(x, 408); c.lineTo(x + 10, 378); } c.stroke();
  c.strokeStyle = "#6FA3DC"; c.lineWidth = 12; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(520, 90, 24 + i * 17, 0, 7); c.stroke(); }
  bonhomme(c, 250, 400, 270, { peau: "#E9C2A2", poil: "#8A6A4E", haut: "#2A8494", bas: "#3C5C68", bras: 1 }); bonhomme(c, 400, 402, 160, { peau: "#EFC6A6", poil: "#8A6A4E", haut: "#7CC79A", bas: "#5A7AA6", bras: -1 });
  ecrire(c, "POUR MAMAN", 320, 458, 560, 84, "#22356B", undefined, MAIN);
});
/** Ce que le miroir montre derrière le 40 : l'autre bout de la galerie, flou. */
export const texReflet = (): CanvasTexture => texture("n99-etages-reflet", 512, 640, (c) => {
  const G = c.createLinearGradient(0, 0, 0, 640); for (const [k, q] of [[0, "#A9BDCF"], [0.6, "#BFD0DD"], [0.79, "#C6D4DF"], [0.8, "#B59E85"], [1, "#A58D74"]] as Array<[number, string]>) G.addColorStop(k, q);
  c.fillStyle = G; c.fillRect(0, 0, 512, 640); c.filter = "blur(5px)";
  for (let i = 0; i < 22; i++) { const x = 14 + (i % 5) * 104 + 8 * Math.sin(i * 3), y = 16 + Math.floor(i / 5) * 98; c.fillStyle = i % 3 ? "#8C7C6E" : "#E2E4E4"; c.fillRect(x, y, 68, 76); c.fillStyle = "#DCE5EC"; c.fillRect(x + 9, y + 9, 50, 58); c.fillStyle = "#B8C6D2"; c.beginPath(); c.arc(x + 34, y + 32, 12, 0, 7); c.fill(); c.fillRect(x + 18, y + 47, 32, 20); }
  c.filter = "none"; c.fillStyle = "rgba(226,238,250,0.34)"; c.fillRect(0, 0, 512, 640);
});
/** Deux traits de lumière en travers de la vitre (fond transparent). */
export const texEclatVitre = (): CanvasTexture => texture("n99-etages-vitre", 256, 320, (c) => {
  c.clearRect(0, 0, 256, 320); c.fillStyle = "rgba(255,255,255,0.75)"; for (const [x, l] of [[20, 46], [92, 16], [206, 26]]) { c.beginPath(); c.moveTo(x + 90, 0); c.lineTo(x + 90 + l, 0); c.lineTo(x - 60 + l, 320); c.lineTo(x - 60, 320); c.fill(); }
});
void POLICE;
