/** Textures partagées de Marie Curie (canevas, aucune image externe) : l'étiquette du NOM, une lettre manuscrite, un en-tête de journal inventé sans titre réel. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user } from "../atelier/toile";

/**
 * Le NOM, fil rouge du film : étiquette de papier crème, tracée à l'encre. `k` 0..1 = part déjà écrite (arrondi à 1/24 : peu de textures).
 * `barre` : ligne vide pointillée (le nom oublié).
 */
export const texNom = (nom = "Marie Curie", k = 1, o: { encre?: string; vide?: boolean } = {}): THREE.CanvasTexture => {
  const q = Math.round(k * 24) / 24;
  return texture(`curie-nom|${nom}|${q}|${o.encre ?? ""}|${o.vide ? 1 : 0}`, 1024, 256, (c) => {
    c.fillStyle = "#FBF4E0"; rr(c, 0, 0, 1024, 256, 22); c.fill();
    c.strokeStyle = "#C8B88E"; c.lineWidth = 8; rr(c, 10, 10, 1004, 236, 16); c.stroke();
    c.strokeStyle = "rgba(90,70,40,0.55)"; c.lineWidth = 5; c.setLineDash([16, 14]); c.beginPath(); c.moveTo(70, 206); c.lineTo(954, 206); c.stroke(); c.setLineDash([]);
    if (o.vide) return;
    c.save(); c.beginPath(); c.rect(0, 0, 60 + 910 * q, 256); c.clip();
    ecrire(c, nom, 512, 118, 880, 160, o.encre ?? "#1E2A5A", undefined, MAIN, 700);
    c.restore();
    user(c, 1024, 256, 3, 0.4);
  });
};
/** Lettre à l'encre : quelques lignes courtes lisibles, puis des lignes ondulées. */
export const texLettre = (lignes: string[], cle = lignes.join("/")): THREE.CanvasTexture => texture(`curie-lettre|${cle}`, 768, 1024, (c) => {
  c.fillStyle = "#FBF4E0"; c.fillRect(0, 0, 768, 1024);
  lignes.forEach((l, i) => ecrire(c, l, 384, 130 + i * 118, 640, 84, "#1E2A5A", undefined, MAIN, 700));
  c.strokeStyle = "rgba(30,42,90,0.6)"; c.lineWidth = 6; c.lineCap = "round";
  for (let y = 170 + lignes.length * 118; y < 940; y += 62) { c.beginPath(); for (let x = 70; x < 690 - ((y * 7) % 160); x += 10) c.lineTo(x, y + 7 * Math.sin(x * 0.11 + y) + 4 * Math.sin(x * 0.37)); c.stroke(); }
  user(c, 768, 1024, 7, 0.6);
});
/** Page de journal inventée, sans vrai titre de presse : un gros mot (ou deux) et des colonnes de lignes grises. */
export const texJournal = (gros: string[], rubrique = "LE JOURNAL"): THREE.CanvasTexture => texture(`curie-journal|${rubrique}|${gros.join("/")}`, 768, 1024, (c) => {
  c.fillStyle = "#EFE6CE"; c.fillRect(0, 0, 768, 1024);
  ecrire(c, rubrique, 384, 80, 660, 92, "#2A2622", undefined, POLICE);
  c.fillStyle = "#2A2622"; c.fillRect(40, 140, 688, 6);
  gros.forEach((l, i) => ecrire(c, l, 384, 230 + i * 130, 670, 128, "#1C1A18", undefined, POLICE));
  c.fillStyle = "rgba(40,36,30,0.42)";
  for (let k = 0; k < 3; k++) for (let y = 250 + gros.length * 130; y < 980; y += 22) c.fillRect(44 + k * 232, y, 212 - ((y * 13 + k * 31) % 60) * (y % 5 === 0 ? 1 : 0.3), 9);
  user(c, 768, 1024, 9, 0.7);
});
