/** « Le marché aux défauts » (marche-defauts) — ce qui est peint : enseignes, étiquettes, cadrans, assiettes à fleurs, papiers peints, photo de classe. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const P2 = Math.PI * 2;
const al = (i: number): number => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const trait = (c: Ctx, p: Array<[number, number]>, l: number, f: string): void => { c.strokeStyle = f; c.lineWidth = l; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const rond = (c: Ctx, x: number, y: number, r: number, f: string): void => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, P2); c.fill(); };
const fleur = (c: Ctx, x: number, y: number, r: number, f: string, n = 5, coeur = "#F6C94A", rot = 0): void => { for (let i = 0; i < n; i++) { const a = rot + (i / n) * P2; c.fillStyle = f; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, r * 0.36, a, 0, P2); c.fill(); } rond(c, x, y, r * 0.3, coeur); };
// ------------------------------------------------------------------ Enseignes
/** Planche peinte : une ou deux lignes. `r` = hauteur / largeur. */
export const texEnseigne = (lignes: string[], fond: string, encre: string, bord: string, r: number): THREE.CanvasTexture => texture(`def|ens|${lignes.join("/")}|${fond}`, 1280, Math.round(1280 * r), (c) => {
  const h = Math.round(1280 * r); c.fillStyle = fond; c.fillRect(0, 0, 1280, h); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + 0.05 * al(i)})`; c.fillRect(0, (i * h) / 9, 1280, 3); }
  c.strokeStyle = bord; c.lineWidth = Math.max(10, h * 0.045); rr(c, 16, 16, 1248, h - 32, 30); c.stroke(); const dy = (h - 60) / lignes.length;
  lignes.forEach((l, i) => ecrire(c, l, 640, 34 + dy * (i + 0.5), 1130, dy * 0.82, encre, [`rgba(30,14,10,0.55)`, 10]));
});
export const texArdoise = (lignes: string[], r = 0.72): THREE.CanvasTexture => texture(`def|ard|${lignes.join("/")}`, 640, Math.round(640 * r), (c) => { const h = Math.round(640 * r); c.fillStyle = "#26352F"; c.fillRect(0, 0, 640, h); user(c, 640, h, 9, 0.5); const dy = (h - 50) / lignes.length; lignes.forEach((l, i) => ecrire(c, l, 320, 28 + dy * (i + 0.5), 560, dy * 0.78, i ? "#F4F1E6" : "#FFE08A", undefined, MAIN)); });
// ------------------------------------------------------------------ Étiquettes
/** Étiquette de papier kraft, œillet à gauche, écrite à la main. */
export const texEtiquette = (s: string, rouge = false): THREE.CanvasTexture => texture(`def|etq|${s}|${rouge ? 1 : 0}`, 640, 300, (c) => {
  c.clearRect(0, 0, 640, 300); c.fillStyle = rouge ? "#F6EFD9" : "#F3DDB0"; c.beginPath(); c.moveTo(70, 6); c.lineTo(622, 6); c.arcTo(634, 6, 634, 20, 14); c.lineTo(634, 280); c.arcTo(634, 294, 620, 294, 14); c.lineTo(70, 294); c.lineTo(6, 220); c.lineTo(6, 80); c.closePath(); c.fill(); c.strokeStyle = rouge ? "#B3261E" : "#A8763A"; c.lineWidth = 10; c.stroke();
  rond(c, 54, 150, 24, "#B0502E"); rond(c, 54, 150, 12, "#3A2418"); ecrire(c, s, 352, rouge ? 152 : 156, 500, 150, rouge ? "#C22A20" : "#3A2418", undefined, rouge ? undefined : MAIN);
});
/** La grande étiquette de la timidité : son nom, tout petit, dans un coin. */
export const texTimide = (): THREE.CanvasTexture => texture("def|timide", 640, 520, (c) => { c.fillStyle = "#F3DDB0"; c.fillRect(0, 0, 640, 520); user(c, 640, 520, 4, 0.35); c.strokeStyle = "#A8763A"; c.lineWidth = 14; c.strokeRect(12, 12, 616, 496); ecrire(c, "TIMIDITÉ", 320, 170, 520, 130, "#3A2418", undefined, MAIN); trait(c, [[180, 262], [460, 254]], 6, "rgba(58,36,24,0.5)"); });
/** Le « G » brodé sur ses deux chaussures. */
export const texG = (): THREE.CanvasTexture => texture("def|G", 128, 128, (c) => { c.clearRect(0, 0, 128, 128); rond(c, 64, 64, 60, "#FFF6E0"); ecrire(c, "G", 64, 70, 100, 96, "#C22A20"); });
// ------------------------------------------------------------------ Cadrans
/** Cadran : `h` et `m` = angles des aiguilles (tours). */
export const texCadran = (fond: string, h = 0.86, m = 0.17, chiffres = false): THREE.CanvasTexture => texture(`def|cad|${fond}|${h.toFixed(2)}|${m.toFixed(2)}|${chiffres ? 1 : 0}`, 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256); rond(c, 128, 128, 124, fond); c.strokeStyle = "#2A2A32"; c.lineWidth = 6; c.beginPath(); c.arc(128, 128, 118, 0, P2); c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * P2; if (chiffres) ecrire(c, String(i || 12), 128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90, 50, 38, "#2A2A32"); else trait(c, [[128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92], [128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108]], i % 3 ? 6 : 12, "#2A2A32"); }
  const v = (a: number, l: number, w: number, f: string): void => trait(c, [[128, 128], [128 + Math.sin(a * P2) * l, 128 - Math.cos(a * P2) * l]], w, f); v(h, 52, 14, "#2A2A32"); v(m, 84, 9, "#C22A20"); rond(c, 128, 128, 11, "#2A2A32");
});
// ------------------------------------------------------------------ Assiettes à fleurs
export const texAssiette = (): THREE.CanvasTexture => texture("def|assiette", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); rond(c, 256, 256, 254, "#FBF7EC"); c.strokeStyle = "#2E62B8"; c.lineWidth = 16; c.beginPath(); c.arc(256, 256, 238, 0, P2); c.stroke(); c.strokeStyle = "rgba(90,80,60,0.18)"; c.lineWidth = 8; c.beginPath(); c.arc(256, 256, 160, 0, P2); c.stroke(); for (let i = 0; i < 8; i++) { const a = (i / 8) * P2; fleur(c, 256 + Math.cos(a) * 198, 256 + Math.sin(a) * 198, 34, i % 2 ? "#E2453C" : "#3E7AD0", 5, "#F6C94A", a); } fleur(c, 256, 256, 84, "#E2453C", 6); for (const s of [-1, 1]) { c.fillStyle = "#4C9A4A"; c.beginPath(); c.ellipse(256 + s * 92, 306, 44, 18, s * 0.6, 0, P2); c.fill(); } });
// ------------------------------------------------------------------ Papiers peints, tissus
export const texPapier = (fond: string, motif: string, g: "fleurs" | "rayures" | "losanges" = "fleurs"): THREE.CanvasTexture => texture(`def|pap|${fond}|${motif}|${g}`, 512, 512, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 512, 512); c.globalAlpha = 0.85;
  if (g === "fleurs") for (let i = 0; i < 16; i++) { const x = 64 + (i % 4) * 128, y = 64 + Math.floor(i / 4) * 128 + (i % 2 ? 40 : -24); fleur(c, x, (y + 512) % 512, 24, motif, 5, "#FFF1C4", i); trait(c, [[x, y + 24], [x + 8, y + 52]], 4, "#8FA86A"); }
  if (g === "rayures") for (let i = 0; i < 8; i++) { c.fillStyle = motif; c.fillRect(i * 64, 0, 26, 512); c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(i * 64 + 40, 0, 5, 512); }
  if (g === "losanges") for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const X = x * 128 + (y % 2 ? 64 : 0), Y = y * 128; c.fillStyle = motif; c.beginPath(); c.moveTo(X, Y - 26); c.lineTo(X + 17, Y); c.lineTo(X, Y + 26); c.lineTo(X - 17, Y); c.closePath(); c.fill(); }
  c.globalAlpha = 1;
});
export const texDessin = (n: number): THREE.CanvasTexture => texture(`def|dessin${n}`, 384, 300, (c) => {
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 384, 300); c.lineCap = "round";
  if (n === 0) { rond(c, 320, 60, 34, "#F6C21A"); trait(c, [[110, 250], [110, 150], [70, 200], [110, 160], [150, 196]], 10, "#8E2440"); rond(c, 110, 120, 30, "#EDBE98"); trait(c, [[230, 250], [230, 120], [170, 170], [230, 130], [280, 180]], 12, "#B8452E"); rond(c, 230, 82, 36, "#E2AE86"); } // elle et lui, la main derrière
  if (n === 1) { for (let i = 0; i < 5; i++) fleur(c, 60 + i * 66, 120 + 50 * (i % 2), 34, ["#E2453C", "#3E7AD0", "#E8B02A", "#8E4AC8", "#E2453C"][i]); trait(c, [[20, 270], [364, 262]], 12, "#5AA04A"); }
  if (n === 2) { c.fillStyle = "#8AC4E8"; c.fillRect(0, 0, 384, 180); c.fillStyle = "#7AB85A"; c.fillRect(0, 180, 384, 120); c.fillStyle = "#E2453C"; c.beginPath(); c.moveTo(120, 130); c.lineTo(190, 70); c.lineTo(260, 130); c.closePath(); c.fill(); c.fillStyle = "#F6E2B0"; c.fillRect(134, 130, 112, 90); }
});
/** La nuit derrière la vitre : dégradé, lune, étoiles, toits. */
export const texNuit = (): THREE.CanvasTexture => texture("def|nuit", 512, 640, (c) => { const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#101A48"); g.addColorStop(1, "#38569C"); c.fillStyle = g; c.fillRect(0, 0, 512, 640); for (let i = 0; i < 40; i++) rond(c, al(i) * 512, al(i * 3) * 420, 1.5 + 2.5 * al(i * 7), "rgba(255,246,214,0.85)"); rond(c, 372, 150, 46, "#FFF3CC"); rond(c, 352, 138, 42, "#17245A"); c.fillStyle = "#1A2654"; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(i * 120 - 40, 640); c.lineTo(i * 120 - 40, 540 - 40 * al(i)); c.lineTo(i * 120 + 26, 490 - 40 * al(i)); c.lineTo(i * 120 + 90, 540 - 40 * al(i)); c.lineTo(i * 120 + 90, 640); c.closePath(); c.fill(); } for (let i = 0; i < 4; i++) { c.fillStyle = "#FFC860"; c.fillRect(30 + i * 122, 578, 18, 26); } });
/** Le jour derrière la vitre : ciel, collines, un cyprès. */
export const texJour = (froid = false): THREE.CanvasTexture => texture(`def|jour${froid ? 1 : 0}`, 512, 640, (c) => { const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, froid ? "#A9CCE8" : "#7CC0EE"); g.addColorStop(1, froid ? "#EAF4FA" : "#FFF0C8"); c.fillStyle = g; c.fillRect(0, 0, 512, 640); for (const [x, y] of [[120, 130], [360, 220]]) for (let i = 0; i < 4; i++) rond(c, x + i * 30, y + (i % 2 ? -12 : 4), 28, "rgba(255,255,255,0.85)"); c.fillStyle = froid ? "#9ABFA8" : "#8FC068"; c.beginPath(); c.ellipse(140, 640, 300, 150, 0, 0, P2); c.fill(); c.fillStyle = froid ? "#84AC98" : "#6FA84E"; c.beginPath(); c.ellipse(430, 650, 260, 120, 0, 0, P2); c.fill(); c.fillStyle = "#4C7A46"; c.beginPath(); c.ellipse(390, 500, 22, 80, 0, 0, P2); c.fill(); });
// ------------------------------------------------------------------ Lumières peintes
const halo = (cle: string, rgb: string): THREE.CanvasTexture => texture(`def|halo|${cle}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 2, 128, 128, 126); g.addColorStop(0, `rgba(${rgb},0.9)`); g.addColorStop(0.3, `rgba(${rgb},0.42)`); g.addColorStop(0.64, `rgba(${rgb},0.12)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
export const HALOS = { or: "255,206,112", blanc: "255,248,232", feu: "255,150,60", froid: "206,230,255" } as const;
export const texLueur = (c: keyof typeof HALOS): THREE.CanvasTexture => halo(c, HALOS[c]);
/** Le cône de lumière d'une suspension (haut étroit, bas large, bords fondus). */
export const texCone = (): THREE.CanvasTexture => texture("def|cone", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { const k = i / 25, l = 26 + 220 * k; c.fillStyle = "rgba(255,222,160,0.03)"; c.beginPath(); c.moveTo(256 - 22 * (0.4 + k), 0); c.lineTo(256 + 22 * (0.4 + k), 0); c.lineTo(256 + l, 512); c.lineTo(256 - l, 512); c.closePath(); c.fill(); } const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.55, "rgba(0,0,0,0.25)"); g.addColorStop(1, "rgba(0,0,0,1)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.globalCompositeOperation = "source-over"; });
/** La lumière qui passe sous la porte, étalée sur le parquet. */
export const texRaiSol = (): THREE.CanvasTexture => texture("def|raisol", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); for (let i = 0; i < 30; i++) { const k = i / 29; c.fillStyle = `rgba(255,206,120,${0.05 * (1 - k * 0.4)})`; c.beginPath(); c.moveTo(256 - 120, 0); c.lineTo(256 + 120, 0); c.lineTo(256 + 130 + 120 * k, 512 * (0.25 + 0.75 * k)); c.lineTo(256 - 130 - 120 * k, 512 * (0.25 + 0.75 * k)); c.closePath(); c.fill(); } });
/** Le bord blanc d'une photo tirée sur papier (centre transparent). */
export const texPhoto = (): THREE.CanvasTexture => texture("def|photo", 576, 1024, (c) => { c.clearRect(0, 0, 576, 1024); c.fillStyle = "#FFFDF6"; c.fillRect(0, 0, 576, 1024); c.clearRect(30, 40, 516, 800); });
