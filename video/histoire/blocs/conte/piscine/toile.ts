/**
 * « Dans cette piscine, le couloir 6 » (piscine) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque, nom de piscine
 * inventé) : le fronton « PISCINE DES TILLEULS », le panneau « COULOIR 6 : INTERDIT APRÈS LA FERMETURE », le TABLEAU D'AFFICHAGE à LED
 * (« COULOIR 6 » / « 9 000 LONGUEURS », la fermeture de 20 h), l'horloge et le chronomètre numérique, le FOND DES COULOIRS (carreaux, ligne
 * noire ; au couloir 6 les lettres « I N È S »), les numéros des plots, la vieille photo du champion, l'inscription du polo « MAÎTRE-NAGEUR »,
 * les caustiques, les halos, les rayons, la bulle, les vitres de la verrière, les ciels.
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur). Les visages sont ceux du monde « projection ».
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, meler, texVisage, type Face } from "../projection/toile";
import { BASSIN, CARREAU, LARG_COULOIR, X6, carreaux } from "./monde";

export { F, meler, texVisage, texture, type Face };
type Ctx = CanvasRenderingContext2D;
const MONO = `"DejaVu Sans Mono", "Liberation Mono", monospace`;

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
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, o: { poids?: string; police?: string; halo?: string; ombre?: string } = {}): number {
  const t = ajuste(c, texte, largeur, max, o.police ?? POLICE, o.poids ?? "900");
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (o.halo) {
    c.save();
    c.shadowColor = o.halo;
    c.shadowBlur = t * 0.35;
    c.fillStyle = couleur;
    c.fillText(texte, cx, cy);
    c.restore();
  }
  if (o.ombre) {
    c.fillStyle = o.ombre;
    c.fillText(texte, cx + t * 0.04, cy + t * 0.05);
  }
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
  return t;
}
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ================================================================== Fronton, panneau
/** Fronton (rapport 7) : « PISCINE DES TILLEULS », lettres blanches sur carreaux bleu profond, deux vaguelettes. */
export const RATIO_FRONTON = 7;
export function texFronton(): THREE.CanvasTexture {
  return texture("pi-fronton", 1792, 256, (c) => {
    c.fillStyle = "#0E3A66";
    rr(c, 4, 4, 1784, 248, 22);
    c.fill();
    c.strokeStyle = "#F2F6FA";
    c.lineWidth = 8;
    rr(c, 18, 18, 1756, 220, 14);
    c.stroke();
    for (const x of [120, 1672]) {
      c.strokeStyle = "#7AD8F0";
      c.lineWidth = 10;
      for (const dy of [-26, 6, 38]) {
        c.beginPath();
        for (let k = 0; k <= 20; k++) {
          const xx = x - 60 + k * 6;
          const yy = 128 + dy + 10 * Math.sin(k * 0.65);
          if (k === 0) c.moveTo(xx, yy);
          else c.lineTo(xx, yy);
        }
        c.stroke();
      }
    }
    ecrire(c, "PISCINE DES TILLEULS", 896, 132, 1340, 150, "#FFFFFF", { poids: "900" });
  });
}
/** Panneau de la règle (rapport 1,1) : « COULOIR 6 : » / « INTERDIT APRÈS » / « LA FERMETURE ». */
export const RATIO_PANNEAU = 1.1;
export function texPanneau(): THREE.CanvasTexture {
  return texture("pi-panneau", 1100, 1000, (c) => {
    c.fillStyle = "#F6F4EE";
    c.fillRect(0, 0, 1100, 1000);
    c.strokeStyle = "#C8141E";
    c.lineWidth = 26;
    rr(c, 14, 14, 1072, 972, 40);
    c.stroke();
    c.fillStyle = "#C8141E";
    rr(c, 40, 40, 1020, 290, 26);
    c.fill();
    ecrire(c, "COULOIR 6 :", 550, 190, 900, 220, "#FFFFFF");
    ecrire(c, "INTERDIT APRÈS", 550, 520, 940, 170, "#1A1A1E");
    ecrire(c, "LA FERMETURE", 550, 770, 940, 170, "#1A1A1E");
  });
}
/** Petit panneau au-dessus d'une porte (rapport 4). */
export const RATIO_PORTE = 4;
export function texPorte(t: string): THREE.CanvasTexture {
  return texture(`pi-porte-${t}`, 1024, 256, (c) => {
    c.fillStyle = "#0E3A66";
    rr(c, 4, 4, 1016, 248, 20);
    c.fill();
    ecrire(c, t, 512, 132, 860, 150, "#FFFFFF");
  });
}

// ================================================================== Tableau d'affichage, horloge, chronomètre
/** Contenu du tableau : éteint, la fermeture (le jour), ou le couloir 6 et son nombre de longueurs. */
export type Tab = { mode: "eteint" } | { mode: "fermeture" } | { mode: "couloir"; n: string; k?: number };
/** Tableau à LED (rapport 3,2) : fond noir à points, lettres orangées. `k` = allumage progressif des lignes (0..2). */
export const RATIO_TABLEAU = 3.2;
export function texTableau(s: Tab): THREE.CanvasTexture {
  const cle = s.mode === "couloir" ? `pi-tab-c-${s.n}-${s.k ?? 2}` : `pi-tab-${s.mode}`;
  return texture(cle, 1600, 500, (c) => {
    c.fillStyle = "#07080A";
    c.fillRect(0, 0, 1600, 500);
    // grille de LED éteintes
    c.fillStyle = "#16181C";
    for (let y = 10; y < 500; y += 16) for (let x = 10; x < 1600; x += 16) c.fillRect(x, y, 8, 8);
    const led = "#FFB02E";
    const halo = "rgba(255,150,40,0.85)";
    if (s.mode === "fermeture") {
      ecrire(c, "FERMETURE", 800, 150, 1380, 190, "#FF7A3A", { police: MONO, poids: "700", halo });
      ecrire(c, "20 H 00", 800, 360, 1380, 190, led, { police: MONO, poids: "700", halo });
    } else if (s.mode === "couloir") {
      const k = s.k ?? 2;
      if (k >= 1) ecrire(c, "COULOIR 6", 800, 140, 1380, 200, "#7AF0FF", { police: MONO, poids: "700", halo: "rgba(90,220,255,0.85)" });
      if (k >= 2) ecrire(c, `${s.n} LONGUEURS`, 800, 365, 1440, 190, led, { police: MONO, poids: "700", halo });
    }
  });
}
/** Cadran de l'horloge (rapport 1) : chiffres 5…60 (horloge de rythme des nageurs), sans aiguilles (elles sont en 3D). */
export function texCadran(): THREE.CanvasTexture {
  return texture("pi-cadran", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = "#F4F6F8";
    c.beginPath();
    c.arc(256, 256, 250, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#0E3A66";
    c.lineWidth = 16;
    c.beginPath();
    c.arc(256, 256, 240, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const l = i % 5 === 0 ? 26 : 12;
      c.strokeStyle = "#1A1A1E";
      c.lineWidth = i % 5 === 0 ? 7 : 3;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * 222, 256 - Math.cos(a) * 222);
      c.lineTo(256 + Math.sin(a) * (222 - l), 256 - Math.cos(a) * (222 - l));
      c.stroke();
    }
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ecrire(c, String(i * 5), 256 + Math.sin(a) * 165, 258 - Math.cos(a) * 165, 70, 46, i === 12 ? "#C8141E" : "#1A1A1E", { poids: "800" });
    }
  });
}
/** Chronomètre numérique (rapport 3) : « 00:00.0 » ; `t` < 0 : éteint (tirets sombres). */
export const RATIO_CHRONO = 3;
export function texChrono(t: number): THREE.CanvasTexture {
  const on = t >= 0;
  const dix = on ? Math.floor(t * 10) : -1;
  return texture(`pi-chrono-${dix}`, 900, 300, (c) => {
    c.fillStyle = "#07080A";
    c.fillRect(0, 0, 900, 300);
    if (!on) {
      ecrire(c, "--:--.-", 450, 156, 780, 200, "#2A1A14", { police: MONO, poids: "700" });
      return;
    }
    const m = Math.floor(dix / 600);
    const s = Math.floor((dix % 600) / 10);
    const d = dix % 10;
    const txt = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${d}`;
    ecrire(c, txt, 450, 156, 780, 200, "#FF3A2E", { police: MONO, poids: "700", halo: "rgba(255,60,40,0.9)" });
  });
}
/** Numéro de plot (rapport 1). */
export function texPlot(n: number): THREE.CanvasTexture {
  return texture(`pi-plot-${n}`, 256, 256, (c) => {
    c.fillStyle = n === 6 ? "#FFD21E" : "#F4F6F8";
    rr(c, 6, 6, 244, 244, 26);
    c.fill();
    c.strokeStyle = "#0E3A66";
    c.lineWidth = 10;
    rr(c, 14, 14, 228, 228, 20);
    c.stroke();
    ecrire(c, String(n), 128, 136, 180, 210, "#0E3A66");
  });
}
/** Inscription du polo (rapport 4,5) : « MAÎTRE-NAGEUR » blanc. */
export const RATIO_POLO = 4.5;
export function texPolo(): THREE.CanvasTexture {
  return texture("pi-polo", 900, 200, (c) => {
    c.fillStyle = "#C81E24";
    c.fillRect(0, 0, 900, 200);
    ecrire(c, "MAÎTRE-NAGEUR", 450, 104, 800, 120, "#FFFFFF");
  });
}

// ================================================================== Le fond des couloirs
/** Fond d'un couloir (rapport LARG/longueur) : petits carreaux bleu clair, joints ; ligne noire (k ≠ 6) ou les lettres « INÈS » (k = 6). `nuit` : plus lumineux (émissif). `chantier` : sans les lettres. */
export function texCouloir(k: number, o: { chantier?: boolean } = {}): THREE.CanvasTexture {
  const L = BASSIN.z1 - BASSIN.z0;
  const ppu = 64;
  const W = Math.round(LARG_COULOIR * ppu);
  const H = Math.round(L * ppu);
  return texture(`pi-couloir-${k === 6 ? 6 : 0}-${o.chantier ? 1 : 0}`, W, H, (c) => {
    c.fillStyle = o.chantier ? "#B8B0A0" : "#7FCBDA";
    c.fillRect(0, 0, W, H);
    const pas = 0.22 * ppu;
    if (!o.chantier) {
      for (let y = 0; y < H; y += pas)
        for (let x = 0; x < W; x += pas) {
          const v = alea(Math.round(x * 7 + y * 13));
          c.fillStyle = meler("#8ED6E4", "#72BFD0", v);
          c.fillRect(x + 1.5, y + 1.5, pas - 3, pas - 3);
        }
    } else {
      // chape de ciment, traces de truelle
      for (let i = 0; i < 260; i++) {
        c.fillStyle = `rgba(90,80,60,${0.05 + 0.08 * alea(i)})`;
        c.fillRect(alea(i * 3) * W, alea(i * 7) * H, 20 + 40 * alea(i * 5), 4 + 6 * alea(i * 9));
      }
    }
    const xMonde = (x: number) => (x - (X6 - LARG_COULOIR / 2)) * ppu;
    const zMonde = (z: number) => (z - BASSIN.z0) * ppu;
    if (k !== 6) {
      // la ligne noire classique (avec son T aux deux bouts)
      const lw = 0.3 * ppu;
      c.fillStyle = "#14161C";
      c.fillRect(W / 2 - lw / 2, 2.0 * ppu, lw, H - 4.0 * ppu);
      c.fillRect(W / 2 - 0.5 * ppu, 2.0 * ppu, 1.0 * ppu, lw);
      c.fillRect(W / 2 - 0.5 * ppu, H - 2.0 * ppu - lw, 1.0 * ppu, lw);
      return;
    }
    if (o.chantier) return;
    // les lettres : carreaux noirs (joints clairs)
    for (const t of carreaux()) {
      const x = xMonde(t.x - CARREAU.x / 2);
      const y = zMonde(t.z - CARREAU.z / 2);
      c.fillStyle = "#101216";
      c.fillRect(x + 2, y + 2, CARREAU.x * ppu - 4, CARREAU.z * ppu - 4);
      c.fillStyle = "rgba(255,255,255,0.08)";
      c.fillRect(x + 4, y + 4, CARREAU.x * ppu - 12, 4);
    }
  });
}
/** Carreaux de faïence (mur, plage) : rapport 1, répétables. */
export function texFaience(fond: string, joint: string, n = 8): THREE.CanvasTexture {
  const t = texture(`pi-faience-${fond}-${joint}-${n}`, 256, 256, (c) => {
    c.fillStyle = joint;
    c.fillRect(0, 0, 256, 256);
    const p = 256 / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        c.fillStyle = meler(fond, "#FFFFFF", 0.06 * alea(x * 17 + y * 31));
        c.fillRect(x * p + 2, y * p + 2, p - 4, p - 4);
      }
  });
  return t;
}

// ================================================================== La vieille photo, la verrière
/** Vieille photo du champion (rapport 0,8) : jeune Papi Jo en bonnet rouge, médaille au cou, sur un podium ; tons passés. */
export function texPhoto(): THREE.CanvasTexture {
  return texture("pi-photo", 400, 500, (c) => {
    c.fillStyle = "#F2EAD8";
    c.fillRect(0, 0, 400, 500);
    c.fillStyle = "#C8D8D8";
    c.fillRect(24, 24, 352, 360);
    // eau du fond
    c.fillStyle = "#8AB8C0";
    c.fillRect(24, 250, 352, 134);
    // podium
    c.fillStyle = "#E8E0CC";
    c.fillRect(110, 300, 180, 84);
    c.fillStyle = "#6A6458";
    ecrire(c, "1", 200, 342, 60, 54, "#6A6458");
    // le nageur : torse, tête, bonnet rouge, médaille, bras levés
    c.fillStyle = "#D8A888";
    c.fillRect(168, 190, 64, 110);
    c.fillRect(124, 120, 30, 92);
    c.fillRect(246, 120, 30, 92);
    c.fillRect(170, 120, 60, 64);
    c.fillStyle = "#C83A2E";
    c.fillRect(166, 108, 68, 28);
    c.fillStyle = "#2A3A5A";
    c.fillRect(168, 270, 64, 30);
    c.fillStyle = "#3A2A20";
    c.fillRect(182, 168, 36, 6);
    c.fillStyle = "#D8B040";
    c.fillRect(192, 214, 16, 16);
    c.strokeStyle = "#D8B040";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(176, 190);
    c.lineTo(200, 214);
    c.lineTo(224, 190);
    c.stroke();
    // voile sépia
    c.fillStyle = "rgba(160,120,60,0.22)";
    c.fillRect(24, 24, 352, 360);
    ecrire(c, "CHAMPION", 200, 428, 320, 44, "#5A4A34", { poids: "800" });
    ecrire(c, "JO · 100 M NAGE LIBRE", 200, 466, 330, 26, "#6A5A40", { poids: "700" });
  });
}
/** Vitre de la verrière (rapport 0,5) : nuit bleue, quelques étoiles, ou jour du soir. */
export function texVitre(q: "nuit" | "soir" | "or"): THREE.CanvasTexture {
  return texture(`pi-vitre-${q}`, 256, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    if (q === "nuit") {
      g.addColorStop(0, "#030614");
      g.addColorStop(0.7, "#0A1838");
      g.addColorStop(1, "#14244A");
    } else if (q === "soir") {
      g.addColorStop(0, "#2A3A7A");
      g.addColorStop(0.6, "#C87A6A");
      g.addColorStop(1, "#F2B070");
    } else {
      g.addColorStop(0, "#F2C878");
      g.addColorStop(1, "#FFE8B0");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 512);
    if (q === "nuit") for (let i = 0; i < 30; i++) {
      c.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * alea(i * 7)})`;
      c.fillRect(alea(i * 3) * 256, alea(i * 5) * 300, 2, 2);
    }
    c.fillStyle = "rgba(255,255,255,0.08)";
    c.beginPath();
    c.moveTo(40, 0);
    c.lineTo(120, 0);
    c.lineTo(20, 512);
    c.lineTo(-60, 512);
    c.fill();
  });
}

// ================================================================== Lumières : caustiques, halos, rayons, bulle
/** Caustiques (rapport 1, répétables) : réseau de lignes lumineuses ondulées sur fond noir (additif). `v` = variante. */
export function texCaustique(v: number): THREE.CanvasTexture {
  const t = texture(`pi-caust-${v}`, 256, 256, (c) => {
    c.fillStyle = "#000000";
    c.fillRect(0, 0, 256, 256);
    // cellules : points de Voronoï approchés par des contours de cercles déformés, répétés sur les bords
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 18; i++) pts.push([alea(i * 3 + v * 101) * 256, alea(i * 7 + v * 53) * 256]);
    const img = c.getImageData(0, 0, 256, 256);
    const D = img.data;
    for (let y = 0; y < 256; y += 1)
      for (let x = 0; x < 256; x += 1) {
        let d1 = 1e9;
        let d2 = 1e9;
        for (const [px, py] of pts)
          for (const ox of [-256, 0, 256])
            for (const oy of [-256, 0, 256]) {
              const dx = x - px - ox;
              const dy = y - py - oy;
              const d = dx * dx + dy * dy;
              if (d < d1) {
                d2 = d1;
                d1 = d;
              } else if (d < d2) d2 = d;
            }
        const e = Math.sqrt(d2) - Math.sqrt(d1);
        const k = Math.max(0, 1 - e / 6) ** 2;
        const i4 = (y * 256 + x) * 4;
        const val = Math.round(255 * k);
        D[i4] = Math.round(val * 0.4);
        D[i4 + 1] = val;
        D[i4 + 2] = Math.round(val * 0.95);
        D[i4 + 3] = 255;
      }
    c.putImageData(img, 0, 0);
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}
const halo = (cle: string, c0: string, c1: string) =>
  texture(cle, 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, c0);
    g.addColorStop(0.32, c1);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
export const texHaloCyan = () => halo("pi-halo-c", "rgba(220,255,255,1)", "rgba(60,220,240,0.45)");
export const texHaloBlanc = () => halo("pi-halo-b", "rgba(255,250,240,1)", "rgba(255,235,210,0.4)");
export const texHaloOr = () => halo("pi-halo-o", "rgba(255,240,190,1)", "rgba(255,190,90,0.45)");
export const texHaloVert = () => halo("pi-halo-v", "rgba(220,255,220,1)", "rgba(60,255,120,0.5)");
export const texHaloRouge = () => halo("pi-halo-r", "rgba(255,200,190,1)", "rgba(255,60,40,0.5)");
/** Rayon (cône) : fin en haut, large en bas, qui s'efface (additif, rapport 0,6). */
export function texRayon(teinte: "blanc" | "eau" | "or"): THREE.CanvasTexture {
  const col = teinte === "eau" ? "170,240,255" : teinte === "or" ? "255,215,150" : "255,248,235";
  return texture(`pi-rayon-${teinte}`, 192, 320, (c) => {
    c.clearRect(0, 0, 192, 320);
    for (let y = 0; y < 320; y++) {
      const k = y / 320;
      const demi = 8 + k * 88;
      const a = 0.55 * (1 - k * 0.7) * Math.min(1, y / 18);
      const g = c.createLinearGradient(96 - demi, 0, 96 + demi, 0);
      g.addColorStop(0, `rgba(${col},0)`);
      g.addColorStop(0.5, `rgba(${col},${a})`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.fillRect(96 - demi, y, 2 * demi, 1);
    }
  });
}
/** Bulle (anneau clair, reflet) : additif. */
export function texBulle(): THREE.CanvasTexture {
  return texture("pi-bulle", 64, 64, (c) => {
    c.clearRect(0, 0, 64, 64);
    const g = c.createRadialGradient(32, 32, 14, 32, 32, 30);
    g.addColorStop(0, "rgba(120,200,230,0.05)");
    g.addColorStop(0.8, "rgba(230,250,255,0.7)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(32, 32, 30, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.beginPath();
    c.arc(24, 22, 5, 0, Math.PI * 2);
    c.fill();
  });
}
/** Écume (gerbe d'eau, éclaboussures) : tache blanche irrégulière, alpha. */
export function texEcume(): THREE.CanvasTexture {
  return texture("pi-ecume", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 40; i++) {
      const x = 64 + (alea(i * 3) - 0.5) * 70;
      const y = 64 + (alea(i * 5) - 0.5) * 70;
      const r = 6 + alea(i * 7) * 16;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
}

// ================================================================== Ciel
export type Ciel = "nuit" | "soir" | "or";
const CIELS: Record<Ciel, Array<[number, string]>> = {
  nuit: [[0, "#02040C"], [0.38, "#081430"], [0.47, "#122248"], [0.5, "#1A2C58"], [0.53, "#0C1228"], [1, "#04060C"]],
  soir: [[0, "#1A2A6A"], [0.38, "#5A5A9A"], [0.47, "#D88A7A"], [0.5, "#F2B27A"], [0.53, "#6A5A5A"], [1, "#2A2228"]],
  or: [[0, "#E8B870"], [0.4, "#F6D8A0"], [0.5, "#FFF0C8"], [0.53, "#C8A878"], [1, "#6A5A48"]],
};
export function texCiel(q: Ciel): THREE.CanvasTexture {
  return texture(`pi-ciel-${q}`, 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [k, col] of CIELS[q]) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    if (q === "nuit") {
      for (let i = 0; i < 380; i++) {
        c.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * alea(i * 11)})`;
        const s = alea(i * 13) > 0.92 ? 2.4 : 1.3;
        c.fillRect(alea(i * 3) * 1024, alea(i * 7 + 1) * 230, s, s);
      }
    }
  });
}
