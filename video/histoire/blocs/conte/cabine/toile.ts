/** « Cabine » — textures dessinées au canevas (aucune image externe, aucun logo) : les PHOTOS de la bande (vraies petites scènes), les feuilles au feutre, panneaux, horloge, ombre. */
import * as THREE from "three";
import type { Face } from "../rires/histoire";
import { texVisage } from "../rires/toile";
import { MAIN, POLICE, ecrire, rr, texture, type Ctx } from "../atelier/toile";

const PI = Math.PI;
const al = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ell = (c: Ctx, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, PI * 2); c.fill(); };
const plein = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { rr(c, x, y, w, h, r); c.fill(); };

// ------------------------------------------------------------------ Les couleurs des gens (partagées avec les personnages 3D)
export const COUL = {
  peau: "#F2C49C", poil: "#7A4A26", iris: "#4E7A3C", creme: "#F6EFDF",
  leoBonnet: "#2FAE50", leoParka: "#2E6FD6", enzoBonnet: "#FFCB1A", enzoParka: "#F0761C", jean: "#3B4A70", basket: "#D8202C", lacet: "#FFD61E",
  papaPeau: "#E8B48C", papaPoil: "#5A3A22", papaHaut: "#4C6B4E", papaEcharpe: "#D8A23A", mamanPeau: "#F2C6A2", mamanPoil: "#8A4A26", mamanHaut: "#C8283A", mamanCol: "#F2E2CC",
};
export type Qui = "leo" | "enzo" | "papa" | "maman";
/** Un buste dans une photo : (x, y) = centre du visage en fraction de la photo, `s` = taille du visage, `r` = penché. */
export type Buste = { q: Qui; x: number; y: number; s: number; r?: number; f: Face; ouv?: number; /** main levée du côté droit (+1) ou gauche (−1) de l'image, angle */ main?: [1 | -1, number]; /** texte de la feuille tenue */ feuille?: string; chapeau?: boolean };
export type Photo = { cle: string; gens: Buste[]; /** teinte de la photo */ chaud?: boolean };

const fonce = (c: string, k: number) => { const n = parseInt(c.slice(1), 16), v = (x: number) => Math.max(0, Math.min(255, Math.round(x * k))); return `rgb(${v((n >> 16) & 255)},${v((n >> 8) & 255)},${v(n & 255)})`; };
function buste(c: Ctx, W: number, b: Buste): void {
  const s = b.s * W, S = { leo: [COUL.peau, COUL.poil, COUL.leoParka, COUL.leoBonnet], enzo: [COUL.peau, COUL.poil, COUL.enzoParka, COUL.enzoBonnet], papa: [COUL.papaPeau, COUL.papaPoil, COUL.papaHaut, COUL.papaEcharpe], maman: [COUL.mamanPeau, COUL.mamanPoil, COUL.mamanHaut, COUL.mamanCol] }[b.q];
  const [peau, poil, haut, acc] = S, enfant = b.q === "leo" || b.q === "enzo";
  c.save();
  c.translate(b.x * W, b.y * W);
  c.rotate(b.r ?? 0);
  // buste : épaules, manches, bande claire de la parka
  c.fillStyle = fonce(haut, 0.72); plein(c, -s * 1.08, s * 0.66, s * 2.16, s * 2.6, s * 0.2);
  c.fillStyle = haut; plein(c, -s * 0.66, s * 0.6, s * 1.32, s * 2.7, s * 0.12);
  c.fillStyle = "rgba(255,255,255,0.14)"; plein(c, -s * 0.62, s * 0.64, s * 0.3, s * 2.4, s * 0.1);
  if (enfant) { c.fillStyle = COUL.creme; c.fillRect(-s * 0.12, s * 0.6, s * 0.24, s * 2.6); c.fillStyle = "#AEB4BE"; for (const x of [-0.16, 0.12]) c.fillRect(s * x, s * 0.6, s * 0.04, s * 2.6); }
  c.fillStyle = fonce(peau, 0.86); c.fillRect(-s * 0.19, s * 0.4, s * 0.38, s * 0.3);
  if (b.q === "maman") { c.fillStyle = fonce(poil, 0.82); plein(c, -s * 0.66, -s * 0.56, s * 1.32, s * 1.75, s * 0.2); }
  if (b.q === "papa" || b.q === "maman") { c.fillStyle = acc; plein(c, -s * 0.5, s * 0.52, s, s * 0.32, s * 0.12); if (b.q === "papa") plein(c, s * 0.06, s * 0.66, s * 0.3, s * 0.9, s * 0.08); }
  // tête : visage carré, le même dessin que les personnages 3D
  for (const x of [-1, 1]) { c.fillStyle = fonce(peau, 0.9); plein(c, x * s * 0.52 - s * 0.06, -s * 0.12, s * 0.12, s * 0.26, s * 0.05); }
  const im = texVisage({ peau, yeux: b.f.yeux, regard: b.f.regard, sourcils: b.f.sourcils, bouche: b.f.bouche, ouv: b.ouv, traits: b.f.traits, poil, iris: b.q === "papa" ? "#5A4030" : b.q === "maman" ? "#4A6A8A" : COUL.iris, larmes: b.f.larmes }).image as CanvasImageSource;
  c.save(); rr(c, -s / 2, -s / 2, s, s, s * 0.07); c.clip(); c.drawImage(im, -s / 2, -s / 2, s, s); c.restore();
  c.fillStyle = fonce(peau, 0.93); plein(c, -s * 0.075, s * 0.05, s * 0.15, s * 0.14, s * 0.04);
  if (b.q === "papa") {
    c.fillStyle = poil; plein(c, -s * 0.52, -s * 0.62, s * 1.04, s * 0.26, s * 0.08); plein(c, -s * 0.52, -s * 0.5, s * 0.1, s * 0.5, 4); plein(c, s * 0.42, -s * 0.5, s * 0.1, s * 0.5, 4);
    plein(c, -s * 0.52, s * 0.12, s * 0.14, s * 0.42, s * 0.05); plein(c, s * 0.38, s * 0.12, s * 0.14, s * 0.42, s * 0.05); plein(c, -s * 0.5, s * 0.4, s, s * 0.22, s * 0.08); plein(c, -s * 0.27, s * 0.13, s * 0.54, s * 0.085, s * 0.04);
  } else if (b.q === "maman") {
    c.fillStyle = poil; plein(c, -s * 0.56, -s * 0.66, s * 1.12, s * 0.3, s * 0.12); plein(c, -s * 0.58, -s * 0.5, s * 0.15, s * 1.4, s * 0.06); plein(c, s * 0.43, -s * 0.5, s * 0.15, s * 1.4, s * 0.06);
  } else {
    // mèches, puis le bonnet : maille, revers crème, pompon
    c.fillStyle = poil; for (let i = 0; i < 5; i++) plein(c, -s * 0.44 + i * s * 0.18, -s * 0.46, s * 0.17, s * (0.17 + 0.05 * al(i + 2)), s * 0.04);
    c.fillStyle = COUL.creme; ell(c, 0, -s * 1.06, s * 0.2, s * 0.19);
    c.fillStyle = acc; plein(c, -s * 0.6, -s * 0.95, s * 1.2, s * 0.5, s * 0.14);
    c.fillStyle = "rgba(0,0,0,0.13)"; for (let i = 0; i < 7; i++) c.fillRect(-s * 0.5 + i * s * 0.165, -s * 0.9, s * 0.035, s * 0.38);
    c.fillStyle = COUL.creme; plein(c, -s * 0.64, -s * 0.6, s * 1.28, s * 0.2, s * 0.06);
    c.fillStyle = "rgba(120,90,50,0.18)"; for (let i = 0; i < 11; i++) c.fillRect(-s * 0.58 + i * s * 0.112, -s * 0.58, s * 0.03, s * 0.16);
  }
  if (b.chapeau) { c.fillStyle = "#E84A9A"; c.beginPath(); c.moveTo(-s * 0.3, -s * 0.9); c.lineTo(s * 0.3, -s * 0.9); c.lineTo(0, -s * 1.7); c.closePath(); c.fill(); c.fillStyle = "#FFE04A"; ell(c, 0, -s * 1.7, s * 0.11, s * 0.11); }
  if (b.main) {
    const [k, a] = b.main;
    c.save(); c.translate(k * s * 0.86, s * 0.95); c.rotate(k * a);
    c.fillStyle = fonce(haut, 0.9); plein(c, -s * 0.24, -s * 1.15, s * 0.48, s * 1.3, s * 0.14);
    c.fillStyle = COUL.creme; plein(c, -s * 0.26, -s * 1.24, s * 0.52, s * 0.17, s * 0.05);
    c.fillStyle = peau; plein(c, -s * 0.22, -s * 1.62, s * 0.44, s * 0.42, s * 0.09);
    for (let i = 0; i < 4; i++) plein(c, -s * 0.24 + i * s * 0.125, -s * 1.98, s * 0.105, s * 0.44, s * 0.05);
    plein(c, -k * s * 0.38 - s * 0.05, -s * 1.6, s * 0.2, s * 0.13, s * 0.05);
    c.restore();
  }
  c.restore();
  if (b.feuille) {
    // la feuille devant lui, tenue par les bords
    const l = s * 1.9, h = s * 1.12, y = b.y * W + s * 1.2;
    c.save(); c.translate(b.x * W, y); c.rotate(-0.04 + (b.r ?? 0) * 0.5);
    c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(-l / 2 + 6, -h / 2 + 8, l, h);
    c.fillStyle = "#FFFFFF"; c.fillRect(-l / 2, -h / 2, l, h);
    ecrire(c, b.feuille, 0, h * 0.03, l * 0.84, h * 0.86, "#15151C", undefined, MAIN);
    for (const k of [-1, 1]) { c.fillStyle = fonce(haut, 0.95); plein(c, k * (l / 2 + s * 0.16) - s * 0.2, h * 0.16, s * 0.4, s * 1.2, s * 0.1); c.fillStyle = peau; plein(c, k * (l / 2 + s * 0.02) - s * 0.17, -s * 0.2, s * 0.34, s * 0.4, s * 0.1); }
    c.restore();
  }
}
/** Une photo de la bande, 640 × 640 : rideau rouge à plis, flash de face, les gens. */
export function texPhoto(p: Photo): THREE.CanvasTexture {
  return texture(`cab-photo|${p.cle}`, 640, 640, (c) => {
    const W = 640;
    c.fillStyle = "#B4202A"; c.fillRect(0, 0, W, W);
    for (let i = 0; i < 11; i++) {
      const x = (i / 11) * W, l = W / 11, g = c.createLinearGradient(x, 0, x + l, 0);
      g.addColorStop(0, "#7E1019"); g.addColorStop(0.45, "#D83A40"); g.addColorStop(0.75, "#C02630"); g.addColorStop(1, "#7E1019");
      c.fillStyle = g; c.fillRect(x, 0, l + 1, W);
    }
    const G = c.createRadialGradient(W / 2, W * 0.42, W * 0.1, W / 2, W * 0.5, W * 0.78);
    G.addColorStop(0, "rgba(255,236,214,0.34)"); G.addColorStop(0.6, "rgba(255,236,214,0.06)"); G.addColorStop(1, "rgba(30,0,10,0.42)");
    c.fillStyle = G; c.fillRect(0, 0, W, W);
    for (const b of p.gens) buste(c, W, b);
    // patine : léger voile chaud, reflet en biais
    c.fillStyle = p.chaud ? "rgba(255,190,90,0.14)" : "rgba(255,255,255,0.04)"; c.fillRect(0, 0, W, W);
    const R = c.createLinearGradient(0, 0, W, W); R.addColorStop(0, "rgba(255,255,255,0.2)"); R.addColorStop(0.22, "rgba(255,255,255,0)"); R.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = R; c.fillRect(0, 0, W, W);
  });
}

// ------------------------------------------------------------------ Les bandes
const F = (yeux: Face["yeux"], sourcils: Face["sourcils"], bouche: Face["bouche"], regard: [number, number] = [0, 0], traits: Face["traits"] = ["joues"]): Face => ({ yeux, sourcils, bouche, regard, traits });
const NEUTRE = F("normal", "doux", "doux"), RIRE = F("joie", "haut", "rire"), LANGUE = F("plisse", "haut", "langue"), OH = F("grand", "haut", "o"), SOUR = F("normal", "haut", "sourire");
const duo = (cle: string, a: Partial<Buste>, b: Partial<Buste>, chaud = false): Photo => ({ cle, chaud, gens: [{ q: "enzo", x: 0.72, y: 0.47, s: 0.35, f: NEUTRE, ...b }, { q: "leo", x: 0.29, y: 0.52, s: 0.37, f: NEUTRE, ...a }] });
export type Bande = "deux" | "coucou" | "retourne" | "quatre" | "s0" | "s1" | "s2" | "s3" | "s4" | "s5";
const p4 = (cle: string, f: Face[], r: number): Photo => ({ cle, gens: [
  { q: "papa", x: 0.25, y: 0.3, s: 0.32, r: 0.1 + r, f: f[0], ouv: 1 }, { q: "maman", x: 0.75, y: 0.31, s: 0.31, r: -0.1 + r, f: f[1], ouv: 1 },
  { q: "leo", x: 0.28, y: 0.72, s: 0.34, r: 0.08 - r, f: f[2], ouv: 1 }, { q: "enzo", x: 0.72, y: 0.71, s: 0.34, r: -0.08 - r, f: f[3], ouv: 1 }] });
export const BANDES: Record<Bande, Photo[]> = {
  deux: [duo("d0", {}, {}), duo("d1", { f: SOUR, r: 0.06 }, { f: SOUR, r: -0.06 }), duo("d2", { f: LANGUE, r: -0.08 }, { f: LANGUE, r: 0.08 }), duo("d3", { f: OH }, { f: OH })],
  coucou: [duo("d0", {}, {}), duo("c1", { x: 0.25, f: NEUTRE }, { x: 0.66, y: 0.5, f: F("joie", "haut", "rire"), ouv: 1, main: [1, 0.05] }), duo("c2", { x: 0.24, f: SOUR }, { x: 0.64, y: 0.48, f: SOUR, main: [1, 0.3] }), duo("c3", { x: 0.25, f: OH }, { x: 0.66, f: LANGUE, main: [1, -0.05] })],
  retourne: (["RE", "TOUR", "NE", "TOI"] as const).map((s, i) => ({ cle: `r${i}`, gens: [{ q: "leo" as const, x: 0.17 - 0.03 * i, y: 0.56 + 0.06 * i, s: 0.33, f: [NEUTRE, SOUR, LANGUE, NEUTRE][i] }, { q: "enzo" as const, x: 0.62 - 0.03 * i, y: 0.33 - 0.01 * i, s: 0.31 + 0.055 * i, f: [F("normal", "haut", "pince"), F("grand", "haut", "ferme"), F("grand", "inquiet", "o"), F("grand", "haut", "force")][i], feuille: s }] })),
  quatre: [p4("q0", [RIRE, SOUR, LANGUE, OH], 0), p4("q1", [LANGUE, RIRE, OH, RIRE], 0.05), p4("q2", [OH, LANGUE, RIRE, LANGUE], -0.05), p4("q3", [RIRE, RIRE, RIRE, RIRE], 0.03)],
  // les souvenirs qui tourbillonnent
  s0: [duo("s00", { f: RIRE, chapeau: true, y: 0.6, s: 0.32 }, { f: RIRE, chapeau: true, y: 0.6, s: 0.32 }, true), duo("s01", { f: LANGUE }, { f: OH }, true), duo("s02", { r: 0.2, f: RIRE }, { r: -0.2, f: RIRE }, true), duo("s03", { f: OH }, { f: LANGUE, main: [1, 0.2] }, true)],
  s1: [p4("q1", [LANGUE, RIRE, OH, RIRE], 0.05), duo("s11", { s: 0.44, y: 0.6 }, { f: RIRE }, true), p4("q3", [RIRE, RIRE, RIRE, RIRE], 0.03), duo("d2", { f: LANGUE, r: -0.08 }, { f: LANGUE, r: 0.08 })],
  s2: [duo("s20", { f: F("ferme", "triste", "triste") }, { f: RIRE }, true), duo("s21", { f: RIRE, main: [-1, 0.2] }, { f: RIRE, main: [1, 0.2] }, true), duo("d1", { f: SOUR, r: 0.06 }, { f: SOUR, r: -0.06 }), duo("s23", { r: -0.25 }, { r: -0.25 }, true)],
  s3: [duo("s30", { s: 0.28, y: 0.62, f: OH }, { s: 0.28, y: 0.62, f: OH }, true), duo("s31", { s: 0.28, y: 0.62, f: RIRE }, { s: 0.28, y: 0.6, f: SOUR }, true), duo("s32", { s: 0.28, y: 0.64, f: LANGUE }, { s: 0.28, y: 0.6, f: RIRE }, true), duo("d3", { f: OH }, { f: OH })],
  s4: [duo("s40", { f: SOUR, chapeau: true, y: 0.62, s: 0.3 }, { f: OH, chapeau: true, y: 0.62, s: 0.3 }, true), p4("q2", [OH, LANGUE, RIRE, LANGUE], -0.05), duo("s02", { r: 0.2, f: RIRE }, { r: -0.2, f: RIRE }, true), duo("d0", {}, {})],
  s5: [duo("s01", { f: LANGUE }, { f: OH }, true), duo("s21", { f: RIRE, main: [-1, 0.2] }, { f: RIRE, main: [1, 0.2] }, true), p4("q0", [RIRE, SOUR, LANGUE, OH], 0), duo("s50", { f: RIRE, x: 0.4 }, { f: RIRE, x: 0.62 }, true)],
};
/** Bande entière en une seule petite texture (confettis). Rapport 1 : 3,8. */
export function texBande(k: Bande): THREE.CanvasTexture {
  return texture(`cab-bande|${k}`, 220, 838, (c) => {
    c.fillStyle = "#FBF8F0"; c.fillRect(0, 0, 220, 838);
    BANDES[k].forEach((p, i) => c.drawImage(texPhoto(p).image as CanvasImageSource, 13, 14 + i * 206, 194, 194));
  });
}

/** Le « 2 » de la pièce : fond transparent, rond d'or. */
export const texDeux = (): THREE.CanvasTexture => texture("cab-deux", 128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.fillStyle = "#EDC24A"; c.beginPath(); c.arc(64, 64, 60, 0, 6.3); c.fill(); ecrire(c, "2", 64, 68, 90, 96, "#7A500C"); });
/** Dos de la bande : papier photo gris-mauve, petits appareils imprimés en filigrane (jamais une plaque blanche). */
export const texDos = (): THREE.CanvasTexture => texture("cab-dos", 220, 838, (c) => {
  c.fillStyle = "#878DA4"; c.fillRect(0, 0, 220, 838); c.fillStyle = "#737A93";
  for (let j = 0; j < 12; j++) for (let i = 0; i < 3; i++) { const x = 36 + i * 74 + (j % 2 ? 0 : -18), y = 40 + j * 70; c.fillRect(x - 17, y - 10, 34, 24); c.fillRect(x - 7, y - 16, 14, 8); c.fillStyle = "#878DA4"; c.beginPath(); c.arc(x, y + 2, 7, 0, 6.3); c.fill(); c.fillStyle = "#737A93"; }
  c.strokeStyle = "#737A93"; c.lineWidth = 6; c.strokeRect(6, 6, 208, 826);
});
// ------------------------------------------------------------------ Feuilles, panneaux
/** Feuille de cahier et gros feutre noir. Rapport 0,62. */
export const texFeuille = (s: string): THREE.CanvasTexture => texture(`cab-feuille|${s}`, 768, 476, (c) => {
  c.fillStyle = "#FDFCF6"; c.fillRect(0, 0, 768, 476);
  c.strokeStyle = "rgba(110,160,220,0.35)"; c.lineWidth = 3; for (let y = 60; y < 476; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(768, y); c.stroke(); }
  c.strokeStyle = "rgba(230,90,100,0.5)"; c.beginPath(); c.moveTo(84, 0); c.lineTo(84, 476); c.stroke();
  ecrire(c, s, 384, 250, 640, 400, "#14141C", ["#14141C", 10], MAIN);
});
export const texTexte = (cle: string, w: number, h: number, fond: string, lignes: Array<[string, number, string]>, o: { bord?: string; main?: boolean } = {}): THREE.CanvasTexture => texture(`cab-txt|${cle}`, w, h, (c) => {
  c.fillStyle = fond; c.fillRect(0, 0, w, h);
  if (o.bord) { c.strokeStyle = o.bord; c.lineWidth = Math.min(w, h) * 0.05; rr(c, w * 0.03, h * 0.03, w * 0.94, h * 0.94, Math.min(w, h) * 0.08); c.stroke(); }
  const S = lignes.reduce((a, l) => a + l[1], 0); let y = h * 0.06;
  for (const [s, k, col] of lignes) { const dh = (h * 0.88 * k) / S; if (s) ecrire(c, s, w / 2, y + dh / 2, w * 0.84, dh * 0.82, col, undefined, o.main ? MAIN : POLICE); y += dh; }
});
/** Panneau des départs : lignes jaunes sur noir ; aucune compagnie. */
export const texDeparts = (): THREE.CanvasTexture => texture("cab-departs", 1024, 640, (c) => {
  c.fillStyle = "#12161F"; c.fillRect(0, 0, 1024, 640);
  c.fillStyle = "#1F5AA8"; c.fillRect(0, 0, 1024, 100);
  c.font = `900 66px ${POLICE}`; c.textBaseline = "middle"; c.textAlign = "left"; c.fillStyle = "#FFFFFF"; c.fillText("DÉPARTS", 36, 54);
  const L = [["10:12", "LILLE", "3"], ["10:20", "NICE", "7"], ["10:34", "NANTES", "5"], ["10:41", "LYON", "1"], ["10:55", "BREST", "9"], ["11:08", "TOURS", "4"]];
  L.forEach(([h, v, q], i) => { const y = 148 + i * 84; c.fillStyle = i % 2 ? "#1A2030" : "#141924"; c.fillRect(0, y - 42, 1024, 84); c.font = `800 56px ${POLICE}`; c.fillStyle = "#FFD23A"; c.fillText(h, 36, y + 2); c.fillStyle = "#FFFFFF"; c.fillText(v, 270, y + 2); c.strokeStyle = "#FFFFFF"; c.lineWidth = 5; c.strokeRect(890, y - 32, 74, 62); c.textAlign = "center"; c.fillText(q, 927, y + 3); c.textAlign = "left"; });
});
export const texHorloge = (): THREE.CanvasTexture => texture("cab-horloge", 512, 512, (c) => {
  c.fillStyle = "#FBFAF4"; c.beginPath(); c.arc(256, 256, 250, 0, PI * 2); c.fill();
  c.strokeStyle = "#1E2430"; c.lineWidth = 16; c.beginPath(); c.arc(256, 256, 244, 0, PI * 2); c.stroke();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * PI * 2, g = i % 5 === 0; c.lineWidth = g ? 14 : 5; c.beginPath(); c.moveTo(256 + Math.sin(a) * 222, 256 - Math.cos(a) * 222); c.lineTo(256 + Math.sin(a) * (g ? 178 : 206), 256 - Math.cos(a) * (g ? 178 : 206)); c.stroke(); }
});
/** Ombre portée d'un enfant à bonnet (une main levée si `m`), sur le rideau. */
export const texOmbre = (m: boolean): THREE.CanvasTexture => texture(`cab-ombre|${m}`, 256, 384, (c) => {
  c.clearRect(0, 0, 256, 384); c.filter = "blur(9px)"; c.fillStyle = "rgba(20,0,16,0.86)";
  plein(c, 66, 96, 96, 100, 14); plein(c, 54, 62, 120, 60, 18); ell(c, 114, 52, 20, 18); plein(c, 30, 204, 168, 190, 30);
  if (m) { plein(c, 176, 90, 40, 170, 18); plein(c, 170, 50, 52, 60, 14); }
  c.filter = "none";
});
export const texHaloDe = (rvb: string): THREE.CanvasTexture => texture(`cab-halo|${rvb}`, 256, 256, (c) => {
  const g = c.createRadialGradient(128, 128, 4, 128, 128, 128); g.addColorStop(0, `rgba(${rvb},0.95)`); g.addColorStop(0.35, `rgba(${rvb},0.42)`); g.addColorStop(1, `rgba(${rvb},0)`);
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
});
export const texBlanc = (): THREE.CanvasTexture => texture("cab-blanc", 8, 8, (c) => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 8, 8); });
/** Cadre blanc d'une photo collé au bord de l'image (centre transparent). */
export const texCadre = (): THREE.CanvasTexture => texture("cab-cadre", 540, 960, (c) => {
  c.clearRect(0, 0, 540, 960); c.fillStyle = "#FBF8F0"; c.beginPath(); c.rect(0, 0, 540, 960); c.roundRect?.(20, 20, 500, 920, 8); c.fill("evenodd");
  const g = c.createLinearGradient(0, 0, 540, 500); g.addColorStop(0, "rgba(255,255,255,0.24)"); g.addColorStop(0.3, "rgba(255,255,255,0.02)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(20, 20, 500, 920);
});
/** Paysage d'hiver qui défile derrière la fenêtre du train (se raccorde bord à bord). */
export const texPaysage = (): THREE.CanvasTexture => texture("cab-paysage", 1024, 512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#8EC4EE"); g.addColorStop(0.55, "#E6F1F6"); g.addColorStop(1, "#F4F2E6"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  const col = (y: number, a: number, k: number, coul: string) => { c.fillStyle = coul; c.beginPath(); c.moveTo(0, 512); for (let x = 0; x <= 1024; x += 16) c.lineTo(x, y - a * Math.sin((x / 1024) * PI * 2 * k) - a * 0.5 * Math.sin((x / 1024) * PI * 4 * k + 1)); c.lineTo(1024, 512); c.fill(); };
  col(300, 34, 2, "#A8C4D8"); col(350, 22, 3, "#9CBE8E"); col(410, 14, 2, "#7CA868");
  for (let i = 0; i < 14; i++) { const x = 40 + i * 70 + 20 * al(i), y = 398 + 24 * al(i * 3); c.fillStyle = "#4A6E46"; ell(c, x, y - 22, 20, 28); c.fillStyle = "#5A3E2A"; c.fillRect(x - 3, y, 6, 18); }
  c.fillStyle = "#F2E6D2"; c.fillRect(560, 350, 70, 46); c.fillStyle = "#C8503C"; c.beginPath(); c.moveTo(550, 352); c.lineTo(595, 318); c.lineTo(640, 352); c.fill();
});
