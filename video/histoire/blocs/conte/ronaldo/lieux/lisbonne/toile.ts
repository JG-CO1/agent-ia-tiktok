/**
 * Lieu « lisbonne » (vidéo Ronaldo) — textures dessinées au canevas : cartons de dates, de lieux et de chiffres (collés à l'écran), faces de l'écran
 * géant du stade vert générique (« 0 – 0 »). Aucun nom, aucun logo, aucune marque : uniquement les dates, scores et libellés factuels de la régie.
 */
import * as THREE from "three";
import { texture } from "./outils";

const POLICE = `"Inter Display", "Inter", "Arial Black", Arial, sans-serif`;
type C2 = CanvasRenderingContext2D;

export type Ligne = { t: string; taille: number; couleur?: string; poids?: number; halo?: string };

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

/** Écrit une ligne centrée, réduite si elle dépasse `maxW`, avec ombre portée sombre (lisible sur fond clair) et halo coloré éventuel. */
function ecrire(c: C2, l: Ligne, x: number, y: number, maxW: number) {
  let taille = l.taille;
  const poids = l.poids ?? 900;
  c.font = `${poids} ${taille}px ${POLICE}`;
  const w = c.measureText(l.t).width;
  if (w > maxW) {
    taille *= maxW / w;
    c.font = `${poids} ${taille}px ${POLICE}`;
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  // ombre sombre douce
  c.shadowColor = "rgba(0,0,0,0.9)";
  c.shadowBlur = taille * 0.16;
  c.shadowOffsetY = taille * 0.04;
  c.fillStyle = "rgba(0,0,0,0.55)";
  c.fillText(l.t, x, y);
  c.shadowOffsetY = 0;
  if (l.halo) {
    c.shadowColor = l.halo;
    c.shadowBlur = taille * 0.24;
  } else c.shadowBlur = 0;
  c.fillStyle = l.couleur ?? "#FFFFFF";
  c.fillText(l.t, x, y);
  c.shadowBlur = 0;
  c.fillText(l.t, x, y);
}

/**
 * Carton transparent de plusieurs lignes (dates, chiffres, libellés) : `w` × `h` pixels, lignes réparties verticalement.
 * Rapport d'aspect à reporter dans <Carton aspect={w / h} />.
 */
export function texCarton(lignes: Ligne[], w = 1024, h = 320): THREE.CanvasTexture {
  const cle = `carton-${w}x${h}-${lignes.map((l) => `${l.t}|${l.taille}|${l.couleur}|${l.poids}|${l.halo}`).join("§")}`;
  return texture(cle, w, h, (c) => {
    c.clearRect(0, 0, w, h);
    const tot = lignes.reduce((s, l) => s + l.taille * 1.08, 0);
    let y = (h - tot) / 2;
    for (const l of lignes) {
      const hl = l.taille * 1.08;
      ecrire(c, l, w / 2, y + hl / 2, w * 0.94);
      y += hl;
    }
  });
}

/** Styles de cartons. */
export const OR = "#FFD46A";
export const HALO_OR = "rgba(255,170,40,0.85)";
export const BLANC = "#FFFFFF";
export const CIEL = "#9FD6FF";
export const HALO_CIEL = "rgba(120,200,255,0.8)";

/** Carton d'une date ou d'un lieu (une ligne blanche, sous-ligne dorée facultative). */
export const texDate = (titre: string, sous?: string, couleurSous = OR) =>
  texCarton(sous ? [{ t: titre, taille: 150 }, { t: sous, taille: 92, couleur: couleurSous, halo: couleurSous === OR ? HALO_OR : HALO_CIEL }] : [{ t: titre, taille: 170 }], 1400, sous ? 380 : 260);
/** Carton d'un grand chiffre doré, libellé blanc dessous facultatif. */
export const texNombre = (n: string, libelle?: string, couleur = OR) =>
  texCarton(libelle ? [{ t: n, taille: 250, couleur, halo: couleur === OR ? HALO_OR : HALO_CIEL }, { t: libelle, taille: 96 }] : [{ t: n, taille: 300, couleur, halo: couleur === OR ? HALO_OR : HALO_CIEL }], 1200, libelle ? 420 : 360);

// ------------------------------------------------------------------ Écran géant du stade
/** Face de l'écran géant : fond sombre à diodes, texte blanc/ambre. 1024 × 416. Cadre vert et blanc génériques. */
export function texEcran(main: string, sub?: string): THREE.CanvasTexture {
  return texture(`ecran-${main}-${sub ?? ""}`, 1024, 416, (c) => {
    c.fillStyle = "#07080E";
    c.fillRect(0, 0, 1024, 416);
    c.fillStyle = "rgba(120,255,170,0.05)";
    for (let y = 26; y < 400; y += 10) for (let x = 26; x < 1000; x += 10) c.fillRect(x, y, 5, 5);
    c.strokeStyle = "#1F8A4C";
    c.lineWidth = 12;
    rr(c, 8, 8, 1008, 400, 20);
    c.stroke();
    c.strokeStyle = "#E8E2C8";
    c.lineWidth = 6;
    rr(c, 22, 22, 980, 372, 14);
    c.stroke();
    if (main) {
      const taille = sub ? 190 : main.length > 7 ? 170 : 250;
      c.font = `900 ${taille}px ${POLICE}`;
      const w = c.measureText(main).width;
      const t2 = w > 920 ? (taille * 920) / w : taille;
      c.font = `900 ${t2}px ${POLICE}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.shadowColor = "rgba(255,200,90,0.9)";
      c.shadowBlur = t2 * 0.2;
      c.fillStyle = "#FFE6A8";
      c.fillText(main, 512, sub ? 160 : 212);
      c.shadowBlur = 0;
      c.fillText(main, 512, sub ? 160 : 212);
      if (sub) {
        c.font = `800 92px ${POLICE}`;
        c.fillStyle = "#FFFFFF";
        c.fillText(sub, 512, 322);
      }
    }
  });
}

/** Petite plaque d'année (sous un trophée ou une sphère). 512 × 192. */
export function texPlaque(texte: string, allume = true): THREE.CanvasTexture {
  return texture(`plaque-${texte}-${allume ? 1 : 0}`, 512, 192, (c) => {
    c.fillStyle = allume ? "#151018" : "#121318";
    rr(c, 4, 4, 504, 184, 26);
    c.fill();
    c.strokeStyle = allume ? "#E8B93A" : "#3A3B44";
    c.lineWidth = 10;
    rr(c, 8, 8, 496, 176, 22);
    c.stroke();
    c.font = `900 120px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (allume) {
      c.shadowColor = "rgba(255,180,60,0.9)";
      c.shadowBlur = 22;
    }
    c.fillStyle = allume ? "#FFE2A0" : "#4A4B55";
    c.fillText(texte, 256, 100);
    c.shadowBlur = 0;
    c.fillText(texte, 256, 100);
  });
}

/** Un caractère de compteur (chiffre doré à halo, cellule 256 × 384) : les compteurs qui défilent sont composés caractère par caractère. */
export function texChiffre(ch: string, couleur = OR, halo = HALO_OR): THREE.CanvasTexture {
  return texture(`chiffre-${ch}-${couleur}`, 256, 384, (c) => {
    c.clearRect(0, 0, 256, 384);
    c.font = `900 330px ${POLICE}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = "rgba(0,0,0,0.9)";
    c.shadowBlur = 40;
    c.shadowOffsetY = 12;
    c.fillStyle = "rgba(0,0,0,0.55)";
    c.fillText(ch, 128, 200);
    c.shadowOffsetY = 0;
    c.shadowColor = halo;
    c.shadowBlur = 60;
    c.fillStyle = couleur;
    c.fillText(ch, 128, 200);
    c.shadowBlur = 0;
    c.fillText(ch, 128, 200);
  });
}
