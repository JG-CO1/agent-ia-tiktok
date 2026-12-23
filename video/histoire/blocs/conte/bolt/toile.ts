/** Textures partagées d'Usain Bolt (canevas, aucune image externe, aucun logo, aucune marque) : chrono, numéro de couloir, dossard, une de journal, foule lointaine. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture } from "../atelier/toile";

export { texFoule } from "../zidane/toile";
/** Chronomètre lumineux : « 9,69 », ligne du haut (« 100 M »), ligne du bas (« RECORD DU MONDE » : seulement quand la voix le dit). */
export const texChrono = (temps: string, haut = "", bas = "", c1 = "#FFD84A"): THREE.CanvasTexture => texture(`bo-chrono|${temps}|${haut}|${bas}|${c1}`, 1024, 512, (c) => {
  c.fillStyle = "#0C0F16"; rr(c, 0, 0, 1024, 512, 30); c.fill(); c.strokeStyle = "#343C4C"; c.lineWidth = 12; rr(c, 14, 14, 996, 484, 22); c.stroke();
  const y = haut && bas ? 256 : haut ? 300 : bas ? 210 : 262; if (haut) ecrire(c, haut, 512, 84, 900, 74, "#C8D4E4", undefined, POLICE); ecrire(c, temps, 512, y, 940, haut && bas ? 230 : 290, c1, undefined, POLICE); if (bas) ecrire(c, bas, 512, 430, 930, 84, "#7CF0A0", undefined, POLICE);
});
/** Chiffre seul, fond transparent : numéro de couloir au sol, numéro de dossard. */
export const texChiffre = (n: number | string, encre = "#FFFFFF"): THREE.CanvasTexture => texture(`bo-n|${n}|${encre}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); ecrire(c, String(n), 128, 138, 230, 220, encre, undefined, POLICE); });
/** Dossard de papier : un nom ou un numéro, deux épingles. Jamais de sponsor. */
export const texDossard = (mot: string): THREE.CanvasTexture => texture(`bo-dos|${mot}`, 512, 256, (c) => { c.fillStyle = "#FBFBF6"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#1E8A4A"; c.fillRect(0, 0, 512, 26); c.fillStyle = "#F4C82E"; c.fillRect(0, 230, 512, 26); ecrire(c, mot, 256, 134, 470, 150, "#16181E", undefined, POLICE); });
/** Une de journal : titre (paraphrase de la narration, jamais une citation), colonnes de lignes. */
export const texUne = (gros: string[], rubrique = "SPORT"): THREE.CanvasTexture => texture(`bo-une|${rubrique}|${gros.join("/")}`, 768, 1024, (c) => {
  c.fillStyle = "#F2EBDC"; c.fillRect(0, 0, 768, 1024); c.fillStyle = "#1E8A4A"; c.fillRect(0, 0, 768, 96); ecrire(c, rubrique, 384, 50, 700, 70, "#FFFFFF", undefined, POLICE);
  gros.forEach((l, i) => ecrire(c, l, 384, 190 + i * 118, 710, 116, "#16181E", undefined, POLICE)); const y0 = 190 + gros.length * 118;
  c.fillStyle = "#B8AE9A"; for (let k = 0; k < 2; k++) for (let y = y0; y < 990; y += 26) c.fillRect(44 + k * 350, y, 300 + ((y * 7) % 40) - 20, 9);
});
/** Mot tracé à la craie ou au feutre (tableau de l'école, carnet du coach). */
export const texMot = (mots: string[], fond = "#2E5A46", encre = "#F4F2E8"): THREE.CanvasTexture => texture(`bo-mot|${mots.join("/")}|${fond}|${encre}`, 768, 512, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 768, 512); const h = 440 / mots.length; mots.forEach((m, i) => ecrire(c, m, 384, 36 + h * (i + 0.5), 700, Math.min(170, h * 0.8), encre, undefined, MAIN)); });
