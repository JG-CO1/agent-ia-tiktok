/**
 * « Le commissariat des tickets » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : visages très expressifs
 * (lunettes de l'agente, sourcils blancs du papy), les sept tickets de la machine (textes EXACTS, mesurés, très lisibles en gros plan), écran-visage
 * en pixels de la machine, écran d'appel rouge « N° 2 », affiches inventées, enseigne « COMMISSARIAT », couverture du formulaire B-12, sac « $ »,
 * titre et compteur « TICKETS : n » collés à l'écran. Tout texte est MESURÉ (jamais plus large que sa plaque).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import type { EtatMachine, Face, Role } from "./histoire";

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
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, poids = 900) {
  ajuste(c, texte, largeur, max, poids);
  c.fillStyle = couleur;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(texte, cx, cy);
}
/** Découpe `texte` en lignes de largeur ≤ `largeur` ; renvoie la plus grande police (≤ max) qui tient en `nMax` lignes et `hMax` de haut. */
function paragraphe(c: Ctx, texte: string, largeur: number, hMax: number, nMax: number, max: number, poids = 900): { taille: number; lignes: string[] } {
  const mots = texte.split(" ");
  for (let t = max; t > 10; t -= 2) {
    c.font = `${poids} ${t}px ${POLICE}`;
    const lignes: string[] = [];
    let cur = "";
    let ok = true;
    for (const m of mots) {
      const essai = cur ? `${cur} ${m}` : m;
      if (c.measureText(essai).width <= largeur) cur = essai;
      else {
        if (!cur || c.measureText(m).width > largeur) {
          ok = false;
          break;
        }
        lignes.push(cur);
        cur = m;
      }
    }
    if (!ok) continue;
    if (cur) lignes.push(cur);
    if (lignes.length <= nMax && lignes.length * t * 1.12 <= hMax) return { taille: t, lignes };
  }
  return { taille: 10, lignes: [texte] };
}
const meler = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
export const peauRouge = (peau: string, niveau: number) => (niveau <= 0 ? peau : meler(peau, "#E8392B", [0, 0.25, 0.48, 0.72][Math.min(3, Math.round(niveau))]));

// ------------------------------------------------------------------ Visages
const ENCRE = "#17171C";
export type SpecVisage = { qui: Role; peau: string; face: Face; ouv: number };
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
  const pol = s.qui === "policier" || s.qui === "papy";
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [80, 176];
  const yO = pol ? 118 : 124;
  const [dx, dy] = f.regard ?? [0, 0];
  const ye = f.yeux;
  const dims: Record<string, [number, number, number]> = { bas: [50, 44, 16], normal: [46, 56, 19], grand: [60, 76, 14], rond: [58, 66, 27], plisse: [54, 26, 15], mifermes: [54, 36, 21], furie: [58, 42, 11], points: [62, 74, 8], tic: [50, 56, 17] };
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
    if (ye === "bas") {
      c.fillStyle = s.peau;
      for (const x of X) c.fillRect(x - 30, yO - 26, 60, 22);
      c.strokeStyle = ENCRE;
      c.lineWidth = 8;
      for (const x of X) {
        c.beginPath();
        c.moveTo(x - 27, yO - 5);
        c.quadraticCurveTo(x, yO - 9, x + 27, yO - 5);
        c.stroke();
      }
    }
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
  // ---- sourcils (épais chez le policier)
  c.fillStyle = SOURCIL[s.qui] ?? "#1E1712";
  const ys = (ye === "grand" || ye === "points" ? 70 : 80) - (pol ? 6 : 0);
  const ep = pol ? 1.45 : 1;
  switch (f.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.5, 64, 18 * ep);
      sourcil(c, X[1] - 2, ys + 12, -0.5, 64, 18 * ep);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.4, 56, 14 * ep);
      sourcil(c, X[1], ys, 0.4, 56, 14 * ep);
      break;
    case "haut":
      sourcil(c, X[0], ys - 12, -0.12, 58, 14 * ep);
      sourcil(c, X[1], ys - 12, 0.12, 58, 14 * ep);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 14, -0.28, 58, 14 * ep);
      sourcil(c, X[1], ys + 8, 0.1, 58, 14 * ep);
      break;
    case "fronces":
      sourcil(c, X[0], ys + 8, 0.16, 62, 16 * ep);
      sourcil(c, X[1], ys + 8, -0.16, 62, 16 * ep);
      break;
    case "plat":
      sourcil(c, X[0], ys + 4, 0, 60, 14 * ep);
      sourcil(c, X[1], ys + 4, 0, 60, 14 * ep);
      break;
    case "doux":
      sourcil(c, X[0], ys - 2, -0.1, 46, 11 * ep);
      sourcil(c, X[1], ys - 2, 0.1, 46, 11 * ep);
      break;
    default:
      break;
  }
  // ---- nez
  c.fillStyle = "rgba(90,40,20,0.18)";
  plein(c, 116, 146, 24, 20, 10);
  // ---- bouche
  const yb = pol ? 210 : 204;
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
    const hau = f.bouche === "o" ? (grand ? 60 : 42) : grand ? 52 : 30;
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
      c.moveTo(214 + a * 6, 52 + b * 18);
      c.quadraticCurveTo(214 + a * 7, 52 + b * 7, 214 + a * 18, 52 + b * 6);
      c.stroke();
    }
  }
  // ---- les lunettes de l'agente (monture rouge foncé, verres légèrement teintés)
  if (s.qui === "accueil") {
    c.strokeStyle = "#7A1A2A";
    c.lineWidth = 9;
    c.fillStyle = "rgba(200,230,255,0.18)";
    for (const x of X) {
      plein(c, x - 40, yO - 32, 80, 62, 16);
      trait(c, x - 40, yO - 32, 80, 62, 16);
    }
    c.beginPath();
    c.moveTo(X[0] + 40, yO - 8);
    c.lineTo(X[1] - 40, yO - 8);
    c.stroke();
  }
  // ---- la moustache blanche du papy (la barbe est en relief, en blocs)
  if (s.qui === "papy") {
    c.fillStyle = "#F4F4F0";
    plein(c, 54, 162, 148, 26, 13);
    plein(c, 36, 172, 50, 30, 14);
    plein(c, 170, 172, 50, 30, 14);
  }
  // ---- l'inspecteur : barbe de trois jours
  if (s.qui === "policier") {
    c.fillStyle = "rgba(60,40,30,0.13)";
    plein(c, 30, 170, 196, 86, 40);
  }
}
const SOURCIL: Partial<Record<Role, string>> = { policier: "#2E2018", papy: "#F2F2EE", accueil: "#6B4A30", braqueur: "#1E1712", dame: "#8A6A50", dormeur: "#4A3A2E" };
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `cm-vis|${s.qui}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Les tickets de la machine
/** Bord dentelé (arraché) en haut et en bas d'un ticket. */
function dentelle(c: Ctx, W: number, H: number) {
  c.fillStyle = "#00000000";
  c.globalCompositeOperation = "destination-out";
  for (let x = 0; x < W; x += 30) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 15, 16);
    c.lineTo(x + 30, 0);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(x, H);
    c.lineTo(x + 15, H - 16);
    c.lineTo(x + 30, H);
    c.closePath();
    c.fill();
  }
  c.globalCompositeOperation = "source-over";
}
/**
 * Ticket de file d'attente (600 × 900, papier thermique blanc) : en tête bleue « VOTRE TICKET », le NUMÉRO en très grand, « ATTENTE : » puis la durée
 * en grosses lettres (mesurée, jusqu'à 3 lignes), petit pied « MERCI DE VOTRE PATIENCE ». Textes exacts fournis par l'histoire.
 */
export function texTicket(num: string, label: string, att: string): THREE.CanvasTexture {
  const W = 600;
  const H = 900;
  return texture(`cm-ticket|${num}|${label}|${att}`, W, H, (c) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#FBFAF5";
    c.fillRect(0, 0, W, H);
    // en-tête
    c.fillStyle = "#1F4FBF";
    c.fillRect(0, 16, W, 92);
    ecrire(c, "VOTRE TICKET", W / 2, 64, 520, 54, "#FFFFFF", 900);
    // le numéro
    const un = paragraphe(c, num, 548, 250, 1, 150);
    const pn = un.taille >= 80 ? un : paragraphe(c, num, 548, 250, 2, 150);
    c.fillStyle = "#101014";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${pn.taille}px ${POLICE}`;
    const hn = pn.lignes.length * pn.taille * 1.08;
    pn.lignes.forEach((l, i) => c.fillText(l, W / 2, 128 + (250 - hn) / 2 + pn.taille * 0.54 + i * pn.taille * 1.08));
    // filet pointillé
    c.fillStyle = "#9AA0AA";
    for (let x = 30; x < W - 30; x += 22) c.fillRect(x, 392, 12, 5);
    // « ATTENTE : » et la durée
    let y0 = 410;
    if (label) {
      ecrire(c, label, W / 2, 452, 520, 66, "#D0142C", 900);
      y0 = 498;
    }
    const hz = 800 - y0;
    const p = paragraphe(c, att, 548, hz, 4, 118);
    c.fillStyle = "#101014";
    c.font = `900 ${p.taille}px ${POLICE}`;
    const h = p.lignes.length * p.taille * 1.1;
    p.lignes.forEach((l, i) => c.fillText(l, W / 2, y0 + (hz - h) / 2 + p.taille * 0.55 + i * p.taille * 1.1));
    // pied
    ecrire(c, "MERCI DE VOTRE PATIENCE", W / 2, 840, 440, 30, "#6A707A", 800);
    dentelle(c, W, H);
  });
}
/** Ticket de la guirlande (S5) : même gabarit, numéro seul. */
export function texTicketG(n: number): THREE.CanvasTexture {
  return texTicket(`N° ${1000 + n}`, "ATTENTE :", "…");
}

// ------------------------------------------------------------------ La machine à tickets
const PIX: Record<string, string[]> = {
  neutre: ["................", "................", "...##......##...", "...##......##...", "...##......##...", "................", "................", "................", "....########....", "................", "................", "................"],
  content: ["................", "................", "..#..#....#..#..", "...##......##...", "................", "................", "................", "...#........#...", "....########....", "................", "................", "................"],
  fache: ["..#..........#..", "...##......##...", "....##....##....", "...##......##...", "...##......##...", "................", "................", "................", ".....######.....", "....#......#....", "................", "................"],
  dodo: ["................", "................", "................", "..####....####..", "................", "................", "................", "................", ".....######.....", "................", "................", "................"],
};
/** Écran-visage de la machine (256 × 192, pixels de 16 px, cyan) ; « RESQUILLE ! » en rouge clignotant ; `ouv` > 0 : la bouche parle. */
export function texEcranMachine(face: EtatMachine["face"], ouv: number): THREE.CanvasTexture {
  const o = Math.min(2, ouv);
  return texture(`cm-ecran|${face}|${o}`, 256, 192, (c) => {
    c.fillStyle = face === "resquille" ? "#2A0306" : "#03121A";
    c.fillRect(0, 0, 256, 192);
    if (face === "resquille") {
      ecrire(c, "RESQUILLE", 128, 80, 232, 54, "#FF3B3B", 900);
      ecrire(c, "!", 128, 140, 232, 60, "#FF3B3B", 900);
    } else {
      const lignes = (PIX[face] ?? PIX.neutre).slice();
      if (o > 0) {
        lignes[7] = "....########....";
        lignes[8] = "....#......#....";
        lignes[9] = o > 1 ? "....#......#...." : "....########....";
        lignes[10] = o > 1 ? "....########...." : "................";
      }
      for (let j = 0; j < lignes.length; j++)
        for (let i = 0; i < 16; i++) {
          if (lignes[j][i] !== "#") continue;
          c.fillStyle = face === "fache" ? "#FF5A4A" : "#5CE8FF";
          c.fillRect(i * 16 + 2, j * 16 + 2, 12, 12);
        }
    }
    c.fillStyle = "rgba(255,255,255,0.05)";
    for (let y = 0; y < 192; y += 4) c.fillRect(0, y, 256, 1);
  });
}
/** Plaque « PRENEZ UN TICKET » sur la machine (flèche vers le bouton). */
export function texPrenez(): THREE.CanvasTexture {
  return texture("cm-prenez", 512, 200, (c) => {
    c.fillStyle = "#F4F6FA";
    c.fillRect(0, 0, 512, 200);
    c.fillStyle = "#1F4FBF";
    c.fillRect(0, 0, 512, 14);
    c.fillRect(0, 186, 512, 14);
    ecrire(c, "PRENEZ", 256, 66, 460, 70, "#1F2E55", 900);
    ecrire(c, "UN TICKET", 256, 140, 460, 70, "#1F2E55", 900);
  });
}

// ------------------------------------------------------------------ La salle
/** Écran d'appel rouge « N° 2 » (LED). */
export function texAppel(vif = 1): THREE.CanvasTexture {
  const q = Math.round(vif * 4) / 4;
  return texture(`cm-appel|${q}`, 512, 256, (c) => {
    c.fillStyle = "#0A0405";
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = meler("#5A0A0A", "#FF2A2A", q);
    c.textAlign = "center";
    c.textBaseline = "middle";
    const t = ajuste(c, "N° 2", 440, 200, 900);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("N° 2", 256, 136);
    c.fillStyle = "rgba(10,4,5,0.55)";
    for (let x = 0; x < 512; x += 10) c.fillRect(x, 0, 3, 256);
    for (let y = 0; y < 256; y += 10) c.fillRect(0, y, 512, 3);
  });
}
/** Affiche inventée (fond pastel, cadre, texte mesuré, petit dessin : sourire ou sablier). */
export function texAffiche(texte: string, fond: string, encre: string, dessin: "sourire" | "sablier"): THREE.CanvasTexture {
  return texture(`cm-affiche|${texte}|${fond}`, 512, 720, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 512, 720);
    c.strokeStyle = encre;
    c.lineWidth = 12;
    trait(c, 18, 18, 476, 684, 20);
    c.lineWidth = 16;
    c.lineCap = "round";
    if (dessin === "sourire") {
      c.fillStyle = "#FFD23A";
      c.beginPath();
      c.arc(256, 230, 140, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = encre;
      plein(c, 196, 170, 26, 50, 13);
      plein(c, 290, 170, 26, 50, 13);
      c.beginPath();
      c.arc(256, 240, 82, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    } else {
      c.fillStyle = "#F4E2B0";
      c.beginPath();
      c.moveTo(166, 100);
      c.lineTo(346, 100);
      c.lineTo(266, 230);
      c.lineTo(346, 360);
      c.lineTo(166, 360);
      c.lineTo(246, 230);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#D9A441";
      c.beginPath();
      c.moveTo(196, 345);
      c.lineTo(316, 345);
      c.lineTo(256, 280);
      c.closePath();
      c.fill();
    }
    const p = paragraphe(c, texte, 430, 250, 3, 92);
    c.fillStyle = encre;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${p.taille}px ${POLICE}`;
    const h = p.lignes.length * p.taille * 1.12;
    p.lignes.forEach((l, i) => c.fillText(l, 256, 420 + (250 - h) / 2 + p.taille * 0.56 + i * p.taille * 1.12));
  });
}
/** Enseigne (fond, encre, cadre) : « ACCUEIL », « COMMISSARIAT », « SOL GLISSANT »… */
export function texEnseigne(nom: string, fond: string, encre: string, l = 1024, h = 220): THREE.CanvasTexture {
  return texture(`cm-ens|${nom}|${fond}|${encre}|${l}|${h}`, l, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, l, h);
    c.strokeStyle = encre;
    c.lineWidth = Math.max(6, h * 0.045);
    trait(c, h * 0.06, h * 0.06, l - h * 0.12, h - h * 0.12, h * 0.08);
    ecrire(c, nom, l / 2, h / 2 + 4, l - h * 0.5, h * 0.6, encre);
  });
}
/** Panneau jaune « SOL GLISSANT » (petit bonhomme qui glisse). */
export function texGlissant(): THREE.CanvasTexture {
  return texture("cm-glissant", 400, 560, (c) => {
    c.fillStyle = "#FFD21F";
    c.fillRect(0, 0, 400, 560);
    c.strokeStyle = "#17171C";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(200, 40);
    c.lineTo(370, 330);
    c.lineTo(30, 330);
    c.closePath();
    c.stroke();
    c.fillStyle = "#17171C";
    c.beginPath();
    c.arc(230, 140, 22, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 16;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(220, 165);
    c.lineTo(185, 235);
    c.lineTo(250, 280);
    c.moveTo(185, 235);
    c.lineTo(120, 270);
    c.moveTo(210, 185);
    c.lineTo(270, 200);
    c.moveTo(205, 190);
    c.lineTo(150, 170);
    c.stroke();
    c.fillRect(80, 300, 240, 10);
    ecrire(c, "SOL", 200, 400, 340, 74, "#17171C", 900);
    ecrire(c, "GLISSANT", 200, 480, 350, 74, "#17171C", 900);
  });
}
/** Couverture du formulaire B-12 (« EN TROIS EXEMPLAIRES »). */
export function texFormulaire(teinte = "#FFFFFF"): THREE.CanvasTexture {
  return texture(`cm-form|${teinte}`, 512, 700, (c) => {
    c.fillStyle = teinte;
    c.fillRect(0, 0, 512, 700);
    c.fillStyle = "#1F2E55";
    c.fillRect(0, 0, 512, 120);
    ecrire(c, "FORMULAIRE", 256, 62, 440, 66, "#FFFFFF", 900);
    ecrire(c, "B-12", 256, 230, 440, 170, "#1F2E55", 900);
    ecrire(c, "EN TROIS EXEMPLAIRES", 256, 350, 460, 40, "#D0142C", 900);
    c.fillStyle = "#B8BEC8";
    for (let i = 0; i < 9; i++) {
      c.fillRect(40, 410 + i * 30, 140, 8);
      c.fillRect(200, 410 + i * 30, 272, 3);
    }
  });
}
/** Le sac du braqueur : « $ » énorme. */
export function texSac(): THREE.CanvasTexture {
  return texture("cm-sac", 256, 256, (c) => {
    c.fillStyle = "#C8B98F";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(0,0,0,0.08)";
    for (let i = 0; i < 12; i++) c.fillRect(0, i * 22, 256, 3);
    ecrire(c, "$", 128, 136, 200, 210, "#1E5A2A", 900);
  });
}
/** Couverture du livre du braqueur (titre inventé). */
export function texLivre(): THREE.CanvasTexture {
  return texture("cm-livre", 256, 360, (c) => {
    c.fillStyle = "#2E6B5A";
    c.fillRect(0, 0, 256, 360);
    c.fillStyle = "#F2E6C8";
    c.fillRect(20, 30, 216, 6);
    c.fillRect(20, 324, 216, 6);
    ecrire(c, "LA", 128, 110, 200, 48, "#F2E6C8", 900);
    ecrire(c, "PATIENCE", 128, 170, 210, 52, "#F2E6C8", 900);
    ecrire(c, "TOME 4", 128, 260, 180, 34, "#F2E6C8", 800);
  });
}
/** Insigne de l'inspecteur (étui en cuir, plaque dorée). */
export function texInsigne(): THREE.CanvasTexture {
  return texture("cm-insigne", 256, 320, (c) => {
    c.fillStyle = "#3A2416";
    c.fillRect(0, 0, 256, 320);
    c.fillStyle = "#E2B33C";
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 70 : 104;
      c.lineTo(128 + Math.cos(a) * r, 140 + Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.fillStyle = "#B8862A";
    c.beginPath();
    c.arc(128, 140, 48, 0, Math.PI * 2);
    c.fill();
    ecrire(c, "POLICE", 128, 282, 210, 44, "#E2B33C", 900);
  });
}
/** Portière de la voiture : bande bleue, « POLICE ». */
export function texPortiere(): THREE.CanvasTexture {
  return texture("cm-portiere", 1024, 256, (c) => {
    c.fillStyle = "#FAFAF7";
    c.fillRect(0, 0, 1024, 256);
    c.fillStyle = "#1F4FBF";
    c.fillRect(0, 150, 1024, 60);
    ecrire(c, "POLICE", 512, 80, 700, 110, "#1F2E55", 900);
  });
}
/** Ciel de plein jour (dégradé + nuages en blocs arrondis). */
export function texCiel(): THREE.CanvasTexture {
  return texture("cm-ciel", 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#4FA3E8");
    g.addColorStop(0.55, "#8CC8F4");
    g.addColorStop(1, "#DDF0FF");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 12; i++) {
      const x = (i * 211) % 1024;
      const y = 90 + ((i * 97) % 220);
      c.fillStyle = "rgba(255,255,255,0.92)";
      plein(c, x - 80, y, 170, 36, 18);
      plein(c, x - 36, y - 22, 96, 44, 22);
    }
  });
}
/** Vitre (fenêtre, porte) : reflets du ciel en diagonale. */
export function texVitre(teinte: string): THREE.CanvasTexture {
  return texture(`cm-vitre|${teinte}`, 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#BFE2FA");
    g.addColorStop(1, teinte);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(255,255,255,0.4)";
    c.beginPath();
    c.moveTo(30, 256);
    c.lineTo(110, 0);
    c.lineTo(150, 0);
    c.lineTo(70, 256);
    c.closePath();
    c.fill();
  });
}

// ------------------------------------------------------------------ Calques d'écran
/** Titre d'accroche « LE COMMISSARIAT / DES TICKETS » (1024 × 420, fond transparent, contour noir). */
export function texTitre(): THREE.CanvasTexture {
  return texture("cm-titre", 1024, 420, (c) => {
    c.clearRect(0, 0, 1024, 420);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [["LE COMMISSARIAT", "#FFFFFF", 112, 140], ["DES TICKETS", "#FFD400", 286, 170]];
    for (const [t, col, y, max] of L) {
      ajuste(c, t, 900, max);
      c.strokeStyle = "#101014";
      c.lineWidth = 26;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}
/** Compteur « TICKETS : n » (900 × 170). */
export function texCompteur(n: number): THREE.CanvasTexture {
  const W = 900;
  const H = 170;
  return texture(`cm-compteur|${n}`, W, H, (c) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = "rgba(0,0,0,0.3)";
    plein(c, 10, 18, W - 20, H - 24, 44);
    c.fillStyle = "#1F4FBF";
    plein(c, 6, 6, W - 12, H - 24, 44);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 8;
    trait(c, 6, 6, W - 12, H - 24, 44);
    c.textBaseline = "middle";
    const a = "TICKETS : ";
    const b = String(n);
    const t = ajuste(c, a + "00", W - 130, 100);
    c.font = `900 ${t}px ${POLICE}`;
    const wa = c.measureText(a).width;
    const wb = c.measureText(b).width;
    const x = (W - wa - wb) / 2;
    c.textAlign = "left";
    c.fillStyle = "#FFFFFF";
    c.fillText(a, x, 80);
    c.fillStyle = "#FFE14A";
    c.fillText(b, x + wa, 80);
  });
}
/** Petit pictogramme « ◀◀ » (rembobinage, S4). */
export function texRembobine(): THREE.CanvasTexture {
  return texture("cm-rembob", 400, 200, (c) => {
    c.clearRect(0, 0, 400, 200);
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = "#101014";
    c.lineWidth = 14;
    c.lineJoin = "round";
    for (const x0 of [40, 190]) {
      c.beginPath();
      c.moveTo(x0 + 160, 30);
      c.lineTo(x0 + 160, 170);
      c.lineTo(x0, 100);
      c.closePath();
      c.stroke();
      c.fill();
    }
  });
}
