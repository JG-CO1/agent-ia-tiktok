/** Lieu « rings » : textures dessinées au canevas (affiche, tableaux, chiffres, faisceaux, fumée). Aucune marque, aucun logo. */
import type * as THREE from "three";
import { POLICE, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Silhouette de boxeur en blocs, en garde. `s` = 1 : tourné vers la droite. */
function silhouette(c: Ctx, x: number, y: number, e: number, s: 1 | -1, coul: string, gant: string, short: string) {
  const B = (a: number, b: number, w: number, h: number, q: string, r = 6) => { c.fillStyle = q; rr(c, s > 0 ? x + a * e : x - (a + w) * e, y + b * e, w * e, h * e, r); c.fill(); };
  B(-24, -150, 48, 48, coul); B(-34, -98, 68, 78, coul); B(-34, -30, 68, 40, short); B(-32, 8, 26, 66, coul); B(8, 8, 26, 66, coul); B(-34, 66, 32, 16, "#16161A"); B(8, 66, 34, 16, "#16161A");
  B(20, -92, 44, 20, coul); B(54, -112, 32, 32, gant, 14); B(14, -118, 30, 30, gant, 14);
}
/** Affiche du combat : générique, deux silhouettes, date et ville. */
export function texAffiche(): THREE.CanvasTexture {
  const w = 720, h = 980;
  return texture("ali-rings|affiche", w, h, (c) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#F2D38A"); g.addColorStop(0.55, "#E8A24A"); g.addColorStop(1, "#C8452E");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,240,200,0.28)";
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; c.beginPath(); c.moveTo(w / 2, 520); c.lineTo(w / 2 + Math.cos(a) * 900, 520 + Math.sin(a) * 900); c.lineTo(w / 2 + Math.cos(a + 0.19) * 900, 520 + Math.sin(a + 0.19) * 900); c.fill(); }
    c.fillStyle = "#8E1E22"; c.fillRect(0, 0, w, 150);
    ecrire(c, "BOXE", w / 2, 82, w * 0.8, 128, "#FBEFD0");
    c.fillStyle = "#1E1412"; c.fillRect(0, 150, w, 178);
    ecrire(c, "25 FÉVRIER 1964", w / 2, 206, w * 0.9, 84, "#FFD86A"); ecrire(c, "MIAMI", w / 2, 284, w * 0.7, 70, "#FBEFD0");
    silhouette(c, 196, 640, 1.62, 1, "#4A2E22", "#8E1E22", "#F4EEDC");
    silhouette(c, 528, 640, 1.5, -1, "#7A4A30", "#C8262E", "#FFFFFF");
    ecrire(c, "LISTON", 196, 826, 310, 78, "#1C1210"); ecrire(c, "CLAY", 534, 826, 260, 78, "#1C1210"); ecrire(c, "–", w / 2 + 4, 824, 60, 70, "#1C1210");
    c.fillStyle = "#8E1E22"; c.fillRect(0, 884, w, 96);
    ecrire(c, "TITRE MONDIAL DES LOURDS", w / 2, 934, w * 0.86, 48, "#FBEFD0");
    user(c, w, h, 41, 0.8);
  });
}
/** Tableau à ampoules : lignes [texte, couleur, taille relative]. */
export function texAmpoules(lignes: Array<[string, string, number]>, ratio = 0.5, fond = "#0A0C14"): THREE.CanvasTexture {
  const w = 1024, h = Math.round(1024 * ratio);
  return texture(`ali-rings|amp|${JSON.stringify(lignes)}|${ratio}|${fond}`, w, h, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, w, h);
    const tot = lignes.reduce((s, l) => s + l[2], 0);
    let y = h * 0.06;
    for (const [txt, coul, q] of lignes) { const dy = (h * 0.88 * q) / tot; ecrire(c, txt, w / 2, y + dy / 2 + 4, w * 0.9, dy * 0.94, coul); y += dy; }
    c.fillStyle = fond;
    for (let i = 0; i < w; i += 11) c.fillRect(i, 0, 2.6, h);
    for (let j = 0; j < h; j += 11) c.fillRect(0, j, w, 2.6);
  });
}
/** Chiffre de round peint (carton, panneau) : fond clair, gros chiffre. */
export function texRound(n: string, fond = "#F4EEDC", encre = "#B8242C", titre = "ROUND"): THREE.CanvasTexture {
  return texture(`ali-rings|round|${n}|${fond}|${encre}|${titre}`, 512, 560, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, 512, 560);
    c.strokeStyle = encre; c.lineWidth = 18; rr(c, 20, 20, 472, 520, 24); c.stroke();
    ecrire(c, titre, 256, 92, 400, 84, "#22242C"); ecrire(c, n, 256, 336, 420, 400, encre);
  });
}
/** Chiffre de LUMIÈRE projeté sur le tapis, avec son cercle. */
export function texLumiere(n: string): THREE.CanvasTexture {
  return texture(`ali-rings|lum|${n}`, 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.strokeStyle = "#C8262E"; c.lineWidth = 20; c.beginPath(); c.arc(256, 256, 236, 0, Math.PI * 2); c.stroke();
    ecrire(c, n, 256, 282, 380, 430, "#C8262E");
  });
}
/** Banderole de toile peinte. */
export function texBanderole(txt: string, fond = "#F6EBD2", encre = "#8E1E22", ratio = 0.2, sous?: string): THREE.CanvasTexture {
  const w = 1280, h = Math.round(1280 * ratio);
  return texture(`ali-rings|band|${txt}|${sous ?? ""}|${fond}|${encre}|${ratio}`, w, h, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, w, h);
    c.strokeStyle = encre; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36);
    if (sous) { ecrire(c, txt, w / 2, h * 0.37, w * 0.88, h * 0.46, encre); ecrire(c, sous, w / 2, h * 0.75, w * 0.8, h * 0.3, encre, undefined, POLICE, 700); }
    else ecrire(c, txt, w / 2, h / 2 + 4, w * 0.9, h * 0.66, encre);
    user(c, w, h, 17, 0.4);
  });
}
/** Toise graduée de 1,00 à 2,00 m. */
export function texToise(): THREE.CanvasTexture {
  return texture("ali-rings|toise", 200, 1400, (c) => {
    c.fillStyle = "#FFF6DC"; c.fillRect(0, 0, 200, 1400);
    c.fillStyle = "#2A2622";
    for (let i = 0; i <= 100; i++) { const y = 20 + (i * 1360) / 100, l = i % 10 === 0 ? 96 : i % 5 === 0 ? 66 : 40; c.fillRect(0, y - (i % 10 ? 2 : 4), l, i % 10 ? 4 : 8); }
    c.strokeStyle = "#8A5A34"; c.lineWidth = 14; c.strokeRect(7, 7, 186, 1386);
  });
}
/** Cône de lumière du projecteur (à poser en plaque additive tournée vers la caméra). */
export function texCone(): THREE.CanvasTexture {
  return texture("ali-rings|cone", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    const im = c.createImageData(512, 512);
    if (!im?.data?.length || im.data.length < 512) return;
    for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
      const v = y / 511, demi = 0.07 + 0.4 * v, u = Math.abs(x / 511 - 0.5) / demi;
      const bord = u >= 1 ? 0 : (1 - u * u) ** 0.8, k = bord * (0.95 - 0.62 * v) * Math.min(1, v * 9) * Math.min(1, (1 - v) * 5);
      const i = (y * 512 + x) * 4;
      im.data[i] = 255; im.data[i + 1] = 240; im.data[i + 2] = 208; im.data[i + 3] = Math.round(255 * k * (0.9 + 0.1 * al(Math.floor(x / 24) * 7 + 3)));
    }
    c.putImageData(im, 0, 0);
  });
}
/** Rai de lumière du jour : bande aux bords doux qui s'éteint vers le bas. */
export function texRai(): THREE.CanvasTexture {
  return texture("ali-rings|rai", 128, 512, (c) => {
    c.clearRect(0, 0, 128, 512);
    const im = c.createImageData(128, 512);
    if (!im?.data?.length || im.data.length < 512) return;
    for (let y = 0; y < 512; y++) for (let x = 0; x < 128; x++) {
      const v = y / 511, u = Math.abs(x / 127 - 0.5) * 2, k = (1 - u * u) ** 1.4 * (1 - v) ** 1.1 * Math.min(1, v * 14), i = (y * 128 + x) * 4;
      im.data[i] = 255; im.data[i + 1] = 248; im.data[i + 2] = 226; im.data[i + 3] = Math.round(255 * k);
    }
    c.putImageData(im, 0, 0);
  });
}
/** Volute de fumée : plusieurs halos mêlés, contour irrégulier. */
export function texFumee(g = 0): THREE.CanvasTexture {
  return texture(`ali-rings|fumee|${g}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 15; i++) {
      const x = 128 + (al(g + i * 3) - 0.5) * 130, y = 128 + (al(g + i * 5) - 0.5) * 96, r = 26 + 44 * al(g + i * 7), G = c.createRadialGradient(x, y, 0, x, y, r);
      G.addColorStop(0, "rgba(214,222,236,0.26)"); G.addColorStop(1, "rgba(214,222,236,0)");
      c.fillStyle = G; c.fillRect(0, 0, 256, 256);
    }
  });
}
