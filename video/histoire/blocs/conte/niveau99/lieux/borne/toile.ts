/** Textures du lieu « borne » (canevas, aucune image externe, aucune marque) : cadran de verre, inscriptions, affichettes, étiquette « MINUS », verre de la bille, onde. */
import type { CanvasTexture } from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const rond = (c: Ctx, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
/** Ce qu'affiche le cadran de verre de la Borne : « +1 », un nombre, ou rien. Fond transparent (le verre bleu est dessous). `f` = force 0..1. */
export function texCadran(txt: string, f = 1): CanvasTexture {
  const q = Math.round(f * 8) / 8;
  return texture(`n99-cadran|${txt}|${q}`, 384, 384, (c) => {
    c.clearRect(0, 0, 384, 384); c.translate(192, 192);
    for (let i = 0; i < 100; i++) { const a = (i / 100) * 2 * Math.PI, g = i % 10 === 0; c.strokeStyle = `rgba(190,222,255,${(g ? 0.85 : 0.4) * (0.45 + 0.55 * q)})`; c.lineWidth = g ? 6 : 3; c.beginPath(); c.moveTo(Math.sin(a) * 182, -Math.cos(a) * 182); c.lineTo(Math.sin(a) * (g ? 156 : 168), -Math.cos(a) * (g ? 156 : 168)); c.stroke(); }
    if (!txt || q <= 0) return;
    const t = txt.length >= 3 ? 168 : 206;
    c.globalAlpha = q; c.shadowColor = "#7CC0FF"; c.shadowBlur = 34;
    for (let i = 0; i < 2; i++) ecrire(c, txt, 0, 12, 296, t, "#F4FAFF", ["#5AA6F0", 9]);
  });
}
/** Texte gravé dans la pierre : creux sombre, arête claire en dessous. Fond transparent. */
export function texGrave(lignes: string[], w = 1024, h = 360, c0 = "#4A4C55"): CanvasTexture {
  return texture(`n99-grave|${lignes.join("|")}|${w}|${h}|${c0}`, w, h, (c) => {
    c.clearRect(0, 0, w, h); const dy = h / lignes.length;
    lignes.forEach((l, i) => { ecrire(c, l, w / 2 + 3, dy * (i + 0.5) + 6, w * 0.94, dy * 0.78, "rgba(255,255,255,0.55)"); ecrire(c, l, w / 2, dy * (i + 0.5) + 2, w * 0.94, dy * 0.78, c0); });
  });
}
/** Affichette écrite à la main, scotchée au tableau. */
export function texMot(lignes: string[], fond = "#F6F2E4", encre = "#26304A"): CanvasTexture {
  return texture(`n99-mot|${lignes.join("|")}|${fond}`, 512, 384, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, 512, 384); user(c, 512, 384, lignes.join("").length * 5, 0.5);
    const dy = 330 / lignes.length; lignes.forEach((l, i) => ecrire(c, l, 256, 28 + dy * (i + 0.5), 450, dy * 0.72, encre, undefined, MAIN, 800));
  });
}
/** Enseigne émaillée bleue de l'école. */
export function texEcole(): CanvasTexture {
  return texture("n99-ecole", 1024, 256, (c) => { c.fillStyle = "#24508C"; c.fillRect(0, 0, 1024, 256); c.strokeStyle = "#F4F8FF"; c.lineWidth = 12; rr(c, 20, 20, 984, 216, 26); c.stroke(); ecrire(c, "ÉCOLE", 512, 136, 760, 176, "#FFFFFF"); });
}
/** L'étiquette cousue sur le petit ciré : « MINUS », à la main. `k` 0 = lisible, 1 = effacé (les lettres partent une à une, comme de la craie sous la pluie). */
export function texMinus(k = 0): CanvasTexture {
  const n = Math.round(Math.min(1, Math.max(0, k)) * 20);
  return texture(`n99-minus|${n}`, 768, 320, (c) => {
    c.fillStyle = "#FBFBF6"; rr(c, 0, 0, 768, 320, 30); c.fill();
    c.setLineDash([26, 18]); c.strokeStyle = "#8AA0C0"; c.lineWidth = 9; rr(c, 20, 20, 728, 280, 20); c.stroke(); c.setLineDash([]);
    const L = "MINUS", ordre = [4, 1, 3, 0, 2]; // S, I, U, M, N
    for (let i = 0; i < 5; i++) {
      const a = Math.min(1, Math.max(0, 1 - ((n / 20) * 1.9 - ordre.indexOf(i) * 0.225) / 0.9)); if (a <= 0.01) continue;
      c.save(); c.globalAlpha = a; c.translate(136 + i * 124 + (i === 1 ? 6 : 0), 166 + [4, -6, 3, -3, 6][i]); c.rotate([-0.05, 0.03, -0.02, 0.05, -0.04][i]);
      ecrire(c, L[i], 0, 0, 180, 214, "#1C2E5C", undefined, POLICE, 900); c.restore();
    }
  });
}
/** Ce qu'on voit autour quand on est DANS une bille : bord de verre lumineux, et la place, floue, derrière. Trou transparent de rayon 0,16 × le côté. */
export const TROU = 0.16;
export function texVerre(fond: [string, string, string]): CanvasTexture {
  return texture(`n99-verre|${fond.join()}`, 2048, 2048, (c) => {
    const R = 2048 * TROU, m = 1024, g = c.createLinearGradient(0, 0, 0, 2048); g.addColorStop(0, fond[0]); g.addColorStop(0.55, fond[1]); g.addColorStop(1, fond[2]); c.fillStyle = g; c.fillRect(0, 0, 2048, 2048);
    for (let i = 0; i < 90; i++) { const a = i * 2.399, r = R * 1.5 + 740 * Math.sqrt(((i * 37) % 90) / 90), x = m + Math.sin(a) * r, y = m + Math.cos(a) * r, e = 12 + ((i * 53) % 40), h = c.createRadialGradient(x, y, 0, x, y, e); h.addColorStop(0, "rgba(214,234,255,0.6)"); h.addColorStop(0.7, "rgba(190,216,255,0.3)"); h.addColorStop(1, "rgba(180,210,255,0)"); c.fillStyle = h; c.fillRect(x - e, y - e, 2 * e, 2 * e); }
    // halo extérieur, puis le trou, puis l'épaisseur du verre
    const e = c.createRadialGradient(m, m, R * 0.98, m, m, R * 2.1); e.addColorStop(0, "rgba(206,232,255,0.95)"); e.addColorStop(0.25, "rgba(160,204,255,0.5)"); e.addColorStop(1, "rgba(150,196,255,0)"); c.fillStyle = e; c.fillRect(0, 0, 2048, 2048);
    c.globalCompositeOperation = "destination-out"; const t = c.createRadialGradient(m, m, R * 0.8, m, m, R); t.addColorStop(0, "rgba(0,0,0,1)"); t.addColorStop(0.55, "rgba(0,0,0,0.86)"); t.addColorStop(1, "rgba(0,0,0,0.05)"); c.fillStyle = t; rond(c, m, m, R); c.fill();
    c.globalCompositeOperation = "source-over"; c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 7; rond(c, m, m, R * 0.985); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineCap = "round"; c.lineWidth = 20; c.beginPath(); c.arc(m, m, R * 0.88, -2.5, -1.9); c.stroke(); c.lineWidth = 11; c.beginPath(); c.arc(m, m, R * 0.88, -1.78, -1.64); c.stroke();
  });
}
/** Anneau doux (onde dans l'air ou dans la poussière), fond transparent. */
export function texAnneau(): CanvasTexture {
  return texture("n99-borne-anneau", 512, 512, (c) => { const g = c.createRadialGradient(256, 256, 130, 256, 256, 254); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.62, "rgba(206,228,255,0.18)"); g.addColorStop(0.84, "rgba(214,234,255,0.9)"); g.addColorStop(1, "rgba(190,220,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 512, 512); });
}
/** Lame de lumière (contre-jour à travers la fissure) : pleine au milieu, fondue aux bords et en bas. */
export function texLame(): CanvasTexture {
  return texture("n99-lame", 128, 512, (c) => { const im = c.createImageData(128, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 128; x++) { const u = (x - 63.5) / 63.5, v = y / 511, a = Math.max(0, 1 - Math.abs(u)) ** 1.5 * (1 - v) ** 0.8 * Math.min(1, v * 9), i = (y * 128 + x) * 4; im.data[i] = 255; im.data[i + 1] = 226; im.data[i + 2] = 204; im.data[i + 3] = Math.round(255 * a); } c.putImageData(im, 0, 0); });
}
/** Note de musique (la berceuse qu'on n'entend pas). */
export function texNote(double = false): CanvasTexture {
  return texture(`n99-note|${double}`, 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128); c.fillStyle = "#F4F8FF"; c.strokeStyle = "#F4F8FF"; c.lineWidth = 9; c.shadowColor = "#8AB8F0"; c.shadowBlur = 10;
    const tete = (x: number, y: number) => { c.beginPath(); c.ellipse(x, y, 17, 13, -0.35, 0, 7); c.fill(); };
    if (double) { tete(34, 98); tete(88, 88); c.beginPath(); c.moveTo(47, 96); c.lineTo(47, 32); c.lineTo(101, 22); c.lineTo(101, 86); c.stroke(); c.lineWidth = 17; c.beginPath(); c.moveTo(45, 36); c.lineTo(103, 26); c.stroke(); }
    else { tete(50, 98); c.beginPath(); c.moveTo(63, 96); c.lineTo(63, 22); c.quadraticCurveTo(70, 44, 94, 52); c.stroke(); }
  });
}
