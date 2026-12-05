/**
 * « Règle n°2 : une seule photo par maison » — textures dessinées au canevas (aucune image externe, aucune IA) : photo de famille (mère et bébé devant la mer),
 * nouvelle photo (la mère, le garçon et le père), dos de la photo (écriture manuscrite tremblante, une texture par ligne), photos des fenêtres du quartier,
 * bannière de la règle, chiffres du minuteur, étiquettes de tasses, ciels (heure dorée, matin, crépuscule, nuit), notes de musique, pétales.
 * Personnages dessinés en blocs (comme les avatars du moteur). Tout est lisible sur un téléphone : grande taille, fort contraste.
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
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Bonhomme en blocs (pour les photos)
type Bonhomme = { x: number; sol: number; h: number; haut: string; bas: string; peau?: string; cheveux: string; robe?: boolean; chignon?: boolean; barbe?: boolean; longs?: boolean; sourire?: number; bras?: "bas" | "epaule" | "porte" | "leve"; chapeau?: string; ceinture?: boolean };
function bonhomme(c: CanvasRenderingContext2D, p: Bonhomme) {
  const { x, sol, h } = p;
  const peau = p.peau ?? "#F0C4A0";
  const tete = h * 0.27;
  const jambes = h * 0.31;
  const torse = h * 0.33;
  const lt = h * 0.3; // largeur du torse
  const yJ = sol - jambes;
  const yT = yJ - torse;
  const yH = yT - tete;
  // jambes ou robe
  if (p.robe) {
    c.fillStyle = p.haut;
    c.fillRect(x - lt * 0.62, yJ - h * 0.03, lt * 1.24, jambes * 0.62);
    c.fillStyle = peau;
    c.fillRect(x - lt * 0.34, yJ + jambes * 0.55, lt * 0.26, jambes * 0.45);
    c.fillRect(x + lt * 0.08, yJ + jambes * 0.55, lt * 0.26, jambes * 0.45);
  } else {
    c.fillStyle = p.bas;
    c.fillRect(x - lt * 0.5, yJ, lt * 0.46, jambes);
    c.fillRect(x + lt * 0.04, yJ, lt * 0.46, jambes);
    c.fillStyle = "#F7F2EA";
    c.fillRect(x - lt * 0.52, sol - h * 0.04, lt * 0.5, h * 0.04);
    c.fillRect(x + lt * 0.02, sol - h * 0.04, lt * 0.5, h * 0.04);
  }
  // torse
  c.fillStyle = p.haut;
  c.fillRect(x - lt / 2, yT, lt, torse + (p.robe ? 0 : 1));
  if (p.ceinture) {
    c.fillStyle = "#8A5A36";
    c.fillRect(x - lt / 2, yT + torse * 0.78, lt, torse * 0.14);
    c.fillStyle = "#E9C46A";
    c.fillRect(x - lt * 0.07, yT + torse * 0.78, lt * 0.14, torse * 0.14);
  }
  // bras
  const lb = lt * 0.22;
  c.fillStyle = p.haut;
  const b = p.bras ?? "bas";
  if (b === "bas") {
    c.fillRect(x - lt / 2 - lb, yT, lb, torse * 0.82);
    c.fillRect(x + lt / 2, yT, lb, torse * 0.82);
    c.fillStyle = peau;
    c.fillRect(x - lt / 2 - lb, yT + torse * 0.82, lb, torse * 0.16);
    c.fillRect(x + lt / 2, yT + torse * 0.82, lb, torse * 0.16);
  } else if (b === "epaule") {
    // un bras autour de l'épaule voisine (étreinte de côté)
    c.fillRect(x - lt / 2 - lb, yT, lb, torse * 0.82);
    c.fillRect(x + lt / 2, yT, lb * 2.6, lb * 1.2);
    c.fillStyle = peau;
    c.fillRect(x - lt / 2 - lb, yT + torse * 0.82, lb, torse * 0.16);
    c.fillRect(x + lt / 2 + lb * 2.6, yT, lb * 0.8, lb * 1.2);
  } else if (b === "porte") {
    c.fillRect(x - lt / 2 - lb, yT, lb, torse * 0.55);
    c.fillRect(x + lt / 2, yT, lb, torse * 0.55);
    c.fillRect(x - lt / 2 - lb, yT + torse * 0.45, lt + lb * 2, lb * 1.1);
    c.fillStyle = peau;
    c.fillRect(x - lb * 1.4, yT + torse * 0.45, lb * 2.8, lb * 1.1);
  } else {
    c.fillRect(x - lt / 2 - lb * 1.6, yT - torse * 0.5, lb, torse * 1.0);
    c.fillRect(x + lt / 2 + lb * 0.6, yT - torse * 0.5, lb, torse * 1.0);
    c.fillStyle = peau;
    c.fillRect(x - lt / 2 - lb * 1.6, yT - torse * 0.66, lb, torse * 0.18);
    c.fillRect(x + lt / 2 + lb * 0.6, yT - torse * 0.66, lb, torse * 0.18);
  }
  // tête
  c.fillStyle = peau;
  c.fillRect(x - tete / 2, yH, tete, tete);
  c.fillStyle = p.cheveux;
  c.fillRect(x - tete / 2 - 2, yH - tete * 0.12, tete + 4, tete * 0.3);
  if (p.longs) {
    c.fillRect(x - tete / 2 - tete * 0.1, yH, tete * 0.14, tete * 1.15);
    c.fillRect(x + tete / 2 - tete * 0.04, yH, tete * 0.14, tete * 1.15);
  } else {
    c.fillRect(x - tete / 2 - 2, yH, tete * 0.14, tete * 0.5);
    c.fillRect(x + tete / 2 - tete * 0.12, yH, tete * 0.14, tete * 0.5);
  }
  if (p.chignon) c.fillRect(x - tete * 0.2, yH - tete * 0.42, tete * 0.4, tete * 0.34);
  if (p.chapeau) {
    c.fillStyle = p.chapeau;
    c.fillRect(x - tete * 0.8, yH - tete * 0.1, tete * 1.6, tete * 0.1);
    c.fillRect(x - tete * 0.5, yH - tete * 0.42, tete, tete * 0.34);
  }
  // visage
  c.fillStyle = "#1E1A22";
  const ey = yH + tete * 0.4;
  c.fillRect(x - tete * 0.26, ey - tete * 0.1, tete * 0.11, tete * 0.2);
  c.fillRect(x + tete * 0.15, ey - tete * 0.1, tete * 0.11, tete * 0.2);
  if (p.barbe) {
    c.fillStyle = p.cheveux;
    c.fillRect(x - tete / 2, yH + tete * 0.62, tete, tete * 0.38);
    c.fillStyle = peau;
    c.fillRect(x - tete * 0.2, yH + tete * 0.74, tete * 0.4, tete * 0.1);
  }
  c.strokeStyle = p.barbe ? "#F6E7DA" : "#1E1A22";
  c.lineWidth = Math.max(2, tete * 0.06);
  c.lineCap = "round";
  c.beginPath();
  const sr = p.sourire ?? 1;
  c.arc(x, yH + tete * (p.barbe ? 0.66 : 0.62), tete * 0.2 * sr + 1, Math.PI * 0.15, Math.PI * 0.85);
  c.stroke();
}

function cadrePhoto(c: CanvasRenderingContext2D, w: number, h: number, dessin: (x0: number, y0: number, lw: number, lh: number) => void, bord = 22, bas = 56) {
  c.fillStyle = "#FFFBF0";
  c.fillRect(0, 0, w, h);
  c.save();
  c.beginPath();
  c.rect(bord, bord, w - 2 * bord, h - bord - bas);
  c.clip();
  dessin(bord, bord, w - 2 * bord, h - bord - bas);
  c.restore();
  c.strokeStyle = "rgba(120,90,60,0.25)";
  c.lineWidth = 2;
  c.strokeRect(bord, bord, w - 2 * bord, h - bord - bas);
}

// ------------------------------------------------------------------ LA photo de famille : la mère, le bébé, la mer, un jour d'été
export function texPhotoFamille(): THREE.CanvasTexture {
  return texture("photo-famille", 512, 640, (c) => {
    cadrePhoto(c, 512, 640, (x0, y0, lw, lh) => {
      const g = c.createLinearGradient(0, y0, 0, y0 + lh * 0.55);
      g.addColorStop(0, "#7EC8F2");
      g.addColorStop(1, "#D5EFFB");
      c.fillStyle = g;
      c.fillRect(x0, y0, lw, lh);
      // soleil d'été
      c.fillStyle = "#FFE27A";
      c.beginPath();
      c.arc(x0 + lw * 0.8, y0 + lh * 0.16, 44, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255,244,190,0.45)";
      c.beginPath();
      c.arc(x0 + lw * 0.8, y0 + lh * 0.16, 70, 0, Math.PI * 2);
      c.fill();
      // nuages
      c.fillStyle = "#FFFFFF";
      for (const [nx, ny, nw] of [[0.2, 0.14, 90], [0.52, 0.08, 70], [0.38, 0.24, 60]]) {
        rr(c, x0 + lw * nx, y0 + lh * ny, nw, 22, 11);
        c.fill();
        rr(c, x0 + lw * nx + 16, y0 + lh * ny - 14, nw * 0.55, 22, 11);
        c.fill();
      }
      // mer
      c.fillStyle = "#4CC3D9";
      c.fillRect(x0, y0 + lh * 0.46, lw, lh * 0.22);
      c.fillStyle = "#7DDDE8";
      c.fillRect(x0, y0 + lh * 0.46, lw, lh * 0.04);
      c.strokeStyle = "#FFFFFF";
      c.lineWidth = 4;
      for (let k = 0; k < 9; k++) {
        const wx = x0 + alea(k + 40) * lw;
        const wy = y0 + lh * (0.52 + 0.14 * alea(k + 50));
        c.beginPath();
        c.moveTo(wx, wy);
        c.lineTo(wx + 38, wy);
        c.stroke();
      }
      // voilier
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.moveTo(x0 + lw * 0.2, y0 + lh * 0.45);
      c.lineTo(x0 + lw * 0.2, y0 + lh * 0.3);
      c.lineTo(x0 + lw * 0.2 + 32, y0 + lh * 0.45);
      c.fill();
      c.fillStyle = "#E97A7A";
      c.fillRect(x0 + lw * 0.2 - 18, y0 + lh * 0.45, 62, 9);
      // sable
      c.fillStyle = "#F7DDA4";
      c.fillRect(x0, y0 + lh * 0.66, lw, lh * 0.4);
      c.fillStyle = "#EFCB86";
      for (let k = 0; k < 18; k++) c.fillRect(x0 + alea(k + 70) * lw, y0 + lh * (0.72 + 0.26 * alea(k + 90)), 14, 5);
      // parasol rose
      c.fillStyle = "#8A5A36";
      c.fillRect(x0 + lw * 0.11, y0 + lh * 0.52, 7, lh * 0.3);
      c.fillStyle = "#F59AB4";
      c.beginPath();
      c.moveTo(x0 + lw * 0.11 - 70, y0 + lh * 0.54);
      c.lineTo(x0 + lw * 0.11 + 4, y0 + lh * 0.4);
      c.lineTo(x0 + lw * 0.11 + 78, y0 + lh * 0.54);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.moveTo(x0 + lw * 0.11 - 12, y0 + lh * 0.54);
      c.lineTo(x0 + lw * 0.11 + 4, y0 + lh * 0.4);
      c.lineTo(x0 + lw * 0.11 + 22, y0 + lh * 0.54);
      c.fill();
      // la mère, souriante, le bébé dans les bras
      const sol = y0 + lh * 0.97;
      bonhomme(c, { x: x0 + lw * 0.5, sol, h: lh * 0.7, haut: "#F9E27A", bas: "#F9E27A", cheveux: "#8B5A36", robe: true, chignon: true, bras: "porte", chapeau: "#F6C9D4" });
      // le bébé (rose) tenu devant elle
      const bx = x0 + lw * 0.5;
      const by = sol - lh * 0.7 * 0.5;
      c.fillStyle = "#F7B6C8";
      c.fillRect(bx - 24, by - 6, 48, 52);
      c.fillStyle = "#F0C4A0";
      c.fillRect(bx - 20, by - 44, 40, 40);
      c.fillStyle = "#8B5A36";
      c.fillRect(bx - 22, by - 50, 44, 14);
      c.fillStyle = "#1E1A22";
      c.fillRect(bx - 11, by - 29, 6, 10);
      c.fillRect(bx + 5, by - 29, 6, 10);
      c.strokeStyle = "#1E1A22";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(bx, by - 17, 7, 0.2, Math.PI - 0.2);
      c.stroke();
      // grain chaud d'un vieux tirage
      c.fillStyle = "rgba(255,200,120,0.1)";
      c.fillRect(x0, y0, lw, lh);
    });
    c.fillStyle = "rgba(120,90,60,0.65)";
    c.font = `600 italic 26px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("été", 256, 612);
  });
}

// ------------------------------------------------------------------ La nouvelle photo : la mère, le garçon, le père (flash de nuit devant la porte)
export function texPhotoTrois(): THREE.CanvasTexture {
  return texture("photo-trois", 512, 640, (c) => {
    cadrePhoto(c, 512, 640, (x0, y0, lw, lh) => {
      // nuit bleue, flash qui éclaire la façade
      c.fillStyle = "#26356F";
      c.fillRect(x0, y0, lw, lh);
      c.fillStyle = "#FFFFFF";
      for (let k = 0; k < 14; k++) c.fillRect(x0 + alea(k + 5) * lw, y0 + alea(k + 9) * lh * 0.3, 3, 3);
      const g = c.createRadialGradient(x0 + lw / 2, y0 + lh * 0.7, 20, x0 + lw / 2, y0 + lh * 0.7, lw * 0.78);
      g.addColorStop(0, "#FFF7E0");
      g.addColorStop(1, "rgba(255,240,200,0)");
      c.fillStyle = "#6E7FC4";
      c.fillRect(x0, y0 + lh * 0.2, lw, lh * 0.8);
      // façade rose pâle, porte turquoise, toit corail
      c.fillStyle = "#FFE3D3";
      c.fillRect(x0, y0 + lh * 0.22, lw, lh * 0.8);
      c.fillStyle = "#E98C86";
      c.beginPath();
      c.moveTo(x0 - 10, y0 + lh * 0.24);
      c.lineTo(x0 + lw * 0.5, y0 - 10);
      c.lineTo(x0 + lw + 10, y0 + lh * 0.24);
      c.fill();
      c.fillStyle = "#6FC3B8";
      rr(c, x0 + lw * 0.34, y0 + lh * 0.3, lw * 0.32, lh * 0.55, 6);
      c.fill();
      c.fillStyle = "#FFFBF2";
      c.fillRect(x0 + lw * 0.06, y0 + lh * 0.34, lw * 0.18, lh * 0.2);
      c.fillRect(x0 + lw * 0.76, y0 + lh * 0.34, lw * 0.18, lh * 0.2);
      c.fillStyle = "#FFE9A8";
      c.fillRect(x0 + lw * 0.075, y0 + lh * 0.355, lw * 0.15, lh * 0.15);
      c.fillRect(x0 + lw * 0.775, y0 + lh * 0.355, lw * 0.15, lh * 0.15);
      c.fillStyle = g;
      c.fillRect(x0, y0, lw, lh);
      // trois personnes serrées : la mère, le garçon (devant), le père
      const sol = y0 + lh * 0.98;
      bonhomme(c, { x: x0 + lw * 0.27, sol, h: lh * 0.72, haut: "#F9E27A", bas: "#F9E27A", cheveux: "#8B5A36", robe: true, chignon: true, bras: "epaule" });
      bonhomme(c, { x: x0 + lw * 0.73, sol, h: lh * 0.76, haut: "#8FBF86", bas: "#7B94B8", cheveux: "#4B3426", barbe: true, ceinture: true, bras: "bas" });
      bonhomme(c, { x: x0 + lw * 0.5, sol, h: lh * 0.52, haut: "#F2756B", bas: "#6A86B0", cheveux: "#7A5538", bras: "leve", sourire: 1.25 });
      c.fillStyle = "rgba(255,255,255,0.16)";
      c.fillRect(x0, y0, lw, lh);
    });
    c.fillStyle = "rgba(120,90,60,0.65)";
    c.font = `600 italic 26px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("tous les trois", 256, 612);
  });
}

// ------------------------------------------------------------------ Photo de la voisine (la mère et sa fille : le père, absent, tenait l'appareil)
export function texPhotoVoisins(): THREE.CanvasTexture {
  return texture("photo-voisins", 512, 640, (c) => {
    cadrePhoto(c, 512, 640, (x0, y0, lw, lh) => {
      const g = c.createLinearGradient(0, y0, 0, y0 + lh);
      g.addColorStop(0, "#C9E8FA");
      g.addColorStop(1, "#E4F5D8");
      c.fillStyle = g;
      c.fillRect(x0, y0, lw, lh);
      c.fillStyle = "#A9DE9A";
      c.fillRect(x0, y0 + lh * 0.62, lw, lh * 0.4);
      c.fillStyle = "#F9C6D8";
      for (let k = 0; k < 6; k++) {
        c.beginPath();
        c.arc(x0 + alea(k + 7) * lw, y0 + lh * (0.12 + 0.3 * alea(k + 17)), 26 + 16 * alea(k + 27), 0, Math.PI * 2);
        c.fill();
      }
      const sol = y0 + lh * 0.97;
      bonhomme(c, { x: x0 + lw * 0.34, sol, h: lh * 0.72, haut: "#F4A6B8", bas: "#F4A6B8", cheveux: "#5A3A2A", robe: true, longs: true, bras: "epaule" });
      bonhomme(c, { x: x0 + lw * 0.66, sol, h: lh * 0.5, haut: "#B79BE0", bas: "#B79BE0", cheveux: "#C98A3E", robe: true, longs: true, bras: "leve", sourire: 1.3 });
    });
  });
}

/** Photos du quartier (derrière les vitres) : 4 variantes de familles pastel, de 2 à 4 personnes. */
export function texPhotoQuartier(k: number): THREE.CanvasTexture {
  const v = ((k % 4) + 4) % 4;
  return texture(`photo-quartier-${v}`, 384, 480, (c) => {
    cadrePhoto(c, 384, 480, (x0, y0, lw, lh) => {
      const fonds = [["#BFE3F7", "#D9F0D2"], ["#FFE3C4", "#F6D2DC"], ["#D8D0F2", "#CBEFE0"], ["#FFF0B8", "#CDE9F9"]][v];
      const g = c.createLinearGradient(0, y0, 0, y0 + lh);
      g.addColorStop(0, fonds[0]);
      g.addColorStop(1, fonds[1]);
      c.fillStyle = g;
      c.fillRect(x0, y0, lw, lh);
      c.fillStyle = ["#9FD79A", "#F2B7C5", "#A7C9EE", "#EFC27A"][v];
      c.fillRect(x0, y0 + lh * 0.7, lw, lh);
      const sol = y0 + lh * 0.97;
      const hauts = ["#F28B82", "#7FC8C0", "#F4C25E", "#8DA6EA", "#C59BE0", "#9BCB8E"];
      const nb = 2 + (v % 3);
      for (let i = 0; i < nb; i++) {
        const x = x0 + lw * ((i + 1) / (nb + 1));
        const petit = i === nb - 1 && nb > 2;
        bonhomme(c, { x, sol, h: lh * (petit ? 0.44 : 0.64 + 0.04 * (i % 2)), haut: hauts[(v + i * 2) % 6], bas: ["#6A86B0", "#8A6A55", "#7B6AA8"][(i + v) % 3], cheveux: ["#4B3426", "#C98A3E", "#2E2A28", "#8B5A36"][(i + v * 3) % 4], robe: i % 2 === 1, longs: i % 2 === 1, bras: "bas" });
      }
    }, 18, 44);
  });
}

// ------------------------------------------------------------------ Dos de la photo : carton, écriture manuscrite tremblante (une texture par ligne)
export const LIGNES_DOS = ["Prise par Étienne.", "Celui qui prend la photo", "n'est jamais dessus.", "Je t'aime, mon grand.", "Papa."];
export function texDos(): THREE.CanvasTexture {
  return texture("dos-photo", 512, 640, (c) => {
    c.fillStyle = "#EAD9B6";
    c.fillRect(0, 0, 512, 640);
    for (let k = 0; k < 140; k++) {
      c.fillStyle = `rgba(150,110,60,${0.03 + 0.05 * alea(k + 3)})`;
      c.fillRect(alea(k + 11) * 512, alea(k + 13) * 640, 6 + alea(k + 17) * 40, 2 + alea(k + 19) * 8);
    }
    // taches de vieux carton, coins usés
    c.fillStyle = "rgba(140,100,50,0.1)";
    c.beginPath();
    c.arc(420, 540, 90, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "rgba(120,80,40,0.35)";
    c.lineWidth = 6;
    c.strokeRect(5, 5, 502, 630);
    // timbre-cachet « photo » tout en bas
    c.fillStyle = "rgba(120,80,40,0.4)";
    c.font = `700 22px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("TIRAGE PAPIER", 256, 616);
  });
}
/** Une ligne d'écriture (fond transparent) : lettres une à une, pente et tremblement, encre bleu nuit. */
export function texLigneDos(i: number): THREE.CanvasTexture {
  return texture(`dos-ligne-${i}`, 1024, 128, (c) => {
    const txt = LIGNES_DOS[i];
    const gros = i === 4 ? 92 : i === 0 ? 70 : 62;
    c.fillStyle = "#26356F";
    c.textBaseline = "middle";
    c.textAlign = "left";
    const police = (g: number) => `italic 600 ${g}px "Liberation Serif", "DejaVu Serif", Georgia, serif`;
    c.font = police(gros);
    let w = 0;
    for (const ch of txt) w += c.measureText(ch).width + 1.5;
    let x = (1024 - w) / 2;
    for (let k = 0; k < txt.length; k++) {
      const ch = txt[k];
      c.save();
      const y = 66 + Math.sin(k * 1.9 + i * 3) * 4 + (alea(k + i * 31) - 0.5) * 9 + (k - txt.length / 2) * -0.5;
      c.translate(x, y);
      c.rotate((alea(k * 3 + i) - 0.5) * 0.16 - 0.03);
      c.font = police(gros * (0.94 + 0.12 * alea(k + 5 + i)));
      c.fillText(ch, 0, 0);
      c.restore();
      x += c.measureText(ch).width + 1.5 + (alea(k + 2 + i) - 0.5) * 3;
    }
  });
}

// ------------------------------------------------------------------ Bannière de la règle (diégétique : broderie sur toile crème) et petite plaque
export function texBanniere(): THREE.CanvasTexture {
  return texture("banniere-regle", 1024, 512, (c) => {
    c.fillStyle = "#FFF6E2";
    rr(c, 0, 0, 1024, 512, 40);
    c.fill();
    c.strokeStyle = "#F2756B";
    c.lineWidth = 16;
    rr(c, 22, 22, 980, 468, 30);
    c.stroke();
    c.strokeStyle = "#7FC8C0";
    c.lineWidth = 6;
    rr(c, 52, 52, 920, 408, 20);
    c.stroke();
    // petits cœurs et fleurs brodés
    const fleur = (x: number, y: number, col: string) => {
      c.fillStyle = col;
      for (let a = 0; a < 5; a++) {
        c.beginPath();
        c.arc(x + Math.cos((a * Math.PI * 2) / 5) * 11, y + Math.sin((a * Math.PI * 2) / 5) * 11, 8, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#FFD86A";
      c.beginPath();
      c.arc(x, y, 7, 0, Math.PI * 2);
      c.fill();
    };
    for (const [x, y, k] of [[96, 96, 0], [928, 96, 1], [96, 416, 1], [928, 416, 0]] as number[][]) fleur(x, y, k ? "#F59AB4" : "#9BC9F2");
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#26356F";
    c.font = `900 150px ${POLICE}`;
    c.fillText("RÈGLE N°2", 512, 172);
    c.fillStyle = "#F2756B";
    c.fillRect(250, 262, 524, 8);
    c.fillStyle = "#26356F";
    c.font = `800 74px ${POLICE}`;
    c.fillText("UNE SEULE PHOTO", 512, 345);
    c.fillText("PAR MAISON", 512, 428);
  });
}

// ------------------------------------------------------------------ Minuteur : chiffres à segments (2 caractères), voyant rouge
export function texChiffre(n: number | string): THREE.CanvasTexture {
  return texture(`chiffre-${n}`, 256, 128, (c) => {
    c.fillStyle = "#13231E";
    rr(c, 0, 0, 256, 128, 14);
    c.fill();
    c.fillStyle = "#1E3A31";
    rr(c, 8, 8, 240, 112, 10);
    c.fill();
    const s = String(n);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `800 104px "JetBrains Mono", "DejaVu Sans Mono", monospace`;
    c.fillStyle = "rgba(130,255,170,0.18)";
    c.fillText("88".slice(0, 2), 128, 68);
    c.fillStyle = s === "0" ? "#FF5A4A" : "#8CFFB0";
    c.fillText(s.padStart(2, " "), 128, 68);
  });
}

// ------------------------------------------------------------------ Tasses de la voisine : prénoms (le « PAPA » s'efface)
export function texTasse(nom: string, vide = false): THREE.CanvasTexture {
  return texture(`tasse-${nom}-${vide ? 1 : 0}`, 256, 128, (c) => {
    c.clearRect(0, 0, 256, 128);
    if (vide) return;
    c.fillStyle = "#26356F";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${nom.length > 4 ? 56 : 66}px ${POLICE}`;
    c.fillText(nom, 128, 66);
  });
}

// ------------------------------------------------------------------ Ciels : dégradé vertical (haut = zénith), un par ambiance
export type Ambiance = "or" | "matin" | "dore" | "crep" | "nuit" | "souvenir";
export const CIELS: Record<Ambiance, [string, string, string, string]> = {
  or: ["#8FC3EE", "#F4C2C6", "#FFE0A6", "#FFDDB0"],
  matin: ["#8BC8F2", "#C8E8F8", "#FFF1D6", "#E9F2EE"],
  dore: ["#9CCBF2", "#FFE2B0", "#FFC878", "#FFD8A0"],
  crep: ["#7B8DD6", "#E79DC4", "#FFC8A0", "#EDB5C4"],
  nuit: ["#0C1745", "#27398A", "#5873C4", "#2A3A78"],
  souvenir: ["#A5D3F2", "#FFE6C4", "#FFD9A0", "#FFE2B8"],
};
export function texCiel(a: Ambiance): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 8, 256, (c) => {
    const [z, m, h] = CIELS[a];
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, z);
    g.addColorStop(0.5, m);
    g.addColorStop(0.85, h);
    g.addColorStop(1, h);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}

// ------------------------------------------------------------------ Petits sprites : note de musique, pétale
export function texNote(): THREE.CanvasTexture {
  return texture("note", 128, 128, (c) => {
    c.fillStyle = "#F2756B";
    c.strokeStyle = "#F2756B";
    c.lineWidth = 9;
    c.beginPath();
    c.ellipse(46, 98, 22, 16, -0.4, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(64, 94);
    c.lineTo(64, 20);
    c.lineTo(100, 38);
    c.stroke();
  });
}
export function texPetale(): THREE.CanvasTexture {
  return texture("petale", 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 28);
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(0.55, "#FAB7CF");
    g.addColorStop(1, "rgba(250,183,207,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
}
/** Cœur pastel (flottant pendant l'étreinte). */
export function texCoeur(): THREE.CanvasTexture {
  return texture("coeur", 128, 128, (c) => {
    c.fillStyle = "#F58AAA";
    c.beginPath();
    c.moveTo(64, 108);
    c.bezierCurveTo(8, 70, 14, 20, 64, 44);
    c.bezierCurveTo(114, 20, 120, 70, 64, 108);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.beginPath();
    c.ellipse(40, 46, 9, 6, -0.6, 0, Math.PI * 2);
    c.fill();
  });
}
