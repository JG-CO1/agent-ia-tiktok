/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — textures dessinées au canevas (aucune image externe,
 * aucun logo, aucun vrai musée, aucun tableau célèbre) : l'enseigne « MUSÉE DES BATTEMENTS » (nom inventé), le panneau
 * « DEUX CŒURS IDENTIQUES : INTERDIT », le panneau lumineux « ALERTE : CŒUR EN DOUBLE », l'étiquette « 214 — THÉO, 8 ANS »,
 * la plaque de verre de la borne (contour de main), les tableaux originaux (paysages et portraits abstraits en blocs), les ciels,
 * les halos colorés (cœur, lune, or), le cône de lumière, la fenêtre d'hôpital.
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur). Les visages sont ceux du monde « projection ».
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, meler, texMoquette, texVelours, texVisage, type Face } from "../projection/toile";

export { F, meler, texMoquette, texVelours, texVisage, texture, type Face };
type Ctx = CanvasRenderingContext2D;
const SERIF = `"DejaVu Serif", "Liberation Serif", "FreeSerif", serif`;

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
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, o: { poids?: string; police?: string; halo?: string; ombre?: string } = {}): number {
  const t = ajuste(c, texte, largeur, max, o.police ?? POLICE, o.poids ?? "900");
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
/** Petit cœur en blocs (pixels 5 × 5) dessiné au canevas. */
function coeurPix(c: Ctx, cx: number, cy: number, u: number, col: string) {
  const M = ["01010", "11111", "11111", "01110", "00100"];
  c.fillStyle = col;
  M.forEach((l, j) => [...l].forEach((v, i) => v === "1" && c.fillRect(cx + (i - 2.5) * u, cy + (j - 2.5) * u, u + 0.5, u + 0.5)));
}

// ================================================================== Enseigne, règle, alerte, étiquette
/** Enseigne (rapport 6) : « MUSÉE DES BATTEMENTS », lettres dorées sur pierre sombre, un petit cœur en blocs. */
export const RATIO_ENSEIGNE = 6;
export function texEnseigne(): THREE.CanvasTexture {
  return texture("mu-enseigne", 1536, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#2A2226");
    g.addColorStop(1, "#1A1418");
    c.fillStyle = g;
    rr(c, 4, 4, 1528, 248, 18);
    c.fill();
    c.strokeStyle = "#C9A24A";
    c.lineWidth = 6;
    rr(c, 16, 16, 1504, 224, 12);
    c.stroke();
    coeurPix(c, 120, 128, 20, "#D8263A");
    coeurPix(c, 1416, 128, 20, "#D8263A");
    ecrire(c, "MUSÉE DES BATTEMENTS", 768, 134, 1080, 150, "#F2D68A", { police: SERIF, poids: "700", halo: "rgba(255,220,140,0.55)" });
  });
}
/** Panneau de la règle (rapport 1,25) : « DEUX CŒURS / IDENTIQUES : / INTERDIT ». */
export const RATIO_REGLE = 1.25;
export function texRegle(): THREE.CanvasTexture {
  return texture("mu-regle", 1000, 800, (c) => {
    c.fillStyle = "#F4F0E6";
    c.fillRect(0, 0, 1000, 800);
    c.strokeStyle = "#2A2226";
    c.lineWidth = 16;
    rr(c, 8, 8, 984, 784, 18);
    c.stroke();
    c.fillStyle = "#2A2226";
    c.fillRect(8, 8, 984, 118);
    ecrire(c, "RÈGLE DU MUSÉE", 500, 70, 760, 74, "#F2D68A", { poids: "800" });
    // deux cœurs identiques barrés
    coeurPix(c, 400, 222, 15, "#C8263A");
    coeurPix(c, 600, 222, 15, "#C8263A");
    c.strokeStyle = "#1E1A1C";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(330, 280);
    c.lineTo(670, 165);
    c.stroke();
    ecrire(c, "DEUX CŒURS", 500, 392, 840, 128, "#1E1A1C");
    ecrire(c, "IDENTIQUES :", 500, 530, 840, 128, "#1E1A1C");
    ecrire(c, "INTERDIT", 500, 680, 840, 150, "#C8202E");
  });
}
/** Panneau lumineux d'alerte (rapport 2,4) : « ALERTE : / CŒUR EN DOUBLE ». `on` : allumé (rouge vif), sinon éteint. */
export const RATIO_ALERTE = 2.4;
export function texAlerte(on: boolean): THREE.CanvasTexture {
  return texture(`mu-alerte-${on ? 1 : 0}`, 1200, 500, (c) => {
    c.fillStyle = on ? "#3A0408" : "#1A1416";
    c.fillRect(0, 0, 1200, 500);
    c.strokeStyle = on ? "#FF4A4A" : "#3A3034";
    c.lineWidth = 14;
    rr(c, 10, 10, 1180, 480, 26);
    c.stroke();
    const enc = on ? "#FFEDEA" : "#4A4044";
    ecrire(c, "ALERTE :", 600, 150, 1000, 190, on ? "#FF5A50" : "#4A3A3E", { halo: on ? "rgba(255,60,50,0.9)" : undefined });
    ecrire(c, "CŒUR EN DOUBLE", 600, 345, 1030, 170, enc, { halo: on ? "rgba(255,120,110,0.8)" : undefined });
  });
}
/** Étiquette de la vitrine 214 (rapport 3,2) : « 214 — THÉO, 8 ANS » (laiton gravé), et la date d'enregistrement. */
export const RATIO_ETIQ = 3.2;
export function texEtiquette214(): THREE.CanvasTexture {
  return texture("mu-etiq214", 1152, 360, (c) => {
    const g = c.createLinearGradient(0, 0, 1152, 360);
    g.addColorStop(0, "#C9A24A");
    g.addColorStop(0.5, "#F2D68A");
    g.addColorStop(1, "#B08A38");
    c.fillStyle = g;
    rr(c, 4, 4, 1144, 352, 26);
    c.fill();
    c.strokeStyle = "#6A4E1A";
    c.lineWidth = 8;
    rr(c, 20, 20, 1112, 320, 18);
    c.stroke();
    ecrire(c, "214 — THÉO, 8 ANS", 576, 150, 990, 150, "#2A1C08", { ombre: "rgba(255,240,200,0.5)" });
    ecrire(c, "ENREGISTRÉ IL Y A 19 ANS", 576, 272, 820, 66, "#4A3410", { poids: "700" });
  });
}
/** Petite étiquette numérotée d'une vitrine voisine. */
export function texNumero(n: number): THREE.CanvasTexture {
  return texture(`mu-num-${n}`, 256, 96, (c) => {
    c.fillStyle = "#D8C08A";
    rr(c, 2, 2, 252, 92, 10);
    c.fill();
    ecrire(c, String(n), 128, 50, 200, 70, "#2A1C08");
  });
}

// ================================================================== Borne, tableaux
/** Plaque de verre de la borne : verre sombre, contour de main lumineux, quadrillage léger. Rapport 0,8. */
export function texBorne(on: boolean): THREE.CanvasTexture {
  return texture(`mu-borne-${on ? 1 : 0}`, 400, 500, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 500);
    g.addColorStop(0, on ? "#0A3A48" : "#0E2A32");
    g.addColorStop(1, on ? "#062430" : "#081A20");
    c.fillStyle = g;
    c.fillRect(0, 0, 400, 500);
    c.strokeStyle = on ? "rgba(140,240,255,0.25)" : "rgba(120,200,220,0.12)";
    c.lineWidth = 2;
    for (let x = 20; x < 400; x += 40) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 500);
      c.stroke();
    }
    for (let y = 20; y < 500; y += 40) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(400, y);
      c.stroke();
    }
    // contour de main (paume et cinq doigts)
    c.strokeStyle = on ? "#BFF6FF" : "#5AB8CC";
    c.lineWidth = 10;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(130, 440);
    c.lineTo(118, 300);
    c.lineTo(70, 225);
    c.lineTo(100, 205);
    c.lineTo(140, 255);
    c.lineTo(140, 120);
    c.lineTo(170, 120);
    c.lineTo(175, 235);
    c.lineTo(185, 85);
    c.lineTo(215, 85);
    c.lineTo(215, 235);
    c.lineTo(235, 100);
    c.lineTo(265, 105);
    c.lineTo(255, 245);
    c.lineTo(285, 140);
    c.lineTo(312, 150);
    c.lineTo(290, 300);
    c.lineTo(272, 440);
    c.closePath();
    c.stroke();
    coeurPix(c, 200, 350, 9, on ? "#FF5A6A" : "#7A2A34");
  });
}
export type Tableau = { fond: [string, string]; formes: string[]; portrait: boolean };
export const TABLEAUX: Tableau[] = [
  { fond: ["#E8B86A", "#6A8AC8"], formes: ["#3A5A3A", "#5A7A4A", "#F2E6B8"], portrait: false },
  { fond: ["#2A2C5A", "#C86A4A"], formes: ["#F2C230", "#E8E4DA", "#8A3A5A"], portrait: true },
  { fond: ["#8AB8C8", "#E8E0C8"], formes: ["#2A5A8A", "#4A8A6A", "#F2F0E8"], portrait: false },
  { fond: ["#5A2A3A", "#D8A86A"], formes: ["#F2D68A", "#2A1C14", "#C84A3A"], portrait: true },
  { fond: ["#C8D8A8", "#5A7A4A"], formes: ["#E85A3A", "#F2E6C8", "#2A3A5A"], portrait: false },
  { fond: ["#3A4A6A", "#8A9AB8"], formes: ["#E8C84A", "#F2F0E8", "#1E2A3A"], portrait: true },
];
/** Tableau original (paysage ou portrait abstrait en blocs) ; rapport 1,25 (paysage) ou 0,8 (portrait). */
export function texTableau(i: number): THREE.CanvasTexture {
  const t = TABLEAUX[i % TABLEAUX.length];
  const w = t.portrait ? 400 : 500;
  const h = t.portrait ? 500 : 400;
  return texture(`mu-tab-${i % TABLEAUX.length}`, w, h, (c) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, t.fond[0]);
    g.addColorStop(1, t.fond[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    if (t.portrait) {
      // portrait abstrait : buste et tête en blocs, regard de côté
      c.fillStyle = t.formes[2];
      c.fillRect(w * 0.22, h * 0.62, w * 0.56, h * 0.38);
      c.fillStyle = t.formes[0];
      c.fillRect(w * 0.32, h * 0.22, w * 0.36, h * 0.4);
      c.fillStyle = t.formes[1];
      c.fillRect(w * 0.3, h * 0.16, w * 0.4, h * 0.1);
      c.fillRect(w * 0.4, h * 0.36, w * 0.06, h * 0.05);
      c.fillRect(w * 0.55, h * 0.36, w * 0.06, h * 0.05);
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.fillRect(w * 0.44, h * 0.5, w * 0.14, h * 0.03);
    } else {
      // paysage en blocs : soleil, collines, champs
      c.fillStyle = t.formes[2];
      c.fillRect(w * 0.68, h * 0.12, w * 0.12, w * 0.12);
      for (let k = 0; k < 7; k++) {
        c.fillStyle = t.formes[k % 2];
        const x = (k / 7) * w;
        const hh = h * (0.25 + 0.2 * alea(i * 13 + k));
        c.fillRect(x, h - hh - h * 0.18, w / 7 + 2, hh);
      }
      c.fillStyle = t.formes[0];
      c.fillRect(0, h * 0.82, w, h * 0.18);
    }
    // touches de peinture
    for (let k = 0; k < 60; k++) {
      c.fillStyle = `rgba(255,255,255,${0.04 + 0.06 * alea(k + i * 7)})`;
      c.fillRect(alea(k * 3 + i) * w, alea(k * 7 + i) * h, 6 + alea(k) * 14, 3 + alea(k * 5) * 6);
    }
  });
}

// ================================================================== Ciels, halos, cônes
export type Ciel = "jour" | "nuit" | "flash" | "neige" | "pluie";
const CIELS: Record<Ciel, Array<[number, string]>> = {
  jour: [[0, "#5E9AD8"], [0.38, "#9CC4EA"], [0.48, "#DCE8F2"], [0.5, "#EEF2F2"], [0.53, "#A8B0A8"], [1, "#6A7068"]],
  nuit: [[0, "#04060E"], [0.38, "#0A1228"], [0.47, "#16203E"], [0.5, "#1E2A4E"], [0.53, "#10162A"], [1, "#06080E"]],
  neige: [[0, "#1A2234"], [0.4, "#2A3450"], [0.5, "#3A4460"], [0.53, "#20283A"], [1, "#0A0C14"]],
  pluie: [[0, "#141A24"], [0.4, "#222A38"], [0.5, "#2E3644"], [0.53, "#181C26"], [1, "#0A0C12"]],
  flash: [[0, "#A8B8C8"], [0.38, "#D8DCD8"], [0.48, "#F2EADA"], [0.5, "#F6EEDC"], [0.53, "#B8B098"], [1, "#6A6458"]],
};
export function texCiel(q: Ciel): THREE.CanvasTexture {
  return texture(`mu-ciel-${q}`, 1024, 512, (c) => {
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
    const nuage = q === "nuit" ? "rgba(60,80,120,0.2)" : q === "flash" ? "rgba(255,240,220,0.5)" : q === "jour" ? "rgba(255,255,255,0.55)" : "rgba(120,130,150,0.35)";
    for (let i = 0; i < 22; i++) {
      const x = alea(i * 5 + 2) * 1024;
      const y = 110 + alea(i * 9 + 3) * 130;
      const w = 100 + alea(i * 17) * 240;
      const gr = c.createRadialGradient(x, y, 0, x, y, w / 2);
      gr.addColorStop(0, nuage);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gr;
      c.fillRect(x - w / 2, y - w / 2, w, w);
    }
  });
}
const halo = (cle: string, c0: string, c1: string) =>
  texture(cle, 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, c0);
    g.addColorStop(0.32, c1);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
/** Halos additifs (couleur dans la texture, intensité par `brut`). */
export const texHaloRouge = () => halo("mu-halo-r", "rgba(255,120,120,1)", "rgba(230,30,50,0.45)");
export const texHaloBlanc = () => halo("mu-halo-b", "rgba(255,250,240,1)", "rgba(255,235,210,0.4)");
export const texHaloOr = () => halo("mu-halo-o", "rgba(255,240,190,1)", "rgba(255,190,90,0.45)");
export const texHaloLune = () => halo("mu-halo-l", "rgba(220,235,255,1)", "rgba(150,180,255,0.35)");
export const texHaloCyan = () => halo("mu-halo-c", "rgba(220,255,255,1)", "rgba(90,220,255,0.4)");
/** Lueur en forme de cœur (la lumière qui vole, la poitrine qui bat) : additif. */
export function texCoeurLueur(or = false): THREE.CanvasTexture {
  return texture(`mu-coeur-lueur-${or ? 1 : 0}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, or ? "rgba(255,230,170,0.55)" : "rgba(255,110,120,0.55)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.save();
    c.shadowColor = or ? "rgba(255,210,120,1)" : "rgba(255,60,80,1)";
    c.shadowBlur = 30;
    coeurPix(c, 128, 132, 22, or ? "#FFF2C8" : "#FFD0D4");
    c.restore();
  });
}
/** Cône de lumière vertical (fin en haut, large en bas, qui s'efface vers le sol) : additif, rapport 0,6. */
export function texCone(teinte: "blanc" | "lune" | "or" = "blanc"): THREE.CanvasTexture {
  const col = teinte === "lune" ? "190,210,255" : teinte === "or" ? "255,215,150" : "255,248,235";
  return texture(`mu-cone-${teinte}`, 192, 320, (c) => {
    c.clearRect(0, 0, 192, 320);
    for (let y = 0; y < 320; y++) {
      const k = y / 320;
      const demi = 8 + k * 88;
      const a = 0.55 * (1 - k * 0.55) * Math.min(1, y / 18);
      const g = c.createLinearGradient(96 - demi, 0, 96 + demi, 0);
      g.addColorStop(0, `rgba(${col},0)`);
      g.addColorStop(0.5, `rgba(${col},${a})`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.fillRect(96 - demi, y, 2 * demi, 1);
    }
  });
}
/** Verre de vitrine (bleuté, reflet en biais). */
export function texVerre(): THREE.CanvasTexture {
  return texture("mu-verre", 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "rgba(200,225,235,0.5)");
    g.addColorStop(0.45, "rgba(170,205,220,0.22)");
    g.addColorStop(0.5, "rgba(235,248,255,0.55)");
    g.addColorStop(0.56, "rgba(170,205,220,0.22)");
    g.addColorStop(1, "rgba(150,190,210,0.4)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Fenêtre d'hôpital lumineuse (ciel pâle, croisillon). */
export function texFenetreHop(): THREE.CanvasTexture {
  return texture("mu-fen-hop", 192, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#FFF6E0");
    g.addColorStop(1, "#F2DCB0");
    c.fillStyle = g;
    c.fillRect(0, 0, 192, 256);
    c.fillStyle = "#E8E2D6";
    c.fillRect(92, 0, 8, 256);
    c.fillRect(0, 124, 192, 8);
  });
}
/** Visage du bébé (il dort). */
export const visageBebe = () => texVisage({ peau: "#F6D2B4", face: F("ferme", "doux", "doux", [0, 0]), enfant: true, sourcil: "#C89A7A" });
