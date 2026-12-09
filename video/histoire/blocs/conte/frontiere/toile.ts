/**
 * « Règle n°6 » (frontiere) — textures dessinées au canevas (aucune image externe) : ciels (jour, nuit, feu, aurore) dont le côté ouest est rouge et le côté est bleu,
 * bande lumineuse de la ligne, rideau de lumière, panneau de la règle, cadran de l'horloge de la porte, masque de jumelles, flammes, flocons, étincelles.
 */
import * as THREE from "three";

const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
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
function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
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

// ------------------------------------------------------------------ Ciels
export type Ambiance = "jour" | "nuit" | "feu" | "aurore";
/** [zénith, milieu, haut de l'horizon, horizon, bas] pour (côté bleu, côté rouge) */
const CIELS: Record<Ambiance, { bleu: [string, string, string, string, string]; rouge: [string, string, string, string, string] }> = {
  jour: {
    bleu: ["#6C9ADA", "#A9CBF0", "#D8EBFA", "#F2F8FF", "#E6F0FA"],
    rouge: ["#5A1E14", "#B8421E", "#F2762C", "#FFB45A", "#E89040"],
  },
  nuit: {
    bleu: ["#050A28", "#0C1A52", "#1D3A86", "#3A68B8", "#2A4A90"],
    rouge: ["#1A0608", "#4A1410", "#8A2A14", "#C85A20", "#9A3C18"],
  },
  feu: {
    bleu: ["#1A0A06", "#6A2410", "#D2561C", "#FF9A38", "#E27A28"],
    rouge: ["#140806", "#5A1C0E", "#C84A16", "#FF8A30", "#D86A22"],
  },
  aurore: {
    bleu: ["#0A1646", "#1E3C8E", "#4A86D6", "#9AD2F6", "#6AA6E0"],
    rouge: ["#2A0A38", "#7A1E56", "#D2486A", "#FF9A70", "#E67A58"],
  },
};
export function texCiel(a: Ambiance): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 512, 256, (c) => {
    const { bleu, rouge } = CIELS[a];
    const stops = [0, 0.55, 0.84, 0.917, 1];
    const N = 128;
    const lis = (x: number) => x * x * (3 - 2 * x);
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const w = lis(Math.min(1, Math.max(0, (Math.sin(u * Math.PI * 2) + 0.4) / 0.8))); // 1 = bleu (x > 0), 0 = rouge
      const g = c.createLinearGradient(0, 0, 0, 256);
      for (let k = 0; k < stops.length; k++) {
        const cb = new THREE.Color(bleu[k]);
        const cr = new THREE.Color(rouge[k]);
        g.addColorStop(stops[k], `#${cr.lerp(cb, w).getHexString()}`);
      }
      c.fillStyle = g;
      c.fillRect(Math.floor((i * 512) / N), 0, Math.ceil(512 / N) + 1, 256);
    }
  });
}
/** Couleur du fond (zénith) par ambiance, côté (0 = rouge, 1 = bleu). */
export const fondCote = (a: Ambiance, k: number): [string, string] => {
  const { bleu, rouge } = CIELS[a];
  const m = (i: number) => `#${new THREE.Color(rouge[i]).lerp(new THREE.Color(bleu[i]), k).getHexString()}`;
  return [m(3), m(1)];
};

// ------------------------------------------------------------------ Lumière de la ligne
/** Dégradé gaussien horizontal (centre blanc, bords transparents) : bande lumineuse au sol. */
export function texBande(): THREE.CanvasTexture {
  return texture("bande", 256, 4, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0);
    for (let i = 0; i <= 16; i++) {
      const x = i / 16;
      const a = Math.exp(-Math.pow((x - 0.5) / 0.17, 2));
      g.addColorStop(x, `rgba(255,255,255,${a.toFixed(3)})`);
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 4);
  });
}
/** Dégradé vertical (clair en bas, transparent en haut) : rideau de lumière dressé sur la ligne. */
export function texRideau(): THREE.CanvasTexture {
  return texture("rideau", 4, 256, (c) => {
    const g = c.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.15, "rgba(255,255,255,0.8)");
    g.addColorStop(0.55, "rgba(255,255,255,0.3)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 256);
  });
}
/** Ruban d'aurore : bandes verticales de lumière (rayons), clair en bas, qui s'éteint en haut. */
export function texAurore(): THREE.CanvasTexture {
  return texture("aurore", 256, 256, (c) => {
    for (let i = 0; i < 64; i++) {
      const x = (i / 64) * 256;
      const w = 2 + al(i * 3) * 6;
      const a = 0.25 + al(i + 11) * 0.6;
      const g = c.createLinearGradient(0, 256, 0, 0);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(0.5, `rgba(255,255,255,${a * 0.5})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(x, 0, w, 256);
    }
  });
}

// ------------------------------------------------------------------ Flamme, flocon, braise
/** Langue de feu (jaune au cœur, orange, rouge, transparent). */
export function texFlamme(): THREE.CanvasTexture {
  return texture("flamme", 128, 256, (c) => {
    c.clearRect(0, 0, 128, 256);
    const fond = (rx: number, ry: number, cy: number, g: CanvasGradient) => {
      c.save();
      c.translate(64, cy);
      c.scale(rx / ry, 1);
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, ry, 0, Math.PI * 2);
      c.fill();
      c.restore();
    };
    let g = c.createRadialGradient(0, 0, 4, 0, 0, 120);
    g.addColorStop(0, "rgba(255,120,30,0.95)");
    g.addColorStop(0.6, "rgba(220,50,10,0.55)");
    g.addColorStop(1, "rgba(160,20,0,0)");
    fond(58, 120, 140, g);
    g = c.createRadialGradient(0, 0, 3, 0, 0, 85);
    g.addColorStop(0, "rgba(255,230,120,1)");
    g.addColorStop(0.55, "rgba(255,170,40,0.8)");
    g.addColorStop(1, "rgba(255,110,10,0)");
    fond(34, 85, 160, g);
    g = c.createRadialGradient(0, 0, 2, 0, 0, 44);
    g.addColorStop(0, "rgba(255,255,230,1)");
    g.addColorStop(1, "rgba(255,230,130,0)");
    fond(18, 44, 185, g);
  });
}
/** Flocon : petite étoile à six branches. */
export function texFlocon(): THREE.CanvasTexture {
  return texture("flocon", 64, 64, (c) => {
    c.clearRect(0, 0, 64, 64);
    const g = c.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.75)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    c.strokeStyle = "rgba(255,255,255,0.95)";
    c.lineWidth = 2.5;
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      c.beginPath();
      c.moveTo(32 - Math.cos(a) * 26, 32 - Math.sin(a) * 26);
      c.lineTo(32 + Math.cos(a) * 26, 32 + Math.sin(a) * 26);
      c.stroke();
    }
  });
}

// ------------------------------------------------------------------ Panneau de la règle, cadran, jumelles
export function texPanneau(): THREE.CanvasTexture {
  return texture("panneau", 1024, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 1024, 0);
    g.addColorStop(0, "#5A1C12");
    g.addColorStop(0.5, "#2A2A46");
    g.addColorStop(1, "#1C3A6E");
    c.fillStyle = g;
    rr(c, 0, 0, 1024, 640, 30);
    c.fill();
    c.fillStyle = "#F6F2E8";
    rr(c, 26, 26, 972, 588, 22);
    c.fill();
    const l = c.createLinearGradient(46, 0, 978, 0);
    l.addColorStop(0, "#E8502C");
    l.addColorStop(0.5, "#FFFFFF");
    l.addColorStop(1, "#3C8CE8");
    c.strokeStyle = l;
    c.lineWidth = 12;
    rr(c, 46, 46, 932, 548, 16);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#C8381C";
    c.font = `900 138px ${POLICE}`;
    c.fillText("RÈGLE N°6", 512, 150, 880);
    c.fillStyle = "#1E2A44";
    c.font = `800 74px ${POLICE}`;
    c.fillText("NE TRAVERSE JAMAIS", 512, 290, 900);
    c.fillStyle = "#2468C8";
    c.fillText("LA LIGNE BLEUE", 512, 380, 900);
    c.fillStyle = "#1E2A44";
    c.fillText("APRÈS 18 HEURES", 512, 470, 900);
    c.fillStyle = "#C8381C";
    c.fillRect(330, 540, 364, 8);
  });
}
/** Cadran de l'horloge de la porte (sans aiguilles : elles sont des blocs animés). */
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 512, 512, (c) => {
    c.fillStyle = "#1E2438";
    c.beginPath();
    c.arc(256, 256, 252, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F6F2E6";
    c.beginPath();
    c.arc(256, 256, 232, 0, Math.PI * 2);
    c.fill();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      c.strokeStyle = k % 3 === 0 ? "#C8381C" : "#1E2438";
      c.lineWidth = k % 3 === 0 ? 16 : 8;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196);
      c.lineTo(256 + Math.sin(a) * 222, 256 - Math.cos(a) * 222);
      c.stroke();
    }
    c.fillStyle = "#1E2438";
    c.font = `900 70px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("XII", 256, 112);
    c.fillText("VI", 256, 404);
  });
}
/** Masque de jumelles : deux cercles qui se chevauchent, noir tout autour, fin liseré. */
export function texJumelle(): THREE.CanvasTexture {
  return texture("jumelle", 540, 960, (c) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, 540, 960);
    c.globalCompositeOperation = "destination-out";
    for (const cx of [150, 390]) {
      const g = c.createRadialGradient(cx, 400, 150, cx, 400, 198);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(0.9, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(cx, 400, 198, 0, Math.PI * 2);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
  });
}
