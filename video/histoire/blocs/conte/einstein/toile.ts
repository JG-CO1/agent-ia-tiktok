/** Textures partagées d'Albert Einstein (canevas, aucune image externe) : cadran de boussole, tableau noir à la craie, plaque photo d'étoiles, horloge, écran de guidage inventé. Lettres et journaux : ceux de Marie Curie. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
import { alea } from "../fleurs/poses";

export { texJournal, texLettre } from "../curie/toile";
const PI = Math.PI;

/** Cadran de boussole : rose des vents, N S E O. L'aiguille est en 3D (`boussole` dans commun.ts). */
export const texCadran = (): THREE.CanvasTexture => texture("einstein-cadran", 512, 512, (c) => {
  c.fillStyle = "#FBF4E0"; c.fillRect(0, 0, 512, 512);
  c.translate(256, 256);
  c.strokeStyle = "#8A6A34"; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 238, 0, 2 * PI); c.stroke();
  for (let i = 0; i < 72; i++) { c.save(); c.rotate((i * PI) / 36); c.strokeStyle = "#4A3A24"; c.lineWidth = i % 9 ? 3 : 7; c.beginPath(); c.moveTo(0, -228); c.lineTo(0, i % 9 ? -212 : -198); c.stroke(); c.restore(); }
  for (let i = 0; i < 8; i++) { c.save(); c.rotate((i * PI) / 4); const l = i % 2 ? 78 : 128; c.fillStyle = i % 2 ? "#D8B870" : "#C09040"; c.beginPath(); c.moveTo(0, -l); c.lineTo(20, 0); c.lineTo(-20, 0); c.fill(); c.restore(); }
  c.translate(-256, -256);
  ([["N", 256, 92, "#C8323A"], ["S", 256, 424, "#2A2622"], ["E", 422, 258, "#2A2622"], ["O", 90, 258, "#2A2622"]] as const).forEach(([l, x, y, k]) => ecrire(c, l, x, y, 90, 84, k, undefined, POLICE));
});
/** Tableau noir : `lignes` à la craie (grandes), puis des calculs illisibles autour. `k` 0..1 = part déjà écrite (1/16). */
export const texTableau = (lignes: string[], k = 1, o: { calculs?: number; fond?: string; craie?: string } = {}): THREE.CanvasTexture => {
  const q = Math.round(k * 16) / 16, n = o.calculs ?? 14;
  return texture(`einstein-tableau|${lignes.join("/")}|${q}|${n}|${o.fond ?? ""}|${o.craie ?? ""}`, 1024, 640, (c) => {
    c.fillStyle = o.fond ?? "#24382E"; c.fillRect(0, 0, 1024, 640);
    c.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(alea(i) * 1024, alea(i * 3) * 640, 160, 50, -0.4, 0, 2 * PI); c.fill(); }
    c.strokeStyle = "rgba(240,240,230,0.42)"; c.lineWidth = 4; c.lineCap = "round";
    for (let i = 0; i < n; i++) griffe(c, 40 + (i % 4) * 250, 60 + Math.floor(i / 4) * 150 + alea(i) * 40, 200, i);
    c.save(); c.beginPath(); c.rect(0, 0, 1024 * q, 640); c.clip();
    lignes.forEach((l, i) => ecrire(c, l, 512, 320 + (i - (lignes.length - 1) / 2) * 190, 900, 210, o.craie ?? "#FFFDF2", ["rgba(30,46,38,0.9)", 22], MAIN, 700));
    c.restore();
  });
};
/** Une ligne de calcul inventée (gribouillis de craie, volontairement illisible). */
function griffe(c: Ctx, x: number, y: number, l: number, g: number): void {
  c.beginPath();
  for (let i = 0; i < 22; i++) { const u = x + (i / 22) * l, v = y + 12 * Math.sin(i * 1.9 + g) + 8 * Math.sin(i * 4.3 + g * 3); if (i % 5 === 0) c.moveTo(u, v); else c.lineTo(u, v); }
  c.stroke();
}
/** Plaque de verre photographique : fond sombre, étoiles ; `ecart` 0..1 = petit décalage des étoiles autour du Soleil masqué (cercles pointillés = place attendue). */
export const texPlaque = (ecart = 0, reperes = false): THREE.CanvasTexture => {
  const q = Math.round(ecart * 20) / 20;
  return texture(`einstein-plaque|${q}|${reperes ? 1 : 0}`, 768, 768, (c) => {
    c.fillStyle = "#1A2230"; c.fillRect(0, 0, 768, 768);
    const g = c.createRadialGradient(384, 384, 90, 384, 384, 260); g.addColorStop(0, "rgba(255,244,214,0.95)"); g.addColorStop(0.35, "rgba(240,220,180,0.35)"); g.addColorStop(1, "rgba(240,220,180,0)"); c.fillStyle = g; c.fillRect(0, 0, 768, 768);
    c.fillStyle = "#0A0E16"; c.beginPath(); c.arc(384, 384, 104, 0, 2 * PI); c.fill();
    for (let i = 0; i < 26; i++) {
      const a = alea(i * 3) * 2 * PI, r = 170 + 200 * alea(i * 7), d = q * 46 * (170 / r), X = 384 + Math.cos(a) * r, Y = 384 + Math.sin(a) * r;
      if (reperes && i < 9) { c.strokeStyle = "rgba(255,210,90,0.9)"; c.lineWidth = 4; c.setLineDash([9, 8]); c.beginPath(); c.arc(X, Y, 17, 0, 2 * PI); c.stroke(); c.setLineDash([]); }
      c.fillStyle = "#FFFDF4"; c.beginPath(); c.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, i < 9 ? 8 : 4.5, 0, 2 * PI); c.fill();
    }
    c.strokeStyle = "#5A6474"; c.lineWidth = 12; rr(c, 6, 6, 756, 756, 10); c.stroke();
  });
};
/** Cadran d'horloge sans aiguilles (aiguilles en 3D : `horloge` dans commun.ts). */
export const texHorloge = (fond = "#FBF6E8"): THREE.CanvasTexture => texture(`einstein-horloge|${fond}`, 512, 512, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 512, 512); c.translate(256, 256);
  for (let i = 0; i < 60; i++) { c.save(); c.rotate((i * PI) / 30); c.fillStyle = "#2A2622"; c.fillRect(i % 5 ? -2 : -6, -236, i % 5 ? 4 : 12, i % 5 ? 14 : 34); c.restore(); }
  c.translate(-256, -256);
  for (let i = 1; i <= 12; i++) ecrire(c, String(i), 256 + 170 * Math.sin((i * PI) / 6), 256 - 170 * Math.cos((i * PI) / 6), 80, 62, "#2A2622", undefined, POLICE);
});
/** Écran de téléphone qui guide (carte inventée, aucune marque) : rue bleue, flèche ; `k` 0..1 fait défiler la carte. */
export const texGuidage = (k = 0): THREE.CanvasTexture => {
  const q = Math.round(k * 12) / 12;
  return texture(`einstein-guidage|${q}`, 512, 1024, (c) => {
    c.fillStyle = "#E8EEDF"; c.fillRect(0, 0, 512, 1024);
    c.fillStyle = "#D2DAC8"; for (let i = 0; i < 26; i++) c.fillRect((i % 4) * 140 - 20, Math.floor(i / 4) * 180 - 180 + q * 180, 104, 132);
    c.strokeStyle = "#FFFFFF"; c.lineWidth = 46; c.beginPath(); c.moveTo(256, 1024); c.lineTo(256, 470 + q * 120); c.lineTo(-20, 470 + q * 120); c.stroke();
    c.strokeStyle = "#2E7AE8"; c.lineWidth = 26; c.stroke();
    c.fillStyle = "#1E5AC0"; rr(c, 24, 60, 464, 190, 34); c.fill();
    c.strokeStyle = "#FFFFFF"; c.lineWidth = 26; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(150, 208); c.lineTo(150, 140); c.lineTo(86, 140); c.stroke(); c.beginPath(); c.moveTo(112, 108); c.lineTo(80, 140); c.lineTo(112, 172); c.stroke();
    ecrire(c, "À GAUCHE", 330, 156, 270, 80, "#FFFFFF", undefined, POLICE);
    c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(256, 800, 46, 0, 2 * PI); c.fill(); c.fillStyle = "#2E7AE8"; c.beginPath(); c.moveTo(256, 766); c.lineTo(284, 830); c.lineTo(256, 814); c.lineTo(228, 830); c.fill();
  });
};
/** Petit carton d'invention pour le bureau des brevets : un croquis à l'encre (0 frigo, 1 parapluie à hélice, 2 chaussure à ressorts, 3 machine à tartines). */
export const texCroquis = (g = 0): THREE.CanvasTexture => texture(`einstein-croquis|${g % 4}`, 512, 384, (c) => {
  c.fillStyle = "#F6EED8"; c.fillRect(0, 0, 512, 384); c.strokeStyle = "#2A3A6A"; c.lineWidth = 8; c.lineJoin = "round"; c.lineCap = "round"; c.translate(256, 180);
  const L = (...p: number[]) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  if (g % 4 === 0) { c.strokeRect(-60, -110, 120, 220); L(-60, -30, 60, -30); L(36, -80, 36, -50); L(36, 0, 36, 60); }
  if (g % 4 === 1) { c.beginPath(); c.arc(0, 0, 110, PI, 0); c.closePath(); c.stroke(); L(0, 0, 0, 120, 26, 120); L(-70, -130, 70, -110); L(-70, -110, 70, -130); }
  if (g % 4 === 2) { L(-90, 0, -90, -70, -20, -70, 0, -20, 90, -10, 90, 10, -90, 10); for (const s of [-60, 50]) L(s, 14, s + 20, 34, s - 20, 54, s + 20, 74, s - 20, 94, s, 110); }
  if (g % 4 === 3) { c.strokeRect(-110, -20, 220, 110); c.beginPath(); c.arc(-60, 34, 26, 0, 2 * PI); c.stroke(); L(110, 0, 150, -50, 150, -90); c.strokeRect(-30, -90, 70, 60); }
  c.strokeStyle = "rgba(42,58,106,0.5)"; c.lineWidth = 5; for (let i = 0; i < 3; i++) L(-190, 140 + i * 18, 190 - 60 * i, 140 + i * 18);
  user(c, 512, 384, g + 3, 0.5);
});
