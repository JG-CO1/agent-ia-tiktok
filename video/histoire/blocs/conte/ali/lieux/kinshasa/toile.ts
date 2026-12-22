/** Lieu « kinshasa » — textures au canevas : public des tribunes lointaines, panneau du round, banderole, plaques des ceintures, faisceaux, fumée. Aucun logo, aucune marque. */
import type * as THREE from "three";
import { ecrire, rr, texture } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PEAUX = ["#6A4430", "#7E5236", "#5A3826", "#8A5C3C", "#4E3222", "#A8744C"];
const HABITS: Record<string, string[]> = {
  kin: ["#E8A83A", "#D8583A", "#F0E4C8", "#3E8E6A", "#C83A4A", "#4A7AB8", "#EED9A0", "#8A4A8A", "#E87A3A", "#2E6A5A"],
  man: ["#F2EAD6", "#EADFC0", "#D8C8A0", "#F6F0E0", "#C8B088", "#B8D0C0", "#E8D090", "#D0B8A0"],
  usa: ["#3A4A6A", "#5A3A4A", "#4A4A54", "#7A6A5A", "#2E5A6A", "#8A5A3A", "#5A5A7A", "#A89878"],
};
export type Public = "kin" | "man" | "usa";
/** Tribune pleine : `n` personnes par rang, `r` rangs. `pose` 0 = assis, 1 = bras levés, 2 = bras levés (autre temps). */
export function texTribune(q: Public, n: number, r: number, pose: 0 | 1 | 2, g = 0): THREE.CanvasTexture {
  const w = 1024, h = 512;
  return texture(`kin-tri|${q}|${n}|${r}|${pose}|${g}`, w, h, (c) => {
    c.fillStyle = "#0C0A10"; c.fillRect(0, 0, w, h);
    const cw = w / n, ch = h / r, H = HABITS[q], P = q === "kin" ? PEAUX : [...PEAUX, "#E0B088", "#D09A70", "#F0C8A4"];
    for (let i = 0; i < r; i++) for (let j = -1; j <= n; j++) {
      const s = g * 97 + i * 31 + ((j + n) % n) * 7, a = al(s), b = al(s * 3);
      if (a < 0.04) continue;
      const x = (j + 0.5 + (i % 2) * 0.4 + (b - 0.5) * 0.3) * cw, saut = pose ? (al(s * 5 + pose) - 0.3) * ch * 0.2 : 0, y = (i + 0.62) * ch - saut, k = 0.62 + 0.38 * al(s * 9);
      c.globalAlpha = 1;
      const te = cw * 0.4;
      c.fillStyle = H[Math.floor(b * H.length)]; rr(c, x - cw * 0.36, y, cw * 0.72, ch * 0.7, cw * 0.1); c.fill();
      if (pose && al(s * 11 + pose * 3) > 0.35) { c.fillStyle = P[Math.floor(a * P.length)]; for (const m of [-1, 1]) { c.save(); c.translate(x + m * cw * 0.34, y + ch * 0.1); c.rotate(m * (0.15 + 0.35 * al(s + m + pose))); rr(c, -cw * 0.08, -ch * 0.62, cw * 0.16, ch * 0.7, cw * 0.06); c.fill(); c.restore(); } }
      c.fillStyle = P[Math.floor(a * P.length)]; rr(c, x - te / 2, y - te * 0.86, te, te * 0.95, te * 0.16); c.fill();
      c.fillStyle = "#15100E"; rr(c, x - te * 0.54, y - te * 1.06, te * 1.08, te * 0.36, te * 0.14); c.fill();
      if (pose) { c.fillStyle = "#3A1214"; c.fillRect(x - te * 0.16, y - te * 0.3, te * 0.32, te * 0.17); }
      c.globalAlpha = 1 - k; c.fillStyle = "#0A0810"; c.fillRect(x - cw * 0.5, y - te * 1.1, cw, ch); c.globalAlpha = 1;
    }
  });
}
/** Carton du round, tenu à bout de bras. */
export function texRound(n: string): THREE.CanvasTexture {
  return texture(`kin-round|${n}`, 768, 640, (c) => {
    c.fillStyle = "#F4EEDC"; c.fillRect(0, 0, 768, 640);
    c.strokeStyle = "#1A1A20"; c.lineWidth = 22; rr(c, 24, 24, 720, 592, 26); c.stroke();
    ecrire(c, "ROUND", 384, 122, 560, 112, "#1A1A20");
    ecrire(c, n, 384, 388, 640, 430, "#B81E2A");
  });
}
/** Tableau à ampoules : chiffres jaunes sur fond noir. */
export function texTableau(titre: string, n: string): THREE.CanvasTexture {
  return texture(`kin-tab|${titre}|${n}`, 1024, 512, (c) => {
    c.fillStyle = "#14100C"; c.fillRect(0, 0, 1024, 512);
    c.strokeStyle = "#6A5030"; c.lineWidth = 18; c.strokeRect(12, 12, 1000, 488);
    ecrire(c, titre, 320, 256, 480, 150, "#F2DFA8");
    ecrire(c, n, 780, 268, 400, 390, "#FFC23A");
    // trame de lampes
    c.fillStyle = "rgba(10,8,6,0.35)";
    for (let y = 24; y < 500; y += 12) c.fillRect(24, y, 976, 3);
    for (let x = 24; x < 1000; x += 12) c.fillRect(x, 24, 3, 464);
  });
}
/** Banderole de toile peinte. */
export function texBanderole(l: string[], fond: string, encre: string): THREE.CanvasTexture {
  return texture(`kin-ban|${l.join("|")}|${fond}`, 1536, 384, (c) => {
    c.fillStyle = fond; c.fillRect(0, 0, 1536, 384);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + 0.05 * al(i)})`; c.fillRect(al(i * 3) * 1536, 0, 6 + 26 * al(i * 7), 384); }
    c.strokeStyle = encre; c.lineWidth = 12; c.strokeRect(20, 20, 1496, 344);
    if (l.length === 1) ecrire(c, l[0], 768, 200, 1340, 270, encre);
    else { ecrire(c, l[0], 768, 146, 1340, 210, encre); ecrire(c, l[1], 768, 306, 1200, 92, encre); }
  });
}
/** Plaque gravée (année). */
export function texPlaque(a: string): THREE.CanvasTexture {
  return texture(`kin-pla|${a}`, 512, 192, (c) => {
    const G = c.createLinearGradient(0, 0, 0, 192); G.addColorStop(0, "#F4D888"); G.addColorStop(1, "#B8862E");
    c.fillStyle = G; c.fillRect(0, 0, 512, 192); c.strokeStyle = "#6A4A16"; c.lineWidth = 10; c.strokeRect(12, 12, 488, 168);
    ecrire(c, a, 256, 100, 430, 140, "#2E1E0A");
  });
}
/** Faisceau de projecteur : trapèze flou (haut étroit). */
export function texFaisceau(): THREE.CanvasTexture {
  return texture("kin-fais", 256, 512, (c) => {
    c.clearRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 2) {
      const u = y / 512, l = 22 + 104 * u, G = c.createLinearGradient(128 - l, 0, 128 + l, 0), a = 0.55 * (1 - u) ** 1.2 * Math.min(1, u * 14);
      G.addColorStop(0, "rgba(255,255,255,0)"); G.addColorStop(0.5, `rgba(255,255,255,${a})`); G.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = G; c.fillRect(128 - l, y, l * 2, 2);
    }
  });
}
/** Nappe de fumée douce. */
export function texFumee(g = 0): THREE.CanvasTexture {
  return texture(`kin-fum|${g}`, 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256);
    for (let i = 0; i < 26; i++) {
      const x = 80 + al(g * 31 + i) * 352, y = 70 + al(g * 17 + i * 3) * 116, r = 26 + al(i * 7 + g) * 56, G = c.createRadialGradient(x, y, 0, x, y, r);
      G.addColorStop(0, "rgba(255,255,255,0.14)"); G.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = G; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
}
