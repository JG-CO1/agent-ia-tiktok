/** Lieu « monde » : textures dessinées au canevas (aucune image externe, aucune citation, aucune marque) : radiographies, télégramme, tableau noir, carte, croquis, dates. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Q = (k: number, n = 24) => Math.round(Math.max(0, Math.min(1, k)) * n) / n;
const SERIF = `Georgia, "Times New Roman", "DejaVu Serif", serif`;

/** Plaque gravée : lignes [texte, taille relative]. `r` = hauteur / largeur. */
export const texPlaque = (lignes: Array<[string, number]>, r: number, fond = "#C8A050", encre = "#3A2810"): THREE.CanvasTexture => texture(`monde-plaque|${lignes.join("/")}|${r}|${fond}`, 1024, Math.round(1024 * r), (c) => {
  const h = Math.round(1024 * r), tot = lignes.reduce((s, l) => s + l[1], 0); c.fillStyle = fond; c.fillRect(0, 0, 1024, h);
  c.strokeStyle = encre; c.globalAlpha = 0.6; c.lineWidth = 7; c.strokeRect(22, 22, 980, h - 44); c.globalAlpha = 1;
  let y = h * 0.1; for (const [t, s] of lignes) { const q = (h * 0.8 * s) / tot; ecrire(c, t, 512, y + q / 2, 880, q * 0.72, encre, undefined, SERIF, 700); y += q; }
  user(c, 1024, h, 5, 0.35);
});
/** Étiquette de papier : une matière et une année. Rapport 2,6:1. */
export const texEtiq = (a: string, b: string): THREE.CanvasTexture => texture(`monde-etiq|${a}|${b}`, 832, 320, (c) => {
  c.fillStyle = "#FBF4E0"; rr(c, 0, 0, 832, 320, 20); c.fill(); c.strokeStyle = "#B89A5A"; c.lineWidth = 8; rr(c, 14, 14, 804, 292, 14); c.stroke();
  ecrire(c, a, 416, 118, 720, 120, "#1E2A5A", undefined, MAIN, 700); ecrire(c, b, 416, 234, 500, 104, "#8A2A2A", undefined, MAIN, 700); user(c, 832, 320, 4, 0.35);
});
/** Télégramme : bandes de papier collées. Rapport 1,5:1. */
export const texTelegramme = (): THREE.CanvasTexture => texture("monde-telegramme", 1200, 800, (c) => {
  c.fillStyle = "#A9C4DC"; c.fillRect(0, 0, 1200, 800); c.strokeStyle = "#3A567A"; c.lineWidth = 9; c.strokeRect(26, 26, 1148, 748);
  ecrire(c, "TÉLÉGRAMME", 600, 118, 980, 130, "#24385A", undefined, SERIF, 700); c.fillStyle = "#3A567A"; c.fillRect(60, 196, 1080, 7);
  ["STOCKHOLM   1911", "MARIE CURIE", "PRIX NOBEL"].forEach((l, i) => { const y = 250 + i * 160, d = (al(i + 2) - 0.5) * 24; c.save(); c.translate(600 + d, y + 62); c.rotate((al(i) - 0.5) * 0.02); c.fillStyle = "#F6F0DC"; c.fillRect(-500, -60, 1000, 120); c.strokeStyle = "rgba(40,50,70,0.35)"; c.lineWidth = 3; c.strokeRect(-500, -60, 1000, 120); ecrire(c, l, 0, 4, 900, 88, "#1A1E2A", undefined, `"Courier New", "DejaVu Sans Mono", monospace`, 700); c.restore(); });
  user(c, 1200, 800, 8, 0.4);
});
/** Tableau noir : courbes, axes, lettres grecques isolées (aucune formule célèbre, aucune phrase). `k` = part tracée. Rapport 2:1. */
export const texTableau = (g = 0, k = 1): THREE.CanvasTexture => { const q = Q(k, 12); return texture(`monde-tableau|${g}|${q}`, 1400, 700, (c) => {
  c.fillStyle = "#26332E"; c.fillRect(0, 0, 1400, 700);
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(220,230,220,${0.015 + 0.03 * al(i + g)})`; c.beginPath(); c.ellipse(al(i * 3 + g) * 1400, al(i * 5 + g) * 700, 160, 30 + 40 * al(i), al(i * 7) * 3, 0, 7); c.fill(); }
  c.strokeStyle = "rgba(240,240,228,0.9)"; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 8;
  const X = 90, Y = 600; c.beginPath(); c.moveTo(X, 90); c.lineTo(X, Y); c.lineTo(640, Y); c.stroke(); c.beginPath(); c.moveTo(X - 18, 116); c.lineTo(X, 88); c.lineTo(X + 18, 116); c.moveTo(614, Y - 18); c.lineTo(642, Y); c.lineTo(614, Y + 18); c.stroke();
  const C = ["#F6D98A", "#9AD0F0", "#F0A898"];
  for (let e = 0; e < 3; e++) { c.strokeStyle = C[(e + g) % 3]; c.beginPath(); const n = Math.floor(60 * Math.min(1, q * 1.4)); for (let i = 0; i <= n; i++) { const u = i / 60, v = g % 2 ? Math.exp(-u * (1.4 + e * 1.3)) * 0.92 : (u * (3.4 - e * 0.7)) ** 3 / (Math.exp(u * (6.4 - e)) - 0.98) * 0.62; const x = X + u * 520, y = Y - Math.min(0.96, v) * 460; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  const M = ["λ", "ν", "h", "Σ", "∫", "θ", "α", "β", "γ", "π", "∂", "ε"]; const m = Math.floor(18 * q);
  for (let i = 0; i < m; i++) { const l = Math.floor(i / 6), x = 760 + (i % 6) * 104, y = 150 + l * 170; ecrire(c, i % 3 === 1 ? ["+", "=", "−", "·"][Math.floor(al(i + g) * 4)] : M[Math.floor(al(i * 3 + g * 7) * 12)], x, y + 16 * (al(i) - 0.5), 100, 104, "rgba(244,244,232,0.92)", undefined, SERIF, 400); if (i % 6 === 4) { c.strokeStyle = "rgba(244,244,232,0.85)"; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 60, y + 66); c.lineTo(x + 60, y + 66); c.stroke(); } }
}); };

// ------------------------------------------------------------------ Radiographies : blanc bleuté sur noir (jamais de vert)
function os(c: Ctx, a: [number, number], b: [number, number], w: number, f = 1): void {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(dy, dx));
  const G = c.createLinearGradient(0, -w / 2, 0, w / 2); G.addColorStop(0, `rgba(248,252,255,${f})`); G.addColorStop(0.5, `rgba(186,204,222,${f * 0.92})`); G.addColorStop(1, `rgba(248,252,255,${f})`);
  c.fillStyle = G; c.beginPath(); c.moveTo(0, -w * 0.62); c.quadraticCurveTo(l * 0.18, -w * 0.36, l * 0.5, -w * 0.34); c.quadraticCurveTo(l * 0.82, -w * 0.36, l, -w * 0.58); c.quadraticCurveTo(l + w * 0.34, 0, l, w * 0.58); c.quadraticCurveTo(l * 0.82, w * 0.36, l * 0.5, w * 0.34); c.quadraticCurveTo(l * 0.18, w * 0.36, 0, w * 0.62); c.quadraticCurveTo(-w * 0.34, 0, 0, -w * 0.62); c.fill(); c.restore();
}
const fond = (c: Ctx, w: number, h: number, on: number, g: number) => {
  c.fillStyle = "#05070C"; c.fillRect(0, 0, w, h); const G = c.createRadialGradient(w / 2, h * 0.5, 40, w / 2, h * 0.5, Math.max(w, h) * 0.62); G.addColorStop(0, `rgba(66,88,122,${0.85 * on})`); G.addColorStop(1, "rgba(6,9,16,0)"); c.fillStyle = G; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900 * on; i++) { c.fillStyle = `rgba(190,210,235,${0.05 + 0.08 * al(i + g)})`; c.fillRect(al(i * 3 + g) * w, al(i * 7 + g) * h, 3, 3); }
};
/** Une main en radiographie, blanche sur noir. `on` = allumage 0..1, `e` = écart des doigts 0..1 (la main bouge). Carré. */
export const texMain = (on: number, e = 0.5): THREE.CanvasTexture => { const o = Q(on, 8), q = Q(e, 12); return texture(`monde-main|${o}|${q}`, 1024, 1024, (c) => {
  fond(c, 1024, 1024, o, Math.round(q * 12) * 31); if (o < 0.05) return; c.globalAlpha = o;
  const base: Array<[number, number]> = [[352, 600], [430, 566], [512, 556], [592, 574], [664, 622]], L = [[150, 96, 74], [178, 122, 88], [192, 132, 92], [176, 118, 86], [140, 88, 70]], A = [-0.62, -0.24, 0, 0.22, 0.5];
  // la chair : un voile
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "rgba(120,146,178,0.34)";
  const doigts = base.map((b, i) => { const a = A[i] * (0.55 + 0.75 * q) + (i ? 0 : -0.14), P: Array<[number, number]> = [b]; let x = b[0], y = b[1]; for (const [j, l] of (i === 0 ? L[0].slice(0, 2) : L[i]).entries()) { const t = a * (1 + 0.12 * j); x += Math.sin(t) * l; y -= Math.cos(t) * l; P.push([x, y]); } return P; });
  for (const P of doigts) { c.lineWidth = 92; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
  c.fillStyle = "rgba(120,146,178,0.34)"; c.beginPath(); c.moveTo(310, 590); c.quadraticCurveTo(500, 500, 706, 620); c.quadraticCurveTo(700, 800, 640, 1024); c.lineTo(392, 1024); c.quadraticCurveTo(350, 800, 310, 590); c.fill();
  // métacarpes, phalanges, carpe, avant-bras
  const car: Array<[number, number]> = [[430, 800], [470, 786], [520, 780], [566, 790], [606, 806]];
  base.forEach((b, i) => { const p = car[i], u = 0.06; os(c, [p[0] + (b[0] - p[0]) * u, p[1] + (b[1] - p[1]) * u], [p[0] + (b[0] - p[0]) * 0.94, p[1] + (b[1] - p[1]) * 0.94], i ? 44 : 48); });
  doigts.forEach((P, i) => { for (let j = 0; j + 1 < P.length; j++) { const a = P[j], b = P[j + 1], s = 0.08; os(c, [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], [b[0] - (b[0] - a[0]) * s, b[1] - (b[1] - a[1]) * s], 40 - 6 * j - (i === 4 ? 4 : 0)); } });
  c.fillStyle = "rgba(226,238,250,0.9)"; for (const [x, y, r] of [[448, 838, 30], [500, 826, 32], [552, 832, 31], [598, 846, 27], [470, 886, 30], [524, 882, 32], [576, 890, 29]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.86, x, 0, 7); c.fill(); c.strokeStyle = "rgba(60,80,110,0.7)"; c.lineWidth = 4; c.stroke(); }
  os(c, [484, 940], [474, 1080], 66); os(c, [568, 944], [574, 1080], 52);
}); };
/** Un os de jambe et une petite tache ronde ; `cible` 0..1 = un cercle qui l'entoure. Rapport 0,8:1. */
export const texOs = (on: number, cible: number): THREE.CanvasTexture => { const o = Q(on, 8), q = Q(cible, 10); return texture(`monde-os|${o}|${q}`, 819, 1024, (c) => {
  fond(c, 819, 1024, o, 5); if (o < 0.05) return; c.globalAlpha = o;
  c.fillStyle = "rgba(120,146,178,0.3)"; c.beginPath(); c.moveTo(210, 0); c.quadraticCurveTo(150, 520, 250, 1024); c.lineTo(600, 1024); c.quadraticCurveTo(660, 520, 600, 0); c.fill();
  os(c, [380, -120], [400, 700], 118); os(c, [404, 780], [396, 1240], 124); os(c, [540, 800], [530, 1240], 54);
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(548, 420, 36, 25, 0.5, 0, 7); c.fill();
  if (q > 0) { c.strokeStyle = `rgba(255,196,90,${q})`; c.lineWidth = 13; c.beginPath(); c.arc(548, 420, 78 + 70 * (1 - q), 0, 7 * q); c.stroke(); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.beginPath(); c.moveTo(548 + x * 84, 420 + y * 84); c.lineTo(548 + x * 122, 420 + y * 122); c.stroke(); } }
}); };

// ------------------------------------------------------------------ Papiers
/** Carte routière dépliée : routes, rivière, bois, villages (sans nom). Rapport 1,5:1. */
export const texCarte = (): THREE.CanvasTexture => texture("monde-carte", 1200, 800, (c) => {
  c.fillStyle = "#EFE3C2"; c.fillRect(0, 0, 1200, 800);
  for (let i = 0; i < 16; i++) { c.fillStyle = "rgba(150,160,110,0.5)"; c.beginPath(); c.ellipse(al(i) * 1200, al(i * 3) * 800, 50 + 70 * al(i * 5), 34 + 40 * al(i * 7), al(i) * 3, 0, 7); c.fill(); }
  const L = (P: Array<[number, number]>, col: string, w: number) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); P.forEach(([x, y], i) => (i ? c.quadraticCurveTo((P[i - 1][0] + x) / 2 + 40, (P[i - 1][1] + y) / 2 - 30, x, y) : c.moveTo(x, y))); c.stroke(); };
  L([[0, 520], [260, 440], [560, 560], [860, 420], [1200, 500]], "#7FA6C4", 22);
  for (const P of [[[60, 0], [220, 260], [520, 330], [800, 200], [1200, 240]], [[220, 260], [300, 560], [240, 800]], [[520, 330], [640, 620], [980, 800]], [[800, 200], [760, 0]]] as Array<Array<[number, number]>>) { L(P, "#8A4A30", 15); L(P, "#F4E9CC", 6); }
  for (const [x, y] of [[220, 260], [520, 330], [800, 200], [300, 560], [640, 620], [980, 480]]) { c.fillStyle = "#4A2A1E"; for (let i = 0; i < 6; i++) c.fillRect(x - 26 + (i % 3) * 20, y - 18 + Math.floor(i / 3) * 20, 14, 14); }
  c.strokeStyle = "#C8342E"; c.lineWidth = 12; c.setLineDash([30, 20]); c.beginPath(); c.moveTo(220, 260); c.quadraticCurveTo(400, 280, 520, 330); c.quadraticCurveTo(600, 480, 640, 620); c.stroke(); c.setLineDash([]); c.strokeStyle = "rgba(90,70,40,0.35)"; c.lineWidth = 5; for (const x of [300, 600, 900]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 800); c.stroke(); } c.beginPath(); c.moveTo(0, 400); c.lineTo(1200, 400); c.stroke(); user(c, 1200, 800, 3, 0.5);
});
/** Croquis au crayon : une voiture, un tube, des rayons, une main. `k` = part dessinée. Rapport 1,5:1. */
export const texCroquis = (k: number): THREE.CanvasTexture => { const q = Q(k, 16); return texture(`monde-croquis|${q}`, 1200, 800, (c) => {
  c.fillStyle = "#F4EBD2"; c.fillRect(0, 0, 1200, 800); c.strokeStyle = "#2A2E3E"; c.lineWidth = 11; c.lineCap = "round"; c.lineJoin = "round";
  const T: Array<Array<[number, number]>> = [[[150, 560], [150, 250], [560, 250], [560, 560]], [[560, 330], [700, 330], [730, 440], [900, 450], [920, 560], [120, 560]], [[230, 330], [470, 330], [470, 470], [230, 470], [230, 330]]];
  const cer: Array<[number, number, number]> = [[280, 590, 74], [780, 590, 74]]; const n = T.length + cer.length + 4, m = q * n;
  T.forEach((P, i) => { const u = Math.min(1, Math.max(0, m - i)); if (u <= 0) return; const tot = P.length - 1, v = u * tot; c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let j = 1; j <= tot; j++) { const w = Math.min(1, v - j + 1); if (w <= 0) break; c.lineTo(P[j - 1][0] + (P[j][0] - P[j - 1][0]) * w + 3 * (al(j + i) - 0.5), P[j - 1][1] + (P[j][1] - P[j - 1][1]) * w); } c.stroke(); });
  cer.forEach(([x, y, r], i) => { const u = Math.min(1, Math.max(0, m - 3 - i)); if (u > 0) { c.beginPath(); c.arc(x, y, r, 0, 6.4 * u); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.3, 0, 6.4 * u); c.stroke(); } });
  for (let i = 0; i < 4; i++) { const u = Math.min(1, Math.max(0, m - 5 - i)); if (u > 0) { c.strokeStyle = "#C8642E"; c.lineWidth = 9; c.beginPath(); for (let j = 0; j <= 20 * u; j++) { const x = 960 + j * 10, y = 200 + i * 60 + 12 * Math.sin(j * 1.3); if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); } }
  user(c, 1200, 800, 6, 0.4);
}); };
/** Feuille de calendrier : une année. Rapport 0,9:1. */
export const texAnnee = (a: string): THREE.CanvasTexture => texture(`monde-annee|${a}`, 720, 800, (c) => {
  c.fillStyle = "#F6EFDC"; c.fillRect(0, 0, 720, 800); c.fillStyle = "#8A2A2A"; c.fillRect(0, 0, 720, 170); for (const x of [180, 540]) { c.fillStyle = "#3A1A1A"; c.beginPath(); c.arc(x, 85, 24, 0, 7); c.fill(); }
  ecrire(c, a, 360, 470, 620, 300, "#22202A", undefined, SERIF, 700); c.fillStyle = "rgba(40,36,50,0.35)"; for (let i = 0; i < 14; i++) c.fillRect(90 + (i % 7) * 80, 680 + Math.floor(i / 7) * 46, 46, 14); user(c, 720, 800, 2, 0.45);
});
/** Page de notes : lignes d'encre et un petit schéma (rien de lisible). Rapport 0,75:1. */
export const texNotes = (g = 0): THREE.CanvasTexture => texture(`monde-notes|${g}`, 600, 800, (c) => {
  c.fillStyle = "#F8F1DD"; c.fillRect(0, 0, 600, 800); c.strokeStyle = "rgba(30,42,90,0.65)"; c.lineWidth = 6; c.lineCap = "round";
  for (let y = 80; y < 740; y += 48) { if (y > 280 && y < 480) continue; c.beginPath(); for (let x = 60; x < 540 - ((y * 7 + g * 50) % 160); x += 9) c.lineTo(x, y + 6 * Math.sin(x * 0.13 + y + g)); c.stroke(); }
  c.strokeStyle = "#8A2A2A"; c.beginPath(); c.moveTo(90, 460); c.lineTo(90, 300); c.moveTo(90, 460); c.lineTo(500, 460); c.stroke(); c.beginPath(); for (let i = 0; i <= 40; i++) { const x = 90 + i * 10, y = 460 - 140 * Math.exp(-(((i - 18 - g * 3) / 9) ** 2)); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); user(c, 600, 800, g, 0.4);
});
/** Paysage de campagne au crépuscule, flou de vitesse, pour la fenêtre du train. Rapport 4:1 (se répète). */
export const texCampagne = (): THREE.CanvasTexture => texture("monde-campagne", 2048, 512, (c) => {
  const G = c.createLinearGradient(0, 0, 0, 512); G.addColorStop(0, "#8FA6C0"); G.addColorStop(0.55, "#E6C8A0"); G.addColorStop(0.6, "#8A8A5A"); G.addColorStop(1, "#5E5E3C"); c.fillStyle = G; c.fillRect(0, 0, 2048, 512);
  c.fillStyle = "#74805E"; c.beginPath(); c.moveTo(0, 330); for (let x = 0; x <= 2048; x += 32) c.lineTo(x, 300 + 24 * Math.sin((x / 2048) * 12.566) + 10 * Math.sin((x / 2048) * 37.7)); c.lineTo(2048, 512); c.lineTo(0, 512); c.fill();
  for (let i = 0; i < 24; i++) { const x = al(i) * 2048, h = 40 + 70 * al(i * 3); c.fillStyle = i % 5 ? "rgba(70,78,48,0.9)" : "rgba(190,150,120,0.9)"; if (i % 5) { c.beginPath(); c.ellipse(x, 330 - h * 0.4, 22 + 16 * al(i * 7), h * 0.6, 0, 0, 7); c.fill(); } else { c.fillRect(x - 40, 292, 80, 50); c.fillStyle = "#7A4A3A"; c.beginPath(); c.moveTo(x - 50, 292); c.lineTo(x, 256); c.lineTo(x + 50, 292); c.fill(); } }
});
export { POLICE };
