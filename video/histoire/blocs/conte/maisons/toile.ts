/**
 * « Règle n°16 » (maisons) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque). Visages : ceux du monde « fleurs ».
 * Ici : texte d'accroche ; plaque « RÈGLE N°16 : TA MAISON SAIT QUI TU AIMES » (pictogramme : une maison à pattes et un cœur) ; panneau
 * « FIN DE LA VILLE — AU-DELÀ, ON VOUS OUBLIE » ; affiche « RÈGLE N°17 / DEMAIN » ; enseignes (BOULANGERIE, POSTE, PÂTISSERIE, MAIRIE) ;
 * vitrine de gâteaux ; empreinte de patte de maison (alpha) ; givre de la rue, neige, lande ; bardage de la cabane ; cartes d'anniversaire
 * (9, 10, 11, 12 ans) ; photo du petit sur son vélo rouge.
 * Tout texte est MESURÉ (≤ 86 % de la largeur de sa texture).
 */
import * as THREE from "three";
import { POLICE, texture, texVisage, type VisageSpec } from "../fleurs/toile";
import { texBrique, texCrepi, texEtoile, texHalo, texHaloChaud, texTuiles } from "../meches/toile";

export { texBrique, texCrepi, texEtoile, texHalo, texHaloChaud, texTuiles, texVisage, type VisageSpec };
type Ctx = CanvasRenderingContext2D;
const PI = Math.PI;
const MAIN = `"Comic Sans MS", "Segoe Print", "Chalkboard SE", ${POLICE}`;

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
function ecrireContour(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, contour: string, ep: number) {
  ajuste(c, texte, largeur, max);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.strokeStyle = contour;
  c.lineWidth = ep;
  c.strokeText(texte, cx, cy);
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
}
/** Pictogramme : une maison étroite à toit pointu, sur quatre pattes (centre cx, base cy ; taille s). */
function maisonPattes(c: Ctx, cx: number, cy: number, s: number, mur: string, trait: string) {
  c.fillStyle = trait;
  for (const dx of [-0.32, -0.12, 0.12, 0.32]) {
    c.save();
    c.translate(cx + dx * s, cy - s * 0.28);
    c.rotate(dx * 0.6);
    c.fillRect(-s * 0.05, 0, s * 0.1, s * 0.3);
    c.restore();
  }
  c.fillStyle = mur;
  c.fillRect(cx - s * 0.34, cy - s * 0.98, s * 0.68, s * 0.72);
  c.beginPath();
  c.moveTo(cx - s * 0.42, cy - s * 0.96);
  c.lineTo(cx, cy - s * 1.5);
  c.lineTo(cx + s * 0.42, cy - s * 0.96);
  c.closePath();
  c.fill();
  c.fillStyle = trait;
  c.fillRect(cx - s * 0.08, cy - s * 0.58, s * 0.16, s * 0.3);
  c.fillRect(cx - s * 0.22, cy - s * 0.86, s * 0.14, s * 0.14);
  c.fillRect(cx + s * 0.08, cy - s * 0.86, s * 0.14, s * 0.14);
}
function coeur(c: Ctx, cx: number, cy: number, s: number, couleur: string) {
  c.fillStyle = couleur;
  c.beginPath();
  c.moveTo(cx, cy + s * 0.45);
  c.bezierCurveTo(cx - s * 0.9, cy - s * 0.15, cx - s * 0.45, cy - s * 0.85, cx, cy - s * 0.35);
  c.bezierCurveTo(cx + s * 0.45, cy - s * 0.85, cx + s * 0.9, cy - s * 0.15, cx, cy + s * 0.45);
  c.fill();
}

// ------------------------------------------------------------------ Accroche (collée à la caméra)
export const RATIO_ACCROCHE = 1024 / 520;
export function texAccroche(): THREE.CanvasTexture {
  return texture("ma-accroche", 1024, 520, (c) => {
    c.clearRect(0, 0, 1024, 520);
    ecrireContour(c, "RÈGLE N°16", 512, 105, 860, 150, "#FFC23A", "#0E1630", 26);
    ecrireContour(c, "TA MAISON MARCHE", 512, 265, 860, 112, "#FFFFFF", "#0E1630", 24);
    ecrireContour(c, "VERS QUI TU AIMES", 512, 405, 860, 112, "#FFFFFF", "#0E1630", 24);
  });
}

// ------------------------------------------------------------------ Plaque « RÈGLE N°16 » (sur la place)
export const RATIO_P16 = 1024 / 760;
export function texPanneau16(): THREE.CanvasTexture {
  return texture("ma-p16", 1024, 760, (c) => {
    const w = 1024;
    const h = 760;
    c.fillStyle = "#F4EEDC";
    rr(c, 0, 0, w, h, 44);
    c.fill();
    c.fillStyle = "#1E5A66";
    rr(c, 20, 20, w - 40, h - 40, 34);
    c.fill();
    c.strokeStyle = "#F4EEDC";
    c.lineWidth = 8;
    rr(c, 46, 46, w - 92, h - 92, 24);
    c.stroke();
    ecrire(c, "RÈGLEMENT DE LA VILLE", w / 2, 118, 600, 44, "#F4EEDC", 800);
    ecrire(c, "RÈGLE N°16", w / 2, 248, 800, 168, "#FFC23A");
    ecrire(c, "TA MAISON SAIT", w / 2, 410, 820, 104, "#FFFFFF");
    ecrire(c, "QUI TU AIMES", w / 2, 530, 820, 104, "#FFFFFF");
    maisonPattes(c, 300, 712, 92, "#F4EEDC", "#0E2A30");
    coeur(c, w - 300, 650, 70, "#E8404A");
    c.fillStyle = "#F4EEDC";
    c.beginPath();
    c.moveTo(430, 640);
    c.lineTo(560, 640);
    c.lineTo(560, 618);
    c.lineTo(600, 652);
    c.lineTo(560, 686);
    c.lineTo(560, 664);
    c.lineTo(430, 664);
    c.fill();
  });
}

// ------------------------------------------------------------------ Panneau « FIN DE LA VILLE — AU-DELÀ, ON VOUS OUBLIE »
export const RATIO_FIN = 1024 / 640;
export function texFinVille(): THREE.CanvasTexture {
  return texture("ma-fin", 1024, 640, (c) => {
    const w = 1024;
    const h = 640;
    c.fillStyle = "#F6F4EE";
    rr(c, 0, 0, w, h, 30);
    c.fill();
    c.strokeStyle = "#C8202E";
    c.lineWidth = 26;
    rr(c, 26, 26, w - 52, h - 52, 22);
    c.stroke();
    ecrire(c, "FIN DE LA VILLE", w / 2, 190, 820, 150, "#1A1A22");
    // barre rouge oblique (fin d'agglomération)
    c.strokeStyle = "#C8202E";
    c.lineWidth = 22;
    c.beginPath();
    c.moveTo(150, 290);
    c.lineTo(w - 150, 120);
    c.stroke();
    c.fillStyle = "#1A1A22";
    c.fillRect(120, 330, w - 240, 6);
    ecrire(c, "AU-DELÀ,", w / 2, 410, 820, 96, "#C8202E");
    ecrire(c, "ON VOUS OUBLIE", w / 2, 520, 820, 106, "#C8202E");
  });
}

// ------------------------------------------------------------------ Affiche « RÈGLE N°17 / DEMAIN »
export const RATIO_A17 = 720 / 960;
export function texAffiche17(): THREE.CanvasTexture {
  return texture("ma-a17", 720, 960, (c) => {
    c.fillStyle = "#F6EEDA";
    c.fillRect(0, 0, 720, 960);
    for (let i = 0; i < 400; i++) {
      c.fillStyle = `rgba(150,120,80,${0.04 + 0.05 * al(i)})`;
      c.fillRect(al(i * 1.7) * 720, al(i * 2.3) * 960, 3, 3);
    }
    c.strokeStyle = "#1E5A66";
    c.lineWidth = 26;
    c.strokeRect(30, 30, 660, 900);
    c.lineWidth = 6;
    c.strokeRect(62, 62, 596, 836);
    ecrire(c, "RÈGLE", 360, 220, 500, 130, "#1A1A22");
    ecrire(c, "N°17", 360, 395, 520, 210, "#C8202E");
    c.fillStyle = "#1E5A66";
    c.fillRect(150, 530, 420, 10);
    ecrire(c, "DEMAIN", 360, 650, 520, 140, "#1A1A22");
    ecrire(c, "?", 360, 800, 200, 110, "#C8202E");
    c.fillStyle = "rgba(240,236,210,0.85)";
    for (const [x, y, a] of [[60, 40, -0.5], [660, 40, 0.5], [60, 920, 0.5], [660, 920, -0.5]] as Array<[number, number, number]>) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillRect(-60, -16, 120, 32);
      c.restore();
    }
  });
}

// ------------------------------------------------------------------ Enseignes
export const RATIO_ENSEIGNE = 1024 / 200;
export function texEnseigne(nom: string, fond: string, encre: string): THREE.CanvasTexture {
  return texture(`ma-ens|${nom}|${fond}`, 1024, 200, (c) => {
    c.fillStyle = fond;
    rr(c, 0, 0, 1024, 200, 26);
    c.fill();
    c.strokeStyle = encre;
    c.lineWidth = 8;
    rr(c, 16, 16, 992, 168, 18);
    c.stroke();
    ecrire(c, nom, 512, 104, 860, 128, encre);
  });
}
/** Vitrine : étagères de gâteaux (pâtisserie) ou de pains (boulangerie). */
export function texVitrine(quoi: "gateaux" | "pains"): THREE.CanvasTexture {
  return texture(`ma-vit|${quoi}`, 512, 256, (c) => {
    c.fillStyle = "#FFF4E2";
    c.fillRect(0, 0, 512, 256);
    for (let r = 0; r < 2; r++) {
      const y = 110 + r * 110;
      c.fillStyle = "#C8A070";
      c.fillRect(0, y, 512, 10);
      for (let i = 0; i < 6; i++) {
        const x = 44 + i * 84;
        if (quoi === "gateaux") {
          const col = ["#F2A6B8", "#7A4A2E", "#F4F2EC", "#E8C84A", "#B8E0C8", "#D8404A"][(i + r * 2) % 6];
          c.fillStyle = col;
          rr(c, x - 30, y - 50, 60, 50, 8);
          c.fill();
          c.fillStyle = "#FFFFFF";
          c.fillRect(x - 30, y - 30, 60, 6);
          c.fillStyle = "#D8202E";
          c.beginPath();
          c.arc(x, y - 56, 8, 0, PI * 2);
          c.fill();
        } else {
          c.fillStyle = ["#C88A3A", "#B87A2E", "#D8A050"][(i + r) % 3];
          c.beginPath();
          c.ellipse(x, y - 22, 34, 20, 0, 0, PI * 2);
          c.fill();
          c.strokeStyle = "#8A5A2A";
          c.lineWidth = 3;
          for (const dx of [-14, 0, 14]) {
            c.beginPath();
            c.moveTo(x + dx - 6, y - 32);
            c.lineTo(x + dx + 6, y - 16);
            c.stroke();
          }
        }
      }
    }
  });
}

// ------------------------------------------------------------------ Empreinte d'une patte de maison (alpha)
export function texTrace(): THREE.CanvasTexture {
  return texture("ma-trace", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    // creux bleuté dans le givre : la sole ronde et trois gros orteils devant (+y = avant, vers le haut de la texture)
    const g = c.createRadialGradient(128, 150, 20, 128, 150, 86);
    g.addColorStop(0, "rgba(70,90,130,0.75)");
    g.addColorStop(0.75, "rgba(90,110,150,0.6)");
    g.addColorStop(1, "rgba(120,140,180,0)");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(128, 150, 80, 74, 0, 0, PI * 2);
    c.fill();
    for (const dx of [-52, 0, 52]) {
      c.fillStyle = "rgba(70,90,130,0.7)";
      c.beginPath();
      c.ellipse(128 + dx, 56 + Math.abs(dx) * 0.25, 22, 26, 0, 0, PI * 2);
      c.fill();
    }
    // bourrelet de neige autour
    c.strokeStyle = "rgba(255,255,255,0.8)";
    c.lineWidth = 8;
    c.beginPath();
    c.ellipse(128, 150, 84, 78, 0, 0, PI * 2);
    c.stroke();
  });
}

// ------------------------------------------------------------------ Sols
/** La rue : pavés sous une fine couche de givre (blanc bleuté), traces de roues plus sombres. */
export function texGivre(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "ma-givre",
    512,
    512,
    (c) => {
      c.fillStyle = "#D6E0EC";
      c.fillRect(0, 0, 512, 512);
      const n = 10;
      const s = 512 / n;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n + 1; i++) {
          const x = i * s - (j % 2 ? s / 2 : 0);
          c.fillStyle = `rgba(120,130,150,${0.12 + 0.12 * al(i * 13 + j * 7)})`;
          rr(c, x + 3, j * s + 3, s - 6, s - 6, 9);
          c.fill();
        }
      for (let i = 0; i < 2600; i++) {
        c.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * al(i * 1.3)})`;
        c.fillRect(al(i * 2.1) * 512, al(i * 3.7) * 512, 2 + 3 * al(i), 2);
      }
    },
    rep,
  );
}
/** Neige tassée (trottoirs, place, bas-côtés). */
export function texNeige(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "ma-neige",
    256,
    256,
    (c) => {
      c.fillStyle = "#EEF3FA";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1400; i++) {
        const v = al(i * 1.9);
        c.fillStyle = v < 0.5 ? `rgba(255,255,255,${0.4 + 0.4 * v})` : `rgba(150,170,200,${0.06 + 0.08 * v})`;
        c.fillRect(al(i * 2.3) * 256, al(i * 3.1) * 256, 2 + 3 * al(i), 2);
      }
    },
    rep,
  );
}
/** Bardage de planches (la cabane). */
export function texBardage(teinte: string, rep: [number, number]): THREE.CanvasTexture {
  return texture(
    `ma-bard|${teinte}`,
    256,
    256,
    (c) => {
      c.fillStyle = teinte;
      c.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 8; j++) {
        c.fillStyle = `rgba(0,0,0,${0.08 + 0.1 * al(j * 3.3)})`;
        c.fillRect(0, j * 32, 256, 32);
        c.fillStyle = "rgba(30,15,5,0.55)";
        c.fillRect(0, j * 32 + 29, 256, 3);
        for (let k = 0; k < 6; k++) {
          c.fillStyle = "rgba(40,20,8,0.25)";
          c.fillRect(al(j * 7 + k) * 256, j * 32 + 4 + al(k * 3 + j) * 22, 30 + 50 * al(k + j), 2);
        }
      }
    },
    rep,
  );
}

// ------------------------------------------------------------------ Les cartes d'anniversaire et la photo
export const RATIO_CARTE = 640 / 480;
const AGES = ["9 ANS", "10 ANS", "11 ANS", "12 ANS"];
const FONDS = ["#F6D24A", "#7AC4E8", "#F2A6B8", "#9ED88A"];
/** Carte d'anniversaire n (0..3) : « BON ANNIVERSAIRE » et l'âge, un gâteau à bougies, un petit vélo rouge. */
export function texCarte(n: number): THREE.CanvasTexture {
  const k = Math.max(0, Math.min(3, n));
  return texture(`ma-carte|${k}`, 640, 480, (c) => {
    c.fillStyle = FONDS[k];
    c.fillRect(0, 0, 640, 480);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = ["#FFFFFF", "#E8404A", "#2E5A9A"][i % 3];
      c.beginPath();
      c.arc(al(i * 3.1 + k) * 640, al(i * 1.7 + k) * 480, 5 + 5 * al(i), 0, PI * 2);
      c.fill();
    }
    c.fillStyle = "rgba(255,255,255,0.88)";
    rr(c, 40, 36, 560, 150, 22);
    c.fill();
    ecrire(c, "BON ANNIVERSAIRE", 320, 84, 520, 56, "#C8202E", 900, MAIN);
    ecrire(c, "MON GRAND !", 320, 146, 420, 50, "#1E3A6A", 900, MAIN);
    ecrire(c, AGES[k], 190, 330, 260, 130, "#1E3A6A", 900, MAIN);
    // gâteau et bougies
    c.fillStyle = "#F4F2EC";
    rr(c, 380, 320, 190, 100, 14);
    c.fill();
    c.fillStyle = "#E8404A";
    c.fillRect(380, 350, 190, 14);
    for (let i = 0; i < 9 + k && i < 12; i++) {
      const x = 392 + i * 14.5;
      c.fillStyle = "#2E5A9A";
      c.fillRect(x, 284, 6, 36);
      c.fillStyle = "#FFB030";
      c.beginPath();
      c.ellipse(x + 3, 276, 4, 8, 0, 0, PI * 2);
      c.fill();
    }
    ecrire(c, "Jo", 560, 450, 120, 40, "#1E3A6A", 700, MAIN);
  });
}
export const RATIO_PHOTO = 600 / 500;
/** La photo : le petit (doudoune orange, bonnet gris) sur son vélo rouge, l'oncle (pull vert) qui tient la selle, la rue bleue derrière. */
export function texPhoto(): THREE.CanvasTexture {
  return texture("ma-photo", 600, 500, (c) => {
    c.fillStyle = "#F8F6F0";
    c.fillRect(0, 0, 600, 500);
    const g = c.createLinearGradient(0, 30, 0, 410);
    g.addColorStop(0, "#9CC8EE");
    g.addColorStop(1, "#F2E2C0");
    c.fillStyle = g;
    c.fillRect(30, 30, 540, 380);
    // maisons
    const murs = ["#1F7A86", "#B5442E", "#D9A42A", "#8FD3B6"];
    murs.forEach((m, i) => {
      c.fillStyle = m;
      const x = 40 + i * 135;
      c.fillRect(x, 150, 110, 180);
      c.beginPath();
      c.moveTo(x - 6, 152);
      c.lineTo(x + 55, 70);
      c.lineTo(x + 116, 152);
      c.fill();
    });
    c.fillStyle = "#A89C90";
    c.fillRect(30, 330, 540, 80);
    // vélo rouge
    c.strokeStyle = "#1E1E22";
    c.lineWidth = 8;
    for (const x of [230, 340]) {
      c.beginPath();
      c.arc(x, 370, 32, 0, PI * 2);
      c.stroke();
    }
    c.strokeStyle = "#C8202E";
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(230, 370);
    c.lineTo(280, 320);
    c.lineTo(330, 320);
    c.lineTo(340, 370);
    c.moveTo(280, 320);
    c.lineTo(285, 370);
    c.stroke();
    // le petit
    c.fillStyle = "#F07A1E";
    rr(c, 262, 240, 56, 70, 12);
    c.fill();
    c.fillStyle = "#EDBE98";
    c.fillRect(268, 196, 44, 44);
    c.fillStyle = "#8A8E96";
    c.fillRect(264, 184, 52, 20);
    c.fillStyle = "#E6E8EC";
    c.beginPath();
    c.arc(290, 180, 9, 0, PI * 2);
    c.fill();
    c.fillStyle = "#2A1E1A";
    c.fillRect(278, 214, 6, 6);
    c.fillRect(296, 214, 6, 6);
    c.strokeStyle = "#2A1E1A";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(290, 226, 7, 0.1 * PI, 0.9 * PI);
    c.stroke();
    // l'oncle
    c.fillStyle = "#3E7A4A";
    rr(c, 150, 190, 72, 120, 14);
    c.fill();
    c.fillStyle = "#4A4436";
    c.fillRect(156, 306, 26, 80);
    c.fillRect(192, 306, 26, 80);
    c.fillStyle = "#E2AE88";
    c.fillRect(160, 136, 52, 54);
    c.fillStyle = "#3A2618";
    c.fillRect(156, 128, 60, 16);
    c.fillRect(160, 176, 52, 14);
    c.fillStyle = "#3E7A4A";
    c.save();
    c.translate(214, 230);
    c.rotate(-0.6);
    c.fillRect(0, -10, 70, 20);
    c.restore();
    ecrire(c, "Jo et le champion", 300, 455, 480, 40, "#3A3A40", 700, MAIN);
  });
}
