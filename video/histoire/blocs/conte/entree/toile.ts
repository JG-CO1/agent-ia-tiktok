/**
 * « Tout le monde a une musique d'entrée… sauf moi ! » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucune
 * marque, aucune police externe) : VISAGES très expressifs (le héros à lunettes rondes puis lunettes noires, le policier à grosse
 * moustache, le boulanger aux joues roses, le maire à petites lunettes, la vendeuse, le serveur à fine moustache, la vieille dame,
 * l'habitant, les figurants), les BANDEROLES lumineuses des enceintes (« ♪ SUPER-HÉROS », « ♪ ROCKSTAR », « ♪ ORCHESTRE »,
 * « ♪ IMPRIMANTE EN PANNE », « BOURRAGE PAPIER », « PLUS D'ENCRE », « ♪ ÉPIQUE » ; la note de musique est DESSINÉE, pas tirée d'une
 * police), enseignes inventées (BOURG-FANFARE, BOULANGERIE, ÉPICERIE BOUM, CHEZ TONTON, MAIRIE), écrans de la console sonore, bouton
 * « HÉROS », sols (pavés, damier, parquet, marbre), nappe à carreaux, tapis rouge, chemise à carreaux, feuille imprimée, rue vue par
 * une porte. Tout texte est MESURÉ (≤ 86 % de la largeur de sa plaque).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import type { Ban } from "./histoire";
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
/** Copie répétée (mémorisée) d'une texture. */
export const repeter = (t: THREE.CanvasTexture, rx = 1, ry = 1) => {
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
export type SpecVisage = { qui: Role; peau: string; face: Face; ouv: number; noires?: boolean; cils?: boolean };
type Deco = { moustache?: "grosse" | "fine"; lunettes?: string; petites?: boolean; noires?: boolean; cils?: boolean; sourcil?: string; joues?: boolean; grosse?: boolean; rides?: boolean };
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "heros":
      return s.noires ? { sourcil: "#3A2416", grosse: true, noires: true } : { sourcil: "#3A2416", grosse: true, lunettes: "#2A1E18" };
    case "policier":
      return { moustache: "grosse", sourcil: "#1E1410", grosse: true };
    case "boulanger":
      return { sourcil: "#5A3418", joues: true, grosse: true };
    case "maire":
      return { lunettes: "#B8902A", petites: true, sourcil: "#9A9AA2", joues: true, grosse: true };
    case "vendeuse":
      return { cils: true, sourcil: "#4A2A18" };
    case "serveur":
      return { moustache: "fine", sourcil: "#1E1712" };
    case "cliente":
      return { cils: true, lunettes: "#8A5A9A", sourcil: "#CFCFD4", joues: true, rides: true };
    case "habitant":
      return { sourcil: "#241612", grosse: true };
    default:
      return { cils: s.cils, sourcil: "#2A1E16" };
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
  const dims: Record<string, [number, number, number]> = { normal: [50, 60, 20], grand: [66, 82, 15], rond: [62, 70, 28], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [70, 84, 8] };
  if (D.joues || f.rose) {
    c.fillStyle = "rgba(240,90,110,0.5)";
    for (const x of X) {
      c.beginPath();
      c.ellipse(x + (x < 128 ? -14 : 14), 168, 30, 18, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (D.rides) {
    c.strokeStyle = "rgba(120,70,50,0.45)";
    c.lineWidth = 4;
    for (const x of X) {
      const sg = x < 128 ? -1 : 1;
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        c.moveTo(x + sg * 36, yO - 6 + i * 12);
        c.lineTo(x + sg * 52, yO - 12 + i * 14);
        c.stroke();
      }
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
    X.forEach((x) => oeil(c, x, yO + bas, w, h, pup, dx, dy));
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
  // ---- lunettes noires du héros : elles couvrent les yeux (reflet blanc), sourcils au-dessus
  if (D.noires) {
    c.fillStyle = "#0C0C10";
    plein(c, 34, yO - 30, 88, 58, 18);
    plein(c, 134, yO - 30, 88, 58, 18);
    c.fillRect(118, yO - 22, 20, 10);
    c.fillStyle = "rgba(255,255,255,0.55)";
    for (const x of [52, 152]) {
      c.save();
      c.translate(x, yO - 12);
      c.rotate(-0.5);
      c.fillRect(0, 0, 30, 8);
      c.restore();
    }
  }
  // ---- sourcils (TRÈS expressifs)
  c.fillStyle = D.sourcil ?? "#1E1712";
  const ys = (ye === "grand" || ye === "points" ? 58 : 70) - (D.grosse ? 4 : 0) - (D.noires ? 14 : 0);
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
  // ---- nez
  c.fillStyle = s.qui === "boulanger" ? "#E8808A" : "rgba(90,40,20,0.2)";
  if (s.qui === "boulanger") {
    c.beginPath();
    c.arc(128, 150, 15, 0, Math.PI * 2);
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
  // ---- moustaches
  if (D.moustache === "grosse") {
    c.fillStyle = "#3A2214";
    c.beginPath();
    const yM = 172;
    c.moveTo(128, yM - 6);
    c.quadraticCurveTo(84, yM - 26, 36, yM + 6);
    c.quadraticCurveTo(40, yM + 26, 70, yM + 18);
    c.quadraticCurveTo(100, yM + 16, 128, yM + 6);
    c.quadraticCurveTo(156, yM + 16, 186, yM + 18);
    c.quadraticCurveTo(216, yM + 26, 220, yM + 6);
    c.quadraticCurveTo(172, yM - 26, 128, yM - 6);
    c.closePath();
    c.fill();
  } else if (D.moustache === "fine") {
    c.strokeStyle = "#1E1712";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(92, 178);
    c.quadraticCurveTo(128, 160, 164, 178);
    c.stroke();
  }
  // ---- lunettes
  if (D.lunettes) {
    c.strokeStyle = D.lunettes;
    c.lineWidth = D.petites ? 6 : 7;
    c.fillStyle = "rgba(200,230,255,0.14)";
    for (const x of X) {
      c.beginPath();
      if (D.petites) rr(c, x - 28, yO - 6, 56, 34, 8);
      else c.arc(x, yO + 4, 38, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(X[0] + (D.petites ? 28 : 38), yO + 4);
    c.lineTo(X[1] - (D.petites ? 28 : 38), yO + 4);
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
  const cle = `en-vis|${s.qui}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}|${s.noires ? 1 : 0}${s.cils ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ================================================================== Banderoles des enceintes (émissives)
/** Note de musique dessinée (croche double). */
function note(c: Ctx, x: number, y: number, h: number, col: string) {
  c.fillStyle = col;
  c.strokeStyle = col;
  const r = h * 0.18;
  c.beginPath();
  c.ellipse(x, y + h * 0.36, r * 1.25, r, -0.4, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(x + h * 0.55, y + h * 0.28, r * 1.25, r, -0.4, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = h * 0.09;
  c.beginPath();
  c.moveTo(x + r * 1.1, y + h * 0.34);
  c.lineTo(x + r * 1.1, y - h * 0.42);
  c.lineTo(x + h * 0.55 + r * 1.1, y - h * 0.5);
  c.lineTo(x + h * 0.55 + r * 1.1, y + h * 0.26);
  c.stroke();
  c.lineWidth = h * 0.16;
  c.beginPath();
  c.moveTo(x + r * 1.1, y - h * 0.36);
  c.lineTo(x + h * 0.55 + r * 1.1, y - h * 0.44);
  c.stroke();
}
/** Triangle d'alerte dessiné. */
function alerte(c: Ctx, x: number, y: number, h: number, col: string) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x, y - h / 2);
  c.lineTo(x + h * 0.58, y + h / 2);
  c.lineTo(x - h * 0.58, y + h / 2);
  c.closePath();
  c.fill();
  c.fillStyle = "#1A0404";
  c.fillRect(x - h * 0.06, y - h * 0.18, h * 0.12, h * 0.38);
  c.fillRect(x - h * 0.06, y + h * 0.27, h * 0.12, h * 0.11);
}
export const RATIO_BAN = 5.4;
const BANS: Record<Ban, { t: string; fond: string; encre: string; bord: string; icone: "note" | "alerte" }> = {
  superheros: { t: "SUPER-HÉROS", fond: "#0B1E4A", encre: "#FFD23A", bord: "#FF3A3A", icone: "note" },
  rockstar: { t: "ROCKSTAR", fond: "#2A0838", encre: "#FF5AD2", bord: "#3AE0FF", icone: "note" },
  orchestre: { t: "ORCHESTRE", fond: "#3A0A10", encre: "#FFE08A", bord: "#FFD23A", icone: "note" },
  imprimante: { t: "IMPRIMANTE EN PANNE", fond: "#1A0606", encre: "#FF4A3A", bord: "#FF4A3A", icone: "note" },
  bourrage: { t: "BOURRAGE PAPIER", fond: "#2A0404", encre: "#FFFFFF", bord: "#FF2A2A", icone: "alerte" },
  encre: { t: "PLUS D'ENCRE", fond: "#2A0404", encre: "#FFFFFF", bord: "#FF2A2A", icone: "alerte" },
  epique: { t: "ÉPIQUE", fond: "#3A2404", encre: "#FFE27A", bord: "#FFB020", icone: "note" },
};
export function texBanniere(b: Ban): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO_BAN);
  const B = BANS[b];
  return texture(`en-ban|${b}`, W, H, (c) => {
    c.fillStyle = B.fond;
    c.fillRect(0, 0, W, H);
    // points lumineux du panneau
    c.fillStyle = "rgba(255,255,255,0.05)";
    for (let y = 6; y < H; y += 12) for (let x = 6; x < W; x += 12) c.fillRect(x, y, 4, 4);
    c.strokeStyle = B.bord;
    c.lineWidth = 12;
    trait(c, 10, 10, W - 20, H - 20, 22);
    const ic = H * 0.5;
    const gauche = 60 + ic * 0.9;
    if (B.icone === "note") note(c, 54, H / 2, ic, B.encre);
    else alerte(c, 54 + ic * 0.55, H / 2, ic * 0.9, B.encre);
    ecrire(c, B.t, (gauche + W - 40) / 2, H / 2 + 4, (W - 40 - gauche) * 0.92, H * 0.6, B.encre, 900);
  });
}
/** Banderole éteinte : panneau sombre à points. */
export function texBanEteinte(): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO_BAN);
  return texture("en-ban-off", W, H, (c) => {
    c.fillStyle = "#15161C";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,0.07)";
    for (let y = 6; y < H; y += 12) for (let x = 6; x < W; x += 12) c.fillRect(x, y, 4, 4);
    c.strokeStyle = "#3A3C46";
    c.lineWidth = 12;
    trait(c, 10, 10, W - 20, H - 20, 22);
  });
}
/** Grille d'enceinte (trous ronds), avec cône central. */
export function texGrille(): THREE.CanvasTexture {
  return texture("en-grille", 256, 160, (c) => {
    c.fillStyle = "#2A2A30";
    c.fillRect(0, 0, 256, 160);
    c.fillStyle = "#0C0C10";
    for (let y = 10; y < 160; y += 14) for (let x = 10 + ((y / 14) % 2) * 7; x < 256; x += 14) {
      c.beginPath();
      c.arc(x, y, 4.2, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = "#C8A040";
    c.lineWidth = 8;
    trait(c, 4, 4, 248, 152, 18);
  });
}

// ================================================================== Enseignes
export const RATIO_ENS = 4.2;
export function texEnseigne(texte: string, fond: string, encre: string, bord: string): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO_ENS);
  return texture(`en-ens|${texte}|${fond}`, W, H, (c) => {
    c.fillStyle = fond;
    plein(c, 0, 0, W, H, 30);
    c.strokeStyle = bord;
    c.lineWidth = 14;
    trait(c, 14, 14, W - 28, H - 28, 22);
    ecrire(c, texte, W / 2, H / 2 + 6, W * 0.84, H * 0.62, encre, 900, ["rgba(0,0,0,0.35)", 10]);
  });
}
/** Grand bandeau de l'arche : « BOURG-FANFARE ». */
export const RATIO_ARCHE = 5.6;
export function texArche(): THREE.CanvasTexture {
  const W = 1280;
  const H = Math.round(W / RATIO_ARCHE);
  return texture("en-arche", W, H, (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#F4C20D");
    g.addColorStop(1, "#E89A0A");
    c.fillStyle = g;
    plein(c, 0, 0, W, H, 40);
    c.strokeStyle = "#8A2A12";
    c.lineWidth = 16;
    trait(c, 16, 16, W - 32, H - 32, 28);
    note(c, 90, H / 2, H * 0.48, "#8A2A12");
    note(c, W - 160, H / 2, H * 0.48, "#8A2A12");
    ecrire(c, "BOURG-FANFARE", W / 2, H / 2 + 8, W * 0.62, H * 0.6, "#FFFFFF", 900, ["#8A2A12", 16]);
  });
}

// ================================================================== Console sonore
export const RATIO_ECRAN = 1.7;
/** Écran d'un habitant : nom + sa musique (alerte rouge si IMPRIMANTE). */
export function texEcran(nom: string, mus: string, mauvais: boolean): THREE.CanvasTexture {
  const W = 512;
  const H = Math.round(W / RATIO_ECRAN);
  return texture(`en-ecran|${nom}|${mus}|${mauvais ? 1 : 0}`, W, H, (c) => {
    c.fillStyle = "#06121E";
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(80,200,255,0.18)";
    c.lineWidth = 2;
    for (let y = 0; y < H; y += 8) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(W, y);
      c.stroke();
    }
    ecrire(c, nom, W / 2, H * 0.3, W * 0.84, H * 0.26, "#8FE8FF", 900);
    const col = mauvais ? "#FF4A3A" : "#FFD23A";
    c.fillStyle = mauvais ? "rgba(255,40,30,0.18)" : "rgba(255,210,60,0.14)";
    plein(c, W * 0.06, H * 0.5, W * 0.88, H * 0.38, 16);
    note(c, W * 0.1, H * 0.69, H * 0.22, col);
    ecrire(c, mus, W * 0.6, H * 0.7, W * 0.58, H * 0.2, col, 900);
  });
}
/** Étiquette du gros bouton : « HÉROS ». */
export const RATIO_BOUTON = 2.6;
export function texBouton(): THREE.CanvasTexture {
  const W = 512;
  const H = Math.round(W / RATIO_BOUTON);
  return texture("en-bouton", W, H, (c) => {
    c.fillStyle = "#F2F2F0";
    plein(c, 0, 0, W, H, 20);
    c.strokeStyle = "#17171C";
    c.lineWidth = 10;
    trait(c, 8, 8, W - 16, H - 16, 14);
    ecrire(c, "HÉROS", W / 2, H / 2 + 4, W * 0.8, H * 0.66, "#C8141E", 900);
  });
}
/** Plaque de la salle : « CONSOLE SONORE MUNICIPALE » sur deux lignes. */
export const RATIO_PLAQUE = 2.4;
export function texPlaqueConsole(): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO_PLAQUE);
  return texture("en-plaque-console", W, H, (c) => {
    c.fillStyle = "#1A2230";
    plein(c, 0, 0, W, H, 26);
    c.strokeStyle = "#C8A040";
    c.lineWidth = 12;
    trait(c, 12, 12, W - 24, H - 24, 20);
    ecrire(c, "CONSOLE SONORE", W / 2, H * 0.36, W * 0.84, H * 0.3, "#FFD23A", 900);
    ecrire(c, "MUNICIPALE", W / 2, H * 0.7, W * 0.7, H * 0.26, "#FFD23A", 900);
  });
}

// ================================================================== Petits objets
/** Feuille imprimée (lignes de texte grises, une ligne rouge « ERREUR » abstraite). */
export function texFeuille(): THREE.CanvasTexture {
  return texture("en-feuille", 128, 180, (c) => {
    c.fillStyle = "#FAFAF6";
    c.fillRect(0, 0, 128, 180);
    c.fillStyle = "#B8BCC6";
    for (let i = 0; i < 11; i++) c.fillRect(14, 18 + i * 14, 70 + 30 * al(i + 3), 5);
    c.fillStyle = "#E04A3A";
    c.fillRect(14, 168 - 8, 60, 6);
  });
}
/** Numéro de table (chevalet) : « 4 ». */
export function texNumero(n: number): THREE.CanvasTexture {
  return texture(`en-num|${n}`, 128, 128, (c) => {
    c.fillStyle = "#FFFFFF";
    plein(c, 0, 0, 128, 128, 14);
    c.strokeStyle = "#B0141E";
    c.lineWidth = 8;
    trait(c, 6, 6, 116, 116, 10);
    ecrire(c, String(n), 64, 68, 90, 96, "#B0141E", 900);
  });
}
/** Écran du téléphone de l'habitant : enregistrement (point rouge), silhouette du tas de papier. */
export function texTelephone(): THREE.CanvasTexture {
  return texture("en-tel", 128, 220, (c) => {
    c.fillStyle = "#9FD8F5";
    c.fillRect(0, 0, 128, 220);
    c.fillStyle = "#F4F4F0";
    c.beginPath();
    c.moveTo(14, 210);
    c.quadraticCurveTo(64, 70, 114, 210);
    c.fill();
    c.fillStyle = "#EDB993";
    c.beginPath();
    c.arc(64, 104, 20, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#0C0C10";
    c.fillRect(46, 96, 36, 10);
    c.fillStyle = "#E81E2A";
    c.beginPath();
    c.arc(22, 22, 10, 0, Math.PI * 2);
    c.fill();
  });
}
/** Cadran d'horloge. */
export function texCadran(): THREE.CanvasTexture {
  return texture("en-cadran", 256, 256, (c) => {
    c.fillStyle = "#FBF6E8";
    c.beginPath();
    c.arc(128, 128, 124, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#2A2A30";
    c.lineWidth = 10;
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.lineWidth = i % 3 ? 5 : 10;
      c.beginPath();
      c.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
      c.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112);
      c.stroke();
    }
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 + 50, 128 - 30);
    c.moveTo(128, 128);
    c.lineTo(128 - 8, 128 - 86);
    c.stroke();
  });
}
/** Drapeau inventé de la ville : bandes bleu / or, note blanche. */
export function texDrapeau(): THREE.CanvasTexture {
  return texture("en-drapeau", 256, 170, (c) => {
    c.fillStyle = "#2A5FD0";
    c.fillRect(0, 0, 256, 170);
    c.fillStyle = "#F4C20D";
    c.fillRect(0, 56, 256, 58);
    note(c, 104, 85, 56, "#FFFFFF");
  });
}

// ================================================================== Matières
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);
/** Pavés de la place (gris chaud, joints sombres). */
export function texPaves(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("en-paves", 256, 256, (c) => {
    c.fillStyle = "#8C8276";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const x = i * 32 + (j % 2) * 16;
        const v = al(i * 9 + j * 31);
        c.fillStyle = `hsl(${30 + 8 * v}, ${14 + 8 * v}%, ${60 + 10 * v}%)`;
        plein(c, (x % 256) + 2, j * 32 + 2, 28, 28, 6);
        if (x + 32 > 256) plein(c, x - 256 + 2, j * 32 + 2, 28, 28, 6);
      }
  });
  return repeter(t, q(rx), q(ry));
}
/** Damier noir et blanc (épicerie). */
export function texDamier(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("en-damier", 128, 128, (c) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      c.fillStyle = (i + j) % 2 ? "#2E3238" : "#F2EEE4";
      c.fillRect(i * 32, j * 32, 32, 32);
    }
  });
  return repeter(t, q(rx), q(ry));
}
/** Parquet chaud (restaurant). */
export function texParquet(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("en-parquet", 256, 256, (c) => {
    for (let j = 0; j < 8; j++) {
      const v = al(j * 7);
      c.fillStyle = `hsl(${26 + 6 * v}, ${45 + 10 * v}%, ${36 + 8 * v}%)`;
      c.fillRect(0, j * 32, 256, 32);
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.fillRect(0, j * 32, 256, 2);
      c.fillRect(((j * 97) % 256), j * 32, 3, 32);
    }
  });
  return repeter(t, q(rx), q(ry));
}
/** Marbre clair en damier (hall de la mairie). */
export function texMarbre(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("en-marbre", 256, 256, (c) => {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      c.fillStyle = (i + j) % 2 ? "#C9C2B6" : "#F2EEE6";
      c.fillRect(i * 128, j * 128, 128, 128);
    }
    c.strokeStyle = "rgba(120,110,100,0.25)";
    c.lineWidth = 2;
    for (let k = 0; k < 10; k++) {
      c.beginPath();
      c.moveTo(al(k) * 256, 0);
      c.bezierCurveTo(al(k + 1) * 256, 80, al(k + 2) * 256, 160, al(k + 3) * 256, 256);
      c.stroke();
    }
  });
  return repeter(t, q(rx), q(ry));
}
/** Papier peint à rayures. */
export function texRayures(fond: string, raie: string, rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture(`en-raies|${fond}|${raie}`, 128, 128, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = raie;
    for (let i = 0; i < 4; i++) c.fillRect(i * 32 + 4, 0, 10, 128);
  });
  return repeter(t, q(rx), q(ry));
}
/** Nappe à carreaux rouges et blancs. */
export function texNappe(): THREE.CanvasTexture {
  return texture("en-nappe", 128, 128, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(210,30,40,0.55)";
    for (let i = 0; i < 8; i += 2) {
      c.fillRect(i * 16, 0, 16, 128);
      c.fillRect(0, i * 16, 128, 16);
    }
  });
}
/** Tapis rouge à bordure dorée. */
export function texTapisRouge(ry = 1): THREE.CanvasTexture {
  const t = texture("en-tapis", 128, 256, (c) => {
    c.fillStyle = "#B0141E";
    c.fillRect(0, 0, 128, 256);
    c.fillStyle = "#F2B630";
    c.fillRect(0, 0, 10, 256);
    c.fillRect(118, 0, 10, 256);
    c.fillStyle = "rgba(0,0,0,0.12)";
    for (let y = 0; y < 256; y += 16) c.fillRect(16, y, 96, 2);
  });
  return repeter(t, 1, q(ry));
}
/** Chemise à carreaux orange (le héros). */
export function texCarreaux(): THREE.CanvasTexture {
  return texture("en-carreaux", 128, 128, (c) => {
    c.fillStyle = "#F08A2A";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(150,50,10,0.45)";
    for (let i = 0; i < 4; i++) {
      c.fillRect(i * 32 + 10, 0, 12, 128);
      c.fillRect(0, i * 32 + 10, 128, 12);
    }
    c.fillStyle = "rgba(255,230,180,0.35)";
    for (let i = 0; i < 4; i++) {
      c.fillRect(i * 32 + 26, 0, 3, 128);
      c.fillRect(0, i * 32 + 26, 128, 3);
    }
  });
}
/** Rue ensoleillée vue par une porte (fond des intérieurs). */
export function texRue(): THREE.CanvasTexture {
  return texture("en-rue", 256, 384, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 230);
    g.addColorStop(0, "#7EC4F2");
    g.addColorStop(1, "#CFEBFF");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 384);
    const cols = ["#F6D38A", "#F2A2B8", "#8FD3C7", "#B9A3E8", "#F4A86A"];
    for (let i = 0; i < 5; i++) {
      c.fillStyle = cols[i];
      c.fillRect(i * 56 - 10, 60 + 30 * al(i), 58, 200);
      c.fillStyle = "rgba(255,255,255,0.7)";
      for (let k = 0; k < 3; k++) c.fillRect(i * 56 + 4, 90 + 30 * al(i) + k * 46, 14, 20), c.fillRect(i * 56 + 26, 90 + 30 * al(i) + k * 46, 14, 20);
    }
    c.fillStyle = "#9A8E80";
    c.fillRect(0, 250, 256, 134);
    c.fillStyle = "#857A6E";
    for (let y = 262; y < 384; y += 20) for (let x = (y / 20) % 2 ? 0 : 10; x < 256; x += 22) c.fillRect(x, y, 16, 12);
  });
}
/** Ciel de nuit vu par la fenêtre de la salle de la console (lune, étoiles). */
export function texNuit(): THREE.CanvasTexture {
  return texture("en-nuit", 256, 256, (c) => {
    c.fillStyle = "#0A1434";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#FFFFFF";
    for (let i = 0; i < 40; i++) c.fillRect(al(i) * 256, al(i + 50) * 200, 2, 2);
    c.fillStyle = "#F4F2DA";
    c.beginPath();
    c.arc(180, 70, 30, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#1A2240";
    c.fillRect(0, 200, 256, 56);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = "#141A34";
      c.fillRect(i * 46, 150 + 30 * al(i + 7), 40, 120);
      c.fillStyle = "#FFD27A";
      c.fillRect(i * 46 + 10, 170 + 30 * al(i + 7), 8, 10);
    }
  });
}

/** Bouffée de fumée (disque flou blanc, transparent). */
export function texFumee(): THREE.CanvasTexture {
  return texture("en-fumee", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 5; i++) {
      const x = 64 + (al(i) - 0.5) * 34;
      const y = 64 + (al(i + 9) - 0.5) * 30;
      const r = 30 + al(i + 3) * 20;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.75)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }
  });
}
/** Vitrine (reflets, rideau bas, quelques formes de produits) ; `teinte` = couleur des produits. */
export function texVitrine(teinte: string): THREE.CanvasTexture {
  return texture(`en-vitrine|${teinte}`, 256, 200, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 200);
    g.addColorStop(0, "#BFE4F2");
    g.addColorStop(1, "#6E9AB8");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 200);
    c.fillStyle = "rgba(60,40,30,0.55)";
    c.fillRect(0, 120, 256, 80);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = meler(teinte, "#FFFFFF", al(i) * 0.4);
      plein(c, 14 + i * 34, 96 - al(i + 4) * 30, 24, 40 + al(i + 4) * 30, 6);
    }
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.moveTo(30, 0);
    c.lineTo(80, 0);
    c.lineTo(20, 200);
    c.lineTo(-30, 200);
    c.fill();
  });
}
/** Rayon de produits colorés (épicerie). */
export function texRayon(): THREE.CanvasTexture {
  const COUL = ["#E8505B", "#F2C230", "#4FB3E8", "#7BC67A", "#F08A3A", "#B07AE0", "#FFFFFF"];
  return texture("en-rayon", 512, 256, (c) => {
    c.fillStyle = "#6A4A2E";
    c.fillRect(0, 0, 512, 256);
    for (let r = 0; r < 4; r++) {
      const y0 = r * 64;
      c.fillStyle = "#3A2614";
      c.fillRect(0, y0 + 58, 512, 6);
      let x = 6;
      let i = 0;
      while (x < 500) {
        const w = 18 + al(r * 31 + i) * 26;
        const h = 26 + al(r * 17 + i * 3) * 26;
        c.fillStyle = COUL[Math.floor(al(r * 7 + i * 13) * COUL.length)];
        plein(c, x, y0 + 58 - h, w, h, 4);
        c.fillStyle = "rgba(255,255,255,0.55)";
        c.fillRect(x + 3, y0 + 58 - h * 0.6, w - 6, h * 0.22);
        x += w + 4;
        i++;
      }
    }
  });
}
/** Portrait encadré (hall) : buste inventé sur fond uni. */
export function texPortrait(k: number): THREE.CanvasTexture {
  const F = ["#2E4A6A", "#6A2E3A", "#3A5A3A"];
  return texture(`en-portrait|${k}`, 192, 256, (c) => {
    c.fillStyle = F[k % 3];
    c.fillRect(0, 0, 192, 256);
    c.fillStyle = "#E8B48A";
    plein(c, 66, 50, 60, 70, 18);
    c.fillStyle = "#2A2A30";
    plein(c, 36, 130, 120, 126, 30);
    c.fillStyle = "#F2B630";
    c.fillRect(60, 150, 72, 14);
    c.fillStyle = "#3A2416";
    plein(c, 62, 40, 68, 22, 10);
  });
}
/** Verre (capot du bouton) : bleuté, transparent, un reflet. */
export function texVerre(): THREE.CanvasTexture {
  return texture("en-verre", 64, 64, (c) => {
    c.fillStyle = "rgba(190,230,255,0.28)";
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "rgba(255,255,255,0.55)";
    c.fillRect(8, 6, 6, 52);
    c.strokeStyle = "rgba(255,255,255,0.7)";
    c.lineWidth = 3;
    c.strokeRect(1.5, 1.5, 61, 61);
  });
}
