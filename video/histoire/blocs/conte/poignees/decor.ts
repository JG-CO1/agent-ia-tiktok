/**
 * « La police des poignées de main » (humour) — le décor (la place de Saluville, mémorisée) et les accessoires animés (l'APPAREIL jaune à
 * cou télescopique et mâchoires, ses écrans et ses tickets ; les rubans en vol ; le képi en vol ; la gerbe d'eau ; les pigeons ; le chien ;
 * la statue verbalisée ; l'insigne lancé ; la fumée du gratin ; le gyrophare). Voir monde.ts pour le plan.
 * Rien d'emprunté : aucun logo, aucune marque, aucune interface de jeu ; textes inventés.
 */
import {
  ARBRES,
  BALCON,
  BANCS,
  BASSIN,
  BOUL,
  EST,
  FONTAINE,
  GUERITE,
  LAMPADAIRES,
  LILAS,
  MAIRIE,
  MAISONS_N,
  MAISONS_S,
  MAMIE,
  NORD,
  OUEST,
  PANNEAU,
  POISS,
  PORTE,
  SOCLE,
  STATUE,
  SUD,
} from "./monde";
import { appareil, chien, fumeeGratin, gerbe, gyro, insigneVol, kepiVol, pigeons, rubansVol, statueVerbalisee, type DonneesE } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { kepiB } from "./persos";
import { G as GP, PI, alea, debout, squelette, tr, type M4, type V3 } from "./poses";
import {
  RATIO_CONTRA,
  RATIO_ECRAN,
  RATIO_ENS,
  RATIO_PANNEAU,
  RATIO_PLAQUE,
  texCadran,
  texContravention,
  texDrapeau,
  texEau,
  texEcranApp,
  texEnseigne,
  texFumee,
  texInsigne,
  texPanneau,
  texPaves,
  texPlaqueStatue,
  texRosace,
  texRuban,
  texTicket,
  texVitrine,
} from "./toile";

type Tx = ReturnType<typeof texPaves>;
const BLANC = "#F7F2E8";
const BOIS = "#8A5A32";
const BOIS_F = "#5E3A1E";
const OR = "#E8B030";
const TOIT = "#B5523A";
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);

// ================================================================== Murs
type Ouv = { a: number; b: number; y0: number; y1: number };
function rects(a0: number, a1: number, h: number, ouv: Ouv[]): Array<[number, number, number, number]> {
  const o = [...ouv].sort((p, r) => p.a - r.a);
  const r: Array<[number, number, number, number]> = [];
  let u = a0;
  for (const w of o) {
    if (w.a > u) r.push([u, w.a, 0, h]);
    if (w.y0 > 0.01) r.push([w.a, w.b, 0, w.y0]);
    if (w.y1 < h - 0.01) r.push([w.a, w.b, w.y1, h]);
    u = w.b;
  }
  if (u < a1) r.push([u, a1, 0, h]);
  return r;
}
/** Mur le long de x (`axe` "x", centre en z = `fixe`) ou de z (`axe` "z", centre en x = `fixe`), percé d'ouvertures ; faces texturées. */
function mur(L: Liste, axe: "x" | "z", fixe: number, ep: number, a0: number, a1: number, h: number, ouv: Ouv[], couleur: string, faces: { plus?: (l: number, hh: number) => Tx; moins?: (l: number, hh: number) => Tx } = {}): void {
  for (const [u0, u1, y0, y1] of rects(a0, a1, h, ouv)) {
    const uc = (u0 + u1) / 2;
    const yc = (y0 + y1) / 2;
    const du = u1 - u0;
    const dy = y1 - y0;
    if (du < 0.01 || dy < 0.01) continue;
    if (axe === "x") bx(L, [uc, yc, fixe], [du, dy, ep], couleur, "mat");
    else bx(L, [fixe, yc, uc], [ep, dy, du], couleur, "mat");
    for (const s of [1, -1] as const) {
      const f = s > 0 ? faces.plus : faces.moins;
      if (!f) continue;
      const t = f(du, dy);
      if (axe === "x") pq(L, [uc, yc, fixe + s * (ep / 2 + 0.02)], [du, dy], t, { r: [0, s > 0 ? 0 : PI, 0], rug: 0.85 });
      else pq(L, [fixe + s * (ep / 2 + 0.02), yc, uc], [du, dy], t, { r: [0, s > 0 ? PI / 2 : -PI / 2, 0], rug: 0.85 });
    }
  }
}
/** Fenêtre à cadre (repère : centre, face vers +z local). */
function fenetre(L: Liste, M: M4, l: number, h: number, cadre = BLANC, verre = "#6FA8CF"): void {
  bx(L, [0, 0, 0.1], [l + 0.3, h + 0.3, 0.2], cadre, "lisse", undefined, M);
  bx(L, [0, 0, 0.17], [l, h, 0.1], verre, "lisse", undefined, M);
  bx(L, [0, 0, 0.23], [0.08, h, 0.04], cadre, "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.12, 0.3], [l + 0.5, 0.1, 0.4], cadre, "lisse", undefined, M);
}
/** Volets ouverts de part et d'autre d'une fenêtre. */
function volets(L: Liste, M: M4, l: number, h: number, c: string): void {
  for (const s of [1, -1]) bx(L, [s * (l / 2 + 0.55), 0, 0.12], [0.7, h + 0.2, 0.1], c, "mat", undefined, M);
}
/** Arbre rond (tronc + feuillage en cubes). */
function arbre(L: Liste, p: V3, h = 1, g = 0): void {
  const M = tr(null, p, [0, g, 0], h);
  bx(L, [0, 1.6, 0], [0.55, 3.2, 0.55], "#6A4426", "mat", undefined, M);
  bx(L, [0, 4.4, 0], [3.4, 2.6, 3.4], "#3E9A3A", "mat", [0, 0.3, 0], M);
  bx(L, [0.3, 5.5, -0.2], [2.6, 2.0, 2.6], "#4FB044", "mat", [0, 0.9, 0], M);
  bx(L, [-0.2, 6.3, 0.2], [1.6, 1.4, 1.6], "#5CC24E", "mat", [0, 0.5, 0], M);
}
function lampadaire(L: Liste, p: V3): void {
  bx(L, [p[0], 0.25, p[2]], [0.5, 0.5, 0.5], "#2A2E36", "metal");
  bx(L, [p[0], 2.6, p[2]], [0.18, 4.8, 0.18], "#2A2E36", "metal");
  bx(L, [p[0], 5.15, p[2]], [0.6, 0.7, 0.6], "#FFE8B0", "lum", undefined, null, 1.15);
  bx(L, [p[0], 5.6, p[2]], [0.8, 0.18, 0.8], "#2A2E36", "metal");
}
/** Toit à deux pans (le long de x), sur un bâtiment [x0, x1] × [z0, z1] de hauteur h. */
function toit(L: Liste, x0: number, x1: number, z0: number, z1: number, h: number, c = TOIT): void {
  const p = z1 - z0;
  const pente = 0.5;
  const lp = (p / 2 + 0.5) / Math.cos(pente);
  for (const s of [1, -1]) bx(L, [(x0 + x1) / 2, h + Math.sin(pente) * lp * 0.5, (z0 + z1) / 2 + (s * Math.cos(pente) * lp) / 2 - s * 0.05], [x1 - x0 + 0.6, 0.3, lp], c, "mat", [s * pente, 0, 0]);
  // pignons
  for (const x of [x0 + 0.05, x1 - 0.05]) for (let i = 0; i < 4; i++) bx(L, [x, h + 0.35 + i * 0.6, (z0 + z1) / 2], [0.1, 0.6, p * (1 - i / 4.2)], "#E8DCC8", "mat");
}

// ================================================================== LA PLACE
function auvent(L: Liste, x0: number, x1: number, y: number, z: number, c: string): void {
  const n = Math.max(2, Math.round((x1 - x0) / 0.6));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) bx(L, [x0 + (i + 0.5) * w, y, z + 0.65], [w + 0.01, 0.1, 1.5], i % 2 ? BLANC : c, "mat", [0.38, 0, 0]);
  bx(L, [(x0 + x1) / 2, y - 0.38, z + 1.33], [x1 - x0, 0.3, 0.06], c, "mat");
}
/** Une boutique de la rangée nord (façade à z = NORD) : porte, deux vitrines, auvents, enseigne, toit. */
function boutique(L: Liste, b: { x0: number; x1: number; h: number; c: string; porte: number }, nom: string, ens: [string, string, string], auv: string, vit: string): void {
  const { x0, x1, h, c, porte } = b;
  const d = PORTE.l / 2;
  const ouv: Ouv[] = [{ a: porte - d, b: porte + d, y0: 0, y1: PORTE.h }];
  const vg: [number, number] = [x0 + 1.1, porte - d - 1.0];
  const vd: [number, number] = [porte + d + 1.0, x1 - 1.1];
  for (const v of [vg, vd]) if (v[1] - v[0] > 1.4) ouv.push({ a: v[0], b: v[1], y0: 1.0, y1: 3.5 });
  mur(L, "x", NORD - 0.3, 0.6, x0, x1, h, ouv, c);
  // corps du bâtiment, intérieur visible par la porte
  bx(L, [(x0 + x1) / 2, h / 2, NORD - 6.2], [x1 - x0, h, 8.6], c, "mat");
  bx(L, [porte, 2.1, NORD - 1.75], [PORTE.l + 2.4, 4.2, 0.3], "#4A3424", "mat");
  bx(L, [porte, 4.3, NORD - 1.0], [PORTE.l + 2.4, 0.2, 1.6], "#3A2A20", "mat");
  for (const s of [1, -1]) bx(L, [porte + s * (d + 1.25), 2.1, NORD - 1.0], [0.1, 4.2, 1.6], "#5A4030", "mat");
  bx(L, [porte, 1.0, NORD - 1.3], [2.0, 2.0, 0.5], "#C89A5A", "lisse");
  // vitrines (verre opaque à reflets, sur le plan médian du mur)
  for (const v of [vg, vd]) {
    if (v[1] - v[0] <= 1.4) continue;
    pq(L, [(v[0] + v[1]) / 2, 2.25, NORD - 0.3], [v[1] - v[0], 2.5], texVitrine(nom === "BOULANGERIE" ? "pain" : nom === "POISSONNERIE" ? "poisson" : "autre", vit), { rug: 0.25 });
    bx(L, [(v[0] + v[1]) / 2, 0.95, NORD + 0.15], [v[1] - v[0] + 0.3, 0.12, 0.3], BLANC, "lisse");
    auvent(L, v[0] - 0.2, v[1] + 0.2, 3.95, NORD, auv);
  }
  // encadrement de la porte
  bx(L, [porte, PORTE.h + 0.12, NORD + 0.06], [PORTE.l + 0.5, 0.24, 0.14], BLANC, "lisse");
  for (const s of [1, -1]) bx(L, [porte + s * (d + 0.13), PORTE.h / 2, NORD + 0.06], [0.24, PORTE.h, 0.14], BLANC, "lisse");
  // soubassement, corniche
  bx(L, [(x0 + x1) / 2, 0.35, NORD + 0.05], [x1 - x0, 0.7, 0.12], "#9A8A78", "mat");
  bx(L, [(x0 + x1) / 2, h - 0.2, NORD + 0.15], [x1 - x0 + 0.3, 0.4, 0.3], BLANC, "lisse");
  // enseigne
  const eh = Math.min(1.1, h - 7.0);
  const ew = eh * RATIO_ENS;
  bx(L, [porte, h - 0.55 - eh / 2 - 0.1, NORD + 0.15], [ew + 0.24, eh + 0.24, 0.3], ens[2], "lisse");
  pq(L, [porte, h - 0.55 - eh / 2 - 0.1, NORD + 0.33], [ew, eh], texEnseigne(nom, ens[0], ens[1], ens[2]), { rug: 0.5 });
  toit(L, x0, x1, NORD - 10.5, NORD + 0.2, h);
}
/** Maison (rangée sud, rue nord…) : façade tournée de `ry` (0 = vers +z), coin bas gauche vu de face en `p`. */
function maison(L: Liste, p: V3, ry: number, l: number, h: number, c: string, porteX = -1, prof = 8): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [l / 2, h / 2, -prof / 2], [l, h, prof], c, "mat", undefined, M);
  bx(L, [l / 2, h + 0.2, -prof / 2], [l + 0.4, 0.4, prof + 0.4], TOIT, "mat", undefined, M);
  bx(L, [l / 2, h + 1.0, -prof / 2], [l - 0.6, 1.2, prof - 1.2], TOIT, "mat", undefined, M);
  const n = Math.max(1, Math.floor(l / 3.4));
  const pas = l / n;
  const etages = Math.max(1, Math.floor((h - 1.5) / 3.2));
  for (let e = 0; e < etages; e++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pas;
      if (e === 0 && (porteX < 0 ? i === Math.floor(n / 2) : Math.abs(x - porteX) < pas / 2)) {
        bx(L, [x, 1.6, 0.06], [1.8, 3.2, 0.12], "#7A4A2A", "lisse", undefined, M);
        bx(L, [x + 0.55, 1.6, 0.16], [0.14, 0.14, 0.1], OR, "metal", undefined, M);
        continue;
      }
      const W = tr(M, [x, 2.2 + e * 3.2, 0]);
      fenetre(L, W, 1.3, 1.6);
      volets(L, W, 1.3, 1.6, alea(i + e * 7 + l) > 0.5 ? "#2E7A5A" : "#3A5AA8");
    }
}

// ================================================================== LA PLACE DE SALUVILLE
/** La mairie au centre du nord : porte, balcon (le maire y monte en S7), horloge, drapeau, enseigne. */
function mairie(L: Liste): void {
  const { x0, x1, h, c, porte } = MAIRIE;
  const PL = 3.0;
  const PH = 4.4;
  const yb = BALCON.y;
  const ouv: Ouv[] = [
    { a: porte - PL / 2, b: porte + PL / 2, y0: 0, y1: PH },
    { a: porte - 1.2, b: porte + 1.2, y0: yb, y1: yb + 3.2 },
  ];
  for (const dx of [-5.2, 5.2]) {
    ouv.push({ a: porte + dx - 1.0, b: porte + dx + 1.0, y0: 1.2, y1: 3.8 });
    ouv.push({ a: porte + dx - 1.0, b: porte + dx + 1.0, y0: yb + 0.4, y1: yb + 3.0 });
  }
  mur(L, "x", NORD - 0.3, 0.6, x0, x1, h, ouv, c);
  bx(L, [(x0 + x1) / 2, h / 2, NORD - 7.2], [x1 - x0, h, 12], c, "mat");
  // intérieurs sombres derrière les ouvertures
  bx(L, [porte, PH / 2, NORD - 2.0], [PL + 1.4, PH + 0.4, 0.3], "#4A3424", "mat");
  bx(L, [porte, yb + 1.6, NORD - 1.6], [3.4, 3.4, 0.3], "#4A3424", "mat");
  for (const dx of [-5.2, 5.2]) for (const y of [2.5, yb + 1.7]) bx(L, [porte + dx, y, NORD - 0.95], [2.2, 2.8, 0.2], "#5A8ABF", "lisse");
  // battants de la porte (ouverts, contre les tableaux), encadrements
  for (const s of [1, -1]) bx(L, [porte + s * (PL / 2 + 0.05), PH / 2, NORD - 1.1], [0.12, PH, 1.4], "#6A3A22", "lisse");
  bx(L, [porte, PH + 0.15, NORD + 0.08], [PL + 0.5, 0.3, 0.16], "#FFFFFF", "lisse");
  for (const s of [1, -1]) bx(L, [porte + s * (PL / 2 + 0.15), PH / 2, NORD + 0.08], [0.3, PH, 0.16], "#FFFFFF", "lisse");
  for (const dx of [-5.2, 5.2]) {
    for (const y of [2.5, yb + 1.7]) {
      bx(L, [porte + dx, y - 1.45, NORD + 0.2], [2.4, 0.14, 0.4], "#FFFFFF", "lisse");
      bx(L, [porte + dx, y + 1.42, NORD + 0.1], [2.3, 0.14, 0.2], "#FFFFFF", "lisse");
    }
  }
  // pilastres, soubassement, corniches
  for (const dx of [-7.6, -2.9, 2.9, 7.6]) bx(L, [porte + dx, h / 2, NORD + 0.2], [0.7, h - 0.6, 0.4], "#FBF4E2", "lisse");
  bx(L, [(x0 + x1) / 2, 0.4, NORD + 0.1], [x1 - x0, 0.8, 0.2], "#C8BCA8", "mat");
  bx(L, [(x0 + x1) / 2, h - 0.25, NORD + 0.2], [x1 - x0 + 0.4, 0.5, 0.4], "#FFFFFF", "lisse");
  // fronton et horloge
  for (let i = 0; i < 4; i++) bx(L, [porte, h + 0.35 + i * 0.6, NORD - 0.2], [9 - i * 2.4, 0.6, 0.8], c, "mat");
  bx(L, [porte, h + 1.3, NORD + 0.3], [1.9, 1.9, 0.2], "#E8B030", "metal", [0, 0, PI / 4]);
  pq(L, [porte, h + 1.3, NORD + 0.45], [1.6, 1.6], texCadran(), { rug: 0.4 });
  bx(L, [(x0 + x1) / 2, h + 0.1, NORD - 7.2], [x1 - x0 + 0.4, 0.4, 12.4], "#4A5A6A", "mat");
  // le drapeau inventé de Saluville, sur le toit
  bx(L, [porte, h + 4.2, NORD - 0.6], [0.15, 6, 0.15], "#D8D8DC", "metal");
  pq(L, [porte + 1.4, h + 6.3, NORD - 0.6], [2.6, 1.7], texDrapeau(), { rug: 0.8 });
  pq(L, [porte + 1.4, h + 6.3, NORD - 0.62], [2.6, 1.7], texDrapeau(), { r: [0, PI, 0], rug: 0.8 });
  // enseigne MAIRIE (entre la porte et le balcon)
  const eh = 0.95;
  const ew = eh * RATIO_ENS;
  bx(L, [porte, PH + 0.85, NORD + 0.2], [ew + 0.2, eh + 0.2, 0.2], "#2A3A6A", "lisse");
  pq(L, [porte, PH + 0.85, NORD + 0.33], [ew, eh], texEnseigne("MAIRIE", "#2A3A6A", "#FFFFFF", "#E8B030"), { rug: 0.5 });
  // le BALCON : dalle, consoles, balustrade
  const l = BALCON.l;
  bx(L, [porte, yb - 0.15, (NORD + BALCON.z) / 2], [2 * l, 0.3, BALCON.z - NORD], "#E8DCC8", "lisse");
  for (const s of [1, -1]) bx(L, [porte + s * (l - 0.4), yb - 0.6, NORD + 1.0], [0.4, 0.6, 1.6], "#E8DCC8", "lisse");
  bx(L, [porte, yb + 1.05, BALCON.z - 0.12], [2 * l, 0.14, 0.24], "#FFFFFF", "lisse");
  for (const s of [1, -1]) bx(L, [porte + s * (l - 0.07), yb + 0.55, (NORD + BALCON.z) / 2], [0.14, 1.0, BALCON.z - NORD], "#FFFFFF", "lisse");
  const n = 13;
  for (let i = 0; i < n; i++) bx(L, [porte - l + 0.25 + (i * (2 * l - 0.5)) / (n - 1), yb + 0.5, BALCON.z - 0.12], [0.12, 0.9, 0.12], "#FFFFFF", "lisse");
  toit(L, x0, x1, NORD - 13.2, NORD + 0.2, h + 0.3, "#4A5A6A");
}
/** La statue en bronze qui tend la main (personnage inventé) sur son socle, avec sa plaque. */
const BRONZE = "#9A6A34";
const POSE_STATUE = (): ReturnType<typeof debout> => ({ ...debout(0), bd: [-1.35, 0.5, 0.15], bg: [0.1, 0.12, 0.2], tete: [0, -0.05, 0] });
function statue(L: Liste): void {
  const [x, , z] = STATUE;
  const c = SOCLE.c;
  bx(L, [x, SOCLE.h / 2, z], [c, SOCLE.h, c], "#D8CFC0", "lisse");
  bx(L, [x, 0.15, z], [c + 0.6, 0.3, c + 0.6], "#C8BCA8", "lisse");
  bx(L, [x, SOCLE.h + 0.1, z], [c + 0.3, 0.2, c + 0.3], "#C8BCA8", "lisse");
  const pw = 1.9;
  pq(L, [x, SOCLE.h * 0.55, z + c / 2 + 0.02], [pw, pw / RATIO_PLAQUE], texPlaqueStatue(), { rug: 0.4 });
  const sq = squelette([x, SOCLE.h + 0.2, z], 0, POSE_STATUE(), SOCLE.ech);
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], BRONZE, "metal", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], BRONZE, "metal", undefined, g);
    bx(L, [0, -0.405, 0.06], [0.5, 0.17, 0.64], BRONZE, "metal", undefined, g);
  }
  for (const [b, cc] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], BRONZE, "metal", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], BRONZE, "metal", undefined, cc);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], BRONZE, "metal", undefined, cc);
  }
  bx(L, [0, 0.5, 0], [0.98, 1.0, 0.54], BRONZE, "metal", undefined, sq.torse);
  bx(L, [0, -0.15, 0], [1.1, 0.5, 0.62], BRONZE, "metal", undefined, sq.bassin);
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], BRONZE, "metal", undefined, sq.tete);
  bx(L, [0, 0.9, 0], [0.84, 0.16, 0.84], "#7A5228", "metal", undefined, sq.tete);
  bx(L, [0, 0.42, 0.42], [0.12, 0.2, 0.1], "#7A5228", "metal", undefined, sq.tete);
  // visage lisible de loin : yeux et grosse moustache (bronze sombre)
  for (const sx of [1, -1]) bx(L, [sx * 0.18, 0.52, 0.41], [0.13, 0.1, 0.03], "#3E2610", "metal", undefined, sq.tete);
  bx(L, [0, 0.27, 0.42], [0.46, 0.09, 0.06], "#3E2610", "metal", undefined, sq.tete);
}
/** Main droite de la statue (monde). */
export const mainStatue = (): V3 => {
  const sq = squelette([STATUE[0], SOCLE.h + 0.2, STATUE[2]], 0, POSE_STATUE(), SOCLE.ech);
  const M = tr(sq.coudeD, [0, -0.5, 0.05]);
  const e = M.elements;
  return [e[12], e[13], e[14]];
};
function fontaine(L: Liste): void {
  const [x, , z] = FONTAINE;
  const r = BASSIN.r;
  for (const s of [1, -1]) {
    bx(L, [x + s * (r - 0.25), BASSIN.h / 2, z], [0.5, BASSIN.h, 2 * r], "#D8CFC0", "lisse");
    bx(L, [x, BASSIN.h / 2, z + s * (r - 0.25)], [2 * r - 1.0, BASSIN.h, 0.5], "#D8CFC0", "lisse");
  }
  bx(L, [x, 0.1, z], [2 * r - 1.0, 0.2, 2 * r - 1.0], "#8AA8B8", "mat");
  pq(L, [x, BASSIN.eau, z], [2 * r - 1.0, 2 * r - 1.0], texEau(), { r: [-PI / 2, 0, 0], rug: 0.1 });
  bx(L, [x, 1.6, z], [0.6, 2.6, 0.6], "#D8CFC0", "lisse");
  for (const rr of [0, PI / 4]) bx(L, [x, 2.85, z], [1.9, 0.3, 1.9], "#D8CFC0", "lisse", [0, rr, 0]);
  bx(L, [x, 3.3, z], [0.4, 0.7, 0.4], "#D8CFC0", "lisse");
  bx(L, [x, 3.75, z], [0.45, 0.45, 0.45], OR, "metal", [0, PI / 4, PI / 4]);
  // filets d'eau (immobiles : de l'eau « sculptée »)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 2 * PI + PI / 4;
    bx(L, [x + Math.sin(a) * 1.15, 1.9, z + Math.cos(a) * 1.15], [0.12, 1.6, 0.12], "#9FDCFF", "lisse");
  }
}
/** La guérite de la Brigade (le gyrophare tourne : accessoire). */
function guerite(L: Liste): void {
  const [x, , z] = GUERITE;
  bx(L, [x, 1.4, z], [2.6, 2.8, 2.6], "#FFFFFF", "mat");
  bx(L, [x, 0.4, z + 1.31], [2.6, 0.8, 0.02], "#1F3A7A", "mat");
  bx(L, [x, 1.9, z + 1.25], [1.8, 1.0, 0.2], "#6FA8CF", "lisse");
  bx(L, [x, 2.95, z], [3.0, 0.3, 3.0], "#1F3A7A", "mat");
  const eh = 0.75;
  const ew = eh * RATIO_ENS;
  bx(L, [x, 3.55, z + 0.4], [ew + 0.16, eh + 0.16, 0.16], "#1F3A7A", "lisse");
  pq(L, [x, 3.55, z + 0.5], [ew, eh], texEnseigne("BRIGADE DES POIGNÉES", "#FFFFFF", "#1F3A7A", "#D21F2A"), { rug: 0.5 });
  bx(L, [x, 3.25, z], [0.5, 0.3, 0.5], "#2A2E36", "metal");
}
function panneau(L: Liste): void {
  const { p, l, h, y } = PANNEAU;
  for (const s of [1, -1]) bx(L, [p[0] + s * (l / 2 - 0.6), (y - h / 2) / 2 + 0.1, p[2] - 0.2], [0.22, y - h / 2 + 0.2, 0.22], "#2A2E36", "metal");
  bx(L, [p[0], y, p[2] - 0.12], [l + 0.2, h + 0.2, 0.16], "#1A3A8A", "lisse");
  pq(L, [p[0], y, p[2] - 0.03], [l, l / RATIO_PANNEAU], texPanneau(), { rug: 0.5 });
}
function banc(L: Liste, x: number, z: number, r: number): void {
  const M = tr(null, [x, 0, z], [0, r, 0]);
  bx(L, [0, 0.75, 0], [3, 0.14, 0.9], BOIS, "lisse", undefined, M);
  bx(L, [0, 1.3, -0.4], [3, 0.8, 0.1], BOIS, "lisse", undefined, M);
  for (const s of [1, -1]) bx(L, [s * 1.3, 0.38, 0], [0.12, 0.76, 0.8], "#2A2E36", "metal", undefined, M);
}
/** L'étal de glace de la poissonnerie. */
function etal(L: Liste): void {
  const x = POISS.porte + 4.2;
  const z = NORD + 1.6;
  bx(L, [x, 0.5, z], [3.6, 1.0, 1.4], "#FFFFFF", "lisse");
  bx(L, [x, 1.08, z], [3.4, 0.16, 1.2], "#DDF2FF", "lisse");
  for (let i = 0; i < 6; i++) {
    const M = tr(null, [x - 1.3 + i * 0.52, 1.2, z + (i % 2 ? 0.2 : -0.2)], [-PI / 2, 0, 0.3 * (i % 3)], 0.42);
    bx(L, [0, 0, 0], [0.34, 1.0, 0.18], i % 2 ? "#8AB8D8" : "#E89A7A", "lisse", undefined, M);
  }
}
function place(L: Liste): void {
  bx(L, [0, -0.3, 0], [170, 0.6, 130], "#9A8E80", "mat");
  pq(L, [0, 0.005, 4], [100, 52], texPaves(100 / 3, 52 / 3), { r: [-PI / 2, 0, 0], rug: 0.9 });
  pq(L, [STATUE[0], 0.012, STATUE[2]], [11, 11], texRosace(), { r: [-PI / 2, 0, 0], rug: 0.9, alpha: true });
  boutique(L, BOUL, "BOULANGERIE", ["#FFF4DC", "#8A4A1A", "#C8862A"], "#C8862A", "#E8B060");
  boutique(L, POISS, "POISSONNERIE", ["#E6FFF6", "#1E6A8A", "#2E8AB2"], "#2E8AB2", "#8AB8D8");
  maison(L, [MAMIE.x0, 0, NORD], 0, MAMIE.x1 - MAMIE.x0, MAMIE.h, MAMIE.c, 1.75, 10);
  maison(L, [LILAS.x0, 0, NORD], 0, LILAS.x1 - LILAS.x0, LILAS.h, LILAS.c, -1, 10);
  for (const m of MAISONS_N) maison(L, [m.x0, 0, NORD], 0, m.x1 - m.x0, m.h, m.c, -1, 10);
  // la ruelle entre la mairie et la maison lilas : fond de rue
  maison(L, [MAIRIE.x1 - 1, 0, NORD - 12], 0, LILAS.x0 - MAIRIE.x1 + 2, 8, "#F2D7A0", -1, 4);
  bx(L, [(MAIRIE.x1 + LILAS.x0) / 2, 0.01, NORD - 6], [LILAS.x0 - MAIRIE.x1, 0.02, 12], "#8C8276", "mat");
  // petites maisons qui bouchent les trous de la rangée nord
  for (const [x0, x1, h, c] of [[-18, -16, 7.6, "#B9E0F2"], [-9, -7, 7.4, "#F7C8A0"], [17, 19, 7.6, "#F7C8A0"], [-33, -31, 7.2, "#B5E08C"], [32, 34, 7.2, "#9FCBEB"]] as Array<[number, number, number, string]>) {
    bx(L, [(x0 + x1) / 2, h / 2, NORD - 3], [x1 - x0, h, 6], c, "mat");
    bx(L, [(x0 + x1) / 2, h + 0.15, NORD - 3], [x1 - x0 + 0.1, 0.3, 6.2], TOIT, "mat");
  }
  mairie(L);
  for (const m of MAISONS_S) maison(L, [m.x1, 0, SUD], PI, m.x1 - m.x0, m.h, m.c, -1, 8);
  // fermetures ouest et est
  maison(L, [OUEST - 1, 0, SUD], PI / 2, SUD - NORD, 9, "#F4A86A", -1, 8);
  maison(L, [EST + 1, 0, NORD], -PI / 2, SUD - NORD, 9, "#C9B3F0", -1, 8);
  // collines au loin
  bx(L, [0, 8, NORD - 60], [160, 16, 4], "#5E9E50", "mat");
  bx(L, [0, 12, NORD - 80], [200, 24, 4], "#8FB8A8", "mat");
  statue(L);
  fontaine(L);
  guerite(L);
  panneau(L);
  etal(L);
  ARBRES.forEach((a, i) => arbre(L, a, 0.9 + 0.2 * alea(i), i));
  LAMPADAIRES.forEach((p) => lampadaire(L, p));
  for (const [x, z, r] of BANCS) banc(L, x, z, r);
  // jardinières sous les fenêtres de mamie
  for (let i = 0; i < 2; i++) {
    const x = MAMIE.x0 + 1.75 + i * 3.5;
    bx(L, [x, 4.25, NORD + 0.75], [1.4, 0.3, 0.4], "#8A5A32", "mat");
    for (let k = 0; k < 4; k++) bx(L, [x - 0.5 + k * 0.33, 4.5, NORD + 0.75], [0.22, 0.22, 0.22], ["#FF4A6A", "#FFD23A", "#FFFFFF", "#7A4AE0"][k], "mat", [0, k, PI / 4]);
  }
  // guirlande de fanions au-dessus de la place
  for (const [a, b] of [[[-24, 8.0, NORD + 0.3], [-4, 7.4, 14]], [[24, 8.0, NORD + 0.3], [4, 7.4, 14]]] as Array<[V3, V3]>) {
    for (let i = 0; i <= 22; i++) {
      const u = i / 22;
      const p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 1.0 * Math.sin(PI * u), a[2] + (b[2] - a[2]) * u];
      bx(L, p, [0.45, 0.5, 0.03], ["#E8505B", "#F2C230", "#4FB3E8", "#7BC67A"][i % 4], "mat", [0, Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2, PI / 4]);
    }
  }
}
const memo = new WeakMap<object, Liste>();
export function decor(d: DonneesE): Liste {
  let L = memo.get(d.e);
  if (!L) {
    L = liste();
    place(L);
    memo.set(d.e, L);
  }
  return L;
}

// ================================================================== ACCESSOIRES
/** L'APPAREIL jaune : boîtier, écrans latéraux, cou télescopique, tête à mâchoires, voyant, ticket qui sort de la fente. */
function appareilB(L: Liste, d: DonneesE, T: number): void {
  const a = appareil(d, T);
  if (!a) return;
  const sh = a.secousse;
  const Ay = tr(null, [a.corps[0] + 0.03 * sh * Math.sin(T * 61), a.corps[1] + 0.03 * sh * Math.sin(T * 73), a.corps[2]], [0, a.ry, 0]);
  // l'appareil est grossi (ECH) pour se lire en plan large ; le cou garde sa longueur réelle (dl / ECH en local)
  const ECH = 1.35;
  const A = tr(Ay, [0, 0, 0], [a.rx, 0, 0], ECH);
  const J = "#FFD21A";
  // boîtier (poignée sous le boîtier, dans la main)
  bx(L, [0, 0.12, 0.05], [0.42, 0.5, 0.72], J, "lisse", undefined, A);
  bx(L, [0, -0.1, -0.12], [0.2, 0.3, 0.22], "#2A2A30", "lisse", undefined, A);
  bx(L, [0, 0.12, -0.33], [0.44, 0.52, 0.06], "#2A2A30", "lisse", undefined, A);
  // écrans sur les deux flancs (+x et −x)
  const tex = texEcranApp(a.ecran);
  const ew = 0.62;
  const eh = ew / RATIO_ECRAN;
  const lum = 0.35 + 1.05 * a.allume;
  pq(L, [0.215, 0.14, 0.06], [ew, eh], tex, { M: A, r: [0, PI / 2, 0], lum });
  pq(L, [-0.215, 0.14, 0.06], [ew, eh], tex, { M: A, r: [0, -PI / 2, 0], lum });
  // voyant sur le dessus
  const rouge = a.ecran === "non" || a.ecran === "contravention";
  bx(L, [0, 0.4, 0.22], [0.14, 0.1, 0.14], rouge ? "#FF2A2A" : "#3AFF7A", "lum", undefined, A, rouge ? 1.2 + 2.5 * a.flash : 1.2);
  // cou télescopique jusqu'à la tête
  const dx = a.tete[0] - a.corps[0];
  const dy = a.tete[1] - a.corps[1];
  const dz = a.tete[2] - a.corps[2];
  const dl = Math.max(0.45, Math.hypot(dx, dy, dz) / ECH);
  const z0 = 0.4;
  const z1 = dl - 0.12;
  if (z1 > z0 + 0.02) {
    const n = 3;
    for (let i = 0; i < n; i++) {
      const u0 = z0 + ((z1 - z0) * i) / n;
      const u1 = z0 + ((z1 - z0) * (i + 1)) / n + 0.04;
      const w = 0.2 - i * 0.04;
      bx(L, [0, 0.12, (u0 + u1) / 2], [w, w, u1 - u0], i % 2 ? "#C8CCD2" : "#2A2A30", i % 2 ? "metal" : "lisse", undefined, A);
    }
  }
  // tête à MÂCHOIRES (s'ouvre avec ouv ; dents blanches)
  const Hh = tr(A, [0, 0.12, dl]);
  const o = a.ouv * 0.75;
  const Hm = tr(Hh, [0, 0.02, -0.12], [-o, 0, 0]);
  const Hb = tr(Hh, [0, -0.02, -0.12], [o * 0.6, 0, 0]);
  bx(L, [0, 0.09, 0.14], [0.36, 0.16, 0.34], J, "lisse", undefined, Hm);
  bx(L, [0, -0.09, 0.14], [0.36, 0.16, 0.34], J, "lisse", undefined, Hb);
  for (let i = 0; i < 4; i++) {
    bx(L, [-0.12 + i * 0.08, 0.0, 0.29], [0.05, 0.06, 0.04], "#FFFFFF", "lisse", undefined, Hm);
    bx(L, [-0.12 + i * 0.08 + 0.04, 0.0, 0.29], [0.05, 0.06, 0.04], "#FFFFFF", "lisse", undefined, Hb);
  }
  bx(L, [0, 0.0, 0.0], [0.3, 0.3, 0.12], "#2A2A30", "lisse", undefined, Hh);
  // deux petits yeux sur la mâchoire du haut (l'appareil est un personnage)
  for (const s of [1, -1]) bx(L, [s * 0.09, 0.19, 0.1], [0.07, 0.04, 0.07], rouge ? "#FF2A2A" : "#17171C", rouge ? "lum" : "lisse", undefined, Hm, 1.6);
  // le ticket (ou la contravention) qui sort de la fente, sur le dessus, et se recourbe
  if (a.ticket > 0.02) {
    if (a.grand) {
      const w = 0.25 + 0.75 * Math.min(1, a.ticket / 1.5);
      const G = tr(A, [0, 0.42, -0.12], [-0.5, 0, 0]);
      pq(L, [0, (w / RATIO_CONTRA) / 2, 0], [w, w / RATIO_CONTRA], texContravention(), { M: G, rug: 0.8 });
      pq(L, [0, (w / RATIO_CONTRA) / 2, -0.01], [w, w / RATIO_CONTRA], texContravention(), { M: G, rug: 0.8, r: [0, PI, 0] });
    } else {
      const seg = 0.36;
      const n = Math.ceil(a.ticket / seg);
      let G = tr(A, [0, 0.4, -0.05], [-0.25, 0, 0]);
      for (let i = 0; i < n; i++) {
        const h = Math.min(seg, a.ticket - i * seg);
        pq(L, [0, h / 2, 0], [0.19, h], texTicket(), { M: G, rug: 0.8 });
        pq(L, [0, h / 2, -0.008], [0.19, h], texTicket(), { M: G, rug: 0.8, r: [0, PI, 0] });
        G = tr(G, [0, h, 0], [-0.32, 0, 0.05 * Math.sin(T * 9 + i)]);
      }
    }
  }
}
/** Ruban de tickets entre deux points (proportion k), en zigzag léger. */
function rubanLigne(L: Liste, a: V3, b: V3, k: number, T: number): void {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const Lg = Math.hypot(dx, dy, dz) * k;
  if (Lg < 0.05) return;
  const ry = Math.atan2(dx, dz);
  const rx = -Math.atan2(dy, Math.hypot(dx, dz));
  const M = tr(tr(null, a, [0, ry, 0]), [0, 0, 0], [rx, 0, 0]);
  const n = Math.max(1, Math.round(Lg / 0.32));
  const tex = texRuban();
  for (let i = 0; i < n; i++) {
    const z = (i + 0.5) * (Lg / n);
    const G = tr(M, [0, 0.12 * Math.sin(z * 3 + T * 14), z], [0, PI / 2, 0.4 * Math.sin(z * 2 + T * 10)]);
    pq(L, [0, 0, 0], [Lg / n + 0.02, 0.2], tex, { M: G, rug: 0.8 });
    pq(L, [0, 0, -0.01], [Lg / n + 0.02, 0.2], tex, { M: G, rug: 0.8, r: [0, PI, 0] });
  }
}
/** La statue verbalisée : ruban en hélice et ticket géant pendu à sa main. */
function statueV(L: Liste, k: number): void {
  if (k <= 0.01) return;
  const [x, , z] = STATUE;
  const tex = texRuban();
  const N = Math.round(70 * k);
  for (let i = 0; i < N; i++) {
    const u = i / 70;
    const an = u * 3.5 * 2 * PI;
    const r = 1.05;
    const M = tr(null, [x + Math.sin(an) * r, SOCLE.h + 0.5 + u * 3.6, z + Math.cos(an) * r], [0, an, -0.1]);
    pq(L, [0, 0, 0], [0.42, 0.28], tex, { M, rug: 0.8 });
    pq(L, [0, 0, -0.01], [0.42, 0.28], tex, { M, rug: 0.8, r: [0, PI, 0] });
  }
  const m = mainStatue();
  const h = 2.0 * k;
  pq(L, [m[0], m[1] - h / 2 - 0.1, m[2] + 0.15], [h * 0.53, h], texTicket(), { rug: 0.8 });
  pq(L, [m[0], m[1] - h / 2 - 0.1, m[2] + 0.14], [h * 0.53, h], texTicket(), { rug: 0.8, r: [0, PI, 0] });
}
function pigeon(L: Liste, p: V3, ry: number, vol: number, T: number, i: number): void {
  const M = tr(null, p, [0, ry, 0], 0.9);
  const sautille = vol ? 0 : 0.03 * Math.max(0, Math.sin(T * 9 + i * 2));
  bx(L, [0, 0.2 + sautille, 0], [0.24, 0.22, 0.4], "#8A8E9A", "mat", undefined, M);
  bx(L, [0, 0.38 + sautille, 0.18], [0.16, 0.16, 0.16], "#6A7080", "mat", [0.2 * Math.sin(T * 7 + i), 0, 0], M);
  bx(L, [0, 0.36 + sautille, 0.28], [0.05, 0.04, 0.08], "#E8A83A", "mat", undefined, M);
  bx(L, [0, 0.32 + sautille, 0.12], [0.18, 0.06, 0.08], "#5AA88A", "lisse", undefined, M);
  const b = vol ? 0.9 * Math.sin(T * 30 + i) : 0.05;
  for (const s of [1, -1]) bx(L, [s * 0.18, 0.26 + sautille, -0.02], [0.3, 0.04, 0.26], "#7A7E8A", "mat", [0, 0, s * b], M);
  if (!vol) for (const s of [1, -1]) bx(L, [s * 0.06, 0.05, 0.02], [0.03, 0.1, 0.03], "#E87A5A", "mat", undefined, M);
}
function chienB(L: Liste, c: { p: V3; ry: number; ticket: boolean; assis: number }, T: number): void {
  const M = tr(null, c.p, [0, c.ry, 0]);
  const BR = "#C8864A";
  const as = c.assis;
  bx(L, [0, 0.55 - 0.1 * as, 0], [0.42, 0.38, 0.85], BR, "mat", [-0.35 * as, 0, 0], M);
  bx(L, [0, 0.88, 0.45], [0.36, 0.34, 0.36], BR, "mat", undefined, M);
  bx(L, [0, 0.8, 0.7], [0.2, 0.16, 0.18], "#E8C8A0", "mat", undefined, M);
  bx(L, [0, 0.85, 0.8], [0.08, 0.06, 0.04], "#17171C", "lisse", undefined, M);
  for (const s of [1, -1]) {
    bx(L, [s * 0.1, 0.96, 0.63], [0.05, 0.05, 0.02], "#17171C", "lisse", undefined, M);
    bx(L, [s * 0.2, 0.92, 0.42], [0.06, 0.26, 0.16], "#8A5A2A", "mat", [0, 0, s * 0.2], M);
  }
  for (const [x, z] of [[0.14, 0.32], [-0.14, 0.32], [0.14, -0.32], [-0.14, -0.32]]) bx(L, [x, 0.2, z * (z < 0 ? 1 - 0.3 * as : 1)], [0.1, 0.4, 0.1], BR, "mat", undefined, M);
  bx(L, [0, 0.7, -0.5], [0.06, 0.06, 0.3], BR, "mat", [0.6 + 0.3 * Math.sin(T * 14), 0.4 * Math.sin(T * 14), 0], M);
  bx(L, [0, 0.68, 0.32], [0.38, 0.06, 0.1], "#D21F2A", "lisse", undefined, M);
  if (c.ticket) pq(L, [0, 0.42, 0.42], [0.22, 0.42], texTicket(), { M, rug: 0.8, r: [0.15, 0, 0] });
}
export function accessoires(d: DonneesE, T: number, cam: V3): Liste {
  const L = liste();
  appareilB(L, d, T);
  const kv = kepiVol(d, T);
  if (kv) kepiB(L, tr(tr(null, kv.p, kv.r), [0, -1.0, 0]));
  for (const g of gerbe(d, T)) bx(L, g.p, [g.s, g.s * 1.3, g.s], "#9FDCFF", "lisse");
  pigeons(d, T).forEach((p, i) => pigeon(L, p.p, p.ry, p.vol, T, i));
  const c = chien(d, T);
  if (c) chienB(L, c, T);
  statueV(L, statueVerbalisee(d, T));
  for (const r of rubansVol(d, T)) rubanLigne(L, r.a, r.b, r.k, T);
  const iv = insigneVol(d, T);
  if (iv) {
    const M = tr(null, iv, [0, T * 9, 0]);
    pq(L, [0, 0, 0], [0.6, 0.6], texInsigne(), { M, alpha: true, lum: 0.6 });
    pq(L, [0, 0, -0.01], [0.6, 0.6], texInsigne(), { M, alpha: true, lum: 0.6, r: [0, PI, 0] });
  }
  for (const f of fumeeGratin(d, T)) {
    const o = Math.round(f.o * 10) / 10;
    if (o <= 0) continue;
    pq(L, f.p, [2 * f.r, 2 * f.r], texFumee(), { alpha: true, opac: o, r: [0, Math.atan2(cam[0] - f.p[0], cam[2] - f.p[2]), 0], rug: 1 });
  }
  // le gyrophare de la guérite (tourne en permanence)
  const g = gyro(T);
  const [x, , z] = GUERITE;
  for (const [k, col] of [[0, "#FF2A2A"], [PI, "#2A6AFF"]] as Array<[number, string]>) bx(L, [x + 0.16 * Math.sin(g + k), 3.6, z + 0.16 * Math.cos(g + k)], [0.24, 0.32, 0.24], col, "lum", [0, g + k, 0], null, 2.2);
  void GP;
  return L;
}
