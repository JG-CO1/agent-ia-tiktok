/** « Le bus » (bus) — textures au canevas : girouette, réveil, photos et dessins d'Ilyan, boîte aux lettres, vrai arrêt, bouton STOP, buée, étoiles du pyjama, affiches, visage dans le rétroviseur. Aucune marque. */
import * as THREE from "three";
import { MAIN, ecrire, rr, texture, type Ctx } from "../atelier/toile";
import { texVisage, type VisageSpec } from "../rires/toile";
export { texHalo, texHaloChaud, texPanneau } from "../atelier/toile";

const AMBRE = "#FFC23C";
/** Girouette à points lumineux : `n` à gauche, texte à droite. Ratio 1/7. */
export const texGir = (n: string, txt: string): THREE.CanvasTexture => texture(`bus-gir-${n}-${txt}`, 1400, 200, (c) => {
  c.fillStyle = "#0B0C12"; c.fillRect(0, 0, 1400, 200);
  if (n) { c.fillStyle = "#1B1E2C"; rr(c, 18, 18, 236, 164, 26); c.fill(); ecrire(c, n, 136, 102, 200, 170, "#FFE9B0"); }
  ecrire(c, txt, n ? 830 : 700, 102, n ? 1080 : 1300, 158, AMBRE);
  c.fillStyle = "rgba(11,12,18,0.42)"; for (let x = 0; x < 1400; x += 9) c.fillRect(x, 0, 2.4, 200); for (let y = 0; y < 200; y += 9) c.fillRect(0, y, 1400, 2.4);
});
export const texHeure = (h: string): THREE.CanvasTexture => texture(`bus-heure-${h}`, 480, 200, (c) => { c.fillStyle = "#120A10"; c.fillRect(0, 0, 480, 200); ecrire(c, h, 240, 104, 430, 168, "#FF6A4A"); });
const fondPhoto = (c: Ctx, f: string) => { c.fillStyle = "#FBF7EC"; c.fillRect(0, 0, 300, 360); c.fillStyle = f; c.fillRect(20, 20, 260, 250); };
/** Photos et dessins d'Ilyan, du bébé au grand (0..6). Ratio 1,2. */
export const texPhoto = (i: number): THREE.CanvasTexture => texture(`bus-photo-${i}`, 300, 360, (c) => {
  const A = ["2 ANS", "4 ANS", "6 ANS", "", "9 ANS", "11 ANS", "13 ANS"][i] ?? "", F = ["#BFE0F2", "#F6D58A", "#BFE6C0", "#FFFFFF", "#F2B8A6", "#A9C6F2", "#D8C2F0"][i] ?? "#BFE0F2";
  fondPhoto(c, F);
  if (i === 3) { // dessin d'enfant : un bus, un bonhomme
    c.strokeStyle = "#2F62C8"; c.lineWidth = 9; c.strokeRect(46, 110, 180, 84); c.fillStyle = "#F7C93A"; for (let k = 0; k < 3; k++) c.fillRect(60 + k * 54, 124, 38, 32);
    c.fillStyle = "#333"; for (const x of [84, 188]) { c.beginPath(); c.arc(x, 200, 17, 0, 7); c.fill(); }
    c.strokeStyle = "#E0503A"; c.lineWidth = 7; c.beginPath(); c.arc(252, 146, 14, 0, 7); c.moveTo(252, 160); c.lineTo(252, 200); c.moveTo(234, 178); c.lineTo(270, 168); c.stroke();
    ecrire(c, "PAPA", 150, 66, 200, 64, "#E0503A", undefined, MAIN); ecrire(c, "4 ANS", 150, 318, 200, 46, "#4A4038", undefined, MAIN); return;
  }
  const r = 44 + i * 5, y = 176 - i * 3;
  c.fillStyle = ["#F2F0E6", "#E8503A", "#3E8A5A", "", "#F0B030", "#4668C8", "#D9503F"][i]; rr(c, 150 - r * 1.05, y + r * 0.7, r * 2.1, 280, 24); c.save(); c.beginPath(); c.rect(20, 20, 260, 250); c.clip(); c.fill(); c.restore();
  c.fillStyle = "#3A2418"; rr(c, 150 - r * 1.08, y - r * 1.25, r * 2.16, r * 1.4, 22); c.fill();
  c.fillStyle = "#DFA07A"; rr(c, 150 - r, y - r * 0.8, r * 2, r * 1.7, 18); c.fill();
  c.fillStyle = "#2A1A14"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(150 + s * r * 0.42, y - r * 0.05, 6 + i * 0.4, 9, 0, 0, 7); c.fill(); }
  c.strokeStyle = "#8A2F2A"; c.lineWidth = 7; c.beginPath(); c.arc(150, y + r * 0.22, r * 0.42, 0.25, 2.9); c.stroke();
  c.fillStyle = "#FBF7EC"; c.fillRect(0, 270, 300, 90); ecrire(c, A, 150, 318, 230, 50, "#4A4038", undefined, MAIN);
});
export const texDosPhoto = (): THREE.CanvasTexture => texture("bus-dos-photo", 60, 72, (c) => { c.fillStyle = "#EFE4C8"; c.fillRect(0, 0, 60, 72); c.fillStyle = "rgba(150,120,80,0.35)"; c.fillRect(8, 8, 44, 40); });
export const texBoite = (): THREE.CanvasTexture => texture("bus-boite", 420, 260, (c) => { c.fillStyle = "#F4EBD2"; c.fillRect(0, 0, 420, 260); ecrire(c, "ILYAN", 210, 84, 340, 104, "#24407E", undefined, MAIN); ecrire(c, "& PAPA", 210, 184, 340, 92, "#C8432E", undefined, MAIN); });
export const texArret = (): THREE.CanvasTexture => texture("bus-arret", 420, 560, (c) => {
  c.fillStyle = "#24407E"; c.fillRect(0, 0, 420, 560); c.fillStyle = "#F7C93A"; c.fillRect(0, 0, 420, 170); ecrire(c, "ARRÊT", 210, 92, 360, 120, "#1B2C5C");
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(210, 330, 112, 0, 7); c.fill(); ecrire(c, "12", 210, 336, 170, 150, "#24407E"); ecrire(c, "LE VRAI", 210, 502, 340, 74, "#FFFFFF");
});
export const texStop = (): THREE.CanvasTexture => texture("bus-stop", 128, 128, (c) => { c.fillStyle = "#D8262E"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#FFD0C8"; c.lineWidth = 6; c.strokeRect(8, 8, 112, 112); ecrire(c, "STOP", 64, 66, 100, 44, "#FFFFFF"); });
/** Buée du pare-brise : voile laiteux, un hublot essuyé qui s'ouvre (`k` 0..1) côté conducteur (à droite vu de dehors). */
export const texBuee = (k: number): THREE.CanvasTexture => { const n = Math.round(Math.max(0, Math.min(1, k)) * 8); return texture(`bus-buee-${n}`, 700, 330, (c) => {
  const g = c.createLinearGradient(0, 330, 0, 0); g.addColorStop(0, "rgba(214,226,244,0.62)"); g.addColorStop(0.6, "rgba(206,220,242,0.4)"); g.addColorStop(1, "rgba(200,216,240,0.12)"); c.fillStyle = g; c.fillRect(0, 0, 700, 330);
  c.globalCompositeOperation = "destination-out"; c.filter = "blur(7px)";
  if (n) { c.beginPath(); c.ellipse(535, 158, 20 + 132 * (n / 8), 16 + 122 * (n / 8), -0.1, 0, 7); c.fill(); }
  for (const x of [170, 535]) { c.globalAlpha = 0.5; c.beginPath(); c.arc(x, 330, 190, Math.PI * 1.12, Math.PI * 1.9); c.lineTo(x, 330); c.fill(); }
}); };
export const texEtoiles = (g: number): THREE.CanvasTexture => texture(`bus-etoiles-${g}`, 256, 256, (c) => {
  c.fillStyle = "#FFE08A"; for (let i = 0; i < 7; i++) { const x = 34 + ((i * 97 + g * 41) % 190), y = 30 + ((i * 61 + g * 23) % 196), r = 15 + ((i * 7 + g) % 9); c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2 + i, q = k % 2 ? r * 0.45 : r; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); }
});
export const texAffiche = (i: number): THREE.CanvasTexture => texture(`bus-affiche-${i}`, 400, 540, (c) => {
  if (i === 0) { c.fillStyle = "#2E8A4E"; c.fillRect(0, 0, 400, 540); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 8; c.strokeRect(26, 26, 348, 488); c.beginPath(); c.moveTo(26, 270); c.lineTo(374, 270); c.stroke(); c.beginPath(); c.arc(200, 270, 70, 0, 7); c.stroke(); c.fillStyle = "#FFF"; c.beginPath(); c.arc(200, 270, 30, 0, 7); c.fill(); ecrire(c, "U13", 200, 440, 260, 130, "#FFE08A"); return; }
  const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, "#1B2360"); g.addColorStop(1, "#6A3E9A"); c.fillStyle = g; c.fillRect(0, 0, 400, 540); c.fillStyle = "#FFE08A"; for (let k = 0; k < 40; k++) c.fillRect((k * 83) % 400, (k * 137) % 540, 5, 5);
  c.fillStyle = "#F7A93A"; c.beginPath(); c.arc(200, 250, 88, 0, 7); c.fill(); c.strokeStyle = "#FFE9C0"; c.lineWidth = 16; c.beginPath(); c.ellipse(200, 250, 150, 34, -0.3, 0, 7); c.stroke();
});
/** Buste vu dans une vitre ou un miroir : visage expressif, bonnet ou cheveux, épaules. Ratio 1. */
export function texBuste(v: VisageSpec, o: { bonnet?: string; pompon?: string; cheveux?: string; haut: string; fond?: string; larg?: number }): THREE.CanvasTexture {

  const cle = `bus-buste-${v.peau}-${v.yeux}-${v.bouche}-${v.ouv ?? 0}-${v.sourcils}-${(v.regard ?? []).join(",")}-${o.fond ?? ""}-${o.larg ?? 1}`;
  return texture(cle, Math.round(512 * (o.larg ?? 1)), 512, (c) => {
    const X = (512 * (o.larg ?? 1)) / 2; if (o.fond) { c.fillStyle = o.fond; c.fillRect(0, 0, X * 2, 512); }
    c.fillStyle = o.haut; rr(c, X - 190, 432, 380, 200, 46); c.fill();
    if (o.cheveux) { c.fillStyle = o.cheveux; rr(c, X - 172, 74, 344, 230, 60); c.fill(); }
    c.drawImage(texVisage(v).image as HTMLCanvasElement, X - 150, 130, 300, 300);
    if (o.cheveux) { c.fillStyle = o.cheveux; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(X - 135 + i * 54, 122 + (i % 2) * 14, 40, 0, 7); c.fill(); } }
    if (o.bonnet) { c.fillStyle = o.bonnet; rr(c, X - 162, 40, 324, 118, 46); c.fill(); c.fillStyle = o.pompon ?? "#fff"; rr(c, X - 172, 122, 344, 46, 20); c.fill(); }
  });
}
