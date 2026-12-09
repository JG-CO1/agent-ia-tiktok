/**
 * « Dans cette ville, TOUT existait déjà » (humour) — textures dessinées au canevas (aucune image externe) : ciel de plein jour et ciel d'orage, enseignes de la ville,
 * panneau du twist « NOUVEAU PNJ : LE MEC QUI S'ÉNERVE CONTRE FIVEM » (gros caractères, 4 lignes), cœurs, éclair, écran de téléphone, étincelles,
 * et VISAGES très expressifs (yeux énormes, bouche géante, sueur, suie…) pour le héros, le maire, trois habitants, la mère et le joueur.
 * Les textures génériques (pouf, onomatopée, étoile, goutte, trait de vitesse) viennent de « Je reviens » (aucune marque, aucun logo).
 */
import * as THREE from "three";
import { POLICE, texture, texCiel, texEnseigne, texEtoile, texGoutte, texOnoma, texPouf, texTrait } from "../jereviens/toile";

export { POLICE, texture, texCiel, texEnseigne, texEtoile, texGoutte, texOnoma, texPouf, texTrait };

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
const remplir = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.fill();
};
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Ciel d'orage (gris-bleu sombre, horizon éclairci)
export function texCielOrage(): THREE.CanvasTexture {
  return texture("ciel-orage", 4, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#38465E");
    g.addColorStop(0.3, "#556583");
    g.addColorStop(0.55, "#7C8CA8");
    g.addColorStop(0.75, "#9EABC2");
    g.addColorStop(1, "#B4BFD2");
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 512);
  });
}
/** Ciel intermédiaire (nuit de la pluie qui arrive) : mélange des deux ciels, appliqué par opacité dans Decor. */

// ------------------------------------------------------------------ Panneau du twist : lisible de loin
export function texPanneauPNJ(): THREE.CanvasTexture {
  const W = 1024;
  const H = 768;
  return texture("panneau-pnj", W, H, (c) => {
    // cadre en bois, planche bleu nuit, ampoules jaunes
    c.fillStyle = "#7A4B2B";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#8E5B34";
    for (let i = 0; i < 6; i++) c.fillRect(0, 10 + i * 126, W, 8);
    c.fillStyle = "#16213E";
    remplir(c, 34, 34, W - 68, H - 68, 26);
    c.fillStyle = "#1E2E55";
    remplir(c, 54, 54, W - 108, H - 108, 18);
    // ampoules
    for (let i = 0; i < 18; i++) {
      const x = 54 + (i + 0.5) * ((W - 108) / 18);
      for (const y of [70, H - 70]) {
        c.fillStyle = i % 2 ? "#FFD23F" : "#FFF3B0";
        c.beginPath();
        c.arc(x, y, 12, 0, Math.PI * 2);
        c.fill();
      }
    }
    for (let i = 0; i < 11; i++) {
      const y = 70 + (i + 0.5) * ((H - 140) / 11);
      for (const x of [70, W - 70]) {
        c.fillStyle = i % 2 ? "#FFF3B0" : "#FFD23F";
        c.beginPath();
        c.arc(x, y, 12, 0, Math.PI * 2);
        c.fill();
      }
    }
    // texte : 4 lignes, très gros
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    const lignes: Array<[string, string, number]> = [
      ["NOUVEAU PNJ :", "#FFD23F", 118],
      ["LE MEC QUI", "#FFFFFF", 148],
      ["S'ÉNERVE CONTRE", "#FFFFFF", 128],
      ["FIVEM", "#FF4B3E", 190],
    ];
    const ys = [158, 308, 460, 622];
    lignes.forEach(([t, col, taille], i) => {
      let f = taille;
      c.font = `900 ${f}px ${POLICE}`;
      while (c.measureText(t).width > W - 190 && f > 30) {
        f -= 4;
        c.font = `900 ${f}px ${POLICE}`;
      }
      c.lineWidth = 16;
      c.strokeStyle = "#0B1230";
      c.strokeText(t, W / 2, ys[i]);
      c.fillStyle = col;
      c.fillText(t, W / 2, ys[i]);
    });
  });
}

// ------------------------------------------------------------------ Cœur, éclair, étincelle, téléphone
export function texCoeur(): THREE.CanvasTexture {
  return texture("coeur", 128, 128, (c) => {
    c.beginPath();
    c.moveTo(64, 112);
    c.bezierCurveTo(8, 72, 10, 24, 40, 22);
    c.bezierCurveTo(54, 21, 62, 30, 64, 40);
    c.bezierCurveTo(66, 30, 74, 21, 88, 22);
    c.bezierCurveTo(118, 24, 120, 72, 64, 112);
    c.closePath();
    c.fillStyle = "#FF4F79";
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = "#B1214A";
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.7)";
    c.fillRect(30, 36, 14, 10);
  });
}
/** Éclair : zigzag blanc-jaune sur halo (haut = ciel, bas = pointe). */
export function texEclair(): THREE.CanvasTexture {
  return texture("eclair", 192, 768, (c) => {
    const pts: Array<[number, number]> = [[110, 0], [70, 190], [112, 200], [52, 400], [98, 410], [70, 640], [96, 768]];
    c.lineJoin = "round";
    c.lineCap = "round";
    for (const [w, col] of [[44, "rgba(120,170,255,0.35)"], [26, "rgba(190,215,255,0.7)"], [12, "#FFFFFF"], [5, "#FFF6B0"]] as Array<[number, string]>) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    }
  });
}
/** Étincelle à quatre branches (explosion, éclair, bouton). */
export function texEtincelle(): THREE.CanvasTexture {
  return texture("etincelle", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 60);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,240,170,0.9)");
    g.addColorStop(1, "rgba(255,200,60,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(64, 2);
    c.lineTo(72, 56);
    c.lineTo(126, 64);
    c.lineTo(72, 72);
    c.lineTo(64, 126);
    c.lineTo(56, 72);
    c.lineTo(2, 64);
    c.lineTo(56, 56);
    c.closePath();
    c.fill();
  });
}
/** Fumée noire (cheveux grillés). */
export function texFumee(): THREE.CanvasTexture {
  return texture("fumee", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, "rgba(60,60,70,0.9)");
    g.addColorStop(0.6, "rgba(90,90,100,0.55)");
    g.addColorStop(1, "rgba(120,120,130,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Écran du téléphone : appel en cours, « MAMAN » (aucune marque). */
export function texTelephone(): THREE.CanvasTexture {
  return texture("telephone", 128, 256, (c) => {
    c.fillStyle = "#16213E";
    c.fillRect(0, 0, 128, 256);
    c.fillStyle = "#2FBF71";
    remplir(c, 10, 10, 108, 236, 14);
    c.fillStyle = "#FFFFFF";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 26px ${POLICE}`;
    c.fillText("APPEL", 64, 52);
    c.font = `900 30px ${POLICE}`;
    c.fillText("MAMAN", 64, 112);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(64, 186, 26, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#2FBF71";
    c.fillRect(54, 172, 20, 28);
  });
}
/** Plaque « PORTE AUTOMATIQUE » au-dessus de la porte (texte inventé, sans logo). */
export function texAuto(): THREE.CanvasTexture {
  return texture("porte-auto", 512, 128, (c) => {
    c.fillStyle = "#EDEFF4";
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = "#2F6FB5";
    c.fillRect(0, 0, 512, 14);
    c.fillStyle = "#16213E";
    c.font = `900 56px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("PORTE AUTOMATIQUE", 256, 72);
  });
}
/** Vitre de la porte (reflet). */
export function texVitreAuto(): THREE.CanvasTexture {
  return texture("vitre-auto", 128, 256, (c) => {
    c.fillStyle = "#9FDCFF";
    c.fillRect(0, 0, 128, 256);
    c.fillStyle = "rgba(255,255,255,0.55)";
    for (const [x, w] of [[16, 14], [46, 30]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(x + 70, 0);
      c.lineTo(x + 70 + w, 0);
      c.lineTo(x + w - 10, 256);
      c.lineTo(x - 10, 256);
      c.closePath();
      c.fill();
    }
  });
}

// ------------------------------------------------------------------ Visages
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "furie" | "etourdi" | "etoiles" | "enorme" | "mort" | "joie";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "triste" | "un_haut" | "froncesPlat" | "fou";
export type Bouche = "ferme" | "droite" | "sourire" | "grand_sourire" | "triste" | "grimace" | "o" | "dents" | "bete" | "pince" | "tremble" | "mange" | "rire" | "bisou";
export type Extra = "rougeur" | "rouge" | "pale" | "veine" | "larme" | "joues" | "suie" | "bleu";
export type Perso = "heros" | "maire" | "hab1" | "hab2" | "hab3" | "mere" | "joueur" | "pas";
export type VisageSpec = {
  perso: Perso;
  peau: string;
  yeux: Yeux;
  /** regard : -1, 0 ou 1 (horizontal) puis vertical */
  regard?: [number, number];
  sourcils: Sourcils;
  bouche: Bouche;
  /** bouche qui parle : 0 fermée, 1 ouverte, 2 grande, 3 énorme (cri) */
  ouv: number;
  extras?: Extra[];
  clin?: boolean;
  /** un des sourcils tremble : décalage vertical (px) */
  tic?: number;
};

const sombre = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
};
const meler = (a: string, b: string, k: number) => {
  const c = new THREE.Color(a);
  c.lerp(new THREE.Color(b), k);
  return `#${c.getHexString()}`;
};
const ENCRE = "#17171C";
function sourcil(c: CanvasRenderingContext2D, cx: number, cy: number, angle: number, w = 56, h = 14) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  remplir(c, -w / 2, -h / 2, w, h, 6);
  c.restore();
}
function oeil(c: CanvasRenderingContext2D, x: number, y: number, o: { w: number; h: number; pup: number; dx: number; dy: number; blanc?: string; veines?: boolean }) {
  c.fillStyle = o.blanc ?? "#FFFFFF";
  remplir(c, x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2.2);
  c.strokeStyle = ENCRE;
  c.lineWidth = 5;
  rr(c, x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2.2);
  c.stroke();
  if (o.veines) {
    c.strokeStyle = "#D6303A";
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * o.w * 0.48, y + Math.sin(a) * o.h * 0.46);
      c.lineTo(x + Math.cos(a) * o.w * 0.24 + (al(i) - 0.5) * 8, y + Math.sin(a) * o.h * 0.22);
      c.stroke();
    }
  }
  const pw = o.pup;
  const ph = o.pup * 1.25;
  const px = x + o.dx * (o.w / 2 - pw / 2 - 3);
  const py = y + o.dy * (o.h / 2 - ph / 2 - 3);
  c.fillStyle = ENCRE;
  remplir(c, px - pw / 2, py - ph / 2, pw, ph, pw / 2.4);
  c.fillStyle = "rgba(255,255,255,0.95)";
  c.fillRect(px - pw / 2 + 3, py - ph / 2 + 3, Math.max(4, pw * 0.28), Math.max(4, ph * 0.26));
}

/** Dessine un visage complet (256 × 256, fond de peau opaque). */
function dessinerVisage(c: CanvasRenderingContext2D, s: VisageSpec) {
  const peauBase = sombre(s.peau, 0.97);
  const extras = s.extras ?? [];
  let peau = peauBase;
  if (extras.includes("rouge")) peau = meler(peauBase, "#E8352B", 0.55);
  else if (extras.includes("rougeur")) peau = meler(peauBase, "#F06A5A", 0.24);
  else if (extras.includes("pale")) peau = meler(peauBase, "#F2F4D8", 0.45);
  else if (extras.includes("bleu")) peau = meler(peauBase, "#9FB4E8", 0.35);
  c.fillStyle = peau;
  c.fillRect(0, 0, 256, 256);
  const X = [82, 174];
  const yO = 118;
  const [dx, dy] = s.regard ?? [0, 0];
  const ye = s.clin && s.yeux !== "enorme" ? "ferme" : s.yeux;
  // ---- yeux
  if (ye === "ferme") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 11;
    c.lineCap = "round";
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO - 4, 24, Math.PI * 0.12, Math.PI * 0.88);
      c.stroke();
    }
  } else if (ye === "joie") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 11;
    c.lineCap = "round";
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO + 14, 24, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
    }
  } else if (ye === "etourdi" || ye === "mort") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 12;
    c.lineCap = "round";
    for (const x of X) {
      c.beginPath();
      c.moveTo(x - 22, yO - 22);
      c.lineTo(x + 22, yO + 22);
      c.moveTo(x + 22, yO - 22);
      c.lineTo(x - 22, yO + 22);
      c.stroke();
    }
  } else if (ye === "etoiles") {
    for (const x of X) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 14 : 34;
        c.lineTo(x + Math.cos(a) * r, yO + Math.sin(a) * r);
      }
      c.closePath();
      c.fillStyle = "#FFE14A";
      c.fill();
      c.lineWidth = 6;
      c.strokeStyle = ENCRE;
      c.stroke();
    }
  } else {
    const t: Record<string, { w: number; h: number; pup: number }> = {
      normal: { w: 46, h: 58, pup: 20 },
      grand: { w: 60, h: 78, pup: 14 },
      rond: { w: 56, h: 64, pup: 28 },
      plisse: { w: 52, h: 26, pup: 16 },
      mifermes: { w: 52, h: 34, pup: 22 },
      furie: { w: 54, h: 36, pup: 12 },
      enorme: { w: 96, h: 118, pup: 15 },
    };
    const p = t[ye] ?? t.normal;
    const grandes = ye === "enorme";
    for (const x of X) {
      oeil(c, grandes ? (x < 128 ? x - 12 : x + 12) : x, yO + (ye === "plisse" || ye === "mifermes" || ye === "furie" ? 8 : grandes ? -4 : 0), { ...p, dx, dy, blanc: ye === "furie" ? "#FFE3DC" : "#FFFFFF", veines: grandes });
    }
    if (ye === "mifermes") {
      c.fillStyle = peau;
      for (const x of X) c.fillRect(x - 32, yO - 16, 64, 17);
      c.strokeStyle = ENCRE;
      c.lineWidth = 8;
      c.lineCap = "round";
      for (const x of X) {
        c.beginPath();
        c.moveTo(x - 29, yO + 1);
        c.lineTo(x + 29, yO + 1);
        c.stroke();
      }
    }
  }
  // ---- lunettes de l'habitant 1 (rondes, fines)
  if (s.perso === "hab1" && ye !== "enorme") {
    c.strokeStyle = "#2B2B33";
    c.lineWidth = 8;
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO, 38, 0, Math.PI * 2);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(120, yO - 2);
    c.lineTo(136, yO - 2);
    c.stroke();
  }
  // ---- sourcils
  const tic = s.tic ?? 0;
  c.fillStyle = s.perso === "maire" ? "#B5B5BE" : s.perso === "hab3" ? "#4A2E1B" : s.perso === "mere" ? "#6A4A3A" : s.perso === "hab1" ? "#6B5640" : ENCRE;
  const ys = ye === "grand" ? 62 : ye === "enorme" ? 46 : 76;
  switch (s.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.5, 64, 17);
      sourcil(c, X[1] - 2, ys + 12, -0.5, 64, 17);
      break;
    case "fou":
      sourcil(c, X[0] - 2, ys + 2, 0.78, 72, 20);
      sourcil(c, X[1] + 2, ys - 18, -0.2, 72, 20);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.4, 56, 14);
      sourcil(c, X[1], ys + tic, 0.4, 56, 14);
      break;
    case "triste":
      sourcil(c, X[0], ys + 6, -0.5, 56, 14);
      sourcil(c, X[1], ys + 6, 0.5, 56, 14);
      break;
    case "haut":
      sourcil(c, X[0], ys - 16, -0.12, 58, 14);
      sourcil(c, X[1], ys - 16, 0.12, 58, 14);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 20, -0.28, 58, 14);
      sourcil(c, X[1], ys + 8, 0.1, 58, 14);
      break;
    case "froncesPlat":
      sourcil(c, X[0], ys + 8, 0.14, 62, 16);
      sourcil(c, X[1], ys + 8, -0.14, 62, 16);
      break;
    case "plat":
      sourcil(c, X[0], ys, 0, 54, 13);
      sourcil(c, X[1], ys + tic, 0, 54, 13);
      break;
    default:
      break;
  }
  // ---- cils et signes de personnage
  const yb = 198;
  if (s.perso === "mere") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 6;
    for (const x of X) for (const k of [-1, 0, 1]) {
      c.beginPath();
      c.moveTo(x + k * 12, yO - 28);
      c.lineTo(x + k * 18, yO - 40);
      c.stroke();
    }
  } else if (s.perso === "maire") {
    c.fillStyle = "#B5B5BE";
    remplir(c, 70, 154, 116, 20, 10);
    remplir(c, 58, 164, 30, 18, 9);
    remplir(c, 168, 164, 30, 18, 9);
  } else if (s.perso === "hab2") {
    c.fillStyle = "#3A2418";
    remplir(c, 76, 152, 104, 22, 11);
    remplir(c, 62, 160, 28, 22, 10);
    remplir(c, 166, 160, 28, 22, 10);
  } else if (s.perso === "hab3") {
    c.fillStyle = "rgba(40,30,24,0.55)";
    remplir(c, 36, 150, 184, 100, 40);
  }
  // ---- bouche
  c.fillStyle = ENCRE;
  c.strokeStyle = ENCRE;
  c.lineCap = "round";
  c.lineJoin = "round";
  const ouvre = s.ouv;
  if (ouvre > 0) {
    const geant = ouvre >= 3;
    const grand = ouvre >= 2;
    const lar = geant ? 150 : s.bouche === "dents" ? (grand ? 108 : 84) : s.bouche === "o" ? (grand ? 52 : 40) : grand ? 76 : 56;
    const hau = geant ? 108 : s.bouche === "o" ? (grand ? 62 : 42) : s.bouche === "dents" ? (grand ? 64 : 44) : grand ? 56 : 28;
    const top = geant ? yb - 40 : yb - hau * 0.35;
    c.fillStyle = "#3A0C12";
    remplir(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    rr(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    c.stroke();
    if (s.bouche === "dents" || (grand && s.bouche !== "o") || geant) {
      c.fillStyle = "#FFFFFF";
      c.fillRect(128 - lar / 2 + 7, top + 4, lar - 14, Math.max(10, hau * 0.26));
    }
    if (grand) {
      c.fillStyle = "#E8566A";
      remplir(c, 128 - lar * 0.28, top + hau * 0.62, lar * 0.56, hau * 0.3, 10);
    }
  } else {
    c.lineWidth = 11;
    switch (s.bouche) {
      case "sourire":
        c.beginPath();
        c.arc(128, yb - 30, 44, Math.PI * 0.2, Math.PI * 0.8);
        c.stroke();
        break;
      case "grand_sourire":
      case "rire":
        c.fillStyle = "#3A0C12";
        c.beginPath();
        c.arc(128, yb - 40, s.bouche === "rire" ? 64 : 56, 0, Math.PI);
        c.closePath();
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.fillRect(70, yb - 42, 116, 16);
        c.stroke();
        break;
      case "triste":
        c.beginPath();
        c.arc(128, yb + 34, 40, Math.PI * 1.22, Math.PI * 1.78);
        c.stroke();
        break;
      case "grimace":
      case "tremble":
        c.beginPath();
        c.moveTo(78, yb + 4);
        for (let i = 0; i < 7; i++) c.lineTo(78 + (i + 1) * 17, yb + (i % 2 ? 4 : -8));
        c.stroke();
        break;
      case "pince":
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(106, yb);
        c.lineTo(150, yb);
        c.stroke();
        break;
      case "bete":
        c.beginPath();
        c.arc(128, yb - 22, 38, Math.PI * 0.18, Math.PI * 0.82);
        c.stroke();
        break;
      case "bisou":
        c.fillStyle = "#D8344F";
        remplir(c, 106, yb - 16, 44, 36, 16);
        c.fillStyle = "#8E1B33";
        c.fillRect(110, yb + 1, 36, 4);
        break;
      case "mange":
        c.fillStyle = "#3A0C12";
        remplir(c, 92, yb - 16, 72, 38, 14);
        c.fillStyle = "#E0A04A";
        remplir(c, 98, yb - 10, 60, 22, 8);
        break;
      case "o":
        c.fillStyle = "#3A0C12";
        remplir(c, 128 - 18, yb - 14, 36, 46, 16);
        break;
      case "dents":
        c.fillStyle = "#FFFFFF";
        remplir(c, 128 - 46, yb - 10, 92, 30, 8);
        c.strokeStyle = ENCRE;
        c.lineWidth = 6;
        rr(c, 128 - 46, yb - 10, 92, 30, 8);
        c.stroke();
        c.lineWidth = 4;
        for (let i = 1; i < 6; i++) {
          c.beginPath();
          c.moveTo(128 - 46 + i * 15.3, yb - 10);
          c.lineTo(128 - 46 + i * 15.3, yb + 20);
          c.stroke();
        }
        break;
      case "ferme":
      case "droite":
      default:
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(102, yb);
        c.lineTo(154, yb);
        c.stroke();
    }
  }
  // ---- rouge à lèvres de la mère
  if (s.perso === "mere" && ouvre === 0 && s.bouche !== "bisou") {
    c.fillStyle = "rgba(216,52,79,0.8)";
    remplir(c, 100, yb - 5, 56, 10, 5);
  }
  // ---- extras
  if (extras.includes("veine")) {
    c.strokeStyle = "#C51A1A";
    c.lineWidth = 9;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(192, 36);
    c.quadraticCurveTo(208, 44, 204, 62);
    c.moveTo(216, 24);
    c.quadraticCurveTo(210, 42, 230, 48);
    c.stroke();
  }
  if (extras.includes("larme")) {
    c.fillStyle = "#7FD0FF";
    for (const x of X) remplir(c, x - 7, yO + 34, 14, 54, 7);
  }
  if (extras.includes("joues")) {
    c.fillStyle = "rgba(255,110,110,0.5)";
    c.beginPath();
    c.ellipse(46, 168, 24, 14, 0, 0, Math.PI * 2);
    c.ellipse(210, 168, 24, 14, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (extras.includes("suie")) {
    c.fillStyle = "rgba(25,25,30,0.55)";
    for (const [x, y, w, h] of [[30, 30, 70, 40], [150, 24, 80, 46], [60, 150, 60, 36], [150, 160, 50, 40], [100, 60, 50, 26]] as Array<[number, number, number, number]>) {
      c.beginPath();
      c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, al(x) * 3, 0, Math.PI * 2);
      c.fill();
    }
  }
}
export function texVisage(s: VisageSpec): THREE.CanvasTexture {
  const cle = `vis|${s.perso}|${s.peau}|${s.yeux}|${(s.regard ?? [0, 0]).join(",")}|${s.sourcils}|${s.bouche}|${s.ouv}|${(s.extras ?? []).join(",")}|${s.clin ? 1 : 0}|${s.tic ?? 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}
