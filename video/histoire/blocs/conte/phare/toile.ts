/**
 * « Dans ce phare… » (phare) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : le panneau « INTERDIT DE
 * DEMANDER POURQUOI », le cadran de l'horloge de marine (22 h 00), les initiales « M + Y » de la lampe rouge, le flanc du camion de
 * déménagement, les feuilles du calendrier, les fenêtres éclairées, les ciels (nuit, crépuscule rose, pluie), les halos, et les visages
 * expressifs (monde « projection »). Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, texVisage, type Face } from "../projection/toile";

export { F, texVisage, texture, type Face };
type Ctx = CanvasRenderingContext2D;
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function centre(c: Ctx, texte: string, x: number, y: number, largeur: number, max: number, couleur: string, poids = "900") {
  let t = max;
  c.font = `${poids} ${t}px ${POLICE}`;
  while (c.measureText(texte).width > largeur && t > 8) c.font = `${poids} ${--t}px ${POLICE}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = couleur;
  c.fillText(texte, x, y);
}

// ================================================================== Panneau, horloge, lampe, camion, calendrier
/** « INTERDIT DE DEMANDER POURQUOI » : planche blanche écaillée, bord rouge, point d'interrogation barré. */
export const RATIO_PANNEAU = 1.0;
export function texPanneau(): THREE.CanvasTexture {
  return texture("ph-panneau", 640, 640, (c) => {
    c.fillStyle = "#F6F0E2";
    c.fillRect(0, 0, 640, 640);
    c.strokeStyle = "rgba(120,90,60,0.25)";
    c.lineWidth = 3;
    for (let y = 128; y < 640; y += 128) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(640, y);
      c.stroke();
    }
    c.strokeStyle = "#D01A20";
    c.lineWidth = 30;
    c.strokeRect(15, 15, 610, 610);
    centre(c, "?", 320, 128, 200, 150, "#1A2A50");
    c.lineWidth = 17;
    c.beginPath();
    c.arc(320, 122, 78, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(265, 67);
    c.lineTo(375, 177);
    c.stroke();
    centre(c, "INTERDIT", 320, 278, 530, 124, "#D01A20");
    centre(c, "DE DEMANDER", 320, 392, 530, 88, "#1A2A50");
    centre(c, "POURQUOI", 320, 510, 530, 118, "#1A2A50");
  });
}
/** Cadran de marine en laiton : chiffres romains simplifiés, aiguilles à `h` h `m` min. */
export function texCadran(h: number, m: number): THREE.CanvasTexture {
  return texture(`ph-cadran-${h}-${m}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = "#FFF6DC";
    c.beginPath();
    c.arc(256, 256, 250, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 16;
    c.strokeStyle = "#8A5A14";
    c.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const r = i % 5 ? 222 : 206;
      c.lineWidth = i % 5 ? 4 : 10;
      c.strokeStyle = "#1A2A50";
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * r, 256 - Math.cos(a) * r);
      c.lineTo(256 + Math.sin(a) * 234, 256 - Math.cos(a) * 234);
      c.stroke();
    }
    for (const [n, a] of [["12", 0], ["3", 90], ["6", 180], ["9", 270]] as Array<[string, number]>) {
      const r = (a * Math.PI) / 180;
      centre(c, n, 256 + Math.sin(r) * 164, 262 - Math.cos(r) * 164, 90, 74, "#1A2A50");
    }
    centre(c, "22 H 00", 256, 338, 170, 46, "#B01A20");
    const aig = (a: number, l: number, w: number) => {
      c.lineCap = "round";
      c.strokeStyle = "#14203E";
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(256 - Math.sin(a) * 26, 256 + Math.cos(a) * 26);
      c.lineTo(256 + Math.sin(a) * l, 256 - Math.cos(a) * l);
      c.stroke();
    };
    aig((((h % 12) + m / 60) / 12) * Math.PI * 2, 118, 20);
    aig((m / 60) * Math.PI * 2, 186, 13);
    c.fillStyle = "#C8902A";
    c.beginPath();
    c.arc(256, 256, 18, 0, Math.PI * 2);
    c.fill();
  });
}
/** « M + Y » gravé dans le corps de la lampe rouge (rapport 2,6). */
export const RATIO_MY = 2.6;
export function texMY(): THREE.CanvasTexture {
  return texture("ph-my", 416, 160, (c) => {
    c.fillStyle = "#D8161E";
    c.fillRect(0, 0, 416, 160);
    c.save();
    c.translate(208, 82);
    c.rotate(-0.04);
    centre(c, "M + Y", 3, 4, 340, 122, "rgba(70,0,6,0.9)");
    centre(c, "M + Y", 0, 0, 340, 122, "#FFF0DC");
    c.restore();
  });
}
/** Flanc du camion (mot générique, aucun nom d'entreprise). */
export const RATIO_CAMION = 2.2;
export function texCamion(): THREE.CanvasTexture {
  return texture("ph-camion", 880, 400, (c) => {
    c.fillStyle = "#EEF0EE";
    c.fillRect(0, 0, 880, 400);
    c.fillStyle = "#2E7A8A";
    c.fillRect(0, 300, 880, 60);
    // une maison sur roues, trois cartons
    c.fillStyle = "#E8A030";
    c.fillRect(360, 60, 160, 100);
    c.beginPath();
    c.moveTo(335, 64);
    c.lineTo(440, 10);
    c.lineTo(545, 64);
    c.fill();
    c.fillStyle = "#2A2A30";
    for (const x of [395, 485]) {
      c.beginPath();
      c.arc(x, 166, 19, 0, Math.PI * 2);
      c.fill();
    }
    centre(c, "DÉMÉNAGEMENT", 440, 240, 740, 110, "#1E4A58");
  });
}
const MOIS = ["JANVIER", "FÉVRIER", "MARS", "AVRIL", "MAI", "JUIN", "JUILLET", "AOÛT", "SEPT.", "OCTOBRE", "NOVEMBRE", "DÉCEMBRE"];
export function texMois(i: number): THREE.CanvasTexture {
  const n = ((Math.floor(i) % 12) + 12) % 12;
  return texture(`ph-mois-${n}`, 320, 384, (c) => {
    c.fillStyle = "#FBF7EC";
    c.fillRect(0, 0, 320, 384);
    c.fillStyle = "#2A4A8A";
    c.fillRect(0, 0, 320, 104);
    centre(c, MOIS[n], 160, 56, 276, 66, "#FFFFFF");
    for (let k = 0; k < 30; k++) {
      c.fillStyle = k % 7 === 6 ? "#D01A20" : "#5A6272";
      c.fillRect(26 + (k % 7) * 40, 130 + Math.floor(k / 7) * 48, 26, 30);
    }
    c.strokeStyle = "#8A8474";
    c.lineWidth = 6;
    c.strokeRect(3, 3, 314, 378);
  });
}
/** Fenêtre éclairée (croisillon). */
export function texFenetre(): THREE.CanvasTexture {
  return texture("ph-fenetre", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 70, 4, 64, 70, 84);
    g.addColorStop(0, "#FFE8B0");
    g.addColorStop(1, "#E89A40");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#33405E";
    c.fillRect(59, 0, 10, 128);
    c.fillRect(0, 59, 128, 10);
    c.lineWidth = 12;
    c.strokeStyle = "#33405E";
    c.strokeRect(0, 0, 128, 128);
  });
}

// ================================================================== Halos (additifs)
function halo(cle: string, stops: Array<[number, string]>): THREE.CanvasTexture {
  return texture(cle, 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [k, col] of stops) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
export const texHalo = () => halo("ph-halo", [[0, "rgba(255,255,255,1)"], [0.18, "rgba(255,255,255,0.55)"], [0.45, "rgba(255,255,255,0.16)"], [1, "rgba(255,255,255,0)"]]);
export const texCoeur = () => halo("ph-coeur", [[0, "rgba(255,255,255,1)"], [0.45, "rgba(255,255,255,1)"], [0.7, "rgba(255,255,255,0.35)"], [1, "rgba(255,255,255,0)"]]);
/** Étoile à quatre branches fines (l'éclat de la lampe lointaine). */
export function texEclat(): THREE.CanvasTexture {
  return texture("ph-eclat", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.translate(128, 128);
    for (let k = 0; k < 4; k++) {
      c.rotate(Math.PI / 2);
      const g = c.createLinearGradient(0, 0, 0, -126);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-7, 0);
      c.lineTo(0, -126);
      c.lineTo(7, 0);
      c.fill();
    }
  });
}

// ================================================================== Ciels, lune
export type Ciel = "nuit" | "crepuscule" | "pluie";
const CIELS: Record<Ciel, Array<[number, string]>> = {
  nuit: [[0, "#040A24"], [0.28, "#0A1A48"], [0.42, "#143070"], [0.49, "#2A5298"], [0.5, "#2E5AA4"], [0.52, "#123060"], [1, "#061030"]],
  crepuscule: [[0, "#2A2E6E"], [0.26, "#6A4A92"], [0.4, "#D8689A"], [0.47, "#FF9A88"], [0.5, "#FFC898"], [0.52, "#A8708A"], [1, "#4A3A60"]],
  pluie: [[0, "#4E5A68"], [0.3, "#74818E"], [0.46, "#9AA6B0"], [0.5, "#AAB4BC"], [0.52, "#808C96"], [1, "#56626C"]],
};
export function texCiel(q: Ciel): THREE.CanvasTexture {
  return texture(`ph-ciel-${q}`, 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [k, col] of CIELS[q]) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    const n = q === "nuit" ? 7 : 20;
    // chaque nuage est dessiné trois fois (−1 tour, 0, +1 tour) : aucune couture verticale au raccord du dôme
    for (let j = 0; j < n * 3; j++) {
      const i = Math.floor(j / 3);
      const x = alea(i * 17) * 1024 + ((j % 3) - 1) * 1024;
      const y = 120 + alea(i * 19) * 125;
      const gg = c.createRadialGradient(x, y, 0, x, y, 110);
      const col = { nuit: "70,110,190", crepuscule: "255,170,170", pluie: "190,200,208" }[q];
      gg.addColorStop(0, `rgba(${col},${q === "nuit" ? 0.22 : 0.4})`);
      gg.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gg;
      c.save();
      c.translate(x, y);
      c.scale(3.2, 0.34);
      c.translate(-x, -y);
      c.fillRect(x - 110, y - 110, 220, 220);
      c.restore();
    }
  });
}
/** Les étoiles et la Voie lactée (dôme additif : il monte quand le phare s'éteint). */
export function texEtoiles(): THREE.CanvasTexture {
  return texture("ph-etoiles", 2048, 1024, (c) => {
    c.fillStyle = "#000000";
    c.fillRect(0, 0, 2048, 1024);
    // la Voie lactée : une écharpe de taches douces
    for (let j = 0; j < 390; j++) {
      const i = Math.floor(j / 3);
      const u = alea(i * 3);
      const x = u * 2048 + ((j % 3) - 1) * 2048;
      const y = 250 + 130 * Math.sin(u * Math.PI * 4 + 0.6) + (alea(i * 5) - 0.5) * 110;
      const r = 26 + 60 * alea(i * 7);
      const gg = c.createRadialGradient(x, y, 0, x, y, r);
      gg.addColorStop(0, `rgba(${i % 3 ? "110,150,255" : "190,150,255"},0.13)`);
      gg.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gg;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 1700; i++) {
      const x = alea(i * 3 + 1) * 2048;
      const y = Math.pow(alea(i * 7 + 2), 0.8) * 498;
      const gros = alea(i * 13) > 0.94;
      const a = (gros ? 0.9 : 0.3 + 0.55 * alea(i * 11)) * Math.min(1, (505 - y) / 60);
      c.fillStyle = `rgba(${i % 5 === 0 ? "255,235,205" : "225,235,255"},${a})`;
      const s = gros ? 3.4 : 1.7;
      c.beginPath();
      c.arc(x, y, s / 2, 0, Math.PI * 2);
      c.fill();
    }
  });
}
export function texLune(): THREE.CanvasTexture {
  return texture("ph-lune", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,250,1)");
    g.addColorStop(0.34, "rgba(244,248,255,1)");
    g.addColorStop(0.4, "rgba(190,210,255,0.4)");
    g.addColorStop(0.7, "rgba(110,150,240,0.1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
