/**
 * « La ville des bruitages humains » (humour, lot 32 C) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque,
 * aucune police externe) : VISAGES très expressifs (Zoé aux grandes lunettes rondes et taches de rousseur, Gérard et sa grosse moustache,
 * Madame Gondole au rouge à lèvres, Madame Pulpe aux lunettes dorées, figurants), les BULLES D'ONOMATOPÉES (éclat de bande dessinée,
 * texte MESURÉ), l'enseigne « BOULANGERIE », le tee-shirt rayé, la robe à fleurs, le damier de la piste, les pavés. Tout texte est mesuré
 * (≤ 86 % de la largeur de sa plaque).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { repeter } from "../assise/toile";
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

// ================================================================== Visages
const ENCRE = "#17171C";
export type SpecVisage = { qui: Role; peau: string; face: Face; ouv: number; cils?: boolean; moustache?: boolean; lunettes?: boolean };
type Deco = { moustache?: "grosse" | "brosse"; lunettes?: string; cils?: boolean; sourcil?: string; joues?: boolean; rides?: boolean; levres?: string; nez?: string; rousseur?: boolean; grosses?: boolean };
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "zoe":
      return { cils: true, sourcil: "#C2501A", rousseur: true, lunettes: "#1E2A4A", grosses: true, levres: "#D8506A", nez: "#F0A07A" };
    case "gerard":
      return { moustache: "grosse", sourcil: "#3A2210", nez: "#E0957A", joues: true };
    case "gondole":
      return { cils: true, sourcil: "#5A2A3A", levres: "#E0105A", joues: true, rides: true };
    case "pulpe":
      return { cils: true, sourcil: "#E8E8EE", rides: true, joues: true, lunettes: "#C89A2A", levres: "#C8406A" };
    case "boulanger":
      return { moustache: "brosse", sourcil: "#5A3A1A", joues: true, nez: "#E8A080" };
    case "bebe":
      return { joues: true, sourcil: "#C8A060" };
    default:
      return { cils: s.cils, sourcil: "#2A1E16", levres: s.cils ? "#D0506A" : undefined, moustache: s.moustache ? "brosse" : undefined, lunettes: s.lunettes ? "#2A2A30" : undefined };
  }
}
function sourcil(c: Ctx, cx: number, cy: number, angle: number, w = 56, h = 14) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  plein(c, -w / 2, -h / 2, w, h, h / 2);
  c.restore();
}
function oeil(c: Ctx, x: number, y: number, w: number, h: number, pup: number, dx: number, dy: number, veines = false) {
  c.fillStyle = "#FFFFFF";
  c.strokeStyle = ENCRE;
  c.lineWidth = 7;
  c.beginPath();
  c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  c.fill();
  if (veines) {
    c.strokeStyle = "#E8394A";
    c.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * (w / 2 - 4), y + Math.sin(a) * (h / 2 - 4));
      c.lineTo(x + Math.cos(a + 0.2) * (w / 4), y + Math.sin(a + 0.2) * (h / 4));
      c.stroke();
    }
    c.strokeStyle = ENCRE;
    c.lineWidth = 7;
  }
  c.beginPath();
  c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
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
function petitCoeur(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  c.moveTo(x, y + r * 0.9);
  c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.45);
  c.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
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
  const dims: Record<string, [number, number, number]> = { normal: [50, 60, 20], grand: [66, 82, 15], rond: [62, 70, 28], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [70, 84, 8], exorbite: [84, 96, 10], fou: [80, 92, 7] };
  if (D.joues || f.rose) {
    c.fillStyle = f.rose ? "rgba(240,70,90,0.6)" : "rgba(240,90,110,0.4)";
    for (const x of X) {
      c.beginPath();
      c.ellipse(x + (x < 128 ? -14 : 14), 166, 28, 16, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (D.rousseur) {
    c.fillStyle = "rgba(190,90,40,0.55)";
    for (let i = 0; i < 16; i++) {
      const x = (i % 2 ? 150 : 46) + al(i) * 60;
      c.beginPath();
      c.arc(x, 150 + al(i + 30) * 22, 3.2, 0, Math.PI * 2);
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
  } else if (ye === "coeur") {
    c.fillStyle = "#FF2A6A";
    for (const x of X) petitCoeur(c, x, yO + 4, 32);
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
    const Xe = ye === "exorbite" || ye === "fou" ? [74, 182] : X;
    Xe.forEach((x, i) => {
      // yeux FOUS : pupilles minuscules qui divergent
      const ddx = ye === "fou" ? (i ? 0.5 : -0.5) : dx;
      const ddy = ye === "fou" ? (i ? -0.4 : 0.3) : dy;
      oeil(c, x, yO + bas, w, h, pup, ddx, ddy, ye === "exorbite" || ye === "fou");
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
      plein(c, x - 10, yO + 26, 20, 60, 10);
      c.beginPath();
      c.arc(x, yO + 90, 13, 0, Math.PI * 2);
      c.fill();
    }
  }
  // ---- sourcils
  c.fillStyle = D.sourcil ?? "#1E1712";
  const ys = ye === "grand" || ye === "points" || ye === "exorbite" || ye === "fou" ? 52 : 64;
  const lg = 60;
  switch (f.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.55, lg + 4, 18);
      sourcil(c, X[1] - 2, ys + 12, -0.55, lg + 4, 18);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.45, lg - 2, 15);
      sourcil(c, X[1], ys, 0.45, lg - 2, 15);
      break;
    case "haut":
      sourcil(c, X[0], ys - 20, -0.2, lg, 15);
      sourcil(c, X[1], ys - 20, 0.2, lg, 15);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 20, -0.32, lg, 15);
      sourcil(c, X[1], ys + 8, 0.1, lg, 15);
      break;
    case "fronces":
      sourcil(c, X[0], ys + 8, 0.22, lg + 2, 16);
      sourcil(c, X[1], ys + 8, -0.22, lg + 2, 16);
      break;
    case "plat":
      sourcil(c, X[0], ys + 4, 0, lg, 14);
      sourcil(c, X[1], ys + 4, 0, lg, 14);
      break;
    case "doux":
      sourcil(c, X[0], ys - 2, -0.1, lg - 12, 12);
      sourcil(c, X[1], ys - 2, 0.1, lg - 12, 12);
      break;
    default:
      break;
  }
  // ---- nez
  const hurle = f.bouche === "hurle";
  if (D.nez) {
    c.fillStyle = D.nez;
    plein(c, 112, hurle ? 124 : 130, 32, hurle ? 26 : 34, 13);
  } else {
    c.fillStyle = "rgba(90,40,20,0.2)";
    plein(c, 114, 138, 28, 20, 10);
  }
  // ---- bouche
  const yb = 204;
  const ouv = s.ouv;
  if (hurle) {
    // le HURLEMENT : bouche ÉNORME (toute la moitié basse du visage), dents, langue, luette
    c.fillStyle = "#3A0812";
    c.beginPath();
    c.ellipse(128, 202, 96, 54, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = D.levres ?? ENCRE;
    c.lineWidth = 9;
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.ellipse(128, 160, 70, 12, 0, 0, Math.PI);
    c.fill();
    c.fillStyle = "#E8566A";
    c.beginPath();
    c.ellipse(128, 238, 58, 18, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = "#C8304A";
    plein(c, 120, 168, 16, 26, 8);
  } else if (f.bouche === "beant" || ouv >= 3) {
    c.fillStyle = "#3A0C12";
    plein(c, 128 - 62, yb - 40, 124, 88, 28);
    c.strokeStyle = D.levres ?? ENCRE;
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
    c.strokeStyle = D.levres ?? ENCRE;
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
  } else if (f.bouche === "extase") {
    c.fillStyle = "#3A0C12";
    c.beginPath();
    c.ellipse(132, yb - 2, 22, 28, 0.15, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = D.levres ?? ENCRE;
    c.lineWidth = 9;
    c.stroke();
  } else {
    c.lineWidth = D.levres ? 13 : 11;
    c.strokeStyle = D.levres ?? ENCRE;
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
      case "moue":
        // blasée : bouche de travers, coin tombant
        c.moveTo(100, yb - 4);
        c.quadraticCurveTo(128, yb + 2, 158, yb + 10);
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
        c.lineWidth = 10;
        c.moveTo(106, yb);
        c.lineTo(150, yb);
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
  // ---- moustaches (au-dessus de la bouche)
  if (D.moustache === "grosse") {
    // la GROSSE moustache de Gérard (en guidon, épaisse)
    c.fillStyle = "#3A2210";
    c.beginPath();
    c.moveTo(128, hurle ? 140 : 164);
    c.bezierCurveTo(100, hurle ? 128 : 150, 54, hurle ? 140 : 160, 40, hurle ? 118 : 144);
    c.bezierCurveTo(52, hurle ? 158 : 184, 104, hurle ? 156 : 182, 128, hurle ? 150 : 176);
    c.bezierCurveTo(152, hurle ? 156 : 182, 204, hurle ? 158 : 184, 216, hurle ? 118 : 144);
    c.bezierCurveTo(202, hurle ? 140 : 160, 156, hurle ? 128 : 150, 128, hurle ? 140 : 164);
    c.fill();
  } else if (D.moustache === "brosse") {
    c.fillStyle = "#3A2A1A";
    plein(c, 84, hurle ? 136 : 164, 88, 22, 10);
  }
  // ---- lunettes (Zoé : GRANDES lunettes rondes, de travers quand elle craque)
  if (D.lunettes) {
    const tv = f.travers ?? 0;
    c.save();
    c.translate(128, yO + 4);
    c.rotate(tv);
    c.translate(-128, -(yO + 4));
    c.strokeStyle = D.lunettes;
    c.lineWidth = D.grosses ? 9 : 7;
    c.fillStyle = "rgba(200,230,255,0.14)";
    const r = D.grosses ? 46 : 36;
    const Xl = D.grosses ? [76, 180] : X;
    for (const x of Xl) {
      c.beginPath();
      c.arc(x, yO + 4, r, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(Xl[0] + r, yO + 2);
    c.lineTo(Xl[1] - r, yO + 2);
    c.stroke();
    c.restore();
  }
  if (f.sueur) {
    c.fillStyle = "#9FDCFF";
    plein(c, 216, 50, 18, 38, 9);
    plein(c, 24, 76, 13, 28, 6);
  }
  if (f.veine) {
    c.strokeStyle = "#B3122A";
    c.lineWidth = 8;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(210 + a * 6, 30 + b * 16);
      c.quadraticCurveTo(210 + a * 7, 30 + b * 7, 210 + a * 18, 30 + b * 6);
      c.stroke();
    }
  }
}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `br-vis|${s.qui}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}|${(f.travers ?? 0).toFixed(2)}|${s.cils ? 1 : 0}${s.moustache ? 1 : 0}${s.lunettes ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ================================================================== Les BULLES d'onomatopées (éclat de BD)
export function texBulle(txt: string, coul: string): { tex: THREE.CanvasTexture; ratio: number } {
  const W = 640;
  const H = 400;
  const tex = texture(`br-bulle|${txt}|${coul}`, W, H, (c) => {
    c.clearRect(0, 0, W, H);
    // éclat à pointes (ellipse irrégulière), ombre portée décalée, contour noir épais
    const n = 18;
    const forme = (dx: number, dy: number, s: number) => {
      c.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = (i / (n * 2)) * Math.PI * 2;
        const r = i % 2 ? 0.8 : 1.0 + 0.08 * al(i + txt.length);
        c.lineTo(W / 2 + dx + Math.cos(a) * (W / 2 - 22) * r * s, H / 2 + dy + Math.sin(a) * (H / 2 - 22) * r * s);
      }
      c.closePath();
    };
    c.fillStyle = "rgba(20,10,30,0.55)";
    forme(12, 14, 0.97);
    c.fill();
    c.fillStyle = coul;
    forme(0, 0, 0.97);
    c.fill();
    c.lineWidth = 12;
    c.strokeStyle = ENCRE;
    c.lineJoin = "round";
    c.stroke();
    // reflet
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.beginPath();
    c.ellipse(W * 0.3, H * 0.3, W * 0.12, H * 0.06, -0.4, 0, Math.PI * 2);
    c.fill();
    // le texte (mesuré, ≤ 72 % de la largeur), contour noir épais, légère inclinaison
    c.save();
    c.translate(W / 2, H / 2 + 6);
    c.rotate(-0.06);
    ecrire(c, txt, 0, 0, W * 0.66, 150, "#FFFFFF", 900, [ENCRE, 22]);
    c.restore();
  });
  return { tex, ratio: W / H };
}

// ================================================================== Enseigne, tissus, sols
export const RATIO_ENS = 4.6;
export function texEnseigne(texte: string, fond: string, encre: string, bord: string, ratio = RATIO_ENS): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / ratio);
  return texture(`br-ens|${texte}|${fond}|${encre}|${bord}|${ratio}`, W, H, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = bord;
    c.lineWidth = Math.max(8, H * 0.08);
    c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth);
    ecrire(c, texte, W / 2, H / 2 + 4, W * 0.84, H * 0.6, encre);
  });
}
/** Rayures horizontales (tee-shirt de Zoé : bleu et blanc). */
export function texMarin(): THREE.CanvasTexture {
  return texture("br-marin", 64, 64, (c) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? "#FFFFFF" : "#2A5AD8";
      c.fillRect(0, i * 8, 64, 8);
    }
  });
}
/** Rayures verticales (auvent, store). */
export function texRayures(coul: string, n = 6): THREE.CanvasTexture {
  return texture(`br-ray|${coul}|${n}`, 256, 256, (c) => {
    for (let i = 0; i < n; i++) {
      c.fillStyle = i % 2 ? "#FFFFFF" : coul;
      c.fillRect((i * 256) / n, 0, 256 / n + 1, 256);
    }
  });
}
/** Robe à fleurs fuchsia (Madame Gondole). */
export function texFleurs(): THREE.CanvasTexture {
  return texture("br-fleurs", 256, 256, (c) => {
    c.fillStyle = "#E8308A";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 12; i++) {
      const x = al(i + 3) * 236 + 10;
      const y = al(i + 13) * 236 + 10;
      const r = 16 + 8 * al(i + 7);
      c.fillStyle = i % 3 === 0 ? "#FFE14A" : i % 3 === 1 ? "#FFFFFF" : "#FFB0D8";
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        c.beginPath();
        c.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.42, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#FF8A1A";
      c.beginPath();
      c.arc(x, y, r * 0.28, 0, Math.PI * 2);
      c.fill();
    }
  });
}
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);
export function texPaves(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("br-paves", 256, 256, (c) => {
    c.fillStyle = "#E2D2C0";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const v = al(i * 13 + j * 7);
        c.fillStyle = v > 0.66 ? "#F4E8D8" : v > 0.33 ? "#EAD6C2" : "#F0C8B8";
        plein(c, i * 32 + 2 + (j % 2) * 16, j * 32 + 2, 28, 28, 6);
      }
  });
  return repeter(base, q(rx), q(ry));
}
/** La piste cyclable en DAMIER (rouge et blanc). */
export function texDamier(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("br-damier", 256, 256, (c) => {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = (i + j) % 2 ? "#FFFFFF" : "#F0504A";
        c.fillRect(i * 64, j * 64, 64, 64);
      }
  });
  return repeter(base, q(rx), q(ry));
}
/** Le dessin d'un vélo blanc au sol (marquage de piste). */
export function texPictoVelo(): THREE.CanvasTexture {
  return texture("br-picto-velo", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 14;
    c.beginPath();
    c.arc(66, 170, 44, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.arc(190, 170, 44, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(66, 170);
    c.lineTo(110, 100);
    c.lineTo(170, 100);
    c.lineTo(190, 170);
    c.moveTo(110, 100);
    c.lineTo(130, 170);
    c.lineTo(170, 100);
    c.moveTo(96, 86);
    c.lineTo(124, 86);
    c.moveTo(170, 100);
    c.lineTo(166, 74);
    c.lineTo(188, 74);
    c.stroke();
  });
}
/** Eau de la fontaine (ondes), animée par décalage. */
export function texEau(): THREE.CanvasTexture {
  return texture("br-eau", 256, 256, (c) => {
    c.fillStyle = "#4AC8F0";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(255,255,255,0.6)";
    c.lineWidth = 5;
    for (let j = 0; j < 8; j++) {
      c.beginPath();
      for (let x = 0; x <= 256; x += 8) c.lineTo(x, j * 32 + 12 + 5 * Math.sin((x / 256) * Math.PI * 4 + j));
      c.stroke();
    }
  });
}
