/** Lieu « ponton » : textures (canevas) : la buée où le petit compte les bateaux, la pancarte « PAPA », le dessin de sa chambre, les reflets. PUR. */
import type { CanvasTexture } from "three";
import { MAIN, ecrire, rr, texture, type Ctx } from "../../toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type P2 = [number, number];
/** Un petit bateau dessiné au doigt (unités : 1 de large), en trois traits : la coque, le mât, la voile. */
const GLYPHE: P2[][] = [[[-0.5, 0.18], [-0.34, 0.42], [0.34, 0.42], [0.5, 0.18], [-0.5, 0.18]], [[0, 0.18], [0, -0.5]], [[0, -0.48], [0.34, 0.02], [0.02, 0.04]]];
/** Les cinq bateaux rentrés, en éventail autour du visage (parts de la vitre, vue DEDANS : 0 = gauche, 1 = droite) ; le sixième n'est jamais dessiné. */
export const PLACES_BUEE: P2[] = [[0.85, 0.74], [0.78, 0.5], [0.57, 0.76], [0.71, 0.75], [0.64, 0.52]];
const E = 0.11, RAP = 2.3 / 1.98;
const long = (q: P2[]) => q.reduce((l, p, i) => (i ? l + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0);
const TOTAL = GLYPHE.reduce((a, q) => a + long(q), 0);
/** Où est le doigt (parts de la vitre) quand `k` bateaux (0..5, avec décimales) sont dessinés. */
export function doigt(k: number): P2 {
  const n = Math.min(4, Math.floor(Math.max(0, k))), u = Math.min(1, Math.max(0, k - n) / 0.7), c = PLACES_BUEE[n];
  if (k - n > 0.7 && n < 4) { const w = (k - n - 0.7) / 0.3, v = w * w * (3 - 2 * w), a = doigt(n + 0.6999), b = PLACES_BUEE[n + 1]; return [a[0] + (b[0] - 0.5 * E - a[0]) * v, a[1] + (b[1] + 0.18 * E * RAP - a[1]) * v]; } // il lève le doigt et passe au suivant
  let r = u * TOTAL * 0.999;
  for (const q of GLYPHE) { for (let i = 1; i < q.length; i++) { const l = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (r <= l) { const m = r / l; return [c[0] + (q[i - 1][0] + (q[i][0] - q[i - 1][0]) * m) * E, c[1] + (q[i - 1][1] + (q[i][1] - q[i - 1][1]) * m) * E * RAP]; } r -= l; } }
  return [c[0], c[1]];
}
/** Le rond essuyé à la manche, à hauteur de ses yeux (parts de la vitre). */
export const RX = 0.36, RY = 0.64;
/** La vitre embuée. `k` : bateaux dessinés ; `miroir` : vue du dehors ; un rond essuyé laisse voir son visage. */
export function texBuee(k: number, miroir: boolean): CanvasTexture {
  const q = Math.round(Math.min(5, Math.max(0, k)) * 5) / 5;
  return texture(`lmp-buee|${q}|${miroir ? 1 : 0}`, 720, 640, (c) => {
    const W = 720, Ht = 640;
    c.clearRect(0, 0, W, Ht); if (miroir) { c.translate(W, 0); c.scale(-1, 1); }
    const g = c.createLinearGradient(0, 0, 0, Ht); g.addColorStop(0, "rgba(196,212,226,0.62)"); g.addColorStop(1, "rgba(206,220,232,0.74)"); c.fillStyle = g; c.fillRect(0, 0, W, Ht);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(230,240,248,${0.05 + 0.1 * al(i)})`; c.beginPath(); c.arc(al(i * 3) * W, al(i * 5) * Ht, 2 + 9 * al(i * 7), 0, 7); c.fill(); }
    c.globalCompositeOperation = "destination-out"; c.lineCap = "round"; c.lineJoin = "round";
    for (let i = 0; i < 13; i++) { const x = al(i * 11) * W, y = al(i * 13) * Ht * 0.6, l = 60 + 260 * al(i * 17); c.strokeStyle = "rgba(0,0,0,0.5)"; c.lineWidth = 4 + 3 * al(i); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 7 * (al(i) - 0.5), y + l / 2, x + 5 * (al(i * 2) - 0.5), y + l); c.stroke(); } // gouttes qui ont coulé
    const h = c.createRadialGradient(RX * W, RY * Ht, 60, RX * W, RY * Ht, 150); h.addColorStop(0, "rgba(0,0,0,0.95)"); h.addColorStop(0.75, "rgba(0,0,0,0.85)"); h.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = h; c.beginPath(); c.arc(RX * W, RY * Ht, 150, 0, 7); c.fill(); // le rond essuyé à la manche
    c.strokeStyle = "rgba(0,0,0,0.96)"; c.lineWidth = 10;
    PLACES_BUEE.forEach(([x, y], n) => {
      let r = Math.min(1, Math.max(0, q - n) / 0.7) * TOTAL; if (r <= 0) return;
      for (const t of GLYPHE) { c.beginPath(); c.moveTo((x + t[0][0] * E) * W, (y + t[0][1] * E * RAP) * Ht); for (let i = 1; i < t.length && r > 0; i++) { const l = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]), m = Math.min(1, r / l); c.lineTo((x + (t[i - 1][0] + (t[i][0] - t[i - 1][0]) * m) * E) * W, (y + (t[i - 1][1] + (t[i][1] - t[i - 1][1]) * m) * E * RAP) * Ht); r -= l; } c.stroke(); if (r <= 0) break; }
    });
    c.globalCompositeOperation = "source-over";
  });
}
/** Bateau jaune, dessin d'enfant. */
function bateauEnfant(c: Ctx, x: number, y: number, e: number): void {
  c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = "#1C2A44"; c.lineWidth = 0.05 * e; c.fillStyle = "#F2C21E";
  c.beginPath(); c.moveTo(x - 0.62 * e, y - 0.12 * e); c.quadraticCurveTo(x - 0.4 * e, y + 0.34 * e, x, y + 0.32 * e); c.quadraticCurveTo(x + 0.46 * e, y + 0.34 * e, x + 0.7 * e, y - 0.2 * e); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#FFFDF4"; c.beginPath(); c.arc(x + 0.36 * e, y + 0.02 * e, 0.11 * e, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#12182A"; c.beginPath(); c.arc(x + 0.38 * e, y + 0.03 * e, 0.045 * e, 0, 7); c.fill();
  c.beginPath(); c.arc(x - 0.08 * e, y - 0.48 * e, 0.13 * e, 0, 7); c.fillStyle = "#EBC29E"; c.fill(); c.stroke(); c.fillStyle = "#C8282E"; c.beginPath(); c.arc(x - 0.08 * e, y - 0.53 * e, 0.14 * e, Math.PI, 0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 0.08 * e, y - 0.34 * e); c.lineTo(x - 0.08 * e, y - 0.14 * e); c.stroke();
}
/** « PAPA » : la planche de la place du bateau jaune, peinte par le petit. */
export const RATIO_PAPA = 0.62;
export function texPapa(): CanvasTexture {
  return texture("lmp-papa", 512, 318, (c) => {
    c.fillStyle = "#EADBB8"; c.fillRect(0, 0, 512, 318); for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(120,80,40,${0.1 + 0.06 * (i % 2)})`; c.fillRect(0, 40 + i * 62, 512, 5); }
    bateauEnfant(c, 256, 206, 190);
    c.fillStyle = "#C2452F"; c.font = `900 92px ${MAIN}`; c.textAlign = "center"; c.textBaseline = "middle"; ["P", "A", "P", "A"].forEach((l, i) => { c.save(); c.translate(76 + i * 120, 56 + (i % 2 ? 8 : -4)); c.rotate((i % 2 ? 1 : -1) * 0.09); c.fillText(l, 0, 0); c.restore(); });
  });
}
/** Le dessin punaisé au mur de sa chambre : papa, maman, lui, dans le bateau jaune. */
export function texDessin(): CanvasTexture {
  return texture("lmp-dessin", 512, 384, (c) => {
    c.fillStyle = "#FBF6E6"; c.fillRect(0, 0, 512, 384); c.fillStyle = "#F2C21E"; c.beginPath(); c.arc(430, 74, 40, 0, 7); c.fill(); c.strokeStyle = "#F2C21E"; c.lineWidth = 10; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; c.beginPath(); c.moveTo(430 + 52 * Math.cos(a), 74 + 52 * Math.sin(a)); c.lineTo(430 + 74 * Math.cos(a), 74 + 74 * Math.sin(a)); c.stroke(); }
    bateauEnfant(c, 230, 236, 250); c.strokeStyle = "#2E7AB8"; c.lineWidth = 12; for (const y of [318, 346]) { c.beginPath(); for (let x = 20; x < 500; x += 6) { const v = y + 10 * Math.sin(x * 0.07 + y); if (x === 20) c.moveTo(x, v); else c.lineTo(x, v); } c.stroke(); }
    ecrire(c, "PAPA", 100, 60, 170, 64, "#C2452F", undefined, MAIN);
  });
}
/** Traînée de lumière sur l'eau (additive), plus large au loin. 1:4. */
export function texTrainee(): CanvasTexture {
  return texture("lmp-trainee", 128, 512, (c) => {
    c.clearRect(0, 0, 128, 512);
    for (let i = 0; i < 90; i++) { const y = al(i * 3) * 512, v = 1 - Math.abs(y / 512 - 0.35) * 1.3, l = (14 + 60 * al(i * 5)) * Math.max(0.1, v); c.fillStyle = `rgba(255,214,140,${0.22 * Math.max(0, v)})`; rr(c, 64 - l / 2 + 16 * (al(i * 7) - 0.5), y, l, 4 + 4 * al(i), 3); c.fill(); }
  });
}
