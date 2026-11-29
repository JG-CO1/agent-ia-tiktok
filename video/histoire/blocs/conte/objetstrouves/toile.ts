/**
 * « Tout ce que tu trouves devient à toi » — textures dessinées au canevas (aucune image externe) :
 * enseignes de la ruelle des Brocanteurs (texte lisible, police Inter), cadran de la montre à gousset (sans aiguilles : elles sont
 * en 3D), vieille photo d'un bébé à la mèche relevée (la même que celle de Sacha), étoile de scintillement.
 */
import * as THREE from "three";

const POLICE = `"Inter", "Inter Display", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();

function creer(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return [cv, cv.getContext("2d")!];
}
function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const [cv, c] = creer(w, h);
    dessin(c);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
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
function centre(c: CanvasRenderingContext2D, texte: string, x: number, y: number, maxW: number, fs: number, poids = 800, espace = 0) {
  let f = fs;
  c.font = `${poids} ${f}px ${POLICE}`;
  while (c.measureText(texte).width + espace * texte.length > maxW && f > 12) {
    f -= 2;
    c.font = `${poids} ${f}px ${POLICE}`;
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (espace) (c as unknown as { letterSpacing: string }).letterSpacing = `${espace}px`;
  c.fillText(texte, x, y);
  if (espace) (c as unknown as { letterSpacing: string }).letterSpacing = "0px";
}

/** Enseigne en bois : fond coloré, filet clair, texte en capitales (bois sombre ou crème). */
export function texEnseigne(texte: string, fond: string, encre: string, w = 1024, h = 192, sepia = false): THREE.CanvasTexture {
  return texture(`ens-${texte}-${fond}-${encre}-${w}-${sepia ? 1 : 0}`, w, h, (c) => {
    c.fillStyle = "#2A1A10";
    rr(c, 0, 0, w, h, 26);
    c.fill();
    c.fillStyle = fond;
    rr(c, 8, 8, w - 16, h - 16, 20);
    c.fill();
    c.strokeStyle = encre;
    c.globalAlpha = 0.55;
    c.lineWidth = 5;
    rr(c, 22, 22, w - 44, h - 44, 12);
    c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = encre;
    centre(c, texte, w / 2, h / 2 + 3, w - 90, h * 0.5, 900, 2);
  });
}

/** Cadran de la montre : ivoire, anneau doré, chiffres 12-3-6-9, graduations, petit cadran des secondes. Aucune aiguille. */
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 512, 512, (c) => {
    c.fillStyle = "#B8862B";
    c.beginPath();
    c.arc(256, 256, 256, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F4E7C0";
    c.beginPath();
    c.arc(256, 256, 232, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#7A5A1A";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(256, 256, 232, 0, Math.PI * 2);
    c.stroke();
    // graduations
    c.strokeStyle = "#2A2118";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const grand = i % 5 === 0;
      const r0 = grand ? 190 : 208;
      c.lineWidth = grand ? 9 : 3;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0);
      c.lineTo(256 + Math.sin(a) * 222, 256 - Math.cos(a) * 222);
      c.stroke();
    }
    // chiffres
    c.fillStyle = "#2A2118";
    centre(c, "12", 256, 122, 90, 64, 900);
    centre(c, "3", 394, 256, 60, 64, 900);
    centre(c, "6", 256, 392, 60, 64, 900);
    centre(c, "9", 118, 256, 60, 64, 900);
    // petit cadran des secondes
    c.strokeStyle = "#7A5A1A";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(256, 340, 44, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * 34, 340 - Math.cos(a) * 34);
      c.lineTo(256 + Math.sin(a) * 42, 340 - Math.cos(a) * 42);
      c.stroke();
    }
  });
}

/**
 * Photo ancienne d'un bébé : tête carrée, mèche relevée (côté gauche de la photo, comme celle de Sacha), grands yeux bruns,
 * petit sourire, couverture crème rayée, tirage sépia avec bord blanc et rayures.
 */
export function texPhoto(): THREE.CanvasTexture {
  return texture("photo-bebe", 512, 512, (c) => {
    // papier
    c.fillStyle = "#EFE2C2";
    c.fillRect(0, 0, 512, 512);
    // image
    const X = 34;
    const Y = 34;
    const W = 444;
    const H = 444;
    const fond = c.createLinearGradient(0, Y, 0, Y + H);
    fond.addColorStop(0, "#C9B48A");
    fond.addColorStop(1, "#A78E63");
    c.fillStyle = fond;
    c.fillRect(X, Y, W, H);
    // petit décor flou (rideau)
    c.fillStyle = "rgba(120,86,48,0.28)";
    c.fillRect(X, Y, 120, H);
    c.fillStyle = "rgba(255,240,200,0.18)";
    c.fillRect(X + 330, Y, 114, H);
    // couverture
    c.fillStyle = "#F2E8CF";
    rr(c, X + 70, Y + 262, W - 140, 190, 30);
    c.fill();
    c.fillStyle = "#D8C49A";
    for (let i = 0; i < 5; i++) c.fillRect(X + 70, Y + 292 + i * 32, W - 140, 9);
    // tête (carré à coins arrondis)
    c.fillStyle = "#E9BE96";
    rr(c, 146, 128, 220, 214, 22);
    c.fill();
    // cheveux : casquette + côtés
    c.fillStyle = "#7B5334";
    rr(c, 138, 104, 236, 64, 14);
    c.fill();
    c.fillRect(138, 120, 30, 90);
    c.fillRect(344, 120, 30, 90);
    // MÈCHE RELEVÉE (côté gauche) : deux blocs inclinés, plus clairs
    c.save();
    c.translate(188, 106);
    c.rotate(-0.32);
    c.fillStyle = "#8A5E3A";
    rr(c, -24, -68, 48, 76, 10);
    c.fill();
    c.restore();
    c.save();
    c.translate(166, 50);
    c.rotate(-0.78);
    c.fillStyle = "#9A6B44";
    rr(c, -16, -30, 32, 46, 8);
    c.fill();
    c.restore();
    // yeux bruns, grands, avec reflet
    for (const x of [214, 300]) {
      c.fillStyle = "#4A2E1A";
      rr(c, x - 19, 208, 38, 56, 12);
      c.fill();
      c.fillStyle = "#17110C";
      rr(c, x - 11, 218, 22, 36, 8);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.92)";
      c.fillRect(x - 12, 222, 10, 13);
    }
    // joues et sourire
    c.fillStyle = "rgba(210,110,90,0.45)";
    c.fillRect(176, 282, 40, 20);
    c.fillRect(296, 282, 40, 20);
    c.strokeStyle = "#5A2E22";
    c.lineWidth = 9;
    c.lineCap = "round";
    c.beginPath();
    c.arc(256, 280, 36, Math.PI * 0.2, Math.PI * 0.8);
    c.stroke();
    // petites mains sur la couverture
    c.fillStyle = "#E9BE96";
    rr(c, X + 96, Y + 296, 44, 36, 10);
    c.fill();
    rr(c, X + W - 140, Y + 296, 44, 36, 10);
    c.fill();
    // voile sépia, vignette, rayures, bord
    c.fillStyle = "rgba(160,108,40,0.22)";
    c.fillRect(X, Y, W, H);
    const v = c.createRadialGradient(256, 256, 150, 256, 256, 300);
    v.addColorStop(0, "rgba(40,20,0,0)");
    v.addColorStop(1, "rgba(40,20,0,0.45)");
    c.fillStyle = v;
    c.fillRect(X, Y, W, H);
    c.strokeStyle = "rgba(255,246,220,0.22)";
    c.lineWidth = 2;
    for (const [x0, y0, x1, y1] of [[60, 40, 90, 470], [400, 60, 380, 440], [30, 300, 480, 312]] as number[][]) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    }
    c.strokeStyle = "rgba(90,60,30,0.55)";
    c.lineWidth = 4;
    c.strokeRect(X, Y, W, H);
  });
}

/** Étoile de scintillement à quatre branches (blanc doux, fond transparent). */
export function texEtoile(): THREE.CanvasTexture {
  return texture("etoile", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 30);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(255,255,255,0.95)";
    c.beginPath();
    c.moveTo(64, 2);
    c.quadraticCurveTo(68, 60, 126, 64);
    c.quadraticCurveTo(68, 68, 64, 126);
    c.quadraticCurveTo(60, 68, 2, 64);
    c.quadraticCurveTo(60, 60, 64, 2);
    c.closePath();
    c.fill();
  });
}
