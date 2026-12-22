/**
 * « Dans cette patinoire… » (patinoire) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : la glace et ses
 * fines rayures, le sillon d'une trace, l'étoile de glace (chute), la pancarte « INTERDIT DE SUIVRE LA DEUXIÈME TRACE », l'enseigne
 * « LOCATION DE PATINS », le coussin vichy, les autocollants étoilés, la plaque « LOU », les affiches ; ciels, halos et visages : textures
 * des mondes « telesiege », « piscine » et « projection ». Tout texte est MESURÉ pour tenir dans son cadre (≤ 86 % de la largeur).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";
import { F, texVisage, type Face } from "../projection/toile";
import { texHaloBlanc, texHaloOr, texRayon } from "../piscine/toile";
import { texBrume, texCiel, texLune } from "../telesiege/toile";

export { F, texVisage, texture, texHaloBlanc, texHaloOr, texRayon, texBrume, texCiel, texLune, type Face };
type Ctx = CanvasRenderingContext2D;
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function centre(c: Ctx, texte: string, x: number, y: number, largeur: number, max: number, couleur: string, poids = "900") {
  let t = max;
  c.font = `${poids} ${t}px ${POLICE}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${POLICE}`;
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = couleur;
  c.fillText(texte, x, y);
}
function arrondi(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
/** La glace vue de dessus : bleu pâle, nappes plus claires, fines rayures anciennes (rapport 30 × 52). */
export function texGlace(): THREE.CanvasTexture {
  return texture("pa-glace", 1200, 2080, (c) => {
    c.fillStyle = "#86BCE0";
    c.fillRect(0, 0, 1200, 2080);
    for (let i = 0; i < 90; i++) {
      const x = alea(i * 3) * 1200;
      const y = alea(i * 5) * 2080;
      const r = 120 + 260 * alea(i * 7);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      const clair = alea(i * 11) > 0.5;
      g.addColorStop(0, clair ? "rgba(178,220,244,0.28)" : "rgba(74,136,190,0.26)");
      g.addColorStop(1, "rgba(120,180,220,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    c.lineCap = "round";
    for (let i = 0; i < 260; i++) {
      c.strokeStyle = `rgba(225,244,255,${0.05 + 0.1 * alea(i * 13)})`;
      c.lineWidth = 1 + 1.2 * alea(i * 17);
      const x = alea(i * 19) * 1200;
      const y = alea(i * 23) * 2080;
      const r = 80 + 500 * alea(i * 29);
      const a = alea(i * 31) * 6.28;
      c.beginPath();
      c.arc(x, y, r, a, a + 0.2 + 0.7 * alea(i * 37));
      c.stroke();
    }
  });
}
/** Coupe d'un sillon (travers = u) : ombre bleue, arête blanche, ombre bleue. */
export function texSillon(): THREE.CanvasTexture {
  return texture("pa-sillon", 64, 4, (c) => {
    c.clearRect(0, 0, 64, 4);
    const g = c.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, "rgba(30,90,150,0)");
    g.addColorStop(0.2, "rgba(30,90,150,0.5)");
    g.addColorStop(0.32, "rgba(235,250,255,1)");
    g.addColorStop(0.68, "rgba(255,255,255,1)");
    g.addColorStop(0.8, "rgba(30,90,150,0.5)");
    g.addColorStop(1, "rgba(30,90,150,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 4);
  });
}
/** Étoile de glace : fissures en étoile et poudre blanche (là où la deuxième trace est tombée). */
export function texFissure(): THREE.CanvasTexture {
  return texture("pa-fissure", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 256, 10, 256, 256, 190);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.35, "rgba(235,248,255,0.4)");
    g.addColorStop(1, "rgba(235,248,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.lineCap = "round";
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * 6.283 + 0.3 * alea(i);
      const L = 130 + 110 * alea(i * 7);
      let x = 256;
      let y = 256;
      for (let k = 0; k < 5; k++) {
        const b = a + (alea(i * 11 + k) - 0.5) * 0.7;
        const nx = x + (Math.cos(b) * L) / 5;
        const ny = y + (Math.sin(b) * L) / 5;
        c.strokeStyle = "rgba(40,100,160,0.55)";
        c.lineWidth = 9 - k * 1.4;
        c.beginPath();
        c.moveTo(x + 2, y + 3);
        c.lineTo(nx + 2, ny + 3);
        c.stroke();
        c.strokeStyle = "rgba(255,255,255,1)";
        c.lineWidth = 6.5 - k;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(nx, ny);
        c.stroke();
        x = nx;
        y = ny;
      }
    }
  });
}
/** La pancarte (rapport 1,2). */
export const RATIO_PANCARTE = 1.2;
export function texPancarte(): THREE.CanvasTexture {
  return texture("pa-pancarte", 768, 640, (c) => {
    c.fillStyle = "#FFF8EC";
    c.fillRect(0, 0, 768, 640);
    c.strokeStyle = "#D8202A";
    c.lineWidth = 30;
    c.strokeRect(15, 15, 738, 610);
    c.fillStyle = "#D8202A";
    c.fillRect(30, 30, 708, 170);
    centre(c, "INTERDIT", 384, 120, 600, 150, "#FFFFFF");
    centre(c, "DE SUIVRE", 384, 262, 560, 92, "#1E2430");
    centre(c, "LA DEUXIÈME", 384, 362, 600, 92, "#1E2430");
    centre(c, "TRACE", 384, 478, 560, 140, "#D8202A");
    // deux petites lignes de patin, barrées
    c.strokeStyle = "#2A7AC0";
    c.lineWidth = 9;
    for (const dy of [0, 20]) {
      c.beginPath();
      c.moveTo(150, 575 + dy - 10);
      c.bezierCurveTo(300, 540 + dy, 460, 610 + dy, 620, 565 + dy);
      c.stroke();
    }
  });
}
/** Enseigne de la cabine (rapport 5). */
export function texLocation(): THREE.CanvasTexture {
  return texture("pa-location", 1000, 200, (c) => {
    c.fillStyle = "#B8242C";
    c.fillRect(0, 0, 1000, 200);
    c.strokeStyle = "#FFE2A0";
    c.lineWidth = 10;
    c.strokeRect(14, 14, 972, 172);
    centre(c, "LOCATION DE PATINS", 500, 106, 860, 110, "#FFF2D8");
  });
}
/** Tissu vichy rouge et blanc (coussin de la chaise de cuisine). */
export function texVichy(): THREE.CanvasTexture {
  return texture("pa-vichy", 128, 128, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(216,40,44,0.5)";
    for (let i = 0; i < 4; i++) {
      c.fillRect(i * 32, 0, 16, 128);
      c.fillRect(0, i * 32, 128, 16);
    }
  });
}
/** Autocollant étoile (jaune ou turquoise). */
export function texEtoile(coul = "#FFD83A"): THREE.CanvasTexture {
  return texture(`pa-etoile-${coul}`, 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 26 : 58;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i) c.lineTo(64 + r * Math.cos(a), 66 + r * Math.sin(a));
      else c.moveTo(64 + r * Math.cos(a), 66 + r * Math.sin(a));
    }
    c.closePath();
    c.fillStyle = coul;
    c.fill();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 6;
    c.stroke();
  });
}
/** Plaque de la chambre : « LOU » et deux étoiles (rapport 2). */
export function texLou(): THREE.CanvasTexture {
  return texture("pa-lou", 512, 256, (c) => {
    c.fillStyle = "#2AB8C0";
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = "#FFD83A";
    c.lineWidth = 16;
    c.strokeRect(12, 12, 488, 232);
    centre(c, "LOU", 256, 140, 400, 190, "#FFFFFF");
    for (const [x, y] of [[62, 62], [450, 196]]) {
      c.fillStyle = "#FFD83A";
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 12 : 28;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
      }
      c.fill();
    }
  });
}
/** Dessin d'enfant encadré : deux patineuses main dans la main (rapport 1,3). */
export function texDessin(): THREE.CanvasTexture {
  return texture("pa-dessin", 416, 320, (c) => {
    c.fillStyle = "#EAF6FC";
    c.fillRect(0, 0, 416, 320);
    c.fillStyle = "#BFE2F4";
    c.fillRect(0, 220, 416, 100);
    const bonhomme = (x: number, h: number, coul: string, tete: string) => {
      c.fillStyle = coul;
      c.fillRect(x - 24, 230 - h, 48, h * 0.62);
      c.fillStyle = "#2A2A34";
      c.fillRect(x - 18, 230 - h * 0.38, 13, h * 0.38);
      c.fillRect(x + 5, 230 - h * 0.38, 13, h * 0.38);
      c.fillStyle = "#F0C4A0";
      c.beginPath();
      c.arc(x, 230 - h - 22, 24, 0, 6.3);
      c.fill();
      c.fillStyle = tete;
      c.fillRect(x - 26, 230 - h - 52, 52, 24);
    };
    bonhomme(160, 110, "#D81E5A", "#17171C");
    bonhomme(256, 82, "#22B8C4", "#FFD02A");
    c.strokeStyle = "#F0C4A0";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(184, 160);
    c.lineTo(234, 172);
    c.stroke();
  });
}
