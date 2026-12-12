/**
 * « Bourg-les-Oui » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque, aucune police externe) :
 * visages très expressifs (moustache grise et sourire « dentifrice » du maire, lunettes de la libraire, joues roses de la fillette…), tête de la
 * chèvre (grands yeux brillants), le panneau « UNE SEULE RÈGLE » et sa signature manuscrite (tracée à la main, en courbes), le pupitre « MAIRIE »,
 * les enseignes « BOULANGERIE », « LIBRAIRIE », « CAFÉ », la banderole « FÊTE DU RADIS », les dos des quarante tomes, les billets (inventés),
 * le décret. Tout texte est MESURÉ (jamais plus large que sa plaque).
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
      return { moustache: "#B8B8BC", sourcil: "#9A9AA0", grosse: true };
    case "boulanger":
      return { moustache: "#3A2414", sourcil: "#3A2414", joues: true };
    case "libraire":
      return { lunettes: "#7A4A20", cils: true, sourcil: "#A8A8B0" };
    case "serveur":
      return { fine: true, sourcil: "#141418" };
    case "fillette":
      return { cils: true, joues: true, sourcil: "#4A2A16" };
    case "malo":
      return { sourcil: "#4A2C18" };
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
  if (f.bouche === "dentifrice" && ouv === 0) {
    // le sourire « dentifrice » : immense, dents d'un blanc éclatant, une étoile brillante
    c.fillStyle = "#3A0C12";
    c.beginPath();
    c.moveTo(40, yb - 30);
    c.quadraticCurveTo(128, yb - 44, 216, yb - 30);
    c.quadraticCurveTo(200, yb + 40, 128, yb + 42);
    c.quadraticCurveTo(56, yb + 40, 40, yb - 30);
    c.closePath();
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(48, yb - 28);
    c.quadraticCurveTo(128, yb - 40, 208, yb - 28);
    c.quadraticCurveTo(196, yb + 10, 128, yb + 12);
    c.quadraticCurveTo(60, yb + 10, 48, yb - 28);
    c.closePath();
    c.fill();
    c.strokeStyle = "#C8D4DC";
    c.lineWidth = 3;
    for (let i = 1; i < 8; i++) {
      c.beginPath();
      c.moveTo(48 + i * 20, yb - 34);
      c.lineTo(48 + i * 20, yb + 8);
      c.stroke();
    }
    c.strokeStyle = ENCRE;
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(40, yb - 30);
    c.quadraticCurveTo(128, yb - 44, 216, yb - 30);
    c.quadraticCurveTo(200, yb + 40, 128, yb + 42);
    c.quadraticCurveTo(56, yb + 40, 40, yb - 30);
    c.closePath();
    c.stroke();
    c.fillStyle = "#FFFFFF";
    etoile(c, 172, yb - 18, 20, 4, 0.25);
    c.fill();
  } else if (f.bouche === "beant" || ouv >= 3) {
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
    const lar = f.bouche === "dents" || f.bouche === "dentifrice" ? (grand ? 112 : 92) : f.bouche === "o" ? (grand ? 52 : 40) : grand ? 80 : 60;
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
      case "dents":
      case "dentifrice":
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
  const cle = `bo-vis|${s.qui}|${s.v ?? ""}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ La chèvre (face avant de la tête)
export function texChevre(yeux: "normal" | "grand" | "ferme", regard: [number, number], mache: number, bele: number): THREE.CanvasTexture {
  const m = Math.round(mache * 3);
  const r = regard.map((x) => Math.round(x * 4) / 4);
  const b = Math.round(bele * 2);
  return texture(`bo-chevre|${yeux}|${r.join(",")}|${m}|${b}`, 256, 256, (c) => {
    c.fillStyle = "#F6F0E4";
    c.fillRect(0, 0, 256, 256);
    // museau plus clair, rose
    c.fillStyle = "#F7D6D0";
    plein(c, 64, 150, 128, 96, 40);
    // yeux : immenses, brillants
    for (const x of [72, 184]) {
      if (yeux === "ferme") {
        c.strokeStyle = ENCRE;
        c.lineWidth = 10;
        c.lineCap = "round";
        c.beginPath();
        c.arc(x, 96, 26, Math.PI * 1.12, Math.PI * 1.88);
        c.stroke();
        continue;
      }
      const R = yeux === "grand" ? 44 : 38;
      c.fillStyle = "#FFFFFF";
      c.strokeStyle = ENCRE;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, 100, R, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      const px = x + r[0] * 10;
      const py = 100 + r[1] * 10;
      c.fillStyle = "#4A2A18";
      c.beginPath();
      c.arc(px, py, R * 0.72, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = ENCRE;
      c.beginPath();
      c.arc(px, py, R * 0.45, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(px - R * 0.28, py - R * 0.3, R * 0.24, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(px + R * 0.25, py + R * 0.25, R * 0.1, 0, Math.PI * 2);
      c.fill();
    }
    // joues roses
    c.fillStyle = "rgba(240,120,140,0.45)";
    for (const x of [44, 212]) {
      c.beginPath();
      c.ellipse(x, 160, 22, 14, 0, 0, Math.PI * 2);
      c.fill();
    }
    // narines
    c.fillStyle = "#B86A6A";
    for (const x of [112, 144]) {
      c.beginPath();
      c.ellipse(x, 172, 7, 10, 0, 0, Math.PI * 2);
      c.fill();
    }
    // bouche : mâchouille / bêle
    c.strokeStyle = ENCRE;
    c.lineWidth = 7;
    c.lineCap = "round";
    if (b > 0) {
      c.fillStyle = "#5A1A20";
      plein(c, 104, 198, 48, 30 + 10 * b, 16);
    } else {
      const dx = (m - 1.5) * 6;
      c.beginPath();
      c.moveTo(104 + dx, 206);
      c.quadraticCurveTo(116 + dx, 218 + m * 2, 128 + dx, 206);
      c.quadraticCurveTo(140 + dx, 218 + m * 2, 152 + dx, 206);
      c.stroke();
    }
  });
}

// ------------------------------------------------------------------ Enseignes, panneau, pupitre
/** Enseigne (fond, encre, cadre) : « BOULANGERIE », « LIBRAIRIE », « CAFÉ »… */
export function texEnseigne(nom: string, fond: string, encre: string, l = 1024, h = 220, cadre = true): THREE.CanvasTexture {
  return texture(`bo-ens|${nom}|${fond}|${encre}|${l}|${h}|${cadre}`, l, h, (c) => {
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
 * Lettres disponibles : « Le maire », « Malo ».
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
/** Le grand panneau de la place : « UNE SEULE RÈGLE : ICI, ON DIT OUI. » signé « Le maire » (ou, après le décret, « INTERDIT DE DIRE OUI. » signé « Malo »). */
export function texPanneau(apres: boolean): THREE.CanvasTexture {
  const W = 1024;
  const H = 646;
  return texture(`bo-panneau|${apres}`, W, H, (c) => {
    c.fillStyle = "#FFF7E4";
    c.fillRect(0, 0, W, H);
    // filet tricolore en haut
    const b = W / 3;
    c.fillStyle = "#1F4FBF";
    c.fillRect(0, 0, b, 26);
    c.fillStyle = "#FFFFFF";
    c.fillRect(b, 0, b, 26);
    c.fillStyle = "#D7262E";
    c.fillRect(2 * b, 0, b, 26);
    c.strokeStyle = "#23305A";
    c.lineWidth = 14;
    trait(c, 14, 40, W - 28, H - 54, 22);
    ecrire(c, "UNE SEULE RÈGLE :", W / 2, 112, W - 200, 76, "#23305A");
    if (!apres) {
      ecrire(c, "ICI, ON DIT", W / 2, 236, W - 150, 150, "#1A1A22");
      ecrire(c, "OUI.", W / 2, 386, W - 300, 170, "#1F8A3A");
    } else {
      ecrire(c, "INTERDIT DE", W / 2, 236, W - 130, 150, "#1A1A22");
      ecrire(c, "DIRE OUI.", W / 2, 386, W - 160, 170, "#D7262E");
    }
    // « Signé, » et la signature tracée à la main
    c.fillStyle = "#3A3A48";
    c.font = `italic 700 40px ${POLICE}`;
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText("Signé,", 470, 540);
    signature(c, apres ? "Malo" : "Le maire", 616, 570, 1.25, "#1A2A7A");
  });
}
/** Face avant du pupitre : « MAIRIE » sur bleu nuit, bande tricolore, filets dorés. */
export function texPupitre(): THREE.CanvasTexture {
  return texture("bo-pupitre", 512, 400, (c) => {
    c.fillStyle = "#1E2A55";
    c.fillRect(0, 0, 512, 400);
    c.strokeStyle = "#E2B33C";
    c.lineWidth = 10;
    trait(c, 18, 18, 476, 364, 18);
    const b = 512 / 3;
    c.fillStyle = "#1F4FBF";
    c.fillRect(0, 300, b, 40);
    c.fillStyle = "#FFFFFF";
    c.fillRect(b, 300, b, 40);
    c.fillStyle = "#D7262E";
    c.fillRect(2 * b, 300, b, 40);
    ecrire(c, "MAIRIE", 256, 168, 420, 130, "#FFFFFF");
    c.fillStyle = "#E2B33C";
    etoile(c, 256, 66, 24);
    c.fill();
  });
}
/** Banderole de la fête : « FÊTE DU RADIS », radis dessinés aux deux bouts. */
export function texBanderole(): THREE.CanvasTexture {
  return texture("bo-banderole", 1400, 300, (c) => {
    c.fillStyle = "#FFF3C4";
    c.fillRect(0, 0, 1400, 300);
    c.fillStyle = "#E23A6A";
    for (let x = 0; x < 1400; x += 70) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 35, 30);
      c.lineTo(x + 70, 0);
      c.fill();
      c.beginPath();
      c.moveTo(x, 300);
      c.lineTo(x + 35, 270);
      c.lineTo(x + 70, 300);
      c.fill();
    }
    for (const x of [120, 1280]) {
      c.fillStyle = "#3FA85C";
      for (const a of [-0.5, 0, 0.5]) {
        c.save();
        c.translate(x, 118);
        c.rotate(a);
        plein(c, -12, -70, 24, 70, 12);
        c.restore();
      }
      c.fillStyle = "#E0245E";
      c.beginPath();
      c.arc(x, 160, 52, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.moveTo(x - 10, 205);
      c.lineTo(x, 250);
      c.lineTo(x + 10, 205);
      c.fill();
      c.beginPath();
      c.arc(x - 18, 145, 12, 0, Math.PI * 2);
      c.fillStyle = "rgba(255,255,255,0.5)";
      c.fill();
    }
    ecrire(c, "FÊTE DU RADIS", 700, 156, 980, 170, "#C8143C", 900, ["#FFFFFF", 14]);
  });
}
/** Dos d'un tome de l'encyclopédie (couché dans la pile) : « TOME n » et un petit disque rouge. */
export function texTome(n: number, fond: string): THREE.CanvasTexture {
  return texture(`bo-tome|${n}|${fond}`, 512, 80, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 512, 80);
    c.fillStyle = "#E2B33C";
    c.fillRect(0, 6, 512, 5);
    c.fillRect(0, 69, 512, 5);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(60, 40, 22, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#D7262E";
    c.beginPath();
    c.arc(60, 40, 14, 0, Math.PI * 2);
    c.fill();
    ecrire(c, `TOME ${n}`, 300, 42, 330, 50, "#FFF6DC");
  });
}
/** Billet inventé (aucune vraie monnaie) : « 10 », un radis en filigrane. */
export function texBillet(): THREE.CanvasTexture {
  return texture("bo-billet", 256, 128, (c) => {
    c.fillStyle = "#9ED8A6";
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = "#2E7A44";
    c.lineWidth = 6;
    trait(c, 6, 6, 244, 116, 10);
    c.fillStyle = "rgba(46,122,68,0.35)";
    c.beginPath();
    c.arc(128, 64, 34, 0, Math.PI * 2);
    c.fill();
    ecrire(c, "10", 52, 40, 70, 40, "#1E5A30");
    ecrire(c, "10", 204, 90, 70, 40, "#1E5A30");
  });
}
/** Le décret (feuille sur le pupitre). */
export function texDecret(): THREE.CanvasTexture {
  return texture("bo-decret", 360, 480, (c) => {
    c.fillStyle = "#FFFDF5";
    c.fillRect(0, 0, 360, 480);
    ecrire(c, "DÉCRET N° 1", 180, 60, 300, 46, "#23305A");
    c.fillStyle = "#B8BEC8";
    for (let i = 0; i < 8; i++) c.fillRect(40, 120 + i * 30, 280 - (i % 3) * 30, 8);
    c.strokeStyle = "#D7262E";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(250, 400, 50, 0, Math.PI * 2);
    c.stroke();
    ecrire(c, "VALIDÉ", 250, 400, 84, 26, "#D7262E");
  });
}
/** Ardoise du café (« CAFÉ · CHOCOLAT · LIMONADE »). */
export function texArdoise(): THREE.CanvasTexture {
  return texture("bo-ardoise", 300, 420, (c) => {
    c.fillStyle = "#2A2E2C";
    c.fillRect(0, 0, 300, 420);
    c.strokeStyle = "#8A5A30";
    c.lineWidth = 18;
    c.strokeRect(9, 9, 282, 402);
    ecrire(c, "MENU", 150, 70, 220, 56, "#FFFFFF", 800);
    ecrire(c, "CAFÉ", 150, 160, 220, 46, "#FFE6A0", 700);
    ecrire(c, "CHOCOLAT", 150, 230, 230, 40, "#FFFFFF", 700);
    ecrire(c, "LIMONADE", 150, 300, 230, 40, "#FFFFFF", 700);
  });
}
/** Cadran d'horloge (fronton de la mairie). */
export function texHorloge(): THREE.CanvasTexture {
  return texture("bo-horloge", 256, 256, (c) => {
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
  return texture("bo-ciel", 1024, 512, (c) => {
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
  return texture(`bo-vitre|${teinte}`, 256, 256, (c) => {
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
  return texture("bo-eclat", 256, 256, (c) => {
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
