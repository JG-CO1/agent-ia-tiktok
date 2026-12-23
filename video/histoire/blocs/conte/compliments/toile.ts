/** « Compliments » — textures dessinées (canevas, aucune image externe, aucune marque) : voyant, compteur, enseignes, notes de Kévin, reflet dans le crâne. Texte mesuré. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
import { texVisage, type VisageSpec } from "../rires/toile";

const PI = Math.PI;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0): void => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); c.fill(); };
export const VERT = "#18B84E", ROUGE = "#E6202E", JAUNE = "#FFC81E";
/** Voyant de la machine : 0 = elle écoute, 1 = VRAI, 2 = FAUX. */
export const texVoyant = (v: 0 | 1 | 2): THREE.CanvasTexture =>
  texture(`co-voy|${v}`, 640, 320, (c) => {
    c.fillStyle = v === 1 ? "#0FA443" : v === 2 ? "#D81526" : "#1C2A3A"; c.fillRect(0, 0, 640, 320);
    if (v) { const g = c.createRadialGradient(320, 150, 20, 320, 160, 380); g.addColorStop(0, v === 1 ? "rgba(150,255,170,0.75)" : "rgba(255,150,130,0.7)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 640, 320); }
    c.strokeStyle = v ? "#FFFFFF" : "#6A88A8"; c.lineWidth = 14; rr(c, 20, 20, 600, 280, 34); c.stroke();
    if (v) ecrire(c, v === 1 ? "VRAI" : "FAUX", 320, 168, 540, 236, "#FFFFFF", [v === 1 ? "#06602A" : "#7A0A14", 22]);
    else { c.fillStyle = "#8AD0F0"; for (let i = 0; i < 3; i++) ell(c, 200 + i * 120, 164, 26, 26); }
  });
/** Compteur mécanique : le nombre de compliments en caisse. */
export const texCompteur = (n: string): THREE.CanvasTexture =>
  texture(`co-cpt|${n}`, 512, 160, (c) => {
    c.fillStyle = "#14141C"; c.fillRect(0, 0, 512, 160); const k = n.length, l = 480 / k;
    n.split("").forEach((x, i) => { c.fillStyle = "#F8F0DC"; rr(c, 18 + i * l, 20, l - 8, 120, 12); c.fill(); c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(18 + i * l, 78, l - 8, 4); ecrire(c, x, 14 + (i + 0.5) * l, 84, l - 16, 104, "#1A1A22"); });
  });
/** Enseigne : lettres crème sur bandeau, liseré doré. */
export const texEnseigne = (texte: string, fond: string, encre = "#FFF4DC", ratio = 0.2): THREE.CanvasTexture =>
  texture(`co-ens|${texte}|${fond}|${ratio}`, 1280, Math.round(1280 * ratio), (c) => {
    const h = Math.round(1280 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1280, h); c.strokeStyle = "#F2C84A"; c.lineWidth = 12; rr(c, 16, 16, 1248, h - 32, 26); c.stroke();
    ecrire(c, texte, 640, h / 2 + 8, 1120, h * 0.72, encre, ["#5A1A1A", 12]);
  });
/** Petite plaque gag : un fond uni, un liseré, un texte court et gros. */
export const texPlaque = (texte: string, fond: string, encre: string, ratio: number): THREE.CanvasTexture =>
  texture(`co-plq|${texte}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => {
    const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = encre; c.lineWidth = 10; rr(c, 14, 14, 996, h - 28, 22); c.stroke(); ecrire(c, texte, 512, h / 2 + 6, 930, h * 0.7, encre);
  });
/** Ardoise des prix. */
export const texArdoise = (): THREE.CanvasTexture =>
  texture("co-ard", 640, 800, (c) => {
    c.fillStyle = "#26302C"; c.fillRect(0, 0, 640, 800); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * al(i)})`; ell(c, 640 * al(i * 3), 800 * al(i * 5), 90, 26, al(i) * 3); }
    ecrire(c, "PRIX", 320, 84, 420, 110, "#FFE07A", undefined, MAIN);
    ([["croissant", "1"], ["baguette", "2"], ["éclair", "3"], ["gâteau", "10"]] as const).forEach(([a, n], i) => { const y = 230 + i * 148; ecrire(c, a, 214, y, 330, 78, "#FFFFFF", undefined, MAIN); ecrire(c, n, 480, y, 90, 96, "#FFFFFF", undefined, MAIN); coeur(c, 572, y - 4, 30, "#FF6A7A"); });
  });
function coeur(c: Ctx, x: number, y: number, r: number, k: string): void { c.fillStyle = k; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 2, y - r * 0.2, x - r * 0.9, y - r * 1.4, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.9, y - r * 1.4, x + r * 2, y - r * 0.2, x, y + r); c.fill(); }
/** Étiquette de prix : « 2 ♥ ». */
export const texPrix = (n: string): THREE.CanvasTexture =>
  texture(`co-prix|${n}`, 320, 200, (c) => { c.fillStyle = "#FFF8E6"; c.fillRect(0, 0, 320, 200); c.strokeStyle = "#E6202E"; c.lineWidth = 12; rr(c, 12, 12, 296, 176, 22); c.stroke(); ecrire(c, n, 104, 106, 130, 140, "#2A1E22"); coeur(c, 216, 98, 42, "#E6202E"); });
/** Note de Kévin, au marqueur rouge. */
export const texNote = (n: string): THREE.CanvasTexture =>
  texture(`co-note|${n}`, 512, 352, (c) => { c.fillStyle = "#FFFFF6"; c.fillRect(0, 0, 512, 352); c.strokeStyle = "#D81526"; c.lineWidth = 16; c.beginPath(); c.ellipse(256, 178, 222, 140, -0.05, 0, PI * 2); c.stroke(); ecrire(c, n, 256, 186, 340, 190, "#D81526", undefined, MAIN); });
/** Nom sur la boîte aux lettres, paillasson. */
export const texEtiquette = (l: string, fond: string, encre: string, ratio = 0.4, main = true): THREE.CanvasTexture =>
  texture(`co-eti|${l}|${fond}|${ratio}`, 640, Math.round(640 * ratio), (c) => { const h = Math.round(640 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 640, h); ecrire(c, l, 320, h / 2 + 6, 540, h * 0.7, encre, undefined, main ? MAIN : POLICE); });
/** Paroi du carton : fausse fenêtre et faux rideaux au feutre. */
export const texFausseFenetre = (): THREE.CanvasTexture =>
  texture("co-fen", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); c.strokeStyle = "#2A2030"; c.lineWidth = 16; c.lineJoin = "round"; c.fillStyle = "#A8DCF0"; rr(c, 60, 70, 392, 352, 12); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(256, 72); c.lineTo(252, 420); c.moveTo(62, 246); c.lineTo(450, 250); c.stroke(); c.fillStyle = "#FF7A6A"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 196, 74); c.lineTo(256 + s * 60, 76); c.quadraticCurveTo(256 + s * 170, 210, 256 + s * 196, 400); c.closePath(); c.fill(); c.lineWidth = 9; c.stroke(); }
    c.fillStyle = "#FFD23A"; ell(c, 330, 150, 30, 30);
  });
/** Quittance de loyer. */
export const texLoyer = (): THREE.CanvasTexture =>
  texture("co-loyer", 640, 820, (c) => {
    c.fillStyle = "#FFFDF2"; c.fillRect(0, 0, 640, 820); user(c, 640, 820, 5, 0.5); c.fillStyle = "#D81526"; c.fillRect(0, 0, 640, 190); ecrire(c, "LOYER", 320, 102, 540, 150, "#FFFFFF");
    ecrire(c, "30", 320, 380, 420, 280, "#22202A"); ecrire(c, "COMPLIMENTS", 320, 570, 540, 100, "#22202A"); c.save(); c.translate(330, 710); c.rotate(-0.09); c.strokeStyle = "#D81526"; c.lineWidth = 10; rr(c, -230, -56, 460, 112, 16); c.stroke(); ecrire(c, "EN RETARD", 0, 4, 400, 84, "#D81526"); c.restore();
  });
/** Rayures de store. */
export const texRayures = (a: string, b: string, n = 8): THREE.CanvasTexture => texture(`co-ray|${a}|${b}|${n}`, 512, 64, (c) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect((i * 512) / n, 0, 512 / n + 1, 64); } });
/** Papier peint du palier : grandes feuilles pâles. */
export const texPalier = (fond: string, c1: string, rep: [number, number]): THREE.CanvasTexture =>
  texture(`co-pal|${fond}|${c1}`, 256, 256, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 256, 256); c.fillStyle = c1; for (const [x, y, r] of [[64, 64, 0.5], [192, 192, 0.5], [192, 64, -0.5], [64, 192, -0.5]]) { ell(c, x, y, 17, 50, r); ell(c, x + 26 * Math.sign(r), y + 12, 11, 30, r * 2.4); ell(c, x - 24 * Math.sign(r), y + 14, 11, 30, -r * 1.4); } }, rep);
/** Rue vue par la vitrine : ciel, façades claires, un arbre (fond lointain). */
export const texRue = (): THREE.CanvasTexture =>
  texture("co-rue", 1024, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, "#7CC4F4"); g.addColorStop(1, "#E4F4FC"); c.fillStyle = g; c.fillRect(0, 0, 1024, 640); c.fillStyle = "#FFFFFF"; for (let i = 0; i < 26; i++) ell(c, 90 + 230 * Math.floor(i / 6.5) + 120 * al(i * 7), 60 + 50 * al(i * 11), 46, 24);
    ["#E8B08A", "#F0D49A", "#D8908A", "#A8C8B8", "#E8C8A8"].forEach((k, i) => { const x = i * 215 - 20, h = 250 + 60 * al(i * 3); c.fillStyle = k; c.fillRect(x, 520 - h, 212, h); c.fillStyle = "#A8604A"; c.beginPath(); c.moveTo(x - 8, 520 - h); c.lineTo(x + 106, 450 - h); c.lineTo(x + 220, 520 - h); c.fill(); for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { c.fillStyle = "#4A6A84"; c.fillRect(x + 26 + a * 60, 550 - h + b * 104, 36, 60); c.fillStyle = "#FFFFFF"; c.fillRect(x + 42 + a * 60, 550 - h + b * 104, 4, 60); } });
    c.fillStyle = "#C8C0B4"; c.fillRect(0, 512, 1024, 128); c.fillStyle = "#8E8C90"; c.fillRect(0, 560, 1024, 80);
    c.fillStyle = "#7A5236"; c.fillRect(746, 330, 20, 200); c.fillStyle = "#5EA84A"; for (let i = 0; i < 9; i++) ell(c, 756 + 90 * (al(i) - 0.5), 290 + 90 * (al(i * 3) - 0.5), 52, 46);
  });
/** Lina reflétée dans le crâne : portrait bombé, vitrine lumineuse derrière elle, bords fondus dans la peau. */
export const texCrane = (s: VisageSpec): THREE.CanvasTexture =>
  texture(`co-crane|${JSON.stringify(s)}`, 640, 640, (c) => {
    c.clearRect(0, 0, 640, 640);
    const g = c.createLinearGradient(0, 40, 0, 620); g.addColorStop(0, "#FFF6E2"); g.addColorStop(0.5, "#F6CFA8"); g.addColorStop(1, "#DE9A72"); c.fillStyle = g; c.fillRect(0, 0, 640, 640);
    // la vitrine, courbée par le bombé
    c.fillStyle = "#CFEBFA"; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(320 + q * 60, 96); c.quadraticCurveTo(320 + q * 190, 84, 320 + q * 260, 190); c.lineTo(320 + q * 286, 380); c.quadraticCurveTo(320 + q * 200, 330, 320 + q * 74, 330); c.closePath(); c.fill(); }
    // couettes, cheveux
    const p = "#2C1A14"; c.fillStyle = p; for (const q of [-1, 1]) { ell(c, 320 + q * 226, 330, 62, 92, q * -0.35); c.fillStyle = "#F0503E"; ell(c, 320 + q * 180, 286, 26, 32); c.fillStyle = p; }
    ell(c, 320, 292, 188, 196);
    // blouson jaune
    c.fillStyle = "#FFC41A"; c.beginPath(); c.moveTo(130, 640); c.quadraticCurveTo(170, 500, 320, 496); c.quadraticCurveTo(470, 500, 510, 640); c.fill(); c.fillStyle = "#F0503E"; c.beginPath(); c.moveTo(280, 500); c.lineTo(320, 580); c.lineTo(360, 500); c.fill();
    // le visage en bandes bombées
    const im = texVisage(s).image as CanvasImageSource & { width: number }, W = (im as { width: number }).width;
    for (let i = 0; i < 64; i++) { const a = -1 + i / 32, b = a + 1 / 32, y0 = 326 + Math.sin((a * PI) / 2) * 178, y1 = 326 + Math.sin((b * PI) / 2) * 178, l = 176 * Math.cos((a * PI) / 3.4) + 10; c.drawImage(im, 0, ((a + 1) / 2) * W, W, W / 64 + 1, 320 - l, y0, 2 * l, y1 - y0 + 1.5); }
    // frange
    c.fillStyle = p; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect?.(178 + i * 48, 128 - 16 * Math.sin((i / 5) * PI), 46, 78 + 14 * al(i), 14); c.fill(); }
    // teinte de peau, éclat, bords fondus
    c.globalAlpha = 0.16; c.fillStyle = "#F0B08A"; c.fillRect(0, 0, 640, 640); c.globalAlpha = 1;
    c.fillStyle = "rgba(255,255,255,0.75)"; ell(c, 190, 150, 54, 24, -0.6); ell(c, 262, 104, 16, 10, -0.4);
    c.globalCompositeOperation = "destination-in"; const m = c.createRadialGradient(320, 320, 200, 320, 320, 318); m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(0.62, "rgba(0,0,0,0.86)"); m.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = m; c.fillRect(0, 0, 640, 640); c.globalCompositeOperation = "source-over";
  });
