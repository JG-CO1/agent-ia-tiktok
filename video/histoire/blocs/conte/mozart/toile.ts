/** Textures partagées de Mozart (canevas, aucune image externe) : partitions qui se remplissent, clavier, tenture, façade de théâtre. */
import type * as THREE from "three";
import { rr, texture, type Ctx } from "../atelier/toile";
import { alea } from "../fleurs/poses";

export { texLettre } from "../curie/toile";
export const OR = "#FFC94A", BLEU = "#7CC4FF", ENCRE = "#2A1E1A", PAPIER = "#F4E8CC";

const portee = (c: Ctx, x: number, y: number, l: number, pas: number): void => { c.strokeStyle = "rgba(42,30,26,0.62)"; c.lineWidth = 2.4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x, y + i * pas); c.lineTo(x + l, y + i * pas); c.stroke(); } };
/** Une note au trait plein. `v` = rang sur la portée (0 = ligne du bas). */
function noteEncre(c: Ctx, x: number, y: number, r: number, haut: boolean, col: string): void {
  c.fillStyle = col; c.strokeStyle = col; c.lineWidth = r * 0.34; c.save(); c.translate(x, y); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, r, r * 0.72, 0, 0, 7); c.fill(); c.restore();
  const s = haut ? -1 : 1, dx = haut ? r * 0.86 : -r * 0.86; c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x + dx, y + s * r * 5); c.stroke();
}
/**
 * Partition manuscrite inventée (aucune œuvre recopiée) : `k` 0..1 = part écrite (pas de 1/16), `g` = variante, `col` = encre. Format 3:4.
 * `coupe` = la portée s'arrête net au milieu d'une ligne (le Requiem pas fini) : à k = 1 il reste le bas de la page vide.
 */
export const texPartition = (k = 1, g = 0, o: { col?: string; coupe?: boolean; titre?: string } = {}): THREE.CanvasTexture => {
  const q = Math.round(Math.max(0, Math.min(1, k)) * 16) / 16, col = o.col ?? ENCRE;
  return texture(`mozart-partition|${q}|${g}|${col}|${o.coupe ? 1 : 0}|${o.titre ?? ""}`, 768, 1024, (c) => {
    c.fillStyle = PAPIER; c.fillRect(0, 0, 768, 1024);
    for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? "rgba(170,128,70,0.07)" : "rgba(255,250,232,0.12)"; c.beginPath(); c.ellipse(alea(i + g) * 768, alea(i * 3 + g) * 1024, 40 + 80 * alea(i * 5), 20 + 40 * alea(i * 7), alea(i) * 3, 0, 7); c.fill(); }
    if (o.titre) { c.fillStyle = col; c.textAlign = "center"; c.font = `italic 700 74px Georgia, "Times New Roman", serif`; c.fillText(o.titre, 384, 96, 680); }
    const y0 = o.titre ? 150 : 74, n = o.titre ? 6 : 7, dy = (1024 - y0 - 30) / n, fin = q * (o.coupe ? 0.62 : 1) * n;
    for (let j = 0; j < n; j++) {
      const y = y0 + j * dy; portee(c, 50, y, 668, 13); c.strokeStyle = "rgba(42,30,26,0.6)"; for (let m = 0; m <= 4; m++) { c.beginPath(); c.moveTo(50 + m * 167, y); c.lineTo(50 + m * 167, y + 52); c.stroke(); }
      c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(74, y + 34, 13, 1, 6.4); c.moveTo(78, y + 62); c.bezierCurveTo(60, y + 20, 100, y - 14, 76, y - 16); c.stroke();
      let px = 0, py = 0, ph = false; const N = 18;
      for (let i = 0; i < N; i++) { if (j + i / N >= fin) break; const x = 118 + i * 33, v = 1 + Math.round(6 * alea(i * 7 + j * 31 + g * 101) + 1.4 * Math.sin(i * 0.8 + j)), yy = y + 52 - v * 6.5, h = v < 5; noteEncre(c, x, yy, 9.5, h, col); if (i % 2 === 1 && ph === h) { const s = h ? -1 : 1, dx = h ? 8 : -8; c.lineWidth = 8; c.strokeStyle = col; c.beginPath(); c.moveTo(px + dx, py + s * 46); c.lineTo(x + dx, yy + s * 46); c.stroke(); } px = x; py = yy; ph = h; }
    }
  });
};
/** Papier peint de palais, `c1` fond, `c2` médaillons. Carré, à répéter. */
export const texTenture = (c1 = "#8E3A46", c2 = "#B8606A"): THREE.CanvasTexture => texture(`mozart-tenture|${c1}|${c2}`, 512, 512, (c) => {
  c.fillStyle = c1; c.fillRect(0, 0, 512, 512); c.strokeStyle = c2; c.fillStyle = c2; c.lineWidth = 6;
  for (const [x, y] of [[128, 128], [384, 128], [128, 384], [384, 384]]) { c.beginPath(); c.ellipse(x, y, 62, 92, 0, 0, 7); c.stroke(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c.beginPath(); c.ellipse(x + 26 * Math.cos(a), y + 34 * Math.sin(a), 15, 9, a, 0, 7); c.fill(); } c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.beginPath(); c.moveTo(x, y + 92); c.lineTo(x, y + 128); c.moveTo(x, y - 92); c.lineTo(x, y - 128); c.stroke(); }
});
/** Affiche de théâtre d'époque : grand mot, lignes d'encre illisibles. */
export const texAffiche18 = (mot: string, c1 = "#F0E2BE"): THREE.CanvasTexture => texture(`mozart-affiche|${mot}|${c1}`, 640, 900, (c) => {
  c.fillStyle = c1; c.fillRect(0, 0, 640, 900); c.strokeStyle = "#7A2A2E"; c.lineWidth = 10; rr(c, 26, 26, 588, 848, 12); c.stroke(); c.lineWidth = 3; rr(c, 44, 44, 552, 812, 8); c.stroke();
  c.fillStyle = "#7A2A2E"; c.textAlign = "center"; const L = mot.split("|"); L.forEach((l, i) => { let t = 120; c.font = `900 ${t}px Georgia, "Times New Roman", serif`; while (c.measureText(l).width > 500 && t > 40) { t -= 4; c.font = `900 ${t}px Georgia, "Times New Roman", serif`; } c.fillText(l, 320, 250 + i * 130); });
  c.strokeStyle = "rgba(42,30,26,0.6)"; c.lineWidth = 5; for (let i = 0; i < 8; i++) { const w = 210 - 14 * (i % 3), y = 300 + L.length * 130 + i * 34; if (y > 820) break; c.beginPath(); for (let x = -w; x <= w; x += 12) c.lineTo(320 + x, y + 5 * Math.sin(x * 0.3 + i)); c.stroke(); }
});
