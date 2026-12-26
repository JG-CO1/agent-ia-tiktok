/** « Petit rugissement ? » (humour-lionceau) — textures dessinées (canevas, aucune image externe). */
import type * as THREE from "three";
import { ecrire, rr, texture } from "../atelier/toile";
export { texHalo } from "../atelier/toile";
export { texOnde } from "../tasmange/toile";
const plaque = (cle: string, l: number, h: number, txt: string, fond: string, encre: string, px: number, bord = encre): THREE.CanvasTexture => texture(cle, l, h, (c) => { c.fillStyle = fond; c.fillRect(0, 0, l, h); c.strokeStyle = bord; c.lineWidth = Math.max(5, h * 0.05); rr(c, h * 0.07, h * 0.07, l - h * 0.14, h - h * 0.14, h * 0.16); c.stroke(); ecrire(c, txt, l / 2, h * 0.53, l * 0.86, px, encre); });
export const texBadge = () => plaque("li-badge", 384, 160, "GASTON", "#FFF6D8", "#5A6428", 84);
export const texPhoto = () => plaque("li-photo", 1024, 220, "PHOTO DE CLASSE", "#FFF4D8", "#C8483A", 116);
export const texArdoise = () => plaque("li-ardoise", 512, 300, "CM2 B", "#2E5A4A", "#FFFFFF", 150, "#C89A5E");
export const texDemain = () => plaque("li-demain", 384, 480, "DEMAIN", "#FFFDF4", "#D8483A", 88);
/** Papier peint de la chambre : petites étoiles. */
export const texEtoiles = (): THREE.CanvasTexture => texture("li-etoiles", 512, 512, (c) => { c.fillStyle = "#5F7FC0"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#86A4DE"; for (let i = 0; i < 16; i++) { const x = (i % 4) * 128 + (Math.floor(i / 4) % 2 ? 96 : 32), y = Math.floor(i / 4) * 128 + 64; c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, r = k % 2 ? 9 : 22; c[k ? "lineTo" : "moveTo"](x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); c.fill(); } });
/** Écran du téléphone qui sonne. */
export const texTel = (): THREE.CanvasTexture => texture("li-tel", 256, 448, (c) => { c.fillStyle = "#123A5A"; c.fillRect(0, 0, 256, 448); c.fillStyle = "#6AE07A"; c.beginPath(); c.arc(128, 330, 46, 0, 7); c.fill(); ecrire(c, "MAMAN", 128, 130, 220, 62, "#FFFFFF"); });
