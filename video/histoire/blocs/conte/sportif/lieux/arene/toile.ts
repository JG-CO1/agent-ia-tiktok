/**
 * Lieu « arene » — textures dessinées au canevas : faces du tableau d'affichage (nombres, « 63 PTS », chronomètre, pastilles de score, compteur),
 * panneaux d'année (allumés / éteints), plaque de date du tunnel, écran de téléphone (« I'M BACK »), plaque du compteur de matchs manqués.
 * Aucun nom, aucun logo, aucune marque : uniquement des chiffres, des années et des libellés factuels tirés du récit.
 */
import * as THREE from "three";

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
const POLICE = `"Inter Display", "Inter", "Arial Black", Arial, sans-serif`;
type C2 = CanvasRenderingContext2D;
function rr(c: C2, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
function lueur(c: C2, texte: string, x: number, y: number, taille: number, couleur: string, halo: string, poids = 900) {
  c.font = `${poids} ${taille}px ${POLICE}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.shadowColor = halo;
  c.shadowBlur = taille * 0.22;
  c.fillStyle = couleur;
  c.fillText(texte, x, y);
  c.shadowBlur = 0;
  c.fillText(texte, x, y);
}

export type SpecTableau =
  | { k: "vide" }
  | { k: "nombre"; main: string; sub?: string }
  | { k: "horloge"; main: string; periodes: number }
  | { k: "pastilles"; a: number; b: number }
  | { k: "date"; main: string };
export const cleTableau = (s: SpecTableau) => JSON.stringify(s);

/** Face du tableau d'affichage (fond sombre, diodes ambre). 1024 × 512. */
export function texTableau(s: SpecTableau): THREE.CanvasTexture {
  return texture(`tab-${cleTableau(s)}`, 1024, 512, (c) => {
    c.fillStyle = "#0B0B0F";
    c.fillRect(0, 0, 1024, 512);
    c.strokeStyle = "#B3202A";
    c.lineWidth = 14;
    rr(c, 14, 14, 996, 484, 26);
    c.stroke();
    // grille de diodes discrète
    c.fillStyle = "rgba(255,170,40,0.05)";
    for (let y = 40; y < 480; y += 12) for (let x = 40; x < 990; x += 12) c.fillRect(x, y, 6, 6);
    const AMBRE = "#FFB52E";
    const HALO = "rgba(255,150,20,0.9)";
    if (s.k === "nombre") {
      const t = s.main;
      const sz = t.length > 4 ? 250 : 330;
      lueur(c, t, 512, s.sub ? 220 : 262, sz, AMBRE, HALO);
      if (s.sub) lueur(c, s.sub, 512, 430, 96, "#F4EFE6", "rgba(255,255,255,0.5)", 800);
    } else if (s.k === "horloge") {
      lueur(c, s.main, 512, 250, 300, AMBRE, HALO);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i < s.periodes ? "#FF4A3A" : "#2A1A1C";
        c.beginPath();
        c.arc(412 + i * 66, 440, 20, 0, Math.PI * 2);
        c.fill();
      }
    } else if (s.k === "pastilles") {
      const pa = (x: number, n: number, col: string, ombre: string) => {
        c.fillStyle = ombre;
        c.beginPath();
        c.arc(x, 262, 196, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, 256, 186, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "rgba(255,255,255,0.55)";
        c.lineWidth = 8;
        c.beginPath();
        c.arc(x, 256, 164, 0, Math.PI * 2);
        c.stroke();
        lueur(c, String(n), x, 262, 300, "#FFFFFF", "rgba(255,255,255,0.4)");
      };
      pa(250, s.a, "#C8232C", "#5E0F14");
      pa(774, s.b, "#6B3FA0", "#2D1752");
      lueur(c, "–", 512, 256, 220, "#F4EFE6", "rgba(255,255,255,0.4)", 700);
    } else if (s.k === "date") {
      lueur(c, s.main, 512, 256, s.main.length > 8 ? 130 : 200, AMBRE, HALO);
    }
    // reflet de verre
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "rgba(255,255,255,0.10)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
  });
}

/** Panneau d'année : `allume` = cadre doré et chiffres ambre, sinon plaque éteinte (gris froid). 512 × 256. */
export function texPanneau(texte: string, allume: boolean): THREE.CanvasTexture {
  return texture(`pan-${texte}-${allume ? 1 : 0}`, 512, 256, (c) => {
    c.fillStyle = allume ? "#2A0B0F" : "#17171C";
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = allume ? "#F0B93A" : "#34343C";
    c.lineWidth = 14;
    rr(c, 10, 10, 492, 236, 20);
    c.stroke();
    if (allume) lueur(c, texte, 256, 134, 150, "#FFD27A", "rgba(255,170,40,0.95)");
    else {
      c.font = `900 150px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#2A2A32";
      c.fillText(texte, 256, 134);
    }
  });
}

/** Plaque de date lumineuse du tunnel. 1024 × 256. */
export function texPlaque(texte: string): THREE.CanvasTexture {
  return texture(`plq-${texte}`, 1024, 256, (c) => {
    c.fillStyle = "#14090B";
    c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = "#F0B93A";
    c.lineWidth = 12;
    rr(c, 8, 8, 1008, 240, 24);
    c.stroke();
    lueur(c, texte, 512, 134, 150, "#FFE2A0", "rgba(255,180,60,0.9)", 800);
  });
}

/** Écran de téléphone : fond sombre, seul texte « I'M BACK » (n = 0 → écran noir allumé, 1 → texte plein). 512 × 1024. */
export function texTelephone(n: number): THREE.CanvasTexture {
  const q = Math.round(n * 8) / 8;
  return texture(`tel-${q}`, 512, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0, "#10131C");
    g.addColorStop(1, "#05060A");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 1024);
    if (q > 0) {
      c.globalAlpha = q;
      lueur(c, "I'M", 256, 450, 150, "#FFFFFF", "rgba(255,255,255,0.6)", 900);
      lueur(c, "BACK", 256, 610, 150, "#FFFFFF", "rgba(255,255,255,0.6)", 900);
      c.globalAlpha = 1;
    }
  });
}

/** Plaque du compteur de matchs manqués (chiffre du récit). 512 × 384. */
export function texManques(): THREE.CanvasTexture {
  return texture("manques", 512, 384, (c) => {
    c.fillStyle = "#0B0B0F";
    c.fillRect(0, 0, 512, 384);
    c.strokeStyle = "#6E1A20";
    c.lineWidth = 10;
    rr(c, 8, 8, 496, 368, 18);
    c.stroke();
    lueur(c, "64", 256, 170, 240, "#FF7A5A", "rgba(255,90,60,0.8)");
    lueur(c, "MATCHS", 256, 320, 74, "#C9C4BA", "rgba(255,255,255,0.2)", 800);
  });
}
