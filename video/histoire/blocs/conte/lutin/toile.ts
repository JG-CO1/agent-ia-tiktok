/**
 * « Le lutin a pété un câble » (humour, Noël) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque,
 * aucune police externe) : visages très expressifs (le héros, le lutin aux joues rouges et taches de rousseur, le Père Noël à grande
 * barbe blanche, la grand-mère à lunettes), papiers cadeaux, et les TEXTES-GAGS bien lisibles : carte « JOYEUX PIED ! », étiquette
 * de la chaise « 1 AN · NE PAS OUVRIR AVANT MINUIT », panneau « PARCOURS HOMOLOGUÉ », banderole « ARRIVÉE », étiquette « N°001 » du
 * papier toilette, LETTRE DE DÉMISSION, presse-papiers « INSPECTION ». Tout texte est MESURÉ (≤ 84 % de la largeur de sa plaque).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import type { Face, Role } from "./histoire";

export { texture };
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
const plein = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.fill();
};
const trait = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.stroke();
};
/** Plus grande taille (≤ max) pour que `texte` tienne dans `largeur`. */
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900): number {
  let t = max;
  c.font = `${poids} ${t}px ${POLICE}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${POLICE}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, poids = 900, contour?: [string, number]) {
  ajuste(c, texte, largeur, max, poids);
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
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const meler = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
export const peauRouge = (peau: string, niveau: number) => (niveau <= 0 ? peau : meler(peau, "#E8392B", [0, 0.25, 0.48, 0.72][Math.min(3, Math.round(niveau))]));
const memoRep = new Map<string, THREE.CanvasTexture>();
/** Copie répétée (mémorisée) d'une texture : une seule copie par (texture, répétitions). */
const repeter = (t: THREE.CanvasTexture, rx = 1, ry = 1) => {
  const cle = `${t.uuid}|${rx.toFixed(3)}|${ry.toFixed(3)}`;
  let c = memoRep.get(cle);
  if (!c) {
    c = t.clone();
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.repeat.set(rx, ry);
    c.needsUpdate = true;
    memoRep.set(cle, c);
  }
  return c;
};

// ================================================================== Visages
const ENCRE = "#17171C";
export type SpecVisage = { qui: Role; peau: string; face: Face; ouv: number };
type Deco = { moustache?: string; barbe?: boolean; lunettes?: string; cils?: boolean; sourcil?: string; joues?: boolean; grosse?: boolean; rousseur?: boolean };
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "heros":
      return { sourcil: "#3A2416", grosse: true };
    case "lutin":
      return { sourcil: "#C2561E", rousseur: true, joues: true, cils: true, grosse: true };
    case "pere_noel":
      return { moustache: "#FFFFFF", barbe: true, sourcil: "#F4F4F4", joues: true, lunettes: "#C89A2A", grosse: true };
    case "mamie":
      return { cils: true, lunettes: "#8A5A9A", sourcil: "#CFCFD4", joues: true };
    default:
      return {};
  }
}
function sourcil(c: Ctx, cx: number, cy: number, angle: number, w = 56, h = 14) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  plein(c, -w / 2, -h / 2, w, h, h / 2);
  c.restore();
}
function oeil(c: Ctx, x: number, y: number, w: number, h: number, pup: number, dx: number, dy: number) {
  c.fillStyle = "#FFFFFF";
  c.strokeStyle = ENCRE;
  c.lineWidth = 7;
  c.beginPath();
  c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = ENCRE;
  c.beginPath();
  c.arc(x + dx * (w / 2 - pup) * 0.8, y + dy * (h / 2 - pup) * 0.8, pup, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#FFFFFF";
  c.beginPath();
  c.arc(x + dx * (w / 2 - pup) * 0.8 - pup * 0.3, y + dy * (h / 2 - pup) * 0.8 - pup * 0.35, pup * 0.3, 0, Math.PI * 2);
  c.fill();
}
function dessinerVisage(c: Ctx, s: SpecVisage) {
  const f = s.face;
  const D = deco(s);
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [80, 176];
  const yO = 112;
  const [dx, dy] = f.regard ?? [0, 0];
  const ye = f.yeux;
  const dims: Record<string, [number, number, number]> = { normal: [50, 60, 20], grand: [66, 82, 15], rond: [62, 70, 28], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [70, 84, 8], louche: [62, 74, 17] };
  if (D.joues || f.rose) {
    c.fillStyle = "rgba(240,90,110,0.5)";
    for (const x of X) {
      c.beginPath();
      c.ellipse(x + (x < 128 ? -14 : 14), 168, 30, 18, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (D.rousseur) {
    c.fillStyle = "rgba(170,90,40,0.6)";
    for (const [x, y] of [[48, 152], [62, 162], [40, 168], [70, 148], [208, 152], [194, 162], [216, 168], [186, 148]] as Array<[number, number]>) {
      c.beginPath();
      c.arc(x, y, 4.5, 0, Math.PI * 2);
      c.fill();
    }
  }
  // ---- barbe du Père Noël (sous la bouche, qui reste visible)
  if (D.barbe) {
    c.fillStyle = "#FBFBF8";
    c.beginPath();
    c.moveTo(0, 150);
    c.quadraticCurveTo(30, 256, 128, 262);
    c.quadraticCurveTo(226, 256, 256, 150);
    c.lineTo(256, 256);
    c.lineTo(0, 256);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(190,190,200,0.6)";
    c.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(20 + i * 27, 200 + (i % 2) * 10);
      c.quadraticCurveTo(26 + i * 27, 225, 18 + i * 27, 250);
      c.stroke();
    }
  }
  if (ye === "ferme" || ye === "joie") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 11;
    for (const x of X) {
      c.beginPath();
      if (ye === "ferme") c.arc(x, yO - 6, 24, Math.PI * 0.12, Math.PI * 0.88);
      else c.arc(x, yO + 16, 24, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
    }
  } else if (ye === "spirale") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 6;
    for (const x of X) {
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.ellipse(x, yO, 30, 34, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.2) {
        const r = 2 + a * 1.7;
        c.lineTo(x + Math.cos(a) * r, yO + Math.sin(a) * r);
      }
      c.stroke();
    }
  } else {
    const [w, h, pup] = dims[ye] ?? dims.normal;
    const bas = ye === "plisse" || ye === "mifermes" || ye === "furie" ? 8 : 0;
    X.forEach((x, i) => {
      if (ye === "louche") oeil(c, x, yO, w, h, pup, i === 0 ? 0.85 : -0.85, -0.85);
      else oeil(c, x, yO + bas, w, h, pup, dx, dy);
    });
    if (ye === "mifermes") {
      c.fillStyle = s.peau;
      for (const x of X) c.fillRect(x - 33, yO - 18, 66, 18);
      c.strokeStyle = ENCRE;
      c.lineWidth = 8;
      for (const x of X) {
        c.beginPath();
        c.moveTo(x - 29, yO + 1);
        c.lineTo(x + 29, yO + 1);
        c.stroke();
      }
    }
    if (D.cils && ye !== "mifermes") {
      c.strokeStyle = ENCRE;
      c.lineWidth = 6;
      for (const x of X) {
        const sg = x < 128 ? -1 : 1;
        c.beginPath();
        c.moveTo(x + sg * (w / 2 - 4), yO - h / 2 + 12);
        c.lineTo(x + sg * (w / 2 + 10), yO - h / 2 + 2);
        c.moveTo(x + sg * (w / 2 - 12), yO - h / 2 + 4);
        c.lineTo(x + sg * (w / 2 - 2), yO - h / 2 - 8);
        c.stroke();
      }
    }
  }
  if (f.larmes) {
    c.fillStyle = "#7FCBFF";
    for (const x of X) {
      plein(c, x - 10, yO + 26, 20, 70, 10);
      c.beginPath();
      c.arc(x, yO + 100, 14, 0, Math.PI * 2);
      c.fill();
    }
  }
  // ---- sourcils (TRÈS expressifs)
  c.fillStyle = D.sourcil ?? "#1E1712";
  const ys = (ye === "grand" || ye === "points" || ye === "louche" ? 58 : 70) - (D.grosse ? 4 : 0);
  const ep = D.grosse ? 1.6 : 1.1;
  const lg = D.grosse ? 70 : 60;
  switch (f.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.55, lg + 4, 18 * ep);
      sourcil(c, X[1] - 2, ys + 12, -0.55, lg + 4, 18 * ep);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.45, lg - 2, 15 * ep);
      sourcil(c, X[1], ys, 0.45, lg - 2, 15 * ep);
      break;
    case "haut":
      sourcil(c, X[0], ys - 18, -0.16, lg, 15 * ep);
      sourcil(c, X[1], ys - 18, 0.16, lg, 15 * ep);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 20, -0.32, lg, 15 * ep);
      sourcil(c, X[1], ys + 8, 0.1, lg, 15 * ep);
      break;
    case "fronces":
      sourcil(c, X[0], ys + 8, 0.2, lg + 2, 16 * ep);
      sourcil(c, X[1], ys + 8, -0.2, lg + 2, 16 * ep);
      break;
    case "plat":
      sourcil(c, X[0], ys + 4, 0, lg, 14 * ep);
      sourcil(c, X[1], ys + 4, 0, lg, 14 * ep);
      break;
    case "doux":
      sourcil(c, X[0], ys - 2, -0.1, lg - 12, 12 * ep);
      sourcil(c, X[1], ys - 2, 0.1, lg - 12, 12 * ep);
      break;
    default:
      break;
  }
  // ---- nez (rond et rouge pour le lutin et le Père Noël)
  c.fillStyle = s.qui === "lutin" || s.qui === "pere_noel" ? "#E8606A" : "rgba(90,40,20,0.2)";
  if (s.qui === "lutin" || s.qui === "pere_noel") {
    c.beginPath();
    c.arc(128, 150, 17, 0, Math.PI * 2);
    c.fill();
  } else plein(c, 114, 138, 28, 22, 11);
  // ---- bouche
  const yb = 204;
  c.fillStyle = ENCRE;
  c.strokeStyle = ENCRE;
  const ouv = s.ouv;
  if (f.bouche === "beant" || ouv >= 3) {
    c.fillStyle = "#3A0C12";
    plein(c, 128 - 62, yb - 40, 124, 88, 28);
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    trait(c, 128 - 62, yb - 40, 124, 88, 28);
    c.fillStyle = "#FFFFFF";
    c.fillRect(128 - 50, yb - 36, 100, 16);
    c.fillStyle = "#E8566A";
    plein(c, 128 - 34, yb + 14, 68, 28, 12);
  } else if (ouv > 0) {
    const grand = ouv >= 2;
    const lar = f.bouche === "dents" ? (grand ? 112 : 92) : f.bouche === "o" ? (grand ? 52 : 40) : grand ? 80 : 60;
    const hau = f.bouche === "o" ? (grand ? 60 : 42) : grand ? 52 : 30;
    const top = yb - hau * 0.4;
    c.fillStyle = "#3A0C12";
    plein(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    trait(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    if (f.bouche !== "o") {
      c.fillStyle = "#FFFFFF";
      c.fillRect(128 - lar / 2 + 8, top + 4, lar - 16, Math.max(9, hau * 0.28));
    }
    if (grand) {
      c.fillStyle = "#E8566A";
      plein(c, 128 - lar * 0.28, top + hau * 0.62, lar * 0.56, hau * 0.3, 10);
    }
  } else {
    c.lineWidth = 11;
    c.strokeStyle = ENCRE;
    c.beginPath();
    switch (f.bouche) {
      case "sourire":
        c.arc(128, yb - 34, 46, Math.PI * 0.2, Math.PI * 0.8);
        c.stroke();
        break;
      case "grand_sourire":
        c.fillStyle = "#3A0C12";
        c.arc(128, yb - 32, 58, 0, Math.PI);
        c.closePath();
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.fillRect(74, yb - 34, 108, 16);
        c.lineWidth = 8;
        c.beginPath();
        c.arc(128, yb - 32, 58, 0, Math.PI);
        c.closePath();
        c.stroke();
        break;
      case "triste":
        c.arc(128, yb + 26, 40, Math.PI * 1.2, Math.PI * 1.8);
        c.stroke();
        break;
      case "smirk":
        c.moveTo(96, yb);
        c.quadraticCurveTo(140, yb + 12, 172, yb - 18);
        c.stroke();
        break;
      case "grimace":
      case "tremble":
        c.lineWidth = f.bouche === "tremble" ? 9 : 11;
        c.moveTo(74, yb + (f.bouche === "tremble" ? -8 : 4));
        for (let i = 0; i < 8; i++) c.lineTo(74 + (i + 1) * 14, yb + (i % 2 ? 4 : -8) + (f.bouche === "tremble" ? -4 : 0));
        c.stroke();
        break;
      case "pince":
        c.lineWidth = 9;
        c.moveTo(108, yb);
        c.lineTo(148, yb);
        c.stroke();
        break;
      case "o":
        c.fillStyle = "#3A0C12";
        plein(c, 128 - 22, yb - 20, 44, 52, 20);
        break;
      case "dents":
        c.fillStyle = "#FFFFFF";
        plein(c, 128 - 54, yb - 16, 108, 36, 9);
        c.lineWidth = 6;
        trait(c, 128 - 54, yb - 16, 108, 36, 9);
        c.lineWidth = 4;
        for (let i = 1; i < 6; i++) {
          c.beginPath();
          c.moveTo(128 - 54 + i * 18, yb - 16);
          c.lineTo(128 - 54 + i * 18, yb + 20);
          c.stroke();
        }
        break;
      default:
        c.moveTo(102, yb);
        c.lineTo(154, yb);
        c.stroke();
    }
  }
  // ---- moustache (Père Noël : grande, blanche, en nuage)
  if (D.moustache) {
    c.fillStyle = D.moustache;
    c.strokeStyle = "rgba(170,170,185,0.7)";
    c.lineWidth = 4;
    const yM = 172;
    c.beginPath();
    c.moveTo(128, yM - 10);
    c.quadraticCurveTo(80, yM - 30, 30, yM + 2);
    c.quadraticCurveTo(22, yM + 22, 46, yM + 18);
    c.quadraticCurveTo(84, yM + 22, 128, yM + 8);
    c.quadraticCurveTo(172, yM + 22, 210, yM + 18);
    c.quadraticCurveTo(234, yM + 22, 226, yM + 2);
    c.quadraticCurveTo(176, yM - 30, 128, yM - 10);
    c.closePath();
    c.fill();
    c.stroke();
  }
  // ---- lunettes
  if (D.lunettes) {
    c.strokeStyle = D.lunettes;
    c.lineWidth = 7;
    c.fillStyle = "rgba(200,230,255,0.14)";
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO + 4, 36, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(X[0] + 36, yO);
    c.lineTo(X[1] - 36, yO);
    c.stroke();
  }
  if (f.sueur) {
    c.fillStyle = "#9FDCFF";
    plein(c, 214, 52, 18, 38, 9);
    plein(c, 26, 74, 13, 28, 6);
  }
  if (f.veine) {
    c.strokeStyle = "#B3122A";
    c.lineWidth = 8;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(214 + a * 6, 36 + b * 18);
      c.quadraticCurveTo(214 + a * 7, 36 + b * 7, 214 + a * 18, 36 + b * 6);
      c.stroke();
    }
  }
}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `lu-vis|${s.qui}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}
/** Tête du chat (orange, yeux plissés de bonheur, moustaches). */
export function texChat(): THREE.CanvasTexture {
  return texture("lu-chat", 256, 256, (c) => {
    c.fillStyle = "#F09A3A";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#D87A22";
    for (const x of [70, 128, 186]) plein(c, x - 10, 0, 20, 60, 10);
    c.fillStyle = "#FFF2E0";
    c.beginPath();
    c.ellipse(128, 196, 70, 52, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = ENCRE;
    c.lineWidth = 10;
    c.lineCap = "round";
    for (const x of [80, 176]) {
      c.beginPath();
      c.arc(x, 128, 24, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
    }
    c.fillStyle = "#E86A7A";
    c.beginPath();
    c.moveTo(114, 160);
    c.lineTo(142, 160);
    c.lineTo(128, 176);
    c.closePath();
    c.fill();
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(128, 176);
    c.quadraticCurveTo(112, 200, 96, 186);
    c.moveTo(128, 176);
    c.quadraticCurveTo(144, 200, 160, 186);
    c.stroke();
    c.lineWidth = 4;
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(128 + s * 40, 178 + i * 10);
        c.lineTo(128 + s * 112, 166 + i * 18);
        c.stroke();
      }
  });
}

// ================================================================== Papiers cadeaux (motifs répétés)
const PAPIERS: Array<[string, string, number]> = [
  ["#D7262E", "#F5C542", 0], // rouge, étoiles dorées
  ["#2E8B4A", "#FFFFFF", 1], // vert, pois blancs
  ["#F2C230", "#C8202A", 2], // or, rayures rouges
  ["#2B5FB8", "#FFFFFF", 3], // bleu, flocons
  ["#FFFFFF", "#D7262E", 4], // blanc, rayures sucre d'orge
  ["#8A2BB0", "#F5C542", 1], // violet, pois dorés
];
export const NB_PAPIERS = PAPIERS.length;
export function texPapier(i: number, rep = 1): THREE.CanvasTexture {
  const [fond, motif, k] = PAPIERS[((i % PAPIERS.length) + PAPIERS.length) % PAPIERS.length];
  const t = texture(`lu-papier|${i % PAPIERS.length}`, 256, 256, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = motif;
    c.strokeStyle = motif;
    if (k === 0) {
      for (let j = 0; j < 8; j++) {
        const x = (j % 4) * 64 + (Math.floor(j / 4) % 2) * 32 + 16;
        const y = Math.floor(j / 4) * 128 + 40;
        etoile(c, x, y, 20, 8);
        etoile(c, x + 32, y + 64, 12, 5);
      }
    } else if (k === 1) {
      for (let j = 0; j < 16; j++) {
        c.beginPath();
        c.arc((j % 4) * 64 + 32 + (Math.floor(j / 4) % 2) * 32, Math.floor(j / 4) * 64 + 32, 12, 0, Math.PI * 2);
        c.fill();
      }
    } else if (k === 2) {
      for (let j = 0; j < 4; j++) c.fillRect(j * 64, 0, 22, 256);
    } else if (k === 3) {
      c.lineWidth = 5;
      for (let j = 0; j < 6; j++) {
        const x = (j % 3) * 86 + 40 + (Math.floor(j / 3) % 2) * 40;
        const y = Math.floor(j / 3) * 128 + 60;
        for (let a = 0; a < 3; a++) {
          c.beginPath();
          c.moveTo(x - Math.cos((a * Math.PI) / 3) * 22, y - Math.sin((a * Math.PI) / 3) * 22);
          c.lineTo(x + Math.cos((a * Math.PI) / 3) * 22, y + Math.sin((a * Math.PI) / 3) * 22);
          c.stroke();
        }
      }
    } else {
      c.save();
      c.translate(128, 128);
      c.rotate(-Math.PI / 4);
      for (let j = -6; j < 6; j++) c.fillRect(j * 48, -200, 20, 400);
      c.fillStyle = "#2E8B4A";
      for (let j = -6; j < 6; j++) c.fillRect(j * 48 + 26, -200, 8, 400);
      c.restore();
    }
  });
  return rep === 1 ? t : repeter(t, rep, rep);
}
function etoile(c: Ctx, x: number, y: number, R: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r : R;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fill();
}

// ================================================================== Les textes-gags (lisibles)
/** Proportions (largeur / hauteur) des plaques de texte. */
export const RATIO = { carte: 1.5, etiquette: 1.25, panneau: 1.7, arrivee: 4.2, numero: 1.6, lettre: 0.62, presse: 0.75, wc: 1.4 };
/** Carte des chaussettes : « JOYEUX PIED ! » (houx dessiné). */
export function texCarte(): THREE.CanvasTexture {
  const W = 768;
  const H = W / RATIO.carte;
  return texture("lu-carte", W, H, (c) => {
    c.fillStyle = "#FFFDF4";
    plein(c, 0, 0, W, H, 40);
    c.strokeStyle = "#C8202A";
    c.lineWidth = 18;
    trait(c, 18, 18, W - 36, H - 36, 30);
    // houx
    for (const [x, y, s] of [[110, 110, 1], [W - 110, H - 100, -1]] as Array<[number, number, number]>) {
      c.fillStyle = "#2E8B4A";
      for (const a of [-0.5, 0.5]) {
        c.save();
        c.translate(x, y);
        c.rotate(a * s);
        c.beginPath();
        c.ellipse(0, -34, 20, 42, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      c.fillStyle = "#D7262E";
      for (const [u, v] of [[-10, 6], [12, 4], [0, 22]]) {
        c.beginPath();
        c.arc(x + u, y + v, 13, 0, Math.PI * 2);
        c.fill();
      }
    }
    ecrire(c, "JOYEUX", W / 2, H * 0.36, W * 0.62, 150, "#C8202A");
    ecrire(c, "PIED !", W / 2, H * 0.68, W * 0.62, 170, "#1F6E3A");
  });
}
/** Étiquette de la chaise : « 1 AN » + « NE PAS OUVRIR AVANT MINUIT ». */
export function texEtiquetteChaise(): THREE.CanvasTexture {
  const W = 800;
  const H = W / RATIO.etiquette;
  return texture("lu-etiq-chaise", W, H, (c) => {
    c.fillStyle = "#FFF6DC";
    plein(c, 0, 0, W, H, 36);
    c.strokeStyle = "#B8862A";
    c.lineWidth = 14;
    trait(c, 14, 14, W - 28, H - 28, 28);
    // œillet
    c.fillStyle = "#B8862A";
    c.beginPath();
    c.arc(W / 2, 54, 22, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFF6DC";
    c.beginPath();
    c.arc(W / 2, 54, 10, 0, Math.PI * 2);
    c.fill();
    ecrire(c, "1 AN", W / 2, H * 0.3, W * 0.7, 190, "#C8202A");
    c.fillStyle = "#1F2A44";
    c.fillRect(W * 0.18, H * 0.47, W * 0.64, 8);
    ecrire(c, "NE PAS OUVRIR", W / 2, H * 0.62, W * 0.84, 110, "#1F2A44");
    ecrire(c, "AVANT MINUIT", W / 2, H * 0.83, W * 0.84, 110, "#1F2A44");
  });
}
/** Panneau du parcours : « PARCOURS HOMOLOGUÉ » (tampon vert). */
export function texPanneau(): THREE.CanvasTexture {
  const W = 1024;
  const H = W / RATIO.panneau;
  return texture("lu-panneau", W, H, (c) => {
    c.fillStyle = "#1F6E3A";
    plein(c, 0, 0, W, H, 40);
    c.fillStyle = "#FFFDF4";
    plein(c, 22, 22, W - 44, H - 44, 28);
    ecrire(c, "PARCOURS", W / 2, H * 0.3, W * 0.8, 170, "#C8202A");
    ecrire(c, "HOMOLOGUÉ", W / 2, H * 0.58, W * 0.84, 160, "#1F6E3A");
    // petites étoiles et le tampon
    c.fillStyle = "#F2B630";
    for (let i = 0; i < 5; i++) etoile(c, W / 2 - 160 + i * 80, H * 0.83, 26, 11);
  });
}
/** Banderole d'arrivée au-dessus de la porte des toilettes. */
export function texArrivee(): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO.arrivee);
  return texture("lu-arrivee", W, H, (c) => {
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? "#17171C" : "#FFFFFF";
      c.fillRect(i * 64, 0, 64, 26);
      c.fillStyle = i % 2 ? "#FFFFFF" : "#17171C";
      c.fillRect(i * 64, H - 26, 64, 26);
    }
    c.fillStyle = "#C8202A";
    c.fillRect(0, 26, W, H - 52);
    ecrire(c, "ARRIVÉE", W / 2, H / 2, W * 0.7, H - 70, "#FFFFFF");
  });
}
/** Étiquette du papier toilette : « N°001 ». */
export function texNumero(): THREE.CanvasTexture {
  const W = 512;
  const H = W / RATIO.numero;
  return texture("lu-numero", W, H, (c) => {
    c.fillStyle = "#FFFDF4";
    plein(c, 0, 0, W, H, 28);
    c.strokeStyle = "#C8202A";
    c.lineWidth = 12;
    trait(c, 12, 12, W - 24, H - 24, 20);
    ecrire(c, "N°001", W / 2, H * 0.47, W * 0.8, 170, "#C8202A");
    ecrire(c, "ÉDITION LIMITÉE", W / 2, H * 0.82, W * 0.74, 40, "#1F2A44", 800);
  });
}
/** La LETTRE DE DÉMISSION (rouleau de parchemin) : titre, lignes, signature « Le lutin ». */
export function texLettre(): THREE.CanvasTexture {
  const W = 620;
  const H = Math.round(W / RATIO.lettre);
  return texture("lu-lettre", W, H, (c) => {
    c.fillStyle = "#F8EDCF";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(170,120,60,0.18)";
    for (let i = 0; i < 40; i++) c.fillRect(al(i) * W, al(i + 50) * H, 30, 2);
    ecrire(c, "LETTRE DE", W / 2, 90, W * 0.8, 92, "#8A1A1A");
    ecrire(c, "DÉMISSION", W / 2, 190, W * 0.84, 104, "#8A1A1A");
    c.fillStyle = "#8A1A1A";
    c.fillRect(W * 0.2, 252, W * 0.6, 7);
    c.fillStyle = "rgba(40,30,20,0.5)";
    for (let i = 0; i < 9; i++) c.fillRect(64, 300 + i * 46, i === 8 ? 260 : W - 128, 12);
    ecrire(c, "Le lutin", W * 0.62, H - 110, W * 0.5, 60, "#1F2A44", 700);
    c.strokeStyle = "#1F2A44";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(W * 0.4, H - 70);
    c.quadraticCurveTo(W * 0.6, H - 40, W * 0.86, H - 80);
    c.stroke();
    // sceau rouge
    c.fillStyle = "#C8202A";
    c.beginPath();
    c.arc(110, H - 100, 46, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F5C542";
    etoile(c, 110, H - 100, 26, 11);
  });
}
/** Presse-papiers du lutin : « INSPECTION » + cases cochées. */
export function texPresse(): THREE.CanvasTexture {
  const W = 384;
  const H = Math.round(W / RATIO.presse);
  return texture("lu-presse", W, H, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, W, H);
    ecrire(c, "INSPECTION", W / 2, 50, W * 0.84, 52, "#C8202A");
    for (let i = 0; i < 6; i++) {
      const y = 110 + i * 62;
      c.strokeStyle = "#1F2A44";
      c.lineWidth = 5;
      c.strokeRect(28, y, 36, 36);
      c.strokeStyle = "#1F8A3A";
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(32, y + 18);
      c.lineTo(44, y + 32);
      c.lineTo(68, y - 4);
      c.stroke();
      c.fillStyle = "rgba(31,42,68,0.55)";
      c.fillRect(84, y + 12, W - 130 - (i % 3) * 40, 12);
    }
  });
}
/** Plaque « WC » de la porte des toilettes. */
export function texWC(): THREE.CanvasTexture {
  const W = 280;
  const H = Math.round(W / RATIO.wc);
  return texture("lu-wc", W, H, (c) => {
    c.fillStyle = "#FFFFFF";
    plein(c, 0, 0, W, H, 24);
    c.strokeStyle = "#2B5FB8";
    c.lineWidth = 10;
    trait(c, 8, 8, W - 16, H - 16, 18);
    ecrire(c, "WC", W / 2, H / 2 + 4, W * 0.7, 130, "#2B5FB8");
  });
}
/** Petite étiquette de vêtement emballé (PULL, JEAN…). */
export function texEtiquette(mot: string): THREE.CanvasTexture {
  return texture(`lu-etiq|${mot}`, 256, 160, (c) => {
    c.fillStyle = "#FFFDF4";
    plein(c, 0, 0, 256, 160, 20);
    c.strokeStyle = "#B8862A";
    c.lineWidth = 8;
    trait(c, 6, 6, 244, 148, 16);
    ecrire(c, mot, 128, 84, 210, 80, "#C8202A");
  });
}
/** Cadran du chronomètre. */
export function texChrono(): THREE.CanvasTexture {
  return texture("lu-chrono", 128, 128, (c) => {
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(64, 64, 62, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#17171C";
    c.lineWidth = 6;
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      c.beginPath();
      c.moveTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48);
      c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56);
      c.stroke();
    }
    c.strokeStyle = "#C8202A";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(64, 64);
    c.lineTo(64 + 40, 64 - 22);
    c.stroke();
  });
}
/** Drapeau « humeur » des tas de céréales : 0 content, 1 grognon, 2 rêveur. */
export function texHumeur(k: number): THREE.CanvasTexture {
  return texture(`lu-humeur|${k}`, 128, 128, (c) => {
    c.fillStyle = ["#FFE066", "#9AD0FF", "#F7B2D0"][k % 3];
    c.beginPath();
    c.arc(64, 64, 60, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    c.stroke();
    c.fillStyle = ENCRE;
    for (const x of [44, 84]) {
      c.beginPath();
      if (k % 3 === 2) {
        c.lineWidth = 7;
        c.arc(x, 54, 10, Math.PI * 0.1, Math.PI * 0.9);
        c.stroke();
      } else c.arc(x, 52, 8, 0, Math.PI * 2);
      c.fill();
    }
    c.lineWidth = 8;
    c.beginPath();
    if (k % 3 === 1) c.arc(64, 104, 22, Math.PI * 1.15, Math.PI * 1.85);
    else c.arc(64, 70, 24, Math.PI * 0.15, Math.PI * 0.85);
    c.stroke();
  });
}
/** Face d'une boîte de céréales (nom inventé, générique). */
export function texCereales(i: number): THREE.CanvasTexture {
  const fonds = ["#F2A21E", "#D7262E", "#2B8FD0", "#7A3FC8", "#2E8B4A"];
  return texture(`lu-cereales|${i % 5}`, 256, 360, (c) => {
    c.fillStyle = fonds[i % 5];
    c.fillRect(0, 0, 256, 360);
    c.fillStyle = "#FFFFFF";
    plein(c, 18, 26, 220, 92, 18);
    ecrire(c, "CÉRÉALES", 128, 72, 196, 52, fonds[i % 5]);
    c.fillStyle = "#FFFDF4";
    c.beginPath();
    c.ellipse(128, 250, 88, 60, 0, 0, Math.PI * 2);
    c.fill();
    const coul = ["#F5C542", "#E8566A", "#7FCBFF", "#9BD37A"];
    for (let j = 0; j < 14; j++) {
      c.fillStyle = coul[j % 4];
      c.beginPath();
      c.arc(70 + al(i * 30 + j) * 116, 222 + al(i * 30 + j + 7) * 50, 11, 0, Math.PI * 2);
      c.fill();
    }
  });
}

// ================================================================== La maison
/** Façade à COLOMBAGES (crépi crème, poutres brun foncé en croix de Saint-André), répétable. */
export function texColombage(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("lu-colombage", 512, 512, (c) => {
    c.fillStyle = "#F4E6C8";
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = "rgba(160,130,90,0.12)";
    for (let i = 0; i < 300; i++) c.fillRect(al(i) * 512, al(i + 300) * 512, 3, 3);
    c.fillStyle = "#4A2E1C";
    c.fillRect(0, 0, 512, 34);
    c.fillRect(0, 478, 512, 34);
    c.fillRect(0, 0, 34, 512);
    c.fillRect(478, 0, 34, 512);
    c.fillRect(239, 0, 34, 512);
    c.strokeStyle = "#4A2E1C";
    c.lineWidth = 30;
    c.beginPath();
    c.moveTo(34, 34);
    c.lineTo(239, 478);
    c.moveTo(239, 34);
    c.lineTo(34, 478);
    c.moveTo(273, 256);
    c.lineTo(478, 34);
    c.moveTo(273, 256);
    c.lineTo(478, 478);
    c.stroke();
  });
  return rx === 1 && ry === 1 ? t : repeter(t, rx, ry);
}
/** Papier peint (rayures douces + petits motifs), répétable. */
export function texPapierPeint(fond: string, raie: string, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture(`lu-pp|${fond}|${raie}`, 256, 256, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = raie;
    for (let i = 0; i < 4; i++) c.fillRect(i * 64 + 26, 0, 12, 256);
    c.globalAlpha = 0.5;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) etoile(c, i * 64 + 58 - 26, j * 64 + 32, 7, 3);
    c.globalAlpha = 1;
  });
  return repeter(t, rx, ry);
}
/** Parquet (lames), répétable. */
export function texParquet(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("lu-parquet", 512, 512, (c) => {
    const tons = ["#B9814A", "#A8723E", "#C48C52", "#9E6A38"];
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 3; i++) {
        const dec = (j % 2) * 85;
        c.fillStyle = tons[(i + j * 3) % 4];
        c.fillRect(i * 170 + dec - 170, j * 64, 170, 64);
        c.fillRect(i * 170 + dec, j * 64, 170, 64);
        c.fillStyle = "rgba(60,30,10,0.35)";
        c.fillRect(i * 170 + dec, j * 64, 3, 64);
      }
    c.fillStyle = "rgba(60,30,10,0.35)";
    for (let j = 0; j < 8; j++) c.fillRect(0, j * 64, 512, 3);
  });
  return repeter(t, rx, ry);
}
/** Carrelage (cuisine), damier crème et rouge. */
export function texCarrelage(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("lu-carrelage", 256, 256, (c) => {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = (i + j) % 2 ? "#EFE4CE" : "#B8584C";
        c.fillRect(i * 64, j * 64, 64, 64);
      }
    c.strokeStyle = "rgba(80,50,40,0.35)";
    c.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      c.beginPath();
      c.moveTo(i * 64, 0);
      c.lineTo(i * 64, 256);
      c.moveTo(0, i * 64);
      c.lineTo(256, i * 64);
      c.stroke();
    }
  });
  return repeter(t, rx, ry);
}
/** Ciel d'hiver (gris-bleu lumineux, doux). */
export function texCielHiver(): THREE.CanvasTexture {
  return texture("lu-ciel", 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#7FA6CF");
    g.addColorStop(0.6, "#C3D7EA");
    g.addColorStop(1, "#EEF3F8");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < 10; i++) {
      const x = (i * 211) % 1024;
      const y = 80 + ((i * 97) % 220);
      plein(c, x - 120, y, 260, 44, 22);
      plein(c, x - 50, y - 26, 140, 52, 26);
    }
  });
}
/** Neige au sol (légères ondulations bleutées), répétable. */
export function texNeige(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("lu-neige", 256, 256, (c) => {
    c.fillStyle = "#F4F8FC";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(150,180,215,0.18)";
    for (let i = 0; i < 40; i++) {
      c.beginPath();
      c.ellipse(al(i) * 256, al(i + 40) * 256, 30 + 30 * al(i + 80), 8, 0, 0, Math.PI * 2);
      c.fill();
    }
  });
  return repeter(t, rx, ry);
}
/** Tapis du salon (rouge à frise dorée). */
export function texTapis(): THREE.CanvasTexture {
  return texture("lu-tapis", 512, 384, (c) => {
    c.fillStyle = "#9A1E26";
    c.fillRect(0, 0, 512, 384);
    c.strokeStyle = "#E2B33C";
    c.lineWidth = 12;
    c.strokeRect(24, 24, 464, 336);
    c.lineWidth = 5;
    c.strokeRect(48, 48, 416, 288);
    c.fillStyle = "#E2B33C";
    for (let i = 0; i < 5; i++) etoile(c, 96 + i * 80, 192, 20, 8);
  });
}
