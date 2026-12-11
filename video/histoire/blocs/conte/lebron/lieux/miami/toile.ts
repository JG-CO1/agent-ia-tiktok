/**
 * Lieu « miami » (vidéo LeBron) — textures canevas : mur d'écran du plateau (« 8 JUILLET 2010 », « THE DECISION », panneau bordeaux qui bascule en noir et rouge),
 * tableau de l'arène (année, « CHAMPION », série en sept pastilles, « 4 – 3 »), pages de journaux ILLISIBLES (rectangles), plaques d'année, écrans de la vitrine.
 * Textes STRICTEMENT factuels ; aucune marque, aucun logo, aucun nom d'équipe.
 */
import * as THREE from "three";
import { POLICE, rr, texture } from "./outils";

type C2 = CanvasRenderingContext2D;

/** Texture redessinée seulement quand sa clé d'état change. */
const dyn = new Map<string, { tex: THREE.CanvasTexture; cle: string; cv: HTMLCanvasElement }>();
export function texEtat(id: string, w: number, h: number, cle: string, dessin: (c: C2, w: number, h: number) => void): THREE.CanvasTexture {
  let d = dyn.get(id);
  if (!d) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    d = { tex, cle: "", cv };
    dyn.set(id, d);
  }
  if (d.cle !== cle) {
    const c = d.cv.getContext("2d")!;
    c.clearRect(0, 0, w, h);
    dessin(c, w, h);
    d.tex.needsUpdate = true;
    d.cle = cle;
  }
  return d.tex;
}

function texte(c: C2, t: string, x: number, y: number, taille: number, couleur: string, poids = 900, espace = 0) {
  c.font = `${poids} ${taille}px ${POLICE}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = couleur;
  if (espace) {
    // espacement des lettres (lecture « générique télé »)
    const lettres = [...t];
    const L = lettres.reduce((s, l) => s + c.measureText(l).width + espace, -espace);
    let xx = x - L / 2;
    c.textAlign = "left";
    for (const l of lettres) {
      c.fillText(l, xx, y);
      xx += c.measureText(l).width + espace;
    }
    return;
  }
  c.fillText(t, x, y);
}

// ------------------------------------------------------------------ mur d'écran du plateau
export type EtatMur = { mode: "date" | "decision" | "bordeaux" | "rouge"; k: number };
export function dessinerMur(c: C2, w: number, h: number, e: EtatMur) {
  const k = Math.round(e.k * 20) / 20;
  if (e.mode === "date" || e.mode === "decision") {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0A1430");
    g.addColorStop(0.55, "#11265A");
    g.addColorStop(1, "#08101E");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // rayons lumineux (fond de plateau générique)
    c.globalAlpha = 0.16;
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + (i - 6.5) * 0.17;
      c.fillStyle = i % 2 ? "#6FB2FF" : "#2A5AB8";
      c.beginPath();
      c.moveTo(w / 2, h * 1.05);
      c.lineTo(w / 2 + Math.cos(a - 0.05) * w, h * 1.05 + Math.sin(a - 0.05) * w);
      c.lineTo(w / 2 + Math.cos(a + 0.05) * w, h * 1.05 + Math.sin(a + 0.05) * w);
      c.closePath();
      c.fill();
    }
    c.globalAlpha = 1;
    if (e.mode === "date") {
      texte(c, "8 JUILLET 2010", w / 2, h * 0.5, h * 0.2, "#FFFFFF", 900, 6);
      c.fillStyle = "#6FB2FF";
      c.fillRect(w * 0.3, h * 0.66, w * 0.4, h * 0.012);
    } else {
      c.globalAlpha = k;
      texte(c, "THE DECISION", w / 2, h * 0.5, h * 0.22, "#FFFFFF", 900, 10);
      c.fillStyle = "#FFD27A";
      c.fillRect(w * (0.5 - 0.3 * k), h * 0.68, w * 0.6 * k, h * 0.014);
      c.globalAlpha = 1;
    }
  } else {
    // panneau bordeaux (Cleveland) qui bascule, bande après bande, en noir et rouge (Miami) — aucun texte
    const n = 12;
    for (let i = 0; i < n; i++) {
      const x0 = (i * w) / n;
      const ki = e.mode === "rouge" ? Math.max(0, Math.min(1, k * (n + 3) - i)) : 0;
      const g = c.createLinearGradient(0, 0, 0, h);
      if (ki < 0.5) {
        g.addColorStop(0, "#7A2434");
        g.addColorStop(1, "#3E0E18");
      } else {
        g.addColorStop(0, "#1A1A1E");
        g.addColorStop(0.62, "#141416");
        g.addColorStop(1, "#C8242B");
      }
      c.fillStyle = g;
      const ww = (w / n) * Math.abs(Math.cos(ki * Math.PI));
      c.fillRect(x0 + (w / n - ww) / 2, 0, ww, h);
      c.fillStyle = ki < 0.5 ? "rgba(242,194,48,0.55)" : "rgba(226,38,46,0.9)";
      c.fillRect(x0 + (w / n - ww) / 2, ki < 0.5 ? h * 0.08 : h * 0.86, ww, h * 0.02);
    }
  }
}

// ------------------------------------------------------------------ tableau de l'arène
export type EtatTab = { titre?: string; sous?: string; serie?: Array<"M" | "A" | "N" | "">; score?: string; vis?: number; flash?: number };
export function dessinerTableau(c: C2, w: number, h: number, e: EtatTab) {
  c.fillStyle = "#07060A";
  c.fillRect(0, 0, w, h);
  // trame de LED
  c.fillStyle = "rgba(255,255,255,0.035)";
  for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1);
  c.strokeStyle = "#E2262E";
  c.lineWidth = 10;
  rr(c, 14, 14, w - 28, h - 28, 22);
  c.stroke();
  const fl = e.flash ?? 0;
  if (e.serie) {
    if (e.titre) texte(c, e.titre, w / 2, h * 0.2, h * 0.16, "#FFFFFF", 900, 4);
    const n = 7;
    const cw = w * 0.1;
    const gap = w * 0.022;
    const x0 = w / 2 - (n * cw + (n - 1) * gap) / 2;
    for (let i = 0; i < n; i++) {
      const v = e.serie[i] ?? "";
      const x = x0 + i * (cw + gap);
      c.fillStyle = v === "M" ? "#E2262E" : v === "A" ? "#B8BCC4" : v === "N" ? "#F2E6C8" : "rgba(255,255,255,0.08)";
      rr(c, x, h * 0.36, cw, cw * 0.62, 10);
      c.fill();
      if (v === "M") {
        c.fillStyle = "rgba(255,255,255,0.35)";
        c.fillRect(x + 6, h * 0.36 + 6, cw - 12, 6);
      }
    }
    if (e.score) {
      c.globalAlpha = e.vis ?? 1;
      texte(c, e.score, w / 2, h * 0.76, h * 0.3, fl > 0.01 ? "#FFFFFF" : "#FFD27A", 900, 6);
      c.globalAlpha = 1;
    }
    return;
  }
  if (e.titre) {
    const y = e.sous ? h * 0.38 : h * 0.52;
    texte(c, e.titre, w / 2, y, h * (e.sous ? 0.4 : 0.52), fl > 0.3 ? "#FFFFFF" : "#FF3A40", 900, 8);
  }
  if (e.sous) {
    c.globalAlpha = e.vis ?? 1;
    texte(c, e.sous, w / 2, h * 0.76, h * 0.2, "#FFD27A", 900, 10);
    c.globalAlpha = 1;
  }
}

// ------------------------------------------------------------------ journaux (illisibles), plaques, écrans
export const texJournal = (i: number) =>
  texture(`journal-m-${i % 3}`, 256, 340, (c) => {
    c.fillStyle = "#E9E4D8";
    c.fillRect(0, 0, 256, 340);
    c.fillStyle = "#1A1A1A";
    c.fillRect(14, 14, 228, 46 + (i % 3) * 6);
    c.fillRect(14, 70, 150, 14);
    c.fillStyle = "#8A8A88";
    c.fillRect(14, 96, 110, 90);
    for (let y = 96; y < 320; y += 11) {
      c.fillStyle = "#9A9690";
      c.fillRect(134, y, 108, 5);
      if (y > 196) c.fillRect(14, y, 110, 5);
    }
  });
export const texPlaque = (t: string) =>
  texture(`plaque-m-${t}`, 256, 96, (c) => {
    c.fillStyle = "#16100A";
    c.fillRect(0, 0, 256, 96);
    c.strokeStyle = "#E8B83A";
    c.lineWidth = 6;
    c.strokeRect(5, 5, 246, 86);
    texte(c, t, 128, 50, 58, "#F6D060", 900, 2);
  });
export const texEcranTV = () =>
  texture("ecran-tv-m", 256, 160, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, "#2A5AB8");
    g.addColorStop(1, "#0A1A40");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 160);
    // silhouette générique : deux personnes assises sur des tabourets (aucun visage, aucun texte)
    c.fillStyle = "#0A1024";
    for (const x of [86, 170]) {
      c.fillRect(x - 14, 56, 28, 40);
      c.fillRect(x - 10, 34, 20, 20);
      c.fillRect(x - 3, 96, 6, 40);
      c.fillRect(x - 16, 132, 32, 5);
    }
    c.fillStyle = "rgba(255,255,255,0.08)";
    for (let y = 0; y < 160; y += 4) c.fillRect(0, y, 256, 1);
  });
export const texFeu = () =>
  texture("feu-m", 64, 128, (c) => {
    const g = c.createRadialGradient(32, 104, 4, 32, 90, 60);
    g.addColorStop(0, "rgba(255,250,210,1)");
    g.addColorStop(0.25, "rgba(255,200,80,0.95)");
    g.addColorStop(0.6, "rgba(255,90,20,0.6)");
    g.addColorStop(1, "rgba(120,20,0,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(32, 2);
    c.bezierCurveTo(60, 50, 62, 100, 32, 126);
    c.bezierCurveTo(2, 100, 4, 50, 32, 2);
    c.fill();
  });
