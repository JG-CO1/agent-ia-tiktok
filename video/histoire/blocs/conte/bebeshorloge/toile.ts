/**
 * « Bébés de l'horloge » — textures dessinées au canevas (police Inter, aucune image externe) : plaques numérotées des berceaux (atlas 1–47),
 * visages de bébés (yeux fermés / grands ouverts / regard sévère / sourire…), marque rouge en forme d'aiguille, lunettes cassées d'Odette,
 * cadran de l'horloge de la mairie (aiguilles qui reculent, flou de rotation), compteur d'années à rebours, réveil rouge 03:33, enseignes.
 * Tout est lisible : grande taille, fort contraste. Les yeux des visages sont aux mêmes coordonnées que ceux des avatars (84 / 172, 116 sur 256),
 * donc la même surcouche de lunettes sert au bébé et à Odette.
 */
import * as THREE from "three";

const POLICE = `"Inter", "Inter Display", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();

function creer(w: number, h: number): { cv: HTMLCanvasElement; c: CanvasRenderingContext2D } {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return { cv, c: cv.getContext("2d")! };
}
function tex(cv: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const { cv, c } = creer(w, h);
    dessin(c);
    t = tex(cv);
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

// ------------------------------------------------------------------ Plaques numérotées (atlas 8 colonnes × 6 lignes)
export const ATLAS = { cols: 8, rows: 6 };
export function texNumeros(): THREE.CanvasTexture {
  return texture("numeros", 1536, 768, (c) => {
    const cw = 192;
    const ch = 128;
    for (let i = 1; i <= 47; i++) {
      const col = (i - 1) % ATLAS.cols;
      const lig = Math.floor((i - 1) / ATLAS.cols);
      const x = col * cw;
      const y = lig * ch;
      c.fillStyle = "#1F2F5C";
      rr(c, x + 4, y + 4, cw - 8, ch - 8, 16);
      c.fill();
      c.fillStyle = "#FBF4E4";
      rr(c, x + 11, y + 11, cw - 22, ch - 22, 11);
      c.fill();
      c.fillStyle = "#E88F6A";
      c.fillRect(x + 11, y + 11, cw - 22, 12);
      c.fillStyle = "#1F2F5C";
      c.font = `900 ${i < 10 ? 92 : 84}px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(String(i), x + cw / 2, y + ch / 2 + 9);
    }
  });
}
/** Rectangle UV de la plaque `i` (1..47) dans l'atlas : [u0, v0, u1, v1] (v vers le haut). */
export function uvNumero(i: number): [number, number, number, number] {
  const col = (i - 1) % ATLAS.cols;
  const lig = Math.floor((i - 1) / ATLAS.cols);
  const u0 = col / ATLAS.cols;
  const u1 = (col + 1) / ATLAS.cols;
  const v1 = 1 - lig / ATLAS.rows;
  const v0 = 1 - (lig + 1) / ATLAS.rows;
  return [u0 + 0.004, v0 + 0.006, u1 - 0.004, v1 - 0.006];
}

// ------------------------------------------------------------------ Visages de bébés (512 × 512, fond transparent)
export type VisageBebe = "ferme" | "ouvert" | "vide" | "severe" | "parle" | "parle2" | "sourire" | "etonne";
export function texVisageBebe(k: VisageBebe): THREE.CanvasTexture {
  return texture(`bebe-${k}`, 512, 512, (c) => {
    c.scale(2, 2);
    const encre = "#1A1620";
    const X = [84, 172];
    const y = 116;
    c.lineCap = "round";
    c.lineJoin = "round";
    // joues roses
    c.fillStyle = "rgba(236,120,120,0.34)";
    for (const x of [58, 198]) {
      c.beginPath();
      c.ellipse(x, 158, 22, 15, 0, 0, Math.PI * 2);
      c.fill();
    }
    const oeilOuvert = (x: number, rx: number, ry: number, pup = 0.62) => {
      c.fillStyle = "#FBFAF4";
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = encre;
      c.beginPath();
      c.ellipse(x, y + 2, rx * pup, ry * pup + 3, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.95)";
      c.beginPath();
      c.arc(x - rx * 0.22, y - ry * 0.28, rx * 0.2, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(x + rx * 0.2, y + ry * 0.3, rx * 0.09, 0, Math.PI * 2);
      c.fill();
    };
    const sourcil = (x: number, ys: number, a: number, w = 40, e = 9) => {
      c.save();
      c.translate(x, ys);
      c.rotate(a);
      c.fillStyle = encre;
      rr(c, -w / 2, -e / 2, w, e, 4);
      c.fill();
      c.restore();
    };
    if (k === "ferme") {
      c.strokeStyle = encre;
      c.lineWidth = 7;
      for (const x of X) {
        c.beginPath();
        c.arc(x, y - 6, 17, Math.PI * 0.12, Math.PI * 0.88);
        c.stroke();
        for (const d of [-1, 0, 1]) {
          c.beginPath();
          c.moveTo(x + d * 11, y + 9);
          c.lineTo(x + d * 14, y + 17);
          c.stroke();
        }
      }
      c.lineWidth = 6;
      c.beginPath();
      c.arc(128, 178, 11, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    } else if (k === "ouvert" || k === "vide") {
      for (const x of X) oeilOuvert(x, 28, k === "ouvert" ? 33 : 29, k === "ouvert" ? 0.62 : 0.5);
      c.fillStyle = encre;
      rr(c, 128 - 11, 183, 22, 8, 4);
      c.fill();
    } else if (k === "etonne") {
      for (const x of X) oeilOuvert(x, 30, 37, 0.5);
      sourcil(X[0], 66, -0.12, 38, 8);
      sourcil(X[1], 66, 0.12, 38, 8);
      c.fillStyle = encre;
      c.beginPath();
      c.ellipse(128, 188, 9, 11, 0, 0, Math.PI * 2);
      c.fill();
    } else if (k === "sourire") {
      // regard doux et vide, large sourire sans dents
      for (const x of X) oeilOuvert(x, 26, 28, 0.66);
      c.strokeStyle = encre;
      c.lineWidth = 8;
      c.beginPath();
      c.arc(128, 150, 40, Math.PI * 0.22, Math.PI * 0.78);
      c.stroke();
    } else {
      // regard sévère de vieille dame : paupières plates, sourcils froncés, bouche pincée
      for (const x of X) {
        oeilOuvert(x, 27, 27, 0.6);
        c.fillStyle = "#E6BE9F";
        c.beginPath();
        c.rect(x - 32, y - 40, 64, 40 - 13);
        c.fill();
        c.strokeStyle = encre;
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(x - 29, y - 13);
        c.lineTo(x + 29, y - 13);
        c.stroke();
      }
      sourcil(X[0] + 2, 82, 0.34, 48, 10);
      sourcil(X[1] - 2, 82, -0.34, 48, 10);
      // plis du front et plis d'amertume
      c.strokeStyle = "rgba(60,40,40,0.5)";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(112, 58);
      c.lineTo(144, 58);
      c.moveTo(118, 66);
      c.lineTo(138, 66);
      for (const s of [-1, 1]) {
        c.moveTo(128 + s * 54, 168);
        c.quadraticCurveTo(128 + s * 50, 184, 128 + s * 40, 196);
      }
      c.stroke();
      c.strokeStyle = encre;
      c.lineWidth = 8;
      if (k === "severe") {
        c.beginPath();
        c.moveTo(106, 192);
        c.quadraticCurveTo(128, 182, 150, 192);
        c.stroke();
      } else {
        c.fillStyle = "#6A2E34";
        c.beginPath();
        c.ellipse(128, 190, k === "parle" ? 15 : 10, k === "parle" ? 12 : 7, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
    }
  });
}

// ------------------------------------------------------------------ Marque rouge : aiguille d'horloge (au poignet)
export function texMarque(): THREE.CanvasTexture {
  return texture("marque", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 126);
    g.addColorStop(0, "rgba(255,70,60,0.5)");
    g.addColorStop(1, "rgba(255,70,60,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#E3231F";
    c.strokeStyle = "#FF8A7A";
    c.lineWidth = 5;
    // aiguille : fine pointe vers le haut, queue courte, rond de pivot
    c.beginPath();
    c.moveTo(128, 20);
    c.lineTo(146, 150);
    c.lineTo(128, 172);
    c.lineTo(110, 150);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(128, 168, 22, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = "#FFD0C8";
    c.beginPath();
    c.arc(128, 168, 7, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#E3231F";
    c.beginPath();
    c.moveTo(128, 186);
    c.lineTo(136, 226);
    c.lineTo(120, 226);
    c.closePath();
    c.fill();
  });
}

// ------------------------------------------------------------------ Lunettes cassées d'Odette (surcouche de visage 512 × 512)
export function texLunettes(): THREE.CanvasTexture {
  return texture("lunettes", 512, 512, (c) => {
    c.scale(2, 2);
    const X = [84, 172];
    const y = 116;
    const R = 37;
    c.lineCap = "round";
    // verres : léger voile bleuté
    for (const x of X) {
      c.fillStyle = "rgba(190,225,255,0.17)";
      c.beginPath();
      c.arc(x, y, R - 2, 0, Math.PI * 2);
      c.fill();
    }
    // reflet
    c.strokeStyle = "rgba(255,255,255,0.7)";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(X[1], y, R - 10, Math.PI * 1.15, Math.PI * 1.45);
    c.stroke();
    // fêlure en étoile sur le verre gauche (côté spectateur) : un éclat manquant, fissures qui rayonnent
    c.save();
    c.beginPath();
    c.arc(X[0], y, R - 2, 0, Math.PI * 2);
    c.clip();
    c.strokeStyle = "rgba(255,255,255,0.95)";
    c.lineWidth = 2.6;
    const cx = X[0] + 7;
    const cy = y - 5;
    const rayons = [[-0.4, 44], [0.5, 40], [1.4, 36], [2.2, 44], [3.0, 38], [3.9, 42], [4.9, 34], [5.6, 40]];
    for (const [a, l] of rayons) {
      c.beginPath();
      c.moveTo(cx, cy);
      const mx = cx + Math.cos(a) * l * 0.5 + Math.sin(a * 3) * 3;
      const my = cy + Math.sin(a) * l * 0.5 + Math.cos(a * 3) * 3;
      c.lineTo(mx, my);
      c.lineTo(cx + Math.cos(a + 0.12) * l, cy + Math.sin(a + 0.12) * l);
      c.stroke();
    }
    c.lineWidth = 1.8;
    for (const r of [10, 20]) {
      c.beginPath();
      for (let k = 0; k <= 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const rr2 = r + (k % 2 ? 3 : -2);
        const px = cx + Math.cos(a) * rr2;
        const py = cy + Math.sin(a) * rr2;
        if (k === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();
    }
    c.fillStyle = "rgba(255,255,255,0.28)";
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + 18, cy - 6);
    c.lineTo(cx + 8, cy + 14);
    c.closePath();
    c.fill();
    c.restore();
    // montures dorées
    c.strokeStyle = "#D6A733";
    c.lineWidth = 7;
    for (const x of X) {
      c.beginPath();
      c.arc(x, y, R, 0, Math.PI * 2);
      c.stroke();
    }
    c.strokeStyle = "#F4D878";
    c.lineWidth = 2.5;
    for (const x of X) {
      c.beginPath();
      c.arc(x, y, R + 2.2, Math.PI * 1.1, Math.PI * 1.6);
      c.stroke();
    }
    // pont et branches (la branche droite est fêlée, rafistolée avec un bout de sparadrap)
    c.strokeStyle = "#D6A733";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(X[0] + R - 1, y - 8);
    c.quadraticCurveTo(128, y - 18, X[1] - R + 1, y - 8);
    c.stroke();
    c.beginPath();
    c.moveTo(X[0] - R + 1, y - 6);
    c.lineTo(8, y - 3);
    c.moveTo(X[1] + R - 1, y - 6);
    c.lineTo(248, y - 3);
    c.stroke();
    c.save();
    c.translate(232, y - 4);
    c.rotate(-0.15);
    c.fillStyle = "#EBD3A8";
    c.fillRect(-9, -7, 18, 14);
    c.strokeStyle = "#7A5A38";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-2, -7);
    c.lineTo(3, 7);
    c.stroke();
    c.restore();
  });
}

// ------------------------------------------------------------------ Réveil / enseigne 03:33 (LED rouge)
export function texReveil(): THREE.CanvasTexture {
  return texture("reveil", 768, 384, (c) => {
    c.fillStyle = "#10131C";
    rr(c, 0, 0, 768, 384, 36);
    c.fill();
    c.strokeStyle = "#2B3350";
    c.lineWidth = 10;
    rr(c, 14, 14, 740, 356, 28);
    c.stroke();
    c.fillStyle = "#06080E";
    rr(c, 40, 52, 688, 230, 18);
    c.fill();
    c.font = `900 205px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = "#FF2A2A";
    c.shadowBlur = 40;
    c.fillStyle = "#FF3B30";
    c.fillText("03:33", 384, 170);
    c.shadowBlur = 0;
    c.font = `800 46px ${POLICE}`;
    c.fillStyle = "#F4D9B8";
    c.fillText("SALLE DES BERCEAUX · 1 – 47", 384, 326);
  });
}
/** Enseigne « MATERNITÉ » (façade). */
export function texEnseigne(): THREE.CanvasTexture {
  return texture("enseigne", 1024, 256, (c) => {
    c.fillStyle = "#1F2F5C";
    rr(c, 0, 0, 1024, 256, 30);
    c.fill();
    c.fillStyle = "#FBF4E4";
    rr(c, 14, 14, 996, 228, 22);
    c.fill();
    c.font = `900 138px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#2E7F6A";
    c.fillText("MATERNITÉ", 512, 132);
    c.fillStyle = "#E88F6A";
    c.fillRect(70, 212, 884, 10);
  });
}
/** Petite ardoise « SALLE DES BERCEAUX » (mur du fond). */
export function texAffiche(): THREE.CanvasTexture {
  return texture("affiche", 512, 384, (c) => {
    c.fillStyle = "#F7EFDC";
    rr(c, 0, 0, 512, 384, 24);
    c.fill();
    c.strokeStyle = "#2E7F6A";
    c.lineWidth = 12;
    rr(c, 16, 16, 480, 352, 18);
    c.stroke();
    c.fillStyle = "#2E7F6A";
    c.font = `900 70px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("NAISSANCES", 256, 108);
    c.font = `800 52px ${POLICE}`;
    c.fillStyle = "#1F2F5C";
    c.fillText("même jour", 256, 190);
    c.font = `900 108px ${POLICE}`;
    c.fillStyle = "#E3231F";
    c.fillText("47", 256, 288);
  });
}

// ------------------------------------------------------------------ Cadran de la mairie (dynamique, redessiné à chaque image)
export type EtatCadran = { h: number; m: number; flou: number; vib: number; lueur: number };
const RAD = Math.PI / 180;
function aiguille(c: CanvasRenderingContext2D, ang: number, long: number, larg: number, couleur: string, queue: number, alpha = 1) {
  c.save();
  c.translate(512, 512);
  c.rotate(ang * RAD);
  c.globalAlpha = alpha;
  c.fillStyle = couleur;
  c.beginPath();
  c.moveTo(-larg, queue);
  c.lineTo(-larg * 0.55, -long * 0.18);
  c.lineTo(0, -long);
  c.lineTo(larg * 0.55, -long * 0.18);
  c.lineTo(larg, queue);
  c.closePath();
  c.fill();
  c.globalAlpha = 1;
  c.restore();
}
export function dessinerCadran(c: CanvasRenderingContext2D, e: EtatCadran) {
  c.clearRect(0, 0, 1024, 1024);
  c.save();
  c.translate(512 + Math.sin(e.vib * 90) * e.vib * 7, 512 + Math.cos(e.vib * 70) * e.vib * 5);
  c.translate(-512, -512);
  // cerclage doré, anneau marine, fond ivoire
  c.fillStyle = "#C79A3C";
  c.beginPath();
  c.arc(512, 512, 506, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#F0D68A";
  c.beginPath();
  c.arc(512, 512, 488, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#1E2B55";
  c.beginPath();
  c.arc(512, 512, 468, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#F6ECD4";
  c.beginPath();
  c.arc(512, 512, 410, 0, Math.PI * 2);
  c.fill();
  // lueur d'état (le cadran « brille » quand il s'emballe)
  if (e.lueur > 0.01) {
    const g = c.createRadialGradient(512, 512, 40, 512, 512, 410);
    g.addColorStop(0, `rgba(255,214,150,${0.5 * e.lueur})`);
    g.addColorStop(1, "rgba(255,214,150,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(512, 512, 410, 0, Math.PI * 2);
    c.fill();
  }
  // graduations et chiffres romains
  c.strokeStyle = "#1E2B55";
  c.fillStyle = "#1E2B55";
  for (let i = 0; i < 60; i++) {
    const a = i * 6 * RAD;
    const grand = i % 5 === 0;
    c.lineWidth = grand ? 12 : 4;
    c.beginPath();
    c.moveTo(512 + Math.sin(a) * (grand ? 340 : 372), 512 - Math.cos(a) * (grand ? 340 : 372));
    c.lineTo(512 + Math.sin(a) * 396, 512 - Math.cos(a) * 396);
    c.stroke();
  }
  const romains = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  c.font = `900 66px ${POLICE}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * RAD;
    c.save();
    c.translate(512 + Math.sin(a) * 282, 512 - Math.cos(a) * 282);
    c.fillText(romains[i], 0, 0);
    c.restore();
  }
  // petits ornements pêche
  c.fillStyle = "#E88F6A";
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 + 15) * RAD;
    c.beginPath();
    c.arc(512 + Math.sin(a) * 322, 512 - Math.cos(a) * 322, 7, 0, Math.PI * 2);
    c.fill();
  }
  // aiguilles : traînées (flou) puis aiguilles nettes
  if (e.flou > 0.02) {
    const n = 7;
    for (let k = 1; k <= n; k++) {
      const dec = e.flou * 26 * k;
      aiguille(c, e.m + dec, 372, 20, "#1E2B55", 56, 0.2 * (1 - k / (n + 1)) * Math.min(1, e.flou));
      aiguille(c, e.h + dec * 0.08, 250, 25, "#1E2B55", 46, 0.16 * (1 - k / (n + 1)) * Math.min(1, e.flou));
    }
  }
  aiguille(c, e.h, 250, 25, "#1E2B55", 46);
  aiguille(c, e.m, 372, 20, "#1E2B55", 56);
  c.fillStyle = "#1E2B55";
  c.beginPath();
  c.arc(512, 512, 34, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#E3A93B";
  c.beginPath();
  c.arc(512, 512, 18, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

/** Plaque du compteur d'années (LED ambre) : année qui défile à rebours. */
export function dessinerCompteur(c: CanvasRenderingContext2D, annee: number, flou: number, lueur: number) {
  c.clearRect(0, 0, 768, 288);
  c.fillStyle = "#0E1220";
  rr(c, 0, 0, 768, 288, 34);
  c.fill();
  c.strokeStyle = "#C79A3C";
  c.lineWidth = 12;
  rr(c, 10, 10, 748, 268, 28);
  c.stroke();
  c.fillStyle = "#05070D";
  rr(c, 36, 62, 696, 196, 16);
  c.fill();
  c.font = `800 38px ${POLICE}`;
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillStyle = "#E8C77A";
  c.fillText("ANNÉE", 46, 38);
  const txt = String(Math.max(0, Math.round(annee)));
  c.font = `900 ${txt.length > 3 ? 168 : 190}px ${POLICE}`;
  c.textAlign = "center";
  c.shadowColor = "#FFB347";
  c.shadowBlur = 28 + 30 * lueur;
  c.fillStyle = annee < 0.5 ? "#FFE0B0" : "#FFB347";
  if (flou > 0.3) {
    c.globalAlpha = 0.35;
    c.fillText(txt, 384 - 5, 168 + 4);
    c.fillText(txt, 384 + 5, 168 - 4);
    c.globalAlpha = 1;
  }
  c.fillText(txt, 384, 168);
  c.shadowBlur = 0;
}

// ------------------------------------------------------------------ Divers
/** Étiquette de bol / napperon : rond ivoire à liseré pêche (soupe de Mamie). */
export function texNapperon(): THREE.CanvasTexture {
  return texture("napperon", 256, 256, (c) => {
    c.fillStyle = "#F9EFD9";
    c.beginPath();
    c.arc(128, 128, 120, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#E88F6A";
    c.lineWidth = 10;
    c.setLineDash([16, 12]);
    c.beginPath();
    c.arc(128, 128, 100, 0, Math.PI * 2);
    c.stroke();
  });
}
/** Ciel d'aube (dégradé vertical bleu nuit → pêche) pour le fond de la place. */
export function texAube(): THREE.CanvasTexture {
  return texture("aube", 8, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#27356B");
    g.addColorStop(0.45, "#8A7FB4");
    g.addColorStop(0.75, "#F0A98E");
    g.addColorStop(1, "#FFD9B0");
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}
