/** « Hoquet » — textures dessinées (canevas, aucune image externe, aucune marque) : touches, télécommande, papier peint, nappe brodée, mire, cadran, photos. */
import type * as THREE from "three";
import { POLICE, ecrire, rr, texture, type Ctx } from "../atelier/toile";
import type { Mode } from "./histoire";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Formes géométriques des quatre touches, centrées en (0,0), demi-hauteur `r`. */
function forme(c: Ctx, m: Mode, r: number): void {
  const tri = (x: number, w: number, s: 1 | -1) => { c.beginPath(); c.moveTo(x - (s * w) / 2, -r); c.lineTo(x + (s * w) / 2, 0); c.lineTo(x - (s * w) / 2, r); c.closePath(); };
  const F: Array<() => void> = m === "pause" ? [-1, 1].map((s) => () => rr(c, s * r * 0.55 - r * 0.29, -r, r * 0.58, 2 * r, r * 0.12)) : m === "lecture" ? [() => tri(r * 0.08, r * 1.7, 1)] : m === "avance" ? [() => tri(-r * 0.62, r * 1.24, 1), () => tri(r * 0.62, r * 1.24, 1)] : [() => tri(-r * 0.62, r * 1.24, -1), () => tri(r * 0.62, r * 1.24, -1)];
  for (const f of F) { f(); c.stroke(); } for (const f of F) { f(); c.fill(); }
}
/** Symbole blanc tracé à la main, cerné de sombre (lisible sur tout fond). */
export const texTouche = (m: Mode): THREE.CanvasTexture =>
  texture(`ho-tou|${m}`, 384, 256, (c) => {
    c.clearRect(0, 0, 384, 256); c.save(); c.translate(192, 128); c.rotate(-0.045); c.lineJoin = "round";
    c.strokeStyle = "rgba(20,14,30,0.85)"; c.lineWidth = 34; c.fillStyle = "rgba(20,14,30,0.85)"; forme(c, m, 78);
    c.strokeStyle = "#FFFFFF"; c.lineWidth = 12; c.fillStyle = "#FFFFFF"; forme(c, m, 78); c.restore();
  });
/** Face de la télécommande : quatre grosses touches géométriques, des petites, aucun nom. */
export const texTelec = (): THREE.CanvasTexture =>
  texture("ho-telec", 256, 640, (c) => {
    c.fillStyle = "#2A2E44"; c.fillRect(0, 0, 256, 640); c.strokeStyle = "#454B6A"; c.lineWidth = 8; rr(c, 10, 10, 236, 620, 30); c.stroke();
    c.fillStyle = "#FF3E4E"; c.beginPath(); c.arc(62, 62, 26, 0, 7); c.fill();
    const T: Array<[Mode, number, number, string]> = [["pause", 128, 176, "#FFD23E"], ["lecture", 128, 306, "#4CD07A"], ["arriere", 70, 430, "#7AA8FF"], ["avance", 186, 430, "#FF8AB0"]];
    for (const [m, x, y, k] of T) { const g = y < 400 ? 58 : 48; c.fillStyle = k; rr(c, x - g, y - g, 2 * g, 2 * g, 22); c.fill(); c.save(); c.translate(x, y); c.fillStyle = "#1A1C2A"; c.strokeStyle = "#1A1C2A"; c.lineWidth = 5; c.lineJoin = "round"; forme(c, m, g * 0.46); c.restore(); }
    c.fillStyle = "#8A90B0"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(70 + (i % 3) * 58, 530 + Math.floor(i / 3) * 52, 15, 0, 7); c.fill(); }
  });
/** Empreinte de la télécommande sur la joue : la touche pause et trois ronds, en creux rose. */
export const texEmpreinte = (): THREE.CanvasTexture =>
  texture("ho-emp", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256); c.strokeStyle = "rgba(196,62,52,0.72)"; c.lineWidth = 11; c.lineJoin = "round"; rr(c, 24, 24, 150, 150, 26); c.stroke();
    c.fillStyle = "rgba(196,62,52,0.62)"; for (const x of [66, 108]) { rr(c, x, 62, 24, 76, 6); c.fill(); } for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(46 + i * 54, 216, 17, 0, 7); c.stroke(); } c.beginPath(); c.arc(214, 60, 17, 0, 7); c.stroke(); c.beginPath(); c.arc(214, 122, 17, 0, 7); c.stroke();
  });
/** Papier peint de mamie : bouquets et rayures (répété). */
export const texPapier = (rep: [number, number]): THREE.CanvasTexture =>
  texture("ho-pap", 256, 256, (c) => {
    c.fillStyle = "#78C2B4"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#6CB6A8"; for (const x of [0, 128]) c.fillRect(x, 0, 58, 256);
    const fl = (x: number, y: number, r: number, k: string) => { for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; c.fillStyle = k; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.6, r * 0.42, a, 0, 7); c.fill(); } c.fillStyle = "#FFE08A"; c.beginPath(); c.arc(x, y, r * 0.36, 0, 7); c.fill(); };
    const br = (x: number, y: number) => { c.strokeStyle = "#3E8A6E"; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y + 52); c.quadraticCurveTo(x + 10, y + 18, x, y); c.stroke(); c.fillStyle = "#4E9C7C"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 17, y + 34 + s * 5, 16, 8, s * -0.6, 0, 7); c.fill(); } };
    for (const [x, y] of [[93, 58], [221, 186]]) { br(x, y); fl(x, y, 27, "#FFF3DE"); fl(x - 25, y + 17, 15, "#F49A8A"); } for (const [x, y] of [[29, 178], [157, 48]]) { c.fillStyle = "rgba(255,243,222,0.75)"; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
  }, rep);
/** Nappe brodée : semis de fleurs rouges et bleues, galon. `bord` = pan qui retombe (galon en bas). */
export const texNappe = (rep: [number, number], bord = false): THREE.CanvasTexture =>
  texture(`ho-nap|${bord}`, 256, 256, (c) => {
    c.fillStyle = "#EBDCC0"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "rgba(170,140,100,0.22)"; c.lineWidth = 2; for (let i = 0; i <= 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); }
    const f = (x: number, y: number, r: number, k: string) => { c.strokeStyle = k; c.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } c.fillStyle = "#F2B632"; c.beginPath(); c.arc(x, y, r * 0.26, 0, 7); c.fill(); };
    if (bord) { c.fillStyle = "#D8384A"; c.fillRect(0, 176, 256, 12); c.fillRect(0, 222, 256, 7); for (const x of [32, 96, 160, 224]) f(x, 116, 24, x % 64 === 32 && (x / 64) % 2 < 1 ? "#D8384A" : "#3E6AB8"); for (let x = 16; x < 256; x += 32) { c.fillStyle = "#3E6AB8"; c.beginPath(); c.arc(x, 205, 6, 0, 7); c.fill(); } }
    else { f(64, 64, 27, "#D8384A"); f(192, 192, 27, "#3E6AB8"); for (const [x, y] of [[192, 64], [64, 192]]) { c.fillStyle = "#5AA05A"; for (let i = 0; i < 4; i++) { c.save(); c.translate(x, y); c.rotate((i * Math.PI) / 2 + 0.78); c.beginPath(); c.ellipse(10, 0, 9, 4, 0, 0, 7); c.fill(); c.restore(); } } }
  }, rep);
/** Tissu fleuri du canapé. */
export const texFleuri = (rep: [number, number]): THREE.CanvasTexture =>
  texture("ho-fle", 256, 256, (c) => {
    c.fillStyle = "#E88A9C"; c.fillRect(0, 0, 256, 256);
    for (const [x, y, r, k] of [[60, 60, 34, "#FFF0DA"], [190, 176, 38, "#FFE08A"], [186, 48, 20, "#C8486E"], [58, 188, 22, "#FFF0DA"]] as Array<[number, number, number, string]>) { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c.fillStyle = k; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.52, r * 0.36, a, 0, 7); c.fill(); } c.fillStyle = "#D85A3A"; c.beginPath(); c.arc(x, y, r * 0.3, 0, 7); c.fill(); }
    c.fillStyle = "#4E9C7C"; for (const [x, y, a] of [[118, 100, 0.6], [124, 210, -0.5], [240, 110, 0.2], [10, 120, 1]]) { c.beginPath(); c.ellipse(x, y, 20, 9, a, 0, 7); c.fill(); }
  }, rep);
/** Mire de barres : dessin générique, une bande de parasites qui descend (`k` 0..7). */
export const texMire = (k: number): THREE.CanvasTexture =>
  texture(`ho-mire|${k}`, 512, 384, (c) => {
    const B = ["#F2F2EE", "#F2D92E", "#36D6D6", "#3ECC4A", "#D848D0", "#E0382E", "#2E4AE0"]; B.forEach((b, i) => { c.fillStyle = b; c.fillRect((i * 512) / 7, 0, 512 / 7 + 1, 270); });
    B.slice().reverse().forEach((b, i) => { c.fillStyle = i % 2 ? "#14141C" : b; c.fillRect((i * 512) / 7, 270, 512 / 7 + 1, 36); }); for (let i = 0; i < 8; i++) { const g = i * 34; c.fillStyle = `rgb(${g},${g},${g + 6})`; c.fillRect(i * 64, 306, 65, 78); }
    const y = (k * 48 + 10) % 384; for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,0.75)" : "rgba(10,10,20,0.6)"; c.fillRect(al(i + k * 97) * 512, y + al(i * 3 + k) * 30, 10 + 60 * al(i * 5), 4); }
  });
export const texCadran = (): THREE.CanvasTexture =>
  texture("ho-cad", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); c.fillStyle = "#FFF4DC"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.strokeStyle = "#C8506A"; c.lineWidth = 12; c.beginPath(); c.arc(256, 256, 238, 0, 7); c.stroke();
    for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, l = i % 5 ? 10 : 24; c.strokeStyle = "#3A2A36"; c.lineWidth = i % 5 ? 4 : 9; c.beginPath(); c.moveTo(256 + Math.sin(a) * 222, 256 - Math.cos(a) * 222); c.lineTo(256 + Math.sin(a) * (222 - l), 256 - Math.cos(a) * (222 - l)); c.stroke(); }
    for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; ecrire(c, String(i), 256 + Math.sin(a) * 172, 256 - Math.cos(a) * 172 + 4, 80, 56, "#3A2A36", undefined, POLICE); }
  });
/** Motif de palmiers (chemise de tonton), plaqué sur le devant. */
export const texPalmiers = (): THREE.CanvasTexture =>
  texture("ho-pal", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const p = (x: number, y: number, s: number, k: string) => { c.strokeStyle = "#8A5A2A"; c.lineWidth = 13 * s; c.beginPath(); c.moveTo(x, y + 74 * s); c.quadraticCurveTo(x + 16 * s, y + 30 * s, x, y); c.stroke(); c.fillStyle = k; for (let i = 0; i < 6; i++) { const a = -0.35 - (i * 2.45) / 5; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(34 * s, -20 * s, 66 * s, 14 * s); c.quadraticCurveTo(32 * s, 2 * s, 0, 0); c.fill(); c.restore(); } };
    for (const [x, y, s, k] of [[110, 90, 1.15, "#FFE24A"], [372, 62, 1.0, "#F6F6E6"], [240, 226, 1.25, "#FF6E8A"], [440, 268, 1.1, "#FFE24A"], [86, 330, 1.1, "#F6F6E6"], [330, 400, 1.15, "#FFE24A"]] as Array<[number, number, number, string]>) p(x, y, s, k);
  });
/** Photo de famille encadrée : paysage simple et silhouettes. */
export const texPhoto = (g: number): THREE.CanvasTexture =>
  texture(`ho-pho|${g}`, 256, 320, (c) => {
    c.fillStyle = ["#BFE0EE", "#F6DCA8", "#D8C8EA", "#C8E2BE"][g % 4]; c.fillRect(0, 0, 256, 320); c.fillStyle = ["#6CB06A", "#E8B45A", "#8A7AB8", "#5E9A5E"][g % 4]; c.fillRect(0, 214, 256, 106);
    const n = 1 + (g % 3); for (let i = 0; i < n; i++) { const x = 128 + (i - (n - 1) / 2) * 74, y = 150 + 14 * (i % 2); c.fillStyle = ["#8A5AB8", "#17A5B8", "#FF7A1A"][(i + g) % 3]; rr(c, x - 34, y + 38, 68, 130, 12); c.fill(); c.fillStyle = "#F0C4A0"; rr(c, x - 27, y - 18, 54, 54, 8); c.fill(); c.fillStyle = ["#D9D4DC", "#2E1E18", "#B8582A"][(i + g) % 3]; rr(c, x - 30, y - 30, 60, 20, 8); c.fill(); c.fillStyle = "#2A1E22"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 11, y + 5, 4, 0, 7); c.fill(); } c.strokeStyle = "#2A1E22"; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 12, 11, 0.4, 2.74); c.stroke(); }
  });
/** Bande de parasites horizontale (rembobinage). */
export const texBande = (g: number): THREE.CanvasTexture =>
  texture(`ho-ban|${g}`, 512, 64, (c) => { c.clearRect(0, 0, 512, 64); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + 0.6 * al(i * 3 + g)})`; const h = 2 + 5 * al(i + g); c.fillRect(al(i * 7 + g * 13) * 512 - 40, 32 + (al(i * 5 + g) - 0.5) * 54, 30 + 150 * al(i * 11 + g), h); } });

// ------------------------------------------------------------------ Enseignes (textes originaux, 1 à 4 mots)
/** Canevas brodé au point de croix : la loi de la maison. */
export const texCanevas = (): THREE.CanvasTexture =>
  texture("ho-can", 768, 480, (c) => {
    c.fillStyle = "#F4E8CE"; c.fillRect(0, 0, 768, 480); c.strokeStyle = "rgba(150,120,80,0.16)"; c.lineWidth = 2; for (let i = 0; i < 768; i += 12) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 480); c.stroke(); if (i < 480) { c.beginPath(); c.moveTo(0, i); c.lineTo(768, i); c.stroke(); } }
    c.strokeStyle = "#D8384A"; c.lineWidth = 9; c.setLineDash([14, 9]); rr(c, 26, 26, 716, 428, 20); c.stroke(); c.setLineDash([]);
    for (const [x, y] of [[78, 78], [690, 78], [78, 402], [690, 402]]) { for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; c.fillStyle = "#E8508A"; c.beginPath(); c.arc(x + Math.cos(a) * 17, y + Math.sin(a) * 17, 12, 0, 7); c.fill(); } c.fillStyle = "#F2B632"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
    ecrire(c, "FINIS TON", 384, 168, 560, 138, "#2E5AA8"); ecrire(c, "ASSIETTE", 384, 322, 640, 150, "#C81E3A");
  });
/** Plaque émaillée de la marmite. */
export const texIllimitee = (): THREE.CanvasTexture =>
  texture("ho-ill", 640, 300, (c) => { c.clearRect(0, 0, 640, 300); c.fillStyle = "#FFF6E2"; rr(c, 8, 8, 624, 284, 60); c.fill(); c.strokeStyle = "#2A1E22"; c.lineWidth = 14; rr(c, 18, 18, 604, 264, 52); c.stroke(); ecrire(c, "SAUCE", 320, 98, 520, 116, "#8E3A12"); ecrire(c, "ILLIMITÉE", 320, 208, 560, 118, "#C81E3A"); });
/** Papillon collé sur la télé. */
export const texPasTouche = (): THREE.CanvasTexture =>
  texture("ho-pas", 420, 420, (c) => { c.fillStyle = "#FFE24A"; c.fillRect(0, 0, 420, 420); c.fillStyle = "rgba(180,130,0,0.18)"; c.fillRect(0, 0, 420, 70); c.save(); c.translate(210, 226); c.rotate(-0.05); ecrire(c, "PAS", 0, -78, 350, 140, "#22202A"); ecrire(c, "TOUCHER !", 0, 62, 384, 120, "#C81E3A"); c.restore(); });
/** Pancarte que papi porte au cou. */
export const texSieste = (): THREE.CanvasTexture =>
  texture("ho-sie", 640, 380, (c) => { c.fillStyle = "#2E5AA8"; c.fillRect(0, 0, 640, 380); c.strokeStyle = "#FFFFFF"; c.lineWidth = 12; rr(c, 20, 20, 600, 340, 34); c.stroke(); ecrire(c, "SIESTE", 320, 130, 540, 150, "#FFFFFF"); ecrire(c, "EN COURS", 320, 266, 540, 118, "#FFE24A"); });
/** Ardoise du menu. */
export const texDessert = (): THREE.CanvasTexture =>
  texture("ho-des", 480, 560, (c) => { c.fillStyle = "#263238"; c.fillRect(0, 0, 480, 560); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.015 + 0.03 * al(i)})`; c.fillRect(al(i * 3) * 480 - 60, al(i * 5) * 560, 160, 18); } ecrire(c, "DESSERT :", 240, 150, 410, 108, "#FFF6E2"); ecrire(c, "PEUT-", 240, 300, 380, 128, "#FFD23E"); ecrire(c, "ÊTRE", 240, 430, 380, 138, "#FFD23E"); });
/** Dehors, flou : ciel dégradé, haies et toits sans détail. `s` = 0 midi, 1 couchant. */
export const texDehors = (s: 0 | 1): THREE.CanvasTexture =>
  texture(`ho-deh|${s}`, 384, 384, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 384); (s ? ["#6A5AA0", "#F08A5A", "#FFC87A"] : ["#5AA8EA", "#A8D8F6", "#E6F4FA"]).forEach((k, i) => g.addColorStop([0, 0.5, 0.82][i], k)); c.fillStyle = g; c.fillRect(0, 0, 384, 384);
    const doux = (x: number, y: number, r: number, k: string) => { const G = c.createRadialGradient(x, y, r * 0.2, x, y, r); G.addColorStop(0, k); G.addColorStop(1, `${k}00`); c.fillStyle = G; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    for (let i = 0; i < 9; i++) doux(i * 48 + 12, 330 - 18 * al(i), 58 + 20 * al(i * 3), s ? "#7A4A5E" : "#6FB07A"); for (let i = 0; i < 12; i++) doux(i * 36, 372 - 10 * al(i * 5), 50, s ? "#4E3450" : "#4E9660"); doux(300, 292, 42, s ? "#8E5A5E" : "#D88A6A");
  });
/** Nuage moelleux aux bords flous. */
export const texNuage = (g: number, s: 0 | 1): THREE.CanvasTexture =>
  texture(`ho-nua|${g}|${s}`, 384, 192, (c) => { c.clearRect(0, 0, 384, 192); for (let i = 0; i < 16; i++) { const x = 70 + 244 * al(i + g * 9), y = 118 - 46 * al(i * 3 + g) * Math.sin(((x - 60) / 264) * Math.PI), r = 34 + 30 * al(i * 5 + g), G = c.createRadialGradient(x, y - 6, 2, x, y, r), k = s ? "255,206,178" : "255,255,255"; G.addColorStop(0, `rgba(${k},0.75)`); G.addColorStop(1, `rgba(${k},0)`); c.fillStyle = G; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
