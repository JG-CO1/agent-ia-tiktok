/**
 * « Le p'tit déj » (metro) — textures dessinées au canevas (aucune image externe, aucun nom, aucun plan ni logo de vrai métro) : carreaux jaunis de la voûte,
 * traînées de lumière de la rame, vichy, mot du frigo, livre avec un métro dessiné, journal, cadran, vieilles affiches illisibles, réclames sans texte, buée.
 */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const plein = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { rr(c, x, y, w, h, r); c.fill(); };
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); c.fill(); };
const gris = (hex: string, k: number, a = 1) => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgba(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)},${a})`; };

/** Carreaux biseautés posés en quinconce ; `k` = clarté (0,2 : station noire ; 1 : station réveillée). */
export const texCarreaux = (k: number, rep: [number, number], g = 0): THREE.CanvasTexture =>
  texture(`metro-car|${k}|${g}`, 768, 768, (c) => {
    c.fillStyle = gris("#8C7E60", k); c.fillRect(0, 0, 768, 768);
    const l = 96, h = 48;
    for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) {
      const x = i * l + (j % 2) * 48, y = j * h, q = al(((i + 8) % 8) * 13 + j * 31 + g), t = q > 0.93 ? 0.7 : 0.9 + 0.12 * al(((i + 8) % 8) * 7 + j * 17 + g);
      c.fillStyle = gris(q > 0.965 ? "#A8946A" : q < 0.12 ? "#E6D5A6" : "#F1E7C8", k * t); plein(c, x + 2, y + 2, l - 4, h - 4, 5);
      c.fillStyle = `rgba(255,255,255,${0.3 * k})`; c.fillRect(x + 6, y + 5, l - 12, 5);
      c.fillStyle = `rgba(60,40,10,${0.16})`; c.fillRect(x + 6, y + h - 9, l - 12, 4);
      if (q > 0.86 && q < 0.93) { c.strokeStyle = gris("#5A4A30", k, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(x + 14, y + 4); c.lineTo(x + 34 + 20 * q, y + 24); c.lineTo(x + 44, y + h - 6); c.stroke(); }
    }
    for (let i = 0; i < 9; i++) { const x = al(g + i * 3) * 700, w = 18 + 50 * al(i * 5 + g); const G = c.createLinearGradient(0, 0, 0, 500); G.addColorStop(0, gris("#6A5230", k, 0.3)); G.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = G; c.fillRect(x, 0, w, 520 * (0.4 + 0.6 * al(i * 9 + g))); }
  }, rep);
/** Le flanc de la rame lancée à toute vitesse : bandes horizontales, fenêtres étirées en rubans de lumière. */
export const texFile = (ph = 0): THREE.CanvasTexture =>
  texture(`metro-file|${ph % 7}`, 1024, 512, (c) => {
    const b: Array<[number, number, string]> = [[0, 34, "#2A6E6C"], [34, 96, "#F1E9D6"], [96, 116, "#8A7A60"], [116, 300, "#FFE3A8"], [300, 322, "#8A7A60"], [322, 372, "#EFE6D2"], [372, 392, "#E8654C"], [392, 512, "#1C7F7D"]];
    for (const [a, z, k] of b) { c.fillStyle = k; c.fillRect(0, a, 1024, z - a); }
    for (let i = 0; i < 260; i++) { const y = al(i) * 512, l = 160 + 640 * al(i * 3), x = (al(i * 5) * 1024 + (ph % 7) * 330) % 1024, f = y > 116 && y < 300; c.fillStyle = al(i * 7) > 0.5 ? `rgba(255,${f ? 246 : 255},${f ? 214 : 255},${f ? 0.4 : 0.16})` : `rgba(${f ? "120,60,20" : "10,20,30"},${f ? 0.16 : 0.13})`; for (const d of [0, -1024]) c.fillRect(x + d, y, l, 1 + 7 * al(i * 11)); }
    for (let i = 0; i < 7; i++) { const x = (60 + i * 150 + (ph % 7) * 330) % 1024, G = c.createLinearGradient(x, 0, x + 120, 0); G.addColorStop(0, "rgba(60,30,30,0)"); G.addColorStop(0.5, `rgba(${[90, 40, 60, 110][i % 4]},${[50, 70, 40, 60][i % 4]},60,0.5)`); G.addColorStop(1, "rgba(60,30,30,0)"); c.fillStyle = G; c.fillRect(x, 170 + 20 * (i % 3), 120, 130 - 20 * (i % 3)); }
  }, [1, 1]);
/** Ruban de lumière (additif), fondu aux deux bouts. */
export const texRuban = (rvb = "255,214,150"): THREE.CanvasTexture =>
  texture(`metro-ruban|${rvb}`, 512, 64, (c) => {
    c.clearRect(0, 0, 512, 64);
    for (let y = 0; y < 64; y++) { const v = Math.sin((PI * y) / 63) ** 1.5; const G = c.createLinearGradient(0, 0, 512, 0); G.addColorStop(0, `rgba(${rvb},0)`); G.addColorStop(0.3, `rgba(${rvb},${0.8 * v})`); G.addColorStop(0.75, `rgba(${rvb},${v})`); G.addColorStop(1, `rgba(${rvb},0)`); c.fillStyle = G; c.fillRect(0, y, 512, 1); }
  });
/** Reflet en biais d'une vitre. */
export const texReflet = (): THREE.CanvasTexture =>
  texture("metro-reflet", 512, 320, (c) => {
    c.clearRect(0, 0, 512, 320);
    for (const [x, l, a] of [[60, 70, 0.55], [150, 26, 0.4], [340, 110, 0.32]]) { const G = c.createLinearGradient(x, 0, x + l, 0); G.addColorStop(0, "rgba(220,240,255,0)"); G.addColorStop(0.5, `rgba(230,244,255,${a})`); G.addColorStop(1, "rgba(220,240,255,0)"); c.save(); c.transform(1, 0, -0.45, 1, 90, 0); c.fillStyle = G; c.fillRect(x, 0, l, 320); c.restore(); }
  });
/** Buée : nuage doux, trous de gouttes. */
export const texBuee = (): THREE.CanvasTexture =>
  texture("metro-buee", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) { const x = 128 + 70 * (al(i) - 0.5) * 1.4, y = 128 + 60 * (al(i * 3) - 0.5) * 1.4, r = 40 + 40 * al(i * 7), G = c.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, "rgba(235,244,255,0.24)"); G.addColorStop(1, "rgba(235,244,255,0)"); c.fillStyle = G; c.fillRect(0, 0, 256, 256); }
  });
/** Nappe vichy (rouge, bleu…), ourlet. */
export const texVichy = (coul: string, rep: [number, number] = [1, 1]): THREE.CanvasTexture =>
  texture(`metro-vichy|${coul}`, 256, 256, (c) => {
    c.fillStyle = "#EFE6D6"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = coul; c.globalAlpha = 0.52; for (let i = 0; i < 4; i++) { c.fillRect(i * 64, 0, 32, 256); c.fillRect(0, i * 64, 256, 32); }
    c.globalAlpha = 0.16; c.fillStyle = "#FFFFFF"; for (let i = 0; i < 128; i += 2) c.fillRect(0, i * 2, 256, 1);
    c.globalAlpha = 1;
  }, rep);
/** Le mot du frigo. */
export const texMot = (): THREE.CanvasTexture =>
  texture("metro-mot", 640, 640, (c) => {
    c.fillStyle = "#FFE98A"; c.fillRect(0, 0, 640, 640);
    const G = c.createLinearGradient(0, 0, 640, 640); G.addColorStop(0, "rgba(255,255,255,0.35)"); G.addColorStop(1, "rgba(180,120,0,0.18)"); c.fillStyle = G; c.fillRect(0, 0, 640, 640);
    c.fillStyle = "rgba(160,110,20,0.16)"; for (let i = 0; i < 5; i++) c.fillRect(30, 230 + i * 84, 580, 3);
    ecrire(c, "Tu m'manques,", 320, 268, 560, 112, "#23306A", undefined, MAIN, 700);
    ecrire(c, "au petit déj.", 320, 398, 540, 108, "#23306A", undefined, MAIN, 700);
    ecrire(c, "Jade", 440, 540, 220, 82, "#D8443A", undefined, MAIN, 700);
    c.fillStyle = "#D8443A"; c.beginPath(); c.moveTo(250, 566); c.bezierCurveTo(190, 520, 208, 484, 236, 492); c.bezierCurveTo(248, 495, 250, 506, 250, 510); c.bezierCurveTo(252, 500, 262, 492, 274, 492); c.bezierCurveTo(300, 494, 306, 526, 250, 566); c.fill();
  });
/** Couverture du gros livre : un métro vu de face, sans aucun nom. */
export const texLivre = (): THREE.CanvasTexture =>
  texture("metro-livre", 512, 660, (c) => {
    c.fillStyle = "#24408A"; c.fillRect(0, 0, 512, 660);
    c.fillStyle = "#1B3170"; c.fillRect(0, 0, 34, 660);
    ecrire(c, "CONDUIRE", 272, 78, 430, 92, "#FFE9A8"); ecrire(c, "UN MÉTRO", 272, 158, 400, 78, "#FFFFFF");
    c.fillStyle = "#101C44"; ell(c, 272, 420, 208, 200);
    c.fillStyle = "#F4EFE2"; plein(c, 142, 268, 260, 292, 54); c.fillStyle = "#1E8C8A"; plein(c, 142, 440, 260, 120, 34); c.fillStyle = "#F0654A"; c.fillRect(142, 432, 260, 16);
    c.fillStyle = "#1C2434"; plein(c, 170, 300, 204, 108, 24); c.fillStyle = "#9CD4E8"; plein(c, 182, 312, 180, 84, 16); c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(200, 320, 26, 68);
    c.fillStyle = "#FFE27A"; ell(c, 188, 500, 24, 24); ell(c, 356, 500, 24, 24); c.fillStyle = "#2A2E38"; c.fillRect(150, 560, 244, 20);
    c.strokeStyle = "#C8CCD4"; c.lineWidth = 10; c.beginPath(); c.moveTo(196, 582); c.lineTo(120, 660); c.moveTo(348, 582); c.lineTo(424, 660); c.stroke();
  });
/** Journal : colonnes illisibles, une photo grise. */
export const texJournal = (g = 0): THREE.CanvasTexture =>
  texture(`metro-journal|${g}`, 512, 640, (c) => {
    c.fillStyle = "#E4DECE"; c.fillRect(0, 0, 512, 640);
    c.fillStyle = "#3A3834"; for (let i = 0; i < 7; i++) c.fillRect(40 + i * 62, 38, 40 + 14 * al(i + g), 40);
    c.fillRect(30, 96, 452, 5); c.fillStyle = "#8E8A80"; c.fillRect(40, 122, 250, 170); c.fillStyle = "#6A665E"; ell(c, 130, 230, 60, 44); ell(c, 210, 210, 34, 60);
    c.fillStyle = "rgba(60,58,52,0.62)"; for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const y = (k === 2 ? 124 : 310) + i * 12.4; if (y > 610) break; c.fillRect(40 + k * 148 + (k === 2 ? 0 : 0), y, 128 * (0.78 + 0.22 * al(i + k * 30 + g)), 5); }
    user(c, 512, 640, 5 + g, 0.7);
  });
/** Cadran de l'horloge de quai (sans aiguilles). */
export const texCadran = (k = 1): THREE.CanvasTexture =>
  texture(`metro-cadran|${k}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); c.fillStyle = gris("#FFF6DE", k); ell(c, 256, 256, 252, 252);
    c.fillStyle = gris("#23283A", k * 1.2); for (let i = 0; i < 60; i++) { c.save(); c.translate(256, 256); c.rotate((i * PI) / 30); if (i % 5) c.fillRect(-3, -232, 6, 20); else c.fillRect(-9, -232, 18, 56); c.restore(); }
    if (k < 0.9) { c.fillStyle = "rgba(90,70,40,0.25)"; for (let i = 0; i < 8; i++) ell(c, 256 + 180 * (al(i) - 0.5) * 2, 256 + 180 * (al(i * 3) - 0.5) * 2, 30, 18, i); }
  });
/** Vieille affiche : couleurs passées, papier arraché, plus rien de lisible. */
export const texVieille = (g: number, k = 1): THREE.CanvasTexture =>
  texture(`metro-vieille|${g}|${k}`, 420, 560, (c) => {
    c.fillStyle = gris(["#C8B892", "#B8AE98", "#C4A88C"][g % 3], k); c.fillRect(0, 0, 420, 560);
    const col = [["#B0705A", "#8AA098"], ["#7E98A8", "#C8A060"], ["#A88A9A", "#8AA47A"]][g % 3];
    c.globalAlpha = 0.45; c.fillStyle = gris(col[0], k); ell(c, 210, 220, 130, 150); c.fillStyle = gris(col[1], k); c.fillRect(30, 330, 360, 120); c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { c.fillStyle = gris(i % 2 ? "#E4DAC0" : "#8A7C60", k, 0.7); c.beginPath(); const x = al(g * 9 + i) * 420, y = al(g * 7 + i * 3) * 560; c.moveTo(x, y); for (let q = 0; q < 6; q++) c.lineTo(x + 90 * (al(i * q + g) - 0.4), y + 26 * q * al(i + q)); c.closePath(); c.fill(); }
    user(c, 420, 560, g * 11, 1.4);
  });
/** Réclame de rame, sans un mot : 0 plage, 1 montagne, 2 croissant, 3 chat. */
export const texPub = (g: number): THREE.CanvasTexture =>
  texture(`metro-pub|${g}`, 512, 256, (c) => {
    const f = [["#7FD0E8", "#F6D48A"], ["#8FB8F0", "#5E8A6A"], ["#F6A65A", "#FFF0D2"], ["#C79AE0", "#F6E2F0"]][g % 4]; c.fillStyle = f[0]; c.fillRect(0, 0, 512, 256); c.fillStyle = f[1];
    if (g % 4 === 0) { c.fillRect(0, 170, 512, 86); c.fillStyle = "#FFF3B8"; ell(c, 400, 66, 36, 36); c.fillStyle = "#E8504A"; c.beginPath(); c.arc(150, 150, 74, PI, 0); c.fill(); c.fillStyle = "#FFF"; c.beginPath(); c.moveTo(150, 76); c.arc(150, 150, 74, PI * 1.38, PI * 1.62); c.fill(); c.fillStyle = "#7A5230"; c.fillRect(146, 150, 8, 74); }
    else if (g % 4 === 1) { c.fillRect(0, 196, 512, 60); c.fillStyle = "#5A6E9A"; for (const [x, w, h] of [[120, 170, 150], [300, 220, 180], [430, 150, 120]]) { c.beginPath(); c.moveTo(x - w / 2, 200); c.lineTo(x, 200 - h); c.lineTo(x + w / 2, 200); c.fill(); } c.fillStyle = "#FFF"; for (const [x, h] of [[120, 150], [300, 180], [430, 120]]) { c.beginPath(); c.moveTo(x - 24, 200 - h + 46); c.lineTo(x, 200 - h); c.lineTo(x + 26, 200 - h + 46); c.fill(); } }
    else if (g % 4 === 2) { ell(c, 256, 210, 210, 40); c.strokeStyle = "#B8661E"; c.lineWidth = 74; c.lineCap = "round"; c.beginPath(); c.arc(256, 200, 92, PI * 1.08, PI * 1.92); c.stroke(); c.strokeStyle = "#E8963A"; c.lineWidth = 52; c.stroke(); c.strokeStyle = "#B8661E"; c.lineWidth = 6; for (let i = 0; i < 6; i++) { const a = PI * (1.14 + 0.145 * i); c.beginPath(); c.moveTo(256 + 64 * Math.cos(a), 200 + 64 * Math.sin(a)); c.lineTo(256 + 122 * Math.cos(a + 0.06), 200 + 122 * Math.sin(a + 0.06)); c.stroke(); } }
    else { ell(c, 256, 250, 150, 60); c.fillStyle = "#4A3A5A"; ell(c, 256, 160, 74, 66); c.beginPath(); c.moveTo(190, 130); c.lineTo(196, 62); c.lineTo(244, 104); c.moveTo(322, 130); c.lineTo(316, 62); c.lineTo(268, 104); c.fill(); c.fillStyle = "#FFE27A"; ell(c, 230, 156, 13, 16); ell(c, 284, 156, 13, 16); c.fillStyle = "#F0A0B0"; ell(c, 257, 182, 7, 5); }
  });
/** Ciel par la fenêtre : 0 nuit de ville, 1 petit matin. */
export const texVille = (j: number): THREE.CanvasTexture =>
  texture(`metro-ville|${j}`, 512, 512, (c) => {
    const G = c.createLinearGradient(0, 0, 0, 512); (j ? ["#7FB2E8", "#FFD9A0", "#FFB98A"] : ["#0C1440", "#22347A", "#5A5A9A"]).forEach((k, i) => G.addColorStop(i / 2, k)); c.fillStyle = G; c.fillRect(0, 0, 512, 512);
    if (!j) { c.fillStyle = "#FFF"; for (let i = 0; i < 40; i++) ell(c, al(i) * 512, al(i * 3) * 260, 1.6 + 1.6 * al(i * 7), 1.6 + 1.6 * al(i * 7)); c.fillStyle = "#FFF3CF"; ell(c, 392, 96, 38, 38); c.fillStyle = "#15204F"; ell(c, 376, 86, 34, 34); }
    for (let i = 0; i < 9; i++) { const x = i * 60 - 10, h = 130 + 150 * al(i * 5); c.fillStyle = j ? ["#8A6A7A", "#7A6484", "#9A7484"][i % 3] : ["#121A3E", "#0E1534", "#182250"][i % 3]; c.fillRect(x, 512 - h, 64, h); for (let y = 512 - h + 16; y < 500; y += 30) for (const q of [12, 38]) { if (al(i * 41 + y + q) < (j ? 0.8 : 0.5)) continue; c.fillStyle = "#FFD98A"; c.fillRect(x + q, y, 13, 17); } }
  });
/** Halo rond de la couleur « r,g,b ». */
export const texRond = (rvb: string): THREE.CanvasTexture =>
  texture(`metro-rond|${rvb}`, 256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${rvb},1)`); g.addColorStop(0.3, `rgba(${rvb},0.5)`); g.addColorStop(0.65, `rgba(${rvb},0.14)`); g.addColorStop(1, `rgba(${rvb},0)`); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
/** Le rond de la lampe frontale sur une porte : bord net, cœur clair. */
export const texSpot = (): THREE.CanvasTexture =>
  texture("metro-spot", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 0, 128, 128, 126); g.addColorStop(0, "rgba(255,246,220,0.95)"); g.addColorStop(0.62, "rgba(255,238,196,0.75)"); g.addColorStop(0.84, "rgba(255,226,170,0.38)"); g.addColorStop(1, "rgba(255,220,160,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
/** Enseignes et petits panneaux du film (textes originaux, aucune marque, aucun réseau). */
export const texEnseigne = (g: "ferme" | "ouvert" | "papa" | "toi" | "sans" | "surprise", k = 1): THREE.CanvasTexture =>
  texture(`metro-ens|${g}|${k}`, 1024, g === "papa" ? 640 : g === "toi" ? 560 : g === "sans" || g === "surprise" ? 200 : 380, (c) => {
    const w = 1024, h = g === "papa" ? 640 : g === "toi" ? 560 : g === "sans" || g === "surprise" ? 200 : 380;
    if (g === "ferme" || g === "ouvert") {
      const o = g === "ouvert"; c.fillStyle = gris(o ? "#F6EBD0" : "#D8CDB0", k); plein(c, 0, 0, w, h, 60); c.fillStyle = gris(o ? "#1F9A6A" : "#B0382C", k); plein(c, 24, 24, w - 48, h - 48, 44);
      ecrire(c, o ? "OUVERT" : "FERMÉ", w / 2, h / 2 + 8, w - 150, 260, gris("#FFF6E0", k));
      if (!o) { for (let i = 0; i < 26; i++) { c.fillStyle = gris("#5A3A22", k, 0.35 + 0.4 * al(i)); ell(c, al(i * 3) * w, al(i * 7) * h, 8 + 30 * al(i * 5), 5 + 16 * al(i * 11), i); } }
    } else if (g === "papa") { // carton de livraison, feutre
      c.fillStyle = "#C99A62"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(90,50,10,0.13)"; for (let i = 0; i < 40; i++) c.fillRect(0, i * 17, w, 7); c.fillStyle = "#FFF3D2"; plein(c, 44, 44, w - 88, h - 88, 34);
      ecrire(c, "CHEZ", w / 2, 210, 520, 210, "#23306A"); ecrire(c, "PAPA", w / 2, 430, 800, 280, "#D8362E");
    } else if (g === "toi") {
      c.fillStyle = "#FFF6DC"; plein(c, 0, 0, w, h, 40); c.strokeStyle = "#D8362E"; c.lineWidth = 22; rr(c, 34, 34, w - 68, h - 68, 26); c.stroke(); ecrire(c, "POUR TOI", w / 2, h / 2 + 6, w - 170, 250, "#23306A");
    } else { // bandeau lumineux de la rame, points d'ambre
      c.fillStyle = "#0E0C0A"; c.fillRect(0, 0, w, h); ecrire(c, g === "sans" ? "SANS ARRÊT" : "ARRÊT SURPRISE", w / 2, h / 2 + 4, w - 90, 150, g === "sans" ? "#FFA21E" : "#FFD23A");
      c.fillStyle = "rgba(14,12,10,0.55)"; for (let x = 0; x < w; x += 10) c.fillRect(x, 0, 3, h); for (let y = 0; y < h; y += 10) c.fillRect(0, y, w, 3);
    }
  });
