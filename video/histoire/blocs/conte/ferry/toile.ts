/**
 * « Dans ce ferry de nuit, le chien noir » (ferry) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque, nom du
 * ferry inventé) : le nom « LE PASSEUR DES ÎLES » sur la coque et sur la bouée, le panneau du quai « FERRY DE NUIT — NE PAS TOUCHER LE
 * CHIEN », l'enseigne « GARE MARITIME », l'horloge de la passerelle (23:59 → 00:00), les écrans de la console (radar vert, cap ambre), la
 * MÉDAILLE du chien (étiquette blanche écrite au feutre par une enfant : « SI TU ME TROUVES, RAMÈNE-MOI À LINA » ; version gribouillée
 * illisible hors du gros plan), la lune, les ciels (nuit, passé, aube), l'écume, les halos et rayons (ceux du monde « piscine »).
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur). Les visages sont ceux du monde « projection ».
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, meler, texVisage, type Face } from "../projection/toile";
import { texEcume, texHaloBlanc, texHaloCyan, texHaloOr, texHaloRouge, texHaloVert, texRayon } from "../piscine/toile";

export { F, meler, texVisage, texture, texEcume, texHaloBlanc, texHaloCyan, texHaloOr, texHaloRouge, texHaloVert, texRayon, type Face };
type Ctx = CanvasRenderingContext2D;
const MONO = `"DejaVu Sans Mono", "Liberation Mono", monospace`;
const FEUTRE = `"DejaVu Sans", "Liberation Sans", Arial, sans-serif`;
export const NOM_FERRY = "LE PASSEUR DES ÎLES";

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
function ajuste(c: Ctx, texte: string, largeur: number, max: number, police = POLICE, poids = "900"): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, o: { poids?: string; police?: string; halo?: string; contour?: [string, number] } = {}): number {
  const t = ajuste(c, texte, largeur, max, o.police ?? POLICE, o.poids ?? "900");
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (o.halo) {
    c.save();
    c.shadowColor = o.halo;
    c.shadowBlur = t * 0.4;
    c.fillStyle = couleur;
    c.fillText(texte, cx, cy);
    c.restore();
  }
  if (o.contour) {
    c.strokeStyle = o.contour[0];
    c.lineWidth = o.contour[1];
    c.lineJoin = "round";
    c.strokeText(texte, cx, cy);
  }
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
  return t;
}
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ================================================================== Le nom du ferry
/** Le nom sur la coque (lettres bleu marine, fond transparent) : rapport 9. */
export const RATIO_NOM = 9;
export function texNom(couleur = "#14264A"): THREE.CanvasTexture {
  return texture(`fe-nom-${couleur}`, 2304, 256, (c) => {
    c.clearRect(0, 0, 2304, 256);
    ecrire(c, NOM_FERRY, 1152, 132, 2304 * 0.86, 190, couleur, { poids: "900" });
  });
}
/** Bouée couronne orange à bandes blanches, le nom écrit en arc (fond transparent au centre et autour). */
export function texBouee(): THREE.CanvasTexture {
  return texture("fe-bouee", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const R = 246;
    const r = 132;
    // anneau orange
    c.fillStyle = "#F06A12";
    c.beginPath();
    c.arc(256, 256, R, 0, Math.PI * 2);
    c.arc(256, 256, r, 0, Math.PI * 2, true);
    c.fill();
    // quatre bandes blanches
    c.fillStyle = "#F4F2EC";
    for (let k = 0; k < 4; k++) {
      const a0 = k * (Math.PI / 2) + Math.PI / 4 - 0.17;
      c.beginPath();
      c.arc(256, 256, R, a0, a0 + 0.34);
      c.arc(256, 256, r, a0 + 0.34, a0, true);
      c.closePath();
      c.fill();
    }
    // ombrage (volume du tore)
    const g = c.createRadialGradient(256, 256, r, 256, 256, R);
    g.addColorStop(0, "rgba(0,0,0,0.35)");
    g.addColorStop(0.45, "rgba(255,255,255,0.08)");
    g.addColorStop(1, "rgba(0,0,0,0.4)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(256, 256, R, 0, Math.PI * 2);
    c.arc(256, 256, r, 0, Math.PI * 2, true);
    c.fill();
    // le nom en arc (haut) : lettres sombres
    const txt = NOM_FERRY;
    c.fillStyle = "#14264A";
    c.font = `900 40px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const rayon = (R + r) / 2;
    const span = Math.PI * 1.05;
    const a0 = -Math.PI / 2 - span / 2;
    for (let i = 0; i < txt.length; i++) {
      const a = a0 + (span * (i + 0.5)) / txt.length;
      c.save();
      c.translate(256 + Math.cos(a) * rayon, 256 + Math.sin(a) * rayon);
      c.rotate(a + Math.PI / 2);
      c.fillText(txt[i], 0, 0);
      c.restore();
    }
  });
}

// ================================================================== Le quai
/** Panneau du quai (rapport 1,6) : « FERRY DE NUIT » / « NE PAS TOUCHER LE CHIEN ». */
export const RATIO_PANNEAU = 1.6;
export function texPanneau(): THREE.CanvasTexture {
  return texture("fe-panneau", 1024, 640, (c) => {
    c.fillStyle = "#F4F1E6";
    rr(c, 6, 6, 1012, 628, 34);
    c.fill();
    c.strokeStyle = "#B8161C";
    c.lineWidth = 26;
    rr(c, 26, 26, 972, 588, 26);
    c.stroke();
    c.fillStyle = "#14264A";
    rr(c, 52, 52, 920, 190, 16);
    c.fill();
    ecrire(c, "FERRY DE NUIT", 512, 150, 920 * 0.86, 128, "#F4F1E6");
    ecrire(c, "NE PAS TOUCHER", 512, 340, 920 * 0.86, 120, "#B8161C");
    ecrire(c, "LE CHIEN", 512, 488, 920 * 0.86, 132, "#B8161C");
    // petite silhouette de chien assis, barrée (pictogramme inventé)
    c.save();
    c.translate(880, 560);
    c.fillStyle = "#14141A";
    c.fillRect(-26, -40, 30, 40);
    c.fillRect(-6, -60, 20, 24);
    c.fillRect(-30, -10, 44, 12);
    c.restore();
  });
}
export const RATIO_GARE = 6;
export function texGare(): THREE.CanvasTexture {
  return texture("fe-gare", 1536, 256, (c) => {
    c.fillStyle = "#0E1E36";
    c.fillRect(0, 0, 1536, 256);
    ecrire(c, "GARE MARITIME", 768, 130, 1536 * 0.84, 170, "#FFE6B0", { halo: "rgba(255,200,110,0.9)" });
  });
}
/** Bandeau de la passerelle d'embarquement : « EMBARQUEMENT ». */
export const RATIO_EMB = 5;
export function texEmbarquement(): THREE.CanvasTexture {
  return texture("fe-emb", 1280, 256, (c) => {
    c.fillStyle = "#14264A";
    c.fillRect(0, 0, 1280, 256);
    ecrire(c, "EMBARQUEMENT", 640, 130, 1280 * 0.84, 150, "#F4F1E6");
  });
}

// ================================================================== La passerelle (poste de commande)
/** Horloge à LED vertes (rapport 2,6). */
export const RATIO_HORLOGE = 2.6;
export function texHorloge(h: string): THREE.CanvasTexture {
  return texture(`fe-horloge-${h}`, 520, 200, (c) => {
    c.fillStyle = "#050806";
    rr(c, 0, 0, 520, 200, 18);
    c.fill();
    ecrire(c, h, 260, 104, 520 * 0.84, 150, "#7CFF9A", { police: MONO, poids: "700", halo: "rgba(80,255,130,0.9)" });
  });
}
/** Écran de console : radar vert (k = 0) ou cap / compas ambre (k = 1). */
export function texEcran(k: number): THREE.CanvasTexture {
  return texture(`fe-ecran-${k}`, 384, 288, (c) => {
    c.fillStyle = "#030604";
    c.fillRect(0, 0, 384, 288);
    if (k === 0) {
      c.strokeStyle = "rgba(90,255,140,0.75)";
      c.lineWidth = 3;
      for (const r of [40, 80, 120]) {
        c.beginPath();
        c.arc(192, 144, r, 0, Math.PI * 2);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(72, 144);
      c.lineTo(312, 144);
      c.moveTo(192, 24);
      c.lineTo(192, 264);
      c.stroke();
      const g = c.createRadialGradient(192, 144, 0, 192, 144, 125);
      g.addColorStop(0, "rgba(90,255,140,0.35)");
      g.addColorStop(1, "rgba(90,255,140,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(192, 144);
      c.arc(192, 144, 125, -1.2, -0.5);
      c.fill();
      c.fillStyle = "#AFFFC8";
      for (const [x, y] of [[250, 90], [120, 200], [280, 210]]) c.fillRect(x, y, 7, 7);
    } else {
      c.fillStyle = "#FFB84A";
      c.font = `700 54px ${MONO}`;
      c.textAlign = "center";
      c.fillText("CAP 042", 192, 96);
      c.font = `700 40px ${MONO}`;
      c.fillText("00.0 NDS", 192, 166);
      c.strokeStyle = "rgba(255,184,74,0.8)";
      c.lineWidth = 3;
      c.strokeRect(40, 200, 304, 50);
      c.fillRect(44, 204, 60, 42);
    }
  });
}

// ================================================================== La médaille
/**
 * Étiquette ronde de la médaille, écrite au feutre noir par une enfant. `lisible` : le texte (gros plan) ; sinon un gribouillis
 * (sur les plans éloignés et la miniature, pour ne rien dévoiler).
 */
export function texMedaille(lisible: boolean): THREE.CanvasTexture {
  return texture(`fe-medaille-${lisible ? 1 : 0}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    // le disque doré (bord), l'étiquette blanche un peu jaunie
    const g = c.createRadialGradient(200, 180, 30, 256, 256, 256);
    g.addColorStop(0, "#FFE9A0");
    g.addColorStop(0.6, "#D9A63A");
    g.addColorStop(1, "#8A6418");
    c.fillStyle = g;
    c.beginPath();
    c.arc(256, 256, 254, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F6F1E2";
    c.beginPath();
    c.arc(256, 260, 214, 0, Math.PI * 2);
    c.fill();
    // l'anneau d'accroche
    c.strokeStyle = "#8A6418";
    c.lineWidth = 10;
    c.beginPath();
    c.arc(256, 20, 18, 0, Math.PI * 2);
    c.stroke();
    // taches et usure
    for (let i = 0; i < 18; i++) {
      c.fillStyle = `rgba(120,100,60,${0.05 + 0.08 * alea(i)})`;
      c.beginPath();
      c.arc(90 + alea(i * 3) * 330, 90 + alea(i * 7) * 330, 6 + 18 * alea(i * 11), 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#16141C";
    c.strokeStyle = "#16141C";
    if (!lisible) {
      // gribouillis : traits ondulés comme de l'écriture, illisibles
      c.lineWidth = 9;
      c.lineCap = "round";
      for (let l = 0; l < 4; l++) {
        const y = 170 + l * 62;
        const demi = [120, 150, 165, 95][l];
        c.beginPath();
        for (let x = -demi; x <= demi; x += 6) {
          const yy = y + 12 * Math.sin(x * 0.21 + l) * Math.sin(x * 0.05 + l * 2);
          if (x === -demi) c.moveTo(256 + x, yy);
          else c.lineTo(256 + x, yy);
        }
        c.stroke();
      }
      return;
    }
    // l'écriture : lettres capitales d'enfant, un peu penchées, irrégulières
    const lignes = ["SI TU ME", "TROUVES,", "RAMÈNE-MOI", "À LINA"];
    const ys = [158, 222, 290, 360];
    const largeurs = [300, 340, 372, 270];
    lignes.forEach((txt, li) => {
      const taille = ajuste(c, txt, largeurs[li] * 0.94, 66, FEUTRE, "700");
      c.font = `700 ${taille}px ${FEUTRE}`;
      const w = c.measureText(txt).width * 1.04;
      let x = 256 - w / 2;
      for (let i = 0; i < txt.length; i++) {
        const ch = txt[i];
        const lw = c.measureText(ch).width * 1.04;
        const k = li * 31 + i;
        c.save();
        c.translate(x + lw / 2, ys[li] + (alea(k) - 0.5) * 7);
        c.rotate((alea(k * 3) - 0.5) * 0.16 - 0.03);
        const s = 0.94 + 0.12 * alea(k * 5);
        c.scale(s, s);
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.lineWidth = 3.5;
        c.lineJoin = "round";
        c.strokeText(ch, 0, 0);
        c.fillText(ch, 0, 0);
        c.restore();
        x += lw;
      }
    });
    // un petit cœur dessiné à côté du prénom
    c.save();
    c.translate(398, 352);
    c.rotate(-0.15);
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, 14);
    c.bezierCurveTo(-26, -6, -12, -26, 0, -10);
    c.bezierCurveTo(12, -26, 26, -6, 0, 14);
    c.stroke();
    c.restore();
  });
}

// ================================================================== Ciel, lune, mer
export type Ciel = "nuit" | "passe" | "aube";
const CIELS: Record<Ciel, Array<[number, string]>> = {
  nuit: [[0, "#01030A"], [0.3, "#050C22"], [0.44, "#0C1A3C"], [0.495, "#1A2E5A"], [0.505, "#0A1630"], [0.6, "#040A18"], [1, "#02050C"]],
  passe: [[0, "#05080E"], [0.35, "#0E1622"], [0.47, "#1E2A38"], [0.5, "#2A3644"], [0.52, "#121A24"], [1, "#06090E"]],
  aube: [[0, "#1A2232"], [0.36, "#3A4A60"], [0.46, "#7A8898"], [0.5, "#A8B0B8"], [0.52, "#4A5868"], [1, "#1A222C"]],
};
export function texCiel(q: Ciel): THREE.CanvasTexture {
  return texture(`fe-ciel-${q}`, 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [k, col] of CIELS[q]) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    if (q !== "aube") {
      const n = q === "nuit" ? 520 : 200;
      for (let i = 0; i < n; i++) {
        c.fillStyle = `rgba(255,255,255,${(q === "nuit" ? 0.35 : 0.18) + 0.5 * alea(i * 11)})`;
        const s = alea(i * 13) > 0.93 ? 2.4 : 1.2;
        c.fillRect(alea(i * 3) * 1024, alea(i * 7 + 1) * 235, s, s);
      }
    }
    // quelques nuages bas, effilochés
    for (let i = 0; i < 9; i++) {
      const x = alea(i * 17) * 1024;
      const y = 150 + alea(i * 19) * 80;
      const gg = c.createRadialGradient(x, y, 0, x, y, 120);
      const col = q === "aube" ? "160,170,185" : "40,55,85";
      gg.addColorStop(0, `rgba(${col},0.35)`);
      gg.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gg;
      c.save();
      c.translate(x, y);
      c.scale(3.2, 0.5);
      c.translate(-x, -y);
      c.fillRect(x - 120, y - 120, 240, 240);
      c.restore();
    }
  });
}
export function texLune(): THREE.CanvasTexture {
  return texture("fe-lune", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,250,1)");
    g.addColorStop(0.38, "rgba(245,248,255,1)");
    g.addColorStop(0.42, "rgba(200,215,255,0.5)");
    g.addColorStop(0.7, "rgba(120,150,230,0.12)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(170,180,200,0.35)";
    for (const [x, y, r] of [[110, 112, 12], [146, 140, 9], [122, 150, 7], [140, 106, 6]]) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
}
/** Reflet de lune sur l'eau (paillettes, additif) : bande verticale de petits éclats. */
export function texPaillettes(): THREE.CanvasTexture {
  return texture("fe-paillettes", 256, 1024, (c) => {
    c.clearRect(0, 0, 256, 1024);
    for (let i = 0; i < 900; i++) {
      const y = alea(i * 3) * 1024;
      const k = y / 1024;
      const demi = 18 + 110 * k;
      const x = 128 + (alea(i * 5) - 0.5) * 2 * demi * (0.4 + 0.6 * alea(i * 9));
      const w = 4 + 18 * alea(i * 7) * (0.3 + k);
      const h = 1 + 2.5 * k;
      c.fillStyle = `rgba(235,240,255,${(0.25 + 0.7 * alea(i * 11)) * (1 - Math.abs(x - 128) / (demi + 1)) ** 0.5})`;
      c.fillRect(x - w / 2, y, w, h);
    }
  });
}
/** Mousse du sillage (bande d'écume, alpha). */
export function texSillage(): THREE.CanvasTexture {
  return texture("fe-sillage", 256, 512, (c) => {
    c.clearRect(0, 0, 256, 512);
    for (let i = 0; i < 520; i++) {
      const y = alea(i * 3) * 512;
      const k = y / 512;
      const demi = 40 + 80 * k;
      const x = 128 + (alea(i * 5) - 0.5) * 2 * demi;
      const r = 3 + 12 * alea(i * 7);
      const a = (0.5 - 0.35 * k) * (1 - Math.abs(x - 128) / (demi + 4));
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(235,245,255,${a})`);
      g.addColorStop(1, "rgba(235,245,255,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
}
/** Faisceau tournant du phare (horizontal, additif, rapport 0,25). */
export { meler as melerCouleur };
