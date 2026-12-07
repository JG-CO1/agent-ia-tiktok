/**
 * « Dans cet hôpital… » — textures dessinées au canevas (aucune image externe) : étiquettes de bracelet (texte lisible, éteintes ou dorées), étiquette du
 * narrateur (PERSONNE barré, MAMAN écrit au stylo), note manuscrite (recto / verso), dessins d'enfant, pages de calendrier, panneaux, moniteur cardiaque animé,
 * halo doré. Grandes lettres, fort contraste : lisible sur un téléphone.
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
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mixHex = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k).getStyle();

// ------------------------------------------------------------------ Étiquette de bracelet (640 × 300, rapport 2,13)
export const ETIQ_W = 0.66;
export const ETIQ_H = 0.31;
function fond(c: CanvasRenderingContext2D, or: number, base = "#F6F8F4") {
  const g = c.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, mixHex(base, "#FFE38E", or));
  g.addColorStop(1, mixHex(base, "#FFB52A", or));
  c.fillStyle = g;
  rr(c, 4, 4, 632, 292, 34);
  c.fill();
  c.lineWidth = 8;
  c.strokeStyle = mixHex("#BFCFC8", "#FFF6CC", or);
  c.stroke();
  // croix d'hôpital et code-barres : détails d'authenticité
  c.fillStyle = mixHex("#7FBFA8", "#C98A10", or);
  c.fillRect(34, 28, 30, 10);
  c.fillRect(44, 18, 10, 30);
  c.fillStyle = mixHex("#9AA8A2", "#B67A10", or);
  for (let i = 0; i < 34; i++) c.fillRect(300 + i * 9, 268, 2 + (i * 7) % 4, 16);
}
function texteEtiquette(c: CanvasRenderingContext2D, texte: string, couleur: string, y0 = 150) {
  const mots = texte.split(" ");
  const lignes = texte.length > 9 && mots.length > 1 ? [mots.slice(0, Math.ceil(mots.length / 2)).join(" "), mots.slice(Math.ceil(mots.length / 2)).join(" ")] : [texte];
  c.fillStyle = couleur;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const taille = lignes.length === 1 ? 128 : 100;
  lignes.forEach((l, i) => {
    let s = taille;
    c.font = `900 ${s}px ${POLICE}`;
    while (c.measureText(l).width > 560 && s > 30) {
      s -= 4;
      c.font = `900 ${s}px ${POLICE}`;
    }
    const y = lignes.length === 1 ? y0 : y0 - 48 + i * 104;
    c.fillText(l, 320, y);
  });
}
/** Étiquette d'un bracelet : `or` = 0 (blanc) ou 1 (doré, allumé). */
export function texEtiquette(texte: string, or = 0, noir = false): THREE.CanvasTexture {
  return texture(`etiq-${texte}-${or}-${noir ? 1 : 0}`, 640, 300, (c) => {
    fond(c, or, noir ? "#EDEFEA" : "#F6F8F4");
    texteEtiquette(c, texte, or ? "#4A2A00" : noir ? "#000000" : "#14213D");
  });
}

/** Écriture à la main : chaque lettre un peu penchée et décalée (stylo). */
function main(c: CanvasRenderingContext2D, texte: string, x: number, y: number, taille: number, couleur: string, graine: number, incl = 0.08, centre = false, jeu = 1) {
  c.fillStyle = couleur;
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  c.font = `600 ${taille}px ${POLICE}`;
  const lettres = [...texte];
  const larg = lettres.map((l) => c.measureText(l).width * 0.93);
  const total = larg.reduce((a, b) => a + b, 0);
  let cx = centre ? x - total / 2 : x;
  lettres.forEach((l, i) => {
    c.save();
    c.translate(cx, y + (al(graine + i * 3.1) - 0.5) * taille * 0.12 * jeu + Math.sin(i * 0.5) * taille * 0.03);
    c.rotate((al(graine + i * 1.7) - 0.5) * 0.16 * jeu - incl);
    c.transform(1, 0, -0.18, 1, 0, 0);
    c.fillText(l, 0, 0);
    c.restore();
    cx += larg[i];
  });
}
/** Étiquette du narrateur : `pb` (0-10) = barre tracée au stylo sur PERSONNE, `pm` (0-10) = MAMAN écrit, `or` (0-4) = doré. */
export function texEtiquetteEcrite(pb: number, pm: number, or: number): THREE.CanvasTexture {
  return texture(`etiq-ecrite-${pb}-${pm}-${or}`, 640, 300, (c) => {
    const k = or / 4;
    fond(c, k, "#EDEFEA");
    c.fillStyle = mixHex("#000000", "#5A3A10", k);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 108px ${POLICE}`;
    c.fillText("PERSONNE", 320, 96);
    if (pb > 0) {
      c.strokeStyle = "#B3171B";
      c.lineWidth = 17;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(34, 112);
      const f = pb / 10;
      c.lineTo(34 + 574 * f, 112 - 30 * f);
      c.stroke();
    }
    if (pm > 0) {
      c.save();
      c.beginPath();
      c.rect(0, 150, 640 * 0.12 + 640 * 0.78 * (pm / 10), 150);
      c.clip();
      main(c, "MAMAN", 320, 258, 134, mixHex("#0F1E5A", "#3A1F00", k), 7, 0.04, true, 0.7);
      c.restore();
    }
  });
}

// ------------------------------------------------------------------ Note manuscrite (feuille quadrillée, 1024 × 1024)
function papier(c: CanvasRenderingContext2D, graine: number) {
  c.fillStyle = "#F6F0DC";
  c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = "rgba(110,140,200,0.38)";
  c.lineWidth = 3;
  for (let y = 190; y < 1024; y += 120) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(1024, y);
    c.stroke();
  }
  c.strokeStyle = "rgba(200,70,70,0.4)";
  c.beginPath();
  c.moveTo(96, 0);
  c.lineTo(96, 1024);
  c.stroke();
  // pli, taches de vieux papier, bord déchiré en haut
  c.fillStyle = "rgba(150,120,70,0.10)";
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.arc(al(graine + i) * 1024, al(graine + i * 2 + 5) * 1024, 40 + al(i + graine) * 80, 0, 7);
    c.fill();
  }
  c.fillStyle = "rgba(90,70,40,0.10)";
  c.fillRect(0, 508, 1024, 6);
  c.fillStyle = "#CFC6AA";
  for (let x = 0; x < 1024; x += 32) c.fillRect(x, 0, 32, 4 + al(x + graine) * 14);
}
/** Note de la mère : face 0 (recto) = la note du dossier, face 1 (verso) = la phrase de maman ; `hl` (0-6) = surligneur sur la ligne qui compte. */
export function texNote(face: 0 | 1, hl = 0): THREE.CanvasTexture {
  return texture(`note-${face}-${hl}`, 1024, 1024, (c) => {
    papier(c, face * 11);
    const encre = face === 0 ? "#162A78" : "#1B2F6B";
    if (face === 0) {
      main(c, "Donneuse : la mère.", 126, 300, 104, encre, 3, 0.05);
      main(c, "Sur le bracelet,", 126, 432, 104, encre, 13, 0.05);
      if (hl > 0) {
        c.fillStyle = "rgba(255,225,0,0.55)";
        c.fillRect(110, 485, 800 * (hl / 6), 118);
      }
      main(c, "écrire PERSONNE.", 126, 552, 104, encre, 23, 0.05);
    } else {
      main(c, "Il ne me doit rien.", 126, 300, 100, encre, 5, 0.12, false, 0.8);
      main(c, "Je ne veux pas qu'il", 126, 422, 100, encre, 17, 0.12, false, 0.8);
      main(c, "porte ça toute", 126, 542, 100, encre, 29, 0.12, false, 0.8);
      main(c, "sa vie.", 126, 662, 100, encre, 37, 0.12, false, 0.8);
      c.strokeStyle = "rgba(20,30,100,0.5)";
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(560, 700);
      c.bezierCurveTo(600, 660, 640, 690, 640, 720);
      c.bezierCurveTo(640, 690, 690, 650, 720, 700);
      c.stroke();
    }
  });
}

/** Page de dossier tapée (en-tête de service, lignes grises) posée sous la note. */
export function texDossier(): THREE.CanvasTexture {
  return texture("dossier", 512, 640, (c) => {
    c.fillStyle = "#EFE9D2";
    c.fillRect(0, 0, 512, 640);
    c.fillStyle = "#2F7F68";
    c.fillRect(0, 0, 512, 70);
    c.fillStyle = "#FFFFFF";
    c.font = `800 38px ${POLICE}`;
    c.textBaseline = "middle";
    c.fillText("PÉDIATRIE · DOSSIER 4471", 26, 36);
    c.fillStyle = "rgba(60,60,60,0.45)";
    for (let i = 0; i < 16; i++) c.fillRect(30, 110 + i * 30, 300 + al(i * 3) * 150, 10);
    c.strokeStyle = "rgba(200,40,40,0.8)";
    c.lineWidth = 6;
    rr(c, 300, 480, 180, 70, 8);
    c.stroke();
    c.fillStyle = "rgba(200,40,40,0.8)";
    c.font = `800 30px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("CONFIDENTIEL", 390, 516);
  });
}

// ------------------------------------------------------------------ Dessins d'enfant (512 × 512) : 0 soleil, 1 maison, 2 bonhomme, 3 arc-en-ciel, 4 cœur
export function texDessin(kind: number): THREE.CanvasTexture {
  const k = ((kind % 5) + 5) % 5;
  return texture(`dessin-${k}`, 512, 512, (c) => {
    c.fillStyle = "#FBF7E8";
    c.fillRect(0, 0, 512, 512);
    c.lineCap = "round";
    c.lineJoin = "round";
    const trait = (col: string, w: number, pts: Array<[number, number]>, ferme = false) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x + (al(x + y) - 0.5) * 6, y + (al(x * 2 + y) - 0.5) * 6) : c.moveTo(x, y)));
      if (ferme) c.closePath();
      c.stroke();
    };
    if (k === 0) {
      c.fillStyle = "#FFC81E";
      c.beginPath();
      c.arc(256, 256, 96, 0, 7);
      c.fill();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        trait("#FF9A1E", 16, [[256 + Math.cos(a) * 130, 256 + Math.sin(a) * 130], [256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200]]);
      }
      c.fillStyle = "#6B3A10";
      c.fillRect(222, 236, 14, 22);
      c.fillRect(276, 236, 14, 22);
      trait("#6B3A10", 10, [[220, 286], [256, 312], [292, 286]]);
    } else if (k === 1) {
      c.fillStyle = "#E85A4A";
      c.beginPath();
      c.moveTo(96, 250);
      c.lineTo(256, 110);
      c.lineTo(416, 250);
      c.closePath();
      c.fill();
      c.fillStyle = "#F4D27A";
      c.fillRect(130, 250, 252, 190);
      c.fillStyle = "#6B3A10";
      c.fillRect(226, 330, 62, 110);
      c.fillStyle = "#8EC5E3";
      c.fillRect(150, 280, 56, 56);
      c.fillRect(310, 280, 56, 56);
      trait("#3FA34A", 14, [[40, 450], [472, 450]]);
    } else if (k === 2) {
      trait("#2A4FA0", 14, [[256, 200], [256, 340]]);
      trait("#2A4FA0", 14, [[256, 240], [190, 300]]);
      trait("#2A4FA0", 14, [[256, 240], [322, 300]]);
      trait("#2A4FA0", 14, [[256, 340], [200, 430]]);
      trait("#2A4FA0", 14, [[256, 340], [312, 430]]);
      c.strokeStyle = "#E8845A";
      c.lineWidth = 14;
      c.beginPath();
      c.arc(256, 150, 52, 0, 7);
      c.stroke();
      c.fillStyle = "#2A4FA0";
      c.fillRect(232, 138, 10, 14);
      c.fillRect(270, 138, 10, 14);
      trait("#E8453A", 12, [[232, 172], [256, 184], [280, 172]]);
      c.fillStyle = "#E85A6B";
      c.font = `900 70px ${POLICE}`;
      c.fillText("♥", 340, 120);
    } else if (k === 3) {
      ["#E8453A", "#F5A31E", "#F4D22A", "#4FB04A", "#3A8AD6", "#7A4FC8"].forEach((col, i) => {
        c.strokeStyle = col;
        c.lineWidth = 22;
        c.beginPath();
        c.arc(256, 380, 190 - i * 24, Math.PI, 0);
        c.stroke();
      });
      c.fillStyle = "#EAF4FA";
      for (const [x, y] of [[80, 390], [440, 390]]) {
        c.beginPath();
        c.arc(x, y, 40, 0, 7);
        c.arc(x + 40, y + 8, 32, 0, 7);
        c.arc(x - 40, y + 8, 32, 0, 7);
        c.fill();
      }
    } else {
      c.fillStyle = "#E8355A";
      c.beginPath();
      c.moveTo(256, 420);
      c.bezierCurveTo(60, 290, 110, 110, 256, 190);
      c.bezierCurveTo(402, 110, 452, 290, 256, 420);
      c.fill();
      c.fillStyle = "#FFB3C4";
      c.beginPath();
      c.arc(200, 200, 26, 0, 7);
      c.fill();
    }
  });
}

// ------------------------------------------------------------------ Calendrier mural : pages mensuelles (512 × 640)
export const MOIS = ["SEPTEMBRE", "OCTOBRE", "NOVEMBRE", "DÉCEMBRE"];
export function texCalendrier(page: number): THREE.CanvasTexture {
  const p = Math.max(0, Math.min(3, page));
  return texture(`cal-${p}`, 512, 640, (c) => {
    c.fillStyle = "#FFFDF5";
    c.fillRect(0, 0, 512, 640);
    c.fillStyle = "#E8645A";
    c.fillRect(0, 0, 512, 126);
    c.fillStyle = "#FFFFFF";
    c.font = `900 66px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(MOIS[p], 256, 66);
    c.fillStyle = "#4A5560";
    c.font = `800 30px ${POLICE}`;
    ["L", "M", "M", "J", "V", "S", "D"].forEach((j, i) => c.fillText(j, 50 + i * 68, 158));
    c.font = `700 36px ${POLICE}`;
    for (let i = 0; i < 30; i++) {
      const col = (i + p * 2) % 7;
      const lig = Math.floor((i + p * 2) / 7);
      const x = 50 + col * 68;
      const y = 218 + lig * 82;
      c.fillStyle = "#28333E";
      c.fillText(String(i + 1), x, y);
      if (p < 3 || i < 6) {
        c.strokeStyle = "#B3171B";
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(x - 26, y - 26);
        c.lineTo(x + 26, y + 26);
        c.moveTo(x + 26, y - 26);
        c.lineTo(x - 26, y + 26);
        c.stroke();
      }
    }
  });
}

// ------------------------------------------------------------------ Panneaux
export function texPanneau(texte: string, fondC = "#2F7F68", encre = "#FFFFFF", w = 768, h = 192): THREE.CanvasTexture {
  return texture(`pan-${texte}-${fondC}-${encre}`, w, h, (c) => {
    c.fillStyle = fondC;
    rr(c, 0, 0, w, h, 24);
    c.fill();
    c.fillStyle = encre;
    c.textAlign = "center";
    c.textBaseline = "middle";
    let s = 120;
    c.font = `900 ${s}px ${POLICE}`;
    while (c.measureText(texte).width > w - 60 && s > 20) {
      s -= 4;
      c.font = `900 ${s}px ${POLICE}`;
    }
    c.fillText(texte, w / 2, h / 2 + 4);
  });
}

// ------------------------------------------------------------------ Moniteur cardiaque animé (une seule toile réutilisée ; redessinée à chaque image)
let cvM: HTMLCanvasElement | null = null;
let txM: THREE.CanvasTexture | null = null;
/** Forme d'un battement (PQRST) : phase 0-1 -> hauteur -1…1. */
function pqrst(u: number): number {
  const g = (c: number, w: number, a: number) => a * Math.exp(-(((u - c) / w) ** 2));
  return g(0.12, 0.035, 0.18) + g(0.3, 0.012, -0.22) + g(0.325, 0.014, 1.0) + g(0.35, 0.014, -0.3) + g(0.55, 0.05, 0.3);
}
/** Écran du moniteur : courbe verte qui défile, fréquence, saturation, tension. `T` = temps (s), `bpm` = fréquence. */
export function texMoniteur(T: number, bpm: number, plat = false): THREE.CanvasTexture {
  if (!cvM) {
    cvM = document.createElement("canvas");
    cvM.width = 768;
    cvM.height = 512;
    txM = new THREE.CanvasTexture(cvM);
    txM.colorSpace = THREE.SRGBColorSpace;
  }
  const c = cvM.getContext("2d")!;
  c.fillStyle = "#03120C";
  c.fillRect(0, 0, 768, 512);
  c.strokeStyle = "rgba(60,255,140,0.10)";
  c.lineWidth = 2;
  for (let x = 0; x <= 768; x += 48) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, 512);
    c.stroke();
  }
  for (let y = 0; y <= 512; y += 48) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(768, y);
    c.stroke();
  }
  const per = 60 / Math.max(30, bpm);
  const bal = 2.6; // secondes visibles
  c.strokeStyle = "#47FF96";
  c.shadowColor = "#47FF96";
  c.shadowBlur = 14;
  c.lineWidth = 7;
  c.lineJoin = "round";
  c.beginPath();
  const cur = (T % bal) / bal; // curseur de balayage
  let ouvert = false;
  for (let i = 0; i <= 480; i++) {
    const u = i / 480;
    const du = u - cur;
    if (du > 0 && du < 0.06) {
      ouvert = false;
      continue; // trou devant le curseur
    }
    const tt = T - ((cur - u + 1) % 1) * bal;
    const ph = (((tt / per) % 1) + 1) % 1;
    const y = 270 - (plat ? 0 : pqrst(ph)) * 190;
    if (!ouvert) {
      c.moveTo(30 + u * 560, y);
      ouvert = true;
    } else c.lineTo(30 + u * 560, y);
  }
  c.stroke();
  c.shadowBlur = 0;
  c.fillStyle = "#47FF96";
  c.font = `800 38px ${POLICE}`;
  c.textBaseline = "top";
  c.textAlign = "left";
  c.fillText("ECG II", 30, 22);
  c.textAlign = "right";
  c.font = `900 150px ${POLICE}`;
  c.fillText(String(Math.round(bpm)), 744, 56);
  c.font = `700 34px ${POLICE}`;
  c.fillText("bpm", 744, 214);
  c.fillStyle = "#7FDCFF";
  c.font = `800 52px ${POLICE}`;
  c.textAlign = "left";
  c.fillText("SpO2  98", 30, 430);
  c.fillStyle = "#FFE08A";
  c.textAlign = "right";
  c.fillText("108/68", 744, 430);
  txM!.needsUpdate = true;
  return txM!;
}

/** Petit voyant de perfusion / pompe : disque lumineux pulsé (sprite) — réutilise le halo ; ici, texture de goutte. */
export function texGoutte(): THREE.CanvasTexture {
  return texture("goutte", 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(180,225,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
}

/** Aquarium du couloir : dégradé d'eau + bulles (fond lumineux). */
export function texAquarium(): THREE.CanvasTexture {
  return texture("aquarium", 256, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "#9FE1F2");
    g.addColorStop(1, "#2E86B8");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = "rgba(255,255,255,0.45)";
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.arc(al(i) * 256, al(i + 9) * 128, 3 + al(i + 3) * 6, 0, 7);
      c.fill();
    }
    c.fillStyle = "#3C9A5A";
    for (let i = 0; i < 7; i++) c.fillRect(20 + i * 36, 100 - al(i) * 30, 6, 40);
  });
}
