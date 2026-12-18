/**
 * « Règle n°14 » (arbres) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde « fleurs ».
 * Ici : texte d'accroche, plaque émaillée verte « RÈGLE N°14 : UN ARBRE PAR HABITANT » (petit arbre en pictogramme), affiche
 * « RÈGLE N°15 / DEMAIN », plaques d'arbres sur piquet (numéro, nom inventé, année), tampon « CONFORME », CROIX ROUGE à la bombe (tracé
 * progressif, coulures), numéro de porte, briques peintes, bardage, herbe givrée, chaussée givrée, fenêtre du berceau (flash-back).
 * Tout texte est MESURÉ (≤ 86 % de la largeur de sa texture).
 */
import * as THREE from "three";
import { POLICE, texture, texVisage, type VisageSpec } from "../fleurs/toile";
import { texEtoile, texHalo } from "../plomb/toile";
import { texHaloChaud } from "../bougies/toile";

export { texEtoile, texHalo, texHaloChaud, texVisage, type VisageSpec };
type Ctx = CanvasRenderingContext2D;
const PI = Math.PI;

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
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900, police = POLICE): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, poids = 900, police = POLICE) {
  ajuste(c, texte, largeur, max, poids, police);
  c.fillStyle = couleur;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(texte, cx, cy);
}
/** Petit arbre (pictogramme inventé : tronc et houppier rond) centré en (x, y), hauteur h. */
function arbre(c: Ctx, x: number, y: number, h: number, col: string, tronc = col) {
  c.fillStyle = tronc;
  c.fillRect(x - h * 0.06, y, h * 0.12, h * 0.5);
  c.fillStyle = col;
  for (const [dx, dy, r] of [[0, -0.12, 0.27], [-0.18, 0.02, 0.2], [0.18, 0.02, 0.2], [0, 0.08, 0.22]] as Array<[number, number, number]>) {
    c.beginPath();
    c.arc(x + dx * h, y + dy * h, r * h, 0, PI * 2);
    c.fill();
  }
}
const hx = (t: string) => [parseInt(t.slice(1, 3), 16), parseInt(t.slice(3, 5), 16), parseInt(t.slice(5, 7), 16)];
const rgb = (t: string, s: number) => {
  const [r, g, b] = hx(t);
  return `rgb(${Math.round(Math.min(255, r * s))},${Math.round(Math.min(255, g * s))},${Math.round(Math.min(255, b * s))})`;
};

// ------------------------------------------------------------------ Accroche (collée à la caméra)
export const RATIO_ACCROCHE = 1024 / 560;
export function texAccroche(): THREE.CanvasTexture {
  return texture("ar-accroche", 1024, 560, (c) => {
    c.clearRect(0, 0, 1024, 560);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [
      ["RÈGLE N°14", "#FF4A3A", 100, 150],
      ["UN ARBRE", "#FFFFFF", 270, 112],
      ["PAR HABITANT", "#FFFFFF", 390, 112],
    ];
    for (const [t, col, y, max] of L) {
      ajuste(c, t, 860, max);
      c.strokeStyle = "#0E1A14";
      c.lineWidth = 26;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}

// ------------------------------------------------------------------ Plaque municipale (émail vert bouteille, liseré crème)
export const RATIO_R14 = 1024 / 680;
export function texRegle14(): THREE.CanvasTexture {
  return texture("ar-r14", 1024, 680, (c) => {
    const w = 1024;
    const h = 680;
    c.fillStyle = "#EFE6CC";
    rr(c, 0, 0, w, h, 46);
    c.fill();
    c.fillStyle = "#1E5A3C";
    rr(c, 22, 22, w - 44, h - 44, 36);
    c.fill();
    c.strokeStyle = "#EFE6CC";
    c.lineWidth = 9;
    rr(c, 48, 48, w - 96, h - 96, 26);
    c.stroke();
    for (const s of [-1, 1]) arbre(c, w / 2 + s * 380, 120, 86, "#9ED08A", "#C8A070");
    ecrire(c, "RÈGLEMENT DE LA VILLE", w / 2, 128, 560, 46, "#EFE6CC", 800);
    ecrire(c, "RÈGLE N°14", w / 2, 262, 760, 170, "#FFD24A");
    ecrire(c, "UN ARBRE", w / 2, 410, 700, 112, "#FFFFFF");
    ecrire(c, "PAR HABITANT", w / 2, 530, 760, 112, "#FFFFFF");
  });
}
/** Affiche « RÈGLE N°15 / DEMAIN » : papier crème collé au mur, bordure verte, petit arbre. */
export const RATIO_R15 = 720 / 960;
export function texRegle15(): THREE.CanvasTexture {
  return texture("ar-r15", 720, 960, (c) => {
    c.fillStyle = "#F4ECD6";
    c.fillRect(0, 0, 720, 960);
    c.strokeStyle = "#1E5A3C";
    c.lineWidth = 28;
    c.strokeRect(30, 30, 660, 900);
    c.lineWidth = 6;
    c.strokeRect(64, 64, 592, 832);
    arbre(c, 360, 190, 170, "#2E7A4A", "#7A5236");
    ecrire(c, "RÈGLE", 360, 420, 520, 124, "#1E3A2A");
    ecrire(c, "N°15", 360, 565, 520, 180, "#D8302A");
    c.fillStyle = "#1E5A3C";
    c.fillRect(140, 672, 440, 10);
    ecrire(c, "DEMAIN", 360, 775, 500, 132, "#1E3A2A");
  });
}
/** Plaque d'arbre sur piquet : numéro en grand, nom et année. */
export const RATIO_PLAQUE = 512 / 340;
export function texPlaqueArbre(num: number, nom: string, annee: number): THREE.CanvasTexture {
  return texture(`ar-plq|${num}|${nom}|${annee}`, 512, 340, (c) => {
    c.fillStyle = "#EFE6CC";
    rr(c, 0, 0, 512, 340, 34);
    c.fill();
    c.fillStyle = "#24503A";
    rr(c, 14, 14, 484, 312, 26);
    c.fill();
    ecrire(c, `N°${num}`, 256, 132, 400, 160, "#FFFFFF");
    ecrire(c, `${nom} · ${annee}`, 256, 262, 420, 64, "#E8DCA8", 800);
  });
}
/** Tampon « CONFORME » (encre verte, ovale), fond transparent. */
export const RATIO_CONFORME = 512 / 220;
export function texConforme(): THREE.CanvasTexture {
  return texture("ar-conforme", 512, 220, (c) => {
    c.clearRect(0, 0, 512, 220);
    c.save();
    c.translate(256, 110);
    c.rotate(-0.12);
    c.strokeStyle = "#1E9A4A";
    c.lineWidth = 14;
    c.beginPath();
    c.ellipse(0, 0, 230, 90, 0, 0, PI * 2);
    c.stroke();
    ecrire(c, "CONFORME", 0, 4, 380, 100, "#1E9A4A");
    c.restore();
  });
}
/** Croix rouge à la bombe : deux traits épais aux bords pulvérisés, coulures ; `k` = avancement du tracé (0..10). */
export function texCroix(k: number): THREE.CanvasTexture {
  const q = Math.max(0, Math.min(10, Math.round(k)));
  return texture(`ar-croix|${q}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const traits: Array<[number, number, number, number]> = [
      [90, 80, 420, 430],
      [420, 85, 95, 425],
    ];
    const u = q / 10;
    traits.forEach(([x0, y0, x1, y1], i) => {
      const f = Math.max(0, Math.min(1, u * 2 - i));
      if (f <= 0) return;
      const xe = x0 + (x1 - x0) * f;
      const ye = y0 + (y1 - y0) * f;
      // halo pulvérisé
      for (let j = 0; j < 260 * f; j++) {
        const t = al(j * 1.7 + i * 50) * f;
        const px = x0 + (x1 - x0) * t + (al(j * 3.1 + i) - 0.5) * 78;
        const py = y0 + (y1 - y0) * t + (al(j * 5.3 + i) - 0.5) * 78;
        c.fillStyle = `rgba(220,24,20,${0.25 + 0.4 * al(j * 7.7)})`;
        c.beginPath();
        c.arc(px, py, 2 + 4 * al(j * 2.2), 0, PI * 2);
        c.fill();
      }
      c.strokeStyle = "#E01E1A";
      c.lineCap = "round";
      c.lineWidth = 54;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(xe, ye);
      c.stroke();
      c.strokeStyle = "#FF3A2E";
      c.lineWidth = 26;
      c.beginPath();
      c.moveTo(x0 + 6, y0 + 4);
      c.lineTo(xe + 6, ye + 4);
      c.stroke();
      // coulures sous le trait
      c.fillStyle = "#D01A16";
      for (let j = 0; j < 5; j++) {
        const t = (j + 0.5) / 5;
        if (t > f) break;
        const px = x0 + (x1 - x0) * t + (al(j * 9 + i) - 0.5) * 20;
        const py = y0 + (y1 - y0) * t + 18;
        const l = 30 + 70 * al(j * 4.4 + i * 3);
        c.fillRect(px - 5, py, 10, l);
        c.beginPath();
        c.arc(px, py + l, 8, 0, PI * 2);
        c.fill();
      }
    });
  });
}
/** Numéro de porte (émail blanc, chiffres verts). */
export function texNumero(n: string): THREE.CanvasTexture {
  return texture(`ar-num|${n}`, 256, 200, (c) => {
    c.fillStyle = "#24503A";
    rr(c, 0, 0, 256, 200, 30);
    c.fill();
    c.fillStyle = "#F4F0E4";
    rr(c, 12, 12, 232, 176, 22);
    c.fill();
    ecrire(c, n, 128, 106, 200, 150, "#24503A");
  });
}

// ------------------------------------------------------------------ Matières
/** Briques peintes (couleur pastel), joints clairs. Répétée. */
export function texBrique(teinte: string, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `ar-brique|${teinte}`,
    256,
    256,
    (c) => {
      c.fillStyle = rgb(teinte, 1.08);
      c.fillRect(0, 0, 256, 256);
      const rh = 256 / 12;
      for (let j = 0; j < 12; j++) {
        const dx = j % 2 ? 0 : 32;
        for (let k = -1; k < 5; k++) {
          const x = dx + k * 64;
          c.fillStyle = rgb(teinte, 0.92 + (al(j * 17 + k * 5) - 0.5) * 0.12);
          c.fillRect(x + 2, j * rh + 2, 60, rh - 4);
        }
      }
    },
    rep,
  );
}
/** Bardage de bois horizontal peint (clins). Répété. */
export function texBardage(teinte: string, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `ar-bardage|${teinte}`,
    256,
    256,
    (c) => {
      for (let i = 0; i < 10; i++) {
        c.fillStyle = rgb(teinte, 1 + (al(i * 7.3) - 0.5) * 0.06);
        c.fillRect(0, i * 25.6, 256, 25.6);
        c.fillStyle = "rgba(40,30,30,0.28)";
        c.fillRect(0, i * 25.6 + 22, 256, 3.6);
        c.fillStyle = "rgba(255,255,255,0.18)";
        c.fillRect(0, i * 25.6, 256, 2);
      }
    },
    rep,
  );
}
/** Herbe sèche givrée (jaune paille, vert éteint, givre blanc). Répétée. */
export function texHerbe(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "ar-herbe",
    512,
    512,
    (c) => {
      c.fillStyle = "#B4B08A";
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) {
        const x = al(i * 1.31) * 512;
        const y = al(i * 2.77) * 512;
        const v = al(i * 3.9);
        c.strokeStyle = v < 0.35 ? "rgba(150,150,110,0.8)" : v < 0.6 ? "rgba(196,184,130,0.8)" : v < 0.8 ? "rgba(120,132,100,0.7)" : "rgba(238,244,250,0.95)";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (al(i * 5.1) - 0.5) * 6, y - 6 - 8 * al(i * 6.2));
        c.stroke();
      }
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(240,246,252,${0.5 + 0.4 * al(i * 8.3)})`;
        c.fillRect(al(i * 9.1) * 512, al(i * 4.3) * 512, 2, 2);
      }
    },
    rep,
  );
}
/** Chaussée givrée (bitume gris-bleu, gel blanc sur les bords, ligne médiane en tirets). Répétée en long. */
export function texChaussee(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "ar-chaussee",
    512,
    256,
    (c) => {
      c.fillStyle = "#6E747E";
      c.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 1600; i++) {
        c.fillStyle = al(i * 2.1) > 0.5 ? "rgba(90,96,104,0.8)" : "rgba(140,146,156,0.7)";
        c.fillRect(al(i * 1.7) * 512, al(i * 3.3) * 256, 3, 3);
      }
      for (const y0 of [0, 236]) {
        const g = c.createLinearGradient(0, y0 === 0 ? 0 : 256, 0, y0 === 0 ? 40 : 216);
        g.addColorStop(0, "rgba(232,240,248,0.85)");
        g.addColorStop(1, "rgba(232,240,248,0)");
        c.fillStyle = g;
        c.fillRect(0, y0 === 0 ? 0 : 216, 512, 40);
      }
      c.fillStyle = "rgba(236,232,214,0.85)";
      for (let x = 20; x < 512; x += 128) c.fillRect(x, 124, 70, 8);
    },
    rep,
  );
}
/** Trottoir (dalles claires, joints). Répété. */
export function texTrottoir(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "ar-trottoir",
    256,
    256,
    (c) => {
      c.fillStyle = "#B8B6B0";
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = "rgba(90,90,90,0.5)";
      c.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        c.beginPath();
        c.moveTo(i * 64, 0);
        c.lineTo(i * 64, 256);
        c.stroke();
        c.beginPath();
        c.moveTo(0, i * 64);
        c.lineTo(256, i * 64);
        c.stroke();
      }
      for (let i = 0; i < 300; i++) {
        c.fillStyle = "rgba(240,246,252,0.7)";
        c.fillRect(al(i * 9.1) * 256, al(i * 4.3) * 256, 2, 2);
      }
    },
    rep,
  );
}
/** Fenêtre du flash-back : chambre chaude, un berceau blanc près de la vitre, un petit bébé emmailloté. */
export function texFenBerceau(): THREE.CanvasTexture {
  return texture("ar-fen-berceau", 256, 320, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, "#FFE2A8");
    g.addColorStop(1, "#F0B070");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 320);
    // berceau (barreaux blancs) et bébé
    c.fillStyle = "#FFFFFF";
    c.fillRect(40, 180, 176, 16);
    c.fillRect(40, 280, 176, 14);
    for (let x = 44; x <= 210; x += 18) c.fillRect(x, 180, 6, 110);
    c.fillStyle = "#FFF4DC";
    c.beginPath();
    c.ellipse(128, 236, 52, 30, 0, 0, PI * 2);
    c.fill();
    c.fillStyle = "#F6CFAE";
    c.beginPath();
    c.arc(96, 226, 18, 0, PI * 2);
    c.fill();
    // petite lampe
    c.fillStyle = "rgba(255,250,220,0.9)";
    c.beginPath();
    c.arc(200, 80, 26, 0, PI * 2);
    c.fill();
  });
}

// ------------------------------------------------------------------ Tissus
/** Chemise de bûcheron : carreaux rouges et noirs (répétable). */
export function texCarreaux(rep: [number, number] = [2, 2]): THREE.CanvasTexture {
  return texture("ar-carreaux", 128, 128, (c) => {
    c.fillStyle = "#B4262A";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(20,14,16,0.72)";
    c.fillRect(0, 0, 64, 128);
    c.fillRect(0, 0, 128, 64);
    c.fillStyle = "rgba(20,14,16,0.5)";
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "rgba(255,255,255,0.08)";
    for (let i = 0; i < 128; i += 4) c.fillRect(i, 0, 1, 128);
  }, rep);
}
