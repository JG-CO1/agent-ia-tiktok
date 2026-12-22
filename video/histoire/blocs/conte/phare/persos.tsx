/**
 * « Dans ce phare… » (phare, lot 34 A) — les personnages, en boîtes et plaques (lots instanciés), visage en texture expressive.
 * Apparence FIXE d'un plan à l'autre :
 * - MALO (13 ans) : CIRÉ JAUNE ouvert sur une MARINIÈRE rayée, pantalon bleu, BOTTES BLANCHES, cheveux noirs en ÉPIS ;
 * - ROSE (~50 ans, sa tante) : gros PULL MARINE torsadé, FOULARD ROUGE, longue TRESSE blond-gris, salopette ;
 * - YANIS (13 ans) : SWEAT ROUGE, cheveux bruns très BOUCLÉS, sac à dos bleu ;
 * - les PÊCHEURS : bonnets, barbes, cirés de couleurs.
 * Aucun logo, aucune marque, rien de reconnaissable d'un jeu.
 */
import { BONNETS, lampeRouge } from "./decors";
import type { Act } from "./histoire";
import { bx, pq, type Fam, type Liste } from "./objets";
import { alea, squelette, tr, type M4 } from "./poses";
import { RATIO_MY, texMY, texVisage } from "./toile";

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, mains: string, o: { avant?: string; k?: Fam; large?: number; botte?: number } = {}): void {
  const k = o.k ?? "mat";
  const w = o.large ?? 1;
  const hb = o.botte ?? 0;
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.45, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.44, 0.335, 0.45], bas, "mat", undefined, g);
    bx(L, [0, -0.39, 0.06], [0.49, 0.2, 0.64], chauss, "lisse", undefined, g);
    if (hb) bx(L, [0, -0.39 + hb / 2, 0], [0.5, hb, 0.5], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.45 * w, 0.5, 0.45 * w], haut, k, undefined, b);
    bx(L, [0, -0.17, 0], [0.44 * w, 0.34, 0.44 * w], o.avant ?? haut, k, undefined, c);
    bx(L, [0, -0.435, 0], [0.38, 0.18, 0.38], mains, "mat", undefined, c);
  }
}
function tronc(L: Liste, sq: Sq, haut: string, bas: string, peau: string, large = 0.96, k: Fam = "mat"): void {
  bx(L, [0, 0.5, 0], [large, 1.0, 0.5], haut, k, undefined, sq.torse);
  bx(L, [0, -0.02, 0], [Math.max(large, 0.9) + 0.01, 0.12, 0.51], bas, "mat", undefined, sq.bassin);
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, sq.tete);
}
const PEAU_M = "#EDBE98";
const PEAU_R = "#E8B896";
const PEAU_Y = "#C48E66";
const JAUNE = "#FFC81A";
const PECH = [
  { cire: "#E8A020", bas: "#2A3448", barbe: "#8A8E94", peau: "#D89A78" },
  { cire: "#2E8A6A", bas: "#3A3A44", barbe: "#7A4A28", peau: "#E8B490" },
  { cire: "#D86A2A", bas: "#2A3448", barbe: "#E8E4DC", peau: "#B98058" },
  { cire: "#3A6AB8", bas: "#4A4038", barbe: "#3A2A20", peau: "#E0A880" },
];

/** Le personnage, dans la liste `L`. `visages` : faux pour les silhouettes lointaines. */
export function figure(L: Liste, a: Act, visages = true): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  const visage = (o: Omit<Parameters<typeof texVisage>[0], "face">) => {
    if (visages) pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ ...o, face: a.face, ouv: Math.round((a.ouv ?? 0) * 10) / 10 }), { M: H });
  };
  switch (a.role) {
    case "malo": {
      membres(L, sq, JAUNE, "#2E5AA8", "#F4F4F2", PEAU_M, { large: 1.08, k: "lisse", botte: 0.4 });
      // la marinière dessous, le ciré ouvert (deux pans, dos, col, capuche)
      tronc(L, sq, "#F6F4EE", "#2E5AA8", PEAU_M, 0.9);
      for (let i = 0; i < 6; i++) bx(L, [0, 0.14 + i * 0.15, 0.005], [0.91, 0.06, 0.505], "#1E3A78", "mat", undefined, T);
      bx(L, [0, 0.42, -0.29], [1.06, 1.24, 0.12], JAUNE, "lisse", undefined, T);
      for (const s of [-1, 1]) {
        bx(L, [s * 0.5, 0.42, 0], [0.12, 1.24, 0.66], JAUNE, "lisse", undefined, T);
        bx(L, [s * 0.4, 0.42, 0.3], [0.28, 1.24, 0.08], JAUNE, "lisse", undefined, T);
        bx(L, [s * 0.3, 0.98, 0.28], [0.2, 0.16, 0.16], "#E8AC10", "lisse", undefined, T);
        for (const y of [0.24, 0.5, 0.76]) bx(L, [s * 0.32, y, 0.35], [0.07, 0.07, 0.03], "#F4F4F2", "lisse", undefined, T);
        bx(L, [s * 0.4, 0.16, 0.35], [0.24, 0.05, 0.03], "#E0A408", "lisse", undefined, T);
      }
      bx(L, [0, 0.96, -0.4], [0.86, 0.36, 0.3], "#F0B810", "lisse", undefined, T);
      // cheveux noirs en épis
      const n = "#16161C";
      bx(L, [0, 0.84, -0.02], [0.86, 0.16, 0.86], n, "mat", undefined, H);
      bx(L, [0, 0.56, -0.42], [0.86, 0.5, 0.1], n, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.42, 0.62, -0.1], [0.08, 0.34, 0.62], n, "mat", undefined, H);
      for (let i = 0; i < 16; i++) {
        const x = -0.33 + (i % 4) * 0.22;
        const z = 0.32 - Math.floor(i / 4) * 0.22;
        bx(L, [x, 0.98, z], [0.17, 0.3 + 0.12 * alea(i * 7), 0.17], n, "mat", [-0.35 + 0.5 * (alea(i * 3) - 0.3), 0.6, -x * 1.1], H);
      }
      for (let i = 0; i < 4; i++) bx(L, [-0.3 + i * 0.2, 0.74, 0.42], [0.16, 0.2, 0.08], n, "mat", [0, 0, 0.5 + 0.2 * (i % 2)], H);
      visage({ peau: PEAU_M, enfant: true, sourcil: "#16161C", levres: "#C86A6A" });
      break;
    }
    case "rose": {
      const pull = "#22386E";
      const den = "#5A7AA0";
      membres(L, sq, pull, den, "#6A4A30", PEAU_R, { large: 1.1 });
      tronc(L, sq, pull, den, PEAU_R, 1.0);
      // salopette : bavette, bretelles, boutons ; torsades du pull
      bx(L, [0, 0.36, 0.265], [0.66, 0.66, 0.05], den, "mat", undefined, T);
      bx(L, [0, 0.1, 0], [1.03, 0.24, 0.54], den, "mat", undefined, T);
      bx(L, [0, 0.42, 0.3], [0.34, 0.24, 0.03], "#4C6A8E", "mat", undefined, T);
      for (const s of [-1, 1]) {
        bx(L, [s * 0.3, 0.8, 0], [0.13, 0.46, 0.56], den, "mat", undefined, T);
        bx(L, [s * 0.3, 0.64, 0.3], [0.09, 0.09, 0.03], "#C8902A", "metal", undefined, T);
        for (let i = 0; i < 3; i++) bx(L, [s * 0.43, 0.3 + i * 0.2, 0.26], [0.09, 0.12, 0.04], "#2C4684", "mat", [0, 0, 0.5 * (i % 2 ? 1 : -1)], T);
      }
      for (const c of [sq.coudeG, sq.coudeD]) bx(L, [0, -0.32, 0], [0.52, 0.12, 0.52], "#1A2C5A", "mat", undefined, c);
      // foulard rouge
      bx(L, [0, 0.98, 0.03], [0.78, 0.2, 0.62], "#D8262E", "mat", undefined, T);
      bx(L, [0.16, 0.84, 0.33], [0.2, 0.34, 0.07], "#D8262E", "mat", [0, 0, 0.25], T);
      bx(L, [-0.02, 0.95, 0.35], [0.2, 0.18, 0.1], "#B81C24", "mat", undefined, T);
      // cheveux blond-gris, longue tresse sur l'épaule gauche
      const ch = "#E2C67E";
      bx(L, [0, 0.85, -0.03], [0.88, 0.16, 0.88], ch, "mat", undefined, H);
      bx(L, [0, 0.5, -0.43], [0.88, 0.7, 0.1], ch, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.43, 0.56, -0.08], [0.08, 0.52, 0.7], ch, "mat", undefined, H);
      bx(L, [0.18, 0.76, 0.41], [0.52, 0.12, 0.08], ch, "mat", [0, 0, -0.18], H);
      bx(L, [-0.26, 0.77, 0.41], [0.36, 0.1, 0.08], ch, "mat", [0, 0, 0.2], H);
      for (let i = 0; i < 6; i++) bx(L, [0.42 + (i % 2) * 0.03, 0.9 - i * 0.19, 0.24 + i * 0.022], [0.26 - i * 0.015, 0.2, 0.24 - i * 0.012], i % 2 ? ch : "#CDAF68", "mat", [0, 0, i % 2 ? 0.3 : -0.3], T);
      bx(L, [0.43, -0.24, 0.38], [0.18, 0.08, 0.18], "#D8262E", "mat", undefined, T);
      visage({ peau: PEAU_R, cils: true, sourcil: "#A8884A", rides: 0.18, levres: "#C05A5A" });
      break;
    }
    case "yanis": {
      const r = "#D8262E";
      membres(L, sq, r, "#3A4254", "#F0F0F2", PEAU_Y, { large: 1.06 });
      tronc(L, sq, r, "#3A4254", PEAU_Y, 1.0);
      bx(L, [0, 0.05, 0], [1.03, 0.12, 0.54], "#A81A22", "mat", undefined, T);
      bx(L, [0, 0.24, 0.27], [0.56, 0.28, 0.05], "#BE1E26", "mat", undefined, T);
      bx(L, [0, 0.97, -0.18], [0.82, 0.24, 0.5], "#BE1E26", "mat", undefined, T);
      for (const s of [-1, 1]) bx(L, [s * 0.1, 0.78, 0.27], [0.04, 0.3, 0.03], "#F4F4F2", "mat", undefined, T);
      // sac à dos bleu
      bx(L, [0, 0.5, -0.44], [0.78, 0.86, 0.38], "#2A62C8", "mat", undefined, T);
      bx(L, [0, 0.32, -0.66], [0.56, 0.4, 0.1], "#1E4CA0", "mat", undefined, T);
      for (const s of [-1, 1]) bx(L, [s * 0.36, 0.6, 0.02], [0.13, 0.82, 0.54], "#1E4CA0", "mat", undefined, T);
      // boucles brunes
      const c = ["#4A2C18", "#5A3820", "#3E2412"];
      bx(L, [0, 0.8, -0.05], [0.88, 0.2, 0.84], c[0], "mat", undefined, H);
      bx(L, [0, 0.52, -0.42], [0.88, 0.5, 0.12], c[0], "mat", undefined, H);
      for (let i = 0; i < 40; i++) {
        const x = -0.44 + (i % 5) * 0.22;
        const z = 0.42 - (Math.floor(i / 5) % 5) * 0.21;
        const haut = i < 25;
        const p: [number, number, number] = haut ? [x, 0.94 + 0.12 * alea(i), z] : [i % 2 ? 0.46 : -0.46, 0.45 + 0.42 * alea(i * 3), 0.3 - 0.75 * alea(i * 5)];
        bx(L, p, [0.24, 0.24, 0.24], c[i % 3], "mat", [alea(i * 7) * 1.4, alea(i * 11) * 1.4, 0.6], H);
      }
      visage({ peau: PEAU_Y, enfant: true, sourcil: "#3E2412", levres: "#A8584E" });
      break;
    }
    case "pecheur": {
      const i = (a.v ?? 0) % 4;
      const p = PECH[i];
      membres(L, sq, p.cire, p.bas, "#1E2A3E", p.peau, { large: 1.12, k: "lisse", botte: 0.4 });
      tronc(L, sq, p.cire, p.bas, p.peau, 1.08, "lisse");
      bx(L, [0, 0.02, 0], [1.14, 0.3, 0.58], p.cire, "lisse", undefined, T);
      bx(L, [0, 0.45, 0.27], [0.1, 1.0, 0.04], "#F0EBDD", "mat", undefined, T);
      for (const y of [0.15, 0.4, 0.65]) bx(L, [0.12, y, 0.29], [0.08, 0.08, 0.04], "#2A2A30", "lisse", undefined, T);
      bx(L, [0, 0.98, 0], [0.8, 0.18, 0.6], "#E8E0CC", "mat", undefined, T);
      // barbe fournie
      bx(L, [0, 0.06, 0.24], [0.86, 0.3, 0.4], p.barbe, "mat", undefined, H);
      bx(L, [0, -0.1, 0.3], [0.56, 0.2, 0.28], p.barbe, "mat", undefined, H);
      for (const s of [-1, 1]) bx(L, [s * 0.41, 0.3, 0.06], [0.1, 0.5, 0.5], p.barbe, "mat", undefined, H);
      bx(L, [0, 0.52, -0.42], [0.86, 0.5, 0.1], p.barbe, "mat", undefined, H);
      if (!a.nu) {
        const b = BONNETS[i];
        bx(L, [0, 0.9, -0.02], [0.9, 0.24, 0.9], b, "mat", undefined, H);
        bx(L, [0, 1.07, -0.02], [0.72, 0.14, 0.72], b, "mat", undefined, H);
        bx(L, [0, 0.76, -0.02], [0.95, 0.17, 0.95], i % 2 ? "#F0EBDD" : "#2A3040", "mat", undefined, H);
      } else bx(L, [0, 0.84, -0.03], [0.86, 0.14, 0.86], p.barbe, "mat", undefined, H);
      visage({ peau: p.peau, sourcil: p.barbe, rides: 0.45, moustache: p.barbe });
      // joues gonflées (il retient son souffle)
      if (a.joues && a.joues > 0.05) for (const s of [-1, 1]) bx(L, [s * 0.27, 0.23, 0.42], [0.24 * a.joues, 0.2 * a.joues, 0.16 * a.joues], "#F08A78", "mat", undefined, H);
      break;
    }
  }
  // ---------------------------------------------------------------- doigts levés (compter jusqu'à dix)
  if (a.doigts !== undefined) {
    const peau = a.role === "pecheur" ? PECH[(a.v ?? 0) % 4].peau : PEAU_M;
    for (let i = 0; i < Math.min(10, a.doigts); i++) {
      const M = i < 5 ? sq.coudeD : sq.coudeG;
      const k = i % 5;
      bx(L, [-0.17 + k * 0.085, -0.64 - (k === 0 || k === 4 ? 0 : 0.05), 0], [0.07, 0.26, 0.09], peau, "mat", [0, 0, (k - 2) * 0.12], M);
    }
  }
  // ---------------------------------------------------------------- objets tenus (main droite)
  if (a.chiffon) {
    bx(L, [0, -0.56, 0.05], [0.42, 0.1, 0.4], "#F4F0E4", "mat", [0.2, 0.4, 0], sq.coudeD);
    bx(L, [0.14, -0.7, 0.1], [0.3, 0.26, 0.05], "#F4F0E4", "mat", [0.3, 0.2, 0.3], sq.coudeD);
  }
  if (a.lampe !== undefined) {
    const M = tr(sq.coudeD, [0, -0.62, 0], [0, 0, 0]);
    lampeRouge(L, M, a.lampe);
    // les initiales gravées, sur les deux côtés du corps de la lampe
    for (const s of [-1, 1]) pq(L, [s * 0.158, -0.16, 0], [0.5, 0.5 / RATIO_MY], texMY(), { M, r: [0, (s * Math.PI) / 2, (s * Math.PI) / 2], rug: 0.4 });
  }
}
