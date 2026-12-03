/**
 * « Faim-mémoire » — textures dessinées au canevas (police Inter, aucune image externe) : affiche « INTERDIT DE MANGER », étiquette du
 * distributeur de gélules, plaque du commissariat, plan de la ville, barrette en étoile, visage du père (bulle de souvenir), visage de la
 * petite Nina (bulle de la mère), nuage « ??? », visage vide au sourire poli, rais de store, enseigne de l'école. Tout est lisible :
 * grande taille, fort contraste.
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

/** Fourchette et couteau croisés, barrés d'un cercle rouge. Dessiné autour de (cx, cy), rayon r. */
function interdit(c: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  c.save();
  c.translate(cx, cy);
  c.fillStyle = "#2A2A2E";
  c.strokeStyle = "#2A2A2E";
  c.lineCap = "round";
  // fourchette (penchée à gauche)
  c.save();
  c.rotate(-0.55);
  c.lineWidth = r * 0.1;
  c.beginPath();
  c.moveTo(0, r * 0.1);
  c.lineTo(0, r * 0.62);
  c.stroke();
  for (const x of [-0.22, -0.075, 0.075, 0.22]) {
    c.beginPath();
    c.moveTo(x * r, -r * 0.62);
    c.lineTo(x * r, -r * 0.04);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(-0.22 * r, -r * 0.04);
  c.quadraticCurveTo(0, r * 0.2, 0.22 * r, -r * 0.04);
  c.stroke();
  c.restore();
  // couteau (penché à droite)
  c.save();
  c.rotate(0.55);
  rr(c, -r * 0.1, -r * 0.62, r * 0.2, r * 0.7, r * 0.06);
  c.fill();
  c.lineWidth = r * 0.1;
  c.beginPath();
  c.moveTo(0, r * 0.1);
  c.lineTo(0, r * 0.62);
  c.stroke();
  c.restore();
  // cercle et barre rouges
  c.strokeStyle = "#C8261F";
  c.lineWidth = r * 0.16;
  c.beginPath();
  c.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  c.moveTo(-r * 0.65, -r * 0.65);
  c.lineTo(r * 0.65, r * 0.65);
  c.stroke();
  c.restore();
}

/** Affiche « INTERDIT DE MANGER » (papier beige sali, pictogramme rouge). Portrait 4 : 5. */
export function texAffiche(): THREE.CanvasTexture {
  return texture("affiche", 800, 1000, (c) => {
    c.fillStyle = "#D8D1BC";
    c.fillRect(0, 0, 800, 1000);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(${90 + alea(i) * 60},${80 + alea(i + 1) * 50},${60 + alea(i + 2) * 40},0.07)`;
      c.fillRect(alea(i + 5) * 800, alea(i + 9) * 1000, 10 + alea(i + 3) * 70, 4 + alea(i + 4) * 26);
    }
    c.fillStyle = "#1A1A1E";
    c.fillRect(0, 0, 800, 36);
    c.fillRect(0, 964, 800, 36);
    interdit(c, 400, 330, 270);
    c.fillStyle = "#1A1A1E";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 150px ${POLICE}`;
    c.fillText("INTERDIT", 400, 690);
    c.fillStyle = "#C8261F";
    c.font = `900 150px ${POLICE}`;
    c.fillText("DE MANGER", 400, 835);
    c.fillStyle = "#1A1A1E";
    c.font = `700 40px ${POLICE}`;
    c.fillText("LA POLICE CONTRÔLE LES ASSIETTES", 400, 930);
  });
}

/** Étiquette du distributeur de gélules : « GÉLULES », pictogramme de gélule grise. 2 : 1. */
export function texDistributeur(): THREE.CanvasTexture {
  return texture("distributeur", 768, 384, (c) => {
    c.fillStyle = "#2E3338";
    rr(c, 0, 0, 768, 384, 30);
    c.fill();
    c.fillStyle = "#D9D6CB";
    rr(c, 16, 16, 736, 352, 22);
    c.fill();
    // gélule
    c.save();
    c.translate(160, 192);
    c.rotate(-0.5);
    c.fillStyle = "#9CA2A8";
    rr(c, -110, -48, 110, 96, 48);
    c.fill();
    c.fillStyle = "#555B62";
    rr(c, 0, -48, 110, 96, 48);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.45)";
    rr(c, -92, -34, 80, 16, 8);
    c.fill();
    c.restore();
    c.fillStyle = "#1E2226";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.font = `900 118px ${POLICE}`;
    c.fillText("GÉLULES", 290, 150);
    c.font = `700 52px ${POLICE}`;
    c.fillStyle = "#4A5056";
    c.fillText("RATION GRISE · SANS GOÛT", 290, 262);
  });
}

/** Plaque du commissariat : bleu marine, lettres blanches. 4 : 1. */
export function texCommissariat(): THREE.CanvasTexture {
  return texture("commissariat", 1280, 320, (c) => {
    c.fillStyle = "#16213F";
    rr(c, 0, 0, 1280, 320, 30);
    c.fill();
    c.strokeStyle = "#E4E9F4";
    c.lineWidth = 12;
    rr(c, 18, 18, 1244, 284, 22);
    c.stroke();
    c.fillStyle = "#F4F7FF";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 168px ${POLICE}`;
    c.fillText("COMMISSARIAT", 640, 160);
  });
}

/** Enseigne de l'école. 4 : 1. */
export function texEcole(): THREE.CanvasTexture {
  return texture("ecole", 1024, 256, (c) => {
    c.fillStyle = "#3C4046";
    rr(c, 0, 0, 1024, 256, 24);
    c.fill();
    c.fillStyle = "#E8E2D0";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 170px ${POLICE}`;
    c.fillText("ÉCOLE", 512, 132);
  });
}

/** Plan de la ville punaisé au mur du commissariat : rues grises, îlots, punaises rouges. 6 : 5. */
export function texCarte(): THREE.CanvasTexture {
  return texture("carte", 768, 640, (c) => {
    c.fillStyle = "#CFC7AE";
    c.fillRect(0, 0, 768, 640);
    c.fillStyle = "#B9B096";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const x = 40 + i * 180 + alea(i * 3 + j) * 20;
      const y = 90 + j * 160 + alea(i + j * 5) * 16;
      c.fillRect(x, y, 140 - alea(i + j) * 20, 118 - alea(j + 2) * 14);
    }
    c.strokeStyle = "#7B7F84";
    c.lineWidth = 12;
    for (const x of [24, 204, 384, 564, 744]) {
      c.beginPath();
      c.moveTo(x, 60);
      c.lineTo(x + 8, 620);
      c.stroke();
    }
    for (const y of [70, 232, 392, 560]) {
      c.beginPath();
      c.moveTo(10, y);
      c.lineTo(758, y + 8);
      c.stroke();
    }
    c.strokeStyle = "#3C4046";
    c.lineWidth = 8;
    c.strokeRect(4, 4, 760, 632);
    c.fillStyle = "#24262A";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.font = `900 40px ${POLICE}`;
    c.fillText("PLAN DE LA VILLE", 24, 34);
    for (const [x, y] of [[120, 160], [300, 300], [480, 200], [610, 430], [210, 470], [660, 130]] as Array<[number, number]>) {
      c.fillStyle = "#C8261F";
      c.beginPath();
      c.arc(x, y, 17, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.55)";
      c.beginPath();
      c.arc(x - 5, y - 5, 5, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Barrette en étoile dorée (fond transparent) : étoile à cinq branches, bord ambré, reflet clair. Carrée. */
export function texEtoile(): THREE.CanvasTexture {
  return texture("etoile", 256, 256, (c) => {
    const pts = (R: number, r: number): Array<[number, number]> => {
      const out: Array<[number, number]> = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const k = i % 2 ? r : R;
        out.push([128 + Math.cos(a) * k, 134 + Math.sin(a) * k]);
      }
      return out;
    };
    const trace = (p: Array<[number, number]>) => {
      c.beginPath();
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
    };
    c.lineJoin = "round";
    trace(pts(122, 54));
    c.fillStyle = "#A8700A";
    c.fill();
    c.lineWidth = 14;
    c.strokeStyle = "#A8700A";
    c.stroke();
    trace(pts(108, 48));
    const g = c.createLinearGradient(40, 20, 210, 230);
    g.addColorStop(0, "#FFF0A0");
    g.addColorStop(0.5, "#FFC93A");
    g.addColorStop(1, "#E8960F");
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = "#FFE680";
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.75)";
    c.beginPath();
    c.moveTo(96, 86);
    c.lineTo(124, 36);
    c.lineTo(130, 90);
    c.closePath();
    c.fill();
  });
}

/** Visage du père de Nina (dans la bulle) : peau chaude, bonnet gris-bleu, barbe courte brune, sourire doux. Carré, fond transparent. */
export function texPere(): THREE.CanvasTexture {
  return texture("pere", 256, 256, (c) => {
    c.fillStyle = "#EBC09A";
    rr(c, 36, 40, 184, 196, 26);
    c.fill();
    c.fillStyle = "#5E7592";
    rr(c, 30, 14, 196, 82, 30);
    c.fill();
    c.fillStyle = "#4A5F79";
    c.fillRect(30, 76, 196, 22);
    c.fillStyle = "#6F4A2C";
    rr(c, 36, 156, 184, 82, 30);
    c.fill();
    c.fillStyle = "#EBC09A";
    rr(c, 76, 150, 104, 34, 14);
    c.fill();
    c.fillStyle = "#B3302A";
    rr(c, 98, 184, 60, 16, 8);
    c.fill();
    c.fillStyle = "#EBC09A";
    rr(c, 80, 168, 96, 14, 7);
    c.fill();
    c.fillStyle = "#6F4A2C";
    c.fillRect(66, 108, 48, 14);
    c.fillRect(142, 108, 48, 14);
    c.fillStyle = "#1E1812";
    for (const x of [92, 164]) {
      rr(c, x - 12, 122, 24, 34, 8);
      c.fill();
    }
    c.fillStyle = "rgba(255,255,255,0.9)";
    for (const x of [92, 164]) c.fillRect(x - 7, 126, 6, 8);
    c.fillStyle = "rgba(231,134,110,0.5)";
    for (const x of [70, 186]) {
      c.beginPath();
      c.arc(x, 168, 12, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Visage de la petite Nina (dans la bulle de sa mère) : tresses brunes, col moutarde, sourire. Carré, fond transparent. */
export function texNinaPetite(): THREE.CanvasTexture {
  return texture("nina-petite", 256, 256, (c) => {
    c.fillStyle = "#D1A02C";
    rr(c, 56, 206, 144, 46, 14);
    c.fill();
    c.fillStyle = "#6A4426";
    rr(c, 20, 100, 36, 130, 16);
    c.fill();
    rr(c, 200, 100, 36, 130, 16);
    c.fill();
    c.fillStyle = "#EBC09A";
    rr(c, 44, 34, 168, 178, 26);
    c.fill();
    c.fillStyle = "#6A4426";
    rr(c, 38, 18, 180, 62, 26);
    c.fill();
    c.fillRect(38, 56, 40, 40);
    c.fillRect(178, 56, 40, 40);
    c.fillStyle = "#1E1812";
    for (const x of [92, 164]) {
      rr(c, x - 13, 108, 26, 38, 9);
      c.fill();
    }
    c.fillStyle = "rgba(255,255,255,0.9)";
    for (const x of [92, 164]) c.fillRect(x - 8, 113, 7, 9);
    c.strokeStyle = "#B3302A";
    c.lineWidth = 11;
    c.lineCap = "round";
    c.beginPath();
    c.arc(128, 150, 36, Math.PI * 0.2, Math.PI * 0.8);
    c.stroke();
    c.fillStyle = "rgba(231,134,110,0.55)";
    for (const x of [66, 190]) {
      c.beginPath();
      c.arc(x, 164, 13, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Nuage « ??? » au-dessus de Nina (elle a oublié le prénom) : bulle de pensée grise et blanche. 8 : 5. */
export function texInterro(): THREE.CanvasTexture {
  return texture("interro", 640, 400, (c) => {
    const nuage = (x: number, y: number, couleur: string) => {
      c.fillStyle = couleur;
      for (const [dx, dy, r] of [[-170, 10, 82], [-70, -40, 100], [60, -48, 104], [170, 4, 86], [-20, 40, 92], [100, 44, 80]] as Array<[number, number, number]>) {
        c.beginPath();
        c.arc(x + dx, y + dy, r, 0, Math.PI * 2);
        c.fill();
      }
      c.fillRect(x - 170, y - 10, 340, 80);
    };
    nuage(320, 168, "#3C4046");
    nuage(320, 160, "#F1EEE4");
    c.fillStyle = "#F1EEE4";
    c.strokeStyle = "#3C4046";
    c.lineWidth = 8;
    for (const [x, y, r] of [[330, 326, 26], [352, 370, 15]] as Array<[number, number, number]>) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.fillStyle = "#24262A";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 190px ${POLICE}`;
    c.fillText("???", 320, 168);
  });
}

/** Visage poli et vide de la mère : peau, grands yeux blancs sans regard, petit sourire de politesse. Carré, opaque (recouvre le décalque). */
export function texMereVide(): THREE.CanvasTexture {
  return texture("mere-vide", 256, 256, (c) => {
    c.fillStyle = "#E3B995";
    c.fillRect(0, 0, 256, 256);
    for (const x of [84, 172]) {
      c.fillStyle = "#F4F3EE";
      rr(c, x - 22, 82, 44, 66, 14);
      c.fill();
      c.fillStyle = "#17171C";
      rr(c, x - 6, 108, 12, 15, 4);
      c.fill();
    }
    c.fillStyle = "#17171C";
    for (const [x, a] of [[84, -0.08], [172, 0.08]] as Array<[number, number]>) {
      c.save();
      c.translate(x, 62);
      c.rotate(a);
      rr(c, -23, -5, 46, 10, 4);
      c.fill();
      c.restore();
    }
    // petit sourire poli, figé, un peu trop régulier
    c.strokeStyle = "#17171C";
    c.lineWidth = 9;
    c.lineCap = "round";
    c.beginPath();
    c.arc(128, 168, 46, Math.PI * 0.28, Math.PI * 0.72);
    c.stroke();
    c.fillStyle = "rgba(210,150,130,0.35)";
    for (const x of [60, 196]) {
      c.beginPath();
      c.arc(x, 176, 12, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Visage chaleureux de la mère dans le souvenir (même visage vivant) : yeux brillants, vrai sourire. Carré, opaque. */
export function texMereVivante(): THREE.CanvasTexture {
  return texture("mere-vivante", 256, 256, (c) => {
    c.fillStyle = "#E3B995";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#17171C";
    for (const x of [84, 172]) {
      rr(c, x - 14, 96, 28, 46, 12);
      c.fill();
    }
    c.fillStyle = "rgba(255,255,255,0.92)";
    for (const x of [84, 172]) c.fillRect(x - 8, 102, 8, 11);
    c.fillStyle = "#17171C";
    for (const [x, a] of [[84, -0.18], [172, 0.18]] as Array<[number, number]>) {
      c.save();
      c.translate(x, 68);
      c.rotate(a);
      rr(c, -22, -5, 44, 10, 4);
      c.fill();
      c.restore();
    }
    c.fillStyle = "#8E2A24";
    c.beginPath();
    c.moveTo(80, 164);
    c.quadraticCurveTo(128, 232, 176, 164);
    c.closePath();
    c.fill();
    c.fillStyle = "#F6EFE4";
    c.fillRect(100, 166, 56, 12);
    c.fillStyle = "rgba(226,130,110,0.55)";
    for (const x of [58, 198]) {
      c.beginPath();
      c.arc(x, 170, 16, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/** Rais de lumière à travers un store vénitien : bandes claires horizontales sur fond transparent. */
export function texStores(): THREE.CanvasTexture {
  return texture("stores", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      const g = c.createLinearGradient(0, i * 32, 0, i * 32 + 22);
      g.addColorStop(0, "rgba(255,255,255,0.0)");
      g.addColorStop(0.2, "rgba(255,255,255,0.9)");
      g.addColorStop(0.8, "rgba(255,255,255,0.9)");
      g.addColorStop(1, "rgba(255,255,255,0.0)");
      c.fillStyle = g;
      c.fillRect(0, i * 32 + 3, 256, 22);
    }
  });
}

/** Traits de crayon (jours de famine) : petits bâtons groupés par cinq sur un mur. Fond transparent. */
export function texJours(): THREE.CanvasTexture {
  return texture("jours", 512, 256, (c) => {
    c.strokeStyle = "#3A2A1C";
    c.lineWidth = 7;
    c.lineCap = "round";
    for (let g = 0; g < 4; g++) {
      const x0 = 30 + g * 122;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.moveTo(x0 + k * 18, 40 + alea(g * 7 + k) * 8);
        c.lineTo(x0 + k * 18 + alea(g + k) * 4, 130 + alea(g * 3 + k) * 8);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(x0 - 10, 120);
      c.lineTo(x0 + 66, 52);
      c.stroke();
    }
    for (let g = 0; g < 4; g++) {
      const x0 = 30 + g * 122;
      for (let k = 0; k < (g < 3 ? 4 : 2); k++) {
        c.beginPath();
        c.moveTo(x0 + k * 18, 160 + alea(g * 5 + k) * 8);
        c.lineTo(x0 + k * 18 + alea(g + k * 2) * 4, 235);
        c.stroke();
      }
      if (g < 3) {
        c.beginPath();
        c.moveTo(x0 - 10, 226);
        c.lineTo(x0 + 66, 168);
        c.stroke();
      }
    }
  });
}
