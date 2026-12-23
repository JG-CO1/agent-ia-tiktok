/** « Sous-titres » — textures dessinées (canevas, aucune image externe, aucune marque) : le texte des barres, le pull-tapis, les enseignes et leurs sous-titres. Texte mesuré. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, type Ctx } from "../atelier/toile";

const PI = Math.PI;
export const JAUNE = "#FFE21E", NOIR = "#0D0D13";
/** Largeur d'une ligne en capitales grasses, en multiples de la hauteur des capitales. */
export const largeurLigne = (l: string): number => [...l].reduce((s, x) => s + (" .,'!".includes(x) ? 0.44 : x === "I" ? 0.42 : x === "-" ? 0.6 : "MW".includes(x) ? 1.22 : "OQCŒG".includes(x) ? 1.06 : "LEFTJPS".includes(x) ? 0.86 : 0.98), 0);
function italique(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string): void {
  let t = max; const fo = () => { c.font = `italic 900 ${t}px ${POLICE}`; }; fo(); while (c.measureText(texte).width > largeur && t > 8) { t--; fo(); }
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = couleur; c.fillText(texte, cx, cy + t * 0.364);
}
/** Le texte jaune d'une barre : `l` lignes, `w` × `h` u, `cap` = hauteur des capitales (u). Fond : la barre elle-même (noir brillant, un reflet en haut). */
export const texBarre = (l: string[], w: number, h: number, cap: number, vif = false): THREE.CanvasTexture => {
  const W = Math.min(2048, Math.max(256, Math.round((140 * w) / cap / 1.35))), K = W / w, Hh = Math.round(h * K);
  return texture(`st-bar|${l.join("|")}|${w.toFixed(3)}|${h.toFixed(3)}|${vif}`, W, Hh, (c) => {
    c.fillStyle = NOIR; c.fillRect(0, 0, W, Hh); const g = c.createLinearGradient(0, 0, 0, Hh * 0.5); g.addColorStop(0, "rgba(255,255,255,0.17)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, W, Hh * 0.5);
    const dy = Hh / l.length; l.forEach((x, i) => italique(c, x, W / 2, dy * (i + 0.5) + (l.length > 1 ? (i ? -0.06 : 0.06) * dy : 0), W * 0.985, (cap / 0.727) * K, vif ? "#FFEE5A" : JAUNE));
  });
};
/** Le pull : zigzags, losanges, un lama fier, une bordure à pompons. Affreux et magnifique. Le tapis de tata a le même. */
export const texPull = (tapis = false): THREE.CanvasTexture =>
  texture(`st-pull|${tapis}`, tapis ? 1024 : 512, tapis ? 720 : 512, (c) => {
    const w = tapis ? 1024 : 512, h = tapis ? 720 : 512, s = w / 512, C = ["#C8283A", "#F2B824", "#1E8A86", "#F6EAD0", "#5A2A6E", "#F07A2E"];
    c.fillStyle = C[0]; c.fillRect(0, 0, w, h);
    const zig = (y: number, k: string, a: number, ep: number, n: number) => { c.strokeStyle = k; c.lineWidth = ep * s; c.lineJoin = "miter"; c.beginPath(); for (let i = 0; i <= n * 2; i++) { const x = (i * w) / (n * 2), yy = y * s + (i % 2 ? -a : a) * s; if (i) c.lineTo(x, yy); else c.moveTo(x, yy); } c.stroke(); };
    const los = (x: number, y: number, r: number, k: string) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.8, y); c.lineTo(x, y + r); c.lineTo(x - r * 0.8, y); c.closePath(); c.fill(); };
    const B = h / s, bandes = [[0, 44, 2], [B - 52, 52, 4]] as Array<[number, number, number]>; for (const [y, q, k] of bandes) { c.fillStyle = C[k]; c.fillRect(0, y * s, w, q * s); }
    const n = tapis ? 12 : 8; zig(24, C[1], 13, 11, n); zig(66, C[3], 12, 9, n); zig(88, C[5], 12, 9, n); zig(B - 74, C[1], 12, 9, n); zig(B - 26, C[3], 13, 11, n); zig(B - 96, C[2], 12, 9, n);
    // médaillon : losanges emboîtés
    const cx = w / 2, cy = (B / 2) * s, R = (B / 2 - 92) * s; for (const [k, i] of [[1, 2], [0.84, 1], [0.68, 4], [0.52, 3]] as Array<[number, number]>) { c.fillStyle = C[i]; c.beginPath(); c.moveTo(cx, cy - R * k); c.lineTo(cx + R * 1.28 * k, cy); c.lineTo(cx, cy + R * k); c.lineTo(cx - R * 1.28 * k, cy); c.closePath(); c.fill(); }
    lama(c, cx, cy + 6 * s, R * 0.0052);
    for (const x of tapis ? [0.1, 0.2, 0.8, 0.9] : [0.09, 0.91]) for (const y of [0.3, 0.5, 0.7]) { los(x * w, y * h, 30 * s, C[y === 0.5 ? 5 : 1]); los(x * w, y * h, 15 * s, C[4]); }
    // mailles
    c.strokeStyle = "rgba(0,0,0,0.10)"; c.lineWidth = 2; for (let y = 6; y < h; y += 11) { c.beginPath(); for (let x = 0; x <= w; x += 8) { if (x) c.lineTo(x, y + (x % 16 ? 4 : 0)); else c.moveTo(x, y); } c.stroke(); }
  });
function lama(c: Ctx, x: number, y: number, k: number): void {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = "#C8283A"; const R = (a: number, b: number, w: number, h: number) => c.fillRect(a, b, w, h);
  R(-44, -6, 74, 36); R(-42, 28, 12, 34); R(-22, 28, 12, 34); R(2, 28, 12, 34); R(18, 28, 12, 34); R(18, -52, 18, 50); R(20, -64, 34, 20); R(20, -78, 8, 16); R(32, -78, 8, 16); R(-54, -12, 14, 14); c.fillStyle = "#F2B824"; R(-34, -10, 44, 26); c.fillStyle = "#1E8A86"; R(-24, -10, 8, 26); R(-6, -10, 8, 26); c.fillStyle = "#FFFFFF"; R(40, -60, 6, 6); c.restore();
}
/** Enseigne : lettres pleines sur fond uni, liseré. */
export const texEnseigne = (texte: string, fond: string, encre = "#FFF4DC", ratio = 0.2, bord = encre): THREE.CanvasTexture =>
  texture(`st-ens|${texte}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => { const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = bord; c.lineWidth = 10; rr(c, 14, 14, 996, h - 28, 24); c.stroke(); ecrire(c, texte, 512, h / 2 + 6, 900, h * 0.7, encre); });
/** Tableau noir, écrit à la craie. */
export const texTableau = (): THREE.CanvasTexture =>
  texture("st-tab", 1024, 640, (c) => {
    c.fillStyle = "#1F5A46"; c.fillRect(0, 0, 1024, 640); for (let i = 0; i < 30; i++) { c.fillStyle = "rgba(255,255,255,0.025)"; c.beginPath(); c.ellipse((i * 137) % 1024, (i * 211) % 640, 150, 34, i, 0, PI * 2); c.fill(); }
    ecrire(c, "CONTRÔLE", 512, 130, 760, 150, "#FFFFFF", undefined, MAIN); ecrire(c, "SURPRISE", 512, 290, 760, 150, "#FFE07A", undefined, MAIN); ecrire(c, "lundi, 9 h 05", 512, 460, 700, 110, "#FFFFFF", undefined, MAIN);
    c.strokeStyle = "#FF9AB0"; c.lineWidth = 10; c.beginPath(); c.moveTo(190, 545); c.quadraticCurveTo(510, 575, 830, 540); c.stroke();
  });
/** Carrelage à damier. */
export const texDamier = (a: string, b: string, nx: number, ny: number, joint = "rgba(255,255,255,0.55)"): THREE.CanvasTexture =>
  texture(`st-dam|${a}|${b}|${nx}|${ny}`, 1024, Math.round((1024 * ny) / nx), (c) => { const q = 1024 / nx; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * q, j * q, q + 1, q + 1); c.strokeStyle = joint; c.lineWidth = 4; c.strokeRect(i * q, j * q, q, q); } });
/** Papier peint à rayures et petits motifs. */
export const texPapier = (a: string, b: string, n: number, motif = "#FFFFFF"): THREE.CanvasTexture =>
  texture(`st-pap|${a}|${b}|${n}|${motif}`, 1024, 512, (c) => { const q = 1024 / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * q, 0, q + 1, 512); if (i % 2) for (let y = 40; y < 512; y += 86) { c.fillStyle = motif; c.beginPath(); c.moveTo((i + 0.5) * q, y - 16); c.lineTo((i + 0.5) * q + 12, y); c.lineTo((i + 0.5) * q, y + 16); c.lineTo((i + 0.5) * q - 12, y); c.fill(); } } });
/** Affiche d'ado : une planète, un éclair, des étoiles. */
export const texAffiche = (g: number): THREE.CanvasTexture =>
  texture(`st-aff|${g}`, 512, 680, (c) => {
    const F = [["#2A2468", "#FF7A5A"], ["#F2B824", "#C8283A"], ["#12B098", "#FFE9A0"]][g % 3]; c.fillStyle = F[0]; c.fillRect(0, 0, 512, 680); c.fillStyle = F[1];
    if (g % 3 === 0) { c.beginPath(); c.arc(256, 330, 130, 0, PI * 2); c.fill(); c.strokeStyle = "#FFE9A0"; c.lineWidth = 22; c.beginPath(); c.ellipse(256, 330, 220, 52, -0.35, 0, PI * 2); c.stroke(); for (let i = 0; i < 26; i++) { c.fillStyle = "#FFFFFF"; c.fillRect((i * 97) % 500, (i * 173) % 670, 7, 7); } }
    else if (g % 3 === 1) { c.beginPath(); c.moveTo(300, 60); c.lineTo(120, 380); c.lineTo(240, 380); c.lineTo(190, 620); c.lineTo(400, 270); c.lineTo(276, 270); c.closePath(); c.fill(); }
    else for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(256, 680, 560 - i * 100, 0, PI * 2); c.fillStyle = i % 2 ? F[0] : F[1]; c.fill(); }
  });
/** Yeux d'une étiquette de vêtement : « DEVANT » avec une flèche (cousue derrière…). */
export const texDevant = (): THREE.CanvasTexture => texture("st-dev", 512, 256, (c) => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 512, 256); ecrire(c, "DOS", 256, 132, 440, 210, "#C8283A"); });
