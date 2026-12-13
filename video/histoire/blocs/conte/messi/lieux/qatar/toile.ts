/**
 * Textures dessinées au canevas (aucune image externe) — vidéo Messi, agent D.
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
    const rangee = (y: number, coul: string, tab: string) => {
      c.fillStyle = coul;
      c.fillRect(60, y - 46, 130, 92);
      for (let i = 0; i < 5; i++) {
        const ch = tab[i] ?? ".";
        c.beginPath();
        c.arc(270 + i * 120, y, 40, 0, Math.PI * 2);
        c.fillStyle = ch === "v" ? "#3BD16F" : ch === "r" ? "#E8423A" : "rgba(255,255,255,0.14)";
        c.fill();
        if (ch === "r") {
          c.strokeStyle = "#FFFFFF";
          c.lineWidth = 9;
          c.beginPath();
          c.moveTo(270 + i * 120 - 17, y - 17);
          c.lineTo(270 + i * 120 + 17, y + 17);
          c.moveTo(270 + i * 120 + 17, y - 17);
          c.lineTo(270 + i * 120 - 17, y + 17);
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

// ------------------------------------------------------------------ bandeau de score fixé à la caméra (coin supérieur gauche)
export const BW = 800;
export const BH = 300;
/** Bandeau sobre : deux plaques unies (AUCUN nom d'équipe), le score, puis le libellé (« 80' », « PROLONGATION ») ou les pastilles des tirs au but. */
export function dessinerBandeau(c: C2, w: number, h: number, e: EtatEcran) {
  c.clearRect(0, 0, w, h);
  const r = 34;
  c.fillStyle = "rgba(8,9,14,0.84)";
  c.beginPath();
  c.moveTo(r, 0);
  c.arcTo(w, 0, w, h, r);
  c.arcTo(w, h, 0, h, r);
  c.arcTo(0, h, 0, 0, r);
  c.arcTo(0, 0, w, 0, r);
  c.closePath();
  c.fill();
  c.fillStyle = "#F2C14A";
  c.fillRect(r, 0, w - 2 * r, 6);
  const tab = e.tabA !== undefined && e.tabB !== undefined;
  const yS = tab ? 92 : 112;
  const fl = e.flash ?? 0;
  if (fl > 0.01) {
    c.fillStyle = `rgba(255,224,140,${0.28 * fl})`;
    c.fillRect(190, yS - 70, w - 380, 140);
  }
  c.fillStyle = e.ca;
  c.fillRect(48, yS - 36, 110, 72);
  c.fillStyle = e.cb;
  c.fillRect(w - 158, yS - 36, 110, 72);
  texte(c, `${e.a ?? "0"} – ${e.b ?? "0"}`, w / 2, yS + 4, 124, fl > 0.3 ? "#FFF6D0" : "#FFFFFF");
  if (tab) {
    const rangee = (y: number, coul: string, t: string) => {
      c.fillStyle = coul;
      c.fillRect(48, y - 22, 110, 44);
      for (let i = 0; i < 5; i++) {
        const ch = t[i] ?? ".";
        const x = 250 + i * 96;
        c.beginPath();
        c.arc(x, y, 24, 0, Math.PI * 2);
        c.fillStyle = ch === "v" ? "#3BD16F" : ch === "r" ? "#E8423A" : "rgba(255,255,255,0.16)";
        c.fill();
        if (ch === "r") {
          c.strokeStyle = "#FFFFFF";
          c.lineWidth = 6;
          c.beginPath();
          c.moveTo(x - 10, y - 10);
          c.lineTo(x + 10, y + 10);
          c.moveTo(x + 10, y - 10);
          c.lineTo(x - 10, y + 10);
          c.stroke();
        }
      }
    };
    rangee(186, e.ca, e.tabA ?? "");
    rangee(250, e.cb, e.tabB ?? "");
  } else if (e.sous) {
    const t = Math.min(76, (w * 0.86) / (e.sous.length * 0.62));
    texte(c, e.sous, w / 2, 232, t, "#FFD27A", "center", 800);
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
export function texLegende(t: string, sous = "", accent = "#FFD27A"): THREE.CanvasTexture {
  const h = sous ? 330 : 240;
  return texture(`messi-dq-legende|${t}|${sous}|${accent}`, 1400, h, (c) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    const taille = Math.min(sous ? 160 : 180, (1300 / Math.max(1, t.length)) * 1.6);
    c.font = `900 ${taille}px ${POLICE}`;
    c.lineJoin = "round";
    c.strokeStyle = "rgba(8,10,18,0.85)";
    c.lineWidth = 26;
    c.strokeText(t, 700, sous ? 112 : h / 2);
    c.fillStyle = "#FFFFFF";
    c.fillText(t, 700, sous ? 112 : h / 2);
    if (sous) {
      const ts = Math.min(76, (1300 / Math.max(1, sous.length)) * 1.7);
      c.font = `800 ${ts}px ${POLICE}`;
      c.strokeStyle = "rgba(8,10,18,0.82)";
      c.lineWidth = 16;
      c.strokeText(sous, 700, 262);
      c.fillStyle = accent;
      c.fillText(sous, 700, 262);
    }
  });
}
export const rapportLegende = (sous: boolean) => 1400 / (sous ? 330 : 240);

/** « Gros titre » de journal ILLISIBLE : bandeau sombre, lignes grises (aucun mot). */
export function texJournal(i: number): THREE.CanvasTexture {
  return texture(`messi-dq-journal-${i}`, 256, 320, (c) => {
    c.fillStyle = "#E4E2DC";
    c.fillRect(0, 0, 256, 320);
    c.fillStyle = "#2A2A2E";
    c.fillRect(16, 18, 224, 54);
    c.fillStyle = "#9A9AA0";
    for (let k = 0; k < 3; k++) c.fillRect(16, 86 + k * 22, 120 + ((i * 37 + k * 53) % 100), 12);
    c.fillStyle = "#B8B8BE";
    c.fillRect(16, 168, 104, 120);
    for (let k = 0; k < 9; k++) c.fillRect(134, 168 + k * 14, 106 - ((i * 13 + k * 29) % 40), 7);
  });
}

/** Cadran d'horloge de stade (graduations, sans chiffres) ; les aiguilles sont des pièces 3D. */
export function texCadran(): THREE.CanvasTexture {
  return texture("messi-dq-cadran", 512, 512, (c) => {
    c.fillStyle = "#0B0D12";
    c.beginPath();
    c.arc(256, 256, 254, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#E8ECF2";
    c.beginPath();
    c.arc(256, 256, 236, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#17171C";
    c.translate(256, 256);
    for (let i = 0; i < 60; i++) {
      c.save();
      c.rotate((i * Math.PI) / 30);
      if (i % 15 === 0) c.fillRect(-11, -226, 22, 56);
      else if (i % 5 === 0) c.fillRect(-7, -226, 14, 38);
      else c.fillRect(-2.5, -226, 5, 14);
      c.restore();
    }
  });
}
