/**
 * « Bakoutoubo » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : visages (héros très expressif, Bakoutoubo au sourire
 * serein, squelette), badges, liste d'appel du tableau, étiquettes des rayons, ticket de caisse, plaque en laiton, portraits des maires, croix verte, affiche et
 * billet du cinéma, palettes du tableau des départs, ciels. Tout texte est mesuré pour tenir dans son cadre.
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import type { Face } from "./histoire";

export { texture };
type Ctx = CanvasRenderingContext2D;
export const NOM = "BAKOUTOUBO";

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
/** Texte centré, ajusté à la largeur. */
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, poids = 900) {
  ajuste(c, texte, largeur, max, poids);
  c.fillStyle = couleur;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(texte, cx, cy);
}
const meler = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
export const peauRouge = (peau: string, niveau: number) => (niveau <= 0 ? peau : meler(peau, "#E8392B", [0, 0.22, 0.45, 0.7][Math.min(3, Math.round(niveau))]));

// ------------------------------------------------------------------ Visages
const ENCRE = "#17171C";
export type SpecVisage = { type: "heros" | "bakou" | "squelette"; peau: string; face: Face; ouv: number; clin?: boolean; rondes?: boolean; noires?: number; moustache?: boolean; monocle?: boolean; favoris?: boolean; carrees?: boolean };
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
  c.arc(x + dx * (w / 2 - pup) * 0.8 - pup * 0.3, y + dy * (h / 2 - pup) * 0.8 - pup * 0.35, pup * 0.28, 0, Math.PI * 2);
  c.fill();
}
function dessinerVisage(c: Ctx, s: SpecVisage) {
  const f = s.face;
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [80, 176];
  if (s.type === "squelette") {
    c.fillStyle = "#1B1B22";
    for (const x of X) {
      c.beginPath();
      c.ellipse(x, 122, 32, 36, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.beginPath();
    c.moveTo(128, 150);
    c.lineTo(114, 176);
    c.lineTo(142, 176);
    c.closePath();
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = "#1B1B22";
    c.lineWidth = 6;
    plein(c, 62, 192, 132, 40, 10);
    trait(c, 62, 192, 132, 40, 10);
    c.lineWidth = 4;
    for (let i = 1; i < 6; i++) {
      c.beginPath();
      c.moveTo(62 + i * 22, 192);
      c.lineTo(62 + i * 22, 232);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(62, 212);
    c.lineTo(194, 212);
    c.stroke();
    return;
  }
  const yO = 124;
  const [dx, dy] = f.regard ?? [0, 0];
  const ye = s.clin && f.yeux !== "furie" && f.yeux !== "points" ? "ferme" : f.yeux;
  // ---- yeux
  const dims: Record<string, [number, number, number]> = { normal: [46, 56, 19], grand: [60, 76, 14], rond: [58, 66, 27], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [62, 74, 8], tic: [50, 56, 17] };
  if (ye === "ferme" || ye === "joie") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 11;
    for (const x of X) {
      c.beginPath();
      if (ye === "ferme") c.arc(x, yO - 6, 24, Math.PI * 0.12, Math.PI * 0.88);
      else c.arc(x, yO + 16, 24, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
    }
  } else {
    const [w, h, pup] = dims[ye] ?? dims.normal;
    const bas = ye === "plisse" || ye === "mifermes" || ye === "furie" ? 8 : 0;
    X.forEach((x, i) => {
      if (ye === "tic" && i === 1) {
        // œil qui tique : à moitié fermé, paupière crispée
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
  }
  // ---- sourcils
  c.fillStyle = s.type === "bakou" ? "#4A2E1E" : "#9A6A1E";
  const ys = ye === "grand" || ye === "points" ? 70 : 80;
  switch (f.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.5, 64, 18);
      sourcil(c, X[1] - 2, ys + 12, -0.5, 64, 18);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.4);
      sourcil(c, X[1], ys, 0.4);
      break;
    case "haut":
      sourcil(c, X[0], ys - 12, -0.12, 58);
      sourcil(c, X[1], ys - 12, 0.12, 58);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 14, -0.28, 58);
      sourcil(c, X[1], ys + 8, 0.1, 58);
      break;
    case "fronces":
      sourcil(c, X[0], ys + 8, 0.16, 62, 16);
      sourcil(c, X[1], ys + 8, -0.16, 62, 16);
      break;
    case "plat":
      sourcil(c, X[0], ys + 2, 0, 54, 13);
      sourcil(c, X[1], ys + 2, 0, 54, 13);
      break;
    case "doux":
      sourcil(c, X[0], ys - 2, -0.1, 46, 11);
      sourcil(c, X[1], ys - 2, 0.1, 46, 11);
      break;
    default:
      break;
  }
  // ---- joues roses du sourire serein
  if (s.type === "bakou") {
    c.fillStyle = "rgba(240,96,70,0.32)";
    c.beginPath();
    c.ellipse(40, 176, 20, 12, 0, 0, Math.PI * 2);
    c.ellipse(216, 176, 20, 12, 0, 0, Math.PI * 2);
    c.fill();
  }
  // ---- bouche
  const yb = 204;
  c.fillStyle = ENCRE;
  c.strokeStyle = ENCRE;
  const ouv = s.ouv;
  if (f.bouche === "beant" || ouv >= 3) {
    c.fillStyle = "#3A0C12";
    plein(c, 128 - 62, yb - 38, 124, 86, 26);
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    trait(c, 128 - 62, yb - 38, 124, 86, 26);
    c.fillStyle = "#FFFFFF";
    c.fillRect(128 - 50, yb - 34, 100, 16);
    c.fillStyle = "#E8566A";
    plein(c, 128 - 34, yb + 14, 68, 28, 12);
  } else if (ouv > 0) {
    const grand = ouv >= 2;
    const lar = f.bouche === "dents" ? (grand ? 108 : 86) : f.bouche === "o" ? (grand ? 52 : 40) : grand ? 80 : 60;
    const hau = f.bouche === "o" ? (grand ? 60 : 42) : grand ? 56 : 30;
    const top = yb - hau * 0.4;
    c.fillStyle = "#3A0C12";
    plein(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    c.lineWidth = 8;
    trait(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    if (f.bouche !== "o") {
      c.fillStyle = "#FFFFFF";
      c.fillRect(128 - lar / 2 + 8, top + 4, lar - 16, Math.max(9, hau * 0.26));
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
        c.arc(128, yb - 32, 44, Math.PI * 0.2, Math.PI * 0.8);
        c.stroke();
        break;
      case "grand_sourire":
        c.fillStyle = "#3A0C12";
        c.arc(128, yb - 30, 54, 0, Math.PI);
        c.closePath();
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.fillRect(78, yb - 32, 100, 15);
        c.lineWidth = 8;
        c.beginPath();
        c.arc(128, yb - 30, 54, 0, Math.PI);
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
        c.moveTo(78, yb + 4);
        for (let i = 0; i < 7; i++) c.lineTo(78 + (i + 1) * 17, yb + (i % 2 ? 4 : -8));
        c.stroke();
        break;
      case "pince":
        c.lineWidth = 9;
        c.moveTo(106, yb);
        c.lineTo(150, yb);
        c.stroke();
        break;
      case "o":
        c.fillStyle = "#3A0C12";
        plein(c, 128 - 18, yb - 16, 36, 44, 16);
        break;
      case "dents":
        c.fillStyle = "#FFFFFF";
        plein(c, 128 - 50, yb - 14, 100, 34, 8);
        c.lineWidth = 6;
        trait(c, 128 - 50, yb - 14, 100, 34, 8);
        c.lineWidth = 4;
        for (let i = 1; i < 6; i++) {
          c.beginPath();
          c.moveTo(128 - 50 + i * 16.6, yb - 14);
          c.lineTo(128 - 50 + i * 16.6, yb + 20);
          c.stroke();
        }
        break;
      default:
        c.moveTo(102, yb);
        c.lineTo(154, yb);
        c.stroke();
    }
  }
  // ---- extras
  if (f.sueur) {
    c.fillStyle = "#9FDCFF";
    plein(c, 212, 64, 16, 34, 8);
    plein(c, 30, 84, 12, 26, 6);
  }
  if (f.veine) {
    c.strokeStyle = "#B3122A";
    c.lineWidth = 8;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(218 + a * 6, 70 + b * 18);
      c.quadraticCurveTo(218 + a * 7, 70 + b * 7, 218 + a * 18, 70 + b * 6);
      c.stroke();
    }
  }
  // ---- accessoires peints
  if (s.rondes || s.carrees) {
    c.strokeStyle = "#20242E";
    c.lineWidth = 9;
    for (const x of X) {
      if (s.rondes) {
        c.beginPath();
        c.arc(x, yO + 2, 41, 0, Math.PI * 2);
        c.stroke();
      } else trait(c, x - 42, yO - 34, 84, 70, 10);
    }
    c.beginPath();
    c.moveTo(X[0] + 41, yO - 2);
    c.lineTo(X[1] - 41, yO - 2);
    c.moveTo(X[0] - 41, yO - 4);
    c.lineTo(4, yO - 12);
    c.moveTo(X[1] + 41, yO - 4);
    c.lineTo(252, yO - 12);
    c.stroke();
  }
  if (s.monocle) {
    c.strokeStyle = "#C9A227";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(X[1], yO + 2, 42, 0, Math.PI * 2);
    c.moveTo(X[1] + 30, yO + 32);
    c.quadraticCurveTo(250, 200, 236, 256);
    c.stroke();
  }
  if (s.noires !== undefined && s.noires > 0) {
    const y = yO - 34 + (1 - s.noires) * 110;
    c.fillStyle = "#0B0B10";
    plein(c, 26, y, 96, 66, 16);
    plein(c, 134, y, 96, 66, 16);
    c.fillRect(110, y + 10, 36, 12);
    c.fillRect(0, y + 8, 30, 10);
    c.fillRect(226, y + 8, 30, 10);
    c.strokeStyle = "rgba(255,255,255,0.5)";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(44, y + 16);
    c.lineTo(70, y + 16);
    c.moveTo(152, y + 16);
    c.lineTo(178, y + 16);
    c.stroke();
  }
  if (s.moustache || s.favoris) {
    c.fillStyle = s.type === "bakou" ? "#4A2E1E" : "#2A1B14";
    plein(c, 62, 160, 132, 24, 12);
    plein(c, 44, 170, 40, 22, 11);
    plein(c, 172, 170, 40, 22, 11);
    if (s.favoris) {
      c.fillRect(0, 96, 26, 130);
      c.fillRect(230, 96, 26, 130);
    }
  }
}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `bk-vis|${s.type}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}${s.clin ? 1 : 0}${s.rondes ? 1 : 0}${s.carrees ? 1 : 0}${s.monocle ? 1 : 0}${s.moustache ? 1 : 0}${s.favoris ? 1 : 0}|${s.noires === undefined ? "" : s.noires.toFixed(2)}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Badges, étiquettes, papiers
/** Badge blanc « BAKOUTOUBO » (1) ou badge doré « BAKOUTOUBO Iᵉʳ » (2). Rapport 2,2:1. */
export function texBadge(v: 1 | 2 = 1): THREE.CanvasTexture {
  return texture(`bk-badge|${v}`, 352, 160, (c) => {
    c.fillStyle = v === 2 ? "#F5C518" : "#C9CED6";
    plein(c, 0, 0, 352, 160, 26);
    c.fillStyle = "#FFFFFF";
    plein(c, 10, 10, 332, 140, 18);
    if (v === 1) {
      c.fillStyle = "#E8572A";
      plein(c, 10, 10, 332, 44, 18);
      c.fillRect(10, 34, 332, 20);
      ecrire(c, "BONJOUR, JE SUIS", 176, 33, 290, 24, "#FFFFFF", 800);
      ecrire(c, NOM, 176, 102, 300, 60, "#17171C");
    } else {
      ecrire(c, NOM, 176, 56, 300, 50, "#17171C");
      // « Iᵉʳ » : I capitale + « er » en exposant
      c.font = `900 62px ${POLICE}`;
      const wI = c.measureText("I").width;
      c.font = `900 34px ${POLICE}`;
      const wE = c.measureText("er").width;
      const x0 = 176 - (wI + wE + 4) / 2;
      c.fillStyle = "#6A2FB3";
      c.textAlign = "left";
      c.font = `900 62px ${POLICE}`;
      c.fillText("I", x0, 114);
      c.font = `900 34px ${POLICE}`;
      c.fillText("er", x0 + wI + 4, 100);
    }
  });
}
/** Tableau vert : la liste d'appel, 27 fois le même prénom. 1024 × 512. */
export function texTableau(): THREE.CanvasTexture {
  return texture("bk-tableau", 1024, 512, (c) => {
    c.fillStyle = "#2F6B4F";
    c.fillRect(0, 0, 1024, 512);
    const g = c.createRadialGradient(512, 256, 80, 512, 256, 640);
    g.addColorStop(0, "rgba(255,255,255,0.07)");
    g.addColorStop(1, "rgba(0,0,0,0.22)");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    ecrire(c, "APPEL — 27 ÉLÈVES", 512, 46, 700, 46, "#F4F1E6");
    c.strokeStyle = "rgba(244,241,230,0.8)";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(250, 78);
    c.lineTo(774, 78);
    c.stroke();
    for (let i = 0; i < 27; i++) {
      const col = i % 3;
      const lig = Math.floor(i / 3);
      const x = 60 + col * 320;
      const y = 112 + lig * 42;
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.font = `800 30px ${POLICE}`;
      c.fillStyle = "rgba(244,241,230,0.6)";
      c.fillText(`${i + 1}.`, x, y);
      c.fillStyle = "#F4F1E6";
      c.fillText(NOM, x + 52, y);
      c.strokeStyle = "#FFE066";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x + 262, y);
      c.lineTo(x + 272, y + 10);
      c.lineTo(x + 290, y - 12);
      c.stroke();
    }
  });
}
/** Bande d'étiquettes d'un rayon : la même étiquette, partout. 1024 × 96. */
export function texEtiquettes(): THREE.CanvasTexture {
  return texture("bk-etiquettes", 1024, 96, (c) => {
    c.fillStyle = "#DADFE3";
    c.fillRect(0, 0, 1024, 96);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "#FFFFFF";
      plein(c, 12 + i * 256, 10, 232, 76, 10);
      c.fillStyle = "#E8572A";
      plein(c, 12 + i * 256, 10, 232, 20, 10);
      ecrire(c, NOM, 128 + i * 256, 58, 208, 40, "#17171C");
    }
  });
}
/** Face d'un produit (paquet de pâtes compris) : « BAKOUTOUBO ». 256 × 320. */
export function texProduit(fond: string, titre = ""): THREE.CanvasTexture {
  return texture(`bk-produit|${fond}|${titre}`, 256, 320, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 320);
    c.fillStyle = "rgba(255,255,255,0.92)";
    plein(c, 16, 96, 224, 120, 14);
    if (titre) ecrire(c, titre, 128, 126, 196, 34, "#B3122A");
    ecrire(c, NOM, 128, titre ? 174 : 156, 200, 40, "#17171C");
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.fillRect(0, 262, 256, 16);
  });
}
/** Ticket de caisse. 512 × 640. */
export function texTicket(): THREE.CanvasTexture {
  return texture("bk-ticket", 512, 640, (c) => {
    c.fillStyle = "#FBFAF4";
    c.fillRect(0, 0, 512, 640);
    ecrire(c, "SUPERMARCHÉ", 256, 56, 420, 44, "#30323A", 800);
    c.fillStyle = "#30323A";
    for (let x = 40; x < 472; x += 22) c.fillRect(x, 100, 12, 4);
    c.textBaseline = "middle";
    c.font = `700 34px ${POLICE}`;
    c.textAlign = "left";
    c.fillText("PÂTES × 1", 44, 160);
    c.textAlign = "right";
    c.fillText("12,00 €", 468, 160);
    for (let x = 40; x < 472; x += 22) c.fillRect(x, 212, 12, 4);
    c.font = `900 58px ${POLICE}`;
    c.textAlign = "left";
    c.fillText("TOTAL", 44, 284);
    c.textAlign = "right";
    c.fillText("12,00 €", 468, 284);
    c.fillStyle = "#17171C";
    plein(c, 34, 356, 444, 190, 18);
    ecrire(c, "MERCI", 256, 410, 380, 70, "#FFFFFF");
    ecrire(c, NOM, 256, 490, 400, 74, "#FFD400");
    c.fillStyle = "#30323A";
    for (let i = 0; i < 34; i++) c.fillRect(60 + i * 11.6, 578, i % 3 ? 4 : 8, 40);
  });
}
/** Plaque en laiton (portrait) : trois générations gravées ; les `n` premières, déjà lues, sont plus sombres (encre fraîche). 768 × 1024. */
export function texPlaque(n: number): THREE.CanvasTexture {
  return texture(`bk-plaque|${n}`, 768, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 768, 1024);
    g.addColorStop(0, "#E9CB74");
    g.addColorStop(0.5, "#CDA748");
    g.addColorStop(1, "#B08C36");
    c.fillStyle = g;
    c.fillRect(0, 0, 768, 1024);
    for (let y = 0; y < 1024; y += 3) {
      c.fillStyle = `rgba(255,255,255,${0.03 + 0.05 * Math.abs((Math.sin(y * 12.9898) * 43758.5453) % 1)})`;
      c.fillRect(0, y, 768, 1);
    }
    c.strokeStyle = "#7A5E1E";
    c.lineWidth = 10;
    trait(c, 22, 22, 724, 980, 18);
    for (const [x, y] of [[58, 58], [710, 58], [58, 966], [710, 966]]) {
      c.fillStyle = "#7A5E1E";
      c.beginPath();
      c.arc(x, y, 14, 0, Math.PI * 2);
      c.fill();
    }
    const L = ["MAIRE", "FILS DE", "PETIT-FILS DE"];
    L.forEach((l, i) => {
      const y = 150 + i * 310;
      const lu = i < n;
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (const [t, yy, max] of [[l, y, 76], [NOM, y + 112, 118]] as Array<[string, number, number]>) {
        ajuste(c, t, 620, max);
        c.fillStyle = "rgba(255,244,200,0.6)";
        c.fillText(t, 384, yy + 4);
        c.fillStyle = lu ? "#1F1404" : "#6E5520";
        c.fillText(t, 384, yy);
      }
      if (i < 2) {
        c.fillStyle = "#7A5E1E";
        c.fillRect(234, y + 212, 300, 6);
      }
    });
  });
}
/** Portrait d'un maire : la même tête, d'époque en époque. 256 × 320. */
export function texPortrait(i: number): THREE.CanvasTexture {
  return texture(`bk-portrait|${i}`, 256, 320, (c) => {
    const fonds = ["#5A4A3A", "#3E4A3A", "#4A3A4A", "#3A4658", "#5A3A32", "#3F5148"];
    c.fillStyle = fonds[i % 6];
    c.fillRect(0, 0, 256, 320);
    const g = c.createRadialGradient(128, 130, 20, 128, 150, 220);
    g.addColorStop(0, "rgba(255,230,180,0.25)");
    g.addColorStop(1, "rgba(0,0,0,0.35)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 320);
    // buste : pull orange, badge
    c.fillStyle = "#E8572A";
    plein(c, 40, 232, 176, 120, 20);
    c.fillStyle = "#FFFFFF";
    plein(c, 138, 258, 60, 26, 5);
    // tête + visage
    c.save();
    c.translate(58, 76);
    c.scale(140 / 256, 140 / 256);
    dessinerVisage(c, { type: "bakou", peau: "#E9B98F", face: { yeux: "normal", sourcils: "doux", bouche: "grand_sourire" }, ouv: 0, moustache: i === 1, favoris: i === 1, monocle: i === 2, carrees: i === 3 });
    c.restore();
    // coupe au carré (ou perruque poudrée par-dessus)
    c.fillStyle = i === 0 ? "#EDEAE0" : "#5B3A26";
    plein(c, 44, 50, 168, 50, 14);
    c.fillRect(44, 80, 22, 130);
    c.fillRect(190, 80, 22, 130);
    if (i === 0) for (let k = 0; k < 4; k++) for (const x of [34, 206]) plein(c, x - 4, 96 + k * 30, 28, 26, 13);
    if (i === 2) {
      c.fillStyle = "#15151A";
      c.fillRect(70, 0, 116, 56);
      c.fillRect(40, 48, 176, 12);
    }
    if (i === 4) {
      c.fillStyle = "#2D6CDF";
      plein(c, 44, 40, 168, 36, 12);
      c.fillRect(120, 64, 110, 12);
    }
  });
}
/** Croix VERTE lumineuse (jamais rouge). 256 × 256, fond sombre. */
export function texCroix(): THREE.CanvasTexture {
  return texture("bk-croix", 256, 256, (c) => {
    c.fillStyle = "#0C2A1E";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#3BFFA0";
    c.fillRect(96, 28, 64, 200);
    c.fillRect(28, 96, 200, 64);
  });
}
/** Panneau à texte (enseignes, écriteaux) : fond, encre, lignes. */
export function texPanneau(lignes: string[], fond: string, encre: string, w = 1024, h = 256, cadre?: string): THREE.CanvasTexture {
  return texture(`bk-pan|${lignes.join("/")}|${fond}|${encre}|${w}|${h}|${cadre}`, w, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, w, h);
    if (cadre) {
      c.strokeStyle = cadre;
      c.lineWidth = h * 0.05;
      trait(c, h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12, h * 0.08);
    }
    const lh = (h * 0.8) / lignes.length;
    lignes.forEach((l, i) => ecrire(c, l, w / 2, h * 0.1 + lh * (i + 0.5), w * 0.86, lh * 0.82, encre));
  });
}
/** Affiche géante du film : « BAKOUTOUBO, LE RETOUR ». 512 × 768. */
export function texAffiche(): THREE.CanvasTexture {
  return texture("bk-affiche", 512, 768, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 768);
    g.addColorStop(0, "#FFB23A");
    g.addColorStop(0.55, "#E8472A");
    g.addColorStop(1, "#3A0E1E");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 768);
    // rayons d'explosion
    c.save();
    c.translate(256, 330);
    for (let i = 0; i < 18; i++) {
      c.rotate((Math.PI * 2) / 18);
      c.fillStyle = i % 2 ? "rgba(255,240,170,0.5)" : "rgba(255,255,255,0.16)";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-34, -520);
      c.lineTo(34, -520);
      c.closePath();
      c.fill();
    }
    c.restore();
    // le héros d'action : un Bakoutoubo, bandeau au front, bras croisés
    c.fillStyle = "#E8572A";
    plein(c, 116, 392, 280, 250, 30);
    c.fillStyle = "#C2431C";
    plein(c, 96, 470, 320, 70, 30);
    c.fillStyle = "#FFFFFF";
    plein(c, 280, 420, 96, 40, 6);
    ecrire(c, NOM, 328, 441, 84, 16, "#17171C");
    c.save();
    c.translate(146, 170);
    c.scale(220 / 256, 220 / 256);
    dessinerVisage(c, { type: "bakou", peau: "#E9B98F", face: { yeux: "plisse", sourcils: "fronces", bouche: "grand_sourire" }, ouv: 0 });
    c.restore();
    c.fillStyle = "#5B3A26";
    plein(c, 126, 132, 260, 70, 18);
    c.fillRect(126, 180, 32, 200);
    c.fillRect(354, 180, 32, 200);
    c.fillStyle = "#17171C";
    c.fillRect(126, 196, 260, 22);
    // titre
    c.lineJoin = "round";
    ajuste(c, NOM, 452, 96);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 16;
    c.strokeStyle = "#17171C";
    c.strokeText(NOM, 256, 66);
    c.fillStyle = "#FFE14A";
    c.fillText(NOM, 256, 66);
    ajuste(c, "LE RETOUR", 400, 92);
    c.strokeText("LE RETOUR", 256, 688);
    c.fillStyle = "#FFFFFF";
    c.fillText("LE RETOUR", 256, 688);
    ecrire(c, "IL REVIENT. IL S'APPELLE TOUJOURS PAREIL.", 256, 746, 440, 20, "#FFE9B0", 700);
  });
}
/** Billet de cinéma : « BAKOUTOUBO — SALLE 4 ». 768 × 384. */
export function texBillet(): THREE.CanvasTexture {
  return texture("bk-billet", 768, 384, (c) => {
    c.fillStyle = "#FFF1C9";
    plein(c, 0, 0, 768, 384, 30);
    c.strokeStyle = "#C2431C";
    c.lineWidth = 10;
    trait(c, 16, 16, 736, 352, 22);
    c.setLineDash([14, 12]);
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(600, 26);
    c.lineTo(600, 358);
    c.stroke();
    c.setLineDash([]);
    ecrire(c, "CINÉMA — 1 PLACE", 308, 66, 500, 40, "#C2431C", 800);
    ecrire(c, NOM, 308, 170, 540, 110, "#17171C");
    ecrire(c, "SALLE 4", 308, 292, 420, 96, "#C2431C");
    c.save();
    c.translate(676, 192);
    c.rotate(-Math.PI / 2);
    ecrire(c, "N° 000027", 0, 0, 300, 44, "#17171C", 800);
    c.restore();
  });
}
/** Une ligne du tableau des départs (palettes) : heure, destination, porte. 1024 × 112. `vol` > 0 : lettres au hasard (palettes qui tournent). */
export function texLigne(heure: string, dest: string, porte: string, vol = 0): THREE.CanvasTexture {
  let texte = dest;
  if (vol > 0) {
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    texte = "";
    for (let i = 0; i < 10; i++) texte += A[Math.floor(Math.abs(Math.sin((vol * 31 + i) * 12.9898) * 43758.5453) % 1 * 26)];
  }
  return texture(`bk-ligne|${heure}|${texte}|${porte}`, 1024, 112, (c) => {
    c.fillStyle = "#0B0D12";
    c.fillRect(0, 0, 1024, 112);
    const palette = (x: number, w: number, ch: string, col: string) => {
      c.fillStyle = "#1A1D26";
      plein(c, x, 14, w, 84, 8);
      c.fillStyle = col;
      c.font = `900 68px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(ch, x + w / 2, 58);
      c.fillStyle = "#0B0D12";
      c.fillRect(x, 54, w, 4);
    };
    [...heure].forEach((ch, i) => palette(16 + i * 44, 40, ch, "#F4F1E6"));
    const t10 = texte.padEnd(10, " ").slice(0, 10);
    [...t10].forEach((ch, i) => palette(256 + i * 62, 58, ch, vol > 0 ? "#B9BEC9" : texte === NOM ? "#FFD400" : "#F4F1E6"));
    [...porte].forEach((ch, i) => palette(900 + i * 54, 50, ch, "#7FE0FF"));
  });
}
/** Ciel : dégradé vertical + nuages en blocs arrondis. `soir` : coucher de soleil rose et or. 512 × 512. */
export function texCielB(soir: boolean): THREE.CanvasTexture {
  return texture(`bk-ciel|${soir}`, 512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    if (soir) {
      g.addColorStop(0, "#5B4B9E");
      g.addColorStop(0.38, "#E86A8E");
      g.addColorStop(0.62, "#FFB45A");
      g.addColorStop(0.75, "#FFE39A");
      g.addColorStop(1, "#F7A8A0");
    } else {
      g.addColorStop(0, "#6FB8F2");
      g.addColorStop(1, "#DDF1FF");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    if (soir) {
      const s = c.createRadialGradient(300, 330, 6, 300, 330, 150);
      s.addColorStop(0, "rgba(255,255,235,1)");
      s.addColorStop(0.2, "rgba(255,236,170,0.9)");
      s.addColorStop(1, "rgba(255,200,120,0)");
      c.fillStyle = s;
      c.fillRect(0, 0, 512, 512);
    }
    for (let i = 0; i < 9; i++) {
      const x = (i * 149) % 512;
      const y = soir ? 380 + ((i * 53) % 110) : 60 + ((i * 97) % 300);
      c.fillStyle = soir ? `rgba(255,${200 + (i % 3) * 14},${190 + (i % 4) * 12},0.9)` : "rgba(255,255,255,0.9)";
      plein(c, x - 70, y, 150, 34, 17);
      plein(c, x - 30, y - 20, 90, 40, 20);
    }
  });
}
/** Pages du registre / bloc-notes : le même prénom à chaque ligne. 256 × 320. */
export function texListe(): THREE.CanvasTexture {
  return texture("bk-liste", 256, 320, (c) => {
    c.fillStyle = "#FBFAF4";
    c.fillRect(0, 0, 256, 320);
    c.fillStyle = "#8A8F9A";
    c.fillRect(70, 10, 116, 18);
    for (let i = 0; i < 8; i++) {
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.font = `800 24px ${POLICE}`;
      c.fillStyle = "#17171C";
      c.fillText(NOM, 22, 62 + i * 33);
      c.strokeStyle = "#1E9E55";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(206, 62 + i * 33);
      c.lineTo(214, 70 + i * 33);
      c.lineTo(230, 50 + i * 33);
      c.stroke();
    }
  });
}
/** Gravure sur métal (haltère) : lettres creusées sombres sur fond chromé clair. 512 × 128. */
export function texGravure(): THREE.CanvasTexture {
  return texture("bk-gravure", 512, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "#F2F4F7");
    g.addColorStop(0.5, "#B9C0CA");
    g.addColorStop(1, "#E3E7EC");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 128);
    ajuste(c, NOM, 440, 84);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.fillText(NOM, 256, 68);
    c.fillStyle = "#23272F";
    c.fillText(NOM, 256, 64);
  });
}
/** Lueur ronde (vapeur, onde) : disque blanc à bord doux, transparent. */
export function texRond(): THREE.CanvasTexture {
  return texture("bk-rond", 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 4, 32, 32, 31);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.6, "rgba(255,255,255,0.85)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
}

/** Rangée de produits d'un rayon : huit paquets identiques « BAKOUTOUBO » (répétée sur la longueur du rayon). 1024 × 160. */
export function texRayon(fond: string, n = 1): THREE.CanvasTexture {
  const t = texture(`bk-rayon|${fond}|${n}`, 1024, 160, (c) => {
    c.fillStyle = "#3B3F47";
    c.fillRect(0, 0, 1024, 160);
    for (let i = 0; i < 8; i++) {
      const x = i * 128 + 5;
      const g = c.createLinearGradient(x, 0, x + 118, 0);
      g.addColorStop(0, meler(fond, "#000000", 0.18));
      g.addColorStop(0.25, fond);
      g.addColorStop(0.8, meler(fond, "#FFFFFF", 0.12));
      g.addColorStop(1, meler(fond, "#000000", 0.12));
      c.fillStyle = g;
      plein(c, x, 6, 118, 154, 8);
      c.fillStyle = "rgba(255,255,255,0.95)";
      plein(c, x + 8, 50, 102, 58, 6);
      ecrire(c, NOM, x + 59, 80, 92, 30, "#17171C");
      c.fillStyle = "rgba(255,255,255,0.4)";
      c.fillRect(x + 8, 124, 102, 8);
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.x = n;
  return t;
}
/** Bande d'étiquettes répétée `n` fois sur la longueur du rayon. */
export function texEtiquettesN(n: number): THREE.CanvasTexture {
  const t = texture(`bk-etiquettes|${n}`, 1024, 96, (c) => {
    c.fillStyle = "#DADFE3";
    c.fillRect(0, 0, 1024, 96);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "#FFFFFF";
      plein(c, 12 + i * 256, 10, 232, 76, 10);
      c.fillStyle = "#E8572A";
      plein(c, 12 + i * 256, 10, 232, 20, 10);
      ecrire(c, NOM, 128 + i * 256, 58, 208, 40, "#17171C");
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.x = n;
  return t;
}
/** Tableau d'acuité visuelle du cabinet : les lettres rapetissent… et épellent toujours le même prénom. 384 × 576. */
export function texOptotype(): THREE.CanvasTexture {
  return texture("bk-optotype", 384, 576, (c) => {
    c.fillStyle = "#FDFCF7";
    c.fillRect(0, 0, 384, 576);
    c.strokeStyle = "#30323A";
    c.lineWidth = 8;
    c.strokeRect(6, 6, 372, 564);
    const L: Array<[string, number, number]> = [["B", 150, 96], ["A K", 104, 224], ["O U T", 74, 320], ["O U B O", 52, 396], ["B A K O U", 36, 452], ["T O U B O", 26, 496], ["B A K O U T O U B O", 17, 532]];
    c.fillStyle = "#17171C";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (const [t, taille, y] of L) {
      c.font = `900 ${taille}px ${POLICE}`;
      c.fillText(t, 192, y);
    }
  });
}
/** Texte d'accroche du premier plan (collé à la caméra) : blanc cerné de noir, la chute en jaune. Fond transparent. 1024 × 400. */
export function texAccroche(): THREE.CanvasTexture {
  return texture("bk-accroche", 1024, 400, (c) => {
    c.clearRect(0, 0, 1024, 400);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number]> = [["TOUT LE MONDE", "#FFFFFF", 70], ["S'APPELLE PAREIL…", "#FFFFFF", 185], ["SAUF MOI", "#FFD400", 316]];
    for (const [t, col, y] of L) {
      ajuste(c, t, 930, col === "#FFD400" ? 132 : 104);
      c.strokeStyle = "#101014";
      c.lineWidth = 22;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}
