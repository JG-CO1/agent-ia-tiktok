/**
 * « Règle n°3 : la statue de la place » — textures dessinées au canevas (aucune image externe, aucune IA) : pierre de la statue (gris vert-de-gris, mousse,
 * fissures, poussière), plaque de visage (yeux sculptés, sourcils, lèvres à six degrés d'ouverture, version « vivante » dorée), panneau de la règle,
 * parchemin et registre de la mairie, cadran d'horloge, enseigne du café, ciels (crépuscule lavande, nuit, souvenir doré, aube).
 * Tout est lisible sur un téléphone : grande taille, fort contraste.
 */
import * as THREE from "three";

const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();

function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void, repete = false): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repete) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
    }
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

// ------------------------------------------------------------------ Pierre de la statue
/** Pierre vert-de-gris : fond à grain, taches plus claires (poussière), mousse en bas, fissures fines. Se répète. */
export function texPierre(): THREE.CanvasTexture {
  return texture("pierre", 512, 512, (c) => {
    c.fillStyle = "#93A89F";
    c.fillRect(0, 0, 512, 512);
    // grandes plages douces
    for (let i = 0; i < 90; i++) {
      const x = alea(i) * 512;
      const y = alea(i + 200) * 512;
      const r = 30 + alea(i + 400) * 90;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      const claire = alea(i + 600) > 0.5;
      g.addColorStop(0, claire ? "rgba(190,205,196,0.30)" : "rgba(70,92,84,0.28)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // grain
    for (let i = 0; i < 5200; i++) {
      const x = alea(i * 3 + 7) * 512;
      const y = alea(i * 5 + 11) * 512;
      const s = 1 + alea(i + 9) * 2.4;
      c.fillStyle = alea(i * 13) > 0.5 ? "rgba(214,226,218,0.22)" : "rgba(52,70,64,0.26)";
      c.fillRect(x, y, s, s);
    }
    // mousse (taches vert tendre, plus denses vers le bas de la texture)
    for (let i = 0; i < 70; i++) {
      const y = 200 + alea(i + 31) * 312;
      const x = alea(i + 77) * 512;
      const r = 8 + alea(i + 51) * 26;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(104,138,72,0.62)");
      g.addColorStop(0.6, "rgba(120,150,84,0.28)");
      g.addColorStop(1, "rgba(120,150,84,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // fissures
    c.strokeStyle = "rgba(38,52,48,0.62)";
    c.lineWidth = 1.6;
    for (let k = 0; k < 11; k++) {
      let x = alea(k * 9 + 1) * 512;
      let y = alea(k * 9 + 2) * 512;
      c.beginPath();
      c.moveTo(x, y);
      const n = 6 + Math.floor(alea(k * 9 + 3) * 8);
      for (let j = 0; j < n; j++) {
        x += (alea(k * 31 + j) - 0.5) * 34;
        y += 8 + alea(k * 17 + j) * 22;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  }, true);
}

// ------------------------------------------------------------------ Visage de la statue (plaque posée sur le crâne)
/** `ouv` : 0 = lèvres closes … 5 = bouche grande ouverte ; `or` : version « vivante » (iris et bouche dorés). Texture à fond transparent. */
export function texVisage(ouv: number, or: boolean): THREE.CanvasTexture {
  return texture(`visage-${ouv}-${or ? 1 : 0}`, 512, 640, (c) => {
    const W = 512;
    const H = 640;
    c.clearRect(0, 0, W, H);
    const encre = "rgba(40,56,52,0.88)";
    const encreDouce = "rgba(52,70,64,0.5)";
    // joues et arcades : ombres douces
    const doux = (x: number, y: number, rx: number, ry: number, col: string) => {
      c.save();
      c.translate(x, y);
      c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, 1, 0, Math.PI * 2);
      c.fill();
      c.restore();
    };
    doux(150, 255, 70, 34, "rgba(40,60,56,0.34)"); // orbites
    doux(362, 255, 70, 34, "rgba(40,60,56,0.34)");
    doux(112, 380, 62, 70, "rgba(70,96,86,0.22)"); // joues
    doux(400, 380, 62, 70, "rgba(70,96,86,0.22)");
    doux(256, 330, 34, 80, "rgba(205,222,214,0.22)"); // arête du nez (clair)
    // sourcils : arcs doux
    c.lineCap = "round";
    c.strokeStyle = "rgba(48,66,60,0.7)";
    for (const s of [-1, 1]) {
      c.lineWidth = 15;
      c.beginPath();
      c.moveTo(256 + s * 38, 214);
      c.quadraticCurveTo(256 + s * 106, 168, 256 + s * 178, 204);
      c.stroke();
    }
    // yeux : paupière supérieure lourde, globe clair, iris, cil
    for (const s of [-1, 1]) {
      const cx = 256 + s * 106;
      const cy = 262;
      // globe
      c.fillStyle = or ? "rgba(255,236,170,0.82)" : "rgba(206,220,212,0.7)";
      c.beginPath();
      c.moveTo(cx - 54, cy + 4);
      c.quadraticCurveTo(cx, cy - 40, cx + 54, cy + 4);
      c.quadraticCurveTo(cx, cy + 34, cx - 54, cy + 4);
      c.fill();
      // iris + pupille (regard doux vers le bas)
      c.fillStyle = or ? "rgba(255,190,70,0.95)" : "rgba(88,108,100,0.82)";
      c.beginPath();
      c.arc(cx, cy + 6, 21, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = or ? "rgba(120,70,10,0.9)" : "rgba(34,46,42,0.88)";
      c.beginPath();
      c.arc(cx, cy + 8, 9, 0, Math.PI * 2);
      c.fill();
      // paupière tombante (couvre le haut de l'iris)
      c.fillStyle = "rgba(124,146,136,0.97)";
      c.beginPath();
      c.moveTo(cx - 58, cy + 4);
      c.quadraticCurveTo(cx, cy - 46, cx + 58, cy + 4);
      c.lineTo(cx + 58, cy - 12);
      c.quadraticCurveTo(cx, cy - 70, cx - 58, cy - 12);
      c.closePath();
      c.fill();
      c.strokeStyle = encre;
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(cx - 56, cy + 4);
      c.quadraticCurveTo(cx, cy - 42, cx + 56, cy + 4);
      c.stroke();
      c.lineWidth = 4;
      c.strokeStyle = encreDouce;
      c.beginPath();
      c.moveTo(cx - 48, cy + 12);
      c.quadraticCurveTo(cx, cy + 36, cx + 48, cy + 12);
      c.stroke();
      c.beginPath();
      c.moveTo(cx - 52, cy - 22);
      c.quadraticCurveTo(cx, cy - 66, cx + 52, cy - 22);
      c.stroke();
    }
    // nez : ailes et narines (le relief est en 3D)
    c.strokeStyle = encreDouce;
    c.lineWidth = 6;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(256 + s * 22, 418);
      c.quadraticCurveTo(256 + s * 46, 440, 256 + s * 34, 458);
      c.stroke();
    }
    c.fillStyle = "rgba(30,44,40,0.55)";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(256 + s * 18, 456, 11, 6, s * 0.3, 0, Math.PI * 2);
      c.fill();
    }
    // bouche
    const my = 520;
    const mw = 78;
    const k = ouv / 5;
    const ouverture = 4 + k * 58;
    // sillon sous le nez
    c.strokeStyle = "rgba(40,58,52,0.42)";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(256, 470);
    c.lineTo(256, my - 24);
    c.stroke();
    if (ouv === 0) {
      // lèvres closes : trait + lèvre inférieure pleine
      c.fillStyle = "rgba(118,140,130,0.8)";
      c.beginPath();
      c.moveTo(256 - mw, my);
      c.quadraticCurveTo(256 - mw * 0.4, my - 20, 256, my - 10);
      c.quadraticCurveTo(256 + mw * 0.4, my - 20, 256 + mw, my);
      c.quadraticCurveTo(256, my + 8, 256 - mw, my);
      c.fill();
      c.strokeStyle = encre;
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(256 - mw - 6, my - 3);
      c.quadraticCurveTo(256, my + 12, 256 + mw + 6, my - 3);
      c.stroke();
      c.fillStyle = "rgba(112,134,124,0.7)";
      c.beginPath();
      c.ellipse(256, my + 22, mw * 0.55, 13, 0, 0, Math.PI * 2);
      c.fill();
    } else {
      // bouche ouverte : intérieur sombre (ou doré), lèvres épaisses
      const ry = ouverture;
      const grad = c.createLinearGradient(0, my - ry, 0, my + ry);
      if (or) {
        grad.addColorStop(0, "rgba(255,226,140,1)");
        grad.addColorStop(0.55, "rgba(255,176,60,1)");
        grad.addColorStop(1, "rgba(190,100,20,1)");
      } else {
        grad.addColorStop(0, "rgba(20,28,26,1)");
        grad.addColorStop(1, "rgba(8,12,12,1)");
      }
      c.fillStyle = grad;
      c.beginPath();
      c.ellipse(256, my + ry * 0.2, mw * (0.74 + 0.2 * k), ry, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "rgba(112,134,124,0.95)";
      c.lineWidth = 15;
      c.beginPath();
      c.ellipse(256, my + ry * 0.2, mw * (0.74 + 0.2 * k) + 6, ry + 6, 0, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = encre;
      c.lineWidth = 5;
      c.beginPath();
      c.ellipse(256, my + ry * 0.2, mw * (0.74 + 0.2 * k) + 14, ry + 14, 0, 0, Math.PI * 2);
      c.stroke();
      // dents du haut (une barre de pierre) quand la bouche est bien ouverte
      if (ouv >= 3 && !or) {
        c.fillStyle = "rgba(190,206,198,0.9)";
        c.fillRect(256 - mw * 0.55, my - ry * 0.7, mw * 1.1, 11);
      }
    }
    // menton : petite ombre
    doux(256, 598, 54, 20, "rgba(40,60,56,0.28)");
  });
}

// ------------------------------------------------------------------ Panneau de la règle
export function texPanneau(): THREE.CanvasTexture {
  return texture("panneau-regle", 1024, 768, (c) => {
    c.fillStyle = "#1E3A3C";
    rr(c, 0, 0, 1024, 768, 46);
    c.fill();
    c.fillStyle = "#F4EAD3";
    rr(c, 26, 26, 972, 716, 30);
    c.fill();
    c.strokeStyle = "#B3261E";
    c.lineWidth = 14;
    rr(c, 48, 48, 928, 672, 22);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#B3261E";
    c.font = `900 172px ${POLICE}`;
    c.fillText("RÈGLE N°3", 512, 170);
    c.fillStyle = "#1E3A3C";
    c.fillRect(150, 276, 724, 10);
    c.fillStyle = "#1B2447";
    c.font = `900 118px ${POLICE}`;
    c.fillText("NE PAS PARLER", 512, 402);
    c.fillText("À LA STATUE", 512, 548);
    // pictogramme : bouche barrée
    c.fillStyle = "#F4EAD3";
    c.strokeStyle = "#B3261E";
    c.lineWidth = 12;
    c.beginPath();
  });
}
/** Petite affiche collée aux murs : même règle, plus sobre. */
export function texAffiche(): THREE.CanvasTexture {
  return texture("affiche-regle", 512, 640, (c) => {
    c.fillStyle = "#EFE3C6";
    c.fillRect(0, 0, 512, 640);
    c.strokeStyle = "#8C2A22";
    c.lineWidth = 10;
    c.strokeRect(14, 14, 484, 612);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#8C2A22";
    c.font = `900 84px ${POLICE}`;
    c.fillText("RÈGLE N°3", 256, 120);
    c.fillStyle = "#1B2447";
    c.font = `900 60px ${POLICE}`;
    c.fillText("NE PAS", 256, 270);
    c.fillText("PARLER À", 256, 350);
    c.fillText("LA STATUE", 256, 430);
    c.fillStyle = "rgba(40,30,20,0.35)";
    for (let i = 0; i < 4; i++) c.fillRect(100, 500 + i * 26, 312 - (i % 2) * 70, 6);
  });
}

// ------------------------------------------------------------------ Parchemin et registre de la mairie
export function texParchemin(): THREE.CanvasTexture {
  return texture("parchemin", 768, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 768, 1024);
    g.addColorStop(0, "#F1DFAE");
    g.addColorStop(0.5, "#EAD39A");
    g.addColorStop(1, "#DDBF82");
    c.fillStyle = g;
    c.fillRect(0, 0, 768, 1024);
    for (let i = 0; i < 520; i++) {
      c.fillStyle = `rgba(120,80,30,${0.03 + alea(i) * 0.05})`;
      c.fillRect(alea(i + 3) * 768, alea(i + 5) * 1024, 2 + alea(i + 7) * 6, 2 + alea(i + 9) * 6);
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#7A1F18";
    c.font = `900 120px ${POLICE}`;
    c.fillText("RÈGLE", 384, 150);
    c.fillText("N°3", 384, 280);
    c.fillStyle = "#2B2118";
    c.font = `800 62px ${POLICE}`;
    c.fillText("NE PAS PARLER", 384, 410);
    c.fillText("À LA STATUE", 384, 485);
    // lignes d'écriture ancienne
    c.strokeStyle = "rgba(43,33,24,0.62)";
    c.lineWidth = 5;
    c.lineCap = "round";
    for (let l = 0; l < 6; l++) {
      c.beginPath();
      const y = 580 + l * 56;
      c.moveTo(90, y);
      for (let x = 90; x < 680 - (l === 5 ? 280 : 0); x += 22) c.lineTo(x + 11, y + (alea(l * 40 + x) - 0.5) * 16);
      c.stroke();
    }
    // signature
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(430, 930);
    c.bezierCurveTo(480, 880, 520, 990, 560, 920);
    c.bezierCurveTo(590, 880, 620, 960, 670, 910);
    c.stroke();
    c.strokeStyle = "rgba(120,80,30,0.5)";
    c.lineWidth = 8;
    c.strokeRect(6, 6, 756, 1012);
  });
}
export function texRegistre(): THREE.CanvasTexture {
  return texture("registre", 512, 384, (c) => {
    c.fillStyle = "#F0E2BC";
    c.fillRect(0, 0, 512, 384);
    c.strokeStyle = "rgba(60,44,28,0.55)";
    c.lineWidth = 4;
    for (let p = 0; p < 2; p++) {
      for (let l = 0; l < 11; l++) {
        c.beginPath();
        const y = 50 + l * 28;
        c.moveTo(34 + p * 252, y);
        for (let x = 34; x < 224 - (l === 10 ? 80 : 0); x += 14) c.lineTo(x + 7 + p * 252, y + (alea(l * 31 + x + p * 7) - 0.5) * 9);
        c.stroke();
      }
    }
    c.fillStyle = "rgba(70,50,30,0.4)";
    c.fillRect(250, 0, 12, 384);
  });
}
/** Sceau de cire (disque rouge sombre gaufré) pour le parchemin. */
export function texSceau(): THREE.CanvasTexture {
  return texture("sceau", 256, 256, (c) => {
    const g = c.createRadialGradient(110, 100, 10, 128, 128, 120);
    g.addColorStop(0, "#C8372B");
    g.addColorStop(0.7, "#8E1D16");
    g.addColorStop(1, "#5E100C");
    c.fillStyle = g;
    c.beginPath();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const r = 118 + (i % 2 ? 7 : -5);
      c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(255,170,150,0.55)";
    c.lineWidth = 7;
    c.beginPath();
    c.arc(128, 128, 76, 0, Math.PI * 2);
    c.stroke();
    // petite statue stylisée au centre
    c.fillStyle = "rgba(255,190,170,0.7)";
    c.fillRect(120, 70, 16, 16);
    c.fillRect(110, 88, 36, 52);
    c.fillRect(98, 140, 60, 18);
    c.fillRect(70, 98, 22, 8);
    c.fillRect(164, 98, 22, 8);
  });
}

// ------------------------------------------------------------------ Mairie, café
export function texHorloge(): THREE.CanvasTexture {
  return texture("horloge", 256, 256, (c) => {
    c.fillStyle = "#F4EAD3";
    c.beginPath();
    c.arc(128, 128, 120, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#2B2118";
    c.lineWidth = 10;
    c.stroke();
    c.lineWidth = 8;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.beginPath();
      c.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
      c.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110);
      c.stroke();
    }
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 + Math.sin(2.0) * 52, 128 - Math.cos(2.0) * 52);
    c.stroke();
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 + Math.sin(5.1) * 82, 128 - Math.cos(5.1) * 82);
    c.stroke();
  });
}
export function texEnseigne(texte: string, fond: string, encre: string, w = 512, h = 160): THREE.CanvasTexture {
  return texture(`enseigne-${texte}-${fond}`, w, h, (c) => {
    c.fillStyle = fond;
    rr(c, 0, 0, w, h, 24);
    c.fill();
    c.strokeStyle = encre;
    c.lineWidth = 8;
    rr(c, 12, 12, w - 24, h - 24, 16);
    c.stroke();
    c.fillStyle = encre;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${Math.round(h * 0.56)}px ${POLICE}`;
    c.fillText(texte, w / 2, h / 2 + 4);
  });
}

// ------------------------------------------------------------------ Ciels : dégradé vertical (haut = zénith), un par ambiance
export type Ambiance = "crep" | "nuit" | "souvenir" | "creplate" | "profonde";
export const CIELS: Record<Ambiance, [string, string, string, string]> = {
  crep: ["#2A1F63", "#6A4DA8", "#D488B4", "#F4A87A"],
  creplate: ["#1D1650", "#4B3C8E", "#9F6BB2", "#E58F85"],
  nuit: ["#0A0A2C", "#1C1A52", "#3E3478", "#6B4F96"],
  profonde: ["#06061E", "#13123C", "#2B2563", "#493A7A"],
  souvenir: ["#E6B27A", "#FFD99B", "#FFE6B5", "#FFD8A0"],
};
export function texCiel(a: Ambiance): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 8, 256, (c) => {
    const [z, m, h, b] = CIELS[a];
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, z);
    g.addColorStop(0.35, m);
    g.addColorStop(0.62, h);
    g.addColorStop(0.74, b);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}

/** Lune : disque pâle avec quelques cratères. */
export function texLune(): THREE.CanvasTexture {
  return texture("lune", 256, 256, (c) => {
    const g = c.createRadialGradient(110, 110, 10, 128, 128, 120);
    g.addColorStop(0, "#FFFCEC");
    g.addColorStop(1, "#E4DCC4");
    c.fillStyle = g;
    c.beginPath();
    c.arc(128, 128, 118, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(160,150,128,0.35)";
    for (const [x, y, r] of [[92, 100, 22], [150, 150, 28], [158, 82, 14], [100, 168, 12]] as number[][]) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Feuille de platane (sprite) : érable à lobes, nervures. */
export function texFeuille(): THREE.CanvasTexture {
  return texture("feuille", 64, 64, (c) => {
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(32, 4);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.62;
      c.lineTo(32 + Math.cos(a) * 30, 34 + Math.sin(a) * 30);
      const b = a + 0.31;
      c.lineTo(32 + Math.cos(b) * 12, 34 + Math.sin(b) * 12);
    }
    c.closePath();
    c.fill();
  });
}
