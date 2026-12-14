/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — textures dessinées au canevas (aucune image externe, aucun logo) :
 * panneau « ICI, LES MORTS / PEUVENT REFUSER », arche « CIMETIÈRE DU VAL » (nom inventé), pierres gravées (lignes illisibles, aucun nom), la petite
 * stèle « 12 MARS », le portrait dessiné de la mère (cheveux bruns bouclés, foulard rouge), le petit calendrier de la veuve, le vitrail rond,
 * les ciels (fin d'après-midi, soir qui tombe, nuit étoilée, aube), la brume, l'onde dorée des cloches, le lierre.
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur). Les visages sont ceux du monde « projection ».
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, meler, texHalo, texVisage, type Face } from "../projection/toile";

export { F, meler, texHalo, texVisage, texture, type Face };
type Ctx = CanvasRenderingContext2D;
const SERIF = `"DejaVu Serif", "Liberation Serif", Georgia, serif`;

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
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, o: { police?: string; poids?: string; ombre?: string } = {}): number {
  const t = ajuste(c, texte, largeur, max, o.police ?? POLICE, o.poids ?? "900");
  c.textAlign = "center";
  c.textBaseline = "middle";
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
/** Grain de bois ou de pierre (taches et lignes fines). */
function grain(c: Ctx, w: number, h: number, coul: string, n: number, graine: number, lignes = false) {
  c.fillStyle = coul;
  for (let i = 0; i < n; i++) {
    const x = alea(graine + i) * w;
    const y = alea(graine + i * 3 + 1) * h;
    if (lignes) c.fillRect(0, y, w, 1 + alea(i + graine * 2) * 2);
    else c.fillRect(x, y, 2 + alea(i * 7) * 5, 2 + alea(i * 5) * 4);
  }
}

// ================================================================== Le panneau de la règle
/** Panneau de bois (rapport 2,2) : « ICI, LES MORTS / PEUVENT REFUSER ». */
export const RATIO_REGLE = 2.2;
export function texRegle(): THREE.CanvasTexture {
  return texture("ci-regle", 1100, 500, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 500);
    g.addColorStop(0, "#5A3E28");
    g.addColorStop(1, "#4A3220");
    c.fillStyle = g;
    c.fillRect(0, 0, 1100, 500);
    grain(c, 1100, 500, "rgba(30,18,10,0.35)", 26, 11, true);
    c.strokeStyle = "#2A1A0E";
    c.lineWidth = 18;
    rr(c, 14, 14, 1072, 472, 18);
    c.stroke();
    c.strokeStyle = "#C9A66A";
    c.lineWidth = 5;
    rr(c, 34, 34, 1032, 432, 12);
    c.stroke();
    ecrire(c, "ICI, LES MORTS", 550, 165, 900, 150, "#F4ECD8", { ombre: "rgba(0,0,0,0.55)" });
    ecrire(c, "PEUVENT REFUSER", 550, 345, 900, 150, "#FFD27A", { ombre: "rgba(0,0,0,0.55)" });
  });
}
/** Plaque de l'arche du portail (rapport 6) : « CIMETIÈRE DU VAL ». */
export const RATIO_ARCHE = 6;
export function texArche(): THREE.CanvasTexture {
  return texture("ci-arche", 1200, 200, (c) => {
    c.fillStyle = "#1E1C1A";
    c.fillRect(0, 0, 1200, 200);
    c.strokeStyle = "#B8954A";
    c.lineWidth = 8;
    rr(c, 10, 10, 1180, 180, 14);
    c.stroke();
    ecrire(c, "CIMETIÈRE DU VAL", 600, 104, 1000, 120, "#E8C878", { police: SERIF, poids: "700" });
  });
}

// ================================================================== Pierres
/** Pierre gravée générique : une croix ou des lignes illisibles (aucun nom), patine, lichen. `v` = variante. */
export function texPierre(v: number, fond: string): THREE.CanvasTexture {
  const k = v % 4;
  return texture(`ci-pierre-${k}-${fond}`, 256, 320, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 320);
    grain(c, 256, 320, "rgba(0,0,0,0.08)", 140, 30 + k);
    grain(c, 256, 320, "rgba(255,255,255,0.06)", 80, 70 + k);
    // lichen
    c.fillStyle = "rgba(120,140,70,0.35)";
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      c.arc(alea(i + k * 9) * 256, 240 + alea(i * 3 + k) * 80, 6 + alea(i * 5) * 14, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = "rgba(30,28,26,0.55)";
    c.lineWidth = 6;
    c.lineCap = "round";
    if (k === 0 || k === 2) {
      c.beginPath();
      c.moveTo(128, 50);
      c.lineTo(128, 130);
      c.moveTo(100, 76);
      c.lineTo(156, 76);
      c.stroke();
    }
    c.lineWidth = 5;
    for (let i = 0; i < (k === 1 ? 4 : 3); i++) {
      const y = 160 + i * 26;
      const w = 140 - i * 22 + alea(i + k) * 20;
      c.beginPath();
      c.moveTo(128 - w / 2, y);
      c.lineTo(128 + w / 2, y);
      c.stroke();
    }
  });
}
/** La petite stèle d'enfant (rapport 0,9) : une seule inscription, « 12 MARS ». */
export const RATIO_PETITE = 0.9;
export function texPetite(): THREE.CanvasTexture {
  return texture("ci-petite", 540, 600, (c) => {
    c.fillStyle = "#BDB6A8";
    c.fillRect(0, 0, 540, 600);
    grain(c, 540, 600, "rgba(0,0,0,0.07)", 220, 501);
    grain(c, 540, 600, "rgba(255,255,255,0.08)", 120, 777);
    c.fillStyle = "rgba(110,130,70,0.35)";
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.arc(alea(i + 40) * 540, 470 + alea(i * 3 + 2) * 130, 10 + alea(i * 5 + 1) * 18, 0, Math.PI * 2);
      c.fill();
    }
    // inscription gravée : ombre claire en bas à droite, creux sombre
    const t = ajuste(c, "12 MARS", 540 * 0.8, 150, SERIF, "700");
    c.font = `700 ${t}px ${SERIF}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.fillText("12 MARS", 272, 300 + 3);
    c.fillStyle = "#3C3830";
    c.fillText("12 MARS", 270, 300);
    // petite étoile gravée au-dessus
    c.strokeStyle = "#4A453C";
    c.lineWidth = 6;
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      const x = 270 + Math.cos(a) * 34;
      const y = 140 + Math.sin(a) * 34;
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
    c.stroke();
  });
}

// ================================================================== Portrait, calendrier, vitrail
/** Portrait dessiné de la mère : femme souriante, cheveux bruns bouclés, foulard rouge (cadre doré autour : rapport 0,8). */
export const RATIO_PHOTO = 0.8;
export function texPhoto(): THREE.CanvasTexture {
  return texture("ci-photo", 400, 500, (c) => {
    c.fillStyle = "#B8954A";
    c.fillRect(0, 0, 400, 500);
    c.fillStyle = "#8A6A2A";
    c.fillRect(14, 14, 372, 472);
    const g = c.createLinearGradient(0, 30, 0, 470);
    g.addColorStop(0, "#C8D4DA");
    g.addColorStop(1, "#E8DCC8");
    c.fillStyle = g;
    c.fillRect(30, 30, 340, 440);
    // épaules (pull crème) et foulard rouge
    c.fillStyle = "#E8DCC6";
    c.beginPath();
    c.ellipse(200, 470, 150, 90, 0, Math.PI, 0);
    c.fill();
    // cheveux bouclés (arrière)
    c.fillStyle = "#4A2C1A";
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      c.beginPath();
      c.arc(200 + Math.cos(a) * 95, 215 + Math.sin(a) * 105, 34, 0, Math.PI * 2);
      c.fill();
    }
    // cou et visage
    c.fillStyle = "#EBC4A0";
    c.fillRect(176, 290, 48, 60);
    c.beginPath();
    c.ellipse(200, 230, 72, 88, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#C8302E";
    c.beginPath();
    c.moveTo(118, 340);
    c.quadraticCurveTo(200, 395, 282, 340);
    c.lineTo(270, 375);
    c.quadraticCurveTo(200, 420, 130, 375);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(225, 380);
    c.lineTo(250, 455);
    c.lineTo(214, 445);
    c.closePath();
    c.fill();
    // frange bouclée
    c.fillStyle = "#4A2C1A";
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.arc(140 + i * 20, 152 + (i % 2) * 8, 24, 0, Math.PI * 2);
      c.fill();
    }
    // yeux souriants, joues, sourire
    c.strokeStyle = "#2A1A12";
    c.lineWidth = 6;
    c.lineCap = "round";
    for (const x of [172, 228]) {
      c.beginPath();
      c.arc(x, 230, 14, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    }
    c.fillStyle = "rgba(230,120,110,0.35)";
    for (const x of [158, 242]) {
      c.beginPath();
      c.arc(x, 262, 16, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#A8383C";
    c.beginPath();
    c.moveTo(170, 276);
    c.quadraticCurveTo(200, 312, 230, 276);
    c.quadraticCurveTo(200, 290, 170, 276);
    c.fill();
    // reflet du verre
    c.fillStyle = "rgba(255,255,255,0.12)";
    c.beginPath();
    c.moveTo(30, 30);
    c.lineTo(160, 30);
    c.lineTo(30, 200);
    c.closePath();
    c.fill();
  });
}
/** Le petit calendrier de la veuve, sur un piquet : des jours barrés (rapport 1). */
export function texCalendrier(): THREE.CanvasTexture {
  return texture("ci-calendrier", 320, 320, (c) => {
    c.fillStyle = "#F2EEE4";
    c.fillRect(0, 0, 320, 320);
    c.fillStyle = "#8A2A2A";
    c.fillRect(0, 0, 320, 64);
    for (const x of [70, 250]) {
      c.fillStyle = "#3A3A3A";
      c.fillRect(x - 6, 0, 12, 22);
    }
    c.strokeStyle = "#BDB6A8";
    c.lineWidth = 2;
    for (let i = 0; i <= 7; i++) {
      c.beginPath();
      c.moveTo(12 + i * 42, 76);
      c.lineTo(12 + i * 42, 308);
      c.stroke();
    }
    for (let j = 0; j <= 5; j++) {
      c.beginPath();
      c.moveTo(12, 76 + j * 46.4);
      c.lineTo(306, 76 + j * 46.4);
      c.stroke();
    }
    c.strokeStyle = "#B02A2A";
    c.lineWidth = 5;
    for (let n = 0; n < 31; n++) {
      const i = n % 7;
      const j = Math.floor(n / 7);
      const x = 12 + i * 42;
      const y = 76 + j * 46.4;
      c.beginPath();
      c.moveTo(x + 8, y + 8);
      c.lineTo(x + 34, y + 38);
      c.moveTo(x + 34, y + 8);
      c.lineTo(x + 8, y + 38);
      c.stroke();
    }
  });
}
/** Vitrail rond : rosace de verres colorés sertis de plomb (allumé la nuit). */
export function texVitrail(): THREE.CanvasTexture {
  return texture("ci-vitrail", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const cols = ["#D83A3A", "#2A6AD8", "#E8B830", "#3AA05A", "#8A3AC8", "#2A9AC8"];
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 1) / n) * Math.PI * 2;
      c.fillStyle = cols[i % cols.length];
      c.beginPath();
      c.moveTo(256, 256);
      c.arc(256, 256, 240, a0, a1);
      c.closePath();
      c.fill();
      c.fillStyle = cols[(i + 3) % cols.length];
      c.beginPath();
      c.moveTo(256, 256);
      c.arc(256, 256, 150, a0, a1);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "#F2D27A";
    c.beginPath();
    c.arc(256, 256, 62, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#141210";
    c.lineWidth = 12;
    for (const r of [62, 150, 240]) {
      c.beginPath();
      c.arc(256, 256, r, 0, Math.PI * 2);
      c.stroke();
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * 62, 256 + Math.sin(a) * 62);
      c.lineTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240);
      c.stroke();
    }
  });
}

// ================================================================== Ciels, brume, ondes, lierre
export type Ciel = "jour" | "soir1" | "soir2" | "soir3" | "nuit" | "aube";
const CIELS: Record<Ciel, Array<[number, string]>> = {
  jour: [[0, "#8E96A2"], [0.38, "#B8B4AC"], [0.47, "#E2C89A"], [0.5, "#EDC488"], [0.53, "#B9A88A"], [1, "#6A6458"]],
  soir1: [[0, "#6A6A86"], [0.38, "#B88A78"], [0.47, "#F0A060"], [0.5, "#F6B870"], [0.53, "#9A7A62"], [1, "#4A4038"]],
  soir2: [[0, "#3A3E62"], [0.38, "#7A5A78"], [0.47, "#D8785A"], [0.5, "#E89060"], [0.53, "#6A5450"], [1, "#2E2A2C"]],
  soir3: [[0, "#1A2040"], [0.4, "#3A3A62"], [0.47, "#7A5068"], [0.5, "#9A6070"], [0.53, "#3A3444"], [1, "#16161E"]],
  nuit: [[0, "#040814"], [0.38, "#0C1630"], [0.47, "#1E2C50"], [0.5, "#2A3A60"], [0.53, "#141C30"], [1, "#080A12"]],
  aube: [[0, "#6A86B8"], [0.36, "#C8A8C0"], [0.46, "#F4B8A0"], [0.5, "#FFD49A"], [0.53, "#C8A898"], [1, "#5A5058"]],
};
/** Dôme du ciel (équirectangulaire : haut = zénith) ; étoiles la nuit, nuages bas en bandes. */
export function texCiel(q: Ciel): THREE.CanvasTexture {
  return texture(`ci-ciel-${q}`, 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [k, col] of CIELS[q]) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    if (q === "nuit" || q === "soir3") {
      for (let i = 0; i < 420; i++) {
        const x = alea(i * 3) * 1024;
        const y = alea(i * 7 + 1) * 230;
        c.fillStyle = `rgba(255,255,255,${(q === "nuit" ? 0.35 : 0.15) + 0.5 * alea(i * 11)})`;
        const s = alea(i * 13) > 0.92 ? 2.4 : 1.3;
        c.fillRect(x, y, s, s);
      }
    }
    // longues bandes de nuages (couverts le jour, roses à l'aube)
    const nuage = q === "jour" ? "rgba(235,228,214,0.35)" : q === "aube" ? "rgba(255,200,190,0.35)" : q === "nuit" ? "rgba(60,80,120,0.25)" : "rgba(255,170,130,0.25)";
    for (let i = 0; i < 26; i++) {
      const x = alea(i * 5 + 2) * 1024;
      const y = 120 + alea(i * 9 + 3) * 120;
      const w = 120 + alea(i * 17) * 260;
      const h = 8 + alea(i * 19) * 18;
      const gr = c.createRadialGradient(x, y, 0, x, y, w / 2);
      gr.addColorStop(0, nuage);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      c.save();
      c.translate(x, y);
      c.scale(1, h / (w / 2));
      c.translate(-x, -y);
      c.fillStyle = gr;
      c.beginPath();
      c.arc(x, y, w / 2, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  });
}
/** Brume basse (nappe douce, transparente, en taches). */
export function texBrume(): THREE.CanvasTexture {
  return texture("ci-brume", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 46; i++) {
      const x = 40 + alea(i * 3) * 432;
      const y = 40 + alea(i * 7) * 432;
      const r = 40 + alea(i * 11) * 90;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.32)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // bords fondus (pas d'arête visible)
    c.globalCompositeOperation = "destination-in";
    const m = c.createRadialGradient(256, 256, 120, 256, 256, 256);
    m.addColorStop(0, "rgba(0,0,0,1)");
    m.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = m;
    c.fillRect(0, 0, 512, 512);
    c.globalCompositeOperation = "source-over";
  });
}
/** Onde dorée d'une cloche qui sonne (anneau). */
export function texOndeOr(): THREE.CanvasTexture {
  return texture("ci-onde", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 78, 128, 128, 126);
    g.addColorStop(0, "rgba(255,200,90,0)");
    g.addColorStop(0.65, "rgba(255,214,120,0.95)");
    g.addColorStop(1, "rgba(255,190,80,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Halo doré (lueur de cloche, flamme de lanterne). */
export function texHaloOr(): THREE.CanvasTexture {
  return texture("ci-halo-or", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,226,150,1)");
    g.addColorStop(0.35, "rgba(255,196,100,0.45)");
    g.addColorStop(1, "rgba(255,170,60,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Poussière de terre (bouffée brune quand la fosse se referme). */
export function texPoussiere(): THREE.CanvasTexture {
  return texture("ci-poussiere", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(120,90,60,0.7)");
    g.addColorStop(1, "rgba(120,90,60,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Lierre couvrant un mur (feuilles sombres en grappes, transparent ailleurs). */
export function texLierre(): THREE.CanvasTexture {
  return texture("ci-lierre", 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    const cols = ["#2A4A26", "#355A2E", "#1E3A1C", "#40683A"];
    for (let i = 0; i < 900; i++) {
      const x = alea(i * 3 + 1) * 512;
      const y = Math.pow(alea(i * 7 + 2), 0.7) * 256;
      c.fillStyle = cols[i % 4];
      c.beginPath();
      c.ellipse(x, y, 7 + alea(i) * 5, 5 + alea(i * 5) * 4, alea(i * 9) * 3, 0, Math.PI * 2);
      c.fill();
    }
  });
}
