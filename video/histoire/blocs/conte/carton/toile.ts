/** « Règle n°27 » (carton) — textures dessinées au canevas : étiquettes écrites à la main, panneaux inventés, ardoise, bulles dorées des moments pas encore vécus. Aucune image externe, aucune marque. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); };
const trait = (c: Ctx, P: Array<[number, number]>) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const barre = (c: Ctx, x: number, y: number, r: number, w: number) => { c.lineWidth = w; c.strokeStyle = "#D8242E"; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.stroke(); const q = r * 0.707; trait(c, [[x - q, y - q], [x + q, y + q]]); };

export type Txt = "JOUER" | "REGARDER" | "LACETS" | "PROMENADE" | "APPELER PAPI" | "ON EN PARLE" | "HISTOIRE DU SOIR" | "CABANE" | "BALANÇOIRE" | "GÂTEAU" | "";
/** Étiquette blanche, feutre bleu nuit, un peu de travers ; `date` : petite ligne rouge dessous. */
export const texEtiq = (txt: Txt, date?: string): THREE.CanvasTexture => texture(`car-et|${txt}|${date ?? ""}`, 768, 384, (c) => {
  c.fillStyle = "#FBF6E8"; c.fillRect(0, 0, 768, 384); user(c, 768, 384, 3 + txt.length, 0.35); c.strokeStyle = "#C9382E"; c.lineWidth = 12; rr(c, 20, 20, 728, 344, 20); c.stroke();
  if (!txt) { c.strokeStyle = "rgba(40,50,90,0.28)"; c.lineWidth = 6; c.setLineDash([26, 20]); trait(c, [[90, 235], [678, 235]]); c.setLineDash([]); return; }
  c.save(); c.translate(384, 192); c.rotate(-0.025);
  const L = txt === "HISTOIRE DU SOIR" ? ["HISTOIRE", "DU SOIR"] : txt === "APPELER PAPI" ? ["APPELER", "PAPI"] : txt === "ON EN PARLE" ? ["ON EN", "PARLE"] : [txt];
  const haut = date ? -44 : 6;
  L.forEach((l, i) => ecrire(c, l, 0, haut + (i - (L.length - 1) / 2) * 138, 650, L.length > 1 ? 142 : 190, "#1E2A5A", undefined, MAIN, 800));
  if (date) ecrire(c, date, 0, 104, 520, 82, "#C9382E", undefined, MAIN, 800);
  c.restore();
});
/** Une montre-bracelet, de face. */
function montre(c: Ctx, x: number, y: number, r: number): void {
  c.fillStyle = "#7A4A2A"; rr(c, x - r * 0.42, y - r * 1.75, r * 0.84, r * 3.5, r * 0.2); c.fill(); c.fillStyle = "#5A3218"; for (const k of [-1.45, 1.2, 1.45]) c.fillRect(x - r * 0.08, y + k * r, r * 0.16, r * 0.1);
  c.fillStyle = "#E8B84A"; ell(c, x, y, r, r); c.fill(); c.fillStyle = "#FFFFFF"; ell(c, x, y, r * 0.82, r * 0.82); c.fill(); c.strokeStyle = "#22304E"; c.lineCap = "round"; c.lineWidth = r * 0.1;
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; trait(c, [[x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66], [x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74]]); }
  c.lineWidth = r * 0.13; trait(c, [[x, y], [x, y - r * 0.5]]); trait(c, [[x, y], [x + r * 0.36, y + r * 0.2]]);
}
/** Le panneau de la règle : bandeau prune, montre barrée. `mystere` : la règle de demain. */
export const texRegle = (n: string, mystere = false): THREE.CanvasTexture => texture(`car-regle|${n}|${mystere}`, 768, 900, (c) => {
  c.fillStyle = "#FBF3DF"; c.fillRect(0, 0, 768, 900); c.fillStyle = "#5A2350"; c.fillRect(0, 0, 768, 240); ecrire(c, `RÈGLE N°${n}`, 384, 126, 668, 132, "#FFF3DA");
  c.lineWidth = 22; c.strokeStyle = "#5A2350"; c.strokeRect(11, 11, 746, 878);
  if (mystere) { ecrire(c, "?", 384, 590, 520, 460, "#5A2350"); return; }
  montre(c, 384, 500, 106); barre(c, 384, 500, 212, 38); ecrire(c, "« PLUS TARD »", 384, 806, 650, 104, "#5A2350");
});
/** Attention, chute de cartons (losange jaune). */
export const texChute = (): THREE.CanvasTexture => texture("car-chute", 700, 820, (c) => {
  c.fillStyle = "#FFCF2E"; c.fillRect(0, 0, 700, 820); c.lineWidth = 24; c.strokeStyle = "#1D1D24"; rr(c, 24, 24, 652, 772, 44); c.stroke();
  c.fillStyle = "#1D1D24"; ell(c, 350, 442, 62, 62); c.fill(); rr(c, 292, 512, 116, 120, 30); c.fill(); c.lineWidth = 34; c.lineCap = "round"; trait(c, [[300, 540], [196, 470]]); trait(c, [[400, 540], [504, 470]]);
  c.save(); c.translate(350, 250); c.rotate(0.2); c.fillStyle = "#B47C44"; c.fillRect(-120, -92, 240, 184); c.fillStyle = "#C9382E"; c.fillRect(-20, -92, 40, 184); c.lineWidth = 14; c.strokeRect(-120, -92, 240, 184); c.restore();
  c.lineWidth = 14; for (const x of [150, 208, 520, 578]) trait(c, [[x, 90], [x, 190 + 40 * (x % 3)]]); ecrire(c, "CHUTES", 350, 716, 560, 122, "#1D1D24");
});
export const texEnseigne = (l: string, fond: string, encre: string, w = 1024, h = 230): THREE.CanvasTexture => texture(`car-ens|${l}|${fond}`, w, h, (c) => { c.fillStyle = fond; c.fillRect(0, 0, w, h); c.lineWidth = h * 0.05; c.strokeStyle = encre; c.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16); ecrire(c, l, w / 2, h * 0.53, w * 0.88, h * 0.66, encre); });
/** L'horloge de la mairie : une seule heure possible. */
export const texHorloge = (): THREE.CanvasTexture => texture("car-horloge", 640, 640, (c) => { c.clearRect(0, 0, 640, 640); c.fillStyle = "#5A2350"; ell(c, 320, 320, 312, 312); c.fill(); c.fillStyle = "#FFF9EA"; ell(c, 320, 320, 270, 270); c.fill(); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; c.save(); c.translate(320 + Math.cos(a) * 224, 320 + Math.sin(a) * 224); c.fillStyle = "#C9382E"; ell(c, 0, 0, 15, 15); c.fill(); c.restore(); } ecrire(c, "TOUT", 320, 250, 360, 132, "#5A2350"); ecrire(c, "DE SUITE", 320, 380, 370, 110, "#5A2350"); });
/** Horaires de la promenade du chien : tous barrés. */
export const texHoraires = (): THREE.CanvasTexture => texture("car-horaires", 640, 820, (c) => {
  c.fillStyle = "#24453A"; c.fillRect(0, 0, 640, 820); c.lineWidth = 34; c.strokeStyle = "#B98A52"; c.strokeRect(17, 17, 606, 786); ecrire(c, "PROMENADE", 320, 140, 520, 110, "#FFF6DC", undefined, MAIN, 800);
  ["8 H", "9 H", "10 H"].forEach((l, i) => { const y = 310 + i * 170; ecrire(c, l, 320, y, 330, 150, "#FFF6DC", undefined, MAIN, 800); c.strokeStyle = "#FF5A4A"; c.lineWidth = 22; c.lineCap = "round"; trait(c, [[150, y + 26 - i * 8], [330, y - 6], [492, y - 22 + i * 10]]); });
});
/** L'ardoise de Mia : le compte des cartons. */
export const texArdoise = (n: string): THREE.CanvasTexture => texture(`car-ard|${n}`, 800, 640, (c) => {
  c.fillStyle = "#26323E"; c.fillRect(0, 0, 800, 640); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${0.015 + 0.03 * al(i)})`; ell(c, al(i * 3) * 800, al(i * 5) * 640, 30 + 90 * al(i * 7), 12 + 20 * al(i * 9), al(i) * 3); c.fill(); }
  c.lineWidth = 36; c.strokeStyle = "#C89A62"; c.strokeRect(18, 18, 764, 604); ecrire(c, n, 400, 270, 660, 340, "#FFFDF2", undefined, MAIN, 800); ecrire(c, "cartons", 400, 506, 480, 120, "#FFD86A", undefined, MAIN, 800);
});
export const texMia = (): THREE.CanvasTexture => texture("car-mia", 640, 420, (c) => { c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, 640, 420); "MIA".split("").forEach((l, i) => { c.save(); c.translate(150 + i * 170, 190 + (i % 2) * 20); c.rotate((i - 1) * 0.1); ecrire(c, l, 0, 0, 170, 230, ["#E8508A", "#2E9AA8", "#F09A2A"][i], undefined, MAIN, 800); c.restore(); }); c.strokeStyle = "#E8508A"; c.lineWidth = 14; c.lineCap = "round"; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(70 + i * 62, 362, 24, PI, 0); c.stroke(); } });
export const texRue = (l: string): THREE.CanvasTexture => texture(`car-rue|${l}`, 900, 260, (c) => { c.fillStyle = "#1F4E8C"; c.fillRect(0, 0, 900, 260); c.lineWidth = 16; c.strokeStyle = "#FFFFFF"; rr(c, 22, 22, 856, 216, 26); c.stroke(); ecrire(c, "RUE", 450, 78, 300, 66, "#FFFFFF"); ecrire(c, l, 450, 168, 780, 120, "#FFFFFF"); });
/** Dessin de Mia : deux sœurs qui se tiennent la main, un soleil. */
function soeurs(c: Ctx, x: number, y: number, s: number, encre = "#3A2A3A"): void {
  const bon = (dx: number, h: number, robe: string, coif: string) => { const X = x + dx * s; c.fillStyle = robe; c.beginPath(); c.moveTo(X, y - h * s); c.lineTo(X + 0.26 * s, y); c.lineTo(X - 0.26 * s, y); c.closePath(); c.fill(); c.fillStyle = "#F2C49A"; ell(c, X, y - (h + 0.18) * s, 0.2 * s, 0.2 * s); c.fill(); c.strokeStyle = coif; c.lineWidth = 0.09 * s; c.beginPath(); c.arc(X, y - (h + 0.2) * s, 0.2 * s, PI * 1.05, PI * 1.95); c.stroke(); c.strokeStyle = encre; c.lineWidth = 0.035 * s; c.beginPath(); c.arc(X, y - (h + 0.16) * s, 0.1 * s, 0.25, PI - 0.25); c.stroke(); for (const k of [-1, 1]) { c.fillStyle = encre; ell(c, X + k * 0.07 * s, y - (h + 0.22) * s, 0.02 * s, 0.03 * s); c.fill(); trait(c, [[X + k * 0.1 * s, y], [X + k * 0.12 * s, y + 0.2 * s]]); } };
  bon(-0.42, 0.72, "#FFC32E", "#6A3A20"); bon(0.36, 0.5, "#35A898", "#A8502A"); c.strokeStyle = encre; c.lineWidth = 0.04 * s; c.lineCap = "round"; trait(c, [[x - 0.32 * s, y - 0.5 * s], [x, y - 0.36 * s], [x + 0.28 * s, y - 0.36 * s]]);
}
export const texDessin = (): THREE.CanvasTexture => texture("car-dessin", 640, 480, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 640, 480); c.fillStyle = "#8ACB6A"; c.fillRect(0, 392, 640, 88); c.fillStyle = "#FFD02E"; ell(c, 84, 84, 50, 50); c.fill(); c.strokeStyle = "#FFD02E"; c.lineWidth = 11; for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; trait(c, [[84 + Math.cos(a) * 64, 84 + Math.sin(a) * 64], [84 + Math.cos(a) * 88, 84 + Math.sin(a) * 88]]); } soeurs(c, 330, 392, 290); c.fillStyle = "#E8385A"; for (const [x, y, r] of [[545, 96, 28], [585, 176, 18]]) { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.8, y - r * 0.4, x - r * 0.6, y - r * 1.5, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.6, y - r * 1.5, x + r * 1.8, y - r * 0.4, x, y + r); c.fill(); } });
export const texLivre = (): THREE.CanvasTexture => texture("car-livre", 420, 560, (c) => { c.fillStyle = "#C83A56"; c.fillRect(0, 0, 420, 560); c.lineWidth = 14; c.strokeStyle = "#FFD86A"; c.strokeRect(24, 24, 372, 512); ecrire(c, "HISTOIRES", 210, 110, 320, 74, "#FFF3DA"); ecrire(c, "DU SOIR", 210, 188, 300, 70, "#FFF3DA"); c.fillStyle = "#FFE9A0"; ell(c, 214, 372, 96, 96); c.fill(); c.fillStyle = "#C83A56"; ell(c, 256, 344, 86, 86); c.fill(); });
/** Une nuit étoilée, par la petite fenêtre découpée. */
export const texNuit = (): THREE.CanvasTexture => texture("car-nuit", 256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#1A2E78"); g.addColorStop(1, "#4A66BE"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.fillStyle = "#FFF1C4"; ell(c, 172, 84, 36, 36); c.fill(); c.fillStyle = "#1E3380"; ell(c, 188, 76, 32, 32); c.fill(); c.fillStyle = "#FFFFFF"; for (let i = 0; i < 18; i++) { ell(c, (i * 83) % 250, (i * 57) % 250, 2.4, 2.4); c.fill(); } });
/** Ombre ronde au sol. */
export const texOmbre = (): THREE.CanvasTexture => texture("car-ombre", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 30, 128, 128, 126); g.addColorStop(0, "rgba(14,10,22,1)"); g.addColorStop(0.72, "rgba(14,10,22,0.92)"); g.addColorStop(1, "rgba(14,10,22,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
/** Bulle dorée et, dedans, le moment qui n'a pas eu lieu : 0 balançoire, 1 gâteau, 2 histoire, 3 ballon, 4 lacets, 5 cabane, 6 regarde, 7 câlin. */
export const NB_BULLES = 8;
export const texBulle = (k: number): THREE.CanvasTexture => texture(`car-bulle|${k}`, 384, 384, (c) => {
  c.clearRect(0, 0, 384, 384); const g = c.createRadialGradient(192, 192, 20, 192, 192, 184); g.addColorStop(0, "rgba(255,226,140,0.50)"); g.addColorStop(0.72, "rgba(255,196,84,0.42)"); g.addColorStop(0.9, "rgba(255,214,120,0.85)"); g.addColorStop(0.97, "rgba(255,240,190,0.95)"); g.addColorStop(1, "rgba(255,220,140,0)"); c.fillStyle = g; ell(c, 192, 192, 184, 184); c.fill();
  c.save(); ell(c, 192, 192, 166, 166); c.clip(); const e = "#5A2E14"; c.strokeStyle = e; c.fillStyle = e; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 10;
  if (k === 0) { trait(c, [[96, 300], [140, 84], [250, 84], [294, 300]]); trait(c, [[170, 84], [214, 236]]); trait(c, [[226, 84], [262, 226]]); trait(c, [[204, 238], [272, 224]]); soeurs(c, 240, 224, 86, e); }
  else if (k === 1) { c.fillStyle = "#FFF1DC"; rr(c, 104, 190, 176, 100, 14); c.fill(); c.fillStyle = "#E8587A"; rr(c, 104, 180, 176, 38, 16); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = ["#3E9AD8", "#7AC25A", "#E8587A"][i % 3]; c.fillRect(128 + i * 30, 132, 10, 50); c.fillStyle = "#FFF6C0"; ell(c, 133 + i * 30, 120, 8, 14); c.fill(); } }
  else if (k === 2) { for (const s of [-1, 1]) { c.fillStyle = "#FFF9E8"; c.beginPath(); c.moveTo(192, 150); c.quadraticCurveTo(192 + s * 60, 116, 192 + s * 112, 146); c.lineTo(192 + s * 112, 262); c.quadraticCurveTo(192 + s * 60, 234, 192, 268); c.closePath(); c.fill(); c.stroke(); for (let i = 0; i < 3; i++) { c.lineWidth = 6; trait(c, [[192 + s * 26, 176 + i * 26], [192 + s * 92, 168 + i * 26]]); c.lineWidth = 10; } } c.fillStyle = "#FFE27A"; for (const [x, y] of [[130, 96], [192, 76], [256, 98]]) { ell(c, x, y, 12, 12); c.fill(); } }
  else if (k === 3) { c.fillStyle = "#E8503A"; ell(c, 192, 146, 62, 62); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 12; c.beginPath(); c.arc(192, 146, 40, PI * 0.1, PI * 0.9); c.stroke(); soeurs(c, 192, 312, 100, e); }
  else if (k === 4) { c.strokeStyle = "#D8242E"; c.lineWidth = 18; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(192, 190); c.bezierCurveTo(192 + s * 40, 96, 192 + s * 150, 120, 192 + s * 116, 186); c.bezierCurveTo(192 + s * 90, 226, 192 + s * 40, 208, 192, 190); c.stroke(); trait(c, [[192, 192], [192 + s * 52, 290]]); } c.fillStyle = "#D8242E"; ell(c, 192, 192, 20, 20); c.fill(); }
  else if (k === 5) { c.fillStyle = "#B47C44"; c.fillRect(112, 178, 160, 112); c.fillStyle = "#8A5A30"; c.beginPath(); c.moveTo(88, 184); c.lineTo(192, 92); c.lineTo(296, 184); c.closePath(); c.fill(); c.fillStyle = "#FFE48A"; rr(c, 164, 216, 56, 76, 26); c.fill(); }
  else if (k === 6) { c.fillStyle = "#FFFDF4"; c.save(); c.translate(192, 196); c.rotate(-0.08); c.fillRect(-104, -78, 208, 156); c.strokeRect(-104, -78, 208, 156); soeurs(c, 4, 50, 104, e); c.restore(); }
  else soeurs(c, 192, 292, 210, e);
  c.restore(); c.strokeStyle = "rgba(255,255,255,0.92)"; c.lineWidth = 13; c.lineCap = "round"; c.beginPath(); c.arc(192, 192, 150, PI * 1.12, PI * 1.42); c.stroke(); c.fillStyle = "rgba(255,255,255,0.9)"; ell(c, 262, 82, 9, 9); c.fill();
});
export { MAIN, POLICE };
