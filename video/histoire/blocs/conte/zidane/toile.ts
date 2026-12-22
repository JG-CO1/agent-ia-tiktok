/** Textures partagées de Zinédine Zidane (canevas, aucune image externe, aucun logo ni écusson) : numéro de maillot, foule lointaine, tableau d'affichage, feuille manuscrite. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user } from "../atelier/toile";

/** Numéro de maillot, fond transparent. Jamais de nom de sponsor, jamais d'écusson. */
export const texNumero = (n: number | string, encre = "#FFFFFF", bord = "rgba(0,0,0,0.25)"): THREE.CanvasTexture => texture(`zz-num|${n}|${encre}|${bord}`, 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256);
  ecrire(c, String(n), 128, 138, 230, 230, encre, [bord, 10], POLICE);
});
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Foule lointaine (tribune haute) : rangées de petites têtes et de bustes, aux couleurs données. `nuit` 0..1 assombrit. À poser sur un `pq` incliné, `texFoule` ≈ 34 × 12 personnes. */
export const texFoule = (g = 0, teintes = ["#2E4FA8", "#F2F0EA", "#C8323A", "#E8C050", "#3E8A5A", "#4A4A54"], nuit = 0): THREE.CanvasTexture => texture(`zz-foule|${g}|${teintes.join()}|${nuit}`, 1024, 512, (c) => {
  c.fillStyle = "#2A2E38"; c.fillRect(0, 0, 1024, 512);
  const P = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#E8B48C"];
  for (let r = 0; r < 12; r++) for (let i = 0; i < 35; i++) {
    const q = g * 991 + r * 57 + i * 13, x = i * 30 + (r % 2) * 14 - 10 + al(q) * 5, y = r * 42 + 6 + al(q * 3) * 4;
    c.fillStyle = teintes[Math.floor(al(q * 5) * teintes.length)]; rr(c, x, y + 17, 25, 26, 4); c.fill();
    c.fillStyle = P[Math.floor(al(q * 7) * P.length)]; rr(c, x + 4, y, 17, 18, 3); c.fill();
    c.fillStyle = al(q * 11) > 0.8 ? "#8A5E34" : "#1E1614"; c.fillRect(x + 3, y - 2, 19, 6);
    if (al(q * 13) > 0.78) { c.fillStyle = P[1]; c.fillRect(x - 2, y - 6, 5, 22); c.fillRect(x + 22, y - 6, 5, 22); }
  }
  if (nuit) { c.fillStyle = `rgba(8,10,24,${nuit})`; c.fillRect(0, 0, 1024, 512); }
});
/** Tableau d'affichage : deux noms, un score, une minute. Chiffres et noms seulement. */
export const texScore = (a: string, sa: number | string, b: string, sb: number | string, minute = "", fond = "#101826"): THREE.CanvasTexture => texture(`zz-score|${a}|${sa}|${b}|${sb}|${minute}|${fond}`, 1024, 384, (c) => {
  c.fillStyle = fond; rr(c, 0, 0, 1024, 384, 26); c.fill();
  c.strokeStyle = "#3E4A62"; c.lineWidth = 10; rr(c, 12, 12, 1000, 360, 20); c.stroke();
  ecrire(c, a, 250, 96, 420, 84, "#FFFFFF"); ecrire(c, b, 774, 96, 420, 84, "#FFFFFF");
  ecrire(c, String(sa), 250, 244, 300, 200, "#FFD84A"); ecrire(c, String(sb), 774, 244, 300, 200, "#FFD84A"); ecrire(c, "-", 512, 236, 90, 160, "#FFD84A");
  if (minute) ecrire(c, minute, 512, 96, 130, 70, "#9FE0B8");
});
/** Feuille ou carton écrit à la main (le tableau de la Coupe du monde des copains, la fiche du recruteur…). */
export const texMain = (lignes: string[], o: { fond?: string; encre?: string; titre?: string } = {}): THREE.CanvasTexture => texture(`zz-main|${lignes.join("/")}|${o.fond ?? ""}|${o.encre ?? ""}|${o.titre ?? ""}`, 1024, 768, (c) => {
  c.fillStyle = o.fond ?? "#F6EFDC"; c.fillRect(0, 0, 1024, 768);
  const y0 = o.titre ? 230 : 60;
  if (o.titre) { ecrire(c, o.titre, 512, 118, 920, 130, "#C0392B", undefined, MAIN, 700); c.strokeStyle = "#C0392B"; c.lineWidth = 8; c.beginPath(); c.moveTo(90, 196); c.lineTo(934, 204); c.stroke(); }
  const h = (740 - y0) / Math.max(1, lignes.length);
  lignes.forEach((l, i) => ecrire(c, l, 512, y0 + h * (i + 0.5), 900, Math.min(120, h * 0.8), o.encre ?? "#1E2A5A", undefined, MAIN, 700));
  user(c, 1024, 768, 5, 0.6);
});
/** Page de magazine ou de journal inventée, sans vrai titre de presse. */
export const texUne = (gros: string[], rubrique = "FOOTBALL"): THREE.CanvasTexture => texture(`zz-une|${rubrique}|${gros.join("/")}`, 768, 1024, (c) => {
  c.fillStyle = "#F4EEDC"; c.fillRect(0, 0, 768, 1024);
  c.fillStyle = "#1E3A8A"; c.fillRect(0, 0, 768, 170); ecrire(c, rubrique, 384, 88, 700, 130, "#FFFFFF");
  gros.forEach((l, i) => ecrire(c, l, 384, 270 + i * 140, 690, 138, i ? "#1C1A18" : "#C0242C"));
  c.fillStyle = "rgba(40,36,30,0.35)";
  for (let k = 0; k < 3; k++) for (let y = 300 + gros.length * 140; y < 990; y += 24) c.fillRect(40 + k * 234, y, 212 - ((y * 13 + k * 31) % 50), 10);
  user(c, 768, 1024, 9, 0.5);
});
