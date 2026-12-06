/**
 * Lieu « cour » — textures dessinées au canevas (aucune image externe) : dégradé du ciel de coucher de soleil, la photographie (la mère en cardigan vert tient le narrateur bébé,
 * et DERRIÈRE elle un deuxième enfant, le petit frère) et son dos avec la date écrite à la main (police « à traits » maison), nuages.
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
export const alea = (i: number) => {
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


/** Ciel de coucher de soleil : violet profond en haut, magenta, orange vif et or à l'horizon (texture verticale, appliquée à une sphère vue de l'intérieur). */
export function texCiel(): THREE.CanvasTexture {
  return texture("ciel", 8, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#241D5E");
    g.addColorStop(0.22, "#4B2C7E");
    g.addColorStop(0.38, "#9A3F86");
    g.addColorStop(0.46, "#E0605A");
    g.addColorStop(0.5, "#FF9A4A");
    g.addColorStop(0.53, "#FFC46A");
    g.addColorStop(0.56, "#B8503E");
    g.addColorStop(1, "#4A2A4E");
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 512);
  });
}

/** La photographie (face) : papier jauni, la mère (cardigan vert, tresse brune) tient un bébé emmailloté ; derrière elle, à droite, un deuxième enfant (pull corail). */
export function texPhoto(): THREE.CanvasTexture {
  return texture("photo", 512, 640, (c) => {
    c.fillStyle = "#F1E7CC";
    c.fillRect(0, 0, 512, 640);
    const x0 = 34, y0 = 34, W = 444, H = 500;
    // fond : ciel pâle, mur d'immeuble, haie
    const g = c.createLinearGradient(0, y0, 0, y0 + H);
    g.addColorStop(0, "#BFD5E6");
    g.addColorStop(0.5, "#E5DDC4");
    g.addColorStop(1, "#C9B890");
    c.fillStyle = g;
    c.fillRect(x0, y0, W, H);
    c.fillStyle = "#D9B58A";
    c.fillRect(x0, y0 + 170, W, 220);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "#7B96B4";
      c.fillRect(x0 + 40 + i * 105, y0 + 200, 55, 70);
      c.fillStyle = "#F4F0E4";
      c.fillRect(x0 + 44 + i * 105, y0 + 204, 47, 62);
    }
    c.fillStyle = "#6E9A52";
    c.fillRect(x0, y0 + 370, W, 50);
    for (let i = 0; i < 22; i++) disque(c, x0 + 10 + i * 20, y0 + 372, 14, i % 2 ? "#5E8A46" : "#78A85A");
    c.fillStyle = "#B8A074";
    c.fillRect(x0, y0 + 420, W, H - 420);
    // deuxième enfant DERRIÈRE elle (à droite) : tête, pull corail, il dépasse à moitié de son épaule
    disque(c, x0 + 345, y0 + 205, 34, "#F3C9A6");
    c.fillStyle = "#B07A3E";
    c.beginPath();
    c.arc(x0 + 345, y0 + 195, 36, Math.PI, 0);
    c.fill();
    c.fillRect(x0 + 309, y0 + 193, 72, 10);
    c.fillStyle = "#17171C";
    c.fillRect(x0 + 332, y0 + 205, 6, 9);
    c.fillRect(x0 + 354, y0 + 205, 6, 9);
    c.strokeStyle = "#17171C";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x0 + 346, y0 + 222, 9, 0.2, 2.9);
    c.stroke();
    c.fillStyle = "#D86A5A";
    c.fillRect(x0 + 300, y0 + 242, 90, 170);
    // la mère : tête, tresse, cardigan vert, jupe brune
    disque(c, x0 + 190, y0 + 165, 46, "#F2C9A5");
    c.strokeStyle = "#6B4226";
    c.lineWidth = 20;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x0 + 148, y0 + 170);
    c.bezierCurveTo(x0 + 128, y0 + 250, x0 + 134, y0 + 330, x0 + 150, y0 + 400);
    c.stroke();
    c.fillStyle = "#6B4226";
    c.beginPath();
    c.arc(x0 + 190, y0 + 150, 50, Math.PI, 0);
    c.fill();
    c.fillRect(x0 + 140, y0 + 148, 100, 22);
    c.fillStyle = "#17171C";
    c.fillRect(x0 + 172, y0 + 168, 8, 12);
    c.fillRect(x0 + 200, y0 + 168, 8, 12);
    c.strokeStyle = "#B8483E";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(x0 + 191, y0 + 190, 14, 0.2, 2.9);
    c.stroke();
    c.fillStyle = "#2F6B4A";
    c.fillRect(x0 + 124, y0 + 218, 130, 190);
    c.fillStyle = "#F1E8D6";
    c.fillRect(x0 + 150, y0 + 236, 78, 150);
    c.fillStyle = "#5B4636";
    c.beginPath();
    c.moveTo(x0 + 120, y0 + 400);
    c.lineTo(x0 + 262, y0 + 400);
    c.lineTo(x0 + 290, y0 + 500);
    c.lineTo(x0 + 96, y0 + 500);
    c.fill();
    // bébé dans ses bras (couverture crème, petit visage)
    c.fillStyle = "#EFE4CA";
    c.beginPath();
    c.roundRect(x0 + 168, y0 + 292, 140, 82, 30);
    c.fill();
    disque(c, x0 + 276, y0 + 300, 28, "#F6D0AE");
    c.fillStyle = "#6A4630";
    c.beginPath();
    c.arc(x0 + 276, y0 + 292, 29, Math.PI, 0);
    c.fill();
    c.fillStyle = "#17171C";
    c.fillRect(x0 + 266, y0 + 302, 5, 7);
    c.fillRect(x0 + 282, y0 + 302, 5, 7);
    // bras de la mère autour du bébé
    c.strokeStyle = "#2F6B4A";
    c.lineWidth = 26;
    c.beginPath();
    c.moveTo(x0 + 130, y0 + 260);
    c.quadraticCurveTo(x0 + 120, y0 + 350, x0 + 220, y0 + 360);
    c.stroke();
    // grain, jaunissement, bords, pli
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = `rgba(${90 + (alea(i) * 90) | 0},${70 + (alea(i + 3) * 70) | 0},40,${0.03 + alea(i + 5) * 0.05})`;
      c.fillRect(x0 + alea(i + 11) * W, y0 + alea(i + 17) * H, 2, 2);
    }
    const v = c.createRadialGradient(x0 + W / 2, y0 + H / 2, 120, x0 + W / 2, y0 + H / 2, 340);
    v.addColorStop(0, "rgba(120,80,30,0)");
    v.addColorStop(1, "rgba(120,80,30,0.34)");
    c.fillStyle = v;
    c.fillRect(x0, y0, W, H);
    c.strokeStyle = "rgba(255,255,240,0.5)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x0 + 20, y0 + H - 90);
    c.lineTo(x0 + W - 30, y0 + H - 120);
    c.stroke();
    c.strokeStyle = "rgba(120,100,60,0.5)";
    c.lineWidth = 2;
    c.strokeRect(2, 2, 508, 636);
  });
}

/** Dos de la photographie : papier jauni et taché, date écrite à la main au stylo bleu. */
export const DATE_PHOTO = "17 MARS";
export function texDosPhoto(): THREE.CanvasTexture {
  return texture("dos-photo", 512, 640, (c) => {
    c.fillStyle = "#EADFBF";
    c.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 26; i++) {
      c.fillStyle = `rgba(150,110,50,${0.03 + alea(i) * 0.05})`;
      c.beginPath();
      c.arc(alea(i + 1) * 512, alea(i + 2) * 640, 14 + alea(i + 3) * 50, 0, 7);
      c.fill();
    }
    c.strokeStyle = "rgba(120,100,60,0.18)";
    c.lineWidth = 2;
    for (let y = 70; y < 140; y += 26) {
      c.beginPath();
      c.moveTo(60, y);
      c.lineTo(450, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(100,80,50,0.35)";
    c.strokeRect(2, 2, 508, 636);
    // tampon du laboratoire, à peine lisible
    c.save();
    c.translate(380, 560);
    c.rotate(-0.2);
    c.strokeStyle = "rgba(120,60,50,0.28)";
    c.lineWidth = 5;
    c.strokeRect(-80, -26, 160, 52);
    c.restore();
    // la date manuscrite, stylo bleu, en travers
    c.save();
    c.translate(70, 250);
    c.rotate(-0.07);
    ecrireMain(c, DATE_PHOTO, 6, 6, 112, 76, "rgba(20,40,120,0.35)", 7);
    ecrireMain(c, DATE_PHOTO, 0, 0, 112, 76, "#1B2F8A", 7);
    c.strokeStyle = "#1B2F8A";
    c.lineWidth = 6;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(4, 150);
    c.quadraticCurveTo(210, 168, 372, 144);
    c.stroke();
    c.restore();
  });
}
