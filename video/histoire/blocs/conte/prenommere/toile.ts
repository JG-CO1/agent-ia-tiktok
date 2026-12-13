/**
 * « Règle n°10 » (prenommere) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde « fleurs »
 * (yeux, sourcils, bouche qui parle, larmes, rides, cils). Ici : texte d'accroche, plaque émaillée bleu nuit « RÈGLE N°10 » et « RÈGLE N°11 »,
 * enseigne du café, inscriptions des surnoms (tablier, couronne en papier), bulle « ? », post-it, carton brodé « SACHA », ombres portées
 * (mère / jeune femme), halo, pavés, pierre du pont, dos de livres, papier peint, parquet. Tout texte est MESURÉ (≤ 86 % de la largeur).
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
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900, police = POLICE): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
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
/** « RÈGLE N°10 » (or) + « APRÈS LE COUCHER DU SOLEIL, / NE PRONONCE JAMAIS / LE PRÉNOM DE TA MÈRE » (blanc cerné). Fond transparent. */
export function texAccroche(): THREE.CanvasTexture {
  return texture("pm-accroche", 1024, 600, (c) => {
    c.clearRect(0, 0, 1024, 600);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [
      ["RÈGLE N°10", "#FFC861", 92, 150],
      ["APRÈS LE COUCHER DU SOLEIL,", "#FFFFFF", 262, 92],
      ["NE PRONONCE JAMAIS", "#FFFFFF", 372, 100],
      ["LE PRÉNOM DE TA MÈRE", "#FFFFFF", 482, 100],
    ];
    for (const [t, col, y, max] of L) {
      ajuste(c, t, 880, max);
      c.strokeStyle = "#14101E";
      c.lineWidth = 24;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}

// ------------------------------------------------------------------ Plaques municipales (émail bleu nuit, liseré laiton, petite lune)
export function texPlaque(cle: string, lignes: Array<[string, number]>, w = 1024, h = 700, fort = 1): THREE.CanvasTexture {
  return texture(`pm-plaque|${cle}`, w, h, (c) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#22305E");
    g.addColorStop(1, "#141C3C");
    c.fillStyle = g;
    rr(c, 0, 0, w, h, h * 0.07);
    c.fill();
    c.strokeStyle = "#D9B46A";
    c.lineWidth = h * 0.028;
    rr(c, h * 0.045, h * 0.045, w - h * 0.09, h - h * 0.09, h * 0.05);
    c.stroke();
    // éclats d'émail
    for (let i = 0; i < 36; i++) {
      c.fillStyle = `rgba(255,255,255,${0.025 + 0.035 * al(i)})`;
      c.beginPath();
      c.arc(al(i * 3.1) * w, al(i * 5.7) * h, 2 + 5 * al(i * 7.3), 0, Math.PI * 2);
      c.fill();
    }
    // petits croissants de lune dans les coins
    for (const [x, y] of [[h * 0.13, h * 0.14], [w - h * 0.13, h * 0.14]] as Array<[number, number]>) {
      c.fillStyle = "#D9B46A";
      c.beginPath();
      c.arc(x, y, h * 0.045, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#1E2A54";
      c.beginPath();
      c.arc(x + h * 0.022, y - h * 0.012, h * 0.04, 0, Math.PI * 2);
      c.fill();
    }
    const tot = lignes.reduce((a, [, k]) => a + k, 0);
    let y = h * 0.1;
    const H = h * 0.8;
    lignes.forEach(([t, k], i) => {
      const lh = (H * k) / tot;
      ecrire(c, t, w / 2, y + lh / 2, w * 0.8, lh * 0.8, i === fort ? "#FFC861" : "#F2ECDC");
      y += lh;
    });
  });
}
export const texRegle10 = () => texPlaque("r10", [["RÈGLEMENT DE LA VILLE", 0.7], ["RÈGLE N°10", 1.45], ["APRÈS LE COUCHER DU SOLEIL,", 0.82], ["NE PRONONCEZ JAMAIS", 0.82], ["LE PRÉNOM DE VOTRE MÈRE", 0.82]]);
export const texRegle11 = () => texPlaque("r11", [["RÈGLE N°11", 1.5], ["DEMAIN", 0.95]], 1024, 560, 0);
/** Enseigne peinte (fond, encre). */
export function texEnseigne(texte: string, fond = "#5A2A2A", encre = "#F6E7C8", w = 1024, h = 220): THREE.CanvasTexture {
  return texture(`pm-ens|${texte}|${fond}`, w, h, (c) => {
    c.fillStyle = fond;
    rr(c, 0, 0, w, h, 22);
    c.fill();
    c.strokeStyle = encre;
    c.lineWidth = 8;
    rr(c, 14, 14, w - 28, h - 28, 16);
    c.stroke();
    ecrire(c, texte, w / 2, h / 2 + 4, w * 0.8, h * 0.6, encre);
  });
}
/** Inscription brodée/peinte d'un surnom (tablier, couronne) : texte foncé sur fond transparent, une ou deux lignes. */
export function texSurnom(texte: string, encre = "#2A1A1A", fond?: string): THREE.CanvasTexture {
  return texture(`pm-surnom|${texte}|${encre}|${fond ?? ""}`, 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    if (fond) {
      c.fillStyle = fond;
      rr(c, 6, 6, 500, 244, 30);
      c.fill();
    }
    const mots = texte.split(" ");
    const lignes = mots.length > 1 && texte.length > 9 ? [mots.slice(0, Math.ceil(mots.length / 2)).join(" "), mots.slice(Math.ceil(mots.length / 2)).join(" ")] : [texte];
    lignes.forEach((l, i) => ecrire(c, l, 256, lignes.length === 1 ? 128 : 72 + i * 112, 440, lignes.length === 1 ? 150 : 104, encre));
  });
}
/** Bulle « ? » (au-dessus de la tête de la mère qui ne reconnaît plus son fils). */
export function texQuestion(): THREE.CanvasTexture {
  return texture("pm-question", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = "#14101E";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(128, 116, 100, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(96, 200);
    c.lineTo(80, 246);
    c.lineTo(132, 212);
    c.fill();
    ecrire(c, "?", 128, 122, 150, 170, "#14101E");
  });
}
/** Post-it jaune, texte au marqueur (une ou deux lignes). */
export function texPostit(texte: string, fond = "#F7E05A"): THREE.CanvasTexture {
  return texture(`pm-postit|${texte}|${fond}`, 256, 256, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(0,0,0,0.07)";
    c.fillRect(0, 0, 256, 34);
    const l = texte.includes("=") ? [texte.split("=")[0].trim() + " =", texte.split("=")[1].trim()] : [texte];
    l.forEach((t, i) => ecrire(c, t, 128, l.length === 1 ? 140 : 104 + i * 76, 214, l.length === 1 ? 92 : 66, "#1E2A6A", 800));
  });
}
/** Petit carton brodé « SACHA » (couffin) : carton crème, liseré de points, lettres brodées rouges. */
export function texCarton(texte: string): THREE.CanvasTexture {
  return texture(`pm-carton|${texte}`, 512, 240, (c) => {
    c.fillStyle = "#F4ECD8";
    rr(c, 4, 4, 504, 232, 26);
    c.fill();
    c.strokeStyle = "#C8343A";
    c.setLineDash([14, 10]);
    c.lineWidth = 6;
    rr(c, 22, 22, 468, 196, 18);
    c.stroke();
    c.setLineDash([]);
    // lettres « brodées » : contour en points + remplissage
    ajuste(c, texte, 380, 140);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 10;
    c.strokeStyle = "#8E1E24";
    c.strokeText(texte, 256, 124);
    c.fillStyle = "#D8343C";
    c.fillText(texte, 256, 124);
    c.strokeStyle = "rgba(255,255,255,0.45)";
    c.lineWidth = 2;
    c.setLineDash([5, 6]);
    c.strokeText(texte, 256, 124);
    c.setLineDash([]);
  });
}
/** Ombre portée sur le mur de la bibliothèque : `mere` (chignon, dos un peu voûté) ou `jeune` (cheveux longs, robe). Fond transparent, bords doux. */
export function texOmbre(genre: "mere" | "jeune"): THREE.CanvasTexture {
  return texture(`pm-ombre|${genre}`, 256, 512, (c) => {
    c.clearRect(0, 0, 256, 512);
    c.filter = "blur(6px)";
    c.fillStyle = genre === "mere" ? "rgba(18,12,26,0.92)" : "rgba(40,22,44,0.9)";
    const cx = 128;
    if (genre === "mere") {
      // chignon, tête, épaules voûtées, cardigan, jupe
      c.beginPath();
      c.arc(cx + 6, 70, 30, 0, Math.PI * 2);
      c.arc(cx - 26, 62, 17, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(cx - 44, 112);
      c.quadraticCurveTo(cx + 6, 92, cx + 52, 116);
      c.lineTo(cx + 62, 300);
      c.lineTo(cx + 70, 480);
      c.lineTo(cx - 70, 480);
      c.lineTo(cx - 58, 300);
      c.closePath();
      c.fill();
    } else {
      // cheveux longs, tête droite, robe évasée
      c.beginPath();
      c.arc(cx, 60, 30, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(cx - 34, 50);
      c.quadraticCurveTo(cx - 46, 120, cx - 40, 170);
      c.lineTo(cx + 40, 170);
      c.quadraticCurveTo(cx + 46, 120, cx + 34, 50);
      c.fill();
      c.beginPath();
      c.moveTo(cx - 40, 104);
      c.lineTo(cx + 40, 104);
      c.lineTo(cx + 46, 250);
      c.lineTo(cx + 92, 470);
      c.lineTo(cx - 92, 470);
      c.lineTo(cx - 46, 250);
      c.closePath();
      c.fill();
      // bras levé vers le haut (elle revient, légère)
      c.beginPath();
      c.moveTo(cx + 36, 112);
      c.lineTo(cx + 98, 40);
      c.lineTo(cx + 110, 50);
      c.lineTo(cx + 46, 140);
      c.closePath();
      c.fill();
    }
    c.filter = "none";
  });
}
/** Halo radial (lanternes, fenêtres, fondu lumineux) : blanc au centre, transparent au bord. */
export function texHalo(): THREE.CanvasTexture {
  return texture("pm-halo", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.5)");
    g.addColorStop(0.6, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}

// ------------------------------------------------------------------ Matières
/** Pavés gris-bleu de la place et de la rue (texture répétée). */
export function texPave(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "pm-pave",
    512,
    512,
    (c) => {
      c.fillStyle = "#3E3A40";
      c.fillRect(0, 0, 512, 512);
      const n = 10;
      const s = 512 / n;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n + 1; i++) {
          const x = i * s - (j % 2 ? s / 2 : 0);
          const v = al(i * 13 + j * 7);
          c.fillStyle = `rgb(${Math.round(120 + 30 * v)},${Math.round(112 + 26 * v)},${Math.round(112 + 22 * v)})`;
          rr(c, x + 3, j * s + 3, s - 6, s - 6, 9);
          c.fill();
          c.fillStyle = `rgba(255,255,255,${0.04 + 0.05 * al(i + j * 31)})`;
          rr(c, x + 7, j * s + 6, s * 0.45, s * 0.14, 5);
          c.fill();
        }
    },
    rep,
  );
}
/** Pierre de taille (pont, quais, clocher) : assises de blocs ocre-gris. */
export function texPierre(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "pm-pierre",
    256,
    256,
    (c) => {
      c.fillStyle = "#5E564C";
      c.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 6; j++)
        for (let i = -1; i < 4; i++) {
          const v = al(i * 7 + j * 11);
          const x = i * 80 + (j % 2) * 40;
          c.fillStyle = `rgb(${Math.round(150 + 30 * v)},${Math.round(138 + 26 * v)},${Math.round(118 + 20 * v)})`;
          rr(c, x + 3, j * 42.6 + 3, 74, 37, 5);
          c.fill();
        }
    },
    rep,
  );
}
/** Dos de livres (rayonnages de la bibliothèque) : rangées de dos colorés, quelques filets dorés. */
export function texLivres(g = 0): THREE.CanvasTexture {
  return texture(`pm-livres|${g}`, 512, 512, (c) => {
    c.fillStyle = "#2A1A12";
    c.fillRect(0, 0, 512, 512);
    const cols = ["#6E2A2A", "#2A4A6E", "#3E5E3A", "#7A5A2A", "#4A2A5A", "#8A6A4A", "#2E3E3E", "#9A3A2A", "#C9B48A"];
    for (let r = 0; r < 4; r++) {
      let x = 6;
      const y0 = r * 128 + 14;
      let i = 0;
      while (x < 500) {
        const w = 14 + Math.floor(al(g * 31 + r * 97 + i) * 20);
        const h = 92 + Math.floor(al(g * 17 + r * 53 + i * 3) * 18);
        c.fillStyle = cols[Math.floor(al(g + r * 13 + i * 7) * cols.length)];
        c.fillRect(x, y0 + 108 - h, w - 2, h);
        c.fillStyle = "rgba(230,200,120,0.55)";
        c.fillRect(x + 2, y0 + 108 - h + 12, w - 6, 3);
        c.fillRect(x + 2, y0 + 108 - 16, w - 6, 3);
        x += w;
        i++;
      }
      c.fillStyle = "#4A3020";
      c.fillRect(0, y0 + 108, 512, 14);
    }
  });
}
/** Papier peint (maison : petites branches). */
export function texPapierPeint(fond: string, motif: string): THREE.CanvasTexture {
  return texture(
    `pm-pp|${fond}|${motif}`,
    256,
    256,
    (c) => {
      c.fillStyle = fond;
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = motif;
      c.lineWidth = 3;
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const x = 32 + i * 64;
          const y = 20 + j * 64 + (i % 2) * 32;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y + 28);
          c.moveTo(x, y + 10);
          c.lineTo(x - 9, y + 2);
          c.moveTo(x, y + 18);
          c.lineTo(x + 9, y + 10);
          c.stroke();
        }
    },
    [1, 1],
  );
}
/** Parquet (texture répétée). */
export function texParquet(rep: [number, number], teinte = "#8A5E3A"): THREE.CanvasTexture {
  return texture(
    `pm-parquet|${teinte}`,
    256,
    256,
    (c) => {
      c.fillStyle = teinte;
      c.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 8; j++) {
        const dec = (j % 2) * 64;
        for (let i = -1; i < 3; i++) {
          const v = al(i * 7 + j * 13);
          c.fillStyle = `rgba(${v > 0.5 ? "255,230,190" : "60,30,10"},${0.05 + 0.08 * v})`;
          c.fillRect(i * 128 + dec + 2, j * 32 + 2, 124, 28);
        }
        c.fillStyle = "rgba(40,20,10,0.35)";
        c.fillRect(0, j * 32, 256, 2);
      }
    },
    rep,
  );
}
