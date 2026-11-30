/**
 * « Statue qui craque » — textures dessinées au canevas (police Inter, aucune image externe) : panneau d'interdiction, plaque POLICE,
 * cadran du craquomètre, éclairs de craquement (fissures lumineuses blanches), visage de la statue, silhouettes de voisins à leurs fenêtres.
 * Tout est lisible : grande taille, fort contraste.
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

/** Panneau émaillé « INTERDIT DE FAIRE CRAQUER » : bord rouge, pictogramme d'une main barrée, lettres noires. Rapport 3 : 2. */
export function texPanneau(): THREE.CanvasTexture {
  return texture("panneau", 960, 640, (c) => {
    c.fillStyle = "#16181C";
    rr(c, 0, 0, 960, 640, 40);
    c.fill();
    c.fillStyle = "#F4F1E6";
    rr(c, 22, 22, 916, 596, 28);
    c.fill();
    c.strokeStyle = "#C8261F";
    c.lineWidth = 26;
    rr(c, 44, 44, 872, 552, 22);
    c.stroke();
    // pictogramme : main (poing) barrée d'un trait rouge, éclair de craquement
    c.fillStyle = "#1B1D22";
    rr(c, 70, 90, 200, 190, 24);
    c.fill();
    for (let i = 0; i < 4; i++) {
      rr(c, 82 + i * 44, 66, 38, 62, 12);
      c.fill();
    }
    c.fillStyle = "#F4F1E6";
    c.strokeStyle = "#F4F1E6";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(190, 150);
    c.lineTo(168, 200);
    c.lineTo(198, 204);
    c.lineTo(170, 262);
    c.stroke();
    c.strokeStyle = "#C8261F";
    c.lineWidth = 26;
    c.beginPath();
    c.arc(170, 188, 138, 0, Math.PI * 2);
    c.moveTo(72, 90);
    c.lineTo(268, 286);
    c.stroke();
    // texte
    c.fillStyle = "#16181C";
    c.textBaseline = "middle";
    c.font = `900 120px ${POLICE}`;
    c.fillText("INTERDIT", 330, 150);
    c.font = `800 82px ${POLICE}`;
    c.fillText("DE FAIRE", 330, 262);
    c.fillStyle = "#C8261F";
    c.font = `900 150px ${POLICE}`;
    c.fillText("CRAQUER", 78, 424);
    c.fillStyle = "#16181C";
    c.font = `700 44px ${POLICE}`;
    c.fillText("ART. 1 · DOIGTS, COU, GENOUX, POIGNETS", 78, 548);
  });
}

/** Plaque bleue « POLICE · CRAQUOMÈTRE » du commissariat. Rapport 4 : 1. */
export function texPolice(): THREE.CanvasTexture {
  return texture("police", 1024, 256, (c) => {
    c.fillStyle = "#0E2A5E";
    rr(c, 0, 0, 1024, 256, 26);
    c.fill();
    c.strokeStyle = "#E9EEF8";
    c.lineWidth = 10;
    rr(c, 14, 14, 996, 228, 18);
    c.stroke();
    c.fillStyle = "#F4F7FF";
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = `900 118px ${POLICE}`;
    c.fillText("POLICE", 512, 100);
    c.font = `700 52px ${POLICE}`;
    c.fillStyle = "#9CC4FF";
    c.fillText("SERVICE DU CRAQUOMÈTRE", 512, 190);
  });
}

/** Cadran du craquomètre : arc vert → orange → rouge, graduations, titre. Carré (la zone utile est la moitié haute). */
export function texCraquometre(): THREE.CanvasTexture {
  return texture("craquometre", 512, 512, (c) => {
    c.fillStyle = "#EDE6D2";
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "#2A2418";
    c.lineWidth = 6;
    c.strokeRect(6, 6, 500, 500);
    const cx = 256;
    const cy = 400;
    const R = 270;
    const arc = (a0: number, a1: number, col: string, r: number, w: number) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.arc(cx, cy, r, Math.PI * (1 + a0), Math.PI * (1 + a1));
      c.stroke();
    };
    arc(0.12, 0.45, "#3E9A4E", R - 30, 44);
    arc(0.45, 0.68, "#E5A21E", R - 30, 44);
    arc(0.68, 0.88, "#C8261F", R - 30, 44);
    c.strokeStyle = "#2A2418";
    c.lineWidth = 5;
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * (1.1 + (i * 0.8) / 20);
      const r0 = R - 62;
      const r1 = R - (i % 5 === 0 ? 100 : 82);
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      c.stroke();
    }
    c.fillStyle = "#2A2418";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 40px ${POLICE}`;
    c.fillText("CRAQUOMÈTRE", 256, 70);
    c.font = `800 34px ${POLICE}`;
    c.fillStyle = "#C8261F";
    c.fillText("CRAC !", 426, 215);
    c.fillStyle = "#2A2418";
    c.font = `700 30px ${POLICE}`;
    c.fillText("0", 66, 300);
    c.fillText("10", 256, 160);
  });
}

/** Éclair de craquement : fissure blanche qui zigzague, avec halo. Fond transparent. Variante `k` = tracé différent. */
export function texFissure(k = 0): THREE.CanvasTexture {
  return texture(`fissure-${k}`, 512, 512, (c) => {
    const trace = (largeur: number, couleur: string, flou: number) => {
      c.save();
      c.strokeStyle = couleur;
      c.lineWidth = largeur;
      c.lineCap = "round";
      c.lineJoin = "miter";
      c.shadowColor = "#FFFFFF";
      c.shadowBlur = flou;
      c.beginPath();
      let x = 256 + (alea(k + 1) - 0.5) * 60;
      let y = 12;
      c.moveTo(x, y);
      const pas = 11;
      for (let i = 0; i < pas; i++) {
        y += 480 / pas;
        x += (alea(k * 31 + i * 7) - 0.5) * 130;
        x = Math.max(80, Math.min(432, x));
        c.lineTo(x, y);
        if (i % 3 === 1) {
          // branche
          const bx = x + (alea(k * 17 + i) - 0.5) * 220;
          const by = y + 40 + alea(k * 13 + i) * 30;
          c.moveTo(x, y);
          c.lineTo(bx, by);
          c.moveTo(x, y);
        }
      }
      c.stroke();
      c.restore();
    };
    trace(18, "rgba(190,225,255,0.55)", 40);
    trace(9, "#FFFFFF", 14);
    trace(3.5, "#FFFFFF", 4);
  });
}

/** Visage de la statue (carré) : pierre gris pâle, sourcils lourds, orbites creuses, nez, moustache, bouche close, fissures. */
export function texVisageStatue(): THREE.CanvasTexture {
  return texture("visage-statue", 256, 256, (c) => {
    c.fillStyle = "#A8B0B2";
    c.fillRect(0, 0, 256, 256);
    // grain de pierre
    for (let i = 0; i < 380; i++) {
      c.fillStyle = `rgba(${70 + alea(i) * 70},${80 + alea(i + 1) * 70},${86 + alea(i + 2) * 70},0.18)`;
      c.fillRect(alea(i + 5) * 256, alea(i + 9) * 256, 3 + alea(i + 3) * 9, 2 + alea(i + 4) * 6);
    }
    // arcades sourcilières lourdes
    c.fillStyle = "#4D565C";
    for (const s of [-1, 1]) {
      c.save();
      c.translate(128 + s * 50, 84);
      c.rotate(s * 0.22);
      c.fillRect(-42, -9, 84, 20);
      c.restore();
    }
    // orbites creuses (les yeux lumineux sont posés par-dessus)
    c.fillStyle = "#222A30";
    for (const s of [-1, 1]) c.fillRect(128 + s * 50 - 28, 100, 56, 32);
    c.fillStyle = "#3A444A";
    for (const s of [-1, 1]) c.fillRect(128 + s * 50 - 28, 132, 56, 7);
    // nez
    c.fillStyle = "#8D979B";
    c.fillRect(116, 104, 24, 78);
    c.fillStyle = "#4D565C";
    c.fillRect(106, 172, 44, 14);
    c.fillRect(138, 110, 5, 64);
    // moustache de pierre
    c.fillStyle = "#6E787D";
    c.fillRect(66, 192, 124, 24);
    c.fillStyle = "#3B444A";
    c.fillRect(92, 222, 72, 7);
    // fissures
    c.strokeStyle = "#454E54";
    c.lineWidth = 3;
    for (const [x0, y0] of [[210, 10], [30, 150]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0 - 18, y0 + 30);
      c.lineTo(x0 - 4, y0 + 52);
      c.lineTo(x0 - 24, y0 + 84);
      c.stroke();
    }
  });
}

/** Fenêtre éclairée avec silhouette de voisin (rideau, tête et épaules, parfois une main sur la vitre). Rapport 3 : 4. */
export function texVoisin(k = 0): THREE.CanvasTexture {
  return texture(`voisin-${k}`, 384, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#FFD98A");
    g.addColorStop(1, "#E8A545");
    c.fillStyle = g;
    c.fillRect(0, 0, 384, 512);
    // rideaux
    c.fillStyle = "rgba(120,60,50,0.85)";
    c.fillRect(0, 0, 56 + (k % 2) * 20, 512);
    c.fillRect(384 - 56 - ((k + 1) % 2) * 20, 0, 70, 512);
    // silhouette
    c.fillStyle = "#1A1410";
    const cx = 192 + (alea(k + 4) - 0.5) * 70;
    c.beginPath();
    c.arc(cx, 250, 62, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(cx - 130, 512);
    c.lineTo(cx - 118, 360);
    c.quadraticCurveTo(cx, 300, cx + 118, 360);
    c.lineTo(cx + 130, 512);
    c.closePath();
    c.fill();
    if (k % 3 === 0) {
      // bonnet à pompon
      c.fillStyle = "#1A1410";
      c.fillRect(cx - 66, 170, 132, 40);
      c.beginPath();
      c.arc(cx, 160, 20, 0, Math.PI * 2);
      c.fill();
    }
    // croisillons
    c.fillStyle = "#3A2A1E";
    c.fillRect(186, 0, 12, 512);
    c.fillRect(0, 240, 384, 12);
    c.fillStyle = "#3A2A1E";
    c.fillRect(0, 0, 384, 10);
    c.fillRect(0, 502, 384, 10);
  });
}

/** Couverture matelassée (intérieur de la tente) : losanges bleu-vert, coutures claires. */
export function texCouverture(): THREE.CanvasTexture {
  return texture("couverture", 512, 512, (c) => {
    c.fillStyle = "#3C6E8E";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = `rgba(${40 + alea(i) * 40},${90 + alea(i + 1) * 50},${120 + alea(i + 2) * 50},0.35)`;
      c.fillRect(alea(i + 5) * 512, alea(i + 9) * 512, 2 + alea(i + 3) * 5, 2 + alea(i + 4) * 5);
    }
    c.strokeStyle = "rgba(205,230,240,0.75)";
    c.lineWidth = 5;
    for (let k = -8; k <= 8; k++) {
      c.beginPath();
      c.moveTo(k * 64, 0);
      c.lineTo(k * 64 + 512, 512);
      c.moveTo(k * 64 + 512, 0);
      c.lineTo(k * 64, 512);
      c.stroke();
    }
  });
}
