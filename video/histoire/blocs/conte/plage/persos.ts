/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — les personnages, en boîtes et plaques (cf. objets.tsx), visage en texture expressive
 * (dessin partagé avec le monde « projection » : yeux, sourcils, bouche, larme, rides, moustache).
 * Le NARRATEUR (~12 ans) : t-shirt jaune, short bleu, cheveux bruns en bataille. La MÈRE : robe bleu marine, gilet blanc, cheveux attachés.
 * Le PÈRE : pull marin rayé, bonnet rouge ; vieux (âge → 1) : barbe blanche, cheveux blancs, bonnet délavé, lampe-tempête à la main.
 * Le marchand de glaces (tablier rose, calot blanc) ; les habitants (dix silhouettes de vacances) ; rétroviseur au poignet des marcheurs à reculons.
 * Aucun logo, aucune marque.
 */
import type { Act } from "./histoire";
import { bx, cy, pq, type Liste } from "./objets";
import { squelette, tr, type M4 } from "./poses";
import { meler, texVisage } from "./toile";

export const C = {
  jaune: "#F2C21E",
  jauneF: "#D8A812",
  short: "#2D5DA8",
  brun: "#4A2A16",
  peau: "#EBC29E",
  marine: "#1E2A4C",
  blanc: "#F2EEE6",
  rouge: "#C8282E",
  rougeD: "#B0645C",
  rayeB: "#F2F0EA",
  rayeM: "#22305C",
  toile: "#4A5868",
  rose: "#F2A0B8",
};
type Tenue = { haut: string; bras: string; avbras: string; cuisse: string; mollet: string; chauss: string; peau: string; cheveux: string; jupe?: string; chapeau?: string; casquette?: string; chignon?: boolean; longs?: boolean; ech?: number; rides?: number; lunettes?: boolean; cils?: boolean };
/** Les habitants (variante `v`). */
const HABS: Tenue[] = [
  { haut: "#8EC3E6", bras: "#8EC3E6", avbras: "#E2B48C", cuisse: "#D8C49A", mollet: "#D8C49A", chauss: "#6A4A32", peau: "#E2B48C", cheveux: "#3A2414" },
  { haut: "#F08A6A", bras: "#E8BE9A", avbras: "#E8BE9A", cuisse: "#F08A6A", mollet: "#E8BE9A", chauss: "#C8A070", peau: "#E8BE9A", cheveux: "#7A4A26", jupe: "#F08A6A", chapeau: "#E8D49A", longs: true, cils: true },
  { haut: "#5EA86A", bras: "#5EA86A", avbras: "#C9966C", cuisse: "#B8A47A", mollet: "#C9966C", chauss: "#F0EEE8", peau: "#C9966C", cheveux: "#1E140E", casquette: "#2A5A9A" },
  { haut: "#E8463A", bras: "#E8463A", avbras: "#F2CDA8", cuisse: "#2A3A6A", mollet: "#F2CDA8", chauss: "#F0F0F0", peau: "#F2CDA8", cheveux: "#B8823A" },
  { haut: "#B8A8D8", bras: "#B8A8D8", avbras: "#B8A8D8", cuisse: "#7A7A86", mollet: "#E6C4A6", chauss: "#5A4A4A", peau: "#E6C4A6", cheveux: "#C8C4BE", jupe: "#7A7A86", chignon: true, rides: 1, lunettes: true, cils: true },
  { haut: "#F4F2EC", bras: "#F4F2EC", avbras: "#8A5A3A", cuisse: "#3A5A8A", mollet: "#3A5A8A", chauss: "#2A2A2A", peau: "#8A5A3A", cheveux: "#120C0A", longs: true, cils: true },
  { haut: "#F0903A", bras: "#F0903A", avbras: "#D8A27A", cuisse: "#2D5DA8", mollet: "#D8A27A", chauss: "#3A3A3A", peau: "#D8A27A", cheveux: "#5A3A1E" },
  { haut: "#F6D84A", bras: "#F2CDA8", avbras: "#F2CDA8", cuisse: "#F6D84A", mollet: "#F2CDA8", chauss: "#E84A6A", peau: "#F2CDA8", cheveux: "#2A1A10", jupe: "#F6D84A", longs: true, cils: true },
  { haut: "#D8C8A0", bras: "#D8C8A0", avbras: "#D8C8A0", cuisse: "#8A8478", mollet: "#8A8478", chauss: "#4A3426", peau: "#E8C0A0", cheveux: "#EEEAE4", chapeau: "#F0E6C8", rides: 0.9 },
  { haut: "#3ABAB0", bras: "#C48A62", avbras: "#C48A62", cuisse: "#3ABAB0", mollet: "#C48A62", chauss: "#E8D8B8", peau: "#C48A62", cheveux: "#2A1408", jupe: "#3ABAB0", chignon: true, cils: true },
];

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, t: Tenue, sombre: (c: string) => string): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], sombre(t.cuisse), "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.42, 0.335, 0.42], sombre(t.mollet), "mat", undefined, g);
    bx(L, [0, -0.405, 0.05], [0.47, 0.14, 0.58], sombre(t.chauss), "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], sombre(t.bras), "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.4, 0.34, 0.4], sombre(t.avbras), "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.38, 0.15, 0.38], sombre(t.peau), "mat", undefined, c);
  }
}
function cheveuxBataille(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.86, -0.03], [0.88, 0.14, 0.88], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.43], [0.88, 0.56, 0.09], c, "mat", undefined, H);
  bx(L, [0.43, 0.66, -0.1], [0.07, 0.36, 0.64], c, "mat", undefined, H);
  bx(L, [-0.43, 0.66, -0.1], [0.07, 0.36, 0.64], c, "mat", undefined, H);
  bx(L, [0.12, 0.8, 0.41], [0.5, 0.16, 0.07], c, "mat", [0, 0, 0.18], H);
  bx(L, [-0.22, 0.79, 0.4], [0.34, 0.14, 0.07], c, "mat", [0, 0, -0.25], H);
  bx(L, [0.1, 0.95, 0.05], [0.34, 0.2, 0.4], c, "mat", [0.25, 0.3, 0.3], H);
  bx(L, [-0.18, 0.94, -0.18], [0.3, 0.18, 0.34], c, "mat", [-0.3, 0.2, -0.35], H);
}
function cheveuxCourts(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.85, -0.03], [0.86, 0.12, 0.86], c, "mat", undefined, H);
  bx(L, [0, 0.55, -0.43], [0.86, 0.5, 0.08], c, "mat", undefined, H);
  bx(L, [0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.43, 0.64, -0.12], [0.06, 0.3, 0.6], c, "mat", undefined, H);
  bx(L, [-0.12, 0.83, 0.38], [0.62, 0.1, 0.1], c, "mat", [0, 0, 0.08], H);
}
function cheveuxLongs(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.86, -0.02], [0.9, 0.14, 0.9], c, "mat", undefined, H);
  bx(L, [0, 0.32, -0.45], [0.9, 1.1, 0.12], c, "mat", undefined, H);
  bx(L, [0.45, 0.45, -0.12], [0.08, 0.85, 0.66], c, "mat", undefined, H);
  bx(L, [-0.45, 0.45, -0.12], [0.08, 0.85, 0.66], c, "mat", undefined, H);
  bx(L, [0.05, 0.8, 0.41], [0.82, 0.14, 0.06], c, "mat", [0, 0, 0.06], H);
}
function chignon(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.86, -0.02], [0.88, 0.13, 0.88], c, "mat", undefined, H);
  bx(L, [0, 0.58, -0.43], [0.88, 0.5, 0.09], c, "mat", undefined, H);
  bx(L, [0.43, 0.66, -0.1], [0.06, 0.32, 0.62], c, "mat", undefined, H);
  bx(L, [-0.43, 0.66, -0.1], [0.06, 0.32, 0.62], c, "mat", undefined, H);
  bx(L, [0, 0.82, -0.58], [0.42, 0.4, 0.3], c, "mat", [0.3, 0, 0], H);
}
function bonnet(L: Liste, H: M4, c: string): void {
  bx(L, [0, 0.9, -0.02], [0.9, 0.3, 0.9], c, "mat", undefined, H);
  bx(L, [0, 0.74, -0.02], [0.96, 0.16, 0.96], meler(c, "#000000", 0.18), "mat", undefined, H);
  bx(L, [0.05, 1.08, -0.05], [0.5, 0.14, 0.5], c, "mat", [0, 0.3, 0.12], H);
}
/** Lampe-tempête (repère = main) ; `lum` = flamme 0..1. */
function lampeTempete(L: Liste, M: M4, lum: number): void {
  const R = tr(M, [0, -0.12, 0.05], [0, 0, 0]);
  bx(L, [0, 0.12, 0], [0.04, 0.2, 0.04], "#2A2A2A", "metal", undefined, R);
  cy(L, [0, -0.02, 0], [0.32, 0.08, 0.32], "#3A3A3E", "metal", undefined, R);
  cy(L, [0, -0.24, 0], [0.24, 0.36, 0.24], lum > 0.05 ? "#FFC870" : "#8A8A80", lum > 0.05 ? "lum" : "lisse", undefined, R, 0.6 + 1.1 * lum);
  for (const a of [0, 1.57, 3.14, 4.71]) bx(L, [Math.sin(a) * 0.15, -0.24, Math.cos(a) * 0.15], [0.03, 0.38, 0.03], "#3A3A3E", "metal", undefined, R);
  cy(L, [0, -0.46, 0], [0.34, 0.08, 0.34], "#3A3A3E", "metal", undefined, R);
}
function cornet(L: Liste, M: M4, parfum = "#F6B8C8"): void {
  const R = tr(M, [0, -0.2, 0.08], [0.0, 0, 0]);
  bx(L, [0, 0.0, 0], [0.12, 0.3, 0.12], "#C8904A", "mat", [0, 0.78, 0], R);
  cy(L, [0, 0.2, 0], [0.24, 0.18, 0.24], parfum, "mat", undefined, R);
  cy(L, [0, 0.33, 0], [0.16, 0.12, 0.16], "#F4EEE6", "mat", undefined, R);
}
/** Dessine un personnage dans la liste `L` ; `lampe` = flamme de la lampe tenue (0..1). */
export function figure(L: Liste, a: Act, _temps = 0, lampe = 0): void {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const T = sq.torse;
  const H = sq.tete;
  const sombre = a.mouille ? (c: string) => meler(c, "#1A1E26", 0.3) : (c: string) => c;
  const visage = (o: Parameters<typeof texVisage>[0]) => pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ ...o, peau: sombre(o.peau) }), { M: H });
  const tronc = (t: Tenue, buste = t.haut) => {
    membres(L, sq, t, sombre);
    bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], sombre(buste), "mat", undefined, T);
    bx(L, [0, -0.02, 0], [0.93, 0.12, 0.47], sombre(t.cuisse), "mat", undefined, sq.bassin);
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], sombre(t.peau), "mat", undefined, H);
    if (t.jupe) {
      bx(L, [0, -0.1, 0], [1.0, 0.3, 0.54], sombre(t.jupe), "mat", undefined, sq.bassin);
      for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.22, 0], [0.54, 0.52, 0.56], sombre(t.jupe), "mat", undefined, j);
    }
  };
  switch (a.role) {
    case "narrateur": {
      const t: Tenue = { haut: C.jaune, bras: C.jaune, avbras: C.peau, cuisse: C.short, mollet: C.peau, chauss: "#F2F2F0", peau: C.peau, cheveux: C.brun };
      tronc(t);
      bx(L, [0, 0.98, 0.02], [0.6, 0.06, 0.44], C.jauneF, "mat", undefined, T);
      bx(L, [0, -0.42, 0.05], [0.47, 0.05, 0.6], "#D8343A", "mat", undefined, sq.genouG);
      bx(L, [0, -0.42, 0.05], [0.47, 0.05, 0.6], "#D8343A", "mat", undefined, sq.genouD);
      cheveuxBataille(L, H, C.brun);
      visage({ peau: C.peau, face: a.face, ouv: a.ouv, enfant: true, sourcil: C.brun });
      break;
    }
    case "mere": {
      const t: Tenue = { haut: C.marine, bras: C.blanc, avbras: C.blanc, cuisse: C.marine, mollet: "#E8C2A2", chauss: "#2A2230", peau: "#E8C2A2", cheveux: "#3A2418", jupe: C.marine };
      tronc(t);
      // gilet blanc ouvert sur la robe
      for (const s of [-1, 1]) bx(L, [s * 0.34, 0.5, 0.01], [0.28, 0.98, 0.5], C.blanc, "mat", undefined, T);
      bx(L, [0, 0.5, -0.2], [0.96, 0.98, 0.1], C.blanc, "mat", undefined, T);
      bx(L, [0, 0.96, 0.05], [0.5, 0.1, 0.4], C.marine, "mat", undefined, T);
      chignon(L, H, t.cheveux);
      visage({ peau: t.peau, face: a.face, ouv: a.ouv, cils: true, sourcil: "#3A2418" });
      break;
    }
    case "pere": {
      const age = a.age ?? 0;
      const raye = (c: string) => meler(c, "#B8B0A4", age * 0.35);
      const t: Tenue = { haut: raye(C.rayeB), bras: raye(C.rayeM), avbras: raye(C.rayeB), cuisse: C.toile, mollet: C.toile, chauss: "#2A2420", peau: "#D9A880", cheveux: meler("#3A2416", "#EEEAE4", Math.min(1, age * 1.2)) };
      tronc(t);
      // pull marin : rayures horizontales
      for (let i = 0; i < 5; i++) bx(L, [0, 0.1 + i * 0.2, 0], [0.94, 0.08, 0.48], sombre(raye(C.rayeM)), "mat", undefined, T);
      bx(L, [0, 0.98, 0], [0.62, 0.08, 0.44], sombre(raye(C.rayeM)), "mat", undefined, T);
      cheveuxCourts(L, H, sombre(t.cheveux));
      bonnet(L, H, sombre(meler(C.rouge, C.rougeD, age)));
      const barbe = Math.max(0, Math.min(1, (age - 0.25) / 0.6));
      if (barbe > 0.02) {
        const cb = meler("#8A7A6A", "#F0EEEA", Math.min(1, age * 1.1));
        bx(L, [0, -0.04 - 0.08 * barbe, 0.33], [0.84, 0.2 + 0.22 * barbe, 0.22], sombre(cb), "mat", undefined, H);
        for (const s of [-1, 1]) bx(L, [s * 0.36, 0.14, 0.33], [0.12, 0.34, 0.2], sombre(cb), "mat", undefined, H);
      }
      visage({ peau: t.peau, face: a.face, ouv: a.ouv, rides: age * 0.95, moustache: barbe > 0.3 ? meler("#8A7A6A", "#F0EEEA", age) : undefined, sourcil: meler("#3A2416", "#E8E4DC", age) });
      if (a.tient === "lampe") lampeTempete(L, tr(sq.coudeD, [0, -0.5, 0]), lampe);
      break;
    }
    case "glacier": {
      const t: Tenue = { haut: "#F6F4EE", bras: "#F6F4EE", avbras: "#E2B48C", cuisse: "#3A3A44", mollet: "#3A3A44", chauss: "#2A2A2A", peau: "#E2B48C", cheveux: "#2A1A10" };
      tronc(t);
      bx(L, [0, 0.38, 0.235], [0.78, 0.78, 0.04], C.rose, "mat", undefined, T);
      bx(L, [0, -0.2, 0.25], [0.84, 0.5, 0.05], C.rose, "mat", undefined, sq.bassin);
      cheveuxCourts(L, H, t.cheveux);
      bx(L, [0, 0.9, 0], [0.84, 0.18, 0.7], "#FFFFFF", "mat", undefined, H);
      bx(L, [0, 0.82, 0], [0.88, 0.06, 0.74], C.rose, "mat", undefined, H);
      visage({ peau: t.peau, face: a.face, ouv: a.ouv, moustache: "#2A1A10", sourcil: "#2A1A10" });
      if (a.tient === "cornet") cornet(L, sq.coudeD);
      break;
    }
    default: {
      const t = HABS[(a.v ?? 0) % HABS.length];
      tronc(t);
      if (t.longs) cheveuxLongs(L, H, sombre(t.cheveux));
      else if (t.chignon) chignon(L, H, sombre(t.cheveux));
      else cheveuxCourts(L, H, sombre(t.cheveux));
      if (t.chapeau) {
        bx(L, [0, 0.9, 0], [1.3, 0.06, 1.3], t.chapeau, "mat", undefined, H);
        bx(L, [0, 1.04, -0.02], [0.78, 0.26, 0.78], t.chapeau, "mat", undefined, H);
        bx(L, [0, 0.95, -0.02], [0.8, 0.06, 0.8], "#8A3A2A", "mat", undefined, H);
      }
      if (t.casquette) {
        bx(L, [0, 0.9, -0.02], [0.9, 0.18, 0.9], t.casquette, "mat", undefined, H);
        bx(L, [0, 0.84, 0.56], [0.7, 0.05, 0.38], t.casquette, "mat", undefined, H);
      }
      visage({ peau: t.peau, face: a.face, ouv: a.ouv, rides: t.rides, lunettes: t.lunettes, cils: t.cils, enfant: (a.ech ?? 1) < 0.8, sourcil: t.cheveux });
      if (a.tient === "cornetClient") cornet(L, sq.coudeD, "#C8E8A8");
      break;
    }
  }
  if (a.retro) {
    // rétroviseur au poignet gauche (bracelet + petit miroir)
    const M = tr(sq.coudeG, [0, -0.3, 0.2], [0, 0, 0]);
    bx(L, [0, 0, -0.18], [0.44, 0.08, 0.44], "#2A2A30", "lisse", undefined, M);
    bx(L, [0, 0.06, 0.08], [0.3, 0.2, 0.05], "#3A3A40", "metal", [-0.5, 0, 0], M);
    bx(L, [0, 0.06, 0.11], [0.24, 0.15, 0.02], "#DCE6F0", "metal", [-0.5, 0, 0], M);
  }
}
/** Position (monde) de la main droite d'un acteur (pour la lumière de la lampe). */
export function mainDroite(a: Act): [number, number, number] {
  const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
  const v = tr(sq.coudeD, [0, -0.85, 0.05]);
  return [v.elements[12], v.elements[13], v.elements[14]];
}
