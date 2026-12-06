/**
 * « Dans ce village… » — textures dessinées au canevas (aucune image externe, aucune IA) : ciels (crépuscule, nuit, gris des obsèques, matin pur),
 * cadran de l'horloge (21 h 37), enseigne « PAIN », drapeau tricolore, portrait du père (cadre noir), anneau de l'onde de gel, goutte.
 * Lisible sur un téléphone : grande taille, fort contraste.
 */
import * as THREE from "three";

const POLICE = `"Inter", "Inter Display", Arial, sans-serif`;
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

// ------------------------------------------------------------------ Ciels
export type Ambiance = "crep" | "nuit" | "gris" | "matin" | "cuisine" | "chambre";
export const CIELS: Record<Ambiance, [string, string, string, string]> = {
  crep: ["#1F2162", "#5A3E96", "#E8946E", "#D88A74"],
  nuit: ["#070C3A", "#1A2470", "#4A3A94", "#34388A"],
  gris: ["#767A84", "#9396A0", "#B5B8BF", "#A6A9B0"],
  matin: ["#6FB4EE", "#A8D8F6", "#E6F3FA", "#C8E6F8"],
  cuisine: ["#2A1F18", "#3A2A20", "#4A3626", "#3A2A20"],
  chambre: ["#6FB4EE", "#A8D8F6", "#E6F3FA", "#C8E6F8"],
};
export function texCiel(a: Ambiance): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 8, 256, (c) => {
    const [z, m, h] = CIELS[a];
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, z);
    g.addColorStop(0.5, m);
    g.addColorStop(0.86, h);
    g.addColorStop(1, h);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}

// ------------------------------------------------------------------ Cadran : 21 h 37 (petite aiguille presque sur le 10, grande sur le 37)
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 512, 512, (c) => {
    const R = 244;
    c.fillStyle = "#26201C";
    c.beginPath();
    c.arc(256, 256, 256, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F4ECD6";
    c.beginPath();
    c.arc(256, 256, R, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#C9A24A";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(256, 256, R - 10, 0, Math.PI * 2);
    c.stroke();
    // minutes
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2;
      const r1 = k % 5 === 0 ? R - 56 : R - 34;
      c.strokeStyle = "#26201C";
      c.lineWidth = k % 5 === 0 ? 11 : 4;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * (R - 18), 256 - Math.cos(a) * (R - 18));
      c.lineTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1);
      c.stroke();
    }
    // chiffres romains lisibles
    const ROM = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    c.fillStyle = "#26201C";
    c.font = `800 44px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    ROM.forEach((s, k) => {
      const a = (k / 12) * Math.PI * 2;
      c.fillText(s, 256 + Math.sin(a) * (R - 92), 256 - Math.cos(a) * (R - 92));
    });
    // aiguilles : 21 h 37 → heure : 9 h 37 = (9 + 37/60)/12 tours ; minute : 37/60 tour
    const aH = ((9 + 37 / 60) / 12) * Math.PI * 2;
    const aM = (37 / 60) * Math.PI * 2;
    c.lineCap = "round";
    c.strokeStyle = "#1A1410";
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(256 - Math.sin(aH) * 24, 256 + Math.cos(aH) * 24);
    c.lineTo(256 + Math.sin(aH) * (R * 0.5), 256 - Math.cos(aH) * (R * 0.5));
    c.stroke();
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(256 - Math.sin(aM) * 30, 256 + Math.cos(aM) * 30);
    c.lineTo(256 + Math.sin(aM) * (R * 0.78), 256 - Math.cos(aM) * (R * 0.78));
    c.stroke();
    c.fillStyle = "#C9A24A";
    c.beginPath();
    c.arc(256, 256, 16, 0, Math.PI * 2);
    c.fill();
  });
}

// ------------------------------------------------------------------ Enseigne « PAIN » (planche de bois, pain doré)
export function texPain(): THREE.CanvasTexture {
  return texture("pain", 512, 256, (c) => {
    c.fillStyle = "#3A2418";
    rr(c, 0, 0, 512, 256, 26);
    c.fill();
    c.fillStyle = "#8A5A36";
    rr(c, 14, 14, 484, 228, 18);
    c.fill();
    c.fillStyle = "#F6E3B0";
    c.font = `900 118px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("PAIN", 256, 108);
    // baguette et miche
    c.fillStyle = "#D9A04A";
    rr(c, 70, 176, 150, 36, 18);
    c.fill();
    c.fillStyle = "#B87A2E";
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.moveTo(92 + k * 34, 182);
      c.lineTo(104 + k * 34, 206);
      c.lineTo(98 + k * 34, 206);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "#D9A04A";
    c.beginPath();
    c.ellipse(372, 194, 62, 30, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#B87A2E";
    c.lineWidth = 6;
    for (let k = -1; k <= 1; k++) {
      c.beginPath();
      c.moveTo(372 + k * 24 - 8, 172);
      c.lineTo(372 + k * 24 + 8, 212);
      c.stroke();
    }
  });
}

// ------------------------------------------------------------------ Drapeau tricolore (bleu, blanc, rouge)
export function texDrapeau(): THREE.CanvasTexture {
  return texture("drapeau", 192, 128, (c) => {
    c.fillStyle = "#2F4FA0";
    c.fillRect(0, 0, 64, 128);
    c.fillStyle = "#F5F1E6";
    c.fillRect(64, 0, 64, 128);
    c.fillStyle = "#C93A32";
    c.fillRect(128, 0, 64, 128);
  });
}

// ------------------------------------------------------------------ Portrait du père (cadre noir : on n'en voit que l'idée d'un visage doux)
export function texPortrait(): THREE.CanvasTexture {
  return texture("portrait", 256, 384, (c) => {
    c.fillStyle = "#E3D3A8";
    c.fillRect(0, 0, 256, 384);
    const g = c.createRadialGradient(128, 160, 20, 128, 160, 230);
    g.addColorStop(0, "rgba(255,240,200,0.0)");
    g.addColorStop(1, "rgba(120,90,50,0.5)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 384);
    // buste en blocs
    c.fillStyle = "#4A5A3E";
    c.fillRect(40, 250, 176, 134);
    c.fillStyle = "#E0B088";
    c.fillRect(100, 218, 56, 40);
    c.fillRect(70, 100, 116, 126);
    c.fillStyle = "#3A2A20";
    c.fillRect(64, 84, 128, 36);
    c.fillRect(64, 84, 18, 80);
    c.fillRect(174, 84, 18, 80);
    c.fillStyle = "#2A1F18";
    c.fillRect(98, 160, 18, 10);
    c.fillRect(142, 160, 18, 10);
    c.fillStyle = "#8A5A44";
    c.fillRect(104, 200, 50, 8);
    c.fillStyle = "#3A2A20";
    c.fillRect(94, 186, 70, 12);
  });
}

// ------------------------------------------------------------------ Anneau de l'onde (additif) et goutte
export function texAnneau(): THREE.CanvasTexture {
  return texture("anneau", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 60, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.62, "rgba(255,255,255,0)");
    g.addColorStop(0.86, "rgba(255,255,255,0.95)");
    g.addColorStop(0.95, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
export function texGoutte(): THREE.CanvasTexture {
  return texture("goutte", 64, 128, (c) => {
    c.fillStyle = "#BFE6FF";
    c.beginPath();
    c.moveTo(32, 6);
    c.bezierCurveTo(54, 52, 60, 80, 32, 118);
    c.bezierCurveTo(4, 80, 10, 52, 32, 6);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.beginPath();
    c.ellipse(22, 84, 6, 14, 0.2, 0, Math.PI * 2);
    c.fill();
  });
}
/** Feuille morte : carré à nervure (sprite). */
export function texFeuille(): THREE.CanvasTexture {
  return texture("feuille", 64, 64, (c) => {
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(8, 56);
    c.bezierCurveTo(4, 20, 30, 4, 58, 6);
    c.bezierCurveTo(60, 34, 40, 58, 8, 56);
    c.fill();
    c.strokeStyle = "rgba(60,40,20,0.55)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(10, 54);
    c.lineTo(50, 14);
    c.stroke();
  });
}
