/**
 * « Le permis de s'asseoir » (humour, lot 31 C) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque, aucune
 * police externe) : VISAGES très expressifs (Lucien aux longs sourcils et à la moustache fine, l'inspectrice aux lunettes rectangulaires
 * et au rouge à lèvres, les mamies, le passant moustachu, les figurants), la CARTE ROSE du permis (petite chaise dessinée), la MARQUE
 * rouge du tampon « NON CONFORME », l'étoile d'impact, les panneaux « INTERDIT DE S'ASSEOIR SANS PERMIS » (chaise barrée), l'enseigne
 * « PRÉFECTURE DE L'ASSISE », le « GUICHET 3 », le chronomètre géant, la plaque « 11 ANS DEBOUT », la contravention, la chemise
 * hawaïenne, les sols. Tout texte est MESURÉ (≤ 86 % de la largeur de sa plaque).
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
export type SpecVisage = { qui: Role; peau: string; face: Face; ouv: number; cils?: boolean; moustache?: boolean; lunettes?: boolean; n?: number };
type Deco = { moustache?: "fine" | "brosse"; lunettes?: string; rect?: boolean; rondes?: boolean; cils?: boolean; sourcil?: string; longs?: boolean; joues?: boolean; rides?: boolean; levres?: string; nez?: string };
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "lucien":
      return { moustache: "fine", sourcil: "#3A220E", longs: true, nez: "#E8A07A" };
    case "inspectrice":
      return { cils: true, lunettes: "#141414", rect: true, sourcil: "#141414", levres: "#D8102A" };
    case "mamie":
      return { cils: true, sourcil: "#E8E8EE", rides: true, joues: true, lunettes: s.n === 1 ? "#C89A2A" : undefined, rondes: true, levres: "#C8406A" };
    case "passant":
      return { moustache: "brosse", sourcil: "#2A1A10", joues: true, nez: "#E09A80" };
    default:
      return { cils: s.cils, sourcil: "#2A1E16", levres: s.cils ? "#D0506A" : undefined, moustache: s.moustache ? "brosse" : undefined, lunettes: s.lunettes ? "#2A2A30" : undefined, rondes: true };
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
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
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
function dessinerVisage(c: Ctx, s: SpecVisage) {
  const f = s.face;
  const D = deco(s);
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [80, 176];
  const yO = 116;
  const [dx, dy] = f.regard ?? [0, 0];
  const ye = f.yeux;
  const dims: Record<string, [number, number, number]> = { normal: [50, 60, 20], grand: [66, 82, 15], rond: [62, 70, 28], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [70, 84, 8], exorbite: [84, 96, 10] };
  if (D.joues || f.rose) {
    c.fillStyle = f.rose ? "rgba(240,70,90,0.6)" : "rgba(240,90,110,0.45)";
    for (const x of X) {
      c.beginPath();
      c.ellipse(x + (x < 128 ? -14 : 14), 170, 30, 18, 0, 0, Math.PI * 2);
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
    c.beginPath();
    c.moveTo(96, 40);
    c.lineTo(160, 40);
    c.stroke();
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
    const Xe = ye === "exorbite" ? [74, 182] : X;
    Xe.forEach((x) => oeil(c, x, yO + bas, w, h, pup, dx, dy, ye === "exorbite"));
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
  // ---- sourcils (TRÈS expressifs ; ceux de Lucien sont LONGS et épais)
  c.fillStyle = D.sourcil ?? "#1E1712";
  const ys = (ye === "grand" || ye === "points" || ye === "exorbite" ? 58 : 70) - (D.longs ? 4 : 0);
  const ep = D.longs ? 1.7 : 1.1;
  const lg = D.longs ? 88 : 60;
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
      sourcil(c, X[0], ys - 22, -0.2, lg, 15 * ep);
      sourcil(c, X[1], ys - 22, 0.2, lg, 15 * ep);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 22, -0.32, lg, 15 * ep);
      sourcil(c, X[1], ys + 8, 0.1, lg, 15 * ep);
      break;
    case "fronces":
      sourcil(c, X[0], ys + 8, 0.22, lg + 2, 16 * ep);
      sourcil(c, X[1], ys + 8, -0.22, lg + 2, 16 * ep);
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
  if (D.nez) {
    c.fillStyle = D.nez;
    plein(c, 112, 132, 32, 36, 14);
  } else {
    c.fillStyle = "rgba(90,40,20,0.2)";
    plein(c, 114, 140, 28, 22, 11);
  }
  // ---- bouche
  const yb = 206;
  c.fillStyle = ENCRE;
  c.strokeStyle = ENCRE;
  const ouv = s.ouv;
  if (f.bouche === "beant" || ouv >= 3) {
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
    // « Aaah… » : petite bouche ronde, détendue, un peu de travers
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
  // ---- moustaches
  if (D.moustache === "fine") {
    // moustache FINE de Lucien (deux traits fins qui remontent)
    c.strokeStyle = "#3A220E";
    c.lineWidth = 7;
    for (const sg of [-1, 1]) {
      c.beginPath();
      c.moveTo(128 + sg * 6, 176);
      c.quadraticCurveTo(128 + sg * 40, 170, 128 + sg * 62, 160);
      c.stroke();
    }
  } else if (D.moustache === "brosse") {
    c.fillStyle = "#2A1A10";
    plein(c, 84, 166, 88, 22, 10);
  }
  // ---- lunettes
  if (D.lunettes) {
    c.strokeStyle = D.lunettes;
    c.lineWidth = D.rect ? 10 : 7;
    c.fillStyle = "rgba(200,230,255,0.14)";
    for (const x of X) {
      c.beginPath();
      if (D.rect) rr(c, x - 42, yO - 22, 84, 50, 6);
      else c.arc(x, yO + 4, 36, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    const dl = D.rect ? 42 : 36;
    c.moveTo(X[0] + dl, yO + 2);
    c.lineTo(X[1] - dl, yO + 2);
    c.stroke();
  }
  if (f.sueur) {
    c.fillStyle = "#9FDCFF";
    plein(c, 216, 56, 18, 38, 9);
    plein(c, 24, 80, 13, 28, 6);
    plein(c, 200, 150, 11, 22, 5);
  }
  if (f.veine) {
    c.strokeStyle = "#B3122A";
    c.lineWidth = 8;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(214 + a * 6, 34 + b * 18);
      c.quadraticCurveTo(214 + a * 7, 34 + b * 7, 214 + a * 18, 34 + b * 6);
      c.stroke();
    }
  }
}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `as-vis|${s.qui}|${s.n ?? ""}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}|${s.cils ? 1 : 0}${s.moustache ? 1 : 0}${s.lunettes ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ================================================================== La CARTE ROSE du permis (paysage)
export const RATIO_CARTE = 1.6;
/** Petite chaise dessinée (vue de profil) dans un carré de côté `t`, coin haut gauche (x, y). */
function chaiseDessin(c: Ctx, x: number, y: number, t: number, coul: string, ep = 0.09) {
  c.fillStyle = coul;
  const e = t * ep;
  plein(c, x + t * 0.18, y + t * 0.05, e, t * 0.62, e / 2); // dossier
  plein(c, x + t * 0.18, y + t * 0.55, t * 0.62, e, e / 2); // assise
  plein(c, x + t * 0.2, y + t * 0.55, e, t * 0.42, e / 2); // pied arrière
  plein(c, x + t * 0.72, y + t * 0.55, e, t * 0.42, e / 2); // pied avant
}
export function texCarte(): THREE.CanvasTexture {
  const W = 400;
  const H = Math.round(W / RATIO_CARTE);
  return texture("as-carte", W, H, (c) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#FF8AC0";
    plein(c, 4, 4, W - 8, H - 8, 26);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 8;
    trait(c, 12, 12, W - 24, H - 24, 20);
    c.fillStyle = "#E8307A";
    plein(c, 12, 12, W - 24, 58, 18);
    ecrire(c, "PERMIS DE S'ASSEOIR", W / 2, 42, W * 0.82, 36, "#FFFFFF");
    // photo (silhouette) et la petite chaise
    c.fillStyle = "#FFFFFF";
    plein(c, 30, 88, 96, 120, 12);
    c.fillStyle = "#C85A8A";
    c.beginPath();
    c.arc(78, 128, 22, 0, Math.PI * 2);
    c.fill();
    plein(c, 46, 156, 64, 44, 18);
    chaiseDessin(c, 230, 84, 130, "#FFFFFF", 0.11);
    c.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 2; i++) plein(c, 144, 100 + i * 28, 70, 10, 5);
  });
}

// ================================================================== La MARQUE du tampon (rouge, « NON CONFORME »)
export const RATIO_MARQUE = 2.2;
export function texMarque(): THREE.CanvasTexture {
  const W = 512;
  const H = Math.round(W / RATIO_MARQUE);
  return texture("as-marque", W, H, (c) => {
    c.clearRect(0, 0, W, H);
    c.strokeStyle = "#E0101E";
    c.lineWidth = 16;
    trait(c, 14, 14, W - 28, H - 28, 22);
    c.lineWidth = 5;
    trait(c, 34, 34, W - 68, H - 68, 14);
    ecrire(c, "NON", W / 2, H * 0.36, W * 0.5, 76, "#E0101E");
    ecrire(c, "CONFORME", W / 2, H * 0.68, W * 0.78, 76, "#E0101E");
    // encre irrégulière : quelques trous
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 70; i++) {
      c.beginPath();
      c.arc(al(i) * W, al(i + 50) * H, 1 + 4 * al(i + 9), 0, Math.PI * 2);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
  });
}
/** Étoile d'impact (comique) : éclat blanc et jaune bordé de rouge. */
export function texBoum(): THREE.CanvasTexture {
  return texture("as-boum", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const etoile = (r1: number, r2: number, n: number, coul: string) => {
      c.fillStyle = coul;
      c.beginPath();
      for (let i = 0; i < n * 2; i++) {
        const a = (i / (n * 2)) * Math.PI * 2 + 0.2;
        const r = i % 2 ? r2 : r1 * (0.85 + 0.15 * al(i));
        c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
      }
      c.closePath();
      c.fill();
    };
    etoile(126, 64, 11, "#E0101E");
    etoile(108, 54, 11, "#FFD21A");
    etoile(76, 38, 11, "#FFFFFF");
  });
}

// ================================================================== Panneaux, enseignes
export const RATIO_ENS = 4.2;
export function texEnseigne(texte: string, fond: string, encre: string, bord: string, ratio = RATIO_ENS): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / ratio);
  return texture(`as-ens|${texte}|${fond}|${encre}|${bord}|${ratio}`, W, H, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = bord;
    c.lineWidth = Math.max(8, H * 0.08);
    c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, W - c.lineWidth, H - c.lineWidth);
    ecrire(c, texte, W / 2, H / 2 + 4, W * 0.86, H * 0.62, encre);
  });
}
/** Panneau « INTERDIT DE S'ASSEOIR SANS PERMIS » : chaise barrée en haut, texte en bas (portrait, l/h = 0,78). */
export const RATIO_INTERDIT = 0.78;
export function texInterdit(): THREE.CanvasTexture {
  const W = 400;
  const H = Math.round(W / RATIO_INTERDIT);
  return texture("as-interdit", W, H, (c) => {
    c.fillStyle = "#FFFFFF";
    plein(c, 0, 0, W, H, 30);
    c.strokeStyle = "#1A2A6A";
    c.lineWidth = 10;
    trait(c, 8, 8, W - 16, H - 16, 24);
    // pictogramme : chaise barrée dans un cercle rouge
    const cx = W / 2;
    const cy = 170;
    chaiseDessin(c, cx - 85, cy - 95, 170, "#17171C", 0.12);
    c.strokeStyle = "#E0101E";
    c.lineWidth = 26;
    c.beginPath();
    c.arc(cx, cy, 118, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(cx - 84, cy - 84);
    c.lineTo(cx + 84, cy + 84);
    c.stroke();
    ecrire(c, "INTERDIT", cx, 342, W * 0.84, 58, "#E0101E");
    ecrire(c, "DE S'ASSEOIR", cx, 400, W * 0.84, 46, "#17171C");
    ecrire(c, "SANS PERMIS", cx, 452, W * 0.84, 46, "#17171C");
  });
}
/** Petit pictogramme rond « chaise barrée » (pour les murs). */
export function texPicto(): THREE.CanvasTexture {
  return texture("as-picto", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(128, 128, 122, 0, Math.PI * 2);
    c.fill();
    chaiseDessin(c, 58, 50, 140, "#17171C", 0.12);
    c.strokeStyle = "#E0101E";
    c.lineWidth = 22;
    c.beginPath();
    c.arc(128, 128, 108, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(52, 52);
    c.lineTo(204, 204);
    c.stroke();
  });
}
/** Plaque de poitrine « 11 ANS DEBOUT » (l/h = 2,4). */
export const RATIO_PLAQUE = 2.4;
export function texPlaque(): THREE.CanvasTexture {
  const W = 480;
  const H = Math.round(W / RATIO_PLAQUE);
  return texture("as-plaque", W, H, (c) => {
    c.fillStyle = "#F2C23A";
    plein(c, 0, 0, W, H, 18);
    c.strokeStyle = "#8A5A10";
    c.lineWidth = 8;
    trait(c, 6, 6, W - 12, H - 12, 14);
    c.fillStyle = "#17171C";
    plein(c, 22, 22, W - 44, H - 44, 10);
    ecrire(c, "11 ANS DEBOUT", W / 2, H / 2 + 3, W * 0.8, 70, "#FF3A2A");
  });
}
/** La contravention (bande de papier verticale, l/h = 0,36). */
export const RATIO_PV = 0.36;
export function texPV(): THREE.CanvasTexture {
  const W = 256;
  const H = Math.round(W / RATIO_PV);
  return texture("as-pv", W, H, (c) => {
    c.fillStyle = "#FFF9E8";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#E8307A";
    c.fillRect(0, 0, W, 86);
    ecrire(c, "AMENDE", W / 2, 46, W * 0.8, 50, "#FFFFFF");
    c.fillStyle = "#17171C";
    ecrire(c, "3 JOURS", W / 2, 136, W * 0.8, 44, "#17171C");
    ecrire(c, "DEBOUT", W / 2, 184, W * 0.8, 44, "#17171C");
    c.fillStyle = "rgba(30,30,40,0.35)";
    for (let i = 0; i < 9; i++) plein(c, 24, 240 + i * 40, W - 48 - 50 * al(i), 9, 4);
    c.strokeStyle = "rgba(30,30,40,0.5)";
    c.setLineDash([8, 8]);
    c.lineWidth = 3;
    for (let y = 100; y < H; y += 120) {
      c.beginPath();
      c.moveTo(0, y + 112);
      c.lineTo(W, y + 112);
      c.stroke();
    }
    c.setLineDash([]);
  });
}
/** Feuille de formulaire (pupitre du jury). */
export function texFeuille(): THREE.CanvasTexture {
  return texture("as-feuille", 256, 340, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 256, 340);
    ecrire(c, "ÉPREUVE N° 1", 128, 34, 210, 30, "#17171C");
    c.fillStyle = "rgba(30,30,40,0.35)";
    for (let i = 0; i < 9; i++) plein(c, 22, 70 + i * 28, 212 - 60 * al(i + 3), 8, 4);
    c.strokeStyle = "#17171C";
    c.lineWidth = 3;
    for (let i = 0; i < 3; i++) c.strokeRect(24, 280 + i * 0, 18, 18);
  });
}
/** Le chronomètre géant : cadran (graduations) ; l'aiguille et les chiffres sont à part. */
export function texCadran(): THREE.CanvasTexture {
  return texture("as-cadran", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = "#E6DFD2";
    c.beginPath();
    c.arc(256, 256, 250, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#17171C";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const long = i % 5 === 0;
      c.lineWidth = long ? 12 : 5;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * (long ? 196 : 214), 256 - Math.cos(a) * (long ? 196 : 214));
      c.lineTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236);
      c.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ecrire(c, String(i === 0 ? 60 : i * 5), 256 + Math.sin(a) * 160, 260 - Math.cos(a) * 160, 70, 40, "#17171C");
    }
  });
}
/** Affichage numérique du chronomètre (« 0:45 »), l/h = 2,6. */
export const RATIO_NUM = 2.6;
export function texNum(sec: number): THREE.CanvasTexture {
  const s = Math.max(0, Math.ceil(sec));
  const txt = `0:${String(s % 60 === 0 && s > 0 ? 60 : s % 60).padStart(2, "0")}`.replace("0:60", "1:00");
  const W = 416;
  const H = Math.round(W / RATIO_NUM);
  return texture(`as-num|${txt}`, W, H, (c) => {
    c.fillStyle = "#101418";
    plein(c, 0, 0, W, H, 18);
    ecrire(c, txt, W / 2, H / 2 + 4, W * 0.8, 120, s <= 10 ? "#FF3A2A" : "#3AFF7A", 800);
  });
}
/** Contour d'une chaise EN POINTILLÉS au sol (la chaise invisible), vu de dessus ; transparent. */
export function texPointilles(): THREE.CanvasTexture {
  return texture("as-pointilles", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 10;
    c.setLineDash([18, 14]);
    c.strokeRect(40, 70, 176, 150);
    c.strokeRect(40, 30, 176, 26);
    c.setLineDash([]);
    ecrire(c, "ICI", 128, 150, 120, 50, "#FFFFFF");
  });
}
/** Chemise HAWAÏENNE de Lucien : bleu, grosses fleurs blanches et jaunes, feuilles vertes. */
export function texChemise(): THREE.CanvasTexture {
  return texture("as-chemise", 256, 256, (c) => {
    c.fillStyle = "#1E6AD8";
    c.fillRect(0, 0, 256, 256);
    const fleur = (x: number, y: number, r: number, coul: string) => {
      c.fillStyle = coul;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        c.beginPath();
        c.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.32, a, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#FFB020";
      c.beginPath();
      c.arc(x, y, r * 0.25, 0, Math.PI * 2);
      c.fill();
    };
    c.fillStyle = "#2FB55A";
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.ellipse(al(i) * 256, al(i + 20) * 256, 26, 9, al(i + 40) * 3, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 7; i++) fleur(al(i + 3) * 230 + 13, al(i + 13) * 230 + 13, 26 + 10 * al(i + 7), i % 3 === 0 ? "#FFE14A" : "#FFFFFF");
  });
}
/** Survêtement (bande blanche verticale) : couleur fluo. */
export function texSurv(coul: string): THREE.CanvasTexture {
  return texture(`as-surv|${coul}`, 64, 64, (c) => {
    c.fillStyle = coul;
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "#FFFFFF";
    c.fillRect(4, 0, 8, 64);
    c.fillRect(52, 0, 8, 64);
  });
}

// ================================================================== Sols et matières
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);
export function texPaves(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("as-paves", 256, 256, (c) => {
    c.fillStyle = "#E8D8B8";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const v = al(i * 13 + j * 7);
        c.fillStyle = v > 0.66 ? "#F2E4C6" : v > 0.33 ? "#E2CCA4" : "#D8C098";
        plein(c, i * 32 + 2 + (j % 2) * 16, j * 32 + 2, 28, 28, 5);
      }
  });
  return repeter(base, q(rx), q(ry));
}
export function texDamier(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("as-damier", 256, 256, (c) => {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = (i + j) % 2 ? "#EFE8EA" : "#EE8DB4";
        c.fillRect(i * 64, j * 64, 64, 64);
      }
  });
  return repeter(base, q(rx), q(ry));
}
export function texSable(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("as-sable", 256, 256, (c) => {
    c.fillStyle = "#F4DCA0";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = al(i) > 0.5 ? "rgba(255,240,200,0.7)" : "rgba(200,160,90,0.35)";
      c.fillRect(al(i + 1) * 256, al(i + 2) * 256, 3, 3);
    }
  });
  return repeter(base, q(rx), q(ry));
}
export function texMer(rx = 1, ry = 1): THREE.CanvasTexture {
  const base = texture("as-mer", 256, 256, (c) => {
    c.fillStyle = "#1AA8E0";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(255,255,255,0.55)";
    c.lineWidth = 5;
    for (let j = 0; j < 8; j++) {
      c.beginPath();
      for (let x = 0; x <= 256; x += 8) c.lineTo(x, j * 32 + 12 + 5 * Math.sin((x / 256) * Math.PI * 4 + j));
      c.stroke();
    }
  });
  return repeter(base, q(rx), q(ry));
}
/** Rayures verticales (cabines de plage, auvent). */
export function texRayures(coul: string, n = 6): THREE.CanvasTexture {
  return texture(`as-ray|${coul}|${n}`, 256, 256, (c) => {
    for (let i = 0; i < n; i++) {
      c.fillStyle = i % 2 ? "#FFFFFF" : coul;
      c.fillRect((i * 256) / n, 0, 256 / n + 1, 256);
    }
  });
}
