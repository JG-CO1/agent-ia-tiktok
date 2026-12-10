/**
 * « Dans cette bibliothèque, chaque livre te vole un mot » — textures dessinées au canevas (aucune image externe) : panneaux de l'entrée, titre de l'accroche, lettres lumineuses des mots perdus,
 * pages (texte imprimé, lignes qui tremblent, papier ligné de la dernière page), mots manuscrits de maman, nappe de lumière, silhouettes des histoires (dragon, bateau, loup, étoile).
 */
import * as THREE from "three";

const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
const MANUSCRIT = `"Liberation Serif", "DejaVu Serif", Georgia, serif`;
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
let mesureur: CanvasRenderingContext2D | null = null;
function mesure(): CanvasRenderingContext2D {
  if (!mesureur) mesureur = document.createElement("canvas").getContext("2d")!;
  return mesureur;
}
const hasard = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Panneaux de l'entrée : laque vert bouteille, filet et lettres d'or
export function texPanneau(lignes: string[], ratio: number): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.round(W / ratio);
  return texture(`panneau|${lignes.join("/")}|${ratio.toFixed(3)}`, W, H, (c) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1F4A38");
    g.addColorStop(1, "#143326");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#E2B95A";
    c.lineWidth = 10;
    c.strokeRect(22, 22, W - 44, H - 44);
    c.lineWidth = 3;
    c.strokeRect(40, 40, W - 80, H - 80);
    c.textAlign = "center";
    c.textBaseline = "middle";
    const lh = (H - 110) / lignes.length;
    let f = Math.min(lh * 0.78, 220);
    const large = (t: number) => {
      c.font = `800 ${t}px ${POLICE}`;
      return Math.max(...lignes.map((l) => c.measureText(l).width));
    };
    while (large(f) > W - 150 && f > 30) f -= 3;
    c.font = `800 ${f}px ${POLICE}`;
    lignes.forEach((l, i) => {
      const y = 55 + lh * (i + 0.5) + f * 0.04;
      c.fillStyle = "rgba(0,0,0,0.45)";
      c.fillText(l, W / 2 + 4, y + 5);
      c.fillStyle = "#F4D27A";
      c.fillText(l, W / 2, y);
    });
  });
}

// ------------------------------------------------------------------ Titre de l'accroche (plaqué sur la caméra)
export type Seg = [texte: string, couleur: string];
export function texTitre(cle: string, lignes: Seg[][]): { tex: THREE.CanvasTexture; hw: number } {
  const W = 1024;
  const LH = 168;
  const H = lignes.length * LH + 40;
  const tex = texture(`titre|${cle}`, W, H, (c) => {
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    let f = 150;
    const large = (t: number) => {
      c.font = `900 ${t}px ${POLICE}`;
      return Math.max(...lignes.map((l) => c.measureText(l.map((s) => s[0]).join("")).width));
    };
    while (large(f) > W - 90 && f > 36) f -= 3;
    c.font = `900 ${f}px ${POLICE}`;
    lignes.forEach((l, i) => {
      const total = c.measureText(l.map((s) => s[0]).join("")).width;
      let x = (W - total) / 2;
      const y = 20 + LH * i + LH / 2;
      for (const [t, col] of l) {
        const w = c.measureText(t).width;
        c.lineWidth = Math.max(12, f * 0.16);
        c.strokeStyle = "#1A0E06";
        c.strokeText(t, x, y);
        c.fillStyle = col;
        c.fillText(t, x, y);
        x += w;
      }
    });
  });
  return { tex, hw: H / W };
}

// ------------------------------------------------------------------ Lettres lumineuses (une texture par caractère)
const HL = 224;
const FL = 150;
/** Avance (en fraction de la hauteur de lettre de référence) d'un caractère. */
export function avance(ch: string): number {
  if (ch === " ") return 0.3;
  const c = mesure();
  c.font = `900 ${FL}px ${POLICE}`;
  return c.measureText(ch).width / FL;
}
/** Texture d'un caractère (cœur clair, halo doré) ; `ar` = largeur / hauteur de la texture ; la hauteur de la texture vaut HL / FL fois la hauteur de lettre. */
export function texLettre(ch: string): { tex: THREE.CanvasTexture; ar: number; hRel: number } {
  const c0 = mesure();
  c0.font = `900 ${FL}px ${POLICE}`;
  const w = Math.ceil(c0.measureText(ch).width) + 72;
  const tex = texture(`lettre|${ch}`, w, HL, (c) => {
    c.font = `900 ${FL}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.shadowColor = "#FFB020";
    c.shadowBlur = 26;
    c.fillStyle = "#FFC84A";
    c.fillText(ch, w / 2, HL / 2 + 6);
    c.fillText(ch, w / 2, HL / 2 + 6);
    c.shadowBlur = 0;
    c.lineWidth = 9;
    c.strokeStyle = "rgba(90,45,0,0.85)";
    c.strokeText(ch, w / 2, HL / 2 + 6);
    c.fillStyle = "#FFF6DA";
    c.fillText(ch, w / 2, HL / 2 + 6);
  });
  return { tex, ar: w / HL, hRel: HL / FL };
}

// ------------------------------------------------------------------ Pages
export const PAGE_AR = 1.3 / 1.7;
const PW = 512;
const PH = Math.round(PW / PAGE_AR);
function papier(c: CanvasRenderingContext2D, w: number, h: number, graine: number, gauche: boolean) {
  const g = c.createLinearGradient(gauche ? w : 0, 0, gauche ? 0 : w, 0);
  g.addColorStop(0, "#D9C59A");
  g.addColorStop(0.12, "#F1E4C2");
  g.addColorStop(1, "#F6ECD0");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = `rgba(150,110,60,${0.03 + hasard(i + graine) * 0.05})`;
    c.beginPath();
    c.arc(hasard(i * 3 + graine) * w, hasard(i * 7 + graine) * h, 4 + hasard(i * 5 + graine) * 22, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = "rgba(120,85,40,0.5)";
  c.lineWidth = 6;
  c.strokeRect(3, 3, w - 6, h - 6);
}
/** Page imprimée : des lignes de petits traits (texte illisible à cette échelle). */
export function texPageTexte(graine: number, gauche = false): THREE.CanvasTexture {
  return texture(`page-texte|${graine}|${gauche}`, PW, PH, (c) => {
    papier(c, PW, PH, graine, gauche);
    c.fillStyle = "rgba(60,40,24,0.72)";
    for (let l = 0; l < 17; l++) {
      const y = 70 + l * 32;
      let x = 56 + (l % 6 === 0 ? 36 : 0);
      let k = 0;
      while (x < PW - 70) {
        const w = 18 + hasard(l * 31 + k * 7 + graine) * 54;
        if (x + w > PW - 56) break;
        c.fillRect(x, y, w, 7);
        x += w + 12;
        k++;
      }
    }
  });
}
/** Page vierge (celle qui s'envole a perdu ses mots). */
export function texPageVierge(graine = 0): THREE.CanvasTexture {
  return texture(`page-vierge|${graine}`, PW, PH, (c) => {
    papier(c, PW, PH, graine + 50, false);
    c.fillStyle = "rgba(60,40,24,0.16)";
    for (let l = 0; l < 17; l++) c.fillRect(56, 70 + l * 32, PW - 112 - hasard(l + graine) * 90, 5);
  });
}
/** Page manuscrite dont les lignes tremblent : des ondulations d'encre, illisibles (variante `v`). */
export function texPageLignes(v: number, gauche = false): THREE.CanvasTexture {
  return texture(`page-lignes|${v}|${gauche}`, PW, PH, (c) => {
    papier(c, PW, PH, 7, gauche);
    c.strokeStyle = "rgba(58,36,20,0.85)";
    c.lineCap = "round";
    c.lineJoin = "round";
    for (let l = 0; l < 12; l++) {
      const y0 = 86 + l * 46;
      c.lineWidth = 4.2;
      c.beginPath();
      const fin = PW - 60 - hasard(l * 3 + 1) * 110;
      for (let x = 58; x < fin; x += 5) {
        const a = 9 + 6 * Math.sin(l * 1.7 + v * 2.1);
        const y = y0 + Math.sin(x * 0.115 + l * 2.3 + v * 1.9) * a * (0.5 + 0.5 * Math.sin(x * 0.031 + l + v)) + Math.sin(x * 0.37 + v * 4 + l) * 3.5;
        const trou = Math.sin(x * 0.045 + l * 5.1) > 0.82;
        if (x === 58 || trou) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
  });
}
/** Papier ligné de la dernière page (les mots de maman sont posés par-dessus, un par un). */
export function texPageDerniere(): THREE.CanvasTexture {
  return texture("page-derniere", PW * 2, PH * 2, (c) => {
    papier(c, PW * 2, PH * 2, 21, false);
    c.strokeStyle = "rgba(120,90,50,0.22)";
    c.lineWidth = 3;
    for (let l = 0; l < 6; l++) {
      const y = PH * 2 * (0.255 + l * 0.128);
      c.beginPath();
      c.moveTo(PW * 2 * 0.07, y);
      c.lineTo(PW * 2 * 0.93, y);
      c.stroke();
    }
  });
}
/** Les mots de la dernière page : chaque mot a sa texture et sa place (centre et taille en fractions de la page, y vers le bas). */
export const LIGNES_MAMAN = ["Si tu as oublié ma voix,", "regarde autour de toi.", "Tu as grandi dans", "toutes les histoires", "que je t'ai racontées."];
export type MotPage = { tex: THREE.CanvasTexture; cx: number; cy: number; w: number; h: number; mot: string };
let motsMemo: MotPage[] | null = null;
export function motsDernierePage(): MotPage[] {
  if (motsMemo) return motsMemo;
  const W = 1024;
  const H = Math.round(W / PAGE_AR);
  const c0 = mesure();
  let f = 132;
  const police = (t: number) => `italic 600 ${t}px ${MANUSCRIT}`;
  const large = (t: number) => {
    c0.font = police(t);
    return Math.max(...LIGNES_MAMAN.map((l) => c0.measureText(l).width));
  };
  while (large(f) > W * 0.84 && f > 30) f -= 2;
  c0.font = police(f);
  const esp = c0.measureText(" ").width;
  const out: MotPage[] = [];
  LIGNES_MAMAN.forEach((ligne, li) => {
    const total = c0.measureText(ligne).width;
    let x = (W - total) / 2;
    const y = H * (0.2 + li * 0.128);
    for (const m of ligne.split(" ")) {
      c0.font = police(f);
      const w = c0.measureText(m).width;
      const cw = Math.ceil(w + 40);
      const chh = Math.ceil(f * 1.5);
      const tex = texture(`mot-page|${li}|${m}|${out.length}`, cw, chh, (c) => {
        c.font = police(f);
        c.textAlign = "left";
        c.textBaseline = "alphabetic";
        c.fillStyle = "#3A2212";
        c.fillText(m, 20, chh * 0.68);
        c.globalAlpha = 0.35;
        c.fillText(m, 20.8, chh * 0.68 + 0.8);
      });
      out.push({ tex, cx: (x + w / 2) / W, cy: (y - f * 0.07) / H, w: cw / W, h: chh / H, mot: m });
      x += w + esp;
    }
  });
  motsMemo = out;
  return out;
}

// ------------------------------------------------------------------ Lumière
/** Nappe de lumière : claire en haut (la fenêtre), qui s'éteint vers le bas ; bords doux. */
export function texRayon(): THREE.CanvasTexture {
  return texture("rayon", 64, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,0.0)");
    g.addColorStop(0.06, "rgba(255,255,255,1)");
    g.addColorStop(0.7, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 256);
    c.globalCompositeOperation = "destination-in";
    const h = c.createLinearGradient(0, 0, 64, 0);
    h.addColorStop(0, "rgba(0,0,0,0)");
    h.addColorStop(0.3, "rgba(0,0,0,1)");
    h.addColorStop(0.7, "rgba(0,0,0,1)");
    h.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = h;
    c.fillRect(0, 0, 64, 256);
  });
}
/** Étincelle à quatre branches. */
export function texEtincelle(): THREE.CanvasTexture {
  return texture("etincelle", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(64, 2);
    c.quadraticCurveTo(68, 60, 126, 64);
    c.quadraticCurveTo(68, 68, 64, 126);
    c.quadraticCurveTo(60, 68, 2, 64);
    c.quadraticCurveTo(60, 60, 64, 2);
    c.fill();
  });
}

// ------------------------------------------------------------------ Les histoires qui prennent vie : silhouettes de lumière
function lumiere(c: CanvasRenderingContext2D, trace: () => void) {
  c.lineJoin = "round";
  c.lineCap = "round";
  c.shadowColor = "#FFB020";
  c.shadowBlur = 34;
  c.fillStyle = "#FFCC5A";
  c.strokeStyle = "#FFCC5A";
  trace();
  trace();
  c.shadowBlur = 0;
  c.fillStyle = "#FFF4CF";
  c.strokeStyle = "#FFF4CF";
  trace();
}
function poly(c: CanvasRenderingContext2D, pts: number[][]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
export function texHistoire(type: "dragon" | "bateau" | "loup"): THREE.CanvasTexture {
  return texture(`histoire|${type}`, 512, 512, (c) => {
    if (type === "bateau") {
      lumiere(c, () => {
        poly(c, [[70, 318], [442, 318], [396, 396], [128, 396]]);
        c.fillRect(250, 96, 13, 226);
        poly(c, [[272, 122], [410, 296], [272, 296]]);
        poly(c, [[242, 146], [242, 296], [122, 296]]);
        poly(c, [[256, 100], [256, 66], [322, 83]]);
        c.lineWidth = 9;
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.moveTo(40 + k * 150, 440);
          c.quadraticCurveTo(80 + k * 150, 412, 120 + k * 150, 440);
          c.quadraticCurveTo(152 + k * 150, 462, 186 + k * 150, 440);
          c.stroke();
        }
      });
    } else if (type === "loup") {
      lumiere(c, () => {
        poly(c, [
          [110, 418], [232, 418], [238, 386], [214, 376], [228, 304], [270, 304], [272, 418], [312, 418], [314, 292], [320, 238], [354, 190], [400, 118], [406, 92], [384, 102], [350, 126],
          [332, 108], [324, 74], [306, 110], [286, 128], [250, 172], [206, 198], [160, 238], [128, 302], [96, 332], [58, 318], [82, 354], [110, 376],
        ]);
      });
    } else {
      lumiere(c, () => {
        // corps sinueux
        c.lineWidth = 34;
        c.beginPath();
        c.moveTo(70, 392);
        c.bezierCurveTo(130, 290, 190, 440, 256, 330);
        c.bezierCurveTo(310, 240, 350, 250, 396, 172);
        c.stroke();
        // queue en pointe, tête, cornes
        poly(c, [[84, 372], [28, 420], [70, 420]]);
        poly(c, [[372, 190], [398, 126], [476, 132], [446, 160], [470, 178], [416, 204]]);
        poly(c, [[398, 132], [386, 84], [416, 124]]);
        poly(c, [[422, 128], [428, 82], [444, 128]]);
        // ailes
        poly(c, [[250, 318], [150, 132], [226, 190], [262, 100], [300, 196], [352, 132], [318, 268]]);
        // crête
        for (let k = 0; k < 4; k++) poly(c, [[140 + k * 34, 352 - (k % 2) * 30], [156 + k * 34, 312 - (k % 2) * 30], [172 + k * 34, 352 - (k % 2) * 30]]);
      });
    }
  });
}
