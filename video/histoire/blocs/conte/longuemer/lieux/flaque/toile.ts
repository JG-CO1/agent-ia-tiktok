/** Lieu « flaque » : textures (canevas) : le sable mouillé percé de sa flaque, la peau de l'eau, le ciel dedans, un nuage, les toits à l'envers, les ronds, le miroir, le carnet. */
import type { CanvasTexture } from "three";
import { texture, type Ctx } from "../../toile";
import { contour, type Flaque } from "./formes";

const al = (i: number): number => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
type Pts = Array<[number, number]>;
const trace = (c: Ctx, P: Pts): void => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };

/** Marge de la plaque de sable autour de la flaque (u). */
export const MARGE: [number, number] = [2.6, 2.1];
export const taillePlaque = (f: Flaque): [number, number] => [2 * (f.rx * 1.14 + MARGE[0]), 2 * (f.rz * 1.14 + MARGE[1])];
/** Le sable autour de la grande flaque : rides de marée, grains, bord sombre et mouillé, et un trou bien net à la place de l'eau ; les bords s'effacent dans le sable du décor. */
export function texRive(f: Flaque, sable: string): CanvasTexture {
  const [l, p] = taillePlaque(f), W = 1792, H = Math.round((W * p) / l), k = W / l, X = (x: number) => (x - f.c[0] + l / 2) * k, Z = (z: number) => (z - f.c[1] + p / 2) * k;
  return texture(`fl-rive|${f.g}|${f.c}|${sable}`, W, H, (c) => {
    c.clearRect(0, 0, W, H); c.fillStyle = sable; c.fillRect(0, 0, W, H);
    // rides laissées par la mer, parallèles au rivage, un peu tordues
    for (let j = 0; j < 46; j++) { const y0 = (j / 46) * H; c.strokeStyle = j % 2 ? "rgba(74,58,44,0.20)" : "rgba(255,238,205,0.16)"; c.lineWidth = 5 + 4 * al(j); c.beginPath(); for (let i = 0; i <= 48; i++) { const x = (i / 48) * W, y = y0 + 9 * Math.sin(i * 0.42 + j * 1.3) + 6 * Math.sin(i * 0.93 + j * 2.1) + 14 * Math.sin(i * 0.11 + j * 0.2); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (let i = 0; i < 5200; i++) { const x = al(i) * W, y = al(i * 3 + 1) * H; c.fillStyle = ["rgba(60,46,34,0.28)", "rgba(255,240,210,0.30)", "rgba(120,92,62,0.26)"][i % 3]; c.fillRect(x, y, 1.5 + 2.4 * al(i * 7), 1.5 + 2 * al(i * 5)); }
    // le sable boit : trois auréoles de plus en plus sombres vers l'eau
    for (const [e, a] of [[1.62, 0.10], [1.42, 0.13], [1.26, 0.17], [1.14, 0.20], [1.06, 0.2]] as const) { c.fillStyle = `rgba(52,44,46,${a})`; trace(c, contour(f, e).map(([x, z]) => [X(x), Z(z)])); c.fill(); }
    // la lèvre d'eau : un fil clair, puis le trou
    const P: Pts = contour(f, 0.985).map(([x, z]) => [X(x), Z(z)]);
    c.lineJoin = "round"; c.strokeStyle = "rgba(210,226,250,0.55)"; c.lineWidth = 11; trace(c, P); c.stroke(); c.strokeStyle = "rgba(28,26,40,0.45)"; c.lineWidth = 5; trace(c, contour(f, 1.012).map(([x, z]) => [X(x), Z(z)])); c.stroke();
    c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; trace(c, P); c.fill();
    // bords extérieurs effacés
    const g = (x0: number, y0: number, x1: number, y1: number) => { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, "rgba(0,0,0,1)"); q.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = q; };
    const m = 1.25 * k; g(0, 0, m, 0); c.fillRect(0, 0, m, H); g(W, 0, W - m, 0); c.fillRect(W - m, 0, m, H); g(0, 0, 0, m); c.fillRect(0, 0, W, m); g(0, H, 0, H - m); c.fillRect(0, H - m, W, m);
    c.globalCompositeOperation = "source-over";
  });
}
/** La peau de l'eau : presque rien, un voile bleu plus dense au bord, quelques reflets longs. Même cadre que `texRive`. */
export function texPeau(f: Flaque): CanvasTexture {
  const [l, p] = taillePlaque(f), W = 1024, H = Math.round((W * p) / l), k = W / l, X = (x: number) => (x - f.c[0] + l / 2) * k, Z = (z: number) => (z - f.c[1] + p / 2) * k;
  return texture(`fl-peau|${f.g}|${f.c}`, W, H, (c) => {
    c.clearRect(0, 0, W, H); c.save(); trace(c, contour(f, 1.02).map(([x, z]) => [X(x), Z(z)])); c.clip();
    c.fillStyle = "rgba(30,52,104,0.16)"; c.fillRect(0, 0, W, H);
    for (const [e, a, w] of [[1.0, 0.24, 40], [0.95, 0.12, 60], [0.86, 0.06, 80]] as const) { c.strokeStyle = `rgba(20,26,52,${a})`; c.lineWidth = w; trace(c, contour(f, e).map(([x, z]) => [X(x), Z(z)])); c.stroke(); }
    c.lineCap = "round"; for (let i = 0; i < 16; i++) { const x = X(f.c[0] + (al(i * 3) - 0.5) * 1.7 * f.rx), y = Z(f.c[1] + (al(i * 7) - 0.5) * 1.5 * f.rz); c.strokeStyle = `rgba(226,236,255,${0.05 + 0.07 * al(i)})`; c.lineWidth = 2 + 3 * al(i * 5); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 46, y - 6 + 12 * al(i * 11), x + 70 + 120 * al(i * 13), y); c.stroke(); }
    c.restore();
  });
}
/** Une petite flaque lointaine : un éclat de ciel posé sur le sable, bord mouillé, transparent autour. `c1` horizon, `c2` plus haut. */
export function texEclat(f: Flaque, c1: string, c2: string): CanvasTexture {
  return texture(`fl-eclat|${f.g}|${c1}|${c2}`, 384, 192, (c) => {
    const P = (e: number): Pts => contour({ ...f, c: [0, 0], rx: 1, rz: 1 }, e).map(([x, z]) => [192 + x * 146, 96 + z * 70]);
    c.clearRect(0, 0, 384, 192); for (const [e, a] of [[1.2, 0.14], [1.1, 0.2]] as const) { c.fillStyle = `rgba(56,48,50,${a})`; trace(c, P(e)); c.fill(); }
    c.save(); trace(c, P(1)); c.clip(); const g = c.createLinearGradient(0, 20, 0, 172); g.addColorStop(0, c2); g.addColorStop(1, c1); c.fillStyle = g; c.fillRect(0, 0, 384, 192);
    c.fillStyle = "rgba(255,255,255,0.16)"; for (let i = 0; i < 4; i++) c.fillRect(60 + 60 * al(i + f.g), 50 + 24 * i, 90 + 80 * al(i * 3), 3); c.restore();
  });
}
/** Le ciel vu dans la flaque : plein zénith au centre, horizon tout autour. Vu de l'intérieur, plaque horizontale posée très bas. */
export function texCielBas(zen: string, mil: string, hor: string): CanvasTexture {
  return texture(`fl-ciel|${zen}|${mil}|${hor}`, 1024, 1024, (c) => {
    const g = c.createRadialGradient(512, 512, 20, 512, 512, 512); g.addColorStop(0, zen); g.addColorStop(0.16, zen); g.addColorStop(0.42, mil); g.addColorStop(0.8, hor); g.addColorStop(1, hor); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
  });
}
/** Un nuage du soir, ventre rose : fond transparent, 2:1. */
export function texNuage(g: number, c1: string, c2: string): CanvasTexture {
  return texture(`fl-nuage|${g}|${c1}|${c2}`, 640, 320, (c) => {
    c.clearRect(0, 0, 640, 320);
    for (const [n, coul, dy, a] of [[26, c2, 22, 0.13], [30, c1, 0, 0.16]] as const) for (let i = 0; i < n; i++) { const u = al(i * 3 + g), x = 120 + 400 * u, r = (34 + 52 * al(i * 7 + g)) * (1 - 0.9 * (u - 0.5) ** 2 * 2.4), y = 168 + dy - 40 * al(i * 11 + g) * (1 - Math.abs(u - 0.5) * 1.6); const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, coul + Math.round(a * 255 * 3.4).toString(16).padStart(2, "0")); q.addColorStop(1, coul + "00"); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  });
}
/** Les toits de la ville, la tête en bas, au bord de la flaque (fond transparent, 6:1). */
export function texToits(c1: string): CanvasTexture {
  return texture(`fl-toits|${c1}`, 1536, 256, (c) => {
    c.clearRect(0, 0, 1536, 256); c.fillStyle = c1; let x = 0; for (let i = 0; x < 1536; i++) { const w = 84 + 90 * al(i * 3 + 2), h = 74 + 96 * al(i * 7 + 5); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.lineTo(x + w / 2, h + 34 + 26 * al(i)); c.lineTo(x + w, h); c.lineTo(x + w, 0); c.fill(); if (i % 2) c.fillRect(x + w * 0.24, h - 10, 15, 52); x += w + (i % 5 === 3 ? 26 : 2); }
  });
}
/** Un rond dans l'eau, vu d'en haut (blanc bleuté, à étirer). */
export function texRond(): CanvasTexture {
  return texture("fl-rond", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); for (const [r, w, a] of [[112, 7, 0.95], [92, 5, 0.5], [70, 4, 0.28]] as const) { c.strokeStyle = `rgba(214,230,255,${a})`; c.lineWidth = w; c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } });
}
/** Trace mouillée laissée par la vague fine (à étirer en long), bords fondus. */
export function texTrace(): CanvasTexture {
  return texture("fl-trace", 64, 256, (c) => { c.clearRect(0, 0, 64, 256); const g = c.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "rgba(44,38,44,0)"); g.addColorStop(0.3, "rgba(44,38,44,0.62)"); g.addColorStop(0.7, "rgba(44,38,44,0.62)"); g.addColorStop(1, "rgba(44,38,44,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 256); });
}
/** Le carnet de l'enquête : une flaque, un point jaune, une flèche. */
export function texCarnet(): CanvasTexture {
  return texture("fl-carnet", 256, 320, (c) => {
    c.fillStyle = "#FBF6E6"; c.fillRect(0, 0, 256, 320); c.strokeStyle = "rgba(90,130,190,0.35)"; c.lineWidth = 3; for (let y = 40; y < 320; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
    c.strokeStyle = "#2A3A6A"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.ellipse(124, 150, 84, 46, 0, 0, 7); c.stroke(); c.fillStyle = "#F2B01E"; c.beginPath(); c.arc(140, 150, 17, 0, 7); c.fill();
    c.strokeStyle = "#C2452F"; c.beginPath(); c.moveTo(196, 262); c.lineTo(156, 182); c.moveTo(156, 182); c.lineTo(150, 214); c.moveTo(156, 182); c.lineTo(184, 198); c.stroke(); c.beginPath(); c.arc(88, 262, 16, 3.4, 7.2); c.quadraticCurveTo(100, 272, 90, 284); c.stroke(); c.beginPath(); c.arc(90, 302, 4, 0, 7); c.stroke();
  });
}
/** L'image du petit miroir, vue de dos ou de loin : le sable en bas, le mur, les toits, le ciel du soir ; `k` 0..1 = de haut en bas (0 : le sable et les pieds, 1 : les toits et le bout de dune). Douze étapes. */
export function texMiroir(k: number): CanvasTexture {
  const q = Math.round(Math.min(1, Math.max(0, k)) * 12) / 12;
  return texture(`fl-miroir|${q}`, 384, 246, (c) => {
    const dy = q * 330 - 250; c.fillStyle = "#6E8CC4"; c.fillRect(0, 0, 384, 246); const g = c.createLinearGradient(0, dy - 160, 0, dy + 90); g.addColorStop(0, "#3E5EA4"); g.addColorStop(1, "#C6BEDA"); c.fillStyle = g; c.fillRect(0, 0, 384, Math.max(0, dy + 90));
    c.fillStyle = "#C8AE82"; c.beginPath(); c.moveTo(120, dy + 90); c.quadraticCurveTo(190, dy + 6, 270, dy + 90); c.fill();
    const T = ["#8A5A56", "#5E5A78", "#7A5058", "#6A5A70"], M = ["#A8A4C0", "#B0A0AC", "#94A2C0", "#B8AEB8"]; for (let i = 0; i < 6; i++) { const x = -14 + i * 70 + (i > 2 ? 26 : 0), h = 74 + 22 * al(i * 5), y = dy + 130 - h; c.fillStyle = M[i % 4]; c.fillRect(x, y, 64, h + 20); c.fillStyle = T[i % 4]; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 32, y - 34); c.lineTo(x + 70, y); c.fill(); c.fillStyle = "#3A4A70"; c.fillRect(x + 12, y + 18, 13, 20); c.fillRect(x + 40, y + 18, 13, 20); }
    c.fillStyle = "#8E8896"; c.fillRect(0, dy + 128, 384, 26); const s = c.createLinearGradient(0, dy + 150, 0, dy + 520); s.addColorStop(0, "#A8987E"); s.addColorStop(1, "#7E6E5E"); c.fillStyle = s; c.fillRect(0, dy + 152, 384, 600);
    for (const x of [150, 214]) { c.fillStyle = "#E8E6E8"; c.beginPath(); c.ellipse(x, dy + 432, 24, 34, 0, 0, 7); c.fill(); c.fillStyle = "#D8343A"; c.fillRect(x - 22, dy + 456, 44, 9); }
    const v = c.createLinearGradient(0, 0, 384, 246); v.addColorStop(0, "rgba(255,255,255,0.35)"); v.addColorStop(0.3, "rgba(255,255,255,0)"); c.fillStyle = v; c.fillRect(0, 0, 384, 246);
  });
}
/** Ce qu'on voit autour du miroir, dans son plan à lui : la mer et le ciel, flous, avec une fenêtre arrondie au milieu. `B` = bords de la fenêtre [x0, x1, y0, y1], en parts d'image. */
export const FENETRE = { x0: 0.13, x1: 0.87, y0: 0.085, y1: 0.8 } as const;
export function texAutour(): CanvasTexture {
  return texture("fl-autour", 1280, 720, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 720); for (const [k, v] of [[0, "#2E4E92"], [0.3, "#5E82BE"], [0.42, "#A4AECC"], [0.445, "#6F86AE"], [0.47, "#3E5E92"], [0.68, "#35507E"], [0.72, "#7E7682"], [1, "#6A6068"]] as const) g.addColorStop(k, v); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
    for (let i = 0; i < 26; i++) { const x = 1280 * al(i * 3), y = 330 + 160 * al(i * 7), r = 18 + 40 * al(i), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(190,206,240,0.16)"); q.addColorStop(1, "rgba(190,206,240,0)"); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const F = FENETRE, x = F.x0 * 1280, y = F.y0 * 720, w = (F.x1 - F.x0) * 1280, h = (F.y1 - F.y0) * 720, r = 74; c.globalCompositeOperation = "destination-out"; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fillStyle = "#000"; c.fill(); c.globalCompositeOperation = "source-over";
  });
}
/** Un léger voile de verre sur le miroir : reflet oblique (fond transparent). */
export function texVerre(): CanvasTexture {
  return texture("fl-verre", 512, 288, (c) => { c.clearRect(0, 0, 512, 288); c.fillStyle = "rgba(235,244,255,0.16)"; c.beginPath(); c.moveTo(60, 0); c.lineTo(150, 0); c.lineTo(20, 288); c.lineTo(-70, 288); c.fill(); c.fillStyle = "rgba(235,244,255,0.10)"; c.beginPath(); c.moveTo(176, 0); c.lineTo(204, 0); c.lineTo(74, 288); c.lineTo(46, 288); c.fill(); });
}
/** Carreau de sable de marée (6 × 6 u), sans couture : les mêmes rides que `texRive`. */
export function texSable(sable: string): CanvasTexture {
  return texture(`fl-sable|${sable}`, 1024, 1024, (c) => {
    const S = 1024, P2 = Math.PI * 2; c.fillStyle = sable; c.fillRect(0, 0, S, S);
    for (let j = 0; j < 40; j++) for (const d of [-S, 0, S]) { const y0 = (j / 40) * S + d; c.strokeStyle = j % 2 ? "rgba(74,58,44,0.17)" : "rgba(255,238,205,0.14)"; c.lineWidth = 6 + 4 * al(j); c.beginPath(); for (let i = 0; i <= 64; i++) { const u = i / 64, y = y0 + 9 * Math.sin(P2 * (3 * u + al(j))) + 6 * Math.sin(P2 * (7 * u + al(j + 50))) + 13 * Math.sin(P2 * (u + j * 0.05)); i ? c.lineTo(u * S, y) : c.moveTo(u * S, y); } c.stroke(); }
    for (let i = 0; i < 3600; i++) { c.fillStyle = ["rgba(60,46,34,0.24)", "rgba(255,240,210,0.26)", "rgba(120,92,62,0.22)"][i % 3]; c.fillRect(al(i) * S, al(i * 3 + 1) * S, 2 + 2 * al(i * 7), 2 + 2 * al(i * 5)); }
    for (let i = 0; i < 7; i++) { const x = al(i * 9 + 2) * S, y = al(i * 5 + 4) * S, r = 90 + 120 * al(i); for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, i % 2 ? "rgba(70,56,48,0.12)" : "rgba(255,236,204,0.10)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } }
  });
}
