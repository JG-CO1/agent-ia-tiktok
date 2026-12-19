/**
 * « Le dernier de la file » (humour, lot 30 C) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque, aucune
 * police externe) : VISAGES très expressifs (Bernard aux gros sourcils, l'homme au ticket doré et sa moustache en guidon, la boulangère,
 * l'agente aux grosses lunettes, l'infirmière, la directrice à lunettes dorées, le bébé sans dents, les figurants), le TICKET DORÉ (étoile,
 * ruban), le ticket gris « N° 9000 », les enseignes, les écrans « N° APPELÉ », le panneau « GUICHET HUMAIN — PRIORITÉ ABSOLUE », le
 * panneau « SORTIE DE TICKETVILLE », les sols et matières. Tout texte est MESURÉ (≤ 86 % de la largeur de sa plaque).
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
export type SpecVisage = { qui: Role | "bebe"; peau: string; face: Face; ouv: number; cils?: boolean };
type Deco = { moustache?: "guidon" | "fine"; lunettes?: string; petites?: boolean; grosses?: boolean; cils?: boolean; sourcil?: string; joues?: boolean; grosse?: boolean; rides?: boolean; levres?: string; nezRond?: string; bebe?: boolean };
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "bernard":
      return { sourcil: "#3A220E", grosse: true, joues: true, nezRond: "#E89A7A" };
    case "dore":
      return { moustache: "guidon", sourcil: "#1A1210" };
    case "boulangere":
      return { cils: true, sourcil: "#B89040", joues: true, levres: "#E0406A" };
    case "agente":
      return { cils: true, lunettes: "#141414", grosses: true, sourcil: "#141414", levres: "#C8202A" };
    case "infirmiere":
      return { cils: true, sourcil: "#5A3418", joues: true, levres: "#E8607A" };
    case "directrice":
      return { cils: true, lunettes: "#C89A2A", petites: true, sourcil: "#D8D8DE", rides: true, joues: true, levres: "#8A1A3A" };
    case "bebe":
      return { joues: true, sourcil: "#C8A070", bebe: true };
    default:
      return { cils: s.cils, sourcil: "#2A1E16", levres: s.cils ? "#D0506A" : undefined };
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
  // ---- sourcils (TRÈS expressifs)
  c.fillStyle = D.sourcil ?? "#1E1712";
  const ys = (ye === "grand" || ye === "points" ? 58 : 70) - (D.grosse ? 4 : 0);
  const ep = D.grosse ? 2.0 : 1.1;
  const lg = D.grosse ? 78 : 60;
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
  if (D.nezRond) {
    c.fillStyle = D.nezRond;
    c.beginPath();
    c.arc(128, 150, 17, 0, Math.PI * 2);
    c.fill();
  } else {
    c.fillStyle = "rgba(90,40,20,0.2)";
    plein(c, 114, 138, 28, 22, 11);
  }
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
  } else if (f.bouche === "gencives") {
    // le bébé rit : grande bouche ouverte, AUCUNE dent (gencives roses)
    c.fillStyle = "#6A1A2A";
    plein(c, 128 - 56, yb - 34, 112, 70, 32);
    c.fillStyle = "#F07A8A";
    plein(c, 128 - 48, yb - 34, 96, 16, 8);
    plein(c, 128 - 30, yb + 12, 60, 22, 10);
    c.strokeStyle = ENCRE;
    c.lineWidth = 7;
    trait(c, 128 - 56, yb - 34, 112, 70, 32);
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
  if (D.moustache === "guidon") {
    // moustache en GUIDON (pointes recourbées vers le haut)
    c.fillStyle = "#1A1210";
    c.strokeStyle = "#1A1210";
    const yM = 170;
    c.beginPath();
    c.moveTo(128, yM - 4);
    c.quadraticCurveTo(96, yM - 16, 66, yM + 2);
    c.quadraticCurveTo(92, yM + 16, 128, yM + 8);
    c.quadraticCurveTo(164, yM + 16, 190, yM + 2);
    c.quadraticCurveTo(160, yM - 16, 128, yM - 4);
    c.closePath();
    c.fill();
    c.lineWidth = 9;
    for (const sg of [-1, 1]) {
      c.beginPath();
      c.moveTo(128 + sg * 60, yM + 2);
      c.quadraticCurveTo(128 + sg * 96, yM + 6, 128 + sg * 98, yM - 26);
      c.stroke();
      c.beginPath();
      c.arc(128 + sg * 92, yM - 28, 7, 0, Math.PI * 2);
      c.stroke();
    }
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
    c.lineWidth = D.petites ? 6 : D.grosses ? 12 : 7;
    c.fillStyle = "rgba(200,230,255,0.14)";
    for (const x of X) {
      c.beginPath();
      if (D.grosses) rr(c, x - 44, yO - 34, 88, 76, 30);
      else if (D.petites) rr(c, x - 28, yO - 6, 56, 34, 8);
      else c.arc(x, yO + 4, 38, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    const dl = D.grosses ? 44 : D.petites ? 28 : 38;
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
  const cle = `fl-vis|${s.qui}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}|${s.cils ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ================================================================== Tickets
/** LE TICKET DORÉ (paysage, largeur/hauteur = RATIO_TD) : fond or dégradé, étoile, « TICKET DORÉ », ruban rouge, bord dentelé. */
export const RATIO_TD = 1.8;
export function texTicketDore(gros = false): THREE.CanvasTexture {
  const W = 512;
  const H = Math.round(W / RATIO_TD);
  return texture(`fl-tdore|${gros ? 1 : 0}`, W, H, (c) => {
    c.clearRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#FFF3A0");
    g.addColorStop(0.35, "#FFD21A");
    g.addColorStop(0.65, "#F2A90E");
    g.addColorStop(1, "#FFE46A");
    c.fillStyle = g;
    plein(c, 6, 6, W - 12, H - 12, 26);
    c.strokeStyle = "#9A6400";
    c.lineWidth = 10;
    trait(c, 14, 14, W - 28, H - 28, 20);
    // encoches (ticket)
    c.fillStyle = "rgba(0,0,0,0)";
    c.globalCompositeOperation = "destination-out";
    for (const y of [H / 2]) for (const x of [0, W]) {
      c.beginPath();
      c.arc(x, y, 26, 0, Math.PI * 2);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
    // étoile
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = "#B87A00";
    c.lineWidth = 6;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 22 : 52;
      c.lineTo(92 + Math.cos(a) * r, H / 2 + Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.stroke();
    ecrire(c, "TICKET", 300, H * 0.33, W * 0.5, 74, "#6A3A00", 900);
    ecrire(c, "DORÉ", 300, H * 0.63, W * 0.5, 84, "#B3122A", 900, ["#FFF6C8", 6]);
    if (gros) ecrire(c, "ÉDITION LIMITÉE", W / 2, H * 0.88, W * 0.7, 34, "#6A3A00", 900);
    // ruban rouge en diagonale (coin)
    c.fillStyle = "#D81E28";
    c.save();
    c.translate(W - 70, 40);
    c.rotate(0.6);
    c.fillRect(-70, -12, 140, 24);
    c.restore();
  });
}
/** Ticket gris du distributeur de la sortie : « N° 9000 ». hauteur/largeur. */
export const RATIO_T9 = 0.62;
export function texTicket9000(): THREE.CanvasTexture {
  return texture("fl-t9000", 256, 400, (c) => {
    c.fillStyle = "#EDEDE6";
    c.fillRect(0, 0, 256, 400);
    c.fillStyle = "#8A8A90";
    c.fillRect(0, 0, 256, 70);
    ecrire(c, "VOTRE NUMÉRO", 128, 36, 256 * 0.84, 34, "#FFFFFF");
    ecrire(c, "N°", 128, 130, 256 * 0.84, 70, "#17171C");
    ecrire(c, "9000", 128, 230, 256 * 0.86, 110, "#B3122A");
    ecrire(c, "MERCI DE PATIENTER", 128, 330, 256 * 0.84, 26, "#5A5A60");
    c.fillStyle = "rgba(0,0,0,0.35)";
    for (let x = 6; x < 256; x += 18) c.fillRect(x, 384, 10, 4);
  });
}
/** Étoile de scintillement (additive, transparente). */
export function texEtoile(): THREE.CanvasTexture {
  return texture("fl-etoile", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 60);
    g.addColorStop(0, "rgba(255,255,230,1)");
    g.addColorStop(0.25, "rgba(255,230,120,0.6)");
    g.addColorStop(1, "rgba(255,200,40,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(255,255,240,0.95)";
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 ? 9 : 62;
      c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
  });
}
/** « Z » du sommeil de l'escargot. */
export function texZ(): THREE.CanvasTexture {
  return texture("fl-z", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    ecrire(c, "Z", 64, 68, 110, 120, "#FFFFFF", 900, ["#2A4A9A", 14]);
  });
}

/** Coquille de l'escargot : spirale brune sur fond orange (vue de côté). */
export function texSpirale(): THREE.CanvasTexture {
  return texture("fl-spirale", 256, 256, (c) => {
    c.fillStyle = "#E8902E";
    plein(c, 0, 0, 256, 256, 40);
    c.strokeStyle = "#7A3A0E";
    c.lineWidth = 16;
    c.lineCap = "round";
    c.beginPath();
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * Math.PI * 6;
      const r = 8 + (i / 200) * 100;
      const x = 128 + Math.cos(a) * r;
      const y = 128 + Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
    c.strokeStyle = "#5A2A08";
    c.lineWidth = 10;
    c.strokeRect(5, 5, 246, 246);
  });
}

// ================================================================== Panneaux, enseignes, écrans
export const RATIO_ENS = 4.2;
export function texEnseigne(texte: string, fond: string, encre: string, bord: string, ratio = RATIO_ENS): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / ratio);
  return texture(`fl-ens|${texte}|${fond}|${ratio}`, W, H, (c) => {
    c.fillStyle = fond;
    plein(c, 0, 0, W, H, 30);
    c.strokeStyle = bord;
    c.lineWidth = 14;
    trait(c, 14, 14, W - 28, H - 28, 22);
    ecrire(c, texte, W / 2, H / 2 + 6, W * 0.84, H * 0.62, encre, 900, ["rgba(0,0,0,0.35)", 10]);
  });
}
/** Panneau à deux lignes (titre + sous-titre). */
export function texPanneau2(l1: string, l2: string, fond: string, c1: string, c2: string, bord: string, ratio = 2.4): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / ratio);
  return texture(`fl-p2|${l1}|${l2}|${fond}|${ratio}`, W, H, (c) => {
    c.fillStyle = fond;
    plein(c, 0, 0, W, H, 34);
    c.strokeStyle = bord;
    c.lineWidth = 20;
    trait(c, 16, 16, W - 32, H - 32, 26);
    ecrire(c, l1, W / 2, H * 0.36, W * 0.84, H * 0.36, c1);
    ecrire(c, l2, W / 2, H * 0.72, W * 0.84, H * 0.26, c2);
  });
}
/** LE PANNEAU LUMINEUX du guichet humain : « GUICHET HUMAIN — » / « PRIORITÉ ABSOLUE » (lettres jaunes, bord ampoules). */
export const RATIO_GH = 2.6;
export function texGuichetHumain(): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / RATIO_GH);
  return texture("fl-gh", W, H, (c) => {
    c.fillStyle = "#1A1E4A";
    plein(c, 0, 0, W, H, 30);
    c.fillStyle = "#FFE14A";
    for (let i = 0; i < 26; i++) {
      const x = 28 + (i * (W - 56)) / 25;
      for (const y of [22, H - 22]) {
        c.beginPath();
        c.arc(x, y, 9, 0, Math.PI * 2);
        c.fill();
      }
    }
    for (let j = 1; j < 9; j++) {
      const y = 22 + (j * (H - 44)) / 9;
      for (const x of [22, W - 22]) {
        c.beginPath();
        c.arc(x, y, 9, 0, Math.PI * 2);
        c.fill();
      }
    }
    ecrire(c, "GUICHET HUMAIN —", W / 2, H * 0.36, W * 0.84, H * 0.3, "#FFE14A", 900, ["#B86A00", 8]);
    ecrire(c, "PRIORITÉ ABSOLUE", W / 2, H * 0.7, W * 0.84, H * 0.3, "#FFFFFF", 900, ["#D81E28", 10]);
  });
}
/** Écran « N° APPELÉ » (fond noir, chiffres rouges lumineux). */
export const RATIO_NUM = 1.6;
export function texEcranNum(num: string): THREE.CanvasTexture {
  const W = 512;
  const H = Math.round(W / RATIO_NUM);
  return texture(`fl-num|${num}`, W, H, (c) => {
    c.fillStyle = "#101014";
    plein(c, 0, 0, W, H, 22);
    c.fillStyle = "#2A2A30";
    c.fillRect(0, 0, W, H * 0.3);
    ecrire(c, "N° APPELÉ", W / 2, H * 0.16, W * 0.84, H * 0.2, "#FFFFFF");
    ecrire(c, num, W / 2, H * 0.66, W * 0.84, H * 0.5, "#FF3A2A", 900, ["#5A0A0A", 6]);
  });
}
/** Distributeur : petit écran « PRENEZ UN TICKET ». */
export function texEcranDistrib(dore: boolean): THREE.CanvasTexture {
  return texture(`fl-distrib|${dore ? 1 : 0}`, 512, 256, (c) => {
    c.fillStyle = dore ? "#2A1A00" : "#101418";
    plein(c, 0, 0, 512, 256, 20);
    ecrire(c, "PRENEZ", 256, 80, 512 * 0.8, 80, dore ? "#FFD21A" : "#7ADFFF");
    ecrire(c, "UN TICKET", 256, 176, 512 * 0.8, 80, dore ? "#FFD21A" : "#7ADFFF");
  });
}
export function texCadran(): THREE.CanvasTexture {
  return texture("fl-cadran", 256, 256, (c) => {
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
  });
}
/** Drapeau inventé de Ticketville : bleu, ticket doré au centre. */
export function texDrapeau(): THREE.CanvasTexture {
  return texture("fl-drapeau", 256, 170, (c) => {
    c.fillStyle = "#2A4FB0";
    c.fillRect(0, 0, 256, 170);
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 256, 22);
    c.fillRect(0, 148, 256, 22);
    c.fillStyle = "#FFD21A";
    plein(c, 78, 55, 100, 60, 10);
    c.fillStyle = "#B3122A";
    c.beginPath();
    c.arc(128, 85, 14, 0, Math.PI * 2);
    c.fill();
  });
}
/** Croix verte de l'hôpital (lumineuse). */
export function texCroix(): THREE.CanvasTexture {
  return texture("fl-croix", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "#18C850";
    plein(c, 88, 20, 80, 216, 12);
    plein(c, 20, 88, 216, 80, 12);
  });
}
/** Vitrine de la boulangerie : baguettes et croissants. */
export function texVitrine(): THREE.CanvasTexture {
  return texture("fl-vitrine", 512, 300, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 300);
    g.addColorStop(0, "#D8F0F8");
    g.addColorStop(1, "#8AB8D0");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 300);
    c.fillStyle = "#9A6A3A";
    c.fillRect(0, 200, 512, 100);
    for (let i = 0; i < 12; i++) {
      const x = 24 + i * 40;
      c.save();
      c.translate(x, 140);
      c.rotate(-0.35 + al(i) * 0.25);
      c.fillStyle = "#D89A48";
      plein(c, -10, -70, 20, 140, 10);
      c.fillStyle = "#F2D49A";
      for (let k = 0; k < 4; k++) c.fillRect(-5, -52 + k * 32, 10, 6);
      c.restore();
    }
    for (let i = 0; i < 7; i++) {
      const x = 40 + i * 68;
      c.fillStyle = "#E8A84A";
      c.beginPath();
      c.ellipse(x, 240, 28, 16, 0, Math.PI, 0);
      c.fill();
    }
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.moveTo(60, 0);
    c.lineTo(130, 0);
    c.lineTo(40, 300);
    c.lineTo(-30, 300);
    c.fill();
  });
}

// ================================================================== Sols et matières
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);
export function texPaves(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("fl-paves", 256, 256, (c) => {
    c.fillStyle = "#8A8078";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const x = i * 32 + (j % 2) * 16;
        const v = al(i * 9 + j * 31);
        c.fillStyle = `hsl(${30 + 10 * v}, ${14 + 8 * v}%, ${64 + 10 * v}%)`;
        plein(c, (x % 256) + 2, j * 32 + 2, 28, 28, 6);
        if (x + 32 > 256) plein(c, x - 256 + 2, j * 32 + 2, 28, 28, 6);
      }
  });
  return repeter(t, q(rx), q(ry));
}
/** Chaussée (asphalte clair, pointillés blancs au centre). */
export function texRoute(rx = 1): THREE.CanvasTexture {
  const t = texture("fl-route", 256, 256, (c) => {
    c.fillStyle = "#6E7078";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) {
      c.fillStyle = `rgba(${al(i) > 0.5 ? "255,255,255" : "0,0,0"},0.06)`;
      c.fillRect(al(i * 3) * 256, al(i * 7) * 256, 3, 3);
    }
    c.fillStyle = "#F4F0E0";
    c.fillRect(0, 122, 120, 12);
  });
  return repeter(t, q(rx), 1);
}
/** Damier de marbre (mairie). */
export function texDamier(rx = 1, ry = 1): THREE.CanvasTexture {
  const t = texture("fl-damier", 256, 256, (c) => {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 2; i++) {
        c.fillStyle = (i + j) % 2 ? "#2A2A34" : "#F2EEE4";
        c.fillRect(i * 128, j * 128, 128, 128);
      }
    c.strokeStyle = "rgba(150,150,160,0.35)";
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(al(i) * 256, 0);
      c.quadraticCurveTo(al(i + 3) * 256, 128, al(i + 6) * 256, 256);
      c.stroke();
    }
  });
  return repeter(t, q(rx), q(ry));
}
/** Lino de l'hôpital (bleu clair moucheté) ; carrelage gris-bleu (centre administratif). */
export function texLino(rx = 1, ry = 1, gris = false): THREE.CanvasTexture {
  const t = texture(`fl-lino|${gris ? 1 : 0}`, 256, 256, (c) => {
    c.fillStyle = gris ? "#A8B4C4" : "#BFE2E8";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 300; i++) {
      c.fillStyle = `rgba(${gris ? "60,70,90" : "40,110,130"},${0.08 + 0.1 * al(i)})`;
      c.fillRect(al(i * 3) * 256, al(i * 7) * 256, 4, 4);
    }
    c.strokeStyle = gris ? "rgba(70,80,100,0.45)" : "rgba(255,255,255,0.6)";
    c.lineWidth = 3;
    c.strokeRect(1.5, 1.5, 253, 253);
  });
  return repeter(t, q(rx), q(ry));
}
/** Voile de mariée (tulle blanc semi-transparent, petits motifs de dentelle). */
export function texVoile(): THREE.CanvasTexture {
  return texture("fl-voile", 128, 256, (c) => {
    c.fillStyle = "rgba(255,255,255,0.78)";
    c.fillRect(0, 0, 128, 256);
    c.strokeStyle = "rgba(220,220,235,0.9)";
    c.lineWidth = 3;
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(16 + i * 32 + (j % 2) * 16, 14 + j * 28, 9, 0, Math.PI * 2);
        c.stroke();
      }
  });
}
