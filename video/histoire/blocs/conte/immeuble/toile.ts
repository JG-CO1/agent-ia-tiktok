/**
 * « Règle n°6 » (immeuble) — textures dessinées au canevas (aucune image externe) : ciels (jour, soir, nuit, doré), planche des numéros d'étage,
 * plaques (RDC, 50, 80, 100, règle), cadran géant de la balance, empreinte de la main de maman, bulles de dialogue, étincelles, afficheurs de la balance du hall.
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
export function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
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
export type Ambiance = "jour" | "soir" | "nuit" | "dore";
/** zénith, milieu, horizon, bas */
export const CIELS: Record<Ambiance, [string, string, string, string]> = {
  jour: ["#4C9AEA", "#A9D4F6", "#FFEFCB", "#FFE8BC"],
  soir: ["#46386E", "#C1608A", "#FFA05C", "#FFB878"],
  nuit: ["#0B1030", "#1B2150", "#3A3E7A", "#2A2D5C"],
  dore: ["#7FA6E8", "#F6C48E", "#FFD27A", "#FFDF9E"],
};
export function texCiel(a: Ambiance): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 8, 256, (c) => {
    const [z, m, h, b] = CIELS[a];
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, z);
    g.addColorStop(0.5, m);
    g.addColorStop(0.84, h);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}

// ------------------------------------------------------------------ Numéros d'étage : une planche de 12 × 9 plaquettes (0 à 100)
export const ATLAS = { cols: 12, rows: 9 };
export function texEtages(): THREE.CanvasTexture {
  const W = 192;
  const H = 96;
  return texture("etages", ATLAS.cols * W, ATLAS.rows * H, (c) => {
    for (let n = 0; n <= 100; n++) {
      const x = (n % ATLAS.cols) * W;
      const y = Math.floor(n / ATLAS.cols) * H;
      const or = n >= 90;
      c.fillStyle = or ? "#7A5A18" : "#2A2E3C";
      c.fillRect(x, y, W, H);
      c.fillStyle = or ? "#FFE9A8" : "#F4EAD2";
      rr(c, x + 5, y + 5, W - 10, H - 10, 14);
      c.fill();
      c.fillStyle = or ? "#8A5A00" : "#2A2E3C";
      c.font = `900 ${n >= 100 ? 62 : 74}px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(String(n), x + W / 2, y + H / 2 + 4);
    }
  });
}
/** Rectangle de la planche (u0, v0, u1, v1) pour l'étage `n`. */
export function uvEtage(n: number): [number, number, number, number] {
  const col = n % ATLAS.cols;
  const row = Math.floor(n / ATLAS.cols);
  const u0 = col / ATLAS.cols;
  const u1 = (col + 1) / ATLAS.cols;
  const v1 = 1 - row / ATLAS.rows;
  const v0 = 1 - (row + 1) / ATLAS.rows;
  return [u0, v0, u1, v1];
}

// ------------------------------------------------------------------ Plaques
export function texPlaque(texte: string, fond: string, encre: string, taille = 150, w = 512, h = 256, bord = "#14161E"): THREE.CanvasTexture {
  return texture(`plaque|${texte}|${fond}|${encre}|${taille}|${w}`, w, h, (c) => {
    c.fillStyle = bord;
    c.fillRect(0, 0, w, h);
    c.fillStyle = fond;
    rr(c, 8, 8, w - 16, h - 16, 22);
    c.fill();
    c.fillStyle = encre;
    c.font = `900 ${taille}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, w / 2, h / 2 + taille * 0.04);
  });
}
/** Plaque de règle : « RÈGLE N°6 » puis « INTERDIT DE CHANGER D'ÉTAGE ». */
export function texRegle(): THREE.CanvasTexture {
  return texture("regle", 768, 480, (c) => {
    c.fillStyle = "#1A1C26";
    c.fillRect(0, 0, 768, 480);
    c.fillStyle = "#F4EAD2";
    rr(c, 12, 12, 744, 456, 26);
    c.fill();
    c.fillStyle = "#B8402C";
    rr(c, 12, 12, 744, 130, 26);
    c.fill();
    c.fillRect(12, 90, 744, 52);
    c.fillStyle = "#FFFFFF";
    c.font = `900 52px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("RÈGLE DE L'IMMEUBLE", 384, 80);
    c.fillStyle = "#2A2E3C";
    c.font = `900 78px ${POLICE}`;
    c.fillText("INTERDIT", 384, 228);
    c.fillText("DE CHANGER", 384, 316);
    c.fillText("D'ÉTAGE", 384, 404);
  });
}
/** Plaque de la règle suivante : « RÈGLE N°7 », « DEMAIN ». */
export function texRegle7(): THREE.CanvasTexture {
  return texture("regle7", 768, 480, (c) => {
    c.fillStyle = "#1A1C26";
    c.fillRect(0, 0, 768, 480);
    c.fillStyle = "#FFE9A8";
    rr(c, 12, 12, 744, 456, 26);
    c.fill();
    c.fillStyle = "#C98A1A";
    rr(c, 12, 12, 744, 130, 26);
    c.fill();
    c.fillRect(12, 90, 744, 52);
    c.fillStyle = "#FFFFFF";
    c.font = `900 84px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("RÈGLE N°7", 384, 80);
    c.fillStyle = "#2A2E3C";
    c.font = `900 120px ${POLICE}`;
    c.fillText("DEMAIN", 384, 300);
    c.font = `900 60px ${POLICE}`;
    c.fillText("...", 384, 410);
  });
}
/** Afficheur de la balance du hall : un nombre lumineux sur écran sombre. */
export function texAfficheur(txt: string, couleur = "#7DF0B0"): THREE.CanvasTexture {
  return texture(`aff|${txt}|${couleur}`, 512, 288, (c) => {
    c.fillStyle = "#0A0E14";
    c.fillRect(0, 0, 512, 288);
    c.strokeStyle = "#3A4252";
    c.lineWidth = 10;
    c.strokeRect(5, 5, 502, 278);
    c.fillStyle = "#6A7488";
    c.font = `800 46px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("ÉTAGE", 256, 52);
    c.shadowColor = couleur;
    c.shadowBlur = 36;
    c.fillStyle = couleur;
    c.font = `900 ${txt.length > 2 ? 150 : 190}px ${POLICE}`;
    c.fillText(txt, 256, 168);
  });
}
/** Étiquette lumineuse d'ascenseur (↑ ↓ ou chiffre) sur fond sombre. */
export function texIndic(txt: string, couleur: string): THREE.CanvasTexture {
  return texture(`indic|${txt}|${couleur}`, 256, 128, (c) => {
    c.fillStyle = "#0A0C12";
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = couleur;
    c.shadowColor = couleur;
    c.shadowBlur = 22;
    c.font = `900 96px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(txt, 128, 70);
  });
}

// ------------------------------------------------------------------ Le cadran géant de la balance (0 à 100)
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 1024, 1024, (c) => {
    const g = c.createRadialGradient(512, 512, 40, 512, 512, 500);
    g.addColorStop(0, "#2C3040");
    g.addColorStop(1, "#14161E");
    c.fillStyle = g;
    c.beginPath();
    c.arc(512, 512, 500, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#B88A3A";
    c.lineWidth = 22;
    c.beginPath();
    c.arc(512, 512, 488, 0, Math.PI * 2);
    c.stroke();
    // graduations : 0 en bas à gauche, 100 en bas à droite (270° de course)
    for (let i = 0; i <= 100; i++) {
      const a = Math.PI * 0.75 + (i / 100) * Math.PI * 1.5;
      const long = i % 10 === 0;
      const r0 = long ? 360 : 400;
      c.strokeStyle = long ? "#F2D68A" : "#8A7448";
      c.lineWidth = long ? 10 : 4;
      c.beginPath();
      c.moveTo(512 + Math.cos(a) * r0, 512 + Math.sin(a) * r0);
      c.lineTo(512 + Math.cos(a) * 440, 512 + Math.sin(a) * 440);
      c.stroke();
      if (long) {
        c.fillStyle = "#F2D68A";
        c.font = `900 52px ${POLICE}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(String(i), 512 + Math.cos(a) * 300, 512 + Math.sin(a) * 300);
      }
    }
    c.fillStyle = "#F2D68A";
    c.font = `900 70px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("ÉTAGE", 512, 640);
  });
}
/** Empreinte d'une main ouverte (paume, cinq doigts) : lumineuse sur transparent. */
export function texEmpreinte(): THREE.CanvasTexture {
  return texture("empreinte", 512, 640, (c) => {
    c.clearRect(0, 0, 512, 640);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.ellipse(256, 420, 138, 150, 0, 0, Math.PI * 2);
    c.fill();
    const doigts: Array<[number, number, number, number, number]> = [
      [118, 300, 36, 100, -0.42],
      [188, 210, 38, 125, -0.14],
      [262, 188, 40, 135, 0.0],
      [336, 215, 38, 122, 0.16],
      [398, 330, 34, 90, 0.95],
    ];
    for (const [x, y, rx, ry, a] of doigts) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
      c.fill();
    }
    // contour : on creuse le centre pour laisser un halo de bord
    c.globalCompositeOperation = "source-atop";
    const g = c.createRadialGradient(256, 380, 40, 256, 380, 300);
    g.addColorStop(0, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,1)");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 640);
    c.globalCompositeOperation = "source-over";
  });
}
/** Pastille « 0 » du narrateur (sur la poitrine). */
export function texZero(or = false): THREE.CanvasTexture {
  return texture(`zero|${or}`, 128, 128, (c) => {
    c.fillStyle = or ? "#C98A1A" : "#2A2E3C";
    c.beginPath();
    c.arc(64, 64, 58, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = or ? "#FFF0B8" : "#F4EAD2";
    c.font = `900 ${or ? 60 : 88}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(or ? "100" : "0", 64, 70);
  });
}
/** Disque de lumière annulaire (onde de pouvoir). */
export function texAnneau(): THREE.CanvasTexture {
  return texture("anneau", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 60, 128, 128, 126);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.7, "rgba(255,255,255,0.85)");
    g.addColorStop(0.85, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Éclat à quatre branches (étincelle de pouvoir). */
export function texEtincelle(): THREE.CanvasTexture {
  return texture("etincelle", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(255,255,255,0.95)";
    c.beginPath();
    c.moveTo(64, 2);
    c.lineTo(72, 56);
    c.lineTo(126, 64);
    c.lineTo(72, 72);
    c.lineTo(64, 126);
    c.lineTo(56, 72);
    c.lineTo(2, 64);
    c.lineTo(56, 56);
    c.closePath();
    c.fill();
  });
}
/** Faisceau de rayons (god rays) en éventail, pour la balance qui s'allume. */
export function texRayons(): THREE.CanvasTexture {
  return texture("rayons", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 22; i++) {
      const a = -Math.PI / 2 + (i / 21 - 0.5) * Math.PI * 0.95;
      const g = c.createLinearGradient(256, 256, 256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256);
      g.addColorStop(0, "rgba(255,255,255,0.7)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(256, 256);
      const w = 0.035 + (i % 3) * 0.015;
      c.lineTo(256 + Math.cos(a - w) * 256, 256 + Math.sin(a - w) * 256);
      c.lineTo(256 + Math.cos(a + w) * 256, 256 + Math.sin(a + w) * 256);
      c.closePath();
      c.fill();
    }
  });
}

// ------------------------------------------------------------------ Bulles de dialogue
export type Bulle = { tex: THREE.CanvasTexture; ratio: number };
const bulles = new Map<string, Bulle>();
export function texBulle(texte: string, accent = "#E8805A"): Bulle {
  const cle = `${texte}|${accent}`;
  let b = bulles.get(cle);
  if (!b) {
    const H = 200;
    const mesure = document.createElement("canvas").getContext("2d")!;
    mesure.font = `900 92px ${POLICE}`;
    const W = Math.ceil(mesure.measureText(texte).width + 110);
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const c = cv.getContext("2d")!;
    c.fillStyle = accent;
    rr(c, 4, 4, W - 8, 150, 52);
    c.fill();
    c.fillStyle = "#FFFFFF";
    rr(c, 14, 14, W - 28, 130, 42);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = accent;
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(W / 2 - 26, 140);
    c.lineTo(W / 2 + 2, 196);
    c.lineTo(W / 2 + 28, 140);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.fillRect(W / 2 - 22, 134, 48, 14);
    c.fillStyle = "#1E2030";
    c.font = `900 92px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, W / 2, 82);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    b = { tex, ratio: W / H };
    bulles.set(cle, b);
  }
  return b;
}
