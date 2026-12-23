/** « Le chat à la cravate » (cravate) — textures au canevas (aucune image externe, aucune marque) : yeux du chat, échiquier, pendule, photos, enseignes, miroir, vitrines. */
import type * as THREE from "three";
import { MAIN, POLICE, ecrire, rr, texture, user, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); c.fill(); };

export type Yeux = { paup: number; pup: number; rx: number; ry: number; sour: number; humide: boolean; reflet: boolean };
/** Les yeux de Patate : amandes vertes et or, fente ou grande pupille ronde, paupière lourde et digne, « M » du tigré sur le front. */
export const texYeuxChat = (o: Yeux): THREE.CanvasTexture =>
  texture(`cra-yeux|${o.paup}|${o.pup}|${o.rx}|${o.ry}|${o.sour}|${o.humide ? 1 : 0}|${o.reflet ? 1 : 0}`, 780, 580, (c) => {
    c.clearRect(0, 0, 780, 580);
    // le M du front et les traits des tempes
    c.strokeStyle = "#A8481A"; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 30;
    c.beginPath(); c.moveTo(258, 118); c.lineTo(282, 20); c.stroke(); c.beginPath(); c.moveTo(522, 118); c.lineTo(498, 20); c.stroke();
    c.beginPath(); c.moveTo(390, 130); c.lineTo(390, 14); c.stroke(); c.lineWidth = 22;
    c.beginPath(); c.moveTo(336, 104); c.lineTo(340, 18); c.stroke(); c.beginPath(); c.moveTo(444, 104); c.lineTo(440, 18); c.stroke();
    c.lineWidth = 24; for (const s of [-1, 1]) for (const [y, d] of [[300, 0], [356, 26]]) { c.beginPath(); c.moveTo(390 + s * (326 - d * 0.4), y); c.lineTo(390 + s * 384, y + 16 + d * 0.3); c.stroke(); }
    for (const s of [-1, 1]) {
      const X = 390 + s * 190, Y = 262, A = 122, B = 122;
      c.save();
      // contour crème puis cerne sombre
      c.fillStyle = "#FFE2B4"; ell(c, X, Y + 4, A + 22, B + 20, s * 0.12);
      c.fillStyle = "#4A2212"; ell(c, X, Y, A + 9, B + 7, s * 0.1);
      c.beginPath(); c.ellipse(X, Y, A, B, s * 0.1, 0, PI * 2); c.clip();
      const g = c.createRadialGradient(X + o.rx * 34, Y + o.ry * 26, 12, X, Y, 128);
      g.addColorStop(0, "#F6F08A"); g.addColorStop(0.45, "#A8DC4C"); g.addColorStop(0.85, "#4E9A3A"); g.addColorStop(1, "#2C6428");
      c.fillStyle = g; c.fillRect(X - 150, Y - 150, 300, 300);
      c.strokeStyle = "rgba(255,255,220,0.28)"; c.lineWidth = 4;
      for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI + 0.1; c.beginPath(); c.moveTo(X + Math.cos(a) * 58, Y + Math.sin(a) * 58); c.lineTo(X + Math.cos(a) * (86 + 14 * al(i)), Y + Math.sin(a) * (86 + 14 * al(i))); c.stroke(); }
      const px = X + o.rx * 40, py = Y + o.ry * 32, pa = 20 + 62 * o.pup, pb = 88 - 4 * o.pup;
      c.fillStyle = "#120C10"; ell(c, px, py, pa, pb);
      if (o.reflet) { // la cravate bleue, toute petite, dans la pupille
        c.save(); c.beginPath(); c.ellipse(px, py, pa, pb, 0, 0, PI * 2); c.clip();
        c.fillStyle = "#3E78F2"; c.beginPath(); c.moveTo(px - 12, py - 40); c.lineTo(px + 12, py - 40); c.lineTo(px + 8, py - 22); c.lineTo(px + 24, py + 34); c.lineTo(px, py + 60); c.lineTo(px - 24, py + 34); c.lineTo(px - 8, py - 22); c.closePath(); c.fill();
        c.fillStyle = "#FFFFFF"; for (const [x, y] of [[-6, -8], [7, 6], [-9, 20], [8, 32], [-2, 44]]) ell(c, px + x, py + y, 4.5, 4.5); c.restore();
      }
      // ombre de la paupière, reflets
      const om = c.createLinearGradient(0, Y - B, 0, Y - B * 0.1); om.addColorStop(0, "rgba(30,10,0,0.5)"); om.addColorStop(1, "rgba(30,10,0,0)"); c.fillStyle = om; c.fillRect(X - 150, Y - 150, 300, 160);
      c.fillStyle = "#FFFFFF"; ell(c, px - 28, py - 34, o.humide ? 26 : 19, o.humide ? 30 : 23); c.fillStyle = "rgba(255,255,255,0.85)"; ell(c, px + 26, py + 34, 10, 12);
      if (o.humide) { c.fillStyle = "rgba(235,250,255,0.72)"; c.beginPath(); c.ellipse(X, Y + B - 6, A * 0.86, 24, 0, 0, PI * 2); c.fill(); c.fillStyle = "rgba(255,255,255,0.9)"; ell(c, X - s * 34, Y + B - 16, 22, 8); }
      // paupière du haut, penchée ; paupière du bas quand il ferme
      const yL = Y - B - 8 + 2 * (B + 8) * Math.min(1, o.paup * 0.96 + 0.02), pen = o.sour * 34 * (1 - o.paup * 0.7);
      if (o.paup < 0.98) {
        c.fillStyle = "#DE7A26"; c.beginPath(); c.moveTo(X - 160, Y - 170); c.lineTo(X + 160, Y - 170); c.lineTo(X + 160, yL - s * pen); c.quadraticCurveTo(X, yL - 14, X - 160, yL + s * pen); c.closePath(); c.fill();
        c.strokeStyle = "#4A2212"; c.lineWidth = 15; c.beginPath(); c.moveTo(X + 160, yL - s * pen); c.quadraticCurveTo(X, yL - 14, X - 160, yL + s * pen); c.stroke();
      } else { c.fillStyle = "#E88A34"; c.fillRect(X - 160, Y - 160, 320, 320); }
      c.restore();
      if (o.paup >= 0.98) { c.fillStyle = "#EE8C32"; ell(c, X, Y, A + 24, B + 22); c.strokeStyle = "#4A2212"; c.lineWidth = 17; c.beginPath(); c.moveTo(X - 96, Y + 12); c.quadraticCurveTo(X, Y + 74, X + 96, Y + 12); c.stroke(); }
    }
  });

/** Échiquier de bois, cases douces, filet. */
export const texPlateau = (use = true): THREE.CanvasTexture =>
  texture(`cra-plateau|${use ? 1 : 0}`, 1024, 1024, (c) => {
    c.fillStyle = "#5A3218"; c.fillRect(0, 0, 1024, 1024);
    const m = 56, e = (1024 - 2 * m) / 8;
    c.fillStyle = "#E8C07A"; c.fillRect(m - 8, m - 8, 1024 - 2 * m + 16, 1024 - 2 * m + 16);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      c.fillStyle = (i + j) % 2 ? "#F4DDB0" : "#8E5630"; c.fillRect(m + i * e, m + j * e, e, e);
      c.strokeStyle = (i + j) % 2 ? "rgba(170,120,60,0.22)" : "rgba(50,20,5,0.25)"; c.lineWidth = 2;
      for (let k = 0; k < 6; k++) { const y = m + j * e + 8 + k * 18 + 6 * al(i * 9 + j * 5 + k); c.beginPath(); c.moveTo(m + i * e, y); c.lineTo(m + i * e + e, y + 4 * (al(k + i) - 0.5)); c.stroke(); }
    }
    if (use) user(c, 1024, 1024, 7, 0.7);
  });
/** Damier infini (4 × 4 cases, répété). */
export const texDamier = (n: number): THREE.CanvasTexture =>
  texture(`cra-damier|${n}`, 512, 512, (c) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#F2DDB4" : "#7E4A2C"; c.fillRect(i * 256, j * 256, 256, 256); c.strokeStyle = (i + j) % 2 ? "rgba(170,120,60,0.2)" : "rgba(40,15,5,0.28)"; c.lineWidth = 3; for (let k = 0; k < 9; k++) { const y = j * 256 + 14 + k * 28; c.beginPath(); c.moveTo(i * 256, y); c.lineTo(i * 256 + 256, y + 8 * (al(k + i * 3) - 0.5)); c.stroke(); } } }, [n, n]);

/** Cadran rond de la pendule : heure et minutes, chiffres sans empattement. */
export const texPendule = (h: number, m: number): THREE.CanvasTexture =>
  texture(`cra-pend|${h}|${m}`, 640, 640, (c) => {
    c.clearRect(0, 0, 640, 640); c.translate(320, 320); c.fillStyle = "#7E2418"; ell(c, 0, 0, 316, 316); c.fillStyle = "#FFF6E0"; ell(c, 0, 0, 298, 298);
    for (let i = 0; i < 60; i++) { const a = (i / 60) * 2 * PI, g = i % 5 === 0; c.strokeStyle = "#33241E"; c.lineCap = "round"; c.lineWidth = g ? 12 : 4; c.beginPath(); c.moveTo(Math.sin(a) * (g ? 258 : 272), -Math.cos(a) * (g ? 258 : 272)); c.lineTo(Math.sin(a) * 282, -Math.cos(a) * 282); c.stroke(); }
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * 2 * PI; ecrire(c, String(i), Math.sin(a) * 208, -Math.cos(a) * 208 + 4, 110, i === 6 ? 92 : 70, i === 6 ? "#D8341E" : "#33241E", undefined, POLICE, 800); }
    const main = (a: number, l: number, w: number, k: string) => { c.save(); c.rotate(a); c.fillStyle = k; rr(c, -w / 2, -l, w, l + 40, w / 2); c.fill(); c.restore(); };
    main(((h % 12) / 12 + m / 720) * 2 * PI, 138, 30, "#241A18"); main((m / 60) * 2 * PI, 220, 20, "#241A18"); c.fillStyle = "#D8341E"; ell(c, 0, 0, 25, 25); c.setTransform(1, 0, 0, 1, 0, 0);
  });

const bonhomme = (c: Ctx, x: number, y: number, e: number, o: { peau: string; poil: string; haut: string; cravate?: boolean; moustache?: string; chauve?: boolean }): void => {
  c.fillStyle = o.haut; rr(c, x - 92 * e, y + 84 * e, 184 * e, 190 * e, 26 * e); c.fill();
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.moveTo(x - 32 * e, y + 84 * e); c.lineTo(x + 32 * e, y + 84 * e); c.lineTo(x, y + 150 * e); c.fill();
  if (o.cravate) { c.fillStyle = "#2459D6"; c.beginPath(); c.moveTo(x - 14 * e, y + 92 * e); c.lineTo(x + 14 * e, y + 92 * e); c.lineTo(x + 22 * e, y + 204 * e); c.lineTo(x, y + 230 * e); c.lineTo(x - 22 * e, y + 204 * e); c.fill(); c.fillStyle = "#FFF"; for (const [a, b] of [[-4, 118], [6, 140], [-8, 164], [8, 186], [-2, 208]]) ell(c, x + a * e, y + b * e, 4.4 * e, 4.4 * e); }
  c.fillStyle = o.peau; rr(c, x - 72 * e, y - 72 * e, 144 * e, 156 * e, 22 * e); c.fill();
  c.fillStyle = o.poil; if (o.chauve) { for (const s of [-1, 1]) { rr(c, x + s * 66 * e - 14 * e, y - 40 * e, 28 * e, 74 * e, 10 * e); c.fill(); } } else { rr(c, x - 80 * e, y - 90 * e, 160 * e, 56 * e, 20 * e); c.fill(); rr(c, x - 82 * e, y - 72 * e, 22 * e, 66 * e, 8 * e); c.fill(); rr(c, x + 60 * e, y - 72 * e, 22 * e, 66 * e, 8 * e); c.fill(); }
  c.strokeStyle = "#2A1A14"; c.lineWidth = 8 * e; c.lineCap = "round"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 32 * e, y + 6 * e, 15 * e, PI * 1.12, PI * 1.88); c.stroke(); }
  if (o.moustache) { c.fillStyle = o.moustache; rr(c, x - 40 * e, y + 30 * e, 80 * e, 20 * e, 10 * e); c.fill(); }
  c.beginPath(); c.arc(x, y + 44 * e, 22 * e, 0.25, PI - 0.25); c.stroke();
};
/** Photos : 0 = les deux amis et l'échiquier ; 1 = jeunes ; 2 = Marcel et son chaton ; 3 = un paysage. */
export const texPhoto = (n: number): THREE.CanvasTexture =>
  texture(`cra-photo|${n}`, 640, 512, (c) => {
    const G = c.createLinearGradient(0, 0, 0, 512); [["#F2D8A8", "#C89A64"], ["#E4D2B0", "#A88C68"], ["#BCD8E4", "#88A87A"], ["#A8D4F0", "#F2E2B0"]][n].forEach((k, i) => G.addColorStop(i, k)); c.fillStyle = G; c.fillRect(0, 0, 640, 512);
    if (n === 3) { c.fillStyle = "#5E9A5A"; ell(c, 150, 470, 330, 170); c.fillStyle = "#7AB464"; ell(c, 520, 500, 330, 170); c.fillStyle = "#FFE9A0"; ell(c, 470, 120, 54, 54); return; }
    const gris = n === 1;
    if (n < 2) {
      bonhomme(c, 190, 190, 1.05, { peau: gris ? "#E0C8A6" : "#EDBE96", poil: gris ? "#4A3A2C" : "#F4F2EE", haut: gris ? "#6A6050" : "#7A8A4E", moustache: gris ? "#4A3A2C" : "#F4F2EE" });
      bonhomme(c, 450, 180, 1.1, { peau: gris ? "#D8BC98" : "#E2AE88", poil: gris ? "#2E261E" : "#D8D4CC", haut: gris ? "#4E4A44" : "#3E4A6A", cravate: true, chauve: !gris });
      c.fillStyle = "#6A3E20"; c.fillRect(150, 420, 340, 92); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#F4DDB0" : "#8E5630"; c.fillRect(200 + i * 30, 424 + j * 22, 30, 22); }
    } else {
      bonhomme(c, 250, 180, 1.2, { peau: "#E2AE88", poil: "#D8D4CC", haut: "#3E4A6A", cravate: true, chauve: true });
      c.fillStyle = "#F08A2E"; rr(c, 408, 300, 130, 110, 26); c.fill(); c.beginPath(); c.moveTo(414, 320); c.lineTo(424, 256); c.lineTo(462, 304); c.fill(); c.beginPath(); c.moveTo(532, 320); c.lineTo(522, 256); c.lineTo(484, 304); c.fill(); rr(c, 424, 400, 100, 112, 26); c.fill();
      c.fillStyle = "#1C1412"; for (const s of [-1, 1]) ell(c, 473 + s * 28, 350, 13, 16); c.fillStyle = "#FFF0DA"; ell(c, 473, 384, 30, 18); c.fillStyle = "#E86A78"; ell(c, 473, 374, 9, 6);
    }
    user(c, 640, 512, n * 11, 0.7);
  });
/** Enseigne lumineuse de la maison de retraite. */
export const texTilleuls = (): THREE.CanvasTexture =>
  texture("cra-tilleuls", 1024, 384, (c) => {
    c.fillStyle = "#1E4A3C"; c.fillRect(0, 0, 1024, 384); c.strokeStyle = "#F2D48A"; c.lineWidth = 10; rr(c, 20, 20, 984, 344, 30); c.stroke();
    ecrire(c, "LES TILLEULS", 512, 158, 850, 150, "#FFE9B0", undefined, POLICE, 800); ecrire(c, "Maison de retraite", 512, 286, 640, 74, "#F6F2E2", undefined, POLICE, 600);
    c.fillStyle = "#8CC46A"; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ell(c, 512 + s * (380 + i * 26), 286 - i * 10, 20, 12, s * 0.6);
  });
/** Plaque de porte. */
export const texPlaque = (n: string): THREE.CanvasTexture => texture(`cra-plaque|${n}`, 256, 200, (c) => { c.fillStyle = "#F6EFD9"; c.fillRect(0, 0, 256, 200); c.strokeStyle = "#B8863A"; c.lineWidth = 14; rr(c, 12, 12, 232, 176, 20); c.stroke(); ecrire(c, n, 128, 106, 190, 136, "#3A2A20", undefined, POLICE, 800); });
export const texAccueil = (): THREE.CanvasTexture => texture("cra-accueil", 640, 160, (c) => { c.fillStyle = "#8E5630"; c.fillRect(0, 0, 640, 160); ecrire(c, "ACCUEIL", 320, 86, 560, 104, "#FFF2D0", undefined, POLICE, 800); });
/** Banderole faite main par les résidents. */
export const texFetes = (): THREE.CanvasTexture => texture("cra-fetes", 1024, 200, (c) => { c.clearRect(0, 0, 1024, 200); const K = ["#E84A4A", "#F2B83A", "#3AA66A", "#3A86D8"], t = "BONNES FÊTES", w = 80; [...t].forEach((l, i) => { if (l === " ") return; const x = 34 + i * w; c.save(); c.translate(x + w / 2, 104 + 10 * Math.sin(i)); c.rotate(0.07 * Math.sin(i * 2)); c.fillStyle = K[i % 4]; rr(c, -36, -58, 72, 116, 10); c.fill(); ecrire(c, l, 0, 5, 62, 82, "#FFFFFF", undefined, MAIN, 800); c.restore(); }); });
/** Vitrine chaude et ses étagères (boulangerie, jouets, livres). */
export const texVitrine = (n: number): THREE.CanvasTexture =>
  texture(`cra-vitr|${n}`, 768, 512, (c) => {
    const G = c.createRadialGradient(384, 190, 20, 384, 256, 480); G.addColorStop(0, "#FFF0C0"); G.addColorStop(0.6, "#F6B860"); G.addColorStop(1, "#B8662E"); c.fillStyle = G; c.fillRect(0, 0, 768, 512);
    const K = [["#C8783A", "#E8A85A", "#8E4E22"], ["#E84A4A", "#3A86D8", "#F2C83A", "#3AA66A"], ["#8E2E3E", "#2E5A8E", "#D8A03A", "#3E7A5A"]][n % 3];
    for (let r = 0; r < 3; r++) { const y = 170 + r * 150; c.fillStyle = "#6A3E20"; c.fillRect(20, y, 728, 14); for (let i = 0; i < 11; i++) { const x = 50 + i * 63, h = 40 + 60 * al(i * 3 + r * 7 + n); c.fillStyle = K[(i + r) % K.length]; if (n % 3 === 0) ell(c, x + 20, y - h * 0.4, 29, h * 0.42); else if (n % 3 === 1) { if (i % 2) ell(c, x + 20, y - 26, 26, 26); else { rr(c, x, y - h, 46, h, 6); c.fill(); } } else { rr(c, x, y - h - 20, 26 + 22 * al(i + r), h + 20, 3); c.fill(); } } }
    c.strokeStyle = "#3A2216"; c.lineWidth = 18; c.strokeRect(9, 9, 750, 494);
  });
export const texEnseigne = (t: string, fond: string): THREE.CanvasTexture => texture(`cra-ens|${t}|${fond}`, 1024, 176, (c) => { c.fillStyle = fond; c.fillRect(0, 0, 1024, 176); ecrire(c, t, 512, 94, 900, 116, "#FFF2D0", undefined, POLICE, 800); });
/** Petit panneau : une à trois lignes, `craie` = écrit à la main sur ardoise. `r` = largeur / hauteur. */
export const texSigne = (l: string[], fond: string, encre: string, r: number, craie = false): THREE.CanvasTexture =>
  texture(`cra-signe|${l.join("|")}|${fond}|${encre}|${r}|${craie}`, 768, Math.round(768 / r), (c) => {
    const h = Math.round(768 / r), p = (h * 0.8) / l.length; c.fillStyle = fond; c.fillRect(0, 0, 768, h); if (!craie) { c.strokeStyle = encre; c.lineWidth = 12; rr(c, 18, 18, 732, h - 36, 26); c.stroke(); }
    l.forEach((x, i) => ecrire(c, x, 384, h * 0.1 + p * (i + 0.54), craie ? 700 : 650, Math.min(p * 0.92, 210), craie && i === l.length - 1 ? "#FFD94A" : encre, undefined, craie ? MAIN : POLICE, 800));
  });
/** Cadre de l'accueil : le visiteur du mois est un chat en cravate. */
export const texVisiteur = (): THREE.CanvasTexture =>
  texture("cra-visiteur", 640, 760, (c) => {
    c.fillStyle = "#FFF6E0"; c.fillRect(0, 0, 640, 760); ecrire(c, "VISITEUR", 320, 78, 580, 124, "#B8322E", undefined, POLICE, 800); ecrire(c, "DU MOIS", 320, 196, 540, 116, "#B8322E", undefined, POLICE, 800);
    c.fillStyle = "#4A9AA8"; rr(c, 60, 268, 520, 450, 22); c.fill(); c.save(); rr(c, 60, 268, 520, 450, 22); c.clip();
    c.fillStyle = "#F0882A"; rr(c, 190, 590, 260, 200, 50); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(320 + s * 142, 420); c.lineTo(320 + s * 128, 306); c.lineTo(320 + s * 44, 372); c.fill(); } rr(c, 172, 364, 296, 220, 44); c.fill();
    c.fillStyle = "#C8481E"; for (const x of [-34, 0, 34]) { rr(c, 320 + x - 8, 372, 16, 56, 8); c.fill(); }
    for (const s of [-1, 1]) { c.fillStyle = "#FFF2D8"; ell(c, 320 + s * 68, 462, 46, 46); c.fillStyle = "#6CB83A"; ell(c, 320 + s * 68, 464, 37, 37); c.fillStyle = "#141210"; ell(c, 320 + s * 68, 466, 17, 27); c.fillStyle = "#E0761E"; c.fillRect(320 + s * 68 - 48, 412, 96, 32); c.fillStyle = "#FFFFFF"; ell(c, 320 + s * 34, 538, 42, 30); }
    c.fillStyle = "#F06A7A"; ell(c, 320, 516, 17, 12); c.fillStyle = "#2A58C8"; c.beginPath(); c.moveTo(294, 596); c.lineTo(346, 596); c.lineTo(334, 630); c.lineTo(362, 740); c.lineTo(278, 740); c.lineTo(306, 630); c.fill(); c.fillStyle = "#FFFFFF"; for (const [x, y] of [[308, 660], [334, 676], [306, 700], [336, 712], [320, 612]]) ell(c, x, y, 7, 7);
    c.restore();
  });
/** Feu piéton : bonhomme rouge arrêté ou vert qui marche. */
export const texPieton = (vert: boolean): THREE.CanvasTexture =>
  texture(`cra-pieton|${vert ? 1 : 0}`, 256, 512, (c) => {
    c.fillStyle = "#0C1016"; c.fillRect(0, 0, 256, 512);
    for (const [y, on, k, marche] of [[128, !vert, "#FF3A2E", false], [384, vert, "#3AF08A", true]] as Array<[number, boolean, string, boolean]>) {
      c.fillStyle = on ? k : "#2A2E36"; if (on) { c.shadowColor = k; c.shadowBlur = 30; } ell(c, 128, y - 78, 21, 21); c.strokeStyle = c.fillStyle; c.lineCap = "round"; c.lineWidth = 34; c.beginPath(); c.moveTo(128, y - 34); c.lineTo(128, y + 18); c.stroke(); c.lineWidth = 20;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128 + s * 8, y + 20); c.lineTo(128 + s * (marche ? 42 : 11), y + 86); c.stroke(); c.beginPath(); c.moveTo(128 + s * 12, y - 36); c.lineTo(128 + s * (marche ? 50 : 30), y + 14); c.stroke(); } c.shadowBlur = 0;
    }
  });
/** Reflets en biais sur le miroir. */
export const texReflets = (): THREE.CanvasTexture =>
  texture("cra-reflets", 512, 768, (c) => {
    c.clearRect(0, 0, 512, 768);
    for (const [x, l, a] of [[60, 80, 0.16], [168, 24, 0.13], [390, 46, 0.1]]) { const q = c.createLinearGradient(x, 0, x + l, 0); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(0.5, `rgba(240,248,255,${a})`); q.addColorStop(1, "rgba(255,255,255,0)"); c.save(); c.transform(1, 0, -0.4, 1, 180, 0); c.fillStyle = q; c.fillRect(x, -20, l, 820); c.restore(); }
  });
/** Halo « r,g,b ». */
export const texHaloDe = (rvb: string): THREE.CanvasTexture => texture(`cra-halo|${rvb}`, 256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, `rgba(${rvb},1)`); g.addColorStop(0.25, `rgba(${rvb},0.55)`); g.addColorStop(0.55, `rgba(${rvb},0.18)`); g.addColorStop(1, `rgba(${rvb},0)`); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
/** Nuit bleue derrière une vitre : ciel, toits enneigés, fenêtres au loin. */
export const texNuit = (): THREE.CanvasTexture =>
  texture("cra-nuit", 768, 768, (c) => {
    const G = c.createLinearGradient(0, 0, 0, 768); G.addColorStop(0, "#16245A"); G.addColorStop(0.6, "#3A4E96"); G.addColorStop(1, "#7A86C0"); c.fillStyle = G; c.fillRect(0, 0, 768, 768);
    c.fillStyle = "#F4F0DC"; ell(c, 590, 130, 44, 44); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * al(i)})`; ell(c, al(i * 3) * 768, al(i * 5) * 420, 2.4, 2.4); }
    for (let i = 0; i < 6; i++) { const x = i * 138 - 30, h = 180 + 130 * al(i * 7); c.fillStyle = i % 2 ? "#1E2A56" : "#263466"; c.fillRect(x, 768 - h, 142, h); c.fillStyle = "#DCE6FF"; c.beginPath(); c.moveTo(x - 12, 768 - h); c.lineTo(x + 71, 768 - h - 72); c.lineTo(x + 154, 768 - h); c.lineTo(x + 154, 768 - h + 16); c.lineTo(x - 12, 768 - h + 16); c.fill(); for (let k = 0; k < 4; k++) if (al(i * 11 + k) > 0.3) { c.fillStyle = "#FFC868"; c.fillRect(x + 28 + (k % 2) * 56, 768 - h + 50 + Math.floor(k / 2) * 74, 32, 40); } }
  });
