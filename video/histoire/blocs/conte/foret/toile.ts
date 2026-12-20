/**
 * « Dans cette forêt, il est interdit de parler à voix haute » (foret) — textures dessinées au canevas (aucune image externe, aucun logo,
 * aucune marque) : le panneau de bois sculpté « FORÊT DU MURMURE — ICI, ON CHUCHOTE », la CROIX ROUGE peinte à la bombe (tracée en deux
 * traits, coulures ; puis effacée au chiffon), les ONDES de l'écorce (anneau doré / vert), les feuilles (vertes, d'automne), les écorces
 * du grand chêne, du hêtre et du bouleau, les ciels (matin doré, jour, soir, gris, nuit, automne, aube), les halos et rayons (monde
 * « piscine »), et les visages expressifs (monde « projection »).
 * Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, texVisage, type Face } from "../projection/toile";
import { texHaloBlanc, texHaloOr, texHaloRouge, texHaloVert, texRayon } from "../piscine/toile";

export { F, texVisage, texture, texHaloBlanc, texHaloOr, texHaloRouge, texHaloVert, texRayon, type Face };
type Ctx = CanvasRenderingContext2D;
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function ajuste(c: Ctx, texte: string, largeur: number, max: number, police = POLICE, poids = "900"): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
  }
  return t;
}

// ================================================================== Le panneau de l'entrée
/** Panneau de bois sculpté (rapport 1,7) : « FORÊT DU MURMURE » / « — ICI, ON CHUCHOTE — » et un petit « chut » dessiné. */
export const RATIO_PANNEAU = 1.7;
export function texPanneau(): THREE.CanvasTexture {
  return texture("fo-panneau", 1088, 640, (c) => {
    // planches
    const planches = ["#8A5A32", "#7E5230", "#875834", "#7A4E2C"];
    for (let i = 0; i < 4; i++) {
      c.fillStyle = planches[i];
      c.fillRect(0, i * 160, 1088, 160);
      // veinage
      c.strokeStyle = "rgba(60,32,14,0.35)";
      c.lineWidth = 3;
      for (let k = 0; k < 7; k++) {
        c.beginPath();
        const y0 = i * 160 + 14 + k * 21 + alea(i * 9 + k) * 6;
        c.moveTo(0, y0);
        for (let x = 0; x <= 1088; x += 64) c.lineTo(x, y0 + 5 * Math.sin(x * 0.012 + k + i));
        c.stroke();
      }
      c.fillStyle = "rgba(40,20,8,0.55)";
      c.fillRect(0, i * 160 + 156, 1088, 4);
    }
    // cadre
    c.strokeStyle = "#4A2C14";
    c.lineWidth = 22;
    c.strokeRect(11, 11, 1066, 618);
    // texte gravé (ombre claire en bas, creux sombre)
    const grave = (txt: string, y: number, max: number, couleur: string) => {
      const t = ajuste(c, txt, 1088 * 0.84, max);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "rgba(255,226,170,0.45)";
      c.fillText(txt, 544 + 3, y + 4);
      c.fillStyle = couleur;
      c.fillText(txt, 544, y);
      return t;
    };
    grave("FORÊT", 150, 150, "#F6E6C0");
    grave("DU MURMURE", 300, 150, "#F6E6C0");
    // chut : un petit visage, le doigt sur la bouche
    c.save();
    c.translate(544, 470);
    c.fillStyle = "#F2D9A8";
    c.beginPath();
    c.arc(-330, 0, 52, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#3A2210";
    c.beginPath();
    c.arc(-348, -12, 7, 0, Math.PI * 2);
    c.arc(-312, -12, 7, 0, Math.PI * 2);
    c.fill();
    c.fillRect(-334, 6, 8, 46);
    c.fillRect(-346, 22, 32, 6);
    c.restore();
    c.font = `800 ${ajuste(c, "ICI, ON CHUCHOTE", 640, 92)}px ${POLICE}`;
    c.textAlign = "center";
    c.fillStyle = "rgba(255,226,170,0.4)";
    c.fillText("ICI, ON CHUCHOTE", 600 + 3, 474);
    c.fillStyle = "#FFD36A";
    c.fillText("ICI, ON CHUCHOTE", 600, 470);
  });
}

// ================================================================== La croix rouge
/**
 * La croix peinte à la bombe : `k` 0..1 = tracé (premier trait jusqu'à 0,5, puis le second), `e` 0..1 = effacée au chiffon (reste une
 * tache rose pâle). Quantifiés (peu de textures).
 */
export function texCroix(k: number, e = 0): THREE.CanvasTexture {
  const kq = Math.round(Math.max(0, Math.min(1, k)) * 10) / 10;
  const eq = Math.round(Math.max(0, Math.min(1, e)) * 8) / 8;
  return texture(`fo-croix-${kq}-${eq}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const trait = (x0: number, y0: number, x1: number, y1: number, u: number, graine: number) => {
      if (u <= 0) return;
      const xe = x0 + (x1 - x0) * u;
      const ye = y0 + (y1 - y0) * u;
      // brume de bombe autour
      c.strokeStyle = `rgba(214,24,24,${0.22 * (1 - eq)})`;
      c.lineWidth = 46;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(xe, ye);
      c.stroke();
      c.strokeStyle = eq > 0 ? `rgba(${Math.round(214 + 30 * eq)},${Math.round(30 + 120 * eq)},${Math.round(30 + 120 * eq)},${1 - 0.82 * eq})` : "#D8181C";
      c.lineWidth = 24;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(xe, ye);
      c.stroke();
      // coulures
      if (eq < 0.6)
        for (let i = 0; i < 4; i++) {
          const a = 0.15 + 0.22 * i;
          if (a > u) continue;
          const x = x0 + (x1 - x0) * a + (alea(graine + i) - 0.5) * 8;
          const y = y0 + (y1 - y0) * a + 8;
          const l = 14 + 30 * alea(graine + i * 3);
          c.fillStyle = `rgba(200,20,22,${1 - eq})`;
          c.fillRect(x - 3, y, 6, l);
          c.beginPath();
          c.arc(x, y + l, 4.5, 0, Math.PI * 2);
          c.fill();
        }
    };
    trait(44, 40, 212, 200, Math.min(1, kq * 2), 11);
    trait(212, 40, 44, 200, Math.max(0, kq * 2 - 1), 23);
  });
}

// ================================================================== Ondes, feuilles, lucioles
/** L'onde de l'écorce : anneau doux (additif). `v` : variante dorée (0) ou verte (1). */
export function texOnde(v: 0 | 1): THREE.CanvasTexture {
  const col = v ? "150,255,170" : "255,220,140";
  return texture(`fo-onde-${v}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, `rgba(${col},0)`);
    g.addColorStop(0.62, `rgba(${col},0)`);
    g.addColorStop(0.78, `rgba(${col},0.9)`);
    g.addColorStop(0.84, `rgba(255,255,240,1)`);
    g.addColorStop(0.9, `rgba(${col},0.7)`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Une feuille (alpha) : verte, d'automne (orange, rouge, jaune). */
export function texFeuille(v: number): THREE.CanvasTexture {
  const cols = ["#6FAE4E", "#E07A1E", "#C8401E", "#E8B43A", "#8A5A2A"];
  const col = cols[v % cols.length];
  return texture(`fo-feuille-${v % cols.length}`, 64, 64, (c) => {
    c.clearRect(0, 0, 64, 64);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(32, 4);
    c.quadraticCurveTo(60, 24, 32, 60);
    c.quadraticCurveTo(4, 24, 32, 4);
    c.fill();
    c.strokeStyle = "rgba(40,20,10,0.5)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(32, 8);
    c.lineTo(32, 58);
    c.stroke();
  });
}

// ================================================================== Écorces (plaques sur les troncs proches)
export type Ecorce = "chene" | "hetre" | "bouleau" | "sapin";
export function texEcorce(q: Ecorce): THREE.CanvasTexture {
  return texture(`fo-ecorce-${q}`, 512, 1024, (c) => {
    c.scale(2, 2);
    const fond = { chene: "#5E4A36", hetre: "#8E8C86", bouleau: "#EDEBE2", sapin: "#4E3826" }[q];
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 512);
    if (q === "chene" || q === "sapin") {
      // sillons verticaux profonds, crêtes claires
      for (let i = 0; i < 26; i++) {
        const x = alea(i * 7 + 1) * 256;
        const w = 4 + 8 * alea(i * 11);
        c.fillStyle = q === "chene" ? "rgba(30,20,12,0.75)" : "rgba(28,18,10,0.6)";
        c.beginPath();
        c.moveTo(x, 0);
        for (let y = 0; y <= 512; y += 32) c.lineTo(x + 7 * Math.sin(y * 0.03 + i), y);
        c.lineTo(x + w, 512);
        for (let y = 512; y >= 0; y -= 32) c.lineTo(x + w + 7 * Math.sin(y * 0.03 + i), y);
        c.fill();
      }
      for (let i = 0; i < 40; i++) {
        c.fillStyle = q === "chene" ? "rgba(160,140,110,0.3)" : "rgba(120,90,60,0.3)";
        c.fillRect(alea(i * 3) * 256, alea(i * 5) * 512, 3 + 6 * alea(i), 20 + 40 * alea(i * 9));
      }
      // mousse au pied
      if (q === "chene")
        for (let i = 0; i < 60; i++) {
          c.fillStyle = `rgba(${70 + 40 * alea(i)},${120 + 50 * alea(i * 2)},50,${0.6 * alea(i * 4)})`;
          const y = 512 - 140 * alea(i * 13) ** 2;
          c.fillRect(alea(i * 17) * 256, y, 10 + 14 * alea(i * 19), 8);
        }
    } else if (q === "hetre") {
      for (let i = 0; i < 30; i++) {
        c.fillStyle = `rgba(${110 + 40 * alea(i)},${112 + 40 * alea(i)},${108 + 40 * alea(i)},0.35)`;
        const x = alea(i * 3) * 256;
        c.fillRect(x, alea(i * 5) * 512, 30 + 60 * alea(i * 7), 6 + 8 * alea(i * 9));
      }
      // cœur gravé autrefois (« J+R »), illisible de loin
      c.strokeStyle = "rgba(60,58,52,0.75)";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(128, 300);
      c.bezierCurveTo(80, 260, 90, 210, 128, 235);
      c.bezierCurveTo(166, 210, 176, 260, 128, 300);
      c.stroke();
    } else {
      // bouleau : lenticelles noires horizontales
      for (let i = 0; i < 46; i++) {
        c.fillStyle = "rgba(24,22,20,0.9)";
        const x = alea(i * 3) * 256;
        const y = alea(i * 5) * 512;
        c.fillRect(x - 20, y, 30 + 60 * alea(i * 7), 4 + 9 * alea(i * 9));
      }
    }
  });
}

// ================================================================== Ciels
export type Ciel = "matin" | "jour" | "soir" | "gris" | "nuit" | "passe" | "aube";
const CIELS: Record<Ciel, Array<[number, string]>> = {
  matin: [[0, "#6E9AC8"], [0.3, "#A8C4DC"], [0.44, "#F2D8A8"], [0.5, "#FFE4B0"], [0.52, "#C8B890"], [1, "#6A6A50"]],
  jour: [[0, "#4C86C8"], [0.3, "#86B4DE"], [0.46, "#CFE4F0"], [0.5, "#E4EEF0"], [0.52, "#9AB4A0"], [1, "#4A6040"]],
  soir: [[0, "#3A4C88"], [0.28, "#9A6A8A"], [0.42, "#F08A5A"], [0.5, "#FFC07A"], [0.52, "#8A5A40"], [1, "#3A2A20"]],
  gris: [[0, "#5E6670"], [0.3, "#7C848C"], [0.46, "#9AA2A8"], [0.5, "#A8AEB2"], [0.52, "#6E7470"], [1, "#3E4240"]],
  nuit: [[0, "#02040C"], [0.3, "#06102A"], [0.44, "#0E1E44"], [0.5, "#1A2C58"], [0.52, "#08122A"], [1, "#02050C"]],
  passe: [[0, "#C88A4A"], [0.3, "#E8B070"], [0.45, "#F8D498"], [0.5, "#FFE2A8"], [0.52, "#B88A50"], [1, "#5A3A1E"]],
  aube: [[0, "#4A5A9A"], [0.28, "#B88AA8"], [0.42, "#F8B8A0"], [0.5, "#FFDAB0"], [0.52, "#A88A78"], [1, "#4A3A34"]],
};
export function texCiel(q: Ciel): THREE.CanvasTexture {
  return texture(`fo-ciel-${q}`, 1024, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    for (const [k, col] of CIELS[q]) g.addColorStop(k, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    if (q === "nuit") {
      for (let i = 0; i < 600; i++) {
        c.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * alea(i * 11)})`;
        const s = alea(i * 13) > 0.94 ? 2.4 : 1.2;
        c.fillRect(alea(i * 3) * 1024, alea(i * 7 + 1) * 240, s, s);
      }
    }
    // nuages effilochés
    const nb = q === "gris" ? 26 : q === "nuit" ? 6 : 12;
    for (let i = 0; i < nb; i++) {
      const x = alea(i * 17) * 1024;
      const y = 60 + alea(i * 19) * 170;
      const gg = c.createRadialGradient(x, y, 0, x, y, 120);
      const col = { matin: "255,236,210", jour: "255,255,255", soir: "255,190,150", gris: "150,156,162", nuit: "40,55,90", passe: "255,220,170", aube: "255,210,200" }[q];
      gg.addColorStop(0, `rgba(${col},${q === "gris" ? 0.55 : 0.4})`);
      gg.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gg;
      c.save();
      c.translate(x, y);
      c.scale(3.0, 0.45);
      c.translate(-x, -y);
      c.fillRect(x - 120, y - 120, 240, 240);
      c.restore();
    }
  });
}
/** La lune (disque, halo). */
export function texLune(): THREE.CanvasTexture {
  return texture("fo-lune", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,250,1)");
    g.addColorStop(0.36, "rgba(245,248,255,1)");
    g.addColorStop(0.41, "rgba(200,215,255,0.45)");
    g.addColorStop(0.7, "rgba(120,150,230,0.1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Éclat d'eau (reflet du ruisseau) : petite étoile additive. */
export function texEclat(): THREE.CanvasTexture {
  return texture("fo-eclat", 64, 64, (c) => {
    c.clearRect(0, 0, 64, 64);
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(220,240,255,0.5)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.fillRect(30, 4, 4, 56);
    c.fillRect(4, 30, 56, 4);
  });
}
export const texHaloLuciole = () => texHaloVert();
void texHaloRouge;
