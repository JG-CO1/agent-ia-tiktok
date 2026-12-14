/**
 * « Il faut un PERMIS POUR PARLER dans cette ville » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucun
 * insigne réel, aucune police externe) : visages très expressifs (moustache noire et sourcils du policier, lunettes du collègue, maquillage
 * blanc du mime, taches de rousseur de l'enfant ; yeux qui louchent sur une contravention), CONTRAVENTIONS jaune-orangé (montant + motif),
 * enseignes de la RUE DE LA PAROLE, panneaux inventés, carnet à souches, document « PERMIS DE PARLER : SUPPRIMÉ », affiche de la loi.
 * Tout texte est en français et MESURÉ (jamais plus large que sa plaque).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { texCiel, texHalo, texReflet, texVitre } from "../autoecole/toile";
import type { Face, Role } from "./histoire";

export { texture, texCiel, texHalo, texReflet, texVitre };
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
type Deco = { moustache?: string; lunettes?: string; cils?: boolean; sourcil?: string; joues?: boolean; grosse?: boolean; rousseur?: boolean; mime?: boolean };
const DECO_V: Deco[] = [
  { cils: true, sourcil: "#5A3A22" },
  { moustache: "#3A2A1E" },
  { cils: true, lunettes: "#2A5AA8", sourcil: "#C8C8C8" },
  {},
  { cils: true, sourcil: "#8A4A22" },
  { moustache: "#D8D8D8", lunettes: "#6A4A2A", sourcil: "#D8D8D8" },
  { cils: true },
  { sourcil: "#E2B33C" },
];
function deco(s: SpecVisage): Deco {
  switch (s.qui) {
    case "policier":
      return { moustache: "#121216", sourcil: "#121216", grosse: true };
    case "collegue":
      return { lunettes: "#1E2A3A", sourcil: "#5A3A22" };
    case "passant":
      return { sourcil: "#2A1A10" };
    case "mamie":
      return { cils: true, lunettes: "#8A5A9A", sourcil: "#CFCFD4", joues: true };
    case "boulanger":
      return { moustache: "#6A4426", sourcil: "#6A4426", joues: true };
    case "enfant":
      return { sourcil: "#8A4A1E", rousseur: true, joues: true };
    case "mime":
      return { sourcil: ENCRE, mime: true, cils: true };
    default:
      return DECO_V[(s.v ?? 0) % DECO_V.length];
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
  c.fillStyle = D.mime ? "#F7F7F4" : s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [80, 176];
  const yO = 118;
  const [dx, dy] = f.regard ?? [0, 0];
  const ye = f.yeux;
  const dims: Record<string, [number, number, number]> = { normal: [48, 58, 20], grand: [62, 78, 15], rond: [60, 68, 28], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [64, 76, 8], louche: [62, 74, 17] };
  if (D.joues || f.rose) {
    c.fillStyle = "rgba(240,110,130,0.42)";
    for (const x of X) {
      c.beginPath();
      c.ellipse(x + (x < 128 ? -14 : 14), 176, 30, 18, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (D.rousseur) {
    c.fillStyle = "rgba(170,90,40,0.55)";
    for (const [x, y] of [[48, 160], [62, 170], [40, 176], [70, 156], [208, 160], [194, 170], [216, 176], [186, 156]] as Array<[number, number]>) {
      c.beginPath();
      c.arc(x, y, 4, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (D.mime) {
    // maquillage du mime : losanges noirs sous les yeux, larme dessinée
    c.fillStyle = ENCRE;
    for (const x of X) {
      c.beginPath();
      c.moveTo(x, yO - 46);
      c.lineTo(x + 12, yO);
      c.lineTo(x, yO + 50);
      c.lineTo(x - 12, yO);
      c.closePath();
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
      // « louche » : les deux pupilles se rejoignent vers le haut (vers la contravention collée sur le front)
      if (ye === "louche") oeil(c, x, yO, w, h, pup, i === 0 ? 0.85 : -0.85, -0.85);
      else oeil(c, x, yO + bas, w, h, pup, dx, dy);
    });
    if (ye === "mifermes") {
      c.fillStyle = D.mime ? "#F7F7F4" : s.peau;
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
  // ---- sourcils
  c.fillStyle = D.sourcil ?? "#1E1712";
  const ys = (ye === "grand" || ye === "points" || ye === "louche" ? 66 : 76) - (D.grosse ? 4 : 0);
  const ep = D.grosse ? 1.7 : 1.1;
  const lg = D.grosse ? 72 : 60;
  switch (f.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.5, lg + 4, 18 * ep);
      sourcil(c, X[1] - 2, ys + 12, -0.5, lg + 4, 18 * ep);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.42, lg - 2, 15 * ep);
      sourcil(c, X[1], ys, 0.42, lg - 2, 15 * ep);
      break;
    case "haut":
      sourcil(c, X[0], ys - 16, -0.14, lg, 15 * ep);
      sourcil(c, X[1], ys - 16, 0.14, lg, 15 * ep);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 18, -0.3, lg, 15 * ep);
      sourcil(c, X[1], ys + 8, 0.1, lg, 15 * ep);
      break;
    case "fronces":
      sourcil(c, X[0], ys + 8, 0.18, lg + 2, 16 * ep);
      sourcil(c, X[1], ys + 8, -0.18, lg + 2, 16 * ep);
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
  c.fillStyle = D.mime ? "rgba(60,60,70,0.15)" : "rgba(90,40,20,0.2)";
  plein(c, 114, 144, 28, 22, 11);
  // ---- bouche
  const yb = 206;
  c.fillStyle = ENCRE;
  c.strokeStyle = ENCRE;
  const ouv = s.ouv;
  const levres = D.mime ? "#D21A2A" : ENCRE;
  if (f.bouche === "beant" || ouv >= 3) {
    c.fillStyle = "#3A0C12";
    plein(c, 128 - 62, yb - 40, 124, 88, 28);
    c.strokeStyle = levres;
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
    c.strokeStyle = levres;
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
    c.strokeStyle = levres;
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
        plein(c, 128 - 20, yb - 18, 40, 48, 18);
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
  // ---- moustaches (celle du policier : grosse, noire, en guidon)
  if (D.moustache) {
    c.fillStyle = D.moustache;
    const yM = 176;
    const g = D.grosse ? 1.25 : 1;
    c.beginPath();
    c.moveTo(128, yM - 8 * g);
    c.quadraticCurveTo(84, yM - 26 * g, 40, yM + 2);
    c.quadraticCurveTo(30, yM + 16, 44, yM + 14);
    c.quadraticCurveTo(80, yM + 22 * g, 128, yM + 8);
    c.quadraticCurveTo(176, yM + 22 * g, 212, yM + 14);
    c.quadraticCurveTo(226, yM + 16, 216, yM + 2);
    c.quadraticCurveTo(172, yM - 26 * g, 128, yM - 8 * g);
    c.closePath();
    c.fill();
  }
  // ---- lunettes
  if (D.lunettes) {
    c.strokeStyle = D.lunettes;
    c.lineWidth = s.qui === "collegue" ? 10 : 8;
    c.fillStyle = "rgba(200,230,255,0.16)";
    for (const x of X) {
      c.beginPath();
      if (s.qui === "collegue") rr(c, x - 42, yO - 30, 84, 62, 14);
      else c.arc(x, yO + 2, 40, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(X[0] + 42, yO - 4);
    c.lineTo(X[1] - 42, yO - 4);
    c.stroke();
  }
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
      c.moveTo(214 + a * 6, 40 + b * 18);
      c.quadraticCurveTo(214 + a * 7, 40 + b * 7, 214 + a * 18, 40 + b * 6);
      c.stroke();
    }
  }
}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `pp-vis|${s.qui}|${s.v ?? ""}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${f.larmes ? 1 : 0}${f.rose ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Contraventions
/** Proportions d'une contravention (largeur / hauteur). */
export const TICKET_RATIO = 512 / 360;
/**
 * Contravention jaune-orangé : bandeau « CONTRAVENTION », montant en très gros (ou « VERBALISÉ »), motif sur une ou deux lignes, souche
 * perforée à gauche. Tous les textes sont mesurés (≤ 84 % de la largeur utile).
 */
export function texTicket(montant: string, motif: string): THREE.CanvasTexture {
  const W = 512;
  const H = 360;
  return texture(`pp-ticket|${montant}|${motif}`, W, H, (c) => {
    c.fillStyle = "#FFC93C";
    c.fillRect(0, 0, W, H);
    // souche perforée
    c.fillStyle = "#F2A81E";
    c.fillRect(0, 0, 44, H);
    c.fillStyle = "#FFE7A0";
    for (let y = 10; y < H; y += 24) {
      c.beginPath();
      c.arc(44, y, 5, 0, Math.PI * 2);
      c.fill();
    }
    // bandeau
    c.fillStyle = "#1A1F3A";
    c.fillRect(44, 0, W - 44, 62);
    ecrire(c, "CONTRAVENTION", 44 + (W - 44) / 2, 33, (W - 44) * 0.84, 44, "#FFFFFF", 900);
    // montant
    ecrire(c, montant, 44 + (W - 44) / 2, 150, (W - 44) * 0.86, 128, "#C8101E", 900);
    // motif (une ou deux lignes)
    const mots = motif.split(" ");
    const lignes: string[] = [];
    if (motif.length <= 14 || mots.length < 2) lignes.push(motif);
    else {
      let best = 1;
      let ecart = 1e9;
      for (let i = 1; i < mots.length; i++) {
        const a = mots.slice(0, i).join(" ").length;
        const b = mots.slice(i).join(" ").length;
        if (Math.abs(a - b) < ecart) {
          ecart = Math.abs(a - b);
          best = i;
        }
      }
      lignes.push(mots.slice(0, best).join(" "), mots.slice(best).join(" "));
    }
    const larg = (W - 44) * 0.84;
    let t = 54;
    for (const l of lignes) t = Math.min(t, ajuste(c, l, larg, 54));
    c.fillStyle = "#1A1F3A";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${t}px ${POLICE}`;
    const y0 = lignes.length === 1 ? 278 : 252;
    lignes.forEach((l, i) => c.fillText(l, 44 + (W - 44) / 2, y0 + i * t * 1.08));
    c.strokeStyle = "rgba(26,31,58,0.35)";
    c.lineWidth = 4;
    c.strokeRect(50, 66, W - 56, H - 72);
  });
}
/** Papier jaune vierge (tempête, papiers au sol). */
export function texPapier(): THREE.CanvasTexture {
  return texture("pp-papier", 128, 90, (c) => {
    c.fillStyle = "#FFC93C";
    c.fillRect(0, 0, 128, 90);
    c.fillStyle = "#1A1F3A";
    c.fillRect(12, 0, 116, 16);
    c.fillStyle = "#C8101E";
    c.fillRect(36, 34, 64, 18);
    c.fillStyle = "rgba(26,31,58,0.6)";
    c.fillRect(28, 62, 80, 8);
  });
}

// ------------------------------------------------------------------ Enseignes, panneaux
/** Enseigne (fond, encre, cadre ; sous-titre facultatif). */
export function texEnseigne(nom: string, fond: string, encre: string, l = 1024, h = 220, sous?: string): THREE.CanvasTexture {
  return texture(`pp-ens|${nom}|${fond}|${encre}|${l}|${h}|${sous ?? ""}`, l, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, l, h);
    c.strokeStyle = encre;
    c.lineWidth = Math.max(6, h * 0.05);
    trait(c, h * 0.07, h * 0.07, l - h * 0.14, h - h * 0.14, h * 0.1);
    if (sous) {
      ecrire(c, nom, l / 2, h * 0.4, l * 0.84, h * 0.46, encre);
      ecrire(c, sous, l / 2, h * 0.76, l * 0.7, h * 0.2, encre, 700);
    } else ecrire(c, nom, l / 2, h / 2 + 4, l * 0.84, h * 0.62, encre);
  });
}
/** Panneau inventé à deux lignes (fond, bord, encre) : « PERMIS DE PARLER / OBLIGATOIRE », « ZONE DE PAROLE / CONTRÔLÉE ». */
export function texPanneau(l1: string, l2: string, fond: string, bord: string, encre: string, rouge = "#D7262E"): THREE.CanvasTexture {
  const W = 1024;
  const H = 560;
  return texture(`pp-pan|${l1}|${l2}|${fond}|${bord}|${encre}`, W, H, (c) => {
    c.fillStyle = bord;
    plein(c, 0, 0, W, H, 60);
    c.fillStyle = fond;
    plein(c, 26, 26, W - 52, H - 52, 44);
    // bouche barrée (pictogramme inventé)
    const cx = 150;
    const cy = H / 2;
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(cx, cy, 104, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = rouge;
    c.lineWidth = 22;
    c.stroke();
    c.fillStyle = "#3A0C12";
    plein(c, cx - 46, cy - 18, 92, 46, 20);
    c.fillStyle = "#FFFFFF";
    c.fillRect(cx - 36, cy - 14, 72, 12);
    c.strokeStyle = rouge;
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(cx - 72, cy - 72);
    c.lineTo(cx + 72, cy + 72);
    c.stroke();
    const x0 = 290;
    const lw = W - x0 - 60;
    ecrire(c, l1, x0 + lw / 2, H * 0.36, lw * 0.95, 120, encre);
    ecrire(c, l2, x0 + lw / 2, H * 0.68, lw * 0.95, 130, rouge);
  });
}
/** Plaque de rue « RUE DE LA PAROLE » (bleue, filet blanc). */
export function texPlaqueRue(): THREE.CanvasTexture {
  return texture("pp-plaque-rue", 768, 256, (c) => {
    c.fillStyle = "#1F3F9A";
    plein(c, 0, 0, 768, 256, 30);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 12;
    trait(c, 16, 16, 736, 224, 22);
    ecrire(c, "RUE DE LA", 384, 84, 600, 64, "#FFFFFF", 800);
    ecrire(c, "PAROLE", 384, 166, 620, 104, "#FFFFFF", 900);
  });
}
/** Ardoise du café (menu inventé). */
export function texArdoise(): THREE.CanvasTexture {
  return texture("pp-ardoise", 400, 560, (c) => {
    c.fillStyle = "#6A4426";
    c.fillRect(0, 0, 400, 560);
    c.fillStyle = "#24302A";
    c.fillRect(22, 22, 356, 516);
    ecrire(c, "MENU DU JOUR", 200, 80, 300, 44, "#FFFFFF", 800);
    ecrire(c, "Café", 200, 180, 280, 52, "#FFE7A0", 700);
    ecrire(c, "Croissant", 200, 260, 280, 52, "#FFE7A0", 700);
    ecrire(c, "Tartine", 200, 340, 280, 52, "#FFE7A0", 700);
    ecrire(c, "(parler : avec permis)", 200, 460, 320, 30, "#F4A0A0", 700);
  });
}
/** Couverture du carnet à souches (rouge, « CONTRAVENTIONS »). */
export function texCarnet(): THREE.CanvasTexture {
  return texture("pp-carnet", 256, 360, (c) => {
    c.fillStyle = "#C8101E";
    c.fillRect(0, 0, 256, 360);
    c.fillStyle = "#8A0A14";
    c.fillRect(0, 0, 256, 40);
    c.save();
    c.translate(128, 190);
    c.rotate(-Math.PI / 2);
    ecrire(c, "CONTRAVENTIONS", 0, 0, 280, 60, "#FFE7A0", 900);
    c.restore();
  });
}
/** Le document officiel du collègue : « PERMIS DE PARLER », lignes de texte, et (si `k` > 0) le gros tampon rouge « SUPPRIMÉ ». */
export function texDocument(k: number): THREE.CanvasTexture {
  const q = Math.round(k * 6) / 6;
  return texture(`pp-doc|${q.toFixed(3)}`, 600, 800, (c) => {
    c.fillStyle = "#FBFAF4";
    c.fillRect(0, 0, 600, 800);
    c.strokeStyle = "#1A1F3A";
    c.lineWidth = 8;
    c.strokeRect(20, 20, 560, 760);
    ecrire(c, "DÉCISION OFFICIELLE", 300, 80, 480, 40, "#1A1F3A", 800);
    ecrire(c, "PERMIS DE", 300, 180, 500, 96, "#1A1F3A", 900);
    ecrire(c, "PARLER", 300, 280, 500, 110, "#1A1F3A", 900);
    c.fillStyle = "rgba(26,31,58,0.35)";
    for (let i = 0; i < 7; i++) c.fillRect(70, 360 + i * 34, i === 6 ? 260 : 460, 12);
    if (q > 0) {
      c.save();
      c.translate(300, 620);
      c.rotate(-0.2);
      c.scale(0.7 + 0.3 * q + 0.4 * (1 - q), 0.7 + 0.3 * q + 0.4 * (1 - q));
      c.globalAlpha = Math.min(1, 0.4 + q);
      c.strokeStyle = "#D7101E";
      c.lineWidth = 16;
      trait(c, -250, -84, 500, 168, 20);
      ecrire(c, "SUPPRIMÉ", 0, 6, 430, 130, "#D7101E", 900);
      c.restore();
    }
  });
}
/** L'affiche de la loi (sur le panneau municipal) : portrait du policier souriant + « LOI DU PERMIS DE PARLER — PROPOSÉE PAR : LUI-MÊME — HIER ». */
export function texAffiche(): THREE.CanvasTexture {
  return texture("pp-affiche", 720, 960, (c) => {
    c.fillStyle = "#FFF6DC";
    c.fillRect(0, 0, 720, 960);
    c.fillStyle = "#1F3F9A";
    c.fillRect(0, 0, 720, 190);
    ecrire(c, "LOI DU PERMIS", 360, 70, 640, 84, "#FFFFFF", 900);
    ecrire(c, "DE PARLER", 360, 148, 640, 74, "#FFE7A0", 900);
    // portrait (le policier souriant, képi)
    c.save();
    c.translate(210, 228);
    c.fillStyle = "#8AB8E8";
    c.fillRect(-10, -10, 320, 340);
    c.strokeStyle = "#1A1F3A";
    c.lineWidth = 8;
    c.strokeRect(-10, -10, 320, 340);
    c.translate(22, 66);
    c.scale(1.0, 1.0);
    dessinerVisage(c, { qui: "policier", peau: "#E9B48E", face: { yeux: "joie", sourcils: "haut", bouche: "grand_sourire" }, ouv: 0 });
    // képi peint
    c.fillStyle = "#1A2A5A";
    c.fillRect(-14, -58, 284, 64);
    c.fillStyle = "#0E1530";
    c.fillRect(-24, 0, 304, 18);
    c.fillStyle = "#E2B33C";
    c.fillRect(-14, -14, 284, 10);
    c.restore();
    ecrire(c, "PROPOSÉE PAR :", 360, 630, 600, 52, "#1A1F3A", 800);
    ecrire(c, "LUI-MÊME", 360, 712, 600, 96, "#C8101E", 900);
    c.fillStyle = "#1A1F3A";
    c.fillRect(160, 778, 400, 6);
    ecrire(c, "HIER", 360, 860, 600, 110, "#1A1F3A", 900);
  });
}
/** Vitrine de la boulangerie (fond chaud, étagères de pains dessinées). */
export function texVitrinePain(): THREE.CanvasTexture {
  return texture("pp-vitrine-pain", 512, 320, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, "#FFE2B0");
    g.addColorStop(1, "#D89A5A");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 320);
    c.fillStyle = "#8A5A2A";
    for (const y of [120, 230]) c.fillRect(0, y, 512, 14);
    c.fillStyle = "#C8843A";
    for (let i = 0; i < 9; i++) plein(c, 20 + i * 54, 70, 44, 50, 22);
    for (let i = 0; i < 6; i++) plein(c, 30 + i * 80, 186, 66, 44, 22);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.moveTo(60, 320);
    c.lineTo(180, 0);
    c.lineTo(230, 0);
    c.lineTo(110, 320);
    c.closePath();
    c.fill();
  });
}
/** Petite plaque de poste de police (bleue, inventée, sans écusson). */
export function texPoste(): THREE.CanvasTexture {
  return texture("pp-poste", 1024, 300, (c) => {
    c.fillStyle = "#1F3F9A";
    c.fillRect(0, 0, 1024, 300);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 12;
    trait(c, 16, 16, 992, 268, 26);
    ecrire(c, "POLICE", 512, 100, 820, 120, "#FFFFFF", 900);
    ecrire(c, "DE LA PAROLE", 512, 210, 820, 84, "#FFE7A0", 900);
  });
}
/** Store rayé (bandes de deux couleurs). */
export function texStore(a: string, b: string): THREE.CanvasTexture {
  return texture(`pp-store|${a}|${b}`, 256, 128, (c) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? a : b;
      c.fillRect(i * 32, 0, 32, 128);
    }
    c.fillStyle = "rgba(0,0,0,0.12)";
    c.fillRect(0, 108, 256, 20);
  });
}
/** Pavés du trottoir. */
export function texPaves(): THREE.CanvasTexture {
  const t = texture("pp-paves", 256, 256, (c) => {
    c.fillStyle = "#CFC6B6";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#B2A894";
    c.lineWidth = 3;
    for (let j = 0; j < 8; j++) {
      const y = j * 32;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(256, y);
      c.stroke();
      for (let i = 0; i < 5; i++) {
        const x = i * 64 + (j % 2 ? 32 : 0);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y + 32);
        c.stroke();
      }
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}
