/**
 * « Le contrôle technique des excuses » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : visages de blocs très lisibles
 * (agent : lunettes rondes, moustache ; héros : de plus en plus rouge), formulaires et empreintes de tampon (lettres rouges inclinées dans un cadre), dossier de l'agent,
 * certificat officiel doré / facture au verso, compteur « INFRACTIONS : n », bulle de pensée (chien cubique qui mange un téléphone), écran de l'ordinateur (visage pixel,
 * « INNOCENT ✔ »), panneaux du guichet (enseigne, ARTICLE 12, ZONE 30), classeur « ASSURANCE EXCUSES ». Tout texte est mesuré pour tenir dans son cadre.
 */
import * as THREE from "three";
import { POLICE, texture, texCiel, texEnseigne, texEtoile, texGoutte, texOnoma, texPouf, texTrait } from "../jereviens/toile";
import { texEtincelle, texTexteEcran, type LigneTexte } from "../rococo/toile";
import { TAMPONS } from "./histoire";

export { POLICE, texture, texCiel, texEnseigne, texEtoile, texGoutte, texOnoma, texPouf, texTrait, texEtincelle, texTexteEcran };
export type { LigneTexte };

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
const remplir = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.fill();
};
const tracer = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.stroke();
};
/** Plus grande taille de police (≤ `max`) pour que `texte` tienne dans `largeur`. */
function ajuste(c: Ctx, texte: string, largeur: number, max: number, poids = 900): number {
  let t = max;
  c.font = `${poids} ${t}px ${POLICE}`;
  while (c.measureText(texte).width > largeur && t > 10) {
    t -= 2;
    c.font = `${poids} ${t}px ${POLICE}`;
  }
  return t;
}
const meler = (a: string, b: string, k: number) => {
  const c = new THREE.Color(a);
  c.lerp(new THREE.Color(b), k);
  return `#${c.getHexString()}`;
};
/** Peau du héros selon son niveau de colère (0..3). */
export const peauRouge = (peau: string, niveau: number) => (niveau <= 0 ? peau : meler(peau, "#E8392B", [0, 0.2, 0.42, 0.66][Math.min(3, niveau)]));

// ------------------------------------------------------------------ Visages
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "triste" | "un_haut" | "froncesPlat";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "triste" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant";
export type Extra = "sueur" | "veine" | "joues";
export type VisageSpec = {
  perso: "agent" | "heros";
  peau: string;
  yeux: Yeux;
  regard?: [number, number];
  sourcils: Sourcils;
  bouche: Bouche;
  /** bouche qui parle : 0 fermée, 1 ouverte, 2 grande, 3 énorme */
  ouv: number;
  extras?: Extra[];
  clin?: boolean;
};
const ENCRE = "#17171C";
function sourcil(c: Ctx, cx: number, cy: number, angle: number, w = 56, h = 14) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  remplir(c, -w / 2, -h / 2, w, h, 6);
  c.restore();
}
function oeil(c: Ctx, x: number, y: number, o: { w: number; h: number; pup: number; dx: number; dy: number }) {
  c.fillStyle = "#FFFFFF";
  remplir(c, x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2.2);
  c.strokeStyle = ENCRE;
  c.lineWidth = 5;
  tracer(c, x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2.2);
  const pw = o.pup;
  const ph = o.pup * 1.25;
  const px = x + o.dx * (o.w / 2 - pw / 2 - 3);
  const py = y + o.dy * (o.h / 2 - ph / 2 - 3);
  c.fillStyle = ENCRE;
  remplir(c, px - pw / 2, py - ph / 2, pw, ph, pw / 2.4);
  c.fillStyle = "rgba(255,255,255,0.95)";
  c.fillRect(px - pw / 2 + 3, py - ph / 2 + 3, Math.max(4, pw * 0.28), Math.max(4, ph * 0.26));
}
function dessinerVisage(c: Ctx, s: VisageSpec) {
  const extras = s.extras ?? [];
  const agent = s.perso === "agent";
  const peau = meler(s.peau, "#000000", 0.03);
  c.fillStyle = peau;
  c.fillRect(0, 0, 256, 256);
  const X = [82, 174];
  const yO = agent ? 112 : 118;
  const [dx, dy] = s.regard ?? [0, 0];
  const ye = s.clin ? "ferme" : s.yeux;
  c.lineCap = "round";
  c.lineJoin = "round";
  // ---- yeux
  if (ye === "ferme" || ye === "joie") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 11;
    for (const x of X) {
      c.beginPath();
      if (ye === "ferme") c.arc(x, yO - 4, 24, Math.PI * 0.12, Math.PI * 0.88);
      else c.arc(x, yO + 14, 24, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
    }
  } else if (ye === "points") {
    // pupilles minuscules dans de grands yeux (choc)
    for (const x of X) oeil(c, x, yO, { w: 62, h: 74, pup: 9, dx, dy });
  } else {
    const t: Record<string, { w: number; h: number; pup: number }> = {
      normal: { w: 46, h: 58, pup: 20 },
      grand: { w: 60, h: 78, pup: 14 },
      rond: { w: 56, h: 64, pup: 28 },
      plisse: { w: 52, h: 26, pup: 16 },
      mifermes: { w: 52, h: 34, pup: 22 },
      furie: { w: 56, h: 40, pup: 11 },
    };
    const p = t[ye] ?? t.normal;
    const bas = ye === "plisse" || ye === "mifermes" || ye === "furie" ? 8 : 0;
    for (const x of X) oeil(c, x, yO + bas, { ...p, dx, dy });
    if (ye === "mifermes") {
      c.fillStyle = peau;
      for (const x of X) c.fillRect(x - 32, yO - 16, 64, 17);
      c.strokeStyle = ENCRE;
      c.lineWidth = 8;
      for (const x of X) {
        c.beginPath();
        c.moveTo(x - 29, yO + 1);
        c.lineTo(x + 29, yO + 1);
        c.stroke();
      }
    }
  }
  // ---- lunettes rondes de l'agent (monture épaisse, reflet)
  if (agent) {
    c.strokeStyle = "#20242E";
    c.lineWidth = 9;
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO + 2, 40, 0, Math.PI * 2);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(X[0] + 40, yO - 2);
    c.lineTo(X[1] - 40, yO - 2);
    c.moveTo(X[0] - 40, yO - 4);
    c.lineTo(8, yO - 12);
    c.moveTo(X[1] + 40, yO - 4);
    c.lineTo(248, yO - 12);
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.75)";
    c.lineWidth = 6;
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO + 2, 28, Math.PI * 1.15, Math.PI * 1.45);
      c.stroke();
    }
  }
  // ---- sourcils
  c.fillStyle = agent ? "#3A2A20" : ENCRE;
  const ys = (ye === "grand" || ye === "points" ? 60 : 74) - (agent ? 18 : 0);
  switch (s.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 14, 0.52, 66, 18);
      sourcil(c, X[1] - 2, ys + 14, -0.52, 66, 18);
      break;
    case "inquiet":
      sourcil(c, X[0], ys, -0.4, 56, 14);
      sourcil(c, X[1], ys, 0.4, 56, 14);
      break;
    case "triste":
      sourcil(c, X[0], ys + 6, -0.5, 56, 14);
      sourcil(c, X[1], ys + 6, 0.5, 56, 14);
      break;
    case "haut":
      sourcil(c, X[0], ys - 16, -0.12, 58, 14);
      sourcil(c, X[1], ys - 16, 0.12, 58, 14);
      break;
    case "un_haut":
      sourcil(c, X[0], ys - 20, -0.28, 58, 14);
      sourcil(c, X[1], ys + 8, 0.1, 58, 14);
      break;
    case "froncesPlat":
      sourcil(c, X[0], ys + 8, 0.14, 62, 16);
      sourcil(c, X[1], ys + 8, -0.14, 62, 16);
      break;
    case "plat":
      sourcil(c, X[0], ys, 0, 54, 13);
      sourcil(c, X[1], ys, 0, 54, 13);
      break;
    default:
      break;
  }
  const yb = agent ? 208 : 198;
  // ---- moustache de l'agent
  if (agent) {
    c.fillStyle = "#3A2A20";
    remplir(c, 66, 160, 124, 24, 12);
    remplir(c, 52, 172, 34, 20, 10);
    remplir(c, 170, 172, 34, 20, 10);
  }
  // ---- bouche
  c.fillStyle = ENCRE;
  c.strokeStyle = ENCRE;
  const ouvre = s.ouv;
  if (s.bouche === "beant") {
    // mâchoire tombée : la bouche descend jusqu'au bas du visage (le bloc de la mâchoire continue dessous)
    c.fillStyle = "#3A0C12";
    remplir(c, 128 - 62, yb - 40, 124, 130, 26);
    c.fillStyle = "#FFFFFF";
    c.fillRect(128 - 52, yb - 36, 104, 18);
  } else if (ouvre > 0) {
    const geant = ouvre >= 3;
    const grand = ouvre >= 2;
    const mini = agent ? 0.7 : 1;
    const lar = (geant ? 136 : s.bouche === "dents" ? (grand ? 108 : 84) : s.bouche === "o" ? (grand ? 52 : 40) : grand ? 76 : 56) * mini;
    const hau = (geant ? 100 : s.bouche === "o" ? (grand ? 62 : 42) : s.bouche === "dents" ? (grand ? 64 : 44) : grand ? 56 : 28) * mini;
    const top = geant ? yb - 40 : yb - hau * 0.35;
    c.fillStyle = "#3A0C12";
    remplir(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    tracer(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    if (s.bouche === "dents" || (grand && s.bouche !== "o") || geant) {
      c.fillStyle = "#FFFFFF";
      c.fillRect(128 - lar / 2 + 7, top + 4, lar - 14, Math.max(10, hau * 0.26));
    }
    if (grand) {
      c.fillStyle = "#E8566A";
      remplir(c, 128 - lar * 0.28, top + hau * 0.62, lar * 0.56, hau * 0.3, 10);
    }
  } else {
    c.lineWidth = 11;
    switch (s.bouche) {
      case "sourire":
        c.beginPath();
        c.arc(128, yb - 30, 44, Math.PI * 0.2, Math.PI * 0.8);
        c.stroke();
        break;
      case "grand_sourire":
        c.fillStyle = "#3A0C12";
        c.beginPath();
        c.arc(128, yb - 40, 56, 0, Math.PI);
        c.closePath();
        c.fill();
        c.fillStyle = "#FFFFFF";
        c.fillRect(76, yb - 42, 104, 16);
        c.stroke();
        break;
      case "smirk":
        c.beginPath();
        c.moveTo(94, yb - 2);
        c.quadraticCurveTo(140, yb + 12, 170, yb - 18);
        c.stroke();
        break;
      case "triste":
        c.beginPath();
        c.arc(128, yb + 34, 40, Math.PI * 1.22, Math.PI * 1.78);
        c.stroke();
        break;
      case "grimace":
        c.beginPath();
        c.moveTo(78, yb + 4);
        for (let i = 0; i < 7; i++) c.lineTo(78 + (i + 1) * 17, yb + (i % 2 ? 4 : -8));
        c.stroke();
        break;
      case "pince":
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(106, yb);
        c.lineTo(150, yb);
        c.stroke();
        break;
      case "o":
        c.fillStyle = "#3A0C12";
        remplir(c, 128 - 18, yb - 14, 36, 46, 16);
        break;
      case "dents":
        c.fillStyle = "#FFFFFF";
        remplir(c, 128 - 50, yb - 12, 100, 34, 8);
        c.strokeStyle = ENCRE;
        c.lineWidth = 6;
        tracer(c, 128 - 50, yb - 12, 100, 34, 8);
        c.lineWidth = 4;
        for (let i = 1; i < 6; i++) {
          c.beginPath();
          c.moveTo(128 - 50 + i * 16.6, yb - 12);
          c.lineTo(128 - 50 + i * 16.6, yb + 22);
          c.stroke();
        }
        break;
      default:
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(agent ? 108 : 102, yb);
        c.lineTo(agent ? 148 : 154, yb);
        c.stroke();
    }
  }
  // ---- extras
  if (extras.includes("joues")) {
    c.fillStyle = "rgba(255,110,110,0.5)";
    c.beginPath();
    c.ellipse(40, 172, 22, 13, 0, 0, Math.PI * 2);
    c.ellipse(216, 172, 22, 13, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (extras.includes("sueur")) {
    c.fillStyle = "#9FDCFF";
    remplir(c, 206, 40, 16, 34, 8);
    remplir(c, 34, 56, 12, 26, 6);
  }
  if (extras.includes("veine")) {
    // croix de colère sur la tempe
    c.strokeStyle = "#B3122A";
    c.lineWidth = 8;
    const vx = 214;
    const vy = 44;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(vx + a * 6, vy + b * 18);
      c.quadraticCurveTo(vx + a * 7, vy + b * 7, vx + a * 18, vy + b * 6);
      c.stroke();
    }
  }
}
export function texVisage(s: VisageSpec): THREE.CanvasTexture {
  const cle = `xvis|${s.perso}|${s.peau}|${s.yeux}|${(s.regard ?? [0, 0]).join(",")}|${s.sourcils}|${s.bouche}|${s.ouv}|${(s.extras ?? []).join(",")}|${s.clin ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Empreinte de tampon : lettres rouges inclinées dans un double cadre
const ROUGE = "#D0142C";
function empreinte(c: Ctx, lignes: string[], cx: number, cy: number, w: number, h: number, alpha: number, angle = -0.1) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  c.globalAlpha = alpha;
  c.strokeStyle = ROUGE;
  c.fillStyle = ROUGE;
  c.lineJoin = "round";
  c.lineWidth = Math.max(8, w * 0.02);
  tracer(c, -w / 2, -h / 2, w, h, 22);
  c.lineWidth = Math.max(3, w * 0.007);
  tracer(c, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 12);
  const lh = (h - 64) / lignes.length;
  let taille = Math.floor(lh * 0.86);
  for (const l of lignes) taille = Math.min(taille, ajuste(c, l, w - 84, taille));
  c.font = `900 ${taille}px ${POLICE}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  lignes.forEach((l, i) => c.fillText(l, 0, -h / 2 + 32 + lh * (i + 0.5) + taille * 0.04));
  // encre irrégulière : quelques manques
  c.globalCompositeOperation = "destination-out";
  c.globalAlpha = 0.5;
  for (let i = 0; i < 26; i++) {
    const x = (((Math.sin(i * 127.1 + w) * 43758.5453) % 1) + 1) % 1;
    const y = (((Math.sin(i * 269.5 + h) * 43758.5453) % 1) + 1) % 1;
    c.fillRect(-w / 2 + x * w, -h / 2 + y * h, 10 + 14 * x, 3);
  }
  c.restore();
}
/** Petit portrait de pièce d'identité (héros : sweat orange, cheveux en bataille ; agent : casquette, lunettes, moustache). */
function portrait(c: Ctx, x: number, y: number, s: number, agent: boolean) {
  c.fillStyle = agent ? "#CFE0F2" : "#FFE2C2";
  c.fillRect(x, y, s, s * 1.2);
  c.strokeStyle = "#3A4252";
  c.lineWidth = 5;
  c.strokeRect(x, y, s, s * 1.2);
  // buste
  c.fillStyle = agent ? "#6F8FAF" : "#FF8A2B";
  c.fillRect(x + s * 0.14, y + s * 0.86, s * 0.72, s * 0.34);
  // tête
  c.fillStyle = "#F2C9A5";
  c.fillRect(x + s * 0.26, y + s * 0.3, s * 0.48, s * 0.56);
  c.fillStyle = ENCRE;
  c.fillRect(x + s * 0.36, y + s * 0.5, s * 0.07, s * 0.1);
  c.fillRect(x + s * 0.57, y + s * 0.5, s * 0.07, s * 0.1);
  if (agent) {
    c.fillStyle = "#3E556E";
    c.fillRect(x + s * 0.22, y + s * 0.18, s * 0.56, s * 0.16);
    c.fillRect(x + s * 0.3, y + s * 0.32, s * 0.5, s * 0.05);
    c.fillStyle = "#F4C20D";
    c.fillRect(x + s * 0.45, y + s * 0.21, s * 0.1, s * 0.09);
    c.fillStyle = "#3A2A20";
    c.fillRect(x + s * 0.34, y + s * 0.68, s * 0.32, s * 0.07);
    c.strokeStyle = "#20242E";
    c.lineWidth = 4;
    c.strokeRect(x + s * 0.32, y + s * 0.46, s * 0.15, s * 0.17);
    c.strokeRect(x + s * 0.53, y + s * 0.46, s * 0.15, s * 0.17);
  } else {
    c.fillStyle = "#5A3A22";
    c.fillRect(x + s * 0.22, y + s * 0.2, s * 0.56, s * 0.14);
    c.fillRect(x + s * 0.3, y + s * 0.1, s * 0.12, s * 0.14);
    c.fillRect(x + s * 0.52, y + s * 0.08, s * 0.14, s * 0.16);
    c.fillRect(x + s * 0.34, y + s * 0.72, s * 0.32, s * 0.04);
  }
}
/** Formulaire (768 × 1012) : `k` = numéro de l'infraction tamponnée (0 = vierge), `n` = coups reçus, `dossier` = le dossier personnel de l'agent. */
export function texFormulaire(k: number, n: number, dossier: boolean): THREE.CanvasTexture {
  const W = 768;
  const H = 1012;
  return texture(`x-form|${k}|${n}|${dossier ? 1 : 0}`, W, H, (c) => {
    c.fillStyle = dossier ? "#F2E3BD" : "#FBF8EE";
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#3A4252";
    c.lineWidth = 10;
    c.strokeRect(14, 14, W - 28, H - 28);
    // en-tête
    c.fillStyle = dossier ? "#3E556E" : "#2F4F8F";
    c.fillRect(14, 14, W - 28, 128);
    c.fillStyle = "#FFFFFF";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const titre = dossier ? "DOSSIER DE L'AGENT" : "CONSTAT D'EXCUSE";
    const t = ajuste(c, titre, W - 110, 74);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText(titre, W / 2, 80);
    // portrait + lignes
    portrait(c, 50, 172, 150, dossier);
    c.fillStyle = "#B9BDC8";
    for (let i = 0; i < 3; i++) remplir(c, 232, 186 + i * 54, i === 1 ? 380 : 470, 20, 10);
    c.fillStyle = "#3A4252";
    c.textAlign = "left";
    c.font = `900 34px ${POLICE}`;
    c.fillText(dossier ? "ÉTAT : IRRÉPROCHABLE" : "MOTIF DU RETARD :", 50, 356);
    c.fillStyle = "#B9BDC8";
    for (let i = 0; i < 5; i++) remplir(c, 50, 600 + i * 50, i % 2 ? 560 : 660, 18, 9);
    // cases et signature
    c.strokeStyle = "#3A4252";
    c.lineWidth = 6;
    for (let i = 0; i < 3; i++) c.strokeRect(60 + i * 86, 880, 46, 46);
    c.lineWidth = 7;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(430, 920);
    c.bezierCurveTo(480, 850, 520, 960, 570, 890);
    c.bezierCurveTo(600, 850, 640, 940, 700, 900);
    c.stroke();
    // empreinte du tampon
    if (k > 0) {
      const lignes = TAMPONS[k - 1];
      const geant = k === 5;
      const total = k === 3 ? 2 : k === 4 ? 3 : 1;
      const coups = k === 6 ? 1 : Math.min(total, Math.max(1, n));
      const alpha = total === 1 ? 0.95 : [0.42, total === 2 ? 0.95 : 0.66, 0.95][coups - 1];
      const hh = geant ? 480 : 300;
      const cy = geant ? 545 : 530;
      if (k === 3 && coups === 2) empreinte(c, lignes, W / 2 - 10, cy - 12, 690, hh, 0.3, -0.07);
      empreinte(c, lignes, W / 2, cy, geant ? 720 : 700, hh, alpha, -0.1);
    }
  });
}

// ------------------------------------------------------------------ Certificat officiel (recto) / facture (verso) : 630 × 870
export function texCertificat(scelle: boolean): THREE.CanvasTexture {
  const W = 630;
  const H = 870;
  return texture(`x-certif|${scelle ? 1 : 0}`, W, H, (c) => {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#FFE98A");
    g.addColorStop(0.5, "#FFD23F");
    g.addColorStop(1, "#F0B429");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#8A5A12";
    c.lineWidth = 14;
    c.strokeRect(16, 16, W - 32, H - 32);
    c.lineWidth = 4;
    c.strokeRect(36, 36, W - 72, H - 72);
    c.fillStyle = "#5A3608";
    c.textAlign = "center";
    c.textBaseline = "middle";
    let t = ajuste(c, "CERTIFICAT", W - 120, 110);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("CERTIFICAT", W / 2, 130);
    t = ajuste(c, "OFFICIEL", W - 200, 92);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("OFFICIEL", W / 2, 232);
    c.fillRect(110, 292, W - 220, 8);
    // encadré vert
    c.fillStyle = "#1FA650";
    remplir(c, 60, 336, W - 120, 190, 22);
    c.fillStyle = "#FFFFFF";
    t = ajuste(c, "CONDUCTEUR", W - 190, 72);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("CONDUCTEUR", W / 2, 392);
    t = ajuste(c, "INNOCENT ✔", W - 190, 80);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("INNOCENT ✔", W / 2, 474);
    // ruban
    c.fillStyle = "#C81E3A";
    c.beginPath();
    c.moveTo(118, 690);
    c.lineTo(90, 836);
    c.lineTo(138, 800);
    c.lineTo(160, 842);
    c.lineTo(196, 690);
    c.closePath();
    c.fill();
    c.beginPath();
    c.arc(156, 672, 78, 0, Math.PI * 2);
    c.fillStyle = "#E8433A";
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = "#8E1226";
    c.stroke();
    c.beginPath();
    c.arc(156, 672, 46, 0, Math.PI * 2);
    c.fillStyle = "#FFD23F";
    c.fill();
    c.fillStyle = "#8A5A12";
    c.font = `900 56px ${POLICE}`;
    c.fillText("★", 156, 676);
    // lignes
    c.fillStyle = "#B8860B";
    remplir(c, 270, 586, 290, 14, 7);
    remplir(c, 270, 622, 220, 14, 7);
    // sceau « VALIDÉ » (tampon doux de l'agent)
    if (scelle) {
      c.save();
      c.translate(477, 700);
      c.rotate(-0.22);
      c.globalAlpha = 0.92;
      c.strokeStyle = ROUGE;
      c.fillStyle = ROUGE;
      c.lineWidth = 10;
      c.beginPath();
      c.arc(0, 0, 104, 0, Math.PI * 2);
      c.stroke();
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, 88, 0, Math.PI * 2);
      c.stroke();
      const tt = ajuste(c, "VALIDÉ", 150, 60);
      c.font = `900 ${tt}px ${POLICE}`;
      c.fillText("VALIDÉ", 0, 4);
      c.restore();
    }
  });
}
export function texFacture(): THREE.CanvasTexture {
  const W = 630;
  const H = 870;
  return texture("x-facture", W, H, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#20242E";
    c.lineWidth = 12;
    c.strokeRect(14, 14, W - 28, H - 28);
    c.fillStyle = "#D0142C";
    c.fillRect(14, 14, W - 28, 190);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#FFFFFF";
    let t = ajuste(c, "FACTURE", W - 110, 150);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("FACTURE", W / 2, 116);
    c.fillStyle = "#D0142C";
    t = ajuste(c, "4 800 €", W - 90, 210);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("4 800 €", W / 2, 360);
    c.fillStyle = "#20242E";
    c.fillRect(70, 470, W - 140, 8);
    t = Math.min(ajuste(c, "frais de contrôle", W - 100, 78), ajuste(c, "des excuses", W - 100, 78));
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("frais de contrôle", W / 2, 548);
    c.fillText("des excuses", W / 2, 548 + t * 1.15);
    c.strokeStyle = "#D0142C";
    c.lineWidth = 8;
    tracer(c, 70, 716, W - 140, 104, 16);
    c.fillStyle = "#D0142C";
    t = ajuste(c, "À RÉGLER TOUT DE SUITE", W - 190, 46);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("À RÉGLER TOUT DE SUITE", W / 2, 770);
  });
}

// ------------------------------------------------------------------ Compteur « INFRACTIONS : n » (plaqué en haut de l'écran)
export function texCompteur(n: number): { tex: THREE.CanvasTexture; hw: number } {
  const W = 900;
  const H = 170;
  const tex = texture(`x-compteur|${n}`, W, H, (c) => {
    c.fillStyle = "rgba(0,0,0,0.3)";
    remplir(c, 10, 16, W - 20, H - 22, 44);
    c.fillStyle = n > 0 ? "#D0142C" : "#2F4F8F";
    remplir(c, 6, 6, W - 12, H - 22, 44);
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 8;
    tracer(c, 6, 6, W - 12, H - 22, 44);
    c.textBaseline = "middle";
    c.lineJoin = "round";
    const a = "INFRACTIONS : ";
    const b = String(n);
    const t = ajuste(c, a + b + "0", W - 120, 104);
    c.font = `900 ${t}px ${POLICE}`;
    const wa = c.measureText(a).width;
    const wb = c.measureText(b).width;
    const x = (W - wa - wb) / 2;
    c.textAlign = "left";
    c.fillStyle = "#FFFFFF";
    c.fillText(a, x, 80);
    c.fillStyle = "#FFE14A";
    c.fillText(b, x + wa, 80);
  });
  return { tex, hw: H / W };
}

// ------------------------------------------------------------------ Bulle de pensée : un chien cubique mange un téléphone
export function texBulleChien(f: number): { tex: THREE.CanvasTexture; hw: number } {
  const W = 640;
  const H = 560;
  const tex = texture(`x-chien|${f}`, W, H, (c) => {
    // nuage
    c.lineJoin = "round";
    const bulles: Array<[number, number, number]> = [[190, 190, 130], [320, 150, 140], [450, 190, 130], [200, 300, 130], [330, 320, 140], [460, 300, 125]];
    c.fillStyle = "#16213E";
    for (const [x, y, r] of bulles) {
      c.beginPath();
      c.arc(x, y, r + 9, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#FFFFFF";
    for (const [x, y, r] of bulles) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    // petites bulles vers la tête (en bas à gauche)
    for (const [x, y, r] of [[150, 468, 30], [96, 520, 18]] as Array<[number, number, number]>) {
      c.fillStyle = "#16213E";
      c.beginPath();
      c.arc(x, y, r + 7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    // le chien (cubes) : corps, pattes, queue, tête, oreille, museau
    const B = "#B9773C";
    const F = "#8A5326";
    c.strokeStyle = "#3A2212";
    c.lineWidth = 6;
    const bloc = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
      c.strokeRect(x, y, w, h);
    };
    const wag = f ? -10 : 10;
    bloc(150, 250, 190, 90, B);
    bloc(164, 340, 34, 62, F);
    bloc(292, 340, 34, 62, F);
    bloc(122 + wag, 214, 30, 62, F);
    bloc(300, 170, 120, 110, B);
    bloc(300, 150, 36, 60, F);
    bloc(400, 226, 62, 54 + (f ? 0 : 14), "#D9A066");
    c.fillStyle = "#17171C";
    c.fillRect(444, 228, 20, 16);
    c.fillRect(366, 198, 16, 20);
    // le téléphone dans la gueule (de plus en plus court) + miettes
    c.save();
    c.translate(470, 262);
    c.rotate(f ? 0.5 : 0.3);
    c.fillStyle = "#20242E";
    remplir(c, -8, -30, f ? 78 : 108, 60, 12);
    c.fillStyle = "#4DA3FF";
    remplir(c, 4, -20, f ? 56 : 86, 40, 6);
    c.restore();
    c.fillStyle = "#20242E";
    for (const [x, y] of [[540, 330], [512, 356], [566, 300 + (f ? 16 : 0)], [486, 384]] as Array<[number, number]>) c.fillRect(x, y, 12, 12);
    c.fillStyle = "#4DA3FF";
    c.fillRect(548, 372 - (f ? 12 : 0), 10, 10);
  });
  return { tex, hw: H / W };
}

// ------------------------------------------------------------------ Écran de l'ordinateur (512 × 400)
export type ModeEcran = "veille" | "parle" | "innocent" | "alerte";
export function texOrdi(mode: ModeEcran, ouv: number, pts: number, titre = "RÉSULTAT"): THREE.CanvasTexture {
  const W = 512;
  const H = 400;
  return texture(`x-ordi|${mode}|${ouv}|${pts}|${mode === "parle" ? titre : ""}`, W, H, (c) => {
    const vert = mode === "innocent";
    const alerte = mode === "alerte";
    c.fillStyle = vert ? "#17B855" : alerte ? "#C8142C" : "#0B2A2E";
    c.fillRect(0, 0, W, H);
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (vert) {
      c.fillStyle = "#FFFFFF";
      let t = ajuste(c, "INNOCENT", W - 70, 110);
      c.font = `900 ${t}px ${POLICE}`;
      c.fillText("INNOCENT", W / 2, 130);
      // grande coche
      c.strokeStyle = "#FFFFFF";
      c.lineWidth = 34;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(176, 286);
      c.lineTo(236, 344);
      c.lineTo(346, 220);
      c.stroke();
      void t;
      t = 0;
    } else if (alerte) {
      c.fillStyle = "#FFFFFF";
      const t = ajuste(c, "INFRACTION !", W - 70, 80);
      c.font = `900 ${t}px ${POLICE}`;
      c.fillText("INFRACTION !", W / 2, 110);
      c.fillStyle = "#FFE14A";
      c.fillRect(120, 200, 70, 60);
      c.fillRect(322, 200, 70, 60);
      c.fillRect(170, 316, 172, 26);
    } else {
      const C1 = "#7CFFB2";
      c.fillStyle = C1;
      const txt = mode === "parle" ? titre : "ANALYSE" + ".".repeat(pts);
      c.font = `900 ${Math.min(44, ajuste(c, txt, W - 50, 44))}px ${POLICE}`;
      c.fillText(txt, W / 2, 56);
      // visage pixel
      c.fillRect(132, 140, 64, 64);
      c.fillRect(316, 140, 64, 64);
      const h = [18, 44, 76, 104][Math.min(3, ouv)];
      const w = ouv > 0 ? 150 : 190;
      c.fillRect(W / 2 - w / 2, 282 - h / 2 + 10, w, h);
      if (ouv > 0) {
        c.fillStyle = "#0B2A2E";
        c.fillRect(W / 2 - w / 2 + 16, 282 - h / 2 + 26, w - 32, Math.max(0, h - 32));
      }
    }
    // lignes de balayage
    c.fillStyle = "rgba(0,0,0,0.16)";
    for (let y = 0; y < H; y += 8) c.fillRect(0, y, W, 3);
  });
}

// ------------------------------------------------------------------ Panneaux du guichet
/** Enseigne sur deux lignes. */
export function texEnseigne2(l1: string, l2: string, fond: string, encre: string, accent: string): THREE.CanvasTexture {
  const W = 1024;
  const H = 288;
  return texture(`x-ens2|${l1}|${l2}|${fond}|${encre}|${accent}`, W, H, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, W, H);
    c.fillStyle = fond;
    remplir(c, 12, 12, W - 24, H - 24, 26);
    c.textAlign = "center";
    c.textBaseline = "middle";
    const t = Math.min(ajuste(c, l1, W - 90, 118), ajuste(c, l2, W - 90, 118));
    c.font = `900 ${t}px ${POLICE}`;
    c.fillStyle = encre;
    c.fillText(l1, W / 2, 86);
    c.fillStyle = accent;
    c.fillText(l2, W / 2, 204);
  });
}
/** Banderole « ARTICLE 12 » qui se déroule derrière l'agent. */
export function texArticle(): THREE.CanvasTexture {
  const W = 512;
  const H = 560;
  return texture("x-article", W, H, (c) => {
    c.fillStyle = "#FFF6DC";
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#20242E";
    c.lineWidth = 12;
    c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = "#D0142C";
    c.fillRect(8, 8, W - 16, 110);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#FFFFFF";
    let t = ajuste(c, "NOUVEAU !", W - 110, 84);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("NOUVEAU !", W / 2, 66);
    c.fillStyle = "#20242E";
    t = ajuste(c, "ARTICLE", W - 90, 120);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("ARTICLE", W / 2, 200);
    c.fillStyle = "#D0142C";
    c.font = `900 190px ${POLICE}`;
    c.fillText("12", W / 2, 350);
    c.fillStyle = "#20242E";
    t = Math.min(ajuste(c, "LA MAUVAISE FOI", W - 80, 44), ajuste(c, "MET SON CLIGNOTANT", W - 80, 44));
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("LA MAUVAISE FOI", W / 2, 468);
    c.fillText("MET SON CLIGNOTANT", W / 2, 468 + t * 1.2);
  });
}
/** Panneau rond « ZONE 30 » (fond transparent hors du disque). */
export function texZone30(): THREE.CanvasTexture {
  return texture("x-zone30", 256, 256, (c) => {
    c.beginPath();
    c.arc(128, 128, 122, 0, Math.PI * 2);
    c.fillStyle = "#D0142C";
    c.fill();
    c.beginPath();
    c.arc(128, 128, 92, 0, Math.PI * 2);
    c.fillStyle = "#FFFFFF";
    c.fill();
    c.fillStyle = "#17171C";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 38px ${POLICE}`;
    c.fillText("ZONE", 128, 84);
    c.font = `900 96px ${POLICE}`;
    c.fillText("30", 128, 150);
  });
}
/** Couverture du classeur. */
export function texClasseurCouv(): THREE.CanvasTexture {
  const W = 380;
  const H = 480;
  return texture("x-classeur-couv", W, H, (c) => {
    c.fillStyle = "#2F6FB5";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#245A96";
    c.fillRect(0, 0, 46, H);
    c.fillStyle = "#FFFFFF";
    remplir(c, 70, 110, W - 96, 230, 14);
    c.strokeStyle = "#17171C";
    c.lineWidth = 6;
    tracer(c, 70, 110, W - 96, 230, 14);
    c.fillStyle = "#17171C";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const t = Math.min(ajuste(c, "ASSURANCE", W - 130, 64), ajuste(c, "EXCUSES", W - 130, 64));
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("ASSURANCE", 70 + (W - 96) / 2, 186);
    c.fillStyle = "#D0142C";
    c.fillText("EXCUSES", 70 + (W - 96) / 2, 266);
    // anneau
    c.fillStyle = "#C9CED8";
    c.beginPath();
    c.arc(24, 400, 14, 0, Math.PI * 2);
    c.fill();
  });
}
/** Intérieur du classeur : `titre` = page de droite avec l'intitulé ; sinon page blanche. Les deux sont VIDES. */
export function texClasseurPage(titre: boolean): THREE.CanvasTexture {
  const W = 380;
  const H = 480;
  return texture(`x-classeur-page|${titre ? 1 : 0}`, W, H, (c) => {
    c.fillStyle = "#FFFDF4";
    c.fillRect(0, 0, W, H);
    c.strokeStyle = "#2F6FB5";
    c.lineWidth = 14;
    c.strokeRect(7, 7, W - 14, H - 14);
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (titre) {
      c.fillStyle = "#2F6FB5";
      c.fillRect(14, 14, W - 28, 96);
      c.fillStyle = "#FFFFFF";
      const t = ajuste(c, "ASSURANCE EXCUSES", W - 60, 40);
      c.font = `900 ${t}px ${POLICE}`;
      c.fillText("ASSURANCE EXCUSES", W / 2, 64);
    }
    c.setLineDash([18, 14]);
    c.strokeStyle = "#B9BDC8";
    c.lineWidth = 6;
    c.strokeRect(46, titre ? 150 : 60, W - 92, titre ? 270 : 360);
    c.setLineDash([]);
    c.fillStyle = "#9AA0AE";
    const t = ajuste(c, "VIDE", W - 170, 96);
    c.font = `900 ${t}px ${POLICE}`;
    c.fillText("VIDE", W / 2, titre ? 290 : 240);
  });
}
/** Yeux du feu rouge « témoin » (fond transparent) : deux yeux qui regardent vers le bas, sourcils sévères. */
export function texYeuxFeu(): THREE.CanvasTexture {
  return texture("x-yeux-feu", 256, 160, (c) => {
    for (const x of [72, 184]) {
      c.fillStyle = "#FFFFFF";
      c.beginPath();
      c.ellipse(x, 92, 44, 52, 0, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 8;
      c.strokeStyle = "#17171C";
      c.stroke();
      c.fillStyle = "#17171C";
      c.beginPath();
      c.ellipse(x + 14, 112, 18, 22, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#FFFFFF";
      c.fillRect(x + 6, 100, 8, 8);
    }
    c.fillStyle = "#17171C";
    c.save();
    c.translate(72, 30);
    c.rotate(0.3);
    c.fillRect(-48, -9, 96, 18);
    c.restore();
    c.save();
    c.translate(184, 30);
    c.rotate(-0.3);
    c.fillRect(-48, -9, 96, 18);
    c.restore();
  });
}
/** Halo rond (lueur du feu, du gyrophare). */
export function texLueur(): THREE.CanvasTexture {
  return texture("x-lueur", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Traits d'impact autour du tampon (étoile de traits noirs, fond transparent). */
export function texImpact(): THREE.CanvasTexture {
  return texture("x-impact", 256, 256, (c) => {
    c.strokeStyle = "#17171C";
    c.lineCap = "round";
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.2;
      const r0 = 78 + (i % 2) * 10;
      const r1 = 118 - (i % 3) * 8;
      c.lineWidth = i % 2 ? 7 : 11;
      c.beginPath();
      c.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
      c.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
      c.stroke();
    }
  });
}
