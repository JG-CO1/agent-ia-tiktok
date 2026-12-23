/** Textures du lieu « paris » (canevas, aucune image externe, aucune marque) : registre où Maria devient Marie, diplômes, éphéméride, prénom brodé, tableau noir, plaque photo, cadran. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";
import { MOT, lettreU } from "./coupe";

const papier = (c: Ctx, w: number, h: number, f = "#FBF4E0") => { c.fillStyle = f; c.fillRect(0, 0, w, h); };
/** Le registre : « Maria », puis le « a » est rayé et un « e » s'écrit à sa place. `k` 0..1 (24 étapes). */
export const texMaria = (k: number): THREE.CanvasTexture => {
  const q = Math.round(Math.min(1, Math.max(0, k)) * 24) / 24;
  return texture(`paris-maria|${q}`, 1024, 256, (c) => {
    papier(c, 1024, 256); c.strokeStyle = "#C8B88E"; c.lineWidth = 8; rr(c, 10, 10, 1004, 236, 16); c.stroke();
    c.strokeStyle = "rgba(90,70,40,0.55)"; c.lineWidth = 5; c.setLineDash([16, 14]); c.beginPath(); c.moveTo(70, 206); c.lineTo(954, 206); c.stroke(); c.setLineDash([]);
    c.font = `700 178px ${MAIN}`; c.textBaseline = "middle"; c.textAlign = "left";
    const w = c.measureText("Maria").width, w4 = c.measureText("Mari").width, x = 512 - w / 2, xa = x + w4, la = w - w4;
    c.fillStyle = "#1E2A5A"; c.fillText("Mari", x, 118);
    const a = Math.min(1, q / 0.5), b = Math.max(0, (q - 0.5) / 0.5);
    c.globalAlpha = 1 - 0.95 * Math.max(0, (a - 0.5) / 0.5); c.fillText("a", xa, 118); c.globalAlpha = 1;
    if (a > 0 && b < 0.5) { c.globalAlpha = 1 - 2 * b; c.strokeStyle = "#A8322A"; c.lineWidth = 13; c.lineCap = "round"; c.beginPath(); c.moveTo(xa - 6, 156); c.lineTo(xa - 6 + (la + 16) * Math.min(1, a * 1.6), 156 - 74 * Math.min(1, a * 1.6)); c.stroke(); c.globalAlpha = 1; }
    if (b > 0) { c.save(); c.beginPath(); c.rect(xa - 10, 0, (la + 60) * b, 256); c.clip(); c.fillStyle = "#2E4AB0"; c.fillText("e", xa, 118); c.restore(); }
    user(c, 1024, 256, 3, 0.35);
  });
};
/** Page de registre réglée, colonnes et lignes d'encre illisibles. */
export const texRegistre = (g = 1): THREE.CanvasTexture => texture(`paris-reg|${g}`, 768, 1024, (c) => {
  papier(c, 768, 1024, "#F6ECD2"); c.strokeStyle = "rgba(120,90,60,0.4)"; c.lineWidth = 4;
  for (const x of [70, 470, 620]) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 984); c.stroke(); }
  for (let y = 100; y < 1000; y += 62) { c.strokeStyle = "rgba(120,90,60,0.3)"; c.lineWidth = 3; c.beginPath(); c.moveTo(40, y); c.lineTo(728, y); c.stroke(); if ((y * g) % 5 === 4) continue; c.strokeStyle = "rgba(30,42,90,0.62)"; c.lineWidth = 5; c.lineCap = "round"; for (const [a, b] of [[90, 330 + ((y * 7 * g) % 110)], [490, 590], [640, 710]]) { c.beginPath(); for (let x = a; x < b; x += 8) c.lineTo(x, y - 14 + 7 * Math.sin(x * 0.13 * (1 + 0.1 * g) + y) + 4 * Math.sin(x * 0.41)); c.stroke(); } }
  user(c, 768, 1024, 5 + g, 0.5);
});
/** Diplôme : matière et année, son nom de jeune fille, lignes d'encre, sceau rouge. `o` 0..1 = déroulé depuis le milieu (12 étapes, le reste transparent). */
export const texDiplome = (matiere: string, annee: string, o = 1): THREE.CanvasTexture => { const q = Math.round(Math.min(1, Math.max(0, o)) * 12) / 12; return texture(`paris-dip|${matiere}|${q}`, 1024, 744, (c) => {
  papier(c, 1024, 744, "#FBF3DC"); c.strokeStyle = "#B08A3E"; c.lineWidth = 14; rr(c, 26, 26, 972, 692, 10); c.stroke(); c.lineWidth = 4; rr(c, 48, 48, 928, 648, 6); c.stroke();
  ecrire(c, "DIPLÔME", 512, 120, 620, 92, "#7A2A24", undefined, POLICE); ecrire(c, matiere, 512, 262, 860, 148, "#1E2A5A", undefined, POLICE);
  ecrire(c, "Marie Skłodowska", 512, 400, 700, 92, "#1E2A5A", undefined, MAIN, 700); ecrire(c, annee, 512, 588, 330, 150, "#7A2A24", undefined, POLICE);
  c.strokeStyle = "rgba(30,42,90,0.45)"; c.lineWidth = 5; for (const x0 of [110, 690]) for (const y of [540, 584, 628]) { c.beginPath(); for (let x = x0; x < x0 + 150; x += 8) c.lineTo(x, y + 5 * Math.sin(x * 0.14 + y)); c.stroke(); }
  c.fillStyle = "#B8302A"; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, r = i % 2 ? 46 : 56; c.lineTo(884 + Math.cos(a) * r, 648 + Math.sin(a) * r); } c.fill();
  user(c, 1024, 744, 7, 0.3); if (q < 1) { const m = 512 * (1 - (0.127 + 0.873 * q)); c.clearRect(0, 0, m, 744); c.clearRect(1024 - m, 0, m, 744); }
}); };
/** Feuille d'éphéméride. */
export const texJour = (mois: string, jour: string, an: string): THREE.CanvasTexture => texture(`paris-jour|${jour}|${mois}|${an}`, 512, 620, (c) => {
  papier(c, 512, 620, "#FBF6E8"); c.fillStyle = "#7A2A24"; c.fillRect(0, 0, 512, 150); ecrire(c, mois, 256, 80, 440, 100, "#FFF8EA"); ecrire(c, jour, 256, 325, 430, 300, "#22201E"); ecrire(c, an, 256, 542, 430, 118, "#7A2A24"); user(c, 512, 620, 5, 0.4);
});
/** Prénom brodé (fond transparent) ; `k` 0..1 = points déjà cousus. */
export const texBrode = (nom: string, k = 1): THREE.CanvasTexture => { const q = Math.round(k * 16) / 16; return texture(`paris-brode|${nom}|${q}`, 768, 256, (c) => {
  c.clearRect(0, 0, 768, 256); c.save(); c.beginPath(); c.rect(0, 0, 768 * q, 256); c.clip();
  ecrire(c, nom, 384, 124, 640, 190, "#B8323A", ["#FFF6E2", 14], MAIN, 700);
  c.globalCompositeOperation = "source-atop"; c.strokeStyle = "rgba(255,226,214,0.6)"; c.lineWidth = 4; for (let x = -200; x < 900; x += 15) { c.beginPath(); c.moveTo(x, 256); c.lineTo(x + 150, 0); c.stroke(); }
  c.restore();
}); };
export const texEnseigne = (l: string, fond: string, encre: string, ratio = 0.2, cadre = true): THREE.CanvasTexture => texture(`paris-ens|${l}|${fond}|${encre}|${ratio}`, 1024, Math.round(1024 * ratio), (c) => {
  const h = Math.round(1024 * ratio); c.fillStyle = fond; c.fillRect(0, 0, 1024, h); if (cadre) { c.strokeStyle = encre; c.lineWidth = 8; rr(c, 14, 14, 996, h - 28, 18); c.stroke(); } ecrire(c, l, 512, h / 2 + 4, 900, h * 0.64, encre);
});
/** Le tableau noir (ardoise bleutée), 2048 × 960. `aimants` : lignes d'un champ ; `vide` : rien qu'une ligne pointillée ; `mot` : `n` lettres de RADIOACTIVITÉ. */
export const L_MOT = 0.88, Y_MOT = 0.36;
export const texArdoise = (genre: "aimants" | "vide" | "mot", n = 0): THREE.CanvasTexture => texture(`paris-ardoise|${genre}|${n}`, 2048, 960, (c) => {
  const G = c.createLinearGradient(0, 0, 2048, 960); G.addColorStop(0, "#38404C"); G.addColorStop(1, "#2A303B"); c.fillStyle = G; c.fillRect(0, 0, 2048, 960);
  for (let i = 0; i < 16; i++) { c.strokeStyle = `rgba(230,236,244,${0.018 + 0.012 * (i % 3)})`; c.lineWidth = 60 + 14 * (i % 5); c.beginPath(); c.moveTo(-50 + i * 60, 200 + ((i * 173) % 640)); c.quadraticCurveTo(900, ((i * 291) % 900), 2100 - i * 40, 160 + ((i * 97) % 700)); c.stroke(); }
  const craie = (a = 0.9) => `rgba(246,243,234,${a})`; c.lineCap = "round"; c.lineJoin = "round";
  if (genre === "aimants") {
    c.strokeStyle = craie(0.92); c.lineWidth = 9; rr(c, 760, 400, 528, 130, 10); c.stroke(); c.beginPath(); c.moveTo(1024, 400); c.lineTo(1024, 530); c.stroke(); ecrire(c, "N", 890, 468, 120, 100, craie(), undefined, MAIN, 700); ecrire(c, "S", 1158, 468, 120, 100, craie(), undefined, MAIN, 700);
    c.lineWidth = 7; for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { c.strokeStyle = craie(0.85 - 0.1 * i); c.beginPath(); c.moveTo(760, 465 + s * 20); c.bezierCurveTo(760 - i * 120, 465 + s * (60 + i * 120), 1288 + i * 120, 465 + s * (60 + i * 120), 1288, 465 + s * 20); c.stroke(); }
    c.strokeStyle = craie(0.7); c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 90; x < 430 - 50 * (i % 2); x += 10) c.lineTo(x, 170 + i * 74 + 9 * Math.sin(x * 0.09 + i)); c.stroke(); }
    return;
  }
  // un petit caillou qui rayonne, dessiné dans le coin
  c.strokeStyle = craie(0.8); c.lineWidth = 8; c.beginPath(); for (const [x, y] of [[1690, 740], [1735, 690], [1800, 700], [1826, 760], [1780, 812], [1712, 800], [1690, 740]]) c.lineTo(x, y); c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.beginPath(); c.moveTo(1758 + Math.cos(a) * 96, 752 + Math.sin(a) * 88); c.lineTo(1758 + Math.cos(a) * 138, 752 + Math.sin(a) * 126); c.stroke(); }
  const x0 = 1024 - (2048 * L_MOT) / 2, w = 2048 * L_MOT, y = 960 * Y_MOT;
  c.strokeStyle = craie(0.55); c.lineWidth = 8; c.setLineDash([34, 26]); c.beginPath(); c.moveTo(x0, y + 128); c.lineTo(x0 + w, y + 128); c.stroke(); c.setLineDash([]);
  if (genre === "mot") for (let i = 0; i < n; i++) { const X = x0 + lettreU(i) * w; ecrire(c, MOT[i], X, y, 190, 212, "rgba(255,226,150,0.96)", undefined, MAIN, 700); c.fillStyle = "rgba(42,48,59,0.5)"; for (let q = 0; q < 26; q++) { const a = Math.sin(i * 31 + q * 17.3) * 43758.5; c.fillRect(X - 80 + 160 * (a - Math.floor(a)), y - 100 + ((q * 53) % 200), 5, 4); } }
});
/** Plaque photographique : verre gris sombre ; une tache claire grandit toute seule (`k` 0..1). */
export const texPlaque = (k: number): THREE.CanvasTexture => { const q = Math.round(k * 20) / 20; return texture(`paris-plaque|${q}`, 768, 576, (c) => {
  c.fillStyle = "#4A4640"; c.fillRect(0, 0, 768, 576); const v = c.createLinearGradient(0, 0, 768, 576); v.addColorStop(0, "rgba(255,240,210,0.12)"); v.addColorStop(1, "rgba(0,0,0,0.12)"); c.fillStyle = v; c.fillRect(0, 0, 768, 576);
  if (q > 0) { for (let i = 0; i < 5; i++) { const r = (90 + 46 * i) * q, G = c.createRadialGradient(384, 288, r * 0.1, 384, 288, r); G.addColorStop(0, `rgba(255,238,196,${0.5 * q})`); G.addColorStop(1, "rgba(255,226,160,0)"); c.fillStyle = G; c.beginPath(); for (let a = 0; a < 40; a++) { const t = (a * Math.PI) / 20, e = r * (1 + 0.13 * Math.sin(t * 5 + i) + 0.09 * Math.sin(t * 9 + i * 2)); c.lineTo(384 + Math.cos(t) * e * 1.15, 288 + Math.sin(t) * e * 0.92); } c.fill(); } }
  c.strokeStyle = "rgba(255,246,226,0.35)"; c.lineWidth = 8; c.strokeRect(8, 8, 752, 560);
}); };
/** Cadran de l'appareil à aiguille : graduations, sans marque. L'aiguille est un objet à part. */
export const texCadran = (): THREE.CanvasTexture => texture("paris-cadran", 768, 768, (c) => {
  c.clearRect(0, 0, 768, 768); c.fillStyle = "#F6EDD6"; c.beginPath(); c.arc(384, 384, 376, 0, 7); c.fill(); c.strokeStyle = "#2A2622"; c.lineWidth = 9; c.beginPath(); c.arc(384, 470, 300, Math.PI * 1.14, Math.PI * 1.86); c.stroke();
  for (let i = 0; i <= 20; i++) { const a = Math.PI * (1.14 + (0.72 * i) / 20), g = i % 5 === 0; c.lineWidth = g ? 12 : 6; c.strokeStyle = i > 11 && i < 15 ? "#B8302A" : "#2A2622"; c.beginPath(); c.moveTo(384 + Math.cos(a) * 300, 470 + Math.sin(a) * 300); c.lineTo(384 + Math.cos(a) * (g ? 246 : 266), 470 + Math.sin(a) * (g ? 246 : 266)); c.stroke(); if (g) ecrire(c, String(i * 5), 384 + Math.cos(a) * 204, 470 + Math.sin(a) * 204, 90, 56, "#2A2622"); }
  user(c, 768, 768, 11, 0.25);
});
/** Dessous d'un chronomètre : douze graduations. */
export const texChrono = (): THREE.CanvasTexture => texture("paris-chrono", 384, 384, (c) => { c.clearRect(0, 0, 384, 384); c.fillStyle = "#FBF6E8"; c.beginPath(); c.arc(192, 192, 188, 0, 7); c.fill(); for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, g = i % 5 === 0; c.strokeStyle = "#22201E"; c.lineWidth = g ? 9 : 4; c.beginPath(); c.moveTo(192 + Math.cos(a) * 172, 192 + Math.sin(a) * 172); c.lineTo(192 + Math.cos(a) * (g ? 138 : 156), 192 + Math.sin(a) * (g ? 138 : 156)); c.stroke(); } });
/** Papier peint à rayures et petits motifs passés. */
export const texGribouille = (g = 1, fond = "#F6ECD2"): THREE.CanvasTexture => texture(`paris-grib|${g}|${fond}`, 512, 640, (c) => {
  papier(c, 512, 640, fond); c.strokeStyle = "rgba(30,42,90,0.7)"; c.lineWidth = 5; c.lineCap = "round";
  for (let y = 60; y < 600; y += 40) { if ((y / 40 + g) % 5 === 0) { c.strokeRect(70, y - 20, 90, 60); c.beginPath(); c.arc(270, y + 6, 32, 0, 7); c.stroke(); y += 50; continue; } c.beginPath(); for (let x = 46; x < 460 - ((y * 7 * g) % 170); x += 9) c.lineTo(x, y + 6 * Math.sin(x * 0.15 + y * g) + 4 * Math.sin(x * 0.4)); c.stroke(); }
  user(c, 512, 640, g * 3, 0.5);
});
