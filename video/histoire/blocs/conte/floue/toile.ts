/** « Règle floue » — tout ce qui est DESSINÉ à plat (canevas, aucune image externe, aucune marque) : les photos de la pellicule et leurs indices (l'ombre aux bras
 *  en triangle, le reflet dans la vitre ou les lunettes), le contour d'or qui les révèle, les panneaux, l'interface de la photo, l'onde de lumière. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, type Ctx } from "../atelier/toile";

const PI = Math.PI, W = 640, Hh = 800;
export const ROUX = "#E0562A", PEAU_S = "#F2C09A", VERT = "#2EA860", JAUNE_M = "#FFC928";
type Bon = { peau?: string; poil?: string; haut: string; bas?: string; coupe?: "petard" | "court" | "chignon" | "long" | "chauve" | "bonnet" | "queue"; bras?: "haut" | "bas" | "hanche" | "devant"; bouche?: "rire" | "sourire" | "o"; yeux?: "joie" | "ouvert" | "ferme"; lunettes?: boolean; taches?: boolean; moustache?: boolean; pen?: number };
const R = (c: Ctx, k: string, x: number, y: number, w: number, h: number, r = 4): void => { c.fillStyle = k; rr(c, x, y, w, h, r); c.fill(); };
/** Un personnage en blocs, de face : pieds en (x, y), hauteur `h`. */
function bon(c: Ctx, x: number, y: number, h: number, o: Bon): void {
  const u = h / 29, peau = o.peau ?? "#F2C6A2", poil = o.poil ?? "#4A2E1E", bas = o.bas ?? "#2E4E8E"; c.save(); c.translate(x, y); c.rotate(o.pen ?? 0);
  for (const s of [-1, 1]) { R(c, bas, s * 2.4 * u - 2.1 * u, -9.5 * u, 4.2 * u, 8.6 * u, u); R(c, "#F6F0E2", s * 2.4 * u - 2.4 * u, -1.6 * u, 4.8 * u, 1.6 * u, u * 0.6); }
  const bras = o.bras ?? "bas"; for (const s of [-1, 1]) { c.save(); c.translate(s * 6.4 * u, -17.6 * u); c.rotate(s * (bras === "haut" ? -2.6 : bras === "hanche" ? -0.7 : bras === "devant" ? 0.35 : -0.12)); R(c, o.haut, -2 * u, -0.6 * u, 4 * u, 6.6 * u, u); R(c, peau, -1.7 * u, 5.6 * u, 3.4 * u, 2.8 * u, u); c.restore(); }
  R(c, o.haut, -4.7 * u, -19 * u, 9.4 * u, 10 * u, u); c.fillStyle = "rgba(0,0,0,0.10)"; c.fillRect(-4.7 * u, -10.6 * u, 9.4 * u, 1.6 * u);
  // tête
  R(c, peau, -4.2 * u, -27.4 * u, 8.4 * u, 8.4 * u, u * 0.8); const yy = -23.6 * u, col = "#2A1A14";
  if (o.lunettes) { for (const s of [-1, 1]) R(c, "#1A1E2E", s * 2 * u - 1.75 * u, yy - 1.4 * u, 3.5 * u, 2.7 * u, u * 0.6); c.fillStyle = "#1A1E2E"; c.fillRect(-u, yy - 0.8 * u, 2 * u, 0.6 * u); }
  else for (const s of [-1, 1]) { if (o.yeux === "ouvert") { c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(s * 1.9 * u, yy, 1.15 * u, 0, 2 * PI); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(s * 1.9 * u, yy, 0.62 * u, 0, 2 * PI); c.fill(); } else { c.strokeStyle = col; c.lineWidth = 0.5 * u; c.lineCap = "round"; c.beginPath(); c.arc(s * 1.9 * u, yy + (o.yeux === "ferme" ? -0.5 : 0.5) * u, 1.05 * u, o.yeux === "ferme" ? 0.15 * PI : 1.15 * PI, o.yeux === "ferme" ? 0.85 * PI : 1.85 * PI); c.stroke(); } }
  if (o.taches) { c.fillStyle = "rgba(200,96,50,0.65)"; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(s * (2.1 + 0.6 * i) * u, (-22 + 0.35 * (i % 2)) * u, 0.24 * u, 0, 2 * PI); c.fill(); } }
  c.fillStyle = "#7A2A24"; c.beginPath(); if (o.bouche === "sourire") { c.strokeStyle = "#7A2A24"; c.lineWidth = 0.5 * u; c.arc(0, -22.2 * u, 1.7 * u, 0.15 * PI, 0.85 * PI); c.stroke(); } else if (o.bouche === "o") { c.arc(0, -20.9 * u, 0.9 * u, 0, 2 * PI); c.fill(); } else { c.arc(0, -21.7 * u, 1.9 * u, 0, PI); c.fill(); c.fillStyle = "#FFFFFF"; c.fillRect(-1.5 * u, -21.7 * u, 3 * u, 0.55 * u); }
  if (o.moustache) R(c, poil, -2 * u, -22.1 * u, 4 * u, 0.8 * u, u * 0.4);
  // cheveux
  c.fillStyle = poil; const cp = o.coupe ?? "court"; if (cp === "chauve") { R(c, poil, -4.7 * u, -24.6 * u, 1.1 * u, 3 * u, u * 0.5); R(c, poil, 3.6 * u, -24.6 * u, 1.1 * u, 3 * u, u * 0.5); }
  else if (cp === "bonnet") { R(c, "#E8283A", -4.7 * u, -29.4 * u, 9.4 * u, 4 * u, u); R(c, "#FFFFFF", -4.9 * u, -26.4 * u, 9.8 * u, 1.4 * u, u * 0.6); c.beginPath(); c.fillStyle = "#FFFFFF"; c.arc(0, -30 * u, 1.4 * u, 0, 2 * PI); c.fill(); }
  else { R(c, poil, -4.5 * u, -28.6 * u, 9 * u, 2.6 * u, u * 0.6); for (const s of [-1, 1]) R(c, poil, s * 4.2 * u - 0.45 * u, -28 * u, 0.9 * u, cp === "long" ? 10 * u : 3.6 * u, u * 0.3);
    if (cp === "petard") for (let i = 0; i < 6; i++) { c.save(); c.translate((-3.8 + i * 1.52) * u, -27.8 * u); c.rotate((i - 2.5) * 0.2); R(c, i % 2 ? poil : "#F07A3E", -0.75 * u, -3.6 * u, 1.5 * u, 4 * u, u * 0.3); c.restore(); }
    if (cp === "chignon") { c.beginPath(); c.arc(0, -30 * u, 2.1 * u, 0, 2 * PI); c.fill(); } if (cp === "queue") R(c, poil, 3.8 * u, -27 * u, 2 * u, 7 * u, u); }
  c.restore();
}
const SACHA: Bon = { peau: PEAU_S, poil: ROUX, coupe: "petard", haut: VERT, taches: true };
/** Le chien, gueule ouverte, fier : gros plan de face. */
function chienGros(c: Ctx, x: number, y: number, k: number, pen: number, clin = false): void {
  c.save(); c.translate(x, y); c.rotate(pen); c.scale(k, k); const P = "#F4E6CC", B = "#C87A3A", N = "#2A1A1E";
  R(c, P, -150, 120, 300, 320, 40); R(c, "#E8283A", -150, 128, 300, 46, 20); c.fillStyle = "#F2C030"; c.beginPath(); c.arc(0, 196, 34, 0, 2 * PI); c.fill();
  for (const s of [-1, 1]) { c.save(); c.translate(s * 150, -100); c.rotate(s * (s > 0 ? 0.5 : -0.1) + (s > 0 ? 0 : 0.2)); R(c, B, -44, -20, 88, s > 0 ? 150 : 190, 30); c.restore(); }
  R(c, P, -160, -160, 320, 300, 44); R(c, B, 10, -160, 150, 150, 40); R(c, "#FFF6E6", -96, 0, 192, 150, 40); R(c, N, -44, 4, 88, 56, 22); c.strokeStyle = N; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 58); c.lineTo(0, 88); c.stroke(); R(c, "#7A2A2E", -60, 84, 120, 40, 18); R(c, "#FF7A8E", -34, 96, 68, 96, 30);
  for (const s of [-1, 1]) { if (clin && s > 0) { c.beginPath(); c.arc(s * 74, -56, 26, 1.15 * PI, 1.85 * PI); c.stroke(); continue; } c.fillStyle = N; c.beginPath(); c.arc(s * 74, -56, 28, 0, 2 * PI); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(s * 74 + 9, -66, 10, 0, 2 * PI); c.fill(); } c.restore();
}
function petitChien(c: Ctx, x: number, y: number, k: number): void { c.save(); c.translate(x, y); c.scale(k, k); R(c, "#F4E6CC", -34, -46, 60, 32, 10); for (const q of [-28, -12, 6, 18]) R(c, "#F4E6CC", q, -18, 9, 18, 3); R(c, "#F4E6CC", 14, -78, 40, 38, 10); R(c, "#C87A3A", 40, -80, 12, 30, 5); R(c, "#C87A3A", -30, -46, 24, 16, 6); c.fillStyle = "#2A1A1E"; c.beginPath(); c.arc(28, -62, 4, 0, 7); c.arc(42, -62, 4, 0, 7); c.fill(); R(c, "#2A1A1E", 30, -54, 11, 7, 3); c.strokeStyle = "#F4E6CC"; c.lineWidth = 9; c.beginPath(); c.moveTo(-32, -40); c.lineTo(-50, -62); c.stroke(); c.restore(); }

// ------------------------------------------------------------------ Les indices : l'ombre de celle qui prend la photo, bras en triangle ; son reflet
/** Ombre vue depuis l'objectif : buste, tête, deux coudes écartés. (cx, y) = bas ; `h` = hauteur ; `gras` épaissit (contour). */
export function ombre(c: Ctx, cx: number, y: number, h: number, couleur: string, gras = 0, bas = 0.45): void {
  const w = h * 0.36; c.fillStyle = c.strokeStyle = couleur; c.lineJoin = "round"; c.lineCap = "round";
  c.beginPath(); c.moveTo(cx - w * bas - gras, y + gras); c.lineTo(cx - w * 0.52 - gras, y - h * 0.6 - gras * 0.4); c.lineTo(cx + w * 0.52 + gras, y - h * 0.6 - gras * 0.4); c.lineTo(cx + w * bas + gras, y + gras); c.closePath(); c.fill();
  rr(c, cx - w * 0.3 - gras, y - h * 0.93 - gras, w * 0.6 + 2 * gras, h * 0.3 + 2 * gras, w * 0.16 + gras); c.fill(); c.beginPath(); c.arc(cx, y - h * 0.97, w * 0.17 + gras, 0, 2 * PI); c.fill(); // tête, chignon
  c.lineWidth = w * 0.24 + 2 * gras; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * w * 0.42, y - h * 0.55); c.lineTo(cx + s * w * 1.16, y - h * 0.66); c.lineTo(cx + s * w * 0.24, y - h * 0.84); c.stroke(); }
}
type Indice = { genre: "ombre" | "reflet"; l: Array<[number, number, number]> };
/** Où est l'indice de chaque photo (repère 640 × 800). */
const IND: Indice[] = [
  { genre: "ombre", l: [[470, 800, 270]] }, // anniversaire
  { genre: "ombre", l: [[380, 800, 330]] }, // plage
  { genre: "reflet", l: [[486, 330, 180]] }, // Noël : la vitre
  { genre: "ombre", l: [[190, 800, 215]] }, // tout le monde
  { genre: "ombre", l: [[520, 800, 210]] }, // le chien
  { genre: "reflet", l: [[256, 372, 92], [392, 372, 92]] }, // ses lunettes de ski
  { genre: "ombre", l: [[170, 800, 260]] }, // le vélo
  { genre: "ombre", l: [[500, 800, 240]] }, // la rentrée
];
export const NB_PHOTOS = IND.length;
function decorP(c: Ctx, i: number, v: number): void {
  const ciel = (a: string, b: string, y: number) => { const g = c.createLinearGradient(0, 0, 0, y); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, y); };
  const om = (o = 0.34) => { for (const [x, y, h] of IND[i].l) ombre(c, x, y, h, `rgba(20,24,50,${o})`); };
  switch (i) {
    case 0: { // anniversaire au jardin
      ciel("#7AC8F4", "#DDF2FF", 420); R(c, "#6AB04A", 0, 400, W, 400, 0); c.fillStyle = "#7CC25A"; for (let k = 0; k < 60; k++) c.fillRect((k * 137) % W, 410 + ((k * 91) % 380), 16, 6); for (let k = 0; k < 9; k++) { c.fillStyle = ["#E8283A", "#FFC928", "#2E7AE8", "#FFFFFF"][k % 4]; c.beginPath(); const x = k * 78, y = 96 + 26 * Math.sin((k / 8) * PI); c.moveTo(x, y); c.lineTo(x + 56, y); c.lineTo(x + 28, y + 62); c.fill(); }
      om(); bon(c, 130, 600, 330, { haut: "#E8508A", poil: "#2A1A14", coupe: "queue", peau: "#B87A4E", bras: "haut" }); bon(c, 520, 600, 330, { haut: "#FF8A1E", poil: "#1A1210", peau: "#8A5636", bras: "haut" }); bon(c, 320, 610, 360, { ...SACHA, haut: "#2E7AE8", bouche: "o", yeux: "ouvert" });
      R(c, "#FFFFFF", 150, 560, 340, 130, 10); R(c, "#FFE4EE", 150, 560, 340, 34, 10); R(c, "#F6D0A0", 236, 486, 168, 80, 12); R(c, "#FF7AA0", 236, 480, 168, 34, 12); for (let k = 0; k < 7; k++) { R(c, ["#2E7AE8", "#FFC928"][k % 2], 250 + k * 22, 440, 8, 42, 3); c.fillStyle = "#FFB02E"; c.beginPath(); c.ellipse(254 + k * 22, 430, 7, 12, 0, 0, 2 * PI); c.fill(); } break; }
    case 1: { // la plage
      ciel("#4AA8E8", "#CDEBFA", 300); R(c, "#1E8AB8", 0, 262, W, 120, 0); for (let k = 0; k < 7; k++) { c.fillStyle = "rgba(255,255,255,0.75)"; c.fillRect((k * 171) % W, 290 + k * 11, 90, 5); } R(c, "#FFFFFF", 0, 372, W, 14, 0); R(c, "#F2D08E", 0, 382, W, 420, 0); c.fillStyle = "rgba(190,140,70,0.25)"; for (let k = 0; k < 90; k++) c.fillRect((k * 149) % W, 396 + ((k * 83) % 400), 9, 5);
      c.save(); c.translate(508, 420); c.rotate(0.14); R(c, "#FFFFFF", -5, -170, 10, 200, 3); for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? "#FFFFFF" : "#E8283A"; c.beginPath(); c.moveTo(0, -210); c.lineTo(-130 + k * 43.3, -120); c.lineTo(-86.7 + k * 43.3, -120); c.fill(); } c.restore();
      om(0.42); bon(c, 270, 590, 330, { ...SACHA, haut: "#FFC928", bas: "#E8283A", bras: "haut" }); R(c, "#D8A860", 80, 520, 110, 60, 6); for (const q of [80, 122, 164]) R(c, "#D8A860", q, 494, 26, 34, 4); R(c, "#E8283A", 128, 452, 34, 22, 2); R(c, "#6A4A2A", 126, 452, 5, 44, 1); break; }
    case 2: { // Noël
      R(c, "#B8323E", 0, 0, W, 560, 0); for (let k = 0; k < 11; k++) { c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(k * 62, 0, 26, 560); } R(c, "#A8683A", 0, 560, W, 240, 0); for (let k = 0; k < 6; k++) { c.fillStyle = "rgba(60,30,10,0.2)"; c.fillRect(0, 600 + k * 40, W, 4); }
      R(c, "#FFFFFF", 374, 96, 224, 268, 6); R(c, "#13204A", 388, 110, 196, 240, 2); c.fillStyle = "#FFFFFF"; for (let k = 0; k < 24; k++) c.fillRect(392 + ((k * 61) % 186), 114 + ((k * 97) % 230), 5, 5); reflet(c, 486, 330, 180, 0.42); R(c, "#FFFFFF", 480, 110, 9, 240, 0); R(c, "#FFFFFF", 388, 206, 196, 9, 0);
      for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? "#1F7A4A" : "#27935A"; c.beginPath(); c.moveTo(150, 90 + k * 90); c.lineTo(150 - 60 - k * 28, 240 + k * 100); c.lineTo(150 + 60 + k * 28, 240 + k * 100); c.fill(); } for (let k = 0; k < 14; k++) { c.fillStyle = ["#FFC928", "#E8283A", "#4AC8FF", "#FFFFFF"][k % 4]; c.beginPath(); c.arc(150 + 90 * Math.sin(k * 2.4) * (0.4 + k / 20), 200 + k * 26, 11, 0, 7); c.fill(); } c.fillStyle = "#FFD23A"; c.beginPath(); c.arc(150, 88, 20, 0, 7); c.fill();
      R(c, "#2E7AE8", 60, 610, 110, 90, 6); R(c, "#FFC928", 106, 610, 18, 90, 0); R(c, "#FFC928", 480, 640, 120, 80, 6); R(c, "#E8283A", 530, 640, 20, 80, 0); bon(c, 330, 720, 400, { ...SACHA, bouche: "rire", yeux: "ouvert", bras: "haut" }); break; }
    case 3: { // tout le monde devant la maison
      ciel("#8AD0F4", "#E6F6FF", 300); R(c, "#FFB86A", 40, 90, 560, 370, 0); R(c, "#B8583E", 20, 66, 600, 40, 4); for (const q of [90, 440]) { R(c, "#FFFFFF", q, 160, 110, 130, 4); R(c, "#6AB4D8", q + 10, 170, 90, 110, 2); } R(c, "#12908A", 270, 170, 100, 290, 4); R(c, "#D8CDBE", 0, 450, W, 350, 0); c.fillStyle = "rgba(0,0,0,0.06)"; for (let k = 0; k < 9; k++) c.fillRect(0, 480 + k * 38, W, 3);
      om(); const G: Array<[number, number, Bon]> = [[92, 350, { haut: "#7A8A9A", poil: "#F0F0F0", coupe: "chauve", moustache: true }], [212, 330, { haut: "#C85AA8", poil: "#E8E4DE", coupe: "chignon" }], [350, 390, { haut: "#2E6AB8", poil: "#8A4A2A", moustache: true }], [480, 340, { haut: "#F07A2E", poil: "#1A1210", peau: "#8A5636", coupe: "long" }], [578, 320, { haut: "#8A5AC8", poil: "#C8923A" }]]; for (const [x, h, o] of G) bon(c, x, 610, h, o); bon(c, 270, 690, 270, { ...SACHA, haut: "#E8283A", bras: "haut" }); bon(c, 410, 690, 230, { haut: "#FFC928", poil: "#4A2A1A", coupe: "queue", bras: "haut" }); petitChien(c, 530, 700, 1.3); break; }
    case 4: { // le chien, encore
      const F = [["#BEE6C8", "#8AC89A"], ["#FFD9A0", "#F0B060"], ["#C8D8FF", "#98B0F0"], ["#FFC8D4", "#F090A8"]][v % 4]; R(c, F[0], 0, 0, W, 560, 0); R(c, F[1], 0, 560, W, 240, 0); om(0.3); chienGros(c, 300 + [0, 40, -40, 10][v % 4], [360, 390, 340, 400][v % 4], [1.25, 1.1, 1.4, 1.2][v % 4], [0.06, -0.24, 0.18, -0.1][v % 4], v % 2 === 1); break; }
    case 5: { // le ski
      ciel("#5AB8F0", "#E8F6FF", 460); c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(0, 430); c.lineTo(150, 200); c.lineTo(300, 400); c.lineTo(470, 160); c.lineTo(W, 420); c.lineTo(W, 800); c.lineTo(0, 800); c.fill(); c.fillStyle = "#C4DCF0"; c.beginPath(); c.moveTo(470, 160); c.lineTo(W, 420); c.lineTo(430, 420); c.fill();
      bon(c, 324, 1010, 850, { ...SACHA, haut: "#E8508A", coupe: "bonnet", bouche: "rire" }); R(c, "#2A2E3E", 176, 280, 300, 116, 40); for (const x of [256, 392]) { const g = c.createLinearGradient(0, 290, 0, 390); g.addColorStop(0, "#FFB02E"); g.addColorStop(1, "#C83A6A"); c.fillStyle = g; rr(c, x - 62, 290, 124, 96, 30); c.fill(); reflet(c, x, 384, 92, 0.55); } break; }
    case 6: { // le vélo
      ciel("#8AD4F0", "#F0FAFF", 330); for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? "#4A9A4A" : "#5AAE5A"; c.beginPath(); c.arc(60 + k * 140, 300, 90, 0, 7); c.fill(); } R(c, "#B8BCC8", 0, 350, W, 450, 0); c.fillStyle = "#FFFFFF"; for (let k = 0; k < 4; k++) c.fillRect(300, 380 + k * 120, 22, 64); om();
      c.strokeStyle = "#23262E"; c.lineWidth = 17; for (const x of [240, 470]) { c.beginPath(); c.arc(x, 620, 76, 0, 7); c.stroke(); } c.strokeStyle = "#E8283A"; c.lineWidth = 16; c.beginPath(); c.moveTo(240, 620); c.lineTo(320, 500); c.lineTo(440, 500); c.lineTo(350, 620); c.closePath(); c.moveTo(470, 620); c.lineTo(436, 470); c.stroke(); bon(c, 345, 640, 400, { ...SACHA, haut: "#FFFFFF", yeux: "ouvert", bras: "devant" }); break; }
    default: { // la rentrée
      R(c, "#F2D8A8", 0, 0, W, 470, 0); for (let k = 0; k < 22; k++) { c.fillStyle = "rgba(160,90,50,0.2)"; c.fillRect((k % 2) * 40, k * 22, W, 4); } R(c, "#2E5AA8", 150, 60, 340, 76, 8); ecrire(c, "ÉCOLE", 320, 100, 300, 58, "#FFFFFF"); R(c, "#C8485A", 220, 170, 200, 300, 4); R(c, "#C8C2B8", 0, 470, W, 330, 0); om(); bon(c, 320, 670, 380, { ...SACHA, haut: "#2E4E8E", bas: "#5A4A3A", bouche: "sourire", yeux: "ouvert", bras: "hanche" }); R(c, "#FFC928", 236, 430, 26, 130, 8); R(c, "#FFC928", 378, 430, 26, 130, 8);
    }
  }
}
/** Le reflet de celle qui tient l'appareil : clair, transparent, chignon et coudes écartés. */
function reflet(c: Ctx, cx: number, y: number, h: number, o: number): void { ombre(c, cx, y, h, `rgba(255,226,140,${o})`); }
/** Une photo de la pellicule. `v` : variante (le chien, vingt fois). */
export const texPhoto = (i: number, v = 0): THREE.CanvasTexture => texture(`fl-ph|${i}|${v}`, W, Hh, (c) => decorP(c, i, v));
/** Contour d'or, sur fond transparent, autour de l'indice de la photo `i`. */
export const texOr = (i: number): THREE.CanvasTexture =>
  texture(`fl-or|${i}`, W, Hh, (c) => {
    c.clearRect(0, 0, W, Hh); const L = IND[i].l; for (const [g, k] of [[26, "rgba(255,200,40,0.25)"], [17, "rgba(255,210,60,0.55)"], [10, "#FFE05A"]] as Array<[number, string]>) for (const [x, y, h] of L) ombre(c, x, y, h, k, g * Math.max(0.5, Math.min(1, h / 220)));
    c.globalCompositeOperation = "destination-out"; for (const [x, y, h] of L) ombre(c, x, y, h, "#000000", 1);
  });
/** L'ombre grandeur nature, à plat sur le sable (la même que sur la photo). `or` : contour doré seul. */
export const texOmbre = (or = false): THREE.CanvasTexture =>
  texture(`fl-omb|${or}`, 880, 1280, (c) => {
    // le bas de la robe se prolonge jusqu'à ses pieds, hors du cadre : l'ombre n'est jamais coupée net dans l'image
    const om = (k: string, g: number): void => { ombre(c, 440, 1024, 900, k, g, 0.34); c.fillStyle = k; c.fillRect(440 - 324 * 0.34 - g, 1024 + g, 2 * (324 * 0.34 + g), 256); };
    c.clearRect(0, 0, 880, 1280); if (!or) { om("#1E2246", 0); return; }
    for (const [g, k] of [[24, "rgba(255,200,40,0.3)"], [16, "rgba(255,214,70,0.6)"], [9, "#FFE66A"]] as Array<[number, string]>) om(k, g); c.globalCompositeOperation = "destination-out"; om("#000000", 1);
  });

// ------------------------------------------------------------------ LA photo (tirage collé sur le frigo) et les nouvelles
/** Elle : les yeux fermés, la tartine de travers, les cheveux partout. */
export const texMaman = (): THREE.CanvasTexture =>
  texture("fl-maman", W, Hh, (c) => {
    R(c, "#8AD0C8", 0, 0, W, Hh, 0); for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) if ((i + j) % 2) R(c, "#A8E0D8", i * 74, j * 74, 72, 72, 4); R(c, "#FFF4E0", 60, 90, 180, 220, 6); R(c, "#FFE9A8", 74, 104, 152, 192, 4);
    bon(c, 330, 1010, 880, { haut: JAUNE_M, poil: "#8A3E1E", coupe: "chignon", peau: "#F2C6A2", yeux: "ferme", bouche: "rire", pen: 0.04 }); c.strokeStyle = "#8A3E1E"; c.lineWidth = 13; c.lineCap = "round"; for (const [a, b, x, y] of [[250, 170, 150, 90], [420, 160, 540, 100], [440, 230, 560, 250], [230, 250, 120, 300], [360, 90, 420, 10], [300, 100, 240, 20]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + x) / 2, y - 20, x, y); c.stroke(); }
    c.save(); c.translate(118, 560); c.rotate(-0.5); R(c, "#C8823A", -84, -62, 168, 124, 22); R(c, "#F2D0A0", -72, -50, 144, 100, 18); R(c, "#D8203E", -62, -40, 118, 70, 22); c.restore(); R(c, "#F2C6A2", 128, 590, 66, 60, 16);
  });
/** Photos d'après : elle est dessus, à chaque fois. */
export const texAvecElle = (g: number): THREE.CanvasTexture =>
  texture(`fl-avec|${g}`, 480, 600, (c) => {
    c.save(); c.scale(0.75, 0.75); const F = [["#FFD27A", "#F0A850"], ["#8AD0F4", "#6AB04A"], ["#C8A8E8", "#8A6AC8"], ["#FFB0B8", "#E86A7A"], ["#A8E0C8", "#5AB08A"]][g % 5]; R(c, F[0], 0, 0, W, 560, 0); R(c, F[1], 0, 540, W, 260, 0); const M: Bon = { haut: JAUNE_M, poil: "#8A3E1E", coupe: "chignon", bras: g % 2 ? "haut" : "bas", yeux: g % 3 ? "joie" : "ouvert", bouche: g % 4 === 3 ? "o" : "rire", pen: 0.06 * Math.sin(g * 2) };
    if (g % 3 === 2) bon(c, 320, 960, 820, M); else { bon(c, 410, 760, 560, M); bon(c, 210, 770, 440, { ...SACHA, bras: g % 2 ? "haut" : "bas", bouche: "rire" }); } if (g % 4 === 1) petitChien(c, 520, 770, 1.7); c.restore();
  });

// ------------------------------------------------------------------ Panneaux et papiers
const visageLigne = (c: Ctx, x: number, y: number, r: number, tirets: number[], a: number): void => { c.save(); c.globalAlpha = a; c.strokeStyle = "#23303E"; c.lineWidth = 15; c.lineCap = "round"; c.setLineDash(tirets); c.beginPath(); rr(c, x - r, y - r, 2 * r, 2 * r, 26); c.stroke(); c.beginPath(); c.arc(x, y + r * 0.12, r * 0.5, 0.15 * PI, 0.85 * PI); c.stroke(); c.setLineDash([]); c.fillStyle = "#23303E"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.4, y - r * 0.24, r * 0.13, 0, 7); c.fill(); } c.restore(); };
/** RÈGLE N°28 : un visage au trait, puis en pointillés, puis presque rien. */
export const texRegle28 = (): THREE.CanvasTexture =>
  texture("fl-r28", 1024, 1180, (c) => {
    c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, 1024, 1180); c.strokeStyle = "#C8283A"; c.lineWidth = 22; rr(c, 22, 22, 980, 1136, 40); c.stroke(); R(c, "#C8283A", 22, 22, 980, 230, 40); c.fillStyle = "#C8283A"; c.fillRect(22, 150, 980, 102); ecrire(c, "RÈGLE N°28", 512, 142, 860, 172, "#FFF6E0");
    visageLigne(c, 210, 480, 118, [], 1); visageLigne(c, 512, 480, 118, [14, 30], 1); visageLigne(c, 814, 480, 118, [2, 46], 0.42); c.fillStyle = "#C8283A"; for (const x of [361, 663]) { c.beginPath(); c.moveTo(x - 18, 450); c.lineTo(x + 20, 480); c.lineTo(x - 18, 510); c.fill(); }
    ecrire(c, "AUCUNE PHOTO ?", 512, 760, 880, 128, "#23303E"); ecrire(c, "TU T'EFFACES.", 512, 950, 880, 150, "#C8283A"); ecrire(c, "la mairie", 780, 1086, 300, 56, "#6A7480", undefined, MAIN);
  });
export const texRegle29 = (): THREE.CanvasTexture =>
  texture("fl-r29", 1024, 1180, (c) => { c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, 1024, 1180); c.strokeStyle = "#1F5A8E"; c.lineWidth = 22; rr(c, 22, 22, 980, 1136, 40); c.stroke(); R(c, "#1F5A8E", 22, 22, 980, 230, 40); c.fillStyle = "#1F5A8E"; c.fillRect(22, 150, 980, 102); ecrire(c, "RÈGLE N°29", 512, 142, 860, 172, "#FFF6E0"); ecrire(c, "?", 512, 610, 700, 620, "#1F5A8E"); ecrire(c, "DEMAIN", 512, 1010, 820, 170, "#23303E"); });
/** Les écriteaux du voisin : un appareil photo barré. */
export const texPasDePhoto = (g: number): THREE.CanvasTexture =>
  texture(`fl-pas|${g}`, 512, 640, (c) => { c.fillStyle = ["#FFF27A", "#FFFFFF", "#FFD0D8"][g % 3]; c.fillRect(0, 0, 512, 640); R(c, "#2A2E3E", 116, 190, 280, 190, 26); R(c, "#2A2E3E", 196, 150, 110, 60, 12); c.fillStyle = "#C4D4E4"; c.beginPath(); c.arc(256, 286, 66, 0, 7); c.fill(); c.fillStyle = "#2A2E3E"; c.beginPath(); c.arc(256, 286, 36, 0, 7); c.fill(); c.strokeStyle = "#E8283A"; c.lineWidth = 34; c.beginPath(); c.arc(256, 280, 190, 0, 7); c.moveTo(122, 146); c.lineTo(390, 414); c.stroke(); ecrire(c, ["PAS DE PHOTO", "JAMAIS !", "NON."][g % 3], 256, 556, 450, 110, "#C8283A", undefined, MAIN); });
export const texCereales = (): THREE.CanvasTexture => texture("fl-cer", 384, 560, (c) => { R(c, "#E8283A", 0, 0, 384, 560, 0); R(c, "#FFC928", 0, 0, 384, 180, 0); ecrire(c, "CROC'", 192, 92, 340, 120, "#E8283A", ["#FFFFFF", 14]); c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(192, 420, 150, 70, 0, 0, 7); c.fill(); for (let i = 0; i < 20; i++) { c.strokeStyle = i % 2 ? "#E89A3A" : "#C87A2A"; c.lineWidth = 13; c.beginPath(); c.arc(80 + ((i * 53) % 226), 350 + ((i * 31) % 74), 17, 0, 7); c.stroke(); } });
export const texDamier = (a: string, b: string, nx: number, ny: number): THREE.CanvasTexture => texture(`fl-dam|${a}|${b}|${nx}|${ny}`, 1024, Math.round((1024 * ny) / nx), (c) => { const q = 1024 / nx; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * q, j * q, q + 1, q + 1); c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 4; c.strokeRect(i * q, j * q, q, q); } });
export const texHorloge = (): THREE.CanvasTexture => texture("fl-hor", 384, 384, (c) => { c.clearRect(0, 0, 384, 384); c.fillStyle = "#E8508A"; c.beginPath(); c.arc(192, 192, 188, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(192, 192, 158, 0, 7); c.fill(); c.strokeStyle = "#2A2E3E"; for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; c.lineWidth = i % 3 ? 7 : 14; c.beginPath(); c.moveTo(192 + 126 * Math.sin(a), 192 - 126 * Math.cos(a)); c.lineTo(192 + 148 * Math.sin(a), 192 - 148 * Math.cos(a)); c.stroke(); } c.lineWidth = 16; c.lineCap = "round"; c.beginPath(); c.moveTo(192, 192); c.lineTo(192 - 60, 192 - 50); c.moveTo(192, 192); c.lineTo(192 + 14, 192 + 116); c.stroke(); });

// ------------------------------------------------------------------ Le téléphone
/** Bandeau de la pellicule. */
export const texBandeau = (): THREE.CanvasTexture => texture("fl-ban", 1024, 220, (c) => { c.fillStyle = "#12141C"; c.fillRect(0, 0, 1024, 220); ecrire(c, "MES PHOTOS", 330, 112, 540, 92, "#FFFFFF"); R(c, "#2E7AE8", 660, 54, 320, 116, 58); ecrire(c, "4 000", 820, 114, 260, 84, "#FFFFFF"); });
/** Interface autour de LA photo : on est dans l'écran. Coins ronds, cœur, corbeille. */
export const texCadreTel = (): THREE.CanvasTexture =>
  texture("fl-cadre", 1080, 1920, (c) => {
    c.clearRect(0, 0, 1080, 1920); const b = 30, r = (x: number, y: number, w: number, h: number, q: number) => { c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); };
    for (const [k, e] of [["#0E1018", 0], ["#3A4052", 6], ["#0E1018", 14]] as Array<[string, number]>) { c.fillStyle = k; c.beginPath(); c.rect(0, 0, 1080, 1920); r(b - e, b - e, 1080 - 2 * (b - e), 1920 - 2 * (b - e), 96); c.fill("evenodd"); }
    const g = c.createLinearGradient(0, 1560, 0, 1890); g.addColorStop(0, "rgba(10,12,20,0)"); g.addColorStop(1, "rgba(10,12,20,0.72)"); c.fillStyle = g; c.fillRect(b, 1560, 1080 - 2 * b, 330 - b + 28);
    c.fillStyle = "#FF4A6A"; c.beginPath(); c.moveTo(270, 1816); c.bezierCurveTo(180, 1750, 200, 1690, 240, 1690); c.bezierCurveTo(262, 1690, 270, 1712, 270, 1720); c.bezierCurveTo(270, 1712, 278, 1690, 300, 1690); c.bezierCurveTo(340, 1690, 360, 1750, 270, 1816); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 11; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(764, 1712); c.lineTo(856, 1712); c.moveTo(792, 1710); c.lineTo(796, 1692); c.lineTo(824, 1692); c.lineTo(828, 1710); c.moveTo(776, 1714); c.lineTo(784, 1812); c.lineTo(836, 1812); c.lineTo(844, 1714); c.moveTo(800, 1738); c.lineTo(803, 1790); c.moveTo(820, 1738); c.lineTo(817, 1790); c.stroke();
  });
/** Écran de l'appareil photo : viseur, déclencheur. */
export const texViseur = (): THREE.CanvasTexture => texture("fl-vis", 360, 760, (c) => { R(c, "#0E1018", 0, 0, 360, 760, 0); R(c, "#7AC8C0", 14, 90, 332, 500, 6); bon(c, 180, 640, 460, { haut: JAUNE_M, poil: "#8A3E1E", coupe: "chignon", bras: "haut" }); R(c, "#0E1018", 0, 590, 360, 170, 0); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(180, 672, 50, 0, 7); c.fill(); c.strokeStyle = "#0E1018"; c.lineWidth = 7; c.beginPath(); c.arc(180, 672, 39, 0, 7); c.stroke(); });
/** Anneau de l'onde de lumière. */
export const texOnde = (): THREE.CanvasTexture => texture("fl-onde", 1024, 1024, (c) => { c.clearRect(0, 0, 1024, 1024); const g = c.createRadialGradient(512, 512, 300, 512, 512, 510); g.addColorStop(0, "rgba(255,220,130,0)"); g.addColorStop(0.55, "rgba(255,214,110,0.16)"); g.addColorStop(0.84, "rgba(255,236,170,0.62)"); g.addColorStop(0.9, "rgba(255,255,245,1)"); g.addColorStop(0.95, "rgba(255,236,170,0.5)"); g.addColorStop(1, "rgba(255,220,130,0)"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); });
/** Presque plus rien : un contour de buée. */
export const texTrace = (): THREE.CanvasTexture => texture("fl-trace", 512, 900, (c) => { c.clearRect(0, 0, 512, 900); c.filter = "blur(7px)"; c.fillStyle = "rgba(255,255,255,0.34)"; rr(c, 166, 60, 180, 180, 40); c.fill(); rr(c, 104, 262, 304, 330, 50); c.fill(); rr(c, 146, 592, 220, 300, 30); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 20; c.setLineDash([44, 26]); c.beginPath(); rr(c, 166, 60, 180, 180, 40); c.stroke(); c.beginPath(); c.moveTo(150, 900); c.lineTo(140, 620); c.lineTo(80, 600); c.lineTo(96, 300); c.lineTo(416, 300); c.lineTo(432, 600); c.lineTo(372, 620); c.lineTo(362, 900); c.stroke(); c.filter = "none"; });
/** Damier des chaussons. */
export const texChausson = (): THREE.CanvasTexture => texture("fl-chs", 256, 256, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#C8283A" : "#FFF4E0"; c.fillRect(i * 64, j * 64, 64, 64); } });
