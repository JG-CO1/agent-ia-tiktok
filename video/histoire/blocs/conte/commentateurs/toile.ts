/**
 * « Commentateurs sportifs » (humour, lot 33 C) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque, aucune
 * police externe) : VISAGES expressifs (Norbert et son iris noisette, Jacky et sa moustache, Brigitte maquillée, Clémence et ses taches de
 * rousseur, figurants), l'écran « EN DIRECT », les bandeaux de score, « RALENTI », les flèches de tactique à la craie, tissus et sols.
 * Tout texte est mesuré (≤ 86 % de la largeur de sa plaque).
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
type Deco = { moustache?: "grosse" | "brosse"; lunettes?: string; cils?: boolean; sourcil?: string; joues?: boolean; rides?: boolean; levres?: string; nez?: string; rousseur?: boolean; grosses?: boolean; iris?: string; ombre?: string };
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "norbert":
      return { sourcil: "#5A3416", nez: "#E8A27E", iris: "#8A5A2A" };
    case "jacky":
      return { moustache: "grosse", sourcil: "#2A1A12", nez: "#D98A6A", joues: true, rides: true };
    case "brigitte":
      return { cils: true, sourcil: "#A8782A", levres: "#D81E5A", joues: true, ombre: "#9A6AE0" };
    case "clemence":
      return { cils: true, sourcil: "#B8481A", levres: "#D8506A", rousseur: true, joues: true, iris: "#3AA84A" };
    case "chauffeur":
      return { sourcil: "#3A3A40", moustache: "brosse" };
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
function oeil(c: Ctx, x: number, y: number, w: number, h: number, pup: number, dx: number, dy: number, veines = false, iris?: string) {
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
  if (iris) {
    c.save();
    c.beginPath();
    c.ellipse(x, y, w / 2 - 3, h / 2 - 3, 0, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = iris;
    c.beginPath();
    c.arc(x + dx * (w / 2 - pup) * 0.8, y + dy * (h / 2 - pup) * 0.8, pup * 1.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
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
  if (D.ombre) {
    c.fillStyle = D.ombre;
    c.globalAlpha = 0.55;
    for (const x of X) {
      c.beginPath();
      c.ellipse(x, yO - 26, 34, 20, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  if (ye === "unoeil") {
    // un seul œil s'ouvre (k = 0 fermé … 1 ouvert), l'autre dort encore
    const k = f.ouvre ?? 0;
    c.strokeStyle = ENCRE;
    c.lineWidth = 9;
    c.beginPath();
    c.arc(X[0], yO - 6, 25, Math.PI * 0.12, Math.PI * 0.88);
    c.stroke();
    if (k < 0.04) {
      c.beginPath();
      c.arc(X[1], yO - 6, 25, Math.PI * 0.12, Math.PI * 0.88);
      c.stroke();
    } else {
      const x = X[1];
      const demi = 34 * k;
      c.save();
      c.beginPath();
      c.moveTo(x - 34, yO + 6);
      c.quadraticCurveTo(x, yO + 6 - demi * 1.9, x + 34, yO + 6);
      c.quadraticCurveTo(x, yO + 6 + 34, x - 34, yO + 6);
      c.closePath();
      c.save();
      c.clip();
      c.fillStyle = "#FFFFFF";
      c.fillRect(x - 40, yO - 50, 80, 100);
      c.strokeStyle = "#E8394A";
      c.lineWidth = 1.4;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.3;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * 33, yO + 2 + Math.sin(a) * 24);
        c.quadraticCurveTo(x + Math.cos(a + 0.2) * 26, yO + 2 + Math.sin(a + 0.1) * 20, x + Math.cos(a - 0.1) * 20, yO + 2 + Math.sin(a - 0.1) * 16);
        c.stroke();
      }
      const g = c.createRadialGradient(x, yO + 2, 4, x, yO + 2, 17);
      g.addColorStop(0, "#C88A3A");
      g.addColorStop(0.7, "#8A5A2A");
      g.addColorStop(1, "#4A2A10");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, yO + 2, 17, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#0E0E12";
      c.beginPath();
      c.arc(x, yO + 2, 7.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(x - 6, yO - 5, 4.2, 0, Math.PI * 2);
      c.fill();
      c.restore();
      c.strokeStyle = ENCRE;
      c.lineWidth = 6;
      c.stroke();
      // paupière gonflée de sommeil
      c.strokeStyle = "rgba(120,60,40,0.45)";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x - 30, yO - demi * 0.9 - 4);
      c.quadraticCurveTo(x, yO - demi * 0.9 - 18, x + 30, yO - demi * 0.9 - 4);
      c.stroke();
      c.restore();
    }
  } else if (ye === "ferme" || ye === "joie") {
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
      oeil(c, x, yO + bas, w, h, pup, ddx, ddy, ye === "exorbite" || ye === "fou", D.iris);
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
    const tv = 0;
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
export function texVisage(s: SpecVisage & { hd?: boolean }): THREE.CanvasTexture {
  const f = s.face;
  const px = s.hd ? 2048 : 384;
  const cle = `cm-vis|${px}|${s.qui}|${s.peau}|${f.yeux}|${(f.ouvre ?? 0).toFixed(2)}|${(f.regard ?? [0, 0]).map((x) => (Math.round(x * 10) / 10).toFixed(1)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}|${s.cils ? 1 : 0}${s.moustache ? 1 : 0}${s.lunettes ? 1 : 0}`;
  return texture(cle, px, px, (c) => {
    c.scale(px / 256, px / 256);
    dessinerVisage(c, s);
  });
}

// ================================================================== Retransmission
export const RATIO_DIRECT = 3.4;
/** L'écran de la table : pastille rouge « EN DIRECT ». */
export function texDirect(): THREE.CanvasTexture {
  return texture("cm-direct", 1024, Math.round(1024 / RATIO_DIRECT), (c) => {
    const W = 1024;
    const H = Math.round(1024 / RATIO_DIRECT);
    const g = c.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, "#1B2A6B");
    g.addColorStop(1, "#3A2A9A");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#FFD23A";
    c.lineWidth = 16;
    c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = "#FF2E3A";
    c.beginPath();
    c.arc(150, H / 2, 52, 0, Math.PI * 2);
    c.fill();
    ecrire(c, "EN DIRECT", 590, H / 2 + 6, W * 0.68, 170, "#FFFFFF");
  });
}
export const RATIO_BUG = 3.2;
/** Petit voyant de retransmission (haut de l'image) : « DIRECT » / « HORS ANTENNE ». */
export function texBug(hors: boolean): THREE.CanvasTexture {
  return texture(`cm-bug|${hors}`, 640, 200, (c) => {
    c.clearRect(0, 0, 640, 200);
    c.fillStyle = hors ? "#5A5F6E" : "#E3141B";
    plein(c, 8, 20, 624, 160, 40);
    c.lineWidth = 10;
    c.strokeStyle = "#FFFFFF";
    trait(c, 8, 20, 624, 160, 40);
    if (hors) ecrire(c, "HORS ANTENNE", 320, 104, 520, 80, "#FFFFFF");
    else {
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(108, 100, 30, 0, Math.PI * 2);
      c.fill();
      ecrire(c, "DIRECT", 372, 106, 400, 104, "#FFFFFF");
    }
  });
}
export const RATIO_SCORE = 6.4;
/** Bandeau de score : « NORBERT 0 – TARTINE 1 ». */
export function texScore(a: string, sa: number, b: string, sb: number): THREE.CanvasTexture {
  const W = 1280;
  const H = 200;
  return texture(`cm-score|${a}|${sa}|${b}|${sb}`, W, H, (c) => {
    c.clearRect(0, 0, W, H);
    const para = (x: number, l: number, coul: string) => {
      c.fillStyle = coul;
      c.beginPath();
      c.moveTo(x + 26, 12);
      c.lineTo(x + l, 12);
      c.lineTo(x + l - 26, H - 12);
      c.lineTo(x, H - 12);
      c.closePath();
      c.fill();
    };
    para(6, W - 12, "#FFFFFF");
    para(20, 456, "#FF7A1A");
    para(804, 456, "#6A3AC8");
    para(462, 356, "#14172E");
    ecrire(c, a, 250, H / 2 + 6, 390, 96, "#FFFFFF");
    ecrire(c, b, 1030, H / 2 + 6, 390, 96, "#FFFFFF");
    ecrire(c, `${sa} – ${sb}`, 640, H / 2 + 8, 270, 124, "#FFE11A");
  });
}
export const RATIO_RALENTI = 4.6;
export function texRalenti(clair: boolean): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO_RALENTI);
  return texture(`cm-ralenti|${clair}`, W, H, (c) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#14172E";
    plein(c, 6, 6, W - 12, H - 12, 46);
    c.lineWidth = 14;
    c.strokeStyle = clair ? "#FFE11A" : "#FFFFFF";
    trait(c, 13, 13, W - 26, H - 26, 40);
    c.fillStyle = clair ? "#FFE11A" : "#FFFFFF";
    for (const x of [96, 176]) {
      c.beginPath();
      c.moveTo(x + 66, H / 2 - 52);
      c.lineTo(x, H / 2);
      c.lineTo(x + 66, H / 2 + 52);
      c.closePath();
      c.fill();
    }
    ecrire(c, "RALENTI", 620, H / 2 + 8, W * 0.62, 150, "#FFFFFF");
  });
}
/** Tactique à la craie : trajectoire fléchée (révélée de 0 à 1), cercles, croix. `quoi` : la tartine (S3) ou la marche (S9). */
export function texCraie(quoi: "tartine" | "marche", k: number): THREE.CanvasTexture {
  const n = Math.round(Math.max(0, Math.min(1, k)) * 12);
  return texture(`cm-craie|${quoi}|${n}`, 1024, 1024, (c) => {
    c.clearRect(0, 0, 1024, 1024);
    const u = n / 12;
    c.lineCap = "round";
    c.lineJoin = "round";
    const craie = (coul: string, l: number, f: () => void) => {
      c.strokeStyle = "rgba(20,20,40,0.55)";
      c.lineWidth = l + 12;
      f();
      c.stroke();
      c.strokeStyle = coul;
      c.lineWidth = l;
      f();
      c.stroke();
    };
    const pts: Array<[number, number]> = quoi === "tartine" ? [[520, 250], [600, 150], [690, 210], [700, 420], [660, 620], [600, 800]] : [[200, 330], [330, 200], [500, 190], [650, 330], [740, 520], [790, 740]];
    // courbe lissée échantillonnée
    const P: Array<[number, number]> = [];
    for (let i = 0; i < pts.length - 1; i++)
      for (let q = 0; q < 12; q++) {
        const v = q / 12;
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        const cr = (a: number, b: number, cc: number, dd: number) => 0.5 * (2 * b + (cc - a) * v + (2 * a - 5 * b + 4 * cc - dd) * v * v + (3 * b - a - 3 * cc + dd) * v * v * v);
        P.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
      }
    P.push(pts[pts.length - 1]);
    const m = Math.max(2, Math.round(P.length * Math.min(1, u * 1.35)));
    c.setLineDash([46, 26]);
    craie("#FFE11A", 20, () => {
      c.beginPath();
      P.slice(0, m).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    });
    c.setLineDash([]);
    const a = P[m - 1];
    const b = P[Math.max(0, m - 4)];
    const an = Math.atan2(a[1] - b[1], a[0] - b[0]);
    craie("#FFE11A", 20, () => {
      c.beginPath();
      c.moveTo(a[0] - 62 * Math.cos(an - 0.6), a[1] - 62 * Math.sin(an - 0.6));
      c.lineTo(a[0], a[1]);
      c.lineTo(a[0] - 62 * Math.cos(an + 0.6), a[1] - 62 * Math.sin(an + 0.6));
    });
    if (u > 0.55) {
      const fin = pts[pts.length - 1];
      craie("#FFFFFF", 16, () => {
        c.beginPath();
        c.ellipse(fin[0], fin[1] + 60, 150, 62, 0, 0, Math.PI * 2 * Math.min(1, (u - 0.55) / 0.35) + 0.01);
      });
    }
  });
}
/** Petit panneau (WC, enseigne, banderole). */
export function texPanneau(texte: string, fond: string, encre: string, ratio: number, bord = "#FFFFFF"): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / ratio);
  return texture(`cm-pan|${texte}|${fond}|${encre}|${ratio}|${bord}`, W, H, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = bord;
    c.lineWidth = Math.max(10, H * 0.07);
    c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth);
    ecrire(c, texte, W / 2, H / 2 + H * 0.03, W * 0.84, H * 0.66, encre);
  });
}

// ================================================================== Tissus et sols
/** Pyjama rayé bleu ciel. */
export function texPyjama(): THREE.CanvasTexture {
  return texture("cm-pyj", 128, 128, (c) => {
    c.fillStyle = "#A9D4F7";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#FFFFFF";
    for (let i = 0; i < 5; i++) c.fillRect(6 + i * 26, 0, 9, 128);
  });
}
/** Robe verte à pois blancs. */
export function texPois(): THREE.CanvasTexture {
  return texture("cm-pois", 256, 256, (c) => {
    c.fillStyle = "#1FA85A";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#FFFFFF";
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.arc(28 + i * 52 + (j % 2) * 24, 28 + j * 50, 12, 0, Math.PI * 2);
        c.fill();
      }
  });
}
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);
export function texPaves(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("cm-paves", 256, 256, (c) => {
    c.fillStyle = "#DCC8B8";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const v = al(i * 13 + j * 7);
        c.fillStyle = v > 0.66 ? "#F2E2D0" : v > 0.33 ? "#E8D2BC" : "#EEC8B4";
        plein(c, i * 32 + 2 + (j % 2) * 16, j * 32 + 2, 28, 28, 6);
      }
  });
  return repeter(base, q(rx), q(ry));
}
/** La chaussée-pelouse : bandes de tonte. */
export function texPelouse(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("cm-pelouse", 256, 256, (c) => {
    c.fillStyle = "#4CB85A";
    c.fillRect(0, 0, 128, 256);
    c.fillStyle = "#3EA64E";
    c.fillRect(128, 0, 128, 256);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,40,0,0.06)";
      c.fillRect(al(i) * 256, al(i + 700) * 256, 3, 7);
    }
  });
  return repeter(base, q(rx), q(ry));
}
export function texDamier(a: string, b: string, rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture(`cm-damier|${a}|${b}`, 128, 128, (c) => {
    c.fillStyle = a;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = b;
    c.fillRect(0, 0, 64, 64);
    c.fillRect(64, 64, 64, 64);
  });
  return repeter(base, q(rx), q(ry));
}
export function texParquet(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("cm-parquet", 256, 256, (c) => {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ["#D8A468", "#CC9658", "#DEAE74", "#C88E50"][i];
      c.fillRect(0, i * 64, 256, 64);
      c.fillStyle = "rgba(80,40,10,0.35)";
      c.fillRect(0, i * 64, 256, 3);
      c.fillRect((i * 97) % 256, i * 64, 3, 64);
    }
  });
  return repeter(base, q(rx), q(ry));
}
