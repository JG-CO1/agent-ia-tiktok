/** « Règle n°31 » (masque31) — textures dessinées au canevas : panneau de la règle, couronne et motifs peints des masques, dos du masque, bords vus de l'intérieur, papiers de pensées, enseignes. Aucune image externe, aucune marque. Le masque lui-même vient de conte/masques (texMasque, texTraits). */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
import { alea } from "../fleurs/poses";

const PI = Math.PI;
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); };
const poly = (c: Ctx, P: Array<[number, number]>) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
const etoile = (c: Ctx, x: number, y: number, r: number) => { poly(c, Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q] as [number, number]; })); c.closePath(); };

// ------------------------------------------------------------------ Le panneau
/** Un petit masque : ovale blanc, joues, sourire, et un signe (couronne ou étoile). */
function petitMasque(c: Ctx, x: number, y: number, s: number, signe: "couronne" | "etoile"): void {
  c.fillStyle = "#FFFFFF"; ell(c, x, y, 92 * s, 108 * s); c.fill(); c.lineWidth = 13 * s; c.strokeStyle = "#5A2350"; c.stroke();
  c.fillStyle = "#5A2350"; for (const k of [-1, 1]) { ell(c, x + k * 36 * s, y - 8 * s, 13 * s, 19 * s); c.fill(); } c.fillStyle = "rgba(244,100,140,0.5)"; for (const k of [-1, 1]) { ell(c, x + k * 54 * s, y + 32 * s, 20 * s, 14 * s); c.fill(); }
  c.strokeStyle = "#C42A55"; c.lineWidth = 12 * s; c.lineCap = "round"; c.beginPath(); c.arc(x, y + 16 * s, 46 * s, 0.2 * PI, 0.8 * PI); c.stroke();
  if (signe === "couronne") { c.save(); c.translate(x - 128 * s, y - 128 * s); c.scale(s, s); couronne(c); c.restore(); } else { c.fillStyle = "#FFC61E"; etoile(c, x, y - 66 * s, 25 * s); c.fill(); }
}
const fleche = (c: Ctx, x0: number, x1: number, y: number, bombe: number, coul: string) => { c.strokeStyle = coul; c.lineWidth = 24; c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + bombe, x1, y); c.stroke(); const s = Math.sign(x1 - x0), a = Math.atan2(-bombe, ((x1 - x0) / 2) * 1), q = 46; c.fillStyle = coul; c.save(); c.translate(x1, y); c.rotate(a); poly(c, [[q * 0.9, 0], [-q * 0.6, -q * 0.75], [-q * 0.6, q * 0.75]]); c.closePath(); c.fill(); c.restore(); void s; };
/** Le panneau : bandeau prune, deux masques qui s'échangent, barrés. `mystere` : la règle de demain. */
export const texRegle = (n: string, mystere = false): THREE.CanvasTexture => texture(`m31-regle|${n}|${mystere}`, 768, 900, (c) => {
  c.fillStyle = "#FBF3DF"; c.fillRect(0, 0, 768, 900); c.fillStyle = "#5A2350"; c.fillRect(0, 0, 768, 240); ecrire(c, `RÈGLE N°${n}`, 384, 126, 668, 132, "#FFF3DA");
  c.lineWidth = 22; c.strokeStyle = "#5A2350"; c.strokeRect(11, 11, 746, 878);
  if (mystere) { ecrire(c, "?", 384, 590, 520, 460, "#5A2350"); return; }
  petitMasque(c, 206, 560, 1.36, "couronne"); petitMasque(c, 562, 560, 1.36, "etoile"); fleche(c, 262, 494, 358, -96, "#2A6BDB"); fleche(c, 506, 274, 764, 96, "#2A6BDB");
  c.strokeStyle = "#E2352B"; c.lineWidth = 46; c.lineCap = "butt"; c.beginPath(); c.moveTo(96, 838); c.lineTo(672, 290); c.stroke();
});

// ------------------------------------------------------------------ Les signes peints sur les masques (canevas du masque : 256)
function couronne(c: Ctx): void {
  const P: Array<[number, number]> = [[80, 66], [72, 32], [98, 48], [106, 24], [121, 45], [128, 15], [135, 45], [150, 24], [158, 48], [184, 32], [176, 66]];
  const g = c.createLinearGradient(0, 16, 0, 68); g.addColorStop(0, "#FFE27A"); g.addColorStop(0.55, "#F5B81E"); g.addColorStop(1, "#D08A0A");
  c.lineJoin = "round"; poly(c, P); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = "#8A5206"; c.stroke();
  c.fillStyle = "#FFF3B0"; for (const [x, y] of [[72, 31], [106, 23], [128, 15], [150, 23], [184, 31]]) { ell(c, x, y, 6, 6); c.fill(); c.lineWidth = 3; c.stroke(); }
  c.fillStyle = "#E2355E"; ell(c, 128, 56, 7, 6); c.fill(); c.fillStyle = "#3E9AE0"; for (const x of [102, 154]) { ell(c, x, 57, 5, 4.5); c.fill(); }
}
export type Motif = "couronne" | "etoile" | "papillon" | "coeur" | "moustache" | "fleur" | "eclair" | "lune" | "carreaux" | "soleil" | "goutte" | "feuille";
export const texMotif = (k: Motif): THREE.CanvasTexture => texture(`m31-motif|${k}`, 256, 256, (c) => {
  if (k === "couronne") return couronne(c);
  c.lineWidth = 4; c.lineJoin = "round"; c.lineCap = "round";
  const R = (f: string, s: string) => { c.fillStyle = f; c.fill(); c.strokeStyle = s; c.stroke(); };
  if (k === "etoile") { etoile(c, 128, 42, 28); R("#FFC61E", "#A8700A"); for (const [x, y] of [[70, 146], [84, 154], [96, 145], [160, 145], [172, 154], [186, 146]]) { c.fillStyle = "#C77A4A"; ell(c, x, y, 4, 4); c.fill(); } }
  else if (k === "papillon") { for (const s of [-1, 1]) { ell(c, 128 + s * 21, 36, 20, 15, s * -0.5); R("#A66AE0", "#5E2E96"); ell(c, 128 + s * 15, 55, 13, 10, s * 0.6); R("#C99AF2", "#5E2E96"); } c.strokeStyle = "#3E1E66"; c.lineWidth = 6; c.beginPath(); c.moveTo(128, 30); c.lineTo(128, 62); c.stroke(); }
  else if (k === "coeur") { c.beginPath(); c.moveTo(128, 64); c.bezierCurveTo(88, 40, 104, 14, 128, 32); c.bezierCurveTo(152, 14, 168, 40, 128, 64); R("#F0508A", "#A01E50"); }
  else if (k === "moustache") { c.fillStyle = "#4A2E22"; for (const s of [-1, 1]) { ell(c, 128 + s * 28, 160, 32, 12, s * 0.28); c.fill(); } }
  else if (k === "fleur") { for (let i = 0; i < 6; i++) { ell(c, 128 + 19 * Math.cos(i * 1.047), 42 + 19 * Math.sin(i * 1.047), 12, 12); R("#FF8A5E", "#B84A24"); } ell(c, 128, 42, 11, 11); R("#FFE08A", "#B87A14"); }
  else if (k === "eclair") { poly(c, [[136, 16], [106, 46], [126, 46], [116, 70], [152, 38], [130, 38]]); c.closePath(); R("#3E8AE8", "#1A4A96"); }
  else if (k === "lune") { c.beginPath(); c.arc(128, 42, 26, 0.35 * PI, 1.65 * PI); c.arc(140, 42, 20, 1.6 * PI, 0.4 * PI, true); c.closePath(); R("#7A8AE8", "#36449A"); }
  else if (k === "carreaux") { for (let i = 0; i < 3; i++) { poly(c, [[88 + i * 40, 24], [104 + i * 40, 42], [88 + i * 40, 60], [72 + i * 40, 42]]); c.closePath(); R(["#2FA38A", "#E8604A", "#2FA38A"][i], "#2A3A44"); } }
  else if (k === "soleil") { c.strokeStyle = "#E8902A"; c.lineWidth = 7; for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; c.beginPath(); c.moveTo(128 + 21 * Math.cos(a), 42 + 21 * Math.sin(a)); c.lineTo(128 + 31 * Math.cos(a), 42 + 31 * Math.sin(a)); c.stroke(); } ell(c, 128, 42, 16, 16); c.lineWidth = 4; R("#FFC24A", "#B86A14"); }
  else if (k === "goutte") { c.beginPath(); c.moveTo(128, 14); c.bezierCurveTo(150, 42, 150, 64, 128, 66); c.bezierCurveTo(106, 64, 106, 42, 128, 14); R("#5AC0E8", "#1E6A96"); }
  else { for (const s of [-1, 1]) { ell(c, 128 + s * 18, 42, 22, 10, s * 0.5); R("#5EB04A", "#2A6A24"); } }
});
/** L'intérieur du masque : porcelaine brute, un peu mauve, trous des yeux. */
export const texDos = (forme: "ovale" | "rond" | "long" | "carre" | "angle"): THREE.CanvasTexture => texture(`m31-dos|${forme}`, 256, 256, (c) => {
  if (forme === "carre") rr(c, 14, 16, 228, 224, 30); else if (forme === "angle") { poly(c, [[34, 22], [222, 22], [242, 118], [196, 214], [128, 244], [60, 214], [14, 118]]); c.closePath(); } else ell(c, 128, 128, forme === "long" ? 90 : forme === "rond" ? 119 : 111, forme === "rond" ? 119 : 123);
  const g = c.createRadialGradient(128, 120, 20, 128, 128, 130); g.addColorStop(0, "#C9BCD2"); g.addColorStop(1, "#9C8DAA"); c.fillStyle = g; c.fill(); c.lineWidth = 9; c.strokeStyle = "#7A6A8A"; c.stroke();
  c.globalCompositeOperation = "destination-out"; for (const x of [87, 169]) { ell(c, x, 117, 19, 28); c.fill(); } c.globalCompositeOperation = "source-over";
});
/** Yeux rouges d'avoir pleuré : paupières rougies, posées sur le visage nu de Jade (canevas du visage : 256). */
export const texRougeYeux = (): THREE.CanvasTexture => texture("m31-rouge", 256, 256, (c) => {
  for (const x of [78, 178]) { const g = c.createRadialGradient(x, 120, 24, x, 124, 56); g.addColorStop(0, "rgba(222,40,60,0)"); g.addColorStop(0.18, "rgba(222,40,60,0.5)"); g.addColorStop(1, "rgba(222,40,60,0)"); c.fillStyle = g; c.fillRect(x - 60, 60, 120, 124); }
  const n = c.createRadialGradient(128, 158, 2, 128, 158, 26); n.addColorStop(0, "rgba(226,60,70,0.55)"); n.addColorStop(1, "rgba(226,60,70,0)"); c.fillStyle = n; c.fillRect(98, 130, 60, 60);
});

// ------------------------------------------------------------------ L'intérieur du masque : bords ovales, sombres et doux
/** Part de l'image nettement assombrie (opacité > 0,3) : 9 % (11 % au-delà de 0,1 ; calculé sur la texture). Les sous-titres et le centre restent libres. */
export const texBords = (dore: boolean): THREE.CanvasTexture => texture(`m31-bords|${dore}`, 540, 960, (c) => {
  const I = c.createImageData(540, 960), A = dore ? [104, 58, 14] : [30, 14, 38], B = dore ? [255, 214, 120] : [196, 178, 214];
  for (let y = 0; y < 960; y++) for (let x = 0; x < 540; x++) {
    const u = (x - 270) / 270, v = (y - 480) / 480, r = (Math.abs(u) / 1.03) ** 2.7 + (Math.abs(v) / 1.02) ** 2.7, o = (y * 540 + x) * 4;
    const k = Math.min(1, Math.max(0, (r - 0.93) / 0.3)), s = k * k * (3 - 2 * k), l = Math.exp(-(((r - 0.955) / 0.022) ** 2)); // un fin liseré de porcelaine au bord du trou
    for (let q = 0; q < 3; q++) I.data[o + q] = A[q] * (1 - l) + B[q] * l;
    I.data[o + 3] = Math.min(255, 255 * Math.max(0.95 * s, 0.1 * l));
  }
  c.putImageData(I, 0, 0);
});

// ------------------------------------------------------------------ Les papiers de pensées
export const PENSEES = ["NULLE", "ILS VONT VOIR", "VITE", "NULLE ?", "VITE !", "ILS VONT VOIR"];
export const texPapier = (k: number): THREE.CanvasTexture => texture(`m31-papier|${k}`, 420, 260, (c) => {
  const m = PENSEES[k % PENSEES.length]; c.fillStyle = ["#FFFDF2", "#FFF6D8", "#F6F2FF"][k % 3]; c.fillRect(0, 0, 420, 260); c.strokeStyle = "rgba(90,120,190,0.3)"; c.lineWidth = 3; for (let y = 52; y < 250; y += 48) { c.beginPath(); c.moveTo(10, y); c.lineTo(410, y); c.stroke(); }
  if (m.length > 8) { ecrire(c, "ILS VONT", 210, 88, 360, 92, "#3A1E52", undefined, MAIN, 800); ecrire(c, "VOIR", 210, 184, 340, 104, "#D02A4A", undefined, MAIN, 800); } else ecrire(c, m, 210, 134, 366, 150, m[0] === "V" ? "#D02A4A" : "#3A1E52", undefined, MAIN, 800);
});

// ------------------------------------------------------------------ Enseignes, étiquettes, glace
export const texEnseigne = (l: string, fond: string, encre: string, w = 1024, h = 230): THREE.CanvasTexture => texture(`m31-ens|${l}|${fond}|${w}|${h}`, w, h, (c) => { c.fillStyle = fond; c.fillRect(0, 0, w, h); c.lineWidth = h * 0.05; c.strokeStyle = encre; c.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16); ecrire(c, l, w / 2, h * 0.53, w * 0.86, h * 0.64, encre); });
/** Affiche sur plusieurs lignes. */
export const texAffiche = (lignes: string[], fond: string, encre: string, fort = -1): THREE.CanvasTexture => texture(`m31-aff|${lignes.join("|")}|${fond}`, 600, 760, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 600, 760); c.lineWidth = 18; c.strokeStyle = encre; c.strokeRect(20, 20, 560, 720); const h = 640 / lignes.length; lignes.forEach((l, i) => ecrire(c, l, 300, 66 + h * (i + 0.5), 490, Math.min(150, h * 0.8), i === fort ? "#E2352B" : encre)); });
export const texNom = (n: string): THREE.CanvasTexture => texture(`m31-nom|${n}`, 320, 130, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 320, 130); user(c, 320, 130, 3, 0.2); c.lineWidth = 8; c.strokeStyle = "#5A2350"; c.strokeRect(6, 6, 308, 118); ecrire(c, n, 160, 70, 270, 96, "#5A2350", undefined, MAIN, 800); });
/** Reflets obliques du verre, très légers. */
export const texGlace = (): THREE.CanvasTexture => texture("m31-glace", 300, 480, (c) => { c.save(); c.translate(150, 240); c.rotate(0.5); for (const [x, w, a] of [[-120, 40, 0.5], [-58, 12, 0.35], [96, 60, 0.42], [150, 14, 0.3]]) { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x, -400, w, 800); } c.restore(); });
/** Marelle peinte dans la cour. */
export const texMarelle = (): THREE.CanvasTexture => texture("m31-marelle", 300, 720, (c) => { c.strokeStyle = "#FFFFFF"; c.lineWidth = 12; const P: Array<[number, number, string, string]> = [[100, 600, "1", "#FFC61E"], [100, 490, "2", "#F06A8A"], [40, 380, "3", "#5AC0E8"], [160, 380, "4", "#7AC86A"], [100, 270, "5", "#FFC61E"], [40, 160, "6", "#F06A8A"], [160, 160, "7", "#5AC0E8"], [100, 50, "8", "#7AC86A"]]; for (const [x, y, n, k] of P) { c.fillStyle = k; c.fillRect(x, y, 100, 100); c.strokeRect(x, y, 100, 100); ecrire(c, n, x + 50, y + 54, 70, 74, "#FFFFFF"); } });
/** Le terrain de jeu peint au sol de la cour : deux grands ronds, une raquette de basket, des lignes un peu usées. */
export const texTerrain = (): THREE.CanvasTexture => texture("m31-terrain", 1408, 768, (c) => {
  const R = (x: number, y: number, r: number, k: string, a: number) => { c.globalAlpha = a; c.fillStyle = k; ell(c, x, y, r, r); c.fill(); }, A = (x: number, y: number, r: number, l: number, k: string, a: number) => { c.globalAlpha = a; c.strokeStyle = k; c.lineWidth = l; ell(c, x, y, r, r); c.stroke(); };
  R(1000, 380, 300, "#E8896A", 0.6); R(1000, 380, 190, "#F2C04A", 0.65); R(1000, 380, 84, "#FFF6E0", 0.75); A(1000, 380, 300, 12, "#FFFFFF", 0.85); A(1000, 380, 190, 10, "#FFFFFF", 0.8);
  R(400, 420, 270, "#5AA8C8", 0.55); R(400, 420, 160, "#7CC8B0", 0.6); A(400, 420, 270, 12, "#FFFFFF", 0.85); A(400, 420, 160, 10, "#FFFFFF", 0.8); c.globalAlpha = 0.8; c.strokeStyle = "#FFFFFF"; c.lineWidth = 12; c.strokeRect(24, 24, 1360, 720); c.beginPath(); c.moveTo(704, 24); c.lineTo(704, 744); c.stroke();
  c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 420; i++) { c.globalAlpha = 0.35 * alea(i); ell(c, 1408 * alea(i * 3 + 1), 768 * alea(i * 7 + 2), 3 + 13 * alea(i * 5), 2 + 5 * alea(i * 11), alea(i) * 3); c.fill(); } c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
});
