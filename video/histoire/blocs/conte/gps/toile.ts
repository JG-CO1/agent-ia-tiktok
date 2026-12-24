/** Humour-gps — textes et images dessinés au canevas (aucune image externe, aucune marque, aucune appli réelle). */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texPanneau, texture, user, type Ctx } from "../atelier/toile";
export { texHalo, texHaloChaud } from "../atelier/toile";
export { texVisage } from "../rires/toile";
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;

/** Écriteau de la flèche : tableau crème, gros texte. */
export const texEcriteau = (lignes: string[], encre = "#D8281E", ratio = 0.56): THREE.CanvasTexture => texPanneau({ lignes, fond: "#FFF4DC", encre, bord: encre, ratio, neuf: true });
export const texSigne = (lignes: string[], fond: string, encre: string, ratio = 0.4, bord = encre): THREE.CanvasTexture => texPanneau({ lignes, fond, encre, bord, ratio, neuf: true });

// ------------------------------------------------------------------ Le visage de la flèche
export type BoucheF = "moue" | "cri" | "o" | "dents" | "sourire" | "plat" | "tremble";
/** Bouche de la flèche (fond transparent). */
export const texBouche = (b: BoucheF, ouv: 0 | 1 | 2 = 0): THREE.CanvasTexture => texture(`gps-b|${b}|${ouv}`, 384, 256, (c) => {
  c.clearRect(0, 0, 384, 256); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#0E1240"; c.lineWidth = 24;
  const trou = (w: number, h: number, y = 128) => { c.fillStyle = "#3A0E24"; rr(c, 192 - w / 2, y - h / 2, w, h, Math.min(w, h) / 2.1); c.fill(); c.lineWidth = 16; c.stroke(); c.save(); rr(c, 192 - w / 2, y - h / 2, w, h, Math.min(w, h) / 2.1); c.clip(); c.fillStyle = "#FF6A7A"; c.beginPath(); c.ellipse(192, y + h * 0.42, w * 0.34, h * 0.3, 0, 0, 2 * PI); c.fill(); c.fillStyle = "#FFFFFF"; c.fillRect(192 - w / 2 + 22, y - h / 2, w - 44, h * 0.16); c.restore(); };
  if (ouv === 2) return trou(210, 170); if (ouv === 1) return trou(170, 96);
  c.beginPath();
  if (b === "cri") return trou(250, 200); if (b === "o") return trou(110, 130);
  if (b === "dents") { c.fillStyle = "#FFFFFF"; rr(c, 72, 84, 240, 92, 30); c.fill(); c.lineWidth = 16; c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(80, 130); c.lineTo(304, 130); for (let i = 1; i < 5; i++) { c.moveTo(72 + i * 48, 90); c.lineTo(72 + i * 48, 170); } c.stroke(); return; }
  if (b === "sourire") { c.moveTo(80, 96); c.quadraticCurveTo(192, 214, 304, 96); }
  else if (b === "moue") { c.moveTo(92, 168); c.quadraticCurveTo(192, 76, 292, 168); }
  else if (b === "tremble") { c.moveTo(76, 140); for (let i = 0; i < 6; i++) c.quadraticCurveTo(95 + i * 38, i % 2 ? 176 : 96, 114 + i * 38, 136); }
  else { c.moveTo(96, 128); c.lineTo(288, 128); }
  c.stroke();
});
/** Bouton marche/arrêt de son ventre. */
export const texBouton = (on = true): THREE.CanvasTexture => texture(`gps-bouton|${on}`, 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = on ? "#FF8A1E" : "#8A8EA0"; c.beginPath(); c.arc(128, 128, 120, 0, 2 * PI); c.fill(); c.strokeStyle = "#FFF4DC"; c.lineWidth = 22; c.lineCap = "round"; c.beginPath(); c.arc(128, 134, 60, -PI * 0.28, PI * 1.28); c.stroke(); c.beginPath(); c.moveTo(128, 48); c.lineTo(128, 122); c.stroke(); });

// ------------------------------------------------------------------ Les petites cartes pliées
/** Un volet de carte : papier crème, rues pâles, un pointillé et un petit pas. */
export const texCarte = (k: number, vieux = false): THREE.CanvasTexture => texture(`gps-carte|${k}|${vieux}`, 256, 340, (c) => {
  c.fillStyle = vieux ? "#F2E2BC" : "#FFF8E8"; c.fillRect(0, 0, 256, 340);
  c.fillStyle = ["#CFE6B8", "#F6D2B8", "#C8E0EA"][k % 3]; rr(c, 24 + 40 * al(k), 40 + 60 * al(k + 3), 110, 90, 16); c.fill(); c.fillStyle = ["#F2C8D0", "#D8E8C0", "#F4E0A0"][k % 3]; rr(c, 110, 200, 116, 96, 16); c.fill();
  c.strokeStyle = "#C9BCA0"; c.lineWidth = 20; c.beginPath(); c.moveTo(0, 150 + 40 * al(k * 7)); c.lineTo(256, 170); c.moveTo(150 - 60 * al(k), 0); c.lineTo(110, 340); c.stroke();
  c.strokeStyle = "#D8452E"; c.lineWidth = 15; c.setLineDash([26, 22]); c.lineCap = "round"; c.beginPath(); c.moveTo(0, 250 - 60 * k); c.quadraticCurveTo(128, 150 + 70 * (k % 2), 256, 190 - 60 * k); c.stroke(); c.setLineDash([]);
  if (vieux) user(c, 256, 340, k * 5, 1.1); c.strokeStyle = "rgba(60,40,20,0.3)"; c.lineWidth = 8; c.strokeRect(4, 4, 248, 332);
});
/** L'écran de la carte de Kenza quand elle parle. */
export const texBulle = (l: string[], fond: string, encre: string): THREE.CanvasTexture => texture(`gps-bulle|${l.join("|")}|${fond}`, 768, 400, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 768, 400); user(c, 768, 400, 3, 0.5); c.strokeStyle = encre; c.lineWidth = 18; rr(c, 20, 20, 728, 360, 34); c.stroke(); l.forEach((x, i) => ecrire(c, x, 384, 200 + (i - (l.length - 1) / 2) * 160, 660, l.length > 1 ? 160 : 190, encre)); });
/** Neige d'écran : signal perdu. */
export const texPerdu = (k: number): THREE.CanvasTexture => texture(`gps-perdu|${k}`, 768, 400, (c) => { c.fillStyle = "#39406A"; c.fillRect(0, 0, 768, 400); for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(255,255,255,${0.1 + 0.35 * al(i + k * 997)})`; c.fillRect(al(i * 3 + k * 31) * 768, al(i * 5 + k * 17) * 400, 10 + 26 * al(i * 7), 7); } c.fillStyle = "#39406A"; rr(c, 50, 40, 668, 320, 40); c.fill(); ecrire(c, "SIGNAL", 384, 128, 600, 160, "#FFFFFF"); ecrire(c, "PERDU", 384, 278, 600, 160, "#FFC23A"); });

// ------------------------------------------------------------------ L'eau
/** Goutte ronde avec Kenza dedans : le même visage surpris dans chacune. */
export const texGoutte = (): THREE.CanvasTexture => texture("gps-goutte", 512, 512, (c: Ctx) => {
  c.clearRect(0, 0, 512, 512); const g = c.createRadialGradient(256, 240, 60, 256, 256, 250); g.addColorStop(0, "#D8F4FF"); g.addColorStop(0.72, "#8AD4F6"); g.addColorStop(1, "#2E8FD8"); c.fillStyle = g; c.beginPath(); c.arc(256, 256, 248, 0, 2 * PI); c.fill();
  c.save(); c.beginPath(); c.arc(256, 256, 226, 0, 2 * PI); c.clip();
  // blouson, cheveux, queue de cheval, visage
  c.fillStyle = "#FF7A1E"; rr(c, 110, 408, 292, 160, 50); c.fill(); c.fillStyle = "#3A1E16"; c.beginPath(); c.ellipse(352, 84, 62, 84, 0.7, 0, 2 * PI); c.fill(); rr(c, 118, 92, 276, 300, 70); c.fill(); c.fillStyle = "#C98A5C"; rr(c, 136, 150, 240, 252, 58); c.fill(); c.fillStyle = "#3A1E16"; c.beginPath(); c.moveTo(136, 210); c.quadraticCurveTo(200, 130, 376, 200); c.lineTo(376, 140); c.lineTo(136, 140); c.fill();
  for (const x of [200, 312]) { c.fillStyle = "#FFFFFF"; c.beginPath(); c.ellipse(x, 254, 34, 40, 0, 0, 2 * PI); c.fill(); c.strokeStyle = "#2A1E22"; c.lineWidth = 6; c.stroke(); c.fillStyle = "#1A1014"; c.beginPath(); c.arc(x, 256, 15, 0, 2 * PI); c.fill(); c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 32, 198); c.lineTo(x + 32, 194); c.stroke(); }
  c.fillStyle = "#4A1218"; c.beginPath(); c.ellipse(256, 348, 40, 46, 0, 0, 2 * PI); c.fill(); c.fillStyle = "#FF7A86"; c.beginPath(); c.ellipse(256, 374, 24, 14, 0, 0, 2 * PI); c.fill(); c.restore();
  c.fillStyle = "rgba(255,255,255,0.92)"; c.beginPath(); c.ellipse(120, 118, 46, 24, -0.8, 0, 2 * PI); c.fill(); c.beginPath(); c.arc(84, 186, 12, 0, 2 * PI); c.fill(); c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 12; c.beginPath(); c.arc(256, 256, 228, 0.3, 1.25); c.stroke();
});

// ------------------------------------------------------------------ Divers
export const texBillet = (): THREE.CanvasTexture => texture("gps-billet", 640, 340, (c) => { c.fillStyle = "#F2C24A"; c.fillRect(0, 0, 640, 340); c.strokeStyle = "#A8741E"; c.lineWidth = 16; c.strokeRect(20, 20, 600, 300); c.fillStyle = "#FFE79A"; c.beginPath(); c.ellipse(320, 170, 120, 120, 0, 0, 2 * PI); c.fill(); ecrire(c, "20", 320, 180, 200, 190, "#8A5A12"); for (const x of [92, 548]) ecrire(c, "20", x, 80, 90, 70, "#8A5A12"); });
/** Les rayons des vignettes trop belles. */
export const texRayons = (a: string, b: string): THREE.CanvasTexture => texture(`gps-rayons|${a}`, 1024, 1024, (c) => { c.fillStyle = a; c.fillRect(0, 0, 1024, 1024); c.fillStyle = b; for (let i = 0; i < 18; i++) { const q = (i / 18) * 2 * PI; c.beginPath(); c.moveTo(512, 560); c.lineTo(512 + 1100 * Math.cos(q), 560 + 1100 * Math.sin(q)); c.lineTo(512 + 1100 * Math.cos(q + PI / 18), 560 + 1100 * Math.sin(q + PI / 18)); c.fill(); } const g = c.createRadialGradient(512, 560, 40, 512, 560, 620); g.addColorStop(0, "rgba(255,250,225,0.75)"); g.addColorStop(1, "rgba(255,250,225,0)"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); });
export const texEclat = (): THREE.CanvasTexture => texture("gps-eclat", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#FFFFFF"; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 22 : 124, a = (i / 8) * 2 * PI - PI / 2; c.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); } c.closePath(); c.fill(); });
export const texCoeur = (): THREE.CanvasTexture => texture("gps-coeur", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#FF3E6A"; c.beginPath(); c.moveTo(128, 232); c.bezierCurveTo(-40, 110, 50, -10, 128, 70); c.bezierCurveTo(206, -10, 296, 110, 128, 232); c.fill(); c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); c.ellipse(76, 80, 22, 13, -0.7, 0, 2 * PI); c.fill(); });
export const texNote = (k: number): THREE.CanvasTexture => texture(`gps-note|${k}`, 200, 240, (c) => { c.clearRect(0, 0, 200, 240); const q = ["#FFD23A", "#FF8AB0", "#7AE0D0"][k % 3]; c.fillStyle = q; c.strokeStyle = q; c.lineWidth = 18; c.beginPath(); c.ellipse(60, 190, 38, 28, -0.35, 0, 2 * PI); c.fill(); c.beginPath(); c.moveTo(92, 184); c.lineTo(92, 40); c.stroke(); if (k % 2) { c.beginPath(); c.ellipse(150, 170, 34, 25, -0.35, 0, 2 * PI); c.fill(); c.beginPath(); c.moveTo(178, 164); c.lineTo(178, 24); c.moveTo(92, 44); c.lineTo(178, 26); c.stroke(); } else { c.beginPath(); c.moveTo(92, 42); c.quadraticCurveTo(170, 70, 142, 126); c.stroke(); } });
/** Le téléphone : la question, la réponse qu'il ne fallait pas envoyer. */
export const texTel = (etat: 0 | 1): THREE.CanvasTexture => texture(`gps-tel|${etat}`, 560, 1000, (c) => {
  c.fillStyle = "#FFF4E4"; c.fillRect(0, 0, 560, 1000); c.fillStyle = "#7A3A9A"; c.fillRect(0, 0, 560, 130); c.fillStyle = "#FFD8A0"; c.beginPath(); c.arc(82, 66, 42, 0, 2 * PI); c.fill(); ecrire(c, "ENZO", 320, 70, 300, 74, "#FFFFFF");
  c.fillStyle = "#E8DCEC"; rr(c, 34, 190, 430, 170, 46); c.fill(); ecrire(c, "TU BOUDES ?", 250, 278, 370, 90, "#4A2A5A");
  if (etat) { c.fillStyle = "#FF8A1E"; rr(c, 150, 420, 376, 170, 46); c.fill(); ecrire(c, "MOI ? NON.", 338, 508, 320, 84, "#FFFFFF"); } else { c.fillStyle = "#FFFFFF"; rr(c, 34, 640, 492, 130, 40); c.fill(); c.strokeStyle = "#C8B8D0"; c.lineWidth = 8; c.stroke(); ecrire(c, "MOI ? NON.", 280, 708, 420, 84, "#3A2A44"); }
  c.fillStyle = "#FF8A1E"; rr(c, 90, 810, 380, 146, 60); c.fill(); ecrire(c, "ENVOYER", 280, 886, 320, 84, "#FFFFFF");
});
/** La nappe à fleurs de Mamie. */
export const texNappe = (): THREE.CanvasTexture => texture("gps-nappe", 512, 512, (c) => { c.fillStyle = "#FFF6EC"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 25; i++) { const x = 52 + (i % 5) * 102 + (Math.floor(i / 5) % 2 ? 28 : -10), y = 52 + Math.floor(i / 5) * 102, q = ["#E8486A", "#F08A3A", "#7A5AC8"][i % 3]; c.fillStyle = "#5EA05A"; c.beginPath(); c.ellipse(x + 26, y + 26, 18, 8, 0.8, 0, 2 * PI); c.fill(); c.fillStyle = q; for (let k = 0; k < 5; k++) { const a = (k / 5) * 2 * PI; c.beginPath(); c.arc(x + 15 * Math.cos(a), y + 15 * Math.sin(a), 12, 0, 2 * PI); c.fill(); } c.fillStyle = "#FFE07A"; c.beginPath(); c.arc(x, y, 9, 0, 2 * PI); c.fill(); } });
/** Le grand plan de la ville au mur du salon de Mamie (les punaises sont en volume) ; à l'envers : le plan de la fille perdue. */
export const texPlan = (): THREE.CanvasTexture => texture("gps-plan", 1024, 720, (c) => {
  c.fillStyle = "#FBF0D4"; c.fillRect(0, 0, 1024, 720); for (let i = 0; i < 26; i++) { c.fillStyle = ["#CFE6B8", "#F6D2B8", "#C8E0EA", "#F2C8D0", "#F4E0A0"][i % 5]; rr(c, 30 + (i % 7) * 142, 30 + Math.floor(i / 7) * 172, 112, 134, 16); c.fill(); }
  c.fillStyle = "#6AC0E8"; c.beginPath(); c.arc(512, 372, 66, 0, 2 * PI); c.fill(); c.strokeStyle = "#FFFFFF"; c.lineWidth = 12; c.stroke();
  c.strokeStyle = "#D8281E"; c.lineWidth = 12; c.setLineDash([26, 20]); c.beginPath(); c.moveTo(70, 640); c.bezierCurveTo(300, 200, 420, 660, 560, 380); c.bezierCurveTo(660, 120, 820, 620, 960, 90); c.stroke(); c.setLineDash([]); c.strokeStyle = "#8A5A2A"; c.lineWidth = 16; c.strokeRect(8, 8, 1008, 704);
});
export const texEnseigne = (l: string, fond: string, encre = "#FFF4DC", r = 0.2): THREE.CanvasTexture => texture(`gps-ens|${l}|${fond}`, 1024, Math.round(1024 * r), (c) => { const h = Math.round(1024 * r); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); c.strokeStyle = encre; c.lineWidth = 10; rr(c, 14, 14, 996, h - 28, 26); c.stroke(); ecrire(c, l, 512, h / 2 + 6, 880, h * 0.62, encre); });
export const texDamier = (): THREE.CanvasTexture => texture("gps-damier", 384, 256, (c) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#1E2030" : "#FFFFFF"; c.fillRect(i * 64, j * 64, 64, 64); } });
export const texBilan = (): THREE.CanvasTexture => texture("gps-bilan", 620, 760, (c) => { c.fillStyle = "#FFFDF4"; c.fillRect(0, 0, 620, 760); c.fillStyle = "#D8281E"; c.fillRect(0, 0, 620, 130); ecrire(c, "KENZA", 310, 70, 520, 100, "#FFFFFF"); ["CHIEN", "SOUPE", "BAIN"].forEach((l, i) => { const y = 250 + i * 185; ecrire(c, l, 240, y, 360, 120, "#3A3E58", undefined, MAIN); c.strokeStyle = "#D8281E"; c.lineWidth = 22; c.lineCap = "round"; c.beginPath(); c.moveTo(490, y - 42); c.lineTo(566, y + 42); c.moveTo(566, y - 42); c.lineTo(490, y + 42); c.stroke(); }); });
