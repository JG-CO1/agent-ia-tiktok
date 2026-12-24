/** « Marché » — textures dessinées (canevas, aucune image externe, aucune marque) : l'ardoise qui se réécrit à la craie, les copies, les étiquettes, les enseignes, la pièce. Texte mesuré. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const al = (i: number): number => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const poudre = (c: Ctx, w: number, h: number, n: number, g = 0): void => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,255,255,${0.018 + 0.03 * al(g + i)})`; c.beginPath(); c.ellipse(al(g + i * 3) * w, al(g + i * 5) * h, w * (0.1 + 0.16 * al(i * 7)), h * 0.07, -0.3 + 0.6 * al(i), 0, PI * 2); c.fill(); } };
/** L'ardoise : `avant` s'efface (0..0,4), `txt` s'écrit de gauche à droite (0,35..1). Les prix en jaune craie, énormes. */
export const texArdoise = (avant: string, txt: string, k: number, ratio = 0.65, encre = "#FFF06A"): THREE.CanvasTexture =>
  texture(`ma-ard|${avant}|${txt}|${k}|${ratio}|${encre}`, 1024, Math.round(1024 * ratio), (c) => {
    const w = 1024, h = Math.round(1024 * ratio); c.fillStyle = "#1E2A2E"; c.fillRect(0, 0, w, h); poudre(c, w, h, 22, txt.length * 5);
    const lignes = (t: string) => t.split("|"), pose = (t: string, a: number) => { const L = lignes(t), dy = h / L.length; c.globalAlpha = a; L.forEach((l, i) => ecrire(c, l, w / 2, dy * (i + 0.5) + 10, w * 0.88, (dy * 0.86) * (L.length > 1 ? 0.95 : 0.94), encre, undefined, MAIN)); c.globalAlpha = 1; };
    if (k < 1 && avant) { const e = Math.min(1, k / 0.4); pose(avant, 1 - e); c.fillStyle = `rgba(235,240,235,${0.2 * (1 - k)})`; c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.42 * (0.5 + e / 2), h * 0.3, -0.12, 0, PI * 2); c.fill(); }
    const u = k >= 1 ? 1 : Math.max(0, (k - 0.3) / 0.7); if (u > 0) { c.save(); c.beginPath(); c.rect(0, 0, w * (0.06 + 0.88 * u) + (u >= 1 ? w : 0), h); c.clip(); pose(txt, 1); c.restore(); }
    c.fillStyle = "rgba(30,42,46,0.22)"; for (let i = 0; i < 240; i++) c.fillRect(al(i) * w, al(i * 3) * h, 7, 3);
  });
/** Une copie d'élève : lignes bleues, marge rose, la note en rouge, entourée. */
export const texCopie = (n: number, sur = 20): THREE.CanvasTexture =>
  texture(`ma-cop|${n}`, 512, 680, (c) => {
    c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 512, 680); c.strokeStyle = "#A8C8EA"; c.lineWidth = 4; for (let y = 300; y < 670; y += 42) { c.beginPath(); c.moveTo(20, y); c.lineTo(492, y); c.stroke(); } c.strokeStyle = "#FF9AB0"; c.lineWidth = 6; c.beginPath(); c.moveTo(74, 250); c.lineTo(74, 680); c.stroke();
    ecrire(c, `${n}/${sur}`, 256, 138, 440, 210, n > 12 ? "#1E9A4C" : n > 9 ? "#F07A1E" : "#E0202A", undefined, MAIN); c.strokeStyle = n > 12 ? "#1E9A4C" : n > 9 ? "#F07A1E" : "#E0202A"; c.lineWidth = 11; c.beginPath(); c.ellipse(256, 136, 238, 112, -0.05, 0.2, PI * 2 + 0.05); c.stroke();
    c.strokeStyle = "#3A4A8A"; c.lineWidth = 7; for (let i = 0; i < 8; i++) { c.beginPath(); for (let x = 96; x < 300 + 170 * al(i * 3); x += 12) { const y = 292 + i * 42 - 9 * al(i * 31 + x); if (x === 96) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
  });
/** Étiquette jaune (prix, « SOLDÉ »). */
export const texEtiquette = (t: string, fond = "#FFE21E", encre = "#C8141E", ratio = 0.62): THREE.CanvasTexture =>
  texture(`ma-eti|${t}|${fond}|${encre}|${ratio}`, 512, Math.round(512 * ratio), (c) => { const h = Math.round(512 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 512, h); c.strokeStyle = encre; c.lineWidth = 14; rr(c, 14, 14, 484, h - 28, 26); c.stroke(); const L = t.split("|"), dy = (h - 40) / L.length; L.forEach((l, i) => ecrire(c, l, 256, 20 + dy * (i + 0.5) + 4, 430, dy * 0.86, encre)); });
/** Enseigne peinte : lettres pleines, filet clair. */
export const texEnseigne = (t: string, fond: string, encre = "#FFF4DC", ratio = 0.22): THREE.CanvasTexture =>
  texture(`ma-ens|${t}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => { const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = encre; c.lineWidth = 9; rr(c, 14, 14, 996, h - 28, 26); c.stroke(); const L = t.split("|"), dy = (h - 36) / L.length; L.forEach((l, i) => ecrire(c, l, 512, 18 + dy * (i + 0.5) + 5, 900, dy * 0.84, encre)); });
/** La pièce : anneau doré, cœur argenté, « 1 € ». */
export const texPiece = (): THREE.CanvasTexture =>
  texture("ma-pie", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const R = (r: number, k: string) => { c.fillStyle = k; c.beginPath(); c.arc(128, 128, r, 0, PI * 2); c.fill(); }; R(127, "#C8901E"); R(120, "#FFD24A"); R(92, "#B8BEC8"); R(88, "#F4F6FA"); ecrire(c, "1 €", 128, 134, 156, 110, "#5A4A2A", undefined, POLICE); });
/** Journal plié : un titre, une grosse photo de pomme, des colonnes. */
export const texJournal = (): THREE.CanvasTexture =>
  texture("ma-jou", 512, 640, (c) => { c.fillStyle = "#F6F0E2"; c.fillRect(0, 0, 512, 640); ecrire(c, "LE CALME", 256, 62, 450, 88, "#1E1A18"); c.fillStyle = "#1E1A18"; c.fillRect(24, 112, 464, 6); c.fillStyle = "#CFE6F2"; c.fillRect(28, 136, 270, 220); c.fillStyle = "#E0202A"; c.beginPath(); c.arc(163, 256, 72, 0, PI * 2); c.fill(); c.fillStyle = "#3A8A3A"; c.fillRect(160, 158, 12, 40); c.fillStyle = "#9A948A"; for (let j = 0; j < 9; j++) c.fillRect(320, 140 + j * 24, 160 - 40 * al(j), 9); for (let k = 0; k < 3; k++) for (let j = 0; j < 10; j++) c.fillRect(28 + k * 156, 384 + j * 24, 140 - 36 * al(k * 9 + j), 9); });
/** Tableau de classe : la note au milieu, énorme ; le nom au-dessus. */
export const texTableau = (avant: string, txt: string, k: number): THREE.CanvasTexture =>
  texture(`ma-tab|${avant}|${txt}|${k}`, 1024, 560, (c) => {
    c.fillStyle = "#1C5A44"; c.fillRect(0, 0, 1024, 560); poudre(c, 1024, 560, 30, 3); ecrire(c, "NOTE D'INÈS", 512, 74, 620, 84, "#FFFFFF", undefined, MAIN); c.strokeStyle = "#FFFFFF"; c.lineWidth = 7; c.beginPath(); c.moveTo(230, 124); c.quadraticCurveTo(520, 140, 800, 120); c.stroke();
    const u = k >= 1 ? 1 : Math.max(0, (k - 0.25) / 0.75); if (k < 0.5 && avant) { c.globalAlpha = 1 - k * 2; ecrire(c, avant, 512, 350, 860, 380, "#FFF06A", undefined, MAIN); c.globalAlpha = 1; }
    if (u > 0 && txt) { c.save(); c.beginPath(); c.rect(0, 130, u >= 1 ? 1024 : 1024 * (0.08 + 0.86 * u), 430); c.clip(); ecrire(c, txt, 512, 350, 860, 380, "#FFF06A", undefined, MAIN); c.restore(); }
  });
/** Rayures de store (verticales). */
export const texRayures = (a: string, b: string, n = 8): THREE.CanvasTexture => texture(`ma-ray|${a}|${b}|${n}`, 512, 64, (c) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect((i * 512) / n, 0, 512 / n + 1, 64); } });
/** Affiche de salon ou de classe : soleil et collines, pomme, étoile. */
export const texAffiche = (g: number): THREE.CanvasTexture =>
  texture(`ma-aff|${g}`, 512, 640, (c) => {
    const F = [["#FFD84A", "#E8503A", "#2E8A5A"], ["#7AD0E8", "#E0202A", "#FFF4DC"], ["#8A3AD8", "#FFE21E", "#FF8AB0"]][g % 3]; c.fillStyle = F[0]; c.fillRect(0, 0, 512, 640);
    if (g % 3 === 0) { c.fillStyle = F[1]; c.beginPath(); c.arc(256, 270, 130, 0, PI * 2); c.fill(); c.fillStyle = F[2]; c.beginPath(); c.moveTo(0, 480); c.quadraticCurveTo(150, 360, 300, 470); c.quadraticCurveTo(420, 540, 512, 440); c.lineTo(512, 640); c.lineTo(0, 640); c.fill(); }
    else if (g % 3 === 1) { c.fillStyle = F[1]; for (const x of [205, 307]) { c.beginPath(); c.ellipse(x, 350, 108, 140, 0, 0, PI * 2); c.fill(); } c.fillStyle = "#6A3A1E"; c.fillRect(247, 130, 18, 100); c.fillStyle = "#3EA84A"; c.beginPath(); c.ellipse(318, 168, 64, 28, -0.5, 0, PI * 2); c.fill(); c.fillStyle = "rgba(255,255,255,0.5)"; c.beginPath(); c.ellipse(168, 290, 22, 48, 0.3, 0, PI * 2); c.fill(); }
    else { c.fillStyle = F[1]; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 90 : 210, a = (i * PI) / 5 - PI / 2; const x = 256 + r * Math.cos(a), y = 320 + r * Math.sin(a); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.fill(); c.fillStyle = F[2]; c.beginPath(); c.arc(256, 320, 62, 0, PI * 2); c.fill(); }
  });
/** Cadran d'horloge, sans aiguilles. */
export const texCadran = (): THREE.CanvasTexture => texture("ma-cad", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#FFF8E6"; c.beginPath(); c.arc(128, 128, 126, 0, PI * 2); c.fill(); c.fillStyle = "#3A2A1E"; for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; c.save(); c.translate(128 + 104 * Math.sin(a), 128 - 104 * Math.cos(a)); c.rotate(a); c.fillRect(-4, -9, i % 3 ? 6 : 11, 18); c.restore(); } });
