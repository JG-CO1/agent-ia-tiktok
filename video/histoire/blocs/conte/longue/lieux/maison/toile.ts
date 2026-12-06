/**
 * Lieu « maison » — textures dessinées au canevas (aucune image externe) : enveloppe manuscrite au prénom du narrateur (gribouillis d'écriture : le prénom n'est pas
 * donné par le récit), lettre dépliée (« Mon fils, si tu es revenu… »), vieux calendrier, dessin d'enfant sur le réfrigérateur, halos de fenêtre.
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

/** Enveloppe vue de dessus (3:2) : papier crème, timbre, tampon sans texte, nom manuscrit (gribouillis), rabat. */
export function texEnveloppe(): THREE.CanvasTexture {
  return texture("enveloppe", 960, 640, (c) => {
    papier(c, 960, 640, "#E9DDBF", "rgba(120,80,30,0.45)", 3);
    // rabat (triangle) très légèrement plus sombre
    c.strokeStyle = "rgba(110,80,40,0.35)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(480, 300);
    c.lineTo(960, 0);
    c.stroke();
    // timbre
    c.fillStyle = "#B8423A";
    c.fillRect(820, 36, 100, 124);
    c.strokeStyle = "#F7EDD2";
    c.lineWidth = 8;
    c.setLineDash([10, 8]);
    c.strokeRect(824, 40, 92, 116);
    c.setLineDash([]);
    c.fillStyle = "#E9C27A";
    c.fillRect(846, 70, 48, 56);
    // tampon (cercle + ondulations)
    c.strokeStyle = "rgba(60,50,90,0.55)";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(690, 118, 62, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.arc(690, 118, 44, 0, Math.PI * 2);
    c.stroke();
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.moveTo(560, 80 + k * 18);
      c.bezierCurveTo(610, 60 + k * 18, 640, 100 + k * 18, 690, 80 + k * 18);
      c.stroke();
    }
    // le prénom : grand, manuscrit (gribouillis cursif), puis un trait
    ecriture(c, 200, 400, 520, 130, 17, 9);
    c.strokeStyle = "rgba(43,33,24,0.6)";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(180, 436);
    c.bezierCurveTo(320, 450, 520, 430, 760, 440);
    c.stroke();
  });
}

const LIGNES_LETTRE = ["Mon fils, si tu es revenu,", "c'est que tu as enfin grandi", "assez pour connaître la vérité."];
/** Lettre dépliée (3:4) : « Mon fils, si tu es revenu, c'est que tu as enfin grandi assez pour connaître la vérité. » puis écriture serrée. */
export function texLettre(): THREE.CanvasTexture {
  return texture("lettre-ouverte", 720, 960, (c) => {
    papier(c, 720, 960, "#F2E8CA", "rgba(120,80,30,0.4)", 11);
    // lignes de cahier très pâles
    c.strokeStyle = "rgba(90,110,150,0.16)";
    c.lineWidth = 2;
    for (let y = 150; y < 920; y += 58) {
      c.beginPath();
      c.moveTo(48, y);
      c.lineTo(672, y);
      c.stroke();
    }
    // plis
    c.strokeStyle = "rgba(100,70,30,0.22)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 320);
    c.lineTo(720, 326);
    c.moveTo(0, 640);
    c.lineTo(720, 634);
    c.stroke();
    c.fillStyle = "#2B2118";
    c.textBaseline = "alphabetic";
    c.font = `italic 600 54px ${POLICE}`;
    c.fillText("Mon fils,", 64, 134);
    c.font = `italic 500 46px ${POLICE}`;
    LIGNES_LETTRE.forEach((l, i) => {
      c.save();
      c.translate(64 + (i % 2) * 6, 224 + i * 58);
      c.rotate((al(i + 5) - 0.5) * 0.012);
      c.fillText(l, 0, 0);
      c.restore();
    });
    // la suite : écriture serrée, illisible (le récit ne la donne pas ici)
    for (let i = 0; i < 9; i++) ecriture(c, 66, 450 + i * 58, 540 - al(i * 3) * 160, 38, 40 + i * 9, 3.2);
    ecriture(c, 410, 905, 210, 56, 77, 4);
  });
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

/** Vieux calendrier : bandeau rouge, image pâlie, grille de jours (1 à 31), un jour entouré au crayon rouge. */
export function texCalendrier(): THREE.CanvasTexture {
  return texture("calendrier", 520, 720, (c) => {
    papier(c, 520, 720, "#EFE5C8", "rgba(110,80,40,0.4)", 5);
    c.fillStyle = "#A8342F";
    c.fillRect(24, 24, 472, 70);
    // image du haut : colline, soleil, maison
    c.fillStyle = "#C9D7A8";
    c.fillRect(24, 100, 472, 220);
    c.fillStyle = "#E8C77A";
    c.beginPath();
    c.arc(380, 170, 38, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#7DA06A";
    c.beginPath();
    c.moveTo(24, 320);
    c.bezierCurveTo(150, 220, 300, 240, 496, 320);
    c.fill();
    c.fillStyle = "#C86A4A";
    c.fillRect(140, 250, 74, 56);
    c.fillStyle = "#7A3B30";
    c.beginPath();
    c.moveTo(130, 252);
    c.lineTo(177, 214);
    c.lineTo(224, 252);
    c.fill();
    // grille
    c.fillStyle = "#3A2E24";
    c.font = `700 24px ${POLICE}`;
    c.textAlign = "center";
    const jours = ["L", "M", "M", "J", "V", "S", "D"];
    jours.forEach((j, k) => c.fillText(j, 62 + k * 66, 362));
    c.font = `600 26px ${POLICE}`;
    for (let n = 1; n <= 31; n++) {
      const idx = n + 1; // le mois commence un mardi
      const col = idx % 7;
      const row = Math.floor(idx / 7);
      c.fillStyle = col === 6 ? "#A8342F" : "#3A2E24";
      c.fillText(String(n), 62 + col * 66, 412 + row * 54);
    }
    // jour entouré au crayon rouge (sans texte autre que les chiffres de la grille)
    c.strokeStyle = "#C0302A";
    c.lineWidth = 6;
    c.beginPath();
    c.ellipse(62 + 3 * 66, 412 + 3 * 54 - 9, 36, 28, -0.12, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.ellipse(62 + 3 * 66 + 2, 412 + 3 * 54 - 9, 37, 30, 0.1, 0.4, Math.PI * 2 + 0.2);
    c.stroke();
    // clou / œillet
    c.fillStyle = "#3A2E24";
    c.beginPath();
    c.arc(260, 10, 7, 0, Math.PI * 2);
    c.fill();
  });
}

/** Dessin d'enfant au crayon de couleur (maison, soleil, bonshommes) : type 0 maison, 1 famille, 2 soleil et fleurs. */
export function texDessin(type: number): THREE.CanvasTexture {
  return texture(`dessin-${type}`, 400, 520, (c) => {
    papier(c, 400, 520, "#F6F0DC", "rgba(120,90,40,0.3)", 40 + type);
    c.lineCap = "round";
    c.lineJoin = "round";
    const trait = (col: string, w = 7) => {
      c.strokeStyle = col;
      c.lineWidth = w;
    };
    if (type === 0) {
      trait("#C9553A");
      c.strokeRect(100, 250, 200, 150);
      c.beginPath();
      c.moveTo(86, 252);
      c.lineTo(200, 160);
      c.lineTo(314, 252);
      c.stroke();
      trait("#3A6FB0");
      c.strokeRect(130, 290, 50, 50);
      c.strokeRect(230, 290, 44, 110);
      trait("#E0A82E");
      c.beginPath();
      c.arc(330, 90, 34, 0, Math.PI * 2);
      c.stroke();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        c.beginPath();
        c.moveTo(330 + Math.cos(a) * 44, 90 + Math.sin(a) * 44);
        c.lineTo(330 + Math.cos(a) * 62, 90 + Math.sin(a) * 62);
        c.stroke();
      }
      trait("#4E9A44");
      c.beginPath();
      c.moveTo(20, 420);
      c.lineTo(380, 420);
      c.stroke();
    } else if (type === 1) {
      const bonhomme = (x: number, h: number, col: string) => {
        trait(col);
        c.beginPath();
        c.arc(x, 250 - h * 0.35, 28 * (h / 150), 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(x, 250 - h * 0.35 + 28 * (h / 150));
        c.lineTo(x, 400 - h * 0.1);
        c.moveTo(x - 38 * (h / 150), 320);
        c.lineTo(x + 38 * (h / 150), 320);
        c.moveTo(x, 400 - h * 0.1);
        c.lineTo(x - 30 * (h / 150), 460);
        c.moveTo(x, 400 - h * 0.1);
        c.lineTo(x + 30 * (h / 150), 460);
        c.stroke();
      };
      bonhomme(110, 190, "#2F6B4A");
      bonhomme(215, 120, "#3A6FB0");
      bonhomme(300, 90, "#D86A5A");
      trait("#E0A82E");
      c.beginPath();
      c.arc(70, 70, 30, 0, Math.PI * 2);
      c.stroke();
    } else {
      trait("#E0A82E");
      c.beginPath();
      c.arc(200, 130, 56, 0, Math.PI * 2);
      c.stroke();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        c.beginPath();
        c.moveTo(200 + Math.cos(a) * 70, 130 + Math.sin(a) * 70);
        c.lineTo(200 + Math.cos(a) * 98, 130 + Math.sin(a) * 98);
        c.stroke();
      }
      for (const [x, col] of [[90, "#D86A5A"], [190, "#B07CE0"], [300, "#3A6FB0"]] as Array<[number, string]>) {
        trait("#4E9A44");
        c.beginPath();
        c.moveTo(x, 440);
        c.lineTo(x, 330);
        c.stroke();
        trait(col);
        c.beginPath();
        c.arc(x, 310, 22, 0, Math.PI * 2);
        c.stroke();
      }
    }
  });
}
