/**
 * Lieu « place » — géométrie fixe, fusionnée par zones (une géométrie par teinte d'éclairage) :
 *   sol  : pavage de la place, avenue, anneaux, bâtiments cubiques, tour de l'horloge, boutique, « notre maison », lampadaires, panneaux (poteaux), arbres, collines ;
 *   lum  : parties qui brillent (têtes de lampadaires, flaques de lumière, intérieur de la maison, belvédère) ;
 *   fenA : fenêtres allumées « de base » (toujours quelques-unes) ; fenB : fenêtres allumées « de 21 h » (éteintes la nuit bleue, sombres à l'aube) ;
 *   ombres : ombres longues du soleil levant (aube seulement).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import {
  PI, alea, polaire, capCentre, loc, R_FAC, D_FAC, R_FAC2, NB_SLOT, SLOT_AZ, K_AVENUE, K_TOUR, K_BOUT, K_MAISON, K_RUELLES,
  SIGNES, SIGNE, TOUR, BOUT, MAISON, LAMPES, H_LAMPE, R_PLACE,
} from "./repere";

export const C = {
  mur: ["#E3D2B0", "#CDB894", "#BFD0BC", "#D7B3A5", "#B2C0D6", "#DDBE8E", "#CDB6D2", "#EBDDBE", "#A9CCC4", "#E6B7A0"],
  toit: ["#9A4C3A", "#7B6454", "#566A7E", "#8A7358", "#6B5262", "#A65B3F"],
  pierre: "#A79C8C",
  pierreC: "#C4BAA8",
  pierreF: "#7F776A",
  poutre: "#4A3A30",
  volet: ["#35647A", "#7A3A3A", "#3F6E4C", "#6A5238", "#4A4A7A"],
  asphalte: "#3B3D4A",
  trottoir: "#8A8794",
  pave: ["#C5BDB0", "#B2AA9E", "#D2C9BA", "#9C9488"],
  herbe: "#3E6A46",
  vitre: "#27304A",
  chaud: "#FFD27A",
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

type Trou = [number, number, number, number];
function mur(b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, trous: Trou[] = [], lum = 1) {
  const T = [...trous].sort((a, d) => a[0] - d[0]);
  let cx = x0;
  for (const t of T) {
    if (t[0] > cx) bx(b, cx, t[0], y0, y1, z0, z1, c, lum);
    if (t[2] > y0) bx(b, t[0], t[1], y0, t[2], z0, z1, c, lum);
    if (t[3] < y1) bx(b, t[0], t[1], t[3], y1, z0, z1, c, lum);
    cx = t[1];
  }
  if (cx < x1) bx(b, cx, x1, y0, y1, z0, z1, c, lum);
}

/** Les quatre bâtisseurs avancent ensemble dans le même repère local. */
class Ens {
  constructor(public b: Batisseur, public L: Batisseur, public A: Batisseur, public B: Batisseur) {}
  dans(p: V3, ry: number, f: () => void) {
    this.b.dans(p, ry, () => this.L.dans(p, ry, () => this.A.dans(p, ry, () => this.B.dans(p, ry, f))));
  }
}

export type Fen = { p: V3; ry: number; hw: number; h: number; etat: 0 | 1 | 2; bat: number; etage: number };
export type DonneesPlace = { lampes: Array<{ p: V3; type: string }>; fenetres: Fen[]; arbres: V3[] };
export type ZonesPlace = { sol: THREE.BufferGeometry; lum: THREE.BufferGeometry; fenA: THREE.BufferGeometry; fenB: THREE.BufferGeometry; ombres: THREE.BufferGeometry; donnees: DonneesPlace };

/** Fenêtre en façade (plan local z = 0 vers +z) ; `etat` : 0 sombre, 1 allumée en A, 2 allumée en B. */
function fenetre(E: Ens, x: number, y0: number, y1: number, hw: number, etat: 0 | 1 | 2, cadre = "#E9E1D1") {
  bx(E.b, x - hw - 0.2, x + hw + 0.2, y0 - 0.2, y1 + 0.2, 0, 0.1, cadre);
  bx(E.b, x - hw, x + hw, y0, y1, 0.05, 0.14, C.vitre);
  if (etat) bx(etat === 1 ? E.A : E.B, x - hw + 0.08, x + hw - 0.08, y0 + 0.08, y1 - 0.08, 0.12, 0.2, C.chaud);
  bx(E.b, x - 0.05, x + 0.05, y0, y1, 0.14, 0.24, cadre);
  bx(E.b, x - hw, x + hw, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, 0.14, 0.24, cadre);
  bx(E.b, x - hw - 0.35, x + hw + 0.35, y0 - 0.4, y0 - 0.2, 0, 0.5, "#B9AE9A");
}

function toitPlat(E: Ens, w: number, d: number, h: number, seed: number, c: string) {
  bx(E.b, -w / 2 - 0.2, w / 2 + 0.2, h, h + 0.35, -d - 0.2, 0.2, "#BDB3A2");
  bx(E.b, -w / 2, w / 2, h + 0.35, h + 0.45, -d, 0, c);
  if (alea(seed * 3) > 0.35) bx(E.b, -w * 0.3, -w * 0.3 + 1.6, h + 0.4, h + 1.7, -d * 0.7, -d * 0.7 + 1.4, "#7C7468");
  if (alea(seed * 5) > 0.55) E.b.cylindre([w * 0.2, h + 0.4, -d * 0.4], 1.1, 2.2, "#6D5A4A", 8);
  if (alea(seed * 7) > 0.7) bx(E.b, w * 0.1, w * 0.1 + 0.12, h + 0.4, h + 3.4, -d * 0.5, -d * 0.5 + 0.12, "#2A2A30");
}
function toitPignon(E: Ens, w: number, d: number, h: number, seed: number, c: string, axe: 0 | 1, hr?: number) {
  const r = hr ?? Math.max(2.2, (axe ? w : d) * 0.36);
  if (axe === 1) {
    // faîtage le long de z : pignon visible sur la façade
    E.b.pignon([0, h, -d / 2], w + 0.7, r, d + 0.7, c);
  } else {
    E.b.dans([0, 0, -d / 2], PI / 2, () => E.b.pignon([0, h, 0], d + 0.7, r, w + 0.7, c));
  }
  if (alea(seed * 11) > 0.5) bx(E.b, w * 0.25, w * 0.25 + 1.3, h + 1, h + r + 1.2, -d * 0.55, -d * 0.55 + 1.3, "#7C6A5A");
}

type Bat = { p: V3; ry: number; w: number; d: number; h: number; mur: string; toit: number; seed: number; bat: number; porte: boolean };
/** Immeuble de l'anneau : façade percée de fenêtres qui s'allument selon l'ambiance. */
function immeuble(E: Ens, d2: DonneesPlace, o: Bat) {
  const { w, d, h, seed } = o;
  E.dans(o.p, o.ry, () => {
    bx(E.b, -w / 2, w / 2, 0, h, -d, 0, o.mur);
    bx(E.b, -w / 2 - 0.12, w / 2 + 0.12, 0, 0.9, -d - 0.1, 0.12, "#8E877B");
    bx(E.b, -w / 2 - 0.25, w / 2 + 0.25, h - 0.35, h, -d - 0.2, 0.3, "#D9D0BE");
    const nc = Math.max(1, Math.round((w - 1.4) / 3.7));
    const nf = Math.max(1, Math.round((h - 1) / 4.2));
    const fh = (h - 1.0) / nf;
    const xs: number[] = [];
    for (let i = 0; i < nc; i++) xs.push(-w / 2 + ((i + 0.5) * w) / nc);
    const cadre = alea(seed * 2) > 0.5 ? "#EFE8D8" : "#6E5A4A";
    for (let f = 0; f < nf; f++) {
      xs.forEach((x, i) => {
        if (f === 0 && o.porte && i === Math.floor(nc / 2)) return;
        const a = alea(seed * 13 + f * 7 + i * 3);
        const etat: 0 | 1 | 2 = a < 0.17 ? 1 : a < 0.6 ? 2 : 0;
        const y0 = 0.9 + f * fh + 0.75;
        const y1 = y0 + Math.min(2.2, fh - 1.25);
        fenetre(E, x, y0, y1, 0.82, etat, cadre);
        d2.fenetres.push({ p: loc(o.p, o.ry)(x, (y0 + y1) / 2, 0.2), ry: o.ry, hw: 0.82, h: y1 - y0, etat, bat: o.bat, etage: f });
      });
    }
    if (o.porte) {
      const x = xs[Math.floor(nc / 2)];
      bx(E.b, x - 1.3, x + 1.3, 0, 3.9, 0, 0.1, "#E9E1D1");
      bx(E.b, x - 1.0, x + 1.0, 0, 3.6, 0.08, 0.2, C.volet[Math.floor(alea(seed * 17) * 5)]);
      bx(E.b, x - 1.0, x + 1.0, 3.7, 4.0, 0.0, 0.9, "#7A6A58");
      bx(E.A, x - 0.6, x + 0.6, 3.15, 3.5, 0.2, 0.26, C.chaud);
      bx(E.b, x + 0.55, x + 0.7, 1.7, 1.9, 0.2, 0.3, "#D9B75A");
    }
    if (o.toit === 0) toitPlat(E, w, d, h, seed, C.toit[Math.floor(alea(seed * 19) * 6)]);
    else toitPignon(E, w, d, h, seed, C.toit[Math.floor(alea(seed * 19) * 6)], o.toit === 1 ? 1 : 0);
  });
}

/** Bâtiment éloigné (pas de façade détaillée, quelques fenêtres lumineuses pour la vue aérienne). */
function lointain(E: Ens, d2: DonneesPlace, x: number, z: number, w: number, d: number, h: number, seed: number, avecFen: boolean) {
  const mur_ = C.mur[Math.floor(alea(seed * 3) * 10)];
  E.dans([x, 0, z], 0, () => {
    bx(E.b, -w / 2, w / 2, 0, h, -d / 2, d / 2, mur_);
    const c = C.toit[Math.floor(alea(seed * 5) * 6)];
    if (alea(seed * 7) < 0.45) {
      E.b.pignon([0, h, 0], w + 0.5, Math.max(2.4, w * 0.3), d + 0.5, c);
    } else {
      bx(E.b, -w / 2 - 0.2, w / 2 + 0.2, h, h + 0.5, -d / 2 - 0.2, d / 2 + 0.2, "#8E877B");
      if (alea(seed * 9) > 0.5) bx(E.b, -w * 0.2, -w * 0.2 + 1.5, h + 0.5, h + 1.8, -1, 0.5, "#6D655A");
    }
    if (!avecFen) return;
    const n = 3 + Math.floor(alea(seed * 11) * 4);
    for (let k = 0; k < n; k++) {
      const face = Math.floor(alea(seed * 13 + k) * 4);
      const u = (alea(seed * 17 + k * 5) - 0.5) * (face % 2 ? d : w) * 0.7;
      const y = 2 + alea(seed * 19 + k * 3) * Math.max(0.5, h - 4.5);
      const B = alea(seed * 23 + k) < 0.5 ? E.A : E.B;
      if (face === 0) bx(B, u - 0.7, u + 0.7, y, y + 1.5, d / 2, d / 2 + 0.1, C.chaud);
      else if (face === 1) bx(B, u - 0.7, u + 0.7, y, y + 1.5, -d / 2 - 0.1, -d / 2, C.chaud);
      else if (face === 2) bx(B, w / 2, w / 2 + 0.1, y, y + 1.5, u - 0.7, u + 0.7, C.chaud);
      else bx(B, -w / 2 - 0.1, -w / 2, y, y + 1.5, u - 0.7, u + 0.7, C.chaud);
    }
  });
}

// ------------------------------------------------------------------ Bâtiments particuliers
function tourHorloge(E: Ens, d2: DonneesPlace) {
  E.dans(TOUR.p, TOUR.ry, () => {
    const b = E.b;
    const pierre = "#9C9080";
    // socle voûté et fût
    mur(b, -6.5, 6.5, 0, 14, -1.2, 0, pierre, [[-1.8, 1.8, 0, 4.8]]);
    bx(b, -6.5, 6.5, 0, 14, -13, -1.1, pierre);
    bx(E.L, -1.8, 1.8, 0.1, 4.8, -1.2, -1.1, "#FFC766", 0.5);
    bx(b, -6.9, 6.9, 0, 0.7, -13.4, 0.5, "#7C7366");
    bx(b, -6.9, 6.9, 13.6, 14, -13.4, 0.5, "#C4BAA8");
    for (const s of [-1, 1]) bx(b, s * 6.0 - 0.7, s * 6.0 + 0.7, 0, 40, -13.2, 0.6, "#8A7F70");
    bx(b, -5.3, 5.3, 14, 40.2, -12.4, -0.2, "#A89E8C");
    for (let y = 18; y < 40; y += 4.5) if (y < TOUR.cadranY - TOUR.cadranR - 1 || y > TOUR.cadranY + TOUR.cadranR + 0.5) bx(b, -5.7, 5.7, y, y + 0.28, -12.8, 0.3, "#C4BAA8");
    for (const y of [17.5, 22.5]) {
      bx(b, -0.6, 0.6, y, y + 3.2, -0.3, 0.05, "#1B1F36");
      bx(b, -0.9, 0.9, y - 0.2, y, -0.3, 0.4, "#7C7366");
    }
    // cadre du cadran (le disque et les aiguilles sont dynamiques)
    const cy = TOUR.cadranY;
    const R = TOUR.cadranR;
    bx(b, -R - 0.9, R + 0.9, cy - R - 0.9, cy + R + 0.9, -0.3, 0.12, "#7C7366");
    bx(b, -R - 0.55, R + 0.55, cy - R - 0.55, cy + R + 0.55, 0.1, 0.22, "#C9A24A");
    // beffroi : quatre piliers, parapet, grande flèche
    bx(b, -6.6, 6.6, 40.2, 41.2, -13.4, 0.6, "#C4BAA8");
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(b, sx * 5.3 - 0.8, sx * 5.3 + 0.8, 41.2, 49.2, -6.5 + sz * 5.4 - 0.8, -6.5 + sz * 5.4 + 0.8, "#9C9080");
    bx(E.L, -4.2, 4.2, 42.2, 48.0, -6.8, -6.2, "#FFC766", 0.45);
    bx(b, -6.8, 6.8, 49.2, 50.2, -13.6, 0.8, "#7C7366");
    b.cone([0, 50.2, -6.5], 10.2, 15, "#7E3A30", 4, PI / 4);
    for (let k = 1; k < 5; k++) b.cone([0, 50.2 + k * 0.1, -6.5], 10.2 - k * 1.9, 15 - k * 2.9, k % 2 ? "#8E463A" : "#7E3A30", 4, PI / 4);
    bx(b, -0.12, 0.12, 65, 69, -6.6, -6.4, "#25252B");
  });
  d2.lampes.push({ p: loc(TOUR.p, TOUR.ry)(-4, 0, 3), type: "tour" });
}

function boutique(E: Ens, d2: DonneesPlace) {
  E.dans(BOUT.p, BOUT.ry, () => {
    const { w, d, h } = BOUT;
    const b = E.b;
    // coque creuse : façade percée d'une grande devanture, côtés, fond, plancher
    mur(b, -w / 2, w / 2, 0, h, -0.6, 0, "#D8B48C", [[-5.2, 5.2, 0.5, 4.6]]);
    bx(b, -w / 2, -w / 2 + 0.6, 0, h, -d, -0.6, "#D8B48C");
    bx(b, w / 2 - 0.6, w / 2, 0, h, -d, -0.6, "#D8B48C");
    bx(b, -w / 2, w / 2, 0, h, -d, -d + 0.6, "#D8B48C");
    bx(b, -w / 2, w / 2, 0, 0.4, -d, 0, "#6A4A34");
    bx(b, -w / 2 - 0.2, w / 2 + 0.2, h, h + 0.6, -d - 0.2, 0.3, "#8E5A42");
    // intérieur lumineux (vu à travers la devanture)
    bx(E.L, -5.1, 5.1, 0.4, 4.5, -d + 0.6, -d + 0.8, "#F2B866", 0.7);
    bx(E.L, -5.1, 5.1, 4.45, 4.6, -6, -0.6, "#F2B866", 0.5);
    for (let k = 0; k < 4; k++) bx(b, -4.4 + k * 2.7, -3.0 + k * 2.7, 0.4, 2.6 + (k % 2) * 0.7, -d + 0.8, -d + 2.2, ["#7A4A32", "#8E5A42", "#6A4A38", "#9A6A4A"][k]);
    for (let k = 0; k < 8; k++) bx(b, -4.8 + k * 1.3, -4.1 + k * 1.3, 2.9, 3.6, -d + 0.8, -d + 1.5, ["#E86A4A", "#F2C94C", "#6AA84F", "#E8A04A"][k % 4]);
    bx(b, -5.5, 5.5, 0.4, 1.2, -3.2, -2.2, "#8A5A3A");
    bx(E.L, -5.5, 5.5, 1.2, 1.3, -3.2, -2.2, "#F2D8A0", 0.8);
    // cadre de la devanture, fenêtres de l'étage
    bx(b, -5.5, -5.2, 0.5, 4.7, -0.1, 0.4, "#6A3A2A");
    bx(b, 5.2, 5.5, 0.5, 4.7, -0.1, 0.4, "#6A3A2A");
    bx(b, -5.5, 5.5, 4.6, 5.0, -0.1, 0.4, "#6A3A2A");
    for (const x of [-4.2, 0, 4.2]) fenetre(E, x, 5.5, 7.5, 0.9, 2, "#F2E8D4");
    // auvent rayé incliné
    for (let k = 0; k < 10; k++) {
      const x0 = -7.0 + k * 1.4;
      b.boite([x0 + 0.7, 4.95, 1.7], [1.4, 0.16, 3.7], k % 2 ? "#F2E6CC" : "#C0392B", [0.2, 0, 0]);
    }
    bx(b, -7.1, -6.9, 0.0, 4.6, 3.2, 3.4, "#4A3A2E");
    bx(b, 6.9, 7.1, 0.0, 4.6, 3.2, 3.4, "#4A3A2E");
    // étal devant la boutique : caisses de fruits, bocaux
    for (let k = 0; k < 4; k++) {
      const x = -4.5 + k * 3;
      bx(b, x, x + 2.2, 0, 1.3, 2.6, 4.3, k % 2 ? "#9A6A3E" : "#B58A52");
      for (let j = 0; j < 6; j++) b.boule([x + 0.4 + (j % 3) * 0.7, 1.45 + (j > 2 ? 0.3 : 0), 3.0 + (j > 2 ? 0.9 : 0.3)], [0.32, 0.32, 0.32], ["#E85A4A", "#F2C94C", "#7DB45A", "#E8913A"][(j + k) % 4], 0);
    }
    bx(E.L, 6.2, 6.8, 5.2, 5.7, 0.3, 0.9, "#FFD27A", 1);
    // petit lampadaire de façade
    bx(b, 6.6, 6.7, 3.5, 5.7, 0.2, 0.3, "#2A2A30");
  });
  d2.lampes.push({ p: loc(BOUT.p, BOUT.ry)(-8, 0, 2.5), type: "boutique" });
}

function maisonFamille(E: Ens, d2: DonneesPlace) {
  const M = MAISON;
  E.dans(M.p, M.ry, () => {
    const { w, d, h } = M;
    const b = E.b;
    const mu = "#EBD9B8";
    const trous: Trou[] = [[M.fenX - M.fenHW, M.fenX + M.fenHW, M.fenY0, M.fenY1], [M.porteX - M.porteHW, M.porteX + M.porteHW, 0.1, M.porteH]];
    mur(b, -w / 2, w / 2, 0, h, -0.7, 0, mu, trous);
    bx(b, -w / 2, -w / 2 + 0.7, 0, h, -d, -0.7, mu);
    bx(b, w / 2 - 0.7, w / 2, 0, h, -d, -0.7, mu);
    bx(b, -w / 2, w / 2, 0, h, -d, -d + 0.7, mu);
    bx(b, -w / 2, w / 2, 0, M.sol, -d, 0, "#6A4A34");
    bx(b, -w / 2, w / 2, h - 0.5, h, -d, 0, "#D9C9A5");
    // soubassement, encadrements
    bx(b, -w / 2 - 0.15, w / 2 + 0.15, 0, 1.0, -d - 0.15, 0.15, "#9C9080");
    bx(b, M.fenX - M.fenHW - 0.3, M.fenX + M.fenHW + 0.3, M.fenY1, M.fenY1 + 0.4, -0.7, 0.35, "#F4EEDD");
    bx(b, M.fenX - M.fenHW - 0.3, M.fenX - M.fenHW, M.fenY0, M.fenY1, -0.7, 0.3, "#F4EEDD");
    bx(b, M.fenX + M.fenHW, M.fenX + M.fenHW + 0.3, M.fenY0, M.fenY1, -0.7, 0.3, "#F4EEDD");
    bx(b, M.fenX - M.fenHW - 0.5, M.fenX + M.fenHW + 0.5, M.fenY0 - 0.3, M.fenY0, -0.7, 0.8, "#F4EEDD");
    // jardinière fleurie
    bx(b, M.fenX - M.fenHW, M.fenX + M.fenHW, M.fenY0 - 1.0, M.fenY0 - 0.3, 0.2, 0.9, "#8A5A36");
    for (let k = 0; k < 8; k++) b.boule([M.fenX - M.fenHW + 0.35 + k * 0.5, M.fenY0 - 0.2 + alea(k) * 0.15, 0.55], [0.26, 0.26, 0.26], ["#E85A6B", "#F2C94C", "#F4F0E6", "#B07CE0"][k % 4], 0);
    // volets bleus ouverts de chaque côté de la fenêtre
    for (const s of [-1, 1]) {
      const cx = M.fenX + s * (M.fenHW + 0.75);
      bx(b, cx - 0.55, cx + 0.55, M.fenY0 - 0.1, M.fenY1 + 0.15, -0.1, 0.1, "#4A7FA8");
      for (let l = 0; l < 7; l++) bx(b, cx - 0.5, cx + 0.5, M.fenY0 + 0.2 + l * 0.55, M.fenY0 + 0.27 + l * 0.55, 0.1, 0.16, "#3A6890");
    }
    // porte teal, perron, lanterne
    bx(b, M.porteX - M.porteHW - 0.3, M.porteX + M.porteHW + 0.3, M.porteH, M.porteH + 0.4, -0.7, 0.4, "#F4EEDD");
    bx(b, M.porteX - M.porteHW, M.porteX + M.porteHW, 0.1, M.porteH, -0.55, -0.35, "#3F6E8F");
    for (let k = 0; k < 3; k++) bx(b, M.porteX - M.porteHW + 0.3, M.porteX + M.porteHW - 0.3, 0.8 + k * 1.25, 1.7 + k * 1.25, -0.36, -0.3, "#335A75");
    bx(b, M.porteX + M.porteHW - 0.5, M.porteX + M.porteHW - 0.3, 2.1, 2.3, -0.36, -0.1, "#D9B75A");
    bx(b, M.porteX - 2.6, M.porteX + 2.6, 0, 0.35, 0, 2.0, "#B9AE9A");
    bx(b, M.porteX - 2.2, M.porteX + 2.2, 0, 0.2, 2.0, 2.9, "#9C9080");
    // toit de tuiles à deux pans (faîtage le long de x) et cheminée
    const hr = 3.6;
    const a = Math.atan2(hr, d / 2);
    for (const s of [-1, 1]) {
      const demi = d / 2 + 0.8;
      const cz = -d / 2 + (s * demi) / 2;
      const cy = h + hr - (demi / 2) * Math.tan(a) + 0.2;
      b.boite([0, cy, cz], [w + 1.6, 0.4, demi / Math.cos(a) + 0.3], s > 0 ? "#B5543A" : "#9E4630", [s * a, 0, 0]);
    }
    for (const s of [-1, 1]) b.dans([s * (w / 2 - 0.1), 0, -d / 2], PI / 2, () => b.pignon([0, h, 0], d, hr, 0.6, mu));
    bx(b, w * 0.28, w * 0.28 + 1.5, h + 1, h + hr + 2.2, -d * 0.6, -d * 0.6 + 1.5, "#9C8E7C");
    bx(b, w * 0.28 - 0.2, w * 0.28 + 1.7, h + hr + 2.2, h + hr + 2.5, -d * 0.6 - 0.2, -d * 0.6 + 1.7, "#7C6E5E");
    // lucarne à l'étage
    bx(b, -1.4, 1.4, h + 0.4, h + 2.8, -d * 0.35, -d * 0.35 + 0.8, mu);
    bx(b, -1.6, 1.6, h + 2.8, h + 3.1, -d * 0.35 - 0.2, -d * 0.35 + 1.0, "#B5543A");
    bx(b, -0.9, 0.9, h + 0.9, h + 2.5, -d * 0.35 + 0.8, -d * 0.35 + 0.9, C.vitre);
    // intérieur chaud : mur du fond, côtés, plafond ; table, lampe, bibliothèque
    const L = E.L;
    bx(L, -w / 2 + 0.7, w / 2 - 0.7, M.sol, M.sol + 0.02, -d + 0.7, -0.7, "#9C6A44", 0.9);
    bx(L, -w / 2 + 0.7, w / 2 - 0.7, M.sol, h - 0.5, -d + 0.7, -d + 0.8, "#E6B078", 0.95);
    bx(L, -w / 2 + 0.7, -w / 2 + 0.8, M.sol, h - 0.5, -d + 0.8, -0.7, "#D9A068", 0.8);
    bx(L, w / 2 - 0.8, w / 2 - 0.7, M.sol, h - 0.5, -d + 0.8, -0.7, "#D9A068", 0.8);
    bx(L, -w / 2 + 0.8, w / 2 - 0.8, h - 0.6, h - 0.5, -d + 0.8, -0.7, "#C98C58", 0.7);
    bx(b, -6.0, -4.0, M.sol, M.sol + 4.4, -d + 0.8, -d + 1.6, "#7A4A2E");
    for (let k = 0; k < 4; k++) bx(b, -5.9, -4.1, M.sol + 0.9 + k * 1.0, M.sol + 1.0 + k * 1.0, -d + 0.8, -d + 1.6, "#5A3A24");
    bx(b, M.fenX + 1.4, M.fenX + 4.2, M.sol, M.sol + 1.4, -5.4, -3.6, "#8A5A3A");
    bx(L, M.fenX + 2.3, M.fenX + 3.3, M.sol + 1.4, M.sol + 2.3, -4.9, -4.1, "#FFE9B0", 1);
    bx(b, M.fenX - 1.8, M.fenX + 1.8, M.sol, M.sol + 1.1, -d + 1.0, -d + 2.6, "#6A5A8A");
    // chaise vide à côté de la fenêtre (le souvenir)
    bx(b, M.fenX - 4.6, M.fenX - 3.4, M.sol, M.sol + 1.4, -2.6, -1.4, "#8A5A3A");
    bx(b, M.fenX - 4.6, M.fenX - 3.4, M.sol + 1.4, M.sol + 3.0, -2.7, -2.5, "#8A5A3A");
  });
  d2.lampes.push({ p: loc(M.p, M.ry)(9.5, 0, 4), type: "maison" });
}

// ------------------------------------------------------------------ Place, avenue, quartiers
function sol(E: Ens, d2: DonneesPlace) {
  const b = E.b;
  const L = E.L;
  // grand sol sombre
  bx(b, -1100, 1100, -2, -0.02, -1100, 1100, "#2C2F3B");
  // avenue sud et trottoirs
  bx(b, -6, 6, -0.02, 0.05, 40, 330, C.asphalte);
  bx(b, -9.5, -6, -0.02, 0.2, 40, 330, C.trottoir);
  bx(b, 6, 9.5, -0.02, 0.2, 40, 330, C.trottoir);
  for (let z = 62; z < 330; z += 8) bx(b, -0.12, 0.12, 0.05, 0.07, z, z + 3.6, "#C9BE8A");
  // rues transversales et anneau routier
  b.anneau([0, 0, 0], 69, 77, 0.04, C.asphalte, "#2A2B35", 0, 72);
  // la place : anneaux concentriques de pavés et rayons
  const rings: Array<[number, number, string]> = [
    [49.2, 51.2, C.pierreF], [46, 49.2, C.pave[2]], [39, 46, C.pave[1]], [33, 39, C.pave[0]], [27, 33, C.pave[1]], [20, 27, C.pave[2]], [13, 20, C.pave[0]], [7, 13, C.pave[1]], [0.01, 7, C.pave[3]],
  ];
  for (const [r0, r1, c] of rings) {
    if (r0 < 0.1) b.disque([0, 0.05, 0], r1, c, 48);
    else b.anneau([0, 0, 0], r0, r1, 0.05, c, "#6E675C", 0, 64);
  }
  for (let k = 0; k < 24; k++) {
    const a = (k * 15 * PI) / 180;
    b.boite([Math.sin(a) * 28.5, 0.07, -Math.cos(a) * 28.5], [0.3, 0.04, 43], "#7A7266", [0, a, 0]);
  }
  b.disque([0, 0.09, 0], 3.2, "#7A7266", 24);
  b.disque([0, 0.11, 0], 2.4, "#CDB26A", 24);
  b.disque([0, 0.13, 0], 1.2, "#7A7266", 16);
  // trottoir bas autour de la place + premier anneau de rues
  b.anneau([0, 0, 0], 51.2, 53.6, 0.22, C.trottoir, "#6A6674", 0, 64);
  void L;
}

function mobilier(E: Ens, d2: DonneesPlace) {
  const b = E.b;
  // arbres cubiques en bacs
  for (const az of [62, 92, 122, 152, 208, 236, 258, 316]) {
    const p = polaire(az, 37);
    d2.arbres.push(p);
    b.boite([p[0], 0.4, p[2]], [3.2, 0.8, 3.2], "#8A8070");
    b.boite([p[0], 2.4, p[2]], [0.7, 3.6, 0.7], "#5A4030");
    b.boite([p[0], 5.0, p[2]], [4.4, 3.0, 4.4], ["#3F7A4A", "#4E8A46", "#37704A"][az % 3]);
    b.boite([p[0], 7.0, p[2]], [3.0, 2.2, 3.0], ["#4E8A56", "#5C9A4C", "#448A5A"][az % 3]);
    // bancs
    for (const da of [-3.5, 3.5]) {
      const q = polaire(az + da, 34);
      E.dans(q, capCentre(q), () => {
        bx(b, -1.4, 1.4, 0.9, 1.1, -0.4, 0.4, "#7A5A3A");
        bx(b, -1.4, 1.4, 1.1, 2.0, -0.5, -0.35, "#7A5A3A");
        bx(b, -1.3, -1.1, 0, 0.9, -0.3, 0.3, "#2A2A30");
        bx(b, 1.1, 1.3, 0, 0.9, -0.3, 0.3, "#2A2A30");
      });
    }
  }
  // panneaux : poteaux et pieds (le panneau lui-même est dynamique)
  for (const s of SIGNES) {
    E.dans(s.p, s.ry, () => {
      bx(b, -2.0, -1.7, 0, SIGNE.y0 + 0.2, -0.2, 0.1, "#3A3C4A");
      bx(b, 1.7, 2.0, 0, SIGNE.y0 + 0.2, -0.2, 0.1, "#3A3C4A");
      bx(b, -2.3, 2.3, 0, 0.35, -0.5, 0.4, "#6E6A76");
    });
  }
}

function lampadaires(E: Ens, d2: DonneesPlace) {
  const b = E.b;
  for (const l of LAMPES) {
    const [x, , z] = l.p;
    const tow = Math.atan2(-x, -z);
    E.dans([x, 0, z], tow, () => {
      b.cylindre([0, 0, 0], 0.4, 0.5, "#2A2B35", 8);
      b.cylindre([0, 0.5, 0], 0.17, H_LAMPE - 0.5, "#2A2B35", 6);
      bx(b, -0.2, 0.2, H_LAMPE - 0.9, H_LAMPE - 0.5, -0.2, 0.2, "#2A2B35");
      bx(E.L, -0.55, 0.55, H_LAMPE, H_LAMPE + 1.1, -0.55, 0.55, C.chaud, 1);
      bx(b, -0.75, 0.75, H_LAMPE + 1.1, H_LAMPE + 1.35, -0.75, 0.75, "#25252E");
      bx(b, -0.12, 0.12, H_LAMPE + 1.35, H_LAMPE + 1.7, -0.12, 0.12, "#25252E");
    });
    E.L.disque([x, 0.12, z], l.type === "arc" ? 7 : 5.5, "#4E3E2A", 12);
    d2.lampes.push({ p: [x, H_LAMPE + 0.55, z], type: l.type });
  }
}

function collines(E: Ens) {
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * PI * 2 + alea(k) * 0.2;
    const r = 340 + alea(k + 3) * 30;
    const h = 30 + alea(k + 7) * 60;
    E.b.cone([Math.sin(a) * r, -1, -Math.cos(a) * r], 60 + alea(k + 9) * 50, h, k % 2 ? "#314A52" : "#2C3E4A", 6);
  }
}

/** Ombres longues (aube) : parallélogrammes sur le sol, dans la direction opposée au soleil (est-nord-est → ouest-sud-ouest). */
function ombresLongues(bats: Array<{ p: V3; ry: number; w: number; d: number; h: number }>): THREE.BufferGeometry {
  const dir: V3 = [Math.sin((255 * PI) / 180), 0, -Math.cos((255 * PI) / 180)];
  const pos: number[] = [];
  const quad = (a: V3, bb: V3, c: V3, dd: V3) => pos.push(...a, ...bb, ...c, ...a, ...c, ...dd);
  const Y = 0.1;
  const k = 2.4;
  for (const o of bats) {
    const f = loc(o.p, o.ry);
    const long = Math.min(o.h * k, 60);
    const base: V3[] = [f(-o.w / 2, Y, 0), f(o.w / 2, Y, 0), f(o.w / 2, Y, -o.d), f(-o.w / 2, Y, -o.d)];
    for (let i = 0; i < 4; i++) {
      const a = base[i];
      const bb = base[(i + 1) % 4];
      quad(a, bb, [bb[0] + dir[0] * long, Y, bb[2] + dir[2] * long], [a[0] + dir[0] * long, Y, a[2] + dir[2] * long]);
    }
  }
  for (const s of SIGNES) {
    const f = loc(s.p, s.ry);
    const a = f(-SIGNE.w / 2, Y, 0);
    const bb = f(SIGNE.w / 2, Y, 0);
    const lo = (SIGNE.y0 + 0.4) * k;
    const hi = (SIGNE.y0 + SIGNE.h) * k;
    quad([a[0] + dir[0] * lo, Y, a[2] + dir[2] * lo], [bb[0] + dir[0] * lo, Y, bb[2] + dir[2] * lo], [bb[0] + dir[0] * hi, Y, bb[2] + dir[2] * hi], [a[0] + dir[0] * hi, Y, a[2] + dir[2] * hi]);
    for (const x of [-1.85, 1.85]) {
      const q = f(x, Y, 0);
      quad([q[0] - 0.15, Y, q[2]], [q[0] + 0.15, Y, q[2]], [q[0] + 0.15 + dir[0] * lo, Y, q[2] + dir[2] * lo], [q[0] - 0.15 + dir[0] * lo, Y, q[2] + dir[2] * lo]);
    }
  }
  for (const l of LAMPES) {
    if (l.type === "avenue") continue;
    const q = l.p;
    const L2 = H_LAMPE * k;
    quad([q[0] - 0.2, Y, q[2]], [q[0] + 0.2, Y, q[2]], [q[0] + 0.2 + dir[0] * L2, Y, q[2] + dir[2] * L2], [q[0] - 0.2 + dir[0] * L2, Y, q[2] + dir[2] * L2]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return g;
}

export function construirePlace(): ZonesPlace {
  const E = new Ens(new Batisseur(false), new Batisseur(false), new Batisseur(false), new Batisseur(false));
  const d2: DonneesPlace = { lampes: [], fenetres: [], arbres: [] };
  const ombresDe: Array<{ p: V3; ry: number; w: number; d: number; h: number }> = [];
  sol(E, d2);
  mobilier(E, d2);
  lampadaires(E, d2);
  collines(E);

  // premier anneau : 30 bâtiments de 12°, ruelles aux deux slots étroits, avenue au sud
  let bat = 0;
  for (let k = 0; k < NB_SLOT; k++) {
    if (k === K_AVENUE) continue;
    const az = SLOT_AZ(k);
    const p = polaire(az, R_FAC);
    const ry = capCentre(p);
    if (k === K_TOUR) {
      tourHorloge(E, d2);
      ombresDe.push({ p, ry, w: 13, d: 13, h: 40 });
      continue;
    }
    if (k === K_BOUT) {
      boutique(E, d2);
      ombresDe.push({ p, ry, w: BOUT.w, d: BOUT.d, h: BOUT.h });
      continue;
    }
    if (k === K_MAISON) {
      maisonFamille(E, d2);
      ombresDe.push({ p, ry, w: MAISON.w, d: MAISON.d, h: MAISON.h + 3.6 });
      continue;
    }
    if (K_RUELLES.includes(k)) {
      for (const s of [-1, 1]) {
        const q = loc(p, ry)(s * 4.1, 0, 0);
        const h = 11 + alea(k * 3 + s) * 6;
        immeuble(E, d2, { p: q, ry, w: 3.9, d: D_FAC, h, mur: C.mur[(k + s + 10) % 10], toit: 0, seed: k * 5 + s + 20, bat: bat++, porte: false });
      }
      continue;
    }
    const h = 8.5 + alea(k * 7 + 1) * 8;
    const o: Bat = { p, ry, w: 10.8, d: D_FAC, h, mur: C.mur[Math.floor(alea(k * 3 + 2) * 10)], toit: alea(k * 11) < 0.45 ? 1 : alea(k * 13) < 0.5 ? 2 : 0, seed: k + 1, bat: bat++, porte: alea(k * 17) < 0.6 };
    immeuble(E, d2, o);
    ombresDe.push({ p, ry, w: o.w, d: o.d, h: h + (o.toit ? 3 : 0.6) });
  }
  // second anneau (derrière les ruelles), décalé de 6°
  for (let k = 0; k < NB_SLOT; k++) {
    const az = SLOT_AZ(k) + 6;
    if (Math.abs(((az - 180 + 540) % 360) - 180) < 7) continue; // avenue
    const p = polaire(az, R_FAC2);
    const ry = capCentre(p);
    const h = 10 + alea(k * 5 + 40) * 16;
    immeuble(E, d2, { p, ry, w: 11.2, d: 14, h, mur: C.mur[Math.floor(alea(k * 3 + 50) * 10)], toit: alea(k * 11 + 7) < 0.4 ? 1 : 0, seed: k + 100, bat: bat++, porte: false });
  }
  // quartiers en damier jusqu'à l'horizon
  for (let m = 0; m <= 10; m++) {
    for (const sg of [-1, 1]) {
      for (let j = -11; j <= 11; j++) {
        const x = sg * (16 + 22 * m);
        const z = 11 + j * 22;
        const r = Math.hypot(x, z);
        if (r < 106) continue;
        const seed = m * 31 + j * 17 + sg * 7 + 300;
        const h = 7 + alea(seed) * 15 + (r > 150 && alea(seed + 1) > 0.88 ? 20 : 0);
        lointain(E, d2, x, z, 13, 14, h, seed, r < 240);
      }
    }
  }
  const g = (x: Batisseur) => x.construire();
  return { sol: g(E.b), lum: g(E.L), fenA: g(E.A), fenB: g(E.B), ombres: ombresLongues(ombresDe), donnees: d2 };
}
