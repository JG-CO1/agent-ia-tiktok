/** « Règle n°22 » (fenetre) — textures dessinées au canevas : empreinte, givre, photo de papi, écran, enseigne, silhouettes. Aucune image externe, aucune marque. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, type Ctx } from "../atelier/toile";
import { alea } from "../fleurs/poses";

const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, Math.PI * 2); };
/** Empreinte de pied nu géant (pied gauche, orteils en haut) : creux bleu, rebord clair. */
export const texEmpreinte = (): THREE.CanvasTexture => texture("fen-empreinte", 256, 512, (c) => {
  c.clearRect(0, 0, 256, 512);
  const forme = (k: number) => { ell(c, 128, 392, 66 * k, 88 * k); c.fill(); ell(c, 124, 250, 62 * k, 130 * k, 0.05); c.fill(); ell(c, 132, 170, 88 * k, 84 * k); c.fill(); for (let i = 0; i < 5; i++) { ell(c, 52 + i * 39, 74 + 7 * (4 - i) * (4 - i) * 0.6 - (i === 4 ? 12 : 0), (17 + i * 3.2) * k, (24 + i * 3) * k); c.fill(); } };
  c.filter = "blur(7px)"; c.fillStyle = "rgba(255,255,255,0.75)"; forme(1.14);
  c.filter = "blur(4px)"; c.fillStyle = "rgba(70,92,150,0.95)"; forme(1.0);
  c.filter = "blur(9px)"; c.fillStyle = "rgba(38,54,108,0.8)"; forme(0.72);
  c.filter = "none";
});
/** Givre dans les coins d'une vitre (transparent au centre). */
export const texGivre = (g = 0): THREE.CanvasTexture => texture(`fen-givre-${g}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    const X = k % 2 ? 512 : 0, Y = k > 1 ? 512 : 0, sx = k % 2 ? -1 : 1, sy = k > 1 ? -1 : 1, F = k > 1 ? 1 : 0.62, q = c.createRadialGradient(X, Y, 0, X, Y, 190 * F);
    q.addColorStop(0, "rgba(232,244,255,0.85)"); q.addColorStop(0.55, "rgba(214,232,255,0.4)"); q.addColorStop(1, "rgba(214,232,255,0)"); c.fillStyle = q; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 11; i++) {
      const a = (i / 10) * 1.57, l = (110 + 110 * alea(g + k * 13 + i)) * F, dx = Math.cos(a) * sx, dy = Math.sin(a) * sy;
      c.strokeStyle = "rgba(246,251,255,0.72)"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + dx * l, Y + dy * l); c.stroke(); c.lineWidth = 1.5;
      for (let j = 2; j < 9; j++) { const u = (j / 9) * l, b = (l - u) * 0.3; for (const s of [-0.9, 0.9]) { const A = Math.atan2(dy, dx) + s; c.beginPath(); c.moveTo(X + dx * u, Y + dy * u); c.lineTo(X + dx * u + Math.cos(A) * b, Y + dy * u + Math.sin(A) * b); c.stroke(); } }
    }
  }
});
/** Photo de papi : portrait en blocs, moustache, casquette, sourire. */
export const texPapi = (): THREE.CanvasTexture => texture("fen-papi", 384, 480, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, "#C9D8C4"); g.addColorStop(1, "#8FA58C"); c.fillStyle = g; c.fillRect(0, 0, 384, 480);
  c.fillStyle = "#5A6E8C"; rr(c, 62, 344, 260, 170, 30); c.fill(); c.fillStyle = "#F2EADA"; rr(c, 158, 338, 68, 60, 10); c.fill();
  c.fillStyle = "#EFC6A4"; rr(c, 98, 128, 188, 220, 26); c.fill(); c.fillStyle = "#E8E4DC"; c.fillRect(90, 190, 20, 66); c.fillRect(274, 190, 20, 66);
  c.fillStyle = "#7A5C40"; rr(c, 86, 88, 212, 66, 24); c.fill(); rr(c, 80, 140, 224, 20, 8); c.fill();
  c.strokeStyle = "#3A2A22"; c.lineWidth = 9; c.lineCap = "round"; for (const x of [148, 236]) { c.beginPath(); c.arc(x, 226, 19, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
  c.fillStyle = "#EFEBE4"; rr(c, 134, 258, 116, 30, 15); c.fill(); c.strokeStyle = "#8A4A3A"; c.lineWidth = 8; c.beginPath(); c.arc(192, 280, 38, 0.35, Math.PI - 0.35); c.stroke();
  c.fillStyle = "rgba(226,120,96,0.4)"; for (const x of [124, 260]) { ell(c, x, 262, 18, 13); c.fill(); }
});
/** Écran du téléphone : bulles colorées, sans texte. */
export const texTel = (): THREE.CanvasTexture => texture("fen-tel", 256, 480, (c) => {
  c.fillStyle = "#1A2C5E"; c.fillRect(0, 0, 256, 480); const C = ["#6AD0FF", "#FFB84A", "#8AE0A0", "#FF8AB0"];
  for (let i = 0; i < 6; i++) { c.fillStyle = C[i % 4]; rr(c, i % 2 ? 84 : 18, 26 + i * 74, 150, 54, 20); c.fill(); }
});
/** Petit rond de serviette au prénom de Nino. */
export const texPrenom = (): THREE.CanvasTexture => texture("fen-prenom", 256, 128, (c) => { c.fillStyle = "#FFF6E2"; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#C8963A"; c.lineWidth = 8; rr(c, 8, 8, 240, 112, 18); c.stroke(); ecrire(c, "Nino", 128, 68, 200, 84, "#2F6A58", undefined, MAIN); });
export const texEnseigneB = (): THREE.CanvasTexture => texture("fen-boul", 768, 160, (c) => { c.fillStyle = "#2F5A4C"; c.fillRect(0, 0, 768, 160); c.strokeStyle = "#E8C46A"; c.lineWidth = 9; rr(c, 14, 14, 740, 132, 20); c.stroke(); ecrire(c, "BOULANGERIE", 384, 84, 640, 104, "#FFE7B0"); });
/** Fenêtre éclairée : 0 = rideaux et table seule, 1 = famille à table en ombres chinoises. */
export const texVitre = (n: 0 | 1 | 2): THREE.CanvasTexture => texture(`fen-vitre-${n}`, 256, 320, (c) => {
  const g = c.createRadialGradient(128, 150, 20, 128, 160, 230); g.addColorStop(0, "#FFF0BE"); g.addColorStop(0.5, "#FFC766"); g.addColorStop(1, "#E08A34"); c.fillStyle = g; c.fillRect(0, 0, 256, 320);
  c.fillStyle = "rgba(150,64,30,0.75)"; for (const s of [0, 1]) { c.beginPath(); c.moveTo(s * 256, 0); c.lineTo(s ? 170 : 86, 0); c.quadraticCurveTo(s ? 200 : 56, 170, s ? 226 : 30, 320); c.lineTo(s * 256, 320); c.fill(); }
  c.fillStyle = "rgba(96,44,20,0.82)"; const tete = (x: number, y: number, e: number) => { rr(c, x - 22 * e, y - 24 * e, 44 * e, 46 * e, 8); c.fill(); rr(c, x - 30 * e, y + 24 * e, 60 * e, 90 * e, 10); c.fill(); };
  if (n === 0) tete(128, 196, 1.05); if (n === 1) { tete(74, 190, 1); tete(128, 214, 0.76); tete(184, 186, 1.06); } if (n) { c.fillRect(40, 268, 176, 14); }
});
/** Reflet d'une fenêtre dorée. */
export const texReflet = (): THREE.CanvasTexture => texture("fen-reflet", 128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.fillStyle = "#FFD88A"; for (const [x, y] of [[14, 14], [68, 14], [14, 68], [68, 68]]) { rr(c, x, y, 46, 46, 5); c.fill(); } });
/** Petit écriteau de la ville (1 à 4 mots, sur une ou deux lignes) : émail bleu, bois clair ou émail blanc à bord rouge. Textes originaux. */
export const texEcriteau = (id: string, lignes: string[], ratio: number, fond: string, encre: string, bord: string): THREE.CanvasTexture => texture(`fen-ecr-${id}`, 1024, Math.round(1024 * ratio), (c) => {
  const H = Math.round(1024 * ratio), n = lignes.length, m = 0.045 * 1024; c.fillStyle = fond; c.fillRect(0, 0, 1024, H); c.strokeStyle = bord; c.lineWidth = 20; rr(c, m * 0.6, m * 0.6, 1024 - m * 1.2, H - m * 1.2, 34); c.stroke();
  const h = (H - 2 * m - 26) / n; lignes.forEach((t, i) => ecrire(c, t, 512, m + 13 + h * (i + 0.53), 1024 - 2 * m - 70, h * 0.86, encre));
  c.fillStyle = "rgba(40,40,50,0.75)"; for (const x of [m * 1.45, 1024 - m * 1.45]) for (const y of [m * 1.45, H - m * 1.45]) { ell(c, x, y, 9, 9); c.fill(); }
});
