/**
 * « Règle n°8 : chaque regret devient un nuage » (nuages) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) :
 * visages expressifs (yeux, sourcils, bouche qui parle, larmes, rides, cils, moustache), texte d'accroche, panneau municipal « RÈGLE N°8 »,
 * panneau « RÈGLE N°9 », enseigne de la boulangerie, papiers manuscrits (« PARDON », « TU ME MANQUES », « JE REVIENS »), étiquettes datées des bocaux,
 * pavés mouillés, ciels (gris de pluie, or du final). Tout texte est MESURÉ pour tenir dans son cadre (≤ 86-90 % de la largeur).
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
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur";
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
    if (ye === "ferme" || ye === "joie") {
      c.strokeStyle = ENCRE;
      c.lineWidth = 9;
      c.beginPath();
      if (ye === "joie") c.arc(x, yO + 14, 24, Math.PI * 1.15, Math.PI * 1.85);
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
    const h = ye === "grand" ? 37 : ye === "plisse" ? 17 : ye === "bas" ? 22 : 30;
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
    if (ye === "bas" || ye === "plisse") {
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
  const cle = `ng-vis|${s.peau}|${s.yeux}|${(s.regard ?? [0, 0]).map((x) => x.toFixed(1)).join(",")}|${s.sourcils}|${s.bouche}|${s.ouv ?? 0}|${(s.traits ?? []).join(",")}|${s.poil ?? ""}|${s.iris ?? ""}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Texte d'accroche (collé à la caméra)
/** « RÈGLE N°8 » (or) + « CHAQUE REGRET / DEVIENT UN NUAGE » (blanc cerné). Fond transparent, 1024 × 520. */
export function texAccroche(): THREE.CanvasTexture {
  return texture("ng-accroche", 1024, 520, (c) => {
    c.clearRect(0, 0, 1024, 520);
    c.lineJoin = "round";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const L: Array<[string, string, number, number]> = [
      ["RÈGLE N°8", "#FFD36A", 92, 150],
      ["CHAQUE REGRET", "#FFFFFF", 262, 108],
      ["DEVIENT UN NUAGE", "#FFFFFF", 392, 108],
    ];
    for (const [t, col, y, max] of L) {
      ajuste(c, t, 900, max);
      c.strokeStyle = "#141820";
      c.lineWidth = 24;
      c.strokeText(t, 512, y);
      c.fillStyle = col;
      c.fillText(t, 512, y);
    }
  });
}

// ------------------------------------------------------------------ Panneaux de la ville
/** Plaque émaillée municipale (bleu nuit, liseré blanc) : lignes de texte, la ligne `fort` en or. */
export function texPlaqueVille(cle: string, lignes: Array<[string, number]>, w = 1024, h = 640, fort = 1): THREE.CanvasTexture {
  return texture(`ng-plaque|${cle}`, w, h, (c) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#22406E");
    g.addColorStop(1, "#16294A");
    c.fillStyle = g;
    plein(c, 0, 0, w, h, h * 0.08);
    c.strokeStyle = "#F4F1E8";
    c.lineWidth = h * 0.03;
    rr(c, h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1, h * 0.06);
    c.stroke();
    // usure de l'émail
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(255,255,255,${0.03 + 0.04 * al(i)})`;
      c.beginPath();
      c.arc(al(i * 3.1) * w, al(i * 5.7) * h, 2 + 6 * al(i * 7.3), 0, Math.PI * 2);
      c.fill();
    }
    const tot = lignes.reduce((a, [, k]) => a + k, 0);
    let y = h * 0.12;
    const H = h * 0.76;
    lignes.forEach(([t, k], i) => {
      const lh = (H * k) / tot;
      ecrire(c, t, w / 2, y + lh / 2, w * 0.82, lh * 0.78, i === fort ? "#FFD36A" : "#F4F1E8");
      y += lh;
    });
  });
}
export const texRegle8 = () => texPlaqueVille("r8", [["RÈGLEMENT DE LA VILLE", 0.8], ["RÈGLE N°8", 1.5], ["CHAQUE REGRET", 0.95], ["DEVIENT UN NUAGE", 0.95]]);
export const texRegle9 = () => texPlaqueVille("r9", [["RÈGLE N°9", 1.4], ["DEMAIN", 0.9]], 1024, 512, 0);
/** Enseigne peinte sur bois. */
export function texEnseigne(texte: string, fond = "#6B3E22", encre = "#F6E2B8", w = 1024, h = 220): THREE.CanvasTexture {
  return texture(`ng-ens|${texte}|${fond}`, w, h, (c) => {
    c.fillStyle = fond;
    plein(c, 0, 0, w, h, 24);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = `rgba(0,0,0,${0.06 + 0.05 * al(i)})`;
      c.fillRect(0, (i / 9) * h, w, 3);
    }
    c.strokeStyle = encre;
    c.lineWidth = 8;
    rr(c, 14, 14, w - 28, h - 28, 18);
    c.stroke();
    ecrire(c, texte, w / 2, h / 2 + 4, w * 0.84, h * 0.6, encre);
  });
}

// ------------------------------------------------------------------ Papiers manuscrits
/** Encre bleue « manuscrite » : lettres posées une à une, légèrement penchées et décalées (graine fixe). */
function manuscrit(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, graine: number) {
  const t = ajuste(c, texte, largeur * 0.92, max, 700);
  c.font = `700 ${t}px ${POLICE}`;
  const ws = [...texte].map((ch) => c.measureText(ch).width * 1.02);
  const tot = ws.reduce((a, b) => a + b, 0);
  let x = cx - tot / 2;
  c.fillStyle = "#1F3F8F";
  c.textBaseline = "middle";
  c.textAlign = "left";
  [...texte].forEach((ch, i) => {
    c.save();
    c.translate(x, cy + (al(graine + i * 1.7) - 0.5) * t * 0.1);
    c.transform(1, 0, -0.18, 1, 0, 0);
    c.rotate((al(graine + i * 3.3) - 0.5) * 0.12);
    c.fillText(ch, 0, 0);
    c.restore();
    x += ws[i];
  });
  // soulignement à la main
  c.strokeStyle = "rgba(31,63,143,0.75)";
  c.lineWidth = Math.max(3, t * 0.06);
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(cx - tot * 0.46, cy + t * 0.62);
  c.quadraticCurveTo(cx, cy + t * 0.7 + 6, cx + tot * 0.44, cy + t * 0.58);
  c.stroke();
}
/** Petit papier plié, crème, avec un mot manuscrit (une ou deux lignes). 640 × 420. */
export function texPapier(lignes: string[], graine = 1): THREE.CanvasTexture {
  return texture(`ng-papier|${lignes.join("/")}|${graine}`, 640, 420, (c) => {
    c.fillStyle = "#F7F0DE";
    c.fillRect(0, 0, 640, 420);
    // plis (le papier a été plié en quatre) et grain
    c.strokeStyle = "rgba(120,100,70,0.22)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(320, 0);
    c.lineTo(320, 420);
    c.moveTo(0, 210);
    c.lineTo(640, 210);
    c.stroke();
    for (let i = 0; i < 6; i++) {
      c.fillStyle = `rgba(150,120,80,${0.05 + 0.05 * al(graine * 9 + i)})`;
      c.beginPath();
      c.ellipse(al(graine + i * 2.1) * 640, al(graine + i * 4.3) * 420, 30 + 40 * al(i), 20 + 30 * al(i + 1), 0, 0, Math.PI * 2);
      c.fill();
    }
    // lignes de cahier très pâles
    c.strokeStyle = "rgba(90,130,200,0.18)";
    c.lineWidth = 2;
    for (let y = 60; y < 420; y += 52) {
      c.beginPath();
      c.moveTo(20, y);
      c.lineTo(620, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(150,110,70,0.35)";
    c.lineWidth = 6;
    c.strokeRect(3, 3, 634, 414);
    if (lignes.length === 1) manuscrit(c, lignes[0], 320, 205, 560, 150, graine);
    else lignes.forEach((l, i) => manuscrit(c, l, 320, 130 + i * 150, 560, 118, graine + i * 11));
  });
}

// ------------------------------------------------------------------ Étiquettes des bocaux
const MOIS = ["JANV.", "FÉVR.", "MARS", "AVRIL", "MAI", "JUIN", "JUIL.", "AOÛT", "SEPT.", "OCT.", "NOV.", "DÉC."];
/** Date de l'étiquette du bocal n° i (déterministe). Les deux premières sont celles de la régie. */
export function dateBocal(i: number): string {
  if (i === 0) return "14 MARS";
  if (i === 1) return "2 JUIN";
  const dt = `${1 + Math.floor(al(i * 2.31) * 28)} ${MOIS[Math.floor(al(i * 5.17) * 12)]}`;
  // les dates de la régie restent uniques (une seule étiquette « 14 MARS » : celle du bocal du gros plan)
  return dt === "14 MARS" || dt === "2 JUIN" ? `${15 + Math.floor(al(i * 3.7) * 13)} ${MOIS[Math.floor(al(i * 5.17) * 12)]}` : dt;
}
function etiquette(c: Ctx, x: number, y: number, w: number, h: number, texte: string, graine: number) {
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.rotate((al(graine) - 0.5) * 0.06);
  c.fillStyle = al(graine * 1.3) > 0.5 ? "#FBF4E2" : "#F4E9CF";
  plein(c, -w / 2, -h / 2, w, h, h * 0.12);
  c.strokeStyle = "#9C7A52";
  c.lineWidth = Math.max(2, h * 0.05);
  rr(c, -w / 2 + h * 0.08, -h / 2 + h * 0.08, w - h * 0.16, h - h * 0.16, h * 0.08);
  c.stroke();
  const t = ajuste(c, texte, w * 0.8, h * 0.6, 800);
  c.font = `800 ${t}px ${POLICE}`;
  c.fillStyle = "#3A2A6A";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(texte, 0, h * 0.04);
  c.restore();
}
/** Rangée d'étiquettes (fond transparent) : une étiquette par bocal (espacés de `pas` px), `null` = pas d'étiquette (bocal du gros plan, étiqueté à part). */
export function texEtiquettes(cle: string, dates: Array<string | null>, pas = 160, h = 72): THREE.CanvasTexture {
  const n = dates.length;
  return texture(`ng-etiq|${cle}`, n * pas, h, (c) => {
    c.clearRect(0, 0, n * pas, h);
    dates.forEach((dt, j) => {
      if (dt) etiquette(c, j * pas + pas * 0.19, h * 0.08, pas * 0.62, h * 0.84, dt, j * 7 + dt.length);
    });
  });
}
/** Grande étiquette d'un bocal en gros plan. 512 × 256. */
export function texEtiquette(texte: string): THREE.CanvasTexture {
  return texture(`ng-etiq1|${texte}`, 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    etiquette(c, 16, 16, 480, 224, texte, 7);
  });
}

// ------------------------------------------------------------------ Matières
/** Pavés mouillés (texture répétée, 1 tuile = 4 × 4 u). */
export function texPave(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "ng-pave",
    512,
    512,
    (c) => {
      c.fillStyle = "#3B3F49";
      c.fillRect(0, 0, 512, 512);
      const n = 8;
      const s = 512 / n;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n + 1; i++) {
          const x = i * s - (j % 2 ? s / 2 : 0);
          const v = al(i * 13 + j * 7);
          c.fillStyle = `rgb(${Math.round(92 + 26 * v)},${Math.round(96 + 24 * v)},${Math.round(108 + 22 * v)})`;
          plein(c, x + 3, j * s + 3, s - 6, s - 6, 10);
          c.fillStyle = `rgba(255,255,255,${0.05 + 0.08 * al(i + j * 31)})`;
          plein(c, x + 8, j * s + 7, s * 0.5, s * 0.18, 6);
        }
    },
    rep,
  );
}
/** Herbe (texture répétée) : vert de pluie, brins plus clairs. */
export function texHerbe(rep: [number, number]): THREE.CanvasTexture {
  return texture(
    "ng-herbe",
    256,
    256,
    (c) => {
      c.fillStyle = "#4E7A4C";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        const v = al(i * 1.37);
        c.fillStyle = v > 0.5 ? "rgba(120,170,100,0.5)" : "rgba(40,80,50,0.45)";
        c.fillRect(al(i * 2.9) * 256, al(i * 4.1) * 256, 2, 5 + 6 * al(i * 6.7));
      }
    },
    rep,
  );
}
/** Dôme de ciel : dégradé vertical (u = 0 en bas). `dore` : ciel ouvert du final. */
export function texCiel(dore: boolean): THREE.CanvasTexture {
  return texture(`ng-ciel|${dore ? 1 : 0}`, 16, 512, (c) => {
    const g = c.createLinearGradient(0, 512, 0, 0);
    if (dore) {
      g.addColorStop(0, "#F6D7A6");
      g.addColorStop(0.45, "#FFE3A8");
      g.addColorStop(0.6, "#F7C98C");
      g.addColorStop(0.78, "#A9C8E8");
      g.addColorStop(1, "#6E9ED6");
    } else {
      g.addColorStop(0, "#7D8796");
      g.addColorStop(0.5, "#848E9C");
      g.addColorStop(0.62, "#6E7888");
      g.addColorStop(1, "#465060");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 16, 512);
  });
}
/** Lettre (enveloppe) vue de face : adresse illisible griffonnée, timbre rose. 256 × 160. */
export function texEnveloppe(): THREE.CanvasTexture {
  return texture("ng-env", 256, 160, (c) => {
    c.fillStyle = "#F4EEE0";
    c.fillRect(0, 0, 256, 160);
    c.strokeStyle = "rgba(120,100,80,0.35)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(128, 86);
    c.lineTo(256, 0);
    c.stroke();
    c.fillStyle = "#E58FA6";
    c.fillRect(196, 14, 42, 48);
    c.strokeStyle = "#2A3D7A";
    c.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(70, 104 + i * 18);
      for (let k = 0; k < 10; k++) c.lineTo(70 + k * 12, 104 + i * 18 + (k % 2 ? -4 : 3));
      c.stroke();
    }
  });
}
