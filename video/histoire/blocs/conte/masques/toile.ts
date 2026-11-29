/**
 * « Tout le monde porte un masque » — textures dessinées au canevas (aucune image externe) :
 *  - masques de porcelaine : fond (couleur × forme, trous d'yeux découpés pour laisser voir les vrais yeux du porteur),
 *    traits peints (sourire, plissé, tordu, dégoût, colère, mépris, tristesse, larmes), fissures ;
 *  - bannière « PORT DU MASQUE OBLIGATOIRE », enseignes de boutiques.
 * Police Inter, texte toujours lisible (grande taille, fort contraste).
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
    const c = cv.getContext("2d")!;
    dessin(c);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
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
function centre(c: CanvasRenderingContext2D, texte: string, x: number, y: number, maxW: number, fs: number, poids = 800, espace = 0) {
  let f = fs;
  c.font = `${poids} ${f}px ${POLICE}`;
  while (c.measureText(texte).width + espace * texte.length > maxW && f > 12) {
    f -= 2;
    c.font = `${poids} ${f}px ${POLICE}`;
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (espace) (c as unknown as { letterSpacing: string }).letterSpacing = `${espace}px`;
  c.fillText(texte, x, y);
  if (espace) (c as unknown as { letterSpacing: string }).letterSpacing = "0px";
}
function teinte(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ------------------------------------------------------------------ Masques
export type Forme = "ovale" | "carre" | "rond" | "long" | "angle";
export type Expr = "sourire" | "plisse" | "tord" | "degout" | "colere" | "mepris" | "triste" | "larmes";

/** Positions (en pixels du canevas 256) des yeux du porteur, vus à travers le masque (plan de 0,86 sur une tête de 0,8). */
const YEUX = [87, 169];
const Y_YEUX = 117;

function contour(c: CanvasRenderingContext2D, f: Forme) {
  c.beginPath();
  if (f === "ovale") c.ellipse(128, 128, 111, 123, 0, 0, Math.PI * 2);
  else if (f === "rond") c.ellipse(128, 128, 119, 119, 0, 0, Math.PI * 2);
  else if (f === "long") c.ellipse(128, 128, 90, 124, 0, 0, Math.PI * 2);
  else if (f === "carre") rr(c, 14, 16, 228, 224, 30);
  else {
    // « angle » : front large, menton pointu (masque de carnaval)
    c.moveTo(34, 22);
    c.lineTo(222, 22);
    c.lineTo(242, 118);
    c.lineTo(196, 214);
    c.lineTo(128, 244);
    c.lineTo(60, 214);
    c.lineTo(14, 118);
    c.closePath();
  }
}

/** Fond du masque : porcelaine vernie (dégradé, reflet), contour, trous d'yeux. */
export function texMasque(couleur: string, forme: Forme): THREE.CanvasTexture {
  return texture(`masque-${couleur}-${forme}`, 256, 256, (c) => {
    contour(c, forme);
    const g = c.createLinearGradient(40, 20, 220, 240);
    g.addColorStop(0, teinte(couleur, 0.32));
    g.addColorStop(0.45, couleur);
    g.addColorStop(1, teinte(couleur, -0.22));
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 9;
    c.strokeStyle = teinte(couleur, -0.45);
    c.stroke();
    // reflet de vernis
    c.save();
    contour(c, forme);
    c.clip();
    c.fillStyle = "rgba(255,255,255,0.38)";
    c.beginPath();
    c.ellipse(86, 62, 62, 20, -0.55, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.16)";
    c.beginPath();
    c.ellipse(190, 196, 44, 12, -0.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
    // trous d'yeux : on voit les vrais yeux du porteur (anneau de peau autour)
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "#000";
    for (const x of YEUX) {
      rr(c, x - 19, Y_YEUX - 28, 38, 56, 13);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
    c.strokeStyle = "rgba(40,20,50,0.8)";
    c.lineWidth = 3;
    for (const x of YEUX) {
      rr(c, x - 19, Y_YEUX - 28, 38, 56, 13);
      c.stroke();
    }
  });
}

const ENCRE = "#2B1A33";
const LEVRES = "#C42A55";
const LARME = "#7FD3FF";

function sourcil(c: CanvasRenderingContext2D, x: number, y: number, a: number, w = 52, ep = 9, col = ENCRE) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = col;
  rr(c, -w / 2, -ep / 2, w, ep, ep / 2);
  c.fill();
  c.restore();
}
function joues(c: CanvasRenderingContext2D, a = 0.34) {
  c.fillStyle = `rgba(244,100,140,${a})`;
  for (const x of [58, 198]) {
    c.beginPath();
    c.ellipse(x, 166, 24, 15, 0, 0, Math.PI * 2);
    c.fill();
  }
}
function trait(c: CanvasRenderingContext2D, pts: Array<[number, number]>, col: string, ep: number) {
  c.strokeStyle = col;
  c.lineWidth = ep;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}
function larmeFlux(c: CanvasRenderingContext2D, x: number, y0: number, long: number, large: number) {
  // flot de larme brillant qui descend de l'œil, avec une goutte au bout
  c.fillStyle = "rgba(127,211,255,0.92)";
  rr(c, x - large / 2, y0, large, long, large / 2);
  c.fill();
  c.beginPath();
  c.ellipse(x, y0 + long + 6, large * 0.82, large * 1.05, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.95)";
  rr(c, x - large * 0.3, y0 + 4, large * 0.22, long * 0.8, 3);
  c.fill();
  c.beginPath();
  c.ellipse(x - large * 0.3, y0 + long + 2, large * 0.2, large * 0.3, 0, 0, Math.PI * 2);
  c.fill();
}

/** Traits peints d'une expression (fond transparent) : à poser sur le fond du masque. */
export function texTraits(e: Expr): THREE.CanvasTexture {
  return texture(`traits-${e}`, 256, 256, (c) => {
    c.lineCap = "round";
    if (e === "sourire") {
      joues(c);
      sourcil(c, 87, 72, -0.06, 50, 7);
      sourcil(c, 169, 72, 0.06, 50, 7);
      trait(c, Array.from({ length: 17 }, (_, i) => { const a = 0.18 * Math.PI + (i / 16) * 0.64 * Math.PI; return [128 + Math.cos(a) * 72, 128 + Math.sin(a) * 70] as [number, number]; }), LEVRES, 13);
      trait(c, [[50, 176], [58, 184]], LEVRES, 7);
      trait(c, [[206, 176], [198, 184]], LEVRES, 7);
    } else if (e === "plisse") {
      joues(c, 0.22);
      sourcil(c, 87, 76, 0.14, 50, 8);
      sourcil(c, 169, 76, -0.14, 50, 8);
      trait(c, [[62, 176], [92, 188], [128, 192], [166, 188], [196, 174]], LEVRES, 12);
      trait(c, [[126, 148], [130, 156]], "rgba(43,26,51,0.5)", 4);
    } else if (e === "tord") {
      sourcil(c, 87, 80, 0.38, 54, 10);
      sourcil(c, 169, 66, -0.05, 54, 10);
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= 20; i++) pts.push([58 + (i / 20) * 140, 184 + Math.sin(i * 0.95) * 11 - (i / 20) * 8]);
      trait(c, pts, LEVRES, 12);
      for (const [x, y] of [[108, 142], [128, 136], [148, 142]] as Array<[number, number]>) trait(c, [[x - 8, y + 6], [x + 8, y - 6]], "rgba(43,26,51,0.7)", 4);
    } else if (e === "degout") {
      // teint verdâtre, nez froncé, bouche tordue vers le bas, langue sortie
      c.fillStyle = "rgba(120,200,90,0.3)";
      c.beginPath();
      c.ellipse(128, 176, 96, 62, 0, 0, Math.PI * 2);
      c.fill();
      sourcil(c, 87, 78, 0.5, 56, 11);
      sourcil(c, 169, 78, -0.5, 56, 11);
      for (const [x, y] of [[104, 140], [128, 132], [152, 140]] as Array<[number, number]>) trait(c, [[x - 9, y + 7], [x + 9, y - 7]], "rgba(43,26,51,0.8)", 5);
      c.fillStyle = "#F07AA0";
      rr(c, 112, 190, 46, 52, 18);
      c.fill();
      c.strokeStyle = "rgba(43,26,51,0.65)";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(135, 196);
      c.lineTo(135, 226);
      c.stroke();
      trait(c, [[54, 214], [80, 190], [128, 184], [176, 190], [204, 212]], LEVRES, 13);
    } else if (e === "colere") {
      c.fillStyle = "rgba(225,45,60,0.26)";
      c.beginPath();
      c.ellipse(128, 100, 100, 70, 0, 0, Math.PI * 2);
      c.fill();
      sourcil(c, 87, 80, 0.58, 66, 17, "#B31428");
      sourcil(c, 169, 80, -0.58, 66, 17, "#B31428");
      c.fillStyle = "#FFF6F0";
      rr(c, 72, 160, 112, 46, 10);
      c.fill();
      c.strokeStyle = ENCRE;
      c.lineWidth = 6;
      rr(c, 72, 160, 112, 46, 10);
      c.stroke();
      c.lineWidth = 3;
      for (let i = 1; i < 6; i++) {
        c.beginPath();
        c.moveTo(72 + i * (112 / 6), 160);
        c.lineTo(72 + i * (112 / 6), 206);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(72, 183);
      c.lineTo(184, 183);
      c.stroke();
    } else if (e === "mepris") {
      // paupières lourdes (bandes sombres sur le haut des trous), un sourcil haut, rictus d'un seul côté
      c.fillStyle = ENCRE;
      for (const x of YEUX) {
        rr(c, x - 21, Y_YEUX - 31, 42, 31, 8);
        c.fill();
      }
      sourcil(c, 87, 78, 0.05, 54, 9);
      sourcil(c, 169, 58, -0.32, 56, 10);
      trait(c, [[84, 186], [118, 184], [160, 172], [196, 148]], LEVRES, 12);
      trait(c, [[196, 148], [202, 140]], LEVRES, 8);
    } else if (e === "triste") {
      joues(c, 0.1);
      sourcil(c, 87, 70, -0.52, 56, 9);
      sourcil(c, 169, 70, 0.52, 56, 9);
      trait(c, Array.from({ length: 13 }, (_, i) => { const a = 1.22 * Math.PI + (i / 12) * 0.56 * Math.PI; return [128 + Math.cos(a) * 66, 238 + Math.sin(a) * 66] as [number, number]; }), LEVRES, 12);
      for (const x of YEUX) larmeFlux(c, x + (x < 128 ? -4 : 4), Y_YEUX + 30, 18, 12);
    } else {
      // larmes : grosses larmes brillantes qui ruissellent, bouche qui tremble
      joues(c, 0.12);
      sourcil(c, 87, 66, -0.62, 58, 9);
      sourcil(c, 169, 66, 0.62, 58, 9);
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= 14; i++) pts.push([76 + (i / 14) * 104, 204 + Math.sin(i * 1.6) * 5 - Math.sin((i / 14) * Math.PI) * 14]);
      trait(c, pts, LEVRES, 12);
      for (const x of YEUX) {
        larmeFlux(c, x + (x < 128 ? -6 : 6), Y_YEUX + 28, 52, 17);
        larmeFlux(c, x + (x < 128 ? 14 : -14), Y_YEUX + 30, 28, 11);
      }
    }
  });
}

/** Fissures de porcelaine (quatre variantes) : fins traits sombres qui apparaissent quand le masque change. */
export function texFissures(v: number): THREE.CanvasTexture {
  const k = ((v % 4) + 4) % 4;
  return texture(`fissures-${k}`, 256, 256, (c) => {
    c.strokeStyle = "rgba(40,20,48,0.85)";
    c.lineCap = "round";
    c.lineJoin = "round";
    const dep: Array<Array<[number, number]>> = [
      [[196, 30], [180, 62], [190, 90], [168, 118], [176, 150]],
      [[40, 70], [64, 92], [58, 124], [84, 150], [78, 186]],
      [[128, 18], [120, 52], [136, 84], [124, 110]],
      [[222, 150], [196, 164], [190, 196], [160, 214], [150, 238]],
    ];
    const ordre = [k, (k + 1) % 4, (k + 2) % 4];
    ordre.forEach((j, n) => {
      c.lineWidth = n === 0 ? 3.4 : 2.4;
      c.beginPath();
      dep[j].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
      // petite branche
      const m = dep[j][2];
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(m[0], m[1]);
      c.lineTo(m[0] + (n % 2 ? 20 : -20), m[1] + 14);
      c.stroke();
    });
  });
}

// ------------------------------------------------------------------ Textes
/** Bannière tendue au-dessus de la rue. */
export function texBanniere(): THREE.CanvasTexture {
  return texture("banniere", 1536, 384, (c) => {
    c.fillStyle = "#FFFFFF";
    rr(c, 0, 0, 1536, 384, 34);
    c.fill();
    const g = c.createLinearGradient(0, 0, 1536, 0);
    g.addColorStop(0, "#E0309A");
    g.addColorStop(1, "#6B3FC9");
    c.fillStyle = g;
    rr(c, 14, 14, 1508, 356, 24);
    c.fill();
    // pictogramme : masque souriant
    c.fillStyle = "#FFF6EE";
    c.beginPath();
    c.ellipse(150, 192, 92, 108, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#2B1A33";
    c.beginPath();
    c.ellipse(118, 168, 12, 18, 0, 0, Math.PI * 2);
    c.ellipse(182, 168, 12, 18, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#C42A55";
    c.lineWidth = 11;
    c.lineCap = "round";
    c.beginPath();
    c.arc(150, 188, 52, 0.2 * Math.PI, 0.8 * Math.PI);
    c.stroke();
    c.fillStyle = "#FFFFFF";
    centre(c, "PORT DU MASQUE", 880, 128, 1200, 138, 900, 3);
    c.fillStyle = "#FFE066";
    centre(c, "OBLIGATOIRE", 880, 268, 1200, 138, 900, 6);
  });
}

/** Enseigne de boutique. */
export function texEnseigne(texte: string, fond: string, encre: string, w = 768, h = 192): THREE.CanvasTexture {
  return texture(`enseigne-${texte}-${fond}-${w}x${h}`, w, h, (c) => {
    c.fillStyle = "#FFFFFF";
    rr(c, 0, 0, w, h, h * 0.14);
    c.fill();
    c.fillStyle = fond;
    rr(c, h * 0.07, h * 0.07, w - h * 0.14, h - h * 0.14, h * 0.1);
    c.fill();
    c.fillStyle = encre;
    centre(c, texte, w / 2, h * 0.53, w * 0.86, h * 0.58, 900, 3);
  });
}

/** Petit écriteau « SOURIEZ ! » (affichette collée sur la devanture). */
export function texAffiche(texte: string, sous: string): THREE.CanvasTexture {
  return texture(`affiche-${texte}-${sous}`, 384, 512, (c) => {
    c.fillStyle = "#FFF3D6";
    rr(c, 0, 0, 384, 512, 18);
    c.fill();
    c.fillStyle = "#6B3FC9";
    centre(c, texte, 192, 150, 340, 96, 900, 2);
    c.fillStyle = "#E0309A";
    centre(c, sous, 192, 300, 340, 56, 800, 1);
  });
}

/** Reflets de lumière sur une vitre ou un miroir : bandes diagonales blanches, très transparentes. */
export function texVerre(): THREE.CanvasTexture {
  return texture("verre", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const bandes: Array<[number, number, number]> = [[60, 70, 0.5], [150, 40, 0.3], [330, 90, 0.42], [455, 30, 0.34]];
    for (const [x, l, a] of bandes) {
      const g = c.createLinearGradient(x - l, 0, x + l, 0);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.5, `rgba(255,255,255,${a})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.save();
      c.translate(256, 256);
      c.rotate(0.45);
      c.translate(-256, -256);
      c.fillStyle = g;
      c.fillRect(x - l, -300, 2 * l, 1100);
      c.restore();
    }
    const v = c.createRadialGradient(256, 256, 150, 256, 256, 380);
    v.addColorStop(0, "rgba(255,255,255,0)");
    v.addColorStop(1, "rgba(150,210,230,0.28)");
    c.fillStyle = v;
    c.fillRect(0, 0, 512, 512);
  });
}
