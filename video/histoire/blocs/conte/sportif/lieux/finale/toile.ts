/**
 * Lieu « finale » — textures dessinées au canevas (aucune image externe) : le tableau cubique de l'arène (chiffres à segments, chiffres seulement + noms de villes / années /
 * dates factuels), le bandeau de score collé à l'écran, les plaques d'années (six trophées), les panneaux de saisons.
 * Les textures dynamiques (tableau, bandeau) sont redessinées seulement quand leur état change.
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
  /** scores et noms d'équipe */
  nomA?: string;
  nomB?: string;
  a?: string;
  b?: string;
  horloge?: string;
  /** surbrillance d'un score qui vient de changer (0..1) */
  flashA?: number;
  flashB?: number;
  /** teinte des noms */
  couleurA?: string;
  couleurB?: string;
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
  // score : deux blocs et l'horloge au centre
  const bloc = (x0: number, nom: string, score: string, flash: number, coul: string) => {
    texte(c, nom, x0 + w * 0.17, h * 0.15, h * 0.12, coul, "center", 900);
    if (flash > 0.01) {
      c.fillStyle = `rgba(255,230,160,${0.35 * flash})`;
      c.fillRect(x0 + 6, h * 0.24, w * 0.34, h * 0.62);
    }
    const hh = h * 0.52;
    const ww = largeurSeg(score, hh);
    seg7(c, score, x0 + w * 0.17 - ww / 2, h * 0.3, hh, flash > 0.3 ? "#FFF2C0" : AMBRE);
  };
  bloc(w * 0.02, e.nomA ?? "", e.a ?? "--", e.flashA ?? 0, e.couleurA ?? "#FF6A5A");
  bloc(w * 0.64, e.nomB ?? "", e.b ?? "--", e.flashB ?? 0, e.couleurB ?? "#C9A6FF");
  if (e.horloge) {
    const hh = h * 0.34;
    const ww = largeurSeg(e.horloge, hh);
    seg7(c, e.horloge, w / 2 - ww / 2, h * 0.34, hh, "#FF4A3A");
  }
}

/** Bandeau de score (diffusion) : deux plaques de couleur + horloge ; 1024 × 128. */
export function dessinerBug(c: C2, w: number, h: number, e: EtatTableau) {
  c.clearRect(0, 0, w, h);
  const plaque = (x: number, wd: number, coul: string, nom: string, score: string, flash: number) => {
    c.fillStyle = coul;
    c.fillRect(x, 0, wd, h);
    c.fillStyle = `rgba(255,255,255,${0.1 + 0.5 * flash})`;
    c.fillRect(x, 0, wd, h * 0.08);
    texte(c, nom, x + 20, h * 0.5, h * 0.3, "#FFFFFF", "left", 900);
    const hh = h * 0.6;
    const ww = largeurSeg(score, hh);
    seg7(c, score, x + wd - ww - 20, h * 0.2, hh, flash > 0.3 ? "#FFFFFF" : AMBRE_PALE, "rgba(255,255,255,0.08)");
  };
  plaque(0, 392, "rgba(140,22,28,0.94)", e.nomA ?? "", e.a ?? "--", e.flashA ?? 0);
  plaque(392, 392, "rgba(62,32,110,0.94)", e.nomB ?? "", e.b ?? "--", e.flashB ?? 0);
  c.fillStyle = "rgba(10,10,14,0.94)";
  c.fillRect(784, 0, 240, h);
  if (e.horloge) {
    const hh = h * 0.6;
    const ww = largeurSeg(e.horloge, hh);
    seg7(c, e.horloge, 784 + (240 - ww) / 2, h * 0.2, hh, "#FF5A48", "rgba(255,255,255,0.07)");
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
/** Plaque : fond uni, liseré, texte. Utilisée pour les années (coupes), les panneaux de saison, la plaque « 2000 » du bureau. */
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
