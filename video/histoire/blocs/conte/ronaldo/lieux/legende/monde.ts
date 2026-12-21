/**
 * Lieu « legende » (vidéo Ronaldo ; copie adaptée du lieu « epoques » de la vidéo Messi) — géométrie fixe du grand stade générique de nuit, fusionnée par zones teintées (une zone = un seul mesh),
 * construite une seule fois (mémo de module). Aucune inscription, aucun logo, aucun écusson : sièges unis, panneaux vides.
 */
import * as THREE from "three";
import { Batisseur } from "../../../../geo";
import { alea } from "./pure";
import { BANC, BUT, H_MAT, MATS, TRIB, TUNNEL, TX, TZ } from "./histoire";

type G3 = THREE.BufferGeometry;
const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c);
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c);
function arcSol(b: Batisseur, cx: number, cz: number, r: number, a0: number, a1: number, w: number, y: number, c: string, n = 28) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const L = 2 * r * Math.sin((a1 - a0) / n / 2) * 1.08;
    b.boite([cx + r * Math.cos(u), y, cz + r * Math.sin(u)], [w, 0.02, L], c, [0, -u, 0]);
  }
}
/** Pelouse rayée + lignes blanches d'un terrain de football (demi-longueur X, demi-largeur Z). */
export function pelouse(b: Batisseur, X: number, Z: number, verts: [string, string], ligne: string, bord: number) {
  fl(b, -X - bord, X + bord, -Z - bord, Z + bord, 0, verts[1]);
  const n = 14;
  for (let i = 0; i < n; i++) fl(b, -X + (2 * X * i) / n, -X + (2 * X * (i + 1)) / n, -Z, Z, 0.01, verts[i % 2]);
  const w = 0.22;
  const y = 0.03;
  fl(b, -X, X, -Z - w / 2, -Z + w / 2, y, ligne);
  fl(b, -X, X, Z - w / 2, Z + w / 2, y, ligne);
  fl(b, -X - w / 2, -X + w / 2, -Z, Z, y, ligne);
  fl(b, X - w / 2, X + w / 2, -Z, Z, y, ligne);
  fl(b, -w / 2, w / 2, -Z, Z, y, ligne);
  arcSol(b, 0, 0, 7.4, 0, Math.PI * 2, w, y, ligne, 44);
  b.disque([0, y + 0.004, 0], 0.32, ligne, 12);
  for (const s of [-1, 1]) {
    const xb = s * X;
    // surface de réparation et surface de but
    const xs = s * (X - 13);
    fl(b, Math.min(xb, xs), Math.max(xb, xs), -12.5 - w / 2, -12.5 + w / 2, y, ligne);
    fl(b, Math.min(xb, xs), Math.max(xb, xs), 12.5 - w / 2, 12.5 + w / 2, y, ligne);
    fl(b, xs - w / 2, xs + w / 2, -12.5, 12.5, y, ligne);
    const xg = s * (X - 4.6);
    fl(b, Math.min(xb, xg), Math.max(xb, xg), -6.2 - w / 2, -6.2 + w / 2, y, ligne);
    fl(b, Math.min(xb, xg), Math.max(xb, xg), 6.2 - w / 2, 6.2 + w / 2, y, ligne);
    fl(b, xg - w / 2, xg + w / 2, -6.2, 6.2, y, ligne);
    b.disque([s * (X - 9), y + 0.004, 0], 0.26, ligne, 10);
    arcSol(b, s * (X - 9), 0, 7.4, s > 0 ? Math.PI - 0.93 : -0.93, s > 0 ? Math.PI + 0.93 : 0.93, w, y, ligne, 16);
    // arcs de coin
    for (const sz of [-1, 1]) arcSol(b, xb, sz * Z, 1.2, s > 0 ? (sz > 0 ? Math.PI : Math.PI / 2) : sz > 0 ? -Math.PI / 2 : 0, s > 0 ? (sz > 0 ? (3 * Math.PI) / 2 : Math.PI) : sz > 0 ? 0 : Math.PI / 2, w * 0.8, y, ligne, 6);
  }
}
/** Cage de but (poteaux et barre blancs, filet en quadrillage) côté s, ouverte vers le centre. */
export function cage(poteaux: Batisseur, filet: Batisseur, s: number, X: number, l: number, h: number, p: number, blanc: string, fil: string) {
  const e = 0.24;
  const xa = s * X;
  const xf = s * (X + p);
  bx(poteaux, xa - e / 2, xa + e / 2, 0, h, -l - e / 2, -l + e / 2, blanc);
  bx(poteaux, xa - e / 2, xa + e / 2, 0, h, l - e / 2, l + e / 2, blanc);
  bx(poteaux, xa - e / 2, xa + e / 2, h - e / 2, h + e / 2, -l, l, blanc);
  // arceaux arrière
  bx(poteaux, Math.min(xa, xf), Math.max(xa, xf), h - 0.06, h + 0.06, -l - 0.06, -l + 0.06, fil);
  bx(poteaux, Math.min(xa, xf), Math.max(xa, xf), h - 0.06, h + 0.06, l - 0.06, l + 0.06, fil);
  bx(poteaux, xf - 0.06, xf + 0.06, 0, h * 0.75, -l - 0.06, -l + 0.06, fil);
  bx(poteaux, xf - 0.06, xf + 0.06, 0, h * 0.75, l - 0.06, l + 0.06, fil);
  // filet : fond (incliné), toit, côtés, en fils fins
  const fw = 0.035;
  for (let z = -l; z <= l + 0.01; z += 0.7) {
    filet.boite([(xa + xf) / 2, h - 0.02, z], [Math.abs(xf - xa), fw, fw], fil);
    filet.boite([xf, h * 0.375, z], [fw, h * 0.75, fw], fil);
    filet.boite([xf - s * 0.0, h * 0.875, z], [fw, h * 0.25, fw], fil, [0, 0, s * 0.6]);
  }
  for (let y = 0.35; y < h; y += 0.7) filet.boite([xf, y * 0.75, 0], [fw, fw, 2 * l], fil);
  for (let x = 0; x <= p + 0.01; x += 0.65) {
    filet.boite([xa + s * x, h - 0.02, 0], [fw, fw, 2 * l], fil);
    for (const sz of [-1, 1]) filet.boite([xa + s * x, h / 2, sz * l], [fw, h, fw], fil);
  }
  for (let y = 0.35; y < h; y += 0.7) for (const sz of [-1, 1]) filet.boite([(xa + xf) / 2, y, sz * l], [Math.abs(xf - xa), fw, fw], fil);
}

export type ZonesStade = { sol: G3; tribunes: G3; sieges: G3; struct: G3; poteaux: G3; filet: G3; tunnel: G3; foule: G3; ecran: G3 };
function construire(): ZonesStade {
  const s = new Batisseur(false);
  const t = new Batisseur(false);
  const se = new Batisseur(false);
  const st = new Batisseur(false);
  const po = new Batisseur(false);
  const fi = new Batisseur(false);
  const tu = new Batisseur(true);
  const fo = new Batisseur(false);
  const ec = new Batisseur(false);
  // pelouse et piste autour (bord sombre)
  pelouse(s, TX, TZ, ["#3E8A45", "#35793C"], "#F2F2EA", 6);
  fl(s, -TRIB.X - 2, TRIB.X + 2, -TRIB.Z - 2, TRIB.Z + 2, -0.02, "#2A3A2C");
  for (const sg of [-1, 1]) cage(po, fi, sg, TX, BUT.l, BUT.h, BUT.p, "#F4F4F0", "#DADCE2");
  // panneaux bas autour du terrain (unis, sans texte)
  for (let x = -TX; x < TX; x += 8) {
    bx(st, x + 0.2, x + 7.8, 0, 1.0, -TZ - 4.4, -TZ - 4.1, "#2A1A22");
    bx(st, x + 0.2, x + 7.8, 0, 1.0, TZ + 4.1, TZ + 4.4, "#2A1A22");
  }
  // tribunes en escalier (quatre côtés), tunnel au sud : rangs au-dessus de l'ouverture seulement
  const { X, Z, N, PAS, HAUT } = TRIB;
  for (let i = 0; i < N; i++) {
    const a = X + i * PAS;
    const c = Z + i * PAS;
    const y = (i + 1) * HAUT;
    // tribunes rouge sombre (rangs bas) et vert sombre (rangs hauts), couleurs unies génériques
    const haut = i >= 8;
    const col = haut ? (i % 2 ? "#123A2A" : "#16432F") : i % 2 ? "#4A1820" : "#531C24";
    const sie = haut ? (i % 2 ? "#1E5A40" : "#1A5038") : i % 2 ? "#7A2430" : "#6E202B";
    bx(t, -a - PAS, a + PAS, 0, y, -c - PAS, -c, col);
    bx(t, -a - PAS, -a, 0, y, -c, c, col);
    bx(t, a, a + PAS, 0, y, -c, c, col);
    // sud : deux segments + linteau au-dessus du tunnel
    bx(t, -a - PAS, -TUNNEL.l - 0.6, 0, y, c, c + PAS, col);
    bx(t, TUNNEL.l + 0.6, a + PAS, 0, y, c, c + PAS, col);
    if (y > TUNNEL.h + 0.6) bx(t, -TUNNEL.l - 0.6, TUNNEL.l + 0.6, TUNNEL.h + 0.6, y, c, c + PAS, col);
    // dossiers de sièges (liseré) sur chaque rang
    const ys = y + 0.25;
    bx(se, -a - PAS + 0.2, a + PAS - 0.2, y, ys, -c - PAS + 0.15, -c - PAS + 0.45, sie);
    bx(se, -a - PAS + 0.15, -a - PAS + 0.45, y, ys, -c, c, sie);
    bx(se, a + PAS - 0.45, a + PAS - 0.15, y, ys, -c, c, sie);
    bx(se, -a - PAS + 0.2, -TUNNEL.l - 0.6, y, ys, c + PAS - 0.45, c + PAS - 0.15, sie);
    bx(se, TUNNEL.l + 0.6, a + PAS - 0.2, y, ys, c + PAS - 0.45, c + PAS - 0.15, sie);
  }
  const X2 = X + N * PAS;
  const Z2 = Z + N * PAS;
  const Y2 = N * HAUT;
  // mur arrière haut et auvent (toit ouvert au centre)
  bx(st, -X2 - 1, X2 + 1, 0, Y2 + 5, -Z2 - 1, -Z2, "#1A1418");
  bx(st, -X2 - 1, X2 + 1, 0, Y2 + 5, Z2, Z2 + 1, "#1A1418");
  bx(st, -X2 - 1, -X2, 0, Y2 + 5, -Z2, Z2, "#1A1418");
  bx(st, X2, X2 + 1, 0, Y2 + 5, -Z2, Z2, "#1A1418");
  const auvent = 14;
  bx(st, -X2 - 1, X2 + 1, Y2 + 5, Y2 + 5.8, -Z2 - 1, -Z2 + auvent, "#0F1528");
  bx(st, -X2 - 1, X2 + 1, Y2 + 5, Y2 + 5.8, Z2 - auvent, Z2 + 1, "#0F1528");
  bx(st, -X2 - 1, -X2 + auvent, Y2 + 5, Y2 + 5.8, -Z2 + auvent, Z2 - auvent, "#0F1528");
  bx(st, X2 - auvent, X2 + 1, Y2 + 5, Y2 + 5.8, -Z2 + auvent, Z2 - auvent, "#0F1528");
  // bord lumineux de l'auvent (ligne pâle, éteinte dans la nuit)
  bx(ec, -X2 + auvent, X2 - auvent, Y2 + 4.9, Y2 + 5.1, -Z2 + auvent - 0.1, -Z2 + auvent + 0.1, "#3A4C7A");
  bx(ec, -X2 + auvent, X2 - auvent, Y2 + 4.9, Y2 + 5.1, Z2 - auvent - 0.1, Z2 - auvent + 0.1, "#3A4C7A");
  // poteaux d'auvent
  for (let x = -X2 + 6; x <= X2 - 6; x += 18) {
    bx(st, x - 0.3, x + 0.3, Y2, Y2 + 5, -Z2 + 0.4, -Z2 + 1, "#1A2238");
    bx(st, x - 0.3, x + 0.3, Y2, Y2 + 5, Z2 - 1, Z2 - 0.4, "#1A2238");
  }
  // banc de touche abrité (nord-ouest) : assise, dossier, abri en plexiglas sombre
  bx(st, BANC[0] - 3.2, BANC[0] + 3.2, 0.95, 1.12, BANC[2] - 0.55, BANC[2] + 0.45, "#2E3440");
  bx(st, BANC[0] - 3.2, BANC[0] + 3.2, 1.12, 2.3, BANC[2] - 0.62, BANC[2] - 0.48, "#2A303C");
  for (const dx of [-2.9, 0, 2.9]) bx(st, BANC[0] + dx - 0.1, BANC[0] + dx + 0.1, 0, 0.95, BANC[2] - 0.3, BANC[2] + 0.2, "#1A1E26");
  bx(st, BANC[0] - 3.6, BANC[0] + 3.6, 4.4, 4.6, BANC[2] - 1.0, BANC[2] + 1.6, "#1C2230");
  for (const sx of [-1, 1]) bx(st, BANC[0] + sx * 3.5 - 0.08, BANC[0] + sx * 3.5 + 0.08, 0, 4.4, BANC[2] - 0.9, BANC[2] + 1.5, "#283040");
  bx(st, BANC[0] - 3.6, BANC[0] + 3.6, 0, 4.4, BANC[2] - 1.0, BANC[2] - 0.9, "#1A2030");
  // mâts d'éclairage (pylône + tête en grille)
  for (const m of MATS) {
    const dx = -Math.sign(m[0]);
    const dz = -Math.sign(m[2]);
    st.cylindre([m[0], 0, m[2]], 0.9, H_MAT, "#2A3348", 6, 0.55);
    st.dans([m[0], H_MAT, m[2]], Math.atan2(dx, dz), () => {
      st.boite([0, 1.6, 0.6], [9, 4.6, 0.6], "#1E2638", [-0.35, 0, 0]);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) ec.dans([m[0], H_MAT, m[2]], Math.atan2(dx, dz), () => ec.boite([-3.3 + i * 2.2, 0.6 + j * 2.0, 1.0 + j * 0.65], [1.7, 1.5, 0.2], "#D8DCE6", [-0.35, 0, 0]));
    });
  }
  // tunnel des joueurs (sud) : sol, murs, plafond, lumière chaude au fond (plan émissif dessiné par le Decor)
  const { l, h, z0, z1 } = TUNNEL;
  bx(tu, -l, l, -0.1, 0.02, z0 - 0.5, z1, "#4A4038");
  bx(tu, -l - 0.6, -l, 0, h + 0.6, z0, z1, "#3C3A44");
  bx(tu, l, l + 0.6, 0, h + 0.6, z0, z1, "#3C3A44");
  bx(tu, -l - 0.6, l + 0.6, h, h + 0.6, z0, z1, "#2C2A34");
  for (let z = z0 + 3; z < z1; z += 5) {
    bx(tu, -l + 0.02, -l + 0.12, 0, h, z - 0.25, z + 0.25, "#55525E");
    bx(tu, l - 0.12, l - 0.02, 0, h, z - 0.25, z + 0.25, "#55525E");
    bx(tu, -l, l, h - 0.12, h - 0.02, z - 0.25, z + 0.25, "#55525E");
  }
  // cadre du tunnel côté terrain
  bx(st, -l - 0.9, -l, 0, h + 0.9, z0 - 0.3, z0 + 0.5, "#46506A");
  bx(st, l, l + 0.9, 0, h + 0.9, z0 - 0.3, z0 + 0.5, "#46506A");
  bx(st, -l - 0.9, l + 0.9, h, h + 0.9, z0 - 0.3, z0 + 0.5, "#46506A");
  // foule (affichée seulement pour « les stades pleins ») : silhouettes en blocs sur les gradins
  let k = 0;
  const CH = ["#E9E2D0", "#86C3EC", "#F2F2F2", "#2B3A66", "#C9D2E8", "#3A2A20", "#7A8296", "#F5C542", "#1F2C52", "#B5332E"];
  for (let i = 1; i < N; i += 1) {
    const y = (i + 1) * HAUT;
    const hx = X + i * PAS + PAS * 0.5;
    const hz = Z + i * PAS + PAS * 0.5;
    const poser = (x: number, z: number) => {
      k++;
      if (alea(k * 0.77) > 0.8) return;
      const c = CH[Math.floor(alea(k * 1.7) * CH.length)];
      fo.boite([x, y + 0.6, z], [0.85, 1.1, 0.6], c);
      fo.boite([x, y + 1.45, z], [0.56, 0.56, 0.56], alea(k * 2.3) < 0.5 ? "#C98F66" : "#E6B98F");
    };
    for (let x = -hx + 0.8; x <= hx - 0.8; x += 1.6) {
      poser(x, -hz);
      if (Math.abs(x) > TUNNEL.l + 1 || y > TUNNEL.h + 1) poser(x, hz);
    }
    for (let z = -hz + 0.8; z <= hz - 0.8; z += 1.6) {
      poser(-hx, z);
      poser(hx, z);
    }
  }
  // sol hors stade (parvis sombre) pour les vues plongeantes
  fl(s, -260, 260, -260, 260, -0.2, "#0A0C14");
  return { sol: s.construire(), tribunes: t.construire(), sieges: se.construire(), struct: st.construire(), poteaux: po.construire(), filet: fi.construire(), tunnel: tu.construire(), foule: fo.construire(), ecran: ec.construire() };
}

let cache: ZonesStade | null = null;
export const stade = () => (cache ??= construire());
