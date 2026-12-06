/**
 * Lieu « chambre » — textures dessinées au canevas (aucune image externe) : dessins d'enfant (la maison, la famille, le petit frère et sa balle, la mère, le narrateur…),
 * dernière lettre (les phrases exactes du récit), dos de la dernière enveloppe (cachet de cire, date), carreaux de lumière de la fenêtre au sol, cartes des dix règles.
 */
import * as THREE from "three";

const POLICE = `"Inter", Arial, sans-serif`;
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
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Papier ancien : fond crème, taches, bords brunis, plis. */
function papier(c: CanvasRenderingContext2D, w: number, h: number, base: string, bord: string, graine: number) {
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 38; i++) {
    c.fillStyle = `rgba(150,110,60,${0.03 + al(i + graine) * 0.05})`;
    c.beginPath();
    c.arc(al(i * 3 + graine) * w, al(i * 5 + graine) * h, 14 + al(i * 7 + graine) * 60, 0, Math.PI * 2);
    c.fill();
  }
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, bord);
  g.addColorStop(0.07, "rgba(0,0,0,0)");
  g.addColorStop(0.93, "rgba(0,0,0,0)");
  g.addColorStop(1, bord);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const g2 = c.createLinearGradient(0, 0, 0, h);
  g2.addColorStop(0, bord);
  g2.addColorStop(0.06, "rgba(0,0,0,0)");
  g2.addColorStop(0.94, "rgba(0,0,0,0)");
  g2.addColorStop(1, bord);
  c.fillStyle = g2;
  c.fillRect(0, 0, w, h);
}

/** Gribouillis d'écriture cursive (boucles et jambages) sur une ligne : lisible comme « un mot manuscrit » sans en dire un. */
function ecriture(c: CanvasRenderingContext2D, x: number, y: number, largeur: number, haut: number, graine: number, epais = 5) {
  c.strokeStyle = "#2B2118";
  c.lineWidth = epais;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(x, y);
  let px = x;
  const pas = haut * 0.55;
  let k = 0;
  while (px < x + largeur) {
    const a = al(graine + k);
    const montee = a > 0.55;
    const nx = px + pas * (0.8 + a * 0.6);
    const hh = haut * (montee ? 0.5 + a * 0.5 : 0.3 + a * 0.2);
    c.bezierCurveTo(px + pas * 0.2, y - hh, px + pas * 0.6, y - hh * 0.9, px + pas * 0.65, y + 2);
    c.bezierCurveTo(px + pas * 0.75, y + haut * 0.12, nx - pas * 0.1, y + haut * 0.12, nx, y);
    px = nx;
    k++;
  }
  c.stroke();
}

/** Dernière lettre (3:4) : les phrases exactes du récit (« Mon fils, ton frère n'est pas le seul que tu as oublié… »). */
const LIGNES_DERNIERE = [
  "Mon fils,",
  "ton frère n'est pas le seul",
  "que tu as oublié.",
  "Le jour où je suis partie,",
  "tu m'as demandé de te",
  "laisser tranquille.",
  "Tu ne voulais plus souffrir.",
  "Alors j'ai accepté de devenir",
  "un souvenir plutôt",
  "qu'une présence.",
];
export function texDerniereLettre(): THREE.CanvasTexture {
  return texture("derniere-lettre", 720, 960, (c) => {
    papier(c, 720, 960, "#F3EACD", "rgba(130,90,40,0.38)", 23);
    c.strokeStyle = "rgba(100,70,30,0.2)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 330);
    c.lineTo(720, 322);
    c.moveTo(0, 650);
    c.lineTo(720, 656);
    c.stroke();
    c.fillStyle = "#2B2118";
    LIGNES_DERNIERE.forEach((l, i) => {
      c.save();
      c.font = `italic ${i === 0 ? 600 : 500} ${i === 0 ? 54 : 45}px ${POLICE}`;
      c.translate(62 + (i % 3) * 4, 118 + i * 74 + (i > 0 ? 20 : 0));
      c.rotate((al(i * 2 + 9) - 0.5) * 0.014);
      c.fillText(l, 0, 0);
      c.restore();
    });
    ecriture(c, 440, 905, 200, 54, 91, 4);
  });
}

/** Dos d'enveloppe : rabat fermé avec cachet de cire rouge (la dernière lettre, vue de dessus) et petite écriture de date (gribouillis). */
export function texDerniereEnveloppe(): THREE.CanvasTexture {
  return texture("derniere-enveloppe", 960, 640, (c) => {
    papier(c, 960, 640, "#EADFC2", "rgba(120,80,30,0.45)", 31);
    c.strokeStyle = "rgba(110,80,40,0.4)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(480, 330);
    c.lineTo(960, 0);
    c.stroke();
    // cachet de cire
    c.fillStyle = "#8E2A28";
    c.beginPath();
    c.arc(480, 330, 62, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#A8403A";
    c.beginPath();
    c.arc(474, 322, 46, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#7A2020";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(480, 330, 34, 0, Math.PI * 2);
    c.stroke();
    // date manuscrite (gribouillis de chiffres) sous le rabat
    ecriture(c, 300, 500, 360, 70, 51, 6);
    ecriture(c, 370, 570, 220, 44, 62, 4);
  });
}


/** Dessin d'enfant au crayon de couleur. Types : 0 maison et soleil, 1 la famille (mère verte, narrateur bleu, petit frère corail), 2 le petit frère et sa balle rouge,
 *  3 la mère (cardigan vert, cœur), 4 le narrateur (autoportrait bleu), 5 deux garçons main dans la main, 6 arc-en-ciel, 7 tricycle, 8 soleil et chat, 9 bateau. */
export function texDessin(type: number): THREE.CanvasTexture {
  return texture(`dessin-${type}`, 400, 520, (c) => {
    papier(c, 400, 520, type % 3 === 0 ? "#F6F0DC" : type % 3 === 1 ? "#F1EAD2" : "#F8F2E2", "rgba(120,90,40,0.3)", 40 + type);
    c.lineCap = "round";
    c.lineJoin = "round";
    const trait = (col: string, w = 8) => {
      c.strokeStyle = col;
      c.lineWidth = w;
    };
    const rond = (x: number, y: number, r: number, col: string, plein = false) => {
      trait(col);
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      if (plein) {
        c.fillStyle = col;
        c.fill();
      }
      c.stroke();
    };
    const soleil = (x: number, y: number, r: number) => {
      rond(x, y, r, "#E0A82E");
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * (r + 12), y + Math.sin(a) * (r + 12));
        c.lineTo(x + Math.cos(a) * (r + 34), y + Math.sin(a) * (r + 34));
        c.stroke();
      }
    };
    const bonhomme = (x: number, base: number, h: number, col: string, jupe = false) => {
      const k = h / 150;
      rond(x, base - h * 0.9, 26 * k, col);
      trait(col);
      c.beginPath();
      c.moveTo(x, base - h * 0.9 + 26 * k);
      c.lineTo(x, base - h * 0.35);
      c.moveTo(x - 40 * k, base - h * 0.62);
      c.lineTo(x + 40 * k, base - h * 0.62);
      if (jupe) {
        c.moveTo(x, base - h * 0.5);
        c.lineTo(x - 30 * k, base - h * 0.3);
        c.lineTo(x + 30 * k, base - h * 0.3);
        c.closePath();
      }
      c.moveTo(x, base - h * 0.35);
      c.lineTo(x - 26 * k, base);
      c.moveTo(x, base - h * 0.35);
      c.lineTo(x + 26 * k, base);
      c.stroke();
    };
    const sol = (y: number) => {
      trait("#4E9A44", 7);
      c.beginPath();
      c.moveTo(16, y);
      c.lineTo(384, y);
      c.stroke();
    };
    if (type === 0) {
      trait("#C9553A");
      c.strokeRect(100, 270, 200, 150);
      c.beginPath();
      c.moveTo(84, 272);
      c.lineTo(200, 170);
      c.lineTo(316, 272);
      c.stroke();
      trait("#3A6FB0");
      c.strokeRect(128, 310, 54, 54);
      c.strokeRect(232, 320, 46, 100);
      soleil(330, 90, 32);
      sol(420);
    } else if (type === 1) {
      bonhomme(112, 430, 200, "#2F6B4A", true);
      bonhomme(230, 430, 140, "#3A6FB0");
      bonhomme(318, 430, 96, "#D86A5A");
      soleil(70, 80, 28);
      sol(430);
      trait("#C9553A", 6);
      c.beginPath();
      c.moveTo(150, 340);
      c.lineTo(194, 340);
      c.moveTo(262, 360);
      c.lineTo(290, 360);
      c.stroke();
    } else if (type === 2) {
      bonhomme(150, 420, 150, "#D86A5A");
      rond(280, 370, 44, "#C2312B", true);
      trait("#F6F0DC", 6);
      c.beginPath();
      c.arc(280, 370, 26, 3.6, 5.0);
      c.stroke();
      soleil(320, 90, 30);
      sol(430);
    } else if (type === 3) {
      bonhomme(200, 450, 260, "#2F6B4A", true);
      trait("#6B4226", 10);
      c.beginPath();
      c.moveTo(214, 150);
      c.bezierCurveTo(260, 200, 250, 270, 236, 330);
      c.stroke();
      trait("#C2312B", 7);
      c.beginPath();
      c.moveTo(200, 238);
      c.bezierCurveTo(176, 212, 150, 244, 200, 274);
      c.bezierCurveTo(250, 244, 224, 212, 200, 238);
      c.stroke();
      soleil(72, 76, 24);
    } else if (type === 4) {
      bonhomme(200, 450, 250, "#3A6FB0");
      trait("#4A3022", 9);
      c.beginPath();
      c.arc(200, 450 - 250 * 0.9 - 6, 34, Math.PI * 1.05, Math.PI * 1.95);
      c.stroke();
      trait("#9AA0AC", 8);
      c.beginPath();
      c.moveTo(168, 450 - 250 * 0.9 + 36);
      c.lineTo(236, 450 - 250 * 0.9 + 36);
      c.stroke();
      soleil(322, 84, 26);
      sol(450);
    } else if (type === 5) {
      bonhomme(140, 430, 190, "#3A6FB0");
      bonhomme(260, 430, 120, "#D86A5A");
      trait("#6A5A48", 7);
      c.beginPath();
      c.moveTo(178, 330);
      c.lineTo(226, 350);
      c.stroke();
      soleil(330, 80, 24);
      sol(430);
    } else if (type === 6) {
      const cols = ["#C2312B", "#E0792E", "#E0A82E", "#4E9A44", "#3A6FB0", "#7A4AB0"];
      cols.forEach((col, i) => {
        trait(col, 14);
        c.beginPath();
        c.arc(200, 380, 170 - i * 20, Math.PI, Math.PI * 2);
        c.stroke();
      });
      trait("#B7C6D8", 12);
      c.beginPath();
      c.moveTo(20, 400);
      c.bezierCurveTo(70, 360, 110, 420, 150, 380);
      c.moveTo(250, 400);
      c.bezierCurveTo(290, 360, 330, 420, 380, 380);
      c.stroke();
    } else if (type === 7) {
      trait("#C2312B", 9);
      rond(130, 400, 50, "#C2312B");
      rond(290, 420, 30, "#C2312B");
      rond(340, 420, 30, "#C2312B");
      trait("#3A6FB0", 9);
      c.beginPath();
      c.moveTo(130, 400);
      c.lineTo(180, 300);
      c.lineTo(310, 330);
      c.lineTo(300, 420);
      c.moveTo(180, 300);
      c.lineTo(150, 270);
      c.lineTo(104, 270);
      c.stroke();
      soleil(320, 90, 26);
      sol(452);
    } else if (type === 8) {
      soleil(110, 100, 36);
      trait("#6A5A48", 8);
      c.beginPath();
      c.ellipse(220, 360, 80, 60, 0, 0, Math.PI * 2);
      c.moveTo(170, 316);
      c.lineTo(160, 270);
      c.lineTo(198, 300);
      c.moveTo(250, 306);
      c.lineTo(274, 260);
      c.lineTo(290, 310);
      c.stroke();
      rond(194, 350, 6, "#2B2118", true);
      rond(246, 350, 6, "#2B2118", true);
      sol(440);
    } else {
      trait("#3A6FB0", 9);
      c.beginPath();
      c.moveTo(70, 340);
      c.lineTo(330, 340);
      c.lineTo(290, 410);
      c.lineTo(110, 410);
      c.closePath();
      c.moveTo(200, 340);
      c.lineTo(200, 160);
      c.stroke();
      trait("#C9553A", 9);
      c.beginPath();
      c.moveTo(200, 170);
      c.lineTo(290, 300);
      c.lineTo(200, 300);
      c.closePath();
      c.stroke();
      trait("#8FB4D8", 7);
      c.beginPath();
      c.moveTo(20, 440);
      c.bezierCurveTo(100, 410, 160, 470, 240, 436);
      c.bezierCurveTo(300, 410, 340, 460, 384, 436);
      c.stroke();
      soleil(330, 80, 26);
    }
  });
}

/** Carreaux de lumière de la fenêtre projetés au sol (4 vitres, croisillons d'ombre) : plan additif, bords adoucis. Largeur ≈ z de la fenêtre. */
export function texFenetreSol(): THREE.CanvasTexture {
  return texture("fenetre-sol", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.filter = "blur(9px)";
    const g = c.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, "rgba(255,238,190,1)");
    g.addColorStop(1, "rgba(255,214,140,0.55)");
    c.fillStyle = g;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) c.fillRect(34 + j * 236, 34 + i * 236, 208, 208);
    c.filter = "none";
  });
}

/** Carte des règles : un carton crème griffonné (écriture illisible, un chiffre-point au coin) — utilisé pour les dix règles pendant l'apparition de la mère. */
export function texCarte(n: number): THREE.CanvasTexture {
  return texture(`carte-${n}`, 360, 480, (c) => {
    papier(c, 360, 480, "#F4ECD2", "rgba(120,80,30,0.4)", 60 + n);
    for (let i = 0; i < 5; i++) ecriture(c, 40, 120 + i * 62, 240 + al(i + n) * 80, 36, 90 + n * 7 + i * 3, 4);
    c.fillStyle = "#8E2A28";
    c.beginPath();
    c.arc(310, 50, 16, 0, Math.PI * 2);
    c.fill();
  });
}
