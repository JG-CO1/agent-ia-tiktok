/**
 * « La ville des bruitages humains » (humour) — le décor de CLIC-SUR-CLAC (mémorisé : la place, ses façades pastel, la fontaine, la piste
 * cyclable en damier, la boulangerie, le balcon de Gérard, la cuisine ouverte de Madame Pulpe) et les accessoires animés (les PORTES qui
 * s'ouvrent et claquent, les VITRES qui tremblent, le mixeur et sa banane, le chat qui décolle, les pétales, le grille-pain, le lampadaire
 * qui grésille, la poussette, l'escargot, le cône, les pigeons, l'eau de la fontaine, et les BULLES d'onomatopées tournées vers la
 * caméra). Voir monde.ts pour le plan. Rien d'emprunté : aucun logo, aucune marque, aucune interface de jeu ; textes inventés.
 */
import { BACS, BALCON, BANCS, BOULANGER, CHAT, COMPTOIR, EST, FLEUR, FONTAINE, LAMPE_BZ, LAMPES, MAISONS_N, MAISONS_S, MIXEUR, NORD, OUEST, PISTE, PORTE, SUD, TABLE_GP, type Maison } from "./monde";
import { acteur, boucheDe, bulles, chat, coneX, escargot, essore, petales, petalesRestants, pigeons, popBulle, porteGondole, porteRythme, poussette, sceneA, toast, lampeBz, vitres, type DonneesE } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { PI, alea, tr, type M4, type V3 } from "./poses";
import { RATIO_ENS, texBulle, texDamier, texEau, texEnseigne, texPaves, texRayures } from "./toile";

const BLANC = "#FFF8EE";
type Tex = ReturnType<typeof texPaves>;
function sol(L: Liste, x0: number, x1: number, z0: number, z1: number, tex: Tex, y = 0, rug = 0.9): void {
  pq(L, [(x0 + x1) / 2, y, (z0 + z1) / 2], [x1 - x0, z1 - z0], tex, { r: [-PI / 2, 0, 0], rug });
}
/** Fenêtre : cadre et appui (statiques) ; la VITRE est dessinée à part (elle tremble). */
function cadre(L: Liste, M: M4, l: number, h: number, c = BLANC): void {
  bx(L, [0, 0, 0.1], [l + 0.3, h + 0.3, 0.2], c, "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.12, 0.3], [l + 0.5, 0.1, 0.4], c, "lisse", undefined, M);
}
function volets(L: Liste, M: M4, l: number, h: number, c: string): void {
  for (const s of [1, -1]) bx(L, [s * (l / 2 + 0.55), 0, 0.12], [0.7, h + 0.2, 0.1], c, "mat", undefined, M);
}
/** Les vitres (centre monde, orientation) : pour la vibration. */
type Vitre = { M: M4; l: number; h: number; i: number };
type Porte = { x: number; z: number; ry: number; c: string; sud: boolean; i: number };
/** Maison pastel. `ry` 0 = façade vers +z ; coin bas gauche vu de face en `p`. */
function maison(L: Liste, V: Vitre[], m: Maison, sud: boolean, o: { sansPorte?: boolean; rdc?: boolean } = {}): void {
  const l = m.x1 - m.x0;
  const ry = sud ? PI : 0;
  const p: V3 = sud ? [m.x1, 0, SUD] : [m.x0, 0, NORD];
  const M = tr(null, p, [0, ry, 0]);
  const prof = 8;
  bx(L, [l / 2, m.h / 2, -prof / 2], [l, m.h, prof], m.c, "mat", undefined, M);
  // corniche blanche, toit de tuiles arrondies (bandes), cheminée
  bx(L, [l / 2, m.h + 0.15, -prof / 2], [l + 0.4, 0.3, prof + 0.4], "#FFFFFF", "mat", undefined, M);
  bx(L, [l / 2, m.h + 0.9, -prof / 2 - 0.5], [l + 0.2, 1.2, prof - 1.6], "#E8703A", "mat", undefined, M);
  bx(L, [l * 0.72, m.h + 2.0, -prof / 2], [0.8, 1.4, 0.8], "#C85A3A", "mat", undefined, M);
  // soubassement
  bx(L, [l / 2, 0.35, 0.06], [l, 0.7, 0.12], "#F4ECE0", "mat", undefined, M);
  const n = Math.max(1, Math.floor(l / 3.0));
  const pas = l / n;
  const etages = Math.max(1, Math.floor((m.h - 1.5) / 3.0));
  const vol = ["#FFFFFF", "#2E7AE8", "#FFE14A", "#FF7AB8", "#7BE05A"][Math.floor(alea(l + m.h) * 5)];
  const xPorte = sud ? m.x1 - m.porte : m.porte - m.x0;
  for (let e = 0; e < etages; e++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pas;
      if (e === 0 && (Math.abs(x - xPorte) < 1.6 || o.rdc)) continue;
      const W = tr(M, [x, 2.1 + e * 3.0, 0]);
      cadre(L, W, 1.2, 1.5);
      volets(L, W, 1.2, 1.5, vol);
      V.push({ M: W, l: 1.2, h: 1.5, i: V.length });
      // balconnets fleuris
      if (e > 0 && (i + e) % 2 === 0) {
        bx(L, [x, 2.1 + e * 3.0 - 0.95, 0.5], [1.9, 0.12, 0.8], "#FFFFFF", "lisse", undefined, M);
        for (let k = 0; k < 4; k++) bx(L, [x - 0.66 + k * 0.44, 2.1 + e * 3.0 - 0.72, 0.62], [0.34, 0.34, 0.34], ["#FF3A6A", "#FFE14A", "#FF8AD0", "#FF7A2A"][(k + i) % 4], "mat", undefined, M);
      }
    }
  // encadrement de porte (la porte elle-même est animée)
  if (!o.sansPorte) {
    bx(L, [xPorte, PORTE.h / 2 + 0.1, 0.08], [PORTE.l + 0.5, PORTE.h + 0.4, 0.16], "#FFFFFF", "lisse", undefined, M);
    bx(L, [xPorte, PORTE.h / 2, 0.12], [PORTE.l, PORTE.h, 0.1], "#2A2228", "mat", undefined, M);
  }
}
function lampadaire(L: Liste, p: [number, number]): void {
  bx(L, [p[0], 0.25, p[1]], [0.5, 0.5, 0.5], "#2A4A8A", "metal");
  bx(L, [p[0], 2.6, p[1]], [0.18, 4.8, 0.18], "#2A4A8A", "metal");
  bx(L, [p[0], 5.1, p[1]], [0.5, 0.12, 0.5], "#2A4A8A", "metal");
}
/** Globe rond du lampadaire (deux cubes croisés, émissif), intensité `k`. */
function globe(L: Liste, p: [number, number], k: number): void {
  bx(L, [p[0], 5.55, p[1]], [0.75, 0.75, 0.75], "#FFF4C8", "lum", [0, PI / 4, 0], null, 1.0 * k);
  bx(L, [p[0], 5.55, p[1]], [0.75, 0.75, 0.75], "#FFF4C8", "lum", [PI / 4, 0, PI / 4], null, 1.0 * k);
  bx(L, [p[0], 6.0, p[1]], [0.3, 0.2, 0.3], "#2A4A8A", "metal");
}
function bac(L: Liste, p: [number, number]): void {
  bx(L, [p[0], 0.4, p[1]], [1.6, 0.8, 1.0], "#F4ECE0", "mat");
  for (let k = 0; k < 6; k++) bx(L, [p[0] - 0.55 + (k % 3) * 0.55, 0.95, p[1] - 0.22 + Math.floor(k / 3) * 0.44], [0.4, 0.4, 0.4], ["#FF3A6A", "#FFE14A", "#FF8AD0", "#7A5AE8", "#FF7A2A", "#FFFFFF"][k], "mat", [0, k, 0]);
  bx(L, [p[0], 0.85, p[1]], [1.5, 0.12, 0.9], "#3AA84A", "mat");
}
function banc(L: Liste, p: [number, number, number]): void {
  const M = tr(null, [p[0], 0, p[1]], [0, p[2], 0]);
  for (const x of [-1.2, 1.2]) bx(L, [x, 0.22, 0], [0.12, 0.44, 0.7], "#2A4A8A", "metal", undefined, M);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.46, 0.22 - i * 0.22], [2.8, 0.06, 0.18], "#C87A3A", "lisse", undefined, M);
  for (let i = 0; i < 2; i++) bx(L, [0, 0.8 + i * 0.25, -0.35], [2.8, 0.16, 0.06], "#C87A3A", "lisse", undefined, M);
}

// ------------------------------------------------------------------ Lieux particuliers
function boulangerie(L: Liste): void {
  const m = MAISONS_N[0];
  // auvent rayé rouge et blanc, enseigne « BOULANGERIE », vitrine aux pains
  const ax = (m.x0 + m.x1) / 2;
  pq(L, [ax, 3.85, NORD + 1.0], [m.x1 - m.x0 - 0.6, 2.2], texRayures("#E8304A", 10), { r: [-PI / 2 + 0.5, 0, 0], rug: 0.8 });
  bx(L, [ax, 4.9, NORD + 0.3], [7.4, 1.4, 0.2], "#8A4A2A", "lisse");
  pq(L, [ax, 4.9, NORD + 0.42], [7.0, 7.0 / RATIO_ENS], texEnseigne("BOULANGERIE", "#FFF2D8", "#8A3A1A", "#C8902A"), { rug: 0.6 });
  bx(L, [m.x0 + 2.4, 1.7, NORD + 0.1], [3.2, 2.0, 0.2], "#FFFFFF", "lisse");
  bx(L, [m.x0 + 2.4, 1.7, NORD + 0.22], [2.9, 1.7, 0.06], "#8FD0F0", "lisse");
  for (let i = 0; i < 5; i++) bx(L, [m.x0 + 1.2 + i * 0.6, 1.2, NORD + 0.5], [0.5, 0.26, 0.9], "#D8A050", "mat", [0, 0.6 * (i % 2), 0]);
  bx(L, [m.x0 + 2.4, 1.0, NORD + 0.5], [3.0, 0.1, 1.0], "#FFFFFF", "lisse");
  // la petite table du grille-pain
  bx(L, [TABLE_GP[0], 0.5, TABLE_GP[2]], [0.12, 1.0, 0.12], "#2A4A8A", "metal");
  bx(L, [TABLE_GP[0], 1.02, TABLE_GP[2]], [1.2, 0.08, 0.9], "#FFFFFF", "lisse");
  bx(L, [TABLE_GP[0], 0.06, TABLE_GP[2]], [0.6, 0.12, 0.6], "#2A4A8A", "metal");
  // le grille-pain (chrome, deux fentes, manette rouge)
  bx(L, [TABLE_GP[0], 1.36, TABLE_GP[2]], [0.8, 0.6, 0.46], "#D8DCE4", "metal");
  for (const z of [-0.09, 0.09]) bx(L, [TABLE_GP[0], 1.665, TABLE_GP[2] + z], [0.6, 0.02, 0.07], "#202024", "mat");
  bx(L, [TABLE_GP[0] + 0.43, 1.35, TABLE_GP[2]], [0.08, 0.12, 0.1], "#E8302A", "lisse");
  void BOULANGER;
}
function balconGerard(L: Liste): void {
  const b = BALCON;
  // porte-fenêtre, dalle, garde-corps blanc, jardinières
  bx(L, [b.x, b.y + 1.4, NORD + 0.12], [1.8, 2.8, 0.12], "#2E8A6A", "lisse");
  bx(L, [b.x, b.y + 1.4, NORD + 0.2], [1.5, 2.5, 0.06], "#8FD0F0", "lisse");
  bx(L, [b.x, b.y - 0.15, (b.z0 + b.z1) / 2], [b.l, 0.3, b.z1 - b.z0], "#FFFFFF", "lisse");
  for (let i = 0; i <= 8; i++) bx(L, [b.x - b.l / 2 + 0.1 + (i * (b.l - 0.2)) / 8, b.y + 0.45, b.z1 - 0.1], [0.06, 0.9, 0.06], "#FFFFFF", "lisse");
  bx(L, [b.x, b.y + 0.95, b.z1 - 0.1], [b.l, 0.1, 0.12], "#FFFFFF", "lisse");
  for (const s of [1, -1]) bx(L, [b.x + s * (b.l / 2 - 0.05), b.y + 0.5, (b.z0 + b.z1) / 2], [0.08, 0.1, b.z1 - b.z0], "#FFFFFF", "lisse");
  for (let k = 0; k < 6; k++) bx(L, [b.x - 1.8 + k * 0.72, b.y + 1.1, b.z1 + 0.05], [0.42, 0.36, 0.36], ["#FF3A6A", "#FFE14A", "#FF8AD0", "#7A5AE8", "#FF7A2A", "#FFFFFF"][k], "mat");
  bx(L, [b.x, b.y + 0.95, b.z1 + 0.05], [b.l, 0.14, 0.4], "#3AA84A", "mat");
}
function cuisinePulpe(L: Liste): void {
  const c = COMPTOIR;
  // grande fenêtre ouverte sur la cuisine (fond sombre et chaud : étagères, casseroles), comptoir carrelé, auvent rayé vert
  bx(L, [(c.x0 + c.x1) / 2, 2.0, NORD + 0.1], [c.x1 - c.x0 + 0.6, 3.2, 0.2], "#FFFFFF", "lisse");
  bx(L, [(c.x0 + c.x1) / 2, 2.0, NORD + 0.16], [c.x1 - c.x0, 2.9, 0.06], "#6A3A2A", "mat");
  for (let i = 0; i < 2; i++) bx(L, [(c.x0 + c.x1) / 2, 2.3 + i * 0.8, NORD + 0.3], [c.x1 - c.x0 - 0.6, 0.08, 0.3], "#C88A4A", "lisse");
  for (let i = 0; i < 6; i++) bx(L, [c.x0 + 0.6 + i * 0.7, 2.55 + 0.8 * (i % 2), NORD + 0.35], [0.4, 0.4, 0.3], ["#E8302A", "#2E7AE8", "#FFE14A", "#D8DCE4", "#7BE05A", "#FF8AD0"][i], "lisse");
  bx(L, [(c.x0 + c.x1) / 2, c.h / 2, (c.z0 + c.z1) / 2], [c.x1 - c.x0, c.h, c.z1 - c.z0], "#FFFFFF", "lisse");
  bx(L, [(c.x0 + c.x1) / 2, c.h + 0.04, (c.z0 + c.z1) / 2], [c.x1 - c.x0 + 0.2, 0.08, c.z1 - c.z0 + 0.2], "#8AD83A", "lisse");
  for (let i = 0; i < 6; i++) bx(L, [c.x0 + 0.4 + i * 0.8, c.h * 0.5, c.z1 + 0.01], [0.36, 0.36, 0.02], i % 2 ? "#8AD83A" : "#FFFFFF", "lisse");
  pq(L, [(c.x0 + c.x1) / 2, 3.95, NORD + 1.25], [c.x1 - c.x0 + 1.2, 2.6], texRayures("#3AA84A", 10), { r: [-PI / 2 + 0.55, 0, 0], rug: 0.8 });
}
function fontaine(L: Liste): void {
  const [cx, cz] = FONTAINE.c;
  const r = FONTAINE.r;
  // bassin octogonal (8 murets), eau, socle central (où Zoé monte), vasque
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI + PI / 8;
    const l = 2 * r * Math.tan(PI / 8) + 0.36;
    bx(L, [cx + Math.sin(a) * r, FONTAINE.h / 2, cz + Math.cos(a) * r], [l, FONTAINE.h, 0.4], "#F4ECE0", "mat", [0, a, 0]);
    bx(L, [cx + Math.sin(a) * r, FONTAINE.h + 0.06, cz + Math.cos(a) * r], [l + 0.08, 0.12, 0.56], "#FFFFFF", "lisse", [0, a, 0]);
  }
  bx(L, [cx, 0.3, cz], [2 * r - 0.2, 0.6, 2 * r - 0.2], "#3AA8D8", "lisse", [0, PI / 8, 0]);
  bx(L, [cx, FONTAINE.socle / 2, cz], [1.3, FONTAINE.socle, 1.3], "#F4ECE0", "mat", [0, PI / 4, 0]);
  bx(L, [cx, FONTAINE.socle - 0.06, cz], [1.55, 0.12, 1.55], "#FFFFFF", "lisse", [0, PI / 4, 0]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 2 * PI;
    bx(L, [cx + Math.sin(a) * 0.72, 0.9, cz + Math.cos(a) * 0.72], [0.22, 0.22, 0.3], "#7BD0E8", "metal", [0, a, 0]);
  }
}
const memo = new WeakMap<object, { L: Liste; V: Vitre[]; P: Porte[] }>();
function construire(d: DonneesE): { L: Liste; V: Vitre[]; P: Porte[] } {
  let m = memo.get(d.e);
  if (m) return m;
  const L = liste();
  const V: Vitre[] = [];
  const P: Porte[] = [];
  // sols : pavés de la place (nord et sud de la piste), la piste en damier, trottoirs
  sol(L, OUEST, EST, NORD + 1.2, PISTE.z0, texPaves((EST - OUEST) / 3, (PISTE.z0 - NORD) / 3));
  sol(L, OUEST, EST, PISTE.z0, PISTE.z1, texDamier((EST - OUEST) / 2, 1.5));
  sol(L, OUEST, EST, PISTE.z1, SUD - 1.2, texPaves((EST - OUEST) / 3, (SUD - PISTE.z1) / 3));
  bx(L, [0, 0.07, NORD + 0.6], [EST - OUEST, 0.14, 1.2], "#F4ECE0", "mat");
  bx(L, [0, 0.07, SUD - 0.6], [EST - OUEST, 0.14, 1.2], "#F4ECE0", "mat");
  for (const z of [PISTE.z0 + 0.08, PISTE.z1 - 0.08]) bx(L, [0, 0.03, z], [EST - OUEST, 0.06, 0.16], "#FFFFFF", "lisse");
  // façades
  MAISONS_N.forEach((h, i) => {
    maison(L, V, h, false, { rdc: i === 0 || i === 4 });
    P.push({ x: h.porte, z: NORD, ry: 0, c: h.pc, sud: false, i });
  });
  MAISONS_S.forEach((h, i) => {
    maison(L, V, h, true);
    P.push({ x: h.porte, z: SUD, ry: PI, c: h.pc, sud: true, i: i + 7 });
  });
  // pignons qui ferment la place à l'ouest et à l'est
  for (const s of [-1, 1]) {
    const x = s < 0 ? OUEST - 4 : EST + 4;
    bx(L, [x, 5, (NORD + SUD) / 2], [8, 10, SUD - NORD + 8], s < 0 ? "#FFD8A8" : "#C8F0D8", "mat");
    for (let k = 0; k < 6; k++)
      for (let e = 0; e < 2; e++) {
        const W = tr(null, [x - s * 4, 2.4 + e * 3.2, NORD + 3 + k * 4.4], [0, -s * PI / 2, 0]);
        cadre(L, W, 1.2, 1.5);
        bx(L, [0, 0, 0.17], [1.2, 1.5, 0.1], "#8FD0F0", "lisse", undefined, W);
      }
  }
  boulangerie(L);
  balconGerard(L);
  cuisinePulpe(L);
  fontaine(L);
  for (const p of LAMPES) lampadaire(L, p);
  for (const p of BACS) bac(L, p);
  for (const p of BANCS) banc(L, p);
  // collines et ciel au-dessus des toits (au loin)
  for (let i = 0; i < 9; i++) bx(L, [-60 + i * 15, 8 + 4 * alea(i), -70], [22, 16 + 8 * alea(i + 3), 6], i % 2 ? "#8AD8A0" : "#A8E8B8", "sans");
  m = { L, V, P };
  memo.set(d.e, m);
  return m;
}
export function decor(d: DonneesE): Liste {
  return construire(d).L;
}

// ------------------------------------------------------------------ Accessoires animés
function porteB(L: Liste, p: Porte, a: number): void {
  // charnière côté ouest (vue de face) ; a < 0 : la porte s'ouvre vers la place
  const s = p.sud ? -1 : 1;
  const M = tr(null, [p.x - s * PORTE.l / 2, 0, p.z + s * 0.2], [0, p.ry + a, 0]);
  bx(L, [PORTE.l / 2, PORTE.h / 2, 0], [PORTE.l, PORTE.h, 0.14], p.c, "lisse", undefined, M);
  bx(L, [PORTE.l / 2, PORTE.h * 0.7, 0.08], [PORTE.l * 0.6, PORTE.h * 0.3, 0.04], "#FFFFFF", "lisse", undefined, M);
  bx(L, [PORTE.l / 2, PORTE.h * 0.3, 0.08], [PORTE.l * 0.6, PORTE.h * 0.3, 0.04], "#FFFFFF", "lisse", undefined, M);
  bx(L, [PORTE.l - 0.22, PORTE.h * 0.48, 0.12], [0.12, 0.12, 0.12], "#F2C230", "metal", undefined, M);
}
function poussetteB(L: Liste, p: V3, ry: number, T: number, roule: number): void {
  const M = tr(null, p, [0, ry, 0]);
  for (const [x, z] of [[-0.42, -0.45], [0.42, -0.45], [-0.42, 0.45], [0.42, 0.45]]) bx(L, [x, 0.22, z], [0.1, 0.44, 0.44], "#202024", "lisse", [roule * T * 6, 0, 0], M);
  bx(L, [0, 0.62, 0], [0.9, 0.5, 1.1], "#3AB8C8", "mat", undefined, M);
  bx(L, [0, 1.05, -0.35], [0.94, 0.5, 0.5], "#2A8A98", "mat", [-0.4, 0, 0], M);
  bx(L, [0, 1.15, -0.9], [0.8, 0.08, 0.08], "#C8CCD4", "metal", undefined, M);
  for (const s of [1, -1]) bx(L, [s * 0.38, 0.9, -0.7], [0.06, 0.06, 0.6], "#C8CCD4", "metal", [-0.6, 0, 0], M);
}
function chatB(L: Liste, c: ReturnType<typeof chat>, T: number): void {
  const M = tr(null, c.p, [0, c.ry, 0]);
  const O = "#F2902A";
  const v = c.vol;
  const h = c.herisse;
  bx(L, [0, 0.28 + 0.06 * h, 0], [0.42 + 0.08 * h, 0.36 + 0.1 * h, 0.72], O, "mat", undefined, M);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.47 + 0.05 * h, -0.2 + i * 0.2], [0.44, 0.04, 0.08], "#C86A1A", "mat", undefined, M);
  bx(L, [0, 0.55 + 0.05 * h, 0.42], [0.4, 0.36, 0.34], O, "mat", undefined, M);
  for (const s of [1, -1]) bx(L, [s * 0.12, 0.8 + 0.05 * h, 0.42], [0.1, 0.16, 0.08], O, "mat", [0, 0, s * 0.3], M);
  for (const s of [1, -1]) bx(L, [s * 0.09, 0.6 + 0.05 * h, 0.595], [0.08, 0.1 + 0.05 * h, 0.02], h > 0.5 ? "#FFFFFF" : "#2A2A20", "lum", undefined, M, 1.1);
  // pattes (écartées en vol), queue en goupillon
  for (const [x, z] of [[-0.15, -0.25], [0.15, -0.25], [-0.15, 0.25], [0.15, 0.25]]) bx(L, [x * (1 + 1.4 * v), 0.1 - 0.06 * v, z * (1 + 0.6 * v)], [0.1, 0.24, 0.1], O, "mat", [0, 0, x * 5 * v], M);
  bx(L, [0, 0.5 + 0.2 * h, -0.45], [0.1 + 0.08 * h, 0.5 + 0.2 * h, 0.1 + 0.08 * h], O, "mat", [-0.4 + 0.3 * Math.sin(T * 9) * v, 0, 0], M);
}
/** Le mixeur du comptoir : socle vert, bol transparent, la banane (intacte !) qui tourne. */
function mixeurB(L: Liste, T: number, marche: boolean): void {
  const v = marche ? Math.sin(T * 75) * 0.03 : 0;
  const M = tr(null, [MIXEUR[0] + v, MIXEUR[1], MIXEUR[2]], [0, 0, v * 2]);
  bx(L, [0, 0.22, 0], [0.62, 0.44, 0.62], "#8AD83A", "lisse", undefined, M);
  bx(L, [0, 0.26, 0.32], [0.14, 0.1, 0.04], marche ? "#FF3A3A" : "#5A1A1A", "lum", undefined, M, marche ? 1.6 : 0.4);
  bx(L, [0, 0.48, 0], [0.5, 0.06, 0.5], "#D8DCE4", "metal", undefined, M);
  const B = tr(M, [0, 0.62, 0], [0, marche ? T * 30 : 0.4, 0]);
  bx(L, [0, 0.25, 0], [0.12, 0.5, 0.12], "#FFE14A", "lisse", [0, 0, 0.25], B);
  bx(L, [0.07, 0.52, 0], [0.08, 0.1, 0.08], "#5A3A1A", "mat", [0, 0, 0.25], B);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 2 * PI;
    pq(L, [Math.sin(a) * 0.26, 1.0, Math.cos(a) * 0.26], [0.52, 1.0], texEau(), { M, r: [0, a, 0], opac: 0.28, rug: 0.1 });
  }
  bx(L, [0, 1.52, 0], [0.56, 0.08, 0.56], "#2A2A30", "lisse", undefined, M);
}
function fleurB(L: Liste, n: number): void {
  bx(L, [FLEUR[0], FLEUR[1] + 0.18, FLEUR[2]], [0.34, 0.36, 0.34], "#E87A3A", "mat");
  bx(L, [FLEUR[0], FLEUR[1] + 0.6, FLEUR[2]], [0.05, 0.6, 0.05], "#3AA84A", "mat");
  bx(L, [FLEUR[0], FLEUR[1] + 0.92, FLEUR[2]], [0.14, 0.14, 0.14], "#FFD21A", "mat");
  for (let i = 0; i < n; i++) {
    const a = (i / 6) * 2 * PI;
    bx(L, [FLEUR[0] + Math.cos(a) * 0.15, FLEUR[1] + 0.92 + Math.sin(a) * 0.15, FLEUR[2] + 0.02], [0.13, 0.13, 0.04], "#FF3A8A", "mat", [0, 0, a]);
  }
}
function pigeonB(L: Liste, p: V3, ry: number, vol: number, aile: number): void {
  const M = tr(null, p, [0, ry, 0], 1.4);
  bx(L, [0, 0.14, 0], [0.18, 0.16, 0.32], "#9AA0B4", "mat", undefined, M);
  bx(L, [0, 0.27, 0.15], [0.12, 0.12, 0.12], "#6A7088", "mat", [vol ? 0 : 0.5 * aile, 0, 0], M);
  bx(L, [0, 0.27, 0.23], [0.04, 0.04, 0.06], "#F2B630", "mat", undefined, M);
  if (vol) for (const s of [1, -1]) bx(L, [s * 0.22, 0.2, 0], [0.34, 0.03, 0.2], "#B8BED0", "mat", [0, 0, s * 0.7 * aile], M);
}
function escargotB(L: Liste, p: V3, T: number): void {
  const M = tr(null, p, [0, PI / 2, 0], 1.5);
  bx(L, [0, 0.05, 0.05], [0.14, 0.08, 0.5], "#C8B48A", "mat", undefined, M);
  bx(L, [0, 0.16, -0.03], [0.14, 0.26, 0.26], "#B86A2A", "mat", [T * 2, 0, 0], M);
  bx(L, [0, 0.16, -0.03], [0.15, 0.13, 0.13], "#F2C27A", "mat", [T * 2 + 0.7, 0, 0], M);
  for (const s of [1, -1]) bx(L, [s * 0.04, 0.17, 0.27], [0.02, 0.16, 0.02], "#C8B48A", "mat", [0.3, 0, s * 0.3], M);
}

/** Les bulles d'onomatopées : éclat coloré, tourné vers la caméra, qui jaillit de la bouche de son auteur (au-dessus de tout). */
function bullesB(L: Liste, d: DonneesE, T: number, cam: V3, look: V3): void {
  const f: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const n = Math.hypot(f[0], f[2]) || 1;
  const droite: V3 = [-f[2] / n, 0, f[0] / n];
  for (const b of bulles(d.e)) {
    const { k, o } = popBulle(b, T);
    if (k <= 0.01 || o <= 0.01) continue;
    let p: V3;
    let w = b.taille;
    if (b.at) p = [...b.at] as V3;
    else {
      const a = acteur(d, T, b.qui ?? "");
      if (!a) continue;
      const m = boucheDe(a);
      const ech = a.ech ?? 1;
      w *= Math.max(0.75, ech);
      const off = b.cote * (0.55 + w * 0.42);
      p = [m[0] + droite[0] * off, m[1] + 0.65 + (b.dy ?? 0) + 0.12 * Math.sin(T * 9 + b.t0), m[2] + droite[2] * off];
    }
    const yaw = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
    const pitch = Math.atan2(p[1] - cam[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
    const { tex, ratio } = texBulle(b.txt, b.c);
    const M = tr(null, p, [pitch, yaw, 0.08 * Math.sin(T * 7 + b.t0)], 1, "YXZ");
    pq(L, [0, 0, 0], [w * k, (w * k) / ratio], tex, { M, alpha: true, brut: 1.0, opac: Math.min(1, o), dessus: true });
  }
}

export function accessoires(d: DonneesE, T: number, cam: V3, look: V3, mini = false): Liste {
  const Lst = liste();
  const e = d.e;
  const s = mini ? 6 : sceneA(e, T);
  const { V, P } = construire(d);
  // ---- les VITRES (tremblent au mixeur, au hurlement, au chœur)
  const vk = mini ? 0.6 : vitres(e, T);
  for (const v of V) {
    const j = vk * 0.05 * Math.sin(T * 70 + v.i * 1.3);
    bx(Lst, [j, j * 0.6, 0.17], [v.l, v.h, 0.1], "#8FD0F0", "lisse", [0, 0, j * 2.5], v.M);
    bx(Lst, [j, j * 0.6, 0.23], [0.08, v.h, 0.04], "#FFFFFF", "lisse", undefined, v.M);
  }
  // ---- les PORTES (la porte neuve de Gondole ; puis toutes, en rythme)
  for (const p of P) {
    let a = 0;
    if (!p.sud && p.i === 2) a = porteGondole(e, T);
    if (!mini && s >= 7) a = Math.min(a, -1.25 * porteRythme(e, T, p.i));
    porteB(Lst, p, a);
  }
  // ---- les lampadaires (globe qui grésille pour « BZZZ »)
  LAMPES.forEach((l, i) => globe(Lst, l, i === 0 && !mini ? lampeBz(e, T) : 1));
  // ---- la cuisine de Pulpe : mixeur, fleur, chat
  mixeurB(Lst, T, !mini && s === 4 && T >= e.mixe5 && T < e.finMixe5);
  fleurB(Lst, mini ? 6 : petalesRestants(e, T));
  for (const q of mini ? [] : petales(e, T)) bx(Lst, q.p, [0.16, 0.16, 0.04], "#FF3A8A", "mat", [q.r, q.r * 0.7, 0]);
  chatB(Lst, mini ? { p: CHAT, ry: -0.6, vol: 0, herisse: 1 } : chat(e, T), T);
  // ---- le toast du grille-pain
  const tz = mini ? 0 : toast(e, T);
  bx(Lst, [TABLE_GP[0], 1.48 + tz, TABLE_GP[2] - 0.09], [0.5, 0.42, 0.06], "#E8B060", "mat");
  bx(Lst, [TABLE_GP[0], 1.48 + tz * 0.9, TABLE_GP[2] + 0.09], [0.5, 0.42, 0.06], "#E0A050", "mat");
  // ---- la poussette ; l'escargot et le cône (S4)
  if (!mini) {
    const pp = poussette(e, T);
    poussetteB(Lst, pp.p, pp.ry, T, pp.v > 0 ? 1 : 0);
    if (s === 3) {
      escargotB(Lst, escargot(e, T), T);
      const cx = coneX(e);
      const zc = (PISTE.z0 + PISTE.z1) / 2 - 1.5;
      bx(Lst, [cx, 0.06, zc], [0.7, 0.12, 0.7], "#FF6A1A", "lisse");
      bx(Lst, [cx, 0.45, zc], [0.42, 0.7, 0.42], "#FF6A1A", "lisse");
      bx(Lst, [cx, 0.5, zc], [0.44, 0.14, 0.44], "#FFFFFF", "lisse");
      bx(Lst, [cx, 0.88, zc], [0.2, 0.2, 0.2], "#FF6A1A", "lisse");
    }
    // ---- les pigeons
    for (const g of pigeons(e, T)) pigeonB(Lst, g.p, g.ry, g.vol, g.aile);
    // ---- l'eau de la fontaine : jets en arc (s'emballent pendant l'essorage)
    const [cx, cz] = FONTAINE.c;
    const sp = essore(e, T);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 2 * PI + sp * 0.5;
      for (let k = 0; k < 6; k++) {
        const u = (k + ((T * 3) % 1)) / 6;
        const r = 0.8 + 1.3 * u;
        const y = 0.9 + 0.9 * u - 1.4 * u * u;
        bx(Lst, [cx + Math.sin(a) * r, y + 0.15, cz + Math.cos(a) * r], [0.16, 0.16, 0.16], "#BFEFFF", "lum", undefined, null, 1.0);
      }
    }
    pq(Lst, [cx, 0.62, cz], [2 * FONTAINE.r - 0.3, 2 * FONTAINE.r - 0.3], texEau(), { r: [-PI / 2, 0, sp + T * 0.2], rug: 0.15, metal: 0.1 });
  } else {
    const [cx, cz] = FONTAINE.c;
    pq(Lst, [cx, 0.62, cz], [2 * FONTAINE.r - 0.3, 2 * FONTAINE.r - 0.3], texEau(), { r: [-PI / 2, 0, 0], rug: 0.15 });
  }
  // ---- les BULLES d'onomatopées (signature)
  if (!mini) bullesB(Lst, d, T, cam, look);
  return Lst;
}
/** Bulles de la miniature (autour de Zoé). */
export function bullesMini(cam: V3, look: V3): Liste {
  const L = liste();
  const f: V3 = [look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]];
  const n = Math.hypot(f[0], f[2]) || 1;
  const dr: V3 = [-f[2] / n, 0, f[0] / n];
  const base: V3 = [0, 2.35, 2.4];
  const B: Array<[string, string, number, number, number]> = [
    ["VROOM", "#FF9A2A", -0.88, 0.42, 0.85],
    ["GRIIIC", "#FF8AD0", 0.88, -0.72, 0.85],
    ["BRRRANG", "#5AD0FF", -0.88, -0.78, 0.9],
  ];
  for (const [txt, c, dx, dy, w] of B) {
    const p: V3 = [base[0] + dr[0] * dx, base[1] + dy, base[2] + dr[2] * dx];
    const yaw = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
    const pitch = Math.atan2(p[1] - cam[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
    const { tex, ratio } = texBulle(txt, c);
    pq(L, [0, 0, 0], [w, w / ratio], tex, { M: tr(null, p, [pitch, yaw, dx > 0 ? -0.12 : 0.12], 1, "YXZ"), alpha: true, brut: 1.0, dessus: true });
  }
  return L;
}
export { BOULANGER, LAMPE_BZ };
