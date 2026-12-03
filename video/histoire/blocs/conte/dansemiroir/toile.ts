/**
 * « Danse miroir » — textures dessinées au canevas (police Inter, aucune image externe) : panneau « INTERDIT DE S'ARRÊTER »,
 * tableau lumineux du retard, ciel étoilé de la vitre, fonds flous, et le miroir de la salle de danse (la ville minuscule, animée).
 * Tout est lisible : grande taille, fort contraste.
 */
import * as THREE from "three";
import { pasMaitre, miroir as miroirPose, type Calage } from "./chore";
import type { Pose } from "../../avatar";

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

/** Panneau lumineux « INTERDIT DE S'ARRÊTER » : cadre néon magenta, silhouette qui danse, barre rouge sur « STOP ». Rapport 3 : 2. */
export function texPanneau(): THREE.CanvasTexture {
  return texture("panneau", 1200, 800, (c) => {
    c.fillStyle = "#12072A";
    rr(c, 0, 0, 1200, 800, 56);
    c.fill();
    // cadre néon double
    c.lineWidth = 22;
    c.strokeStyle = "#FF5CB8";
    c.shadowColor = "#FF5CB8";
    c.shadowBlur = 40;
    rr(c, 34, 34, 1132, 732, 40);
    c.stroke();
    c.strokeStyle = "#6CF2E6";
    c.shadowColor = "#6CF2E6";
    rr(c, 74, 74, 1052, 652, 26);
    c.lineWidth = 10;
    c.stroke();
    c.shadowBlur = 0;
    // pictogramme : danseur aux bras levés, cercle rouge barré « stop »
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(240, 250, 38, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#FFFFFF";
    c.lineCap = "round";
    c.lineWidth = 30;
    c.beginPath();
    c.moveTo(240, 292);
    c.lineTo(240, 440);
    c.moveTo(240, 330);
    c.lineTo(160, 250);
    c.moveTo(240, 330);
    c.lineTo(330, 270);
    c.moveTo(240, 440);
    c.lineTo(180, 540);
    c.moveTo(240, 440);
    c.lineTo(310, 520);
    c.stroke();
    c.strokeStyle = "#FF2B4A";
    c.lineWidth = 34;
    c.beginPath();
    c.arc(240, 380, 190, 0, Math.PI * 2);
    c.moveTo(106, 246);
    c.lineTo(374, 514);
    c.stroke();
    // texte
    c.fillStyle = "#FFFFFF";
    c.textBaseline = "middle";
    c.textAlign = "left";
    c.shadowColor = "#FF5CB8";
    c.shadowBlur = 26;
    c.font = `900 150px ${POLICE}`;
    c.fillText("INTERDIT", 500, 240);
    c.font = `900 118px ${POLICE}`;
    c.fillStyle = "#FFE93B";
    c.fillText("DE S'ARRÊTER", 440, 410);
    c.shadowBlur = 0;
    c.fillStyle = "#6CF2E6";
    c.font = `800 62px ${POLICE}`;
    c.fillText("DE DANSER", 440, 540);
    c.fillStyle = "#FF5CB8";
    c.fillRect(440, 600, 640, 8);
  });
}

/** Tableau du retard : « RETARD » puis la valeur en gros chiffres lumineux (1,0 s, 0,5 s, 0,0 s). */
export function texRetard(valeur: "1,0 s" | "0,5 s" | "0,0 s"): THREE.CanvasTexture {
  return texture(`retard-${valeur}`, 1200, 700, (c) => {
    const col = valeur === "1,0 s" ? "#FFE93B" : valeur === "0,5 s" ? "#FF9A3D" : "#FF3050";
    c.fillStyle = "#0A0418";
    rr(c, 0, 0, 1200, 700, 50);
    c.fill();
    c.strokeStyle = col;
    c.shadowColor = col;
    c.shadowBlur = 36;
    c.lineWidth = 16;
    rr(c, 30, 30, 1140, 640, 36);
    c.stroke();
    c.shadowBlur = 0;
    c.fillStyle = "#6CF2E6";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `800 70px ${POLICE}`;
    c.fillText("RETARD DE LA SILHOUETTE", 600, 130);
    c.fillStyle = col;
    c.shadowColor = col;
    c.shadowBlur = 50;
    c.font = `900 400px ${POLICE}`;
    c.fillText(valeur, 600, 410);
    c.shadowBlur = 0;
    // petites barres : le retard visualisé
    c.fillStyle = "#2A1B4D";
    rr(c, 160, 590, 880, 32, 16);
    c.fill();
    c.fillStyle = col;
    const k = valeur === "1,0 s" ? 1 : valeur === "0,5 s" ? 0.5 : 0.015;
    rr(c, 160, 590, Math.max(30, 880 * k), 32, 16);
    c.fill();
  });
}

/** Voile de ciel (la vitre) : dégradé violet nuit → magenta à l'horizon, étoiles. */
export function texCiel(): THREE.CanvasTexture {
  return texture("ciel-vitre", 1024, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 640);
    g.addColorStop(0, "#150833");
    g.addColorStop(0.6, "#2A1170");
    g.addColorStop(1, "#6A2BB0");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 640);
    for (let i = 0; i < 160; i++) {
      c.fillStyle = `rgba(255,255,255,${0.35 + alea(i) * 0.6})`;
      const r = 1 + alea(i * 3 + 1) * 2.2;
      c.beginPath();
      c.arc(alea(i * 5) * 1024, alea(i * 7 + 2) * 560, r, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Fonds flous (bokeh) : côté ville (magenta / turquoise) ou côté salle (ambre). */
export function texBokeh(chaud: boolean): THREE.CanvasTexture {
  return texture(`bokeh-${chaud ? "chaud" : "ville"}`, 1024, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 640);
    if (chaud) {
      g.addColorStop(0, "#5A3A52");
      g.addColorStop(1, "#C9905C");
    } else {
      g.addColorStop(0, "#1A0A40");
      g.addColorStop(1, "#6A2BB0");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 640);
    const cols = chaud ? ["#FFE2A8", "#FFC27A", "#FFF2DA", "#FFB07A"] : ["#FF5CB8", "#6CF2E6", "#FFE93B", "#B79BFF", "#FFFFFF"];
    for (let i = 0; i < 70; i++) {
      const x = alea(i * 3 + 5) * 1024;
      const y = 80 + alea(i * 5 + 1) * 520;
      const r = 14 + alea(i * 7 + 3) * 46;
      const gg = c.createRadialGradient(x, y, 0, x, y, r);
      const col = cols[Math.floor(alea(i + 9) * cols.length)];
      gg.addColorStop(0, col + "EE");
      gg.addColorStop(0.7, col + "55");
      gg.addColorStop(1, col + "00");
      c.fillStyle = gg;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Fissure lumineuse d'une vitre (un seul rayon ramifié, pour la dernière image : la vitre fêlée entre les deux mains). */
export function texFelure(): THREE.CanvasTexture {
  return texture("felure", 512, 512, (c) => {
    c.strokeStyle = "rgba(255,255,255,0.9)";
    c.shadowColor = "#BFF8FF";
    c.shadowBlur = 14;
    c.lineCap = "round";
    const branche = (x: number, y: number, a: number, l: number, w: number, s: number) => {
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y);
      let cx = x;
      let cy = y;
      let aa = a;
      for (let i = 0; i < 5; i++) {
        aa += (alea(s * 11 + i) - 0.5) * 0.9;
        cx += Math.cos(aa) * (l / 5);
        cy += Math.sin(aa) * (l / 5);
        c.lineTo(cx, cy);
        if (w > 1.5 && i === 2) {
          c.stroke();
          branche(cx, cy, aa + 0.7, l * 0.5, w * 0.6, s * 3 + i);
          c.beginPath();
          c.moveTo(cx, cy);
        }
      }
      c.stroke();
    };
    for (let i = 0; i < 7; i++) branche(256, 256, (i / 7) * Math.PI * 2, 230, 4, i + 1);
  });
}

// ------------------------------------------------------------------ Le miroir de la salle (animé)
export type EtatMiroir = { T: number; gel: boolean; flash: number };
/** Dessine, dans un canevas 1280×440, la ville minuscule telle qu'elle apparaît dans le miroir de Maya. */
export function dessinerMiroir(cv: HTMLCanvasElement, e: EtatMiroir, cles: Parameters<typeof pasMaitre>[0], Th: number) {
  const c = cv.getContext("2d")!;
  const W = cv.width;
  const H = cv.height;
  const hor = H * 0.64;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, e.gel ? "#10122C" : "#1B0A44");
  g.addColorStop(0.62, e.gel ? "#262650" : "#6A2BB0");
  g.addColorStop(1, e.gel ? "#16183A" : "#2A1170");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // étoiles
  for (let i = 0; i < 70; i++) {
    c.fillStyle = `rgba(255,255,255,${0.3 + alea(i) * 0.6})`;
    c.fillRect(alea(i * 3) * W, alea(i * 7 + 1) * hor * 0.7, 2, 2);
  }
  // skyline : immeubles lointains et fenêtres allumées
  for (let i = 0; i < 40; i++) {
    const w = 38 + alea(i + 5) * 40;
    const h = 60 + alea(i + 9) * 150;
    const x = (i / 40) * W + alea(i) * 20 - 20;
    c.fillStyle = i % 2 ? "#2E1A66" : "#3A2178";
    c.fillRect(x, hor - h, w, h);
    for (let y = hor - h + 8; y < hor - 8; y += 14) {
      if (alea(i * 13 + y) < 0.5) {
        c.fillStyle = ["#FFE9A0", "#FF8AD0", "#7CF0E6"][Math.floor(alea(i + y) * 3)];
        c.fillRect(x + 6 + alea(y) * (w - 18), y, 7, 7);
      }
    }
  }
  // sol : damier en perspective
  for (let r = 0; r < 14; r++) {
    const y0 = hor + Math.pow(r / 14, 1.7) * (H - hor);
    const y1 = hor + Math.pow((r + 1) / 14, 1.7) * (H - hor);
    const n = 40;
    for (let k = -n; k < n; k++) {
      const s0 = (r / 14) * 0.9 + 0.1;
      const s1 = ((r + 1) / 14) * 0.9 + 0.1;
      const xa0 = W / 2 + k * 30 * s0;
      const xa1 = W / 2 + (k + 1) * 30 * s0;
      const xb0 = W / 2 + k * 30 * s1;
      const xb1 = W / 2 + (k + 1) * 30 * s1;
      c.fillStyle = (r + k) % 2 ? (e.gel ? "#7A1A58" : "#E3198A") : e.gel ? "#0F6A68" : "#10C8BE";
      c.beginPath();
      c.moveTo(xa0, y0);
      c.lineTo(xa1, y0);
      c.lineTo(xb1, y1);
      c.lineTo(xb0, y1);
      c.closePath();
      c.fill();
    }
  }
  // danseurs minuscules (rangées) : rebond au rythme, bras selon le pas ; figés quand e.gel
  const pose: Pose = pasMaitre(cles, Th);
  const fig = (x: number, y: number, s: number, p: Pose, col: string, contour?: string, dy = 0) => {
    const bras = (cote: number, z: number) => {
      c.beginPath();
      const ang = Math.min(Math.max(z, 0.15), 3.1);
      c.moveTo(x + cote * 3 * s, y - 14 * s - dy);
      c.lineTo(x + cote * (3 + 11 * Math.sin(ang)) * s, y - (14 - 12 * Math.cos(ang)) * s - dy);
      c.stroke();
    };
    if (contour) {
      c.strokeStyle = contour;
      c.lineWidth = 3.4 * s;
      c.fillStyle = contour;
      c.fillRect(x - 3.6 * s, y - 15.6 * s - dy, 7.2 * s, 12.2 * s);
    }
    c.strokeStyle = col;
    c.fillStyle = col;
    c.lineWidth = 2 * s;
    c.fillRect(x - 2.6 * s, y - 15 * s - dy, 5.2 * s, 11 * s);
    c.fillRect(x - 2.2 * s, y - 20.5 * s - dy, 4.4 * s, 4.6 * s);
    bras(1, (p.brasG.z ?? 0) * 1.0);
    bras(-1, (p.brasD.z ?? 0) * 1.0);
    c.fillRect(x - 2.6 * s, y - 4 * s - dy, 2 * s, 4 * s);
    c.fillRect(x + 0.6 * s, y - 4 * s - dy, 2 * s, 4 * s);
  };
  const hop = e.gel ? 0 : Math.abs(Math.sin(e.T * Math.PI * 2)) * 3;
  const rangs = [
    { y: hor + 24, s: 1.05, n: 9 },
    { y: hor + 52, s: 1.5, n: 7 },
    { y: hor + 92, s: 2.2, n: 5 },
  ];
  rangs.forEach((r, ri) => {
    for (let i = 0; i < r.n; i++) {
      const x = W * (0.2 + 0.6 * ((i + 0.5 + (ri % 2) * 0.3) / r.n));
      const col = ["#FF5CB8", "#6CF2E6", "#B79BFF", "#FFE93B", "#FFFFFF"][(i + ri) % 5];
      fig(x, r.y, r.s, pose, col, undefined, hop * r.s * 0.4);
    }
  });
  // le Reflet minuscule, au bout de la rue : noir, contour blanc, bras en miroir
  const pr = miroirPose(pose);
  fig(W / 2, hor + 8, 1.9, pr, "#06040C", "#FFFFFF");
  // éclair froid quand tout s'arrête
  if (e.flash > 0.01) {
    c.fillStyle = `rgba(210,235,255,${Math.min(0.8, e.flash)})`;
    c.fillRect(0, 0, W, H);
  }
}
export type { Calage };
