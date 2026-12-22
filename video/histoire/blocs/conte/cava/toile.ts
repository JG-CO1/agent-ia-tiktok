/** « Règle n°20 » (cava) — textures au canevas : panneaux n°20 et n°21, tableau de maths, photo de famille, dessins d'enfant, ardoises, clin d'œil. Aucune image externe, aucune marque. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const ligne = (c: Ctx, p: Array<[number, number]>) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
/** Fissure dorée dessinée (cœur clair, bord sombre). */
function fente(c: Ctx, p: Array<[number, number]>, w: number): void {
  c.lineJoin = "miter"; c.lineCap = "butt";
  c.strokeStyle = "#2A120A"; c.lineWidth = w * 2; ligne(c, p);
  c.strokeStyle = "#FFB52E"; c.lineWidth = w; ligne(c, p);
}
/** Petit visage en blocs. */
function visage(c: Ctx, x: number, y: number, t: number, peau: string, poil: string, humeur: "faux" | "gai"): void {
  c.fillStyle = peau; rr(c, x - t / 2, y - t / 2, t, t, t * 0.09); c.fill();
  c.lineWidth = t * 0.035; c.strokeStyle = "#2A1E22"; c.stroke();
  c.fillStyle = poil; rr(c, x - t * 0.54, y - t * 0.6, t * 1.08, t * 0.27, t * 0.07); c.fill(); c.stroke();
  c.fillStyle = "#2A1E22";
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * t * 0.2, y - t * 0.06, t * 0.055, t * 0.09, 0, 0, PI * 2); c.fill(); }
  c.lineWidth = t * 0.045; c.lineCap = "round"; c.beginPath(); c.arc(x, y + t * (humeur === "gai" ? 0.06 : 0.09), t * 0.19, PI * 0.15, PI * 0.85); c.stroke();
}
export const RATIO_REGLE = 1.12;
/** Panneau RÈGLE N°20 : un visage qui se fissure, « ÇA VA » barré. */
export function texRegle20(): THREE.CanvasTexture {
  const w = 900, h = Math.round(w * RATIO_REGLE);
  return texture("cava-r20", w, h, (c) => {
    c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, w, h);
    user(c, w, h, 11, 0.5);
    c.fillStyle = "#8A1C2C"; c.fillRect(0, 0, w, 214);
    ecrire(c, "RÈGLE N°20", w / 2, 112, w * 0.88, 150, "#FFFFFF");
    visage(c, w / 2, 470, 380, "#F0C09A", "#5A3418", "faux");
    fente(c, [[w / 2 + 196, 392], [w / 2 + 150, 440], [w / 2 + 158, 478], [w / 2 + 104, 520], [w / 2 + 112, 566], [w / 2 + 60, 610], [w / 2 + 72, 660]], 13);
    fente(c, [[w / 2 + 104, 520], [w / 2 + 152, 560], [w / 2 + 146, 610]], 8);
    fente(c, [[w / 2 - 40, 366], [w / 2 - 12, 404], [w / 2 - 30, 440]], 8);
    c.fillStyle = "#FFFFFF"; c.strokeStyle = "#2A1E22"; c.lineWidth = 12; rr(c, 130, 728, w - 260, 210, 60); c.fill(); c.stroke();
    ecrire(c, "« ÇA VA »", w / 2, 838, w * 0.6, 150, "#2A1E22");
    c.strokeStyle = "#E02A2A"; c.lineWidth = 34; c.lineCap = "round"; ligne(c, [[118, 936], [w - 118, 730]]);
    c.strokeStyle = "#5A1018"; c.lineWidth = 20; c.strokeRect(10, 10, w - 20, h - 20);
  });
}
/** Panneau du lendemain. */
export function texRegle21(): THREE.CanvasTexture {
  const w = 900, h = Math.round(w * RATIO_REGLE);
  return texture("cava-r21", w, h, (c) => {
    c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, w, h);
    user(c, w, h, 23, 0.5);
    c.fillStyle = "#1E4A7A"; c.fillRect(0, 0, w, 214);
    ecrire(c, "RÈGLE N°21", w / 2, 112, w * 0.88, 150, "#FFFFFF");
    ecrire(c, "?", w / 2, 520, w * 0.6, 520, "#1E4A7A");
    c.fillStyle = "#FFC83A"; c.fillRect(0, h - 210, w, 210);
    ecrire(c, "DEMAIN", w / 2, h - 100, w * 0.8, 150, "#2A1E22");
    c.strokeStyle = "#12304E"; c.lineWidth = 20; c.strokeRect(10, 10, w - 20, h - 20);
  });
}
/** Tableau vert : équations à la craie. */
export function texTableau(): THREE.CanvasTexture {
  const w = 1400, h = 700;
  return texture("cava-tab", w, h, (c) => {
    c.fillStyle = "#245A46"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(230,245,235,${0.015 + 0.02 * ((i * 37) % 10) / 10})`; c.beginPath(); c.ellipse((i * 211) % w, (i * 97) % h, 150, 34, 0.3, 0, PI * 2); c.fill(); }
    const cr = "rgba(245,250,245,0.94)";
    ecrire(c, "x² + 3x − 10 = 0", 380, 110, 640, 84, cr, undefined, MAIN, 700);
    ecrire(c, "(x − 2)(x + 5) = 0", 380, 230, 640, 74, "#FFE08A", undefined, MAIN, 700);
    ecrire(c, "« ça va » ≠ vrai", 1040, 118, 620, 84, "#FFB0A0", undefined, MAIN, 700);
    ecrire(c, "a² + b² = c²", 380, 560, 520, 80, cr, undefined, MAIN, 700);
    c.strokeStyle = cr; c.lineWidth = 7; c.lineJoin = "round"; c.beginPath(); c.moveTo(860, 600); c.lineTo(1240, 600); c.lineTo(860, 300); c.closePath(); c.stroke(); c.strokeRect(860, 556, 44, 44);
    ecrire(c, "a", 820, 450, 60, 64, "#FFE08A", undefined, MAIN, 700); ecrire(c, "b", 1050, 652, 60, 64, "#FFE08A", undefined, MAIN, 700); ecrire(c, "c", 1090, 420, 60, 64, "#FFE08A", undefined, MAIN, 700);
    c.strokeStyle = "rgba(245,250,245,0.7)"; ligne(c, [[70, 300], [690, 300]]);
    ecrire(c, "π ≈ 3,14", 240, 400, 380, 70, cr, undefined, MAIN, 700);
    ecrire(c, "7 × 8 = 56", 560, 420, 330, 60, cr, undefined, MAIN, 700);
  });
}
/** Photo : le père au milieu, ses deux fils contre lui. */
export function texPhoto(): THREE.CanvasTexture {
  return texture("cava-photo", 640, 520, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, "#9AD0F0"); g.addColorStop(0.62, "#E8F4E0"); g.addColorStop(0.63, "#7AB05A"); g.addColorStop(1, "#5A9046");
    c.fillStyle = g; c.fillRect(0, 0, 640, 520);
    c.fillStyle = "#FFE27A"; c.beginPath(); c.arc(560, 80, 44, 0, PI * 2); c.fill();
    const corps = (x: number, y: number, t: number, haut: string) => { c.fillStyle = haut; rr(c, x - t * 0.62, y + t * 0.5, t * 1.24, t * 1.6, t * 0.12); c.fill(); c.lineWidth = t * 0.035; c.strokeStyle = "#2A1E22"; c.stroke(); };
    corps(320, 170, 170, "#6A5A3A"); visage(c, 320, 170, 170, "#E8B48E", "#2E1C14", "gai");
    c.fillStyle = "rgba(60,40,30,0.5)"; rr(c, 268, 216, 104, 34, 16); c.fill(); c.strokeStyle = "#2A1E22"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.arc(320, 182, 30, PI * 0.15, PI * 0.85); c.stroke();
    corps(140, 280, 130, "#7A1E32"); visage(c, 140, 280, 130, "#E8B48E", "#2E1C14", "gai");
    corps(490, 330, 106, "#2E6AC8"); visage(c, 490, 330, 106, "#F0C09A", "#5A3418", "gai");
    c.strokeStyle = "#FFFFFF"; c.lineWidth = 34; c.strokeRect(0, 0, 640, 520);
  });
}
/** Dessins d'enfant sur le frigo. */
export function texDessin(i: number): THREE.CanvasTexture {
  return texture(`cava-des|${i}`, 420, 520, (c) => {
    c.fillStyle = i % 2 ? "#FFFDF2" : "#F2FAFF"; c.fillRect(0, 0, 420, 520);
    c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 11;
    const bon = (x: number, y: number, t: number, k: string) => { c.strokeStyle = k; c.beginPath(); c.arc(x, y, t * 0.26, 0, PI * 2); c.stroke(); ligne(c, [[x, y + t * 0.26], [x, y + t * 0.9]]); ligne(c, [[x - t * 0.36, y + t * 0.42], [x + t * 0.36, y + t * 0.42]]); ligne(c, [[x - t * 0.24, y + t * 1.35], [x, y + t * 0.9], [x + t * 0.24, y + t * 1.35]]); c.lineWidth = 7; c.beginPath(); c.arc(x, y + t * 0.02, t * 0.12, 0.3, PI - 0.3); c.stroke(); c.lineWidth = 11; };
    if (i === 0) { c.strokeStyle = "#FFB020"; c.beginPath(); c.arc(330, 90, 40, 0, PI * 2); c.stroke(); bon(130, 200, 150, "#C8283C"); bon(280, 250, 110, "#2E6AC8"); ecrire(c, "SAMI + MOI", 210, 465, 360, 62, "#3A3A5A", undefined, MAIN, 700); }
    else if (i === 1) { c.strokeStyle = "#D8603A"; ligne(c, [[90, 400], [90, 230], [330, 230], [330, 400], [90, 400]]); ligne(c, [[70, 235], [210, 110], [350, 235]]); c.strokeStyle = "#3A8A4A"; ligne(c, [[20, 420], [400, 420]]); c.strokeStyle = "#2E6AC8"; c.strokeRect(180, 310, 60, 90); }
    else { c.fillStyle = "#E8405A"; c.beginPath(); c.moveTo(210, 370); c.bezierCurveTo(20, 240, 90, 90, 210, 180); c.bezierCurveTo(330, 90, 400, 240, 210, 370); c.fill(); ecrire(c, "PAPA", 210, 455, 300, 80, "#3A3A5A", undefined, MAIN, 700); }
  });
}
/** Ardoise de la boulangerie. */
export function texArdoise(): THREE.CanvasTexture {
  return texture("cava-ard", 620, 760, (c) => {
    c.fillStyle = "#23282C"; c.fillRect(0, 0, 620, 760);
    ecrire(c, "DU JOUR", 310, 90, 500, 100, "#FFE08A", undefined, MAIN, 700);
    c.strokeStyle = "#FFFFFF"; c.lineWidth = 6; ligne(c, [[70, 160], [550, 160]]);
    ["Pain", "Croissant", "Brioche", "Tarte"].forEach((t, i) => ecrire(c, t, 310, 250 + i * 128, 480, 92, "#F6F6F0", undefined, MAIN, 700));
  });
}
/** Paupière qui se ferme (clin d'œil) : ovale de peau et arc sombre, fond transparent. */
export function texClin(peau: string): THREE.CanvasTexture {
  return texture(`cava-clin|${peau}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = peau; c.beginPath(); c.ellipse(128, 128, 122, 126, 0, 0, PI * 2); c.fill();
    c.strokeStyle = "#2A1E22"; c.lineWidth = 34; c.lineCap = "round"; c.beginPath(); c.arc(128, 176, 86, PI * 1.13, PI * 1.87); c.stroke();
  });
}
/** Affiche de rue. */
export function texAffiche(lignes: string[], fond: string, encre = "#FFFFFF"): THREE.CanvasTexture {
  return texture(`cava-aff|${lignes.join("|")}|${fond}`, 512, 700, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, 512, 700); user(c, 512, 700, 5, 0.8);
    lignes.forEach((l, i) => ecrire(c, l, 256, (700 * (i + 0.5)) / lignes.length, 440, 560 / lignes.length, encre, undefined, POLICE));
  });
}
