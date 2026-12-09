/**
 * « Rococo » (humour) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque) : visages de blocs très lisibles (yeux, sourcils, bouche qui parle, moustache, lunettes de soleil),
 * t-shirt de fan « TEAM ROCOCO » (texte inventé + cœur), colis en carton, drapeau rayé sans emblème, bulles de chat de jeu RP, texte à l'écran (caractères épais, contour sombre, mots jaunes).
 * Les textures génériques (ciel, enseigne, pouf, onomatopée, étoile, goutte, trait de vitesse) viennent de « Je reviens ».
 */
import * as THREE from "three";
import { POLICE, texture, texCiel, texEnseigne, texEtoile, texGoutte, texOnoma, texPouf, texTrait } from "../jereviens/toile";

export { POLICE, texture, texCiel, texEnseigne, texEtoile, texGoutte, texOnoma, texPouf, texTrait };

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
const remplir = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  rr(c, x, y, w, h, r);
  c.fill();
};

// ------------------------------------------------------------------ Visages
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "derp" | "furie" | "etourdi";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "triste" | "un_haut" | "froncesPlat";
export type Bouche = "ferme" | "droite" | "sourire" | "grand_sourire" | "triste" | "grimace" | "o" | "dents" | "bete" | "pince" | "smirk";
export type Extra = "rougeur" | "pale" | "joues" | "larme" | "sueur";
export type Perso = "heros" | "ami" | "policier" | "polp" | "livreur" | "bus" | "pas";
export type VisageSpec = {
  perso: Perso;
  peau: string;
  yeux: Yeux;
  regard?: [number, number];
  sourcils: Sourcils;
  bouche: Bouche;
  /** bouche qui parle : 0 fermée, 1 ouverte, 2 grande, 3 énorme */
  ouv: number;
  extras?: Extra[];
  clin?: boolean;
  /** lunettes de soleil sur le visage (policier) */
  soleil?: boolean;
};

const sombre = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
};
const meler = (a: string, b: string, k: number) => {
  const c = new THREE.Color(a);
  c.lerp(new THREE.Color(b), k);
  return `#${c.getHexString()}`;
};
const ENCRE = "#17171C";
function sourcil(c: CanvasRenderingContext2D, cx: number, cy: number, angle: number, w = 56, h = 14) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  remplir(c, -w / 2, -h / 2, w, h, 6);
  c.restore();
}
function oeil(c: CanvasRenderingContext2D, x: number, y: number, o: { w: number; h: number; pup: number; dx: number; dy: number; blanc?: string }) {
  c.fillStyle = o.blanc ?? "#FFFFFF";
  remplir(c, x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2.2);
  c.strokeStyle = ENCRE;
  c.lineWidth = 5;
  rr(c, x - o.w / 2, y - o.h / 2, o.w, o.h, Math.min(o.w, o.h) / 2.2);
  c.stroke();
  const pw = o.pup;
  const ph = o.pup * 1.25;
  const px = x + o.dx * (o.w / 2 - pw / 2 - 3);
  const py = y + o.dy * (o.h / 2 - ph / 2 - 3);
  c.fillStyle = ENCRE;
  remplir(c, px - pw / 2, py - ph / 2, pw, ph, pw / 2.4);
  c.fillStyle = "rgba(255,255,255,0.95)";
  c.fillRect(px - pw / 2 + 3, py - ph / 2 + 3, Math.max(4, pw * 0.28), Math.max(4, ph * 0.26));
}

function dessinerVisage(c: CanvasRenderingContext2D, s: VisageSpec) {
  const extras = s.extras ?? [];
  let peau = sombre(s.peau, 0.97);
  if (extras.includes("rougeur")) peau = meler(peau, "#F06A5A", 0.24);
  else if (extras.includes("pale")) peau = meler(peau, "#F2F4D8", 0.45);
  c.fillStyle = peau;
  c.fillRect(0, 0, 256, 256);
  const X = [82, 174];
  const yO = 118;
  const [dx, dy] = s.regard ?? [0, 0];
  const ye = s.clin ? "ferme" : s.yeux;
  // ---- yeux
  if (ye === "ferme") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 11;
    c.lineCap = "round";
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO - 4, 24, Math.PI * 0.12, Math.PI * 0.88);
      c.stroke();
    }
  } else if (ye === "joie") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 11;
    c.lineCap = "round";
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO + 14, 24, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
    }
  } else if (ye === "etourdi") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 12;
    c.lineCap = "round";
    for (const x of X) {
      c.beginPath();
      c.moveTo(x - 22, yO - 22);
      c.lineTo(x + 22, yO + 22);
      c.moveTo(x + 22, yO - 22);
      c.lineTo(x - 22, yO + 22);
      c.stroke();
    }
  } else if (ye === "derp") {
    // l'ami : un grand œil rond, un petit œil, pupilles qui ne regardent pas au même endroit
    oeil(c, X[0], yO, { w: 62, h: 70, pup: 16, dx: dx + 0.5, dy: dy - 0.2 });
    oeil(c, X[1], yO + 6, { w: 44, h: 50, pup: 22, dx: dx - 0.6, dy: dy + 0.3 });
  } else {
    const t: Record<string, { w: number; h: number; pup: number }> = {
      normal: { w: 46, h: 58, pup: 20 },
      grand: { w: 60, h: 78, pup: 14 },
      rond: { w: 56, h: 64, pup: 28 },
      plisse: { w: 52, h: 26, pup: 16 },
      mifermes: { w: 52, h: 34, pup: 22 },
      furie: { w: 54, h: 36, pup: 12 },
    };
    const p = t[ye] ?? t.normal;
    for (const x of X) oeil(c, x, yO + (ye === "plisse" || ye === "mifermes" || ye === "furie" ? 8 : 0), { ...p, dx, dy });
    if (ye === "mifermes") {
      c.fillStyle = peau;
      for (const x of X) c.fillRect(x - 32, yO - 16, 64, 17);
      c.strokeStyle = ENCRE;
      c.lineWidth = 8;
      c.lineCap = "round";
      for (const x of X) {
        c.beginPath();
        c.moveTo(x - 29, yO + 1);
        c.lineTo(x + 29, yO + 1);
        c.stroke();
      }
    }
  }
  // ---- lunettes de soleil (policier) : bandeau noir brillant devant les yeux
  if (s.soleil) {
    c.fillStyle = "#0E0E14";
    remplir(c, 28, yO - 30, 92, 60, 14);
    remplir(c, 136, yO - 30, 92, 60, 14);
    remplir(c, 112, yO - 20, 32, 10, 5);
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath();
    c.moveTo(44, yO - 22);
    c.lineTo(70, yO - 22);
    c.lineTo(52, yO + 8);
    c.lineTo(40, yO + 8);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(152, yO - 22);
    c.lineTo(178, yO - 22);
    c.lineTo(160, yO + 8);
    c.lineTo(148, yO + 8);
    c.closePath();
    c.fill();
  }
  // ---- sourcils
  c.fillStyle = s.perso === "policier" || s.perso === "polp" ? "#2A1D14" : s.perso === "bus" ? "#3A2A1E" : ENCRE;
  const ys = ye === "grand" ? 62 : 76;
  switch (s.sourcils) {
    case "colere":
      sourcil(c, X[0] + 2, ys + 12, 0.5, 64, 17);
      sourcil(c, X[1] - 2, ys + 12, -0.5, 64, 17);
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
  const yb = 198;
  // ---- moustaches
  if (s.perso === "policier" || s.perso === "polp") {
    c.fillStyle = s.perso === "policier" ? "#2A1D14" : "#5A4030";
    remplir(c, 70, 154, 116, 20, 10);
    remplir(c, 58, 164, 30, 18, 9);
    remplir(c, 168, 164, 30, 18, 9);
  }
  // ---- bouche
  c.fillStyle = ENCRE;
  c.strokeStyle = ENCRE;
  c.lineCap = "round";
  c.lineJoin = "round";
  const ouvre = s.ouv;
  if (ouvre > 0) {
    const geant = ouvre >= 3;
    const grand = ouvre >= 2;
    const lar = geant ? 130 : s.bouche === "dents" ? (grand ? 108 : 84) : s.bouche === "o" ? (grand ? 52 : 40) : grand ? 76 : 56;
    const hau = geant ? 96 : s.bouche === "o" ? (grand ? 62 : 42) : s.bouche === "dents" ? (grand ? 64 : 44) : grand ? 56 : 28;
    const top = geant ? yb - 36 : yb - hau * 0.35;
    c.fillStyle = "#3A0C12";
    remplir(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    rr(c, 128 - lar / 2, top, lar, hau, Math.min(lar, hau) / 2.2);
    c.stroke();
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
      case "bete":
        // l'ami : bouche entrouverte, langue qui dépasse
        c.fillStyle = "#3A0C12";
        remplir(c, 100, yb - 14, 56, 28, 12);
        c.fillStyle = "#E8566A";
        remplir(c, 112, yb + 4, 30, 18, 8);
        break;
      case "o":
        c.fillStyle = "#3A0C12";
        remplir(c, 128 - 18, yb - 14, 36, 46, 16);
        break;
      case "dents":
        c.fillStyle = "#FFFFFF";
        remplir(c, 128 - 46, yb - 10, 92, 30, 8);
        c.strokeStyle = ENCRE;
        c.lineWidth = 6;
        rr(c, 128 - 46, yb - 10, 92, 30, 8);
        c.stroke();
        c.lineWidth = 4;
        for (let i = 1; i < 6; i++) {
          c.beginPath();
          c.moveTo(128 - 46 + i * 15.3, yb - 10);
          c.lineTo(128 - 46 + i * 15.3, yb + 20);
          c.stroke();
        }
        break;
      case "ferme":
      case "droite":
      default:
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(102, yb);
        c.lineTo(154, yb);
        c.stroke();
    }
  }
  // ---- extras
  if (extras.includes("larme")) {
    c.fillStyle = "#7FD0FF";
    for (const x of X) remplir(c, x - 7, yO + 34, 14, 54, 7);
  }
  if (extras.includes("joues")) {
    c.fillStyle = "rgba(255,110,110,0.5)";
    c.beginPath();
    c.ellipse(46, 168, 24, 14, 0, 0, Math.PI * 2);
    c.ellipse(210, 168, 24, 14, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (extras.includes("sueur")) {
    c.fillStyle = "#9FDCFF";
    remplir(c, 206, 40, 16, 34, 8);
    remplir(c, 34, 56, 12, 26, 6);
  }
}
export function texVisage(s: VisageSpec): THREE.CanvasTexture {
  const cle = `rvis|${s.perso}|${s.peau}|${s.yeux}|${(s.regard ?? [0, 0]).join(",")}|${s.sourcils}|${s.bouche}|${s.ouv}|${(s.extras ?? []).join(",")}|${s.clin ? 1 : 0}|${s.soleil ? 1 : 0}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ------------------------------------------------------------------ Cœur, étincelle, note de musique
export function texCoeur(): THREE.CanvasTexture {
  return texture("r-coeur", 128, 128, (c) => {
    c.beginPath();
    c.moveTo(64, 112);
    c.bezierCurveTo(8, 72, 10, 24, 40, 22);
    c.bezierCurveTo(54, 21, 62, 30, 64, 40);
    c.bezierCurveTo(66, 30, 74, 21, 88, 22);
    c.bezierCurveTo(118, 24, 120, 72, 64, 112);
    c.closePath();
    c.fillStyle = "#FF4F79";
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = "#B1214A";
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.7)";
    c.fillRect(30, 36, 14, 10);
  });
}
export function texEtincelle(): THREE.CanvasTexture {
  return texture("r-etincelle", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 60);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,240,170,0.9)");
    g.addColorStop(1, "rgba(255,200,60,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.moveTo(64, 2);
    c.lineTo(72, 56);
    c.lineTo(126, 64);
    c.lineTo(72, 72);
    c.lineTo(64, 126);
    c.lineTo(56, 72);
    c.lineTo(2, 64);
    c.lineTo(56, 56);
    c.closePath();
    c.fill();
  });
}

// ------------------------------------------------------------------ T-shirt de fan sous l'uniforme du policier (texte inventé)
export function texTeam(): THREE.CanvasTexture {
  return texture("r-team", 256, 320, (c) => {
    c.fillStyle = "#FF3D8B";
    c.fillRect(0, 0, 256, 320);
    c.fillStyle = "#FFD23F";
    c.fillRect(0, 0, 256, 18);
    c.fillRect(0, 302, 256, 18);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    c.font = `900 66px ${POLICE}`;
    c.lineWidth = 10;
    c.strokeStyle = "#5A0F3A";
    c.strokeText("TEAM", 128, 70);
    c.fillStyle = "#FFFFFF";
    c.fillText("TEAM", 128, 70);
    c.font = `900 50px ${POLICE}`;
    c.strokeText("ROCOCO", 128, 132);
    c.fillStyle = "#FFE14A";
    c.fillText("ROCOCO", 128, 132);
    // grand cœur
    c.beginPath();
    c.moveTo(128, 296);
    c.bezierCurveTo(52, 250, 56, 178, 94, 176);
    c.bezierCurveTo(112, 175, 124, 186, 128, 200);
    c.bezierCurveTo(132, 186, 144, 175, 162, 176);
    c.bezierCurveTo(200, 178, 204, 250, 128, 296);
    c.closePath();
    c.fillStyle = "#FFFFFF";
    c.fill();
    c.lineWidth = 8;
    c.strokeStyle = "#5A0F3A";
    c.stroke();
    c.fillStyle = "#FF4F79";
    c.beginPath();
    c.moveTo(128, 280);
    c.bezierCurveTo(70, 244, 72, 192, 98, 190);
    c.bezierCurveTo(112, 189, 122, 197, 128, 210);
    c.bezierCurveTo(134, 197, 144, 189, 158, 190);
    c.bezierCurveTo(184, 192, 186, 244, 128, 280);
    c.closePath();
    c.fill();
  });
}

// ------------------------------------------------------------------ Colis en carton (face : étiquette + scotch)
export function texColis(): THREE.CanvasTexture {
  return texture("r-colis", 256, 256, (c) => {
    c.fillStyle = "#C99A5B";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#B6874A";
    for (let i = 0; i < 8; i++) c.fillRect(0, 12 + i * 32, 256, 3);
    c.fillStyle = "#E9D3A8";
    c.fillRect(104, 0, 48, 256);
    c.fillStyle = "#FFFFFF";
    remplir(c, 24, 150, 100, 78, 8);
    c.fillStyle = "#222";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 30px ${POLICE}`;
    c.fillText("COLIS", 74, 176);
    c.fillRect(34, 196, 80, 5);
    c.fillRect(34, 208, 56, 5);
    // flèche « haut »
    c.fillStyle = "#D6483A";
    c.beginPath();
    c.moveTo(196, 150);
    c.lineTo(226, 192);
    c.lineTo(206, 192);
    c.lineTo(206, 232);
    c.lineTo(186, 232);
    c.lineTo(186, 192);
    c.lineTo(166, 192);
    c.closePath();
    c.fill();
  });
}

// ------------------------------------------------------------------ Drapeau rayé sans emblème (mairie) et fanion
export function texDrapeau(): THREE.CanvasTexture {
  return texture("r-drapeau", 192, 128, (c) => {
    const cols = ["#2F6FB5", "#FFFFFF", "#E8433A"];
    cols.forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(i * 64, 0, 64, 128);
    });
  });
}

// ------------------------------------------------------------------ Bulle de chat de jeu RP
export function texBulle(texte: string, fond = "#FFFFFF", encre = "#16213E"): { tex: THREE.CanvasTexture; ratio: number } {
  const H = 128;
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = `900 64px ${POLICE}`;
  const W = Math.max(128, Math.ceil(probe.measureText(texte).width) + 72);
  const tex = texture(`r-bulle|${texte}|${fond}|${encre}`, W, H, (c) => {
    c.fillStyle = "rgba(0,0,0,0.22)";
    remplir(c, 6, 10, W - 12, 88, 24);
    c.fillStyle = fond;
    remplir(c, 4, 4, W - 8, 88, 24);
    c.strokeStyle = encre;
    c.lineWidth = 5;
    rr(c, 4, 4, W - 8, 88, 24);
    c.stroke();
    // petite queue
    c.fillStyle = fond;
    c.beginPath();
    c.moveTo(W / 2 - 14, 90);
    c.lineTo(W / 2, 122);
    c.lineTo(W / 2 + 14, 90);
    c.closePath();
    c.fill();
    c.strokeStyle = encre;
    c.beginPath();
    c.moveTo(W / 2 - 14, 92);
    c.lineTo(W / 2, 122);
    c.lineTo(W / 2 + 14, 92);
    c.stroke();
    c.fillStyle = encre;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 56px ${POLICE}`;
    c.fillText(texte, W / 2, 50);
  });
  return { tex, ratio: W / H };
}

// ------------------------------------------------------------------ Texte à l'écran (plaqué sur la caméra)
export type Seg = [texte: string, couleur: string];
export type LigneTexte = Seg[];
/** Texte multi-lignes à gros caractères épais, contour sombre ; `jaune` colore les mots listés. Renvoie la texture et son rapport hauteur/largeur. */
export function texTexteEcran(cle: string, lignes: LigneTexte[], visibles = lignes.length): { tex: THREE.CanvasTexture; hw: number } {
  const W = 1024;
  const LH = 150;
  const H = lignes.length * LH + 40;
  const tex = texture(`r-ecran|${cle}`, W, H, (c) => {
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    // taille commune : la plus grande qui fait entrer la ligne la plus large dans 92 % de la largeur
    let f = 128;
    const mesure = (taille: number) => {
      c.font = `900 ${taille}px ${POLICE}`;
      return Math.max(...lignes.map((l) => c.measureText(l.map((s) => s[0]).join("")).width));
    };
    while (mesure(f) > W - 84 && f > 36) f -= 4;
    c.font = `900 ${f}px ${POLICE}`;
    lignes.forEach((l, i) => {
      if (i >= visibles) return;
      const total = c.measureText(l.map((s) => s[0]).join("")).width;
      let x = (W - total) / 2;
      const y = 20 + LH * i + LH / 2;
      for (const [t, col] of l) {
        const w = c.measureText(t).width;
        c.lineWidth = Math.max(10, f * 0.15);
        c.strokeStyle = "#0B1230";
        c.strokeText(t, x, y);
        c.fillStyle = col;
        c.fillText(t, x, y);
        x += w;
      }
    });
  });
  return { tex, hw: H / W };
}
