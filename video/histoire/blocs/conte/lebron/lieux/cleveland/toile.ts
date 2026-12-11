/**
 * Lieu « cleveland » (vidéo LeBron) — textures dessinées au canevas (police Inter Display / Inter, grosses, contrastées) :
 * cartons de date et de lieu (« 29 OCTOBRE 2003 », « 2014 — CLEVELAND »…), statistiques (« 25 PTS », « 48 PTS »), série « 0 – 4 » en pastilles,
 * plaques d'année des socles (« 2009 », « 2010 »), écrans du tableau d'affichage octogonal.
 * Uniquement des dates, lieux, scores et libellés factuels tirés du récit et de la régie : aucun nom d'équipe, aucun logo, aucune marque.
 */
import * as THREE from "three";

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
const POLICE = `"Inter Display", "Inter", "Arial Black", Arial, sans-serif`;
type C2 = CanvasRenderingContext2D;
export const OR = "#F2C450";
export const BORDEAUX = "#7A2235";

function rr(c: C2, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
/** Texte centré avec contour sombre et ombre douce (lisible sur la neige comme sur la nuit). */
function texte(c: C2, s: string, x: number, y: number, taille: number, couleur: string, poids = 900, espace = 0.04) {
  c.font = `${poids} ${taille}px ${POLICE}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  try {
    (c as unknown as { letterSpacing: string }).letterSpacing = `${Math.round(taille * espace)}px`;
  } catch {
    /* ancien canevas */
  }
  c.shadowColor = "rgba(0,0,0,0.75)";
  c.shadowBlur = taille * 0.18;
  c.shadowOffsetY = taille * 0.04;
  c.lineJoin = "round";
  c.lineWidth = taille * 0.09;
  c.strokeStyle = "rgba(10,10,18,0.85)";
  c.strokeText(s, x, y);
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.fillStyle = couleur;
  c.fillText(s, x, y);
}
/** Bandeau sombre dégradé derrière un texte. */
function bandeau(c: C2, w: number, h: number, y0: number, y1: number, a = 0.5) {
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, "rgba(8,10,20,0)");
  g.addColorStop(0.18, `rgba(8,10,20,${a})`);
  g.addColorStop(0.82, `rgba(8,10,20,${a})`);
  g.addColorStop(1, "rgba(8,10,20,0)");
  c.fillStyle = g;
  c.fillRect(0, y0, w, y1 - y0);
}

/**
 * Carton (titre principal + sous-titre optionnel), fond transparent. Rapport largeur/hauteur à l'écran = `ratio` (canevas 2048 × 2048/ratio).
 * Ex. : carte("29 OCTOBRE 2003") ; carte("2014 — CLEVELAND") ; carte("52 ANS", "", 3).
 */
export function texCarte(titre: string, sous = "", ratio = 5.2): THREE.CanvasTexture {
  const W = 2048;
  const H = Math.round(W / ratio);
  return texture(`carte-${titre}-${sous}-${ratio}`, W, H, (c) => {
    const tMax = sous ? H * 0.52 : H * 0.68;
    c.font = `900 ${tMax}px ${POLICE}`;
    const larg = c.measureText(titre).width * 1.06;
    const taille = Math.min(tMax, (tMax * W * 0.86) / Math.max(1, larg));
    const yT = sous ? H * 0.4 : H * 0.5;
    bandeau(c, W, H, H * 0.06, H * 0.94, 0.42);
    texte(c, titre, W / 2, yT, taille, "#FFFFFF");
    const lw = Math.min(W * 0.7, larg * (taille / tMax) * 0.6);
    c.fillStyle = OR;
    c.fillRect(W / 2 - lw / 2, yT + taille * 0.52, lw, Math.max(6, taille * 0.06));
    if (sous) texte(c, sous, W / 2, H * 0.82, H * 0.17, OR, 800, 0.12);
  });
}

/** Statistique « 25 PTS » : grand nombre doré, unité blanche. */
export function texStat(nombre: string, unite: string): THREE.CanvasTexture {
  return texture(`stat-${nombre}-${unite}`, 1024, 512, (c) => {
    bandeau(c, 1024, 512, 40, 472, 0.4);
    texte(c, nombre, 430, 262, 330, OR, 900, 0.0);
    texte(c, unite, 790, 300, 150, "#FFFFFF", 900, 0.06);
  });
}

/** Série en pastilles : `a` victoires de Cleveland (bordeaux), `b` victoires adverses (gris acier), « a – b ». */
export function texSerie(a: number, b: number, couleurB = "#3A3F4A"): THREE.CanvasTexture {
  return texture(`serie-${a}-${b}-${couleurB}`, 1024, 384, (c) => {
    bandeau(c, 1024, 384, 20, 364, 0.45);
    const pa = (x: number, n: number, col: string) => {
      c.fillStyle = "rgba(0,0,0,0.45)";
      c.beginPath();
      c.arc(x, 200, 150, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, 192, 142, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = OR;
      c.lineWidth = 10;
      c.beginPath();
      c.arc(x, 192, 126, 0, Math.PI * 2);
      c.stroke();
      texte(c, String(n), x, 198, 200, "#FFFFFF", 900, 0);
    };
    pa(250, a, BORDEAUX);
    pa(774, b, couleurB);
    texte(c, "–", 512, 192, 170, "#FFFFFF", 800, 0);
  });
}

/** Plaque d'année des socles de trophées. */
export function texPlaqueAn(an: string): THREE.CanvasTexture {
  return texture(`plaque-${an}`, 512, 256, (c) => {
    c.fillStyle = "#121722";
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = OR;
    c.lineWidth = 12;
    rr(c, 10, 10, 492, 236, 18);
    c.stroke();
    c.font = `900 150px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#FFE2A0";
    c.shadowColor = "rgba(255,190,70,0.9)";
    c.shadowBlur = 22;
    c.fillText(an, 256, 136);
    c.shadowBlur = 0;
    c.fillText(an, 256, 136);
  });
}

export type SpecEcran = { k: "vide" } | { k: "nombre"; main: string; sub?: string } | { k: "serie"; a: number; b: number; col: string } | { k: "an"; main: string };
export const cleEcran = (s: SpecEcran) => JSON.stringify(s);

/** Écran du tableau octogonal (fond bleu nuit, chiffres or, liseré bordeaux). 512 × 512. */
export function texEcran(s: SpecEcran): THREE.CanvasTexture {
  return texture(`ecran-${cleEcran(s)}`, 512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#141A2C");
    g.addColorStop(1, "#0A0D18");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = BORDEAUX;
    c.lineWidth = 18;
    c.strokeRect(9, 9, 494, 494);
    c.fillStyle = "rgba(242,196,80,0.05)";
    for (let y = 30; y < 490; y += 10) for (let x = 30; x < 490; x += 10) c.fillRect(x, y, 5, 5);
    const lum = (t: string, y: number, sz: number, col: string) => {
      c.font = `900 ${sz}px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.shadowColor = "rgba(255,190,60,0.85)";
      c.shadowBlur = sz * 0.15;
      c.fillStyle = col;
      c.fillText(t, 256, y);
      c.shadowBlur = 0;
      c.fillText(t, 256, y);
    };
    if (s.k === "nombre") {
      lum(s.main, s.sub ? 220 : 256, s.main.length > 3 ? 150 : 230, OR);
      if (s.sub) lum(s.sub, 400, 90, "#F4EFE6");
    } else if (s.k === "an") lum(s.main, 256, 150, OR);
    else if (s.k === "serie") {
      lum(`${s.a} – ${s.b}`, 256, 160, "#F4EFE6");
    } else {
      // écran de veille : bandes bordeaux et or (aucun motif, aucun texte)
      c.fillStyle = "rgba(122,34,53,0.55)";
      c.fillRect(40, 200, 432, 40);
      c.fillStyle = "rgba(242,196,80,0.45)";
      c.fillRect(40, 270, 432, 14);
    }
    const r = c.createLinearGradient(0, 0, 0, 512);
    r.addColorStop(0, "rgba(255,255,255,0.08)");
    r.addColorStop(0.5, "rgba(255,255,255,0)");
    c.fillStyle = r;
    c.fillRect(0, 0, 512, 512);
  });
}
