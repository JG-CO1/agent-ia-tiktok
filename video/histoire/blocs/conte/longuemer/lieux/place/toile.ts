/** Lieu « place » : textures (canevas) : compteur peint sur la margelle, enseignes, mailles du tricot, tableau des bateaux, façades qui sourient. */
import type { CanvasTexture } from "three";
import { MAIN, POLICE, ecrire, rr, texture, type Ctx } from "../../toile";

const pierre = (c: Ctx, w: number, h: number, f: string): void => {
  c.fillStyle = f; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = ((i * 97) % 991) / 991 * w, y = ((i * 61) % 487) / 487 * h; c.fillStyle = i % 2 ? "rgba(90,78,60,0.10)" : "rgba(255,255,255,0.16)"; c.fillRect(x, y, 3 + (i % 5), 2 + (i % 3)); }
};
export const RATIO_COMPTEUR = 0.36;
/** Le compteur des plongeons : « 11 » peint à la main. `k` 0..1 : le nouveau nombre arrive, l'ancien est barré (12 étapes). */
export function texCompteur(avant: number, apres: number, k: number): CanvasTexture {
  const q = Math.round(Math.min(1, Math.max(0, k)) * 12) / 12, w = 768, h = Math.round(768 * RATIO_COMPTEUR);
  return texture(`lm-plouf|${avant}|${apres}|${q}`, w, h, (c) => {
    pierre(c, w, h, "#E9E1CF");
    c.strokeStyle = "#2E6AA0"; c.lineWidth = 9; rr(c, 12, 12, w - 24, h - 24, 22); c.stroke();
    ecrire(c, "PLOUF n°", 232, h * 0.53, 330, 104, "#2E6AA0", undefined, MAIN);
    const n = (v: number, x: number, coul: string) => ecrire(c, String(v), x, h * 0.53, 260, 216, coul, ["#FFFFFF", 10], POLICE);
    if (q < 0.5) n(avant, 580, "#C2352B");
    if (q > 0 && q < 0.5) { c.strokeStyle = "#1E2A44"; c.lineWidth = 22; c.lineCap = "round"; const u = Math.min(1, q / 0.34); c.beginPath(); c.moveTo(470, h * 0.78); c.lineTo(470 + 226 * u, h * (0.78 - 0.54 * u)); c.stroke(); }
    if (q >= 0.5) {
      const u = (q - 0.5) / 0.5; c.save(); c.beginPath(); c.rect(400, 0, 60 + 330 * u, h); c.clip(); n(apres, 580, "#C2352B"); c.restore();
      c.fillStyle = "#C2352B"; if (u > 0.6) { rr(c, 520, h * 0.8, 9, 26, 4); c.fill(); rr(c, 648, h * 0.79, 8, 40, 4); c.fill(); }
    }
  });
}
/** Enseigne de boutique peinte : `s` texte, fond, encre. Largeur / hauteur = 1 / ratio. */
export function texEnseigne(s: string, fond: string, encre: string, ratio = 0.2, police = POLICE): CanvasTexture {
  const w = 1024, h = Math.round(w * ratio);
  return texture(`lm-ens|${s}|${fond}|${encre}|${ratio}`, w, h, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, w, h);
    c.strokeStyle = encre; c.lineWidth = 8; rr(c, 14, 14, w - 28, h - 28, 18); c.stroke();
    ecrire(c, s, w / 2, h * 0.53, w - 110, h * 0.6, encre, undefined, police);
  });
}
/** Nom d'un bateau (fond transparent). */
export function texNom(s: string, encre = "#F6F2E4"): CanvasTexture { return texture(`lm-nom|${s}|${encre}`, 512, 110, (c) => { c.clearRect(0, 0, 512, 110); ecrire(c, s, 256, 58, 490, 84, encre, undefined, MAIN); }); }
/** Couleurs des bandes de l'écharpe, dans l'ordre. */
export const LAINES = ["#C2452F", "#F4ECD8", "#E8A93A", "#2E8A8C", "#F4ECD8", "#7A5AA8", "#E8708A", "#F4ECD8", "#3E6EB0", "#7FB05A"] as const;
export const RATIO_MAILLES = 1.1;
const COL = 13, RANG = 14;
/**
 * Le tricot vu de près : rangs de mailles en V, bandes de couleur (`dec` = décalage des bandes). `file` 0..1 : une maille a sauté et file vers le bas (échelle ouverte).
 */
export function texMailles(dec: number, file: number): CanvasTexture {
  const q = Math.round(Math.min(1, Math.max(0, file)) * 20) / 20, w = 520, h = Math.round(w * RATIO_MAILLES), cw = w / COL, rh = h / RANG;
  return texture(`lm-mailles|${dec}|${q}`, w, h, (c) => {
    c.fillStyle = "#3A2A30"; c.fillRect(0, 0, w, h);
    const bout = q * (RANG - 1.5), cf = 6;
    for (let r = 0; r < RANG; r++) {
      const coul = LAINES[(Math.floor((r + dec) / 3) % LAINES.length + LAINES.length) % LAINES.length];
      for (let i = 0; i < COL; i++) {
        const x = (i + 0.5) * cw, y = (r + 0.5) * rh, ouvert = q > 0 && i === cf && r < bout, ecart = q > 0 && r < bout ? (i === cf - 1 ? -1 : i === cf + 1 ? 1 : 0) * 7 : 0;
        if (ouvert) { // barreau d'échelle : un seul fil détendu
          c.strokeStyle = coul; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(x - cw * 0.85, y - 3); c.quadraticCurveTo(x, y + 9, x + cw * 0.85, y - 3); c.stroke(); continue;
        }
        for (const s of [-1, 1]) {
          c.save(); c.translate(x + ecart + s * cw * 0.225, y); c.rotate(s * 0.42);
          c.fillStyle = "rgba(0,0,0,0.28)"; c.beginPath(); c.ellipse(1, 4, cw * 0.27, rh * 0.66, 0, 0, 7); c.fill();
          c.fillStyle = coul; c.beginPath(); c.ellipse(0, 0, cw * 0.25, rh * 0.64, 0, 0, 7); c.fill();
          c.strokeStyle = "rgba(255,255,255,0.28)"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-3, -rh * 0.42); c.lineTo(-4, rh * 0.36); c.stroke(); c.restore();
        }
      }
    }
    if (q > 0 && q < 1) { // la maille libre, en bas de l'échelle
      const x = (cf + 0.5) * cw, y = Math.min(h - 20, (bout + 0.3) * rh); c.strokeStyle = "#FFF2D8"; c.lineWidth = 9; c.beginPath(); c.ellipse(x, y, cw * 0.3, rh * 0.5, 0, 0.5, 5.8); c.stroke();
    }
  });
}
/** Reflet dans un verre de lunettes : une petite fenêtre de lumière jaune, floue. */
export function texReflet(): CanvasTexture {
  return texture("lm-reflet-verre", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128); const g = c.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, "rgba(255,244,196,1)"); g.addColorStop(0.35, "rgba(255,204,84,0.95)"); g.addColorStop(1, "rgba(255,184,40,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
}
/** Une enveloppe timbrée. */
export function texLettre(i: number): CanvasTexture {
  return texture(`lm-lettre|${i % 3}`, 200, 130, (c) => {
    c.fillStyle = ["#FFFFFF", "#F6E8C8", "#DDEAF4"][i % 3]; c.fillRect(0, 0, 200, 130); c.strokeStyle = "#A89A88"; c.lineWidth = 4; c.beginPath(); c.moveTo(4, 6); c.lineTo(100, 72); c.lineTo(196, 6); c.stroke();
    c.fillStyle = "#C2452F"; c.fillRect(158, 84, 30, 36); c.fillStyle = "#5A6A8A"; for (const y of [92, 106]) c.fillRect(20, y, 90, 5);
  });
}
/** La mer vue à travers la maison, par la fenêtre neuve. */
export function texHorizon(): CanvasTexture {
  return texture("lm-horizon", 256, 290, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 290); g.addColorStop(0, "#8CCBF0"); g.addColorStop(0.5, "#E6F6FA"); g.addColorStop(0.52, "#2E9CC4"); g.addColorStop(1, "#6AD0D8"); c.fillStyle = g; c.fillRect(0, 0, 256, 290);
    c.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 14; i++) c.fillRect((i * 83) % 236, 162 + ((i * 47) % 118), 16 + (i % 4) * 9, 4); c.beginPath(); c.moveTo(150, 146); c.lineTo(150, 96); c.lineTo(186, 146); c.fill(); c.fillStyle = "#FFFFFF"; for (const [x, y, r] of [[50, 56, 20], [76, 48, 26], [104, 58, 18]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  });
}
