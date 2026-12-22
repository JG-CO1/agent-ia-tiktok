/**
 * « Personne ne finit ses phrases » (humour, lot 34 C) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) :
 * VISAGES expressifs (Margot, Gontran et sa moustache en guidon, tatie Huguette et ses lunettes papillon, Steeve, figurants ; versions
 * « noir de suie » et « joues bleues »), enseignes inachevées, papier de cahier, champ, bulles, roman, radio. Tout texte est mesuré.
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
const PUPILLE = "#17171C";
/** Couleur des traits : encre, ou craie quand le visage est noir de suie. */
let ENCRE = PUPILLE;
export type SpecVisage = { qui: Role; peau: string; face: Face; ouv: number; cils?: boolean; moustache?: boolean; lunettes?: boolean; suie?: boolean };
type Deco = { moustache?: "grosse" | "brosse"; lunettes?: string; cils?: boolean; sourcil?: string; joues?: boolean; rides?: boolean; levres?: string; nez?: string; rousseur?: boolean; grosses?: boolean; iris?: string; ombre?: string; papillon?: boolean };
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "margot":
      return { cils: true, sourcil: "#14100E", levres: "#C8283C", nez: "#D9946E", iris: "#6A3A1A" };
    case "gontran":
      return { moustache: "grosse", sourcil: "#4A2A14", nez: "#E08A6A", joues: true, rides: true };
    case "huguette":
      return { cils: true, sourcil: "#B8B8C4", levres: "#E0407A", joues: true, rides: true, papillon: true };
    case "steeve":
      return { sourcil: "#9A6A1E", nez: "#E8A27E", iris: "#3A8AD8", joues: true };
    case "docteur":
      return { sourcil: "#6A6A74", moustache: "brosse", lunettes: "#2A2A30" };
    case "violoniste":
      return { sourcil: "#1A1210", moustache: "brosse" };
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
  c.fillStyle = PUPILLE;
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
  ENCRE = s.suie ? "#F2E8DA" : PUPILLE;
  if (s.suie) {
    D.joues = false;
    D.sourcil = "#0C0A0A";
    D.nez = "#4A403A";
    D.levres = "#F2E8DA";
  }
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [80, 176];
  const yO = 112;
  const [dx, dy] = f.regard ?? [0, 0];
  const ye = f.yeux;
  const dims: Record<string, [number, number, number]> = { normal: [50, 60, 20], grand: [66, 82, 15], rond: [62, 70, 28], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [70, 84, 8], exorbite: [84, 96, 10], fou: [80, 92, 7] };
  if (f.bleu) {
    c.fillStyle = "rgba(40,120,255,0.85)";
    for (const x of X) {
      c.beginPath();
      c.ellipse(x + (x < 128 ? -22 : 22), 172, 46, 40, 0, 0, Math.PI * 2);
      c.fill();
    }
  } else if (D.joues || f.rose) {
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
  if (ye === "clin") {
    // clin d'œil : l'œil droit (à gauche de l'image) ouvert et rieur, l'autre fermé
    oeil(c, X[0], yO, 62, 70, 26, 0, 0, false, D.iris);
    c.strokeStyle = ENCRE;
    c.lineWidth = 12;
    c.beginPath();
    c.arc(X[1], yO + 18, 27, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
    for (const [a, b] of [[24, 8], [30, 20]]) {
      c.beginPath();
      c.moveTo(X[1] + 22, yO + b - 2);
      c.lineTo(X[1] + 22 + a * 0.7, yO + b - 10);
      c.stroke();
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
  } else if (f.bouche === "aucune") {
    // les mains cachent la bouche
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
    // la moustache en GUIDON de Gontran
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
  if (D.papillon) {
    // lunettes PAPILLON : verres en amande, pointes relevées, strass
    c.strokeStyle = "#FF3E8A";
    c.fillStyle = "rgba(255,255,255,0.12)";
    c.lineWidth = 11;
    for (const x of X) {
      const sg = x < 128 ? -1 : 1;
      c.beginPath();
      c.moveTo(x - sg * 38, yO + 2);
      c.quadraticCurveTo(x - sg * 34, yO - 34, x + sg * 14, yO - 38);
      c.lineTo(x + sg * 64, yO - 58);
      c.quadraticCurveTo(x + sg * 52, yO + 40, x + sg * 4, yO + 42);
      c.quadraticCurveTo(x - sg * 34, yO + 42, x - sg * 38, yO + 2);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(x + sg * 52, yO - 42, 6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.12)";
    }
    c.beginPath();
    c.moveTo(X[0] + 38, yO);
    c.lineTo(X[1] - 38, yO);
    c.stroke();
  }
  // ---- lunettes rondes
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
  const cle = `ph-vis|${px}|${s.qui}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => (Math.round(x * 5) / 5).toFixed(1)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}${f.bleu ? 1 : 0}${s.suie ? 1 : 0}|${s.cils ? 1 : 0}${s.moustache ? 1 : 0}${s.lunettes ? 1 : 0}`;
  return texture(cle, px, px, (c) => {
    c.scale(px / 256, px / 256);
    dessinerVisage(c, s);
  });
}
// ================================================================== Enseignes et textes
export function texPanneau(texte: string, fond: string, encre: string, ratio: number, bord = "#FFFFFF"): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / ratio);
  return texture(`ph-pan|${texte}|${fond}|${encre}|${ratio}|${bord}`, W, H, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = bord;
    c.lineWidth = Math.max(10, H * 0.07);
    c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth);
    const lignes = texte.split("\n");
    const h = (H * 0.86) / lignes.length;
    lignes.forEach((l, i) => ecrire(c, l, W / 2, H * 0.07 + h * (i + 0.5) + H * 0.02, W * 0.84, h * 0.86, encre));
  });
}
/** Texte seul, fond transparent (bulles). */
export function texBulle(texte: string, ratio: number): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / ratio);
  return texture(`ph-bul|${texte}|${ratio}`, W, H, (c) => {
    c.clearRect(0, 0, W, H);
    if (texte === "…") {
      c.fillStyle = PUPILLE;
      for (const i of [-1, 0, 1]) {
        c.beginPath();
        c.arc(W / 2 + i * W * 0.25, H / 2, W * 0.088, 0, Math.PI * 2);
        c.fill();
      }
      return;
    }
    const mots = texte.split(" ");
    const der = mots.pop()!;
    const deux = mots.join(" ");
    ecrire(c, deux, W / 2, H * 0.29, W * 0.84, H * 0.42, PUPILLE);
    ecrire(c, der, W / 2, H * 0.7, W * 0.84, H * 0.46, "#E3342B");
  });
}
/** Bulle « … » de la miniature : d'un seul tenant (contour, fond, queue vers la bouche à gauche). */
export function texBulleMini(): THREE.CanvasTexture {
  const W = 1024;
  const H = 752;
  return texture("ph-bul-mini", W, H, (c) => {
    c.clearRect(0, 0, W, H);
    const forme = () => {
      c.beginPath();
      c.moveTo(150, 30);
      c.lineTo(874, 30);
      c.quadraticCurveTo(994, 30, 994, 150);
      c.lineTo(994, 430);
      c.quadraticCurveTo(994, 550, 874, 550);
      c.lineTo(400, 550);
      c.lineTo(110, 715);
      c.lineTo(205, 550);
      c.lineTo(150, 550);
      c.quadraticCurveTo(30, 550, 30, 430);
      c.lineTo(30, 150);
      c.quadraticCurveTo(30, 30, 150, 30);
      c.closePath();
    };
    forme();
    c.fillStyle = "#FFFFFF";
    c.fill();
    c.lineJoin = "round";
    c.lineWidth = 40;
    c.strokeStyle = "#14141E";
    c.stroke();
    c.fillStyle = "#14141E";
    for (const i of [-1, 0, 1]) {
      c.beginPath();
      c.arc(W / 2 + i * 240, 290, 82, 0, Math.PI * 2);
      c.fill();
    }
  });
}
/** La page du roman : « L'assassin, c'est » … puis plus rien. */
export function texPage(): THREE.CanvasTexture {
  return texture("ph-page", 768, 1000, (c) => {
    c.fillStyle = "#FFF8E8";
    c.fillRect(0, 0, 768, 1000);
    c.strokeStyle = "rgba(60,50,40,0.35)";
    c.lineWidth = 10;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(90, 80 + i * 46);
      c.lineTo(i === 2 ? 460 : 678, 80 + i * 46);
      c.stroke();
    }
    ecrire(c, "L'ASSASSIN,", 384, 300, 640, 150, PUPILLE);
    ecrire(c, "C'EST", 384, 450, 420, 170, "#D8202A");
  });
}
/** Radio du thorax (le docteur). */
export function texRadio(): THREE.CanvasTexture {
  return texture("ph-radio", 512, 640, (c) => {
    c.fillStyle = "#0E2A44";
    c.fillRect(0, 0, 512, 640);
    c.strokeStyle = "#BFE8FF";
    c.lineCap = "round";
    c.lineWidth = 26;
    c.beginPath();
    c.moveTo(256, 60);
    c.lineTo(256, 580);
    c.stroke();
    c.lineWidth = 18;
    for (let i = 0; i < 6; i++)
      for (const s of [1, -1]) {
        c.beginPath();
        c.moveTo(256, 130 + i * 66);
        c.quadraticCurveTo(256 + s * (150 + i * 8), 110 + i * 66, 256 + s * (160 + i * 6), 190 + i * 66);
        c.stroke();
      }
    // un point d'interrogation à la place du cœur
    ecrire(c, "?", 330, 330, 200, 220, "#FF5A6A");
  });
}

// ================================================================== Tissus, sols, motifs
export function texPois(fond: string, point: string): THREE.CanvasTexture {
  return texture(`ph-pois|${fond}|${point}`, 256, 256, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = point;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(32 + i * 64 + (j % 2) * 30, 32 + j * 64, 17, 0, Math.PI * 2);
        c.fill();
      }
  });
}
export function texRayures(a: string, b: string, n = 8): THREE.CanvasTexture {
  return texture(`ph-ray|${a}|${b}|${n}`, 512, 64, (c) => {
    for (let i = 0; i < n; i++) {
      c.fillStyle = i % 2 ? a : b;
      c.fillRect((i * 512) / n, 0, 512 / n + 1, 64);
    }
  });
}
/** Chemise hawaïenne : fleurs et feuilles sur fond turquoise. */
export function texHawai(): THREE.CanvasTexture {
  return texture("ph-hawai", 256, 256, (c) => {
    c.fillStyle = "#12B5B0";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 11; i++) {
      const x = al(i) * 256;
      const y = al(i + 40) * 256;
      c.fillStyle = "#0C7A5A";
      c.beginPath();
      c.ellipse(x + 20, y + 14, 26, 9, al(i + 9) * 3, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = i % 2 ? "#FF6A8A" : "#FFD23A";
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        c.arc(x + Math.cos((k / 5) * 6.283) * 15, y + Math.sin((k / 5) * 6.283) * 15, 11, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(x, y, 7, 0, Math.PI * 2);
      c.fill();
    }
  });
}
/** Le sol de la place : une page de cahier (lignes bleues ; la marge rouge est une bande à part). */
export function texCahier(rx: number, ry: number): THREE.CanvasTexture {
  const base = texture("ph-cahier", 256, 256, (c) => {
    c.fillStyle = "#F0DFB6";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 4; j++) {
      c.fillStyle = j === 0 ? "#3F78DC" : "#7FA8EC";
      c.fillRect(0, j * 64, 256, j === 0 ? 11 : 7);
    }
    c.fillStyle = "#A9C2EE";
    for (const x of [0, 128]) c.fillRect(x, 0, 4, 256);
  });
  return repeter(base, rx, ry);
}
export function texDamier(a: string, b: string, rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture(`ph-damier|${a}|${b}`, 128, 128, (c) => {
    c.fillStyle = a;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = b;
    c.fillRect(0, 0, 64, 64);
    c.fillRect(64, 64, 64, 64);
  });
  return repeter(base, rx, ry);
}
/** L'herbe du champ : touffes, pas de motif visible. */
export function texChamp(rx: number, ry: number): THREE.CanvasTexture {
  const base = texture("ph-champ", 512, 512, (c) => {
    c.fillStyle = "#6CC04A";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = ["rgba(40,120,30,0.28)", "rgba(190,230,90,0.3)", "rgba(90,170,50,0.35)"][i % 3];
      c.fillRect(al(i) * 512, al(i + 2000) * 512, 4, 9 + al(i + 90) * 12);
    }
  });
  return repeter(base, rx, ry);
}
/** Eau (disque du trou, piscine) : bord transparent si `rond`. */
export function texEau(rond: boolean): THREE.CanvasTexture {
  return texture(`ph-eau|${rond}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    if (rond) {
      c.fillStyle = "#7A5230";
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        const r = 236 + 16 * (al(i % 40) - 0.5);
        c.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r);
      }
      c.fill();
      c.beginPath();
      c.arc(256, 256, 208, 0, Math.PI * 2);
      c.clip();
    }
    c.fillStyle = "#1E9BE0";
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "rgba(255,255,255,0.65)";
    c.lineWidth = 9;
    c.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const x = al(i + 5) * 460;
      const y = al(i + 55) * 500;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 24, y - 14, x + 48, y);
      c.quadraticCurveTo(x + 72, y + 14, x + 96, y);
      c.stroke();
    }
  });
}
export { ecrire, plein };
