/**
 * « Règle n°9 : chaque mensonge fait pousser une fleur » (fleurs) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) :
 * visages expressifs (yeux, clin d'œil, sourcils, bouche qui parle, larmes, cernes, sueur, rides, cils, moustache), texte d'accroche, plaques municipales
 * « RÈGLE N°9 » et « RÈGLE N°10 », enseignes (ÉCOLE, MAIRIE, DENTISTE), étiquettes en carton des fleurs, cadran du réveil « 6:00 », pavés, sable,
 * herbe, papier peint, ciels (printemps, matin, nuit). Tout texte est MESURÉ pour tenir dans son cadre (≤ 86-90 % de la largeur).
 */
import * as THREE from "three";

export const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
type Ctx = CanvasRenderingContext2D;
const memo = new Map<string, THREE.CanvasTexture>();
/** Texture canevas mémorisée par clé ; `rep` = [répétitions u, v] (texture répétée : pavés, herbe). */
export function texture(cle: string, w: number, h: number, dessin: (c: Ctx) => void, rep?: [number, number]): THREE.CanvasTexture {
  const k = rep ? `${cle}|${rep[0]}x${rep[1]}` : cle;
  let t = memo.get(k);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (rep) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rep[0], rep[1]);
    }
    t.needsUpdate = true;
    memo.set(k, t);
  }
  return t;
}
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
const plein = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.fill();
};
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Plus grande taille (≤ max) pour que `texte` tienne dans `largeur`. */
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900, police = POLICE): number {
  let t = max;
  c.font = `${poids} ${t}px ${police}`;
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = `${poids} ${t}px ${police}`;
  }
  return t;
}
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, poids = 900) {
  ajuste(c, texte, largeur, max, poids);
  c.fillStyle = couleur;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(texte, cx, cy);
}

// ------------------------------------------------------------------ Visages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type VisageSpec = { peau: string; yeux: Yeux; regard?: [number, number]; sourcils: Sourcils; bouche: Bouche; ouv?: number; traits?: Trait[]; poil?: string; iris?: string };
const ENCRE = "#2A1E22";
function sourcil(c: Ctx, cx: number, cy: number, angle: number, w = 54, h = 13) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  plein(c, -w / 2, -h / 2, w, h, h / 2);
  c.restore();
}
function dessinerVisage(c: Ctx, s: VisageSpec) {
  const tr = s.traits ?? [];
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255,255,255,0.07)");
  g.addColorStop(1, "rgba(160,60,40,0.08)");
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  const X = [78, 178];
  const yO = 122;
  const [rx, ry] = s.regard ?? [0, 0];
  const ye = s.yeux;
  if (tr.includes("joues") || tr.includes("rougeur")) {
    c.fillStyle = tr.includes("rougeur") ? "rgba(235,90,90,0.5)" : "rgba(255,120,110,0.38)";
    c.beginPath();
    c.ellipse(44, 170, 28, 16, 0, 0, Math.PI * 2);
    c.ellipse(212, 170, 28, 16, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (tr.includes("taches")) {
    c.fillStyle = "rgba(170,90,60,0.5)";
    for (const [x, y] of [[40, 158], [54, 168], [66, 156], [190, 156], [202, 168], [216, 158]] as Array<[number, number]>) {
      c.beginPath();
      c.arc(x, y, 4, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.lineCap = "round";
  c.lineJoin = "round";
  for (let i = 0; i < 2; i++) {
    const x = X[i];
    if (ye === "ferme" || ye === "joie" || (ye === "clin" && i === 1)) {
      c.strokeStyle = ENCRE;
      c.lineWidth = 9;
      c.beginPath();
      if (ye === "joie") c.arc(x, yO + 14, 24, Math.PI * 1.15, Math.PI * 1.85);
      else if (ye === "clin") {
        c.moveTo(x - 24, yO + 2);
        c.quadraticCurveTo(x, yO + 10, x + 24, yO + 2);
      }
      else c.arc(x, yO - 12, 24, Math.PI * 0.18, Math.PI * 0.82);
      c.stroke();
      if (tr.includes("cils")) {
        c.lineWidth = 5;
        const sgn = i === 0 ? -1 : 1;
        c.beginPath();
        c.moveTo(x + sgn * 22, yO + 2);
        c.lineTo(x + sgn * 30, yO + 8);
        c.stroke();
      }
      continue;
    }
    const w = ye === "grand" ? 31 : 27;
    const h = ye === "grand" ? 37 : ye === "plisse" || ye === "clin" ? 15 : ye === "bas" ? 22 : 30;
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.ellipse(x, yO, w, h, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = ENCRE;
    c.lineWidth = 5;
    c.stroke();
    c.save();
    c.beginPath();
    c.ellipse(x, yO, w - 2, h - 2, 0, 0, Math.PI * 2);
    c.clip();
    const px = x + rx * 10;
    const py = yO + ry * 10 + (ye === "bas" ? 7 : 0) - (ye === "haut" ? 9 : 0);
    c.fillStyle = s.iris ?? "#5A3A26";
    c.beginPath();
    c.arc(px, py, ye === "grand" ? 15 : 16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#140C0C";
    c.beginPath();
    c.arc(px, py, 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.arc(px - 6, py - 7, 5, 0, Math.PI * 2);
    c.fill();
    if (tr.includes("larme") || tr.includes("larmes")) {
      // yeux embués : reflet humide sur le bas de l'œil
      c.fillStyle = "rgba(190,235,255,0.55)";
      c.fillRect(x - w, yO + h * 0.35, w * 2, h);
    }
    if (ye === "bas") {
      c.fillStyle = s.peau;
      c.fillRect(x - w, yO - h - 2, w * 2, h * 0.95);
    }
    c.restore();
    if (ye === "bas" || ye === "plisse" || ye === "clin") {
      c.strokeStyle = ENCRE;
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(x - w, yO - (ye === "bas" ? 3 : h - 2));
      c.quadraticCurveTo(x, yO - (ye === "bas" ? 9 : h + 4), x + w, yO - (ye === "bas" ? 3 : h - 2));
      c.stroke();
    }
    if (tr.includes("cils")) {
      c.strokeStyle = ENCRE;
      c.lineWidth = 5;
      const sgn = i === 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        c.moveTo(x + sgn * (w - 6 - k * 7), yO - h * 0.72 + k * 2);
        c.lineTo(x + sgn * (w + 6 - k * 6), yO - h - 8 + k * 3);
        c.stroke();
      }
    }
  }
  c.fillStyle = s.poil ?? ENCRE;
  const ys = ye === "grand" ? 64 : 74;
  switch (s.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.42, 60, 16);
      sourcil(c, X[1] - 2, ys + 12, -0.42, 60, 16);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.4);
      sourcil(c, X[1], ys, 0.4);
      break;
    case "triste":
      sourcil(c, X[0], ys + 6, -0.5);
      sourcil(c, X[1], ys + 6, 0.5);
      break;
    case "haut":
      sourcil(c, X[0], ys - 14, -0.12, 56);
      sourcil(c, X[1], ys - 14, 0.12, 56);
      break;
    case "doux":
      sourcil(c, X[0], ys - 2, -0.2, 52, 11);
      sourcil(c, X[1], ys - 2, 0.2, 52, 11);
      break;
    default:
      sourcil(c, X[0], ys, 0);
      sourcil(c, X[1], ys, 0);
  }
  if (tr.includes("cernes")) {
    c.strokeStyle = "rgba(120,70,90,0.42)";
    c.lineWidth = 6;
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO + 6, 30, Math.PI * 0.2, Math.PI * 0.8);
      c.stroke();
    }
  }
  if (tr.includes("sueur")) {
    c.fillStyle = "rgba(170,225,255,0.95)";
    plein(c, 22, 52, 14, 30, 7);
    plein(c, 214, 40, 16, 34, 8);
    plein(c, 230, 96, 11, 22, 6);
  }
  if (tr.includes("rides")) {
    c.strokeStyle = "rgba(90,50,40,0.5)";
    c.lineWidth = 4;
    for (const sgn of [-1, 1]) {
      const x = 128 + sgn * 104;
      c.beginPath();
      c.moveTo(x, yO - 12);
      c.lineTo(x + sgn * 14, yO - 20);
      c.moveTo(x, yO);
      c.lineTo(x + sgn * 16, yO + 2);
      c.moveTo(128 + sgn * 62, 182);
      c.quadraticCurveTo(128 + sgn * 78, 200, 128 + sgn * 70, 222);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(70, 34);
    c.quadraticCurveTo(128, 26, 186, 34);
    c.stroke();
  }
  const yb = 198;
  const ouv = s.ouv ?? 0;
  c.strokeStyle = ENCRE;
  c.fillStyle = ENCRE;
  if (ouv > 0) {
    const lar = ouv >= 2 ? 64 : 50;
    const hau = ouv >= 2 ? 44 : 24;
    c.fillStyle = "#4A1218";
    plein(c, 128 - lar / 2, yb - hau * 0.4, lar, hau, Math.min(lar, hau) / 2.2);
    c.lineWidth = 7;
    rr(c, 128 - lar / 2, yb - hau * 0.4, lar, hau, Math.min(lar, hau) / 2.2);
    c.stroke();
    if (ouv >= 2) {
      c.fillStyle = "#E8667A";
      plein(c, 128 - lar * 0.26, yb - hau * 0.4 + hau * 0.6, lar * 0.52, hau * 0.3, 9);
    }
  } else {
    c.lineWidth = 10;
    switch (s.bouche) {
      case "sourire":
        c.beginPath();
        c.arc(128, yb - 32, 46, Math.PI * 0.2, Math.PI * 0.8);
        c.stroke();
        break;
      case "doux":
        c.lineWidth = 9;
        c.beginPath();
        c.arc(128, yb - 52, 60, Math.PI * 0.33, Math.PI * 0.67);
        c.stroke();
        break;
      case "rire":
        c.fillStyle = "#4A1218";
        c.beginPath();
        c.arc(128, yb - 26, 52, 0, Math.PI);
        c.closePath();
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.fillRect(82, yb - 27, 92, 15);
        c.lineWidth = 7;
        c.beginPath();
        c.arc(128, yb - 26, 52, 0, Math.PI);
        c.closePath();
        c.stroke();
        break;
      case "triste":
        c.beginPath();
        c.arc(128, yb + 36, 42, Math.PI * 1.24, Math.PI * 1.76);
        c.stroke();
        break;
      case "o":
        c.fillStyle = "#4A1218";
        plein(c, 128 - 17, yb - 16, 34, 42, 15);
        break;
      case "pince":
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(102, yb + 2);
        c.quadraticCurveTo(128, yb - 6, 154, yb + 2);
        c.stroke();
        break;
      case "dents":
        c.fillStyle = "#FFFFFF";
        plein(c, 84, yb - 22, 88, 30, 12);
        c.lineWidth = 6;
        rr(c, 84, yb - 22, 88, 30, 12);
        c.stroke();
        c.beginPath();
        c.moveTo(84, yb - 7);
        c.lineTo(172, yb - 7);
        for (let k = 1; k < 5; k++) {
          c.moveTo(84 + k * 17.6, yb - 22);
          c.lineTo(84 + k * 17.6, yb + 8);
        }
        c.lineWidth = 3;
        c.stroke();
        break;
      case "grimace":
        c.lineWidth = 8;
        c.beginPath();
        c.moveTo(92, yb + 4);
        for (let i = 0; i < 6; i++) c.lineTo(92 + (i + 1) * 12, yb + (i % 2 ? 4 : -6));
        c.stroke();
        break;
      default:
        c.beginPath();
        c.moveTo(104, yb);
        c.lineTo(152, yb);
        c.stroke();
    }
  }
  if (tr.includes("moustache")) {
    c.fillStyle = s.poil ?? "#5A3A26";
    plein(c, 72, 156, 112, 22, 11);
    plein(c, 60, 166, 30, 20, 10);
    plein(c, 166, 166, 30, 20, 10);
  }
  if (tr.includes("larme") || tr.includes("larmes")) {
    c.fillStyle = "rgba(170,225,255,0.95)";
    plein(c, X[1] + 10, yO + 30, 13, 44, 7);
    if (tr.includes("larmes")) plein(c, X[0] - 22, yO + 32, 13, 38, 7);
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.beginPath();
    c.arc(X[1] + 16, yO + 40, 3.5, 0, Math.PI * 2);
    c.fill();
  }
}
export function texVisage(s: VisageSpec): THREE.CanvasTexture {
  const cle = `fl-vis|${s.peau}|${s.yeux}|${(s.regard ?? [0, 0]).map((x) => x.toFixed(1)).join(",")}|${s.sourcils}|${s.bouche}|${s.ouv ?? 0}|${(s.traits ?? []).join(",")}|${s.poil ?? ""}|${s.iris ?? ""}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}


// ------------------------------------------------------------------ Texte d'accroche (collé à la caméra)
/** « RÈGLE N°9 » (or) + « CHAQUE MENSONGE / FAIT POUSSER UNE FLEUR » (blanc cerné). Fond transparent, 1024 × 520. */
export function texAccroche(): THREE.CanvasTexture {
  return texture("fl-accroche", 1024, 520, (c) => {
    c.clearRect(0, 0, 1024, 520);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [
      ["RÈGLE N°9", "#FFD36A", 92, 150],
      ["CHAQUE MENSONGE", "#FFFFFF", 262, 104],
      ["FAIT POUSSER UNE FLEUR", "#FFFFFF", 392, 104],
    ];
    for (const [t, col, y, max] of L) {
      ajuste(c, t, 880, max);
      c.strokeStyle = "#1A1420";
      c.lineWidth = 24;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}

// ------------------------------------------------------------------ Plaques et enseignes
/** Plaque émaillée municipale (vert sapin, liseré crème, petite frise de fleurs) : lignes de texte, la ligne `fort` en or. */
export function texPlaqueVille(cle: string, lignes: Array<[string, number]>, w = 1024, h = 640, fort = 1): THREE.CanvasTexture {
  return texture(`fl-plaque|${cle}`, w, h, (c) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#2E6B4E");
    g.addColorStop(1, "#1F4D38");
    c.fillStyle = g;
    plein(c, 0, 0, w, h, h * 0.08);
    c.strokeStyle = "#F6EEDA";
    c.lineWidth = h * 0.03;
    rr(c, h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1, h * 0.06);
    c.stroke();
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(255,255,255,${0.03 + 0.04 * al(i)})`;
      c.beginPath();
      c.arc(al(i * 3.1) * w, al(i * 5.7) * h, 2 + 6 * al(i * 7.3), 0, Math.PI * 2);
      c.fill();
    }
    // petites fleurs peintes dans les coins
    for (const [x, y] of [[h * 0.14, h * 0.15], [w - h * 0.14, h * 0.15], [h * 0.14, h * 0.85], [w - h * 0.14, h * 0.85]] as Array<[number, number]>) {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        c.fillStyle = "#F08AB0";
        c.beginPath();
        c.arc(x + Math.cos(a) * h * 0.028, y + Math.sin(a) * h * 0.028, h * 0.022, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "#FFD36A";
      c.beginPath();
      c.arc(x, y, h * 0.018, 0, Math.PI * 2);
      c.fill();
    }
    const tot = lignes.reduce((a, [, k]) => a + k, 0);
    let y = h * 0.12;
    const H = h * 0.76;
    lignes.forEach(([t, k], i) => {
      const lh = (H * k) / tot;
      ecrire(c, t, w / 2, y + lh / 2, w * 0.74, lh * 0.78, i === fort ? "#FFD36A" : "#F6EEDA");
      y += lh;
    });
  });
}
export const texRegle9 = () => texPlaqueVille("r9", [["RÈGLEMENT DE LA VILLE", 0.8], ["RÈGLE N°9", 1.5], ["CHAQUE MENSONGE", 0.95], ["FAIT POUSSER UNE FLEUR", 0.95]]);
export const texRegle10 = () => texPlaqueVille("r10", [["RÈGLE N°10", 1.45], ["DEMAIN", 0.95]], 1024, 560, 0);
/** Enseigne peinte (fond, encre). */
export function texEnseigne(texte: string, fond = "#2E6B4E", encre = "#F6EEDA", w = 1024, h = 220): THREE.CanvasTexture {
  return texture(`fl-ens|${texte}|${fond}`, w, h, (c) => {
    c.fillStyle = fond;
    plein(c, 0, 0, w, h, 24);
    c.strokeStyle = encre;
    c.lineWidth = 8;
    rr(c, 14, 14, w - 28, h - 28, 18);
    c.stroke();
    ecrire(c, texte, w / 2, h / 2 + 4, w * 0.82, h * 0.6, encre);
  });
}

// ------------------------------------------------------------------ Étiquettes en carton (fleurs)
/** Coupe un texte en lignes (au plus 2) équilibrées. */
function lignesDe(texte: string): string[] {
  if (texte.length <= 13) return [texte];
  const mots = texte.split(" ");
  let best: string[] = [texte];
  let ecart = 1e9;
  for (let i = 1; i < mots.length; i++) {
    const a = mots.slice(0, i).join(" ");
    const b = mots.slice(i).join(" ");
    const e = Math.abs(a.length - b.length);
    if (e < ecart) {
      ecart = e;
      best = [a, b];
    }
  }
  return best;
}
/** Petite étiquette en carton kraft accrochée par une ficelle, texte manuscrit (marqueur) sur une ou deux lignes. 512 × 300, fond transparent. */
export function texEtiquette(texte: string): THREE.CanvasTexture {
  return texture(`fl-etiq|${texte}`, 512, 300, (c) => {
    c.clearRect(0, 0, 512, 300);
    // forme d'étiquette : rectangle à coins coupés côté gauche (trou + ficelle)
    c.fillStyle = "#E9D3A6";
    c.beginPath();
    c.moveTo(70, 10);
    c.lineTo(500, 10);
    c.quadraticCurveTo(508, 10, 508, 22);
    c.lineTo(508, 278);
    c.quadraticCurveTo(508, 290, 496, 290);
    c.lineTo(70, 290);
    c.lineTo(8, 222);
    c.lineTo(8, 78);
    c.closePath();
    c.fill();
    c.strokeStyle = "#B08A55";
    c.lineWidth = 6;
    c.stroke();
    // fibres du carton
    for (let i = 0; i < 60; i++) {
      c.strokeStyle = `rgba(140,100,50,${0.05 + 0.06 * al(i * 2.3)})`;
      c.lineWidth = 2;
      c.beginPath();
      const x = 30 + al(i * 3.7) * 460;
      const y = 20 + al(i * 5.9) * 260;
      c.moveTo(x, y);
      c.lineTo(x + 20 + 30 * al(i), y + (al(i * 7.1) - 0.5) * 6);
      c.stroke();
    }
    // œillet
    c.fillStyle = "#F4EBD6";
    c.beginPath();
    c.arc(52, 150, 20, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#9A7A4A";
    c.lineWidth = 5;
    c.stroke();
    // texte
    const L = lignesDe(texte);
    c.fillStyle = "#2A2030";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const larg = 370;
    const cx = 290;
    if (L.length === 1) {
      const t = ajuste(c, L[0], larg, 110, 900);
      c.font = `900 ${t}px ${POLICE}`;
      c.fillText(L[0], cx, 154);
    } else {
      const t = Math.min(ajuste(c, L[0], larg, 92, 900), ajuste(c, L[1], larg, 92, 900));
      c.font = `900 ${t}px ${POLICE}`;
      c.fillText(L[0], cx, 150 - t * 0.58);
      c.fillText(L[1], cx, 150 + t * 0.62);
    }
  });
}
/** Petite étiquette illisible (fond du jardin : traits de marqueur). 128 × 76. */
export function texEtiquetteFond(g: number): THREE.CanvasTexture {
  return texture(`fl-etiqf|${g % 6}`, 128, 76, (c) => {
    c.clearRect(0, 0, 128, 76);
    c.fillStyle = g % 2 ? "#E9D3A6" : "#EEDDB8";
    plein(c, 4, 4, 120, 68, 8);
    c.strokeStyle = "#3A2A30";
    c.lineWidth = 5;
    c.lineCap = "round";
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      const y = 26 + k * 22;
      c.moveTo(24, y);
      for (let i = 0; i < 8; i++) c.lineTo(26 + i * 11, y + (al(g * 9 + i + k * 3) - 0.5) * 8);
      c.stroke();
    }
  });
}

// ------------------------------------------------------------------ Réveil
/** Cadran à chiffres lumineux « 6:00 » (rouge orangé sur noir). 256 × 128 (sert d'emissiveMap). */
export function texReveil(texte = "6:00"): THREE.CanvasTexture {
  return texture(`fl-reveil|${texte}`, 256, 128, (c) => {
    c.fillStyle = "#0A0606";
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = "#FF5A3A";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const t = ajuste(c, texte, 210, 104, 800);
    c.font = `800 ${t}px ${POLICE}`;
    c.fillText(texte, 128, 68);
  });
}

// ------------------------------------------------------------------ Matières
/** Pavés de la place (crème et ocre), texture répétée (1 tuile = 4 × 4 u). */
export function texPave(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "fl-pave",
    512,
    512,
    (c) => {
      c.fillStyle = "#8C7F6E";
      c.fillRect(0, 0, 512, 512);
      const n = 8;
      const s = 512 / n;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n + 1; i++) {
          const x = i * s - (j % 2 ? s / 2 : 0);
          const v = al(i * 13 + j * 7);
          c.fillStyle = `rgb(${Math.round(196 + 30 * v)},${Math.round(178 + 26 * v)},${Math.round(150 + 22 * v)})`;
          plein(c, x + 3, j * s + 3, s - 6, s - 6, 10);
          c.fillStyle = `rgba(255,255,255,${0.05 + 0.06 * al(i + j * 31)})`;
          plein(c, x + 8, j * s + 7, s * 0.5, s * 0.16, 6);
        }
    },
    rep,
  );
}
/** Sable de la cour (texture répétée). */
export function texSable(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "fl-sable",
    256,
    256,
    (c) => {
      c.fillStyle = "#D9C49A";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1400; i++) {
        c.fillStyle = al(i * 1.37) > 0.5 ? "rgba(255,240,210,0.35)" : "rgba(150,120,80,0.25)";
        c.fillRect(al(i * 2.9) * 256, al(i * 4.1) * 256, 2, 2);
      }
    },
    rep,
  );
}
/** Herbe tendre de printemps (texture répétée) avec petites pâquerettes. */
export function texHerbe(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "fl-herbe",
    256,
    256,
    (c) => {
      c.fillStyle = "#6FA855";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        const v = al(i * 1.37);
        c.fillStyle = v > 0.5 ? "rgba(170,215,120,0.55)" : "rgba(60,110,50,0.45)";
        c.fillRect(al(i * 2.9) * 256, al(i * 4.1) * 256, 2, 5 + 6 * al(i * 6.7));
      }
      for (let i = 0; i < 14; i++) {
        const x = al(i * 8.1) * 256;
        const y = al(i * 9.3) * 256;
        c.fillStyle = "#FFFFFF";
        c.beginPath();
        c.arc(x, y, 3.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#F2C230";
        c.beginPath();
        c.arc(x, y, 1.4, 0, Math.PI * 2);
        c.fill();
      }
    },
    rep,
  );
}
/** Papier peint à rayures et petites fleurs (intérieurs). */
export function texPapierPeint(fond: string, raie: string, fleur: string): THREE.CanvasTexture {
  return texture(
    `fl-pp|${fond}|${raie}|${fleur}`,
    256,
    256,
    (c) => {
      c.fillStyle = fond;
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = raie;
      for (let x = 0; x < 256; x += 64) c.fillRect(x, 0, 14, 256);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const x = 39 + i * 64;
          const y = 32 + j * 64 + (i % 2) * 32;
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2;
            c.fillStyle = fleur;
            c.beginPath();
            c.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4, 0, Math.PI * 2);
            c.fill();
          }
        }
    },
    [1, 1],
  );
}
/** Parquet (texture répétée). */
export function texParquet(rep: [number, number], teinte = "#A9744A"): THREE.CanvasTexture {
  return texture(
    `fl-parquet|${teinte}`,
    256,
    256,
    (c) => {
      c.fillStyle = teinte;
      c.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 8; j++) {
        const dec = (j % 2) * 64;
        for (let i = -1; i < 3; i++) {
          const v = al(i * 7 + j * 13);
          c.fillStyle = `rgba(${v > 0.5 ? "255,230,190" : "60,30,10"},${0.05 + 0.08 * v})`;
          c.fillRect(i * 128 + dec + 2, j * 32 + 2, 124, 28);
        }
        c.fillStyle = "rgba(40,20,10,0.35)";
        c.fillRect(0, j * 32, 256, 2);
      }
    },
    rep,
  );
}
/** Dôme de ciel : dégradé vertical (u = 0 en bas). `genre` : printemps (bleu tendre), matin (rose doré). */
export function texCiel(genre: "jour" | "matin"): THREE.CanvasTexture {
  return texture(`fl-ciel|${genre}`, 16, 512, (c) => {
    const g = c.createLinearGradient(0, 512, 0, 0);
    if (genre === "matin") {
      g.addColorStop(0, "#F6D9C0");
      g.addColorStop(0.48, "#FBE3C4");
      g.addColorStop(0.6, "#F4CDB8");
      g.addColorStop(0.78, "#B9D2EC");
      g.addColorStop(1, "#86AEDE");
    } else {
      g.addColorStop(0, "#E9F1F4");
      g.addColorStop(0.48, "#D6E9F2");
      g.addColorStop(0.6, "#AFD3EE");
      g.addColorStop(0.8, "#82B6E6");
      g.addColorStop(1, "#5E98D8");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 16, 512);
  });
}
/** Couverture de cahier (petite étiquette blanche). */
export function texCahier(couleur: string): THREE.CanvasTexture {
  return texture(`fl-cahier|${couleur}`, 128, 160, (c) => {
    c.fillStyle = couleur;
    c.fillRect(0, 0, 128, 160);
    c.fillStyle = "#F7F5EF";
    plein(c, 24, 30, 80, 44, 6);
    c.strokeStyle = "#5A6A8A";
    c.lineWidth = 3;
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      c.moveTo(34, 46 + k * 14);
      c.lineTo(94, 46 + k * 14);
      c.stroke();
    }
  });
}
