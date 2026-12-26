/** « Règle n°36 » (regle-laisse) — les images dessinées : panneau de la règle, celui de demain, bulles, enseignes, le bouton. Aucune marque. */
import type { CanvasTexture } from "three";
import { ecrire, rr, texture, type Ctx } from "../atelier/toile";
import { PI } from "../fleurs/poses";

const NUIT = "#1B2440", ROUGE = "#D3222F", CREME = "#FFF8E6";
const plaque = (c: Ctx, w: number, h: number, titre: string) => { c.fillStyle = CREME; c.fillRect(0, 0, w, h); c.strokeStyle = NUIT; c.lineWidth = 18; rr(c, 16, 16, w - 32, h - 32, 40); c.stroke(); c.fillStyle = NUIT; rr(c, 16, 16, w - 32, 204, 40); c.fill(); c.fillRect(16, 120, w - 32, 100); ecrire(c, titre, w / 2, 122, w * 0.88, 128, "#FFFFFF"); };
export const texRegle = (): CanvasTexture => texture("la-regle36", 768, 900, (c) => {
  plaque(c, 768, 900, "RÈGLE N°36"); const x = 384, y = 478, r = 212; c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill();
  c.fillStyle = "#DDEBFA"; c.strokeStyle = NUIT; c.lineWidth = 12; c.lineJoin = "round"; c.beginPath(); c.moveTo(x - 90, y + 66); c.lineTo(x - 112, y + 136); c.lineTo(x - 14, y + 70); c.closePath(); c.fill(); c.stroke(); rr(c, x - 164, y - 86, 328, 160, 58); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 84, y + 60); c.lineTo(x - 26, y + 60); c.lineWidth = 26; c.strokeStyle = "#DDEBFA"; c.stroke(); ecrire(c, "LAISSE…", x, y - 4, 286, 92, NUIT);
  c.strokeStyle = ROUGE; c.lineWidth = 42; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.stroke(); c.lineCap = "round"; c.lineWidth = 26; c.beginPath(); c.moveTo(x - r * 0.68, y - r * 0.68); c.lineTo(x + r * 0.68, y + r * 0.68); c.stroke();
  ecrire(c, "DEMANDE-LUI", 384, 792, 660, 116, NUIT);
});
export const texDemain = (): CanvasTexture => texture("la-regle37", 768, 900, (c) => { plaque(c, 768, 900, "RÈGLE N°37"); ecrire(c, "?", 384, 500, 500, 430, ROUGE); ecrire(c, "DEMAIN", 384, 792, 640, 120, NUIT); });
export const texBulle = (txt: string, fond: string, encre: string): CanvasTexture => texture(`la-bulle|${txt}|${fond}|${encre}`, 800, 388, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 800, 388); ecrire(c, txt, 400, 200, 700, 210, encre); });
export const texEnseigne = (l: string, fond: string, encre: string, ratio = 0.2): CanvasTexture => texture(`la-ens|${l}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => { const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = encre; c.lineWidth = 8; rr(c, 12, 12, 1000, h - 24, 18); c.stroke(); ecrire(c, l, 512, h / 2 + 4, 930, h * 0.66, encre); });
export const texBouton = (): CanvasTexture => texture("la-bouton", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.strokeStyle = "#FFFFFF"; c.lineWidth = 16; c.beginPath(); c.arc(256, 256, 226, 0, 2 * PI); c.stroke(); ecrire(c, "T'ES DE", 256, 200, 350, 120, "#FFFFFF"); ecrire(c, "LA VILLE", 256, 318, 400, 116, "#FFFFFF"); });
