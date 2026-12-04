/**
 * « Règle n°1 » — textures dessinées au canevas (aucune image externe) : pavés ocre, papier peint à fleurs, plaque « RÈGLE N°1 », plaques
 * de laiton (1,60 / 1,59 / 1,48), graduations, cadre de porte couvert de traits de crayon (colonne du fils qui monte, colonne de la mère qui
 * descend, « 2 m 57 » tout en haut), étiquettes, dessins d'enfant, panneau « PIEDS NUS », bannière à la règle, cadran, nappe, tapis.
 * Tout est lisible sur un téléphone : grande taille, fort contraste.
 */
import * as THREE from "three";

const POLICE = `"Inter", "Inter Display", Arial, sans-serif`;
const MANUSCRIT = `italic 600 1px "Georgia", "Times New Roman", serif`;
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
/** Copie d'une texture répétée avec sa propre répétition (même image). */
const copies = new Map<string, THREE.Texture>();
export function repete(t: THREE.Texture, rx: number, ry: number, ox = 0, oy = 0): THREE.Texture {
  const cle = `${t.uuid}|${rx.toFixed(3)}|${ry.toFixed(3)}|${ox.toFixed(3)}|${oy.toFixed(3)}`;
  let c = copies.get(cle);
  if (!c) {
    c = t.clone();
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.repeat.set(rx, ry);
    c.offset.set(ox, oy);
    c.needsUpdate = true;
    copies.set(cle, c);
  }
  return c;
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

// ------------------------------------------------------------------ Repères de la graduation (1 m = 1,85 unités ; cadre de porte 5,75 unités de haut)
export const U_PAR_M = 1.85;
export const CADRE_HAUT = 5.75;
export const CADRE_PX = 2048;
/** Ordonnée (pixels du canevas du cadre) d'une hauteur en mètres. */
const pxCadre = (m: number) => CADRE_PX - m * U_PAR_M * (CADRE_PX / CADRE_HAUT);

/** Hauteurs (m) des traits du fils (0 à 12 ans) et de la mère (même perte : 1,09 m de part et d'autre). */
export const AGES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const H_FILS = [0.5, 0.75, 0.87, 0.98, 1.07, 1.16, 1.24, 1.31, 1.38, 1.44, 1.5, 1.55, 1.59];
export const H_MERE = H_FILS.map((h) => Math.round((3.07 - h) * 100) / 100); // 2,57 → 1,48

// ------------------------------------------------------------------ Place : pavés
/** Pavés ocre, rouille et gris chaud, joints sombres. Carré répété (8 unités par motif). */
export function texPaves(): THREE.CanvasTexture {
  return texture(
    "paves",
    512,
    512,
    (c) => {
      c.fillStyle = "#5E4A36";
      c.fillRect(0, 0, 512, 512);
      const pal = ["#B8905D", "#A98255", "#C49C66", "#9C7A56", "#B5835A", "#A08A6A", "#C7A474", "#8F6E4E"];
      let n = 0;
      for (let j = 0; j < 16; j++) {
        for (let i = 0; i < 16; i++) {
          const x = i * 32 + (j % 2 ? 16 : 0) - 16 + alea(n * 3) * 4;
          const y = j * 32 + alea(n * 5 + 1) * 3;
          c.fillStyle = pal[Math.floor(alea(n * 7 + 2) * pal.length)];
          rr(c, x + 2, y + 2, 28 + alea(n) * 3, 28, 7);
          c.fill();
          c.fillStyle = "rgba(255,240,200,0.16)";
          rr(c, x + 3, y + 3, 17, 6, 3);
          c.fill();
          c.fillStyle = "rgba(40,24,10,0.14)";
          c.fillRect(x + 8, y + 22, 18, 5);
          n++;
        }
      }
    },
    true,
  );
}

/** Bois de plancher : planches claires, nœuds, joints. Répété. */
export function texPlancher(): THREE.CanvasTexture {
  return texture(
    "plancher",
    512,
    512,
    (c) => {
      const pal = ["#9A6B3F", "#8C5F36", "#A57648", "#86592F"];
      for (let i = 0; i < 6; i++) {
        c.fillStyle = pal[i % 4];
        c.fillRect(0, i * 86, 512, 86);
        c.strokeStyle = "rgba(50,28,10,0.35)";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, i * 86);
        c.lineTo(512, i * 86);
        c.stroke();
        for (let k = 0; k < 7; k++) {
          c.strokeStyle = "rgba(60,34,14,0.18)";
          c.lineWidth = 2;
          c.beginPath();
          const y = i * 86 + 10 + alea(i * 13 + k) * 66;
          c.moveTo(0, y);
          c.bezierCurveTo(150, y + alea(k) * 6 - 3, 300, y - 5 + alea(k + 2) * 8, 512, y + 2);
          c.stroke();
        }
        const jx = alea(i * 5 + 1) * 480;
        c.strokeStyle = "rgba(40,22,8,0.5)";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(jx, i * 86);
        c.lineTo(jx, i * 86 + 86);
        c.stroke();
      }
    },
    true,
  );
}

// ------------------------------------------------------------------ Papier peint à fleurs (carré répété : 2 unités de large)
export function texPapier(): THREE.CanvasTexture {
  return texture(
    "papier",
    512,
    512,
    (c) => {
      c.fillStyle = "#E4C58A";
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? "rgba(255,240,200,0.20)" : "rgba(160,110,50,0.10)";
        c.fillRect(i * 64, 0, 64, 512);
      }
      const fleur = (cx: number, cy: number, r: number, col: string) => {
        c.fillStyle = "#7A8A47";
        c.save();
        c.translate(cx, cy);
        for (const s of [-1, 1]) {
          c.save();
          c.rotate(s * 0.9);
          c.beginPath();
          c.ellipse(0, r * 1.35, r * 0.28, r * 0.7, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
        c.fillStyle = col;
        for (let p = 0; p < 6; p++) {
          c.save();
          c.rotate((p * Math.PI) / 3);
          c.beginPath();
          c.ellipse(0, -r * 0.62, r * 0.38, r * 0.62, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
        c.fillStyle = "#E8B24A";
        c.beginPath();
        c.arc(0, 0, r * 0.3, 0, Math.PI * 2);
        c.fill();
        c.restore();
      };
      for (const [x, y] of [[128, 128], [384, 384], [128 - 512, 128], [384, 384 - 512]] as Array<[number, number]>) fleur(x, y, 54, "#B5532E");
      for (const [x, y] of [[384, 128], [128, 384]] as Array<[number, number]>) fleur(x, y, 36, "#C98A3E");
      c.fillStyle = "rgba(122,138,71,0.55)";
      for (const [x, y] of [[256, 256], [0, 0], [512, 0], [0, 512], [512, 512], [256, 0], [256, 512], [0, 256], [512, 256]] as Array<[number, number]>) {
        c.beginPath();
        c.arc(x, y, 10, 0, Math.PI * 2);
        c.fill();
      }
      for (let i = 0; i < 40; i++) {
        c.fillStyle = `rgba(110,70,30,${0.03 + alea(i) * 0.04})`;
        c.fillRect(alea(i + 3) * 512, alea(i + 7) * 512, 20 + alea(i + 9) * 80, 4 + alea(i + 11) * 20);
      }
    },
    true,
  );
}

// ------------------------------------------------------------------ Plaque « RÈGLE N°1 » (laiton sur bois sombre) et plaques de nombres
export function texPlaque(): THREE.CanvasTexture {
  return texture("plaque", 1024, 352, (c) => {
    c.fillStyle = "#3B2416";
    rr(c, 0, 0, 1024, 352, 26);
    c.fill();
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = `rgba(20,10,4,${0.15 + alea(i) * 0.15})`;
      c.lineWidth = 2;
      c.beginPath();
      const y = alea(i + 4) * 352;
      c.moveTo(0, y);
      c.bezierCurveTo(300, y + 6, 700, y - 6, 1024, y + 3);
      c.stroke();
    }
    c.strokeStyle = "#D9A93C";
    c.lineWidth = 14;
    rr(c, 20, 20, 984, 312, 18);
    c.stroke();
    c.strokeStyle = "#8B6420";
    c.lineWidth = 4;
    rr(c, 36, 36, 952, 280, 12);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 188px ${POLICE}`;
    c.fillStyle = "#6A4510";
    c.fillText("RÈGLE N°1", 518, 186);
    c.fillStyle = "#F2C95A";
    c.fillText("RÈGLE N°1", 512, 176);
    c.fillStyle = "#FFE7A0";
    c.globalAlpha = 0.35;
    c.fillText("RÈGLE N°1", 509, 172);
    c.globalAlpha = 1;
  });
}

/** Plaque de laiton gravée d'un nombre (« 1,60 »). 2 : 1. */
export function texNombre(texte: string): THREE.CanvasTexture {
  return texture(`nombre-${texte}`, 512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 256);
    g.addColorStop(0, "#E8C36A");
    g.addColorStop(0.5, "#C9993A");
    g.addColorStop(1, "#E3BC63");
    c.fillStyle = g;
    rr(c, 0, 0, 512, 256, 28);
    c.fill();
    c.strokeStyle = "#6E4B12";
    c.lineWidth = 10;
    rr(c, 14, 14, 484, 228, 20);
    c.stroke();
    c.fillStyle = "#2A1A08";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 150px ${POLICE}`;
    c.fillText(texte, 256, 134);
    for (const [x, y] of [[34, 34], [478, 34], [34, 222], [478, 222]] as Array<[number, number]>) {
      c.fillStyle = "#6E4B12";
      c.beginPath();
      c.arc(x, y, 8, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Étiquette flottante (pilule sombre, texte crème) : hauteurs « 1,60 m », âges « 3 ans ». 2 : 1. */
export function texEtiquette(texte: string): THREE.CanvasTexture {
  return texture(`etiquette-${texte}`, 512, 224, (c) => {
    c.fillStyle = "rgba(34,20,10,0.78)";
    rr(c, 8, 8, 496, 208, 100);
    c.fill();
    c.strokeStyle = "#F0C860";
    c.lineWidth = 8;
    rr(c, 8, 8, 496, 208, 100);
    c.stroke();
    c.fillStyle = "#FFF1CC";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${texte.length > 6 ? 98 : 124}px ${POLICE}`;
    c.fillText(texte, 256, 116);
  });
}

/** Graduation fine de la colonne centrale : de 1,30 m (bas) à 1,80 m (haut), un trait par centimètre. Carré. */
export function texGraduation(): THREE.CanvasTexture {
  return texture("graduation", 1024, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 1024, 0);
    g.addColorStop(0, "#C79A3C");
    g.addColorStop(0.5, "#EBC768");
    g.addColorStop(1, "#C79A3C");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "#2A1A08";
    c.textBaseline = "middle";
    for (let cm = 130; cm <= 180; cm++) {
      const y = 1024 - ((cm - 130) / 50) * 1000 - 12;
      const long = cm % 10 === 0;
      const mid = cm % 5 === 0;
      const w = long ? 300 : mid ? 200 : 120;
      c.fillRect(0, y - (long ? 3 : 1.5), w, long ? 6 : 3);
      c.fillRect(1024 - w, y - (long ? 3 : 1.5), w, long ? 6 : 3);
      if (long) {
        c.font = `900 84px ${POLICE}`;
        c.textAlign = "center";
        c.fillText(`${Math.floor(cm / 100)},${String(cm % 100).padStart(2, "0")}`, 512, y);
      }
    }
  });
}

/** Planches verticales avec un trait tous les 5 cm (motif d'un mètre de haut = 1,85 unité, répété). */
export function texPlanches(): THREE.CanvasTexture {
  return texture(
    "planches",
    512,
    512,
    (c) => {
      c.fillStyle = "#6B4527";
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i % 2 ? "rgba(255,220,160,0.07)" : "rgba(0,0,0,0.10)";
        c.fillRect(i * 128, 0, 128, 512);
        c.fillStyle = "rgba(20,10,4,0.5)";
        c.fillRect(i * 128, 0, 4, 512);
        for (let k = 0; k < 6; k++) {
          c.strokeStyle = "rgba(30,16,6,0.25)";
          c.lineWidth = 2;
          c.beginPath();
          const x = i * 128 + 14 + alea(i * 9 + k) * 100;
          c.moveTo(x, 0);
          c.bezierCurveTo(x + 6, 150, x - 5, 360, x + 2, 512);
          c.stroke();
        }
      }
      for (let cm = 0; cm < 100; cm += 5) {
        const y = 512 - (cm / 100) * 512;
        const long = cm % 10 === 0;
        c.fillStyle = "rgba(232,190,100,0.75)";
        c.fillRect(0, y - (long ? 2 : 1), long ? 70 : 40, long ? 4 : 2);
        c.fillRect(512 - (long ? 70 : 40), y - (long ? 2 : 1), long ? 70 : 40, long ? 4 : 2);
      }
    },
    true,
  );
}

// ------------------------------------------------------------------ Le cadre de porte : colonne du fils (montante) et de la mère (descendante)
function peintureVieille(c: CanvasRenderingContext2D) {
  const g = c.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, "#C8AB78");
  g.addColorStop(0.5, "#D5BB88");
  g.addColorStop(1, "#C2A370");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, CADRE_PX);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(${90 + alea(i) * 40},${60 + alea(i + 1) * 30},${30 + alea(i + 2) * 20},${0.04 + alea(i + 3) * 0.08})`;
    c.fillRect(alea(i + 5) * 512, alea(i + 9) * CADRE_PX, 14 + alea(i + 3) * 80, 3 + alea(i + 4) * 22);
  }
  for (let i = 0; i < 26; i++) {
    c.fillStyle = "rgba(70,44,22,0.35)";
    const x = alea(i * 3 + 1) * 480;
    const y = alea(i * 5 + 2) * CADRE_PX;
    c.beginPath();
    c.ellipse(x, y, 8 + alea(i) * 14, 4 + alea(i + 1) * 8, alea(i) * 3, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "rgba(60,36,16,0.35)";
  c.fillRect(0, 0, 14, CADRE_PX);
  c.fillRect(498, 0, 14, CADRE_PX);
}
function trait(c: CanvasRenderingContext2D, y: number, x0: number, x1: number, tour: number, texte: string, sens: 1 | -1) {
  c.strokeStyle = "#2E2724";
  c.lineWidth = 7;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x0, y);
  c.bezierCurveTo(x0 + 60, y + tour, x1 - 60, y - tour, x1, y + tour * 0.4);
  c.stroke();
  c.fillStyle = "#2E2724";
  c.font = MANUSCRIT.replace("1px", "42px");
  c.textAlign = sens === 1 ? "left" : "right";
  c.textBaseline = "alphabetic";
  c.fillText(texte, sens === 1 ? x0 + 6 : x1 - 6, y - 14);
}
const MOIS = ["mars", "mai", "juin", "juil.", "sept.", "oct.", "nov.", "déc.", "janv.", "fév.", "avril", "mai", "juin"];
/** Colonne du fils : traits de plus en plus hauts, annotés « 7 ans » (jamais plus de 1,59 m). */
export function texCadreFils(): THREE.CanvasTexture {
  return texture("cadre-fils", 512, CADRE_PX, (c) => {
    peintureVieille(c);
    H_FILS.forEach((h, i) => {
      const y = pxCadre(h);
      trait(c, y, 40, 300, (alea(i * 5) - 0.5) * 8, i === 0 ? "naissance" : `${i} an${i > 1 ? "s" : ""} · ${MOIS[i]}`, 1);
    });
    c.fillStyle = "#2E2724";
    c.font = MANUSCRIT.replace("1px", "36px");
    c.textAlign = "left";
    c.fillText("moi", 40, 90);
  });
}
/** Colonne de la mère : traits de plus en plus bas, de 2 m 57 (tout en haut) à 1 m 48. */
export function texCadreMere(): THREE.CanvasTexture {
  return texture("cadre-mere", 512, CADRE_PX, (c) => {
    peintureVieille(c);
    H_MERE.forEach((h, i) => {
      const y = pxCadre(h);
      trait(c, y, 212, 472, (alea(i * 7 + 2) - 0.5) * 8, i === 0 ? "" : `${i} an${i > 1 ? "s" : ""} · ${MOIS[i]}`, -1);
    });
    c.fillStyle = "#2E2724";
    c.font = MANUSCRIT.replace("1px", "36px");
    c.textAlign = "right";
    c.fillText("maman", 472, 90);
  });
}
/** « 2 m 57 » tout en haut de la colonne de la mère : trait appuyé, grand chiffre au crayon gras. 2 : 1. */
export function tex257(): THREE.CanvasTexture {
  return texture("t257", 640, 320, (c) => {
    c.fillStyle = "rgba(0,0,0,0)";
    c.fillRect(0, 0, 640, 320);
    c.strokeStyle = "#2A211D";
    c.lineCap = "round";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(60, 270);
    c.bezierCurveTo(200, 276, 440, 264, 590, 272);
    c.stroke();
    c.fillStyle = "#2A211D";
    c.font = MANUSCRIT.replace("1px", "150px").replace("600", "900");
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.fillText("2 m 57", 320, 220);
    c.font = MANUSCRIT.replace("1px", "52px");
    c.fillText("naissance", 320, 60);
  });
}

// ------------------------------------------------------------------ Chambre : dessins d'enfant, panneau « PIEDS NUS », bannière, cadran
/** Quatre dessins au crayon de cire punaisés : la maison, maman GÉANTE et le petit, un chat, un soleil. 2 : 1. */
export function texDessins(): THREE.CanvasTexture {
  return texture("dessins", 1024, 512, (c) => {
    const feuille = (x: number, y: number, w: number, h: number, a: number, dessin: () => void) => {
      c.save();
      c.translate(x + w / 2, y + h / 2);
      c.rotate(a);
      c.translate(-w / 2, -h / 2);
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.fillRect(6, 8, w, h);
      c.fillStyle = "#F5ECD2";
      c.fillRect(0, 0, w, h);
      c.beginPath();
      c.rect(0, 0, w, h);
      c.clip();
      c.lineCap = "round";
      c.lineJoin = "round";
      dessin();
      c.restore();
    };
    c.fillStyle = "rgba(0,0,0,0)";
    c.fillRect(0, 0, 1024, 512);
    // 1 : maison et soleil
    feuille(10, 20, 240, 300, -0.05, () => {
      c.strokeStyle = "#E8A21E";
      c.lineWidth = 9;
      c.beginPath();
      c.arc(180, 70, 30, 0, Math.PI * 2);
      for (let k = 0; k < 8; k++) {
        c.moveTo(180 + Math.cos(k * 0.785) * 40, 70 + Math.sin(k * 0.785) * 40);
        c.lineTo(180 + Math.cos(k * 0.785) * 58, 70 + Math.sin(k * 0.785) * 58);
      }
      c.stroke();
      c.strokeStyle = "#B5532E";
      c.lineWidth = 10;
      c.strokeRect(50, 150, 130, 110);
      c.beginPath();
      c.moveTo(40, 150);
      c.lineTo(115, 90);
      c.lineTo(190, 150);
      c.stroke();
      c.strokeStyle = "#3C78B5";
      c.strokeRect(95, 190, 40, 70);
    });
    // 2 : maman GÉANTE (plus haute que la maison) et le petit garçon
    feuille(270, 6, 300, 420, 0.04, () => {
      c.strokeStyle = "#7A3B5E";
      c.lineWidth = 12;
      c.beginPath();
      c.moveTo(140, 30);
      c.arc(140, 56, 26, -Math.PI / 2, Math.PI * 1.5);
      c.moveTo(140, 82);
      c.lineTo(140, 230);
      c.moveTo(60, 380);
      c.lineTo(140, 150);
      c.lineTo(220, 380);
      c.moveTo(140, 130);
      c.lineTo(80, 200);
      c.moveTo(140, 130);
      c.lineTo(200, 190);
      c.stroke();
      c.strokeStyle = "#D79A2B";
      c.lineWidth = 10;
      c.beginPath();
      c.arc(235, 352, 14, 0, Math.PI * 2);
      c.moveTo(235, 366);
      c.lineTo(235, 392);
      c.moveTo(235, 376);
      c.lineTo(212, 345);
      c.stroke();
      c.strokeStyle = "#B5532E";
      c.lineWidth = 6;
      c.strokeRect(236, 340, 56, 60);
    });
    // 3 : un chat
    feuille(590, 30, 200, 240, 0.06, () => {
      c.strokeStyle = "#555";
      c.lineWidth = 9;
      c.beginPath();
      c.ellipse(100, 160, 60, 40, 0, 0, Math.PI * 2);
      c.moveTo(70, 112);
      c.lineTo(60, 70);
      c.lineTo(95, 100);
      c.moveTo(115, 100);
      c.lineTo(140, 70);
      c.lineTo(145, 118);
      c.moveTo(158, 180);
      c.bezierCurveTo(210, 170, 200, 110, 180, 120);
      c.stroke();
    });
    // 4 : fleurs
    feuille(810, 12, 200, 300, -0.07, () => {
      for (const [x, col] of [[60, "#C0392B"], [110, "#E8A21E"], [155, "#3C78B5"]] as Array<[number, string]>) {
        c.strokeStyle = "#4F8A3C";
        c.lineWidth = 8;
        c.beginPath();
        c.moveTo(x, 280);
        c.lineTo(x + 6, 150);
        c.stroke();
        c.strokeStyle = col;
        c.lineWidth = 9;
        c.beginPath();
        c.arc(x + 6, 130, 22, 0, Math.PI * 2);
        c.stroke();
      }
    });
    // bande de crayons de taille en bas : la hauteur de l'enfant d'année en année (traits colorés)
    feuille(40, 330, 940, 160, 0.01, () => {
      c.strokeStyle = "#7A3B5E";
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(20, 130);
      for (let i = 0; i < 10; i++) c.lineTo(20 + i * 96, 130 - i * 8);
      c.stroke();
      c.strokeStyle = "#D79A2B";
      c.beginPath();
      c.moveTo(20, 130);
      for (let i = 0; i < 10; i++) c.lineTo(20 + i * 96, 130 - i * 12);
      c.stroke();
    });
  });
}

/** Panneau « PIEDS NUS » : empreinte de pied (cinq orteils) et lettres rouille. 3 : 2. */
export function texPiedsNus(): THREE.CanvasTexture {
  return texture("pieds-nus", 768, 512, (c) => {
    c.fillStyle = "#E9D9AE";
    rr(c, 0, 0, 768, 512, 26);
    c.fill();
    c.strokeStyle = "#8A3A1E";
    c.lineWidth = 16;
    rr(c, 14, 14, 740, 484, 18);
    c.stroke();
    // empreinte de pied
    c.fillStyle = "#3B2416";
    c.save();
    c.translate(210, 230);
    c.beginPath();
    c.ellipse(0, 40, 62, 112, -0.08, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(-8, 150, 44, 34, 0, 0, Math.PI * 2);
    c.fill();
    for (const [x, y, r] of [[-60, -86, 18], [-34, -112, 17], [-4, -122, 16], [24, -112, 15], [50, -92, 13]] as Array<[number, number, number]>) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    c.fillStyle = "#8A3A1E";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 118px ${POLICE}`;
    c.fillText("PIEDS", 520, 190);
    c.fillText("NUS", 520, 330);
  });
}

/** Bannière de la ville : rouille, bordure d'or, règle graduée verticale. 1 : 3. */
export function texBanniere(): THREE.CanvasTexture {
  return texture("banniere", 256, 768, (c) => {
    c.fillStyle = "#A9482A";
    c.fillRect(0, 0, 256, 768);
    c.fillStyle = "#7E2F18";
    c.fillRect(0, 0, 256, 14);
    c.strokeStyle = "#E3B04A";
    c.lineWidth = 12;
    c.strokeRect(14, 14, 228, 740);
    // règle graduée
    c.fillStyle = "#F0D590";
    c.fillRect(100, 110, 56, 520);
    c.fillStyle = "#4A2A12";
    for (let i = 0; i <= 26; i++) c.fillRect(100, 110 + i * 20, i % 5 === 0 ? 40 : 22, i % 5 === 0 ? 6 : 3);
    c.fillStyle = "#E3B04A";
    c.beginPath();
    c.arc(128, 70, 26, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#7E2F18";
    c.beginPath();
    c.arc(128, 70, 11, 0, Math.PI * 2);
    c.fill();
  });
}

/** Cadran de la tour de l'hôtel de ville : crème, chiffres romains en traits, aiguilles. Carré. */
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 512, 512, (c) => {
    c.fillStyle = "#4A2E1E";
    c.beginPath();
    c.arc(256, 256, 250, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F2E3BA";
    c.beginPath();
    c.arc(256, 256, 226, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#3B2416";
    c.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      c.lineWidth = i % 3 === 0 ? 16 : 8;
      const a = (i * Math.PI) / 6;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * 180, 256 - Math.cos(a) * 180);
      c.lineTo(256 + Math.sin(a) * 216, 256 - Math.cos(a) * 216);
      c.stroke();
    }
    c.lineWidth = 18;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(256 + Math.sin(2.5) * 100, 256 - Math.cos(2.5) * 100);
    c.stroke();
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(256 + Math.sin(0.5) * 160, 256 - Math.cos(0.5) * 160);
    c.stroke();
  });
}

/** Nappe vichy rouge et crème (disque de table). */
export function texNappe(): THREE.CanvasTexture {
  return texture("nappe", 256, 256, (c) => {
    c.fillStyle = "#F0E2BE";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(186,60,40,0.55)";
    for (let i = 0; i < 8; i++) {
      c.fillRect(i * 32, 0, 16, 256);
      c.fillRect(0, i * 32, 256, 16);
    }
  });
}
/** Tapis tressé : anneaux rouille, crème, moutarde. */
export function texTapis(): THREE.CanvasTexture {
  return texture("tapis", 256, 256, (c) => {
    const cols = ["#A9482A", "#E8D3A0", "#C98A3E", "#6B3A22", "#E8D3A0", "#A9482A"];
    for (let i = 0; i < 6; i++) {
      c.fillStyle = cols[i];
      c.beginPath();
      c.arc(128, 128, 126 - i * 21, 0, Math.PI * 2);
      c.fill();
    }
  });
}
/** Rideau à carreaux et motifs (cuisine). */
export function texRideau(): THREE.CanvasTexture {
  return texture("rideau", 256, 512, (c) => {
    c.fillStyle = "#E8D7A8";
    c.fillRect(0, 0, 256, 512);
    c.fillStyle = "rgba(169,72,42,0.55)";
    for (let i = 0; i < 6; i++) c.fillRect(i * 48 - 8, 0, 20, 512);
    for (let j = 0; j < 12; j++) c.fillRect(0, j * 48, 256, 12);
    c.fillStyle = "rgba(60,30,10,0.12)";
    for (let i = 0; i < 6; i++) c.fillRect(i * 48 + 24, 0, 6, 512);
  });
}
/** Étoile de l'ordre du marché : tissu rayé de l'auvent (rayures verticales). */
export function texAuvent(): THREE.CanvasTexture {
  return texture(
    "auvent",
    128,
    128,
    (c) => {
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i % 2 ? "#F0DDB0" : "#B5532E";
        c.fillRect(i * 32, 0, 32, 128);
      }
    },
    true,
  );
}
