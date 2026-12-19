/**
 * « Règle n°15 » (meches) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde « fleurs ».
 * Ici : texte d'accroche ; plaque émaillée lie-de-vin « RÈGLE N°15 : UNE PEUR = UNE MÈCHE BLANCHE » (pictogramme : une tête et sa mèche) ;
 * affiche « RÈGLE N°16 / DEMAIN » ; cadran de la mesureuse (99 % / 98 %) ; pages du carnet de Sacha (dates, dessins du toit, du lac, du vélo,
 * mèche blanche scotchée) et sa couverture bleue ; inscriptions du bus blanc « MAISON DU CALME » ; pavés, tuiles, briques, glace et fissures,
 * herbe d'automne, feuilles mortes, papier peint, carrelage.
 * Tout texte est MESURÉ (≤ 86 % de la largeur de sa texture).
 */
import * as THREE from "three";
import { POLICE, texture, texVisage, type VisageSpec } from "../fleurs/toile";
import { texEtoile, texHalo } from "../plomb/toile";
import { texHaloChaud } from "../bougies/toile";

export { texEtoile, texHalo, texHaloChaud, texVisage, type VisageSpec };
type Ctx = CanvasRenderingContext2D;
const PI = Math.PI;
const MAIN = `"Comic Sans MS", "Segoe Print", "Chalkboard SE", ${POLICE}`;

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
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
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
const hx = (t: string) => [parseInt(t.slice(1, 3), 16), parseInt(t.slice(3, 5), 16), parseInt(t.slice(5, 7), 16)];
const rgb = (t: string, s: number) => {
  const [r, g, b] = hx(t);
  return `rgb(${Math.round(Math.min(255, r * s))},${Math.round(Math.min(255, g * s))},${Math.round(Math.min(255, b * s))})`;
};
/** Pictogramme : une tête cubique de profil 3/4, cheveux sombres et UNE mèche blanche (centre cx, cy ; taille s). */
function teteMeche(c: Ctx, cx: number, cy: number, s: number, peau: string, cheveux: string, meche: string) {
  c.fillStyle = peau;
  rr(c, cx - s / 2, cy - s / 2, s, s, s * 0.08);
  c.fill();
  c.fillStyle = cheveux;
  rr(c, cx - s * 0.56, cy - s * 0.66, s * 1.12, s * 0.36, s * 0.08);
  c.fill();
  c.fillRect(cx - s * 0.56, cy - s * 0.5, s * 0.16, s * 0.55);
  c.fillStyle = meche;
  c.fillRect(cx + s * 0.02, cy - s * 0.68, s * 0.2, s * 0.5);
  c.fillStyle = "#2A1E22";
  c.beginPath();
  c.arc(cx - s * 0.16, cy + s * 0.02, s * 0.07, 0, PI * 2);
  c.arc(cx + s * 0.2, cy + s * 0.02, s * 0.07, 0, PI * 2);
  c.fill();
  c.strokeStyle = "#2A1E22";
  c.lineWidth = s * 0.05;
  c.beginPath();
  c.arc(cx + 0.02 * s, cy + s * 0.3, s * 0.1, PI * 1.1, PI * 1.9);
  c.stroke();
}

// ------------------------------------------------------------------ Accroche (collée à la caméra)
export const RATIO_ACCROCHE = 1024 / 520;
export function texAccroche(): THREE.CanvasTexture {
  return texture("me-accroche", 1024, 520, (c) => {
    c.clearRect(0, 0, 1024, 520);
    ecrireContour(c, "RÈGLE N°15", 512, 105, 860, 150, "#FF5A4A", "#1A0E12", 26);
    ecrireContour(c, "UNE PEUR =", 512, 265, 860, 116, "#FFFFFF", "#1A0E12", 24);
    ecrireContour(c, "UNE MÈCHE BLANCHE", 512, 405, 860, 116, "#FFFFFF", "#1A0E12", 24);
  });
}

// ------------------------------------------------------------------ Plaque « RÈGLE N°15 » (sur la place)
export const RATIO_P15 = 1024 / 760;
export function texPanneau15(): THREE.CanvasTexture {
  return texture("me-p15", 1024, 760, (c) => {
    const w = 1024;
    const h = 760;
    c.fillStyle = "#F1E6CE";
    rr(c, 0, 0, w, h, 44);
    c.fill();
    c.fillStyle = "#7A1E2E";
    rr(c, 20, 20, w - 40, h - 40, 34);
    c.fill();
    c.strokeStyle = "#F1E6CE";
    c.lineWidth = 8;
    rr(c, 46, 46, w - 92, h - 92, 24);
    c.stroke();
    ecrire(c, "RÈGLEMENT DE LA VILLE", w / 2, 118, 600, 44, "#F1E6CE", 800);
    ecrire(c, "RÈGLE N°15", w / 2, 248, 800, 168, "#FFD34A");
    ecrire(c, "UNE PEUR =", w / 2, 410, 600, 104, "#FFFFFF");
    ecrire(c, "UNE MÈCHE BLANCHE", w / 2, 540, 800, 100, "#FFFFFF");
    teteMeche(c, 186, 650, 76, "#F2C8A2", "#3A2418", "#FFFFFF");
    teteMeche(c, w - 186, 650, 76, "#F2C8A2", "#E8E8E2", "#FFFFFF");
    c.fillStyle = "#F1E6CE";
    c.beginPath();
    c.moveTo(450, 640);
    c.lineTo(560, 640);
    c.lineTo(560, 618);
    c.lineTo(600, 652);
    c.lineTo(560, 686);
    c.lineTo(560, 664);
    c.lineTo(450, 664);
    c.fill();
  });
}

// ------------------------------------------------------------------ Affiche « RÈGLE N°16 / DEMAIN »
export const RATIO_A16 = 720 / 960;
export function texAffiche16(): THREE.CanvasTexture {
  return texture("me-a16", 720, 960, (c) => {
    c.fillStyle = "#F6EEDA";
    c.fillRect(0, 0, 720, 960);
    for (let i = 0; i < 400; i++) {
      c.fillStyle = `rgba(150,120,80,${0.04 + 0.05 * al(i)})`;
      c.fillRect(al(i * 1.7) * 720, al(i * 2.3) * 960, 3, 3);
    }
    c.strokeStyle = "#7A1E2E";
    c.lineWidth = 26;
    c.strokeRect(30, 30, 660, 900);
    c.lineWidth = 6;
    c.strokeRect(62, 62, 596, 836);
    ecrire(c, "RÈGLE", 360, 230, 500, 130, "#2A1A1E");
    ecrire(c, "N°16", 360, 400, 520, 200, "#C8202E");
    c.fillStyle = "#7A1E2E";
    c.fillRect(150, 530, 420, 10);
    ecrire(c, "DEMAIN", 360, 650, 520, 140, "#2A1A1E");
    ecrire(c, "?", 360, 800, 200, 110, "#C8202E");
    // ruban adhésif aux coins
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

// ------------------------------------------------------------------ Cadran de l'appareil de la mesureuse
export const RATIO_CADRAN = 1;
/** Cadran rond : graduations de 0 à 100 %, aiguille sur `n` %, gros chiffres « n % » ; texte rouge au-delà de 95. */
export function texCadran(n: number): THREE.CanvasTexture {
  return texture(`me-cadran|${n}`, 512, 512, (c) => {
    c.fillStyle = "#1A1C22";
    c.fillRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 230, 20, 256, 256, 250);
    g.addColorStop(0, "#FFFDF4");
    g.addColorStop(1, "#E6DECA");
    c.fillStyle = g;
    c.beginPath();
    c.arc(256, 256, 236, 0, PI * 2);
    c.fill();
    // arc de graduations (de -210° à 30°)
    const a0 = PI * (7 / 6);
    const a1 = PI * (-1 / 6);
    const ang = (p: number) => a0 + (a1 - a0) * (p / 100);
    c.lineCap = "round";
    for (let p = 0; p <= 100; p += 5) {
      const a = ang(p);
      const r0 = p % 25 === 0 ? 170 : 186;
      c.strokeStyle = p >= 90 ? "#C8202E" : "#2A2A30";
      c.lineWidth = p % 25 === 0 ? 10 : 6;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * r0, 256 - Math.sin(a) * r0);
      c.lineTo(256 + Math.cos(a) * 214, 256 - Math.sin(a) * 214);
      c.stroke();
    }
    c.strokeStyle = "rgba(200,32,46,0.85)";
    c.lineWidth = 16;
    c.beginPath();
    c.arc(256, 256, 200, -ang(90), -ang(100), false);
    c.stroke();
    // aiguille
    const a = ang(n);
    c.strokeStyle = "#B01A26";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(256 - Math.cos(a) * 30, 256 + Math.sin(a) * 30);
    c.lineTo(256 + Math.cos(a) * 196, 256 - Math.sin(a) * 196);
    c.stroke();
    c.fillStyle = "#2A2A30";
    c.beginPath();
    c.arc(256, 256, 22, 0, PI * 2);
    c.fill();
    // chiffres
    c.fillStyle = "#1A1C22";
    rr(c, 106, 300, 300, 140, 20);
    c.fill();
    ecrire(c, `${n} %`, 256, 372, 270, 120, n >= 99 ? "#FF4A4A" : "#FFD34A");
  });
}

// ------------------------------------------------------------------ Le carnet de Sacha
/** Couverture bleue (toile, élastique, étiquette « SACHA »). */
export const RATIO_CARNET = 512 / 680;
export function texCouverture(): THREE.CanvasTexture {
  return texture("me-couv", 512, 680, (c) => {
    c.fillStyle = "#2A4E8E";
    c.fillRect(0, 0, 512, 680);
    for (let i = 0; i < 700; i++) {
      c.fillStyle = `rgba(255,255,255,${0.03 + 0.04 * al(i)})`;
      c.fillRect(al(i * 1.3) * 512, al(i * 2.9) * 680, 2, 2);
    }
    c.fillStyle = "#F2EAD6";
    rr(c, 110, 150, 292, 120, 12);
    c.fill();
    ecrire(c, "SACHA", 256, 212, 240, 78, "#2A2A3A", 700, MAIN);
    c.fillStyle = "#1A1A22";
    c.fillRect(430, 0, 26, 680);
  });
}
/** Dessin d'enfant : le toit (maison, un bonhomme dessus), le lac (vagues de glace, bonhomme), le vélo (bonhomme qui descend une pente). */
function dessin(c: Ctx, quoi: "toit" | "lac" | "velo", x: number, y: number, s: number) {
  c.strokeStyle = "#2A3A8A";
  c.lineWidth = 7;
  c.lineCap = "round";
  c.lineJoin = "round";
  const bonhomme = (bx: number, by: number, k = 1) => {
    c.beginPath();
    c.arc(bx, by - 46 * k, 13 * k, 0, PI * 2);
    c.moveTo(bx, by - 33 * k);
    c.lineTo(bx, by - 8 * k);
    c.moveTo(bx - 20 * k, by - 28 * k);
    c.lineTo(bx + 20 * k, by - 22 * k);
    c.moveTo(bx, by - 8 * k);
    c.lineTo(bx - 13 * k, by + 12 * k);
    c.moveTo(bx, by - 8 * k);
    c.lineTo(bx + 13 * k, by + 12 * k);
    c.stroke();
  };
  if (quoi === "toit") {
    c.beginPath();
    c.rect(x - 90 * s, y - 10 * s, 180 * s, 110 * s);
    c.moveTo(x - 110 * s, y - 10 * s);
    c.lineTo(x, y - 80 * s);
    c.lineTo(x + 110 * s, y - 10 * s);
    c.stroke();
    bonhomme(x + 20 * s, y - 70 * s, s);
    c.strokeStyle = "#C8202E";
    c.beginPath();
    c.moveTo(x + 70 * s, y - 120 * s);
    c.lineTo(x + 70 * s, y - 90 * s);
    c.moveTo(x + 70 * s, y - 80 * s);
    c.lineTo(x + 70 * s, y - 78 * s);
    c.stroke();
  } else if (quoi === "lac") {
    c.beginPath();
    c.ellipse(x, y + 40 * s, 150 * s, 46 * s, 0, 0, PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(x - 60 * s, y + 30 * s);
    c.lineTo(x - 20 * s, y + 50 * s);
    c.lineTo(x + 10 * s, y + 34 * s);
    c.lineTo(x + 50 * s, y + 56 * s);
    c.stroke();
    bonhomme(x + 10 * s, y + 30 * s, s);
  } else {
    c.beginPath();
    c.moveTo(x - 140 * s, y - 70 * s);
    c.lineTo(x + 140 * s, y + 80 * s);
    c.stroke();
    c.beginPath();
    c.arc(x - 40 * s, y + 4 * s, 26 * s, 0, PI * 2);
    c.arc(x + 40 * s, y + 46 * s, 26 * s, 0, PI * 2);
    c.stroke();
    bonhomme(x, y - 8 * s, s);
    c.beginPath();
    for (const k of [0, 1, 2]) {
      c.moveTo(x - 110 * s - k * 16 * s, y - 70 * s + k * 26 * s);
      c.lineTo(x - 80 * s - k * 16 * s, y - 52 * s + k * 26 * s);
    }
    c.stroke();
  }
}
/** Une page du carnet : date, légende, dessin, mèche blanche scotchée (deux pages en vis-à-vis). */
export const RATIO_PAGES = 1024 / 680;
const PAGES: Record<"toit" | "lac" | "velo", { date: string; leg: string; date2: string }> = {
  toit: { date: "12 septembre", leg: "le toit", date2: "il a sauté…" },
  lac: { date: "3 novembre", leg: "le lac", date2: "la glace a craqué" },
  velo: { date: "21 novembre", leg: "le vélo", date2: "la colline, sans freins" },
};
export function texPages(quoi: "toit" | "lac" | "velo"): THREE.CanvasTexture {
  return texture(`me-pages|${quoi}`, 1024, 680, (c) => {
    c.fillStyle = "#F6F0DE";
    c.fillRect(0, 0, 1024, 680);
    // lignes
    c.strokeStyle = "rgba(90,130,200,0.35)";
    c.lineWidth = 2;
    for (let y = 90; y < 660; y += 44) {
      c.beginPath();
      c.moveTo(30, y);
      c.lineTo(994, y);
      c.stroke();
    }
    // pli central
    const g = c.createLinearGradient(482, 0, 542, 0);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.5, "rgba(80,60,40,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(482, 0, 60, 680);
    const p = PAGES[quoi];
    // page gauche : date et légende
    ecrire(c, p.date, 256, 120, 400, 66, "#2A3A8A", 700, MAIN);
    ecrire(c, p.leg.toUpperCase(), 256, 230, 420, 92, "#C8202E", 800, MAIN);
    ecrire(c, p.date2, 256, 330, 420, 44, "#2A3A8A", 600, MAIN);
    // la mèche blanche scotchée
    c.save();
    c.translate(256, 500);
    c.rotate(-0.25);
    c.fillStyle = "#FFFFFF";
    for (let k = 0; k < 7; k++) {
      c.beginPath();
      c.moveTo(-110, -10 + k * 4);
      c.bezierCurveTo(-40, -30 + k * 5, 40, 20 + k * 3, 120, -6 + k * 4);
      c.lineWidth = 6;
      c.strokeStyle = k % 2 ? "#FFFFFF" : "#E8E8E2";
      c.stroke();
    }
    c.fillStyle = "rgba(230,228,200,0.75)";
    c.fillRect(-36, -34, 72, 70);
    c.restore();
    // page droite : le dessin
    dessin(c, quoi, 768, 330, 1.25);
  });
}

// ------------------------------------------------------------------ Bus blanc
export const RATIO_BUS = 1024 / 160;
export function texBusFlanc(): THREE.CanvasTexture {
  return texture("me-bus-flanc", 1024, 160, (c) => {
    c.clearRect(0, 0, 1024, 160);
    ecrire(c, "MAISON DU CALME", 512, 82, 860, 104, "#6A7A90", 800);
  });
}
export const RATIO_GIROUETTE = 512 / 96;
export function texGirouette(): THREE.CanvasTexture {
  return texture("me-girouette", 512, 96, (c) => {
    c.fillStyle = "#14161C";
    c.fillRect(0, 0, 512, 96);
    ecrire(c, "MAISON DU CALME", 256, 50, 440, 60, "#FFD27A", 800);
  });
}
/** Plaque de l'arrêt (sur l'abri) : « ARRÊT — MAISON DU CALME ». */
export const RATIO_ARRET = 512 / 256;
export function texArret(): THREE.CanvasTexture {
  return texture("me-arret", 512, 256, (c) => {
    c.fillStyle = "#F4F2EC";
    rr(c, 0, 0, 512, 256, 26);
    c.fill();
    c.fillStyle = "#3A5A84";
    rr(c, 14, 14, 484, 228, 18);
    c.fill();
    ecrire(c, "ARRÊT", 256, 86, 400, 80, "#FFFFFF");
    ecrire(c, "MAISON DU CALME", 256, 178, 430, 52, "#F4F2EC", 700);
  });
}

// ------------------------------------------------------------------ Matières répétées
export function texPaves(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "me-paves",
    512,
    512,
    (c) => {
      c.fillStyle = "#6A5E52";
      c.fillRect(0, 0, 512, 512);
      const n = 10;
      const s = 512 / n;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n + 1; i++) {
          const x = i * s - (j % 2 ? s / 2 : 0);
          const v = 0.82 + 0.3 * al(i * 13 + j * 7);
          const base = al(i * 3 + j * 11) < 0.33 ? "#A89A86" : al(i * 5 + j * 2) < 0.5 ? "#9C8C78" : "#B4A48E";
          c.fillStyle = rgb(base, v);
          rr(c, x + 3, j * s + 3, s - 6, s - 6, 9);
          c.fill();
          c.fillStyle = "rgba(255,255,255,0.12)";
          rr(c, x + 6, j * s + 5, s - 14, 8, 4);
          c.fill();
        }
    },
    rep,
  );
}
export function texTuiles(teinte: string, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `me-tuiles|${teinte}`,
    256,
    256,
    (c) => {
      c.fillStyle = rgb(teinte, 0.7);
      c.fillRect(0, 0, 256, 256);
      const rows = 8;
      const h = 256 / rows;
      for (let j = 0; j < rows; j++)
        for (let i = -1; i < 9; i++) {
          const x = i * 32 + (j % 2 ? 16 : 0);
          c.fillStyle = rgb(teinte, 0.9 + 0.22 * al(i * 7 + j * 3));
          c.beginPath();
          c.moveTo(x, j * h);
          c.lineTo(x + 30, j * h);
          c.lineTo(x + 30, j * h + h - 6);
          c.quadraticCurveTo(x + 15, j * h + h + 2, x, j * h + h - 6);
          c.closePath();
          c.fill();
          c.fillStyle = "rgba(0,0,0,0.22)";
          c.fillRect(x, j * h + h - 6, 30, 3);
        }
    },
    rep,
  );
}
export function texBrique(teinte: string, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `me-brique|${teinte}`,
    256,
    256,
    (c) => {
      c.fillStyle = "#C8BCA8";
      c.fillRect(0, 0, 256, 256);
      const rh = 256 / 12;
      for (let j = 0; j < 12; j++) {
        const dx = j % 2 ? 0 : 32;
        for (let k = -1; k < 5; k++) {
          const x = dx + k * 64;
          c.fillStyle = rgb(teinte, 0.86 + (al(j * 17 + k * 5) - 0.5) * 0.3);
          c.fillRect(x + 2, j * rh + 2, 60, rh - 4);
        }
      }
    },
    rep,
  );
}
/** Crépi (léger grain) d'une maison à colombages. */
export function texCrepi(teinte: string, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `me-crepi|${teinte}`,
    256,
    256,
    (c) => {
      c.fillStyle = teinte;
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1600; i++) {
        const v = al(i * 1.9);
        c.fillStyle = v < 0.5 ? `rgba(255,255,255,${0.08 + 0.1 * v})` : `rgba(90,60,40,${0.04 + 0.06 * v})`;
        c.fillRect(al(i * 2.3) * 256, al(i * 3.1) * 256, 2 + 2 * al(i), 2);
      }
    },
    rep,
  );
}
/** Glace du lac (bleu pâle, voiles blancs, fissures fines). */
export function texGlace(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "me-glace",
    512,
    512,
    (c) => {
      const g = c.createLinearGradient(0, 0, 512, 512);
      g.addColorStop(0, "#A8CCE0");
      g.addColorStop(0.5, "#C6E0EE");
      g.addColorStop(1, "#9CC2DA");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 60; i++) {
        c.fillStyle = `rgba(255,255,255,${0.08 + 0.12 * al(i)})`;
        c.beginPath();
        c.ellipse(al(i * 2.1) * 512, al(i * 3.3) * 512, 30 + 60 * al(i * 4.1), 8 + 14 * al(i * 5.3), al(i * 6.7) * PI, 0, PI * 2);
        c.fill();
      }
      c.strokeStyle = "rgba(255,255,255,0.55)";
      c.lineWidth = 1.5;
      for (let i = 0; i < 18; i++) {
        let x = al(i * 7.1) * 512;
        let y = al(i * 8.3) * 512;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 6; k++) {
          x += (al(i * 11 + k) - 0.5) * 90;
          y += (al(i * 13 + k) - 0.5) * 90;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    },
    rep,
  );
}
/** Fissure qui se propage (décalque transparent, `k` 1..10). */
export function texFissure(k: number): THREE.CanvasTexture {
  return texture(`me-fissure|${k}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.lineCap = "round";
    const branches = 9;
    for (let b = 0; b < branches; b++) {
      let x = 256;
      let y = 256;
      const a0 = (b / branches) * PI * 2 + al(b) * 0.5;
      const n = Math.round((k / 10) * 9);
      c.beginPath();
      c.moveTo(x, y);
      for (let s = 0; s < n; s++) {
        const a = a0 + (al(b * 31 + s) - 0.5) * 0.9;
        x += Math.cos(a) * 26;
        y += Math.sin(a) * 26;
        c.lineTo(x, y);
      }
      c.strokeStyle = "rgba(255,255,255,0.95)";
      c.lineWidth = 6;
      c.stroke();
      c.strokeStyle = "rgba(30,70,110,0.75)";
      c.lineWidth = 2.5;
      c.stroke();
    }
  });
}
/** Herbe d'automne (paille dorée, vert éteint, feuilles rousses). */
export function texHerbe(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "me-herbe",
    512,
    512,
    (c) => {
      c.fillStyle = "#A69A58";
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2400; i++) {
        const x = al(i * 1.31) * 512;
        const y = al(i * 2.77) * 512;
        const v = al(i * 3.9);
        c.strokeStyle = v < 0.35 ? "rgba(122,128,70,0.85)" : v < 0.7 ? "rgba(196,170,96,0.85)" : v < 0.88 ? "rgba(150,110,60,0.8)" : "rgba(214,110,40,0.9)";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (al(i * 5.1) - 0.5) * 6, y - 6 - 8 * al(i * 6.2));
        c.stroke();
      }
    },
    rep,
  );
}
/** Tapis de feuilles mortes (décalque transparent). */
export function texFeuillesSol(): THREE.CanvasTexture {
  return texture("me-feuilles-sol", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const cols = ["#C8561E", "#E07A2A", "#B23E1E", "#E8A23A", "#9A4A22", "#D86A28"];
    for (let i = 0; i < 260; i++) {
      const x = al(i * 1.7) * 512;
      const y = al(i * 2.9) * 512;
      const r = Math.hypot(x - 256, y - 256);
      if (r > 240 * (0.7 + 0.3 * al(i * 9.1))) continue;
      c.save();
      c.translate(x, y);
      c.rotate(al(i * 4.4) * PI * 2);
      c.fillStyle = cols[i % cols.length];
      c.beginPath();
      c.ellipse(0, 0, 14 + 8 * al(i * 6.1), 7 + 4 * al(i * 7.3), 0, 0, PI * 2);
      c.fill();
      c.strokeStyle = "rgba(80,30,10,0.6)";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-14, 0);
      c.lineTo(14, 0);
      c.stroke();
      c.restore();
    }
  });
}
/** Papier peint de la chambre de Sacha (rayures bleu-gris et petites étoiles). */
export function texPapierPeint(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "me-papier",
    256,
    256,
    (c) => {
      c.fillStyle = "#8A9CB8";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? "#97A8C2" : "#8296B2";
        c.fillRect(i * 32, 0, 32, 256);
      }
      c.fillStyle = "rgba(255,246,220,0.5)";
      for (let i = 0; i < 16; i++) {
        const x = (i % 4) * 64 + 32;
        const y = Math.floor(i / 4) * 64 + 32;
        c.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 ? 4 : 9;
          const a = (k / 10) * PI * 2 - PI / 2;
          c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        c.fill();
      }
    },
    rep,
  );
}
/** Carrelage de la salle de bains (blanc et vert d'eau). */
export function texCarrelage(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "me-carrelage",
    256,
    256,
    (c) => {
      c.fillStyle = "#B8C8C4";
      c.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 8; i++) {
          c.fillStyle = (i + j) % 5 === 0 ? "#8EC0B4" : "#EEF2EE";
          c.fillRect(i * 32 + 1.5, j * 32 + 1.5, 29, 29);
        }
    },
    rep,
  );
}
/** Carreaux bleus (chemise de Sacha). */
export function texCarreaux(rep: [number, number] = [2, 2]): THREE.CanvasTexture {
  return texture(
    "me-carreaux",
    128,
    128,
    (c) => {
      c.fillStyle = "#DCE6F2";
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = "rgba(46,90,170,0.65)";
      c.fillRect(0, 0, 128, 22);
      c.fillRect(0, 64, 128, 22);
      c.fillRect(0, 0, 22, 128);
      c.fillRect(64, 0, 22, 128);
      c.fillStyle = "rgba(30,60,130,0.85)";
      c.fillRect(0, 0, 22, 22);
      c.fillRect(64, 64, 22, 22);
      c.fillRect(0, 64, 22, 22);
      c.fillRect(64, 0, 22, 22);
    },
    rep,
  );
}
/** Visage générique (re-export) ; signature propre au monde. */
export const visage = (s: VisageSpec) => texVisage(s);
