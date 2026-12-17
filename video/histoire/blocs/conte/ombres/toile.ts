/**
 * « Règle n°12 » (ombres) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde « fleurs ».
 * Ici : texte d'accroche, plaque émaillée « RÈGLE N°12 : TIENS TON OMBRE EN LAISSE » (turquoise, liseré cuivre), affiche « RÈGLE N°13 / DEMAIN »,
 * enseigne « MERCERIE », briques (six teintes), pavés de quai, ardoises, cadran solaire (chiffres romains), halo et étoile (repris de « plomb »).
 * Tout texte est MESURÉ (≤ 86 % de la largeur de sa texture).
 */
import * as THREE from "three";
import { POLICE, texture, texVisage, type VisageSpec } from "../fleurs/toile";
import { texEtoile, texHalo } from "../plomb/toile";
import { MURS } from "./monde";

export { texEtoile, texHalo, texVisage, type VisageSpec };
type Ctx = CanvasRenderingContext2D;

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
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900): number {
  let t = max;
  c.font = `${poids} ${t}px ${POLICE}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${POLICE}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, poids = 900) {
  ajuste(c, texte, largeur, max, poids);
  c.fillStyle = couleur;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(texte, cx, cy);
}
const hx = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ------------------------------------------------------------------ Accroche (collée à la caméra)
export const RATIO_ACCROCHE = 1024 / 560;
export function texAccroche(): THREE.CanvasTexture {
  return texture("om-accroche", 1024, 560, (c) => {
    c.clearRect(0, 0, 1024, 560);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [
      ["RÈGLE N°12", "#FFB24A", 96, 150],
      ["TIENS TON OMBRE", "#FFFFFF", 268, 112],
      ["EN LAISSE", "#FFFFFF", 388, 112],
    ];
    for (const [t, col, y, max] of L) {
      ajuste(c, t, 860, max);
      c.strokeStyle = "#150C1E";
      c.lineWidth = 26;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}

// ------------------------------------------------------------------ Plaques émaillées (fond turquoise, liseré cuivre)
export function texPlaque(cle: string, lignes: Array<[string, number, string]>, w = 1024, h = 640): THREE.CanvasTexture {
  return texture(`om-plaque|${cle}`, w, h, (c) => {
    c.fillStyle = "#B8733A";
    rr(c, 0, 0, w, h, h * 0.07);
    c.fill();
    c.fillStyle = "#14706E";
    rr(c, h * 0.035, h * 0.035, w - h * 0.07, h - h * 0.07, h * 0.055);
    c.fill();
    c.strokeStyle = "#F2E6CC";
    c.lineWidth = h * 0.014;
    rr(c, h * 0.075, h * 0.075, w - h * 0.15, h - h * 0.15, h * 0.045);
    c.stroke();
    // petite silhouette tenue en laisse (pictogramme inventé) dans les coins
    for (const s of [-1, 1]) {
      const x = w / 2 + s * (w / 2 - h * 0.16);
      const y = h * 0.17;
      c.fillStyle = "#F2E6CC";
      c.beginPath();
      c.arc(x, y - 14, 9, 0, Math.PI * 2);
      c.fill();
      c.fillRect(x - 7, y - 4, 14, 26);
    }
    const tot = lignes.reduce((a, [, k]) => a + k, 0);
    let y = h * 0.12;
    const H = h * 0.76;
    for (const [t, k, col] of lignes) {
      const lh = (H * k) / tot;
      ecrire(c, t, w / 2, y + lh / 2, w * 0.78, lh * 0.8, col);
      y += lh;
    }
  });
}
export const RATIO_R12 = 1024 / 640;
export const texRegle12 = () =>
  texPlaque("r12", [
    ["RÈGLEMENT DE LA VILLE", 0.62, "#F2E6CC"],
    ["RÈGLE N°12", 1.45, "#FFC266"],
    ["TIENS TON OMBRE", 0.95, "#FFFFFF"],
    ["EN LAISSE", 0.95, "#FFFFFF"],
  ]);
export const RATIO_R13 = 1024 / 600;
export const texRegle13 = () => texPlaque("r13", [["RÈGLE N°13", 1.5, "#FFC266"], ["DEMAIN", 1.05, "#FFFFFF"]], 1024, 600);

/** Enseigne de la mercerie (lettres crème sur bois turquoise sombre). */
export const RATIO_MERCERIE = 1024 / 220;
export function texMercerie(): THREE.CanvasTexture {
  return texture("om-mercerie", 1024, 220, (c) => {
    c.fillStyle = "#1C4A4C";
    rr(c, 0, 0, 1024, 220, 26);
    c.fill();
    c.strokeStyle = "#C88A48";
    c.lineWidth = 8;
    rr(c, 12, 12, 1000, 196, 18);
    c.stroke();
    ecrire(c, "MERCERIE", 512, 114, 820, 140, "#F4E8CE");
  });
}

// ------------------------------------------------------------------ Briques, pavés, ardoises
/** Briques d'une façade (teinte `i` de MURS) : rangs décalés, joints clairs, briques plus ou moins cuites. Répétée. */
export function texBrique(i: number, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `om-brique|${i}`,
    256,
    256,
    (c) => {
      const [r, g, b] = hx(MURS[i % MURS.length]);
      c.fillStyle = "#D9C8AC";
      c.fillRect(0, 0, 256, 256);
      const bh = 256 / 12;
      const bw = 256 / 4;
      for (let j = 0; j < 12; j++)
        for (let k = -1; k < 5; k++) {
          const x = k * bw + (j % 2 ? bw / 2 : 0);
          const v = al(j * 17 + k * 5 + i * 31) - 0.5;
          const s = 1 + v * 0.22;
          c.fillStyle = `rgb(${Math.round(Math.min(255, r * s))},${Math.round(Math.min(255, g * s))},${Math.round(Math.min(255, b * s))})`;
          c.fillRect(x + 2, j * bh + 2, bw - 4, bh - 3);
        }
    },
    rep,
  );
}
/** Pavés des quais et de la place (gris rosé et ocre, en éventail serré). Répétée. */
export function texPave(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "om-pave",
    512,
    512,
    (c) => {
      c.fillStyle = "#6E5A4C";
      c.fillRect(0, 0, 512, 512);
      const n = 12;
      const s = 512 / n;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n + 1; i++) {
          const x = i * s - (j % 2 ? s / 2 : 0);
          const v = al(i * 13 + j * 7);
          const ocre = al(i * 5 + j * 11) > 0.7;
          c.fillStyle = ocre ? `rgb(${Math.round(196 + 26 * v)},${Math.round(150 + 20 * v)},${Math.round(104 + 16 * v)})` : `rgb(${Math.round(178 + 30 * v)},${Math.round(160 + 26 * v)},${Math.round(146 + 22 * v)})`;
          rr(c, x + 2.5, j * s + 2.5, s - 5, s - 5, 7);
          c.fill();
        }
    },
    rep,
  );
}
/** Dalles de pierre claire (cadran solaire, margelles). */
export function texCadranSolaire(): THREE.CanvasTexture {
  return texture("om-cadran", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = "#E6D6B6";
    c.beginPath();
    c.arc(256, 256, 252, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#8A5A34";
    c.lineWidth = 10;
    c.beginPath();
    c.arc(256, 256, 236, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 3;
    c.beginPath();
    c.arc(256, 256, 120, 0, Math.PI * 2);
    c.stroke();
    // heures du jour en demi-cercle (côté nord du cadran), chiffres romains cuivrés
    const R = ["VI", "VII", "VIII", "IX", "X", "XI", "XII", "I", "II", "III", "IIII", "V", "VI"];
    c.fillStyle = "#7A4A2A";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < R.length; i++) {
      const a = Math.PI + (i / (R.length - 1)) * Math.PI;
      const x = 256 + Math.cos(a) * 190;
      const y = 256 + Math.sin(a) * 190;
      c.font = `800 34px ${POLICE}`;
      c.fillText(R[i], x, y);
      c.save();
      c.strokeStyle = "rgba(122,74,42,0.6)";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * 128, 256 + Math.sin(a) * 128);
      c.lineTo(256 + Math.cos(a) * 160, 256 + Math.sin(a) * 160);
      c.stroke();
      c.restore();
    }
  });
}
/** Eau du canal : vert-bleu sombre, petites rides claires. Répétée. */
export function texEau(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "om-eau",
    256,
    256,
    (c) => {
      c.fillStyle = "#24525A";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 160; i++) {
        const v = al(i * 3.3);
        c.fillStyle = v > 0.5 ? "rgba(140,210,210,0.18)" : "rgba(10,30,40,0.25)";
        c.fillRect(al(i * 7.1) * 256, al(i * 9.7) * 256, 10 + 22 * al(i * 2.9), 2);
      }
    },
    rep,
  );
}
