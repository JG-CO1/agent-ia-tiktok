/** Humour-batterie — textes et images dessinés au canevas (aucune image externe, aucune marque). */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texPanneau, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;

/** Le pourcentage, en gros, sur la face de la batterie (fond transparent). */
export const texPct = (s: string, c0 = "#FFFFFF"): THREE.CanvasTexture => texture(`ba-pct|${s}|${c0}`, 512, 256, (c) => { c.clearRect(0, 0, 512, 256); ecrire(c, s, 256, 136, 470, 218, c0, ["#0B1018", 30]); });
/** La barre de Papi. */
export const texMaj = (haut: string, bas: string, c0 = "#FFFFFF"): THREE.CanvasTexture => texture(`ba-maj|${haut}|${bas}|${c0}`, 1024, 420, (c) => { c.clearRect(0, 0, 1024, 420); ecrire(c, haut, 512, 104, 940, 150, "#FFFFFF", ["#0B1018", 26]); if (bas) ecrire(c, bas, 512, 296, 700, 230, c0, ["#0B1018", 32]); });
/** Petite feuille « économie ». */
export const texFeuille = (): THREE.CanvasTexture => texture("ba-feuille", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#8AE07A"; c.strokeStyle = "#0B1018"; c.lineWidth = 14; c.beginPath(); c.moveTo(40, 216); c.quadraticCurveTo(24, 60, 216, 36); c.quadraticCurveTo(214, 216, 40, 216); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, 216); c.lineTo(160, 96); c.stroke(); });
/** Un grand chiffre doré (le décompte). */
export const texChiffre = (n: string): THREE.CanvasTexture => texture(`ba-chiffre|${n}`, 512, 512, (c) => { c.clearRect(0, 0, 512, 512); const g = c.createLinearGradient(0, 60, 0, 450); g.addColorStop(0, "#FFF6B8"); g.addColorStop(0.55, "#FFC93A"); g.addColorStop(1, "#F08A1E"); ecrire(c, n, 256, 274, 480, 470, "#FFC93A", ["#5A1E3A", 54]); c.save(); c.globalCompositeOperation = "source-atop"; c.globalAlpha = 0.35; c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.restore(); });

export const texSigne = (lignes: string[], fond: string, encre: string, ratio = 0.4, bord = encre): THREE.CanvasTexture => texPanneau({ lignes, fond, encre, bord, ratio, neuf: true });
/** La règle de la ville : DORMIR = CHARGER, avec une lune et une prise. */
export const texRegle = (): THREE.CanvasTexture => texture("ba-regle", 900, 620, (c) => {
  c.fillStyle = "#1E57B8"; c.fillRect(0, 0, 900, 620); c.strokeStyle = "#FFFFFF"; c.lineWidth = 20; rr(c, 26, 26, 848, 568, 40); c.stroke();
  ecrire(c, "ICI, DORMIR", 450, 150, 780, 150, "#FFFFFF"); ecrire(c, "= CHARGER", 450, 310, 780, 160, "#FFE03A");
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(300, 480, 70, 0, 2 * PI); c.fill(); c.fillStyle = "#1E57B8"; c.beginPath(); c.arc(332, 458, 62, 0, 2 * PI); c.fill();
  c.fillStyle = "#FFFFFF"; rr(c, 450, 432, 190, 96, 22); c.fill(); rr(c, 640, 456, 22, 48, 6); c.fill(); c.fillStyle = "#3ED65A"; rr(c, 464, 446, 162, 68, 12); c.fill();
});
export const texMenu = (): THREE.CanvasTexture => texture("ba-menu", 900, 760, (c) => {
  c.fillStyle = "#23302C"; c.fillRect(0, 0, 900, 760); for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(255,255,255,${0.012 + 0.025 * al(i)})`; c.beginPath(); c.ellipse(al(i * 3) * 900, al(i * 5) * 760, 50 + 90 * al(i * 7), 10 + 14 * al(i * 9), al(i) * 3, 0, 2 * PI); c.fill(); }
  c.strokeStyle = "#B8854A"; c.lineWidth = 34; c.strokeRect(17, 17, 866, 726);
  ecrire(c, "CAFÉ + 5 %", 450, 170, 760, 170, "#FFFFFF", undefined, MAIN); ecrire(c, "DOUBLE + 9 %", 450, 380, 780, 160, "#FFE07A", undefined, MAIN); ecrire(c, "SIESTE + 40 %", 450, 590, 780, 160, "#8AE07A", undefined, MAIN);
});
export const texPorte = (): THREE.CanvasTexture => texture("ba-porte", 700, 620, (c) => {
  c.fillStyle = "#FFF6D8"; c.fillRect(0, 0, 700, 620); user(c, 700, 620, 3, 0.4); c.fillStyle = "#D8322E"; c.fillRect(0, 0, 700, 170); ecrire(c, "PAPI", 350, 92, 600, 150, "#FFFFFF"); ecrire(c, "NE PAS", 350, 290, 600, 160, "#2A2430", undefined, MAIN); ecrire(c, "ÉTEINDRE !", 350, 470, 640, 160, "#D8322E", undefined, MAIN);
});
/** Calendrier : la page du jour. */
export const texJour = (haut: string, bas: string, c0 = "#D8322E"): THREE.CanvasTexture => texture(`ba-jour|${haut}|${bas}`, 560, 640, (c) => {
  c.fillStyle = "#FFFDF6"; c.fillRect(0, 0, 560, 640); c.fillStyle = c0; c.fillRect(0, 0, 560, 210); ecrire(c, haut, 280, 112, 500, 150, "#FFFFFF"); ecrire(c, bas, 280, 425, 500, 260, "#22262E"); c.strokeStyle = "rgba(0,0,0,0.2)"; c.lineWidth = 8; c.strokeRect(4, 4, 552, 632);
});
/** La semaine de Papi : tout est barré depuis mardi. */
export const texSemaine = (): THREE.CanvasTexture => texture("ba-semaine", 720, 860, (c) => {
  c.fillStyle = "#FFFDF6"; c.fillRect(0, 0, 720, 860); c.fillStyle = "#2E6AB8"; c.fillRect(0, 0, 720, 130); ecrire(c, "MISE À JOUR", 360, 70, 640, 100, "#FFFFFF");
  ["MARDI", "MERCREDI", "JEUDI", "VENDREDI"].forEach((l, i) => { const y = 225 + i * 175; ecrire(c, l, 330, y, 520, 118, i ? "#3A3E48" : "#D8322E"); c.strokeStyle = "#D8322E"; c.lineWidth = 15; c.lineCap = "round"; c.beginPath(); c.moveTo(620, y - 38); c.lineTo(690, y + 38); c.moveTo(690, y - 38); c.lineTo(620, y + 38); c.stroke(); });
});
/** Le cadran de l'horloge (rond) ; les aiguilles sont en volume. */
export const texCadran = (): THREE.CanvasTexture => texture("ba-cadran", 640, 640, (c) => {
  c.clearRect(0, 0, 640, 640); c.fillStyle = "#FFF9EA"; c.beginPath(); c.arc(320, 320, 316, 0, 2 * PI); c.fill(); c.fillStyle = "#FFD27A"; c.beginPath(); c.moveTo(320, 320); c.arc(320, 320, 300, -PI / 2 - 0.55, -PI / 2); c.fill();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 2 * PI; c.strokeStyle = "#2A2430"; c.lineWidth = i % 5 ? 5 : 14; c.beginPath(); c.moveTo(320 + Math.sin(a) * 300, 320 - Math.cos(a) * 300); c.lineTo(320 + Math.sin(a) * (i % 5 ? 284 : 264), 320 - Math.cos(a) * (i % 5 ? 284 : 264)); c.stroke(); }
  for (const [n, a] of [["12", 0], ["3", 1], ["6", 2], ["9", 3]] as const) ecrire(c, n, 320 + Math.sin((a * PI) / 2) * 205, 326 - Math.cos((a * PI) / 2) * 205, 120, n === "12" ? 104 : 84, n === "12" ? "#D8322E" : "#2A2430");
});
/** Les trois portraits de Tata : même pose, même sourire, même 100 %. */
export const texTata = (an: string, k: number): THREE.CanvasTexture => texture(`ba-tata|${an}`, 520, 700, (c: Ctx) => {
  const g = c.createLinearGradient(0, 0, 0, 600), F = [["#C88A4A", "#7A4A2A"], ["#E05AA8", "#4A2A8A"], ["#3AA8D8", "#1E3A8A"]][k]; g.addColorStop(0, F[0]); g.addColorStop(1, F[1]); c.fillStyle = g; c.fillRect(0, 0, 520, 590);
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,240,180,${0.25 + 0.5 * al(i + k * 31)})`; c.beginPath(); c.arc(al(i * 3 + k) * 520, al(i * 5 + k) * 560, 4 + 9 * al(i * 7), 0, 2 * PI); c.fill(); }
  // la batterie, pleine
  c.fillStyle = "#FFFFFF"; rr(c, 168, 40, 178, 92, 20); c.fill(); rr(c, 346, 66, 18, 40, 5); c.fill(); c.fillStyle = "#3ED65A"; rr(c, 180, 52, 154, 68, 12); c.fill(); ecrire(c, "100 %", 257, 88, 140, 56, "#FFFFFF", ["#0B1018", 9]);
  // bras levés, robe dorée
  c.strokeStyle = "#E8B088"; c.lineWidth = 44; c.lineCap = "round"; c.beginPath(); c.moveTo(196, 390); c.lineTo(96, 250); c.moveTo(324, 390); c.lineTo(424, 250); c.stroke();
  c.fillStyle = "#F2B832"; c.beginPath(); c.moveTo(178, 350); c.lineTo(342, 350); c.lineTo(400, 590); c.lineTo(120, 590); c.closePath(); c.fill(); for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(255,250,210,0.8)"; c.fillRect(165 + al(i * 11) * 190, 365 + al(i * 13) * 215, 7, 7); }
  c.fillStyle = ["#8A3A1E", "#D8482A", "#B8361E"][k]; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(260 + Math.cos(PI + (i / 11) * PI) * (k === 1 ? 96 : 82), 238 + Math.sin(PI + (i / 11) * PI) * (k === 1 ? 92 : 70), k === 1 ? 44 : 34, 0, 2 * PI); c.fill(); }
  c.fillStyle = "#F0BC94"; rr(c, 188, 180, 144, 150, 24); c.fill(); c.strokeStyle = "#2A1A1E"; c.lineWidth = 9; for (const x of [226, 294]) { c.beginPath(); c.arc(x, 248, 16, PI * 1.1, PI * 1.9); c.stroke(); } c.fillStyle = "#8A1E2A"; c.beginPath(); c.arc(260, 276, 32, 0, PI); c.fill(); c.fillStyle = "#FFFFFF"; c.fillRect(236, 276, 48, 9);
  if (k === 0) { c.fillStyle = "rgba(150,90,30,0.28)"; c.fillRect(0, 0, 520, 590); }
  c.fillStyle = "#FFFDF4"; c.fillRect(0, 590, 520, 110); ecrire(c, an, 260, 650, 440, 104, "#2A2430", undefined, MAIN);
});
/** Nuit de neige à la fenêtre ; `jour` = matin gris (seize heures en hiver). */
export const texDehors = (jour: boolean): THREE.CanvasTexture => texture(`ba-dehors|${jour}`, 640, 720, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 720); for (const [q, k] of (jour ? [[0, "#A8B8CA"], [0.6, "#D0DAE4"], [1, "#EEF2F4"]] : [[0, "#0C1238"], [0.6, "#26367A"], [1, "#5A66B0"]]) as Array<[number, string]>) g.addColorStop(q, k); c.fillStyle = g; c.fillRect(0, 0, 640, 720);
  for (let i = 0; i < 7; i++) { const x = i * 96 - 16, h = 180 + 150 * al(i * 7); c.fillStyle = jour ? (i % 2 ? "#8A98AA" : "#9CA9B8") : i % 2 ? "#141B42" : "#1B2450"; c.fillRect(x, 720 - h, 100, h); c.fillStyle = jour ? "#F6FAFC" : "#C8D2F0"; c.fillRect(x - 4, 720 - h - 10, 108, 16); if (!jour) for (let k = 0; k < 15; k++) if (al(i * 31 + k) > 0.5) { c.fillStyle = "#FFCF6A"; c.fillRect(x + 14 + (k % 3) * 27, 720 - h + 28 + Math.floor(k / 3) * 40, 15, 20); } }
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * al(i)})`; c.beginPath(); c.arc(al(i * 3) * 640, al(i * 5) * 720, 2 + 3 * al(i * 7), 0, 2 * PI); c.fill(); }
});
/** Papier peint à petits losanges. */
export const texPapier = (fond: string, motif: string): THREE.CanvasTexture => texture(`ba-pap|${fond}|${motif}`, 768, 768, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 768); c.fillStyle = motif; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = 48 + i * 96 + (j % 2) * 48, y = 48 + j * 96; c.beginPath(); c.moveTo(x, y - 24); c.lineTo(x + 14, y); c.lineTo(x, y + 24); c.lineTo(x - 14, y); c.fill(); }
});
export const texZzz = (): THREE.CanvasTexture => texture("ba-z", 200, 200, (c) => { c.clearRect(0, 0, 200, 200); ecrire(c, "Z", 100, 108, 170, 180, "#FFFFFF", ["#2A3A6A", 24], POLICE); });
