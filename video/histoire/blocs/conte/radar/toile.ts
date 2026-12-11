/**
 * « Le radar piéton » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : visages très expressifs,
 * tickets jaunes (avis de contravention), afficheur LED du radar, écran-visage en pixels, panneau « PIÉTONS 10 », enseignes inventées,
 * sac isotherme et boîte « PIZZERIA DU COIN », dos « POLICE MUNICIPALE », titre et compteur d'amendes collés à l'écran. Tout texte est MESURÉ.
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import type { EtatRadar, Face } from "./histoire";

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
export type SpecVisage = { qui: "livreur" | "policier"; peau: string; face: Face; ouv: number };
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
  const pol = s.qui === "policier";
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [80, 176];
  const yO = pol ? 118 : 124;
  const [dx, dy] = f.regard ?? [0, 0];
  const ye = f.yeux;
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
  }
  // ---- sourcils (épais chez le policier)
  c.fillStyle = pol ? "#3A2416" : "#1E1712";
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
      case "mache":
        // joues pleines, bouche qui mâche
        c.fillStyle = "rgba(200,80,60,0.28)";
        c.beginPath();
        c.ellipse(52, 186, 30, 22, 0, 0, Math.PI * 2);
        c.ellipse(204, 186, 30, 22, 0, 0, Math.PI * 2);
        c.fill();
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(100, yb);
        c.quadraticCurveTo(128, yb - 14, 156, yb);
        c.stroke();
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
  // ---- moustache du policier (dessinée sous le relief en blocs, visible de face)
  if (pol) {
    c.fillStyle = "#3A2416";
    plein(c, 58, 152, 140, 30, 14);
    plein(c, 40, 164, 46, 26, 12);
    plein(c, 170, 164, 46, 26, 12);
  }
}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `rd-vis|${s.qui}|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((x) => x.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${s.ouv}|${f.sueur ? 1 : 0}${f.veine ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Tickets
export const INFRACTIONS: Record<number, string> = {
  1: "EXCÈS DE VITESSE : 14 KM/H",
  2: "MARCHE SUSPECTE AU RALENTI",
  3: "DÉMARCHE NON HOMOLOGUÉE",
  4: "STATIONNEMENT GÊNANT",
  5: "REGARD INSISTANT ENVERS UN RADAR",
  6: "AGENT MUNICIPAL : EXCÈS DE VITESSE À PIED",
  7: "DÉLATION DE COLLÈGUE",
  8: "COLLAGE D'AFFICHE SUR RADAR",
};
/** Avis de contravention jaune (600 × 800) : souche perforée, bandeau, n°, infraction en grosses lettres (mesurée), tampon « AMENDE ». */
export function texTicket(n: number): THREE.CanvasTexture {
  return texture(`rd-ticket|${n}`, 600, 800, (c) => {
    c.fillStyle = "#FFE14A";
    c.fillRect(0, 0, 600, 800);
    c.fillStyle = "#F2C81E";
    c.fillRect(0, 0, 600, 10);
    c.fillRect(0, 790, 600, 10);
    // souche perforée
    c.fillStyle = "#B8930F";
    for (let x = 14; x < 600; x += 26) c.fillRect(x, 74, 14, 5);
    ecrire(c, "SOUCHE À CONSERVER", 300, 40, 520, 30, "#8A6D08", 800);
    // bandeau
    c.fillStyle = "#1D1D22";
    c.fillRect(24, 96, 552, 96);
    ecrire(c, "AVIS DE CONTRAVENTION", 300, 145, 520, 54, "#FFFFFF", 900);
    // numéro
    c.fillStyle = "#1D1D22";
    c.textBaseline = "middle";
    c.textAlign = "left";
    c.font = `800 34px ${POLICE}`;
    c.fillText("PIÉTON", 30, 232);
    c.textAlign = "right";
    c.font = `900 40px ${POLICE}`;
    c.fillText(`N° ${String(n).padStart(3, "0")}`, 570, 232);
    c.fillRect(24, 262, 552, 5);
    // l'infraction, en grand
    const p = paragraphe(c, INFRACTIONS[n] ?? "", 540, 330, 4, 104);
    c.fillStyle = "#101014";
    c.textAlign = "center";
    c.font = `900 ${p.taille}px ${POLICE}`;
    const h = p.lignes.length * p.taille * 1.12;
    p.lignes.forEach((l, i) => c.fillText(l, 300, 285 + (330 - h) / 2 + p.taille * 0.56 + i * p.taille * 1.12));
    c.fillRect(24, 628, 552, 5);
    // code-barres et tampon
    for (let i = 0; i < 30; i++) c.fillRect(34 + i * 8.4, 662, i % 3 ? 3 : 6, 96);
    c.save();
    c.translate(450, 708);
    c.rotate(-0.16);
    c.strokeStyle = "#D0142C";
    c.lineWidth = 9;
    trait(c, -120, -46, 240, 92, 14);
    ecrire(c, "AMENDE", 0, 2, 210, 64, "#D0142C", 900);
    c.restore();
  });
}

// ------------------------------------------------------------------ Le radar : afficheur LED, écran-visage, objectif, panneau
/** Afficheur LED ambré « 14 km/h » (512 × 160), points de LED simulés. `vif` : impulsion après un flash. */
export function texAfficheur(v: string, vif: number): THREE.CanvasTexture {
  const q = Math.round(vif * 4) / 4;
  return texture(`rd-aff|${v}|${q}`, 512, 160, (c) => {
    c.fillStyle = "#050506";
    c.fillRect(0, 0, 512, 160);
    const coul = meler("#FFB000", "#FFE9A6", q * 0.6);
    c.fillStyle = coul;
    c.textBaseline = "middle";
    c.textAlign = "right";
    const t = ajuste(c, `${v}`, 270, 140, 900);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText(v, 300, 84);
    c.textAlign = "left";
    c.font = `800 58px ${POLICE}`;
    c.fillText("km/h", 318, 98);
    // grille : les « points » de LED
    c.fillStyle = "rgba(5,5,6,0.55)";
    for (let x = 0; x < 512; x += 9) c.fillRect(x, 0, 2, 160);
    for (let y = 0; y < 160; y += 9) c.fillRect(0, y, 512, 2);
  });
}
const PIX: Record<string, string[]> = {
  neutre: ["................", "................", "...##......##...", "...##......##...", "...##......##...", "................", "................", "................", "....########....", "................", "................", "................"],
  content: ["................", "................", "..#..#....#..#..", "...##......##...", "................", "................", "................", "...#........#...", "....########....", "................", "................", "................"],
  gene: ["..............#.", ".............###", "....##....##..#.", "....##....##....", "................", "................", "................", "................", ".....######.....", "....#......#....", "................", "................"],
  innocent: ["................", "..####....####..", "................", "..##........##..", "..##........##..", "................", "................", "................", "......####......", "................", "................", "................"],
  aveugle: ["................", "................", "..#.#......#.#..", "...#........#...", "..#.#......#.#..", "................", "................", "................", "....########....", "................", "................", "................"],
};
/** Écran-visage du radar (256 × 192, pixels de 16 px, vert phosphore) ; `ouv` > 0 : bouche ouverte (il parle). */
export function texEcranRadar(face: EtatRadar["face"], ouv: number): THREE.CanvasTexture {
  const o = Math.min(2, ouv);
  return texture(`rd-ecran|${face}|${o}`, 256, 192, (c) => {
    c.fillStyle = "#04140A";
    c.fillRect(0, 0, 256, 192);
    const g = PIX[face] ?? PIX.neutre;
    const lignes = g.slice();
    if (o > 0) {
      lignes[7] = "....########....";
      lignes[8] = "....#......#....";
      lignes[9] = o > 1 ? "....#......#...." : "....########....";
      lignes[10] = o > 1 ? "....########...." : "................";
    }
    for (let j = 0; j < lignes.length; j++)
      for (let i = 0; i < 16; i++) {
        if (lignes[j][i] !== "#") continue;
        c.fillStyle = face === "gene" && j < 3 && i > 12 ? "#7FD8FF" : "#5CFF8A";
        c.fillRect(i * 16 + 2, j * 16 + 2, 12, 12);
      }
    c.fillStyle = "rgba(255,255,255,0.05)";
    for (let y = 0; y < 192; y += 4) c.fillRect(0, y, 256, 1);
  });
}
/** Verre de l'objectif (256²) : reflets, iris sombre. */
export function texObjectif(): THREE.CanvasTexture {
  return texture("rd-objectif", 256, 256, (c) => {
    c.fillStyle = "#0B0D12";
    c.fillRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 124);
    g.addColorStop(0, "#1A2440");
    g.addColorStop(0.5, "#0E1426");
    g.addColorStop(0.85, "#2B3550");
    g.addColorStop(1, "#0B0D12");
    c.fillStyle = g;
    c.beginPath();
    c.arc(128, 128, 120, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(160,200,255,0.55)";
    c.beginPath();
    c.ellipse(92, 84, 34, 18, -0.6, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.arc(170, 168, 10, 0, Math.PI * 2);
    c.fill();
  });
}
/** Panneau rond inventé « PIÉTONS 10 » (fond transparent autour du disque). */
export function texPietons(): THREE.CanvasTexture {
  return texture("rd-pietons", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = "#D5141F";
    c.beginPath();
    c.arc(256, 256, 250, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(256, 256, 196, 0, Math.PI * 2);
    c.fill();
    ecrire(c, "PIÉTONS", 256, 168, 300, 74, "#17171C", 900);
    ecrire(c, "10", 256, 300, 300, 200, "#17171C", 900);
  });
}
/** Plaque « RADAR PIÉTON » sous le boîtier. */
export function texPlaqueRadar(): THREE.CanvasTexture {
  return texture("rd-plaque", 512, 96, (c) => {
    c.fillStyle = "#F4F4F0";
    c.fillRect(0, 0, 512, 96);
    c.fillStyle = "#1F2E55";
    c.fillRect(0, 0, 18, 96);
    c.fillRect(494, 0, 18, 96);
    ecrire(c, "RADAR PIÉTON", 256, 50, 440, 64, "#1F2E55", 900);
  });
}

// ------------------------------------------------------------------ Le livreur, le policier
/** Dos du sac isotherme : « PIZZERIA DU COIN » et une part de pizza dessinée. */
export function texSac(): THREE.CanvasTexture {
  return texture("rd-sac", 512, 512, (c) => {
    c.fillStyle = "#FFC21A";
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#F7B000";
    c.fillRect(0, 0, 512, 22);
    c.fillRect(0, 490, 512, 22);
    // part de pizza
    c.fillStyle = "#E7A23B";
    c.beginPath();
    c.moveTo(256, 300);
    c.lineTo(156, 110);
    c.quadraticCurveTo(256, 70, 356, 110);
    c.closePath();
    c.fill();
    c.fillStyle = "#F7D35C";
    c.beginPath();
    c.moveTo(256, 284);
    c.lineTo(170, 126);
    c.quadraticCurveTo(256, 96, 342, 126);
    c.closePath();
    c.fill();
    c.fillStyle = "#C8352B";
    for (const [x, y] of [[230, 150], [290, 160], [256, 215]] as Array<[number, number]>) {
      c.beginPath();
      c.arc(x, y, 17, 0, Math.PI * 2);
      c.fill();
    }
    ecrire(c, "PIZZERIA", 256, 360, 440, 78, "#B3141C", 900);
    ecrire(c, "DU COIN", 256, 436, 440, 72, "#B3141C", 900);
  });
}
/** Dessus de la boîte à pizza. */
export function texPizzaBoite(): THREE.CanvasTexture {
  return texture("rd-boite", 256, 256, (c) => {
    c.fillStyle = "#EAD5AA";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#B3141C";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(128, 128, 92, 0, Math.PI * 2);
    c.stroke();
    ecrire(c, "PIZZERIA", 128, 108, 150, 34, "#B3141C", 900);
    ecrire(c, "DU COIN", 128, 148, 150, 32, "#B3141C", 900);
  });
}
/** Dos de la vareuse : « POLICE MUNICIPALE ». */
export function texDos(): THREE.CanvasTexture {
  return texture("rd-dos", 512, 180, (c) => {
    c.fillStyle = "#1F2E55";
    c.fillRect(0, 0, 512, 180);
    ecrire(c, "POLICE", 256, 58, 440, 74, "#FFFFFF", 900);
    ecrire(c, "MUNICIPALE", 256, 132, 470, 58, "#FFFFFF", 900);
  });
}
/** Portière de la voiture : bande bleue « POLICE MUNICIPALE ». */
export function texPortiere(): THREE.CanvasTexture {
  return texture("rd-portiere", 1024, 256, (c) => {
    c.fillStyle = "#FAFAF7";
    c.fillRect(0, 0, 1024, 256);
    c.fillStyle = "#1F4FBF";
    c.fillRect(0, 150, 1024, 60);
    c.fillStyle = "#F2C230";
    c.fillRect(0, 214, 1024, 14);
    ecrire(c, "POLICE MUNICIPALE", 512, 80, 900, 104, "#1F2E55", 900);
  });
}

// ------------------------------------------------------------------ La rue
/** Enseigne de boutique (nom inventé) : fond, encre, cadre. */
export function texEnseigne(nom: string, fond: string, encre: string, sous?: string): THREE.CanvasTexture {
  return texture(`rd-ens|${nom}|${fond}|${encre}|${sous ?? ""}`, 1024, 220, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 1024, 220);
    c.strokeStyle = encre;
    c.lineWidth = 10;
    trait(c, 14, 14, 996, 192, 18);
    if (sous) {
      ecrire(c, nom, 512, 92, 900, 110, encre);
      ecrire(c, sous, 512, 172, 700, 40, encre, 800);
    } else ecrire(c, nom, 512, 112, 900, 130, encre);
  });
}
/** Vitrine : reflets du ciel en diagonale. */
export function texVitrine(teinte: string): THREE.CanvasTexture {
  return texture(`rd-vitrine|${teinte}`, 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#A8D4F2");
    g.addColorStop(1, teinte);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.moveTo(30, 256);
    c.lineTo(110, 0);
    c.lineTo(150, 0);
    c.lineTo(70, 256);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(150, 256);
    c.lineTo(190, 0);
    c.lineTo(205, 0);
    c.lineTo(165, 256);
    c.closePath();
    c.fill();
  });
}
/** Ciel de plein jour (dégradé + nuages en blocs arrondis). */
export function texCiel(): THREE.CanvasTexture {
  return texture("rd-ciel", 1024, 512, (c) => {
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

// ------------------------------------------------------------------ Calques d'écran
/** Titre d'accroche « LE RADAR / PIÉTON » (1024 × 420, fond transparent, contour noir). */
export function texTitre(): THREE.CanvasTexture {
  return texture("rd-titre", 1024, 420, (c) => {
    c.clearRect(0, 0, 1024, 420);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [["LE RADAR", "#FFFFFF", 112, 150], ["PIÉTON", "#FFD400", 286, 196]];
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
/** Compteur « AMENDES : n » (900 × 170). */
export function texCompteur(n: number): THREE.CanvasTexture {
  const W = 900;
  const H = 170;
  return texture(`rd-compteur|${n}`, W, H, (c) => {
    c.clearRect(0, 0, W, H);
    c.fillStyle = "rgba(0,0,0,0.3)";
    plein(c, 10, 18, W - 20, H - 24, 44);
    c.fillStyle = "#D0142C";
    plein(c, 6, 6, W - 12, H - 24, 44);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 8;
    trait(c, 6, 6, W - 12, H - 24, 44);
    c.textBaseline = "middle";
    const a = "AMENDES : ";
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
