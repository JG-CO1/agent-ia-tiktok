/** Lieu « bako » : les panneaux d'histoire et les marques gravées (canevas, aucune image externe, aucune marque). */
import type { CanvasTexture } from "three";
import { MAIN, POLICE, ecrire, rr, texture, user } from "../../toile";

/** Le panneau de l'étage, en bois peint, un peu fendu. Hauteur / largeur = 0,5. */
export const RATIO_ETAGE = 0.5;
export const texEtage = (): CanvasTexture => texture("n99-bako-etage", 1024, 512, (c) => {
  c.fillStyle = "#F2ECDC"; c.fillRect(0, 0, 1024, 512); user(c, 1024, 512, 91);
  c.strokeStyle = "#24406E"; c.lineWidth = 20; rr(c, 22, 22, 980, 468, 26); c.stroke();
  c.fillStyle = "#24406E"; rr(c, 22, 22, 980, 176, 26); c.fill();
  ecrire(c, "1er ÉTAGE", 512, 116, 800, 138, "#F2ECDC");
  ecrire(c, "FRAPPEZ FORT", 512, 342, 880, 190, "#1E2A44");
  c.strokeStyle = "rgba(50,44,40,0.55)"; c.lineWidth = 6; c.beginPath(); c.moveTo(886, 512); c.lineTo(866, 452); c.lineTo(902, 418); c.lineTo(880, 380); c.stroke();
});
/** L'ardoise du gardien, écrite à la main : « CHUTES : 0 ». Hauteur / largeur = 0,72. */
export const RATIO_ARDOISE = 0.72;
export const texArdoise = (): CanvasTexture => texture("n99-bako-ardoise", 768, 553, (c) => {
  c.fillStyle = "#3C4A5C"; c.fillRect(0, 0, 768, 553); user(c, 768, 553, 17, 0.6);
  c.strokeStyle = "#A87E52"; c.lineWidth = 34; c.strokeRect(12, 12, 744, 529);
  ecrire(c, "BAKO, GARDIEN", 384, 132, 620, 96, "#F4F1E6", undefined, MAIN);
  c.strokeStyle = "rgba(244,241,230,0.8)"; c.lineWidth = 7; c.beginPath(); c.moveTo(90, 206); c.lineTo(676, 198); c.stroke();
  ecrire(c, "CHUTES : 0", 384, 340, 620, 168, "#F4F1E6", undefined, MAIN);
  ecrire(c, "(jamais tombé)", 384, 474, 480, 62, "#BFD3EC", undefined, MAIN);
});
/** La boîte de pansements géante. */
export const texPansements = (): CanvasTexture => texture("n99-bako-pansements", 512, 256, (c) => {
  c.fillStyle = "#E9F1F6"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#4E8AA8"; c.fillRect(0, 0, 512, 60);
  ecrire(c, "PANSEMENTS", 256, 122, 450, 92, "#27506A", undefined, POLICE); ecrire(c, "très grands", 256, 204, 260, 50, "#27506A", undefined, MAIN);
});
/** Les batailles gagnées, comptées au couteau dans la pierre : des bâtons par cinq. Fond transparent. */
export const texBatons = (): CanvasTexture => texture("n99-bako-batons", 768, 384, (c) => {
  c.clearRect(0, 0, 768, 384); c.lineCap = "round";
  for (let r = 0; r < 4; r++) for (let g = 0; g < 7; g++) {
    const x = 40 + g * 102, y = 22 + r * 92, h = 62, j = (i: number) => 5 * Math.sin(i * 12.9 + r * 7 + g * 3);
    for (const [dec, q] of [[3, "rgba(240,246,255,0.5)"], [0, "rgba(52,62,86,0.85)"]] as const) {
      c.strokeStyle = q; c.lineWidth = 8;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 18 + j(i) + dec, y + dec); c.lineTo(x + i * 18 + dec, y + h + j(i + 2) + dec); c.stroke(); }
      if (r < 3 || g < 4) { c.beginPath(); c.moveTo(x - 12 + dec, y + h * 0.78 + dec); c.lineTo(x + 66 + dec, y + h * 0.2 + dec); c.stroke(); }
    }
  }
});
