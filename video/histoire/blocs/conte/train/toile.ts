/**
 * « Dans ce train de nuit… » — textures dessinées au canevas (aucune image externe) : ciels (nuit, tunnel, aube, souvenir), plaques de numéros de compartiments,
 * la carte « Réservé : Noé » (texte lisible en gros plan), le ticket « Train de nuit, compartiment neuf », l'horloge et le panneau du quai.
 * Tout est lisible sur un téléphone : grandes formes, fort contraste.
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
export type Ambiance = "nuit" | "tunnel" | "aube" | "souvenir";
/** zénith, milieu, horizon, bas */
export const CIELS: Record<Ambiance, [string, string, string, string]> = {
  nuit: ["#040A30", "#0B1858", "#1E3278", "#162456"],
  tunnel: ["#0A0A10", "#0A0A10", "#0C0C14", "#0A0A10"],
  aube: ["#4D5FA8", "#C58AB0", "#FFB67E", "#FFC890"],
  souvenir: ["#0A1030", "#18285E", "#2C4278", "#1C2E5C"],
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

// ------------------------------------------------------------------ Plaque de numéro de compartiment (laiton, chiffre en relief)
export function texNumero(n: number): THREE.CanvasTexture {
  return texture(`num-${n}`, 256, 256, (c) => {
    c.fillStyle = "#3A2410";
    rr(c, 0, 0, 256, 256, 34);
    c.fill();
    const g = c.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "#E8C46A");
    g.addColorStop(1, "#B8902E");
    c.fillStyle = g;
    rr(c, 14, 14, 228, 228, 26);
    c.fill();
    c.fillStyle = "#2A1A0C";
    c.font = `900 200px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(String(n), 128, 140);
  });
}

// ------------------------------------------------------------------ La carte « Réservé : Noé » (posée sur la couchette)
export function texCarte(): THREE.CanvasTexture {
  return texture("carte", 640, 420, (c) => {
    const g = c.createLinearGradient(0, 0, 640, 420);
    g.addColorStop(0, "#FFF6DC");
    g.addColorStop(1, "#F2E2B8");
    c.fillStyle = g;
    c.fillRect(0, 0, 640, 420);
    c.strokeStyle = "#8A3A2A";
    c.lineWidth = 10;
    c.strokeRect(20, 20, 600, 380);
    c.lineWidth = 3;
    c.strokeRect(36, 36, 568, 348);
    c.fillStyle = "#8A3A2A";
    c.font = `800 82px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("Réservé :", 320, 130);
    c.fillStyle = "#1B2A5A";
    c.font = `900 200px ${POLICE}`;
    c.fillText("Noé", 320, 285);
    c.fillStyle = "rgba(120,90,50,0.18)";
    for (let i = 0; i < 90; i++) c.fillRect(al(i) * 640, al(i + 300) * 420, 2 + al(i + 9) * 4, 1 + al(i + 2) * 2);
  });
}

// ------------------------------------------------------------------ Le ticket « Train de nuit, compartiment neuf »
export function texTicket(): THREE.CanvasTexture {
  return texture("ticket", 640, 400, (c) => {
    c.fillStyle = "#F3E6C4";
    c.fillRect(0, 0, 640, 400);
    c.fillStyle = "#9A2A2A";
    c.fillRect(0, 0, 640, 96);
    c.fillStyle = "#FFF6DC";
    c.font = `900 66px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("TRAIN DE NUIT", 320, 52);
    c.fillStyle = "#2A2418";
    c.font = `800 72px ${POLICE}`;
    c.fillText("COMPARTIMENT", 320, 186);
    c.fillStyle = "#9A2A2A";
    c.font = `900 130px ${POLICE}`;
    c.fillText("NEUF", 320, 296);
    c.fillStyle = "#2A2418";
    for (let i = 0; i < 12; i++) c.fillRect(20 + i * 52, 372, 30, 8);
    c.fillStyle = "#F3E6C4";
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.arc(0, 130 + i * 38, 9, 0, Math.PI * 2);
      c.arc(640, 130 + i * 38, 9, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "rgba(120,90,50,0.16)";
    for (let i = 0; i < 80; i++) c.fillRect(al(i + 50) * 640, al(i + 700) * 400, 2 + al(i + 19) * 4, 1 + al(i + 12) * 2);
  });
}

// ------------------------------------------------------------------ Horloge de gare (hors aiguilles : elles sont fixes, minuit moins cinq)
export function texHorloge(): THREE.CanvasTexture {
  return texture("horloge", 512, 512, (c) => {
    c.fillStyle = "#1A1A20";
    c.beginPath();
    c.arc(256, 256, 252, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F6EFD8";
    c.beginPath();
    c.arc(256, 256, 226, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#1A1A20";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const long = i % 5 === 0;
      c.lineWidth = long ? 12 : 4;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * (long ? 170 : 196), 256 - Math.cos(a) * (long ? 170 : 196));
      c.lineTo(256 + Math.sin(a) * 214, 256 - Math.cos(a) * 214);
      c.stroke();
    }
    c.lineCap = "round";
    c.lineWidth = 18;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(256 - Math.sin(0.5) * 110, 256 - Math.cos(0.5) * 110);
    c.stroke();
    c.lineWidth = 11;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(256 - Math.sin(0.52) * 170, 256 - Math.cos(0.52) * 170 + 6);
    c.stroke();
    c.fillStyle = "#9A2A2A";
    c.beginPath();
    c.arc(256, 256, 16, 0, Math.PI * 2);
    c.fill();
  });
}

// ------------------------------------------------------------------ Panneau de quai
export function texQuai(texte: string): THREE.CanvasTexture {
  return texture(`quai-${texte}`, 512, 160, (c) => {
    c.fillStyle = "#17365E";
    rr(c, 0, 0, 512, 160, 18);
    c.fill();
    c.strokeStyle = "#F6EFD8";
    c.lineWidth = 6;
    rr(c, 8, 8, 496, 144, 12);
    c.stroke();
    c.fillStyle = "#F6EFD8";
    c.font = `900 96px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, 256, 86);
  });
}

// ------------------------------------------------------------------ Étiquette « chemin de fer » du manteau (écusson de la compagnie : une roue ailée stylisée, sans marque réelle)
export function texEcusson(): THREE.CanvasTexture {
  return texture("ecusson", 128, 128, (c) => {
    c.fillStyle = "#C8A24A";
    c.beginPath();
    c.arc(64, 64, 60, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#1B2238";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(64, 64, 34, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.beginPath();
      c.moveTo(64, 64);
      c.lineTo(64 + Math.sin(a) * 34, 64 - Math.cos(a) * 34);
      c.stroke();
    }
  });
}

/** Voile de brume (dégradé) pour l'horizon. */
export function texBrume(): THREE.CanvasTexture {
  return texture("brume", 8, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,0.7)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 128);
  });
}
