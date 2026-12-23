/** Textures du lieu « epreuves » : papiers officiels, calendrier, tableau noir, tribunes, date du stade. Aucun logo, aucune citation. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lignes = (c: Ctx, x: number, y: number, l: number, n: number, pas: number, co: string, ep = 5) => { c.fillStyle = co; for (let i = 0; i < n; i++) c.fillRect(x, y + i * pas, l * (i === n - 1 ? 0.6 : 0.86 + 0.14 * al(i + y)), ep); };
function papier(c: Ctx, w: number, h: number, fond: string, g: number): void {
  c.fillStyle = fond; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(120,96,60,${0.02 + 0.03 * al(g + i)})`; c.beginPath(); c.ellipse(al(g + i * 3) * w, al(g + i * 5) * h, 30 + 90 * al(g + i * 7), 20 + 60 * al(g + i * 9), al(i) * 3, 0, 7); c.fill(); }
}
/** Panneau simple : une ou deux lignes. */
export const texPanneau2 = (cle: string, L: Array<[string, number, string]>, ratio: number, fond: string, bord: string): THREE.CanvasTexture => texture(`ali-ep|pan|${cle}`, 1024, Math.round(1024 * ratio), (c) => {
  const W = 1024, H = Math.round(1024 * ratio); c.fillStyle = bord; c.fillRect(0, 0, W, H); c.fillStyle = fond; rr(c, 16, 16, W - 32, H - 32, 18); c.fill();
  const tot = L.reduce((s, l) => s + l[1], 0); let y = 0; for (const [t, h, co] of L) { const q = (h / tot) * (H - 60); ecrire(c, t, W / 2, 30 + y + q / 2, W - 110, q * 0.82, co); y += q; }
});
/** Licence de boxe (vue de dessus) ; `tampon` : barrée de rouge. */
export const texLicence = (tampon: boolean): THREE.CanvasTexture => texture(`ali-ep|licence|${tampon}`, 1200, 760, (c) => {
  papier(c, 1200, 760, "#EADFC2", 4); c.strokeStyle = "#7A5A34"; c.lineWidth = 9; c.strokeRect(28, 28, 1144, 704); c.lineWidth = 3; c.strokeRect(44, 44, 1112, 672);
  ecrire(c, "LICENCE DE BOXE", 600, 112, 960, 84, "#4A2E1A");
  c.fillStyle = "#C8B48C"; c.fillRect(84, 196, 290, 370); c.fillStyle = "#8A6A44"; c.fillRect(96, 208, 266, 346);
  c.fillStyle = "#F0E6D0"; c.fillRect(140, 452, 178, 102); c.fillStyle = "#A06A44"; c.fillRect(158, 288, 142, 158); c.fillStyle = "#17110F"; c.fillRect(150, 262, 158, 46); c.fillRect(186, 354, 24, 24); c.fillRect(248, 354, 24, 24); c.fillStyle = "#5A2A20"; c.fillRect(200, 408, 58, 9);
  c.textAlign = "left"; const li = (t: string, y: number, s: number, co: string) => { c.font = `900 ${s}px ${POLICE}`; c.textBaseline = "middle"; c.fillStyle = co; c.fillText(t, 420, y); };
  li("NOM", 226, 34, "#8A6A44"); li("MUHAMMAD ALI", 282, 76, "#2A1A12"); li("CATÉGORIE", 374, 34, "#8A6A44"); li("POIDS LOURDS", 428, 66, "#2A1A12"); li("ANNÉE", 510, 34, "#8A6A44"); li("1967", 562, 66, "#2A1A12");
  lignes(c, 84, 620, 640, 3, 28, "rgba(74,46,26,0.35)", 6); c.strokeStyle = "#2A3A6A"; c.lineWidth = 6; c.beginPath(); c.moveTo(800, 668); c.bezierCurveTo(850, 580, 880, 720, 930, 640); c.bezierCurveTo(970, 590, 990, 690, 1090, 640); c.stroke();
  if (!tampon) return;
  c.save(); c.translate(618, 402); c.rotate(-0.2); c.strokeStyle = "#C0181E"; c.lineWidth = 22; rr(c, -480, -118, 960, 236, 22); c.stroke(); c.fillStyle = "rgba(192,24,30,0.13)"; c.fill(); ecrire(c, "SUSPENDUE", 0, 6, 880, 186, "#C0181E");
  c.globalCompositeOperation = "source-atop"; for (let i = 0; i < 90; i++) { c.fillStyle = "rgba(234,223,194,0.55)"; c.fillRect((al(i * 3) - 0.5) * 940, (al(i * 5) - 0.5) * 220, 3 + 16 * al(i), 2 + 4 * al(i * 7)); }
  c.restore();
});
/** Page du grand calendrier (une par année). */
export const texAnnee = (an: string): THREE.CanvasTexture => texture(`ali-ep|an|${an}`, 720, 860, (c) => {
  papier(c, 720, 860, "#F0E8D4", Number(an)); c.fillStyle = "#A8262C"; c.fillRect(0, 0, 720, 330); ecrire(c, an, 360, 178, 640, 250, "#FFF4DC");
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { c.fillStyle = j > 4 ? "#C8584A" : "#6A6052"; rr(c, 48 + j * 92, 386 + i * 90, 62, 58, 10); c.globalAlpha = i === 4 && j > 2 ? 0 : 0.28; c.fill(); c.globalAlpha = 1; }
  c.strokeStyle = "#8E1E22"; c.lineWidth = 9; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) if (!(i === 4 && j > 2)) { const x = 48 + j * 92, y = 386 + i * 90; c.beginPath(); c.moveTo(x + 8, y + 6); c.lineTo(x + 54, y + 52); c.stroke(); }
});
/** Feuille officielle montrée par l'avocat. */
export const texFeuille = (titre: string, co = "#22304E"): THREE.CanvasTexture => texture(`ali-ep|feuille|${titre}`, 640, 820, (c) => { papier(c, 640, 820, "#F2ECDC", 12); ecrire(c, titre, 320, 136, 540, 170, co); c.fillStyle = co; c.fillRect(90, 226, 460, 10); lignes(c, 70, 290, 500, 11, 40, "rgba(40,40,50,0.4)", 9); c.strokeStyle = "#2A3A6A"; c.lineWidth = 7; c.beginPath(); c.moveTo(370, 760); c.bezierCurveTo(410, 690, 440, 800, 480, 730); c.bezierCurveTo(500, 700, 520, 770, 575, 735); c.stroke(); });

// ------------------------------------------------------------------ La condamnation géante, déchirable : 2 colonnes × RANGS bandes
export const RANGS = 9;
const FW = 1100, FH = 1440;
function condamnation(c: Ctx): void {
  papier(c, FW, FH, "#E9DFC6", 31); c.strokeStyle = "#5A4630"; c.lineWidth = 12; c.strokeRect(40, 40, FW - 80, FH - 80);
  ecrire(c, "CONDAMNATION", FW / 2, 190, FW - 170, 150, "#2A2220"); c.fillStyle = "#2A2220"; c.fillRect(130, 292, FW - 260, 9);
  ecrire(c, "MUHAMMAD ALI", FW / 2, 420, FW - 260, 120, "#5A2A22"); ecrire(c, "5 ANS", FW / 2, 680, FW - 300, 330, "#A8181E"); ecrire(c, "DE PRISON", FW / 2, 900, FW - 260, 170, "#A8181E");
  lignes(c, 130, 1040, FW - 260, 6, 46, "rgba(42,34,32,0.36)", 13); c.fillStyle = "#A8181E"; c.beginPath(); c.ellipse(FW - 230, 1270, 86, 86, 0, 0, 7); c.fill(); c.fillStyle = "#C83A3A"; c.beginPath(); c.ellipse(FW - 230, 1270, 58, 58, 0, 0, 7); c.fill();
}
/** Bord déchiré (fraction de la largeur) à la hauteur v. */
const dech = (v: number) => 0.5 + 0.035 * Math.sin(v * 23) + 0.02 * Math.sin(v * 61 + 1) + 0.012 * Math.sin(v * 143);
export const texBande = (i: number, cote: 0 | 1): THREE.CanvasTexture => texture(`ali-ep|bande|${i}|${cote}`, FW / 2 + 80, FH / RANGS, (c) => {
  const h = FH / RANGS, w = FW / 2 + 80, x0 = cote ? FW / 2 - 80 : 0; c.clearRect(0, 0, w, h); c.save(); c.beginPath();
  const X = (y: number) => dech((i * h + y) / FH) * FW - x0; c.moveTo(cote ? w : 0, 0); for (let y = 0; y <= h; y += 4) c.lineTo(X(y), y); c.lineTo(cote ? w : 0, h); c.closePath(); c.clip(); c.translate(-x0, -i * h); condamnation(c); c.restore();
  c.strokeStyle = "#FFFDF4"; c.lineWidth = 9; c.beginPath(); for (let y = 0; y <= h; y += 4) { const x = X(y) + (cote ? 4 : -4); if (y) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
});
export const LARGEUR_BANDE = (FW / 2 + 80) / FW; // fraction de la largeur de la feuille

/** Tableau noir du vestiaire : le bilan s'écrit à la craie (`n` 0..2 lignes). */
export const texBilan = (n: number): THREE.CanvasTexture => texture(`ali-ep|bilan|${n}`, 1100, 760, (c) => {
  c.fillStyle = "#27382F"; c.fillRect(0, 0, 1100, 760); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(230,236,226,${0.012 + 0.02 * al(i)})`; c.save(); c.translate(al(i * 3) * 1100, al(i * 5) * 760); c.rotate(al(i * 7) * 3); c.fillRect(-120, -12, 240, 24); c.restore(); }
  const cr = "#F2EFE2"; ecrire(c, "BILAN", 550, 96, 500, 104, "#E8C878", undefined, MAIN, 700); c.strokeStyle = "rgba(232,200,120,0.7)"; c.lineWidth = 6; c.beginPath(); c.moveTo(330, 164); c.lineTo(770, 158); c.stroke();
  if (n > 0) { ecrire(c, "56", 232, 318, 300, 214, cr, undefined, MAIN, 700); ecrire(c, "victoires", 706, 328, 600, 128, cr, undefined, MAIN, 700); }
  if (n > 1) { ecrire(c, "5", 232, 566, 300, 214, "#E8A090", undefined, MAIN, 700); ecrire(c, "défaites", 706, 576, 600, 128, "#E8A090", undefined, MAIN, 700); }
});
/** Affiches de salle sans nom ni marque : deux silhouettes, une étoile, un soleil. */
export const texAffiche = (g: number): THREE.CanvasTexture => texture(`ali-ep|affiche|${g}`, 400, 560, (c) => {
  const P = [["#B8342A", "#F0DEB4", "#1E2A44"], ["#24508A", "#F0E2BE", "#B8342A"], ["#C8862A", "#3A1E1A", "#F2E6C8"]][g % 3]; c.fillStyle = P[0]; c.fillRect(0, 0, 400, 560); c.fillStyle = P[1]; c.beginPath(); c.ellipse(200, 250, 150, 150, 0, 0, 7); c.fill();
  c.fillStyle = P[2]; for (const s of [-1, 1]) { c.fillRect(200 + s * 74 - 26, 150, 52, 52); c.fillRect(200 + s * 74 - 34, 208, 68, 110); c.fillRect(200 + (s > 0 ? 6 : -52), 214, 46, 22); c.beginPath(); c.ellipse(200 + s * 14, 226, 20, 18, 0, 0, 7); c.fill(); c.fillRect(200 + s * 74 - 32, 320, 26, 84); c.fillRect(200 + s * 74 + 6, 320, 26, 84); }
  ecrire(c, "BOXE", 200, 478, 330, 104, P[1]); user(c, 400, 560, g + 3, 1.1);
});
/** Dessins d'enfants collés au mur. */
export const texDessin = (g: number): THREE.CanvasTexture => texture(`ali-ep|dessin|${g}`, 360, 280, (c) => {
  c.fillStyle = "#FFFBF0"; c.fillRect(0, 0, 360, 280); c.lineCap = "round"; const C = ["#E8604A", "#4A8AC0", "#F2B42C", "#5AA86A", "#8A6AC0"];
  if (g % 3 === 0) { c.fillStyle = C[2]; c.beginPath(); c.arc(290, 64, 36, 0, 7); c.fill(); c.fillStyle = C[3]; c.fillRect(0, 226, 360, 54); c.fillStyle = C[0]; c.fillRect(70, 130, 110, 100); c.fillStyle = C[1]; c.beginPath(); c.moveTo(54, 134); c.lineTo(125, 74); c.lineTo(196, 134); c.fill(); }
  if (g % 3 === 1) { for (const [x, co] of [[110, C[0]], [250, C[1]]] as const) { c.fillStyle = co; c.beginPath(); c.arc(x, 130, 46, 0, 7); c.fill(); c.fillRect(x - 26, 160, 52, 56); } c.strokeStyle = C[4]; c.lineWidth = 10; c.beginPath(); c.moveTo(130, 60); c.quadraticCurveTo(180, 20, 232, 60); c.stroke(); }
  if (g % 3 === 2) { C.forEach((co, i) => { c.strokeStyle = co; c.lineWidth = 15; c.beginPath(); c.arc(180, 230, 60 + i * 26, Math.PI, 0); c.stroke(); }); }
});

// ------------------------------------------------------------------ Le stade
/** Pan de tribune : rangs serrés de spectateurs en blocs, petites lampes allumées. `d` = 1 bras levés. */
export const texTribune = (g: number, d: 0 | 1 | 2): THREE.CanvasTexture => texture(`ali-ep|trib|${g}|${d}`, 1024, 512, (c) => {
  c.fillStyle = "#141830"; c.fillRect(0, 0, 1024, 512); const R = 13, N = 46, H = ["#D8D4E0", "#8AA0D8", "#E0A0A8", "#E8D09A", "#7A88C0", "#B8C0D8", "#C87A8A", "#6A78A8", "#F0E8E0"], P = ["#E0B490", "#C48A60", "#8E5E40", "#6A4430", "#D8A478"];
  for (let i = 0; i < R; i++) { const y = (i + 0.5) * (512 / R); c.fillStyle = "rgba(20,24,48,0.7)"; c.fillRect(0, y + 15, 1024, 6);
    for (let j = 0; j < N; j++) { const q = g * 1000 + i * 97 + j * 13, x = (j + 0.5 + (al(q) - 0.5) * 0.35) * (1024 / N), h = (al(q * 3) - 0.5) * 6 - (d ? 3 + (al(q + d * 7) > 0.5 ? 4 : 0) : 0), k = 0.72 + 0.28 * al(q * 5); c.globalAlpha = k; c.fillStyle = H[Math.floor(al(q * 7) * 9)]; rr(c, x - 9, y - 2 + h, 18, 20, 4); c.fill(); if (d && al(q * 11 + d) > 0.35) { c.fillRect(x - 13, y - 17 + h, 5, 19); c.fillRect(x + 8, y - 17 + h, 5, 19); } c.fillStyle = P[Math.floor(al(q * 9) * 5)]; rr(c, x - 6.5, y - 15 + h, 13, 14, 3); c.fill(); c.fillStyle = "#1A1218"; c.fillRect(x - 7, y - 17 + h, 14, 5); c.globalAlpha = 1;
      if (al(q * 13) > 0.8) { const G = c.createRadialGradient(x + 9, y - 12 + h, 0, x + 9, y - 12 + h, 11); G.addColorStop(0, "rgba(255,240,190,1)"); G.addColorStop(0.3, "rgba(255,214,130,0.55)"); G.addColorStop(1, "rgba(255,200,110,0)"); c.fillStyle = G; c.fillRect(x - 3, y - 24 + h, 24, 24); } } }
});
/** Date sur l'écran du stade, en points lumineux. */
export const texDate = (): THREE.CanvasTexture => texture("ali-ep|date", 1400, 560, (c) => {
  c.fillStyle = "#0A1030"; c.fillRect(0, 0, 1400, 560); ecrire(c, "19 JUILLET", 700, 176, 1240, 230, "#FFE6A0"); ecrire(c, "1996", 700, 402, 900, 250, "#FFFFFF");
  c.fillStyle = "rgba(6,10,30,0.5)"; for (let x = 0; x < 1400; x += 10) c.fillRect(x, 0, 2.4, 560); for (let y = 0; y < 560; y += 10) c.fillRect(0, y, 1400, 2.4);
});
/** Pelouse du stade : anneaux de couleur de la cérémonie, ligne de piste. */
export const texPelouse = (): THREE.CanvasTexture => texture("ali-ep|pelouse", 1024, 1024, (c) => {
  c.fillStyle = "#1E4A6A"; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? "#8A3A3A" : "#A0483E"; c.lineWidth = 15; c.beginPath(); c.ellipse(512, 512, 496 - i * 17, 496 - i * 17, 0, 0, 7); c.stroke(); }
  c.fillStyle = "#2A7A6A"; c.beginPath(); c.ellipse(512, 512, 392, 392, 0, 0, 7); c.fill(); const C = ["#3A8AC0", "#48A890", "#D8B45A", "#4A6AB0"]; C.forEach((co, i) => { c.strokeStyle = co; c.lineWidth = 26; c.globalAlpha = 0.75; c.beginPath(); c.arc(512, 512, 330 - i * 82, 0, 7); c.stroke(); }); c.globalAlpha = 1;
});
/** Fumée ou poussière : volute au contour irrégulier. */
export const texVolute = (g = 0, co = "214,206,192"): THREE.CanvasTexture => texture(`ali-ep|volute|${g}|${co}`, 256, 256, (c) => {
  c.clearRect(0, 0, 256, 256); for (let i = 0; i < 15; i++) { const x = 128 + (al(g + i * 3) - 0.5) * 120, y = 128 + (al(g + i * 5) - 0.5) * 90, r = 24 + 42 * al(g + i * 7), G = c.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(${co},0.3)`); G.addColorStop(1, `rgba(${co},0)`); c.fillStyle = G; c.fillRect(0, 0, 256, 256); }
});
/** Bande de lumière aux bords doux, qui s'éteint (nappe au sol, rai de jour). */
export const texNappe = (co = "255,214,150"): THREE.CanvasTexture => texture(`ali-ep|nappe|${co}`, 128, 512, (c) => {
  c.clearRect(0, 0, 128, 512); for (let x = 0; x < 128; x += 2) { const u = Math.abs(x / 127 - 0.5) * 2, k = u > 0.86 ? (1 - u) / 0.14 : 1, G = c.createLinearGradient(0, 0, 0, 512); G.addColorStop(0, `rgba(${co},${0.95 * k})`); G.addColorStop(0.45, `rgba(${co},${0.42 * k})`); G.addColorStop(1, `rgba(${co},0)`); c.fillStyle = G; c.fillRect(x, 0, 2, 512); }
});
