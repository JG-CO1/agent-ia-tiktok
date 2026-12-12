/**
 * « Poirville » (humour) — textures dessinées au canevas (copie adaptée de « bourgoui » ; aucune image externe, aucun logo, aucune marque, aucune
 * police externe) : visages très expressifs (moustache grise du maire, suie après l'explosion, fontaines de larmes comiques…), visages de dessin
 * animé des poires-alarmes, le panneau du RÈGLEMENT et sa signature manuscrite (tracée à la main, en courbes), les enseignes (BOULANGERIE,
 * RESTAURANT, POIRES DU MAIRE, ANTI-POIRE EXPRESS…), l'amende géante, le panneau TAXI, PROMO, le portrait de poire, l'étiquette du bouton.
 * Tout texte est en français et MESURÉ (jamais plus large que sa plaque).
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
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900, police = POLICE): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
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
const meler = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
export const peauRouge = (peau: string, niveau: number) => (niveau <= 0 ? peau : meler(peau, "#E8392B", [0, 0.25, 0.48, 0.72][Math.min(3, Math.round(niveau))]));

// ------------------------------------------------------------------ Visages
const ENCRE = "#17171C";
export type SpecVisage = { qui: Role; v?: number; peau: string; face: Face; ouv: number };
/** Détails par habitant : moustache, lunettes, cils. */
const DECO_V: Array<{ moustache?: string; lunettes?: string; cils?: boolean; sourcil?: string }> = [
  { cils: true, sourcil: "#5A3A22" },
  { moustache: "#3A2A1E" },
  { cils: true, lunettes: "#2A5AA8", sourcil: "#C8C8C8" },
  {},
  { cils: true, sourcil: "#8A4A22" },
  { moustache: "#D8D8D8", lunettes: "#6A4A2A", sourcil: "#D8D8D8" },
  { cils: true },
  { sourcil: "#E2B33C" },
  { cils: true, lunettes: "#B8282E" },
  { moustache: "#4A2A16" },
  { cils: true, sourcil: "#2A1A12" },
  {},
];
function deco(s: SpecVisage) {
  switch (s.qui) {
    case "maire":
      return { moustache: "#B8B8BC", sourcil: "#A0A0A8", grosse: true };
    case "boulanger":
      return { moustache: "#3A2414", sourcil: "#3A2414", joues: true };
    case "agent":
      return { moustache: "#4A2A16", sourcil: "#4A2A16", grosse: true };
    case "agent2":
      return { cils: true, sourcil: "#8A4A22" };
    case "serveur":
      return { fine: true, sourcil: "#141418" };
    case "heros":
      return { sourcil: "#1A1A22" };
    default:
      return DECO_V[(s.v ?? 0) % DECO_V.length] as { moustache?: string; lunettes?: string; cils?: boolean; sourcil?: string; joues?: boolean; grosse?: boolean; fine?: boolean };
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
function etoile(c: Ctx, x: number, y: number, r: number, n = 5, creux = 0.45) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const q = i % 2 ? r * creux : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
}
function dessinerVisage(c: Ctx, s: SpecVisage) {
  const f = s.face;
  const D = deco(s) as { moustache?: string; lunettes?: string; cils?: boolean; sourcil?: string; joues?: boolean; grosse?: boolean; fine?: boolean };
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [80, 176];
  const yO = 118;
  const [dx, dy] = f.regard ?? [0, 0];
  const ye = f.yeux;
  const dims: Record<string, [number, number, number]> = { bas: [50, 44, 16], normal: [48, 58, 20], grand: [62, 78, 15], rond: [60, 68, 28], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [64, 76, 8], tic: [50, 56, 17] };
  // joues roses
  if (D.joues || f.rose) {
    c.fillStyle = "rgba(240,110,130,0.45)";
    for (const x of X) {
      c.beginPath();
      c.ellipse(x + (x < 128 ? -14 : 14), 176, 30, 18, 0, 0, Math.PI * 2);
      c.fill();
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
  } else if (ye === "etoiles") {
    for (const x of X) {
      c.fillStyle = "#FFD21F";
      c.strokeStyle = ENCRE;
      c.lineWidth = 6;
      etoile(c, x, yO, 36);
      c.fill();
      c.stroke();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(x - 8, yO - 10, 6, 0, Math.PI * 2);
      c.fill();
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
      if (ye === "tic" && i === 1) {
        oeil(c, x, yO + 10, 54, 22, 10, dx, 0);
        c.strokeStyle = ENCRE;
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(x - 34, yO - 8);
        c.lineTo(x + 30, yO - 2);
        c.moveTo(x + 34, yO + 22);
        c.lineTo(x + 46, yO + 30);
        c.moveTo(x + 36, yO + 8);
        c.lineTo(x + 50, yO + 6);
        c.stroke();
      } else oeil(c, x, yO + bas, w, h, pup, dx, dy);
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
  // ---- larmes de joie / de désespoir
  if (f.larmes) {
    c.fillStyle = "#7FCBFF";
    for (const x of X) {
      plein(c, x - 10, yO + 26, 20, 70, 10);
      c.beginPath();
      c.arc(x, yO + 100, 14, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (f.fontaine) {
    // fontaines de larmes de dessin animé : deux jets en arc + flaques
    c.fillStyle = "#7FCBFF";
    c.strokeStyle = "#5AB0EE";
    c.lineWidth = 3;
    for (const x of X) {
      const sg = x < 128 ? -1 : 1;
      c.beginPath();
      c.moveTo(x - 12, yO + 14);
      c.quadraticCurveTo(x + sg * 70, yO - 30, x + sg * 118, yO + 70);
      c.lineTo(x + sg * 100, yO + 76);
      c.quadraticCurveTo(x + sg * 56, yO - 4, x + 12, yO + 18);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(x + sg * 108, yO + 92, 16, 0, Math.PI * 2);
      c.fill();
    }
  }
  // ---- sourcils
  c.fillStyle = D.sourcil ?? "#1E1712";
  const ys = (ye === "grand" || ye === "points" ? 66 : 76) - (D.grosse ? 4 : 0);
  const ep = D.grosse ? 1.5 : 1.1;
  switch (f.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.5, 64, 18 * ep);
      sourcil(c, X[1] - 2, ys + 12, -0.5, 64, 18 * ep);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.42, 58, 15 * ep);
      sourcil(c, X[1], ys, 0.42, 58, 15 * ep);
      break;
    case "haut":
      sourcil(c, X[0], ys - 14, -0.14, 60, 15 * ep);
      sourcil(c, X[1], ys - 14, 0.14, 60, 15 * ep);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 16, -0.3, 60, 15 * ep);
      sourcil(c, X[1], ys + 8, 0.1, 60, 15 * ep);
      break;
    case "fronces":
      sourcil(c, X[0], ys + 8, 0.18, 62, 16 * ep);
      sourcil(c, X[1], ys + 8, -0.18, 62, 16 * ep);
      break;
    case "plat":
      sourcil(c, X[0], ys + 4, 0, 60, 14 * ep);
      sourcil(c, X[1], ys + 4, 0, 60, 14 * ep);
      break;
    case "doux":
      sourcil(c, X[0], ys - 2, -0.1, 48, 12 * ep);
      sourcil(c, X[1], ys - 2, 0.1, 48, 12 * ep);
      break;
    default:
      break;
  }
  // ---- nez
  c.fillStyle = "rgba(90,40,20,0.2)";
  plein(c, 114, 144, 28, 22, 11);
  // ---- bouche
  const yb = 206;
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
      case "smirk":
        c.moveTo(96, yb);
        c.quadraticCurveTo(140, yb + 12, 172, yb - 18);
        c.stroke();
        break;
      case "coin":
        c.moveTo(98, yb + 2);
        c.lineTo(150, yb + 2);
        c.lineTo(164, yb - 8);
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
        plein(c, 128 - 20, yb - 18, 40, 48, 18);
        break;
      case "croque":
        // joues pleines, il mâche (bouche fermée gonflée)
        c.lineWidth = 9;
        c.moveTo(100, yb - 4);
        c.quadraticCurveTo(128, yb + 10, 156, yb - 4);
        c.stroke();
        c.fillStyle = "rgba(240,150,120,0.5)";
        c.beginPath();
        c.ellipse(64, 178, 26, 20, 0, 0, Math.PI * 2);
        c.ellipse(192, 178, 26, 20, 0, 0, Math.PI * 2);
        c.fill();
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
  if (D.moustache) {
    c.fillStyle = D.moustache;
    const yM = 176;
    c.beginPath();
    c.moveTo(128, yM - 6);
    c.quadraticCurveTo(84, yM - 22, 50, yM + 6);
    c.quadraticCurveTo(80, yM + 18, 128, yM + 6);
    c.quadraticCurveTo(176, yM + 18, 206, yM + 6);
    c.quadraticCurveTo(172, yM - 22, 128, yM - 6);
    c.closePath();
    c.fill();
  }
  if (D.fine) {
    c.strokeStyle = "#141418";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(92, 178);
    c.quadraticCurveTo(128, 166, 164, 178);
    c.stroke();
  }
  // ---- lunettes
  if (D.lunettes) {
    c.strokeStyle = D.lunettes;
    c.lineWidth = 8;
    c.fillStyle = "rgba(200,230,255,0.16)";
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO + 2, 40, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(X[0] + 40, yO - 4);
    c.lineTo(X[1] - 40, yO - 4);
    c.stroke();
  }
  // ---- extras
  if (f.sueur) {
    c.fillStyle = "#9FDCFF";
    plein(c, 214, 58, 18, 38, 9);
    plein(c, 26, 80, 13, 28, 6);
  }
  if (f.suie) {
    // suie de l'explosion : taches grises, trois mèches de fumée
    c.fillStyle = "rgba(40,40,46,0.55)";
    for (const [x, y, rx, ry] of [[40, 60, 34, 22], [200, 44, 40, 26], [70, 230, 46, 20], [214, 200, 30, 24], [128, 30, 50, 18]] as Array<[number, number, number, number]>) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (f.veine) {
    c.strokeStyle = "#B3122A";
    c.lineWidth = 8;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(214 + a * 6, 48 + b * 18);
      c.quadraticCurveTo(214 + a * 7, 48 + b * 7, 214 + a * 18, 48 + b * 6);
      c.stroke();
    }
  }
}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `po-vis|${s.qui}|${s.v ?? ""}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}${f.suie ? 1 : 0}${f.fontaine ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Enseignes, panneau, signature
/** Enseigne (fond, encre, cadre) : « BOULANGERIE », « LIBRAIRIE », « CAFÉ »… */
export function texEnseigne(nom: string, fond: string, encre: string, l = 1024, h = 220, cadre = true): THREE.CanvasTexture {
  return texture(`po-ens|${nom}|${fond}|${encre}|${l}|${h}|${cadre}`, l, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, l, h);
    if (cadre) {
      c.strokeStyle = encre;
      c.lineWidth = Math.max(6, h * 0.05);
      trait(c, h * 0.07, h * 0.07, l - h * 0.14, h - h * 0.14, h * 0.1);
    }
    ecrire(c, nom, l / 2, h / 2 + 4, l - h * 0.45, h * 0.64, encre);
  });
}
/**
 * Signature manuscrite tracée à la main (aucune police) : chaque lettre est un chemin de courbes, plume penchée, paraphe en boucle.
 * Lettres disponibles : « Le maire ».
 */
const GLYPHES_SIGN: Record<string, Array<Array<[number, number]>>> = {
  L: [[[18, -88], [8, -40], [0, 0], [-6, 10], [10, 4], [40, 0]]],
  e: [[[0, -14], [26, -20], [24, -36], [6, -34], [-4, -12], [6, 2], [28, -4]]],
  m: [[[0, 0], [4, -34], [8, -36], [10, 0], [14, -34], [26, -36], [24, 0], [30, -34], [42, -36], [40, 0], [48, -4]]],
  a: [[[24, -30], [6, -36], [-2, -14], [8, 0], [24, -22], [22, 0], [32, -4]]],
  i: [[[0, -30], [-2, 0], [10, -4]], [[2, -48], [3, -46]]],
  r: [[[0, -32], [0, 0]], [[0, -22], [10, -36], [24, -32]]],
  M: [[[0, 0], [8, -80], [22, -30], [38, -80], [44, 0], [52, -6]]],
  l: [[[0, 0], [16, -84], [6, -86], [-2, -40], [4, 0], [16, -4]]],
  o: [[[16, -34], [0, -26], [2, 0], [20, -6], [22, -30], [10, -36], [30, -30]]],
  " ": [],
};
const AVANCE_SIGN: Record<string, number> = { L: 34, e: 28, m: 50, a: 34, i: 14, r: 26, M: 58, l: 20, o: 32, " ": 22 };
function signature(c: Ctx, texte: string, x0: number, y0: number, ech: number, encre: string) {
  c.save();
  c.translate(x0, y0);
  c.scale(ech, ech);
  c.transform(1, 0, -0.28, 1, 0, 0);
  c.strokeStyle = encre;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = 5.5;
  let x = 0;
  for (const ch of texte) {
    for (const tr of GLYPHES_SIGN[ch] ?? []) {
      c.beginPath();
      c.moveTo(x + tr[0][0], tr[0][1]);
      for (let i = 1; i < tr.length - 1; i++) {
        const mx = (tr[i][0] + tr[i + 1][0]) / 2;
        const my = (tr[i][1] + tr[i + 1][1]) / 2;
        c.quadraticCurveTo(x + tr[i][0], tr[i][1], x + mx, my);
      }
      const z = tr[tr.length - 1];
      c.lineTo(x + z[0], z[1]);
      c.stroke();
    }
    x += AVANCE_SIGN[ch] ?? 30;
  }
  // paraphe : grande boucle sous la signature
  c.lineWidth = 4.5;
  c.beginPath();
  c.moveTo(-10, 20);
  c.bezierCurveTo(x * 0.4, 44, x * 0.9, 30, x + 20, 6);
  c.bezierCurveTo(x + 40, -12, x + 10, -20, x - 10, 10);
  c.bezierCurveTo(x - 30, 40, x * 0.2, 36, -20, 34);
  c.stroke();
  c.restore();
}
/** Cadran d'horloge (fronton de la mairie). */
export function texHorloge(): THREE.CanvasTexture {
  return texture("po-horloge", 256, 256, (c) => {
    c.fillStyle = "#FFF8E8";
    c.beginPath();
    c.arc(128, 128, 124, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#2A2A30";
    c.lineWidth = 10;
    c.stroke();
    c.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.lineWidth = i % 3 ? 5 : 10;
      c.beginPath();
      c.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
      c.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112);
      c.stroke();
    }
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 + 56, 128 + 22);
    c.stroke();
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 - 16, 128 - 88);
    c.stroke();
  });
}
/** Ciel doré de fin d'après-midi (dégradé + nuages arrondis teintés de rose). */
export function texCiel(): THREE.CanvasTexture {
  return texture("po-ciel", 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#6FA9E0");
    g.addColorStop(0.5, "#B9D4EA");
    g.addColorStop(0.8, "#FFD9A8");
    g.addColorStop(1, "#FFC48A");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 11; i++) {
      const x = (i * 211) % 1024;
      const y = 80 + ((i * 97) % 230);
      c.fillStyle = y > 220 ? "rgba(255,226,200,0.9)" : "rgba(255,255,255,0.9)";
      plein(c, x - 80, y, 170, 34, 17);
      plein(c, x - 36, y - 20, 96, 40, 20);
    }
  });
}
/** Vitre (fenêtre, vitrine, porte) : reflets du ciel en diagonale. */
export function texVitre(teinte: string): THREE.CanvasTexture {
  return texture(`po-vitre|${teinte}`, 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#CFE6F6");
    g.addColorStop(1, teinte);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(255,255,255,0.42)";
    c.beginPath();
    c.moveTo(30, 256);
    c.lineTo(110, 0);
    c.lineTo(150, 0);
    c.lineTo(70, 256);
    c.closePath();
    c.fill();
  });
}
/** Étincelle (calque additif) : étoile à quatre branches. */
export function texEclat(): THREE.CanvasTexture {
  return texture("po-eclat", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,240,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#FFFFFF";
    etoile(c, 128, 128, 124, 4, 0.12);
    c.fill();
  });
}

// ------------------------------------------------------------------ Le panneau du règlement
/** Le grand panneau sous le balcon : « RÈGLEMENT : DIRE POIRE DANS CHAQUE PHRASE » signé « Le maire » (signature tracée à la main). */
export function texPanneau(): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  return texture("po-panneau", W, H, (c) => {
    c.fillStyle = "#FFF7E4";
    c.fillRect(0, 0, W, H);
    const b = W / 3;
    c.fillStyle = "#1F4FBF";
    c.fillRect(0, 0, b, 24);
    c.fillStyle = "#FFFFFF";
    c.fillRect(b, 0, b, 24);
    c.fillStyle = "#D7262E";
    c.fillRect(2 * b, 0, b, 24);
    c.strokeStyle = "#23305A";
    c.lineWidth = 12;
    trait(c, 12, 34, W - 24, H - 46, 20);
    ecrire(c, "RÈGLEMENT :", W / 2, 96, W - 260, 74, "#23305A");
    ecrire(c, "DIRE POIRE", W / 2, 196, W - 140, 118, "#2E8B2A", 900, ["#FFFFFF", 6]);
    ecrire(c, "DANS CHAQUE PHRASE", W / 2, 300, W - 110, 84, "#1A1A22");
    // petite poire dessinée à gauche de la signature
    poireDessin(c, 150, 410, 46);
    c.fillStyle = "#3A3A48";
    c.font = `italic 700 38px ${POLICE}`;
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText("Signé,", 430, 412);
    signature(c, "Le maire", 590, 440, 1.05, "#1A2A7A");
  });
}
/** Une poire dessinée (corps, queue, feuille) : pour les panneaux, le portrait, les cagettes. */
function poireDessin(c: Ctx, x: number, y: number, r: number, corps = "#B5D334", ombre = "#8FAE22") {
  c.fillStyle = corps;
  c.beginPath();
  c.arc(x, y + r * 0.35, r, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(x, y - r * 0.55, r * 0.62, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = ombre;
  c.beginPath();
  c.arc(x + r * 0.35, y + r * 0.6, r * 0.45, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.45)";
  c.beginPath();
  c.ellipse(x - r * 0.4, y + r * 0.1, r * 0.18, r * 0.32, 0.3, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#6A4426";
  c.lineWidth = Math.max(3, r * 0.12);
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x, y - r * 1.1);
  c.quadraticCurveTo(x + r * 0.1, y - r * 1.4, x + r * 0.25, y - r * 1.55);
  c.stroke();
  c.fillStyle = "#3FA85C";
  c.beginPath();
  c.ellipse(x + r * 0.45, y - r * 1.38, r * 0.3, r * 0.13, -0.5, 0, Math.PI * 2);
  c.fill();
}

// ------------------------------------------------------------------ Les poires-alarmes : visage de dessin animé (fond transparent)
export function texPoire(yeux: "furie" | "grand" | "joie" | "normal", regard: [number, number], ouv: number, musique = false): THREE.CanvasTexture {
  const r = regard.map((x) => Math.round(x * 4) / 4);
  const o = Math.min(3, Math.round(ouv));
  return texture(`po-poire|${yeux}|${r.join(",")}|${o}|${musique ? 1 : 0}`, 256, 192, (c) => {
    c.clearRect(0, 0, 256, 192);
    c.lineCap = "round";
    c.lineJoin = "round";
    const X = [74, 182];
    const yO = 70;
    // joues
    c.fillStyle = "rgba(240,120,90,0.5)";
    for (const x of [44, 212]) {
      c.beginPath();
      c.ellipse(x, 120, 20, 12, 0, 0, Math.PI * 2);
      c.fill();
    }
    if (yeux === "joie") {
      c.strokeStyle = ENCRE;
      c.lineWidth = 12;
      for (const x of X) {
        c.beginPath();
        c.arc(x, yO + 14, 26, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();
      }
    } else {
      const R = yeux === "grand" ? 44 : 38;
      for (const x of X) {
        c.fillStyle = "#FFFFFF";
        c.strokeStyle = ENCRE;
        c.lineWidth = 7;
        c.beginPath();
        c.ellipse(x, yO, R, R * 1.05, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        const px = x + r[0] * 12;
        const py = yO + r[1] * 12;
        c.fillStyle = ENCRE;
        c.beginPath();
        c.arc(px, py, R * (yeux === "grand" ? 0.34 : 0.45), 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.beginPath();
        c.arc(px - R * 0.15, py - R * 0.17, R * 0.14, 0, Math.PI * 2);
        c.fill();
      }
      if (yeux === "furie") {
        // sourcils en V, très épais : la poire est en colère
        c.fillStyle = ENCRE;
        for (const [x, a] of [[X[0], 0.42], [X[1], -0.42]] as Array<[number, number]>) {
          c.save();
          c.translate(x, yO - 40);
          c.rotate(a);
          plein(c, -42, -9, 84, 18, 9);
          c.restore();
        }
      }
    }
    // bouche
    const yb = 150;
    if (o > 0) {
      const h = [0, 28, 40, 50][o];
      c.fillStyle = "#3A0C12";
      plein(c, 128 - 36, yb - h / 2, 72, h, Math.min(36, h / 2));
      c.strokeStyle = ENCRE;
      c.lineWidth = 6;
      trait(c, 128 - 36, yb - h / 2, 72, h, Math.min(36, h / 2));
      c.fillStyle = "#E8566A";
      plein(c, 128 - 20, yb + h / 2 - 16, 40, 12, 6);
    } else if (yeux === "joie" || musique) {
      c.fillStyle = "#3A0C12";
      c.beginPath();
      c.arc(128, yb - 16, 34, 0, Math.PI);
      c.closePath();
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.fillRect(98, yb - 18, 60, 10);
    } else {
      c.strokeStyle = ENCRE;
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(100, yb);
      c.quadraticCurveTo(128, yb - 14, 156, yb);
      c.stroke();
    }
  });
}

// ------------------------------------------------------------------ L'amende géante
/**
 * La bande de l'amende (256 × 1536 en tout) : « AMENDE », « 47 OUBLIS DU MOT POIRE », la liste des oublis, le tampon. En deux morceaux pour ne
 * pas l'écraser : `haut` (les 512 premiers pixels, la partie qui pend des mains de l'agent) et `bas` (le reste, la partie qui traîne au sol).
 */
export function texAmende(partie: "haut" | "bas"): THREE.CanvasTexture {
  const h = partie === "haut" ? 512 : 1024;
  return texture(`po-amende|${partie}`, 256, h, (c) => {
    if (partie === "bas") c.translate(0, -512);
    c.fillStyle = "#FFFDF2";
    c.fillRect(0, 0, 256, 1536);
    c.fillStyle = "#3E7A2A";
    c.fillRect(0, 0, 256, 14);
    ecrire(c, "AMENDE", 128, 62, 220, 58, "#C8141E");
    ecrire(c, "47 OUBLIS", 128, 138, 230, 52, "#1A1A22");
    ecrire(c, "DU MOT", 128, 192, 200, 40, "#1A1A22");
    ecrire(c, "POIRE", 128, 248, 220, 60, "#2E8B2A");
    c.fillStyle = "#C8CED8";
    c.fillRect(20, 290, 216, 4);
    c.fillStyle = "#3A3A48";
    for (let i = 0; i < 40; i++) {
      const y = 330 + i * 29;
      c.font = `700 17px ${POLICE}`;
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.fillText(`Oubli n° ${i + 1}`, 24, y);
      c.fillStyle = "#B8BEC8";
      c.fillRect(130, y - 3, 100 - (i % 3) * 18, 6);
      c.fillStyle = "#3A3A48";
    }
    c.strokeStyle = "#C8141E";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(170, 1480, 40, 0, Math.PI * 2);
    c.stroke();
    ecrire(c, "PAYÉ ?", 170, 1480, 64, 20, "#C8141E");
  });
}

// ------------------------------------------------------------------ Petits panneaux
/** Panneau simple (fond, encre, texte centré, filet). */
export function texPancarte(texte: string, fond: string, encre: string, l = 512, h = 200, contour?: string): THREE.CanvasTexture {
  return texture(`po-pancarte|${texte}|${fond}|${encre}|${l}|${h}|${contour ?? ""}`, l, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, l, h);
    c.strokeStyle = encre;
    c.lineWidth = Math.max(6, h * 0.05);
    trait(c, h * 0.06, h * 0.06, l - h * 0.12, h - h * 0.12, h * 0.1);
    ecrire(c, texte, l / 2, h / 2 + 3, l - h * 0.35, h * 0.62, encre, 900, contour ? [contour, h * 0.06] : undefined);
  });
}
/** Étiquette rayée jaune et noire du gros bouton : « POIRE MAXIMUM ». */
export function texBouton(): THREE.CanvasTexture {
  return texture("po-bouton", 512, 160, (c) => {
    c.fillStyle = "#FFD21F";
    c.fillRect(0, 0, 512, 160);
    c.fillStyle = "#1A1A22";
    for (let x = -160; x < 512; x += 56) {
      c.beginPath();
      c.moveTo(x, 160);
      c.lineTo(x + 28, 160);
      c.lineTo(x + 28 + 34, 120);
      c.lineTo(x + 34, 120);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(x, 40);
      c.lineTo(x + 28, 40);
      c.lineTo(x + 28 + 34, 0);
      c.lineTo(x + 34, 0);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "#FFD21F";
    c.fillRect(0, 44, 512, 72);
    ecrire(c, "POIRE MAXIMUM", 256, 82, 470, 62, "#C8141E");
  });
}
/** Portrait officiel d'une poire, cadre doré (le bureau du maire). */
export function texPortrait(): THREE.CanvasTexture {
  return texture("po-portrait", 384, 480, (c) => {
    c.fillStyle = "#C89A3A";
    c.fillRect(0, 0, 384, 480);
    c.fillStyle = "#E2B33C";
    c.fillRect(14, 14, 356, 452);
    c.fillStyle = "#7A1E2E";
    c.fillRect(34, 34, 316, 412);
    const g = c.createRadialGradient(192, 220, 20, 192, 240, 220);
    g.addColorStop(0, "#A8384A");
    g.addColorStop(1, "#5A1220");
    c.fillStyle = g;
    c.fillRect(34, 34, 316, 412);
    poireDessin(c, 192, 250, 92);
    // petit nœud papillon officiel
    c.fillStyle = "#1A1A22";
    c.beginPath();
    c.moveTo(192, 196);
    c.lineTo(160, 180);
    c.lineTo(160, 212);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(192, 196);
    c.lineTo(224, 180);
    c.lineTo(224, 212);
    c.closePath();
    c.fill();
    c.fillStyle = "#E2B33C";
    c.fillRect(120, 402, 144, 30);
    ecrire(c, "LA POIRE", 192, 418, 130, 22, "#5A3A10");
  });
}
/** Côté d'une cagette : planches et pochoir « POIRES ». */
export function texCagette(): THREE.CanvasTexture {
  return texture("po-cagette", 256, 128, (c) => {
    c.fillStyle = "#D8B07A";
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = "#B88A50";
    c.fillRect(0, 40, 256, 6);
    c.fillRect(0, 84, 256, 6);
    ecrire(c, "POIRES", 128, 66, 200, 40, "#2E7A2A");
  });
}
/** Étoile jaune de dessin animé (fond transparent) : l'explosion. */
export function texEtoile(): THREE.CanvasTexture {
  return texture("po-etoile", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.fillStyle = "#FFD21F";
    c.strokeStyle = "#E28A1E";
    c.lineWidth = 6;
    etoile(c, 64, 66, 58, 5, 0.45);
    c.fill();
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(52, 52, 8, 0, Math.PI * 2);
    c.fill();
  });
}
/** Halo coloré (fond transparent) : la lueur du gyrophare. */
export function texHalo(couleur: string): THREE.CanvasTexture {
  return texture(`po-halo|${couleur}`, 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    const col = new THREE.Color(couleur);
    const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${rgb},0.95)`);
    g.addColorStop(0.3, `rgba(${rgb},0.45)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Écran d'un téléphone (appel en cours). */
export function texEcran(): THREE.CanvasTexture {
  return texture("po-ecran", 96, 192, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, "#3A8AE8");
    g.addColorStop(1, "#1A3A7A");
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 192);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(48, 64, 22, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#3FB85C";
    c.beginPath();
    c.arc(48, 156, 16, 0, Math.PI * 2);
    c.fill();
  });
}
