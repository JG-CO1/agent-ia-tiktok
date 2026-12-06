/**
 * Lieu « quartier » — géométrie fixe, fusionnée par zones (une géométrie par teinte d'éclairage) :
 *   sol   : chaussée, trottoirs, façades colorées, toits, lampadaires (fûts), arbres, voitures, collines, maison rouge (enveloppe) ;
 *   fen   : fenêtres allumées des maisons ordinaires ;
 *   lum   : têtes de lampadaires, lampes de porche ;
 *   salon : intérieur de la maison à la porte rouge (éclairé / éteint d'un coup) ;
 *   lot   : la maison qui a disparu (n'existe que dans le flash de la tempête : géométrie à part, à opacité variable) ;
 *   donnees : positions des lampadaires, fenêtres allumées, portes.
 */
import * as THREE from "three";
import { Batisseur } from "../../../../geo";
import { PI, alea, loc, MAISONS, LAMPES, ROUGE, TERRAIN, VOISIN, Z_FAC, Z_CHAUSSEE, H_LAMPE, PORTE, SALON, type Maison, type V3 } from "./repere";

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

type Trou = [number, number, number, number];
/** Mur plein percé de trous rectangulaires (x0, x1, y0, y1), sans trous superposés en x. */
function mur(b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, trous: Trou[] = []) {
  const T = [...trous].sort((a, d) => a[0] - d[0]);
  let cx = x0;
  for (const t of T) {
    if (t[0] > cx) bx(b, cx, t[0], y0, y1, z0, z1, c);
    if (t[2] > y0) bx(b, t[0], t[1], y0, t[2], z0, z1, c);
    if (t[3] < y1) bx(b, t[0], t[1], t[3], y1, z0, z1, c);
    cx = t[1];
  }
  if (cx < x1) bx(b, cx, x1, y0, y1, z0, z1, c);
}

/** Les bâtisseurs avancent ensemble dans le même repère local. */
class Ens {
  constructor(public b: Batisseur, public L: Batisseur, public A: Batisseur, public I: Batisseur) {}
  dans(p: V3, ry: number, f: () => void) {
    this.b.dans(p, ry, () => this.L.dans(p, ry, () => this.A.dans(p, ry, () => this.I.dans(p, ry, f))));
  }
}

export const C = {
  herbe: "#35603F",
  herbeC: "#4A7A4C",
  asphalte: "#34364A",
  trottoir: "#8C8A9A",
  joint: "#767486",
  bordure: "#B4AFA8",
  vitre: "#243050",
  chaud: "#FFD27A",
  cadre: "#F2EBDD",
  porte: ["#2F4A7A", "#3F7A5A", "#7A4A2F", "#6A3A6A", "#1F5F6A", "#B8793A"],
};

export type Fenetre = { p: V3; ry: number; hw: number; h: number; maison: number; rouge: boolean };
export type DonneesQuartier = { lampes: V3[]; fenetres: Fenetre[]; portes: Array<{ p: V3; ry: number; maison: number }>; arbres: V3[] };
export type ZonesQuartier = { sol: THREE.BufferGeometry; fen: THREE.BufferGeometry; lum: THREE.BufferGeometry; salon: THREE.BufferGeometry; lot: THREE.BufferGeometry; lotFen: THREE.BufferGeometry; donnees: DonneesQuartier };

const sig = (i: number) => (alea(i) > 0.5 ? 1 : -1);

function fenetre(E: Ens, d: DonneesQuartier, o: { x: number; y0: number; y1: number; hw: number; lit: boolean; volet: string; maison: number; p: V3; ry: number; cadre?: string }) {
  const { x, y0, y1, hw } = o;
  const f = loc(o.p, o.ry);
  const cadre = o.cadre ?? C.cadre;
  bx(E.b, x - hw - 0.2, x + hw + 0.2, y0 - 0.2, y1 + 0.2, 0, 0.12, cadre);
  bx(E.b, x - hw, x + hw, y0, y1, 0.06, 0.18, C.vitre);
  if (o.lit) {
    bx(E.A, x - hw + 0.1, x + hw - 0.1, y0 + 0.1, y1 - 0.1, 0.14, 0.24, C.chaud);
    // rideaux : deux bandes sombres sur les côtés
    bx(E.b, x - hw + 0.1, x - hw + 0.55, y0 + 0.1, y1 - 0.1, 0.24, 0.34, "#B8624A");
    bx(E.b, x + hw - 0.55, x + hw - 0.1, y0 + 0.1, y1 - 0.1, 0.24, 0.34, "#B8624A");
    d.fenetres.push({ p: f(x, (y0 + y1) / 2, 0.4), ry: o.ry, hw, h: y1 - y0, maison: o.maison, rouge: false });
  }
  bx(E.b, x - 0.05, x + 0.05, y0, y1, 0.18, 0.28, cadre);
  bx(E.b, x - hw, x + hw, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, 0.18, 0.28, cadre);
  // volets
  bx(E.b, x - hw - 0.2 - 0.62, x - hw - 0.2, y0 - 0.2, y1 + 0.2, 0, 0.14, o.volet);
  bx(E.b, x + hw + 0.2, x + hw + 0.2 + 0.62, y0 - 0.2, y1 + 0.2, 0, 0.14, o.volet);
  // appui et jardinière fleurie
  bx(E.b, x - hw - 0.4, x + hw + 0.4, y0 - 0.4, y0 - 0.2, 0, 0.55, "#C9C0B0");
}

/** Maison ordinaire du quartier, façade vers +z local (z = 0 sur la façade, le corps part vers -z). */
function maisonStd(E: Ens, d: DonneesQuartier, m: Maison, idx: number, p: V3, ry: number, lit: (k: number) => boolean) {
  const { w, d: prof, h, seed } = m;
  const f = loc(p, ry);
  E.dans(p, ry, () => {
    bx(E.b, -w / 2, w / 2, 0, h, -prof, 0, m.mur);
    bx(E.b, -w / 2 - 0.12, w / 2 + 0.12, 0, 0.75, -prof - 0.1, 0.14, "#8A8478");
    bx(E.b, -w / 2 - 0.25, w / 2 + 0.25, h - 0.4, h, -prof - 0.2, 0.35, "#EDE3D0");
    const cols = [-w / 3, 0, w / 3];
    const etages = h > 8.2 ? [[1.6, 3.8], [5.2, 7.4]] : [[1.6, 3.8], [5.0, 6.8]];
    etages.forEach(([y0, y1], e) => {
      cols.forEach((x, i) => {
        if (e === 0 && i === 1 && m.porte) return;
        fenetre(E, d, { x, y0, y1, hw: 0.85, lit: lit(seed * 13 + e * 7 + i * 3), volet: m.volet, maison: idx, p, ry });
      });
    });
    if (m.porte) {
      const cp = C.porte[Math.floor(alea(seed * 17) * C.porte.length)];
      bx(E.b, -1.3, 1.3, 0, 4.1, 0, 0.14, C.cadre);
      bx(E.b, -1.05, 1.05, 0, 3.8, 0.1, 0.24, cp);
      bx(E.b, 0.6, 0.78, 1.8, 2.0, 0.24, 0.34, "#D9B75A");
      bx(E.b, -1.5, 1.5, 0, 0.12, 0, 1.3, "#A8A29A");
      bx(E.b, -1.4, 1.4, 4.1, 4.3, 0, 0.6, "#8A8478");
      bx(E.L, -0.2, 0.2, 4.4, 4.9, 0.2, 0.5, "#FFE4A0");
      d.portes.push({ p: f(0, 0, 0), ry, maison: idx });
    }
    const r = Math.max(2.4, w * 0.3);
    if (m.pignon) E.b.pignon([0, h, -prof / 2], w + 0.8, r, prof + 0.8, m.toit);
    else {
      bx(E.b, -w / 2 - 0.3, w / 2 + 0.3, h, h + 0.5, -prof - 0.3, 0.3, "#9C9488");
      bx(E.b, -w / 2, w / 2, h + 0.5, h + 0.6, -prof, 0, m.toit);
      if (alea(seed * 3) > 0.4) bx(E.b, w * 0.2, w * 0.2 + 1.4, h + 0.5, h + 2.2, -prof * 0.6, -prof * 0.6 + 1.4, "#7C6A5A");
    }
    if (m.pignon && alea(seed * 7) > 0.4) bx(E.b, w * 0.22, w * 0.22 + 1.2, h + 0.5, h + r + 1.2, -prof * 0.55, -prof * 0.55 + 1.2, "#7C6A5A");
    // buisson devant
    if (alea(seed * 9) > 0.45) E.b.boule([w * 0.36 * sig(seed), 0.7, 1.4], [1.0, 0.9, 0.9], C.herbeC, 0);
  });
}

/** Maison à la porte rouge : enveloppe creuse (sol), intérieur éclairé (I). Façade en z local = 0, le fond du salon à z local = -11. */
function maisonRouge(E: Ens, d: DonneesQuartier, idx: number) {
  const p: V3 = [ROUGE.x, 0, -Z_FAC];
  const w = ROUGE.w;
  const h = ROUGE.h;
  const dd = ROUGE.d;
  const f = loc(p, 0);
  const mu = "#EAD9B8";
  E.dans(p, 0, () => {
    const b = E.b;
    const I = E.I;
    // façade : étage bas (porte + deux fenêtres) puis étage haut (trois fenêtres)
    mur(b, -w / 2, w / 2, 0, 5.0, -0.3, 0, mu, [[PORTE.x0, PORTE.x0 + PORTE.w, 0, PORTE.h], [-5.9, -3.3, 1.4, 4.1], [3.3, 5.9, 1.4, 4.1]]);
    mur(b, -w / 2, w / 2, 5.0, h, -0.3, 0, mu, [[-5.9, -3.5, 6.0, 8.3], [-1.2, 1.2, 6.0, 8.3], [3.5, 5.9, 6.0, 8.3]]);
    bx(b, -w / 2 - 0.12, w / 2 + 0.12, 0, 0.75, -0.4, 0.14, "#8A8478");
    bx(b, -w / 2 - 0.25, w / 2 + 0.25, h - 0.4, h, -dd, 0.35, "#EDE3D0");
    bx(b, -w / 2 - 0.25, w / 2 + 0.25, 4.85, 5.15, -0.4, 0.3, "#EDE3D0");
    // cadres et volets des fenêtres
    for (const [x0, x1, y0, y1] of [[-5.9, -3.3, 1.4, 4.1], [3.3, 5.9, 1.4, 4.1], [-5.9, -3.5, 6.0, 8.3], [-1.2, 1.2, 6.0, 8.3], [3.5, 5.9, 6.0, 8.3]] as Trou[]) {
      bx(b, x0 - 0.2, x0, y0 - 0.2, y1 + 0.2, -0.3, 0.15, C.cadre);
      bx(b, x1, x1 + 0.2, y0 - 0.2, y1 + 0.2, -0.3, 0.15, C.cadre);
      bx(b, x0, x1, y1, y1 + 0.2, -0.3, 0.15, C.cadre);
      bx(b, x0 - 0.35, x1 + 0.35, y0 - 0.4, y0, -0.3, 0.6, "#C9C0B0");
      bx(b, (x0 + x1) / 2 - 0.05, (x0 + x1) / 2 + 0.05, y0, y1, -0.02, 0.1, C.cadre);
      bx(b, x0 - 0.2 - 0.6, x0 - 0.2, y0 - 0.2, y1 + 0.2, -0.3, 0.12, "#2F5F7A");
      bx(b, x1 + 0.2, x1 + 0.8, y0 - 0.2, y1 + 0.2, -0.3, 0.12, "#2F5F7A");
      d.fenetres.push({ p: f((x0 + x1) / 2, (y0 + y1) / 2, -0.2), ry: 0, hw: (x1 - x0) / 2, h: y1 - y0, maison: idx, rouge: true });
    }
    // encadrement de la porte rouge, marche, auvent, lampe de porche
    bx(b, PORTE.x0 - 0.3, PORTE.x0, 0, PORTE.h + 0.3, -0.3, 0.2, C.cadre);
    bx(b, PORTE.x0 + PORTE.w, PORTE.x0 + PORTE.w + 0.3, 0, PORTE.h + 0.3, -0.3, 0.2, C.cadre);
    bx(b, PORTE.x0 - 0.3, PORTE.x0 + PORTE.w + 0.3, PORTE.h, PORTE.h + 0.3, -0.3, 0.2, C.cadre);
    bx(b, -2.2, 2.2, 0, 0.12, 0, 1.3, "#A8A29A");
    bx(b, -2.0, 2.0, 4.9, 5.1, -0.2, 1.1, "#8A4A3A");
    bx(E.L, -0.2, 0.2, 4.55, 4.95, 0.25, 0.55, "#FFE4A0");
    // côtés, fond, toit
    bx(b, -w / 2 - 0.3, -w / 2, 0, h, -dd - 0.3, 0, mu);
    bx(b, w / 2, w / 2 + 0.3, 0, h, -dd - 0.3, 0, mu);
    bx(b, -w / 2 - 0.3, w / 2 + 0.3, 0, h, -dd - 0.3, -dd, mu);
    b.pignon([0, h, -dd / 2], w + 1.0, 4.4, dd + 1.0, "#8A4A3A");
    bx(b, 3.4, 4.8, h + 0.5, h + 5.6, -dd * 0.6, -dd * 0.6 + 1.4, "#7C6A5A");
    // ----- intérieur
    const ZF = -dd;
    bx(I, -w / 2, w / 2, 0, 0.06, ZF, 0, "#9A7050"); // parquet
    bx(I, -w / 2, w / 2, 0.01, 0.08, ZF + 0.2, ZF + 0.5, "#6E4A36");
    for (const i of [0, 1, 2, 3, 4, 5, 6]) bx(I, -w / 2, w / 2, 0.06, 0.08, -1.4 - i * 1.4, -1.38 - i * 1.4, "#84603F"); // lames
    bx(I, -4.4, 4.4, 0.06, 0.14, -8.6, -2.6, "#8A3A3A"); // tapis
    bx(I, -3.8, 3.8, 0.14, 0.17, -8.0, -3.2, "#C8A060");
    bx(I, -w / 2, w / 2, 5.0, 5.3, ZF, -0.2, "#E8D8B8"); // plafond / plancher de l'étage
    bx(I, -w / 2, w / 2, 9.0, 9.4, ZF, -0.2, "#E8D8B8");
    // parois : papier peint
    bx(I, -w / 2 + 0.1, -w / 2 + 0.3, 0.06, 5.0, ZF, -0.2, "#D9B98C");
    bx(I, w / 2 - 0.3, w / 2 - 0.1, 0.06, 5.0, ZF, -0.2, "#D9B98C");
    bx(I, -w / 2 + 0.1, -w / 2 + 0.3, 5.3, 9.0, ZF, -0.2, "#B8C8D8");
    bx(I, w / 2 - 0.3, w / 2 - 0.1, 5.3, 9.0, ZF, -0.2, "#B8C8D8");
    bx(I, -w / 2, w / 2, 0.06, 5.0, ZF + 0.1, ZF + 0.3, "#C79A6E"); // fond du salon
    bx(I, -w / 2, w / 2, 0.06, 1.5, ZF + 0.3, ZF + 0.42, "#6E4A36"); // lambris
    bx(I, -w / 2, w / 2, 1.5, 1.62, ZF + 0.3, ZF + 0.46, "#EDE3D0");
    bx(I, -w / 2, w / 2, 5.3, 9.0, ZF + 0.1, ZF + 0.3, "#B8C8D8");
    // cadres
    const cadre = (x: number, y: number, ww: number, hh: number, c: string, c2: string) => {
      bx(I, x - ww / 2, x + ww / 2, y - hh / 2, y + hh / 2, ZF + 0.3, ZF + 0.5, "#5A3A28");
      bx(I, x - ww / 2 + 0.2, x + ww / 2 - 0.2, y - hh / 2 + 0.2, y + hh / 2 - 0.2, ZF + 0.5, ZF + 0.56, c);
      bx(I, x - ww / 2 + 0.2, x + ww / 2 - 0.2, y - hh / 2 + 0.2, y - hh / 2 + 0.2 + (hh - 0.4) * 0.4, ZF + 0.56, ZF + 0.6, c2);
    };
    cadre(-6.0, 3.2, 1.6, 2.0, "#9DB8D0", "#4A7A8A");
    cadre(6.0, 3.2, 1.6, 2.0, "#D8B87A", "#7A9A5A");
    cadre(-6.0, 7.2, 1.4, 1.8, "#C8D8E8", "#7AA0C0");
    // escalier côté droit
    for (let i = 0; i < 9; i++) bx(I, 4.2, 6.5, 0.06, 0.06 + (i + 1) * 0.53, -3.4 - i * 0.78, -2.62 - i * 0.78, i % 2 ? "#9A7050" : "#8A6040");
    bx(I, 4.0, 4.2, 0.06, 4.2, -9.6, -3.2, "#5A3A28");
    // canapé et petite table à gauche, lampadaire d'angle, bibliothèque, porte-manteau
    bx(I, -6.4, -4.2, 0.06, 1.3, -9.0, -4.0, "#5A7A6A");
    bx(I, -6.6, -6.0, 0.06, 2.5, -9.0, -4.0, "#4A6A5A");
    bx(I, -6.4, -4.2, 1.3, 1.5, -9.0, -8.6, "#4A6A5A");
    bx(I, -6.4, -4.2, 1.3, 1.5, -4.4, -4.0, "#4A6A5A");
    bx(I, -3.4, -1.6, 0.06, 1.1, -7.0, -5.6, "#6E4A36");
    bx(I, -2.9, -2.1, 1.1, 1.9, -6.6, -6.0, "#FFE4A0");
    bx(I, -2.95, -2.05, 1.9, 2.3, -6.7, -5.9, "#E8C070");
    bx(I, -6.2, -6.0, 0.06, 4.0, -1.3, -1.1, "#4A3A30"); // porte-manteau près de la porte
    for (let k = 0; k < 4; k++) bx(I, -6.5 + 0.1, -5.7 + 0.1, 2.3 + (k % 2) * 0.3, 3.8 - (k % 2) * 0.2, -1.8 - k * 0.45, -1.4 - k * 0.45, ["#5A3A5A", "#3A5A7A", "#7A4A3A", "#4A4A4A"][k]);
    bx(I, -6.0, -4.8, 0.06, 0.5, -2.6, -1.2, "#2A2020");
    // étage : lit, armoire
    bx(I, -6.3, -2.2, 5.3, 6.0, ZF + 0.6, ZF + 4.8, "#6E4A36");
    bx(I, -6.3, -2.2, 6.0, 6.5, ZF + 0.6, ZF + 4.8, "#8AA8C8");
    bx(I, -6.3, -2.2, 6.0, 7.6, ZF + 0.5, ZF + 0.7, "#5A3A28");
    bx(I, 2.0, 6.5, 5.3, 8.6, ZF + 0.4, ZF + 1.6, "#6E4A36");
    bx(I, -1.5, 1.5, 5.3, 5.34, ZF + 2.0, ZF + 6.5, "#C8A060");
    // lustre / suspension du salon et de l'étage (têtes lumineuses en lum de l'intérieur)
    bx(I, -0.08, 0.08, 4.0, 5.0, -4.9, -4.74, "#2A2020");
    bx(I, -0.08, 0.08, 8.0, 9.0, -5.0, -4.84, "#2A2020");
    bx(I, -0.6, 0.6, 7.6, 8.1, -5.7, -4.3, "#FFE4A0");
  });
  d.portes.push({ p: f(0, 0, 0), ry: 0, maison: idx });
}

function ombreZone() {
  return null;
}
void ombreZone;

/** Arbre cubique : tronc + feuillage en deux blocs. */
function arbre(E: Ens, d: DonneesQuartier, x: number, z: number, s: number, seed: number) {
  const b = E.b;
  const feu = ["#3F7A4A", "#4A8A4C", "#35683F", "#5A8A3F"][Math.floor(alea(seed) * 4)];
  b.cylindre([x, 0, z], 0.35 * s, 2.6 * s, "#5A4030", 6);
  bx(b, x - 1.5 * s, x + 1.5 * s, 2.4 * s, 4.7 * s, z - 1.5 * s, z + 1.5 * s, feu);
  bx(b, x - 1.0 * s, x + 1.0 * s, 4.7 * s, 5.8 * s, z - 1.0 * s, z + 1.0 * s, feu);
  d.arbres.push([x, 0, z]);
}

function voiture(E: Ens, x: number, z: number, ry: number, c: string) {
  E.b.dans([x, 0, z], ry, () => {
    const b = E.b;
    bx(b, -2.4, 2.4, 0.45, 1.7, -1.1, 1.1, c);
    bx(b, -1.2, 1.4, 1.7, 2.7, -0.95, 0.95, c);
    bx(b, -1.0, 1.2, 1.78, 2.55, -0.99, 0.99, "#27304A");
    for (const sx of [-1.5, 1.5]) for (const sz of [-1.05, 1.05]) bx(b, sx - 0.45, sx + 0.45, 0, 0.9, sz - 0.12, sz + 0.12, "#1A1A22");
    bx(E.L, 2.38, 2.45, 0.8, 1.2, -0.9, -0.4, "#FFE4A0");
    bx(E.L, 2.38, 2.45, 0.8, 1.2, 0.4, 0.9, "#FFE4A0");
  });
}

function lampadaire(E: Ens, p: V3) {
  const [x, , z] = p;
  const b = E.b;
  b.cylindre([x, 0, z], 0.45, 0.6, "#2A2A32", 8);
  b.cylindre([x, 0.6, z], 0.18, H_LAMPE - 0.6, "#2E2E38", 8);
  const s = z < 0 ? 1 : -1; // le bras se penche vers la chaussée
  bx(b, x - 0.1, x + 0.1, H_LAMPE - 0.15, H_LAMPE + 0.05, z, z + s * 1.2, "#2E2E38");
  bx(b, x - 0.38, x + 0.38, H_LAMPE - 0.7, H_LAMPE - 0.1, z + s * 1.2 - 0.38, z + s * 1.2 + 0.38, "#2A2A32");
  bx(E.L, x - 0.3, x + 0.3, H_LAMPE - 0.65, H_LAMPE - 0.15, z + s * 1.2 - 0.3, z + s * 1.2 + 0.3, "#FFE4A0");
  bx(b, x - 0.45, x + 0.45, H_LAMPE - 0.05, H_LAMPE + 0.25, z + s * 1.2 - 0.45, z + s * 1.2 + 0.45, "#2A2A32");
}

/** Porche de la maison du voisin : deux poteaux, petit toit, banc et fauteuil à bascule. */
function porcheVoisin(E: Ens) {
  const b = E.b;
  const x = VOISIN.x;
  const z0 = -Z_FAC;
  bx(b, x - 2.8, x + 2.8, 0, 0.1, z0, z0 + 3.0, "#8A6A4A");
  for (const s of [-1, 1]) bx(b, x + s * 2.6 - 0.15, x + s * 2.6 + 0.15, 0.3, 4.6, z0 + 2.7, z0 + 3.0, "#EDE3D0");
  bx(b, x - 3.1, x + 3.1, 4.6, 4.9, z0, z0 + 3.3, "#6A4A3A");
  bx(b, x - 2.6, x - 0.9, 0.3, 1.0, z0 + 0.4, z0 + 1.3, "#7A5A3A"); // banc
  bx(b, x - 2.6, x - 0.9, 1.0, 2.2, z0 + 0.3, z0 + 0.5, "#7A5A3A");
  bx(b, x + 1.4, x + 2.4, 0.3, 1.0, z0 + 0.6, z0 + 1.6, "#6A4A3A"); // fauteuil
  bx(b, x + 1.4, x + 2.4, 1.0, 2.1, z0 + 0.45, z0 + 0.65, "#6A4A3A");
  bx(b, x - 2.8, x + 2.8, -0.0, 0.3, z0 + 3.0, z0 + 3.1, "#7C7366");
}

/** Maison fantôme du flash de la tempête : sur le terrain vide, façade fermée, porte verrouillée (géométrie à part). */
function maisonDisparue(E: Ens, d: DonneesQuartier) {
  const m: Maison = { x: TERRAIN.cx, cote: -1, w: TERRAIN.w, d: TERRAIN.d, h: 8.2, mur: "#BFC8E0", toit: "#5C6B7E", volet: "#2F5F7A", seed: 77, porte: true, pignon: true };
  maisonStd(E, d, m, 999, [TERRAIN.cx, 0, -Z_FAC], 0, (k) => alea(k) > 0.8);
}

export function construirePlace(): ZonesQuartier {
  const d: DonneesQuartier = { lampes: [...LAMPES], fenetres: [], portes: [], arbres: [] };
  const E = new Ens(new Batisseur(), new Batisseur(), new Batisseur(), new Batisseur(true));
  const b = E.b;
  // ----- sol : herbe, chaussée, trottoirs
  bx(b, -420, 420, -0.6, 0, -420, 420, C.herbe);
  bx(b, -420, 420, 0, 0.04, -Z_CHAUSSEE, Z_CHAUSSEE, C.asphalte);
  for (let x = -200; x < 200; x += 7) bx(b, x, x + 3.2, 0.04, 0.06, -0.12, 0.12, "#C9C4B4");
  for (const s of [-1, 1]) {
    const z0 = s * Z_CHAUSSEE;
    const z1 = s * Z_FAC;
    bx(b, -420, 420, 0, 0.06, Math.min(z0, z1), Math.max(z0, z1), C.trottoir);
    bx(b, -420, 420, 0, 0.1, s * (Z_CHAUSSEE - 0.14), s * Z_CHAUSSEE, C.bordure);
    for (let x = -200; x < 200; x += 3.5) bx(b, x, x + 0.08, 0.06, 0.075, Math.min(z0, z1), Math.max(z0, z1), C.joint);
  }
  // ----- maisons
  MAISONS.forEach((m, i) => {
    const p: V3 = [m.x, 0, m.cote < 0 ? -Z_FAC : Z_FAC];
    maisonStd(E, d, m, i, p, m.cote < 0 ? 0 : PI, (k) => alea(k * 5 + m.x) < 0.58);
  });
  maisonRouge(E, d, 900);
  porcheVoisin(E);
  // ----- terrain vide : herbe plus claire et hautes herbes
  bx(b, TERRAIN.x0, TERRAIN.x1, 0, 0.12, -22, -Z_FAC, C.herbeC);
  for (let i = 0; i < 46; i++) {
    const x = TERRAIN.x0 + 0.8 + alea(i * 3) * (TERRAIN.x1 - TERRAIN.x0 - 1.6);
    const z = -Z_FAC - 0.8 - alea(i * 7) * 11;
    const hh = 0.5 + alea(i * 5) * 0.9;
    bx(b, x - 0.12, x + 0.12, 0.1, 0.1 + hh, z - 0.12, z + 0.12, alea(i) > 0.5 ? "#5A8A4C" : "#6B9A52");
  }
  // ----- arbres, voitures, lampadaires
  for (let k = -5; k <= 5; k++) {
    const x = k * 17 + 4;
    if (Math.abs(x) > 3.5) arbre(E, d, x, Z_CHAUSSEE + 1.6, 0.85, k + 40);
  }
  for (const x of [-60, -34, 38, 70]) arbre(E, d, x, -(Z_CHAUSSEE + 1.7), 0.8, Math.floor(x));
  voiture(E, 27, 3.5, 0, "#B8312F");
  voiture(E, -46, -3.5, PI, "#3A6A9A");
  voiture(E, 52, 3.5, 0, "#D9B75A");
  for (const p of LAMPES) lampadaire(E, p);
  // ----- arrière-plan : collines et second rang de maisons
  for (let i = 0; i < 34; i++) {
    const az = (i / 34) * 2 * PI;
    const r = 260 + alea(i * 3) * 60;
    b.cone([Math.sin(az) * r, -2, -Math.cos(az) * r], 90 + alea(i) * 70, 55 + alea(i * 5) * 40, i % 2 ? "#2F4F44" : "#3A5A4A", 5);
  }
  for (let i = 0; i < 70; i++) {
    const x = -250 + i * 7.2 + alea(i) * 3;
    for (const s of [-1, 1]) {
      const z = s * (34 + alea(i * 3 + s) * 30);
      const hh = 6 + alea(i * 5 + s) * 7;
      const ww = 8 + alea(i * 7) * 4;
      bx(b, x - ww / 2, x + ww / 2, 0, hh, z - 5, z + 5, ["#B8B0A4", "#A8A4B8", "#B8A8A0", "#9AA8A8"][i % 4]);
      b.pignon([x, hh, z], ww + 0.5, 3, 10.5, ["#6A4A3A", "#4A5568"][i % 2]);
      if (alea(i * 11 + s) > 0.5) bx(E.A, x - 0.6, x + 0.6, 2.5, 4.0, s > 0 ? z - 5.1 : z + 5.0, s > 0 ? z - 5.0 : z + 5.1, C.chaud);
    }
  }
  // ----- maison disparue (flash de la tempête) : géométrie à part
  const Ed = new Ens(new Batisseur(), new Batisseur(), new Batisseur(), new Batisseur(true));
  maisonDisparue(Ed, { lampes: [], fenetres: [], portes: [], arbres: [] });
  const g = (x: Batisseur) => x.construire();
  return { sol: g(E.b), fen: g(E.A), lum: g(E.L), salon: g(E.I), lot: g(Ed.b), lotFen: g(Ed.A), donnees: d };
}
void SALON;
