/**
 * Lieu « immeuble » — textures dessinées au canevas (aucune image externe, aucune IA) : les huit fresques colorées du couloir (soleils, animaux, ciels étoilés, mains,
 * mer, arbre et maison, arc-en-ciel, dessins d'enfants), le petit dessin du salon blanc (une femme, un enfant, une maison), la phrase manuscrite de la mère
 * (tracée avec une police « à traits » maison : pas de police système, rendu identique partout) et les traces de couleur qui transparaissent sous la peinture blanche.
 */
import * as THREE from "three";

const memo = new Map<string, THREE.CanvasTexture>();
function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    memo.set(cle, t);
  }
  return t;
}
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type C2 = CanvasRenderingContext2D;
const disque = (c: C2, x: number, y: number, r: number, f: string) => {
  c.fillStyle = f;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
const rect = (c: C2, x: number, y: number, w: number, h: number, f: string) => {
  c.fillStyle = f;
  c.fillRect(x, y, w, h);
};
function etoile(c: C2, x: number, y: number, r: number, f: string, n = 5) {
  c.fillStyle = f;
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
  c.fill();
}
function nuage(c: C2, x: number, y: number, s: number, f = "#FFFFFF") {
  for (const [dx, dy, r] of [[0, 0, 1], [0.9, 0.2, 0.8], [-0.9, 0.25, 0.75], [0.3, -0.4, 0.8]]) disque(c, x + dx * s, y + dy * s, r * s * 0.7, f);
  rect(c, x - 1.5 * s, y + 0.05 * s, 3 * s, 0.55 * s, f);
}
/** Empreinte de main d'enfant (paume + cinq doigts arrondis). */
function main(c: C2, x: number, y: number, s: number, f: string, rot: number) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = f;
  c.beginPath();
  c.ellipse(0, 0, s * 0.52, s * 0.58, 0, 0, Math.PI * 2);
  c.fill();
  for (const [dx, dy, a, l] of [[-0.46, -0.3, -0.5, 0.55], [-0.22, -0.55, -0.18, 0.7], [0.05, -0.6, 0.02, 0.76], [0.3, -0.52, 0.2, 0.68], [0.52, -0.1, 0.95, 0.5]]) {
    c.save();
    c.translate(dx * s, dy * s);
    c.rotate(a);
    c.beginPath();
    c.roundRect(-s * 0.1, -s * l, s * 0.2, s * l, s * 0.1);
    c.fill();
    c.restore();
  }
  c.restore();
}
function ondulation(c: C2, y: number, w: number, a: number, f: string, h: number, ph = 0) {
  c.fillStyle = f;
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x / 38 + ph) * a);
  c.lineTo(w, h);
  c.closePath();
  c.fill();
}

// ------------------------------------------------------------------ Fresques (1024 × 640)
const W = 1024;
const H = 640;
function visageSoleil(c: C2, x: number, y: number, r: number) {
  disque(c, x, y, r * 0.5, "#FFC93A");
  disque(c, x - r * 0.14, y - r * 0.08, r * 0.055, "#7A3A12");
  disque(c, x + r * 0.14, y - r * 0.08, r * 0.055, "#7A3A12");
  c.strokeStyle = "#7A3A12";
  c.lineWidth = r * 0.04;
  c.beginPath();
  c.arc(x, y + r * 0.02, r * 0.2, 0.2, Math.PI - 0.2);
  c.stroke();
  disque(c, x - r * 0.26, y + r * 0.1, r * 0.06, "#FF9A7A");
  disque(c, x + r * 0.26, y + r * 0.1, r * 0.06, "#FF9A7A");
}
const FRESQUES: Array<(c: C2) => void> = [
  // 0 — grand soleil sur ciel bleu
  (c) => {
    rect(c, 0, 0, W, H, "#5FB6F2");
    rect(c, 0, 0, W, 200, "#4AA6EA");
    for (let i = 0; i < 16; i++) {
      c.save();
      c.translate(430, 300);
      c.rotate((i * Math.PI) / 8);
      c.fillStyle = i % 2 ? "#FF9A1F" : "#FFB92E";
      c.beginPath();
      c.moveTo(-26, -150);
      c.lineTo(0, -300);
      c.lineTo(26, -150);
      c.fill();
      c.restore();
    }
    disque(c, 430, 300, 175, "#FFB92E");
    visageSoleil(c, 430, 300, 350);
    nuage(c, 780, 150, 70);
    nuage(c, 130, 110, 55);
    nuage(c, 880, 330, 45, "#F4FAFF");
    ondulation(c, 540, W, 14, "#59B84A", H);
    for (let i = 0; i < 12; i++) {
      const x = 40 + i * 85 + alea(i) * 30;
      rect(c, x, 560, 6, 60, "#2F8A3A");
      disque(c, x + 3, 552, 18, ["#FF5D8F", "#FFD93D", "#FFFFFF", "#B66DFF"][i % 4]);
      disque(c, x + 3, 552, 6, "#FF9A1F");
    }
  },
  // 1 — ciel étoilé, lune et comète
  (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#150F46");
    g.addColorStop(0.6, "#2E2477");
    g.addColorStop(1, "#4B2E86");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) etoile(c, alea(i) * W, alea(i + 90) * H * 0.9, 4 + alea(i + 20) * 14, ["#FFE066", "#FFFFFF", "#FFC2F0", "#9DE8FF"][i % 4], i % 3 ? 5 : 4);
    disque(c, 760, 190, 105, "#FFF1B0");
    disque(c, 810, 165, 92, "#2A2170");
    // comète
    c.strokeStyle = "#9DE8FF";
    c.lineWidth = 10;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(120, 90);
    c.quadraticCurveTo(250, 130, 380, 270);
    c.stroke();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 4;
    c.stroke();
    etoile(c, 392, 280, 34, "#FFE066", 6);
    // collines et petite maison
    ondulation(c, 520, W, 30, "#241A66", H, 1);
    ondulation(c, 560, W, 22, "#171150", H, 3);
    rect(c, 140, 500, 90, 70, "#FF9A5A");
    c.fillStyle = "#C9382F";
    c.beginPath();
    c.moveTo(130, 502);
    c.lineTo(185, 450);
    c.lineTo(240, 502);
    c.fill();
    rect(c, 170, 525, 24, 45, "#FFE066");
  },
  // 2 — animaux sur fond vert
  (c) => {
    rect(c, 0, 0, W, H, "#8EDB6A");
    rect(c, 0, 380, W, 260, "#6CC24E");
    nuage(c, 160, 90, 52);
    nuage(c, 820, 70, 60);
    // girafe
    rect(c, 130, 170, 44, 330, "#FFC93A");
    rect(c, 90, 360, 150, 100, "#FFC93A");
    rect(c, 100, 450, 26, 100, "#E8A91F");
    rect(c, 205, 450, 26, 100, "#E8A91F");
    c.beginPath();
    c.roundRect(110, 120, 110, 70, 26);
    c.fillStyle = "#FFC93A";
    c.fill();
    for (const [x, y] of [[145, 220], [150, 300], [120, 390], [190, 410], [150, 470]]) disque(c, x, y, 17, "#B8651F");
    disque(c, 195, 150, 7, "#2A1A12");
    rect(c, 128, 105, 9, 22, "#B8651F");
    rect(c, 160, 105, 9, 22, "#B8651F");
    // éléphant
    rect(c, 420, 340, 270, 160, "#9AA7C4");
    disque(c, 700, 380, 78, "#9AA7C4");
    rect(c, 740, 390, 38, 120, "#9AA7C4");
    disque(c, 650, 350, 56, "#B8C3DA");
    disque(c, 725, 365, 9, "#1B1B2A");
    rect(c, 440, 480, 48, 80, "#8793B0");
    rect(c, 620, 480, 48, 80, "#8793B0");
    // chat
    disque(c, 850, 520, 55, "#FF9A3A");
    c.fillStyle = "#FF9A3A";
    c.beginPath();
    c.moveTo(810, 480);
    c.lineTo(815, 430);
    c.lineTo(850, 470);
    c.moveTo(890, 480);
    c.lineTo(885, 430);
    c.lineTo(850, 470);
    c.fill();
    disque(c, 832, 515, 7, "#1B1B2A");
    disque(c, 868, 515, 7, "#1B1B2A");
    // oiseaux
    for (const [x, y] of [[360, 130], [470, 90], [560, 150]]) {
      c.strokeStyle = "#2A5ACF";
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(x - 28, y + 6);
      c.quadraticCurveTo(x - 12, y - 18, x, y);
      c.quadraticCurveTo(x + 12, y - 18, x + 28, y + 6);
      c.stroke();
    }
    for (let i = 0; i < 9; i++) disque(c, 60 + i * 115, 595, 12, ["#FF5D8F", "#FFD93D", "#FFFFFF"][i % 3]);
  },
  // 3 — mains de toutes les couleurs
  (c) => {
    rect(c, 0, 0, W, H, "#FFD84A");
    const cols = ["#E83F5B", "#2A6FDB", "#2FB36A", "#FF8A1F", "#9B4DE0", "#FF5DA8", "#18B8C9", "#FFFFFF"];
    for (let i = 0; i < 46; i++) main(c, 40 + alea(i) * (W - 80), 80 + alea(i + 50) * (H - 140), 50 + alea(i + 9) * 40, cols[i % cols.length], (alea(i + 30) - 0.5) * 1.6);
    for (let i = 0; i < 40; i++) disque(c, alea(i + 200) * W, alea(i + 300) * H, 3 + alea(i + 400) * 7, cols[(i + 3) % 8]);
  },
  // 4 — la mer : vagues, poissons, bateau, pieuvre
  (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#BFF0F2");
    g.addColorStop(0.3, "#2FC4C8");
    g.addColorStop(1, "#146FA8");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    disque(c, 880, 90, 55, "#FFE066");
    for (let k = 0; k < 4; k++) ondulation(c, 260 + k * 85, W, 12 + k * 3, ["#3FD3D1", "#27B1C6", "#1F8FBF", "#176FA6"][k], H, k * 2);
    // bateau
    c.fillStyle = "#E83F5B";
    c.beginPath();
    c.moveTo(250, 250);
    c.lineTo(520, 250);
    c.lineTo(470, 310);
    c.lineTo(300, 310);
    c.fill();
    rect(c, 380, 90, 8, 160, "#6B4A2C");
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(392, 95);
    c.lineTo(500, 230);
    c.lineTo(392, 230);
    c.fill();
    // poissons
    for (const [x, y, col] of [[200, 420, "#FF8A1F"], [620, 470, "#FFD93D"], [820, 380, "#FF5DA8"], [430, 540, "#FFFFFF"]] as Array<[number, number, string]>) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, 62, 34, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(x + 55, y);
      c.lineTo(x + 105, y - 36);
      c.lineTo(x + 105, y + 36);
      c.fill();
      disque(c, x - 28, y - 8, 7, "#1B1B2A");
    }
    // pieuvre
    disque(c, 120, 520, 62, "#B66DFF");
    for (let i = 0; i < 6; i++) {
      c.strokeStyle = "#B66DFF";
      c.lineWidth = 16;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(80 + i * 16, 560);
      c.quadraticCurveTo(60 + i * 22, 610, 100 + i * 20 + (i % 2) * 26, 630);
      c.stroke();
    }
    disque(c, 100, 510, 9, "#FFFFFF");
    disque(c, 140, 510, 9, "#FFFFFF");
    for (let i = 0; i < 22; i++) {
      c.strokeStyle = "rgba(255,255,255,0.7)";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(alea(i) * W, 330 + alea(i + 70) * 280, 5 + alea(i + 3) * 12, 0, 7);
      c.stroke();
    }
  },
  // 5 — grand arbre, fleurs et maison
  (c) => {
    rect(c, 0, 0, W, H, "#FFB6CF");
    rect(c, 0, 0, W, 150, "#FF9FC1");
    nuage(c, 150, 80, 50, "#FFF3F8");
    nuage(c, 900, 120, 56, "#FFF3F8");
    ondulation(c, 480, W, 16, "#7FD05A", H);
    rect(c, 470, 210, 70, 330, "#8A5A2E");
    for (const [x, y, r] of [[500, 160, 150], [390, 230, 105], [620, 230, 110], [500, 80, 100], [330, 150, 70]]) disque(c, x, y, r, "#37A84A");
    for (let i = 0; i < 24; i++) disque(c, 360 + alea(i) * 290, 70 + alea(i + 30) * 220, 10, ["#FF5D5D", "#FFD93D", "#FFFFFF"][i % 3]);
    rect(c, 740, 330, 190, 150, "#FFE0A0");
    c.fillStyle = "#C9382F";
    c.beginPath();
    c.moveTo(722, 332);
    c.lineTo(835, 240);
    c.lineTo(948, 332);
    c.fill();
    rect(c, 790, 390, 50, 90, "#6B4A2C");
    rect(c, 865, 372, 44, 44, "#7EC8F2");
    rect(c, 880, 240, 28, 60, "#B8651F");
    for (let i = 0; i < 15; i++) {
      const x = 30 + i * 66 + alea(i) * 20;
      rect(c, x, 540, 6, 60, "#2F8A3A");
      disque(c, x + 3, 534, 17, ["#FF5D8F", "#FFD93D", "#FFFFFF", "#B66DFF", "#FF8A1F"][i % 5]);
      disque(c, x + 3, 534, 6, "#FFF3A0");
    }
    // balançoire
    rect(c, 130, 300, 8, 240, "#6B4A2C");
    rect(c, 260, 300, 8, 240, "#6B4A2C");
    rect(c, 130, 296, 138, 8, "#6B4A2C");
    rect(c, 170, 300, 4, 170, "#444");
    rect(c, 226, 300, 4, 170, "#444");
    rect(c, 160, 470, 80, 12, "#FF8A1F");
  },
  // 6 — arc-en-ciel, ballons et cerfs-volants
  (c) => {
    rect(c, 0, 0, W, H, "#C9B2FF");
    const rc = ["#E83F5B", "#FF8A1F", "#FFD93D", "#2FB36A", "#2A9BDB", "#6B4DE0"];
    rc.forEach((col, i) => {
      c.strokeStyle = col;
      c.lineWidth = 34;
      c.beginPath();
      c.arc(512, 560, 420 - i * 34, Math.PI, 0);
      c.stroke();
    });
    nuage(c, 120, 520, 58);
    nuage(c, 900, 530, 62);
    for (let i = 0; i < 9; i++) {
      const x = 80 + i * 105 + alea(i) * 40;
      const y = 90 + alea(i + 20) * 130;
      const col = ["#FF5D8F", "#FFD93D", "#2FB36A", "#2A9BDB", "#FF8A1F"][i % 5];
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, 30, 38, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#555";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y + 38);
      c.quadraticCurveTo(x + 14, y + 70, x - 6, y + 110);
      c.stroke();
      disque(c, x - 9, y - 12, 7, "rgba(255,255,255,0.7)");
    }
    // cerfs-volants
    for (const [x, y, col] of [[260, 300, "#FFD93D"], [760, 280, "#FF5D8F"]] as Array<[number, number, string]>) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, y - 70);
      c.lineTo(x + 50, y);
      c.lineTo(x, y + 90);
      c.lineTo(x - 50, y);
      c.fill();
      c.strokeStyle = "#FFFFFF";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x, y - 70);
      c.lineTo(x, y + 90);
      c.moveTo(x - 50, y);
      c.lineTo(x + 50, y);
      c.stroke();
    }
  },
  // 7 — collage de dessins d'enfants : bonhommes, maisons, soleil, chien
  (c) => {
    rect(c, 0, 0, W, H, "#FF9A5A");
    const feuilles = [[40, 40, 280, 250, "#FFFBEA"], [350, 70, 300, 230, "#EAF6FF"], [690, 36, 290, 270, "#FFF3F5"], [70, 330, 300, 250, "#F2FFEA"], [410, 340, 260, 250, "#FFFBEA"], [700, 340, 280, 240, "#EAF6FF"]] as Array<[number, number, number, number, string]>;
    feuilles.forEach(([x, y, w, h, f], i) => {
      c.save();
      c.translate(x + w / 2, y + h / 2);
      c.rotate((alea(i + 4) - 0.5) * 0.1);
      c.fillStyle = "rgba(0,0,0,0.18)";
      c.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
      c.fillStyle = f;
      c.fillRect(-w / 2, -h / 2, w, h);
      c.lineWidth = 7;
      c.lineCap = "round";
      c.strokeStyle = ["#E83F5B", "#2A6FDB", "#2FB36A", "#FF8A1F", "#9B4DE0", "#18B8C9"][i];
      if (i % 3 === 0) {
        // bonhomme
        c.beginPath();
        c.arc(0, -50, 34, 0, 7);
        c.moveTo(0, -16);
        c.lineTo(0, 50);
        c.moveTo(-50, 10);
        c.lineTo(0, 0);
        c.lineTo(50, 10);
        c.moveTo(0, 50);
        c.lineTo(-34, 100);
        c.moveTo(0, 50);
        c.lineTo(34, 100);
        c.stroke();
      } else if (i % 3 === 1) {
        // maison
        c.strokeRect(-70, -10, 140, 100);
        c.beginPath();
        c.moveTo(-85, -10);
        c.lineTo(0, -80);
        c.lineTo(85, -10);
        c.stroke();
        c.strokeRect(-18, 35, 36, 55);
      } else {
        // soleil + chien
        c.beginPath();
        c.arc(-40, -50, 34, 0, 7);
        for (let k = 0; k < 8; k++) {
          c.moveTo(-40 + Math.cos(k * 0.785) * 44, -50 + Math.sin(k * 0.785) * 44);
          c.lineTo(-40 + Math.cos(k * 0.785) * 66, -50 + Math.sin(k * 0.785) * 66);
        }
        c.rect(-10, 30, 90, 40);
        c.moveTo(80, 30);
        c.lineTo(100, 8);
        c.stroke();
      }
      c.restore();
    });
    for (let i = 0; i < 16; i++) etoile(c, alea(i + 500) * W, alea(i + 600) * H, 12, "#FFE066", 5);
  },
];
export const NB_FRESQUES = FRESQUES.length;
/** Fresque n°i (1024 × 640) : couleurs vives, léger assombrissement vers les bords (éclairage du couloir). */
export function texFresque(i: number): THREE.CanvasTexture {
  const k = ((i % NB_FRESQUES) + NB_FRESQUES) % NB_FRESQUES;
  return texture(`fresque-${k}`, W, H, (c) => {
    FRESQUES[k](c);
    // empreintes de doigts et petites coulures de peinture en bas
    for (let j = 0; j < 8; j++) {
      const x = 30 + alea(k * 11 + j) * (W - 60);
      c.fillStyle = ["#E83F5B", "#2A6FDB", "#FFD93D", "#2FB36A"][j % 4];
      c.fillRect(x, 560 + alea(j + k) * 20, 5, 30 + alea(j + 4) * 40);
    }
    const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(30,10,40,0.3)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  });
}

// ------------------------------------------------------------------ Écriture « à traits »
type Trait = Array<[number, number]>;
const ELL = (n = 14): Trait => Array.from({ length: n + 1 }, (_, i) => [0.5 + 0.48 * Math.cos((i / n) * 6.283 - 1.5), 0.5 + 0.5 * Math.sin((i / n) * 6.283 - 1.5)] as [number, number]);
const GLYPHES: Record<string, Trait[]> = {
  A: [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.64], [0.8, 0.64]]],
  B: [[[0, 0], [0, 1], [0.65, 1], [0.95, 0.8], [0.65, 0.52], [0, 0.52]], [[0.65, 0.52], [0.9, 0.3], [0.65, 0], [0, 0]]],
  C: [[[0.95, 0.15], [0.6, 0], [0.2, 0.05], [0, 0.5], [0.2, 0.95], [0.6, 1], [0.95, 0.85]]],
  D: [[[0, 0], [0, 1], [0.55, 1], [0.95, 0.7], [0.95, 0.3], [0.55, 0], [0, 0]]],
  E: [[[0.95, 0], [0, 0], [0, 1], [0.95, 1]], [[0, 0.5], [0.7, 0.5]]],
  F: [[[0.95, 0], [0, 0], [0, 1]], [[0, 0.5], [0.7, 0.5]]],
  H: [[[0, 0], [0, 1]], [[0.95, 0], [0.95, 1]], [[0, 0.5], [0.95, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  L: [[[0, 0], [0, 1], [0.9, 1]]],
  M: [[[0, 1], [0, 0], [0.5, 0.62], [1, 0], [1, 1]]],
  N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
  O: [ELL()],
  P: [[[0, 1], [0, 0], [0.7, 0], [0.95, 0.25], [0.7, 0.5], [0, 0.5]]],
  R: [[[0, 1], [0, 0], [0.7, 0], [0.95, 0.25], [0.7, 0.5], [0, 0.5]], [[0.45, 0.5], [0.95, 1]]],
  S: [[[0.95, 0.12], [0.6, 0], [0.15, 0.1], [0.05, 0.3], [0.4, 0.5], [0.85, 0.65], [0.95, 0.85], [0.6, 1], [0.1, 0.9]]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  U: [[[0, 0], [0, 0.8], [0.3, 1], [0.7, 1], [1, 0.8], [1, 0]]],
  V: [[[0, 0], [0.5, 1], [1, 0]]],
  Z: [[[0, 0], [1, 0], [0, 1], [1, 1]]],
  ",": [[[0.45, 0.92], [0.35, 1.18]]],
  ".": [[[0.4, 0.96], [0.46, 1.0]]],
  "0": [ELL()],
  "1": [[[0.25, 0.2], [0.55, 0], [0.55, 1]]],
  "2": [[[0.05, 0.2], [0.3, 0], [0.8, 0.05], [0.9, 0.35], [0, 1], [0.95, 1]]],
  "3": [[[0.05, 0.1], [0.5, 0], [0.9, 0.2], [0.5, 0.5], [0.95, 0.75], [0.5, 1], [0.05, 0.9]]],
  "4": [[[0.75, 1], [0.75, 0], [0, 0.7], [1, 0.7]]],
  "5": [[[0.9, 0], [0.1, 0], [0.05, 0.45], [0.6, 0.4], [0.95, 0.7], [0.6, 1], [0.05, 0.9]]],
  "6": [[[0.85, 0.05], [0.3, 0.1], [0.05, 0.6], [0.2, 1], [0.7, 1], [0.95, 0.7], [0.6, 0.45], [0.1, 0.6]]],
  "7": [[[0, 0], [1, 0], [0.4, 1]]],
  "8": [ELL(), [[0.25, 0.5], [0.75, 0.5]]],
  "9": [[[0.9, 0.4], [0.5, 0.55], [0.1, 0.3], [0.5, 0], [0.9, 0.2], [0.8, 0.8], [0.4, 1], [0.1, 0.95]]],
  "/": [[[0.8, 0], [0.2, 1]]],
};
/** Trace un texte à la main (traits tremblants, graisse de marqueur) : `x`, `y` = coin haut-gauche, `h` = hauteur des capitales, `avance` = pas d'une lettre. */
export function ecrireMain(c: C2, texte: string, x: number, y: number, h: number, avance: number, encre: string, graine = 1, jusqu = 1e9) {
  c.strokeStyle = encre;
  c.fillStyle = encre;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = Math.max(2, h * 0.095);
  let px = x;
  let n = 0;
  for (let i = 0; i < texte.length; i++) {
    const ch = texte[i];
    if (ch === " ") {
      px += avance * 0.62;
      continue;
    }
    const g = GLYPHES[ch];
    if (!g) {
      px += avance;
      continue;
    }
    n++;
    if (px - x > jusqu) break;
    const r = alea(graine * 31 + i * 7);
    const rot = (r - 0.5) * 0.14;
    const dy = (alea(graine * 17 + i * 3) - 0.5) * h * 0.1;
    const w = avance * 0.82;
    c.save();
    c.translate(px + w / 2, y + h / 2 + dy);
    c.rotate(rot);
    for (const trait of g) {
      c.beginPath();
      trait.forEach(([u, v], k) => {
        const jx = (alea(graine * 5 + i * 13 + k) - 0.5) * h * 0.05;
        const jy = (alea(graine * 9 + i * 11 + k) - 0.5) * h * 0.05;
        const X = (u - 0.5) * w + jx;
        const Y = (v - 0.5) * h + jy;
        if (k === 0) c.moveTo(X, Y);
        else c.lineTo(X, Y);
      });
      c.stroke();
    }
    c.restore();
    px += avance * (0.9 + alea(graine + i) * 0.2);
  }
  void n;
}

/** Phrase de la mère (fond transparent) : trois lignes de capitales manuscrites au marqueur noir bleuté. Quad de 8 × 3 unités. */
export const PHRASE_LIGNES = ["SI MON FILS REVIENT,", "NE LUI MONTREZ PAS LE", "MUR DE SA CHAMBRE."];
export function texPhrase(): THREE.CanvasTexture {
  return texture("phrase", 1536, 576, (c) => {
    c.clearRect(0, 0, 1536, 576);
    PHRASE_LIGNES.forEach((l, i) => {
      const larg = l.length;
      const av = Math.min(86, 1440 / (larg * 0.99));
      const x0 = (1536 - larg * av * 0.93) / 2 + (i === 1 ? -6 : i === 2 ? 14 : 0);
      // ombre légère du marqueur (pigment qui bave)
      ecrireMain(c, l, x0 + 2, 26 + i * 184 + 3, 128, av, "rgba(20,20,40,0.18)", 3 + i);
      ecrireMain(c, l, x0, 26 + i * 184, 128, av, "#1B1B2E", 3 + i);
    });
  });
}

/** Le petit dessin au crayon de cire (feuille crème, scotch) : une femme (cardigan vert, longue tresse), un enfant, une maison. */
export function texDessin(): THREE.CanvasTexture {
  return texture("dessin", 704, 544, (c) => {
    c.fillStyle = "#F3EDDB";
    c.fillRect(0, 0, 704, 544);
    c.fillStyle = "#FBF7EA";
    c.fillRect(14, 14, 676, 516);
    // herbe
    c.strokeStyle = "#5FB24A";
    c.lineWidth = 7;
    c.lineCap = "round";
    for (let i = 0; i < 40; i++) {
      c.beginPath();
      c.moveTo(30 + i * 16.5, 470);
      c.lineTo(34 + i * 16.5 + (alea(i) - 0.5) * 8, 448 - alea(i + 9) * 16);
      c.stroke();
    }
    c.fillStyle = "#8FD36A";
    c.fillRect(14, 472, 676, 58);
    // maison (à droite)
    c.fillStyle = "#FFD27A";
    c.fillRect(450, 270, 190, 190);
    c.fillStyle = "#D94A3A";
    c.beginPath();
    c.moveTo(430, 276);
    c.lineTo(545, 170);
    c.lineTo(660, 276);
    c.fill();
    c.fillStyle = "#8A5A2E";
    c.fillRect(520, 360, 50, 100);
    c.fillStyle = "#8FD0F2";
    c.fillRect(468, 305, 40, 40);
    c.fillRect(584, 305, 40, 40);
    c.fillStyle = "#B8651F";
    c.fillRect(600, 190, 24, 50);
    c.strokeStyle = "#9AA0AC";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(612, 180);
    c.bezierCurveTo(600, 150, 640, 130, 618, 96);
    c.stroke();
    // femme (à gauche) : tête, tresse, cardigan vert, jupe
    c.fillStyle = "#F2C9A5";
    c.beginPath();
    c.arc(150, 150, 36, 0, 7);
    c.fill();
    c.strokeStyle = "#6B4226";
    c.lineWidth = 14;
    c.beginPath();
    c.moveTo(120, 140);
    c.bezierCurveTo(100, 200, 100, 260, 112, 330);
    c.stroke();
    c.fillStyle = "#6B4226";
    c.beginPath();
    c.arc(150, 130, 38, Math.PI, 0);
    c.fill();
    c.fillStyle = "#2F6B4A";
    c.fillRect(110, 190, 80, 110);
    c.fillStyle = "#F1E8D6";
    c.fillRect(124, 210, 52, 90);
    c.fillStyle = "#5B4636";
    c.beginPath();
    c.moveTo(105, 300);
    c.lineTo(195, 300);
    c.lineTo(215, 440);
    c.lineTo(85, 440);
    c.fill();
    c.strokeStyle = "#2F6B4A";
    c.lineWidth = 14;
    c.beginPath();
    c.moveTo(190, 215);
    c.lineTo(262, 290);
    c.stroke();
    c.fillStyle = "#17171C";
    c.fillRect(136, 146, 8, 12);
    c.fillRect(158, 146, 8, 12);
    c.strokeStyle = "#17171C";
    c.lineWidth = 4;
    c.beginPath();
    c.arc(151, 164, 11, 0.2, 2.9);
    c.stroke();
    // enfant (au milieu, tient la main)
    c.fillStyle = "#F2C9A5";
    c.beginPath();
    c.arc(300, 270, 28, 0, 7);
    c.fill();
    c.fillStyle = "#6A4630";
    c.beginPath();
    c.arc(300, 255, 30, Math.PI, 0);
    c.fill();
    c.fillStyle = "#2B3A66";
    c.fillRect(268, 300, 64, 80);
    c.fillStyle = "#4F6E8E";
    c.fillRect(272, 380, 22, 70);
    c.fillRect(306, 380, 22, 70);
    c.strokeStyle = "#F2C9A5";
    c.lineWidth = 11;
    c.beginPath();
    c.moveTo(268, 312);
    c.lineTo(250, 292);
    c.stroke();
    c.fillStyle = "#17171C";
    c.fillRect(288, 265, 6, 9);
    c.fillRect(306, 265, 6, 9);
    c.strokeStyle = "#17171C";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(300, 280, 8, 0.2, 2.9);
    c.stroke();
    // soleil rieur (coin)
    disque(c, 420, 70, 28, "#FFC93A");
    // bords un peu froissés
    c.strokeStyle = "rgba(120,100,60,0.25)";
    c.lineWidth = 3;
    c.strokeRect(14, 14, 676, 516);
  });
}

/** Traces de couleur qui transparaissent sous la peinture blanche (soleil, mains) : voile à faible opacité. */
export function texTraces(): THREE.CanvasTexture {
  return texture("traces", 1024, 512, (c) => {
    c.clearRect(0, 0, 1024, 512);
    c.globalAlpha = 0.5;
    disque(c, 230, 220, 120, "#FFC93A");
    for (let i = 0; i < 9; i++) main(c, 560 + alea(i) * 380, 90 + alea(i + 5) * 330, 55, ["#E83F5B", "#2A6FDB", "#2FB36A"][i % 3], (alea(i + 8) - 0.5) * 1.4);
    c.globalAlpha = 1;
  });
}

// ------------------------------------------------------------------ Peinture blanche au rouleau
/** Corps de la bande blanche : blanc de peinture fraîche, légères stries verticales de rouleau (texture étirée sur la longueur de la bande). */
export function texBlanc(): THREE.CanvasTexture {
  return texture("blanc", 256, 256, (c) => {
    c.fillStyle = "#E9ECF2";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = `rgba(${200 + Math.round(alea(i) * 40)},${205 + Math.round(alea(i + 3) * 40)},${215 + Math.round(alea(i + 5) * 35)},${0.03 + alea(i + 9) * 0.04})`;
      c.fillRect(alea(i + 20) * 256, 0, 2 + alea(i + 30) * 4, 256);
    }
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(255,255,255,${0.05 + alea(i + 40) * 0.1})`;
      c.fillRect(0, alea(i + 50) * 256, 256, 1 + alea(i + 60) * 3);
    }
  });
}
/** Bord d'attaque de la bande (u = 0 : blanc plein ; u = 1 : transparent) : lisière irrégulière, bavures et coulures vers le bas. */
export function texBord(): THREE.CanvasTexture {
  return texture("bord", 128, 512, (c) => {
    c.clearRect(0, 0, 128, 512);
    c.fillStyle = "#E9ECF2";
    c.beginPath();
    c.moveTo(0, 0);
    for (let y = 0; y <= 512; y += 8) c.lineTo(46 + Math.sin(y / 23) * 12 + Math.sin(y / 7.3 + 1) * 6 + alea(y) * 8, y);
    c.lineTo(0, 512);
    c.closePath();
    c.fill();
    // coulures
    for (let i = 0; i < 9; i++) {
      const y0 = 40 + alea(i + 70) * 330;
      const x = 52 + alea(i + 80) * 24;
      const l = 26 + alea(i + 90) * 70;
      c.fillStyle = "#E9ECF2";
      c.beginPath();
      c.roundRect(x - 3, y0, 6, l, 3);
      c.fill();
      c.beginPath();
      c.arc(x, y0 + l, 5, 0, 7);
      c.fill();
    }
    // lisière douce
    const g = c.createLinearGradient(40, 0, 90, 0);
    g.addColorStop(0, "rgba(244,245,248,0)");
    g.addColorStop(1, "rgba(244,245,248,0)");
  });
}
/** Gribouillis de crayon de cire de l'enfant sur le lambris (fond transparent). */
export function texGribouillis(): THREE.CanvasTexture {
  return texture("gribouillis", 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    c.lineCap = "round";
    c.lineJoin = "round";
    const cols = ["#FFD93D", "#FF5D8F", "#7FD8FF", "#B8FF9A", "#FFFFFF", "#FF9A3A"];
    // soleil
    c.strokeStyle = cols[0];
    c.lineWidth = 9;
    c.beginPath();
    c.arc(96, 96, 36, 0, 7);
    for (let k = 0; k < 10; k++) {
      c.moveTo(96 + Math.cos(k * 0.628) * 46, 96 + Math.sin(k * 0.628) * 46);
      c.lineTo(96 + Math.cos(k * 0.628) * 70, 96 + Math.sin(k * 0.628) * 70);
    }
    c.stroke();
    // bonhomme
    c.strokeStyle = cols[1];
    c.beginPath();
    c.arc(250, 70, 22, 0, 7);
    c.moveTo(250, 92);
    c.lineTo(250, 160);
    c.moveTo(214, 120);
    c.lineTo(250, 112);
    c.lineTo(290, 124);
    c.moveTo(250, 160);
    c.lineTo(224, 214);
    c.moveTo(250, 160);
    c.lineTo(280, 214);
    c.stroke();
    // maison
    c.strokeStyle = cols[2];
    c.strokeRect(340, 120, 110, 90);
    c.beginPath();
    c.moveTo(330, 124);
    c.lineTo(395, 70);
    c.lineTo(462, 124);
    c.stroke();
    // spirale et traits
    c.strokeStyle = cols[3];
    c.beginPath();
    for (let a = 0; a < 18; a += 0.2) c.lineTo(80 + Math.cos(a) * (4 + a * 2.4), 206 + Math.sin(a) * (4 + a * 1.4));
    c.stroke();
    c.strokeStyle = cols[5];
    c.beginPath();
    c.moveTo(150, 230);
    c.quadraticCurveTo(190, 190, 230, 236);
    c.stroke();
  });
}
/** Petite tache de peinture ronde à bords doux (pour les éclaboussures et les gouttes). */
export function texTache(): THREE.CanvasTexture {
  return texture("tache", 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.7, "rgba(255,255,255,0.95)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
}
