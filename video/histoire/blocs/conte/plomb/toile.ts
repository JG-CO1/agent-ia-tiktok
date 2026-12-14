/**
 * « Règle n°11 » (plomb) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde « fleurs »
 * (yeux, sourcils, bouche qui parle, larmes, joues). Ici : texte d'accroche, panneau municipal « RÈGLE N°11 » (bois peint jaune et bleu),
 * panneau « RÈGLE N°12 / DEMAIN », enseigne « CORDONNERIE — SEMELLES DE PLOMB », cadran de l'horloge, bougies-chiffres « 7 » et « 10 »,
 * halo, pavés clairs de la place. Tout texte est MESURÉ (≤ 86 % de la largeur de sa texture).
 */
import * as THREE from "three";
import { POLICE, texture, texVisage, type VisageSpec } from "../fleurs/toile";

export { texVisage, type VisageSpec };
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
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Plus grande taille (≤ max) pour que `texte` tienne dans `largeur`. */
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900): number {
  let t = max;
  c.font = `${poids} ${t}px ${POLICE}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${POLICE}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, poids = 900) {
  ajuste(c, texte, largeur, max, poids);
  c.fillStyle = couleur;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(texte, cx, cy);
}

// ------------------------------------------------------------------ Accroche (collée à la caméra)
export const RATIO_ACCROCHE = 1024 / 600;
/** « RÈGLE N°11 » (or) + « INTERDIT D'ENLEVER / SES CHAUSSURES / DE PLOMB » (blanc cerné). Fond transparent. */
export function texAccroche(): THREE.CanvasTexture {
  return texture("pl-accroche", 1024, 600, (c) => {
    c.clearRect(0, 0, 1024, 600);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [
      ["RÈGLE N°11", "#FFC861", 92, 150],
      ["INTERDIT D'ENLEVER", "#FFFFFF", 262, 104],
      ["SES CHAUSSURES", "#FFFFFF", 372, 104],
      ["DE PLOMB", "#FFFFFF", 482, 104],
    ];
    for (const [t, col, y, max] of L) {
      ajuste(c, t, 860, max);
      c.strokeStyle = "#1A1430";
      c.lineWidth = 24;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}

// ------------------------------------------------------------------ Panneaux municipaux (bois peint : fond bleu ciel, liseré jaune, petits nuages)
export function texPanneau(cle: string, lignes: Array<[string, number, string]>, w = 1024, h = 640): THREE.CanvasTexture {
  return texture(`pl-pan|${cle}`, w, h, (c) => {
    c.fillStyle = "#2F6FB0";
    rr(c, 0, 0, w, h, h * 0.08);
    c.fill();
    // planches
    for (let i = 1; i < 5; i++) {
      c.fillStyle = "rgba(0,0,0,0.08)";
      c.fillRect(0, (h * i) / 5 - 2, w, 4);
    }
    c.strokeStyle = "#FFD45E";
    c.lineWidth = h * 0.03;
    rr(c, h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1, h * 0.06);
    c.stroke();
    // petits nuages dans les coins
    for (const [x, y] of [[h * 0.15, h * 0.15], [w - h * 0.15, h * 0.15]] as Array<[number, number]>) {
      c.fillStyle = "#EAF6FF";
      for (const [dx, dy, r] of [[-14, 4, 16], [4, -6, 20], [22, 4, 15]] as Array<[number, number, number]>) {
        c.beginPath();
        c.arc(x + dx, y + dy, r, 0, Math.PI * 2);
        c.fill();
      }
    }
    const tot = lignes.reduce((a, [, k]) => a + k, 0);
    let y = h * 0.11;
    const H = h * 0.78;
    for (const [t, k, col] of lignes) {
      const lh = (H * k) / tot;
      ecrire(c, t, w / 2, y + lh / 2, w * 0.8, lh * 0.82, col);
      y += lh;
    }
  });
}
export const RATIO_R11 = 1024 / 640;
export const texRegle11 = () =>
  texPanneau("r11", [
    ["RÈGLEMENT DE LA VILLE", 0.7, "#EAF6FF"],
    ["RÈGLE N°11", 1.5, "#FFD45E"],
    ["INTERDIT D'ENLEVER", 0.95, "#FFFFFF"],
    ["SES CHAUSSURES DE PLOMB", 0.95, "#FFFFFF"],
  ]);
export const RATIO_R12 = 1024 / 560;
export const texRegle12 = () => texPanneau("r12", [["RÈGLE N°12", 1.5, "#FFD45E"], ["DEMAIN", 1.0, "#FFFFFF"]], 1024, 560);

/** Enseigne de la cordonnerie : deux lignes peintes (fond crème, lettres gris plomb, liseré). */
export const RATIO_ENSEIGNE = 1024 / 300;
export function texEnseigne(): THREE.CanvasTexture {
  return texture("pl-ens", 1024, 300, (c) => {
    c.fillStyle = "#3C4A5A";
    rr(c, 0, 0, 1024, 300, 30);
    c.fill();
    c.strokeStyle = "#F6E7C8";
    c.lineWidth = 8;
    rr(c, 14, 14, 996, 272, 22);
    c.stroke();
    ecrire(c, "CORDONNERIE", 512, 104, 860, 118, "#FFE08A");
    ecrire(c, "SEMELLES DE PLOMB", 512, 214, 860, 84, "#F6E7C8");
  });
}
/** Cadran de l'horloge (chiffres romains, sans aiguilles : elles sont en 3D). */
export function texCadran(): THREE.CanvasTexture {
  return texture("pl-cadran", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = "#FFF6E0";
    c.beginPath();
    c.arc(256, 256, 250, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#2A3A5A";
    c.lineWidth = 18;
    c.beginPath();
    c.arc(256, 256, 238, 0, Math.PI * 2);
    c.stroke();
    const R = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    c.fillStyle = "#2A3A5A";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.font = `700 44px ${POLICE}`;
      c.fillText(R[i], 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190);
      c.fillRect(256 + Math.sin(a) * 222 - 3, 256 - Math.cos(a) * 222 - 3, 6, 6);
    }
  });
}
/** Bougie-chiffre d'anniversaire (« 7 », « 10 ») : chiffre épais rose et blanc, fond transparent. */
export function texChiffre(n: string): THREE.CanvasTexture {
  return texture(`pl-chiffre|${n}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.lineJoin = "round";
    ajuste(c, n, 210, 230);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 26;
    c.strokeText(n, 128, 136);
    c.fillStyle = "#FF5A8A";
    c.fillText(n, 128, 136);
  });
}
/** Halo radial (étincelles, ampoules, lampadaires) : blanc au centre, transparent au bord. */
export function texHalo(): THREE.CanvasTexture {
  return texture("pl-halo", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.22, "rgba(255,255,255,0.55)");
    g.addColorStop(0.6, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Étincelle DORÉE en étoile à quatre branches (sous les pieds de ceux qui décollent, traînées des envols). */
export function texEtoile(): THREE.CanvasTexture {
  return texture("pl-etoile", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 34);
    g.addColorStop(0, "rgba(255,250,220,1)");
    g.addColorStop(0.35, "rgba(255,206,92,0.8)");
    g.addColorStop(1, "rgba(255,170,40,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(255,226,140,0.95)";
    for (const r of [0, Math.PI / 2]) {
      c.save();
      c.translate(64, 64);
      c.rotate(r);
      c.beginPath();
      c.moveTo(-62, 0);
      c.quadraticCurveTo(0, -5, 62, 0);
      c.quadraticCurveTo(0, 5, -62, 0);
      c.fill();
      c.restore();
    }
  });
}
/** Pavés clairs et chauds de la place (texture répétée). */
export function texPave(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "pl-pave",
    512,
    512,
    (c) => {
      c.fillStyle = "#8E7E6A";
      c.fillRect(0, 0, 512, 512);
      const n = 9;
      const s = 512 / n;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n + 1; i++) {
          const x = i * s - (j % 2 ? s / 2 : 0);
          const v = al(i * 13 + j * 7);
          const rose = al(i * 5 + j * 11) > 0.82;
          c.fillStyle = rose ? `rgb(${Math.round(214 + 20 * v)},${Math.round(168 + 18 * v)},${Math.round(150 + 14 * v)})` : `rgb(${Math.round(206 + 28 * v)},${Math.round(192 + 24 * v)},${Math.round(168 + 20 * v)})`;
          rr(c, x + 3, j * s + 3, s - 6, s - 6, 10);
          c.fill();
          c.fillStyle = `rgba(255,255,255,${0.06 + 0.06 * al(i + j * 31)})`;
          rr(c, x + 8, j * s + 7, s * 0.45, s * 0.14, 5);
          c.fill();
        }
    },
    rep,
  );
}
/** Herbe des jardins et des pelouses alentour (texture répétée). */
export function texHerbe(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "pl-herbe",
    256,
    256,
    (c) => {
      c.fillStyle = "#8CC46A";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 500; i++) {
        const v = al(i * 3.3);
        c.fillStyle = `rgba(${v > 0.5 ? "70,130,60" : "180,220,120"},${0.15 + 0.2 * al(i)})`;
        c.fillRect(al(i * 7.1) * 256, al(i * 9.7) * 256, 3, 6);
      }
    },
    rep,
  );
}
