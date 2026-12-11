/**
 * « Dans ce cinéma, l'écran garde un spectateur » (projection) — textures dessinées au canevas (aucune image externe, aucun logo, aucune marque, nom du cinéma inventé) :
 * visages expressifs (yeux, sourcils, bouche, larme retenue, rides, lunettes, moustache), enseigne « CINÉMA L'ÉCLIPSE », affiches du couloir (titres inventés, l'homme
 * en veste bleue qui vieillit au fond de chaque image), billet « RANG F », plaques de rang, registre du projectionniste, générique, ciels des films, voile de pellicule,
 * sous-titre « VIS. », accroche. Tout texte est MESURÉ pour tenir dans son cadre (≤ 86–90 % de la largeur).
 */
import * as THREE from "three";
import { POLICE, texture } from "../jereviens/toile";

export { texture };
type Ctx = CanvasRenderingContext2D;
const SERIF = `"DejaVu Serif", "Liberation Serif", "FreeSerif", serif`;
const MAIN = `"FreeSerif", "DejaVu Serif", serif`;
const MACHINE = `"Courier 10 Pitch", "DejaVu Sans Mono", "Liberation Mono", monospace`;
export const NOM_CINE = "CINÉMA L'ÉCLIPSE";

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
/** Plus grande taille (≤ max) pour que `texte` tienne dans `largeur`. */
function ajuste(c: Ctx, texte: string, largeur: number, max: number, police = POLICE, poids = "900", style = ""): number {
  let t = max;
  const f = () => `${style ? style + " " : ""}${poids} ${t}px ${police}`;
  c.font = f();
  while (c.measureText(texte).width > largeur && t > 8) {
    t -= 1;
    c.font = f();
  }
  return t;
}
/** Texte centré, ajusté à la largeur. Renvoie la taille retenue. */
function ecrire(c: Ctx, texte: string, cx: number, cy: number, largeur: number, max: number, couleur: string, o: { police?: string; poids?: string; style?: string; contour?: [string, number]; align?: CanvasTextAlign } = {}): number {
  const t = ajuste(c, texte, largeur, max, o.police ?? POLICE, o.poids ?? "900", o.style ?? "");
  c.textAlign = o.align ?? "center";
  c.textBaseline = "middle";
  if (o.contour) {
    c.strokeStyle = o.contour[0];
    c.lineWidth = o.contour[1];
    c.lineJoin = "round";
    c.strokeText(texte, cx, cy);
  }
  c.fillStyle = couleur;
  c.fillText(texte, cx, cy);
  return t;
}
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const meler = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString()}`;
export { meler };

// ================================================================== Visages
export type Yeux = "normal" | "grand" | "triste" | "ferme" | "mi" | "plisse" | "doux" | "peur";
export type Sourcils = "plat" | "inquiet" | "haut" | "triste" | "fronce" | "doux" | "aucun";
export type Bouche = "droite" | "sourire" | "doux" | "o" | "ouvert" | "triste" | "serre" | "vis" | "cri";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; larme?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], larme = false): Face => ({ yeux, sourcils, bouche, regard, larme });
export type SpecVisage = { peau: string; face: Face; ouv?: number; rides?: number; lunettes?: boolean; moustache?: string; cils?: boolean; enfant?: boolean; sourcil?: string; levres?: string };

const ENCRE = "#1E1A1C";
function sourcil(c: Ctx, cx: number, cy: number, angle: number, w = 54, h = 13) {
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  plein(c, -w / 2, -h / 2, w, h, h / 2);
  c.restore();
}
function oeil(c: Ctx, x: number, y: number, w: number, h: number, pup: number, dx: number, dy: number) {
  c.fillStyle = "#FBF8F2";
  c.strokeStyle = ENCRE;
  c.lineWidth = 6;
  c.beginPath();
  c.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  // iris brun et pupille
  const px = x + dx * (w / 2 - pup) * 0.8;
  const py = y + dy * (h / 2 - pup) * 0.7;
  c.fillStyle = "#5A3A22";
  c.beginPath();
  c.arc(px, py, pup, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = ENCRE;
  c.beginPath();
  c.arc(px, py, pup * 0.55, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#FFFFFF";
  c.beginPath();
  c.arc(px - pup * 0.35, py - pup * 0.38, pup * 0.3, 0, Math.PI * 2);
  c.fill();
}
function dessinerVisage(c: Ctx, s: SpecVisage) {
  const f = s.face;
  c.fillStyle = s.peau;
  c.fillRect(0, 0, 256, 256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const X = [82, 174];
  const yO = s.enfant ? 132 : 124;
  const [dx, dy] = f.regard ?? [0, 0];
  // ---- joues (légère rougeur)
  c.fillStyle = "rgba(220,110,90,0.18)";
  c.beginPath();
  c.ellipse(46, 178, 22, 13, 0, 0, Math.PI * 2);
  c.ellipse(210, 178, 22, 13, 0, 0, Math.PI * 2);
  c.fill();
  // ---- yeux
  const dims: Record<string, [number, number, number]> = { normal: [46, 52, 15], grand: [56, 66, 13], triste: [46, 44, 15], doux: [46, 44, 15], plisse: [50, 26, 12], mi: [48, 34, 14], peur: [58, 66, 9] };
  if (f.yeux === "ferme") {
    c.strokeStyle = ENCRE;
    c.lineWidth = 8;
    for (const x of X) {
      c.beginPath();
      c.arc(x, yO - 8, 24, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
    }
  } else {
    const [w, h, pup] = dims[f.yeux] ?? dims.normal;
    for (const x of X) oeil(c, x, yO, s.enfant ? w * 1.08 : w, s.enfant ? h * 1.08 : h, pup, dx, dy);
    // paupières : tristes (tombantes vers l'extérieur), douces, mi-closes
    if (f.yeux === "triste" || f.yeux === "doux" || f.yeux === "mi") {
      c.fillStyle = s.peau;
      const haut = f.yeux === "mi" ? 14 : 8;
      X.forEach((x, i) => {
        const sgn = i === 0 ? -1 : 1;
        c.beginPath();
        c.moveTo(x - 30, yO - 40);
        c.lineTo(x + 30, yO - 40);
        c.lineTo(x + 30, yO - haut + (f.yeux === "triste" ? sgn * 8 : 0));
        c.lineTo(x - 30, yO - haut - (f.yeux === "triste" ? sgn * 8 : 0));
        c.closePath();
        c.fill();
        c.strokeStyle = ENCRE;
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(x - 24, yO - haut - (f.yeux === "triste" ? sgn * 6.5 : 0) + 1);
        c.lineTo(x + 24, yO - haut + (f.yeux === "triste" ? sgn * 6.5 : 0) + 1);
        c.stroke();
      });
    }
    if (s.cils) {
      c.strokeStyle = ENCRE;
      c.lineWidth = 5;
      X.forEach((x, i) => {
        const sgn = i === 0 ? -1 : 1;
        c.beginPath();
        c.moveTo(x + sgn * 22, yO - 18);
        c.lineTo(x + sgn * 32, yO - 26);
        c.stroke();
      });
    }
  }
  // ---- larme retenue (une seule, discrète)
  if (f.larme) {
    c.fillStyle = "rgba(170,215,255,0.95)";
    c.beginPath();
    c.moveTo(X[1] + 14, yO + 22);
    c.quadraticCurveTo(X[1] + 24, yO + 44, X[1] + 15, yO + 52);
    c.quadraticCurveTo(X[1] + 5, yO + 44, X[1] + 14, yO + 22);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.beginPath();
    c.arc(X[1] + 12, yO + 42, 3, 0, Math.PI * 2);
    c.fill();
  }
  // ---- sourcils
  c.fillStyle = s.sourcil ?? "#3A2618";
  const ys = yO - 46;
  switch (f.sourcils) {
    case "inquiet":
      sourcil(c, X[0], ys, -0.34);
      sourcil(c, X[1], ys, 0.34);
      break;
    case "triste":
      sourcil(c, X[0], ys + 2, -0.22, 52, 11);
      sourcil(c, X[1], ys + 2, 0.22, 52, 11);
      break;
    case "haut":
      sourcil(c, X[0], ys - 12, -0.1, 56);
      sourcil(c, X[1], ys - 12, 0.1, 56);
      break;
    case "fronce":
      sourcil(c, X[0] + 2, ys + 8, 0.28, 58, 15);
      sourcil(c, X[1] - 2, ys + 8, -0.28, 58, 15);
      break;
    case "plat":
      sourcil(c, X[0], ys, 0, 52, 12);
      sourcil(c, X[1], ys, 0, 52, 12);
      break;
    case "doux":
      sourcil(c, X[0], ys - 2, -0.08, 48, 10);
      sourcil(c, X[1], ys - 2, 0.08, 48, 10);
      break;
    default:
      break;
  }
  // ---- rides (âge)
  const r = s.rides ?? 0;
  if (r > 0.05) {
    c.strokeStyle = `rgba(90,50,40,${0.25 + 0.35 * r})`;
    c.lineWidth = 3;
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      c.moveTo(96, 44 + i * 11);
      c.quadraticCurveTo(128, 38 + i * 11, 160, 44 + i * 11);
      c.stroke();
    }
    for (const [x, sg] of [[X[0] - 34, -1], [X[1] + 34, 1]] as Array<[number, number]>) {
      c.beginPath();
      c.moveTo(x, yO - 4);
      c.lineTo(x + sg * 10, yO - 9);
      c.moveTo(x, yO + 4);
      c.lineTo(x + sg * 10, yO + 8);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(86, 170);
    c.quadraticCurveTo(80, 196, 90, 214);
    c.moveTo(170, 170);
    c.quadraticCurveTo(176, 196, 166, 214);
    c.stroke();
  }
  // ---- nez discret
  c.strokeStyle = "rgba(120,60,45,0.45)";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(122, 166);
  c.quadraticCurveTo(128, 172, 136, 166);
  c.stroke();
  // ---- moustache
  if (s.moustache) {
    c.fillStyle = s.moustache;
    c.beginPath();
    c.moveTo(128, 178);
    c.quadraticCurveTo(100, 172, 80, 194);
    c.quadraticCurveTo(104, 190, 128, 188);
    c.quadraticCurveTo(152, 190, 176, 194);
    c.quadraticCurveTo(156, 172, 128, 178);
    c.fill();
  }
  // ---- bouche
  const yb = s.moustache ? 208 : 204;
  const ouv = s.ouv ?? 0;
  const levres = s.levres ?? "#7A2A2A";
  c.strokeStyle = ENCRE;
  c.fillStyle = "#3A0C12";
  if (f.bouche === "cri" || ouv >= 2) {
    plein(c, 128 - 40, yb - 22, 80, 54, 24);
    c.fillStyle = "#FFFFFF";
    c.fillRect(128 - 30, yb - 20, 60, 10);
  } else if (f.bouche === "vis") {
    // « vis » : lèvres étirées, dents du haut posées sur la lèvre du bas
    c.fillStyle = "#3A0C12";
    plein(c, 128 - 34, yb - 8, 68, 18, 9);
    c.fillStyle = "#F6F2EA";
    c.fillRect(128 - 26, yb - 7, 52, 8);
    c.strokeStyle = levres;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(128 - 38, yb);
    c.quadraticCurveTo(128, yb + 18, 128 + 38, yb);
    c.stroke();
  } else if (ouv > 0 || f.bouche === "ouvert" || f.bouche === "o") {
    const o = f.bouche === "o";
    const w = o ? 30 : 52;
    const h = o ? 34 : 22;
    plein(c, 128 - w / 2, yb - h / 2, w, h, Math.min(w, h) / 2);
  } else {
    c.lineWidth = 8;
    c.beginPath();
    switch (f.bouche) {
      case "sourire":
        c.arc(128, yb - 26, 36, Math.PI * 0.22, Math.PI * 0.78);
        break;
      case "doux":
        c.arc(128, yb - 40, 44, Math.PI * 0.33, Math.PI * 0.67);
        break;
      case "triste":
        c.arc(128, yb + 30, 34, Math.PI * 1.25, Math.PI * 1.75);
        break;
      case "serre":
        c.lineWidth = 9;
        c.moveTo(108, yb + 2);
        c.lineTo(148, yb + 2);
        break;
      default:
        c.moveTo(106, yb);
        c.lineTo(150, yb);
    }
    c.stroke();
  }
  // ---- lunettes
  if (s.lunettes) {
    c.strokeStyle = "#3A3026";
    c.lineWidth = 7;
    for (const x of X) {
      c.beginPath();
      c.ellipse(x, yO + 2, 36, 30, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(X[0] + 36, yO - 2);
    c.lineTo(X[1] - 36, yO - 2);
    c.moveTo(X[0] - 36, yO - 4);
    c.lineTo(2, yO - 12);
    c.moveTo(X[1] + 36, yO - 4);
    c.lineTo(254, yO - 12);
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.45)";
    c.lineWidth = 4;
    for (const x of X) {
      c.beginPath();
      c.moveTo(x - 18, yO - 14);
      c.lineTo(x - 6, yO - 20);
      c.stroke();
    }
  }
}
export function texVisage(s: SpecVisage): THREE.CanvasTexture {
  const f = s.face;
  const cle = `pj-vis|${s.peau}|${f.yeux}|${(f.regard ?? [0, 0]).map((v) => v.toFixed(2)).join(",")}|${f.sourcils}|${f.bouche}|${f.larme ? 1 : 0}|${s.ouv ?? 0}|${(s.rides ?? 0).toFixed(1)}|${s.lunettes ? 1 : 0}|${s.moustache ?? ""}|${s.cils ? 1 : 0}|${s.enfant ? 1 : 0}|${s.sourcil ?? ""}`;
  return texture(cle, 256, 256, (c) => dessinerVisage(c, s));
}

// ================================================================== Accroche, sous-titre
/** Accroche collée à la caméra (0–3 s) : « L'ÉCRAN GARDE / UN SPECTATEUR », sur bandeau sombre. Rapport 1024:440. */
export function texAccroche(): THREE.CanvasTexture {
  return texture("pj-accroche", 1024, 440, (c) => {
    c.clearRect(0, 0, 1024, 440);
    c.fillStyle = "rgba(14,6,10,0.72)";
    plein(c, 18, 20, 988, 400, 34);
    c.strokeStyle = "rgba(214,170,92,0.9)";
    c.lineWidth = 5;
    rr(c, 34, 36, 956, 368, 26);
    c.stroke();
    ecrire(c, "L'ÉCRAN GARDE", 512, 142, 860, 132, "#FFF4E0", { contour: ["#1A0A10", 10] });
    ecrire(c, "UN SPECTATEUR", 512, 300, 860, 132, "#FFD27A", { contour: ["#1A0A10", 10] });
  });
}
/** Sous-titre de vieux film « VIS. » (blanc cerné de noir), transparent. Rapport 512:200. */
export function texVis(): THREE.CanvasTexture {
  return texture("pj-vis", 512, 200, (c) => {
    c.clearRect(0, 0, 512, 200);
    ecrire(c, "VIS.", 256, 104, 420, 150, "#FFFDF4", { police: SERIF, poids: "700", style: "italic", contour: ["#000000", 16] });
  });
}

// ================================================================== Enseigne, panneaux, rangs
/** Enseigne de la marquise « CINÉMA L'ÉCLIPSE » (émissive). Rapport 1024:220. */
export function texEnseigne(): THREE.CanvasTexture {
  return texture("pj-enseigne", 1024, 220, (c) => {
    c.fillStyle = "#12060A";
    c.fillRect(0, 0, 1024, 220);
    c.strokeStyle = "#C9963E";
    c.lineWidth = 8;
    rr(c, 14, 14, 996, 192, 18);
    c.stroke();
    ecrire(c, NOM_CINE, 512, 114, 880, 140, "#FFE7B0", { police: SERIF, poids: "700" });
  });
}
/** Lame verticale « ÉCLIPSE » (lettres empilées, émissives). Rapport 200:1000. */
export function texLame(): THREE.CanvasTexture {
  return texture("pj-lame", 200, 1000, (c) => {
    c.fillStyle = "#16070C";
    c.fillRect(0, 0, 200, 1000);
    c.strokeStyle = "#C9963E";
    c.lineWidth = 8;
    rr(c, 10, 10, 180, 980, 24);
    c.stroke();
    const l = [..."ÉCLIPSE"];
    l.forEach((ch, i) => ecrire(c, ch, 100, 90 + i * 132, 150, 120, "#FF6A4A", { police: SERIF, poids: "700" }));
  });
}
/** Panneau simple (lignes centrées). */
export function texPanneau(lignes: string[], fond: string, encre: string, w = 512, h = 160, police = POLICE): THREE.CanvasTexture {
  return texture(`pj-pan|${lignes.join("/")}|${fond}|${encre}|${w}x${h}|${police}`, w, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, w, h);
    const n = lignes.length;
    lignes.forEach((l, i) => ecrire(c, l, w / 2, (h * (i + 0.5)) / n + 2, w * 0.86, (h / n) * 0.66, encre, { police }));
  });
}
/** Plaque de rang en laiton : une lettre. */
export function texRang(l: string): THREE.CanvasTexture {
  return texture(`pj-rang|${l}`, 128, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, "#E8C66A");
    g.addColorStop(1, "#9A7228");
    c.fillStyle = g;
    plein(c, 0, 0, 128, 128, 22);
    c.strokeStyle = "#5A3E12";
    c.lineWidth = 6;
    rr(c, 8, 8, 112, 112, 16);
    c.stroke();
    ecrire(c, l, 64, 68, 90, 96, "#2A1606", { police: SERIF, poids: "700" });
  });
}
/** Motif de moquette art déco (éventails or sur bordeaux), répété. */
export function texMoquette(rep: [number, number], fond = "#5A1220", motif = "#B98A3A"): THREE.CanvasTexture {
  const t = texture(`pj-moq|${rep.join("x")}|${fond}|${motif}`, 256, 256, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = motif;
    c.lineWidth = 5;
    for (const [x, y] of [[64, 96], [192, 224], [192, 96 - 128 + 256], [64, 224 - 256]] as Array<[number, number]>) {
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.arc(x, y, 18 + k * 14, Math.PI * 1.0, Math.PI * 2.0);
        c.stroke();
      }
    }
    c.fillStyle = "rgba(0,0,0,0.18)";
    for (let i = 0; i < 300; i++) c.fillRect(alea(i) * 256, alea(i + 900) * 256, 2, 2);
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  return t;
}
/** Papier peint velours (rayures damassées) répété. */
export function texVelours(rep: [number, number], fond = "#4A0F1C"): THREE.CanvasTexture {
  const t = texture(`pj-vel|${rep.join("x")}|${fond}`, 128, 256, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 128, 256);
    c.fillStyle = "rgba(255,200,150,0.07)";
    c.fillRect(0, 0, 18, 256);
    c.fillRect(64, 0, 18, 256);
    c.strokeStyle = "rgba(210,160,80,0.22)";
    c.lineWidth = 3;
    for (let y = 0; y < 256; y += 64) {
      c.beginPath();
      c.moveTo(96, y + 8);
      c.quadraticCurveTo(116, y + 32, 96, y + 56);
      c.quadraticCurveTo(76, y + 32, 96, y + 8);
      c.stroke();
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  return t;
}

// ================================================================== Affiches du couloir
export const AFFICHES = [
  { titre: "LE DERNIER SHÉRIF", sous: "UN WESTERN", fond: ["#E9B872", "#9A4A22"], age: 0 },
  { titre: "CAP SUR MARS", sous: "AVENTURE SPATIALE", fond: ["#2A2C5A", "#B0412E"], age: 0.34 },
  { titre: "LA VALSE DES OMBRES", sous: "DRAME", fond: ["#3A1E3E", "#C9A25A"], age: 0.67 },
  { titre: "MINUIT À QUAI", sous: "FILM NOIR", fond: ["#18283A", "#D9B060"], age: 1 },
];
/** L'homme en veste bleue, minuscule, au fond d'une affiche : âge 0 (brun) → 1 (gris). */
function petitHomme(c: Ctx, x: number, y: number, h: number, age: number) {
  const u = h / 10;
  c.fillStyle = "#1E2430";
  c.fillRect(x - 1.4 * u, y - 4.4 * u, 1.2 * u, 4.4 * u);
  c.fillRect(x + 0.2 * u, y - 4.4 * u, 1.2 * u, 4.4 * u);
  c.fillStyle = "#2F6BE0";
  c.fillRect(x - 2 * u, y - 8.2 * u, 4 * u, 4.2 * u);
  c.fillRect(x - 2.7 * u, y - 8 * u, 0.8 * u, 3.6 * u);
  c.fillRect(x + 1.9 * u, y - 8 * u, 0.8 * u, 3.6 * u);
  c.fillStyle = "#E9BE98";
  c.fillRect(x - 1.3 * u, y - 10.4 * u, 2.6 * u, 2.4 * u);
  c.fillStyle = meler("#4A2C1A", "#C9C6C0", age);
  c.fillRect(x - 1.4 * u, y - 10.8 * u, 2.8 * u, 0.8 * u);
  c.fillStyle = meler("#3A2416", "#A9A6A0", age);
  c.fillRect(x - 0.8 * u, y - 8.75 * u, 1.6 * u, 0.4 * u);
}
/** Affiche de film vieillie (titres inventés), l'homme en veste bleue au fond. Rapport 2:3 (512 × 768). */
export function texAffiche(i: number): THREE.CanvasTexture {
  const a = AFFICHES[i];
  return texture(`pj-affiche|${i}`, 1024, 1536, (c) => {
    // dessinée à l'échelle 2 (repères 512 × 768) : nette dans les inserts serrés
    c.scale(2, 2);
    const g = c.createLinearGradient(0, 0, 0, 768);
    g.addColorStop(0, a.fond[0]);
    g.addColorStop(1, a.fond[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 768);
    // la scène de l'affiche
    if (i === 0) {
      // désert, mesas, soleil, shérif de dos au premier plan
      c.fillStyle = "#FFE2A0";
      c.beginPath();
      c.arc(370, 250, 70, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#B4562A";
      c.fillRect(30, 330, 150, 140);
      c.fillRect(60, 300, 90, 40);
      c.fillRect(330, 360, 160, 110);
      c.fillStyle = "#C87A3A";
      c.fillRect(0, 470, 512, 298);
      c.fillStyle = "#2A1A12";
      c.fillRect(60, 520, 110, 248);
      c.fillRect(20, 500, 190, 28);
      c.fillRect(70, 450, 90, 60);
      petitHomme(c, 300, 500, 46, a.age);
    } else if (i === 1) {
      c.fillStyle = "#F2E8D0";
      for (let k = 0; k < 60; k++) c.fillRect(alea(k) * 512, alea(k + 70) * 420, 3, 3);
      c.fillStyle = "#D9603A";
      c.beginPath();
      c.arc(400, 170, 70, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#E8E2D6";
      c.fillRect(150, 230, 80, 260);
      c.beginPath();
      c.moveTo(150, 230);
      c.lineTo(190, 150);
      c.lineTo(230, 230);
      c.fill();
      c.fillStyle = "#B0322A";
      c.fillRect(110, 420, 40, 80);
      c.fillRect(230, 420, 40, 80);
      c.fillStyle = "#5A3A30";
      c.fillRect(0, 500, 512, 268);
      petitHomme(c, 360, 500, 46, a.age);
    } else if (i === 2) {
      // deux ombres qui dansent sous un lustre
      c.fillStyle = "rgba(255,230,170,0.5)";
      c.beginPath();
      c.ellipse(256, 520, 230, 60, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#140A14";
      c.beginPath();
      c.ellipse(220, 380, 40, 120, 0.15, 0, Math.PI * 2);
      c.ellipse(290, 380, 40, 120, -0.15, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(225, 245, 30, 0, Math.PI * 2);
      c.arc(288, 245, 30, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#F2D48A";
      for (let k = 0; k < 9; k++) c.fillRect(176 + k * 20, 80 + (k % 2) * 10, 6, 30);
      petitHomme(c, 420, 520, 46, a.age);
    } else {
      // quai de gare la nuit, horloge à minuit
      c.fillStyle = "#F4E6BC";
      c.beginPath();
      c.arc(150, 190, 58, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#18283A";
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(150, 190);
      c.lineTo(150, 146);
      c.moveTo(150, 190);
      c.lineTo(150, 150);
      c.stroke();
      c.fillStyle = "#0C1420";
      c.fillRect(0, 480, 512, 288);
      c.fillRect(330, 140, 22, 340);
      c.fillStyle = "#FFD27A";
      c.fillRect(318, 130, 46, 26);
      c.fillStyle = "rgba(255,210,122,0.25)";
      c.beginPath();
      c.moveTo(341, 156);
      c.lineTo(250, 480);
      c.lineTo(432, 480);
      c.fill();
      petitHomme(c, 300, 482, 50, a.age);
    }
    // grain, usure, plis
    c.fillStyle = "rgba(60,40,20,0.12)";
    for (let k = 0; k < 900; k++) c.fillRect(alea(k + i * 1000) * 512, alea(k + 3000 + i * 1000) * 768, 2, 2);
    c.strokeStyle = "rgba(255,245,220,0.18)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 384);
    c.lineTo(512, 384);
    c.moveTo(256, 0);
    c.lineTo(256, 768);
    c.stroke();
    // titre et mentions
    c.fillStyle = "rgba(10,6,8,0.55)";
    c.fillRect(0, 592, 512, 176);
    ecrire(c, a.titre, 256, 652, 440, 74, "#FFE9B8", { police: SERIF, poids: "700" });
    ecrire(c, a.sous, 256, 720, 300, 30, "#E2C68A", { police: POLICE, poids: "700" });
    c.strokeStyle = "#E2C68A";
    c.lineWidth = 6;
    c.strokeRect(10, 10, 492, 748);
  });
}

// ================================================================== Billet, registre, générique
/** Billet du guichet « RANG F ». Rapport 2:1 (512 × 256). */
export function texBillet(): THREE.CanvasTexture {
  return texture("pj-billet", 512, 256, (c) => {
    c.fillStyle = "#F1D9A0";
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#C2402E";
    c.fillRect(0, 0, 512, 50);
    ecrire(c, NOM_CINE, 256, 27, 440, 34, "#FFF4DE", { police: SERIF, poids: "700" });
    ecrire(c, "RANG F", 256, 136, 400, 110, "#3A1406", { police: SERIF, poids: "700" });
    ecrire(c, "SÉANCE DE 20 H", 256, 214, 300, 34, "#5A2A10", { police: POLICE, poids: "800" });
    c.setLineDash([10, 9]);
    c.strokeStyle = "#7A4A20";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(440, 56);
    c.lineTo(440, 250);
    c.stroke();
  });
}
/** Page du registre (gauche : anciennes séances ; droite : la séance du 12 mars). `k` = révélation 0..1 de la ligne manuscrite (pas de 0,1). Rapport 1024:720. */
export function texRegistre(k: number): THREE.CanvasTexture {
  const kk = Math.round(Math.min(1, Math.max(0, k)) * 10) / 10;
  return texture(`pj-registre|${kk}`, 1024, 720, (c) => {
    // papier jauni, deux pages
    for (const x0 of [0, 512]) {
      const g = c.createLinearGradient(x0, 0, x0 + 512, 0);
      g.addColorStop(0, x0 ? "#D6C49A" : "#EFE2BE");
      g.addColorStop(0.5, "#F1E5C4");
      g.addColorStop(1, x0 ? "#EFE2BE" : "#D6C49A");
      c.fillStyle = g;
      c.fillRect(x0, 0, 512, 720);
    }
    c.fillStyle = "rgba(90,60,20,0.08)";
    for (let i = 0; i < 1400; i++) c.fillRect(alea(i + 11) * 1024, alea(i + 5000) * 720, 2, 2);
    c.strokeStyle = "rgba(120,90,60,0.35)";
    c.lineWidth = 2;
    for (let y = 120; y < 700; y += 58) {
      c.beginPath();
      c.moveTo(40, y);
      c.lineTo(472, y);
      c.moveTo(552, y);
      c.lineTo(984, y);
      c.stroke();
    }
    // pli central
    const p = c.createLinearGradient(482, 0, 542, 0);
    p.addColorStop(0, "rgba(60,40,20,0)");
    p.addColorStop(0.5, "rgba(60,40,20,0.35)");
    p.addColorStop(1, "rgba(60,40,20,0)");
    c.fillStyle = p;
    c.fillRect(482, 0, 60, 720);
    // page de gauche : anciennes séances (petites, pâlies)
    ecrire(c, "REGISTRE DES SÉANCES", 256, 62, 400, 36, "#5A3A1A", { police: MACHINE, poids: "700" });
    const vieux = ["SÉANCE DU 2 MARS", "  CHOISI : RANG C", "SÉANCE DU 5 MARS", "  CHOISI : RANG A", "SÉANCE DU 9 MARS", "  CHOISI : RANG H", "SÉANCE DU 11 MARS", "  CHOISI : RANG D"];
    vieux.forEach((l, i) => ecrire(c, l, 60, 148 + i * 58, 400, 30, "rgba(70,48,24,0.75)", { police: MACHINE, poids: "700", align: "left" }));
    // page de droite : la séance du 12 mars, en gros
    ecrire(c, "SÉANCE DU 12 MARS", 768, 110, 420, 50, "#24140A", { police: MACHINE, poids: "700" });
    ecrire(c, "SPECTATEUR CHOISI :", 768, 220, 420, 44, "#24140A", { police: MACHINE, poids: "700" });
    ecrire(c, "L'ENFANT DU RANG F", 768, 300, 420, 52, "#7A1410", { police: MACHINE, poids: "700" });
    // la ligne manuscrite, révélée de gauche à droite
    if (kk > 0) {
      c.save();
      c.beginPath();
      c.rect(540, 380, 460 * kk, 300);
      c.clip();
      ecrire(c, "REMPLACÉ PAR :", 768, 448, 430, 56, "#1A2A5A", { police: MAIN, poids: "700", style: "italic" });
      ecrire(c, "SON PÈRE", 768, 540, 430, 82, "#1A2A5A", { police: MAIN, poids: "700", style: "italic" });
      c.strokeStyle = "#1A2A5A";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(600, 592);
      c.quadraticCurveTo(768, 610, 940, 586);
      c.stroke();
      c.restore();
    }
  });
}
/** Couverture de cuir du registre. */
export function texCouverture(): THREE.CanvasTexture {
  return texture("pj-couv", 512, 360, (c) => {
    c.fillStyle = "#4A1A14";
    c.fillRect(0, 0, 512, 360);
    c.strokeStyle = "#B88A3A";
    c.lineWidth = 6;
    c.strokeRect(24, 24, 464, 312);
    ecrire(c, "REGISTRE", 256, 170, 360, 60, "#D9B060", { police: SERIF, poids: "700" });
  });
}
/** Générique de fin (noir, « FIN » puis rôles inventés) : texture haute, défilée par la caméra du film. Rapport 1:4 (512 × 2048). */
export function texGenerique(): THREE.CanvasTexture {
  return texture("pj-generique", 512, 2048, (c) => {
    c.fillStyle = "#050405";
    c.fillRect(0, 0, 512, 2048);
    ecrire(c, "FIN", 256, 240, 300, 150, "#F4EEDC", { police: SERIF, poids: "700" });
    const l: Array<[string, string]> = [["AVEC", ""], ["LA DAME AU PARAPLUIE", ""], ["L'ADO", ""], ["L'HOMME EN VESTE BLEUE", ""], ["", ""], ["PROJECTION", ""], ["CINÉMA L'ÉCLIPSE", ""], ["", ""], ["MERCI D'ÊTRE RESTÉS", ""]];
    l.forEach(([t], i) => t && ecrire(c, t, 256, 560 + i * 110, 420, 44, i === 0 || i === 5 ? "#B8A888" : "#F4EEDC", { police: SERIF, poids: "700" }));
  });
}

// ================================================================== Films : ciels, voile, lumière
/** Ciel d'un film (désaturé/sépia) : 0 western, 1 espace, 2 quai de nuit. */
export function texCielFilm(n: number): THREE.CanvasTexture {
  return texture(`pj-ciel|${n}`, 512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    if (n === 0) {
      g.addColorStop(0, "#D9C39A");
      g.addColorStop(0.62, "#F2DDB0");
      g.addColorStop(1, "#E8C890");
    } else if (n === 1) {
      g.addColorStop(0, "#0A0A12");
      g.addColorStop(1, "#2A2630");
    } else {
      g.addColorStop(0, "#14161C");
      g.addColorStop(0.7, "#3A3632");
      g.addColorStop(1, "#5A5248");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    if (n === 0) {
      c.fillStyle = "#FFF3D2";
      c.beginPath();
      c.arc(380, 170, 46, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(160,110,70,0.5)";
      c.beginPath();
      c.moveTo(0, 360);
      for (let x = 0; x <= 512; x += 32) c.lineTo(x, 330 + 24 * Math.sin(x * 0.03) + 10 * alea(x));
      c.lineTo(512, 512);
      c.lineTo(0, 512);
      c.fill();
    } else if (n === 1) {
      c.fillStyle = "#F2EEE4";
      for (let k = 0; k < 160; k++) {
        const s = alea(k + 4) > 0.9 ? 3 : 2;
        c.fillRect(alea(k) * 512, alea(k + 300) * 512, s, s);
      }
      c.fillStyle = "#A89A88";
      c.beginPath();
      c.arc(140, 150, 64, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.beginPath();
      c.arc(160, 140, 64, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = "rgba(255,240,210,0.12)";
      for (let k = 0; k < 40; k++) c.fillRect(alea(k) * 512, alea(k + 70) * 300, 2, 2);
    }
  });
}
/** Voile de pellicule (rayures verticales, poussières, coins sombres), 4 variantes tirées par l'image. */
export function texVoile(v: number): THREE.CanvasTexture {
  const n = ((v % 4) + 4) % 4;
  return texture(`pj-voile|${n}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(255,248,230,0.55)";
    for (let k = 0; k < 3; k++) {
      c.lineWidth = 1 + alea(n * 10 + k) * 1.5;
      const x = alea(n * 31 + k * 7) * 256;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + (alea(n + k) - 0.5) * 6, 256);
      c.stroke();
    }
    c.fillStyle = "rgba(255,248,230,0.6)";
    for (let k = 0; k < 10; k++) {
      const r = 0.6 + alea(n * 53 + k) * 1.6;
      c.beginPath();
      c.arc(alea(n * 17 + k * 3) * 256, alea(n * 19 + k * 5) * 256, r, 0, Math.PI * 2);
      c.fill();
    }
  });
}
/** Coins assombris de l'image projetée (vignette de l'objectif), transparent. */
export function texCoins(): THREE.CanvasTexture {
  return texture("pj-coins", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 70, 128, 128, 190);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.75)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Tache de lumière douce (halo radial blanc), pour les additifs : faisceau sur un visage, onde sur l'écran, poussière. */
export function texHalo(): THREE.CanvasTexture {
  return texture("pj-halo", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
/** Anneau d'onde (la paume contre l'image). */
export function texOnde(): THREE.CanvasTexture {
  return texture("pj-onde", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    const g = c.createRadialGradient(128, 128, 70, 128, 128, 126);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.7, "rgba(255,244,220,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
/** Bouffée de vapeur (fauteuil « encore chaud »). */
export function texVapeur(): THREE.CanvasTexture {
  return texture("pj-vapeur", 128, 256, (c) => {
    c.clearRect(0, 0, 128, 256);
    for (let k = 0; k < 6; k++) {
      const y = 220 - k * 38;
      const x = 64 + Math.sin(k * 1.3) * 18;
      const g = c.createRadialGradient(x, y, 0, x, y, 34 - k * 2);
      g.addColorStop(0, `rgba(255,250,240,${0.5 - k * 0.06})`);
      g.addColorStop(1, "rgba(255,250,240,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 256);
    }
  });
}
/** Dégradé du faisceau du projecteur (le long du cône : intense à la source, dilué vers l'écran). */
export function texFaisceau(): THREE.CanvasTexture {
  return texture("pj-faisceau", 64, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,0.55)");
    g.addColorStop(0.08, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0.35)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 256);
    // rais de lumière (stries le long du cône)
    c.fillStyle = "rgba(0,0,0,0.35)";
    for (let k = 0; k < 9; k++) c.fillRect(alea(k + 40) * 64, 0, 2 + alea(k) * 4, 256);
  });
}
