/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) :
 * accroche « INTERDIT DE TOURNER / LE DOS À LA MER », panneau de la règle (pictogramme : une silhouette DE DOS barrée), enseigne « GLACES » du kiosque,
 * reflet du ciel et des toits dans la flaque (S4, avec la petite lumière qui s'allume), halo doux. Les visages sont ceux du monde « projection ».
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, meler, texHalo, texVisage, type Face } from "../projection/toile";

export { F, meler, texHalo, texVisage, texture, type Face };
type Ctx = CanvasRenderingContext2D;

function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
function ajuste(c: Ctx, texte: string, largeur: number, max: number, police = POLICE, poids = "900"): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, contour?: [string, number]): void {
  ajuste(c, texte, largeur, max);
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (contour) {
    c.strokeStyle = contour[0];
    c.lineWidth = contour[1];
    c.lineJoin = "round";
    c.strokeText(texte, cx, cy);
  }
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
}

/** Accroche collée à la caméra (0–3 s) : « INTERDIT DE TOURNER / LE DOS À LA MER ». Rapport 1024:440. */
export const RATIO_ACCROCHE = 1024 / 440;
export function texAccroche(): THREE.CanvasTexture {
  return texture("pl-accroche", 1024, 440, (c) => {
    c.clearRect(0, 0, 1024, 440);
    c.fillStyle = "rgba(8,20,34,0.74)";
    rr(c, 18, 20, 988, 400, 34);
    c.fill();
    c.strokeStyle = "rgba(255,214,120,0.92)";
    c.lineWidth = 5;
    rr(c, 34, 36, 956, 368, 26);
    c.stroke();
    ecrire(c, "INTERDIT DE TOURNER", 512, 142, 860, 118, "#FFFFFF", ["#06121E", 10]);
    ecrire(c, "LE DOS À LA MER", 512, 300, 860, 132, "#FFD34A", ["#06121E", 10]);
  });
}

/** Silhouette DE DOS (pictogramme) centrée en (x, y), hauteur h. */
function silhouetteDos(c: Ctx, x: number, y: number, h: number, coul: string) {
  c.fillStyle = coul;
  const r = h * 0.11;
  c.beginPath();
  c.arc(x, y - h * 0.38, r, 0, Math.PI * 2);
  c.fill();
  // cheveux (on voit la nuque : la tête est pleine, pas de visage)
  rr(c, x - h * 0.17, y - h * 0.25, h * 0.34, h * 0.36, h * 0.07);
  c.fill();
  rr(c, x - h * 0.24, y - h * 0.24, h * 0.08, h * 0.3, h * 0.04);
  c.fill();
  rr(c, x + h * 0.16, y - h * 0.24, h * 0.08, h * 0.3, h * 0.04);
  c.fill();
  rr(c, x - h * 0.15, y + h * 0.1, h * 0.13, h * 0.38, h * 0.05);
  c.fill();
  rr(c, x + h * 0.02, y + h * 0.1, h * 0.13, h * 0.38, h * 0.05);
  c.fill();
}
/** Panneau de la règle : pictogramme (silhouette de dos devant des vagues, barrée de rouge) + « NE TOURNEZ JAMAIS / LE DOS À LA MER ». Rapport 512:640. */
export const RATIO_PANNEAU = 512 / 640;
export function texPanneau(): THREE.CanvasTexture {
  return texture("pl-panneau", 512, 640, (c) => {
    c.fillStyle = "#F4F0E2";
    c.fillRect(0, 0, 512, 640);
    c.strokeStyle = "#1E3A6A";
    c.lineWidth = 14;
    rr(c, 12, 12, 488, 616, 28);
    c.stroke();
    // vagues stylisées derrière la silhouette
    c.strokeStyle = "#2E7AB8";
    c.lineWidth = 12;
    c.lineCap = "round";
    for (const y of [300, 336]) {
      c.beginPath();
      for (let x = 110; x <= 402; x += 4) {
        const yy = y + Math.sin((x - 110) / 23) * 10;
        if (x === 110) c.moveTo(x, yy);
        else c.lineTo(x, yy);
      }
      c.stroke();
    }
    silhouetteDos(c, 256, 230, 230, "#1A1A22");
    // interdit : cercle rouge barré
    c.strokeStyle = "#D42A2A";
    c.lineWidth = 26;
    c.beginPath();
    c.arc(256, 220, 150, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(256 - 106, 220 - 106);
    c.lineTo(256 + 106, 220 + 106);
    c.stroke();
    c.fillStyle = "#1E3A6A";
    c.fillRect(36, 408, 440, 6);
    ecrire(c, "NE TOURNEZ JAMAIS", 256, 470, 430, 64, "#1A1A22");
    ecrire(c, "LE DOS À LA MER", 256, 556, 430, 74, "#C42020");
  });
}
/** Enseigne du kiosque « GLACES » (rayures roses et blanches). Rapport 512:128. */
export const RATIO_GLACES = 4;
export function texGlaces(): THREE.CanvasTexture {
  return texture("pl-glaces", 512, 128, (c) => {
    c.fillStyle = "#FFF6F8";
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = "#F07AA0";
    for (let x = 0; x < 512; x += 64) c.fillRect(x, 0, 32, 128);
    c.fillStyle = "rgba(255,255,255,0.9)";
    rr(c, 70, 14, 372, 100, 22);
    c.fill();
    ecrire(c, "GLACES", 256, 66, 330, 84, "#C2245A");
  });
}

/**
 * Reflet dans la flaque (S4) : vu depuis le large, la flaque renvoie le ciel derrière le narrateur (haut du ciel près de la caméra, horizon au fond),
 * la ligne des toits sombres au fond, et — quand `lum` > 0 — une petite lumière chaude au-dessus des toits. Rapport 1:1 ; v = 1 au fond (côté ville).
 */
export function texFlaque(zen: string, mil: string, hor: string, lum: number): THREE.CanvasTexture {
  const q = Math.round(lum * 8) / 8;
  return texture(`pl-flaque|${zen}|${mil}|${hor}|${q}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    // la plaque est posée à plat, haut de texture côté mer (vers la caméra) : on dessine retourné (toits au bas du canevas = côté ville)
    c.translate(0, 512);
    c.scale(1, -1);
    const g = c.createLinearGradient(0, 512, 0, 0);
    g.addColorStop(0, meler(zen, "#000000", 0.25));
    g.addColorStop(0.55, meler(mil, "#000000", 0.15));
    g.addColorStop(0.86, meler(hor, "#000000", 0.1));
    g.addColorStop(1, meler(hor, "#000000", 0.2));
    c.fillStyle = g;
    // bord irrégulier, doux
    c.save();
    c.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const r = 236 + 14 * Math.sin(a * 3 + 1) + 8 * Math.sin(a * 7);
      const x = 256 + Math.cos(a) * r;
      const y = 256 + Math.sin(a) * r * 0.98;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
    c.clip();
    c.fillRect(0, 0, 512, 512);
    // les toits (inversés : vus dans l'eau, ils pendent depuis le fond)
    c.fillStyle = "rgba(22,18,30,0.92)";
    c.beginPath();
    c.moveTo(0, 0);
    let x = 0;
    let k = 0;
    while (x < 512) {
      const w = 40 + ((k * 37) % 50);
      const h = 52 + ((k * 53) % 40);
      c.lineTo(x, h);
      c.lineTo(x + w * 0.5, h + 18 + ((k * 13) % 14));
      c.lineTo(x + w, h);
      x += w;
      k++;
    }
    c.lineTo(512, 0);
    c.closePath();
    c.fill();
    // fenêtres éclairées dans les toits sombres
    c.fillStyle = "rgba(255,190,110,0.55)";
    for (let i = 0; i < 9; i++) c.fillRect(20 + i * 54 + ((i * 17) % 20), 18 + ((i * 23) % 30), 7, 9);
    // la petite lumière, au-dessus des toits (sur la dune qu'on ne voit pas)
    if (q > 0) {
      const lx = 300;
      const ly = 160;
      const h = c.createRadialGradient(lx, ly, 0, lx, ly, 38);
      h.addColorStop(0, `rgba(255,236,180,${0.95 * q})`);
      h.addColorStop(0.18, `rgba(255,190,90,${0.6 * q})`);
      h.addColorStop(1, "rgba(255,160,60,0)");
      c.fillStyle = h;
      c.fillRect(lx - 40, ly - 40, 80, 80);
      c.fillStyle = `rgba(255,250,230,${q})`;
      c.beginPath();
      c.arc(lx, ly, 4, 0, Math.PI * 2);
      c.fill();
    }
    // rides légères
    c.strokeStyle = "rgba(255,255,255,0.08)";
    c.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      c.ellipse(256 + ((i * 41) % 90) - 45, 300 + ((i * 29) % 160) - 80, 60 + i * 9, 8 + i, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  });
}
