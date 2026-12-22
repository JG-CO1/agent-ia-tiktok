/** ATELIER — textures génériques (canevas, aucune image externe, aucune marque) : panneau, affiche, feuille manuscrite, écran, accroche, halo. Texte toujours MESURÉ. */
import * as THREE from "three";
import { POLICE, texture } from "../fleurs/toile";
import { texHalo, texHaloChaud } from "../maisons/toile";
export { POLICE, texture, texHalo, texHaloChaud };
export type Ctx = CanvasRenderingContext2D;
export const MAIN = `"Comic Sans MS", "Segoe Print", "Chalkboard SE", "Comic Neue", ${POLICE}`;

export function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
/** Texte centré, réduit jusqu'à tenir dans `largeur`. */
export function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, contour?: [string, number], police = POLICE, poids = 900): void {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) c.font = `${poids} ${--t}px ${police}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (contour) {
    c.lineJoin = "round";
    c.strokeStyle = contour[0];
    c.lineWidth = contour[1];
    c.strokeText(texte, cx, cy);
  }
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
}
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Taches, rayures et bords jaunis : papier ou peinture qui a vécu. */
export function user(c: Ctx, w: number, h: number, g: number, force = 1): void {
  for (let i = 0; i < 26; i++) {
    c.fillStyle = `rgba(60,40,20,${(0.03 + 0.05 * al(g + i)) * force})`;
    c.beginPath();
    c.ellipse(al(g + i * 3) * w, al(g + i * 5) * h, 6 + al(g + i * 7) * w * 0.1, 4 + al(g + i * 9) * h * 0.05, al(i) * 3, 0, Math.PI * 2);
    c.fill();
  }
  const G = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
  G.addColorStop(0, "rgba(0,0,0,0)");
  G.addColorStop(1, `rgba(70,40,10,${0.28 * force})`);
  c.fillStyle = G;
  c.fillRect(0, 0, w, h);
}
export type SpecPanneau = { lignes: string[]; fond?: string; encre?: string; bord?: string; titre?: string; ratio?: number; police?: string; neuf?: boolean };
/** Panneau, pancarte, affiche ou feuille : `titre` dans un bandeau, puis des lignes centrées. Ratio = hauteur / largeur. */
export function texPanneau(s: SpecPanneau): THREE.CanvasTexture {
  const w = 768, h = Math.round(768 * (s.ratio ?? 0.7));
  return texture(`at-pan|${JSON.stringify(s)}`, w, h, (c) => {
    c.fillStyle = s.fond ?? "#F6EFD9";
    c.fillRect(0, 0, w, h);
    if (!s.neuf) user(c, w, h, s.lignes.join("").length * 7);
    c.strokeStyle = s.bord ?? "#2A2622";
    c.lineWidth = 16;
    rr(c, 18, 18, w - 36, h - 36, 22);
    c.stroke();
    let y0 = 40;
    if (s.titre) {
      const ht = Math.min(150, h * 0.26);
      c.fillStyle = s.bord ?? "#2A2622";
      rr(c, 18, 18, w - 36, ht, 22);
      c.fill();
      ecrire(c, s.titre, w / 2, 18 + ht / 2 + 4, w * 0.84, ht * 0.66, s.fond ?? "#F6EFD9", undefined, s.police);
      y0 = 18 + ht;
    }
    const n = s.lignes.length, dy = (h - y0 - 34) / n;
    s.lignes.forEach((l, i) => ecrire(c, l, w / 2, y0 + dy * (i + 0.5), w * 0.84, dy * 0.8, s.encre ?? "#2A2622", undefined, s.police));
  });
}
export const RATIO_ACCROCHE = (n: number) => n * 0.2 + 0.03;
/** Accroche incrustée (1 à 3 lignes) : blanc et jaune, contour noir épais, fond transparent. `jaune` = numéros des lignes en jaune. */
export function texAccroche(lignes: string[], jaune: number[] = [lignes.length - 1]): THREE.CanvasTexture {
  const w = 1024, h = Math.round(w * RATIO_ACCROCHE(lignes.length));
  return texture(`at-acc|${lignes.join("|")}|${jaune.join()}`, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    const dy = h / lignes.length;
    lignes.forEach((l, i) => ecrire(c, l, w / 2, dy * (i + 0.5) + 6, w * 0.92, dy * 0.8, jaune.includes(i) ? "#FFE03A" : "#FFFFFF", ["#0B0B10", 34]));
  });
}
/** Écran allumé (téléphone, ordinateur, télé) : bandeau, bulles ou lignes, aucun logo. */
export function texEcran(lignes: string[], o: { fond?: string; bulle?: string; encre?: string; titre?: string; ratio?: number } = {}): THREE.CanvasTexture {
  const w = 540, h = Math.round(540 * (o.ratio ?? 1.8));
  return texture(`at-ecr|${lignes.join("|")}|${JSON.stringify(o)}`, w, h, (c) => {
    c.fillStyle = o.fond ?? "#101624";
    c.fillRect(0, 0, w, h);
    let y = 24;
    if (o.titre) { c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(0, 0, w, 88); ecrire(c, o.titre, w / 2, 46, w * 0.8, 40, "#FFFFFF"); y = 116; }
    lignes.forEach((l, i) => { c.fillStyle = o.bulle ?? (i % 2 ? "#3A7BFF" : "#2A3346"); rr(c, i % 2 ? 90 : 24, y, w - 114, 92, 30); c.fill(); ecrire(c, l, (i % 2 ? 90 : 24) + (w - 114) / 2, y + 48, w - 170, 44, o.encre ?? "#FFFFFF", undefined, POLICE, 700); y += 116; });
  });
}
