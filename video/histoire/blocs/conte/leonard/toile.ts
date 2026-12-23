/** Textures partagées de Léonard (canevas, aucune image externe) : pages du carnet dessinées à la plume, la Joconde en blocs, panneau de bois nu, lettre. */
import type * as THREE from "three";
import { rr, texture, type Ctx } from "../atelier/toile";
import { alea } from "../fleurs/poses";
import { traces, type NomDessin, type Trait } from "./dessins";

export { texLettre } from "../curie/toile";
const PI = Math.PI;
export const ENCRE = "#5A3018", PARCHEMIN = "#EBD9B0";

function parchemin(c: Ctx, w: number, h: number, g: number): void {
  c.fillStyle = PARCHEMIN; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? "rgba(168,126,62,0.07)" : "rgba(255,248,224,0.10)"; c.beginPath(); c.ellipse(alea(i + g) * w, alea(i * 3 + g) * h, 30 + 90 * alea(i * 5), 14 + 40 * alea(i * 7), alea(i) * 3, 0, 2 * PI); c.fill(); }
  const v = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72); v.addColorStop(0, "rgba(120,78,30,0)"); v.addColorStop(1, "rgba(120,78,30,0.34)"); c.fillStyle = v; c.fillRect(0, 0, w, h);
}
function plume(c: Ctx, T: Trait[], cx: number, cy: number, r: number, ep: number): void {
  c.lineCap = "round"; c.lineJoin = "round";
  for (const [k, a, d] of [[ep, 0.92, 0], [ep * 0.45, 0.4, ep * 0.9]] as const) {
    c.strokeStyle = ENCRE; c.globalAlpha = a; c.lineWidth = k;
    for (const t of T) { c.beginPath(); t.forEach(([x, y], i) => (i ? c.lineTo(cx + x * r + d, cy - y * r + d) : c.moveTo(cx + x * r + d, cy - y * r + d))); c.stroke(); }
  }
  c.globalAlpha = 1;
}
/** Petites lignes d'écriture volontairement illisibles. */
function notes(c: Ctx, x: number, y: number, l: number, n: number, g: number): void {
  c.strokeStyle = ENCRE; c.lineWidth = 2.6; c.globalAlpha = 0.72;
  for (let j = 0; j < n; j++) { c.beginPath(); const L = l * (0.72 + 0.28 * alea(j * 3 + g)); for (let i = 0; i < 60; i++) { const u = x + (i / 59) * L, v = y + j * 17 + 4.2 * Math.sin(i * 1.7 + j + g) + 3 * Math.sin(i * 3.9 + g); if (i % 9 === 0) c.moveTo(u, v); else c.lineTo(u, v); } c.stroke(); }
  c.globalAlpha = 1;
}
/** Une page du carnet : le dessin `nom` tracé à l'avancement `k` 0..1 (pas de 1/14). `seul` = sans notes. Carrée. */
export const texDessin = (nom: NomDessin, k = 1, o: { seul?: boolean } = {}): THREE.CanvasTexture => {
  const q = Math.round(Math.max(0, Math.min(1, k)) * 14) / 14;
  return texture(`leonard-dessin|${nom}|${q}|${o.seul ? 1 : 0}`, 640, 640, (c) => {
    parchemin(c, 640, 640, nom.length * 7);
    plume(c, traces(nom, q).traits, 320, o.seul ? 320 : 296, o.seul ? 280 : 236, 6);
    if (!o.seul && q > 0.4) notes(c, 60, 566, 520 * Math.min(1, (q - 0.4) / 0.6), 3, nom.length);
  });
};
/** Grande feuille 3:2 couverte de petits croquis (mur d'atelier, pages retrouvées). `g` = variante 0..5. */
export const texFeuille = (g = 0): THREE.CanvasTexture => texture(`leonard-feuille|${g % 6}`, 768, 512, (c) => {
  const N: NomDessin[][] = [["aile", "oiseau"], ["char", "arbalete"], ["homme", "coeur"], ["cheval", "main"], ["fleur", "eau"], ["vis", "robot"]], [a, b] = N[g % 6];
  parchemin(c, 768, 512, g * 13); plume(c, traces(a, 1).traits, 220, 230, 180, 5); plume(c, traces(b, 1).traits, 570, 280, 140, 4.5); notes(c, 50, 440, 320, 3, g); notes(c, 460, 60, 250, 4, g + 3);
});
/** Panneau de bois de peintre, nu (préparé en blanc cassé). */
export const texBoisNu = (): THREE.CanvasTexture => texture("leonard-boisnu", 512, 720, (c) => { c.fillStyle = "#E4CFA2"; c.fillRect(0, 0, 512, 720); for (let i = 0; i < 26; i++) { c.strokeStyle = "rgba(150,108,54,0.22)"; c.lineWidth = 2 + 3 * alea(i); c.beginPath(); for (let y = 0; y <= 720; y += 40) { const x = (i / 26) * 512 + 7 * Math.sin(y * 0.01 + i); if (y) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); } });
/**
 * La Joconde, version blocs : une dame assise, mains croisées, chemin et eau dans la brume. `fait` 0..1 = part peinte (le reste : dessin à l'encre sur le bois) ;
 * `fumee` 0..1 = contours fondus (sfumato) ; 0 = coin de bouche tracé au trait, 1 = aucun trait. Stylisée, jamais une photo du tableau.
 */
export const texJoconde = (fait = 1, fumee = 1): THREE.CanvasTexture => {
  const f = Math.round(fait * 8) / 8, s = Math.round(fumee * 6) / 6;
  return texture(`leonard-joconde|${f}|${s}`, 768, 1080, (c) => {
    c.fillStyle = "#E4CFA2"; c.fillRect(0, 0, 768, 1080);
    c.save(); c.beginPath(); c.rect(0, 0, 768, 1080 * f); c.clip();
    // ciel et montagnes dans la brume
    const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#A9B88E"); g.addColorStop(0.5, "#C7C48E"); g.addColorStop(1, "#8C8A5A"); c.fillStyle = g; c.fillRect(0, 0, 768, 1080);
    const mont = (y: number, h: number, k: string, a: number, gg: number) => { c.fillStyle = k; c.globalAlpha = a; c.beginPath(); c.moveTo(0, 700); for (let x = 0; x <= 768; x += 64) c.lineTo(x, y - h * (0.35 + 0.65 * alea(x * 0.1 + gg)) + 12); c.lineTo(768, 700); c.fill(); c.globalAlpha = 1; };
    c.filter = "blur(7px)"; mont(330, 170, "#7E9A94", 0.7, 1); c.filter = "blur(4px)"; mont(420, 130, "#6A8478", 0.8, 5); mont(520, 90, "#6E7648", 0.9, 9);
    c.strokeStyle = "#B8A468"; c.lineWidth = 20; c.beginPath(); c.moveTo(30, 660); c.bezierCurveTo(200, 610, 20, 540, 150, 480); c.stroke(); c.strokeStyle = "#9FBDB4"; c.lineWidth = 16; c.beginPath(); c.moveTo(760, 600); c.bezierCurveTo(620, 560, 740, 480, 620, 430); c.stroke(); c.filter = "none";
    // balcon
    c.fillStyle = "#4A3A26"; c.fillRect(0, 690, 768, 26);
    // buste
    const bloc = (x: number, y: number, w: number, h: number, r: number, a: string, b: string) => { const q = c.createLinearGradient(x, y, x + w, y + h); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; rr(c, x, y, w, h, r); c.fill(); };
    const doux = 1 + 5 * s; c.filter = `blur(${doux * 0.6}px)`;
    bloc(204, 190, 360, 520, 70, "#33231A", "#1E1410"); // cheveux et voile
    bloc(130, 640, 508, 460, 90, "#4E4A2E", "#2A2618"); // robe
    bloc(296, 560, 176, 190, 40, "#D9AE74", "#B98A52"); // cou
    bloc(236, 700, 300, 90, 40, "#CFA268", "#A87E48"); // décolleté
    bloc(246, 236, 276, 356, 58, "#E8C286", "#C2935A"); // visage carré
    bloc(238, 196, 292, 74, 34, "#3A281C", "#2A1C14"); bloc(226, 230, 42, 400, 20, "#33231A", "#241812"); bloc(500, 230, 42, 400, 20, "#2A1C14", "#1E1410");
    c.fillStyle = "rgba(120,72,34,0.28)"; c.beginPath(); c.ellipse(470, 430, 70, 170, 0, 0, 2 * PI); c.fill(); c.filter = "none";
    // manches et mains croisées
    c.filter = "blur(1.5px)"; bloc(96, 880, 330, 130, 50, "#8A6A34", "#5E4622"); bloc(340, 880, 330, 130, 50, "#7A5C2C", "#4E3A1C"); bloc(300, 900, 200, 84, 34, "#E0B67A", "#C2935A"); bloc(246, 936, 190, 78, 32, "#E8C286", "#CC9E62");
    c.strokeStyle = "rgba(110,66,30,0.55)"; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(262 + i * 34, 962 + i * 7); c.lineTo(300 + i * 34, 1000 + i * 3); c.stroke(); } c.filter = "none";
    // yeux
    for (const x of [326, 442]) { c.fillStyle = "#F4E4C0"; rr(c, x - 30, 366, 60, 34, 15); c.fill(); c.fillStyle = "#4A2E18"; c.beginPath(); c.arc(x + 6, 383, 15, 0, 2 * PI); c.fill(); c.fillStyle = "#FFF8E4"; c.beginPath(); c.arc(x + 11, 377, 4, 0, 2 * PI); c.fill(); c.filter = `blur(${doux * 0.4}px)`; c.fillStyle = "rgba(120,72,34,0.55)"; rr(c, x - 34, 356, 68, 12, 6); c.fill(); c.filter = "none"; }
    c.filter = `blur(${2 + doux * 0.5}px)`; c.fillStyle = "rgba(140,86,42,0.5)"; rr(c, 374, 390, 22, 86, 10); c.fill(); rr(c, 364, 462, 46, 14, 7); c.fill(); c.filter = "none";
    // le sourire : au trait (0) ou fondu (1)
    if (s < 0.95) { c.globalAlpha = 1 - s; c.strokeStyle = "#7A3420"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(336, 520); c.quadraticCurveTo(386, 542, 438, 514); c.stroke(); c.globalAlpha = 1; }
    if (s > 0.05) { c.globalAlpha = s; c.filter = "blur(6px)"; c.fillStyle = "rgba(150,72,48,0.85)"; c.beginPath(); c.ellipse(387, 524, 42, 9, 0, 0, 2 * PI); c.fill(); c.fillStyle = "rgba(112,62,32,0.6)"; c.beginPath(); c.ellipse(338, 514, 16, 11, -0.6, 0, 2 * PI); c.fill(); c.beginPath(); c.ellipse(438, 508, 18, 12, 0.6, 0, 2 * PI); c.fill(); c.filter = "none"; c.globalAlpha = 1; }
    c.restore();
    if (f < 1) { c.save(); c.beginPath(); c.rect(0, 1080 * f, 768, 1080); c.clip(); c.strokeStyle = ENCRE; c.lineWidth = 5; c.globalAlpha = 0.75; for (const [x, y, w, h, r] of [[204, 190, 360, 520, 70], [130, 640, 508, 460, 90], [246, 236, 276, 356, 58], [300, 900, 200, 84, 34], [246, 936, 190, 78, 32], [96, 880, 330, 130, 50], [340, 880, 330, 130, 50]]) { rr(c, x, y, w, h, r); c.stroke(); } c.restore(); }
    // vieux vernis
    c.fillStyle = "rgba(214,160,60,0.10)"; c.fillRect(0, 0, 768, 1080 * f);
  });
};
