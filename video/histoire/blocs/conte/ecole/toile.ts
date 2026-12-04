/**
 * « École / Diapason » — textures dessinées au canevas (police Inter, aucune image externe) : écran du Diapason (nombres en diodes),
 * étiquettes de chiffres au-dessus des élèves, plaques d'étage, tableau des étages, enseigne de l'école, panneau « SOUS-SOL »,
 * « LES GRONDEMENTS », plaque « SONNERIE », initiales gravées dans la pierre, photo du père, ciel étoilé, anneau d'onde dorée, note de musique,
 * tableaux noirs, devise du directeur, bannière de l'Appel, drapeau. Tout est lisible : grande taille, fort contraste.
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
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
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
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const centre = (c: CanvasRenderingContext2D, taille: number, poids = 900) => {
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `${poids} ${taille}px ${POLICE}`;
};

// ------------------------------------------------------------------ Couleurs des étages (1 = bas, 9 = haut au soleil)
export const COUL_ETAGE = ["#3F4F73", "#3F7090", "#2F8F9F", "#35A68C", "#6FB86A", "#BCC74A", "#F2C43C", "#F7A23A", "#FFE08A"];
export const HZ_ETAGE = [180, 260, 340, 420, 500, 600, 700, 800, 900];

// ------------------------------------------------------------------ Étiquette de chiffre au-dessus d'un élève (pastille sombre, chiffre lumineux)
export function couleurChiffre(v: number): string {
  if (v <= 0) return "#FF6A5A";
  if (v >= 800) return "#FFE27A";
  if (v >= 650) return "#F7B84A";
  if (v >= 480) return "#7FE0C8";
  if (v >= 320) return "#7FC4F0";
  return "#B8C0C8";
}
export function texNombre(v: number): THREE.CanvasTexture {
  return texture(`nombre|${v}`, 320, 160, (c) => {
    const col = couleurChiffre(v);
    c.fillStyle = "rgba(10,16,24,0.9)";
    rr(c, 10, 10, 300, 140, 36);
    c.fill();
    c.strokeStyle = col;
    c.lineWidth = 10;
    rr(c, 14, 14, 292, 132, 32);
    c.stroke();
    c.fillStyle = col;
    centre(c, v > 99 ? 104 : 124);
    c.fillText(String(v), 160, 84);
  });
}

// ------------------------------------------------------------------ Écran du Diapason (diodes sur verre noir)
export function texCadran(texte: string, couleur: string, fond = "#05090C"): THREE.CanvasTexture {
  return texture(`cadran|${texte}|${couleur}|${fond}`, 640, 320, (c) => {
    c.fillStyle = "#2B2A26";
    rr(c, 0, 0, 640, 320, 28);
    c.fill();
    c.fillStyle = fond;
    rr(c, 18, 18, 604, 284, 18);
    c.fill();
    // trame de diodes
    c.fillStyle = "rgba(255,255,255,0.035)";
    for (let y = 24; y < 300; y += 8) c.fillRect(24, y, 592, 2);
    c.shadowColor = couleur;
    c.shadowBlur = 38;
    c.fillStyle = couleur;
    const n = texte.length;
    centre(c, n <= 1 ? 250 : n === 2 ? 220 : n === 3 ? 196 : n === 4 ? 160 : 118, 900);
    c.fillText(texte, 320, 166);
    c.shadowBlur = 0;
    c.fillStyle = "rgba(255,255,255,0.08)";
    c.beginPath();
    c.moveTo(18, 18);
    c.lineTo(300, 18);
    c.lineTo(120, 302);
    c.lineTo(18, 302);
    c.closePath();
    c.fill();
  });
}

// ------------------------------------------------------------------ Plaque d'étage (carrée)
export function texEtage(n: number): THREE.CanvasTexture {
  return texture(`etage|${n}`, 256, 256, (c) => {
    c.fillStyle = "#1B2430";
    rr(c, 0, 0, 256, 256, 30);
    c.fill();
    c.fillStyle = COUL_ETAGE[n - 1];
    rr(c, 14, 14, 228, 228, 22);
    c.fill();
    c.fillStyle = n >= 5 ? "#16202B" : "#F4F7FA";
    centre(c, 190);
    c.fillText(String(n), 128, 140);
  });
}

/** Tableau des étages : neuf lignes colorées (voix → étage), sous-sol grisé en bas. 3 : 2. */
export function texTableauEtages(): THREE.CanvasTexture {
  return texture("tableau-etages", 960, 640, (c) => {
    c.fillStyle = "#1B2430";
    rr(c, 0, 0, 960, 640, 30);
    c.fill();
    c.fillStyle = "#E7E1CC";
    centre(c, 40, 800);
    c.fillText("ÉTAGE   ·   VOIX", 480, 34);
    for (let i = 9; i >= 1; i--) {
      const y = 62 + (9 - i) * 52;
      c.fillStyle = COUL_ETAGE[i - 1];
      rr(c, 22, y, 916, 46, 10);
      c.fill();
      c.fillStyle = i >= 5 ? "#16202B" : "#F4F7FA";
      c.textAlign = "left";
      c.font = `900 38px ${POLICE}`;
      c.fillText(String(i), 44, y + 24);
      c.textAlign = "right";
      c.fillText(`${HZ_ETAGE[i - 1]} Hz`, 910, y + 24);
      // barre de hauteur de voix
      c.fillStyle = i >= 5 ? "rgba(22,32,43,0.55)" : "rgba(255,255,255,0.55)";
      c.fillRect(120, y + 18, 80 + i * 56, 10);
    }
    c.fillStyle = "#4A4D52";
    rr(c, 22, 62 + 9 * 52, 916, 46, 10);
    c.fill();
    c.fillStyle = "#9A9EA3";
    c.textAlign = "left";
    c.font = `900 34px ${POLICE}`;
    c.fillText("SOUS-SOL", 44, 62 + 9 * 52 + 24);
    c.textAlign = "right";
    c.fillText("0", 910, 62 + 9 * 52 + 24);
  });
}

/** Enseigne de l'école : néon bleu-vert sur plaque sombre. 4 : 1. */
export function texEnseigne(): THREE.CanvasTexture {
  return texture("enseigne", 1024, 256, (c) => {
    c.fillStyle = "#101A22";
    rr(c, 0, 0, 1024, 256, 26);
    c.fill();
    c.strokeStyle = "#7FE0D0";
    c.lineWidth = 8;
    rr(c, 14, 14, 996, 228, 18);
    c.stroke();
    c.shadowColor = "#7FE0D0";
    c.shadowBlur = 30;
    c.fillStyle = "#D8FFF6";
    centre(c, 150);
    c.fillText("ÉCOLE", 512, 134);
  });
}

/** Panneau « SOUS-SOL » au-dessus d'une porte basse. 3 : 1. */
export function texSousSol(): THREE.CanvasTexture {
  return texture("souterrain", 768, 256, (c) => {
    c.fillStyle = "#3C3F44";
    rr(c, 0, 0, 768, 256, 22);
    c.fill();
    c.fillStyle = "#E3CC5E";
    rr(c, 16, 16, 736, 224, 14);
    c.fill();
    c.fillStyle = "#1E2024";
    centre(c, 112);
    c.fillText("SOUS-SOL", 360, 112);
    c.beginPath();
    c.moveTo(640, 78);
    c.lineTo(716, 78);
    c.lineTo(678, 190);
    c.closePath();
    c.fill();
    c.fillStyle = "#1E2024";
    c.font = `800 48px ${POLICE}`;
    c.fillText("0", 360, 200);
  });
}

/** « LES GRONDEMENTS » : pochoir sur plaque de tôle. 4 : 1. */
export function texGrondements(): THREE.CanvasTexture {
  return texture("grondements", 1024, 256, (c) => {
    c.fillStyle = "#6A6E58";
    rr(c, 0, 0, 1024, 256, 20);
    c.fill();
    for (let i = 0; i < 120; i++) {
      c.fillStyle = `rgba(${60 + alea(i) * 50},${44 + alea(i + 1) * 30},${26},0.16)`;
      c.fillRect(alea(i + 3) * 1024, alea(i + 5) * 256, 20 + alea(i + 7) * 90, 4 + alea(i + 9) * 18);
    }
    c.fillStyle = "#1D1F1A";
    centre(c, 112);
    c.fillText("LES GRONDEMENTS", 512, 128);
    c.fillStyle = "#2A2C26";
    for (const [x, y] of [[26, 26], [998, 26], [26, 230], [998, 230]] as Array<[number, number]>) {
      c.beginPath();
      c.arc(x, y, 9, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Plaque « SONNERIE » : lettres de laiton ternies sur bois sombre, clouée de travers. 3 : 1. */
export function texSonnerie(): THREE.CanvasTexture {
  return texture("sonnerie", 960, 320, (c) => {
    c.fillStyle = "#3B2A1E";
    rr(c, 0, 0, 960, 320, 18);
    c.fill();
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = `rgba(20,12,8,${0.25 + alea(i) * 0.3})`;
      c.lineWidth = 2 + alea(i + 1) * 3;
      c.beginPath();
      c.moveTo(0, alea(i + 2) * 320);
      c.lineTo(960, alea(i + 2) * 320 + (alea(i + 3) - 0.5) * 18);
      c.stroke();
    }
    c.strokeStyle = "#B88C3E";
    c.lineWidth = 8;
    rr(c, 16, 16, 928, 288, 12);
    c.stroke();
    c.shadowColor = "rgba(0,0,0,0.6)";
    c.shadowBlur = 10;
    c.fillStyle = "#E1B861";
    centre(c, 190);
    c.fillText("SONNERIE", 480, 170);
    c.shadowBlur = 0;
    c.fillStyle = "#1A120C";
    for (const [x, y] of [[40, 40], [920, 40], [40, 280], [920, 280]] as Array<[number, number]>) {
      c.beginPath();
      c.arc(x, y, 11, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Initiales gravées dans la pierre : « J.M. » et une petite cloche, creux sombres à liseré clair. 2 : 1. */
export function texInitiales(): THREE.CanvasTexture {
  return texture("initiales", 1024, 512, (c) => {
    c.fillStyle = "#8D8576";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 300; i++) {
      c.fillStyle = `rgba(${70 + alea(i) * 70},${66 + alea(i + 1) * 60},${56 + alea(i + 2) * 50},0.14)`;
      c.fillRect(alea(i + 5) * 1024, alea(i + 9) * 512, 8 + alea(i + 3) * 60, 6 + alea(i + 4) * 24);
    }
    // joints de pierre
    c.strokeStyle = "rgba(40,36,30,0.55)";
    c.lineWidth = 6;
    for (const y of [0, 170, 340, 512]) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(1024, y);
      c.stroke();
    }
    for (const [x, a, b] of [[300, 0, 170], [720, 0, 170], [140, 170, 340], [560, 170, 340], [920, 170, 340], [380, 340, 512], [800, 340, 512]] as Array<[number, number, number]>) {
      c.beginPath();
      c.moveTo(x, a);
      c.lineTo(x, b);
      c.stroke();
    }
    // gravure : ombre en creux + liseré
    const grave = (f: () => void) => {
      c.save();
      c.translate(3, 3);
      c.fillStyle = "rgba(255,246,220,0.55)";
      c.strokeStyle = "rgba(255,246,220,0.55)";
      f();
      c.restore();
      c.fillStyle = "#2A241C";
      c.strokeStyle = "#2A241C";
      f();
    };
    grave(() => {
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = `900 250px ${POLICE}`;
      c.fillText("J.M.", 512, 190);
      // petite cloche gravée
      c.lineWidth = 14;
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(452, 420);
      c.quadraticCurveTo(452, 330, 512, 326);
      c.quadraticCurveTo(572, 330, 572, 420);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(512, 436, 11, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.moveTo(512, 326);
      c.lineTo(512, 300);
      c.stroke();
    });
  });
}

/** Photo encadrée du père : sépia, grand homme à la barbe courte, souriant, son fils sur les épaules. 4 : 5. */
export function texPhotoPere(): THREE.CanvasTexture {
  return texture("photo-pere", 640, 800, (c) => {
    c.fillStyle = "#5A3E26";
    rr(c, 0, 0, 640, 800, 22);
    c.fill();
    c.fillStyle = "#F0E2C0";
    c.fillRect(36, 36, 568, 728);
    const g = c.createLinearGradient(0, 60, 0, 740);
    g.addColorStop(0, "#C9A976");
    g.addColorStop(1, "#8D6A3C");
    c.fillStyle = g;
    c.fillRect(60, 60, 520, 680);
    // le père : épaules larges, tête carrée, barbe, sourire
    c.fillStyle = "#4A3524";
    rr(c, 130, 470, 380, 270, 30);
    c.fill();
    c.fillStyle = "#E2B58A";
    rr(c, 232, 300, 176, 190, 24);
    c.fill();
    c.fillStyle = "#3A2A1C";
    rr(c, 226, 276, 188, 58, 20);
    c.fill();
    rr(c, 236, 418, 168, 80, 28);
    c.fill();
    c.fillStyle = "#E2B58A";
    rr(c, 276, 408, 88, 34, 12);
    c.fill();
    c.fillStyle = "#17120E";
    for (const x of [276, 366]) {
      rr(c, x - 10, 360, 20, 30, 7);
      c.fill();
    }
    c.fillStyle = "#F7EFE0";
    rr(c, 292, 420, 56, 18, 8);
    c.fill();
    // l'enfant sur les épaules
    c.fillStyle = "#6E8499";
    rr(c, 262, 214, 116, 96, 18);
    c.fill();
    c.fillStyle = "#E8C29C";
    rr(c, 270, 120, 100, 100, 16);
    c.fill();
    c.fillStyle = "#8A6A48";
    rr(c, 264, 100, 112, 42, 14);
    c.fill();
    c.fillStyle = "#17120E";
    for (const x of [300, 340]) c.fillRect(x - 5, 166, 10, 18);
    c.strokeStyle = "#17120E";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(320, 184, 20, 0.2 * Math.PI, 0.8 * Math.PI);
    c.stroke();
    // grain
    for (let i = 0; i < 400; i++) {
      c.fillStyle = `rgba(60,40,20,${alea(i) * 0.08})`;
      c.fillRect(60 + alea(i + 1) * 520, 60 + alea(i + 2) * 680, 3 + alea(i + 3) * 12, 2);
    }
  });
}

/** Ciel étoilé (peinture murale / ciel de lit) : bleu nuit, étoiles dorées, croissant de lune, silhouette lointaine de la vieille tour. 1 : 1. */
export function texCielEtoile(): THREE.CanvasTexture {
  return texture("ciel-etoile", 768, 768, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 768);
    g.addColorStop(0, "#0C1230");
    g.addColorStop(1, "#27315F");
    c.fillStyle = g;
    c.fillRect(0, 0, 768, 768);
    for (let i = 0; i < 130; i++) {
      const x = alea(i * 3) * 768;
      const y = alea(i * 5 + 1) * 700;
      const r = 1.6 + alea(i * 7 + 2) * 3.4;
      c.fillStyle = i % 4 === 0 ? "#FFE9A8" : "#E6ECFF";
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      if (r > 3.6) {
        c.fillStyle = "rgba(255,233,168,0.25)";
        c.beginPath();
        c.arc(x, y, r * 3, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.fillStyle = "#F4E7B8";
    c.beginPath();
    c.arc(590, 160, 62, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#1A2147";
    c.beginPath();
    c.arc(618, 140, 58, 0, Math.PI * 2);
    c.fill();
    // toits et vieille tour au loin
    c.fillStyle = "#0A0E22";
    c.fillRect(0, 690, 768, 78);
    for (let i = 0; i < 12; i++) c.fillRect(i * 66 + alea(i) * 20, 650 + alea(i + 2) * 30, 52, 70);
    c.fillRect(120, 540, 70, 170);
    c.beginPath();
    c.moveTo(112, 540);
    c.lineTo(155, 480);
    c.lineTo(198, 540);
    c.closePath();
    c.fill();
    c.fillStyle = "#F4D978";
    c.fillRect(144, 572, 22, 30);
  });
}

/** Anneau d'onde dorée (transparent) : cercle lumineux à bord adouci. Carré. */
export function texAnneau(): THREE.CanvasTexture {
  return texture("anneau", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 60, 128, 128, 126);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.62, "rgba(255,255,255,0.06)");
    g.addColorStop(0.82, "rgba(255,255,255,0.95)");
    g.addColorStop(0.92, "rgba(255,255,255,0.4)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}

/** Note de musique dorée (croche) : tête ovale, hampe, crochet. Carré, fond transparent. */
export function texNote(double = false): THREE.CanvasTexture {
  return texture(`note|${double ? 2 : 1}`, 256, 256, (c) => {
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 16;
    c.lineCap = "round";
    const tete = (x: number, y: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(-0.4);
      c.beginPath();
      c.ellipse(0, 0, 44, 30, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    };
    if (!double) {
      tete(98, 188);
      c.beginPath();
      c.moveTo(136, 178);
      c.lineTo(136, 40);
      c.stroke();
      c.beginPath();
      c.moveTo(136, 40);
      c.quadraticCurveTo(176, 60, 196, 110);
      c.stroke();
    } else {
      tete(70, 196);
      tete(178, 172);
      c.beginPath();
      c.moveTo(108, 188);
      c.lineTo(108, 60);
      c.lineTo(216, 38);
      c.lineTo(216, 164);
      c.stroke();
      c.lineWidth = 26;
      c.beginPath();
      c.moveTo(108, 70);
      c.lineTo(216, 48);
      c.stroke();
    }
  });
}

/** Tableau noir : craie (texte barré à la peau d'éponge, portées). 8 : 5. `propre` : tableau lavé avec une portée et une note. */
export function texTableau(variante: number, propre = false): THREE.CanvasTexture {
  return texture(`tableau|${variante}|${propre ? 1 : 0}`, 800, 500, (c) => {
    c.fillStyle = "#1F2E2B";
    c.fillRect(0, 0, 800, 500);
    c.fillStyle = "#6B4A2A";
    c.fillRect(0, 0, 800, 14);
    c.fillRect(0, 486, 800, 14);
    c.fillRect(0, 0, 14, 500);
    c.fillRect(786, 0, 14, 500);
    c.fillStyle = "rgba(210,225,220,0.12)";
    for (let i = 0; i < 40; i++) c.fillRect(alea(i + variante * 9) * 760, 20 + alea(i + 3 + variante) * 440, 80 + alea(i + 1) * 260, 18 + alea(i + 7) * 40);
    c.strokeStyle = "rgba(235,240,236,0.9)";
    c.fillStyle = "rgba(235,240,236,0.9)";
    c.lineWidth = 3;
    if (propre) {
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.moveTo(60, 190 + i * 22);
        c.lineTo(740, 190 + i * 22);
        c.stroke();
      }
      c.fillStyle = "#FFD870";
      c.beginPath();
      c.ellipse(300, 258, 24, 17, -0.4, 0, Math.PI * 2);
      c.fill();
      c.fillRect(320, 150, 5, 108);
      return;
    }
    c.lineCap = "round";
    for (let l = 0; l < 7; l++) {
      c.beginPath();
      let x = 50;
      const y = 60 + l * 58;
      c.moveTo(x, y);
      while (x < 50 + 300 + alea(l + variante * 3) * 380) {
        x += 14 + alea(x + l) * 22;
        c.lineTo(x, y + (alea(x * 2 + l) - 0.5) * 26);
      }
      c.stroke();
    }
    c.font = `800 62px ${POLICE}`;
    c.textAlign = "left";
    c.fillText(["DO RÉ MI", "880 Hz ↑", "AIGU = BIEN", "SOL FA"][variante % 4], 60, 440);
  });
}

/** Devise du directeur : plaque de bois et laiton. 8 : 5. */
export function texDevise(): THREE.CanvasTexture {
  return texture("devise", 960, 600, (c) => {
    c.fillStyle = "#3A261A";
    rr(c, 0, 0, 960, 600, 26);
    c.fill();
    c.fillStyle = "#C79C47";
    rr(c, 24, 24, 912, 552, 18);
    c.fill();
    c.fillStyle = "#2A1A10";
    rr(c, 44, 44, 872, 512, 12);
    c.fill();
    c.fillStyle = "#F2DDA0";
    centre(c, 108);
    c.fillText("UNE VOIX", 480, 130);
    c.fillText("QU'ON N'ENTEND", 480, 262);
    c.fillText("PAS NE VAUT", 480, 394);
    c.fillStyle = "#FF8A6A";
    c.fillText("RIEN", 480, 506);
  });
}

/** Bannière de l'Appel solennel. 6 : 1. */
export function texBanniere(): THREE.CanvasTexture {
  return texture("banniere", 1536, 256, (c) => {
    c.fillStyle = "#16263A";
    c.fillRect(0, 0, 1536, 256);
    c.fillStyle = "#D8B04A";
    c.fillRect(0, 0, 1536, 14);
    c.fillRect(0, 242, 1536, 14);
    c.fillStyle = "#F6E7B0";
    centre(c, 130);
    c.fillText("APPEL SOLENNEL", 768, 134);
  });
}

/** Drapeau de l'école : fond bleu-vert, diapason doré. 3 : 2. */
export function texDrapeau(): THREE.CanvasTexture {
  return texture("drapeau", 384, 256, (c) => {
    c.fillStyle = "#1F6F78";
    c.fillRect(0, 0, 384, 256);
    c.strokeStyle = "#E9C25A";
    c.lineWidth = 22;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(130, 40);
    c.lineTo(130, 150);
    c.quadraticCurveTo(192, 200, 254, 150);
    c.lineTo(254, 40);
    c.moveTo(192, 190);
    c.lineTo(192, 236);
    c.stroke();
  });
}

/** Cadran d'horloge arrêté sur la vieille tour (laiton, aiguilles noires). Carré. */
export function texHorloge(): THREE.CanvasTexture {
  return texture("horloge", 256, 256, (c) => {
    c.fillStyle = "#6E6552";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#D9CDAE";
    c.beginPath();
    c.arc(128, 128, 112, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#2A2418";
    c.lineWidth = 12;
    c.beginPath();
    c.arc(128, 128, 112, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 8;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      c.beginPath();
      c.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92);
      c.lineTo(128 + Math.sin(a) * 106, 128 - Math.cos(a) * 106);
      c.stroke();
    }
    c.lineWidth = 12;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 + Math.sin(-0.6) * 70, 128 - Math.cos(-0.6) * 70);
    c.moveTo(128, 128);
    c.lineTo(128 + Math.sin(0.7) * 92, 128 - Math.cos(0.7) * 92);
    c.stroke();
  });
}

/** Fenêtre de classe : ciel clair et nuages (sert de décor lumineux). */
export function texCielJour(): THREE.CanvasTexture {
  return texture("ciel-jour", 512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#9CCBEA");
    g.addColorStop(1, "#F6F1DC");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 9; i++) {
      const x = alea(i * 3) * 512;
      const y = 80 + alea(i * 5) * 340;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.ellipse(x + k * 34, y + (k % 2) * 8, 52 + alea(i + k) * 30, 20 + alea(i + k + 1) * 10, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
}
