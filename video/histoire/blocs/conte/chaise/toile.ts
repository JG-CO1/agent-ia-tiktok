/**
 * « Règle n°18 » (chaise) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde « fleurs ».
 * Ici : texte d'accroche ; panneau « RÈGLE N°18 : UNE CHAISE VIDE À CHAQUE TABLE » ; affiche « RÈGLE N°19 / DEMAIN » ; plaques des boîtes aux
 * lettres (le dernier prénom s'écrit tout seul, en doré) ; ÉCLAT bleu (bord déchiqueté) ; étoile gravée ; cadrans ; pavés, planches.
 * Tout texte est MESURÉ (≤ 86 % de la largeur de sa texture).
 */
import * as THREE from "three";
import { POLICE, texture, texVisage, type VisageSpec } from "../fleurs/toile";
import { RATIO_ENSEIGNE, texEnseigne } from "../parapluie/toile";
import { texHalo, texHaloChaud } from "../maisons/toile";
export { RATIO_ENSEIGNE, texEnseigne, texHalo, texHaloChaud, texVisage, type VisageSpec };

type Ctx = CanvasRenderingContext2D;
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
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
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900): void {
  let t = max;
  c.font = `${poids} ${t}px ${POLICE}`;
  while (c.measureText(texte).width > largeur && t > 8) c.font = `${poids} ${--t}px ${POLICE}`;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, contour?: [string, number]) {
  ajuste(c, texte, largeur, max);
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
function etoile(c: Ctx, cx: number, cy: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.45 : r;
    c.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
  }
  c.closePath();
}
/** Pictogramme : une chaise de profil. */
function pictoChaise(c: Ctx, cx: number, cy: number, s: number, col: string) {
  c.fillStyle = col;
  rr(c, cx - s * 0.5, cy - s, s * 0.16, s * 2, 6);
  c.fill();
  rr(c, cx - s * 0.5, cy - s * 0.05, s, s * 0.18, 6);
  c.fill();
  rr(c, cx + s * 0.34, cy, s * 0.16, s, 6);
  c.fill();
}

export const RATIO_ACCROCHE = 1024 / 520;
export const texAccroche = (): THREE.CanvasTexture =>
  texture("ch-accroche", 1024, 520, (c) => {
    c.clearRect(0, 0, 1024, 520);
    ecrire(c, "RÈGLE N°18", 512, 105, 860, 150, "#FFC21C", ["#0E1630", 26]);
    ecrire(c, "GARDE TOUJOURS", 512, 265, 860, 112, "#FFFFFF", ["#0E1630", 24]);
    ecrire(c, "UNE CHAISE VIDE", 512, 405, 860, 112, "#FFFFFF", ["#0E1630", 24]);
  });

export const RATIO_P18 = 1024 / 720;
export const texPanneau18 = (): THREE.CanvasTexture =>
  texture("ch-p18", 1024, 720, (c) => {
    c.fillStyle = "#F6EEDA";
    c.fillRect(0, 0, 1024, 720);
    c.fillStyle = "#1B5FC4";
    rr(c, 20, 20, 984, 680, 30);
    c.fill();
    c.strokeStyle = "#F6EEDA";
    c.lineWidth = 8;
    rr(c, 46, 46, 932, 628, 22);
    c.stroke();
    ecrire(c, "RÈGLE N°18", 512, 180, 800, 165, "#FFC21C");
    ecrire(c, "UNE CHAISE VIDE", 512, 345, 840, 110, "#FFFFFF");
    ecrire(c, "À CHAQUE TABLE", 512, 465, 840, 110, "#FFFFFF");
    pictoChaise(c, 512, 595, 52, "#9CCBFF");
  });
export const texAffiche19 = (): THREE.CanvasTexture =>
  texture("ch-a19", 1024, 720, (c) => {
    c.fillStyle = "#F6EEDA";
    c.fillRect(0, 0, 1024, 720);
    c.strokeStyle = "#B4232E";
    c.lineWidth = 24;
    c.strokeRect(30, 30, 964, 660);
    c.lineWidth = 6;
    c.strokeRect(62, 62, 900, 596);
    ecrire(c, "RÈGLE N°19", 512, 215, 800, 175, "#B4232E");
    c.fillStyle = "#1A1A22";
    c.fillRect(212, 335, 600, 10);
    ecrire(c, "DEMAIN", 512, 470, 760, 190, "#1A1A22");
    ecrire(c, "?", 512, 605, 200, 90, "#B4232E");
  });

/** Plaque d'une boîte aux lettres ; `n` = lettres écrites du dernier prénom (dorées si `frais`). */
export const RATIO_PLAQUE = 640 / 460;
export const texPlaque = (noms: string[], n: number, frais: boolean): THREE.CanvasTexture =>
  texture(`ch-bal|${noms.join(",")}|${n}|${frais ? 1 : 0}`, 640, 460, (c) => {
    c.fillStyle = "#F6EEDA";
    rr(c, 0, 0, 640, 460, 30);
    c.fill();
    c.strokeStyle = "#5A3A24";
    c.lineWidth = 12;
    rr(c, 14, 14, 612, 432, 22);
    c.stroke();
    const l = noms.length;
    const pas = 380 / Math.max(2, l);
    const taille = l <= 2 ? 150 : l === 3 ? 116 : 92;
    noms.forEach((nom, i) => {
      const y = 230 + (i - (l - 1) / 2) * pas;
      const der = i === l - 1;
      ajuste(c, nom, 520, taille);
      if (!der || !frais) {
        ecrire(c, nom, 320, y, 520, taille, "#3A2A20");
        return;
      }
      // écriture progressive : lettres dorées, posées de gauche à droite
      const larg = c.measureText(nom).width;
      c.textAlign = "left";
      c.textBaseline = "middle";
      c.shadowColor = "#FFB020";
      c.shadowBlur = 26;
      c.lineJoin = "round";
      c.strokeStyle = "#7A3E00";
      c.lineWidth = 14;
      c.strokeText(nom.slice(0, n), 320 - larg / 2, y);
      c.shadowBlur = 0;
      c.fillStyle = "#FFA400";
      c.fillText(nom.slice(0, n), 320 - larg / 2, y);
    });
  });

/** Le bleu sous la peinture. */
export const BLEU_VIF = "#0B57F0";
/** ÉCLAT : zone bleue au bord déchiqueté (fond transparent). `couv` = part de la latte découverte (0..1), `g` = graine. */
export const texEclat = (couv: number, g: number, sombre = false): THREE.CanvasTexture => {
  const q = Math.round(couv * 12) / 12;
  return texture(`ch-eclat|${q}|${g}|${sombre ? 1 : 0}`, 768, 288, (c) => {
    c.clearRect(0, 0, 768, 288);
    if (q <= 0) return;
    const cx = 384 + (al(g) - 0.5) * 140 * (1 - q);
    const w = 768 * q * 0.52;
    const n = 26;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = 0.82 + 0.3 * al(i * 3.7 + g * 11);
      // forme de grand éclat : large, presque toute la hauteur de la latte
      pts.push([cx + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.75) * w * r, 144 + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.7) * (q > 0.8 ? 190 : 128) * r]);
    }
    const trace = () => {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
    };
    // l'épaisseur de la peinture marron (ombre), le liseré d'apprêt clair, puis le bleu
    c.lineJoin = "miter";
    trace();
    c.strokeStyle = "#2A1408";
    c.lineWidth = 24;
    c.stroke();
    trace();
    c.strokeStyle = sombre ? "#B08A60" : "#F2DCB4";
    c.lineWidth = 12;
    c.stroke();
    trace();
    c.fillStyle = sombre ? "#1C120E" : BLEU_VIF;
    c.fill();
    if (sombre) return;
    c.save();
    trace();
    c.clip();
    for (let i = 0; i < 26; i++) {
      c.fillStyle = i % 2 ? "rgba(90,160,255,0.28)" : "rgba(0,40,160,0.3)";
      c.fillRect(al(i * 2.3 + g) * 768, al(i * 5.1 + g) * 288, 120 + 200 * al(i), 3 + 5 * al(i * 7));
    }
    c.restore();
  });
};
export const texEtoile = (): THREE.CanvasTexture =>
  texture("ch-etoile", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    etoile(c, 131, 135, 104);
    c.fillStyle = "rgba(255,214,160,0.75)";
    c.fill();
    etoile(c, 126, 130, 98);
    c.fillStyle = "#2E160A";
    c.fill();
  });
/** Cadran d'horloge (sans aiguilles). */
export const texCadran = (fond: string): THREE.CanvasTexture =>
  texture(`ch-cadran|${fond}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = fond;
    c.beginPath();
    c.arc(128, 128, 126, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#2A2220";
    for (let i = 0; i < 12; i++) {
      c.save();
      c.translate(128, 128);
      c.rotate((i * Math.PI) / 6);
      c.fillRect(-5, -114, 10, i % 3 ? 18 : 32);
      c.restore();
    }
  });
/** Motif des pulls de Noël (dix pulls assortis). */
const PULLS: Array<[string, string]> = [["#C8202E", "#FFFFFF"], ["#1F7A44", "#FFD040"], ["#2A56B8", "#FFFFFF"], ["#E87A1E", "#3A2418"], ["#7A2E8A", "#FFD0EA"], ["#F0C020", "#C8202E"], ["#1E9A9A", "#FFFFFF"], ["#E0508A", "#FFFFFF"], ["#3A3A46", "#FF5040"], ["#F4F0E6", "#C8202E"]];
export const couleurPull = (n: number) => PULLS[((n % 10) + 10) % 10][0];
export const texPull = (n: number): THREE.CanvasTexture =>
  texture(`ch-pull|${n}`, 256, 280, (c) => {
    const [a, b] = PULLS[((n % 10) + 10) % 10];
    c.fillStyle = a;
    c.fillRect(0, 0, 256, 280);
    c.fillStyle = b;
    for (const y of [22, 244]) for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(i * 30, y + 14);
      c.lineTo(i * 30 + 15, y - 8);
      c.lineTo(i * 30 + 30, y + 14);
      c.fill();
    }
    if (n % 3 === 0) {
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.moveTo(128, 60 + k * 34);
        c.lineTo(128 - 34 - k * 14, 116 + k * 34);
        c.lineTo(128 + 34 + k * 14, 116 + k * 34);
        c.fill();
      }
    } else if (n % 3 === 1) {
      etoile(c, 128, 135, 74);
      c.fill();
    } else {
      for (let k = 0; k < 6; k++) {
        c.save();
        c.translate(128, 135);
        c.rotate((k * Math.PI) / 3);
        c.fillRect(-6, -72, 12, 72);
        c.fillRect(-22, -52, 44, 9);
        c.restore();
      }
    }
  });
/** Petite photo encadrée d'un Noël (deux visages, pulls assortis). */
export const texPhoto = (n: number): THREE.CanvasTexture =>
  texture(`ch-photo|${n}`, 200, 160, (c) => {
    c.fillStyle = "#F4E6C8";
    c.fillRect(0, 0, 200, 160);
    c.fillStyle = "#2E6A44";
    c.beginPath();
    c.moveTo(100, 14);
    c.lineTo(66, 104);
    c.lineTo(134, 104);
    c.fill();
    for (const [x, p, h] of [[56, "#F0C6A0", "#8A4A2A"], [144, "#E8B890", "#4A3A30"]] as Array<[number, string, string]>) {
      c.fillStyle = couleurPull(n);
      c.fillRect(x - 32, 98, 64, 62);
      c.fillStyle = p;
      c.fillRect(x - 24, 50, 48, 48);
      c.fillStyle = h;
      c.fillRect(x - 26, 42, 52, 14);
      c.fillStyle = "#2A1E22";
      c.fillRect(x - 13, 68, 6, 8);
      c.fillRect(x + 7, 68, 6, 8);
      c.fillRect(x - 10, 84, 20, 4);
    }
  });

// ------------------------------------------------------------------ Sols
export const texPaves = (rep: [number, number]): THREE.CanvasTexture =>
  texture("ch-paves", 512, 512, (c) => {
    c.fillStyle = "#7A7068";
    c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 8; j++) for (let i = -1; i <= 8; i++) {
      const g = 142 + Math.round(al(i * 13 + j * 7) * 36);
      c.fillStyle = `rgb(${g},${g - 8},${g - 18})`;
      rr(c, i * 64 + (j % 2 ? 32 : 0) + 3, j * 64 + 3, 58, 58, 10);
      c.fill();
    }
  }, rep);
export const texPlanches = (rep: [number, number], a: string, b: string): THREE.CanvasTexture =>
  texture(`ch-pl|${a}`, 512, 512, (c) => {
    c.fillStyle = a;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = `rgba(${al(i * 3) > 0.5 ? "255,235,200" : "40,20,8"},${0.05 + 0.08 * al(i * 7)})`;
      c.fillRect(0, i * 64, 512, 64);
      c.fillStyle = b;
      c.fillRect(0, i * 64, 512, 4);
      c.fillRect(al(i * 5) * 500, i * 64, 4, 64);
      for (let k = 0; k < 5; k++) {
        c.fillStyle = "rgba(60,30,12,0.13)";
        c.fillRect(al(i * 9 + k) * 512, i * 64 + 10 + k * 11, 90 + 160 * al(i + k * 3), 3);
      }
    }
  }, rep);
