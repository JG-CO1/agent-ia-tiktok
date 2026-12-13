/**
 * « L'auto-école de l'enfer » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque, aucune police externe) :
 * visages très expressifs (lunettes de soleil du moniteur, posées, abaissées ou de travers ; veine et rougeur du candidat), enseignes,
 * TABLEAU D'HONNEUR barré de rouge, panneau de toit « AUTO-ÉCOLE », bandes des portières, feuilles « RECALÉ », livre, calendrier,
 * pancarte « 6 TOURS », visage du radar, CENTRE D'EXAMEN, panneaux de signalisation génériques.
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
export type SpecVisage = { qui: Role; v?: number; peau: string; face: Face; ouv: number; lun?: number };
type Deco = { moustache?: string; lunettes?: string; cils?: boolean; sourcil?: string; joues?: boolean; grosse?: boolean; fine?: boolean };
/** Détails des figurants : moustache, lunettes, cils. */
const DECO_V: Deco[] = [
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
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "moniteur":
      return { moustache: "#4A2E1A", sourcil: "#3A2414", grosse: true };
    case "candidat":
      return { sourcil: "#2A1A10" };
    case "mamie":
      return { cils: true, lunettes: "#8A5A9A", sourcil: "#CFCFD4", joues: true };
    default:
      return DECO_V[(s.v ?? 0) % DECO_V.length];
  }
}
/** Lunettes de soleil d'aviateur : `lun` 0 = posées (yeux cachés), 1 = abaissées au bout du nez (regard par-dessus), 2 = de travers. */
function lunettesSoleil(c: Ctx, lun: number) {
  const k = Math.min(1, lun);
  const travers = lun > 1.5;
  c.save();
  if (travers) {
    c.translate(128, 132);
    c.rotate(0.34);
    c.translate(-128, -132);
  }
  const cy = travers ? 140 : 120 + 40 * k;
  const h = travers ? 50 : 62 - 20 * k;
  const w = travers ? 88 : 94 - 10 * k;
  for (const x of [80, 176]) {
    const g = c.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
    g.addColorStop(0, "#2A3440");
    g.addColorStop(1, "#0C0F14");
    c.fillStyle = g;
    plein(c, x - w / 2, cy - h / 2, w, h, h * 0.42);
    c.strokeStyle = "#C9A04A";
    c.lineWidth = 6;
    trait(c, x - w / 2, cy - h / 2, w, h, h * 0.42);
    // reflet du ciel
    c.fillStyle = "rgba(170,215,255,0.55)";
    c.beginPath();
    c.moveTo(x - w * 0.32, cy + h * 0.3);
    c.lineTo(x - w * 0.08, cy - h * 0.38);
    c.lineTo(x + w * 0.08, cy - h * 0.38);
    c.lineTo(x - w * 0.16, cy + h * 0.3);
    c.closePath();
    c.fill();
  }
  c.strokeStyle = "#C9A04A";
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(80 + w / 2, cy - h * 0.25);
  c.quadraticCurveTo(128, cy - h * 0.55, 176 - w / 2, cy - h * 0.25);
  c.stroke();
  c.restore();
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
  // ---- lunettes de soleil du moniteur (posées / abaissées sur le nez / de travers)
  if (s.qui === "moniteur" && s.lun !== undefined) lunettesSoleil(c, s.lun);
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
  }}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const lun = s.lun === undefined ? "" : (Math.round(s.lun * 8) / 8).toFixed(3);
  const cle = `ae-vis|${s.qui}|${s.v ?? ""}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}${f.suie ? 1 : 0}${f.fontaine ? 1 : 0}|${lun}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, { ...s, lun: s.lun === undefined ? undefined : Math.round(s.lun * 8) / 8 }));
}

// ------------------------------------------------------------------ Enseignes, panneaux
/** Enseigne (fond, encre, cadre). */
export function texEnseigne(nom: string, fond: string, encre: string, l = 1024, h = 220, cadre = true, sous?: string): THREE.CanvasTexture {
  return texture(`ae-ens|${nom}|${fond}|${encre}|${l}|${h}|${cadre}|${sous ?? ""}`, l, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, l, h);
    if (cadre) {
      c.strokeStyle = encre;
      c.lineWidth = Math.max(6, h * 0.05);
      trait(c, h * 0.07, h * 0.07, l - h * 0.14, h - h * 0.14, h * 0.1);
    }
    if (sous) {
      ecrire(c, nom, l / 2, h * 0.4, l - h * 0.45, h * 0.46, encre);
      ecrire(c, sous, l / 2, h * 0.76, l - h * 0.6, h * 0.2, encre, 700);
    } else ecrire(c, nom, l / 2, h / 2 + 4, l - h * 0.45, h * 0.64, encre);
  });
}
/** L'enseigne de l'auto-école, sur deux lignes, avec la petite promesse en bas. */
export function texEnseigneEcole(): THREE.CanvasTexture {
  return texture("ae-ens-ecole", 1024, 300, (c) => {
    c.fillStyle = "#FF7A1A";
    c.fillRect(0, 0, 1024, 300);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 12;
    trait(c, 16, 16, 992, 268, 26);
    ecrire(c, "AUTO-ÉCOLE", 512, 92, 860, 110, "#FFFFFF", 900, ["#B84A06", 10]);
    ecrire(c, "DU ROND-POINT", 512, 186, 860, 76, "#FFFFFF", 900, ["#B84A06", 8]);
    ecrire(c, "réussite garantie*", 512, 252, 600, 36, "#FFF0D8", 700);
  });
}
/** Panneau simple (fond, encre, texte centré, filet). */
export function texPancarte(texte: string, fond: string, encre: string, l = 512, h = 200, contour?: string): THREE.CanvasTexture {
  return texture(`ae-pancarte|${texte}|${fond}|${encre}|${l}|${h}|${contour ?? ""}`, l, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, l, h);
    c.strokeStyle = encre;
    c.lineWidth = Math.max(6, h * 0.05);
    trait(c, h * 0.06, h * 0.06, l - h * 0.12, h - h * 0.12, h * 0.1);
    ecrire(c, texte, l / 2, h / 2 + 3, l - h * 0.35, h * 0.62, encre, 900, contour ? [contour, h * 0.06] : undefined);
  });
}
/** Ciel de plein jour : bleu franc, gros nuages blancs. */
export function texCiel(): THREE.CanvasTexture {
  return texture("ae-ciel", 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#3C8AE6");
    g.addColorStop(0.55, "#8CC4F2");
    g.addColorStop(1, "#D8ECFA");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 12; i++) {
      const x = (i * 199) % 1024;
      const y = 70 + ((i * 113) % 260);
      c.fillStyle = "rgba(255,255,255,0.95)";
      plein(c, x - 90, y, 190, 38, 19);
      plein(c, x - 40, y - 24, 110, 46, 23);
      plein(c, x + 10, y - 12, 80, 36, 18);
    }
  });
}
/** Vitre (fenêtre, vitrine) : reflets du ciel en diagonale. */
export function texVitre(teinte: string): THREE.CanvasTexture {
  return texture(`ae-vitre|${teinte}`, 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#D6ECFA");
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
/** Reflet transparent d'un pare-brise (fond transparent, deux bandes claires). */
export function texReflet(): THREE.CanvasTexture {
  // reflets fins dans les COINS de la vitre (jamais au milieu, où sont les visages)
  return texture("ae-reflet2", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "rgba(255,255,255,0.42)";
    c.beginPath();
    c.moveTo(0, 46);
    c.lineTo(46, 0);
    c.lineTo(66, 0);
    c.lineTo(0, 66);
    c.closePath();
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.26)";
    c.beginPath();
    c.moveTo(256, 196);
    c.lineTo(196, 256);
    c.lineTo(184, 256);
    c.lineTo(256, 184);
    c.closePath();
    c.fill();
  });
}
/** Halo coloré (fond transparent) : clignotants, feux, gyrophare du cône. */
export function texHalo(couleur: string): THREE.CanvasTexture {
  return texture(`ae-halo|${couleur}`, 128, 128, (c) => {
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

// ------------------------------------------------------------------ Auto-école
/** Le TABLEAU D'HONNEUR : 12 photos d'élèves, toutes barrées de rouge sauf une (« ? »). */
export function texTableau(): THREE.CanvasTexture {
  return texture("ae-tableau", 768, 640, (c) => {
    c.fillStyle = "#F4EBD6";
    c.fillRect(0, 0, 768, 640);
    c.strokeStyle = "#8A5A22";
    c.lineWidth = 18;
    c.strokeRect(9, 9, 750, 622);
    c.fillStyle = "#E36A12";
    plein(c, 60, 34, 648, 92, 16);
    ecrire(c, "TABLEAU D'HONNEUR", 384, 82, 600, 64, "#FFFFFF");
    const peaux = ["#F2C9A0", "#C98A5A", "#8A5A3A", "#F0D0B0", "#E0A878", "#6A4028"];
    const cheveux = ["#3A2414", "#141418", "#C89A3A", "#8A3A1A", "#5A5A60", "#1A1A22"];
    for (let i = 0; i < 12; i++) {
      const col = i % 4;
      const lig = Math.floor(i / 4);
      const x = 70 + col * 162;
      const y = 150 + lig * 158;
      c.fillStyle = "#FFFFFF";
      c.fillRect(x, y, 140, 140);
      c.fillStyle = ["#BFD8EE", "#EED8BF", "#CFE8C8", "#E8C8D8"][i % 4];
      c.fillRect(x + 8, y + 8, 124, 124);
      // portrait simple
      c.fillStyle = peaux[i % 6];
      c.beginPath();
      c.arc(x + 70, y + 62, 34, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = cheveux[(i * 5) % 6];
      c.beginPath();
      c.arc(x + 70, y + 50, 36, Math.PI, Math.PI * 2);
      c.fill();
      c.fillStyle = peaux[i % 6];
      plein(c, x + 30, y + 98, 80, 40, 18);
      c.fillStyle = ENCRE;
      c.beginPath();
      c.arc(x + 58, y + 64, 5, 0, Math.PI * 2);
      c.arc(x + 82, y + 64, 5, 0, Math.PI * 2);
      c.fill();
      // barré de rouge (sauf le dernier : un point d'interrogation)
      if (i < 11) {
        c.strokeStyle = "#E0141E";
        c.lineWidth = 16;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x + 10, y + 10);
        c.lineTo(x + 130, y + 130);
        c.moveTo(x + 130, y + 10);
        c.lineTo(x + 10, y + 130);
        c.stroke();
      } else {
        c.fillStyle = "rgba(255,255,255,0.8)";
        c.fillRect(x + 8, y + 8, 124, 124);
        ecrire(c, "?", x + 70, y + 74, 100, 110, "#E36A12");
      }
    }
  });
}
/** Panneau de toit triangulaire : « AUTO-ÉCOLE » blanc sur bleu (générique, aucune marque). */
export function texToit(): THREE.CanvasTexture {
  return texture("ae-toit", 512, 220, (c) => {
    c.clearRect(0, 0, 512, 220);
    c.fillStyle = "#1F5FC8";
    c.beginPath();
    c.moveTo(256, 6);
    c.lineTo(506, 214);
    c.lineTo(6, 214);
    c.closePath();
    c.fill();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 10;
    c.stroke();
    ecrire(c, "AUTO-ÉCOLE", 256, 160, 330, 58, "#FFFFFF");
  });
}
/** Bande orange des portières, avec le nom de l'auto-école inventée. */
export function texPortiere(): THREE.CanvasTexture {
  return texture("ae-portiere", 1024, 200, (c) => {
    c.fillStyle = "#FF7A1A";
    c.fillRect(0, 0, 1024, 200);
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 20, 1024, 12);
    c.fillRect(0, 168, 1024, 12);
    ecrire(c, "AUTO-ÉCOLE DU ROND-POINT", 512, 102, 880, 84, "#FFFFFF", 900, ["#B84A06", 8]);
  });
}
/** Plaque d'immatriculation inventée (aucune vraie). */
export function texPlaque(n: string): THREE.CanvasTexture {
  return texture(`ae-plaque|${n}`, 512, 112, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 512, 112);
    c.strokeStyle = ENCRE;
    c.lineWidth = 6;
    trait(c, 4, 4, 504, 104, 10);
    c.fillStyle = "#2A4AB8";
    c.fillRect(8, 8, 52, 96);
    c.fillRect(452, 8, 52, 96);
    ecrire(c, n, 256, 60, 370, 78, ENCRE);
  });
}
/** Feuille d'examen (vierge ou tamponnée « RECALÉ »). */
export function texFeuille(tampon: boolean): THREE.CanvasTexture {
  return texture(`ae-feuille|${tampon ? 1 : 0}`, 384, 512, (c) => {
    c.fillStyle = "#FBFAF4";
    c.fillRect(0, 0, 384, 512);
    ecrire(c, "ÉPREUVE PRATIQUE", 192, 52, 330, 34, ENCRE);
    c.fillStyle = "#9AA0AA";
    for (let i = 0; i < 9; i++) c.fillRect(36, 104 + i * 40, i % 3 === 2 ? 200 : 312, 8);
    if (tampon) {
      c.save();
      c.translate(192, 300);
      c.rotate(-0.28);
      c.strokeStyle = "#E0141E";
      c.lineWidth = 12;
      trait(c, -170, -62, 340, 124, 16);
      ecrire(c, "RECALÉ", 0, 6, 300, 96, "#E0141E");
      c.restore();
    }
  });
}
/** Le livre « CODE DE LA ROUTE — RÉVISIONS » (couverture). */
export function texLivre(): THREE.CanvasTexture {
  return texture("ae-livre", 384, 512, (c) => {
    c.fillStyle = "#1F5FC8";
    c.fillRect(0, 0, 384, 512);
    c.fillStyle = "#FFD21F";
    c.fillRect(0, 300, 384, 24);
    ecrire(c, "CODE DE", 192, 90, 320, 70, "#FFFFFF");
    ecrire(c, "LA ROUTE", 192, 170, 320, 70, "#FFFFFF");
    ecrire(c, "RÉVISIONS", 192, 390, 320, 56, "#FFD21F");
    // triangle de signalisation dessiné
    c.strokeStyle = "#E0141E";
    c.lineWidth = 12;
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(192, 440);
    c.lineTo(236, 500);
    c.lineTo(148, 500);
    c.closePath();
    c.fill();
    c.stroke();
  });
}
/** Le calendrier : « JEUDI : PERMIS (14e essai) », entouré de rouge. */
export function texCalendrier(): THREE.CanvasTexture {
  return texture("ae-calendrier", 512, 384, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 512, 384);
    c.fillStyle = "#E0141E";
    c.fillRect(0, 0, 512, 70);
    ecrire(c, "CALENDRIER", 256, 38, 420, 46, "#FFFFFF");
    c.strokeStyle = "#C8CCD4";
    c.lineWidth = 3;
    for (let i = 1; i < 7; i++) {
      c.beginPath();
      c.moveTo((i * 512) / 7, 70);
      c.lineTo((i * 512) / 7, 384);
      c.stroke();
    }
    ecrire(c, "JEUDI : PERMIS", 256, 190, 440, 62, ENCRE);
    ecrire(c, "(14e essai)", 256, 268, 360, 52, "#E0141E");
    c.strokeStyle = "#E0141E";
    c.lineWidth = 9;
    c.beginPath();
    c.ellipse(256, 226, 236, 104, -0.03, 0, Math.PI * 2);
    c.stroke();
  });
}
/** La pancarte de la mamie : « 6 TOURS ». */
export function texSixTours(): THREE.CanvasTexture {
  return texture("ae-6tours", 512, 300, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 512, 300);
    c.strokeStyle = "#E36A12";
    c.lineWidth = 14;
    trait(c, 10, 10, 492, 280, 24);
    ecrire(c, "6 TOURS", 256, 156, 430, 150, "#E0141E");
  });
}
/** Visage du radar : écran à deux yeux (normaux ou en spirale). */
export function texRadar(spirale: boolean, flash: boolean): THREE.CanvasTexture {
  return texture(`ae-radar|${spirale ? 1 : 0}|${flash ? 1 : 0}`, 256, 192, (c) => {
    c.fillStyle = flash ? "#FFF4C8" : "#1C2430";
    c.fillRect(0, 0, 256, 192);
    for (const x of [78, 178]) {
      c.fillStyle = "#FFFFFF";
      c.strokeStyle = ENCRE;
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(x, 96, 40, 46, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      if (spirale) {
        c.lineWidth = 6;
        c.beginPath();
        for (let a = 0; a < Math.PI * 5; a += 0.2) {
          const r = 2 + a * 2.3;
          c.lineTo(x + Math.cos(a) * r, 96 + Math.sin(a) * r);
        }
        c.stroke();
      } else {
        c.fillStyle = ENCRE;
        c.beginPath();
        c.arc(x, 100, 16, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
}
/** Panneau de signalisation générique : cédez-le-passage (triangle), sens giratoire (rond bleu), stop (octogone). */
export function texPanneauRoute(type: "cedez" | "giratoire" | "parking" | "stop"): THREE.CanvasTexture {
  return texture(`ae-route|${type}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    if (type === "cedez") {
      c.fillStyle = "#FFFFFF";
      c.strokeStyle = "#E0141E";
      c.lineWidth = 26;
      c.beginPath();
      c.moveTo(128, 236);
      c.lineTo(20, 40);
      c.lineTo(236, 40);
      c.closePath();
      c.fill();
      c.stroke();
    } else if (type === "giratoire") {
      c.fillStyle = "#1F5FC8";
      c.beginPath();
      c.arc(128, 128, 120, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#FFFFFF";
      c.lineWidth = 18;
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * Math.PI) / 3;
        c.beginPath();
        c.arc(128, 128, 62, a + 0.3, a + 1.7);
        c.stroke();
        const b = a + 1.7;
        c.fillStyle = "#FFFFFF";
        c.beginPath();
        c.moveTo(128 + Math.cos(b) * 86, 128 + Math.sin(b) * 86);
        c.lineTo(128 + Math.cos(b) * 38, 128 + Math.sin(b) * 38);
        c.lineTo(128 + Math.cos(b + 0.45) * 62, 128 + Math.sin(b + 0.45) * 62);
        c.closePath();
        c.fill();
      }
    } else if (type === "parking") {
      c.fillStyle = "#1F5FC8";
      plein(c, 12, 12, 232, 232, 24);
      ecrire(c, "P", 128, 136, 180, 200, "#FFFFFF");
    } else {
      c.fillStyle = "#E0141E";
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        c.lineTo(128 + Math.cos(a) * 122, 128 + Math.sin(a) * 122);
      }
      c.closePath();
      c.fill();
      ecrire(c, "STOP", 128, 132, 200, 80, "#FFFFFF");
    }
  });
}
/** Marquage au sol (traits blancs). */
export function texSol(type: "parking" | "route" | "asphalte"): THREE.CanvasTexture {
  return texture(`ae-sol|${type}`, 256, 256, (c) => {
    c.fillStyle = "#4A4E56";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";
      c.fillRect((i * 97) % 256, (i * 57) % 256, 3, 3);
    }
  });
}
