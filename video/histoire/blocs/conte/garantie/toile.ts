/** « Garantie » — textures dessinées (canevas, aucune image externe, aucune marque) : étiquettes, ticket sans fin, tampon, promos, boîtes à ados, visage du modèle parfait. Texte mesuré. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const barres = (c: Ctx, x: number, y: number, w: number, h: number, g = 1, k = "#16161C") => { c.fillStyle = k; let q = x; for (let i = 0; q < x + w - 2; i++) { const e = 3 + 9 * al(g + i * 3); if (i % 2 === 0) c.fillRect(q, y, Math.min(e, x + w - q), h); q += e; } };
/** Étiquette du poignet. */
export const texPoignet = (): THREE.CanvasTexture =>
  texture("ga-poi", 512, 320, (c) => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 512, 320); c.strokeStyle = "#D8283C"; c.lineWidth = 16; rr(c, 14, 14, 484, 292, 26); c.stroke(); ecrire(c, "THÉO", 256, 82, 400, 100, "#D8283C"); ecrire(c, "14 ANS", 256, 166, 400, 66, "#22242E"); barres(c, 70, 212, 372, 66, 5); });
/** Autocollant collé sous la basket. */
export const texSemelle = (): THREE.CanvasTexture =>
  texture("ga-sem", 512, 720, (c) => { c.fillStyle = "#FFF3B8"; c.fillRect(0, 0, 512, 720); c.strokeStyle = "#22242E"; c.lineWidth = 14; rr(c, 14, 14, 484, 692, 40); c.stroke(); ecrire(c, "FAIT", 256, 110, 420, 150, "#D8283C"); ecrire(c, "MAISON", 256, 236, 420, 150, "#D8283C"); c.fillStyle = "#22242E"; c.fillRect(56, 318, 400, 10); ecrire(c, "LAVAGE :", 256, 402, 420, 100, "#22242E"); ecrire(c, "IL REFUSE", 256, 506, 420, 104, "#22242E"); barres(c, 80, 580, 352, 84, 9); });
/** Ticket de caisse sans fin : quatorze ans de courses. `n` = numéro du morceau. */
export const texTicket = (n = 0): THREE.CanvasTexture =>
  texture(`ga-tic|${n}`, 420, 900, (c) => {
    c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 420, 900); c.fillStyle = "rgba(120,130,150,0.12)"; for (let i = 0; i < 9; i++) c.fillRect(0, i * 100, 420, 3);
    const L = [["TICKET", "1 BÉBÉ", "COUCHES", "× 4000", "BIBERONS", "× 2900", "DODOS", "× 12"], ["GOÛTERS", "× 5110", "BASKETS", "× 31", "GANTS", "× 58", "PIZZAS", "× 740"]][n % 2];
    L.forEach((l, i) => ecrire(c, l, 210, 62 + i * 111, 360, i === 0 && n === 0 ? 92 : 78, i % 2 && !(n === 0 && i < 2) ? "#D8283C" : "#22242E", undefined, POLICE, 800));
  });
/** Encre du tampon, sur le front. */
export const texTampon = (): THREE.CanvasTexture =>
  texture("ga-tam", 640, 260, (c) => { c.clearRect(0, 0, 640, 260); c.strokeStyle = "#D0142A"; c.lineWidth = 20; rr(c, 16, 16, 608, 228, 30); c.stroke(); ecrire(c, "HORS", 320, 80, 540, 104, "#D0142A"); ecrire(c, "GARANTIE", 320, 176, 560, 112, "#D0142A"); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + 0.4 * al(i)})`; c.beginPath(); c.arc(640 * al(i * 3), 260 * al(i * 7), 2 + 5 * al(i * 5), 0, 7); c.fill(); } c.globalCompositeOperation = "destination-over"; c.fillStyle = "#FFF3DC"; rr(c, 6, 6, 628, 248, 36); c.fill(); c.globalCompositeOperation = "source-over"; });
/** Grosse étiquette de promotion en éclat. */
export const texPromo = (txt: string, fond = "#FFD91E", encre = "#D0142A"): THREE.CanvasTexture =>
  texture(`ga-pro|${txt}|${fond}`, 768, 480, (c) => {
    c.clearRect(0, 0, 768, 480); const E = (k: number, co: string) => { c.fillStyle = co; c.beginPath(); for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, r = i % 2 ? 0.86 : 1; const x = 384 + Math.cos(a) * 374 * r * k, y = 240 + Math.sin(a) * 230 * r * k; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); c.fill(); };
    E(1, encre); E(0.94, fond); ecrire(c, txt, 384, 250, 590, 270, encre, ["#FFFFFF", 14]);
  });
/** Façade de la boîte à fenêtre : nom de l'ado, argument de vente. */
export const texBandeau = (nom: string, arg: string, fond: string, encre = "#FFFFFF"): THREE.CanvasTexture =>
  texture(`ga-ban|${nom}|${arg}|${fond}`, 896, 260, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 896, 260); c.fillStyle = "rgba(255,255,255,0.16)"; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 120 - 60, 260); c.lineTo(i * 120, 260); c.lineTo(i * 120 + 90, 0); c.lineTo(i * 120 + 30, 0); c.closePath(); c.fill(); } ecrire(c, nom, 448, 92, 800, 140, encre, ["rgba(0,0,0,0.45)", 12]); ecrire(c, arg, 448, 204, 820, 74, encre); });
/** Bon de réduction. */
export const texCoupon = (): THREE.CanvasTexture =>
  texture("ga-cou", 1000, 560, (c) => { c.fillStyle = "#FFF6D8"; c.fillRect(0, 0, 1000, 560); user(c, 1000, 560, 3, 0.5); c.fillStyle = "#D0142A"; c.fillRect(0, 0, 1000, 150); ecrire(c, "BON DE RÉDUCTION", 500, 80, 900, 108, "#FFFFFF"); ecrire(c, "−10 %", 330, 312, 560, 230, "#D0142A"); ecrire(c, "SUR", 790, 230, 300, 64, "#22242E"); ecrire(c, "LES ADOS", 790, 312, 330, 82, "#22242E"); ecrire(c, "RAYÉS", 790, 392, 330, 82, "#22242E"); barres(c, 80, 442, 840, 82, 21); c.setLineDash([24, 18]); c.strokeStyle = "#22242E"; c.lineWidth = 9; c.strokeRect(10, 10, 980, 540); c.setLineDash([]); });
/** Le visage du modèle PARFAIT : yeux ronds qui ne clignent jamais, sourire beaucoup trop large. `ouv` : la mâchoire bouge, le sourire non. */
export const texParfait = (ouv = 0, rx = 0, ry = 0): THREE.CanvasTexture =>
  texture(`ga-par|${ouv}|${rx}|${ry}`, 512, 512, (c) => {
    c.fillStyle = "#F7D4B6"; c.fillRect(0, 0, 512, 512); c.fillStyle = "rgba(255,120,120,0.3)"; for (const x of [80, 432]) { c.beginPath(); c.ellipse(x, 312, 46, 28, 0, 0, 7); c.fill(); }
    for (const x of [156, 356]) {
      c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(x, 214, 62, 70, 0, 0, 7); c.fill(); c.strokeStyle = "#2A1E22"; c.lineWidth = 9; c.stroke();
      const px = x + rx * 26, py = 214 + ry * 26; c.fillStyle = "#1E9AE8"; c.beginPath(); c.arc(px, py, 34, 0, 7); c.fill(); c.fillStyle = "#0A1420"; c.beginPath(); c.arc(px, py, 15, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(px - 12, py - 14, 10, 0, 7); c.fill(); c.beginPath(); c.arc(px + 12, py + 12, 5, 0, 7); c.fill();
      c.strokeStyle = "#3A2414"; c.lineWidth = 15; c.lineCap = "round"; c.beginPath(); c.arc(x, 190, 78, Math.PI * 1.27, Math.PI * 1.73); c.stroke();
    }
    const h = [66, 92, 118][ouv], y = 340, S = () => { c.beginPath(); c.moveTo(66, y - 22); c.quadraticCurveTo(256, y + 34, 446, y - 22); c.quadraticCurveTo(430, y + h * 0.86, 256, y + h); c.quadraticCurveTo(82, y + h * 0.86, 66, y - 22); c.closePath(); };
    S(); c.fillStyle = ouv ? "#4A1218" : "#FFFFFF"; c.fill(); c.save(); S(); c.clip(); c.fillStyle = "#FFFFFF"; c.fillRect(0, y - 40, 512, ouv ? 76 : 200); if (ouv) c.fillRect(0, y + h * 0.7, 512, 60); c.strokeStyle = "rgba(60,80,110,0.55)"; c.lineWidth = 4; for (let i = 1; i < 11; i++) { const x = 66 + i * 34.5; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x + (x - 256) * 0.03, y + (ouv ? 36 : 130)); c.stroke(); } if (!ouv) { c.beginPath(); c.moveTo(66, y + 2); c.quadraticCurveTo(256, y + 58, 446, y + 2); c.stroke(); } c.restore();
    c.strokeStyle = "#2A1E22"; c.lineWidth = 10; S(); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(256 + s * 196, y - 26, 17, s > 0 ? Math.PI * 1.3 : Math.PI * 1.1, s > 0 ? Math.PI * 1.95 : Math.PI * 1.7); c.stroke(); }
  });
/** Dans le noir : deux yeux ouverts et le sourire qui luit. `k` 0..1 : ils s'ouvrent. */
export const texLueur = (sourire: boolean): THREE.CanvasTexture =>
  texture(`ga-lue|${sourire}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); for (const x of [156, 356]) { c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(x, 214, 62, 70, 0, 0, 7); c.fill(); c.fillStyle = "#1E9AE8"; c.beginPath(); c.arc(x, 216, 34, 0, 7); c.fill(); c.fillStyle = "#0A1420"; c.beginPath(); c.arc(x, 216, 16, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x - 12, 202, 10, 0, 7); c.fill(); }
    if (!sourire) return; const y = 340; c.beginPath(); c.moveTo(66, y - 22); c.quadraticCurveTo(256, y + 34, 446, y - 22); c.quadraticCurveTo(430, y + 58, 256, y + 68); c.quadraticCurveTo(82, y + 58, 66, y - 22); c.closePath(); c.fillStyle = "#EAF4FF"; c.fill(); c.strokeStyle = "rgba(40,60,100,0.6)"; c.lineWidth = 5; for (let i = 1; i < 11; i++) { const x = 66 + i * 34.5; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x, y + 62); c.stroke(); } c.beginPath(); c.moveTo(66, y + 2); c.quadraticCurveTo(256, y + 58, 446, y + 2); c.stroke();
  });
/** L'œil de la cliente, énorme, à travers la loupe. */
export const texOeil = (rx = 0, ry = 0, ferme = false): THREE.CanvasTexture =>
  texture(`ga-oei|${rx}|${ry}|${ferme}`, 640, 640, (c) => {
    c.clearRect(0, 0, 640, 640); c.save(); c.beginPath(); c.arc(320, 320, 314, 0, 7); c.clip(); c.fillStyle = "#EEC6A4"; c.fillRect(0, 0, 640, 640); c.strokeStyle = "rgba(150,90,70,0.5)"; c.lineWidth = 9; for (const [a, b] of [[500, 90], [540, 118], [580, 140]]) { c.beginPath(); c.moveTo(60, a); c.quadraticCurveTo(320, a + b * 0.7, 580, a); c.stroke(); }
    if (ferme) { c.strokeStyle = "#2A1E22"; c.lineWidth = 22; c.beginPath(); c.moveTo(60, 330); c.quadraticCurveTo(320, 440, 580, 330); c.stroke(); }
    else { const A = () => { c.beginPath(); c.moveTo(36, 330); c.quadraticCurveTo(320, 60, 604, 330); c.quadraticCurveTo(320, 580, 36, 330); c.closePath(); }; A(); c.fillStyle = "#FFFFFF"; c.fill(); c.save(); A(); c.clip(); c.strokeStyle = "rgba(220,60,60,0.45)"; c.lineWidth = 4; for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, y0 = 250 + i * 18; c.beginPath(); c.moveTo(320 + s * 280, y0); c.quadraticCurveTo(320 + s * 220, y0 + 16 * (al(i) - 0.5), 320 + s * 170, y0 + 30 * (al(i * 3) - 0.5)); c.stroke(); } const x = 320 + rx * 60, y = 322 + ry * 40; const g = c.createRadialGradient(x, y, 20, x, y, 124); g.addColorStop(0, "#6AD0E8"); g.addColorStop(0.7, "#2A8AB8"); g.addColorStop(1, "#1A4A70"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 122, 0, 7); c.fill(); c.fillStyle = "#0A0E14"; c.beginPath(); c.arc(x, y, 58, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x - 44, y - 48, 34, 0, 7); c.fill(); c.beginPath(); c.arc(x + 40, y + 40, 15, 0, 7); c.fill(); c.restore(); c.strokeStyle = "#2A1E22"; c.lineWidth = 18; A(); c.stroke(); c.lineWidth = 12; for (let i = 0; i < 7; i++) { const u = 0.14 + i * 0.12, X = 36 + 568 * u, Y = 330 - 270 * 2 * u * (1 - u) * 1.0; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + (u - 0.5) * 70, Y - 58); c.stroke(); } }
    const r = c.createRadialGradient(320, 320, 220, 320, 320, 318); r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(1, "rgba(30,40,60,0.55)"); c.fillStyle = r; c.fillRect(0, 0, 640, 640); c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(190, 130, 90, 34, -0.7, 0, 7); c.fill(); c.restore();
  });
export const texCoeur = (): THREE.CanvasTexture =>
  texture("ga-coe", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#FF4A7A"; c.beginPath(); c.moveTo(128, 226); c.bezierCurveTo(-30, 120, 50, 8, 128, 76); c.bezierCurveTo(206, 8, 286, 120, 128, 226); c.fill(); c.fillStyle = "rgba(255,255,255,0.7)"; c.beginPath(); c.ellipse(80, 86, 22, 14, -0.7, 0, 7); c.fill(); });
/** Éclat d'étoile (dents, bip). */
export const texTing = (co = "#FFFFFF"): THREE.CanvasTexture =>
  texture(`ga-tin|${co}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = co; for (const [r, w] of [[124, 18], [74, 14]]) for (let i = 0; i < 4; i++) { c.save(); c.translate(128, 128); c.rotate((i * Math.PI) / 2 + (r < 100 ? Math.PI / 4 : 0)); c.beginPath(); c.moveTo(-w, 0); c.lineTo(0, -r); c.lineTo(w, 0); c.closePath(); c.fill(); c.restore(); } });
export const texHeure = (h: string): THREE.CanvasTexture =>
  texture(`ga-heu|${h}`, 384, 176, (c) => { c.fillStyle = "#12080A"; c.fillRect(0, 0, 384, 176); ecrire(c, h, 192, 94, 340, 150, "#FF3A2E"); });
/** Reflets obliques de la vitre de la boîte. */
export const texReflet = (): THREE.CanvasTexture =>
  texture("ga-ref", 256, 384, (c) => { c.clearRect(0, 0, 256, 384); c.fillStyle = "rgba(255,255,255,0.75)"; for (const [x, w] of [[20, 34], [70, 14], [196, 22]]) { c.beginPath(); c.moveTo(x, 384); c.lineTo(x + w, 384); c.lineTo(x + w + 90, 0); c.lineTo(x + 90, 0); c.closePath(); c.fill(); } });
/** Buée soufflée sur la vitre. */
export const texBuee = (): THREE.CanvasTexture =>
  texture("ga-bue", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 10, 128, 128, 124); g.addColorStop(0, "rgba(240,248,255,0.95)"); g.addColorStop(0.6, "rgba(230,242,255,0.6)"); g.addColorStop(1, "rgba(230,242,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
export const texFleche = (co = "#FFFFFF"): THREE.CanvasTexture =>
  texture(`ga-fle|${co}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = co; c.beginPath(); c.moveTo(128, 226); c.lineTo(226, 116); c.lineTo(168, 116); c.lineTo(168, 30); c.lineTo(88, 30); c.lineTo(88, 116); c.lineTo(30, 116); c.closePath(); c.fill(); });
export { MAIN };
