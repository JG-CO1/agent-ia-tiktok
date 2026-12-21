/**
 * « La voix du télésiège n°9 » (telesiege) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) :
 * le grand « 9 » jaune sur bleu de la gare, les numéros des pylônes, l'autocollant « INTERDIT DE RÉPONDRE », le panneau « DERNIÈRE
 * MONTÉE », l'avis « DISPARU » (silhouette, aucune photo réaliste), l'étiquette rouge « EN LIGNE » du micro, la photo de Léo enfant
 * (dessin), la grille du haut-parleur, les ondes du son, la brume, la fenêtre éclairée, les ciels (couchant, souvenir, rose, brume,
 * cabane, nuit étoilée), le soleil et la lune, et les visages expressifs (monde « projection »).
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, texVisage, type Face } from "../projection/toile";
import { texHaloBlanc, texHaloOr, texHaloRouge, texRayon } from "../piscine/toile";

export { F, texVisage, texture, texHaloBlanc, texHaloOr, texHaloRouge, texRayon, type Face };
type Ctx = CanvasRenderingContext2D;
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = "900"): number {
  let t = max;
  c.font = `${poids} ${t}px ${POLICE}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${POLICE}`;
  }
  return t;
}
function centre(c: Ctx, texte: string, x: number, y: number, largeur: number, max: number, couleur: string, poids = "900") {
  ajuste(c, texte, largeur, max, poids);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = couleur;
  c.fillText(texte, x, y);
}
function arrondi(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// ================================================================== Le « 9 »
/** Le grand « 9 » peint, jaune sur bleu (carré). `petit` : version pour le dossier des sièges et la barre. */
export function texNeuf(petit = false): THREE.CanvasTexture {
  return texture(`ts-neuf-${petit ? 1 : 0}`, 256, 256, (c) => {
    c.fillStyle = "#1C4FA8";
    arrondi(c, 4, 4, 248, 248, petit ? 40 : 26);
    c.fill();
    c.strokeStyle = "#F4C81E";
    c.lineWidth = petit ? 14 : 10;
    arrondi(c, 16, 16, 224, 224, petit ? 30 : 18);
    c.stroke();
    centre(c, "9", 128, 138, 200, 220, "#F8D020");
  });
}
/** Numéro de pylône (blanc sur bleu). */
export function texNum(n: number): THREE.CanvasTexture {
  return texture(`ts-num-${n}`, 128, 128, (c) => {
    c.fillStyle = "#1C4FA8";
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 6;
    c.strokeRect(6, 6, 116, 116);
    centre(c, String(n), 64, 68, 96, 96, "#FFFFFF");
  });
}

// ================================================================== L'autocollant, les panneaux
/** « INTERDIT DE RÉPONDRE » : autocollant blanc bordé de rouge, bulle de parole barrée (rapport 2). */
export const RATIO_INTERDIT = 2;
export function texInterdit(): THREE.CanvasTexture {
  return texture("ts-interdit", 512, 256, (c) => {
    c.fillStyle = "#FFFFFF";
    arrondi(c, 4, 4, 504, 248, 30);
    c.fill();
    c.strokeStyle = "#D8161C";
    c.lineWidth = 16;
    arrondi(c, 14, 14, 484, 228, 22);
    c.stroke();
    // bulle barrée
    c.save();
    c.translate(96, 128);
    c.fillStyle = "#2A2A2E";
    c.beginPath();
    c.ellipse(0, -8, 54, 40, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(-22, 22);
    c.lineTo(-38, 52);
    c.lineTo(4, 28);
    c.fill();
    c.strokeStyle = "#D8161C";
    c.lineWidth = 13;
    c.beginPath();
    c.arc(0, 0, 70, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(-50, -50);
    c.lineTo(50, 50);
    c.stroke();
    c.restore();
    centre(c, "INTERDIT", 338, 92, 280, 86, "#D8161C");
    centre(c, "DE RÉPONDRE", 338, 172, 290, 64, "#1E1E22");
  });
}
/** Panneau « DERNIÈRE MONTÉE » (rapport 1,6) : bandeau orange et noir, et la fermeture du 9. */
export const RATIO_DM = 1.6;
export function texDerniere(): THREE.CanvasTexture {
  return texture("ts-derniere", 640, 400, (c) => {
    c.fillStyle = "#1E1E22";
    c.fillRect(0, 0, 640, 400);
    // hachures orange et noir en haut et en bas
    for (let i = -4; i < 30; i++) {
      c.fillStyle = "#F08A1A";
      c.beginPath();
      c.moveTo(i * 44, 0);
      c.lineTo(i * 44 + 22, 0);
      c.lineTo(i * 44 + 22 - 40, 40);
      c.lineTo(i * 44 - 40, 40);
      c.fill();
      c.beginPath();
      c.moveTo(i * 44, 360);
      c.lineTo(i * 44 + 22, 360);
      c.lineTo(i * 44 + 22 - 40, 400);
      c.lineTo(i * 44 - 40, 400);
      c.fill();
    }
    centre(c, "DERNIÈRE", 320, 128, 540, 120, "#FFFFFF");
    centre(c, "MONTÉE", 320, 232, 540, 120, "#F8B020");
    centre(c, "TÉLÉSIÈGE N°9 — FERMETURE CE SOIR", 320, 318, 540, 34, "#E8E8E8", "700");
  });
}
/** L'avis « DISPARU » (rapport 0,75) : papier jauni, silhouette dessinée (pas de photo), le conducteur du 9. */
export const RATIO_AVIS = 0.75;
export function texDisparu(): THREE.CanvasTexture {
  return texture("ts-disparu", 384, 512, (c) => {
    c.fillStyle = "#EDE4CC";
    c.fillRect(0, 0, 384, 512);
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgba(120,96,60,${0.04 + 0.05 * alea(i)})`;
      c.fillRect(alea(i * 3) * 384, alea(i * 7) * 512, 30 + 60 * alea(i * 5), 4 + 10 * alea(i * 9));
    }
    centre(c, "DISPARU", 192, 62, 330, 86, "#B8161C");
    // silhouette (buste, bonnet)
    c.fillStyle = "#3A3A40";
    c.beginPath();
    c.arc(192, 196, 58, 0, Math.PI * 2);
    c.fill();
    c.fillRect(140, 128, 104, 30);
    c.beginPath();
    c.moveTo(96, 360);
    c.quadraticCurveTo(110, 262, 192, 258);
    c.quadraticCurveTo(274, 262, 288, 360);
    c.fill();
    c.fillStyle = "#EDE4CC";
    centre(c, "?", 192, 200, 60, 80, "#EDE4CC");
    centre(c, "CONDUCTEUR DU TÉLÉSIÈGE N°9", 192, 404, 330, 30, "#2A2A2E", "800");
    centre(c, "VU LA DERNIÈRE FOIS LÀ-HAUT", 192, 446, 320, 26, "#2A2A2E", "600");
    // ruban adhésif
    c.fillStyle = "rgba(240,236,210,0.7)";
    c.fillRect(150, -6, 84, 30);
  });
}
/** Étiquette rouge « EN LIGNE » du micro (rapport 3). */
export function texEnLigne(allume: boolean): THREE.CanvasTexture {
  return texture(`ts-enligne-${allume ? 1 : 0}`, 384, 128, (c) => {
    c.fillStyle = allume ? "#FF2A1E" : "#4A1410";
    arrondi(c, 4, 4, 376, 120, 24);
    c.fill();
    centre(c, "EN LIGNE", 192, 66, 320, 78, allume ? "#FFF2E8" : "#8A4A40");
  });
}
/** La photo de Léo enfant (dessin, rapport 0,8) : bonnet rouge à pompon, grand sourire, la gare du 9 derrière. */
export function texPhoto(): THREE.CanvasTexture {
  return texture("ts-photo", 256, 320, (c) => {
    c.fillStyle = "#F6F2E8";
    c.fillRect(0, 0, 256, 320);
    const g = c.createLinearGradient(0, 18, 0, 250);
    g.addColorStop(0, "#7AB4E8");
    g.addColorStop(0.7, "#D8ECF8");
    g.addColorStop(1, "#FFFFFF");
    c.fillStyle = g;
    c.fillRect(18, 18, 220, 232);
    // montagne
    c.fillStyle = "#EEF4FA";
    c.beginPath();
    c.moveTo(18, 190);
    c.lineTo(110, 70);
    c.lineTo(160, 130);
    c.lineTo(238, 60);
    c.lineTo(238, 250);
    c.lineTo(18, 250);
    c.fill();
    // l'enfant : doudoune bleue, visage, bonnet rouge
    c.fillStyle = "#3A8AF0";
    c.fillRect(84, 186, 88, 64);
    c.fillStyle = "#F2C8A4";
    c.fillRect(94, 118, 68, 70);
    c.fillStyle = "#D82A2A";
    c.fillRect(88, 100, 80, 30);
    c.beginPath();
    c.arc(128, 94, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#2A1A14";
    c.fillRect(110, 146, 10, 12);
    c.fillRect(136, 146, 10, 12);
    c.strokeStyle = "#8A2A24";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(128, 166, 14, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
    // légende manuscrite
    c.fillStyle = "#3A3A60";
    c.font = `italic 600 ${ajuste(c, "mon champion", 200, 30, "600")}px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("mon champion", 128, 290);
  });
}
/** Grille du haut-parleur (gris, trous). */
export function texGrille(): THREE.CanvasTexture {
  return texture("ts-grille", 128, 128, (c) => {
    c.fillStyle = "#8A9096";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#2A2E32";
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.beginPath();
      c.arc(12 + x * 15, 12 + y * 15, 4.5, 0, Math.PI * 2);
      c.fill();
    }
  });
}
/** Onde sonore : anneau clair (additif). */
export function texOnde(): THREE.CanvasTexture {
  return texture("ts-onde", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,236,190,0)");
    g.addColorStop(0.66, "rgba(255,236,190,0)");
    g.addColorStop(0.8, "rgba(255,226,170,0.85)");
    g.addColorStop(0.85, "rgba(255,255,245,1)");
    g.addColorStop(0.9, "rgba(255,210,150,0.6)");
    g.addColorStop(1, "rgba(255,200,140,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Banc de brume (alpha doux). */
export function texBrume(): THREE.CanvasTexture {
  return texture("ts-brume", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 9; i++) {
      const x = 128 + (alea(i * 3) - 0.5) * 90;
      const y = 128 + (alea(i * 5) - 0.5) * 50;
      const r = 50 + 50 * alea(i * 7);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.32)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    }
  });
}
/** Fenêtre éclairée (chaude, croisillon). */
export function texFenetre(): THREE.CanvasTexture {
  return texture("ts-fenetre", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 70, 4, 64, 70, 80);
    g.addColorStop(0, "#FFE8B0");
    g.addColorStop(1, "#E89A40");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#4A2E18";
    c.fillRect(58, 0, 12, 128);
    c.fillRect(0, 58, 128, 12);
    c.lineWidth = 10;
    c.strokeStyle = "#4A2E18";
    c.strokeRect(0, 0, 128, 128);
  });
}

// ================================================================== Ciels, soleil, lune
export type Ciel = "couchant" | "souvenir" | "rose" | "brume" | "cabane" | "nuit";
const CIELS: Record<Ciel, Array<[number, string]>> = {
  couchant: [[0, "#2A3A78"], [0.24, "#8A5A8A"], [0.38, "#F07A4A"], [0.47, "#FFB45A"], [0.5, "#FFD890"], [0.52, "#C88A6A"], [1, "#5A4A58"]],
  souvenir: [[0, "#5A6878"], [0.3, "#8A98A8"], [0.46, "#B8C4CE"], [0.5, "#C8D2DA"], [0.52, "#9AA6B0"], [1, "#6A7480"]],
  rose: [[0, "#4A6AB0"], [0.28, "#9A8AC0"], [0.42, "#F0A8B8"], [0.49, "#FFD0C0"], [0.52, "#D8B0B8"], [1, "#7A6A80"]],
  brume: [[0, "#2A3854"], [0.3, "#4A5A78"], [0.45, "#7A88A0"], [0.5, "#8C98AE"], [0.52, "#7A869C"], [1, "#4A5468"]],
  cabane: [[0, "#0A1022"], [0.3, "#16223E"], [0.45, "#2A3A5A"], [0.5, "#34445E"], [0.52, "#283650"], [1, "#101828"]],
  nuit: [[0, "#02040E"], [0.3, "#08122E"], [0.44, "#122452"], [0.5, "#1E3464"], [0.52, "#0C1834"], [1, "#04081A"]],
};
export function texCiel(q: Ciel): THREE.CanvasTexture {
  return texture(`ts-ciel-${q}`, 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [k, col] of CIELS[q]) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    if (q === "nuit" || q === "cabane") {
      for (let i = 0; i < (q === "nuit" ? 900 : 200); i++) {
        c.fillStyle = `rgba(255,255,255,${(q === "nuit" ? 0.35 : 0.15) + 0.6 * alea(i * 11)})`;
        const s = alea(i * 13) > 0.94 ? 2.6 : 1.3;
        c.fillRect(alea(i * 3) * 1024, alea(i * 7 + 1) * 250, s, s);
      }
    }
    const nb = q === "brume" || q === "souvenir" ? 26 : q === "nuit" ? 4 : 14;
    for (let i = 0; i < nb; i++) {
      const x = alea(i * 17) * 1024;
      const y = 70 + alea(i * 19) * 170;
      const gg = c.createRadialGradient(x, y, 0, x, y, 120);
      const col = { couchant: "255,170,130", souvenir: "200,208,216", rose: "255,210,220", brume: "150,162,186", cabane: "40,52,80", nuit: "40,55,90" }[q];
      gg.addColorStop(0, `rgba(${col},0.42)`);
      gg.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gg;
      c.save();
      c.translate(x, y);
      c.scale(3.2, 0.4);
      c.translate(-x, -y);
      c.fillRect(x - 120, y - 120, 240, 240);
      c.restore();
    }
  });
}
/** Le soleil couchant (disque, halo large). */
export function texSoleil(): THREE.CanvasTexture {
  return texture("ts-soleil", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,250,225,1)");
    g.addColorStop(0.2, "rgba(255,236,170,1)");
    g.addColorStop(0.24, "rgba(255,190,110,0.7)");
    g.addColorStop(0.5, "rgba(255,140,70,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
export function texLune(): THREE.CanvasTexture {
  return texture("ts-lune", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,250,1)");
    g.addColorStop(0.34, "rgba(240,246,255,1)");
    g.addColorStop(0.4, "rgba(190,210,255,0.45)");
    g.addColorStop(0.7, "rgba(110,140,230,0.1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
void texHaloOr;
