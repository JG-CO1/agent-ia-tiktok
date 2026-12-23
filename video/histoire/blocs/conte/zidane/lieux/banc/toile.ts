/** Textures du lieu « banc » (canevas, aucune image externe, aucun logo ni écusson) : tribune blanche au n° 5, tableau de la classe, cahier, diplômes, date, photo de famille. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const PEAUX = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#5E3C2A", "#E8B48C"];
export const BLANCS = ["#FBFBF8", "#F2F3F6", "#FFFFFF", "#ECEEF3"];
/** Tribune haute pleine de maillots blancs, un « 5 » bleu nuit sur chacun ; `pose` 0 = assis, 1 et 2 = bras levés (deux temps). */
export const texTribune = (n: number, r: number, pose: 0 | 1 | 2, g = 0): THREE.CanvasTexture => texture(`bnc-trib|${n}|${r}|${pose}|${g}`, 1024, 512, (c) => {
  const w = 1024, h = 512, cw = w / n, ch = h / r;
  c.fillStyle = "#5A6280"; c.fillRect(0, 0, w, h);
  c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${Math.round(cw * 0.62)}px ${POLICE}`;
  for (let i = 0; i < r; i++) {
    for (let j = -1; j <= n; j++) {
      const s = g * 97 + i * 31 + ((j + n) % n) * 7, a = al(s), b = al(s * 3);
      const x = (j + 0.5 + (i % 2) * 0.4 + (b - 0.5) * 0.3) * cw, saut = pose ? (al(s * 5 + pose) - 0.3) * ch * 0.24 : 0, y = (i + 0.62) * ch - saut, te = cw * 0.42, peau = PEAUX[Math.floor(a * 0.999 * PEAUX.length)];
      c.fillStyle = BLANCS[Math.floor(b * 0.999 * BLANCS.length)]; rr(c, x - cw * 0.37, y, cw * 0.74, ch * 0.72, cw * 0.1); c.fill();
      c.fillStyle = "#26304E"; c.fillText("5", x, y + ch * 0.27);
      if (pose && al(s * 11 + pose * 3) > 0.3) for (const m of [-1, 1]) { c.fillStyle = peau; c.save(); c.translate(x + m * cw * 0.34, y + ch * 0.1); c.rotate(m * (0.12 + 0.34 * al(s + m + pose))); rr(c, -cw * 0.08, -ch * 0.64, cw * 0.16, ch * 0.72, cw * 0.06); c.fill(); c.restore(); }
      c.fillStyle = peau; rr(c, x - te / 2, y - te * 0.86, te, te * 0.95, te * 0.16); c.fill();
      c.fillStyle = al(s * 13) > 0.75 ? "#8A5E34" : "#1E1614"; rr(c, x - te * 0.54, y - te * 1.06, te * 1.08, te * 0.36, te * 0.14); c.fill();
      c.fillStyle = "#241414"; for (const m of [-1, 1]) c.fillRect(x + m * te * 0.2 - te * 0.05, y - te * 0.52, te * 0.1, te * 0.14);
      if (pose) { c.fillStyle = "#5A1A1E"; c.fillRect(x - te * 0.17, y - te * 0.26, te * 0.34, te * 0.18); }
    }
    const G = c.createLinearGradient(0, i * ch, 0, (i + 1) * ch); G.addColorStop(0, "rgba(10,14,40,0)"); G.addColorStop(1, "rgba(10,14,40,0.2)"); c.fillStyle = G; c.fillRect(0, i * ch, w, ch);
  }
});
/** Terrain dessiné à la craie ou au crayon : croix, ronds et flèches. */
function schema(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, trait: string, a: string, b: string, ep: number): void {
  c.strokeStyle = trait; c.lineWidth = ep; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
  c.beginPath(); c.arc(x + w / 2, y + h / 2, h * 0.17, 0, 7); c.stroke();
  for (const s of [0, 1]) c.strokeRect(s ? x + w * 0.86 : x, y + h * 0.24, w * 0.14, h * 0.52);
  const P: Array<[number, number]> = [[0.2, 0.2], [0.24, 0.5], [0.2, 0.8], [0.38, 0.32], [0.4, 0.66]], Q: Array<[number, number]> = [[0.6, 0.24], [0.64, 0.5], [0.6, 0.78], [0.78, 0.4]];
  c.strokeStyle = a; c.lineWidth = ep * 1.3; for (const [u, v] of P) { const px = x + u * w, py = y + v * h, r = h * 0.035; c.beginPath(); c.moveTo(px - r, py - r); c.lineTo(px + r, py + r); c.moveTo(px + r, py - r); c.lineTo(px - r, py + r); c.stroke(); }
  c.strokeStyle = b; for (const [u, v] of Q) { c.beginPath(); c.arc(x + u * w, y + v * h, h * 0.04, 0, 7); c.stroke(); }
  c.strokeStyle = a; c.lineWidth = ep; for (const [u0, v0, u1, v1] of [[0.42, 0.3, 0.56, 0.12], [0.56, 0.12, 0.84, 0.3], [0.44, 0.66, 0.7, 0.62]]) { const ax = x + u0 * w, ay = y + v0 * h, bx = x + u1 * w, by = y + v1 * h, t = Math.atan2(by - ay, bx - ax), q = h * 0.05; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - h * 0.08, bx, by); c.lineTo(bx - q * Math.cos(t - 0.5), by - q * Math.sin(t - 0.5)); c.moveTo(bx, by); c.lineTo(bx - q * Math.cos(t + 0.5), by - q * Math.sin(t + 0.5)); c.stroke(); }
}
export const texTableau = (): THREE.CanvasTexture => texture("bnc-tab", 1536, 640, (c) => {
  c.fillStyle = "#2C5A48"; c.fillRect(0, 0, 1536, 640); c.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 26; i++) { c.save(); c.translate(al(i) * 1536, al(i * 3) * 640); c.rotate(al(i * 5) - 0.5); c.fillRect(-180, -30, 360, 60); c.restore(); }
  schema(c, 620, 90, 840, 470, "#F4F2E6", "#FFE27A", "#FFB8A8", 7);
  ecrire(c, "Leçon 1", 300, 150, 460, 120, "#F4F2E6", undefined, MAIN, 700); ecrire(c, "le banc", 300, 290, 460, 110, "#FFE27A", undefined, MAIN, 700);
  c.strokeStyle = "#F4F2E6"; c.lineWidth = 6; c.beginPath(); c.moveTo(110, 356); c.lineTo(500, 350); c.stroke(); user(c, 1536, 640, 3, 0.4);
});
export const texCahier = (): THREE.CanvasTexture => texture("bnc-cah", 1024, 680, (c) => {
  c.fillStyle = "#FBF8EC"; c.fillRect(0, 0, 1024, 680); c.strokeStyle = "#BCD2EA"; c.lineWidth = 3; for (let y = 60; y < 680; y += 46) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
  c.strokeStyle = "#E89090"; c.beginPath(); c.moveTo(90, 0); c.lineTo(90, 680); c.moveTo(602, 0); c.lineTo(602, 680); c.stroke(); c.fillStyle = "rgba(60,50,40,0.16)"; c.fillRect(500, 0, 24, 680);
  schema(c, 120, 90, 350, 220, "#2A4A9A", "#C0392B", "#2A4A9A", 5); schema(c, 630, 330, 350, 220, "#2A4A9A", "#C0392B", "#2A4A9A", 5);
  c.fillStyle = "rgba(42,74,154,0.8)"; for (let k = 0; k < 5; k++) { c.fillRect(120, 370 + k * 46, 330 - 60 * al(k), 7); if (k < 4) c.fillRect(636, 100 + k * 46, 330 - 70 * al(k + 9), 7); }
});
/** Diplôme (un seul mot, une étoile). `tampon` : le cachet rouge est posé. */
export const texDiplome = (tampon: boolean, g = 0): THREE.CanvasTexture => texture(`bnc-dip|${tampon}|${g}`, 768, 560, (c) => {
  c.fillStyle = "#F8F2E0"; c.fillRect(0, 0, 768, 560); c.strokeStyle = ["#C8A04A", "#3A6AA8", "#3E8A5A"][g % 3]; c.lineWidth = 16; c.strokeRect(26, 26, 716, 508); c.lineWidth = 4; c.strokeRect(48, 48, 672, 464);
  ecrire(c, "DIPLÔME", 384, 136, 560, 110, "#26304E"); ecrire(c, "ENTRAÎNEUR", 384, 240, 520, 74, ["#A8802A", "#2A5A98", "#2E7A4A"][g % 3]);
  c.fillStyle = "rgba(38,48,78,0.45)"; for (let k = 0; k < 3; k++) c.fillRect(110, 320 + k * 44, 300 - 40 * k, 9);
  if (tampon) { c.save(); c.translate(560, 400); c.rotate(-0.24); c.strokeStyle = "#C0242C"; c.lineWidth = 15; c.beginPath(); c.arc(0, 0, 100, 0, 7); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.stroke(); ecrire(c, "REÇU", 0, 2, 140, 66, "#C0242C"); c.restore(); }
});
/** Grand écran de la salle : la date, rien d'autre. */
export const texDate = (): THREE.CanvasTexture => texture("bnc-date", 1536, 640, (c) => {
  const G = c.createLinearGradient(0, 0, 1536, 640); G.addColorStop(0, "#16307E"); G.addColorStop(1, "#2A54C8"); c.fillStyle = G; c.fillRect(0, 0, 1536, 640);
  c.fillStyle = "rgba(255,255,255,0.06)"; for (let i = 0; i < 7; i++) { c.save(); c.translate(i * 260, 320); c.rotate(0.4); c.fillRect(0, -600, 90, 1200); c.restore(); }
  ecrire(c, "28 JUILLET", 545, 170, 880, 190, "#FFFFFF"); ecrire(c, "2026", 1235, 170, 440, 190, "#FFD84A"); // sur une ligne, en haut : la tête de celui qui parle ne la cache jamais
});
/** Photo de famille sans visage reconnaissable : quatre petits blocs devant un immeuble. */
export const texPhoto = (g = 0): THREE.CanvasTexture => texture(`bnc-photo|${g}`, 512, 384, (c) => {
  const G = c.createLinearGradient(0, 0, 0, 384); G.addColorStop(0, g ? "#F4C890" : "#9CCBEA"); G.addColorStop(1, "#F2E4C4"); c.fillStyle = G; c.fillRect(0, 0, 512, 384);
  c.fillStyle = g ? "#5E9A4E" : "#D8C8A8"; c.fillRect(0, 280, 512, 104);
  if (!g) { c.fillStyle = "#EDE4D2"; c.fillRect(40, 60, 190, 230); c.fillStyle = "#6E8CA4"; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) c.fillRect(56 + i * 44, 76 + j * 42, 24, 24); }
  const H = ["#E8B83A", "#C8323A", "#3E8A5A", "#7A4A9A", "#3A7AA8"]; for (let i = 0; i < 5; i++) { const x = 180 + i * 60, y = 236 + 14 * al(i); c.fillStyle = H[i]; rr(c, x, y, 44, 60, 6); c.fill(); c.fillStyle = PEAUX[i]; rr(c, x + 5, y - 34, 34, 34, 5); c.fill(); c.fillStyle = "#1E1614"; c.fillRect(x + 4, y - 38, 36, 11); }
});
/** Lueur qui passe sous une porte ou derrière un rideau (dégradé horizontal). */
export const texBande = (coul = "255,214,150"): THREE.CanvasTexture => texture(`bnc-bande|${coul}`, 256, 64, (c) => { c.clearRect(0, 0, 256, 64); const G = c.createLinearGradient(0, 0, 256, 0); G.addColorStop(0, `rgba(${coul},0)`); G.addColorStop(0.5, `rgba(${coul},0.9)`); G.addColorStop(1, `rgba(${coul},0)`); c.fillStyle = G; c.fillRect(0, 0, 256, 64); });
