/**
 * « Règle n°17 » (parapluie) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde
 * « fleurs ». Ici : texte d'accroche ; panneau « RÈGLE N°17 : ON NE TIENT JAMAIS SON PROPRE PARAPLUIE » (pictogramme : deux parapluies
 * croisés) ; affiche « RÈGLE N°18 / DEMAIN » ; enseignes (BOULANGERIE, FLEURISTE, ÉCOLE) ; vitrines (pains, fleurs) ; plaque du numéro 8 ;
 * le PANSEMENT beige au petit cœur dessiné au feutre ; pavés mouillés de la rue ; sol de la cour.
 * Tout texte est MESURÉ (≤ 86 % de la largeur de sa texture).
 */
import * as THREE from "three";
import { POLICE, texture, texVisage, type VisageSpec } from "../fleurs/toile";
import { texHalo, texHaloChaud } from "../maisons/toile";

export { texHalo, texHaloChaud, texVisage, type VisageSpec };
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
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900, police = POLICE): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, poids = 900, police = POLICE) {
  ajuste(c, texte, largeur, max, poids, police);
  c.fillStyle = couleur;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(texte, cx, cy);
}
function ecrireContour(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, contour: string, ep: number) {
  ajuste(c, texte, largeur, max);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.strokeStyle = contour;
  c.lineWidth = ep;
  c.strokeText(texte, cx, cy);
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
}
function coeur(c: Ctx, cx: number, cy: number, s: number) {
  c.beginPath();
  c.moveTo(cx, cy + s * 0.45);
  c.bezierCurveTo(cx - s * 0.9, cy - s * 0.15, cx - s * 0.45, cy - s * 0.85, cx, cy - s * 0.35);
  c.bezierCurveTo(cx + s * 0.45, cy - s * 0.85, cx + s * 0.9, cy - s * 0.15, cx, cy + s * 0.45);
}
/** Pictogramme : un parapluie ouvert (toile en demi-disque festonné, tige, crosse). */
function pictoParapluie(c: Ctx, cx: number, cy: number, s: number, toile: string, trait: string, ang = 0) {
  c.save();
  c.translate(cx, cy);
  c.rotate(ang);
  c.fillStyle = toile;
  c.beginPath();
  c.arc(0, 0, s, Math.PI, 0);
  for (let k = 0; k < 4; k++) {
    const x1 = s - (k * 2 * s) / 4;
    c.arc(x1 - s / 4, 0, s / 4, 0, Math.PI, true);
  }
  c.fill();
  c.strokeStyle = trait;
  c.lineWidth = s * 0.08;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(0, -s * 1.05);
  c.lineTo(0, s * 0.95);
  c.arc(-s * 0.16, s * 0.95, s * 0.16, 0, Math.PI);
  c.stroke();
  c.restore();
}

// ------------------------------------------------------------------ Accroche (collée à la caméra)
export const RATIO_ACCROCHE = 1024 / 520;
export function texAccroche(): THREE.CanvasTexture {
  return texture("pa-accroche", 1024, 520, (c) => {
    c.clearRect(0, 0, 1024, 520);
    ecrireContour(c, "RÈGLE N°17", 512, 105, 860, 150, "#FFC21C", "#0E1630", 26);
    ecrireContour(c, "NE TIENS JAMAIS", 512, 265, 860, 112, "#FFFFFF", "#0E1630", 24);
    ecrireContour(c, "TON PARAPLUIE", 512, 405, 860, 112, "#FFFFFF", "#0E1630", 24);
  });
}

// ------------------------------------------------------------------ Panneau « RÈGLE N°17 »
export const RATIO_P17 = 1024 / 720;
export function texPanneau17(): THREE.CanvasTexture {
  return texture("pa-p17", 1024, 720, (c) => {
    const w = 1024;
    const h = 720;
    c.fillStyle = "#F4EEDC";
    rr(c, 0, 0, w, h, 40);
    c.fill();
    c.fillStyle = "#1F4E7A";
    rr(c, 18, 18, w - 36, h - 36, 32);
    c.fill();
    c.strokeStyle = "#F4EEDC";
    c.lineWidth = 8;
    rr(c, 44, 44, w - 88, h - 88, 24);
    c.stroke();
    ecrire(c, "RÈGLEMENT DE LA VILLE", w / 2, 110, 600, 44, "#F4EEDC", 800);
    ecrire(c, "RÈGLE N°17", w / 2, 230, 800, 160, "#FFC21C");
    ecrire(c, "ON NE TIENT JAMAIS", w / 2, 380, 840, 92, "#FFFFFF");
    ecrire(c, "SON PROPRE PARAPLUIE", w / 2, 480, 840, 92, "#FFFFFF");
    // deux parapluies croisés
    pictoParapluie(c, w / 2 - 70, 612, 62, "#FFC21C", "#F4EEDC", -0.35);
    pictoParapluie(c, w / 2 + 70, 612, 62, "#E8484A", "#F4EEDC", 0.35);
  });
}

// ------------------------------------------------------------------ Affiche « RÈGLE N°18 / DEMAIN »
export const RATIO_A18 = 720 / 960;
export function texAffiche18(): THREE.CanvasTexture {
  return texture("pa-a18", 720, 960, (c) => {
    c.fillStyle = "#F6EEDA";
    c.fillRect(0, 0, 720, 960);
    for (let i = 0; i < 400; i++) {
      c.fillStyle = `rgba(110,120,150,${0.04 + 0.05 * al(i)})`;
      c.fillRect(al(i * 1.7) * 720, al(i * 2.3) * 960, 3, 5);
    }
    c.strokeStyle = "#1F4E7A";
    c.lineWidth = 26;
    c.strokeRect(30, 30, 660, 900);
    c.lineWidth = 6;
    c.strokeRect(62, 62, 596, 836);
    ecrire(c, "RÈGLE", 360, 220, 500, 130, "#1A1A22");
    ecrire(c, "N°18", 360, 395, 520, 210, "#C8203A");
    c.fillStyle = "#1F4E7A";
    c.fillRect(150, 530, 420, 10);
    ecrire(c, "DEMAIN", 360, 650, 520, 140, "#1A1A22");
    ecrire(c, "?", 360, 800, 200, 110, "#C8203A");
    c.fillStyle = "rgba(240,236,210,0.85)";
    for (const [x, y, a] of [[60, 40, -0.5], [660, 40, 0.5], [60, 920, 0.5], [660, 920, -0.5]] as Array<[number, number, number]>) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillRect(-60, -16, 120, 32);
      c.restore();
    }
  });
}

// ------------------------------------------------------------------ Enseignes, vitrines, plaque du 8
export const RATIO_ENSEIGNE = 1024 / 200;
export function texEnseigne(nom: string, fond: string, encre: string): THREE.CanvasTexture {
  return texture(`pa-ens|${nom}|${fond}`, 1024, 200, (c) => {
    c.fillStyle = fond;
    rr(c, 0, 0, 1024, 200, 26);
    c.fill();
    c.strokeStyle = encre;
    c.lineWidth = 8;
    rr(c, 14, 14, 996, 172, 18);
    c.stroke();
    ecrire(c, nom, 512, 104, 860, 120, encre);
  });
}
export function texVitrine(quoi: "pains" | "fleurs"): THREE.CanvasTexture {
  return texture(`pa-vit|${quoi}`, 512, 256, (c) => {
    c.fillStyle = quoi === "pains" ? "#E8C890" : "#DDEEDD";
    c.fillRect(0, 0, 512, 256);
    for (const y of [80, 170]) {
      c.fillStyle = "#8A6A44";
      c.fillRect(0, y + 30, 512, 10);
      for (let i = 0; i < 9; i++) {
        const x = 30 + i * 55;
        if (quoi === "pains") {
          c.fillStyle = ["#C88A3A", "#B8743A", "#D8A050"][i % 3];
          c.beginPath();
          c.ellipse(x, y + 12, 24, 14 + (i % 2) * 4, 0, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = "rgba(255,240,200,0.6)";
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(x - 10, y + 6);
          c.lineTo(x + 8, y + 2);
          c.stroke();
        } else {
          c.fillStyle = "#3A7A3A";
          c.fillRect(x - 3, y - 10, 6, 40);
          c.fillStyle = ["#E8404A", "#F2C230", "#E870A8", "#8A5AC8", "#F4F0E6"][i % 5];
          for (let k = 0; k < 4; k++) {
            c.beginPath();
            c.arc(x + Math.cos(k * 1.6) * 9, y - 14 + Math.sin(k * 1.6) * 9, 9, 0, Math.PI * 2);
            c.fill();
          }
        }
      }
    }
  });
}
export function texHuit(): THREE.CanvasTexture {
  return texture("pa-8", 256, 256, (c) => {
    c.fillStyle = "#F4F0E6";
    rr(c, 0, 0, 256, 256, 40);
    c.fill();
    c.strokeStyle = "#1F4E7A";
    c.lineWidth = 14;
    rr(c, 14, 14, 228, 228, 30);
    c.stroke();
    ecrire(c, "8", 128, 136, 200, 210, "#1F4E7A");
  });
}

// ------------------------------------------------------------------ Le pansement (beige, petit cœur dessiné au feutre)
export function texPansement(): THREE.CanvasTexture {
  return texture("pa-pansement", 512, 200, (c) => {
    c.clearRect(0, 0, 512, 200);
    c.fillStyle = "#E8C49A";
    rr(c, 4, 20, 504, 160, 70);
    c.fill();
    // petits trous d'aération
    c.fillStyle = "rgba(150,100,60,0.35)";
    for (let i = 0; i < 14; i++) for (const y of [50, 150]) {
      c.beginPath();
      c.arc(40 + i * 33, y, 4, 0, Math.PI * 2);
      c.fill();
    }
    // la compresse au milieu
    c.fillStyle = "#F4E6D2";
    rr(c, 170, 46, 172, 108, 14);
    c.fill();
    // le petit cœur, au feutre rouge, un peu tremblé (dessiné par une enfant de cinq ans)
    c.strokeStyle = "#D0202E";
    c.lineWidth = 9;
    c.lineJoin = "round";
    coeur(c, 256, 106, 70);
    c.stroke();
    c.fillStyle = "rgba(208,32,46,0.55)";
    coeur(c, 256, 106, 70);
    c.fill();
  });
}

// ------------------------------------------------------------------ Sols
/** Pavés mouillés (rue) : `rep` répétitions. */
export function texPaves(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "pa-paves",
    512,
    512,
    (c) => {
      c.fillStyle = "#2A2C32";
      c.fillRect(0, 0, 512, 512);
      const n = 8;
      const s = 512 / n;
      for (let j = 0; j < n; j++)
        for (let i = -1; i <= n; i++) {
          const x = i * s + (j % 2 ? s / 2 : 0);
          const g = 58 + Math.round(al(i * 13 + j * 7) * 30);
          c.fillStyle = `rgb(${g},${g + 2},${g + 8})`;
          rr(c, x + 3, j * s + 3, s - 6, s - 6, 10);
          c.fill();
          c.fillStyle = "rgba(200,215,240,0.10)";
          rr(c, x + 8, j * s + 6, s - 22, 10, 5);
          c.fill();
        }
    },
    rep,
  );
}
/** Sol de la cour d'école (bitume gris, lignes de jeu). */
export function texCour(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "pa-cour",
    256,
    256,
    (c) => {
      c.fillStyle = "#4A4E56";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 600; i++) {
        c.fillStyle = `rgba(${al(i) > 0.5 ? "255,255,255" : "0,0,0"},0.06)`;
        c.fillRect(al(i * 3.1) * 256, al(i * 5.7) * 256, 3, 3);
      }
    },
    rep,
  );
}
