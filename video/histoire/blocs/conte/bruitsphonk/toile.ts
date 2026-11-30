/**
 * « Bruits phonk » — textures dessinées au canevas (police Inter, aucune image externe) : enseignes au néon (PHONK, 808, BASS, KICK),
 * anneau d'onde de choc (billboard), fond de l'écran du moniteur et chiffres de la fréquence cardiaque (grande taille, vert vif).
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
    t.anisotropy = 8;
    t.needsUpdate = true;
    if (memo.size > 400) memo.clear();
    memo.set(cle, t);
  }
  return t;
}
function tailleMax(c: CanvasRenderingContext2D, texte: string, maxW: number, poids: number, max: number): number {
  for (let fs = max; fs > 14; fs -= 2) {
    c.font = `${poids} ${fs}px ${POLICE}`;
    if (c.measureText(texte).width <= maxW) return fs;
  }
  return 14;
}

/** Enseigne au néon : lettres blanches cerclées de lueur, tube extérieur coloré (fond transparent). Rapport 8 : 3. */
export function texNeon(texte: string, c1: string, c2: string): THREE.CanvasTexture {
  return texture(`neon-${texte}-${c1}-${c2}`, 768, 288, (c) => {
    c.clearRect(0, 0, 768, 288);
    const fs = tailleMax(c, texte, 700, 900, 230);
    c.font = `900 ${fs}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    // contour sombre (tube éteint)
    c.lineJoin = "round";
    c.lineWidth = 34;
    c.strokeStyle = "#0A0414";
    c.strokeText(texte, 384, 150);
    // halo coloré
    c.shadowColor = c1;
    c.shadowBlur = 38;
    c.lineWidth = 22;
    c.strokeStyle = c1;
    c.strokeText(texte, 384, 150);
    c.shadowBlur = 0;
    c.lineWidth = 12;
    c.strokeStyle = c2;
    c.strokeText(texte, 384, 150);
    // cœur chaud des lettres
    c.fillStyle = "#FFFFFF";
    c.fillText(texte, 384, 150);
    c.lineWidth = 3;
    c.strokeStyle = c2;
    c.strokeText(texte, 384, 150);
  });
}

/** Anneau d'onde de choc : cercle fin lumineux (blanc) qui s'estompe vers l'extérieur et l'intérieur. */
export function texAnneau(): THREE.CanvasTexture {
  return texture("anneau", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.7, "rgba(255,255,255,0)");
    g.addColorStop(0.84, "rgba(255,255,255,0.35)");
    g.addColorStop(0.9, "rgba(255,255,255,1)");
    g.addColorStop(0.94, "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}

/** Fond de l'écran du moniteur : quadrillage vert très sombre, libellés (ECG, bpm, SpO2) ; rapport 2,7 : 1,75. */
export function texEcran(): THREE.CanvasTexture {
  return texture("ecran", 1080, 700, (c) => {
    c.fillStyle = "#02110A";
    c.fillRect(0, 0, 1080, 700);
    c.strokeStyle = "rgba(60,255,140,0.10)";
    c.lineWidth = 2;
    for (let x = 0; x <= 1080; x += 54) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 700);
      c.stroke();
    }
    for (let y = 0; y <= 700; y += 54) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(1080, y);
      c.stroke();
    }
    c.fillStyle = "#3DFF8A";
    c.textBaseline = "top";
    c.font = `800 52px ${POLICE}`;
    c.fillText("ECG II", 40, 34);
    c.font = `700 40px ${POLICE}`;
    c.fillStyle = "#7DFFB0";
    c.fillText("bpm", 886, 330);
    c.fillStyle = "#9FE8FF";
    c.font = `800 44px ${POLICE}`;
    c.fillText("SpO2  97", 40, 626);
    c.fillStyle = "#FFE48A";
    c.fillText("NIBP  112/70", 630, 626);
    c.strokeStyle = "rgba(125,255,176,0.45)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(850, 40);
    c.lineTo(850, 600);
    c.stroke();
  });
}

/** Chiffres de la fréquence cardiaque (3 caractères max), très gros ; rapport 1 : 1. */
export function texChiffres(n: number): THREE.CanvasTexture {
  const txt = String(Math.max(0, Math.round(n)));
  return texture(`chiffres-${txt}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "#3DFF8A";
    c.shadowColor = "#3DFF8A";
    c.shadowBlur = 18;
    const fs = tailleMax(c, txt, 236, 900, 190);
    c.font = `900 ${fs}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(txt, 128, 132);
  });
}
