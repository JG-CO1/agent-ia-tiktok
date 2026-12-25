/** Lieu « rue » : textures (canevas) : enseignes, panneaux d'histoire, craie, étiquette de la petite bille. Aucune marque, français relu. */
import type { CanvasTexture } from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const SERIF = `Georgia, "DejaVu Serif", "Liberation Serif", serif`;
const planche = (c: Ctx, w: number, h: number, fond: string, bord: string, g = 3, vieux = 0.8): void => { c.fillStyle = fond; c.fillRect(0, 0, w, h); user(c, w, h, g, vieux); c.strokeStyle = bord; c.lineWidth = Math.max(6, h * 0.028); rr(c, h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1, h * 0.09); c.stroke(); };
/** Enseigne simple d'une ligne : hauteur / largeur = `ratio`. */
export const texEnseigne = (s: string, fond: string, encre: string, ratio = 0.2, police = SERIF): CanvasTexture => { const w = 1024, h = Math.round(w * ratio); return texture(`n99r-ens|${s}|${fond}|${encre}|${ratio}`, w, h, (c) => { planche(c, w, h, fond, encre, s.length, 0.5); ecrire(c, s, w / 2, h * 0.54, w * 0.86, h * 0.62, encre, undefined, police); }); };
/** « BOULANGERIE DEPUIS… » : la date a été oubliée, il reste la trace plus claire des chiffres. */
export const RATIO_BOUL = 0.25;
export const texBoulangerie = (): CanvasTexture => texture("n99r-boul", 1280, 320, (c) => {
  planche(c, 1280, 320, "#E9DCC0", "#5A4632", 5, 0.7); ecrire(c, "BOULANGERIE", 640, 120, 1100, 168, "#4A3826", undefined, SERIF);
  ecrire(c, "DEPUIS…", 440, 246, 420, 92, "#4A3826", undefined, SERIF); // la suite, on ne sait plus : quatre emplacements vides, frottés
  for (let i = 0; i < 4; i++) { c.fillStyle = "rgba(255,250,236,0.75)"; rr(c, 700 + i * 92, 206, 72, 82, 10); c.fill(); c.strokeStyle = "rgba(90,70,50,0.28)"; c.lineWidth = 3; c.setLineDash([9, 8]); c.stroke(); c.setLineDash([]); }
});
/** Les règles de la ville, en émail : lignes centrées ; hauteur / largeur = `ratio`. */
export const texRegle = (lignes: string[], ratio: number, fond = "#24406E", encre = "#F6F2E6"): CanvasTexture => { const w = 900, h = Math.round(w * ratio); return texture(`n99r-regle|${lignes.join("|")}|${ratio}|${fond}`, w, h, (c) => { planche(c, w, h, fond, encre, 9, 0.4); const dy = (h * 0.84) / lignes.length; lignes.forEach((l, i) => ecrire(c, l, w / 2, h * 0.08 + dy * (i + 0.54), w * 0.84, dy * 0.82, encre)); }); };
/** Le mot scotché près de la porte de la voisine : le prénom manque. */
export const texPenseBete = (): CanvasTexture => texture("n99r-pense", 520, 400, (c) => { c.fillStyle = "#FBF6E4"; c.fillRect(0, 0, 520, 400); c.strokeStyle = "rgba(90,130,180,0.35)"; c.lineWidth = 3; for (let y = 84; y < 400; y += 62) { c.beginPath(); c.moveTo(20, y); c.lineTo(500, y); c.stroke(); } ecrire(c, "MON FILS", 260, 82, 420, 84, "#3A4A6A", undefined, MAIN); ecrire(c, "S'APPELLE", 260, 184, 440, 84, "#3A4A6A", undefined, MAIN); ecrire(c, ". . . . . . . .", 260, 294, 400, 84, "#7A86A0", undefined, MAIN); });
/** Trait de craie : un gros 0, une marelle, un rond (fond transparent). */
const craie = (c: Ctx, l: number, coul = "rgba(250,250,246,0.95)"): void => { c.strokeStyle = coul; c.lineWidth = l; c.lineCap = "round"; c.lineJoin = "round"; };
export const texZeroCraie = (efface = 0): CanvasTexture => { const q = Math.round(Math.min(1, Math.max(0, efface)) * 10) / 10; return texture(`n99r-zero|${q}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); craie(c, 26, `rgba(250,250,246,${0.96 - 0.8 * q})`); c.beginPath(); c.ellipse(128, 128, 66, 92, 0.05, 0.12, 6.35); c.stroke(); craie(c, 9, `rgba(255,255,255,${0.6 - 0.5 * q})`); c.beginPath(); c.ellipse(134, 126, 80, 104, 0.02, 0.6, 5.7); c.stroke(); if (q > 0) for (let i = 0; i < 12 * q; i++) { c.fillStyle = "rgba(240,240,236,0.18)"; c.fillRect(30 + ((i * 53) % 150), 40 + ((i * 37) % 160), 90, 18); } }); };
export const texRondCraie = (): CanvasTexture => texture("n99r-rond", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); craie(c, 20); c.beginPath(); c.ellipse(256, 256, 176, 232, 0, 0, 7); c.stroke(); craie(c, 7, "rgba(255,255,255,0.55)"); c.beginPath(); c.ellipse(250, 260, 190, 240, 0.03, 0.4, 6.0); c.stroke(); });
export const texMarelle = (): CanvasTexture => texture("n99r-marelle", 256, 768, (c) => {
  c.clearRect(0, 0, 256, 768); craie(c, 8); const cs = (x: number, y: number, n: string) => { c.strokeRect(x, y, 84, 84); ecrire(c, n, x + 42, y + 45, 60, 56, "rgba(250,250,246,0.9)", undefined, MAIN); };
  cs(86, 666, "1"); cs(86, 582, "2"); cs(86, 498, "3"); cs(44, 414, "4"); cs(128, 414, "5"); cs(86, 330, "6"); cs(44, 246, "7"); cs(128, 246, "8"); c.beginPath(); c.arc(128, 160, 84, PI2 / 2, 0); c.lineTo(212, 246); c.lineTo(44, 246); c.closePath(); c.stroke(); ecrire(c, "CIEL", 128, 190, 130, 48, "rgba(250,250,246,0.9)", undefined, MAIN);
});
const PI2 = Math.PI * 2;
/** Étiquette de la petite bille qu'il nous tend : ficelle, œillet, « SAUVEGARDE ». */
export const RATIO_ETIQ = 0.36;
export const texSauvegarde = (): CanvasTexture => texture("n99r-sauv", 900, 324, (c) => { c.clearRect(0, 0, 900, 324); c.fillStyle = "#FFF8E6"; c.beginPath(); c.moveTo(96, 14); c.lineTo(880, 14); c.lineTo(880, 310); c.lineTo(96, 310); c.lineTo(14, 162); c.closePath(); c.fill(); c.strokeStyle = "#2A3A5A"; c.lineWidth = 12; c.stroke(); c.fillStyle = "#2A3A5A"; c.beginPath(); c.arc(84, 162, 20, 0, 7); c.fill(); ecrire(c, "SAUVEGARDE", 496, 170, 720, 150, "#1E2A48", undefined, POLICE); });
/** Cadran de l'horloge de l'école. */
export const texHorloge = (): CanvasTexture => texture("n99r-horloge", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#FBF8EE"; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = "#2E3A50"; c.lineWidth = 12; c.stroke(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.lineWidth = i % 3 ? 5 : 10; c.beginPath(); c.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); c.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); c.stroke(); } c.lineCap = "round"; c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(4.45) * 56, 128 - Math.cos(4.45) * 56); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(3.14) * 82, 128 - Math.cos(3.14) * 82); c.stroke(); });
