/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — textures dessinées au canevas (aucune image externe, aucun logo,
 * aucune marque, compagnie inventée ou sans nom) : panneau de la RÈGLE, tableau DÉPARTS (vols inventés), écrans (vols, ANNONCE « PASSAGER LÉO — PRÉSENTEZ-VOUS
 * PORTE 7 », tableau à palettes orange « 13/12/2002 », palettes d'il y a vingt-quatre ans), écran du comptoir (« ***** »), enseignes lumineuses, carrelage,
 * message « Maman » sur le téléphone (cœur dessiné, pas d'émoji), voile chaud du souvenir. Les visages sont ceux du monde « projection ».
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86–90 % de la largeur).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, meler, texHalo, texOnde, texVisage, type Face } from "../projection/toile";

export { F, meler, texHalo, texOnde, texVisage, texture, type Face };
type Ctx = CanvasRenderingContext2D;
const MONO = `"DejaVu Sans Mono", "Liberation Mono", monospace`;

function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
function ajuste(c: Ctx, texte: string, largeur: number, max: number, police = POLICE, poids = "900"): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, o: { police?: string; poids?: string; align?: CanvasTextAlign; contour?: [string, number] } = {}): number {
  const t = ajuste(c, texte, largeur, max, o.police ?? POLICE, o.poids ?? "900");
  c.textAlign = o.align ?? "center";
  c.textBaseline = "middle";
  if (o.contour) {
    c.strokeStyle = o.contour[0];
    c.lineWidth = o.contour[1];
    c.lineJoin = "round";
    c.strokeText(texte, cx, cy);
  }
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
  return t;
}

// ================================================================== La règle
/** Panneau suspendu de la règle (rapport 1,6) : « NE RÉPONDEZ JAMAIS / À UNE ANNONCE / QUI PRONONCE / VOTRE PRÉNOM ». */
export const RATIO_REGLE = 1.6;
export function texRegle(): THREE.CanvasTexture {
  return texture("ae-regle", 1024, 640, (c) => {
    c.fillStyle = "#0C1A3A";
    c.fillRect(0, 0, 1024, 640);
    c.strokeStyle = "#FFC93A";
    c.lineWidth = 14;
    rr(c, 22, 22, 980, 596, 26);
    c.stroke();
    // pictogramme : haut-parleur barré
    const px = 512;
    const py = 92;
    c.fillStyle = "#FFFFFF";
    c.fillRect(px - 52, py - 18, 26, 36);
    c.beginPath();
    c.moveTo(px - 26, py - 18);
    c.lineTo(px + 6, py - 44);
    c.lineTo(px + 6, py + 44);
    c.lineTo(px - 26, py + 18);
    c.closePath();
    c.fill();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 7;
    for (const r of [26, 46]) {
      c.beginPath();
      c.arc(px + 10, py, r, -0.7, 0.7);
      c.stroke();
    }
    c.strokeStyle = "#E8323A";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(px - 2, py, 62, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(px - 46, py + 44);
    c.lineTo(px + 42, py - 44);
    c.stroke();
    ecrire(c, "NE RÉPONDEZ JAMAIS", 512, 232, 880, 104, "#FFFFFF");
    ecrire(c, "À UNE ANNONCE", 512, 342, 880, 104, "#FFFFFF");
    ecrire(c, "QUI PRONONCE", 512, 452, 880, 104, "#FFFFFF");
    ecrire(c, "VOTRE PRÉNOM", 512, 562, 880, 108, "#FFC93A");
  });
}

// ================================================================== Tableaux et écrans
export type EtatEcran = "vols" | "annonce" | "ancien" | "passe" | "noir";
const VOLS: Array<[string, string, string, string, string]> = [
  ["22:40", "ND 214", "LISBONNE", "4", "PARTI"],
  ["23:05", "ND 702", "MONTRÉAL", "9", "À L'HEURE"],
  ["23:15", "ND 330", "OSLO", "5", "RETARDÉ"],
  ["23:30", "ND 118", "NAPLES", "8", "À L'HEURE"],
  ["23:55", "ND 418", "NORDHAVEN", "7", "EMBARQUEMENT"],
  ["00:10", "ND 561", "DAKAR", "6", "À L'HEURE"],
];
const VOLS_2002: Array<[string, string, string, string]> = [
  ["21:50", "ND 027", "GENÈVE", "5"],
  ["22:25", "ND 140", "ALGER", "6"],
  ["23:10", "ND 311", "NORDHAVEN", "7"],
  ["23:40", "ND 055", "ATHÈNES", "8"],
];
function annonce(c: Ctx, w: number, h: number) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#6A0E16");
  g.addColorStop(1, "#3A0610");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#FFCC3A";
  c.lineWidth = Math.max(6, h * 0.03);
  c.strokeRect(h * 0.04, h * 0.04, w - h * 0.08, h * 0.92);
  ecrire(c, "PASSAGER LÉO", w / 2, h * 0.27, w * 0.86, h * 0.26, "#FFFFFF");
  ecrire(c, "PRÉSENTEZ-VOUS", w / 2, h * 0.55, w * 0.86, h * 0.2, "#FFFFFF");
  ecrire(c, "PORTE 7", w / 2, h * 0.79, w * 0.86, h * 0.22, "#FFCC3A");
}
/** Grille de palettes (tableau mécanique) : cellules sombres avec une fente horizontale, caractères orange. */
function palettes(c: Ctx, texte: string, x: number, y: number, cw: number, ch: number, couleur = "#FFA42A") {
  for (let i = 0; i < texte.length; i++) {
    const cx = x + i * cw;
    c.fillStyle = "#1A1714";
    rr(c, cx + cw * 0.06, y, cw * 0.88, ch, cw * 0.08);
    c.fill();
    c.fillStyle = "#2A2520";
    c.fillRect(cx + cw * 0.06, y, cw * 0.88, ch * 0.5);
    if (texte[i] !== " ") {
      c.font = `700 ${Math.round(ch * 0.78)}px ${MONO}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = couleur;
      c.fillText(texte[i], cx + cw / 2, y + ch * 0.53);
    }
    c.fillStyle = "rgba(0,0,0,0.85)";
    c.fillRect(cx + cw * 0.06, y + ch * 0.49, cw * 0.88, Math.max(2, ch * 0.035));
  }
}
function ancien(c: Ctx, w: number, h: number, titre = "PORTE 7") {
  c.fillStyle = "#0E0C0A";
  c.fillRect(0, 0, w, h);
  const n1 = titre.length;
  const cw1 = Math.min((w * 0.7) / n1, h * 0.17);
  palettes(c, titre, w / 2 - (cw1 * n1) / 2, h * 0.08, cw1, cw1 * 1.25, "#FFD24A");
  const date = "13/12/2002";
  const cw = (w * 0.88) / date.length;
  palettes(c, date, w / 2 - (cw * date.length) / 2, h * 0.44, cw, Math.min(h * 0.46, cw * 1.45));
}
function passe(c: Ctx, w: number, h: number) {
  c.fillStyle = "#0E0C0A";
  c.fillRect(0, 0, w, h);
  const cols = 22;
  const cw = (w * 0.94) / cols;
  const ch = cw * 1.3;
  const x0 = w * 0.03;
  palettes(c, "DEPARTS".padEnd(cols, " "), x0, h * 0.05, cw, ch, "#FFD24A");
  VOLS_2002.forEach((v, i) => {
    const l = `${v[0]} ${v[2].slice(0, 10).padEnd(10, " ")} ${v[3]}`.padEnd(cols, " ");
    palettes(c, l.slice(0, cols), x0, h * 0.05 + (i + 1) * (ch * 1.12), cw, ch);
  });
}
function vols(c: Ctx, w: number, h: number, titre = "DÉPARTS") {
  c.fillStyle = "#06122A";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#0E2A5A";
  c.fillRect(0, 0, w, h * 0.2);
  ecrire(c, titre, w * 0.05, h * 0.1, w * 0.5, h * 0.13, "#FFFFFF", { align: "left" });
  ecrire(c, "23:41", w * 0.95, h * 0.1, w * 0.2, h * 0.12, "#FFC93A", { align: "right" });
  const y0 = h * 0.27;
  const lh = (h * 0.7) / VOLS.length;
  const cx = [0.04, 0.17, 0.34, 0.72, 0.8].map((k) => k * w);
  VOLS.forEach((v, i) => {
    const y = y0 + i * lh + lh / 2;
    if (i % 2) {
      c.fillStyle = "rgba(255,255,255,0.05)";
      c.fillRect(0, y - lh / 2, w, lh);
    }
    const t = lh * 0.62;
    ecrire(c, v[0], cx[0], y, w * 0.12, t, "#FFFFFF", { align: "left", poids: "700" });
    ecrire(c, v[1], cx[1], y, w * 0.15, t, "#9FC4FF", { align: "left", poids: "700" });
    ecrire(c, v[2], cx[2], y, w * 0.36, t, "#FFFFFF", { align: "left", poids: "800" });
    ecrire(c, v[3], cx[3], y, w * 0.06, t, "#FFC93A", { align: "left", poids: "800" });
    ecrire(c, v[4], cx[4], y, w * 0.18, t * 0.9, v[4] === "RETARDÉ" ? "#FF7A6A" : v[4] === "EMBARQUEMENT" ? "#7CF0A0" : "#CFE0FF", { align: "left", poids: "700" });
  });
}
/** Grand tableau DÉPARTS du hall (rapport 12 : 4,2). */
export const RATIO_TABLEAU = 12 / 4.2;
export function texTableau(e: EtatEcran): THREE.CanvasTexture {
  const w = 1536;
  const h = Math.round(w / RATIO_TABLEAU);
  return texture(`ae-tab-${e}`, w, h, (c) => {
    if (e === "annonce") {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#6A0E16");
      g.addColorStop(1, "#3A0610");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#FFCC3A";
      c.lineWidth = 16;
      c.strokeRect(16, 16, w - 32, h - 32);
      ecrire(c, "PASSAGER LÉO", w / 2, h * 0.3, w * 0.86, h * 0.3, "#FFFFFF");
      ecrire(c, "PRÉSENTEZ-VOUS PORTE 7", w / 2, h * 0.7, w * 0.86, h * 0.26, "#FFCC3A");
    } else if (e === "ancien") ancien(c, w, h, "DEPARTS");
    else if (e === "passe") passe(c, w, h);
    else vols(c, w, h);
  });
}
/** Écran suspendu 16:9 (hall, couloir, terminal 2). */
export const RATIO_ECRAN = 16 / 9;
export function texEcran(e: EtatEcran, titre = "DÉPARTS"): THREE.CanvasTexture {
  return texture(`ae-ecr-${e}-${titre}`, 768, 432, (c) => {
    if (e === "annonce") annonce(c, 768, 432);
    else if (e === "ancien") ancien(c, 768, 432, "PORTE 7");
    else if (e === "passe") passe(c, 768, 432);
    else vols(c, 768, 432, titre);
  });
}
/** Écran de la porte 7 (rapport 16 : 9). */
export function texPorte7(e: EtatEcran): THREE.CanvasTexture {
  return texture(`ae-p7-${e}`, 1024, 576, (c) => {
    const w = 1024;
    const h = 576;
    if (e === "annonce") return annonce(c, w, h);
    if (e === "ancien") return ancien(c, w, h, "PORTE 7");
    if (e === "passe") return ancien(c, w, h, "PORTE 7");
    c.fillStyle = "#06122A";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#0E2A5A";
    c.fillRect(0, 0, w, h * 0.3);
    ecrire(c, "PORTE 7", w / 2, h * 0.16, w * 0.6, h * 0.2, "#FFFFFF");
    ecrire(c, "ND 418 · NORDHAVEN", w / 2, h * 0.47, w * 0.86, h * 0.13, "#FFFFFF", { poids: "800" });
    ecrire(c, "DÉPART 23:55", w / 2, h * 0.65, w * 0.86, h * 0.11, "#CFE0FF", { poids: "700" });
    ecrire(c, "EMBARQUEMENT", w / 2, h * 0.84, w * 0.86, h * 0.13, "#7CF0A0", { poids: "800" });
  });
}
/** Écran du comptoir d'enregistrement, tourné vers le voyageur : le nom ne s'affiche pas. */
export const RATIO_COMPTOIR = 16 / 10;
export function texComptoir(): THREE.CanvasTexture {
  return texture("ae-comptoir", 640, 400, (c) => {
    c.fillStyle = "#0A1A34";
    c.fillRect(0, 0, 640, 400);
    c.fillStyle = "#123A70";
    c.fillRect(0, 0, 640, 92);
    ecrire(c, "ENREGISTREMENT", 320, 46, 560, 52, "#FFFFFF");
    ecrire(c, "PASSAGER :", 320, 160, 560, 62, "#9FC4FF", { poids: "800" });
    ecrire(c, "*****", 320, 270, 560, 150, "#FFC93A", { police: MONO, poids: "700" });
    ecrire(c, "VOL ND 418 · PORTE 7", 320, 360, 560, 40, "#CFE0FF", { poids: "700" });
  });
}
/** Enseigne lumineuse (texte sur fond), rapport variable. */
export function texEnseigne(texte: string, fond = "#0C1A3A", encre = "#FFFFFF", w = 768, h = 192, accent?: string): THREE.CanvasTexture {
  return texture(`ae-ens-${texte}-${fond}-${encre}-${w}x${h}`, w, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, w, h);
    if (accent) {
      c.fillStyle = accent;
      c.fillRect(0, h - h * 0.08, w, h * 0.08);
    }
    ecrire(c, texte, w / 2, h * 0.5, w * 0.86, h * 0.66, encre);
  });
}
/** Carrelage clair et brillant (dalles, joints fins), pour les sols ; `n` dalles par côté. */
export function texCarrelage(fond: string, joint: string, n = 16): THREE.CanvasTexture {
  return texture(`ae-carr-${fond}-${joint}-${n}`, 1024, 1024, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 1024, 1024);
    const p = 1024 / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const v = ((i * 7 + j * 13) % 5) / 5;
        c.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * v})`;
        c.fillRect(i * p + 2, j * p + 2, p - 4, p - 4);
      }
    c.strokeStyle = joint;
    c.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      c.beginPath();
      c.moveTo(i * p, 0);
      c.lineTo(i * p, 1024);
      c.moveTo(0, i * p);
      c.lineTo(1024, i * p);
      c.stroke();
    }
  });
}
/** Téléphone : message de « Maman » (rapport 9 : 19,5 ; on n'en montre que la moitié haute utile). */
export const RATIO_TEL = 600 / 1000;
function coeur(c: Ctx, x: number, y: number, s: number, coul: string) {
  c.fillStyle = coul;
  c.beginPath();
  c.moveTo(x, y + s * 0.35);
  c.bezierCurveTo(x - s * 0.9, y - s * 0.25, x - s * 0.45, y - s * 0.95, x, y - s * 0.45);
  c.bezierCurveTo(x + s * 0.45, y - s * 0.95, x + s * 0.9, y - s * 0.25, x, y + s * 0.35);
  c.fill();
}
export function texTel(k: number): THREE.CanvasTexture {
  const q = Math.round(Math.min(1, Math.max(0, k)) * 4) / 4;
  return texture(`ae-tel-${q}`, 600, 1000, (c) => {
    c.fillStyle = "#0B0F18";
    c.fillRect(0, 0, 600, 1000);
    // en-tête de conversation
    c.fillStyle = "#151C2A";
    c.fillRect(0, 0, 600, 170);
    c.fillStyle = "#E8A0B8";
    c.beginPath();
    c.arc(92, 96, 50, 0, Math.PI * 2);
    c.fill();
    ecrire(c, "M", 92, 98, 70, 60, "#5A1A30");
    ecrire(c, "Maman", 170, 82, 380, 62, "#FFFFFF", { align: "left" });
    ecrire(c, "à l'arrivée", 170, 132, 380, 32, "#9AA6BC", { align: "left", poids: "600" });
    // bulle du message (apparaît : q)
    if (q > 0) {
      c.globalAlpha = q;
      const lignes = ["L'homme au", "manteau bleu", "avait tes yeux,", "tu sais."];
      c.fillStyle = "#2A3446";
      rr(c, 34, 250, 532, 470, 44);
      c.fill();
      lignes.forEach((l, i) => ecrire(c, l, 70, 330 + i * 96, 460, 70, "#FFFFFF", { align: "left", poids: "700" }));
      coeur(c, 470, 660, 62, "#FF4A6A");
      ecrire(c, "23:58", 540, 760, 200, 28, "#7A86A0", { align: "right", poids: "600" });
      c.globalAlpha = 1;
    }
    // barre de saisie
    c.fillStyle = "#1A2232";
    rr(c, 30, 900, 540, 70, 35);
    c.fill();
  });
}
/** Voile du souvenir : bords chauds et flous (transparent au centre), pour un plan collé à la caméra. */
export function texVoileSouvenir(): THREE.CanvasTexture {
  return texture("ae-voile", 512, 910, (c) => {
    c.clearRect(0, 0, 512, 910);
    const g = c.createRadialGradient(256, 470, 150, 256, 470, 560);
    g.addColorStop(0, "rgba(255,196,120,0)");
    g.addColorStop(0.55, "rgba(255,190,110,0.12)");
    g.addColorStop(0.8, "rgba(230,150,80,0.5)");
    g.addColorStop(1, "rgba(120,70,30,0.85)");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 910);
  });
}
/** Ciel de nuit (dégradé + lueur de la ville à l'horizon), pour le grand fond lointain. */
export function texCielNuit(): THREE.CanvasTexture {
  return texture("ae-ciel", 512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#050A1A");
    g.addColorStop(0.55, "#0E1C3A");
    g.addColorStop(0.82, "#2A3456");
    g.addColorStop(0.92, "#4A4658");
    g.addColorStop(1, "#1A1E2A");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 512;
      const y = (Math.sin(i * 37.3 + 1) * 0.5 + 0.5) * 300;
      c.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * ((i * 13) % 7) / 7})`;
      c.fillRect(x, y, 1.6, 1.6);
    }
  });
}
/** Reflets de vitre (additifs) : grandes diagonales douces, presque transparentes. */
export function texVerre(): THREE.CanvasTexture {
  return texture("ae-verre", 512, 256, (c) => {
    c.fillStyle = "#000000";
    c.fillRect(0, 0, 512, 256);
    for (const [x, w, a] of [[60, 50, 0.22], [150, 18, 0.16], [300, 70, 0.14], [420, 24, 0.2]] as Array<[number, number, number]>) {
      const g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, "rgba(140,170,220,0)");
      g.addColorStop(0.5, `rgba(160,190,240,${a})`);
      g.addColorStop(1, "rgba(140,170,220,0)");
      c.fillStyle = g;
      c.save();
      c.translate(x, 0);
      c.transform(1, 0, -0.5, 1, 0, 0);
      c.fillRect(0, 0, w, 256);
      c.restore();
    }
  });
}
