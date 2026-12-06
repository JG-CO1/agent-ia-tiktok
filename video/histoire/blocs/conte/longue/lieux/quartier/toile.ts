/**
 * Lieu « quartier » — textures dessinées au canevas (aucune image externe) : ciels, plaque « ne jamais fermer à clé » des portes, inscription lumineuse
 * qui apparaît mot à mot sur le mur du salon, écran du téléphone (viseur, galerie, vieille photo) et la vieille photo du narrateur enfant devant la maison à la porte rouge.
 */
import * as THREE from "three";
import { alea, type Amb } from "./repere";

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

// ------------------------------------------------------------------ Ciels
const CIELS: Record<Amb, [string, string, string, string]> = {
  soir: ["#070C28", "#16215C", "#6A4B7A", "#E8935A"],
  tempete: ["#0C0F16", "#222B38", "#3C4858", "#55606C"],
  matin: ["#A9A8AC", "#C9C0B4", "#EBCFA3", "#F7DFB0"],
};
export const fondQuartier: Record<Amb, string> = { soir: "#2A2250", tempete: "#323C48", matin: "#EBD2A8" };
export function texCiel(a: Amb): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 8, 256, (c) => {
    const [z, h, m, o] = CIELS[a];
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, z);
    g.addColorStop(0.4, h);
    g.addColorStop(0.7, m);
    g.addColorStop(0.9, o);
    g.addColorStop(1, o);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}

// ------------------------------------------------------------------ Plaque des portes : clé barrée
export function texPlaque(): THREE.CanvasTexture {
  return texture("plaque", 256, 320, (c) => {
    c.fillStyle = "#EFE6D0";
    c.fillRect(0, 0, 256, 320);
    c.strokeStyle = "#7A6A50";
    c.lineWidth = 8;
    rr(c, 6, 6, 244, 308, 14);
    c.stroke();
    // pictogramme : clé dans un cercle barré de rouge
    c.strokeStyle = "#B8312F";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(128, 112, 72, 0, Math.PI * 2);
    c.stroke();
    c.save();
    c.translate(128, 112);
    c.rotate(-0.5);
    c.fillStyle = "#3A3A44";
    c.beginPath();
    c.arc(-34, 0, 17, 0, Math.PI * 2);
    c.arc(-34, 0, 7, 0, Math.PI * 2, true);
    c.fill("evenodd");
    c.fillRect(-20, -5, 62, 10);
    c.fillRect(24, 4, 8, 16);
    c.fillRect(36, 4, 8, 12);
    c.restore();
    c.strokeStyle = "#B8312F";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(78, 62);
    c.lineTo(178, 162);
    c.stroke();
    c.fillStyle = "#2A2A34";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 27px ${POLICE}`;
    ["NE JAMAIS", "FERMER SA MAISON", "À CLÉ"].forEach((t, i) => c.fillText(t, 128, 220 + i * 33));
  });
}

// ------------------------------------------------------------------ Inscription lumineuse (mot à mot)
let inscrCv: HTMLCanvasElement | null = null;
let inscrTex: THREE.CanvasTexture | null = null;
let inscrCle = "";
/** `a` : opacité (0..1) de « Quelqu'un », « doit », « toujours », « pouvoir », « rentrer. ». */
export function texInscription(a: number[]): THREE.CanvasTexture {
  const cle = a.map((x) => x.toFixed(2)).join("|");
  if (!inscrCv) {
    inscrCv = document.createElement("canvas");
    inscrCv.width = 1024;
    inscrCv.height = 460;
    inscrTex = new THREE.CanvasTexture(inscrCv);
    inscrTex.colorSpace = THREE.SRGBColorSpace;
    inscrTex.anisotropy = 8;
  }
  if (cle === inscrCle) return inscrTex!;
  inscrCle = cle;
  const c = inscrCv.getContext("2d")!;
  c.clearRect(0, 0, 1024, 460);
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  c.font = `900 124px ${POLICE}`;
  // trois lignes mesurées : les mots sont espacés selon leur largeur réelle, chaque ligne est centrée (et réduite si elle dépasse)
  const lignes: Array<Array<[string, number]>> = [[["QUELQU'UN", 0], ["DOIT", 1]], [["TOUJOURS", 2], ["POUVOIR", 3]], [["RENTRER.", 4]]];
  const ys = [140, 300, 440];
  lignes.forEach((ligne, li) => {
    const esp = 46;
    const ws = ligne.map(([m]) => c.measureText(m).width);
    const tot = ws.reduce((s, w) => s + w, 0) + esp * (ligne.length - 1);
    const k = Math.min(1, 960 / tot);
    let x = (1024 - tot * k) / 2;
    ligne.forEach(([m, i], j) => {
      const o = a[i] ?? 0;
      if (o > 0.01) {
        c.save();
        c.globalAlpha = o;
        c.translate(x, ys[li]);
        c.scale(k, 1);
        c.rotate((alea(li * 5 + j + 3) - 0.5) * 0.03);
        c.shadowColor = "#FFD27A";
        c.shadowBlur = 38;
        c.fillStyle = "#FFE9B0";
        c.fillText(m, 0, 0);
        c.shadowBlur = 0;
        c.fillStyle = "#FFFBEA";
        c.fillText(m, 0, 0);
        c.restore();
      }
      x += (ws[j] + esp) * k;
    });
  });
  inscrTex!.needsUpdate = true;
  return inscrTex!;
}

// ------------------------------------------------------------------ La vieille photo (narrateur enfant devant la maison à la porte rouge)
export function dessinerPhoto(c: CanvasRenderingContext2D, X: number, Y: number, W: number, H: number) {
  c.save();
  c.translate(X, Y);
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  const s = W / 400; // l'image est dessinée dans un repère 400 × (H/s)
  c.scale(s, s);
  const h = H / s;
  // papier jauni + cadre blanc
  c.fillStyle = "#EFE3C6";
  c.fillRect(0, 0, 400, h);
  const px = 22;
  const py = 22;
  const pw = 400 - 44;
  const ph = h - 80;
  c.save();
  c.beginPath();
  c.rect(px, py, pw, ph);
  c.clip();
  // ciel délavé
  const cl = c.createLinearGradient(0, py, 0, py + ph * 0.5);
  cl.addColorStop(0, "#BCC8CC");
  cl.addColorStop(1, "#E4DCC4");
  c.fillStyle = cl;
  c.fillRect(px, py, pw, ph);
  // pelouse et trottoir
  c.fillStyle = "#7E9660";
  c.fillRect(px, py + ph * 0.78, pw, ph * 0.22);
  c.fillStyle = "#C9BFA6";
  c.fillRect(px, py + ph * 0.86, pw, ph * 0.14);
  // la maison : façade crème, toit à pignon, fenêtres chaudes, porte rouge
  const hx = px + 38;
  const hw = pw - 76;
  const top = py + ph * 0.2;
  const bas = py + ph * 0.86;
  c.fillStyle = "#EAD9B8";
  c.fillRect(hx, top + 34, hw, bas - top - 34);
  c.fillStyle = "#8A4A3A";
  c.beginPath();
  c.moveTo(hx - 12, top + 40);
  c.lineTo(hx + hw / 2, top - 26);
  c.lineTo(hx + hw + 12, top + 40);
  c.closePath();
  c.fill();
  c.fillStyle = "#6E3A2E";
  c.fillRect(hx - 12, top + 36, hw + 24, 7);
  for (const fx of [hx + 22, hx + hw - 22 - 46]) {
    c.fillStyle = "#F3F0E4";
    c.fillRect(fx - 4, top + 62, 54, 66);
    c.fillStyle = "#E2B565";
    c.fillRect(fx, top + 66, 46, 58);
    c.fillStyle = "#F3F0E4";
    c.fillRect(fx + 21, top + 66, 4, 58);
    c.fillRect(fx, top + 92, 46, 4);
  }
  c.fillStyle = "#F3F0E4";
  c.fillRect(hx + hw / 2 - 28, bas - 98, 56, 98);
  c.fillStyle = "#B8312F";
  c.fillRect(hx + hw / 2 - 22, bas - 92, 44, 92);
  c.fillStyle = "#D9B75A";
  c.fillRect(hx + hw / 2 + 11, bas - 48, 6, 6);
  c.fillStyle = "#9C8F78";
  c.fillRect(hx + hw / 2 - 34, bas - 4, 68, 6);
  // l'enfant (le narrateur), veste bleu nuit, devant la porte
  const ex = hx + hw / 2 + 52;
  const ey = bas + 24;
  c.fillStyle = "#3A2A24";
  c.fillRect(ex - 15, ey - 6, 12, 8);
  c.fillRect(ex + 3, ey - 6, 12, 8);
  c.fillStyle = "#4F6E8E";
  c.fillRect(ex - 14, ey - 38, 12, 33);
  c.fillRect(ex + 2, ey - 38, 12, 33);
  c.fillStyle = "#2B3A66";
  c.fillRect(ex - 18, ey - 78, 36, 42);
  c.fillRect(ex - 28, ey - 74, 11, 32);
  c.fillRect(ex + 17, ey - 74, 11, 32);
  c.fillStyle = "#F4C9A6";
  c.fillRect(ex - 28, ey - 44, 11, 9);
  c.fillRect(ex + 17, ey - 44, 11, 9);
  c.fillRect(ex - 16, ey - 116, 32, 36);
  c.fillStyle = "#6A4630";
  c.fillRect(ex - 18, ey - 122, 36, 14);
  c.fillRect(ex - 18, ey - 112, 6, 14);
  c.fillStyle = "#2A1A14";
  c.fillRect(ex - 9, ey - 100, 4, 5);
  c.fillRect(ex + 5, ey - 100, 4, 5);
  c.fillStyle = "#B8584C";
  c.fillRect(ex - 6, ey - 88, 12, 4);
  c.restore();
  // voile de vieille photo : sépia, grain, pli diagonal
  c.fillStyle = "rgba(190,140,70,0.16)";
  c.fillRect(px, py, pw, ph);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(${alea(i) > 0.5 ? "255,250,235" : "70,50,30"},${0.05 + alea(i + 9) * 0.09})`;
    c.fillRect(px + alea(i * 3) * pw, py + alea(i * 5) * ph, 2 + alea(i) * 5, 1 + alea(i + 4) * 3);
  }
  c.strokeStyle = "rgba(255,250,235,0.45)";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(px + pw * 0.62, py);
  c.lineTo(px + pw * 0.28, py + ph);
  c.stroke();
  c.strokeStyle = "rgba(120,90,50,0.35)";
  c.lineWidth = 1.5;
  c.strokeRect(px, py, pw, ph);
  c.restore();
}

// ------------------------------------------------------------------ Écran du téléphone (plan de coupe)
let ecranCv: HTMLCanvasElement | null = null;
let ecranTex: THREE.CanvasTexture | null = null;
let ecranCle = "";
export const ECRAN = { w: 540, h: 1100 };
/**
 * mode : 0 = viseur (flash blanc `flash` 0..1), 1 = galerie qui défile (`k` 0..1), 2 = la vieille photo qui s'ouvre (`k` 0..1).
 */
export function texEcran(mode: number, k: number, flash: number): THREE.CanvasTexture {
  const cle = `${mode}|${k.toFixed(3)}|${flash.toFixed(2)}`;
  if (!ecranCv) {
    ecranCv = document.createElement("canvas");
    ecranCv.width = ECRAN.w;
    ecranCv.height = ECRAN.h;
    ecranTex = new THREE.CanvasTexture(ecranCv);
    ecranTex.colorSpace = THREE.SRGBColorSpace;
    ecranTex.anisotropy = 8;
  }
  if (cle === ecranCle) return ecranTex!;
  ecranCle = cle;
  const c = ecranCv.getContext("2d")!;
  const { w, h } = ECRAN;
  c.fillStyle = "#06070C";
  c.fillRect(0, 0, w, h);
  if (mode === 0) {
    // viseur : mur sombre du salon, lettres dorées, quadrillage, bouton de déclenchement
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#1A1410");
    g.addColorStop(1, "#0C0A10");
    c.fillStyle = g;
    c.fillRect(0, 70, w, h - 280);
    c.textAlign = "center";
    c.font = `900 66px ${POLICE}`;
    c.shadowColor = "#FFD27A";
    c.shadowBlur = 28;
    c.fillStyle = "#FFE9B0";
    ["QUELQU'UN DOIT", "TOUJOURS POUVOIR", "RENTRER."].forEach((t, i) => c.fillText(t, w / 2, 420 + i * 120));
    c.shadowBlur = 0;
    c.strokeStyle = "rgba(255,255,255,0.28)";
    c.lineWidth = 2;
    for (const f of [1 / 3, 2 / 3]) {
      c.beginPath();
      c.moveTo(w * f, 70);
      c.lineTo(w * f, h - 210);
      c.moveTo(0, 70 + (h - 280) * f);
      c.lineTo(w, 70 + (h - 280) * f);
      c.stroke();
    }
    c.strokeStyle = "#FFD83A";
    c.lineWidth = 4;
    c.strokeRect(w / 2 - 70, 560 - 70, 140, 140);
    c.fillStyle = "#101014";
    c.fillRect(0, h - 210, w, 210);
    c.fillStyle = "#F4F4F4";
    c.beginPath();
    c.arc(w / 2, h - 105, 62, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#F4F4F4";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(w / 2, h - 105, 80, 0, Math.PI * 2);
    c.stroke();
    if (flash > 0.01) {
      c.fillStyle = `rgba(255,255,255,${flash})`;
      c.fillRect(0, 0, w, h);
    }
  } else if (mode === 1) {
    // galerie : grille de vignettes qui défile vers le haut
    c.fillStyle = "#F2F2F4";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#1A1A22";
    c.font = `800 44px ${POLICE}`;
    c.textAlign = "left";
    c.fillText("Photos", 30, 86);
    const off = k * 900;
    const col = ["#9DB4C8", "#C8A87A", "#8FB28A", "#D6A09A", "#A9A6CC", "#E5CE8A", "#7FA6A8", "#C98F7A"];
    for (let i = 0; i < 60; i++) {
      const cx = (i % 3) * 176 + 20;
      const cy = Math.floor(i / 3) * 176 + 120 - off;
      if (cy < 90 || cy > h - 20) continue;
      c.fillStyle = col[Math.floor(alea(i * 7) * col.length)];
      c.fillRect(cx, cy, 168, 168);
      c.fillStyle = "rgba(255,255,255,0.35)";
      c.fillRect(cx, cy + 112, 168, 56);
      c.fillStyle = "rgba(40,40,60,0.35)";
      c.fillRect(cx + 20, cy + 28 + alea(i) * 30, 60 + alea(i + 3) * 70, 48);
    }
  } else {
    // la vieille photo s'ouvre en plein écran
    c.fillStyle = "#F2F2F4";
    c.fillRect(0, 0, w, h);
    const e = k * k * (3 - 2 * k);
    const tw = 168 + (w - 168) * e;
    const th = (tw * 1.18) | 0;
    const tx = 20 + (w / 2 - tw / 2 - 20) * e;
    const ty = 300 + (150 - 300) * e;
    c.fillStyle = "rgba(0,0,0,0.12)";
    c.fillRect(tx + 6, ty + 8, tw, th);
    dessinerPhoto(c, tx, ty, tw, th);
  }
  ecranTex!.needsUpdate = true;
  return ecranTex!;
}
