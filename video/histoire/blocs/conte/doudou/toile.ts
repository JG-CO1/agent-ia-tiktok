/**
 * « Allo doudou » — textures dessinées au canevas (aucune image externe) : ciels (17 h 17 festif, soir, jour, or), cadran de l'horloge (sans aiguilles : elles sont en 3D),
 * mots manuscrits (la lettre de maman et le mot du tiroir s'écrivent mot à mot), dessin d'enfant au crayon (maman et bébé qui dansent dans la cuisine), enseigne de la boulangerie,
 * papier, ondes d'appel, confettis. Tout est lisible sur un téléphone : grandes formes, fort contraste.
 */
import * as THREE from "three";

const POLICE = `"Inter Display", "Inter", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();
function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void, repete = false): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    dessin(cv.getContext("2d")!);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repete) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
    }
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
/** Hasard déterministe pour les traits « à la main ». */
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Ciels
export type Ambiance = "fete" | "soir" | "jour" | "or" | "nuit" | "souvenir";
export const CIELS: Record<Ambiance, [string, string, string, string]> = {
  // zénith, milieu, horizon, bas
  fete: ["#2F5FD0", "#E98AA4", "#FFB45E", "#FFC878"],
  soir: ["#1E2A78", "#8A4C9E", "#F2905E", "#E69A6A"],
  jour: ["#4A9AF0", "#9CD2FA", "#DDF0FF", "#E8F4FF"],
  or: ["#4F78D8", "#F0A8A0", "#FFD072", "#FFD890"],
  nuit: ["#050A38", "#0F1C68", "#2A3C8E", "#26367E"],
  souvenir: ["#6E5030", "#B07E50", "#EBC48A", "#DDB27A"],
};
export function texCiel(a: Ambiance): THREE.CanvasTexture {
  return texture(`ciel-${a}`, 8, 256, (c) => {
    const [z, m, h, b] = CIELS[a];
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, z);
    g.addColorStop(0.5, m);
    g.addColorStop(0.84, h);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  });
}

// ------------------------------------------------------------------ Cadran de l'horloge (sans aiguilles)
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 768, 768, (c) => {
    c.fillStyle = "#2A1F18";
    c.beginPath();
    c.arc(384, 384, 380, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#E3B84F";
    c.beginPath();
    c.arc(384, 384, 360, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FBF3DE";
    c.beginPath();
    c.arc(384, 384, 330, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#2A1F18";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const long = i % 5 === 0;
      c.lineWidth = long ? 12 : 4;
      c.beginPath();
      c.moveTo(384 + Math.sin(a) * (long ? 262 : 292), 384 - Math.cos(a) * (long ? 262 : 292));
      c.lineTo(384 + Math.sin(a) * 318, 384 - Math.cos(a) * 318);
      c.stroke();
    }
    c.fillStyle = "#2A1F18";
    c.font = `900 78px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      c.fillText(String(h), 384 + Math.sin(a) * 214, 384 - Math.cos(a) * 214 + 4);
    }
  });
}

// ------------------------------------------------------------------ Papier (lettre, note) et mots manuscrits
export function texPapier(): THREE.CanvasTexture {
  return texture("papier", 512, 700, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 700);
    g.addColorStop(0, "#FBF4E2");
    g.addColorStop(1, "#F1E4C4");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 700);
    // pliures et grain
    c.strokeStyle = "rgba(120,90,50,0.16)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 233);
    c.lineTo(512, 233);
    c.moveTo(0, 467);
    c.lineTo(512, 467);
    c.stroke();
    c.fillStyle = "rgba(120,90,50,0.05)";
    for (let i = 0; i < 160; i++) c.fillRect(al(i) * 512, al(i + 400) * 700, 2 + al(i + 9) * 5, 1 + al(i + 2) * 2);
    // petit cœur au crayon en haut
    c.strokeStyle = "rgba(190,90,70,0.55)";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(256, 62);
    c.bezierCurveTo(216, 20, 180, 66, 256, 108);
    c.bezierCurveTo(332, 66, 296, 20, 256, 62);
    c.stroke();
  });
}
export function texNote(): THREE.CanvasTexture {
  return texture("note", 512, 384, (c) => {
    c.fillStyle = "#FFE98A";
    c.fillRect(0, 0, 512, 384);
    const g = c.createLinearGradient(0, 0, 0, 384);
    g.addColorStop(0, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(200,150,40,0.25)");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 384);
    c.fillStyle = "rgba(150,110,30,0.35)";
    c.fillRect(0, 0, 512, 30);
  });
}

type Mot = { tex: THREE.CanvasTexture; w: number; h: number };
const mots = new Map<string, Mot>();
/** Un mot « à la main » : lettres légèrement penchées, de hauteurs et d'inclinaisons un peu différentes (déterministe). `w` et `h` en unités relatives (h = 1). */
export function texMot(texte: string, couleur = "#2A2F6E", graine = 0): Mot {
  const cle = `${texte}|${couleur}|${graine}`;
  let m = mots.get(cle);
  if (!m) {
    const H = 128;
    const cv = document.createElement("canvas");
    const mesure = document.createElement("canvas").getContext("2d")!;
    mesure.font = `600 86px ${POLICE}`;
    const largeurs = [...texte].map((ch) => mesure.measureText(ch).width * 0.96);
    const W = Math.ceil(largeurs.reduce((a, b) => a + b, 0) + 40);
    cv.width = W;
    cv.height = H;
    const c = cv.getContext("2d")!;
    c.font = `600 86px ${POLICE}`;
    c.fillStyle = couleur;
    c.textBaseline = "alphabetic";
    let x = 20;
    [...texte].forEach((ch, i) => {
      const s = graine * 31 + i * 7 + texte.length;
      c.save();
      c.translate(x, 90 + (al(s) - 0.5) * 8);
      c.rotate((al(s + 3) - 0.5) * 0.14);
      c.transform(1, 0, -0.2, 1, 0, 0); // écriture penchée
      const k = 0.95 + al(s + 5) * 0.12;
      c.scale(k, k);
      c.fillText(ch, 0, 0);
      c.restore();
      x += largeurs[i];
    });
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    m = { tex: t, w: W / H, h: 1 };
    mots.set(cle, m);
  }
  return m;
}

// ------------------------------------------------------------------ Dessin d'enfant (crayons de couleur) : maman et bébé qui dansent dans la cuisine, téléphone jouet à l'oreille
function trait(c: CanvasRenderingContext2D, pts: Array<[number, number]>, couleur: string, epais = 10, graine = 0) {
  c.strokeStyle = couleur;
  c.lineWidth = epais;
  c.lineCap = "round";
  c.lineJoin = "round";
  for (let pass = 0; pass < 2; pass++) {
    c.globalAlpha = pass ? 0.55 : 0.9;
    c.beginPath();
    pts.forEach(([x, y], i) => {
      const jx = (al(graine + i * 3 + pass * 11) - 0.5) * 5;
      const jy = (al(graine + i * 3 + 1 + pass * 11) - 0.5) * 5;
      if (i === 0) c.moveTo(x + jx, y + jy);
      else c.lineTo(x + jx, y + jy);
    });
    c.stroke();
  }
  c.globalAlpha = 1;
}
function rond(c: CanvasRenderingContext2D, x: number, y: number, r: number, couleur: string, epais = 9, graine = 0, remplir?: string) {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.3;
    pts.push([x + Math.cos(a) * r * (1 + (al(graine + i) - 0.5) * 0.06), y + Math.sin(a) * r * (1 + (al(graine + i + 7) - 0.5) * 0.06)]);
  }
  if (remplir) {
    c.fillStyle = remplir;
    c.globalAlpha = 0.85;
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.fill();
    c.globalAlpha = 1;
  }
  trait(c, pts, couleur, epais, graine);
}
export function texDessin(): THREE.CanvasTexture {
  return texture("dessin", 1024, 1024, (c) => {
    c.fillStyle = "#FBF2DA";
    c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = "rgba(150,110,60,0.06)";
    for (let i = 0; i < 400; i++) c.fillRect(al(i) * 1024, al(i + 50) * 1024, 4 + al(i + 8) * 8, 2);
    // fenêtre et soleil
    rect(c, 70, 90, 250, 250, "#6FA8E0", 12, 5, "#CFE8FF");
    trait(c, [[195, 90], [195, 340]], "#6FA8E0", 10, 2);
    trait(c, [[70, 215], [320, 215]], "#6FA8E0", 10, 3);
    rond(c, 860, 140, 70, "#F2A21A", 12, 4, "#FFD84A");
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      trait(c, [[860 + Math.cos(a) * 92, 140 + Math.sin(a) * 92], [860 + Math.cos(a) * 128, 140 + Math.sin(a) * 128]], "#F2A21A", 9, 20 + i);
    }
    // sol : carreaux
    trait(c, [[20, 760], [1004, 770]], "#C9884A", 12, 31);
    for (let i = 0; i < 9; i++) trait(c, [[40 + i * 118, 770], [10 + i * 126, 1000]], "#E0B27A", 6, 40 + i);
    // maman : grande, robe jaune, cheveux bruns, bras en cornet
    rond(c, 380, 330, 92, "#5A3320", 12, 50, "#F7CFA6");
    trait(c, [[290, 300], [300, 235], [380, 215], [465, 235], [472, 300]], "#5A3320", 22, 60);
    trait(c, [[290, 300], [270, 420], [300, 470]], "#5A3320", 20, 61);
    rond(c, 345, 332, 9, "#2A2A2A", 6, 62, "#2A2A2A");
    rond(c, 415, 332, 9, "#2A2A2A", 6, 63, "#2A2A2A");
    trait(c, [[350, 372], [380, 392], [412, 372]], "#C23A3A", 10, 64);
    trait(c, [[380, 424], [310, 700], [450, 700], [380, 424]], "#E8B030", 16, 65);
    c.fillStyle = "rgba(244,196,64,0.85)";
    c.beginPath();
    c.moveTo(380, 430);
    c.lineTo(318, 695);
    c.lineTo(446, 695);
    c.closePath();
    c.fill();
    trait(c, [[345, 470], [260, 420], [262, 330]], "#F7CFA6", 18, 66);
    trait(c, [[420, 470], [520, 530], [560, 600]], "#F7CFA6", 18, 67);
    trait(c, [[340, 700], [320, 770]], "#5A3320", 16, 68);
    trait(c, [[420, 700], [450, 770]], "#5A3320", 16, 69);
    // téléphone jouet orange à l'oreille de maman
    rect(c, 232, 290, 56, 96, "#E26A10", 8, 70, "#FF8A24");
    // bébé : petit, couche et bonnet, téléphone à l'oreille
    rond(c, 700, 480, 64, "#5A3320", 11, 80, "#F7CFA6");
    trait(c, [[648, 470], [660, 420], [700, 410], [742, 425], [752, 470]], "#8A5A32", 16, 81);
    rond(c, 676, 482, 7, "#2A2A2A", 5, 82, "#2A2A2A");
    rond(c, 724, 482, 7, "#2A2A2A", 5, 83, "#2A2A2A");
    trait(c, [[684, 512], [700, 524], [718, 512]], "#C23A3A", 8, 84);
    c.fillStyle = "rgba(255,138,36,0.9)";
    rect(c, 650, 560, 100, 110, "#E26A10", 10, 85, "#FF9A3C");
    trait(c, [[660, 670], [640, 740]], "#F7CFA6", 14, 86);
    trait(c, [[740, 670], [770, 740]], "#F7CFA6", 14, 87);
    trait(c, [[670, 575], [610, 530], [622, 478]], "#F7CFA6", 14, 88);
    trait(c, [[735, 575], [800, 520], [810, 470]], "#F7CFA6", 14, 89);
    rect(c, 786, 440, 40, 66, "#E26A10", 7, 90, "#FF8A24");
    // cœurs et notes de musique
    for (const [x, y, s] of [[520, 160, 1], [600, 250, 0.7], [130, 520, 0.8], [900, 380, 0.9]] as Array<[number, number, number]>) coeur(c, x, y, s);
    // petites ondes de l'appel entre maman et bébé
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = "#E26A10";
      c.lineWidth = 7;
      c.globalAlpha = 0.8 - i * 0.2;
      c.beginPath();
      c.arc(540, 300, 30 + i * 22, -0.9, 0.9);
      c.stroke();
    }
    c.globalAlpha = 1;
    // signature d'enfant
    c.fillStyle = "#6A4A8A";
    c.font = `700 70px ${POLICE}`;
    c.textAlign = "right";
    c.fillText("maman + moi", 980, 920);
  });
}
function rect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, couleur: string, epais = 10, graine = 0, remplir?: string) {
  if (remplir) {
    c.fillStyle = remplir;
    c.globalAlpha = 0.85;
    c.fillRect(x, y, w, h);
    c.globalAlpha = 1;
  }
  trait(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], couleur, epais, graine);
}
function coeur(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  c.fillStyle = "rgba(226,70,90,0.9)";
  c.beginPath();
  c.moveTo(x, y + 20 * s);
  c.bezierCurveTo(x - 50 * s, y - 20 * s, x - 18 * s, y - 56 * s, x, y - 26 * s);
  c.bezierCurveTo(x + 18 * s, y - 56 * s, x + 50 * s, y - 20 * s, x, y + 20 * s);
  c.fill();
}
export function texVersoLettre(): THREE.CanvasTexture {
  return texture("verso", 512, 700, (c) => {
    c.fillStyle = "#F3E7CA";
    c.fillRect(0, 0, 512, 700);
    c.fillStyle = "rgba(120,90,50,0.05)";
    for (let i = 0; i < 140; i++) c.fillRect(al(i + 30) * 512, al(i + 430) * 700, 2 + al(i + 9) * 5, 1 + al(i + 2) * 2);
  });
}

// ------------------------------------------------------------------ Enseigne de la boulangerie et panneau
export function texEnseigne(texte: string, fond = "#8A4A22", encre = "#FFE9B0"): THREE.CanvasTexture {
  return texture(`enseigne-${texte}-${fond}`, 1024, 256, (c) => {
    c.fillStyle = "#3A1E0C";
    rr(c, 0, 0, 1024, 256, 26);
    c.fill();
    c.fillStyle = fond;
    rr(c, 14, 14, 996, 228, 18);
    c.fill();
    c.fillStyle = encre;
    c.font = `900 150px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, 512, 134);
  });
}

// ------------------------------------------------------------------ Effets : onde d'appel (anneau), confetti (carré), halo carré
export function texOnde(): THREE.CanvasTexture {
  return texture("onde", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 70, 128, 128, 124);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.55, "rgba(255,255,255,0.95)");
    g.addColorStop(0.8, "rgba(255,255,255,0.3)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}
export function texCarre(): THREE.CanvasTexture {
  return texture("carre", 32, 32, (c) => {
    c.fillStyle = "#FFFFFF";
    c.fillRect(3, 3, 26, 26);
  });
}
/** Ciel de fenêtre (nuit étoilée avec une lune) pour la chambre. */
export function texFenetreNuit(): THREE.CanvasTexture {
  return texture("fenetre-nuit", 256, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#0A1250");
    g.addColorStop(0.7, "#2A3C8E");
    g.addColorStop(1, "#6A5AA0");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#FFFFFF";
    for (let i = 0; i < 40; i++) c.fillRect(al(i) * 256, al(i + 90) * 170, 2, 2);
    c.fillStyle = "#F4F0DA";
    c.beginPath();
    c.arc(184, 66, 26, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#1A1F4A";
    for (const [x, y, w, h] of [[10, 200, 50, 56], [64, 214, 36, 42], [200, 190, 46, 66], [150, 220, 40, 36]] as number[][]) c.fillRect(x, y, w, h);
    c.fillStyle = "#FFD27A";
    for (const [x, y] of [[22, 214], [34, 230], [214, 206], [226, 224], [74, 228]] as number[][]) c.fillRect(x, y, 6, 8);
  });
}
/** Ciel de fenêtre (soir d'or) pour la cuisine du souvenir et le bureau (jour). */
export function texFenetreCiel(a: Ambiance): THREE.CanvasTexture {
  return texCiel(a);
}
