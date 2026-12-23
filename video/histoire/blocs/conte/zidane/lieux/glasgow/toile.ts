/** Lieu « glasgow » — textures au canevas : public (blanc / rouge / sièges vides), lune, nuage, billet, plaque, pages du magazine, affiche. Aucun logo, aucune marque, aucun écusson. */
import type * as THREE from "three";
import { MAIN, ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export type Public = "blanc" | "rouge" | "vide";
export const PEAUX = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#5E3C2A", "#E8B48C"];
export const HABITS: Record<Public, string[]> = {
  blanc: ["#F6F6F2", "#ECEEF2", "#D8DCE6", "#F6F6F2", "#6A5AA0", "#FFFFFF", "#C8D0DE", "#3A4466", "#F2F0EA"],
  rouge: ["#C8262E", "#D8323A", "#A81E26", "#1E1E24", "#C8262E", "#2A2A32", "#E04A48", "#F2F0EA"],
  vide: ["#2E5A9E"],
};
/** Tribune pleine sous la pluie : `n` personnes par rang, `r` rangs ; `pose` 0 = assis, 1 et 2 = bras levés. Quelques parapluies unis. « vide » : sièges relevés au soleil. */
export const texPublicG = (q: Public, n: number, r: number, pose: 0 | 1 | 2, g = 0): THREE.CanvasTexture => texture(`gla-pub|${q}|${n}|${r}|${pose}|${g}`, 1024, 512, (c) => {
  const w = 1024, h = 512, cw = w / n, ch = h / r, H = HABITS[q];
  c.fillStyle = q === "vide" ? "#8A94A8" : "#161C34"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < r; i++) {
    if (q === "vide") {
      c.fillStyle = "#A6AEBE"; c.fillRect(0, (i + 0.86) * ch, w, ch * 0.14);
      for (let j = 0; j < n; j++) { const s = g * 97 + i * 31 + j * 7; c.fillStyle = al(s) > 0.93 ? "#4A78C0" : "#2E5A9E"; rr(c, (j + 0.14) * cw, (i + 0.2) * ch, cw * 0.72, ch * 0.6, cw * 0.12); c.fill(); c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect((j + 0.2) * cw, (i + 0.24) * ch, cw * 0.6, ch * 0.07); }
      continue;
    }
    for (let j = -1; j <= n; j++) {
      const s = g * 97 + i * 31 + ((j + n) % n) * 7, a = al(s), b = al(s * 3);
      if (a < 0.03) continue;
      const x = (j + 0.5 + (i % 2) * 0.4 + (b - 0.5) * 0.3) * cw, saut = pose ? (al(s * 5 + pose) - 0.3) * ch * 0.24 : 0, y = (i + 0.62) * ch - saut, te = cw * 0.42, peau = PEAUX[Math.floor(a * 0.999 * PEAUX.length)];
      c.fillStyle = H[Math.floor(b * 0.999 * H.length)]; rr(c, x - cw * 0.37, y, cw * 0.74, ch * 0.72, cw * 0.1); c.fill();
      if (pose && al(s * 11 + pose * 3) > 0.3) for (const m of [-1, 1]) { c.fillStyle = peau; c.save(); c.translate(x + m * cw * 0.34, y + ch * 0.1); c.rotate(m * (0.12 + 0.34 * al(s + m + pose))); rr(c, -cw * 0.08, -ch * 0.64, cw * 0.16, ch * 0.72, cw * 0.06); c.fill(); c.restore(); }
      c.fillStyle = peau; rr(c, x - te / 2, y - te * 0.86, te, te * 0.95, te * 0.16); c.fill();
      c.fillStyle = al(s * 13) > 0.7 ? "#9A6234" : "#1E1614"; rr(c, x - te * 0.54, y - te * 1.06, te * 1.08, te * 0.36, te * 0.14); c.fill();
      c.fillStyle = "#241414"; for (const m of [-1, 1]) c.fillRect(x + m * te * 0.2 - te * 0.05, y - te * 0.52, te * 0.1, te * 0.14);
      if (pose) { c.fillStyle = "#5A1A1E"; c.fillRect(x - te * 0.17, y - te * 0.26, te * 0.34, te * 0.18); }
      else if (al(s * 17) > 0.86) { c.fillStyle = q === "blanc" ? ["#F6F6F2", "#5A4A94", "#26304E"][Math.floor(al(s * 19) * 3)] : ["#C8262E", "#26262C", "#F2F0EA"][Math.floor(al(s * 19) * 3)]; c.beginPath(); c.ellipse(x, y - te * 0.9, cw * 0.86, ch * 0.42, 0, Math.PI, 0); c.fill(); c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 2; for (const m of [-0.4, 0, 0.4]) { c.beginPath(); c.moveTo(x, y - te * 0.9 - ch * 0.42); c.lineTo(x + m * cw * 1.6, y - te * 0.9); c.stroke(); } }
    }
    const G = c.createLinearGradient(0, i * ch, 0, (i + 1) * ch); G.addColorStop(0, "rgba(10,14,40,0)"); G.addColorStop(1, "rgba(10,14,40,0.28)"); c.fillStyle = G; c.fillRect(0, i * ch, w, ch);
  }
});
/** Pleine lune : disque crème, mers grises, bord net, fond transparent. */
export const texLune = (): THREE.CanvasTexture => texture("gla-lune", 1024, 1024, (c) => {
  c.clearRect(0, 0, 1024, 1024);
  c.save(); c.beginPath(); c.arc(512, 512, 500, 0, 7); c.clip();
  const G = c.createRadialGradient(400, 380, 60, 512, 512, 520); G.addColorStop(0, "#FFFDF2"); G.addColorStop(0.7, "#F4EFDC"); G.addColorStop(1, "#D2D0CC"); c.fillStyle = G; c.fillRect(0, 0, 1024, 1024);
  const tache = (x: number, y: number, r: number, a: number, s: number) => { c.fillStyle = `rgba(120,126,146,${a})`; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + (al(s + i) - 0.5) * r * 1.5, y + (al(s + i * 3) - 0.5) * r * 1.3, r * (0.35 + 0.4 * al(s + i * 5)), 0, 7); c.fill(); } };
  tache(330, 330, 130, 0.1, 3); tache(560, 300, 100, 0.1, 17); tache(660, 430, 90, 0.09, 29); tache(300, 560, 150, 0.09, 41); tache(480, 680, 100, 0.07, 53); tache(740, 600, 70, 0.08, 67);
  for (let i = 0; i < 46; i++) { const x = 80 + 860 * al(i * 3), y = 80 + 860 * al(i * 5), r = 6 + 26 * al(i * 7) ** 2; c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.fillStyle = "rgba(130,134,150,0.16)"; c.fill(); }
  c.restore();
});
/** Banc de nuage : boules douces, blanc bleuté en haut, gris en bas, bords transparents. */
export const texNuage = (g = 0): THREE.CanvasTexture => texture(`gla-nuage|${g}`, 512, 256, (c) => {
  c.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 46; i++) {
    const x = 90 + 332 * al(g * 71 + i * 3), y = 120 + 60 * (al(g * 71 + i * 5) - 0.5) + 20 * Math.abs(x - 256) / 166, r = 26 + 46 * al(g * 71 + i * 7) * (1 - Math.abs(x - 256) / 260), G = c.createRadialGradient(x, y - r * 0.3, 1, x, y, r);
    G.addColorStop(0, "rgba(232,238,255,0.5)"); G.addColorStop(0.6, "rgba(170,184,226,0.24)"); G.addColorStop(1, "rgba(120,136,190,0)"); c.fillStyle = G; c.fillRect(0, 0, 512, 256);
  }
});
/** Tranche et dessus d'une liasse de billets inventés : vert d'eau, bande de papier. Aucune monnaie reconnaissable. */
export const texBillet = (): THREE.CanvasTexture => texture("gla-billet", 512, 256, (c) => {
  c.fillStyle = "#BFE0C4"; c.fillRect(0, 0, 512, 256); c.strokeStyle = "#5E9A74"; c.lineWidth = 12; rr(c, 16, 16, 480, 224, 12); c.stroke();
  c.strokeStyle = "rgba(94,154,116,0.5)"; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(256, 128, 40 + i * 14, 30 + i * 9, 0, 0, 7); c.stroke(); }
  c.fillStyle = "#5E9A74"; c.beginPath(); c.arc(256, 128, 40, 0, 7); c.fill(); c.fillStyle = "#DDF0DC"; for (const [x, y] of [[60, 56], [452, 56], [60, 200], [452, 200]]) { c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); }
});
/** Plaque de laiton gravée, une ou deux lignes. */
export const texPlaque = (lignes: string[], fond = "#D8B25A", encre = "#3A2A10"): THREE.CanvasTexture => texture(`gla-plaque|${lignes.join("/")}|${fond}`, 768, 200, (c) => {
  const G = c.createLinearGradient(0, 0, 0, 200); G.addColorStop(0, "#F0D48A"); G.addColorStop(0.5, fond); G.addColorStop(1, "#A8803A"); c.fillStyle = G; c.fillRect(0, 0, 768, 200);
  c.strokeStyle = "rgba(60,40,10,0.6)"; c.lineWidth = 8; rr(c, 14, 14, 740, 172, 12); c.stroke();
  lignes.forEach((l, i) => ecrire(c, l, 384, 104 + (i - (lignes.length - 1) / 2) * 76, 660, lignes.length > 1 ? 72 : 96, encre));
});
/** Grand millésime lumineux (fond transparent). */
export const texAn = (n: string, encre = "#FFE9B0", bord = "rgba(255,170,60,0.55)"): THREE.CanvasTexture => texture(`gla-an|${n}|${encre}`, 1024, 420, (c) => { c.clearRect(0, 0, 1024, 420); ecrire(c, n, 512, 222, 960, 380, encre, [bord, 16]); });
/** Rayons de lumière dorés en étoile (fond d'une page). */
const rayons = (c: Ctx, x: number, y: number, a: string, b: string): void => { for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 1400, (i / 24) * 6.2832, ((i + 1) / 24) * 6.2832); c.fill(); } };
/** Couverture du magazine inventé. */
export const texCouv = (): THREE.CanvasTexture => texture("gla-couv", 768, 1024, (c) => {
  c.save(); c.beginPath(); c.rect(0, 0, 768, 1024); c.clip(); rayons(c, 384, 640, "#16305E", "#1E3E78"); c.restore();
  c.fillStyle = "#F2C23A"; c.fillRect(0, 0, 768, 190); ecrire(c, "FOOTBALL", 384, 102, 700, 160, "#14203E");
  ecrire(c, "2020", 384, 262, 300, 96, "#FFFFFF");
  c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(384, 540, 168, 0, 7); c.fill(); c.fillStyle = "#1E222C"; for (let i = 0; i < 6; i++) { const a = i * 1.2566 - 1.57, r = i ? 128 : 0; c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(384 + Math.cos(a) * r + 52 * Math.cos(k * 1.2566 - 1.57 + (i ? 3.1416 : 0)), 540 + Math.sin(a) * r + 52 * Math.sin(k * 1.2566 - 1.57 + (i ? 3.1416 : 0))); c.fill(); }
  ecrire(c, "LE PLUS BEAU BUT", 384, 810, 700, 130, "#F2C23A"); ecrire(c, "DE L'HISTOIRE", 384, 926, 640, 110, "#FFFFFF"); user(c, 768, 1024, 4, 0.35);
});
/** Page intérieure : colonnes de texte grises (illisibles exprès) et, au choix, un cadre vide avec un point d'interrogation. */
export const texPage = (g: number, quest = false): THREE.CanvasTexture => texture(`gla-page|${g}|${quest}`, 768, 1024, (c) => {
  c.fillStyle = "#F8F4E8"; c.fillRect(0, 0, 768, 1024);
  if (quest) { c.fillStyle = "#1E3E78"; rr(c, 60, 70, 648, 520, 18); c.fill(); ecrire(c, "?", 384, 345, 400, 420, "#F2C23A"); } else { c.fillStyle = "#1E3E78"; c.fillRect(60, 70, 420, 40); }
  c.fillStyle = "rgba(50,46,60,0.42)"; for (let k = 0; k < 3; k++) for (let y = quest ? 640 : 170; y < 960; y += 26) c.fillRect(60 + k * 222, y, 204 - ((y * 13 + k * 31 + g * 7) % 60), 11);
  user(c, 768, 1024, 3 + g, 0.3);
});
/** Drap de pluie sur une vitre. */
export const texBuee = (): THREE.CanvasTexture => texture("gla-buee", 512, 512, (c) => { c.clearRect(0, 0, 512, 512); const G = c.createRadialGradient(256, 256, 10, 256, 256, 250); G.addColorStop(0, "rgba(235,242,255,0.75)"); G.addColorStop(0.55, "rgba(225,234,252,0.4)"); G.addColorStop(1, "rgba(220,230,250,0)"); c.fillStyle = G; c.fillRect(0, 0, 512, 512); });
/** Contrat posé sur la table : lignes grises, signature. */
export const texContrat = (k: number): THREE.CanvasTexture => texture(`gla-contrat|${Math.round(k * 10)}`, 700, 900, (c) => {
  c.fillStyle = "#FBF8F0"; c.fillRect(0, 0, 700, 900); ecrire(c, "CONTRAT", 350, 90, 420, 90, "#26304E"); c.fillStyle = "rgba(50,46,60,0.4)"; for (let y = 180; y < 620; y += 34) c.fillRect(70, y, 560 - ((y * 13) % 120), 12);
  ecrire(c, "2001", 170, 690, 200, 70, "#26304E", undefined, MAIN); c.strokeStyle = "#1E3AA8"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); const n = Math.round(60 * k); for (let i = 0; i <= n; i++) { const u = i / 60; c.lineTo(330 + 300 * u, 780 + 46 * Math.sin(u * 17) * (1 - 0.6 * u)); } c.stroke();
});
