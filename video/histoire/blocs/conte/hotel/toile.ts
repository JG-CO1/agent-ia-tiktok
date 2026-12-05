/**
 * « Chambre 31 » — textures dessinées au canevas (aucune image externe, aucune IA) : damier de marbre, moquettes bordeaux et or, damas,
 * panneau de clés numérotées, registre ouvert (« 31 — payée d'avance — ne pas ouvrir »), plaques de laiton, horloge, calendrier, fiche jaunie
 * (trois lignes qui se révèlent mot à mot), lettre manuscrite, cadran et boutons d'ascenseur, fenêtres (nuit, orage, aube), enseigne, titre.
 * Tout est lisible sur un téléphone : grande taille, fort contraste. Les textes repris de la narration sont copiés mot pour mot.
 */
import * as THREE from "three";

const SANS = `"Inter Display", "Inter", Arial, sans-serif`;
const MONO = `"JetBrains Mono", "Courier New", monospace`;
const MANUSCRIT = `italic 600 1px "Georgia", "Times New Roman", serif`;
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
const copies = new Map<string, THREE.Texture>();
/** Copie d'une texture répétée avec sa propre répétition (même image). */
export function repete(t: THREE.Texture, rx: number, ry: number): THREE.Texture {
  const cle = `${t.uuid}|${rx.toFixed(3)}|${ry.toFixed(3)}`;
  let c = copies.get(cle);
  if (!c) {
    c = t.clone();
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.repeat.set(rx, ry);
    c.needsUpdate = true;
    copies.set(cle, c);
  }
  return c;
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
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const dorure = (c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#F5DC8E");
  g.addColorStop(0.35, "#D1A244");
  g.addColorStop(0.6, "#F0CE7A");
  g.addColorStop(1, "#9A7228");
  return g;
};

// ------------------------------------------------------------------ Sols et murs
/** Damier de marbre noir et ivoire (2 × 2 dalles par tuile), veines et filet doré. */
export function texDamier(): THREE.CanvasTexture {
  return texture("damier", 512, 512, (c) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      c.fillStyle = (i + j) % 2 ? "#E8DEC8" : "#18181D";
      c.fillRect(i * 256, j * 256, 256, 256);
      c.strokeStyle = (i + j) % 2 ? "rgba(110,95,70,0.22)" : "rgba(160,150,130,0.16)";
      c.lineWidth = 2;
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        const y = j * 256 + 20 + alea(i * 9 + j * 5 + k) * 220;
        c.moveTo(i * 256, y);
        c.bezierCurveTo(i * 256 + 80, y + 30 * (alea(k + 3) - 0.5) * 2, i * 256 + 170, y - 40 * alea(k + 5), i * 256 + 256, y + 20 * (alea(k + 8) - 0.5));
        c.stroke();
      }
    }
    c.strokeStyle = "rgba(209,162,68,0.8)";
    c.lineWidth = 4;
    c.strokeRect(0, 0, 512, 512);
    c.beginPath();
    c.moveTo(256, 0);
    c.lineTo(256, 512);
    c.moveTo(0, 256);
    c.lineTo(512, 256);
    c.stroke();
  }, true);
}
/** Moquette bordeaux à motif Art déco (losanges et chevrons dorés). Tuile 256 × 256. */
export function texMoquette(variante: "couloir" | "resto"): THREE.CanvasTexture {
  return texture(`moquette-${variante}`, 256, 256, (c) => {
    c.fillStyle = variante === "couloir" ? "#4A0F1E" : "#3F0D1B";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) {
      c.fillStyle = `rgba(${alea(i) > 0.5 ? "120,30,50" : "20,2,8"},0.16)`;
      c.fillRect(alea(i * 3) * 256, alea(i * 5) * 256, 2, 2);
    }
    c.strokeStyle = "#C79A3C";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(128, 10);
    c.lineTo(246, 128);
    c.lineTo(128, 246);
    c.lineTo(10, 128);
    c.closePath();
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = "#8E6A2A";
    c.beginPath();
    c.moveTo(128, 46);
    c.lineTo(210, 128);
    c.lineTo(128, 210);
    c.lineTo(46, 128);
    c.closePath();
    c.stroke();
    c.fillStyle = "#C79A3C";
    for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) {
      c.beginPath();
      c.moveTo(x, y - 22);
      c.lineTo(x + 22, y);
      c.lineTo(x, y + 22);
      c.lineTo(x - 22, y);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "#D8AE4F";
    c.beginPath();
    c.moveTo(128, 100);
    c.lineTo(156, 128);
    c.lineTo(128, 156);
    c.lineTo(100, 128);
    c.closePath();
    c.fill();
  }, true);
}
/** Damas (tenture) : motif de fleurons stylisés ton sur ton. */
export function texDamas(fond: string, motif: string, nom: string): THREE.CanvasTexture {
  return texture(`damas-${nom}`, 256, 256, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = motif;
    for (const [cx, cy] of [[64, 64], [192, 192], [192, 64], [64, 192]]) {
      c.beginPath();
      c.moveTo(cx, cy - 46);
      c.quadraticCurveTo(cx + 34, cy - 14, cx, cy + 46);
      c.quadraticCurveTo(cx - 34, cy - 14, cx, cy - 46);
      c.fill();
      c.beginPath();
      c.arc(cx, cy - 4, 9, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = motif;
    c.globalAlpha = 0.5;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(128, 128, 22, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha = 1;
  }, true);
}
/** Parquet à lames (chambre 31). */
export function texParquet(): THREE.CanvasTexture {
  return texture("parquet", 512, 512, (c) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      const k = i * 4 + j;
      c.fillStyle = ["#6B3F22", "#7A4B2A", "#5E3820", "#84532F"][Math.floor(alea(k) * 4)];
      c.fillRect(i * 64, j * 128 + ((i % 2) * 64), 62, 126);
      c.fillStyle = "rgba(0,0,0,0.12)";
      c.fillRect(i * 64 + 61, j * 128 + ((i % 2) * 64), 3, 128);
    }
    c.fillStyle = "rgba(255,230,180,0.06)";
    for (let i = 0; i < 60; i++) c.fillRect(alea(i) * 512, alea(i + 9) * 512, 80, 2);
  }, true);
}
/** Tapis ovale de la chambre. */
export function texTapis(): THREE.CanvasTexture {
  return texture("tapis", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = "#E3D3A8";
    c.beginPath();
    c.ellipse(256, 256, 250, 250, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#5C1424";
    c.beginPath();
    c.ellipse(256, 256, 224, 224, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#D1A244";
    c.lineWidth = 8;
    c.beginPath();
    c.ellipse(256, 256, 186, 186, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#D1A244";
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      c.save();
      c.translate(256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150);
      c.rotate(a);
      c.beginPath();
      c.moveTo(-22, 0);
      c.lineTo(0, -34);
      c.lineTo(22, 0);
      c.lineTo(0, 34);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.fillStyle = "#E3D3A8";
    c.beginPath();
    c.arc(256, 256, 54, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#5C1424";
    c.beginPath();
    c.arc(256, 256, 34, 0, Math.PI * 2);
    c.fill();
  });
}

// ------------------------------------------------------------------ Réception
/** Panneau de clés : 8 colonnes × 5 lignes, crochets numérotés ; la clé 31 n'est PAS dessinée (objet 3D). */
export function texRack(): THREE.CanvasTexture {
  const W = 2048;
  const H = 976;
  return texture("rack", W, H, (c) => {
    c.fillStyle = "#2A150C";
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) {
      c.strokeStyle = `rgba(0,0,0,${0.08 + alea(i) * 0.1})`;
      c.lineWidth = 2;
      c.beginPath();
      const y = alea(i + 4) * H;
      c.moveTo(0, y);
      c.bezierCurveTo(500, y + 8, 1200, y - 8, W, y + 4);
      c.stroke();
    }
    const cw = W / 10;
    const ch = H / 4;
    for (let r = 0; r < 4; r++) for (let q = 0; q < 10; q++) {
      const n = r * 10 + q + 1;
      const x = q * cw + cw / 2;
      const y = r * ch;
      c.fillStyle = "rgba(0,0,0,0.25)";
      c.fillRect(q * cw + 10, y + 10, cw - 20, ch - 20);
      c.fillStyle = "#8A6422";
      c.fillRect(q * cw + 10, y + 10, cw - 20, 5);
      // plaquette numérotée
      c.fillStyle = dorure(c, x - 50, y + 150, x + 50, y + 200);
      rr(c, x - 52, y + ch - 78, 104, 56, 10);
      c.fill();
      c.fillStyle = "#3A2208";
      c.font = `900 40px ${SANS}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(String(n), x, y + ch - 49);
      // crochet
      c.strokeStyle = "#E8C46A";
      c.lineWidth = 7;
      c.beginPath();
      c.arc(x, y + 52, 14, Math.PI, Math.PI * 2.25);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y + 20);
      c.lineTo(x, y + 52);
      c.stroke();
      // clé suspendue (sauf la 31, les chambres 5, 12, 19, 26 et 38 : clés parties avec leurs clients)
      if (n === 31 || [5, 12, 19, 26, 38].includes(n)) continue;
      c.fillStyle = "#C9972F";
      c.fillRect(x - 5, y + 84, 10, 62);
      c.beginPath();
      c.arc(x, y + 76, 17, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#2A150C";
      c.beginPath();
      c.arc(x, y + 76, 8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#C9972F";
      c.fillRect(x, y + 118, 16, 8);
      c.fillRect(x, y + 134, 12, 8);
    }
  });
}
/** Registre ouvert (deux pages) ; la ligne 31 est en encre brune, jamais changée ; `K.ligne31` donne sa position (fractions). */
export const REGISTRE_LIGNE31 = { x0: 0.07, x1: 0.93, y: 0.585, h: 0.085 };
export function texRegistre(): THREE.CanvasTexture {
  const W = 1536;
  const H = 1080;
  return texture("registre", W, H, (c) => {
    c.fillStyle = "#3D1B14";
    c.fillRect(0, 0, W, H);
    for (const x0 of [28, W / 2 + 6]) {
      const g = c.createLinearGradient(x0, 0, x0 + W / 2 - 34, 0);
      g.addColorStop(0, x0 < W / 2 ? "#E9DDB8" : "#D2C494");
      g.addColorStop(0.5, "#F2E8C8");
      g.addColorStop(1, x0 < W / 2 ? "#D2C494" : "#E9DDB8");
      c.fillStyle = g;
      c.fillRect(x0, 28, W / 2 - 34, H - 56);
    }
    c.fillStyle = "rgba(60,30,10,0.5)";
    c.fillRect(W / 2 - 4, 28, 8, H - 56);
    // lignes réglées et colonnes
    c.strokeStyle = "rgba(90,60,30,0.38)";
    c.lineWidth = 2;
    const L = REGISTRE_LIGNE31;
    for (let i = 0; i < 11; i++) {
      const y = 150 + i * ((H - 230) / 10);
      c.beginPath();
      c.moveTo(60, y);
      c.lineTo(W - 60, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(150,40,40,0.5)";
    for (const x of [200, W / 2 + 150]) {
      c.beginPath();
      c.moveTo(x, 70);
      c.lineTo(x, H - 70);
      c.stroke();
    }
    c.fillStyle = "#3A2A1C";
    c.textBaseline = "middle";
    c.textAlign = "left";
    const noms = ["Mme Aubert · 2 nuits", "M. Lefèvre · 1 nuit", "M. et Mme Roche · 3 nuits", "Mlle Garnier · 1 nuit", "M. Delmas · 4 nuits", "Mme Vidal · 2 nuits", "M. Perrin · 1 nuit", "M. et Mme Faure · 2 nuits", "Mme Lambert · 5 nuits", "M. Girard · 1 nuit"];
    for (let i = 0; i < 10; i++) {
      const y = 150 + i * ((H - 230) / 10) + (H - 230) / 20 - 4;
      const n = 28 + i;
      if (n === 31) continue;
      c.font = `${MANUSCRIT.replace("1px", "34px")}`;
      c.globalAlpha = 0.78;
      c.fillText(String(n), 84, y);
      c.fillText(noms[i], 230, y);
      c.globalAlpha = 1;
    }
    // la ligne 31 : à part, seule à ne jamais avoir changé
    const y31 = L.y * H;
    c.fillStyle = "rgba(255,200,90,0.22)";
    c.fillRect(L.x0 * W, y31 - (L.h * H) / 2, (L.x1 - L.x0) * W, L.h * H);
    c.fillStyle = "#2A1708";
    c.font = `${MANUSCRIT.replace("1px", "50px")}`;
    c.fillText("31 — payée d'avance — ne pas ouvrir", 84, y31);
    c.strokeStyle = "#9A1F1F";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(L.x0 * W + 20, y31 + 34);
    c.bezierCurveTo(W * 0.3, y31 + 44, W * 0.6, y31 + 26, L.x1 * W - 30, y31 + 38);
    c.stroke();
    // en-têtes
    c.fillStyle = "#5C2A1A";
    c.font = `800 38px ${SANS}`;
    c.fillText("N°", 84, 100);
    c.fillText("CLIENTS", 230, 100);
    c.fillText("N°", W / 2 + 60, 100);
    c.fillText("CLIENTS", W / 2 + 190, 100);
  });
}
/** Plaque de laiton « 31 » de la porte. */
export function texPlaque31(): THREE.CanvasTexture {
  return texture("plaque31", 640, 400, (c) => {
    c.fillStyle = dorure(c, 0, 0, 640, 400);
    rr(c, 4, 4, 632, 392, 38);
    c.fill();
    c.strokeStyle = "#7A5A1E";
    c.lineWidth = 8;
    rr(c, 26, 26, 588, 348, 24);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 270px ${SANS}`;
    c.fillStyle = "#FFF1B8";
    c.fillText("31", 316, 204);
    c.fillStyle = "#4A300C";
    c.fillText("31", 324, 214);
    c.fillStyle = "#6E4A12";
    c.fillText("31", 320, 208);
    c.fillStyle = "#F3D77E";
    c.globalAlpha = 0.5;
    c.fillText("31", 317, 205);
    c.globalAlpha = 1;
  });
}
/** Petite plaque de porte (autres chambres). */
export function texNumero(n: number): THREE.CanvasTexture {
  return texture(`numero-${n}`, 256, 160, (c) => {
    c.fillStyle = dorure(c, 0, 0, 256, 160);
    rr(c, 2, 2, 252, 156, 22);
    c.fill();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 108px ${SANS}`;
    c.fillStyle = "#5A3C10";
    c.fillText(String(n), 130, 86);
    c.fillStyle = "#FFF0B0";
    c.globalAlpha = 0.5;
    c.fillText(String(n), 127, 83);
    c.globalAlpha = 1;
  });
}
/** Étiquette de la clé 31. */
export function texEtiquetteCle(): THREE.CanvasTexture {
  return texture("etiquette-cle", 256, 256, (c) => {
    c.fillStyle = "#6B1A2B";
    rr(c, 10, 10, 236, 236, 40);
    c.fill();
    c.strokeStyle = "#E8C46A";
    c.lineWidth = 10;
    rr(c, 22, 22, 212, 212, 30);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 150px ${SANS}`;
    c.fillStyle = "#F4DA8C";
    c.fillText("31", 128, 138);
  });
}
/** Cadran d'horloge Art déco (sans aiguilles). */
export function texHorloge(): THREE.CanvasTexture {
  return texture("horloge", 512, 512, (c) => {
    c.fillStyle = dorure(c, 0, 0, 512, 512);
    c.beginPath();
    c.arc(256, 256, 252, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#14110F";
    c.beginPath();
    c.arc(256, 256, 218, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#EFE3C0";
    c.beginPath();
    c.arc(256, 256, 204, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#9A7228";
    c.lineWidth = 5;
    c.beginPath();
    c.arc(256, 256, 160, 0, Math.PI * 2);
    c.stroke();
    for (let k = 0; k < 60; k++) {
      const a = (k / 60) * Math.PI * 2;
      const grand = k % 5 === 0;
      c.strokeStyle = "#1B1612";
      c.lineWidth = grand ? 12 : 3;
      c.beginPath();
      c.moveTo(256 + Math.sin(a) * (grand ? 150 : 178), 256 - Math.cos(a) * (grand ? 150 : 178));
      c.lineTo(256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196);
      c.stroke();
    }
    c.fillStyle = "#7A5A1E";
    c.font = `900 38px ${SANS}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (const [n, a] of [["XII", 0], ["III", 90], ["VI", 180], ["IX", 270]] as Array<[string, number]>) {
      const r = (a * Math.PI) / 180;
      c.fillText(n, 256 + Math.sin(r) * 118, 256 - Math.cos(r) * 118);
    }
  });
}
/** Feuillet du calendrier : « 14 MARS » (date du récit : « quatorze mars »). */
export function texCalendrier(): THREE.CanvasTexture {
  return texture("calendrier", 512, 640, (c) => {
    c.fillStyle = "#F4EDD8";
    c.fillRect(0, 0, 512, 640);
    c.fillStyle = "#8E2236";
    c.fillRect(0, 0, 512, 170);
    for (let k = 0; k < 7; k++) {
      c.fillStyle = "#2A1A10";
      c.beginPath();
      c.arc(40 + k * 72, 28, 12, 0, Math.PI * 2);
      c.fill();
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#F8E6B0";
    c.font = `900 108px ${SANS}`;
    c.fillText("MARS", 256, 110);
    c.fillStyle = "#1C1511";
    c.font = `900 330px ${SANS}`;
    c.fillText("14", 256, 396);
    c.strokeStyle = "rgba(0,0,0,0.12)";
    c.lineWidth = 3;
    c.strokeRect(2, 2, 508, 636);
  });
}

// ------------------------------------------------------------------ Fiche jaunie (cave) : papier + trois lignes dactylographiées
export const FICHE = { w: 3.4, h: 4.6 };
export function texFichePapier(): THREE.CanvasTexture {
  return texture("fiche-papier", 1024, 1384, (c) => {
    const g = c.createLinearGradient(0, 0, 1024, 1384);
    g.addColorStop(0, "#E6CE86");
    g.addColorStop(0.5, "#EAD596");
    g.addColorStop(1, "#D6BB6C");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1384);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = `rgba(120,80,20,${0.03 + alea(i) * 0.06})`;
      c.beginPath();
      c.arc(alea(i * 3) * 1024, alea(i * 7) * 1384, 20 + alea(i + 2) * 90, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 400; i++) {
      c.fillStyle = `rgba(90,55,10,${0.1 + alea(i) * 0.15})`;
      c.fillRect(alea(i + 5) * 1024, alea(i + 11) * 1384, 2, 2);
    }
    c.strokeStyle = "rgba(100,70,30,0.35)";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 692);
    c.lineTo(1024, 698);
    c.stroke();
    c.beginPath();
    c.moveTo(512, 0);
    c.lineTo(508, 1384);
    c.stroke();
    // lignes réglées légères et filet
    c.strokeStyle = "rgba(80,60,40,0.22)";
    c.lineWidth = 2;
    for (let y = 250; y < 1300; y += 70) {
      c.beginPath();
      c.moveTo(70, y);
      c.lineTo(954, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(90,50,20,0.5)";
    c.lineWidth = 6;
    c.strokeRect(46, 46, 932, 1292);
    c.lineWidth = 2;
    c.strokeRect(62, 62, 900, 1260);
    // bords brûlés
    for (const [x, y, w, h] of [[0, 0, 1024, 26], [0, 1358, 1024, 26], [0, 0, 26, 1384], [998, 0, 26, 1384]]) {
      c.fillStyle = "rgba(110,70,20,0.28)";
      c.fillRect(x, y, w, h);
    }
    // gros « 31 » en filigrane
    c.fillStyle = "rgba(120,80,20,0.1)";
    c.font = `900 520px ${SANS}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("31", 512, 1100);
  });
}
/** Lignes de la fiche (fond transparent) : exactement le texte de la narration, une ligne par membre de phrase (scène 6, mots 13-35). */
export const FICHE_LIGNES: Array<{ texte: string; mot: number }> = [
  { texte: "Réservation du quatorze mars,", mot: 13 },
  { texte: "il y a trente ans.", mot: 17 },
  { texte: "Client : Gabriel Morel,", mot: 22 },
  { texte: "trois kilos deux cents.", mot: 26 },
  { texte: "Durée du séjour : à vie.", mot: 30 },
];
export function texFicheLigne(k: number): THREE.CanvasTexture {
  const d = FICHE_LIGNES[k];
  return texture(`fiche-ligne-${k}`, 1024, 150, (c) => {
    c.clearRect(0, 0, 1024, 150);
    c.fillStyle = "#1E1812";
    c.textAlign = "center";
    c.textBaseline = "middle";
    let px = k === 4 ? 68 : 66;
    c.font = `800 ${px}px ${MONO}`;
    const larg = c.measureText(d.texte).width;
    if (larg > 930) {
      px = Math.floor((px * 930) / larg);
      c.font = `800 ${px}px ${MONO}`;
    }
    c.globalAlpha = 0.28;
    c.fillText(d.texte, 515, 78);
    c.globalAlpha = 0.92;
    c.fillText(d.texte, 512, 75);
    c.globalAlpha = 1;
  });
}
/** Double trait rouge sous « à vie » (tampon à l'encre). */
export function texFicheSoulignement(): THREE.CanvasTexture {
  return texture("fiche-souligne", 1024, 120, (c) => {
    c.clearRect(0, 0, 1024, 120);
    c.strokeStyle = "#A31F24";
    c.lineCap = "round";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(40, 40);
    c.bezierCurveTo(300, 22, 700, 56, 980, 34);
    c.stroke();
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(80, 78);
    c.bezierCurveTo(360, 64, 640, 92, 940, 70);
    c.stroke();
  });
}

// ------------------------------------------------------------------ Lettre (chambre 31)
export const LETTRE = { w: 2.0, h: 2.6 };
export function texLettrePapier(): THREE.CanvasTexture {
  return texture("lettre-papier", 768, 1000, (c) => {
    const g = c.createLinearGradient(0, 0, 768, 1000);
    g.addColorStop(0, "#FBF5E2");
    g.addColorStop(1, "#F0E6C8");
    c.fillStyle = g;
    c.fillRect(0, 0, 768, 1000);
    c.strokeStyle = "rgba(120,90,50,0.22)";
    c.lineWidth = 2;
    for (let y = 250; y < 940; y += 76) {
      c.beginPath();
      c.moveTo(60, y);
      c.lineTo(708, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(140,100,50,0.28)";
    c.beginPath();
    c.moveTo(0, 500);
    c.lineTo(768, 504);
    c.stroke();
    c.strokeStyle = "rgba(160,130,60,0.65)";
    c.lineWidth = 4;
    c.strokeRect(22, 22, 724, 956);
    // fleuron doré en tête
    c.fillStyle = "#C79A3C";
    c.beginPath();
    c.moveTo(384, 70);
    c.lineTo(414, 100);
    c.lineTo(384, 130);
    c.lineTo(354, 100);
    c.closePath();
    c.fill();
    for (const s of [-1, 1]) {
      c.fillRect(384 + s * 60 - 22, 98, 44, 5);
    }
  });
}
export const LETTRE_LIGNES = [["Entre, mon grand."], ["Tu n'as jamais", "été seul ici."], ["Tu es chez toi."]];
export function texLettreLigne(k: number): THREE.CanvasTexture {
  return texture(`lettre-ligne-${k}`, 768, 300, (c) => {
    c.clearRect(0, 0, 768, 300);
    c.fillStyle = "#2B1B0E";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = MANUSCRIT.replace("1px", k === 0 ? "92px" : "88px");
    const t = LETTRE_LIGNES[k];
    t.forEach((s, i) => c.fillText(s, 384, 150 + (i - (t.length - 1) / 2) * 104));
  });
}

// ------------------------------------------------------------------ Ascenseur
/** Cadran d'étage Art déco : arc doré avec S, 0, 1, 2, 3 (l'aiguille est un objet 3D). */
export const CADRAN_ETAGES = ["S", "0", "1", "2", "3"];
export function texCadran(): THREE.CanvasTexture {
  return texture("cadran-etage", 640, 400, (c) => {
    c.fillStyle = "#15100C";
    rr(c, 0, 0, 640, 400, 40);
    c.fill();
    c.strokeStyle = dorure(c, 0, 0, 640, 400);
    c.lineWidth = 16;
    rr(c, 10, 10, 620, 380, 34);
    c.stroke();
    c.strokeStyle = "#7A5A1E";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(320, 340, 250, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
    c.fillStyle = "#F0CE7A";
    c.font = `900 78px ${SANS}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    CADRAN_ETAGES.forEach((l, i) => {
      const a = Math.PI * (1.18 + (i * 0.64) / 4);
      c.fillStyle = l === "3" ? "#C0392B" : "#F0CE7A";
      c.fillText(l, 320 + Math.cos(a) * 205, 340 + Math.sin(a) * 205);
    });
    c.fillStyle = "#D1A244";
    c.beginPath();
    c.arc(320, 340, 24, 0, Math.PI * 2);
    c.fill();
  });
}
/** Angle de l'aiguille (rad, 0 = vers le haut) pour un étage fractionnaire (0 = S … 4 = « 3 »). */
export const angleAiguille = (etage: number) => Math.PI * (1.18 + (etage * 0.64) / 4) + Math.PI / 2;
/** Plaque des boutons : S, 0, 1, 2, 3 (de bas en haut) ; `allume` : bouton lumineux. */
export function texBoutons(allume: string): THREE.CanvasTexture {
  return texture(`boutons-${allume || "aucun"}`, 320, 800, (c) => {
    c.fillStyle = dorure(c, 0, 0, 320, 800);
    rr(c, 0, 0, 320, 800, 36);
    c.fill();
    c.fillStyle = "#2A1A0C";
    rr(c, 24, 24, 272, 752, 24);
    c.fill();
    ["3", "2", "1", "0", "S"].forEach((l, i) => {
      const y = 100 + i * 150;
      const on = l === allume;
      c.fillStyle = on ? "#FFE9A8" : "#6A5528";
      c.beginPath();
      c.arc(160, y, 56, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = on ? "#FFF6D0" : "#B8872F";
      c.lineWidth = 9;
      c.beginPath();
      c.arc(160, y, 60, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = on ? "#7A4A00" : "#E6D6A0";
      c.font = `900 70px ${SANS}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(l, 160, y + 4);
    });
  });
}

// ------------------------------------------------------------------ Fenêtres, enseigne, titre
export function texFenetre(etat: "nuit" | "orage" | "aube"): THREE.CanvasTexture {
  return texture(`fenetre-${etat}`, 512, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 640);
    if (etat === "nuit") {
      g.addColorStop(0, "#080C26");
      g.addColorStop(0.7, "#1A2350");
      g.addColorStop(1, "#2D3260");
    } else if (etat === "orage") {
      g.addColorStop(0, "#1E2630");
      g.addColorStop(0.6, "#33404D");
      g.addColorStop(1, "#46535F");
    } else {
      g.addColorStop(0, "#6F77B0");
      g.addColorStop(0.35, "#E7A0A6");
      g.addColorStop(0.7, "#FFC98A");
      g.addColorStop(1, "#FFE2A8");
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 640);
    if (etat === "nuit") {
      c.fillStyle = "#FFFFFF";
      for (let i = 0; i < 40; i++) c.fillRect(alea(i) * 512, alea(i + 7) * 260, 3, 3);
    }
    if (etat === "orage") {
      c.fillStyle = "rgba(15,20,28,0.55)";
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.ellipse(alea(i) * 512, 70 + alea(i + 3) * 200, 140 + alea(i + 5) * 100, 40 + alea(i + 9) * 30, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.strokeStyle = "rgba(190,210,230,0.5)";
      c.lineWidth = 2;
      for (let i = 0; i < 110; i++) {
        const x = alea(i * 3) * 512;
        const y = alea(i * 5) * 640;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 12, y + 44);
        c.stroke();
      }
    }
    // ligne d'horizon de la ville : immeubles en silhouette
    c.fillStyle = etat === "aube" ? "#3A3550" : etat === "orage" ? "#10151C" : "#0A0E22";
    let x = 0;
    for (let i = 0; x < 512; i++) {
      const w = 30 + alea(i) * 50;
      const h = 90 + alea(i + 4) * 200;
      c.fillRect(x, 640 - h, w, h);
      x += w + 2;
    }
    c.fillStyle = etat === "aube" ? "#FFD27A" : "#FFC96B";
    for (let i = 0; i < (etat === "aube" ? 14 : 55); i++) c.fillRect(alea(i * 3 + 1) * 500, 640 - 20 - alea(i * 5) * 180, 5, 6);
  });
}
export function texEnseigne(): THREE.CanvasTexture {
  return texture("enseigne", 256, 1024, (c) => {
    c.fillStyle = "#1A0C12";
    rr(c, 0, 0, 256, 1024, 22);
    c.fill();
    c.strokeStyle = "#F0CE7A";
    c.lineWidth = 10;
    rr(c, 10, 10, 236, 1004, 18);
    c.stroke();
    c.fillStyle = "#FFD98A";
    c.font = `900 176px ${SANS}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    ["H", "Ô", "T", "E", "L"].forEach((l, i) => c.fillText(l, 128, 118 + i * 195));
  });
}
/** Carte-titre posée devant la caméra pendant les 4 premières secondes : la règle d'emblée. */
export function texTitre(): THREE.CanvasTexture {
  return texture("titre", 1024, 520, (c) => {
    c.clearRect(0, 0, 1024, 520);
    c.fillStyle = "rgba(20,6,12,0.82)";
    rr(c, 6, 6, 1012, 508, 36);
    c.fill();
    c.strokeStyle = dorure(c, 0, 0, 1024, 520);
    c.lineWidth = 14;
    rr(c, 14, 14, 996, 492, 30);
    c.stroke();
    c.strokeStyle = "rgba(240,206,122,0.6)";
    c.lineWidth = 4;
    rr(c, 36, 36, 952, 448, 20);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 168px ${SANS}`;
    c.fillStyle = "#5A3A10";
    c.fillText("CHAMBRE 31", 520, 188);
    c.fillStyle = "#FFE7A0";
    c.fillText("CHAMBRE 31", 512, 178);
    c.fillStyle = "#D1A244";
    c.beginPath();
    c.moveTo(512, 290);
    c.lineTo(530, 308);
    c.lineTo(512, 326);
    c.lineTo(494, 308);
    c.closePath();
    c.fill();
    c.fillRect(120, 305, 340, 6);
    c.fillRect(564, 305, 340, 6);
    c.font = `900 96px ${SANS}`;
    c.fillStyle = "#FFFFFF";
    c.fillText("RÉSERVÉE · 30 ANS", 512, 408);
  });
}
/** Note de musique (croche) dorée. */
export function texNote(): THREE.CanvasTexture {
  return texture("note", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.fillStyle = "#FFE7A0";
    c.beginPath();
    c.ellipse(46, 98, 22, 16, -0.4, 0, Math.PI * 2);
    c.fill();
    c.fillRect(60, 22, 8, 78);
    c.beginPath();
    c.moveTo(68, 22);
    c.bezierCurveTo(96, 34, 100, 58, 90, 80);
    c.bezierCurveTo(96, 54, 84, 46, 68, 42);
    c.closePath();
    c.fill();
  });
}
/** Ombre portée dans la chambre pendant l'orage : silhouette en blocs d'une personne penchée, tablier. */
export function texOmbre(): THREE.CanvasTexture {
  return texture("ombre-tablier", 256, 512, (c) => {
    c.clearRect(0, 0, 256, 512);
    c.fillStyle = "rgba(6,4,10,0.92)";
    c.fillRect(80, 30, 100, 100); // tête
    c.fillRect(66, 140, 128, 200); // buste
    c.fillRect(54, 150, 24, 150); // bras
    c.fillRect(182, 150, 24, 150);
    c.fillRect(74, 340, 112, 170); // tablier / jupe
    c.clearRect(98, 168, 64, 4);
  });
}
