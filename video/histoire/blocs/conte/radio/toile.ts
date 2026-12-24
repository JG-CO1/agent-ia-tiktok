/** « La radio » (radio) — textures dessinées au canevas (aucune image externe, aucune marque) : l'atlas des bandes de papier, l'écran du téléphone, le cadran, étiquettes et enseignes. Texte toujours MESURÉ. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud, texPanneau } from "../atelier/toile";

/** Les bandes : une ligne d'atlas par texte ; `w` = part utile de la ligne (sur 2048 px), pour garder les lettres à leur vraie forme. */
export const LIGNES: ReadonlyArray<{ txt?: string; w: number }> = [
  { txt: "TU M'MANQUES", w: 1640 }, { txt: "JOYEUX ANNIV, LE P'TIT", w: 2020 }, { txt: "J'AI PAS OSÉ", w: 1480 }, { w: 1700 }, { w: 1500 }, { w: 1800 }, { txt: "• • •", w: 900 }, { w: 1024 },
];
export const RANG = { manque: 0, anniv: 1, ose: 2, g1: 3, g2: 4, g3: 5, points: 6, vide: 7 } as const;
export const LA = 2048, HA = 256;
/** Longueur du texte (u) pour une bande de hauteur `h`. */
export const longueur = (rang: number, h: number): number => (LIGNES[rang].w / HA) * h;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Écriture lointaine : des mots gribouillés, volontairement illisibles. */
function griffonne(c: Ctx, w: number, y: number, g: number): void {
  c.strokeStyle = "#000"; c.lineWidth = 17; c.lineCap = "round"; c.lineJoin = "round";
  let x = 60;
  for (let m = 0; x < w - 150 && m < 9; m++) {
    const lm = 130 + 190 * al(g + m * 3), n = Math.round(lm / 34);
    c.beginPath(); c.moveTo(x, y + 10);
    for (let i = 0; i < n; i++) { const xx = x + ((i + 0.5) * lm) / n, h = al(g + m * 7 + i) > 0.75 ? 74 : 38; c.quadraticCurveTo(xx - 8, y - h, xx + 6, y - 4); c.quadraticCurveTo(xx + 14, y + 38, x + ((i + 1) * lm) / n, y + 6); }
    c.stroke(); x += lm + 62;
  }
}
/** Atlas des bandes : encre noire sur blanc (la couleur du papier et de l'encre est donnée par le shader). */
export const texBandes = (): THREE.CanvasTexture => texture("rad-bandes", LA, HA * 8, (c) => {
  c.fillStyle = "#FFF"; c.fillRect(0, 0, LA, HA * 8);
  LIGNES.forEach((l, i) => { const y = HA * (i + 0.5); if (l.txt === "• • •") { c.fillStyle = "#000"; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(l.w / 2 + (k - 1) * 230, y, 58, 0, 7); c.fill(); } } else if (l.txt) ecrire(c, l.txt, l.w / 2, y + 6, l.w - 90, 214, "#000"); else if (i !== RANG.vide) griffonne(c, l.w, y, i * 17); });
});
/** Une bande entière en image (croquis seulement). */
export const texBande = (rang: number): THREE.CanvasTexture => texture(`rad-bande-${rang}`, 1024, 128, (c) => { c.fillStyle = "#FFE9B0"; c.fillRect(0, 0, 1024, 128); if (LIGNES[rang].txt) ecrire(c, LIGNES[rang].txt!, 512, 66, 960, 100, "#2A1420"); });

export const MESSAGE = "TU M'MANQUES";
/** Écran de la conversation. `n` = lettres tapées ; `eff` = touche effacer enfoncée. Ratio 1 : 2,1. */
export const texTel = (n: number, eff: boolean, curseur: boolean): THREE.CanvasTexture => texture(`rad-tel-${n}-${eff ? 1 : 0}-${curseur ? 1 : 0}`, 768, 1612, (c) => {
  const W = 768, g = c.createLinearGradient(0, 0, 0, 1612); g.addColorStop(0, "#1B2350"); g.addColorStop(1, "#2A3270"); c.fillStyle = g; c.fillRect(0, 0, W, 1612);
  c.fillStyle = "#2F3A80"; c.fillRect(0, 0, W, 236);
  ecrire(c, "3:00", 104, 44, 160, 40, "#C8D0FF"); c.fillStyle = "#C8D0FF"; rr(c, 640, 26, 76, 34, 8); c.fill();
  c.fillStyle = "#F2B04A"; c.beginPath(); c.arc(130, 152, 58, 0, 7); c.fill(); ecrire(c, "K", 130, 156, 90, 74, "#2A1A10"); ecrire(c, "KARIM", 370, 152, 330, 84, "#FFFFFF");
  // la conversation est vide depuis longtemps
  c.strokeStyle = "rgba(200,210,255,0.18)"; c.lineWidth = 5; for (const y of [330, 420]) { c.setLineDash([22, 18]); rr(c, y === 330 ? 60 : 330, y, 380, 64, 30); c.stroke(); } c.setLineDash([]);
  // la zone de saisie
  c.fillStyle = "#FFFFFF"; rr(c, 36, 640, W - 72, 190, 60); c.fill();
  const s = MESSAGE.slice(0, n); let px = 96;
  c.font = `900 96px ${POLICE}`; let l = 96; while (c.measureText(MESSAGE).width > 540 && l > 20) c.font = `900 ${--l}px ${POLICE}`;
  c.fillStyle = "#1A2050"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(s, px, 740); px += c.measureText(s).width + 8;
  if (curseur) { c.fillStyle = "#FF6A3A"; c.fillRect(px, 690, 9, 96); }
  c.fillStyle = n ? "#3A8CFF" : "#A8B0D0"; c.beginPath(); c.arc(W - 118, 735, 58, 0, 7); c.fill(); c.fillStyle = "#FFF"; c.beginPath(); c.moveTo(W - 142, 705); c.lineTo(W - 84, 735); c.lineTo(W - 142, 765); c.closePath(); c.fill();
  // le clavier
  c.fillStyle = "#1A2048"; c.fillRect(0, 890, W, 722);
  const R = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN'"];
  R.forEach((r, j) => { const n0 = r.length, lt = 66, x0 = j === 2 ? 104 : (W - n0 * 72) / 2; [...r].forEach((q, i) => { c.fillStyle = "#4A5598"; rr(c, x0 + i * 72 + 3, 925 + j * 148, lt, 122, 14); c.fill(); ecrire(c, q, x0 + i * 72 + 36, 988 + j * 148, 60, 58, "#FFFFFF"); }); });
  c.fillStyle = eff ? "#FF5A3A" : "#7480C8"; rr(c, W - 142, 925 + 296, 130, 122, 16); c.fill();
  c.strokeStyle = "#FFF"; c.lineWidth = 9; c.beginPath(); c.moveTo(W - 124, 1282); c.lineTo(W - 96, 1250); c.lineTo(W - 34, 1250); c.lineTo(W - 34, 1314); c.lineTo(W - 96, 1314); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(W - 82, 1266); c.lineTo(W - 52, 1298); c.moveTo(W - 52, 1266); c.lineTo(W - 82, 1298); c.stroke();
  c.fillStyle = "#4A5598"; rr(c, 180, 1370, 408, 116, 16); c.fill();
});
/** Cadran orange de la radio : graduations et chiffres de fréquence. */
export const texCadran = (): THREE.CanvasTexture => texture("rad-cadran", 512, 256, (c) => {
  const g = c.createRadialGradient(256, 150, 20, 256, 130, 330); g.addColorStop(0, "#FFD27A"); g.addColorStop(0.6, "#FF9A2E"); g.addColorStop(1, "#D8641A"); c.fillStyle = g; c.fillRect(0, 0, 512, 256);
  c.strokeStyle = "#5A2208"; for (let i = 0; i <= 24; i++) { const x = 30 + i * 18.8, h = i % 6 ? 24 : 46; c.lineWidth = i % 6 ? 4 : 7; c.beginPath(); c.moveTo(x, 26); c.lineTo(x, 26 + h); c.stroke(); }
  ["88", "94", "100", "106"].forEach((s, i) => ecrire(c, s, 62 + i * 122, 104, 90, 46, "#5A2208"));
});
/** Étiquette de boîte écrite à la main. */
export const texEtiquette = (txt: string): THREE.CanvasTexture => texture(`rad-et-${txt}`, 512, 256, (c) => { c.fillStyle = "#FFF6DC"; c.fillRect(0, 0, 512, 256); user(c, 512, 256, 5, 0.5); c.strokeStyle = "#B8402E"; c.lineWidth = 12; c.strokeRect(20, 20, 472, 216); ecrire(c, txt, 256, 134, 420, 150, "#24305E", undefined, MAIN); });
/** Enseigne : lettres claires sur fond sombre, bord doré. */
export const texEnseigne = (txt: string, fond: string, encre: string, ratio = 0.3): THREE.CanvasTexture => { const h = Math.round(1024 * ratio); return texture(`rad-ens-${txt}-${fond}`, 1024, h, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = encre; c.lineWidth = 14; rr(c, 16, 16, 992, h - 32, 26); c.stroke(); ecrire(c, txt, 512, h / 2 + 6, 900, h * 0.6, encre); }); };
export const texReveil = (): THREE.CanvasTexture => texture("rad-reveil", 512, 220, (c) => { c.fillStyle = "#1A0C0C"; c.fillRect(0, 0, 512, 220); ecrire(c, "3:00", 256, 118, 430, 190, "#FF5A3A"); });
/** Boule de verre du souvenir : un cercle clair au bord, vide au milieu. */
export const texBoule = (): THREE.CanvasTexture => texture("rad-boule", 1024, 1024, (c) => {
  const g = c.createRadialGradient(512, 512, 380, 512, 512, 506); g.addColorStop(0, "rgba(160,200,255,0)"); g.addColorStop(0.72, "rgba(160,200,255,0.10)"); g.addColorStop(0.95, "rgba(210,230,255,0.55)"); g.addColorStop(1, "rgba(210,230,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(512, 512, 508, 0, 7); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineCap = "round"; c.lineWidth = 20; c.beginPath(); c.arc(512, 512, 440, 3.6, 4.3); c.stroke(); c.lineWidth = 12; c.beginPath(); c.arc(512, 512, 440, 4.42, 4.56); c.stroke();
});
/** Onde de lumière qui part du pylône : un anneau doux. */
export const texOnde = (): THREE.CanvasTexture => texture("rad-onde", 1024, 1024, (c) => { const g = c.createRadialGradient(512, 512, 300, 512, 512, 510); g.addColorStop(0, "rgba(255,190,90,0)"); g.addColorStop(0.72, "rgba(255,196,104,0.35)"); g.addColorStop(0.9, "rgba(255,232,180,1)"); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(512, 512, 510, 0, 7); c.fill(); });
