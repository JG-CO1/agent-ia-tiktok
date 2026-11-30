/**
 * « Prénom vivant » — textures dessinées au canevas (aucune image externe) : compteur de dollars (HUD), « +1 $ » flottants, bulles « LÉO ! »,
 * billets verts (confettis et liasses), enseignes de commerces, badge « LÉO » épinglé sur la veste. Police Inter, grande taille, fort contraste.
 */
import * as THREE from "three";

const POLICE = `"Inter", "Inter Display", Arial, sans-serif`;
const memo = new Map<string, THREE.CanvasTexture>();

function creer(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return [cv, cv.getContext("2d")!];
}
function fabrique(cv: HTMLCanvasElement): THREE.CanvasTexture {
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 4;
  tx.needsUpdate = true;
  return tx;
}
function texture(cle: string, w: number, h: number, dessin: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = memo.get(cle);
  if (!t) {
    const [cv, c] = creer(w, h);
    dessin(c);
    t = fabrique(cv);
    memo.set(cle, t);
  }
  return t;
}
function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, remplir = true) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
  if (remplir) c.fill();
}
function centre(c: CanvasRenderingContext2D, texte: string, x: number, y: number, maxW: number, fs: number, poids = 900, espace = 0) {
  let f = fs;
  c.font = `${poids} ${f}px ${POLICE}`;
  while (c.measureText(texte).width + espace * texte.length > maxW && f > 10) {
    f -= 2;
    c.font = `${poids} ${f}px ${POLICE}`;
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (espace) (c as unknown as { letterSpacing: string }).letterSpacing = `${espace}px`;
  c.fillText(texte, x, y);
  if (espace) (c as unknown as { letterSpacing: string }).letterSpacing = "0px";
}
function contour(c: CanvasRenderingContext2D, texte: string, x: number, y: number, maxW: number, fs: number, fond: string, trait: string, ep: number, poids = 900) {
  let f = fs;
  c.font = `${poids} ${f}px ${POLICE}`;
  while (c.measureText(texte).width > maxW && f > 10) {
    f -= 2;
    c.font = `${poids} ${f}px ${POLICE}`;
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.lineWidth = ep;
  c.strokeStyle = trait;
  c.strokeText(texte, x, y);
  c.fillStyle = fond;
  c.fillText(texte, x, y);
}

// ------------------------------------------------------------------ Compteur de dollars (HUD)
let HUD: { c: CanvasRenderingContext2D; tx: THREE.CanvasTexture } | null = null;
let dernierHud = "";
/** « 1 284 906 $ » (espaces entre milliers). */
export function formatDollars(v: number): string {
  const n = Math.max(0, Math.floor(v));
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} $`;
}
/** Une seule texture redessinée quand le texte change. `rouge` = solde à zéro. */
export function texCompteur(texte: string, rouge = false): THREE.CanvasTexture {
  if (!HUD) {
    const [cv, ctx] = creer(1024, 200);
    HUD = { c: ctx, tx: fabrique(cv) };
  }
  const cle = `${texte}|${rouge ? 1 : 0}`;
  if (cle === dernierHud) return HUD.tx;
  dernierHud = cle;
  const c = HUD.c;
  c.clearRect(0, 0, 1024, 200);
  c.fillStyle = rouge ? "#2A0C10" : "#0E2A22";
  rr(c, 0, 0, 1024, 200, 34);
  c.lineWidth = 8;
  c.strokeStyle = rouge ? "#FF5148" : "#FFC43A";
  rr(c, 6, 6, 1012, 188, 30, false);
  c.stroke();
  c.fillStyle = rouge ? "#FF8F86" : "#8FE9BC";
  centre(c, "SOLDE DE LÉO", 512, 30, 900, 28, 800, 8);
  c.fillStyle = rouge ? "#FF5148" : "#8FE9BC";
  c.fillRect(30, 50, 964, 4);
  c.fillStyle = rouge ? "#FF5148" : "#FFD54A";
  centre(c, texte, 512, 126, 950, 128, 900, 2);
  HUD.tx.needsUpdate = true;
  return HUD.tx;
}

/** « +1 $ » : texte doré, gros contour sombre (sprite). */
export function texPlus(texte: string): THREE.CanvasTexture {
  return texture(`plus-${texte}`, 512, 256, (c) => contour(c, texte, 256, 128, 480, 170, "#FFD54A", "#2A1700", 30));
}
/** Bulle de parole blanche à queue : « LÉO ! ». */
export function texBulle(texte: string, ton = "#FFFFFF", encre = "#15151C"): THREE.CanvasTexture {
  return texture(`bulle-${texte}-${ton}`, 512, 256, (c) => {
    c.fillStyle = "#15151C";
    rr(c, 6, 14, 500, 170, 44);
    c.beginPath();
    c.moveTo(170, 176);
    c.lineTo(226, 176);
    c.lineTo(190, 246);
    c.closePath();
    c.fill();
    c.fillStyle = ton;
    rr(c, 18, 26, 476, 146, 34);
    c.beginPath();
    c.moveTo(182, 160);
    c.lineTo(222, 160);
    c.lineTo(194, 222);
    c.closePath();
    c.fill();
    c.fillStyle = encre;
    centre(c, texte, 256, 100, 430, 108, 900);
  });
}
/** Billet vert (confettis, liasses) : bordure crème, médaillon, « $ » et « 100 ». */
export function texBillet(): THREE.CanvasTexture {
  return texture("billet-vert", 512, 256, (c) => {
    c.fillStyle = "#1E6B3A";
    rr(c, 0, 0, 512, 256, 18);
    c.fillStyle = "#6FCB7A";
    rr(c, 10, 10, 492, 236, 12);
    c.strokeStyle = "#E9F6D6";
    c.lineWidth = 6;
    rr(c, 26, 26, 460, 204, 8, false);
    c.stroke();
    c.beginPath();
    c.arc(256, 128, 78, 0, Math.PI * 2);
    c.fillStyle = "#A6E6A8";
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = "#1E6B3A";
    c.stroke();
    c.fillStyle = "#14502A";
    centre(c, "$", 256, 134, 120, 130, 900);
    c.font = `800 44px ${POLICE}`;
    c.textAlign = "left";
    c.fillText("100", 44, 66);
    c.textAlign = "right";
    c.fillText("100", 468, 200);
  });
}
/** Enseigne de commerce. */
export function texEnseigne(texte: string, fond: string, encre: string, w = 1024, h = 192): THREE.CanvasTexture {
  return texture(`enseigne-${texte}-${fond}-${encre}`, w, h, (c) => {
    c.fillStyle = "#FFF3D3";
    rr(c, 0, 0, w, h, h * 0.14);
    c.fillStyle = fond;
    rr(c, h * 0.07, h * 0.07, w - h * 0.14, h - h * 0.14, h * 0.1);
    c.fillStyle = encre;
    centre(c, texte, w / 2, h * 0.54, w * 0.88, h * 0.62, 900, 4);
  });
}
/** Badge « LÉO » épinglé sur la veste du narrateur (disparaît quand il perd son prénom). */
export function texBadge(): THREE.CanvasTexture {
  return texture("badge-leo", 256, 128, (c) => {
    c.fillStyle = "#D99A00";
    rr(c, 0, 0, 256, 128, 18);
    c.fillStyle = "#FFFFFF";
    rr(c, 8, 8, 240, 112, 12);
    c.fillStyle = "#17171C";
    centre(c, "LÉO", 128, 66, 210, 92, 900, 2);
  });
}
