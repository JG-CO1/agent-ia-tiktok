/** Lieu « stade98 » — textures au canevas : public des tribunes, affiches, télé, horloge, enseigne, tableau, faisceau. Aucun logo, aucune marque, aucun écusson. */
import type * as THREE from "three";
import { ecrire, rr, texture, user, type Ctx } from "../../../atelier/toile";

const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export type Public = "france" | "bresil" | "turin" | "euro" | "vide";
export const PEAUX = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#5E3C2A", "#E8B48C"];
export const HABITS: Record<Public, string[]> = {
  france: ["#2448B0", "#2E5AC8", "#F2F0EA", "#D8323A", "#1E3A8A", "#F2F0EA", "#3A6AD8", "#C8262E", "#4A4E5E", "#E8D8B0"],
  bresil: ["#F4D03A", "#F0C828", "#2E8A4E", "#F8DC5A", "#2E5AB8", "#F4D03A", "#3E9A5A"],
  turin: ["#F2F0EA", "#1E1E24", "#E8E4DA", "#2A2A30", "#8A8E98", "#F6F4EE", "#3A3A44"],
  euro: ["#2448B0", "#F2F0EA", "#E87A2A", "#2E6AC8", "#D8323A", "#F0A030", "#F2F0EA"],
  vide: ["#2A4A8A"],
};
/** Tribune pleine : `n` personnes par rang, `r` rangs ; `pose` 0 = assis, 1 et 2 = bras levés (deux temps). « vide » : sièges relevés. */
export const texPublic = (q: Public, n: number, r: number, pose: 0 | 1 | 2, g = 0): THREE.CanvasTexture => texture(`s98-pub|${q}|${n}|${r}|${pose}|${g}`, 1024, 512, (c) => {
  const w = 1024, h = 512, cw = w / n, ch = h / r, H = HABITS[q];
  c.fillStyle = q === "vide" ? "#5A6478" : "#1A2036"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < r; i++) {
    if (q === "vide") {
      c.fillStyle = "#6E7890"; c.fillRect(0, (i + 0.86) * ch, w, ch * 0.14);
      for (let j = 0; j < n; j++) { const s = g * 97 + i * 31 + j * 7; c.fillStyle = al(s) > 0.93 ? "#3E62A8" : "#2E4E92"; rr(c, (j + 0.14) * cw, (i + 0.2) * ch, cw * 0.72, ch * 0.6, cw * 0.12); c.fill(); c.fillStyle = "rgba(255,255,255,0.14)"; c.fillRect((j + 0.2) * cw, (i + 0.24) * ch, cw * 0.6, ch * 0.07); }
      continue;
    }
    for (let j = -1; j <= n; j++) {
      const s = g * 97 + i * 31 + ((j + n) % n) * 7, a = al(s), b = al(s * 3);
      if (a < 0.03) continue;
      const x = (j + 0.5 + (i % 2) * 0.4 + (b - 0.5) * 0.3) * cw, saut = pose ? (al(s * 5 + pose) - 0.3) * ch * 0.24 : 0, y = (i + 0.62) * ch - saut, te = cw * 0.42, peau = PEAUX[Math.floor(a * 0.999 * PEAUX.length)];
      c.fillStyle = H[Math.floor(b * 0.999 * H.length)]; rr(c, x - cw * 0.37, y, cw * 0.74, ch * 0.72, cw * 0.1); c.fill();
      if (pose && al(s * 11 + pose * 3) > 0.3) for (const m of [-1, 1]) { c.fillStyle = peau; c.save(); c.translate(x + m * cw * 0.34, y + ch * 0.1); c.rotate(m * (0.12 + 0.34 * al(s + m + pose))); rr(c, -cw * 0.08, -ch * 0.64, cw * 0.16, ch * 0.72, cw * 0.06); c.fill(); c.restore(); }
      c.fillStyle = peau; rr(c, x - te / 2, y - te * 0.86, te, te * 0.95, te * 0.16); c.fill();
      c.fillStyle = al(s * 13) > 0.75 ? "#8A5E34" : "#1E1614"; rr(c, x - te * 0.54, y - te * 1.06, te * 1.08, te * 0.36, te * 0.14); c.fill();
      c.fillStyle = "#241414"; for (const m of [-1, 1]) c.fillRect(x + m * te * 0.2 - te * 0.05, y - te * 0.52, te * 0.1, te * 0.14);
      if (pose) { c.fillStyle = "#5A1A1E"; c.fillRect(x - te * 0.17, y - te * 0.26, te * 0.34, te * 0.18); }
    }
    const G = c.createLinearGradient(0, i * ch, 0, (i + 1) * ch); G.addColorStop(0, "rgba(10,14,40,0)"); G.addColorStop(1, "rgba(10,14,40,0.28)"); c.fillStyle = G; c.fillRect(0, i * ch, w, ch);
  }
});
/** Faisceau de projecteur (blanc, transparent vers le bas et les bords). */
export const texFaisceau = (): THREE.CanvasTexture => texture("s98-fais", 256, 512, (c) => {
  c.clearRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y++) { const u = y / 512, l = 16 + 108 * u, a = 0.55 * (1 - u) ** 1.5; const G = c.createLinearGradient(128 - l, 0, 128 + l, 0); G.addColorStop(0, "rgba(255,255,255,0)"); G.addColorStop(0.5, `rgba(255,255,255,${a})`); G.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = G; c.fillRect(128 - l, y, 2 * l, 1); }
});
/** Bonhomme en blocs, de face, dessiné en aplats (affiches, écran). `ray` = rayures. */
function bonhomme(c: Ctx, x: number, y: number, e: number, peau: string, haut: string, bas: string, poil: string, ray?: string): void {
  const R = (a: number, b: number, w: number, h: number, k: string, r = 6) => { c.fillStyle = k; rr(c, x + a * e, y + b * e, w * e, h * e, r * e * 0.1); c.fill(); };
  R(-22, 60, 18, 46, bas); R(4, 60, 18, 46, bas); R(-22, 100, 20, 34, peau); R(4, 100, 20, 34, peau); R(-26, 130, 26, 12, "#16161A"); R(2, 130, 26, 12, "#16161A");
  R(-52, 2, 20, 56, haut); R(32, 2, 20, 56, haut); R(-51, 50, 18, 24, peau); R(33, 50, 18, 24, peau); R(-32, 0, 64, 64, haut);
  if (ray) for (const a of [-26, -4, 18]) R(a, 0, 9, 64, ray, 0);
  R(-26, -56, 52, 54, peau); R(-28, -62, 56, 16, poil); R(-16, -34, 8, 10, "#1A1616"); R(8, -34, 8, 10, "#1A1616"); R(-9, -16, 18, 5, "#7A3A32");
}
/** Affiche de joueur : silhouette rayée noir et blanc, prénom de scène en gros, rien d'autre. */
export const texAffiche = (nom: string, sous: string, fond: string, poil: string): THREE.CanvasTexture => texture(`s98-aff|${nom}|${sous}|${fond}|${poil}`, 768, 1024, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 768, 1024);
  c.save(); c.translate(384, 470); c.fillStyle = "rgba(255,255,255,0.16)"; for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -80); c.lineTo(900, 80); c.fill(); } c.restore();
  bonhomme(c, 384, 330, 3.4, "#E0B088", "#F6F4EE", "#F6F4EE", poil, "#16161A");
  c.fillStyle = "#16161A"; c.fillRect(0, 820, 768, 204); ecrire(c, nom, 384, 895, 700, 120, "#FFD84A"); ecrire(c, sous, 384, 980, 660, 50, "#FFFFFF");
  c.strokeStyle = "#F4EEDC"; c.lineWidth = 22; c.strokeRect(11, 11, 746, 1002); user(c, 768, 1024, 7, 0.5);
});
/** Écran de télé : terrain, joueurs bleus et jaunes, ballon ; `k` = instant (0..7). */
export const texTele = (k: number, but = false): THREE.CanvasTexture => texture(`s98-tele|${k}|${but}`, 640, 480, (c) => {
  c.fillStyle = "#3E8E3E"; c.fillRect(0, 0, 640, 480);
  for (let i = 0; i < 6; i += 2) { c.fillStyle = "#4A9E48"; c.fillRect(i * 110 - k * 6, 90, 110, 390); }
  c.fillStyle = "#2A3050"; c.fillRect(0, 0, 640, 96); for (let i = 0; i < 60; i++) { c.fillStyle = ["#2E5AC8", "#F2F0EA", "#D8323A", "#F4D03A"][i % 4]; c.fillRect(al(i) * 640, al(i * 3) * 80, 12, 14); }
  c.strokeStyle = "#F4F6F0"; c.lineWidth = 6; c.strokeRect(330, 150, 420, 250); c.beginPath(); c.moveTo(0, 104); c.lineTo(640, 104); c.stroke();
  if (but) { bonhomme(c, 320, 210, 1.9, "#E0B088", "#2448B0", "#F6F4EE", "#2A1E18"); }
  else { bonhomme(c, 220 + k * 14, 250, 0.85, "#E0B088", "#2448B0", "#F6F4EE", "#2A1E18"); bonhomme(c, 380 + k * 9, 220, 0.8, "#A06A44", "#F4D03A", "#2E5AB8", "#16100E"); bonhomme(c, 520 - k * 10, 300, 0.9, "#7A5038", "#2448B0", "#F6F4EE", "#16100E"); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(300 + k * 16, 350 - Math.abs(Math.sin(k)) * 40, 13, 0, 7); c.fill(); }
  c.fillStyle = "rgba(255,255,255,0.05)"; for (let y = 0; y < 480; y += 6) c.fillRect(0, y, 640, 2);
});
/** Horloge ronde de rue : `h` heures, `mn` minutes. */
export const texHorloge = (h: number, mn: number): THREE.CanvasTexture => texture(`s98-horl|${h}|${mn}`, 512, 512, (c) => {
  c.clearRect(0, 0, 512, 512); c.fillStyle = "#FFF6DC"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.strokeStyle = "#1E2430"; c.lineWidth = 18; c.beginPath(); c.arc(256, 256, 240, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.lineWidth = i % 3 ? 10 : 20; c.beginPath(); c.moveTo(256 + Math.sin(a) * 214, 256 - Math.cos(a) * 214); c.lineTo(256 + Math.sin(a) * (i % 3 ? 190 : 172), 256 - Math.cos(a) * (i % 3 ? 190 : 172)); c.stroke(); }
  const main = (a: number, l: number, e: number) => { c.lineWidth = e; c.lineCap = "round"; c.beginPath(); c.moveTo(256 - Math.sin(a) * 30, 256 + Math.cos(a) * 30); c.lineTo(256 + Math.sin(a) * l, 256 - Math.cos(a) * l); c.stroke(); };
  main(((h % 12) + mn / 60) * (Math.PI / 6), 118, 26); main((mn * Math.PI) / 30, 176, 16); c.fillStyle = "#C8323A"; c.beginPath(); c.arc(256, 256, 16, 0, 7); c.fill();
});
/** Enseigne peinte ou lumineuse, un mot. */
export const texEnseigne = (mot: string, fond: string, encre: string, bord = "#E8C878"): THREE.CanvasTexture => texture(`s98-ens|${mot}|${fond}|${encre}`, 1024, 220, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, 1024, 220); c.strokeStyle = bord; c.lineWidth = 10; rr(c, 14, 14, 996, 192, 26); c.stroke(); ecrire(c, mot, 512, 116, 900, 150, encre);
});
/** Ardoise du menu. */
export const texArdoise = (): THREE.CanvasTexture => texture("s98-ardoise", 384, 512, (c) => {
  c.fillStyle = "#22282A"; c.fillRect(0, 0, 384, 512); ecrire(c, "MENU", 192, 70, 300, 80, "#F4EEDC"); c.strokeStyle = "rgba(244,238,220,0.75)"; c.lineWidth = 6;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(50, 150 + i * 48); c.lineTo(220 + 60 * al(i), 150 + i * 48 + 4 * al(i * 3)); c.moveTo(300, 150 + i * 48); c.lineTo(340, 150 + i * 48); c.stroke(); }
});
/** Grand écran du stade : une ou deux lignes, points de lumière. */
export const texGrandEcran = (l: string[], couleur = "#FFFFFF", fond = "#0E1A3E"): THREE.CanvasTexture => texture(`s98-ecr|${l.join("|")}|${couleur}|${fond}`, 1024, 384, (c) => {
  c.fillStyle = fond; rr(c, 0, 0, 1024, 384, 24); c.fill(); const dy = 340 / l.length; l.forEach((x, i) => ecrire(c, x, 512, 24 + dy * (i + 0.5), 930, Math.min(210, dy * 0.82), i ? "#FFD84A" : couleur));
});
