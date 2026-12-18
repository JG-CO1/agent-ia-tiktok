/**
 * « La police des poignées de main » (humour, lot 29 C) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque,
 * aucune police externe) : VISAGES très expressifs (l'inspecteur Bertrand à lunettes carrées et fine moustache, Lola aux taches de
 * rousseur, le boulanger aux joues roses, le sportif, mamie à lunettes, le voisin, le maire à petites lunettes, le poissonnier à grosse
 * moustache, les figurants), l'ÉCRAN de l'appareil (PRÊT, NON CONFORME, MODE : POIGNÉE DE PIED avec une icône de pied dessinée,
 * CONFORME, CONTRAVENTION), les TICKETS d'amende et la CONTRAVENTION de l'inspecteur, l'insigne COMMANDANTE, le panneau « SALUVILLE —
 * POIGNÉES DE MAIN SOUS CONTRÔLE », les enseignes inventées, la plaque de la statue, le drapeau inventé de la ville, les sols et matières.
 * Tout texte est MESURÉ (≤ 86 % de la largeur de sa plaque).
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
// ================================================================== Visages
const ENCRE = "#17171C";
export type SpecVisage = { qui: Role; peau: string; face: Face; ouv: number; cils?: boolean };
type Deco = { moustache?: "grosse" | "fine"; lunettes?: string; petites?: boolean; carrees?: boolean; cils?: boolean; sourcil?: string; joues?: boolean; grosse?: boolean; rides?: boolean; rousseur?: boolean; barbe?: string };
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "inspecteur":
      return { moustache: "fine", lunettes: "#1E1A18", carrees: true, sourcil: "#2A1A10", grosse: true };
    case "collegue":
      return { cils: true, sourcil: "#B8461E", rousseur: true };
    case "boulanger":
      return { sourcil: "#5A3418", joues: true, grosse: true };
    case "sportif":
      return { sourcil: "#3A2416", grosse: true };
    case "mamie":
      return { cils: true, lunettes: "#C04A8A", sourcil: "#D8D8DE", joues: true, rides: true };
    case "voisin":
      return { sourcil: "#4A3020", barbe: "#5A3A22" };
    case "maire":
      return { lunettes: "#B8902A", petites: true, sourcil: "#9A9AA2", joues: true, grosse: true };
    case "poissonnier":
      return { moustache: "grosse", sourcil: "#7A4A22", joues: true, grosse: true };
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
  if (D.rousseur) {
    c.fillStyle = "rgba(170,80,30,0.55)";
    for (const [x, y] of [[50, 158], [64, 170], [42, 176], [78, 162], [206, 158], [192, 170], [214, 176], [178, 162]]) {
      c.beginPath();
      c.arc(x, y, 4.5, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (D.barbe) {
    c.fillStyle = D.barbe;
    c.beginPath();
    c.moveTo(0, 150);
    c.quadraticCurveTo(30, 250, 128, 256);
    c.quadraticCurveTo(226, 250, 256, 150);
    c.lineTo(256, 256);
    c.lineTo(0, 256);
    c.closePath();
    c.fill();
    c.fillStyle = s.peau;
    plein(c, 82, 178, 92, 54, 26);
  }
  if (f.joue) {
    // trace rouge de la gifle au poisson (côté droit de l'image)
    c.fillStyle = "rgba(220,40,50,0.6)";
    c.beginPath();
    c.ellipse(196, 170, 40, 24, -0.4, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "rgba(160,20,30,0.7)";
    c.lineWidth = 4;
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(170 + i * 10, 160 + i * 4);
      c.lineTo(222 + i * 10, 176 + i * 4);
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
  // ---- sourcils (TRÈS expressifs)
  c.fillStyle = D.sourcil ?? "#1E1712";
  const ys = (ye === "grand" || ye === "points" ? 58 : 70) - (D.grosse ? 4 : 0);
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
      if (D.carrees) rr(c, x - 40, yO - 26, 80, 60, 8);
      else if (D.petites) rr(c, x - 28, yO - 6, 56, 34, 8);
      else c.arc(x, yO + 4, 38, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    const dl = D.carrees ? 40 : D.petites ? 28 : 38;
    c.moveTo(X[0] + dl, yO + 4);
    c.lineTo(X[1] - dl, yO + 4);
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
  const cle = `pg-vis|${s.qui}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}${f.joue ? 1 : 0}|${s.cils ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ================================================================== Appareil
/** Écran de l'appareil jaune (rapport largeur/hauteur). */
export const RATIO_ECRAN = 1.45;
export type ModeEcran = "pret" | "non" | "pied" | "conforme" | "contravention" | "eteint";
function main(c: Ctx, x: number, y: number, h: number, col: string) {
  // main ouverte stylisée (paume + 4 doigts + pouce)
  c.fillStyle = col;
  plein(c, x - h * 0.28, y - h * 0.1, h * 0.56, h * 0.5, h * 0.12);
  for (let i = 0; i < 4; i++) plein(c, x - h * 0.27 + i * h * 0.14, y - h * 0.48, h * 0.11, h * 0.44, h * 0.05);
  c.save();
  c.translate(x + h * 0.3, y + h * 0.06);
  c.rotate(-0.7);
  plein(c, -h * 0.05, -h * 0.26, h * 0.11, h * 0.3, h * 0.05);
  c.restore();
}
function pied(c: Ctx, x: number, y: number, h: number, col: string) {
  // pied nu vu de dessus : plante + 5 orteils
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y + h * 0.08, h * 0.2, h * 0.36, 0.08, 0, Math.PI * 2);
  c.fill();
  const o: Array<[number, number, number]> = [[-0.16, -0.36, 0.09], [-0.04, -0.42, 0.075], [0.07, -0.41, 0.065], [0.16, -0.37, 0.055], [0.23, -0.31, 0.05]];
  for (const [dx, dy, r] of o) {
    c.beginPath();
    c.arc(x + dx * h, y + dy * h, r * h, 0, Math.PI * 2);
    c.fill();
  }
}
export function texEcranApp(mode: ModeEcran): THREE.CanvasTexture {
  const W = 512;
  const H = Math.round(W / RATIO_ECRAN);
  return texture(`pg-ecran|${mode}`, W, H, (c) => {
    const fonds: Record<ModeEcran, string> = { pret: "#0E3A22", non: "#D81E28", pied: "#1A2A6A", conforme: "#16A04A", contravention: "#F07A12", eteint: "#141A1C" };
    c.fillStyle = fonds[mode];
    c.fillRect(0, 0, W, H);
    // lignes de balayage discrètes
    c.fillStyle = "rgba(255,255,255,0.05)";
    for (let y = 0; y < H; y += 8) c.fillRect(0, y, W, 3);
    const cx = W / 2;
    if (mode === "pret") {
      main(c, cx, H * 0.38, H * 0.5, "#7CF2A6");
      ecrire(c, "PRÊT", cx, H * 0.82, W * 0.7, H * 0.24, "#7CF2A6");
    } else if (mode === "non") {
      ecrire(c, "NON", cx, H * 0.3, W * 0.8, H * 0.32, "#FFFFFF", 900, ["#7A0008", 12]);
      ecrire(c, "CONFORME", cx, H * 0.66, W * 0.86, H * 0.3, "#FFFFFF", 900, ["#7A0008", 12]);
    } else if (mode === "pied") {
      ecrire(c, "MODE :", cx, H * 0.14, W * 0.5, H * 0.16, "#FFE14A");
      pied(c, cx, H * 0.48, H * 0.44, "#FFD2A8");
      ecrire(c, "POIGNÉE DE PIED", cx, H * 0.86, W * 0.86, H * 0.17, "#FFFFFF");
    } else if (mode === "conforme") {
      ecrire(c, "CONFORME", cx, H * 0.36, W * 0.84, H * 0.28, "#FFFFFF", 900, ["#0A5A26", 10]);
      c.strokeStyle = "#FFFFFF";
      c.lineWidth = 26;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(cx - 60, H * 0.72);
      c.lineTo(cx - 14, H * 0.84);
      c.lineTo(cx + 70, H * 0.6);
      c.stroke();
    } else if (mode === "contravention") {
      ecrire(c, "CONTRAVENTION", cx, H * 0.5, W * 0.86, H * 0.24, "#FFFFFF", 900, ["#7A3000", 10]);
    }
    // cadre intérieur
    c.strokeStyle = "rgba(0,0,0,0.5)";
    c.lineWidth = 14;
    c.strokeRect(7, 7, W - 14, H - 14);
  });
}
/** Ticket d'amende (papier blanc, bandeau rouge) : hauteur/largeur = 1.9. */
export const RATIO_TICKET = 1 / 1.9;
export function texTicket(): THREE.CanvasTexture {
  return texture("pg-ticket", 256, 486, (c) => {
    c.fillStyle = "#FFFDF6";
    c.fillRect(0, 0, 256, 486);
    c.fillStyle = "#D81E28";
    c.fillRect(0, 0, 256, 110);
    ecrire(c, "AMENDE", 128, 58, 256 * 0.84, 70, "#FFFFFF");
    ecrire(c, "POIGNÉE", 128, 178, 256 * 0.84, 54, "#17171C");
    ecrire(c, "NON", 128, 238, 256 * 0.84, 54, "#D81E28");
    ecrire(c, "CONFORME", 128, 298, 256 * 0.84, 54, "#D81E28");
    // code-barres et pointillés
    c.fillStyle = "#17171C";
    for (let i = 0; i < 26; i++) c.fillRect(30 + i * 7.4, 360, al(i) > 0.5 ? 4 : 2, 60);
    c.fillStyle = "rgba(0,0,0,0.35)";
    for (let x = 6; x < 256; x += 18) c.fillRect(x, 452, 10, 4);
  });
}
/** Ruban de tickets (bande répétée) : texte « NON CONFORME » le long de la bande. */
export function texRuban(): THREE.CanvasTexture {
  return texture("pg-ruban", 512, 96, (c) => {
    c.fillStyle = "#FFFDF6";
    c.fillRect(0, 0, 512, 96);
    c.fillStyle = "#D81E28";
    c.fillRect(0, 0, 512, 12);
    c.fillRect(0, 84, 512, 12);
    ecrire(c, "NON CONFORME", 256, 49, 512 * 0.8, 56, "#D81E28");
  });
}
/** Contravention de l'inspecteur (jaune-orangé, collée sur son front). hauteur/largeur = 0.62 */
export const RATIO_CONTRA = 1.6;
export function texContravention(): THREE.CanvasTexture {
  return texture("pg-contra", 512, 320, (c) => {
    c.fillStyle = "#FFE36A";
    c.fillRect(0, 0, 512, 320);
    c.fillStyle = "#F07A12";
    c.fillRect(0, 0, 512, 96);
    ecrire(c, "CONTRAVENTION :", 256, 50, 512 * 0.84, 62, "#FFFFFF", 900, ["#7A3000", 8]);
    ecrire(c, "L'INSPECTEUR", 256, 160, 512 * 0.84, 76, "#17171C");
    ecrire(c, "ABUS DE CONTRÔLE", 256, 256, 512 * 0.8, 50, "#B3122A");
  });
}
/** Insigne doré « COMMANDANTE » (étoile + bandeau). */
export function texInsigne(): THREE.CanvasTexture {
  return texture("pg-insigne", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "#F4C430";
    c.strokeStyle = "#8A5A00";
    c.lineWidth = 8;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 54 : 118;
      c.lineTo(128 + Math.cos(a) * r, 120 + Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#FFF4B8";
    c.beginPath();
    c.arc(128, 120, 34, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#1A3A8A";
    plein(c, 10, 186, 236, 56, 14);
    ecrire(c, "COMMANDANTE", 128, 215, 236 * 0.86, 40, "#FFFFFF");
  });
}

// ================================================================== Place
export const RATIO_PANNEAU = 2.37;
export function texPanneau(): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO_PANNEAU);
  return texture("pg-panneau", W, H, (c) => {
    c.fillStyle = "#FFFFFF";
    plein(c, 0, 0, W, H, 34);
    c.strokeStyle = "#1A3A8A";
    c.lineWidth = 22;
    trait(c, 16, 16, W - 32, H - 32, 26);
    ecrire(c, "SALUVILLE", W * 0.58, H * 0.3, W * 0.62, H * 0.28, "#1A3A8A");
    ecrire(c, "POIGNÉES DE MAIN", W * 0.58, H * 0.58, W * 0.64, H * 0.17, "#D81E28");
    ecrire(c, "SOUS CONTRÔLE", W * 0.58, H * 0.78, W * 0.64, H * 0.17, "#D81E28");
    // pictogramme : deux mains serrées dans un cercle
    c.strokeStyle = "#D81E28";
    c.lineWidth = 18;
    c.beginPath();
    c.arc(W * 0.17, H * 0.5, H * 0.3, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#F2B98A";
    plein(c, W * 0.17 - 96, H * 0.5 - 22, 104, 44, 20);
    c.fillStyle = "#C98B5E";
    plein(c, W * 0.17 - 8, H * 0.5 - 22, 104, 44, 20);
    c.fillStyle = "#1A3A8A";
    plein(c, W * 0.17 - 130, H * 0.5 - 26, 40, 52, 8);
    plein(c, W * 0.17 + 90, H * 0.5 - 26, 40, 52, 8);
  });
}
export const RATIO_ENS = 4.2;
export function texEnseigne(texte: string, fond: string, encre: string, bord: string): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO_ENS);
  return texture(`pg-ens|${texte}|${fond}`, W, H, (c) => {
    c.fillStyle = fond;
    plein(c, 0, 0, W, H, 30);
    c.strokeStyle = bord;
    c.lineWidth = 14;
    trait(c, 14, 14, W - 28, H - 28, 22);
    ecrire(c, texte, W / 2, H / 2 + 6, W * 0.84, H * 0.62, encre, 900, ["rgba(0,0,0,0.35)", 10]);
  });
}
export const RATIO_PLAQUE = 3.2;
export function texPlaqueStatue(): THREE.CanvasTexture {
  return texture("pg-plaque", 512, 160, (c) => {
    c.fillStyle = "#B8862A";
    plein(c, 0, 0, 512, 160, 18);
    c.strokeStyle = "#6A4A10";
    c.lineWidth = 8;
    trait(c, 10, 10, 492, 140, 12);
    ecrire(c, "À LA POIGNÉE", 256, 56, 512 * 0.84, 54, "#3A2A08");
    ecrire(c, "DE MAIN", 256, 112, 512 * 0.84, 54, "#3A2A08");
  });
}
export function texCadran(): THREE.CanvasTexture {
  return texture("pg-cadran", 256, 256, (c) => {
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
/** Drapeau inventé de Saluville : bandes vert / blanc, main ouverte jaune. */
export function texDrapeau(): THREE.CanvasTexture {
  return texture("pg-drapeau", 256, 170, (c) => {
    c.fillStyle = "#1E9A6A";
    c.fillRect(0, 0, 256, 170);
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 56, 256, 58);
    main(c, 128, 92, 64, "#F4C430");
  });
}
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);
export function texPaves(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("pg-paves", 256, 256, (c) => {
    c.fillStyle = "#857A70";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const x = i * 32 + (j % 2) * 16;
        const v = al(i * 9 + j * 31);
        c.fillStyle = `hsl(${26 + 10 * v}, ${16 + 8 * v}%, ${62 + 10 * v}%)`;
        plein(c, (x % 256) + 2, j * 32 + 2, 28, 28, 6);
        if (x + 32 > 256) plein(c, x - 256 + 2, j * 32 + 2, 28, 28, 6);
      }
  });
  return repeter(t, q(rx), q(ry));
}
/** Rosace claire au centre de la place (dalles en cercle). */
export function texRosace(): THREE.CanvasTexture {
  return texture("pg-rosace", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    for (let k = 4; k >= 1; k--) {
      c.fillStyle = k % 2 ? "#E8DCC6" : "#C9B89A";
      c.beginPath();
      c.arc(256, 256, k * 62, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = "rgba(90,70,50,0.35)";
    c.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * 62, 256 + Math.sin(a) * 62);
      c.lineTo(256 + Math.cos(a) * 248, 256 + Math.sin(a) * 248);
      c.stroke();
    }
  });
}
export function texCarreaux(): THREE.CanvasTexture {
  return texture("pg-carreaux", 128, 128, (c) => {
    c.fillStyle = "#F04A7A";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < 4; i++) {
      c.fillRect(i * 32 + 10, 0, 12, 128);
      c.fillRect(0, i * 32 + 10, 128, 12);
    }
  });
}
export function texFumee(): THREE.CanvasTexture {
  return texture("pg-fumee", 128, 128, (c) => {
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
/** Vitrine ; `quoi` : "pain" (baguettes et croissants), "poisson", "fleurs", "autre". */
export function texVitrine(quoi: string, teinte: string): THREE.CanvasTexture {
  return texture(`pg-vitrine|${quoi}|${teinte}`, 256, 200, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 200);
    g.addColorStop(0, "#CBEAF4");
    g.addColorStop(1, "#7AA4C0");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 200);
    c.fillStyle = "rgba(70,50,40,0.5)";
    c.fillRect(0, 128, 256, 72);
    for (let i = 0; i < 6; i++) {
      const x = 22 + i * 40;
      c.fillStyle = meler(teinte, "#FFFFFF", al(i) * 0.3);
      if (quoi === "pain") {
        c.save();
        c.translate(x, 92);
        c.rotate(-0.5 + al(i) * 0.3);
        plein(c, -8, -46, 16, 92, 8);
        c.restore();
      } else if (quoi === "poisson") {
        c.beginPath();
        c.ellipse(x, 110 - (i % 2) * 34, 18, 9, 0, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.moveTo(x + 14, 110 - (i % 2) * 34);
        c.lineTo(x + 28, 100 - (i % 2) * 34);
        c.lineTo(x + 28, 120 - (i % 2) * 34);
        c.fill();
      } else if (quoi === "fleurs") {
        c.beginPath();
        c.arc(x, 96 - al(i) * 20, 14, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#3A8A3A";
        c.fillRect(x - 2, 104 - al(i) * 20, 4, 30);
      } else plein(c, x - 12, 96 - al(i + 4) * 30, 24, 40 + al(i + 4) * 30, 6);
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
/** Eau de fontaine (bleu-vert, reflets). */
export function texEau(): THREE.CanvasTexture {
  return texture("pg-eau", 256, 256, (c) => {
    c.fillStyle = "#3FA8C8";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(255,255,255,0.45)";
    c.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.arc(al(i) * 256, al(i + 5) * 256, 16 + al(i + 2) * 40, 0.3, 2.2);
      c.stroke();
    }
  });
}
