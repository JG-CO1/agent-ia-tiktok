/**
 * Lieu « place » — textures dessinées au canevas (aucune image externe) : les dix panneaux numérotés, le cadran de l'horloge, l'enseigne de la boutique,
 * ciels des trois ambiances, rideau de « notre maison », et le carnet rouge (double page qui se remplit d'écriture).
 */
import * as THREE from "three";
import { alea, REGLES, type Amb } from "./repere";

const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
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
/** Coupe un texte en lignes qui tiennent dans `largeur` pixels. */
function lignes(c: CanvasRenderingContext2D, texte: string, largeur: number): string[] {
  const mots = texte.split(" ");
  const out: string[] = [];
  let cur = "";
  for (const m of mots) {
    const essai = cur ? `${cur} ${m}` : m;
    if (c.measureText(essai).width > largeur && cur) {
      out.push(cur);
      cur = m;
    } else cur = essai;
  }
  if (cur) out.push(cur);
  return out;
}

// ------------------------------------------------------------------ Les dix panneaux
export function texPanneau(k: number): THREE.CanvasTexture {
  return texture(`panneau-${k}`, 512, 720, (c) => {
    c.fillStyle = "#101A33";
    c.fillRect(0, 0, 512, 720);
    // bordure claire et liseré
    c.strokeStyle = "#F2EBD8";
    c.lineWidth = 14;
    rr(c, 14, 14, 484, 692, 26);
    c.stroke();
    c.strokeStyle = "#FFD83A";
    c.lineWidth = 4;
    rr(c, 32, 32, 448, 656, 18);
    c.stroke();
    // bandeau « RÈGLE » et numéro
    c.fillStyle = "#FFD83A";
    c.font = `900 40px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("R È G L E", 256, 76);
    c.beginPath();
    c.arc(256, 168, 68, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#101A33";
    c.font = `900 ${k === 9 ? 70 : 92}px ${POLICE}`;
    c.fillText(String(k + 1), 256, 172);
    c.fillStyle = "#FFD83A";
    c.fillRect(96, 262, 320, 6);
    // texte en capitales, taille ajustée
    const texte = REGLES[k];
    let taille = 64;
    let L: string[] = [];
    for (; taille >= 34; taille -= 2) {
      c.font = `900 ${taille}px ${POLICE}`;
      L = lignes(c, texte, 400);
      if (L.length * taille * 1.16 <= 400) break;
    }
    c.fillStyle = "#F7F2E4";
    c.textBaseline = "alphabetic";
    const h = L.length * taille * 1.16;
    const y0 = 300 + (400 - h) / 2 + taille * 0.9;
    L.forEach((l, i) => c.fillText(l, 256, y0 + i * taille * 1.16));
  });
}

// ------------------------------------------------------------------ Cadran de l'horloge (sans aiguilles : elles sont en 3D)
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 512, 512, (c) => {
    const R = 244;
    c.fillStyle = "#2A2420";
    c.beginPath();
    c.arc(256, 256, 256, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#F4ECD6";
    c.beginPath();
    c.arc(256, 256, R, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#C9A24A";
    c.lineWidth = 9;
    c.beginPath();
    c.arc(256, 256, R - 12, 0, Math.PI * 2);
    c.stroke();
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2;
      const r1 = k % 5 === 0 ? R - 58 : R - 36;
      c.strokeStyle = "#2A2420";
      c.lineWidth = k % 5 === 0 ? 11 : 4;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * (R - 20), 256 - Math.cos(a) * (R - 20));
      c.lineTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1);
      c.stroke();
    }
    c.fillStyle = "#2A2420";
    c.font = `900 56px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (const [n, a] of [[12, 0], [3, 90], [6, 180], [9, 270]] as Array<[number, number]>) {
      const r = R - 92;
      c.fillText(String(n), 256 + Math.sin((a * Math.PI) / 180) * r, 262 - Math.cos((a * Math.PI) / 180) * r);
    }
  });
}

// ------------------------------------------------------------------ Enseigne de la boutique
export function texEnseigne(): THREE.CanvasTexture {
  return texture("enseigne", 1024, 128, (c) => {
    c.fillStyle = "#1F4A3A";
    c.fillRect(0, 0, 1024, 128);
    c.strokeStyle = "#F2D88A";
    c.lineWidth = 8;
    rr(c, 8, 8, 1008, 112, 14);
    c.stroke();
    c.fillStyle = "#F7E7B0";
    c.font = `900 82px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("ÉPICERIE · FRUITS · PAIN", 512, 68);
  });
}

// ------------------------------------------------------------------ Ciels
const CIELS: Record<Amb, [string, string, string, string]> = {
  // [zénith, haut, milieu, horizon]
  nuit: ["#04071F", "#0B1550", "#1B2A78", "#34469A"],
  heure: ["#07040F", "#1C0F36", "#4A2250", "#9A4A56"],
  aube: ["#5C8FD2", "#9BB8E0", "#F0C6B8", "#FFD6A0"],
};
export function texCiel(a: Amb): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 8, 256, (c) => {
    const [z, h, m, o] = CIELS[a];
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, z);
    g.addColorStop(0.4, h);
    g.addColorStop(0.72, m);
    g.addColorStop(0.9, o);
    g.addColorStop(1, o);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}

// ------------------------------------------------------------------ Rideau (voile crème avec plis)
export function texRideau(): THREE.CanvasTexture {
  return texture("rideau", 256, 256, (c) => {
    c.fillStyle = "#F4E6C8";
    c.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 9; k++) {
      c.fillStyle = k % 2 ? "rgba(190,150,100,0.35)" : "rgba(255,250,235,0.5)";
      c.fillRect(k * 28.4, 0, 14, 256);
    }
    c.fillStyle = "rgba(190,150,100,0.5)";
    c.fillRect(0, 0, 256, 14);
  });
}

// ------------------------------------------------------------------ Le carnet rouge : double page qui se remplit
const NOTES = [
  "1. porte : jamais fermer à clé",
  "2. mon nom après 21 h : se taire",
  "3. verre cassé : tout garder",
  "4. une place vide à table",
  "5. le dernier train",
  "6. une chanson inachevée",
  "7. un mur en blanc",
  "8. donner son ombre",
  "9. lumière, maison vide",
  "10. oublier un anniversaire",
];
let carnetCv: HTMLCanvasElement | null = null;
let carnetTex: THREE.CanvasTexture | null = null;
/** Double page (1024 × 640) ; `p` = nombre de lignes écrites (0 → 10 → 14 avec la page de droite) ; la dernière ligne s'écrit lettre par lettre. */
export function texCarnet(p: number): THREE.CanvasTexture {
  if (!carnetCv) {
    carnetCv = document.createElement("canvas");
    carnetCv.width = 1024;
    carnetCv.height = 640;
    carnetTex = new THREE.CanvasTexture(carnetCv);
    carnetTex.colorSpace = THREE.SRGBColorSpace;
    carnetTex.anisotropy = 8;
  }
  const c = carnetCv.getContext("2d")!;
  c.fillStyle = "#F3E9CF";
  c.fillRect(0, 0, 1024, 640);
  // pli central, lignes
  const g = c.createLinearGradient(452, 0, 572, 0);
  g.addColorStop(0, "rgba(120,90,50,0)");
  g.addColorStop(0.5, "rgba(120,90,50,0.55)");
  g.addColorStop(1, "rgba(120,90,50,0)");
  c.fillStyle = g;
  c.fillRect(452, 0, 120, 640);
  c.strokeStyle = "rgba(90,120,170,0.35)";
  c.lineWidth = 2;
  for (let y = 120; y < 620; y += 40) {
    c.beginPath();
    c.moveTo(40, y);
    c.lineTo(470, y);
    c.moveTo(554, y);
    c.lineTo(984, y);
    c.stroke();
  }
  c.strokeStyle = "rgba(200,70,70,0.45)";
  c.beginPath();
  c.moveTo(78, 30);
  c.lineTo(78, 620);
  c.stroke();
  // écriture
  c.fillStyle = "#1B2540";
  c.textBaseline = "alphabetic";
  const main = (texte: string, x: number, y: number, taille: number, graine: number, rot = 0) => {
    c.font = `italic 700 ${taille}px ${POLICE}`;
    let cx = x;
    for (let i = 0; i < texte.length; i++) {
      const j = (alea(graine * 31 + i) - 0.5) * 3.4;
      c.save();
      c.translate(cx, y + j);
      c.rotate(rot + (alea(graine * 17 + i) - 0.5) * 0.09);
      c.fillText(texte[i], 0, 0);
      c.restore();
      cx += c.measureText(texte[i]).width * 0.97;
    }
  };
  const n = Math.max(0, Math.min(14, p));
  if (n > 0) {
    main("LES RÈGLES", 92, 84, 44, 1);
    c.strokeStyle = "#1B2540";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(92, 96);
    c.lineTo(330, 99);
    c.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const q = Math.max(0, Math.min(1, n - i));
    if (q <= 0) break;
    const t = NOTES[i];
    main(t.slice(0, Math.round(t.length * q)), 92, 154 + i * 40, 29, i + 3);
  }
  if (n > 10) {
    const q2 = n - 10;
    const lignesD = ["pourquoi maman", "m'a menti ?", "personne ne dit", "ce qui arrive", "après"];
    for (let i = 0; i < 5; i++) {
      const q = Math.max(0, Math.min(1, q2 - i * 0.8));
      if (q <= 0) break;
      const t = lignesD[i];
      main(t.slice(0, Math.round(t.length * q)), 586, 154 + i * 80, 40, i + 40);
    }
    // gribouillis : trait qui s'étend
    c.strokeStyle = "#1B2540";
    c.lineWidth = 3;
    c.beginPath();
    const len = Math.min(1, Math.max(0, (q2 - 2) / 2));
    for (let x = 0; x < 380 * len; x += 5) {
      const y = 540 + Math.sin(x * 0.15) * 12 + Math.sin(x * 0.41) * 6;
      if (x === 0) c.moveTo(590 + x, y);
      else c.lineTo(590 + x, y);
    }
    c.stroke();
  }
  carnetTex!.needsUpdate = true;
  return carnetTex!;
}
