/** Lieu « bordeaux » — textures au canevas : public, tableau d'affichage et ses chiffres, distance au sol, chronomètre, horloge, enseignes, affiches. Aucun logo, aucune marque, aucun écusson. */
import type * as THREE from "three";
import { ecrire, rr, texture, user } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const PEAUX = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#5E3C2A", "#E8B48C"];
export type Public = "girondins" | "france" | "euro" | "milan" | "finale";
export const HABITS: Record<Public, string[]> = {
  girondins: ["#2A3A6E", "#F2F0EA", "#24336A", "#D8CDB8", "#8A5A44", "#F2F0EA", "#5E7A5A", "#2E3F78", "#C8A05A", "#3A4A86", "#A8564A"],
  france: ["#2448B0", "#2E5AC8", "#F2F0EA", "#D8323A", "#1E3A8A", "#F2F0EA", "#3A6AD8", "#C8262E", "#4A4E5E", "#E8D8B0"],
  euro: ["#24336A", "#F2F0EA", "#2E3F78", "#E8E4DA", "#3A4A86", "#1E2A5A", "#F2F0EA", "#5A6488"],
  milan: ["#C0242C", "#1C1C22", "#D8323A", "#2A2A30", "#A81E26", "#1C1C22", "#E8E0D4", "#8A1A22"],
  finale: ["#24336A", "#F2F0EA", "#2E3F78", "#E8E4DA", "#3A4A86", "#C8A05A", "#F2F0EA", "#5A6488"],
};
/** Haut de tribune : `n` personnes par rang, `r` rangs ; `pose` 0 = assis, 1 et 2 = bras levés (deux temps). */
export const texGradin = (q: Public, n: number, r: number, pose: 0 | 1 | 2, g = 0): THREE.CanvasTexture => texture(`bx-pub|${q}|${n}|${r}|${pose}|${g}`, 1024, 512, (c) => {
  const w = 1024, h = 512, cw = w / n, ch = h / r, H = HABITS[q];
  c.fillStyle = "#3A3A40"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < r; i++) {
    for (let j = -1; j <= n; j++) {
      const s = g * 97 + i * 31 + ((j + n) % n) * 7, a = al(s), b = al(s * 3);
      if (a < 0.03) continue;
      const x = (j + 0.5 + (i % 2) * 0.4 + (b - 0.5) * 0.3) * cw, y = (i + 0.62) * ch - (pose ? (al(s * 5 + pose) - 0.3) * ch * 0.24 : 0), te = cw * 0.44, peau = PEAUX[Math.floor(a * 0.999 * PEAUX.length)];
      c.fillStyle = H[Math.floor(b * 0.999 * H.length)]; rr(c, x - cw * 0.38, y, cw * 0.76, ch * 0.72, cw * 0.1); c.fill();
      if (pose && al(s * 11 + pose * 3) > 0.3) for (const m of [-1, 1]) { c.fillStyle = peau; c.save(); c.translate(x + m * cw * 0.34, y + ch * 0.1); c.rotate(m * (0.12 + 0.34 * al(s + m + pose))); rr(c, -cw * 0.08, -ch * 0.64, cw * 0.16, ch * 0.72, cw * 0.06); c.fill(); c.restore(); }
      c.fillStyle = peau; rr(c, x - te / 2, y - te * 0.86, te, te * 0.95, te * 0.16); c.fill();
      c.fillStyle = al(s * 13) > 0.7 ? "#8A5E34" : "#1E1614"; rr(c, x - te * 0.54, y - te * 1.06, te * 1.08, te * 0.36, te * 0.14); c.fill();
      c.fillStyle = "#241414"; for (const m of [-1, 1]) c.fillRect(x + m * te * 0.2 - te * 0.05, y - te * 0.52, te * 0.1, te * 0.14);
      if (pose) { c.fillStyle = "#5A1A1E"; c.fillRect(x - te * 0.17, y - te * 0.26, te * 0.34, te * 0.18); }
    }
    const G = c.createLinearGradient(0, i * ch, 0, (i + 1) * ch); G.addColorStop(0, "rgba(20,16,30,0)"); G.addColorStop(1, "rgba(20,16,30,0.3)"); c.fillStyle = G; c.fillRect(0, i * ch, w, ch);
  }
});
/** Tableau d'affichage : les deux noms et le tiret ; les chiffres sont des volets à part (`texChiffre`). */
export const texNoms = (a: string, b: string): THREE.CanvasTexture => texture(`bx-noms|${a}|${b}`, 1024, 384, (c) => {
  c.fillStyle = "#12203A"; c.fillRect(0, 0, 1024, 384); c.strokeStyle = "#E8E4D4"; c.lineWidth = 12; rr(c, 14, 14, 996, 356, 18); c.stroke();
  ecrire(c, a, 262, 84, 430, 92, "#FFFFFF"); ecrire(c, b, 762, 84, 430, 92, "#FFFFFF"); ecrire(c, "-", 512, 236, 90, 170, "#FFD84A");
  c.fillStyle = "#0A1426"; rr(c, 152, 138, 220, 218, 14); c.fill(); rr(c, 652, 138, 220, 218, 14); c.fill();
});
export const texChiffre = (n: number): THREE.CanvasTexture => texture(`bx-chif|${n}`, 256, 256, (c) => { c.fillStyle = "#0A1426"; c.fillRect(0, 0, 256, 256); ecrire(c, String(n), 128, 140, 230, 250, "#FFD84A"); c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(0, 125, 256, 6); });
/** Grand mot lumineux, fond transparent (la distance, posée debout sur la pelouse). */
export const texMot = (mot: string, encre = "#FFE27A"): THREE.CanvasTexture => texture(`bx-mot|${mot}|${encre}`, 768, 320, (c) => { c.clearRect(0, 0, 768, 320); ecrire(c, mot, 384, 170, 720, 280, encre, ["rgba(20,26,60,0.85)", 26]); });
/** Cadran du chronomètre (la trotteuse est un objet à part) ; `n` = minutes écoulées. */
export const texChrono = (n: number): THREE.CanvasTexture => texture(`bx-chrono|${n}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.fillStyle = "#FBF8EE"; c.beginPath(); c.arc(256, 256, 252, 0, 7); c.fill();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 2 * Math.PI, r0 = i % 5 ? 226 : 206; c.strokeStyle = i % 5 ? "#6A6A72" : "#1A1A22"; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(256 + r0 * Math.sin(a), 256 - r0 * Math.cos(a)); c.lineTo(256 + 242 * Math.sin(a), 256 - 242 * Math.cos(a)); c.stroke(); }
  [60, 15, 30, 45].forEach((v, i) => { const a = (i * Math.PI) / 2; ecrire(c, String(v), 256 + 170 * Math.sin(a), 256 - 170 * Math.cos(a) + 4, 90, 54, "#1A1A22"); });
  c.fillStyle = "#1E2A52"; rr(c, 176, 292, 160, 84, 14); c.fill(); ecrire(c, `${n} min`, 256, 336, 144, 58, "#FFD84A");
});
/** Horloge murale, sans aiguilles. */
export const texHorloge = (): THREE.CanvasTexture => texture("bx-horl", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.fillStyle = "#F6F2E6"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); for (let i = 1; i <= 12; i++) { const a = (i / 12) * 2 * Math.PI; ecrire(c, String(i), 256 + 194 * Math.sin(a), 258 - 194 * Math.cos(a), 80, 56, "#22242C"); } });
/** Affichette de vestiaire : schéma tactique à la craie, aucun texte. */
export const texCraie = (): THREE.CanvasTexture => texture("bx-craie", 768, 512, (c) => {
  c.fillStyle = "#2E4A3E"; c.fillRect(0, 0, 768, 512); c.strokeStyle = "#E8EEE4"; c.lineWidth = 6; c.strokeRect(40, 40, 688, 432); c.beginPath(); c.moveTo(384, 40); c.lineTo(384, 472); c.stroke(); c.beginPath(); c.arc(384, 256, 70, 0, 7); c.stroke(); c.strokeRect(40, 150, 100, 212); c.strokeRect(628, 150, 100, 212);
  for (let i = 0; i < 9; i++) { const x = 170 + (i % 3) * 190 + al(i) * 60, y = 110 + Math.floor(i / 3) * 140 + al(i * 3) * 30; c.lineWidth = 9; if (i % 2) { c.beginPath(); c.arc(x, y, 17, 0, 7); c.stroke(); } else { c.beginPath(); c.moveTo(x - 15, y - 15); c.lineTo(x + 15, y + 15); c.moveTo(x + 15, y - 15); c.lineTo(x - 15, y + 15); c.stroke(); } }
  c.strokeStyle = "#FFD86A"; c.beginPath(); c.moveTo(190, 380); c.quadraticCurveTo(420, 470, 640, 250); c.stroke(); user(c, 768, 512, 3, 0.4);
});
/** Drap de supporters peint à la main. */
export const texDrap = (mot: string): THREE.CanvasTexture => texture(`bx-drap|${mot}`, 1024, 256, (c) => { c.fillStyle = "#FBF8F0"; c.fillRect(0, 0, 1024, 256); c.fillStyle = "#2448B0"; c.fillRect(0, 0, 60, 256); c.fillStyle = "#D8323A"; c.fillRect(964, 0, 60, 256); ecrire(c, mot, 512, 134, 850, 150, "#1E3A8A"); user(c, 1024, 256, 11, 0.4); });
/** Flèche verte du panneau de changement. */
export const texFleche = (): THREE.CanvasTexture => texture("bx-fleche", 384, 512, (c) => { c.fillStyle = "#101418"; c.fillRect(0, 0, 384, 512); c.fillStyle = "#4AE07A"; c.beginPath(); c.moveTo(192, 60); c.lineTo(340, 250); c.lineTo(244, 250); c.lineTo(244, 450); c.lineTo(140, 450); c.lineTo(140, 250); c.lineTo(44, 250); c.closePath(); c.fill(); c.strokeStyle = "#F2C832"; c.lineWidth = 14; c.strokeRect(10, 10, 364, 492); });
/** Enseigne de la cabine. */
export const texCabine = (): THREE.CanvasTexture => texture("bx-cabine", 768, 128, (c) => { c.fillStyle = "#F6F2E2"; c.fillRect(0, 0, 768, 128); ecrire(c, "TÉLÉPHONE", 384, 68, 700, 92, "#1E5A6A"); });
