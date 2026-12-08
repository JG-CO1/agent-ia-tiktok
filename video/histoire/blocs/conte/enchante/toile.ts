/**
 * « Règle n°5 » (enchante) — textures dessinées au canevas (aucune image externe) : ciels du matin (aube, matin, doré, brume, souvenir, gris), enseignes (BOULANGERIE, MAIRIE, FLEURS),
 * panneau de la règle (n°5 puis n°6), bulles « Enchanté ! », cadran de la mairie, enveloppes aux timbres, lettre de maman, ondes. Tout est en français, lisible sur un téléphone.
 */
import * as THREE from "three";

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
const al = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ Ciels
export type Ambiance = "aube" | "matin" | "dore" | "brume" | "souvenir" | "gris";
/** zénith, milieu, horizon, bas */
export const CIELS: Record<Ambiance, [string, string, string, string]> = {
  aube: ["#7D8EDA", "#F2AABB", "#FFCB92", "#FFD6A6"],
  matin: ["#5AA8F2", "#B9DCF6", "#FFE7B8", "#FFDDA6"],
  dore: ["#6CA0EA", "#F6C9A0", "#FFD479", "#FFDF9E"],
  brume: ["#9EB6D8", "#D6DEE8", "#EEF0F0", "#E8ECEF"],
  souvenir: ["#8E6C52", "#D8A676", "#F4D29A", "#EBC688"],
  gris: ["#86A0C4", "#C2CFDC", "#E8E4DC", "#E4E0D8"],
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

// ------------------------------------------------------------------ Enseignes
export function texEnseigne(texte: string, fond = "#8A4A22", encre = "#FFE9B0", taille = 150): THREE.CanvasTexture {
  return texture(`enseigne-${texte}-${fond}-${taille}`, 1024, 256, (c) => {
    c.fillStyle = "#3A1E0C";
    rr(c, 0, 0, 1024, 256, 26);
    c.fill();
    c.fillStyle = fond;
    rr(c, 14, 14, 996, 228, 18);
    c.fill();
    c.fillStyle = encre;
    c.font = `900 ${taille}px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, 512, 134, 960);
  });
}

/** Panneau d'affichage de la règle (n°5 le matin, n°6 « demain » à la fin). */
export function texPanneau(n: 5 | 6): THREE.CanvasTexture {
  return texture(`panneau-${n}`, 1024, 640, (c) => {
    c.fillStyle = "#6A3E22";
    c.fillRect(0, 0, 1024, 640);
    c.fillStyle = "#FFF6E0";
    rr(c, 26, 26, 972, 588, 22);
    c.fill();
    c.strokeStyle = n === 5 ? "#E8805A" : "#5A8ED8";
    c.lineWidth = 10;
    rr(c, 46, 46, 932, 548, 16);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = n === 5 ? "#C8502C" : "#2F5FB8";
    c.font = `900 150px ${POLICE}`;
    c.fillText(`RÈGLE N°${n}`, 512, 170, 880);
    c.fillStyle = "#3A2A1E";
    if (n === 5) {
      c.font = `800 78px ${POLICE}`;
      c.fillText("CHAQUE MATIN,", 512, 330, 880);
      c.fillText("ON SE PRÉSENTE", 512, 420, 880);
      c.fillText("À TOUT LE MONDE", 512, 510, 880);
    } else {
      c.font = `800 92px ${POLICE}`;
      c.fillText("À DEMAIN", 512, 340, 880);
      c.font = `800 70px ${POLICE}`;
      c.fillText("SUR LA PLACE, 8 H", 512, 450, 880);
    }
  });
}

/** Cadran de la mairie : 8 h 00 (matin), aiguilles dessinées. */
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran", 512, 512, (c) => {
    c.fillStyle = "#6A3E22";
    c.beginPath();
    c.arc(256, 256, 252, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#FFF8E8";
    c.beginPath();
    c.arc(256, 256, 226, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#3A2A1E";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.lineWidth = i % 3 === 0 ? 14 : 8;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * 180, 256 - Math.cos(a) * 180);
      c.lineTo(256 + Math.sin(a) * 214, 256 - Math.cos(a) * 214);
      c.stroke();
    }
    // 8 h : petite aiguille vers le 8 (240°), grande vers le 12
    c.lineCap = "round";
    c.strokeStyle = "#3A2A1E";
    c.lineWidth = 20;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(256 + Math.sin((240 * Math.PI) / 180) * 110, 256 - Math.cos((240 * Math.PI) / 180) * 110);
    c.stroke();
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(256, 256);
    c.lineTo(256, 256 - 172);
    c.stroke();
    c.fillStyle = "#E8805A";
    c.beginPath();
    c.arc(256, 256, 18, 0, Math.PI * 2);
    c.fill();
  });
}

// ------------------------------------------------------------------ Bulles de dialogue
export type Bulle = { tex: THREE.CanvasTexture; ratio: number };
const bulles = new Map<string, Bulle>();
/** Bulle blanche à queue, texte gras sombre (« Enchanté ! »). `ratio` = largeur / hauteur. */
export function texBulle(texte: string, accent = "#E8805A"): Bulle {
  const cle = `${texte}|${accent}`;
  let b = bulles.get(cle);
  if (!b) {
    const H = 200;
    const mesure = document.createElement("canvas").getContext("2d")!;
    mesure.font = `900 92px ${POLICE}`;
    const W = Math.ceil(mesure.measureText(texte).width + 110);
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const c = cv.getContext("2d")!;
    c.fillStyle = accent;
    rr(c, 4, 4, W - 8, 150, 52);
    c.fill();
    c.fillStyle = "#FFFFFF";
    rr(c, 14, 14, W - 28, 130, 42);
    c.fill();
    c.fillStyle = "#FFFFFF";
    c.strokeStyle = accent;
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(W / 2 - 26, 140);
    c.lineTo(W / 2 + 2, 196);
    c.lineTo(W / 2 + 28, 140);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#FFFFFF";
    c.fillRect(W / 2 - 22, 134, 48, 14);
    c.fillStyle = "#3A2A1E";
    c.font = `900 92px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, W / 2, 82);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.needsUpdate = true;
    b = { tex: t, ratio: W / H };
    bulles.set(cle, b);
  }
  return b;
}

// ------------------------------------------------------------------ Écriture « à la main » (lettre de maman, enveloppes)
export function texMain(lignes: string[], opts: { w?: number; h?: number; fond?: string; encre?: string; taille?: number; graine?: number; marge?: number } = {}): THREE.CanvasTexture {
  const { w = 640, h = 440, fond = "#FBF4E2", encre = "#2A2F6E", taille = 60, graine = 0, marge = 56 } = opts;
  return texture(`main-${lignes.join("|")}-${w}-${h}-${fond}-${encre}-${taille}-${graine}`, w, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(150,110,60,0.07)";
    for (let i = 0; i < 120; i++) c.fillRect(al(i + graine) * w, al(i + 50 + graine) * h, 3 + al(i + 8) * 7, 2);
    c.fillStyle = encre;
    c.textBaseline = "alphabetic";
    lignes.forEach((ln, li) => {
      let x = marge;
      const y = marge + taille + li * taille * 1.32;
      for (let i = 0; i < ln.length; i++) {
        const ch = ln[i];
        const s = graine * 31 + li * 17 + i * 7;
        c.save();
        c.font = `italic 700 ${taille}px ${POLICE}`;
        const wch = c.measureText(ch).width * 0.97;
        c.translate(x, y + (al(s) - 0.5) * 7);
        c.rotate((al(s + 3) - 0.5) * 0.1);
        c.fillText(ch, 0, 0);
        c.restore();
        x += wch;
      }
    });
  });
}

/** Enveloppe de lettre (variante i) : « Pour Maman », timbre, tampon ; les enveloppes de Hugo. */
export function texEnveloppe(i: number): THREE.CanvasTexture {
  const fonds = ["#FBF2DC", "#F6E3E0", "#E6EEF6", "#F4EDC8", "#FAF6EC", "#E9F2E2"];
  const timbres = ["#E8805A", "#4A8AD8", "#5FB070", "#C85AA0", "#E0A030", "#7A5AC8"];
  return texture(`enveloppe-${i}`, 768, 512, (c) => {
    c.fillStyle = fonds[i % fonds.length];
    c.fillRect(0, 0, 768, 512);
    c.strokeStyle = "rgba(120,90,50,0.35)";
    c.lineWidth = 4;
    c.strokeRect(10, 10, 748, 492);
    // liseré aérien rouge et bleu
    for (let k = 0; k < 24; k++) {
      c.fillStyle = k % 2 ? "#3F78D6" : "#E04040";
      c.beginPath();
      c.moveTo(k * 36 - 10, 0);
      c.lineTo(k * 36 + 12, 0);
      c.lineTo(k * 36 + 2, 16);
      c.lineTo(k * 36 - 20, 16);
      c.fill();
    }
    // timbre denté
    const tc = timbres[i % timbres.length];
    c.fillStyle = "#FFFFFF";
    c.fillRect(560, 44, 150, 180);
    c.fillStyle = "#FBF4E2";
    for (let k = 0; k < 12; k++) {
      c.beginPath();
      c.arc(560 + k * 13.6, 44, 6, 0, Math.PI * 2);
      c.arc(560 + k * 13.6, 224, 6, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = tc;
    c.fillRect(574, 58, 122, 152);
    c.fillStyle = "#FFE9A8";
    c.beginPath();
    c.arc(635, 120, 28, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.fillRect(574, 160, 122, 6);
    c.fillStyle = "#FFFFFF";
    c.font = `900 30px ${POLICE}`;
    c.textAlign = "center";
    c.fillText("LETTRE", 635, 198);
    // tampon rond et vagues
    c.strokeStyle = "rgba(60,50,80,0.5)";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(516, 150, 70, 0, Math.PI * 2);
    c.stroke();
    c.font = `800 22px ${POLICE}`;
    c.fillStyle = "rgba(60,50,80,0.55)";
    c.fillText(`SEM. ${12 + i * 3}`, 516, 156);
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      for (let x = 330; x <= 440; x += 6) c.lineTo(x, 120 + k * 22 + Math.sin(x / 9 + k) * 7);
      c.stroke();
    }
    // adresse manuscrite
    c.fillStyle = "#2A2F6E";
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
    const ecrit = (txt: string, x: number, y: number, taille: number, g: number) => {
      let xx = x;
      for (let j = 0; j < txt.length; j++) {
        c.save();
        c.font = `italic 700 ${taille}px ${POLICE}`;
        const wch = c.measureText(txt[j]).width * 0.97;
        const s = g * 29 + j * 7 + i * 5;
        c.translate(xx, y + (al(s) - 0.5) * 6);
        c.rotate((al(s + 3) - 0.5) * 0.09);
        c.fillText(txt[j], 0, 0);
        c.restore();
        xx += wch;
      }
    };
    ecrit("Pour Maman", 110, 330, 100, 1);
    ecrit("de la part de Hugo", 118, 430, 48, 2);
  });
}

/** Lettre que maman écrivait à Hugo (« tout allait bien »). */
export function texLettreMaman(): THREE.CanvasTexture {
  return texMain(["Mon grand,", "tout va bien ici.", "Ne t'inquiète pas.", "Je t'embrasse fort.", "Maman"], { w: 720, h: 640, taille: 62, encre: "#4A3A6E", graine: 4 });
}

// ------------------------------------------------------------------ Effets : onde, carré, pétale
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
/** Étincelle à quatre branches (éclat de bonheur). */
export function texEtincelle(): THREE.CanvasTexture {
  return texture("etincelle", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(255,255,255,0.95)";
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
