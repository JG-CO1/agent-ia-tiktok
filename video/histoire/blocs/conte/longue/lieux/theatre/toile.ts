/**
 * Lieu « theatre » — petites textures dessinées au canevas (aucune image externe) : note de musique (sprite), halo.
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
    t.needsUpdate = true;
    memo.set(cle, t);
  }
  return t;
}

/** Croche ♪ ou double croche ♫ blanche à contour doux (on la teinte avec la couleur du matériau). */
export function texNote(double = false): THREE.CanvasTexture {
  return texture(`note-${double ? 2 : 1}`, 128, 128, (c) => {
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = "#FFFFFF";
    c.shadowColor = "rgba(255,255,255,0.9)";
    c.shadowBlur = 10;
    const tete = (x: number, y: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(-0.35);
      c.beginPath();
      c.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    };
    if (!double) {
      tete(46, 96);
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(60, 92);
      c.lineTo(60, 26);
      c.stroke();
      c.beginPath();
      c.moveTo(60, 26);
      c.bezierCurveTo(70, 52, 96, 50, 92, 82);
      c.lineWidth = 9;
      c.stroke();
    } else {
      tete(36, 100);
      tete(92, 88);
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(50, 96);
      c.lineTo(50, 34);
      c.moveTo(106, 84);
      c.lineTo(106, 22);
      c.stroke();
      c.lineWidth = 12;
      c.beginPath();
      c.moveTo(50, 34);
      c.lineTo(106, 22);
      c.stroke();
    }
  });
}
