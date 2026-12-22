/**
 * « Règle n°19 » (rires) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : visages en 512 px (rire vrai, rire FORCÉ,
 * larmes qui coulent, dent en moins, lunettes, moustache tombante, bulles de savon), couverture du livre « 100 BLAGUES », pyjama à dinosaures,
 * étoiles de la robe de chambre, panneau n°19, affiche n°20, accroche, rais de lumière, bâtons à la craie. Tout texte est MESURÉ (≤ 86 %).
 */
import * as THREE from "three";
import { POLICE, texture } from "../fleurs/toile";
import { texHalo, texHaloChaud } from "../maisons/toile";
import { RATIO_ENSEIGNE, texEnseigne } from "../parapluie/toile";
import { texPaves, texPlanches } from "../chaise/toile";
import type { Bouche, Sourcils, Trait, Yeux } from "./histoire";
export { RATIO_ENSEIGNE, texEnseigne, texHalo, texHaloChaud, texPaves, texPlanches };

type Ctx = CanvasRenderingContext2D;
const PI = Math.PI;
const MAIN = `"Comic Sans MS", "Segoe Print", "Chalkboard SE", "Comic Neue", ${POLICE}`;
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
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
const plein = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.fill();
};
const ell = (c: Ctx, x: number, y: number, a: number, b: number) => {
  c.beginPath();
  c.ellipse(x, y, a, b, 0, 0, PI * 2);
};
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, contour?: [string, number], police = POLICE) {
  let t = max;
  c.font = `900 ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) c.font = `900 ${--t}px ${police}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (contour) {
    c.lineJoin = "round";
    c.strokeStyle = contour[0];
    c.lineWidth = contour[1];
    c.strokeText(texte, cx, cy);
  }
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
}

// ------------------------------------------------------------------ Visages (dessin en 256 unités, toile de 512 px)
export type VisageSpec = { peau: string; yeux: Yeux; regard?: [number, number]; sourcils: Sourcils; bouche: Bouche; ouv?: number; traits?: Trait[]; poil?: string; iris?: string; larmes?: number; /** phase des larmes qui coulent, 0..7 */ ph?: number };
const ENCRE = "#2A1E22";
const X = [78, 178];
const YO = 118;
function sourcil(c: Ctx, cx: number, cy: number, a: number, w = 54, h = 13) {
  c.save();
  c.translate(cx, cy);
  c.rotate(a);
  plein(c, -w / 2, -h / 2, w, h, h / 2);
  c.restore();
}
function dessiner(c: Ctx, s: VisageSpec) {
  const q = s.traits ?? [];
  const lar = s.larmes ?? 0;
  const [rx, ry] = s.regard ?? [0, 0];
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255,255,255,0.08)");
  g.addColorStop(1, "rgba(160,60,40,0.08)");
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  if (q.includes("barbe")) {
    c.fillStyle = "rgba(70,50,50,0.22)";
    plein(c, 20, 168, 216, 100, 40);
  }
  if (q.includes("joues") || lar) {
    c.fillStyle = lar ? "rgba(235,90,90,0.4)" : "rgba(255,120,110,0.4)";
    ell(c, 44, 168, 30, 18);
    c.fill();
    ell(c, 212, 168, 30, 18);
    c.fill();
  }
  if (q.includes("taches")) {
    c.fillStyle = "rgba(170,90,60,0.5)";
    for (const [x, y] of [[40, 158], [54, 168], [66, 156], [190, 156], [202, 168], [216, 158]]) {
      ell(c, x, y, 4, 4);
      c.fill();
    }
  }
  if (q.includes("cernes")) {
    c.strokeStyle = "rgba(110,60,100,0.45)";
    c.lineWidth = 7;
    for (const x of X) {
      c.beginPath();
      c.arc(x, YO + 8, 31, PI * 0.2, PI * 0.8);
      c.stroke();
    }
  }
  const ye = s.yeux;
  for (let i = 0; i < 2; i++) {
    const x = X[i];
    const sg = i ? 1 : -1;
    if (ye === "ferme" || ye === "joie") {
      c.strokeStyle = ENCRE;
      c.lineWidth = 10;
      c.beginPath();
      if (ye === "joie") c.arc(x, YO + 14, 25, PI * 1.13, PI * 1.87);
      else c.arc(x, YO - 12, 25, PI * 0.18, PI * 0.82);
      c.stroke();
      if (q.includes("cils")) {
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(x + sg * 23, YO + 3);
        c.lineTo(x + sg * 32, YO + 9);
        c.stroke();
      }
      continue;
    }
    const w = ye === "grand" ? 33 : 27;
    const h = ye === "grand" ? 39 : ye === "plisse" ? 15 : ye === "bas" ? 22 : 30;
    c.fillStyle = "#FFFFFF";
    ell(c, x, YO, w, h);
    c.fill();
    c.strokeStyle = ENCRE;
    c.lineWidth = 5;
    c.stroke();
    c.save();
    ell(c, x, YO, w - 2, h - 2);
    c.clip();
    const px = x + rx * 11;
    const py = YO + ry * 11 + (ye === "bas" ? 7 : 0) - (ye === "haut" ? 9 : 0);
    c.fillStyle = s.iris ?? "#5A3A26";
    ell(c, px, py, 17, 17);
    c.fill();
    c.fillStyle = "#140C0C";
    ell(c, px, py, 9, 9);
    c.fill();
    c.fillStyle = "#FFFFFF";
    ell(c, px - 6, py - 7, 5.5, 5.5);
    c.fill();
    if (lar) {
      // yeux noyés : eau au bord de la paupière, second reflet
      ell(c, px + 7, py + 7, 3.5, 3.5);
      c.fill();
      c.fillStyle = "rgba(170,225,255,0.72)";
      c.fillRect(x - w, YO + h * 0.42, w * 2, h);
      c.fillStyle = "rgba(255,255,255,0.9)";
      c.fillRect(x - w, YO + h * 0.4, w * 2, 3);
    }
    if (ye === "bas") {
      c.fillStyle = s.peau;
      c.fillRect(x - w, YO - h - 2, w * 2, h * 0.95);
    }
    c.restore();
    if (ye === "bas" || ye === "plisse") {
      c.strokeStyle = ENCRE;
      c.lineWidth = 7;
      c.beginPath();
      const o = ye === "bas" ? 3 : h - 2;
      c.moveTo(x - w, YO - o);
      c.quadraticCurveTo(x, YO - o - 6, x + w, YO - o);
      c.stroke();
    }
    if (q.includes("cils")) {
      c.strokeStyle = ENCRE;
      c.lineWidth = 5;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.moveTo(x + sg * (w - 6 - k * 7), YO - h * 0.72 + k * 2);
        c.lineTo(x + sg * (w + 6 - k * 6), YO - h - 8 + k * 3);
        c.stroke();
      }
    }
  }
  // sourcils
  c.fillStyle = s.poil ?? ENCRE;
  const ys = ye === "grand" ? 58 : 70;
  const SO: Record<Sourcils, [number, number, number, number]> = { plat: [0, 0, 54, 13], inquiet: [-0.4, 0, 54, 13], triste: [-0.52, 5, 54, 14], haut: [-0.12, -13, 56, 13], doux: [-0.2, -2, 52, 11], colere: [0.42, 12, 60, 16] };
  const [a, dy, sw, sh] = SO[s.sourcils];
  sourcil(c, X[0], ys + dy, a, sw, sh);
  sourcil(c, X[1], ys + dy, -a, sw, sh);
  if (q.includes("sueur")) {
    c.fillStyle = "rgba(170,225,255,0.95)";
    plein(c, 22, 50, 14, 30, 7);
    plein(c, 216, 40, 16, 34, 8);
  }
  if (q.includes("rides")) {
    c.strokeStyle = "rgba(120,70,50,0.42)";
    c.lineWidth = 4;
    for (const sg of [-1, 1]) {
      c.beginPath();
      c.moveTo(128 + sg * 106, YO - 10);
      c.lineTo(128 + sg * 120, YO - 18);
      c.moveTo(128 + sg * 106, YO + 2);
      c.lineTo(128 + sg * 122, YO + 4);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(78, 24);
    c.quadraticCurveTo(128, 16, 178, 24);
    c.moveTo(88, 38);
    c.quadraticCurveTo(128, 31, 168, 38);
    c.stroke();
  }
  // larmes : deux traînées sur les joues et des gouttes qui descendent
  const ph = (s.ph ?? 0) / 8;
  if (lar) {
    for (let i = 0; i < 2; i++) {
      if (lar < 2 && i === 0) continue;
      const sg = i ? 1 : -1;
      const x = X[i] + sg * 13;
      c.fillStyle = "rgba(150,215,255,0.88)";
      const bas = lar > 1 ? 250 : 200;
      c.beginPath();
      c.moveTo(x - 5, YO + 30);
      c.quadraticCurveTo(x + sg * 9 - 7, 190, x + sg * 5 - 6, bas);
      c.lineTo(x + sg * 5 + 7, bas);
      c.quadraticCurveTo(x + sg * 9 + 7, 190, x + 6, YO + 30);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.85)";
      c.fillRect(x + sg * 5 - 2, YO + 40, 3, bas - YO - 56);
      for (let k = 0; k < 2; k++) {
        const v = (ph + k * 0.5 + i * 0.25) % 1;
        const y = YO + 40 + v * (bas - YO - 48);
        c.fillStyle = "#D8F2FF";
        ell(c, x + sg * 6, y, 9.5, 13);
        c.fill();
        c.fillStyle = "#FFFFFF";
        ell(c, x + sg * 6 - 3, y - 4, 3, 4);
        c.fill();
      }
    }
  }
  // bouche
  const yb = 196;
  const ouv = s.ouv ?? 0;
  c.strokeStyle = ENCRE;
  c.fillStyle = ENCRE;
  const dents = (x0: number, x1: number, y: number, h: number) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(x0, y, x1 - x0, h);
    if (q.includes("trou")) {
      c.fillStyle = "#4A1218";
      c.fillRect(134, y - 1, 15, h + 2);
    }
  };
  if (ouv > 0) {
    const l = ouv >= 2 ? 62 : 48;
    const h = ouv >= 2 ? 46 : 26;
    c.fillStyle = "#4A1218";
    plein(c, 128 - l / 2, yb - h * 0.4, l, h, h / 2.1);
    c.save();
    rr(c, 128 - l / 2, yb - h * 0.4, l, h, h / 2.1);
    c.clip();
    dents(128 - l / 2, 128 + l / 2, yb - h * 0.4, 9);
    if (ouv >= 2) {
      c.fillStyle = "#E8667A";
      ell(c, 128, yb + h * 0.55, l * 0.32, 11);
      c.fill();
    }
    c.restore();
    c.strokeStyle = ENCRE;
    c.lineWidth = 7;
    rr(c, 128 - l / 2, yb - h * 0.4, l, h, h / 2.1);
    c.stroke();
  } else {
    c.lineWidth = 10;
    switch (s.bouche) {
      case "sourire":
        c.beginPath();
        c.arc(128, yb - 32, 46, PI * 0.2, PI * 0.8);
        c.stroke();
        break;
      case "doux":
        c.lineWidth = 9;
        c.beginPath();
        c.arc(128, yb - 52, 60, PI * 0.33, PI * 0.67);
        c.stroke();
        break;
      case "rire": {
        const b = () => {
          c.beginPath();
          c.moveTo(68, yb - 28);
          c.quadraticCurveTo(128, yb - 20, 188, yb - 28);
          c.quadraticCurveTo(184, yb + 42, 128, yb + 42);
          c.quadraticCurveTo(72, yb + 42, 68, yb - 28);
          c.closePath();
        };
        c.fillStyle = "#4A1218";
        b();
        c.fill();
        c.save();
        b();
        c.clip();
        dents(60, 196, yb - 30, 19);
        c.fillStyle = "#E8667A";
        ell(c, 128, yb + 40, 34, 20);
        c.fill();
        c.restore();
        c.lineWidth = 7;
        b();
        c.stroke();
        break;
      }
      case "force": {
        // rire FORCÉ : bouche large, coins tirés puis tombants, lèvre du bas qui tremble
        const b = () => {
          c.beginPath();
          c.moveTo(64, yb - 16);
          c.quadraticCurveTo(96, yb - 27, 128, yb - 23);
          c.quadraticCurveTo(160, yb - 27, 192, yb - 16);
          c.quadraticCurveTo(194, yb + 20, 166, yb + 27);
          c.quadraticCurveTo(147, yb + 19, 128, yb + 28);
          c.quadraticCurveTo(109, yb + 19, 90, yb + 27);
          c.quadraticCurveTo(62, yb + 20, 64, yb - 16);
          c.closePath();
        };
        c.fillStyle = "#4A1218";
        b();
        c.fill();
        c.save();
        b();
        c.clip();
        dents(56, 200, yb - 30, 21);
        c.restore();
        c.lineWidth = 7;
        b();
        c.stroke();
        break;
      }
      case "langue":
        c.beginPath();
        c.moveTo(100, yb);
        c.lineTo(152, yb);
        c.stroke();
        c.fillStyle = "#E8667A";
        plein(c, 140, yb - 2, 22, 26, 10);
        c.lineWidth = 5;
        rr(c, 140, yb - 2, 22, 26, 10);
        c.stroke();
        break;
      case "triste":
        c.beginPath();
        c.arc(128, yb + 36, 42, PI * 1.24, PI * 1.76);
        c.stroke();
        break;
      case "o":
        c.fillStyle = "#4A1218";
        plein(c, 108, yb - 18, 40, 46, 18);
        c.lineWidth = 6;
        rr(c, 108, yb - 18, 40, 46, 18);
        c.stroke();
        break;
      case "pince":
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(102, yb + 2);
        c.quadraticCurveTo(128, yb - 6, 154, yb + 2);
        c.stroke();
        break;
      default:
        c.beginPath();
        c.moveTo(104, yb);
        c.lineTo(152, yb);
        c.stroke();
    }
  }
  if (q.includes("moustache") || q.includes("tombante")) {
    c.fillStyle = s.poil ?? "#5A3A26";
    for (const sg of [-1, 1]) {
      c.save();
      c.translate(128 + sg * 30, 164);
      c.rotate(sg * (q.includes("tombante") ? 0.38 : -0.1));
      plein(c, -32, -11, 64, 22, 11);
      c.restore();
      if (q.includes("tombante")) plein(c, 128 + sg * 58 - 8, 172, 16, 46, 8);
    }
  }
  if (q.includes("bulles")) {
    for (let i = 0; i < 9; i++) {
      const x = 128 + (al(i * 3) - 0.5) * 110;
      const y = 214 + (al(i * 5) - 0.5) * 34;
      const r = 8 + 9 * al(i * 7);
      c.fillStyle = "rgba(225,245,255,0.9)";
      ell(c, x, y, r, r);
      c.fill();
      c.strokeStyle = "rgba(120,170,220,0.9)";
      c.lineWidth = 2.5;
      c.stroke();
    }
  }
  if (q.includes("lunettes")) {
    c.strokeStyle = "#3A2A2E";
    c.lineWidth = 10;
    for (const x of X) {
      ell(c, x, YO, 45, 44);
      c.fillStyle = "rgba(220,240,255,0.16)";
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(X[0] + 44, YO - 6);
    c.quadraticCurveTo(128, YO - 16, X[1] - 44, YO - 6);
    c.moveTo(X[0] - 45, YO - 6);
    c.lineTo(0, YO - 14);
    c.moveTo(X[1] + 45, YO - 6);
    c.lineTo(256, YO - 14);
    c.stroke();
  }
  if (q.includes("noires")) {
    c.fillStyle = "#16141E";
    plein(c, 28, YO - 32, 92, 60, 24);
    plein(c, 136, YO - 32, 92, 60, 24);
    c.fillRect(0, YO - 24, 256, 13);
    c.fillStyle = "rgba(255,210,120,0.8)";
    plein(c, 44, YO - 24, 34, 10, 5);
    plein(c, 152, YO - 24, 34, 10, 5);
  }
}
export function texVisage(s: VisageSpec): THREE.CanvasTexture {
  const cle = `ri-vis|${s.peau}|${s.yeux}|${(s.regard ?? [0, 0]).map((x) => x.toFixed(1)).join(",")}|${s.sourcils}|${s.bouche}|${s.ouv ?? 0}|${(s.traits ?? []).join(",")}|${s.poil ?? ""}|${s.iris ?? ""}|${s.larmes ?? 0}|${s.larmes ? (s.ph ?? 0) : 0}`;
  return texture(cle, 512, 512, (c) => {
    c.scale(2, 2);
    dessiner(c, s);
  });
}

// ------------------------------------------------------------------ Le livre
/** Couverture : jaune usée, « 100 BLAGUES » à la main, une grosse moustache dessinée. */
export const texLivre = (): THREE.CanvasTexture =>
  texture("ri-livre", 512, 680, (c) => {
    c.fillStyle = "#FFC917";
    c.fillRect(0, 0, 512, 680);
    // usure : bords blanchis, taches, coin plié
    for (let i = 0; i < 70; i++) {
      const b = i % 4;
      const u = al(i * 3.3);
      c.fillStyle = i % 3 ? "rgba(255,240,190,0.55)" : "rgba(150,90,10,0.22)";
      const x = b < 2 ? u * 512 : b === 2 ? al(i) * 14 : 512 - al(i) * 14;
      const y = b === 0 ? al(i) * 14 : b === 1 ? 680 - al(i) * 14 : u * 680;
      ell(c, x, y, 6 + 16 * al(i * 7), 4 + 9 * al(i * 9));
      c.fill();
    }
    c.fillStyle = "rgba(150,85,20,0.25)";
    ell(c, 400, 590, 60, 54);
    c.fill();
    c.strokeStyle = "#7A3A10";
    c.lineWidth = 9;
    rr(c, 26, 26, 460, 628, 26);
    c.stroke();
    ecrire(c, "100", 256, 150, 380, 220, "#C22A1E", ["#FFF3C8", 16], MAIN);
    ecrire(c, "BLAGUES", 256, 310, 420, 130, "#3A1E10", undefined, MAIN);
    // la moustache
    c.fillStyle = "#3A1E10";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(256, 446);
      c.bezierCurveTo(256 + s * 40, 396, 256 + s * 120, 420, 256 + s * 178, 470);
      c.bezierCurveTo(256 + s * 200, 440, 256 + s * 196, 410, 256 + s * 184, 400);
      c.bezierCurveTo(256 + s * 232, 420, 256 + s * 220, 530, 256 + s * 130, 530);
      c.bezierCurveTo(256 + s * 60, 530, 256 + s * 20, 500, 256, 474);
      c.closePath();
      c.fill();
    }
  });
/** Quatrième de couverture : jaune, un gros rire dessiné. */
export const texLivreDos = (): THREE.CanvasTexture =>
  texture("ri-livre-dos", 512, 680, (c) => {
    c.fillStyle = "#FFC917";
    c.fillRect(0, 0, 512, 680);
    c.strokeStyle = "#7A3A10";
    c.lineWidth = 9;
    rr(c, 26, 26, 460, 628, 26);
    c.stroke();
    c.lineWidth = 18;
    c.lineCap = "round";
    c.beginPath();
    c.arc(256, 300, 120, 0.12 * PI, 0.88 * PI);
    c.stroke();
    for (const x of [190, 322]) {
      c.beginPath();
      c.arc(x, 250, 34, PI * 1.1, PI * 1.9);
      c.stroke();
    }
    ecrire(c, "HA HA HA", 256, 540, 360, 90, "#C22A1E", undefined, MAIN);
  });
export const texPage = (g: number): THREE.CanvasTexture =>
  texture(`ri-page|${g}`, 256, 340, (c) => {
    c.fillStyle = "#FFF6DC";
    c.fillRect(0, 0, 256, 340);
    c.fillStyle = "#5A4A40";
    for (let i = 0; i < 9; i++) c.fillRect(26, 60 + i * 28, 120 + 80 * al(i + g * 9), 7);
    c.fillStyle = "#C22A1E";
    c.fillRect(26, 24, 90, 14);
  });

// ------------------------------------------------------------------ Tissus
/** Dinosaure ORIGINAL (rond, crête de trois bosses) sur le pyjama vert de Tom. */
export const texDino = (): THREE.CanvasTexture =>
  texture("ri-dino", 512, 512, (c) => {
    c.fillStyle = "#4DB35C";
    c.fillRect(0, 0, 512, 512);
    const dino = (x: number, y: number, s: number, col: string, inv: number) => {
      c.save();
      c.translate(x, y);
      c.scale(s * inv, s);
      c.fillStyle = col;
      ell(c, 0, 0, 46, 34);
      c.fill();
      plein(c, 26, -66, 24, 62, 12);
      ell(c, 50, -62, 27, 18);
      c.fill();
      c.beginPath();
      c.moveTo(-34, -14);
      c.quadraticCurveTo(-90, -8, -98, 24);
      c.quadraticCurveTo(-60, 16, -30, 22);
      c.fill();
      plein(c, -28, 18, 18, 34, 7);
      plein(c, 12, 18, 18, 34, 7);
      c.fillStyle = "#FFE27A";
      for (const [a, b] of [[-26, -30], [0, -38], [22, -44]]) {
        ell(c, a, b, 11, 12);
        c.fill();
      }
      c.fillStyle = "#1A3A20";
      ell(c, 58, -67, 4.5, 4.5);
      c.fill();
      c.restore();
    };
    dino(150, 180, 1.15, "#1F7A3E", 1);
    dino(372, 372, 1.15, "#1F7A3E", -1);
    dino(400, 130, 0.62, "#A6E07A", -1);
    dino(120, 420, 0.62, "#A6E07A", 1);
  });
/** Étoiles dorées de la robe de chambre. */
export const texEtoiles = (): THREE.CanvasTexture =>
  texture("ri-etoiles", 256, 256, (c) => {
    c.fillStyle = "#34449C";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 11; i++) {
      const x = 24 + ((i * 83) % 212);
      const y = 22 + ((i * 53) % 214);
      const r = 10 + 8 * al(i * 3);
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -PI / 2 + (k * PI) / 5 + al(i) * 0.5;
        const q = k % 2 ? r * 0.45 : r;
        c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      }
      c.closePath();
      c.fillStyle = "#FFD85A";
      c.fill();
    }
  });

// ------------------------------------------------------------------ Panneaux
export const RATIO_PAN = 1024 / 720;
/** Pictogramme : ampoule barrée. */
function ampoule(c: Ctx, x: number, y: number, s: number) {
  c.fillStyle = "#FFE79A";
  ell(c, x, y - s * 0.2, s * 0.55, s * 0.6);
  c.fill();
  c.fillStyle = "#D8D2E8";
  plein(c, x - s * 0.24, y + s * 0.38, s * 0.48, s * 0.36, 8);
  c.strokeStyle = "#E0263A";
  c.lineWidth = s * 0.2;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x - s * 0.72, y - s * 0.8);
  c.lineTo(x + s * 0.72, y + s * 0.72);
  c.stroke();
}
export const texPanneau19 = (): THREE.CanvasTexture =>
  texture("ri-p19", 1024, 720, (c) => {
    c.fillStyle = "#F6EEDA";
    c.fillRect(0, 0, 1024, 720);
    c.fillStyle = "#4B2E9C";
    plein(c, 20, 20, 984, 680, 30);
    c.strokeStyle = "#F6EEDA";
    c.lineWidth = 8;
    rr(c, 46, 46, 932, 628, 22);
    c.stroke();
    ecrire(c, "RÈGLE N°19", 512, 165, 800, 160, "#FFC21C");
    ecrire(c, "INTERDIT D'ALLUMER", 512, 320, 850, 110, "#FFFFFF");
    ecrire(c, "UNE LAMPE", 512, 440, 800, 120, "#FFFFFF");
    ampoule(c, 512, 585, 72);
  });
export const texAffiche20 = (): THREE.CanvasTexture =>
  texture("ri-a20", 1024, 720, (c) => {
    c.fillStyle = "#FFF3D8";
    c.fillRect(0, 0, 1024, 720);
    c.strokeStyle = "#B4232E";
    c.lineWidth = 24;
    c.strokeRect(30, 30, 964, 660);
    c.lineWidth = 6;
    c.strokeRect(62, 62, 900, 596);
    ecrire(c, "RÈGLE N°20", 512, 215, 800, 175, "#B4232E");
    c.fillStyle = "#1A1A22";
    c.fillRect(212, 335, 600, 10);
    ecrire(c, "DEMAIN", 512, 470, 760, 190, "#1A1A22");
    ecrire(c, "?", 512, 605, 200, 90, "#B4232E");
  });
export const RATIO_ACCROCHE = 1024 / 520;
export const texAccroche = (): THREE.CanvasTexture =>
  texture("ri-accroche", 1024, 520, (c) => {
    c.clearRect(0, 0, 1024, 520);
    ecrire(c, "RÈGLE N°19", 512, 105, 860, 150, "#FFC21C", ["#0E1630", 26]);
    ecrire(c, "INTERDIT D'ALLUMER", 512, 265, 860, 112, "#FFFFFF", ["#0E1630", 24]);
    ecrire(c, "UNE LAMPE", 512, 405, 860, 112, "#FFFFFF", ["#0E1630", 24]);
  });

// ------------------------------------------------------------------ Lumière
/** Rai de lumière : nappe verticale, forte en bas, qui s'éteint vers le haut (à poser en additif ; `chaud` = or, sinon orangé). */
export const texRai = (g: number, chaud = false): THREE.CanvasTexture =>
  texture(`ri-rai|${g}|${chaud ? 1 : 0}`, 256, 128, (c) => {
    c.fillStyle = "#000000";
    c.fillRect(0, 0, 256, 128);
    const col = chaud ? "255,206,96" : "255,160,66";
    for (let i = 0; i < 26; i++) {
      const x = al(i * 3.7 + g) * 256;
      const w = 5 + 24 * al(i * 5.1 + g);
      const h = 50 + 78 * al(i * 7.3 + g);
      const gr = c.createLinearGradient(0, 128, 0, 128 - h);
      gr.addColorStop(0, `rgba(${col},0.42)`);
      gr.addColorStop(0.35, `rgba(${col},0.16)`);
      gr.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gr;
      c.fillRect(x - w / 2, 128 - h, w, h);
    }
    const b = c.createLinearGradient(0, 0, 256, 0);
    b.addColorStop(0, "rgba(0,0,0,1)");
    b.addColorStop(0.12, "rgba(0,0,0,0)");
    b.addColorStop(0.88, "rgba(0,0,0,0)");
    b.addColorStop(1, "rgba(0,0,0,1)");
    c.fillStyle = b;
    c.fillRect(0, 0, 256, 128);
  });
/** Faisceau oblique (fenêtre ou bouche) : dégradé doux de haut en bas. */
export const texBuee = (): THREE.CanvasTexture =>
  texture("ri-buee", 64, 256, (c) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, 64, 256);
    for (let x = 0; x < 64; x++) {
      const k = Math.sin((x / 63) * PI);
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, `rgba(255,214,130,${0.55 * k})`);
      g.addColorStop(1, "rgba(255,214,130,0)");
      c.fillStyle = g;
      c.fillRect(x, 0, 1, 256);
    }
  });
/** Bâtons à la craie : les nuits que Tom a comptées. */
export const texBatons = (): THREE.CanvasTexture =>
  texture("ri-batons", 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    c.strokeStyle = "rgba(240,240,250,0.85)";
    c.lineWidth = 6;
    c.lineCap = "round";
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
      const x = 26 + k * 80;
      const y = 28 + r * 76;
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(x + i * 12 + 3 * al(r * 9 + k * 3 + i), y);
        c.lineTo(x + i * 12, y + 46);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x - 8, y + 38);
      c.lineTo(x + 46, y + 8);
      c.stroke();
    }
  });
/** Portrait de papi (salon). */
export const texPortrait = (): THREE.CanvasTexture =>
  texture("ri-portrait", 256, 256, (c) => {
    c.fillStyle = "#F2DDB0";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#D9A21E";
    plein(c, 48, 190, 160, 90, 20);
    c.fillStyle = "#D0263A";
    c.fillRect(100, 186, 56, 20);
    c.fillStyle = "#F0C49C";
    plein(c, 68, 54, 120, 132, 46);
    c.strokeStyle = "#3A2A2E";
    c.lineWidth = 6;
    for (const x of [102, 154]) {
      ell(c, x, 112, 23, 22);
      c.stroke();
      c.beginPath();
      c.arc(x, 118, 11, PI * 1.15, PI * 1.85);
      c.stroke();
    }
    c.fillStyle = "#F4F0EA";
    plein(c, 90, 132, 76, 14, 7);
    c.fillStyle = "#4A1218";
    c.beginPath();
    c.arc(128, 148, 26, 0, PI);
    c.fill();
  });
