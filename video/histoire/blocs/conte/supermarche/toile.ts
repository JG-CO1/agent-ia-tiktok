/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — textures dessinées au canevas (aucune image
 * externe, aucun logo, aucune enseigne réelle, aucune marque) : l'enseigne « MARCHÉ DU PONT » (nom inventé), le panneau « UN CADDIE ABANDONNÉ /
 * REVIENT TOUJOURS », la plaque « 7 » (rouillée, ou neuve dans le souvenir), les numéros lumineux des caisses, les pancartes des rayons, le
 * calendrier de la caisse 7, les affiches de promotion (prix inventés, aucun produit nommé), les ciels, halos et givre.
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur). Les visages sont ceux du monde « projection ».
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, meler, texVisage, type Face } from "../projection/toile";

export { F, meler, texVisage, texture, type Face };
type Ctx = CanvasRenderingContext2D;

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
function ajuste(c: Ctx, texte: string, largeur: number, max: number, police = POLICE, poids = "900"): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, o: { poids?: string; ombre?: string; halo?: string } = {}): number {
  const t = ajuste(c, texte, largeur, max, POLICE, o.poids ?? "900");
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (o.halo) {
    c.save();
    c.shadowColor = o.halo;
    c.shadowBlur = t * 0.35;
    c.fillStyle = couleur;
    c.fillText(texte, cx, cy);
    c.restore();
  }
  if (o.ombre) {
    c.fillStyle = o.ombre;
    c.fillText(texte, cx + t * 0.04, cy + t * 0.05);
  }
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
  return t;
}
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Taches de rouille (ou de saleté). */
function taches(c: Ctx, w: number, h: number, n: number, graine: number, cols: string[]) {
  for (let i = 0; i < n; i++) {
    const x = alea(graine + i * 3) * w;
    const y = alea(graine + i * 7 + 1) * h;
    const r = 4 + alea(graine + i * 11) * 26;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, cols[i % cols.length]);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
}

// ================================================================== Enseigne, panneau de la règle
/** Enseigne lumineuse de la façade (rapport 6) : « MARCHÉ DU PONT » (nom inventé), lettres blanches sur bandeau vert. */
export const RATIO_ENSEIGNE = 6;
export function texEnseigne(): THREE.CanvasTexture {
  return texture("sm-enseigne", 1536, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#1E7A4A");
    g.addColorStop(1, "#145A36");
    c.fillStyle = g;
    rr(c, 4, 4, 1528, 248, 40);
    c.fill();
    c.strokeStyle = "#F2E6B8";
    c.lineWidth = 8;
    rr(c, 18, 18, 1500, 220, 30);
    c.stroke();
    // petit pont stylisé (trois arches) à gauche
    c.strokeStyle = "#FFD45A";
    c.lineWidth = 12;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(120 + i * 52, 160, 24, Math.PI, 0);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(80, 136);
    c.lineTo(240, 136);
    c.stroke();
    ecrire(c, "MARCHÉ DU PONT", 860, 132, 1080, 170, "#FFFFFF", { halo: "rgba(255,255,220,0.8)" });
  });
}
/** Panneau de la règle (rapport 2,1) : « UN CADDIE ABANDONNÉ / REVIENT TOUJOURS ». */
export const RATIO_REGLE = 2.1;
export function texRegle(): THREE.CanvasTexture {
  return texture("sm-regle", 1050, 500, (c) => {
    c.fillStyle = "#F4F1E8";
    c.fillRect(0, 0, 1050, 500);
    c.fillStyle = "#C8302A";
    c.fillRect(0, 0, 1050, 92);
    c.strokeStyle = "#2A2A2A";
    c.lineWidth = 14;
    rr(c, 7, 7, 1036, 486, 16);
    c.stroke();
    ecrire(c, "RÈGLE DU MAGASIN", 525, 48, 700, 60, "#FFFFFF", { poids: "800" });
    ecrire(c, "UN CADDIE ABANDONNÉ", 525, 210, 880, 112, "#1E1E22");
    ecrire(c, "REVIENT TOUJOURS", 525, 365, 880, 120, "#C8302A");
    // un petit caddie dessiné (pictogramme)
    c.strokeStyle = "#1E1E22";
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(60, 430);
    c.lineTo(84, 430);
    c.lineTo(104, 470);
    c.lineTo(150, 470);
    c.lineTo(160, 440);
    c.lineTo(92, 440);
    c.stroke();
    for (const x of [110, 146]) {
      c.beginPath();
      c.arc(x, 482, 6, 0, Math.PI * 2);
      c.stroke();
    }
  });
}

// ================================================================== Le caddie n°7
/** Plaque « 7 » de la poignée (rapport 1,25). `neuf` : émail blanc impeccable (le souvenir) ; sinon émail écaillé, rouille. */
export const RATIO_PLAQUE = 1.25;
export function texPlaque7(neuf: boolean): THREE.CanvasTexture {
  return texture(`sm-plaque7-${neuf ? 1 : 0}`, 320, 256, (c) => {
    c.fillStyle = neuf ? "#C8302A" : "#7A3A22";
    rr(c, 0, 0, 320, 256, 30);
    c.fill();
    c.fillStyle = neuf ? "#FBFAF4" : "#E8DCC0";
    rr(c, 16, 16, 288, 224, 22);
    c.fill();
    if (!neuf) taches(c, 320, 256, 26, 71, ["rgba(140,70,30,0.75)", "rgba(110,50,20,0.6)", "rgba(170,100,50,0.55)"]);
    c.fillStyle = neuf ? "#14141A" : "#1E1A18";
    c.font = `900 220px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("7", 160, 140);
    if (!neuf) {
      // écailles de l'émail
      c.fillStyle = "rgba(120,60,30,0.85)";
      for (const [x, y, r] of [[34, 30, 14], [290, 222, 18], [280, 40, 10], [50, 210, 12]] as Array<[number, number, number]>) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
      // vis
    }
    c.fillStyle = neuf ? "#B8BCC0" : "#5A4A3A";
    for (const [x, y] of [[36, 128], [284, 128]]) {
      c.beginPath();
      c.arc(x, y, 9, 0, Math.PI * 2);
      c.fill();
    }
  });
}

// ================================================================== Caisses, rayons, calendrier, affiches
/** Numéro lumineux d'une caisse (rapport 1,3) ; `allume` : chiffre rétro-éclairé, sinon éteint. */
export const RATIO_NUM = 1.3;
export function texNum(n: number, allume: boolean): THREE.CanvasTexture {
  return texture(`sm-num-${n}-${allume ? 1 : 0}`, 260, 200, (c) => {
    c.fillStyle = allume ? "#F8F4E4" : "#3A3A40";
    rr(c, 0, 0, 260, 200, 22);
    c.fill();
    c.fillStyle = allume ? (n === 7 ? "#D82A2A" : "#1E6A44") : "#5A5A60";
    c.font = `900 168px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(String(n), 130, 108);
  });
}
/** Pancarte suspendue d'un rayon (rapport 3,4). */
export const RATIO_PANCARTE = 3.4;
const COUL_PANCARTE: Record<string, string> = { FRUITS: "#2E8A3E", ÉPICERIE: "#C8702A", SURGELÉS: "#2A6AB8", BOULANGERIE: "#9A5A2A", BOISSONS: "#7A3A9A", "CAISSE 7": "#B8302A" };
export function texPancarte(mot: string): THREE.CanvasTexture {
  return texture(`sm-pancarte-${mot}`, 680, 200, (c) => {
    c.fillStyle = COUL_PANCARTE[mot] ?? "#2E6A4A";
    rr(c, 0, 0, 680, 200, 30);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 8;
    rr(c, 14, 14, 652, 172, 22);
    c.stroke();
    ecrire(c, mot, 340, 104, 560, 120, "#FFFFFF");
  });
}
/** Calendrier de la caisse 7 (rapport 0,8) : le mois en grand, une grille de jours (sans année). */
export const RATIO_CAL = 0.8;
export const MOIS_ANNEES = ["DÉCEMBRE", "AVRIL", "OCTOBRE"];
export function texCalendrier(mois: string): THREE.CanvasTexture {
  return texture(`sm-cal-${mois}`, 320, 400, (c) => {
    c.fillStyle = "#FBF8F0";
    c.fillRect(0, 0, 320, 400);
    c.fillStyle = "#B8302A";
    c.fillRect(0, 0, 320, 96);
    ecrire(c, mois, 160, 52, 272, 64, "#FFFFFF");
    c.fillStyle = "#3A3A40";
    for (let r = 0; r < 5; r++)
      for (let k = 0; k < 7; k++) {
        c.globalAlpha = (r * 7 + k) % 9 === 3 ? 0.25 : 0.75;
        c.fillRect(22 + k * 40, 130 + r * 52, 28, 30);
      }
    c.globalAlpha = 1;
  });
}
/** Affiche de promotion (prix inventés, aucun produit nommé). `i` = variante. */
export const RATIO_AFFICHE = 0.75;
const AFF = [
  { l1: "PRIX", l2: "DOUX", f: "#F2C230", e: "#B8302A" },
  { l1: "FRAIS", l2: "DU JOUR", f: "#2E8A3E", e: "#FFFFFF" },
  { l1: "−30 %", l2: "LÉGUMES", f: "#C8302A", e: "#FFFFFF" },
  { l1: "2 + 1", l2: "OFFERT", f: "#2A6AB8", e: "#FFFFFF" },
];
export function texAffiche(i: number): THREE.CanvasTexture {
  const a = AFF[i % AFF.length];
  return texture(`sm-aff-${i % AFF.length}`, 300, 400, (c) => {
    c.fillStyle = a.f;
    c.fillRect(0, 0, 300, 400);
    c.strokeStyle = "rgba(255,255,255,0.7)";
    c.lineWidth = 10;
    c.strokeRect(12, 12, 276, 376);
    ecrire(c, a.l1, 150, 150, 240, 110, a.e);
    ecrire(c, a.l2, 150, 270, 240, 70, a.e);
  });
}
/** Badge de la caissière : un simple « 7 ». */
export function texBadge(): THREE.CanvasTexture {
  return texture("sm-badge", 128, 96, (c) => {
    c.fillStyle = "#F4F1E8";
    rr(c, 0, 0, 128, 96, 14);
    c.fill();
    c.fillStyle = "#B8302A";
    c.font = `900 80px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("7", 64, 52);
  });
}

// ================================================================== Ciels, halos, givre
export type Ciel = "jour" | "matin" | "crepuscule" | "nuit" | "flash";
const CIELS: Record<Ciel, Array<[number, string]>> = {
  jour: [[0, "#5E9AD8"], [0.38, "#9CC4EA"], [0.48, "#DCE8F2"], [0.5, "#EEF2F2"], [0.53, "#A8B0A8"], [1, "#6A7068"]],
  matin: [[0, "#6A8EC8"], [0.36, "#C8B8C8"], [0.46, "#F6C89A"], [0.5, "#FFDCA8"], [0.53, "#B8A890"], [1, "#5A5248"]],
  crepuscule: [[0, "#2A3462"], [0.36, "#6A5A86"], [0.46, "#E0886A"], [0.5, "#F2A070"], [0.53, "#6A5458"], [1, "#2A2428"]],
  nuit: [[0, "#060A18"], [0.38, "#0E1834"], [0.47, "#1E2A4E"], [0.5, "#283860"], [0.53, "#141C30"], [1, "#080A12"]],
  flash: [[0, "#8EA8C8"], [0.38, "#C8D4DC"], [0.48, "#F0E8D8"], [0.5, "#F6EEDC"], [0.53, "#B0A890"], [1, "#6A6458"]],
};
export function texCiel(q: Ciel): THREE.CanvasTexture {
  return texture(`sm-ciel-${q}`, 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [k, col] of CIELS[q]) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    if (q === "nuit") {
      for (let i = 0; i < 380; i++) {
        c.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * alea(i * 11)})`;
        const s = alea(i * 13) > 0.92 ? 2.4 : 1.3;
        c.fillRect(alea(i * 3) * 1024, alea(i * 7 + 1) * 230, s, s);
      }
    }
    const nuage = q === "nuit" ? "rgba(60,80,120,0.22)" : q === "crepuscule" ? "rgba(255,160,130,0.3)" : q === "matin" ? "rgba(255,210,180,0.4)" : "rgba(255,255,255,0.55)";
    for (let i = 0; i < 22; i++) {
      const x = alea(i * 5 + 2) * 1024;
      const y = 110 + alea(i * 9 + 3) * 130;
      const w = 100 + alea(i * 17) * 240;
      const h = 10 + alea(i * 19) * 22;
      const gr = c.createRadialGradient(x, y, 0, x, y, w / 2);
      gr.addColorStop(0, nuage);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      c.save();
      c.translate(x, y);
      c.scale(1, h / (w / 2));
      c.translate(-x, -y);
      c.fillStyle = gr;
      c.beginPath();
      c.arc(x, y, w / 2, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  });
}
/** Halo doux (lampe, néon, réverbère). */
export function texHalo(): THREE.CanvasTexture {
  return texture("sm-halo", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,240,210,1)");
    g.addColorStop(0.35, "rgba(255,220,170,0.4)");
    g.addColorStop(1, "rgba(255,200,140,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Bouffée de givre (nuage blanc bleuté). */
export function texGivre(): THREE.CanvasTexture {
  return texture("sm-givre", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 24; i++) {
      const x = 50 + alea(i * 3) * 156;
      const y = 50 + alea(i * 7) * 156;
      const r = 20 + alea(i * 11) * 50;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(230,245,255,0.5)");
      g.addColorStop(1, "rgba(230,245,255,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
}
/** Givre collé sur la porte de la chambre froide (cristaux blancs, transparent ailleurs). */
export function texGivrePorte(): THREE.CanvasTexture {
  return texture("sm-givre-porte", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(240,250,255,0.75)";
    c.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const x = alea(i * 5) * 256;
      const y = Math.pow(alea(i * 9 + 2), 1.6) * 256;
      const r = 4 + alea(i * 13) * 10;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3 + alea(i);
        c.beginPath();
        c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        c.stroke();
      }
    }
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(230,245,255,0)");
    g.addColorStop(1, "rgba(230,245,255,0.35)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Visage du bébé (yeux fermés, il dort). */
export const visageBebe = () => texVisage({ peau: "#F6D2B4", face: F("ferme", "doux", "doux", [0, 0]), enfant: true, sourcil: "#C89A7A" });
/** Verre de vitrine (bleu-vert très léger, reflet en biais). */
export function texVerre(): THREE.CanvasTexture {
  return texture("sm-verre", 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "rgba(200,225,235,0.55)");
    g.addColorStop(0.45, "rgba(170,205,220,0.3)");
    g.addColorStop(0.5, "rgba(235,248,255,0.6)");
    g.addColorStop(0.56, "rgba(170,205,220,0.3)");
    g.addColorStop(1, "rgba(150,190,210,0.45)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Fenêtre éclairée (rideau chaud, croisillon). */
export function texFenetre(): THREE.CanvasTexture {
  return texture("sm-fenetre", 128, 160, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, "#FFD89A");
    g.addColorStop(1, "#E8A860");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 160);
    c.fillStyle = "rgba(160,90,50,0.5)";
    c.fillRect(0, 0, 30, 160);
    c.fillRect(98, 0, 30, 160);
    c.fillStyle = "#3A2A20";
    c.fillRect(60, 0, 8, 160);
    c.fillRect(0, 76, 128, 8);
  });
}
