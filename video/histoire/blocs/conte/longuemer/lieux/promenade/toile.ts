/** Lieu « promenade » : textures (canevas) : craie sur la vitre, ombre du chat, enseignes, banderole, reflet du rétroviseur. */
import type { CanvasTexture } from "three";
import { MAIN, ecrire, rr, texture, type Ctx } from "../../toile";

const craie = (c: Ctx, larg: number): void => { c.strokeStyle = "#FFFFFF"; c.lineWidth = larg; c.lineCap = "round"; c.lineJoin = "round"; };
/** Tracés de « 7 × 8 = 56 » (unités : 100 de haut), dans l'ordre où la maîtresse les écrit. */
const TRAITS: Array<Array<[number, number]>> = [
  [[0, 4], [52, 4], [22, 100]], [[12, 52], [44, 52]], // 7
  [[92, 36], [126, 74]], [[126, 36], [92, 74]], // ×
  Array.from({ length: 41 }, (_, i): [number, number] => { const a = (i / 40) * 2 * Math.PI; return [196 + 27 * Math.sin(2 * a) * (Math.cos(a) > 0 ? 0.86 : 1), 50 - 48 * Math.cos(a)]; }), // 8
  [[252, 44], [296, 44]], [[252, 66], [296, 66]], // =
  [[372, 4], [334, 4], [330, 46], [350, 40], [370, 48], [378, 68], [368, 90], [348, 99], [326, 90]], // 5
  [[446, 6], [418, 30], [406, 62], [412, 88], [430, 99], [450, 92], [456, 72], [446, 56], [428, 54], [410, 68]], // 6
];
const LONG = TRAITS.map((q) => q.reduce((l, p, i) => (i ? l + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0));
const TOTAL = LONG.reduce((a, b) => a + b, 0);
export const RATIO_MATHS = 640 / 1500;
const place = (p: [number, number]): [number, number] => [110 + p[0] * 2.8, 170 + p[1] * 3];
/** La craie qui écrit : `k` 0..1 (24 étapes). */
export function texMaths(k: number): CanvasTexture {
  const q = Math.round(Math.min(1, Math.max(0, k)) * 24) / 24;
  return texture(`lm-maths|${q}`, 1500, 640, (c) => {
    c.clearRect(0, 0, 1500, 640);
    let reste = q * TOTAL;
    TRAITS.forEach((tr, n) => {
      if (reste <= 0) return;
      craie(c, 34); c.shadowColor = "rgba(20,60,100,0.55)"; c.shadowBlur = 16; c.beginPath(); c.moveTo(...place(tr[0]));
      let l = 0;
      for (let i = 1; i < tr.length && l < reste; i++) { const a = tr[i - 1], b = tr[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3, u = Math.min(1, (reste - l) / d); c.lineTo(...place([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])); l += d; }
      c.stroke(); c.shadowBlur = 0; reste -= LONG[n];
    });
    c.globalCompositeOperation = "destination-out"; // grain de la craie
    for (let i = 0; i < 1500; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123; c.fillStyle = "rgba(0,0,0,0.5)"; c.fillRect((a - Math.floor(a)) * 1500, (b - Math.floor(b)) * 640, 4, 3); }
    c.globalCompositeOperation = "source-over";
  });
}
/** Où est la craie (en parts de la texture, 0..1) quand `k` est écrit : la main de la maîtresse la suit. */
export function pointCraie(k: number): [number, number] {
  let reste = Math.min(0.999, Math.max(0, k)) * TOTAL;
  for (let n = 0; n < TRAITS.length; n++) {
    if (reste > LONG[n]) { reste -= LONG[n]; continue; }
    const tr = TRAITS[n]; let l = 0;
    for (let i = 1; i < tr.length; i++) { const a = tr[i - 1], b = tr[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3; if (l + d >= reste) { const u = (reste - l) / d, p = place([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); return [p[0] / 1500, p[1] / 640]; } l += d; }
  }
  return [0.95, 0.5];
}
/** Centre du 8 (parts de la texture). */
export const CENTRE_8: [number, number] = [place([196, 50])[0] / 1500, place([196, 50])[1] / 640];
/** Ombre d'un chat assis, de profil, queue qui balance (8 phases). 1:1. */
export function texOmbreChat(phase: number): CanvasTexture {
  const q = ((Math.round(phase) % 12) + 12) % 12, b = Math.sin((q / 12) * 2 * Math.PI);
  return texture(`lm-chat|${q}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); c.filter = "blur(3px)"; c.fillStyle = "rgba(58,62,96,0.62)";
    c.beginPath(); c.ellipse(250, 372, 88, 118, 0.12, 0, 7); c.fill(); // corps
    c.beginPath(); c.ellipse(292, 262, 52, 92, -0.2, 0, 7); c.fill(); // poitrail
    c.beginPath(); c.arc(312, 176, 62, 0, 7); c.fill(); // tête
    for (const [x, d] of [[272, -16], [346, 16]]) { c.beginPath(); c.moveTo(x - 24, 146); c.lineTo(x + d, 74); c.lineTo(x + 26, 142); c.fill(); }
    c.fillRect(268, 330, 34, 156); c.fillRect(306, 330, 32, 156); c.beginPath(); c.ellipse(316, 484, 40, 13, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(58,62,96,0.62)"; c.lineWidth = 30; c.lineCap = "round"; c.beginPath(); c.moveTo(178, 462); c.quadraticCurveTo(86, 470, 80 + 22 * b, 372); c.quadraticCurveTo(76 + 34 * b, 316, 112 + 60 * b, 288); c.stroke();
    c.filter = "none";
  });
}
/** « SERVICE À RECULONS », sous l'enseigne du kiosque. */
export const RATIO_SERVICE = 92 / 512;
export function texService(): CanvasTexture {
  return texture("lm-service", 1024, 184, (c) => { c.fillStyle = "#C2245A"; c.fillRect(0, 0, 1024, 184); c.strokeStyle = "#FFF6F8"; c.lineWidth = 10; rr(c, 14, 14, 996, 156, 26); c.stroke(); ecrire(c, "SERVICE À RECULONS", 512, 96, 880, 104, "#FFF6F8"); });
}
/** La banderole de la fête, tissu peint. */
export const RATIO_BANDEROLE = 200 / 1400;
export function texBanderole(): CanvasTexture {
  return texture("lm-banderole", 1400, 200, (c) => {
    c.fillStyle = "#F6EEDC"; c.fillRect(0, 0, 1400, 200);
    c.strokeStyle = "#2E7AB8"; c.lineWidth = 9;
    for (const y of [20, 180]) { c.beginPath(); for (let x = 0; x <= 1400; x += 8) { const yy = y + 7 * Math.sin(x / 26); if (x) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke(); }
    ecrire(c, "FÊTE DE LA MER", 700, 104, 1060, 132, "#1E3A6A", undefined, MAIN);
  });
}
/** Dans le rétroviseur : deux pieds vus de derrière qui reculent sur les planches (12 phases). 38:24. */
export function texReflet(phase: number, c1 = "#F2F2F0", c2 = "#EBC29E"): CanvasTexture {
  const q = ((Math.round(phase) % 12) + 12) % 12, s = Math.sin((q / 12) * 2 * Math.PI);
  return texture(`lm-reflet|${q}|${c1}|${c2}`, 608, 384, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, "#D9C7A2"); g.addColorStop(1, "#B79C70"); c.fillStyle = g; c.fillRect(0, 0, 608, 384);
    c.strokeStyle = "rgba(90,70,44,0.55)"; c.lineWidth = 6; for (let i = 0; i < 7; i++) { const y = ((i * 64 + (q / 12) * 64) % 448) - 30; c.beginPath(); c.moveTo(0, y); c.lineTo(608, y); c.stroke(); }
    for (const e of [-1, 1]) {
      const y = 214 + e * s * 46, k = 1 + e * s * 0.09, x = 304 + e * 92;
      c.fillStyle = "rgba(60,44,30,0.35)"; c.beginPath(); c.ellipse(x, y + 78 * k, 78 * k, 20, 0, 0, 7); c.fill();
      c.fillStyle = c2; rr(c, x - 40 * k, y - 190 * k, 80 * k, 190 * k, 14); c.fill();
      c.fillStyle = "#F4F0E8"; rr(c, x - 46 * k, y - 66 * k, 92 * k, 60 * k, 12); c.fill();
      c.fillStyle = c1; rr(c, x - 62 * k, y - 22 * k, 124 * k, 86 * k, 24); c.fill();
      c.fillStyle = "#D8343A"; rr(c, x - 64 * k, y + 54 * k, 128 * k, 20 * k, 8); c.fill(); c.fillRect(x - 9 * k, y - 16 * k, 18 * k, 60 * k);
    }
    const v = c.createLinearGradient(0, 0, 608, 384); v.addColorStop(0, "rgba(255,255,255,0.4)"); v.addColorStop(0.35, "rgba(255,255,255,0)"); v.addColorStop(1, "rgba(120,150,180,0.22)"); c.fillStyle = v; c.fillRect(0, 0, 608, 384);
  });
}
/** Ombre des douze dîneurs sur le mur nu (rangée de têtes et d'épaules, floue). */
export function texOmbres(n: number): CanvasTexture {
  return texture(`lm-ombres|${n}`, 1536, 256, (c) => {
    c.clearRect(0, 0, 1536, 256); c.filter = "blur(7px)"; c.fillStyle = "rgba(34,22,30,0.72)";
    for (let i = 0; i < n; i++) { const x = (1536 * (i + 0.5)) / n, h = 20 * Math.sin(i * 2.3); rr(c, x - 28, 60 + h, 56, 62, 12); c.fill(); rr(c, x - 52, 122 + h, 104, 180, 16); c.fill(); }
    c.filter = "none";
  });
}
/** Lueur jaune de la cabane, posée sur la joue. */
export const texLueur = (): CanvasTexture => texture("lm-lueur", 256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,196,60,0.95)"); g.addColorStop(0.45, "rgba(255,176,40,0.5)"); g.addColorStop(1, "rgba(255,170,30,0)"); c.clearRect(0, 0, 256, 256); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
