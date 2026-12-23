/** Textures du lieu « lumiere » (canevas, aucune image externe) : étiquette de prix, page tremblée, poche qui luit, calendrier, et le NOM dans toutes les écritures. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
/** Écriture d'enfant : chaque lettre danse un peu (alphabets à lettres séparées seulement). */
function enfantin(c: Ctx, mot: string, x: number, y: number, largeur: number, max: number, couleur: string, g = 0): void {
  let t = max; c.font = `700 ${t}px ${MAIN}`;
  while (c.measureText(mot).width > largeur && t > 8) c.font = `700 ${--t}px ${MAIN}`;
  let q = x - c.measureText(mot).width / 2;
  c.fillStyle = couleur; c.textAlign = "left"; c.textBaseline = "middle";
  for (const [i, l] of mot.split("").entries()) { c.save(); c.translate(q, y + (al(g + i) - 0.5) * t * 0.14); c.rotate((al(g + i * 3) - 0.5) * 0.16); c.fillText(l, 0, 0); c.restore(); q += c.measureText(l).width; }
}
/** Étiquette de prix, remplie signe après signe. `n` = 0…7 (« 100 000 $ »). */
const PRIX = ["", "1", "10", "100", "100 0", "100 00", "100 000", "100 000 $"];
export const texPrix = (n: number): THREE.CanvasTexture => texture(`lumiere-prix|${n}`, 1024, 384, (c) => {
  c.fillStyle = "#F6ECD2"; rr(c, 0, 0, 1024, 384, 34); c.fill(); c.strokeStyle = "#8A2A32"; c.lineWidth = 14; rr(c, 20, 20, 984, 344, 24); c.stroke(); c.lineWidth = 4; rr(c, 40, 40, 944, 304, 16); c.stroke();
  c.strokeStyle = "rgba(80,50,30,0.35)"; c.lineWidth = 6; c.setLineDash([20, 18]); c.beginPath(); c.moveTo(90, 300); c.lineTo(934, 300); c.stroke(); c.setLineDash([]);
  c.font = `900 164px ${POLICE}`; const x = 512 - c.measureText(PRIX[7]).width / 2; c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = "#2A1A1E"; c.fillText(PRIX[n], x, 182);
  user(c, 1024, 384, 4, 0.4);
});
/** Page de cahier : une ligne sage au début, qui se met à trembler. `k` 0..1 = longueur écrite. */
export const texTremble = (k: number): THREE.CanvasTexture => {
  const q = Math.round(k * 20) / 20;
  return texture(`lumiere-tremble|${q}`, 640, 860, (c) => {
    c.fillStyle = "#F6EDD6"; c.fillRect(0, 0, 640, 860); c.strokeStyle = "rgba(90,120,170,0.34)"; c.lineWidth = 3;
    for (let y = 90; y < 850; y += 58) { c.beginPath(); c.moveTo(20, y); c.lineTo(620, y); c.stroke(); }
    c.strokeStyle = "#1E2A5A"; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 7;
    const ligne = (y: number, x1: number, tr: number) => { c.beginPath(); for (let x = 50; x < x1; x += 4) c.lineTo(x, y + 9 * Math.sin(x * 0.13 + y) + 4 * Math.sin(x * 0.31) + tr * (x / 640) * 24 * (al(Math.floor(x / 6) + y) - 0.5)); c.stroke(); };
    [140, 198, 256, 314].forEach((y, i) => ligne(y, 560 - 70 * al(i), i * 0.22)); ligne(392, 50 + 520 * q, 1.9);
    user(c, 640, 860, 6, 0.5);
  });
};
/** Page de carnet de laboratoire : lignes à l'encre, un petit schéma, une colonne de mesures (traits, rien de lisible). */
export const texCarnet = (g = 0): THREE.CanvasTexture => texture(`lumiere-carnet|${g}`, 640, 860, (c) => {
  c.fillStyle = "#EADFC0"; c.fillRect(0, 0, 640, 860); c.strokeStyle = "#2A2C48"; c.lineCap = "round"; c.lineWidth = 5;
  for (let y = 80; y < 820; y += 44) {
    if (g % 2 === 0 && y > 330 && y < 560) continue;
    c.beginPath(); for (let x = 50; x < 590 - 180 * al(y + g); x += 6) c.lineTo(x, y + 6 * Math.sin(x * 0.14 + y) + 4 * Math.sin(x * 0.37 + g)); c.stroke();
  }
  if (g % 2 === 0) { c.lineWidth = 6; c.strokeRect(150, 360, 120, 150); c.beginPath(); c.moveTo(270, 430); c.lineTo(400, 430); c.lineTo(400, 380); c.stroke(); c.beginPath(); c.arc(440, 380, 40, 0, 7); c.stroke(); c.beginPath(); c.moveTo(440, 380); c.lineTo(466, 356); c.stroke(); c.beginPath(); c.moveTo(170, 540); c.lineTo(520, 540); c.stroke(); }
  user(c, 640, 860, 20 + g, 1.5);
});
/** La poche de la blouse vue de près : toile grise, trois tubes devinés à travers le tissu, lumière verte douce. */
export const texPoche = (n = 3): THREE.CanvasTexture => texture(`lumiere-poche|${n}`, 768, 768, (c) => {
  c.fillStyle = "#8E9298"; c.fillRect(0, 0, 768, 768);
  const G = c.createRadialGradient(384, 470, 30, 384, 440, 430); G.addColorStop(0, "rgba(150,255,214,0.95)"); G.addColorStop(0.45, "rgba(98,214,172,0.62)"); G.addColorStop(1, "rgba(70,130,118,0)"); c.fillStyle = G; c.fillRect(0, 0, 768, 768);
  for (let i = 0; i < n; i++) { const x = [250, 392, 530][i], r = [-0.07, 0.02, 0.09][i]; c.save(); c.translate(x, 400); c.rotate(r); c.fillStyle = "rgba(40,96,84,0.30)"; rr(c, -44, -420, 88, 690, 42); c.fill(); const q = c.createLinearGradient(0, 60, 0, 270); q.addColorStop(0, "rgba(190,255,228,0)"); q.addColorStop(0.45, "rgba(206,255,234,0.9)"); q.addColorStop(1, "rgba(190,255,228,0.75)"); c.fillStyle = q; rr(c, -34, 60, 68, 200, 32); c.fill(); c.restore(); }
  c.strokeStyle = "rgba(60,68,76,0.10)"; c.lineWidth = 2; for (let i = 0; i < 768; i += 7) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 768); c.moveTo(0, i); c.lineTo(768, i); c.stroke(); }
  c.strokeStyle = "rgba(236,240,240,0.7)"; c.lineWidth = 5; c.setLineDash([20, 12]); c.strokeRect(30, -20, 708, 758); c.setLineDash([]);
  c.fillStyle = "rgba(120,126,134,0.9)"; c.fillRect(0, 0, 768, 58); c.fillStyle = "rgba(50,58,66,0.4)"; c.fillRect(0, 56, 768, 8);
});
/** Bloc-calendrier du laboratoire. */
export const texCalendrier = (): THREE.CanvasTexture => texture("lumiere-calendrier", 512, 640, (c) => {
  c.fillStyle = "#F4ECD8"; c.fillRect(0, 0, 512, 640); c.fillStyle = "#8A2E34"; c.fillRect(0, 0, 512, 150);
  ecrire(c, "JUILLET", 256, 80, 440, 96, "#F8EEDC", undefined, POLICE); ecrire(c, "4", 256, 340, 380, 330, "#26222A", undefined, POLICE); ecrire(c, "1934", 256, 560, 380, 104, "#5A4A40", undefined, POLICE); user(c, 512, 640, 2, 0.6);
});
/** Portrait au crayon : un homme à la barbe courte (deux traits, aucune ressemblance recherchée). */
export const texPortrait = (): THREE.CanvasTexture => texture("lumiere-portrait", 256, 320, (c) => {
  c.fillStyle = "#D8CBAA"; c.fillRect(0, 0, 256, 320); c.fillStyle = "#4A3E34"; c.fillRect(48, 226, 160, 94); c.fillStyle = "#EFC8A4"; c.fillRect(78, 84, 100, 124); c.fillStyle = "#5E4630"; c.fillRect(70, 62, 116, 38); c.fillRect(70, 174, 116, 48); c.fillStyle = "#2A221C"; c.fillRect(100, 128, 13, 13); c.fillRect(144, 128, 13, 13); c.fillStyle = "#8A5A48"; c.fillRect(112, 186, 34, 7); user(c, 256, 320, 8, 1);
});

// ------------------------------------------------------------------ LE NOM, partout
/** Façade, plaque, enseigne : une ou deux lignes. `s` : style (émail bleu, or sur nuit, pierre, bois, rouge brique, crème). */
export type Enseigne = { l: string[]; s: "email" | "nuit" | "pierre" | "creme" | "brique" | "prune" };
const STYLES: Record<Enseigne["s"], [string, string, string]> = { email: ["#1E3E8A", "#F2F4EA", "#F2F4EA"], nuit: ["#1C2244", "#FFD98A", "#C89A4A"], pierre: ["#CDBFA2", "#4A3A2A", "#8E7E62"], creme: ["#EFE2C2", "#2E2A4A", "#B08A4A"], brique: ["#8E3A30", "#FFE9C8", "#E8C08A"], prune: ["#54305E", "#FFE2B8", "#D8A868"] };
export const texEnseigne = (e: Enseigne): THREE.CanvasTexture => texture(`lumiere-enseigne|${e.s}|${e.l.join("/")}`, 1024, e.l.length > 1 ? 512 : 256, (c) => {
  const h = e.l.length > 1 ? 512 : 256, [f, enc, b] = STYLES[e.s];
  c.fillStyle = f; c.fillRect(0, 0, 1024, h); c.strokeStyle = b; c.lineWidth = 16; rr(c, 22, 22, 980, h - 44, 26); c.stroke();
  if (e.l.length > 1) { ecrire(c, e.l[0], 512, 132, 760, 118, enc, undefined, POLICE, 700); ecrire(c, e.l[1], 512, 326, 900, 214, enc, undefined, POLICE); } else ecrire(c, e.l[0], 512, 134, 900, 170, enc, undefined, POLICE);
  user(c, 1024, h, e.l[0].length, 0.35);
});
/** Tableau noir d'école : le nom à la craie. */
export const texTableau = (nom: string, separe = true): THREE.CanvasTexture => texture(`lumiere-tableau|${nom}`, 1024, 640, (c) => {
  c.fillStyle = "#26352F"; c.fillRect(0, 0, 1024, 640); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(240,240,230,${0.012 + 0.02 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 1024, al(i * 5) * 640, 190, 60, al(i) * 3, 0, 7); c.fill(); }
  if (separe) enfantin(c, nom, 512, 280, 880, 190, "#F4F0E2", nom.length); else ecrire(c, nom, 512, 280, 880, 190, "#F4F0E2", undefined, MAIN, 700);
  c.strokeStyle = "rgba(255,214,120,0.9)"; c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); for (let x = 150; x < 880; x += 10) c.lineTo(x, 430 + 8 * Math.sin(x * 0.02)); c.stroke();
  c.strokeStyle = "rgba(240,240,230,0.7)"; c.lineWidth = 7; c.beginPath(); c.arc(850, 540, 34, 0, 7); c.moveTo(910, 540); c.ellipse(850, 540, 70, 22, 0.5, 0, 7); c.moveTo(914, 560); c.ellipse(850, 540, 70, 22, -0.5, 0, 7); c.stroke();
});
/** Page de cahier d'enfant : le nom entre les lignes, un petit dessin. */
export const texCahier = (nom: string, separe = true): THREE.CanvasTexture => texture(`lumiere-cahier|${nom}`, 640, 820, (c) => {
  c.fillStyle = "#FBF5E4"; c.fillRect(0, 0, 640, 820); c.strokeStyle = "rgba(80,120,190,0.42)"; c.lineWidth = 3; for (let y = 90; y < 810; y += 62) { c.beginPath(); c.moveTo(0, y); c.lineTo(640, y); c.stroke(); } c.strokeStyle = "rgba(200,60,70,0.6)"; c.beginPath(); c.moveTo(76, 0); c.lineTo(76, 820); c.stroke();
  const enc = ["#1E3A8A", "#8A2A4A", "#2A4A3A"][nom.length % 3]; if (separe) enfantin(c, nom, 350, 214, 500, 150, enc, nom.length * 3); else ecrire(c, nom, 350, 214, 500, 150, enc, undefined, MAIN, 700);
  c.strokeStyle = "#D8883A"; c.lineWidth = 11; c.lineCap = "round"; c.beginPath(); c.arc(340, 520, 84, 0, 7); for (let i = 0; i < 9; i++) { const a = (i * 6.283) / 9; c.moveTo(340 + 110 * Math.cos(a), 520 + 110 * Math.sin(a)); c.lineTo(340 + 158 * Math.cos(a), 520 + 158 * Math.sin(a)); } c.stroke();
});
/** Halo rond et doux, vert très clair (lumière du radium sur un sol). */
export const texLisere = (): THREE.CanvasTexture => texture("lumiere-lisere", 1024, 512, (c) => {
  c.clearRect(0, 0, 1024, 512); const G = c.createLinearGradient(0, 0, 0, 512); G.addColorStop(0, "rgba(150,255,214,0.95)"); G.addColorStop(0.12, "rgba(110,240,190,0.55)"); G.addColorStop(0.5, "rgba(80,210,164,0.18)"); G.addColorStop(1, "rgba(70,190,150,0)"); c.fillStyle = G; c.beginPath(); c.moveTo(130, 0); c.lineTo(894, 0); c.lineTo(1010, 512); c.lineTo(14, 512); c.closePath(); c.fill();
});
/** Le nom à la craie sur le sol (fond transparent). */
export const texCraie = (nom: string): THREE.CanvasTexture => texture(`lumiere-craie|${nom}`, 1024, 300, (c) => {
  c.clearRect(0, 0, 1024, 300); enfantin(c, nom, 512, 150, 960, 210, "rgba(255,250,232,0.94)", 5); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${0.35 * al(i)})`; c.fillRect(al(i * 3) * 1024, al(i * 7) * 300, 5, 4); } c.globalCompositeOperation = "source-over";
});
