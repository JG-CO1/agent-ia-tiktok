/** « Les tentes se souviennent » (camping-ombres) — textures : panneaux du camping, la toile de jour, les flammes du sac, reflets. Aucune image externe, aucune marque. */
import * as THREE from "three";
import { ecrire, rr, texture, type Ctx } from "../atelier/toile";
import { PORTE, TF, TM, TW } from "./histoire";

/** Planche de bois peinte, texte mesuré. */
export const texPlanche = (cle: string, lignes: string[], w: number, h: number, fond = "#2F6A4E", encre = "#FFF3D6", acc = "#FFC24A"): THREE.CanvasTexture => texture(`camp-${cle}`, w, h, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(0,0,0,${0.05 + 0.04 * (i % 2)})`; c.fillRect(0, (i * h) / 9, w, 3); }
  c.strokeStyle = encre; c.lineWidth = h * 0.022; rr(c, h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12, h * 0.07); c.stroke();
  const n = lignes.length; lignes.forEach((l, i) => ecrire(c, l, w / 2, h * (0.5 + (i - (n - 1) / 2) * (0.76 / n)), w * 0.84, (h * 0.66) / n, i === n - 1 ? acc : encre));
});
/** Repère de la toile (u) → canevas : bords au ras du pignon. */
export const VERS = (w: number, h: number) => (x: number, y: number): [number, number] => [((x + TW) / (2 * TW)) * w, (1 - y / TF) * h];
export function pignon(c: Ctx, w: number, h: number): void { const v = VERS(w, h), P: Array<[number, number]> = [[-TW, 0], [TW, 0], [TW, TM], [0, TF], [-TW, TM]]; c.beginPath(); P.forEach(([x, y], i) => { const q = v(x, y); if (i) c.lineTo(...q); else c.moveTo(...q); }); c.closePath(); }
/** Coutures, ourlet, fermeture éclair, petites pièces : communs à la toile allumée et à la toile de jour. */
export function coutures(c: Ctx, w: number, h: number, encre: string, clair: string, zip = true): void {
  const v = VERS(w, h), l = (a: [number, number], b: [number, number], e: number, co: string, tiret?: number[]): void => { c.strokeStyle = co; c.lineWidth = e; c.setLineDash(tiret ?? []); c.beginPath(); c.moveTo(...v(...a)); c.lineTo(...v(...b)); c.stroke(); c.setLineDash([]); }, k = w / 1200;
  l([-TW, TM], [TW, TM], 5 * k, encre); l([-TW, TM - 0.07], [TW, TM - 0.07], 2.5 * k, clair, [12 * k, 9 * k]);
  for (const x of [-1.93, -0.97]) l([x, 0], [x * 0.55, TF], 3.5 * k, encre);
  l([-TW, 0.14], [TW, 0.14], 6 * k, encre); l([-TW, 0.22], [TW, 0.22], 2.5 * k, clair, [12 * k, 9 * k]);
  if (zip) { for (const s of [-1, 1]) l([PORTE.x + s * 0.045, 0.05], [PORTE.x + s * 0.045, 2.25], 3 * k, encre); l([PORTE.x, 0.05], [PORTE.x, 2.25], 5 * k, clair, [5 * k, 5 * k]); }
}
/** La toile au soleil : grain, coutures, fermeture. */
export const texJour = (c0: string): THREE.CanvasTexture => texture(`camp-jour-${c0}`, 900, 838, (c) => {
  c.clearRect(0, 0, 900, 838); c.save(); pignon(c, 900, 838); c.clip(); c.fillStyle = c0; c.fillRect(0, 0, 900, 838);
  const g = c.createLinearGradient(0, 0, 900, 838); g.addColorStop(0, "rgba(255,240,200,0.28)"); g.addColorStop(1, "rgba(120,40,10,0.18)"); c.fillStyle = g; c.fillRect(0, 0, 900, 838);
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(90,30,0,${0.03 + 0.03 * (i % 3)})`; c.fillRect((i * 137) % 900, 0, 5 + (i % 4) * 3, 838); }
  coutures(c, 900, 838, "rgba(120,45,10,0.75)", "rgba(255,236,190,0.9)"); c.restore();
});
/** Écran d'eau : longues touches claires, pour les reflets de lune et de tente. */
export const texReflet = (cle: string, coul: string): THREE.CanvasTexture => texture(`camp-reflet-${cle}`, 256, 512, (c) => {
  c.clearRect(0, 0, 256, 512); c.fillStyle = coul; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const y = r() * 512, u = 1 - Math.abs(y / 512 - 0.35), l = (26 + 120 * r()) * u; c.globalAlpha = 0.14 + 0.5 * r() * u; rr(c, 128 - l / 2 + (r() - 0.5) * 60 * u, y, l, 5 + 6 * r(), 4); c.fill(); }
});
