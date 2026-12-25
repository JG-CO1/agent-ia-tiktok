/** Humour-avis — textes et images dessinés au canevas (aucune image externe, aucune marque, aucune interface d'un vrai site). */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texPanneau, texture, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;
type Tx = THREE.CanvasTexture;
export const texSigne = (lignes: string[], fond: string, encre: string, ratio = 0.4, bord = encre): Tx => texPanneau({ lignes, fond, encre, bord, ratio, neuf: true });
const rond = (c: Ctx, x: number, y: number, r: number, k: string) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); };
/** Chemin d'une étoile à cinq branches, un peu ronde. */
function etoile(c: Ctx, x: number, y: number, r: number, q = 0.5, a0 = 0): void { c.beginPath(); for (let i = 0; i < 10; i++) { const a = a0 - PI / 2 + (i * PI) / 5, l = i % 2 ? r * q : r; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * l, y + Math.sin(a) * l); } c.closePath(); }
/** Une étoile du panneau, remplie à `q` dixièmes (0..10). */
export const texEtoile = (q: number): Tx => texture(`av-et|${q}`, 192, 192, (c) => {
  c.clearRect(0, 0, 192, 192); c.lineJoin = "round"; etoile(c, 96, 102, 80); c.fillStyle = "#6B5680"; c.fill(); c.strokeStyle = "#57446C"; c.lineWidth = 14; c.stroke();
  if (q > 0) { c.save(); c.beginPath(); c.rect(0, 0, 14 + 164 * (q / 10), 192); c.clip(); etoile(c, 96, 102, 80); const g = c.createLinearGradient(0, 20, 0, 180); g.addColorStop(0, "#FFF0A0"); g.addColorStop(0.5, "#FFD02E"); g.addColorStop(1, "#FF9E14"); c.fillStyle = g; c.fill(); c.strokeStyle = "#FFC21E"; c.lineWidth = 14; c.stroke(); c.restore(); }
});
/** L'étoile du ciel : grande, dorée, bord clair. `bord` : la tranche, plus sombre. */
export const texGrande = (bord = false): Tx => texture(`av-gr|${bord}`, 384, 384, (c) => { c.clearRect(0, 0, 384, 384); c.lineJoin = "round"; etoile(c, 192, 204, 160, 0.52); if (bord) { c.fillStyle = "#E88A10"; c.fill(); c.strokeStyle = "#E88A10"; c.lineWidth = 30; c.stroke(); return; } const g = c.createRadialGradient(180, 160, 10, 192, 204, 190); g.addColorStop(0, "#FFFFF0"); g.addColorStop(0.45, "#FFE560"); g.addColorStop(1, "#FFB81E"); c.strokeStyle = "#FFF6C0"; c.lineWidth = 30; c.stroke(); c.fillStyle = g; c.fill(); });
/** Le compteur à rouleaux : `v` = la note × 10, au huitième près. */
export const texNote = (v: number, encre = "#2A1238"): Tx => { const q = Math.round(v * 8) / 8; return texture(`av-n|${q}|${encre}`, 480, 256, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#D9CBA8"); g.addColorStop(0.2, "#FFFBEA"); g.addColorStop(0.8, "#FFFBEA"); g.addColorStop(1, "#D9CBA8"); c.fillStyle = g; c.fillRect(0, 0, 480, 256);
  const d = ((q % 10) + 10) % 10, k = d - Math.floor(d), u = Math.floor(q / 10 + 1e-6), ku = d > 9 ? d - 9 : 0, h = 236;
  const roue = (x: number, a: number, b: number, f: number) => { for (const [n, y] of [[a, 134 - f * h], [b, 134 + (1 - f) * h]] as const) if (y > -110 && y < 370) ecrire(c, String(n), x, y, 190, 226, encre); };
  roue(116, u, u + 1, ku); roue(364, Math.floor(d), (Math.floor(d) + 1) % 10, k); rond(c, 240, 194, 25, encre); c.fillStyle = encre; c.beginPath(); c.moveTo(263, 186); c.quadraticCurveTo(268, 226, 226, 246); c.lineTo(218, 232); c.quadraticCurveTo(238, 220, 236, 200); c.closePath(); c.fill();
}); };
/** Le bandeau d'avis, une ou deux lignes. */
export const texBandeau = (l: string[], c1 = "#FFF6DC", c2 = "#C8242E"): Tx => texture(`av-ban|${l.join("/")}|${c1}`, 768, l.length > 1 ? 300 : 176, (c) => { const h = l.length > 1 ? 300 : 176; c.fillStyle = c1; c.fillRect(0, 0, 768, h); c.strokeStyle = c2; c.lineWidth = 12; c.strokeRect(12, 12, 744, h - 24); l.forEach((x, i) => ecrire(c, x, 384, (h * (i + 0.5)) / l.length + 6 + (l.length > 1 ? (i ? -8 : 8) : 0), 690, l.length > 1 ? 138 : 128, c2)); });
/** Papiers peints : motif répété, raccord dans les deux sens. */
export type Motif = "citron" | "lune" | "feuille" | "losange";
export const texPapier = (m: Motif, fond: string, a: string, b: string, k: string): Tx => texture(`av-pap|${m}|${fond}`, 768, 768, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768); c.lineCap = "round";
  const poser = (x: number, y: number, f: (x: number, y: number) => void) => { for (const X of [x - 768, x, x + 768]) for (const Y of [y - 768, y, y + 768]) if (X > -130 && X < 898 && Y > -130 && Y < 898) f(X, Y); };
  const feuille = (x: number, y: number, l: number, r: number, q: string) => { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = q; c.beginPath(); c.moveTo(0, -l); c.quadraticCurveTo(l * 0.62, 0, 0, l); c.quadraticCurveTo(-l * 0.62, 0, 0, -l); c.fill(); c.strokeStyle = fond; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -l * 0.7); c.lineTo(0, l * 0.8); c.stroke(); c.restore(); };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const x = 192 + i * 384 + (j % 2) * 192, y = 96 + j * 192, s = (i + j) % 2 ? 1 : -1;
    poser(x, y, (X, Y) => {
      if (m === "citron") { feuille(X - 46 * s, Y - 44, 40, -0.9 * s, b); feuille(X + 8 * s, Y - 60, 34, 0.7 * s, b); c.save(); c.translate(X, Y); c.rotate(0.5 * s); c.fillStyle = a; c.beginPath(); c.ellipse(0, 0, 62, 46, 0, 0, 2 * PI); c.fill(); c.beginPath(); c.ellipse(62, 0, 17, 14, 0, 0, 2 * PI); c.fill(); c.fillStyle = k; c.beginPath(); c.ellipse(-16, -16, 22, 10, -0.4, 0, 2 * PI); c.fill(); c.restore(); }
      if (m === "lune") { if ((i + j) % 2) { rond(c, X, Y, 46, a); rond(c, X + 20, Y - 12, 40, fond); } else { etoile(c, X, Y, 48, 0.5, 0.2 * s); c.fillStyle = k; c.fill(); } }
      if (m === "feuille") { for (let q = -2; q <= 2; q++) feuille(X + q * 25, Y + Math.abs(q) * 14, 52 - 6 * Math.abs(q), q * 0.42, q % 2 ? a : b); rond(c, X, Y + 52, 11, k); }
      if (m === "losange") { c.fillStyle = a; c.beginPath(); c.moveTo(X, Y - 84); c.lineTo(X + 62, Y); c.lineTo(X, Y + 84); c.lineTo(X - 62, Y); c.fill(); c.fillStyle = b; c.beginPath(); c.moveTo(X, Y - 46); c.lineTo(X + 34, Y); c.lineTo(X, Y + 46); c.lineTo(X - 34, Y); c.fill(); rond(c, X, Y, 12, k); }
    });
    poser(x + 192, y, (X, Y) => { if (m === "citron") { rond(c, X, Y, 15, "#FFF8E0"); for (let q = 0; q < 5; q++) rond(c, X + 20 * Math.cos(q * 1.257), Y + 20 * Math.sin(q * 1.257), 12, "#FFF8E0"); rond(c, X, Y, 9, a); } else rond(c, X, Y, m === "losange" ? 11 : 13, m === "lune" ? b : k); });
  }
});
/** LA PHOTO : une chambre d'hôtel impeccable. */
export const texHotel = (): Tx => texture("av-hotel", 900, 700, (c) => {
  c.fillStyle = "#F6E9D2"; c.fillRect(0, 0, 900, 700); c.fillStyle = "#EAD6B4"; for (let i = 0; i < 9; i++) c.fillRect(i * 100, 0, 50, 440); c.fillStyle = "#C99A62"; c.fillRect(0, 440, 900, 260); c.fillStyle = "#B98650"; for (let i = 0; i < 6; i++) c.fillRect(0, 460 + i * 44, 900, 4);
  c.fillStyle = "#BFE6FA"; rr(c, 60, 70, 170, 220, 8); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 14; c.stroke(); c.beginPath(); c.moveTo(145, 70); c.lineTo(145, 290); c.stroke(); c.fillStyle = "#7AB8D8"; c.fillRect(30, 50, 34, 260); c.fillRect(226, 50, 34, 260);
  c.fillStyle = "#8A5A34"; rr(c, 300, 170, 520, 260, 24); c.fill(); c.fillStyle = "#FFFFFF"; rr(c, 320, 330, 480, 220, 26); c.fill(); for (const x of [350, 570]) { c.fillStyle = "#FFFFFF"; rr(c, x, 262, 200, 96, 30); c.fill(); c.strokeStyle = "#D8E2EC"; c.lineWidth = 6; c.stroke(); } c.fillStyle = "#2F8FC4"; rr(c, 320, 440, 480, 130, 16); c.fill(); c.fillStyle = "#FFE08A"; c.fillRect(320, 470, 480, 16);
  c.fillStyle = "#6A4226"; c.fillRect(840, 380, 50, 130); c.fillStyle = "#FFE9A8"; c.beginPath(); c.moveTo(822, 330); c.lineTo(900, 330); c.lineTo(884, 260); c.lineTo(842, 260); c.fill(); c.fillStyle = "#E8607A"; for (let i = 0; i < 5; i++) rond(c, 440 + 10 * Math.cos(i * 1.26), 445 + 10 * Math.sin(i * 1.26), 9, "#E8607A");
  c.fillStyle = "#C6285E"; c.fillRect(0, 590, 900, 110); ecrire(c, "LA PHOTO", 450, 650, 640, 100, "#FFFFFF");
});
/** L'écran du téléphone de la mère : cinq étoiles au doigt, un gros bouton. `n` étoiles allumées, `ok` : envoyé. */
export const texTel = (n: number, ok = false): Tx => texture(`av-tel|${n}|${ok}`, 360, 640, (c) => { c.fillStyle = ok ? "#1F9A5A" : "#2A1238"; c.fillRect(0, 0, 360, 640); for (let i = 0; i < 5; i++) { etoile(c, 52 + i * 64, 210, 30); c.fillStyle = i < n ? "#FFD02E" : "#6B5680"; c.fill(); } c.fillStyle = "#FF7F1E"; rr(c, 40, 380, 280, 130, 34); c.fill(); ecrire(c, ok ? "ENVOYÉ" : "NOTER", 180, 448, 230, 80, "#FFFFFF"); rond(c, 180, 90, 40, "#C98A5C"); });
/** Écran du chien : la vidéo tourne en boucle ; `im` 0..3 : il secoue la tête. */
export const texVideo = (im: number): Tx => texture(`av-vid|${im}`, 800, 600, (c) => {
  const dx = [-46, 0, 46, 0][im % 4]; c.fillStyle = "#2F6E9E"; c.fillRect(0, 0, 800, 600); c.fillStyle = "#3E86BC"; for (let i = 0; i < 8; i++) c.fillRect(i * 110, 0, 55, 600); c.fillStyle = "#F6F0E4"; rr(c, 270, 350, 260, 260, 60); c.fill(); c.fillStyle = "#F6F0E4"; rr(c, 250 + dx, 140, 300, 260, 60); c.fill(); c.fillStyle = "#6A4226"; rr(c, 208 + dx, 170, 80, 200, 38); c.fill(); rr(c, 512 + dx, 170, 80, 200, 38); c.fill(); c.fillStyle = "#6A4226"; rr(c, 400 + dx * 1.3, 160, 120, 110, 44); c.fill();
  for (const s of [-1, 1]) { rond(c, 400 + s * 66 + dx * 1.35, 236, 26, "#1E1418"); rond(c, 392 + s * 66 + dx * 1.35, 228, 8, "#FFFFFF"); c.fillStyle = s < 0 ? "#F6F0E4" : "#6A4226"; c.fillRect(370 + s * 66 + dx * 1.35, 204, 60, 22); } c.fillStyle = "#E8DCC4"; rr(c, 330 + dx * 1.5, 280, 140, 96, 34); c.fill(); c.fillStyle = "#1E1418"; rr(c, 366 + dx * 1.6, 280, 68, 44, 18); c.fill(); c.strokeStyle = "#1E1418"; c.lineWidth = 9; c.beginPath(); c.arc(400 + dx * 1.6, 372, 30, PI + 0.4, 2 * PI - 0.4); c.stroke();
  c.fillStyle = "rgba(42,18,56,0.88)"; c.fillRect(0, 470, 800, 130); for (let i = 0; i < 5; i++) { etoile(c, 250 + i * 75, 538, 36); c.fillStyle = i < 1 ? "#FFD02E" : "#6B5680"; c.fill(); } rond(c, 60, 60, 22, "#FF3A34"); ecrire(c, "AVIS", 160, 62, 150, 64, "#FFFFFF");
});
/** Ardoise du chien : il ne sait pas écrire, mais il sait signer. */
export const texPatte = (): Tx => texture("av-patte", 512, 420, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 512, 420); c.fillStyle = "#3A2A3E"; c.beginPath(); c.ellipse(150, 270, 62, 52, 0, 0, 2 * PI); c.fill(); for (const [x, y] of [[80, 200], [124, 158], [178, 158], [222, 200]]) { c.beginPath(); c.ellipse(x, y, 25, 34, 0, 0, 2 * PI); c.fill(); } etoile(c, 372, 210, 100); c.fillStyle = "#FFC21E"; c.fill(); c.strokeStyle = "#3A2A3E"; c.lineWidth = 12; c.stroke(); });
export const texCadran = (): Tx => texture("av-cadran", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); rond(c, 256, 256, 252, "#FFFDF4"); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; c.strokeStyle = "#3A2A3E"; c.lineWidth = i % 3 ? 14 : 28; c.beginPath(); c.moveTo(256 + Math.sin(a) * 230, 256 - Math.cos(a) * 230); c.lineTo(256 + Math.sin(a) * 184, 256 - Math.cos(a) * 184); c.stroke(); } });
/** Bulle de parole. */
export const texBulle = (t: string, froid = 0): Tx => texture(`av-bul|${t}|${froid}`, 768, 340, (c) => { c.clearRect(0, 0, 768, 340); ecrire(c, t, 384, 176, 660, 190, froid ? "#2E7AB8" : "#D8541E"); });
/** Affichettes de la chambre : dessins sans marque. */
export const texDessin = (g: number): Tx => texture(`av-des|${g}`, 400, 520, (c) => { const F = ["#FFB02E", "#2FA8C8", "#E8508E", "#3E2A7E", "#5AB86A"][g % 5], K = ["#3E2A7E", "#FFF2C0", "#FFE24A", "#FF8A4A", "#FFFFFF"][g % 5]; c.fillStyle = F; c.fillRect(0, 0, 400, 520); if (g % 3 === 0) { for (let i = 5; i > 0; i--) rond(c, 200, 230, i * 34, i % 2 ? K : F); } else if (g % 3 === 1) { etoile(c, 200, 230, 150, 0.5, 0.2); c.fillStyle = K; c.fill(); } else { c.strokeStyle = K; c.lineWidth = 34; c.beginPath(); for (let x = 30; x < 380; x += 10) c[x === 30 ? "moveTo" : "lineTo"](x, 230 + 90 * Math.sin(x * 0.035)); c.stroke(); } for (let i = 0; i < 5; i++) { c.fillStyle = K; c.fillRect(60 + i * 58, 450, 40, 16); } });
/** Dessin d'enfant (sur le frigo) : une famille et cinq étoiles. */
export const texEnfant = (): Tx => texture("av-enf", 512, 512, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 512, 512); c.lineWidth = 12; c.lineCap = "round"; [["#FF7F1E", 150, 300, 1], ["#2FA8E0", 340, 340, 0.7]].forEach(([k, x, y, s]) => { const X = x as number, Y = y as number, S = s as number; c.strokeStyle = k as string; c.beginPath(); c.arc(X, Y - 70 * S, 40 * S, 0, 2 * PI); c.moveTo(X, Y - 30 * S); c.lineTo(X, Y + 60 * S); c.moveTo(X - 60 * S, Y); c.lineTo(X + 60 * S, Y); c.moveTo(X, Y + 60 * S); c.lineTo(X - 40 * S, Y + 130 * S); c.moveTo(X, Y + 60 * S); c.lineTo(X + 40 * S, Y + 130 * S); c.stroke(); }); for (let i = 0; i < 5; i++) { etoile(c, 70 + i * 92, 80 + 16 * (i % 2), 36); c.fillStyle = "#FFC21E"; c.fill(); } });
/** Dalle de jeu vidéo inventée : deux blobs qui courent (`k` : phase 0..3 ; `gagne` : le bleu devant). */
export const texJeu = (k: number): Tx => texture(`av-jeu|${k}`, 640, 420, (c) => { c.fillStyle = "#3A1E7A"; c.fillRect(0, 0, 640, 420); c.fillStyle = "#5AD08A"; c.fillRect(0, 320, 640, 100); rond(c, 420, 270 - 20 * (k % 2), 50, "#2FA8E0"); rond(c, 150, 280, 44, "#FF7F1E"); for (let i = 0; i < 6; i++) { etoile(c, 60 + i * 110 - k * 20, 90, 24); c.fillStyle = "#FFD84A"; c.fill(); } });
void MAIN;
