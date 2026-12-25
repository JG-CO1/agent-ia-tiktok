/** « Au pain d'hier » (fournil-souvenirs) — ce qui est peint : les enseignes, l'ardoise, la buée, la lune, les rayons, les papiers. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const P2 = Math.PI * 2;
const al = (i: number): number => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const trait = (c: Ctx, p: Array<[number, number]>, l: number, f: string): void => { c.strokeStyle = f; c.lineWidth = l; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
// ------------------------------------------------------------------ Enseignes
export const texEnseigne = (): THREE.CanvasTexture => texture("fou|ens", 1280, 230, (c) => {
  c.fillStyle = "#8E1F1A"; c.fillRect(0, 0, 1280, 230); c.strokeStyle = "#FFD27A"; c.lineWidth = 10; rr(c, 14, 14, 1252, 202, 26); c.stroke();
  ecrire(c, "AU PAIN D'HIER", 640, 122, 1130, 158, "#FFE9B0", ["#5A100C", 14]);
});
export const texOuvert = (): THREE.CanvasTexture => texture("fou|ouv", 1280, 190, (c) => {
  c.clearRect(0, 0, 1280, 190); c.fillStyle = "rgba(24,18,46,0.86)"; rr(c, 6, 6, 1268, 178, 44); c.fill(); c.strokeStyle = "#FFB84A"; c.lineWidth = 8; rr(c, 14, 14, 1252, 162, 38); c.stroke();
  ecrire(c, "OUVERT QUAND TU DORS", 640, 101, 1160, 118, "#FFF1C4", ["rgba(255,150,40,0.55)", 12]);
});
/** L'ardoise du jour. `k` 0..12 = lettres déjà écrites de « 2 copains ». */
export const texArdoise = (k = 0): THREE.CanvasTexture => texture(`fou|ard${k}`, 640, 860, (c) => {
  c.fillStyle = "#26352F"; c.fillRect(0, 0, 640, 860); user(c, 640, 860, 9, 0.5);
  ecrire(c, "CE SOIR", 320, 92, 520, 104, "#FFE08A", undefined, MAIN); trait(c, [[90, 158], [550, 150]], 6, "#FFE08A");
  const plein = k > 0; ["1 vélo", "2 finales", "3 mercredis"].forEach((s, i) => ecrire(c, s, 320, (plein ? 520 : 266) + i * (plein ? 118 : 186), 540, plein ? 92 : 118, "#F4F1E6", undefined, MAIN));
  if (plein) { trait(c, [[70, 424], [570, 418]], 4, "rgba(255,255,255,0.35)"); c.save(); c.beginPath(); c.rect(0, 170, 60 + 520 * Math.min(1, k / 9), 240); c.clip(); ecrire(c, "2 copains", 320, 292, 556, 158, "#FF9FB0", undefined, MAIN); c.restore(); }
});
export const texEcole = (): THREE.CanvasTexture => texture("fou|ecole", 768, 190, (c) => { c.fillStyle = "#F6EFD9"; c.fillRect(0, 0, 768, 190); c.strokeStyle = "#2F5E8A"; c.lineWidth = 14; c.strokeRect(12, 12, 744, 166); ecrire(c, "ÉCOLE", 384, 102, 640, 140, "#2F5E8A"); });
export const texNom = (s: string): THREE.CanvasTexture => texture(`fou|nom|${s}`, 384, 150, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 384, 150); c.strokeStyle = "#D8453A"; c.lineWidth = 12; c.strokeRect(8, 8, 368, 134); ecrire(c, s, 192, 80, 320, 104, "#2A3350", undefined, MAIN); });
export const texFarine = (): THREE.CanvasTexture => texture("fou|farine", 384, 300, (c) => { c.clearRect(0, 0, 384, 300); ecrire(c, "FARINE", 192, 110, 340, 96, "#A8432E"); for (let i = 0; i < 5; i++) { c.fillStyle = "#C8893A"; c.save(); c.translate(130 + i * 31, 214); c.rotate((i - 2) * 0.2); c.beginPath(); c.ellipse(0, 0, 10, 34, 0, 0, P2); c.fill(); c.restore(); } });
// ------------------------------------------------------------------ Papiers et tissus
export const texPapier = (): THREE.CanvasTexture => texture("fou|papier", 512, 768, (c) => {
  c.fillStyle = "#D98B4E"; c.fillRect(0, 0, 512, 768); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#E39A5C" : "#D27F44"; c.fillRect(i * 64, 0, 64, 768); }
  for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { const X = 64 + x * 128, Y = 64 + y * 128 + (x % 2 ? 64 : 0); for (let i = 0; i < 5; i++) { c.fillStyle = "rgba(255,226,160,0.55)"; c.save(); c.translate(X, Y); c.rotate((i - 2) * 0.5); c.beginPath(); c.ellipse(0, -18, 6, 17, 0, 0, P2); c.fill(); c.restore(); } }
});
export const texEtoiles = (): THREE.CanvasTexture => texture("fou|etoiles", 512, 768, (c) => { c.fillStyle = "#6E63B4"; c.fillRect(0, 0, 512, 768); for (let i = 0; i < 46; i++) { const x = al(i) * 512, y = al(i * 3 + 1) * 768, r = 5 + 9 * al(i * 7); c.fillStyle = i % 4 ? "rgba(255,238,190,0.75)" : "rgba(255,190,210,0.8)"; c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * P2, q = k % 2 ? r * 0.45 : r; if (k) c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); else c.moveTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.fill(); } });
export const texNappe = (a = "#E23B3B", b = "#FFF6E8"): THREE.CanvasTexture => texture(`fou|nappe|${a}`, 512, 512, (c) => { c.fillStyle = b; c.fillRect(0, 0, 512, 512); c.globalAlpha = 0.55; c.fillStyle = a; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 64, 0, 64, 512); c.fillRect(0, i * 64, 512, 64); } c.globalAlpha = 1; });
// ------------------------------------------------------------------ Lumières peintes
/** Rayons qui partent du pain (blanc, transparent au bord). */
export const texRayons = (): THREE.CanvasTexture => texture("fou|rayons", 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.translate(256, 256);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * P2 + 0.2 * al(i), l = 0.04 + 0.07 * al(i * 3), r = 170 + 86 * al(i * 5), g = c.createRadialGradient(0, 0, 8, 0, 0, r); g.addColorStop(0, "rgba(255,240,200,0.95)"); g.addColorStop(0.35, "rgba(255,214,130,0.5)"); g.addColorStop(1, "rgba(255,190,80,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a - l, a + l); c.closePath(); c.fill(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
});
const halo = (cle: string, rgb: string): THREE.CanvasTexture => texture(`fou|halo|${cle}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 2, 128, 128, 126); g.addColorStop(0, `rgba(${rgb},0.95)`); g.addColorStop(0.28, `rgba(${rgb},0.46)`); g.addColorStop(0.62, `rgba(${rgb},0.13)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
export const HALOS = { or: "255,206,112", rose: "255,150,150", bleu: "120,190,255", vert: "170,240,120", glace: "190,226,255", feu: "255,150,60", blanc: "240,246,255" } as const;
export const texLueur = (c: keyof typeof HALOS): THREE.CanvasTexture => halo(c, HALOS[c]);
/** Reflet de la vitrine sur les pavés mouillés : traînées verticales. */
export const texReflet = (): THREE.CanvasTexture => texture("fou|reflet", 512, 768, (c) => { c.clearRect(0, 0, 512, 768); for (let i = 0; i < 46; i++) { const x = 60 + 392 * al(i * 3), w = 6 + 26 * al(i * 5), h = 260 + 480 * al(i * 7), g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(255,196,96,0.0)"); g.addColorStop(0.08, "rgba(255,196,96,0.34)"); g.addColorStop(1, "rgba(255,170,70,0)"); c.fillStyle = g; c.fillRect(x, 0, w, h); } });
/** La lune, du croissant (0) à la pleine lune (10). */
export const texLune = (n: number): THREE.CanvasTexture => texture(`fou|lune${n}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const k = Math.cos((n / 10) * Math.PI), g = c.createRadialGradient(128, 128, 60, 128, 128, 126); g.addColorStop(0, "rgba(255,244,206,0.42)"); g.addColorStop(1, "rgba(255,244,206,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = "#FFF3CC"; c.beginPath(); c.arc(128, 128, 70, -Math.PI / 2, Math.PI / 2); c.ellipse(128, 128, Math.max(0.5, Math.abs(k) * 70), 70, 0, Math.PI / 2, -Math.PI / 2, k > 0); c.closePath(); c.fill(); });
// ------------------------------------------------------------------ La buée
/** Une vitre : où est le rond (fractions de la feuille, depuis le coin haut gauche ; rayon en part de la largeur), densité du voile et sa teinte. */
export type Buee = { u: number; v: number; r: number; voile: number; bord: number; teinte: string };
/** `sept` = la fenêtre sortie du petit pain ; `cour` = la vitre de Romane quand on y colle le nez ; `soirs` = la même, vue de la chambre (le voile est fin : on doit voir la lune, la pluie, le banc). Les ronds sont centrés sur le garçon, vu de la caméra de chaque plan. */
export const BUEE = { sept: { u: 0.525, v: 0.72, r: 0.265, voile: 0.56, bord: 0.46, teinte: "184,210,240" }, cour: { u: 0.475, v: 0.685, r: 0.24, voile: 0.6, bord: 0.4, teinte: "168,198,234" }, soirs: { u: 0.715, v: 0.81, r: 0.25, voile: 0.2, bord: 0.16, teinte: "128,162,222" } } as const satisfies Record<string, Buee>;
/** Buée sur la vitre. `rond` 0..16 = part du rond déjà dessinée (16 = le rond est essuyé, on voit à travers) ; `traits` = bâtons du compte des soirs, tracés du bout du doigt. */
export const texBuee = (rond: number, traits = 0, ou: keyof typeof BUEE = "sept"): THREE.CanvasTexture => texture(`fou|buee|${rond}|${traits}|${ou}`, 640, 840, (c) => {
  const V: Buee = BUEE[ou];
  c.clearRect(0, 0, 640, 840); c.fillStyle = `rgba(${V.teinte},${V.voile})`; c.fillRect(0, 0, 640, 840);
  const v = c.createRadialGradient(320, 440, 120, 320, 440, 560); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(1, `rgba(222,236,255,${V.bord})`); c.fillStyle = v; c.fillRect(0, 0, 640, 840);
  c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 26; i++) { const x = al(i * 3 + 2) * 640, y = al(i * 5) * 500, l = 60 + 300 * al(i * 7), g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.5)"); c.fillStyle = g; c.fillRect(x, y, 3 + 4 * al(i), l); }
  const X = V.u * 640, Y = V.v * 840, R = V.r * 640;
  if (rond >= 16) { const g = c.createRadialGradient(X, Y, R * 0.86, X, Y, R * 1.06); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R * 1.08, 0, P2); c.fill(); }
  else if (rond > 0) { c.strokeStyle = "rgba(0,0,0,1)"; c.lineWidth = 46; c.lineCap = "round"; c.beginPath(); c.arc(X, Y, R, -Math.PI / 2, -Math.PI / 2 + (P2 * rond) / 16); c.stroke(); }
  // le compte des soirs, par paquets de cinq
  c.strokeStyle = "rgba(0,0,0,1)"; c.lineWidth = 17; c.lineCap = "round";
  for (let i = 0; i < traits; i++) { const g = Math.floor(i / 5), q = i % 5, x = 66 + g * 196, y = 62; c.beginPath(); if (q < 4) { c.moveTo(x + q * 38, y); c.lineTo(x + q * 38 - 4, y + 108); } else { c.moveTo(x - 24, y + 92); c.lineTo(x + 138, y + 18); } c.stroke(); }
  c.globalCompositeOperation = "source-over";
});
