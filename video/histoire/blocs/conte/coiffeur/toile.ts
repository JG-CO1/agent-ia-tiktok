/** « Mon grand-père va chez le coiffeur tous les jours » (coiffeur-papi) — textes et images dessinés au canevas (aucune image externe, aucune marque). */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texPanneau, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;
/** Une paire de ciseaux dessinée, centrée, rayon r. */
function ciseau(c: Ctx, x: number, y: number, r: number, coul: string): void {
  c.save(); c.translate(x, y); c.strokeStyle = coul; c.fillStyle = coul; c.lineWidth = r * 0.16; c.lineCap = "round";
  for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.42); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.lineTo(s * r * 0.16, -r * 0.1); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, r * 0.4); c.stroke(); c.beginPath(); c.arc(0, r * 0.66, r * 0.25, 0, 2 * PI); c.stroke(); c.restore(); }
  c.restore();
}
/** L'enseigne du salon. */
export const texEnseigne = (): THREE.CanvasTexture => texture("co-enseigne", 1536, 400, (c) => {
  c.fillStyle = "#B81E3C"; c.fillRect(0, 0, 1536, 400); c.strokeStyle = "#F6D27A"; c.lineWidth = 18; rr(c, 24, 24, 1488, 352, 44); c.stroke(); c.lineWidth = 5; rr(c, 48, 48, 1440, 304, 34); c.stroke();
  ecrire(c, "CHEZ MIREILLE", 768, 212, 1060, 210, "#FFF6DE", ["#7A0E24", 14]); ciseau(c, 148, 200, 96, "#F6D27A"); ciseau(c, 1388, 200, 96, "#F6D27A");
});
/** Le tarif du salon. */
export const texTarif = (): THREE.CanvasTexture => texture("co-tarif", 768, 960, (c) => {
  c.fillStyle = "#24433E"; c.fillRect(0, 0, 768, 960); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.012 + 0.025 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 768, al(i * 5) * 960, 40 + 80 * al(i * 7), 10 + 16 * al(i), al(i) * 3, 0, 2 * PI); c.fill(); }
  c.strokeStyle = "#D8A65A"; c.lineWidth = 26; c.strokeRect(13, 13, 742, 934); ecrire(c, "TARIFS", 384, 140, 600, 170, "#FFD85A", undefined, MAIN);
  c.strokeStyle = "#FFD85A"; c.lineWidth = 9; c.beginPath(); c.moveTo(150, 240); c.quadraticCurveTo(384, 218, 620, 246); c.stroke();
  ecrire(c, "LA COUPE", 384, 340, 600, 130, "#FFFFFF", undefined, MAIN); ecrire(c, "1 sourire", 384, 465, 600, 135, "#FF9AB8", undefined, MAIN); ecrire(c, "LE BRUSHING", 384, 640, 640, 130, "#FFFFFF", undefined, MAIN); ecrire(c, "1 histoire", 384, 770, 600, 135, "#FF9AB8", undefined, MAIN);
});
/** Une feuille du calendrier. */
export const texJour = (jour: string): THREE.CanvasTexture => texture(`co-jour|${jour}`, 768, 860, (c) => {
  c.fillStyle = "#FBF6EA"; c.fillRect(0, 0, 768, 860); user(c, 768, 860, jour.length * 3, 0.25); c.fillStyle = jour === "SAMEDI" ? "#D8263C" : "#2E5E8A"; c.fillRect(0, 0, 768, 200); for (const x of [190, 578]) { c.fillStyle = "#20242C"; c.beginPath(); c.arc(x, 62, 24, 0, 2 * PI); c.fill(); }
  ecrire(c, jour, 384, 480, 690, 250, jour === "SAMEDI" ? "#D8263C" : "#22262E"); c.strokeStyle = "#D8CFB8"; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(110, 660 + i * 58); c.lineTo(658, 660 + i * 58); c.stroke(); }
});
/** Toile cirée à cerises. */
export const texCerises = (): THREE.CanvasTexture => texture("co-cerises", 768, 768, (c) => {
  c.fillStyle = "#FFF4DE"; c.fillRect(0, 0, 768, 768); c.strokeStyle = "#F2C8B0"; c.lineWidth = 6; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 96, 0); c.lineTo(i * 96, 768); c.moveTo(0, i * 96); c.lineTo(768, i * 96); c.stroke(); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 96 + i * 192 + (j % 2) * 40 - 20, y = 100 + j * 192; c.strokeStyle = "#4E8E3E"; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 26, y + 30); c.quadraticCurveTo(x - 10, y - 20, x + 10, y - 46); c.moveTo(x + 32, y + 34); c.quadraticCurveTo(x + 26, y - 14, x + 10, y - 46); c.stroke(); c.fillStyle = "#5AA84A"; c.beginPath(); c.ellipse(x + 34, y - 46, 28, 12, 0.3, 0, 2 * PI); c.fill(); for (const [a, b] of [[-28, 42], [32, 46]]) { c.fillStyle = "#D8203A"; c.beginPath(); c.arc(x + a, y + b, 27, 0, 2 * PI); c.fill(); c.fillStyle = "#FF8A9A"; c.beginPath(); c.arc(x + a - 9, y + b - 10, 7, 0, 2 * PI); c.fill(); } }
});
/** Papier peint : losanges, pois ou fleurs. */
export const texPapier = (fond: string, motif: string, genre: "losange" | "pois" | "fleur" = "losange"): THREE.CanvasTexture => texture(`co-pap|${fond}|${motif}|${genre}`, 768, 768, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768); c.fillStyle = motif;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = 48 + i * 96 + (j % 2) * 48, y = 48 + j * 96; if (genre === "pois") { c.beginPath(); c.arc(x, y, 14, 0, 2 * PI); c.fill(); } else if (genre === "fleur") for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 13 * Math.cos(k * 1.256), y + 13 * Math.sin(k * 1.256), 9, 0, 2 * PI); c.fill(); } else { c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x + 15, y); c.lineTo(x, y + 26); c.lineTo(x - 15, y); c.fill(); } }
});
/** Miroir rond : la grande vitrine s'y reflète, et des éclats en biais ; fond transparent autour. */
export const texMiroir = (n: number): THREE.CanvasTexture => texture(`co-miroir|${n}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.save(); c.beginPath(); c.arc(256, 256, 252, 0, 2 * PI); c.clip();
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#8FB9C6"); g.addColorStop(0.55, "#B5D3D6"); g.addColorStop(1, "#7E9CA6"); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  const x = 90 + (n * 67) % 150; c.fillStyle = "#D8EAF0"; c.fillRect(x, 120, 230, 190); c.fillStyle = "#E8C890"; c.fillRect(x + 14, 220, 90, 78); c.fillStyle = "#C87A5A"; c.fillRect(x + 118, 200, 96, 98); c.fillStyle = "#4E8E5A"; c.fillRect(x + 90, 190, 34, 108); c.strokeStyle = "#5A7A80"; c.lineWidth = 9; c.strokeRect(x, 120, 230, 190); c.beginPath(); c.moveTo(x + 115, 120); c.lineTo(x + 115, 310); c.stroke();
  c.fillStyle = "#6E8C92"; c.fillRect(0, 380, 512, 140); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#D8DED8" : "#4E6E74"; c.fillRect(i * 48 - 20, 390, 48, 40); c.fillStyle = i % 2 ? "#4E6E74" : "#D8DED8"; c.fillRect(i * 56 - 60, 430, 56, 60); }
  c.fillStyle = "rgba(255,255,255,0.28)"; for (const [a, w] of [[90, 56], [180, 22]]) { c.beginPath(); c.moveTo(a, 0); c.lineTo(a + w, 0); c.lineTo(a + w - 220, 512); c.lineTo(a - 220, 512); c.fill(); } c.restore();
});
/** Rond de buée sur la vitre. */
export const texBuee = (): THREE.CanvasTexture => texture("co-buee", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, "rgba(240,250,252,0.35)"); g.addColorStop(0.62, "rgba(240,250,252,0.85)"); g.addColorStop(1, "rgba(240,250,252,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
/** Une vitre propre : presque rien, trois reflets en biais. */
/** `n` : 0 = la vitrine vue du salon, 1 = vue de la rue ; les reflets évitent les visages. */
export const texVitre = (n = 0): THREE.CanvasTexture => texture(`co-vitre-${n}`, 512, 304, (c) => { c.clearRect(0, 0, 512, 304); c.fillStyle = "rgba(200,232,244,0.10)"; c.fillRect(0, 0, 512, 304); for (const [x, l, a] of (n ? [[22, 40, 0.28], [76, 14, 0.2], [456, 40, 0.26]] : [[288, 46, 0.3], [350, 16, 0.22], [452, 50, 0.24]])) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.moveTo(x + 90, 0); c.lineTo(x + 90 + l, 0); c.lineTo(x - 60 + l, 304); c.lineTo(x - 60, 304); c.fill(); } });
export const texPetit = (lignes: string[], fond: string, encre: string, ratio = 0.5): THREE.CanvasTexture => texPanneau({ lignes, fond, encre, bord: encre, ratio, neuf: true });
/** La ville la nuit, par la fenêtre de la cuisine. */
export const texNuit = (): THREE.CanvasTexture => texture("co-nuit", 640, 640, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#101A48"); g.addColorStop(0.65, "#34489A"); g.addColorStop(1, "#6A74BC"); c.fillStyle = g; c.fillRect(0, 0, 640, 640); c.fillStyle = "#FFF4D0"; c.beginPath(); c.arc(180, 150, 54, 0, 2 * PI); c.fill();
  for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * al(i)})`; c.fillRect(al(i * 3) * 640, al(i * 5) * 330, 3, 3); } for (let i = 0; i < 8; i++) { const x = i * 84 - 12, h = 170 + 150 * al(i * 7); c.fillStyle = i % 2 ? "#18204A" : "#202A5A"; c.fillRect(x, 640 - h, 88, h); for (let k = 0; k < 18; k++) if (al(i * 31 + k) > 0.6) { c.fillStyle = "#FFCF6A"; c.fillRect(x + 12 + (k % 3) * 24, 640 - h + 22 + Math.floor(k / 3) * 34, 13, 18); } }
});
type Bonh = { x: number; y: number; e: number; bg: [number, number]; bd: [number, number]; jg: [number, number]; jd: [number, number]; cheveux?: boolean; robe?: boolean; pen?: number };
/** Silhouette : tête, cheveux, nœud papillon, membres (décalages du bout des mains et des pieds). */
function silhouette(c: Ctx, b: Bonh, coul: string): void {
  c.save(); c.translate(b.x, b.y); c.rotate(b.pen ?? 0); c.scale(b.e, b.e); c.strokeStyle = coul; c.fillStyle = coul; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 20;
  rr(c, -24, -60, 48, 84, 12); c.fill(); rr(c, -23, -112, 46, 46, 10); c.fill(); for (const [q, x, y] of [[b.bg, 20, -48], [b.bd, -20, -48], [b.jg, 12, 20], [b.jd, -12, 20]] as Array<[[number, number], number, number]>) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + q[0], y + q[1]); c.stroke(); }
  if (b.robe) { c.beginPath(); c.moveTo(-20, -10); c.lineTo(20, -10); c.lineTo(58, 74); c.lineTo(-58, 74); c.fill(); } if (b.cheveux) { rr(c, -28, -122, 56, 22, 9); c.fill(); } c.restore();
}
/** Les cinq souvenirs cachés dans les mèches : le projecteur, le bal, le théâtre, la valise, le saut. */
export const texSouvenir = (n: number): THREE.CanvasTexture => texture(`co-souvenir|${n % 5}`, 512, 512, (c) => {
  const k = n % 5, F = [["#5A2A6E", "#E88A4A"], ["#2A3E8A", "#E8A0B8"], ["#6E1A2E", "#F2B85A"], ["#1E5A6E", "#F2D08A"], ["#3A2A7A", "#FF9A5A"]][k], N = "#2A1420"; const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, F[0]); g.addColorStop(1, F[1]); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  const cone = (x: number, w: number) => { c.fillStyle = "rgba(255,240,180,0.55)"; c.beginPath(); c.moveTo(x - 14, 0); c.lineTo(x + 14, 0); c.lineTo(x + w, 440); c.lineTo(x - w, 440); c.fill(); c.fillStyle = "#FFF0B4"; c.beginPath(); c.ellipse(x, 440, w, 30, 0, 0, 2 * PI); c.fill(); };
  if (k === 0) { cone(256, 150); silhouette(c, { x: 256, y: 350, e: 1.55, bg: [70, -60], bd: [-76, -34], jg: [16, 62], jd: [-34, 56], cheveux: true }, N); }
  if (k === 1) { for (let i = 0; i < 9; i++) { c.fillStyle = "#FFE9A8"; c.beginPath(); c.arc(30 + i * 57, 70 + 24 * Math.sin(i * 0.8), 14, 0, 2 * PI); c.fill(); } c.fillStyle = "#FFDCA0"; c.fillRect(0, 430, 512, 82); silhouette(c, { x: 205, y: 340, e: 1.45, bg: [62, -34], bd: [-34, 40], jg: [18, 60], jd: [-20, 60], cheveux: true, pen: 0.06 }, N); silhouette(c, { x: 318, y: 340, e: 1.4, bg: [60, -52], bd: [-60, -20], jg: [14, 60], jd: [-10, 60], cheveux: true, robe: true, pen: 0.1 }, "#8A1E4A"); }
  if (k === 2) { cone(256, 130); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#B8203A" : "#8E142A"; c.fillRect(s < 0 ? i * 32 : 480 - i * 32, 0, 34, 512); } silhouette(c, { x: 256, y: 350, e: 1.5, bg: [74, -20], bd: [-74, -20], jg: [30, 58], jd: [-8, 62], cheveux: true }, N); for (let i = 0; i < 8; i++) { c.fillStyle = "#2A1420"; c.beginPath(); c.arc(150 + i * 32, 506, 22, 0, 2 * PI); c.fill(); } }
  if (k === 3) { c.fillStyle = "#FFF0C0"; c.beginPath(); c.arc(380, 130, 56, 0, 2 * PI); c.fill(); c.strokeStyle = "#7A4A2A"; c.lineWidth = 12; for (const y of [440, 474]) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); } silhouette(c, { x: 210, y: 335, e: 1.5, bg: [38, 46], bd: [-60, -58], jg: [26, 60], jd: [-26, 60], cheveux: true }, N); c.fillStyle = "#A8562A"; rr(c, 268, 320, 118, 88, 14); c.fill(); c.strokeStyle = "#F2C86A"; c.lineWidth = 9; c.strokeRect(290, 320, 12, 88); c.strokeRect(350, 320, 12, 88); }
  if (k === 4) { for (let i = 0; i < 16; i++) { c.fillStyle = "#FFE9A8"; c.fillRect(al(i) * 500, al(i * 3) * 300, 9, 9); } c.fillStyle = "#FFDCA0"; c.beginPath(); c.ellipse(256, 470, 150, 22, 0, 0, 2 * PI); c.fill(); silhouette(c, { x: 256, y: 255, e: 1.6, bg: [78, -46], bd: [-78, -46], jg: [92, 6], jd: [-92, 10], cheveux: true }, N); }
  c.strokeStyle = "#FFE28A"; c.lineWidth = 22; c.strokeRect(11, 11, 490, 490);
});
/** Vieille photo : un danseur de dos, en plein saut (l'indice, dans l'entrée). */
export const texPhoto = (): THREE.CanvasTexture => texture("co-photo", 384, 480, (c) => { c.fillStyle = "#D8C09A"; c.fillRect(0, 0, 384, 480); c.fillStyle = "#EBD8B4"; c.beginPath(); c.ellipse(192, 400, 150, 40, 0, 0, 2 * PI); c.fill(); silhouette(c, { x: 192, y: 240, e: 1.25, bg: [70, -46], bd: [-70, -46], jg: [84, 4], jd: [-84, 8], cheveux: true }, "#5A3E2A"); user(c, 384, 480, 6, 0.7); });
/** Étoile à quatre branches (reflet). */
export const texEclat = (): THREE.CanvasTexture => texture("co-eclat", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.translate(128, 128); const g = c.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,244,200,0)"); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); c.fillStyle = "#FFFFFF"; for (let k = 0; k < 4; k++) { c.rotate(PI / 2); c.beginPath(); c.moveTo(-11, 0); c.lineTo(0, -124); c.lineTo(11, 0); c.fill(); } });
export { MAIN, POLICE };
