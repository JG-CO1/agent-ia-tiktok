/**
 * Lieu « finale » (vidéo LeBron, finale 2016) — textures dessinées au canevas (aucune image externe) : le tableau cubique de l'arène adverse
 * (chiffres à segments ; SEULS textes : « 2016 », « MATCH 7 », la série « 1 – 3 » → « 4 – 3 », le score « 89 – 89 » puis « 93 – 89 », la date « 19 JUIN 2016 »).
 * Aucune inscription d'équipe : les deux camps sont des plaques de couleur unie (bordeaux / bleu-or). Copie adaptée de la vidéo Jordan.
 * Les textures dynamiques sont redessinées seulement quand leur état change.
 */
import * as THREE from "three";

type C2 = CanvasRenderingContext2D;
const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;

// ------------------------------------------------------------------ textures statiques
const memo = new Map<string, THREE.CanvasTexture>();
export function texture(cle: string, w: number, h: number, dessin: (c: C2) => void): THREE.CanvasTexture {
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

// ------------------------------------------------------------------ chiffres à segments
const SEG: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg", "4": "bcfg", "5": "acdfg", "6": "acdefg", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "" };
function rect(c: C2, x: number, y: number, w: number, h: number) {
  c.fillRect(x, y, w, h);
}
/** Dessine un texte de chiffres à segments (0-9, « . », « : », « - »). Renvoie la largeur dessinée. `x` = bord gauche, `y` = haut. */
export function seg7(c: C2, txt: string, x: number, y: number, h: number, on: string, off = "rgba(255,255,255,0.06)", mesure = false): number {
  const w = h * 0.55;
  const e = h * 0.12;
  const gap = h * 0.1;
  let px = x;
  for (const ch of txt) {
    if (ch === "." || ch === ":") {
      if (!mesure) {
        c.fillStyle = on;
        if (ch === ".") rect(c, px + gap * 0.4, y + h - e * 1.1, e * 1.1, e * 1.1);
        else {
          rect(c, px + gap * 0.4, y + h * 0.3, e, e);
          rect(c, px + gap * 0.4, y + h * 0.68, e, e);
        }
      }
      px += e * 1.1 + gap * 1.2;
      continue;
    }
    if (ch === " ") {
      px += w * 0.45;
      continue;
    }
    const s = SEG[ch] ?? "";
    if (!mesure) {
      const seg = (n: string, sx: number, sy: number, sw: number, sh: number) => {
        c.fillStyle = s.includes(n) ? on : off;
        rect(c, sx, sy, sw, sh);
      };
      seg("a", px + e * 0.8, y, w - e * 1.6, e);
      seg("g", px + e * 0.8, y + h / 2 - e / 2, w - e * 1.6, e);
      seg("d", px + e * 0.8, y + h - e, w - e * 1.6, e);
      seg("f", px, y + e * 0.8, e, h / 2 - e * 1.1);
      seg("b", px + w - e, y + e * 0.8, e, h / 2 - e * 1.1);
      seg("e", px, y + h / 2 + e * 0.3, e, h / 2 - e * 1.1);
      seg("c", px + w - e, y + h / 2 + e * 0.3, e, h / 2 - e * 1.1);
    }
    px += w + gap;
  }
  return px - x;
}
const largeurSeg = (txt: string, h: number) => seg7(null as unknown as C2, txt, 0, 0, h, "", "", true);

function texte(c: C2, t: string, x: number, y: number, taille: number, couleur: string, align: CanvasTextAlign = "center", poids = 800) {
  c.font = `${poids} ${taille}px ${POLICE}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = couleur;
  c.fillText(t, x, y);
}

// ------------------------------------------------------------------ tableau (état → dessin)
export type EtatTableau = {
  /** grand texte central (année, « MATCH 6 », ville…) ; en chiffres à segments si `segments` */
  titre?: string;
  segments?: boolean;
  /** deuxième ligne (texte) */
  sous?: string;
  /** date : jour (segments), mois (texte), année (segments) */
  date?: [string, string, string];
  /** scores (aucun nom d'équipe) */
  a?: string;
  b?: string;
  horloge?: string;
  /** surbrillance d'un score qui vient de changer (0..1) */
  flashA?: number;
  flashB?: number;
  /** série (victoires de chaque camp, sur 4) */
  serie?: [number, number];
  /** visibilité des scores (fondu d'apparition) */
  vis?: number;
};
const AMBRE = "#FFB52E";
const AMBRE_PALE = "#FFE6A8";

export function dessinerTableau(c: C2, w: number, h: number, e: EtatTableau) {
  c.clearRect(0, 0, w, h);
  c.fillStyle = "#07070B";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#D9A82E";
  c.lineWidth = 10;
  c.strokeRect(14, 14, w - 28, h - 28);
  c.fillStyle = "rgba(255,255,255,0.04)";
  for (let i = 0; i < h; i += 8) c.fillRect(20, i, w - 40, 2);
  if (e.date) {
    const [j, m, a] = e.date;
    let hh = h * 0.5;
    let fm = h * 0.22;
    const mesurer = () => {
      c.font = `900 ${fm}px ${POLICE}`;
      const wm = c.measureText(m).width;
      const gap = hh * 0.4;
      return { wj: j ? largeurSeg(j, hh) : 0, wm, wa: largeurSeg(a, hh), gap, tot: (j ? largeurSeg(j, hh) + gap : 0) + wm + gap + largeurSeg(a, hh) };
    };
    let g = mesurer();
    const k = (w - 90) / g.tot;
    if (k < 1) {
      hh *= k;
      fm *= k;
      g = mesurer();
    }
    let x = (w - g.tot) / 2;
    const y0 = (h - hh) / 2;
    if (j) {
      seg7(c, j, x, y0, hh, AMBRE);
      x += g.wj + g.gap;
    }
    texte(c, m, x + g.wm / 2, h * 0.5, fm, "#FFFFFF", "center", 900);
    x += g.wm + g.gap;
    seg7(c, a, x, y0, hh, AMBRE);
    return;
  }
  if (e.titre !== undefined) {
    if (e.segments) {
      const hh = h * 0.62;
      const ww = largeurSeg(e.titre, hh);
      seg7(c, e.titre, (w - ww) / 2, h * 0.18, hh, AMBRE);
      if (e.sous) texte(c, e.sous, w / 2, h * 0.88, h * 0.1, AMBRE_PALE);
    } else {
      const t = e.titre;
      const taille = Math.min(h * 0.3, (w * 0.86) / (t.length * 0.62));
      texte(c, t, w / 2, e.sous ? h * 0.42 : h * 0.5, taille, "#FFFFFF", "center", 900);
      if (e.sous) texte(c, e.sous, w / 2, h * 0.72, h * 0.16, AMBRE);
    }
    return;
  }
  if (e.serie) {
    // série : deux plaques de couleur (sans nom), sept pastilles chacune (victoires allumées), grand « a – b » au centre
    const [va, vb] = e.serie;
    const plaque = (x0: number, coul: string, lis: string, v: number, flash: number) => {
      c.fillStyle = coul;
      c.fillRect(x0, h * 0.12, w * 0.2, h * 0.76);
      c.fillStyle = lis;
      c.fillRect(x0, h * 0.12, w * 0.2, h * 0.05);
      c.fillRect(x0, h * 0.83, w * 0.2, h * 0.05);
      for (let i = 0; i < 4; i++) {
        const on = i < v;
        const cy = h * (0.27 + i * 0.155);
        c.beginPath();
        c.arc(x0 + w * 0.1, cy, h * 0.055, 0, Math.PI * 2);
        c.fillStyle = on ? (flash > 0.3 && i === v - 1 ? "#FFFFFF" : AMBRE) : "rgba(255,255,255,0.13)";
        c.fill();
      }
    };
    plaque(w * 0.035, "#6E1F2E", "#E8C14A", va, e.flashA ?? 0);
    plaque(w * 0.765, "#1E4FA0", "#F2C230", vb, e.flashB ?? 0);
    const t = `${va} - ${vb}`;
    const hh = h * 0.56;
    const ww = largeurSeg(t, hh);
    if ((e.flashA ?? 0) > 0.01) {
      c.fillStyle = `rgba(255,220,140,${0.28 * (e.flashA ?? 0)})`;
      c.fillRect(w * 0.26, h * 0.14, w * 0.48, h * 0.72);
    }
    seg7(c, t, (w - ww) / 2, (h - hh) / 2, hh, (e.flashA ?? 0) > 0.3 ? "#FFF2C0" : AMBRE);
    return;
  }
  // score : deux plaques de couleur (sans nom d'équipe), deux scores et l'horloge au centre
  const bloc = (x0: number, coul: string, score: string, flash: number, vis: number) => {
    c.fillStyle = coul;
    c.fillRect(x0 + w * 0.04, h * 0.08, w * 0.26, h * 0.1);
    if (vis <= 0.01) return;
    if (flash > 0.01) {
      c.fillStyle = `rgba(255,230,160,${0.35 * flash})`;
      c.fillRect(x0 + 6, h * 0.24, w * 0.34, h * 0.62);
    }
    const hh = h * 0.46;
    const ww = largeurSeg(score, hh);
    c.globalAlpha = vis;
    seg7(c, score, x0 + w * 0.17 - ww / 2, h * 0.32, hh, flash > 0.3 ? "#FFF2C0" : AMBRE);
    c.globalAlpha = 1;
  };
  bloc(-w * 0.01, "#6E1F2E", e.a ?? "--", e.flashA ?? 0, e.vis ?? 1);
  bloc(w * 0.67, "#1E4FA0", e.b ?? "--", e.flashB ?? 0, e.vis ?? 1);
  if (e.horloge) {
    const hh = h * 0.24;
    const ww = largeurSeg(e.horloge, hh);
    seg7(c, e.horloge, w / 2 - ww / 2, h * 0.43, hh, "#FF4A3A");
  }
}

const dyn = new Map<string, { tex: THREE.CanvasTexture; cle: string }>();
/** Texture dynamique : redessinée seulement quand `e` change. */
export function texDynamique(id: string, w: number, h: number, e: EtatTableau, dessin: (c: C2, w: number, h: number, e: EtatTableau) => void): THREE.CanvasTexture {
  let d = dyn.get(id);
  if (!d) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    d = { tex, cle: "" };
    dyn.set(id, d);
  }
  const cle = JSON.stringify(e);
  if (cle !== d.cle) {
    dessin((d.tex.image as HTMLCanvasElement).getContext("2d")!, w, h, e);
    d.tex.needsUpdate = true;
    d.cle = cle;
  }
  return d.tex;
}

// ------------------------------------------------------------------ plaques
/** Plaque : fond uni, lis, texte. Utilisée pour les années (coupes), les panneaux de saison, la plaque « 2000 » du bureau. */
export function texPlaque(texteBrut: string, fond = "#14102A", encre = "#FFE6A8", bord = "#D9A82E", segments = false) {
  return texture(`plaque|${texteBrut}|${fond}|${encre}|${segments}`, 512, 192, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 512, 192);
    c.strokeStyle = bord;
    c.lineWidth = 12;
    c.strokeRect(8, 8, 496, 176);
    if (segments) {
      const hh = 120;
      const ww = largeurSeg(texteBrut, hh);
      seg7(c, texteBrut, (512 - ww) / 2, 36, hh, encre);
    } else {
      const taille = Math.min(120, (470 / Math.max(1, texteBrut.length)) * 1.55);
      texte(c, texteBrut, 256, 98, taille, encre, "center", 900);
    }
  });
}
