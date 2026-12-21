/**
 * Textures dessinées au canevas (aucune image externe) — vidéo Ronaldo, agent C (copie adaptée du lieu Messi « epreuves »).
 * Écran géant : deux plaques de couleur unie (AUCUN nom d'équipe, aucun drapeau), le score « a – b », un libellé facultatif (« 120' », « 80' »…),
 * ou la grille des tirs au but (pastilles vertes = réussi, rouges = manqué, grises = à venir). Légendes d'incrustation (dates, lieux, libellés de la régie).
 * Les textures dynamiques ne sont redessinées que si leur état change.
 */
import * as THREE from "three";
import { POLICE, texture } from "./outils";

type C2 = CanvasRenderingContext2D;

function texte(c: C2, t: string, x: number, y: number, taille: number, couleur: string, align: CanvasTextAlign = "center", poids = 900) {
  c.font = `${poids} ${taille}px ${POLICE}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = couleur;
  c.fillText(t, x, y);
}

// ------------------------------------------------------------------ écran géant
export type EtatEcran = {
  /** couleurs des deux camps (plaques unies) */
  ca: string;
  cb: string;
  /** score (« 0 », « 1 »…) ; absent = écran de veille (motif) */
  a?: string;
  b?: string;
  /** libellé sous le score (« 120' », « 80' », « HUITIÈME DE FINALE »…) */
  sous?: string;
  /** tirs au but : une lettre par tir (v = réussi, r = manqué, . = à venir) */
  tabA?: string;
  tabB?: string;
  /** surbrillance du score (0..1) */
  flash?: number;
  /** luminosité générale (0..1) */
  k?: number;
};
export const EW = 1024;
export const EH = 444;

export function dessinerEcran(c: C2, w: number, h: number, e: EtatEcran) {
  c.clearRect(0, 0, w, h);
  c.fillStyle = "#06080D";
  c.fillRect(0, 0, w, h);
  // trame de LED
  c.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < h; i += 6) c.fillRect(0, i, w, 2);
  const plaque = (x0: number, coul: string) => {
    c.fillStyle = coul;
    c.fillRect(x0, 34, 150, 92);
    c.fillStyle = "rgba(255,255,255,0.18)";
    c.fillRect(x0, 34, 150, 10);
  };
  if (e.a === undefined && !e.tabA) {
    // veille : bandes de couleur douces
    plaque(70, e.ca);
    plaque(w - 220, e.cb);
    c.fillStyle = "rgba(255,255,255,0.08)";
    c.fillRect(260, 70, w - 520, 20);
    return;
  }
  if (e.tabA !== undefined && e.tabB !== undefined) {
    // tirs au but : deux rangées de cinq pastilles
    const n = Math.max(5, e.tabA.length, e.tabB.length);
    const sp = n <= 5 ? 120 : 112;
    const r0 = n <= 5 ? 40 : 36;
    const x0 = n <= 5 ? 270 : 252;
    const rangee = (y: number, coul: string, tab: string) => {
      c.fillStyle = coul;
      c.fillRect(60, y - 46, 130, 92);
      for (let i = 0; i < n; i++) {
        const ch = tab[i] ?? ".";
        const cx = x0 + i * sp;
        c.beginPath();
        c.arc(cx, y, r0, 0, Math.PI * 2);
        c.fillStyle = ch === "v" ? "#3BD16F" : ch === "r" ? "#E8423A" : "rgba(255,255,255,0.14)";
        c.fill();
        if (ch === "r") {
          c.strokeStyle = "#FFFFFF";
          c.lineWidth = 9;
          c.beginPath();
          c.moveTo(cx - 16, y - 16);
          c.lineTo(cx + 16, y + 16);
          c.moveTo(cx + 16, y - 16);
          c.lineTo(cx - 16, y + 16);
          c.stroke();
        }
      }
    };
    rangee(110, e.ca, e.tabA);
    rangee(230, e.cb, e.tabB);
    if (e.a !== undefined && e.b !== undefined) {
      if ((e.flash ?? 0) > 0.01) {
        c.fillStyle = `rgba(255,236,170,${0.3 * (e.flash ?? 0)})`;
        c.fillRect(300, 300, w - 600, 130);
      }
      texte(c, `${e.a} – ${e.b}`, w / 2, 366, 118, (e.flash ?? 0) > 0.3 ? "#FFF6D0" : "#FFFFFF");
    }
    return;
  }
  // score
  plaque(60, e.ca);
  plaque(w - 210, e.cb);
  if ((e.flash ?? 0) > 0.01) {
    c.fillStyle = `rgba(255,236,170,${0.32 * (e.flash ?? 0)})`;
    c.fillRect(230, 40, w - 460, 250);
  }
  texte(c, `${e.a} – ${e.b}`, w / 2, 168, 230, (e.flash ?? 0) > 0.3 ? "#FFF6D0" : "#FFFFFF");
  if (e.sous) {
    const t = Math.min(92, (w * 0.86) / (e.sous.length * 0.62));
    texte(c, e.sous, w / 2, 360, t, "#FFD27A", "center", 800);
  }
}

const dyn = new Map<string, { tex: THREE.CanvasTexture; cle: string }>();
/** Texture dynamique : redessinée seulement quand `e` change. */
export function texDynamique<E>(id: string, w: number, h: number, e: E, dessin: (c: C2, w: number, h: number, e: E) => void): THREE.CanvasTexture {
  let d = dyn.get(id);
  if (!d) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    d = { tex, cle: "" };
    dyn.set(id, d);
  }
  const cle = JSON.stringify(e);
  if (cle !== d.cle) {
    dessin((d.tex.image as HTMLCanvasElement).getContext("2d")!, w, h, e);
    d.tex.needsUpdate = true;
    d.cle = cle;
  }
  return d.tex;
}

// ------------------------------------------------------------------ légendes d'incrustation
/** Légende blanche détourée (grand texte) + ligne secondaire dorée facultative. Rapport largeur / hauteur = 1400 / (330 ou 240). */
export type EtatLegende = { t: string; sous?: string; accent?: string };
export function dessinerLegende(c: C2, w: number, h: number, e: EtatLegende) {
  const sous = e.sous ?? "";
  c.clearRect(0, 0, w, h);
  c.textAlign = "center";
  c.textBaseline = "middle";
  const taille = Math.min(sous ? 160 : 180, (1300 / Math.max(1, e.t.length)) * 1.6);
  c.font = `900 ${taille}px ${POLICE}`;
  c.lineJoin = "round";
  c.strokeStyle = "rgba(8,10,18,0.85)";
  c.lineWidth = 26;
  c.strokeText(e.t, 700, sous ? 112 : h / 2);
  c.fillStyle = "#FFFFFF";
  c.fillText(e.t, 700, sous ? 112 : h / 2);
  if (sous) {
    const ts = Math.min(76, (1300 / Math.max(1, sous.length)) * 1.7);
    c.font = `800 ${ts}px ${POLICE}`;
    c.strokeStyle = "rgba(8,10,18,0.82)";
    c.lineWidth = 16;
    c.strokeText(sous, 700, 262);
    c.fillStyle = e.accent ?? "#FFD27A";
    c.fillText(sous, 700, 262);
  }
}
export function texLegende(t: string, sous = "", accent = "#FFD27A"): THREE.CanvasTexture {
  return texture(`rm-legende|${t}|${sous}|${accent}`, 1400, sous ? 330 : 240, (c) => dessinerLegende(c, 1400, sous ? 330 : 240, { t, sous, accent }));
}
/** Légende dont le texte change (compteurs) : un seul canevas par identifiant, redessiné quand le texte change. */
export const texLegendeDyn = (id: string, e: EtatLegende) => texDynamique(`rm-dyn-${id}`, 1400, e.sous ? 330 : 240, e, dessinerLegende);
export const rapportLegende = (sous: boolean) => 1400 / (sous ? 330 : 240);

