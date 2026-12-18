/**
 * « Règle n°13 » (bougies) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde « fleurs ».
 * Ici : texte d'accroche, plaque émaillée « RÈGLE N°13 : UNE BOUGIE PAR HABITANT » (bleu nuit, liseré laiton, petite flamme en pictogramme),
 * affiche « RÈGLE N°14 / DEMAIN », plaque de porte « 12 », guirlande « 12 ANS », page du REGISTRE des flammes, cadrans (tour, maternité),
 * pierre, bois, neige, halos chauds et anneau de givre.
 * Tout texte est MESURÉ (≤ 86 % de la largeur de sa texture).
 */
import * as THREE from "three";
import { POLICE, texture, texVisage, type VisageSpec } from "../fleurs/toile";
import { texEtoile, texHalo } from "../plomb/toile";

export { texEtoile, texHalo, texVisage, type VisageSpec };
type Ctx = CanvasRenderingContext2D;
const PI = Math.PI;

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
/** Petite flamme (pictogramme inventé) centrée en (x, y), hauteur h. */
function flamme(c: Ctx, x: number, y: number, h: number, col: string) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x, y - h / 2);
  c.bezierCurveTo(x + h * 0.36, y - h * 0.05, x + h * 0.3, y + h * 0.45, x, y + h / 2);
  c.bezierCurveTo(x - h * 0.3, y + h * 0.45, x - h * 0.36, y - h * 0.05, x, y - h / 2);
  c.fill();
}

// ------------------------------------------------------------------ Accroche (collée à la caméra)
export const RATIO_ACCROCHE = 1024 / 560;
export function texAccroche(): THREE.CanvasTexture {
  return texture("bg-accroche", 1024, 560, (c) => {
    c.clearRect(0, 0, 1024, 560);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [
      ["RÈGLE N°13", "#FFB84A", 96, 150],
      ["UNE BOUGIE", "#FFFFFF", 268, 112],
      ["PAR HABITANT", "#FFFFFF", 388, 112],
    ];
    for (const [t, col, y, max] of L) {
      ajuste(c, t, 860, max);
      c.strokeStyle = "#0C1024";
      c.lineWidth = 26;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}

// ------------------------------------------------------------------ Plaques émaillées (bleu nuit, liseré laiton)
export function texPlaque(cle: string, lignes: Array<[string, number, string]>, w = 1024, h = 640): THREE.CanvasTexture {
  return texture(`bg-plaque|${cle}`, w, h, (c) => {
    c.fillStyle = "#B8923A";
    rr(c, 0, 0, w, h, h * 0.07);
    c.fill();
    c.fillStyle = "#1A2A5A";
    rr(c, h * 0.035, h * 0.035, w - h * 0.07, h - h * 0.07, h * 0.055);
    c.fill();
    c.strokeStyle = "#F2E6CC";
    c.lineWidth = h * 0.014;
    rr(c, h * 0.075, h * 0.075, w - h * 0.15, h - h * 0.15, h * 0.045);
    c.stroke();
    for (const s of [-1, 1]) flamme(c, w / 2 + s * (w / 2 - h * 0.17), h * 0.2, h * 0.11, "#FFC266");
    const tot = lignes.reduce((a, [, k]) => a + k, 0);
    let y = h * 0.12;
    const H = h * 0.76;
    for (const [t, k, col] of lignes) {
      const lh = (H * k) / tot;
      ecrire(c, t, w / 2, y + lh / 2, w * 0.74, lh * 0.8, col);
      y += lh;
    }
  });
}
export const RATIO_R13 = 1024 / 640;
export const texRegle13 = () =>
  texPlaque("r13", [
    ["RÈGLEMENT DE LA VILLE", 0.62, "#F2E6CC"],
    ["RÈGLE N°13", 1.45, "#FFC266"],
    ["UNE BOUGIE", 0.95, "#FFFFFF"],
    ["PAR HABITANT", 0.95, "#FFFFFF"],
  ]);
/** Affiche « RÈGLE N°14 / DEMAIN » : papier crème collé au mur, bordure bleu nuit, petite flamme. */
export const RATIO_R14 = 720 / 960;
export function texRegle14(): THREE.CanvasTexture {
  return texture("bg-r14", 720, 960, (c) => {
    c.fillStyle = "#F4ECD8";
    c.fillRect(0, 0, 720, 960);
    c.strokeStyle = "#1A2A5A";
    c.lineWidth = 26;
    c.strokeRect(30, 30, 660, 900);
    c.lineWidth = 6;
    c.strokeRect(62, 62, 596, 836);
    flamme(c, 360, 210, 150, "#E8862A");
    flamme(c, 360, 230, 70, "#FFD66A");
    ecrire(c, "RÈGLE", 360, 420, 520, 120, "#1A2A5A");
    ecrire(c, "N°14", 360, 560, 520, 170, "#C8322E");
    c.fillStyle = "#1A2A5A";
    c.fillRect(140, 668, 440, 10);
    ecrire(c, "DEMAIN", 360, 770, 500, 132, "#1A2A5A");
  });
}
/** Plaque de porte « 12 » (émail bleu, chiffres blancs). */
export function texNumero(n: string): THREE.CanvasTexture {
  return texture(`bg-num|${n}`, 256, 200, (c) => {
    c.fillStyle = "#F2F0EA";
    rr(c, 0, 0, 256, 200, 30);
    c.fill();
    c.fillStyle = "#1E4E9A";
    rr(c, 12, 12, 232, 176, 22);
    c.fill();
    ecrire(c, n, 128, 106, 200, 150, "#FFFFFF");
  });
}
/** Guirlande « 12 ANS » (fanions de papier, lettres rouges). */
export const RATIO_GUIRLANDE = 1024 / 300;
export function texGuirlande(): THREE.CanvasTexture {
  return texture("bg-guirlande", 1024, 300, (c) => {
    c.clearRect(0, 0, 1024, 300);
    const lettres = ["1", "2", " ", "A", "N", "S"];
    c.strokeStyle = "#5A3A22";
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(0, 40);
    c.quadraticCurveTo(512, 110, 1024, 40);
    c.stroke();
    const cols = ["#FFD24A", "#7FD0F0", "#FFFFFF", "#FF9AB8", "#9AE08A", "#FFD24A"];
    lettres.forEach((l, i) => {
      if (l === " ") return;
      const x = 110 + i * 160;
      const y = 40 + 70 * Math.sin((PI * x) / 1024) * 0.95;
      c.fillStyle = cols[i];
      c.beginPath();
      c.moveTo(x - 72, y);
      c.lineTo(x + 72, y);
      c.lineTo(x, y + 220);
      c.closePath();
      c.fill();
      ecrire(c, l, x, y + 78, 110, 120, "#C8322E");
    });
  });
}
/** Page double du REGISTRE des flammes (carnet de cuir : la caméra le voit en gros plan). */
export const RATIO_REGISTRE = 1024 / 680;
export function texRegistre(): THREE.CanvasTexture {
  return texture("bg-registre", 1024, 680, (c) => {
    c.fillStyle = "#4A2A1A";
    rr(c, 0, 0, 1024, 680, 28);
    c.fill();
    for (const x0 of [24, 518]) {
      c.fillStyle = "#F2E8D0";
      rr(c, x0, 22, 482, 636, 10);
      c.fill();
      c.strokeStyle = "rgba(90,120,170,0.45)";
      c.lineWidth = 3;
      for (let y = 150; y < 640; y += 70) {
        c.beginPath();
        c.moveTo(x0 + 24, y + 30);
        c.lineTo(x0 + 458, y + 30);
        c.stroke();
      }
    }
    ecrire(c, "REGISTRE", 265, 80, 400, 64, "#4A2A1A");
    ecrire(c, "DES FLAMMES", 759, 80, 400, 64, "#4A2A1A");
    const lignes: Array<[string, string, string]> = [
      ["N°9", "3", "✓"],
      ["N°10", "4", "✓"],
      ["N°11", "1", "✓"],
      ["N°12", "2", "?"],
    ];
    lignes.forEach(([n, k, ok], i) => {
      const y = 170 + i * 120;
      c.textAlign = "left";
      c.textBaseline = "middle";
      ajuste(c, n, 200, 70, 800);
      c.fillStyle = "#2A2A3A";
      c.fillText(n, 70, y);
      ajuste(c, `${k} flamme${k === "1" ? "" : "s"}`, 280, 60, 700);
      c.fillText(`${k} flamme${k === "1" ? "" : "s"}`, 560, y);
      c.textAlign = "center";
      ajuste(c, ok, 100, 80, 900);
      c.fillStyle = ok === "?" ? "#C8322E" : "#2A7A3A";
      c.fillText(ok, 920, y);
    });
  });
}
/** Cadran d'horloge (chiffres romains pour la tour, arabes pour la maternité). */
export function texCadran(romain: boolean): THREE.CanvasTexture {
  return texture(`bg-cadran|${romain ? 1 : 0}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = romain ? "#F4ECD4" : "#FFFFFF";
    c.beginPath();
    c.arc(256, 256, 250, 0, PI * 2);
    c.fill();
    c.strokeStyle = romain ? "#2A2A34" : "#C89A5A";
    c.lineWidth = 16;
    c.beginPath();
    c.arc(256, 256, 238, 0, PI * 2);
    c.stroke();
    const R = romain ? ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"] : ["12", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
    c.fillStyle = "#2A2A34";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 12; i++) {
      const a = -PI / 2 + (i / 12) * PI * 2;
      c.font = `800 ${romain ? 40 : 50}px ${POLICE}`;
      c.fillText(R[i], 256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190);
    }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * PI * 2;
      c.lineWidth = i % 5 ? 3 : 7;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * 222, 256 + Math.sin(a) * 222);
      c.lineTo(256 + Math.cos(a) * (i % 5 ? 212 : 204), 256 + Math.sin(a) * (i % 5 ? 212 : 204));
      c.stroke();
    }
  });
}

// ------------------------------------------------------------------ Matières
/** Pierre grise d'une façade (moellons irréguliers, joints clairs). Répétée. */
export function texPierre(teinte: string, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `bg-pierre|${teinte}`,
    256,
    256,
    (c) => {
      const [r, g, b] = [parseInt(teinte.slice(1, 3), 16), parseInt(teinte.slice(3, 5), 16), parseInt(teinte.slice(5, 7), 16)];
      c.fillStyle = "#D8D4CC";
      c.fillRect(0, 0, 256, 256);
      const rh = 256 / 8;
      for (let j = 0; j < 8; j++) {
        let x = -al(j * 3.7) * 40;
        let k = 0;
        while (x < 256) {
          const w = 34 + al(j * 11 + k * 7) * 40;
          const v = al(j * 17 + k * 5) - 0.5;
          const s = 1 + v * 0.25;
          c.fillStyle = `rgb(${Math.round(Math.min(255, r * s))},${Math.round(Math.min(255, g * s))},${Math.round(Math.min(255, b * s))})`;
          rr(c, x + 2, j * rh + 2, w - 4, rh - 4, 6);
          c.fill();
          x += w;
          k++;
        }
      }
    },
    rep,
  );
}
/** Planches de bois verticales (étage des maisons de bois). Répétée. */
export function texBois(teinte: string, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `bg-bois|${teinte}`,
    256,
    256,
    (c) => {
      const [r, g, b] = [parseInt(teinte.slice(1, 3), 16), parseInt(teinte.slice(3, 5), 16), parseInt(teinte.slice(5, 7), 16)];
      for (let i = 0; i < 8; i++) {
        const s = 1 + (al(i * 7.3) - 0.5) * 0.2;
        c.fillStyle = `rgb(${Math.round(r * s)},${Math.round(g * s)},${Math.round(b * s)})`;
        c.fillRect(i * 32, 0, 32, 256);
        c.fillStyle = "rgba(30,18,10,0.55)";
        c.fillRect(i * 32, 0, 3, 256);
      }
    },
    rep,
  );
}
/** Neige tassée sur les pavés (quelques pavés qui affleurent, traces de pas, scintillement). Répétée. */
export function texNeige(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "bg-neige",
    512,
    512,
    (c) => {
      c.fillStyle = "#E4ECF6";
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 60; i++) {
        c.fillStyle = `rgba(120,120,132,${0.12 + 0.18 * al(i * 3.1)})`;
        rr(c, al(i * 7.7) * 480, al(i * 5.3) * 480, 26 + al(i) * 14, 22 + al(i * 2) * 10, 7);
        c.fill();
      }
      for (let i = 0; i < 400; i++) {
        c.fillStyle = al(i * 1.7) > 0.5 ? "rgba(255,255,255,0.9)" : "rgba(170,190,220,0.35)";
        c.fillRect(al(i * 9.1) * 512, al(i * 4.3) * 512, 2, 2);
      }
      for (let i = 0; i < 26; i++) {
        c.fillStyle = "rgba(150,170,205,0.35)";
        c.beginPath();
        c.ellipse(al(i * 13.1) * 512, al(i * 6.7) * 512, 9, 15, al(i) * PI, 0, PI * 2);
        c.fill();
      }
    },
    rep,
  );
}
/** Halo chaud (flamme, lumière au sol). */
export function texHaloChaud(): THREE.CanvasTexture {
  return texture("bg-halo-chaud", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,220,150,1)");
    g.addColorStop(0.25, "rgba(255,170,70,0.55)");
    g.addColorStop(0.6, "rgba(255,120,40,0.14)");
    g.addColorStop(1, "rgba(255,100,30,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Anneau de givre bleu (la rafale de froid de la scène 5) : bord net, cristaux en éventail. */
export function texGivre(): THREE.CanvasTexture {
  return texture("bg-givre", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 256, 150, 256, 256, 252);
    g.addColorStop(0, "rgba(120,190,255,0)");
    g.addColorStop(0.7, "rgba(140,210,255,0.35)");
    g.addColorStop(0.93, "rgba(220,245,255,0.95)");
    g.addColorStop(1, "rgba(180,225,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "rgba(230,248,255,0.8)";
    c.lineWidth = 3;
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * PI * 2 + al(i) * 0.05;
      const r0 = 170 + al(i * 3.3) * 50;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
      c.lineTo(256 + Math.cos(a) * 246, 256 + Math.sin(a) * 246);
      c.stroke();
      const rm = (r0 + 246) / 2;
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(256 + Math.cos(a) * rm, 256 + Math.sin(a) * rm);
        c.lineTo(256 + Math.cos(a + s * 0.03) * (rm + 22), 256 + Math.sin(a + s * 0.03) * (rm + 22));
        c.stroke();
      }
    }
  });
}
/** Givre au sol (traînée bleue laissée derrière l'anneau). */
export function texGivreSol(): THREE.CanvasTexture {
  return texture("bg-givre-sol", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(160,215,255,0.65)");
    g.addColorStop(0.7, "rgba(140,200,255,0.3)");
    g.addColorStop(1, "rgba(140,200,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(235,250,255,0.7)";
    c.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const a = al(i * 5.1) * PI * 2;
      const r = 20 + al(i * 2.7) * 90;
      c.beginPath();
      c.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
      c.lineTo(128 + Math.cos(a) * (r + 18), 128 + Math.sin(a) * (r + 18));
      c.stroke();
    }
  });
}
/** Ciel étoilé derrière la fenêtre de la maternité. */
export function texFenetreNuit(): THREE.CanvasTexture {
  return texture("bg-fen-nuit", 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#0E1640");
    g.addColorStop(1, "#2A3A78");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = "rgba(255,250,220,0.9)";
      c.fillRect(al(i * 3.3) * 256, al(i * 7.9) * 200, 3, 3);
    }
    c.fillStyle = "#E8F0FA";
    c.beginPath();
    c.moveTo(0, 256);
    for (let x = 0; x <= 256; x += 16) c.lineTo(x, 200 - 30 * Math.sin(x / 40) - 10 * al(x));
    c.lineTo(256, 256);
    c.fill();
  });
}
