/** Lieu « cabane » : textures dessinées au canevas (aucune image externe) : la Pologne au crayon, les dates du cahier et de l'ardoise, le tableau, l'ombre. */
import type * as THREE from "three";
import { MAIN, ecrire, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Q = (k: number, n = 24) => Math.round(Math.max(0, Math.min(1, k)) * n) / n;
/** Contour simplifié de la Pologne (0..1), tracé à main levée. */
const PAYS: Array<[number, number]> = [[0.05, 0.24], [0.13, 0.17], [0.24, 0.11], [0.34, 0.05], [0.43, 0.06], [0.47, 0.12], [0.55, 0.1], [0.68, 0.12], [0.84, 0.11], [0.9, 0.2], [0.94, 0.33], [0.89, 0.44], [0.95, 0.55], [0.98, 0.7], [0.9, 0.82], [0.87, 0.96], [0.74, 0.9], [0.6, 0.95], [0.49, 0.87], [0.38, 0.8], [0.29, 0.71], [0.21, 0.75], [0.1, 0.65], [0.08, 0.5], [0.03, 0.4], [0.05, 0.24]];
const FLEUVE: Array<[number, number]> = [[0.47, 0.13], [0.48, 0.24], [0.42, 0.33], [0.5, 0.41], [0.6, 0.42], [0.67, 0.5], [0.71, 0.62], [0.68, 0.74], [0.56, 0.84]];
function trait(c: Ctx, P: Array<[number, number]>, k: number, x: (u: number) => number, y: (v: number) => number, g: number): void {
  const n = (P.length - 1) * 8, m = Math.floor(n * k);
  for (let pass = 0; pass < 2; pass++) {
    c.beginPath();
    for (let i = 0; i <= m; i++) {
      const s = Math.min(P.length - 2, Math.floor(i / 8)), u = i / 8 - s, a = P[s], b = P[s + 1];
      const X = x(a[0] + (b[0] - a[0]) * u) + (al(i + g + pass * 91) - 0.5) * 7, Y = y(a[1] + (b[1] - a[1]) * u) + (al(i * 3 + g + pass * 57) - 0.5) * 7;
      if (i) c.lineTo(X, Y); else c.moveTo(X, Y);
    }
    c.stroke();
  }
}
/** Feuille : la Pologne au crayon ; `k` 0..1 = avancement du dessin. Rapport 1:1. */
export const texPologne = (k = 1): THREE.CanvasTexture => {
  const q = Q(k);
  return texture(`cabane-pologne|${q}`, 1024, 1024, (c) => {
    c.fillStyle = "#EDE2C6"; c.fillRect(0, 0, 1024, 1024);
    c.strokeStyle = "rgba(120,100,60,0.16)"; c.lineWidth = 3;
    for (let y = 80; y < 1024; y += 58) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
    const x = (u: number) => 110 + u * 800, y = (v: number) => 90 + v * 740;
    c.lineCap = "round"; c.lineJoin = "round";
    if (q > 0.6) { c.save(); c.globalAlpha = 0.14; c.fillStyle = "#3A3A44"; c.beginPath(); PAYS.forEach(([u, v], i) => (i ? c.lineTo(x(u), y(v)) : c.moveTo(x(u), y(v)))); c.fill(); c.restore(); }
    c.strokeStyle = "rgba(44,44,54,0.85)"; c.lineWidth = 11; trait(c, PAYS, Math.min(1, q / 0.6), x, y, 3);
    if (q > 0.6) { c.strokeStyle = "rgba(60,80,120,0.7)"; c.lineWidth = 7; trait(c, FLEUVE, Math.min(1, (q - 0.6) / 0.2), x, y, 40); }
    if (q > 0.78) { c.fillStyle = "#B8322E"; c.beginPath(); c.arc(x(0.67), y(0.47), 24, 0, 7); c.fill(); ecrire(c, "Varsovie", x(0.42), y(0.55), 330, 84, "#2C2C36", undefined, MAIN, 700); }
    if (q > 0.86) ecrire(c, "Pologne", 512, 930, 640, 140, "#2C2C36", undefined, MAIN, 700);
    user(c, 1024, 1024, 5, 0.5);
  });
};
/** Page de cahier réglée : une date à l'encre (`k` = part écrite), puis des lignes de mesures illisibles. Rapport 0,72:1. */
export const texPage = (date: string, k = 1): THREE.CanvasTexture => {
  const q = Q(k);
  return texture(`cabane-page|${date}|${q}`, 740, 1024, (c) => {
    c.fillStyle = "#F1E7CC"; c.fillRect(0, 0, 740, 1024);
    c.strokeStyle = "rgba(90,120,170,0.35)"; c.lineWidth = 3;
    for (let y = 90; y < 1024; y += 66) { c.beginPath(); c.moveTo(0, y); c.lineTo(740, y); c.stroke(); }
    c.strokeStyle = "rgba(180,60,60,0.45)"; c.beginPath(); c.moveTo(96, 0); c.lineTo(96, 1024); c.stroke();
    if (date) { c.save(); c.beginPath(); c.rect(0, 0, 110 + 560 * q, 420); c.clip(); ecrire(c, date, 400, 250, 540, 250, "#1E2A5A", undefined, MAIN, 700); c.restore(); }
    if (date && q >= 1) { c.strokeStyle = "#1E2A5A"; c.lineWidth = 9; c.beginPath(); c.moveTo(150, 384); c.quadraticCurveTo(400, 410, 650, 376); c.stroke(); }
    c.strokeStyle = "rgba(30,42,90,0.62)"; c.lineWidth = 6; c.lineCap = "round";
    for (let i = 0, y = date ? 500 : 140; y < 970; y += 66, i++) { c.beginPath(); for (let x = 120; x < 690 - 200 * al(i * 7); x += 9) c.lineTo(x, y + 9 * Math.sin(x * 0.12 + i * 2) + 5 * Math.sin(x * 0.41)); c.stroke(); }
    user(c, 740, 1024, 6, 0.6);
  });
};
/** Ardoise d'écolier : une date à la craie. Rapport 1,45:1. */
export const texArdoise = (date: string): THREE.CanvasTexture => texture(`cabane-ardoise|${date}`, 1024, 706, (c) => {
  c.fillStyle = "#2A3236"; c.fillRect(0, 0, 1024, 706);
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(220,230,230,${0.02 + 0.03 * al(i)})`; c.fillRect(al(i * 3) * 1024, al(i * 5) * 706, 90 + 200 * al(i * 7), 16); }
  ecrire(c, date, 512, 350, 860, 430, "#F2F0E6", undefined, MAIN, 700);
  c.strokeStyle = "rgba(242,240,230,0.8)"; c.lineWidth = 12; c.beginPath(); c.moveTo(210, 590); c.quadraticCurveTo(512, 624, 820, 582); c.stroke();
});
/** Tableau noir du hangar : cristaux, courbes, colonnes de points (aucun mot, aucune formule réelle). */
export const texTableau = (): THREE.CanvasTexture => texture("cabane-tableau", 1024, 640, (c) => {
  c.fillStyle = "#26302C"; c.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(220,230,220,${0.02 + 0.03 * al(i)})`; c.fillRect(al(i * 3) * 1024, al(i * 5) * 640, 120 * al(i * 7) + 40, 18); }
  c.strokeStyle = "rgba(238,240,228,0.85)"; c.lineWidth = 7; c.lineCap = "round";
  c.beginPath(); c.moveTo(90, 90); c.lineTo(90, 420); c.lineTo(460, 420); c.stroke();
  c.beginPath(); for (let x = 0; x <= 340; x += 10) c.lineTo(96 + x, 400 - 280 * (1 - Math.exp(-x / 110))); c.stroke();
  for (const [X, Y, r] of [[640, 180, 90], [840, 220, 66], [720, 430, 74]]) { c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(X + r * Math.cos((i * Math.PI) / 3), Y + r * Math.sin((i * Math.PI) / 3)); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X, Y); c.lineTo(X + r * Math.cos((i * 2 * Math.PI) / 3), Y + r * Math.sin((i * 2 * Math.PI) / 3)); c.stroke(); } }
  for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 90; x < 430 - 70 * i; x += 9) c.lineTo(x, 480 + i * 36 + 6 * Math.sin(x * 0.13 + i)); c.stroke(); }
});
/** Ombre portée de la dormeuse (tête, chignon, épaule), bord doux. */
export const texOmbre = (): THREE.CanvasTexture => texture("cabane-ombre", 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.filter = "blur(13px)"; c.fillStyle = "rgba(2,4,8,1)";
  c.beginPath(); c.moveTo(20, 512); c.quadraticCurveTo(40, 360, 150, 350); c.lineTo(178, 310); c.quadraticCurveTo(120, 230, 150, 150); c.quadraticCurveTo(200, 70, 290, 96);
  c.quadraticCurveTo(330, 40, 384, 78); c.quadraticCurveTo(420, 130, 366, 170); c.quadraticCurveTo(392, 250, 336, 312); c.lineTo(344, 346); c.quadraticCurveTo(470, 370, 500, 512); c.closePath(); c.fill();
  c.filter = "none";
});
/** Grande étiquette de fiole : la face peut porter un mot à moitié écrit (réutilise le style du nom, sans ligne pointillée). */
export const texFiole = (mot: string, k = 1): THREE.CanvasTexture => {
  const q = Q(k);
  return texture(`cabane-fiole|${mot}|${q}`, 1024, 384, (c) => {
    c.fillStyle = "#F6ECD2"; c.fillRect(0, 0, 1024, 384);
    c.strokeStyle = "#8A3A2E"; c.lineWidth = 12; c.strokeRect(22, 22, 980, 340);
    c.save(); c.beginPath(); c.rect(0, 0, 60 + 910 * q, 384); c.clip(); ecrire(c, mot, 512, 190, 880, 240, "#1E2A5A", undefined, MAIN, 700); c.restore();
    user(c, 1024, 384, 8, 0.4);
  });
};
