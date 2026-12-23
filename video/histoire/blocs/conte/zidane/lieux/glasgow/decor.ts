/** Lieu « glasgow » — les autres décors : la galerie où la vitrine recule, le bureau du contrat, la salle des trophées, l'œil (macro), la table de café de 2020, la statue d'or, la scène de 2003, l'étagère. PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { chaise, mur, nuance, plante, repere, table } from "../../../atelier/decors";
import { memoLieu } from "../../../atelier/Scene";
import { F, acteur, personnage } from "../../../atelier/persos";
import { texHalo, texHaloChaud } from "../../../atelier/toile";
import { ECH, EQ, ZZ, ballonOr, coupe, maillot } from "../../commun";
import { tronconne } from "../stade98/stade";
import { butG, cuvetteG, flaques, pelouseG, ville } from "./stade";
import { texAn, texBlanc, texGrand, texIris, texPage, texPlaque, texReflet } from "./toile";
import { PI, alea, balle, tr, type M4, type V3 } from "./outils";
import { contact, corpsVolee } from "./volee";

const N = false as const;
/** Spot rond au plafond et sa lueur au sol. */
const spot = (L: ListeO, p: V3, c = "#FFE8B8"): void => { cy(L, p, [0.5, 0.24, 0.5], "#2A2430", "metal", undefined, null, undefined, N); cy(L, [p[0], p[1] - 0.14, p[2]], [0.36, 0.05, 0.36], c, "lum", undefined, null, 2.4, N); };

// ------------------------------------------------------------------ La galerie sombre (z de +10 à −62) : la vitrine y recule
export const AN97 = -6.4, AN98 = -20;
function galerie(L: ListeO): void {
  for (let i = 0; i < 13; i++) {
    const z = 7 - i * 5.8;
    bx(L, [0, -0.15, z], [9, 0.3, 5.82], "#2A2036", "lisse", undefined, null, undefined, "sol"); bx(L, [0, -0.004, z], [3.0, 0.05, 5.81], i % 2 ? "#7E1C2C" : "#8A2030", "laine", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [s * 1.55, -0.002, z], [0.12, 0.05, 5.81], "#C8963E", "laine", undefined, null, undefined, N);
    bx(L, [0, 6.1, z], [9, 0.3, 5.82], "#1C1630", "sans", undefined, null, undefined, "plafond");
    for (const s of [-1, 1]) {
      bx(L, [s * 4.6, 3, z], [0.4, 6.2, 5.82], "#2E2A5E", "platre", undefined, null, undefined, "mur"); bx(L, [s * 4.38, 0.45, z], [0.1, 0.9, 5.7], "#4A2E22", "bois", undefined, null, undefined, N); bx(L, [s * 4.36, 0.94, z], [0.14, 0.08, 5.8], "#C8963E", "metal", undefined, null, undefined, N);
      // tableaux noirs sous leur petite lampe, colonnes
      bx(L, [s * 4.34, 3.0, z], [0.1, 2.2, 3.2], "#C8963E", "metal", undefined, null, undefined, N); bx(L, [s * 4.28, 3.0, z], [0.06, 1.9, 2.9], ["#3E6E4A", "#8A3A3A", "#3E5A8A", "#7A6A3A"][(i + (s > 0 ? 1 : 0)) % 4], "mat", undefined, null, undefined, N);
      for (let k = 0; k < 7; k++) { const q = i * 9 + k + (s > 0 ? 50 : 0); bx(L, [s * 4.24, 2.35 + 0.24 * alea(q) + (k > 3 ? 0.6 : 0), z - 1.1 + 0.36 * k], [0.05, 0.5 + 0.5 * alea(q * 3), 0.24], ["#E8DCC4", "#E8B84A", "#C8262E", "#F2F0EA"][k % 4], "mat", [0.15 * (alea(q) - 0.5), 0, 0], null, undefined, N); }
      tube(L, [s * 4.3, 4.5, z], [s * 3.85, 4.75, z], 0.07, "#C8963E", "metal"); bx(L, [s * 3.8, 4.68, z], [0.22, 0.12, 1.2], "#C8963E", "metal", undefined, null, undefined, N); bx(L, [s * 3.8, 4.6, z], [0.14, 0.05, 1.1], "#FFE0A0", "lum", undefined, null, 2.0, N);
      bx(L, [s * 4.2, 3, z + 2.9], [0.5, 6, 0.5], "#4A447E", "platre", undefined, null, undefined, N);
    }
    if (i % 2 === 0) spot(L, [0, 5.9, z]);
  }
  bx(L, [0, 3, -66.5], [9, 6.2, 0.4], "#1A1436", "platre", undefined, null, undefined, "mur"); bx(L, [0, 3, 10.2], [9, 6.2, 0.4], "#2E2A5E", "platre", undefined, null, undefined, "mur"); bx(L, [0, 1.7, 9.9], [2.6, 3.4, 0.14], "#4A2E22", "bois", undefined, null, undefined, N); for (const s of [-1, 1]) sp(L, [s * 0.2, 1.6, 9.78], [0.14, 0.14, 0.14], "#E8B84A", "metal");
  // les deux années, en enseignes suspendues, lisibles des deux côtés
  for (const [z, t] of [[AN97, "1997"], [AN98, "1998"]] as const) {
    bx(L, [0, 4.55, z], [4.6, 1.7, 0.24], "#1A1230", "lisse", undefined, null, undefined, N); for (const y of [3.7, 5.4]) for (let i = 0; i < 15; i++) for (const s of [-1, 1]) sp(L, [-2.1 + i * 0.3, y, z + s * 0.13], [0.13, 0.13, 0.13], "#FFD070", "lum", undefined, null, 2.2); for (const s of [-1, 1]) { tube(L, [s * 1.9, 5.4, z], [s * 1.9, 6.0, z], 0.06, "#C8963E", "metal"); pq(L, [0, 4.55, z + s * 0.14], [4.0, 1.64], texAn(t), { r: [0, s > 0 ? 0 : PI, 0], alpha: true, brut: 1.35 }); }
  }
}
/** Vitrine à roulettes, posée en (x, 0, z), face vers +z ; `roule` = distance parcourue, `dx` = la coupe qui se pousse sur le côté, `verre` = opacité des vitres (0 = plus de vitre). Renvoie la base de la coupe. */
/** Taille de la coupe argentée dans sa vitrine. */
export const CUP = 1.18;
export const VIT = { l: 1.9, base: 1.02, h: 2.05 };
export function vitrine(L: ListeO, p: V3, ry: number, o: { roule?: number; dx?: number; vitre?: Array<"avant" | "arriere" | "gauche" | "droite">; e?: number; nue?: boolean; tremble?: number; /** éclat du plafond lumineux */ lampe?: number } = {}): M4 {
  const M = tr(null, p, [0, ry, o.tremble ?? 0]), { l, base, h } = VIT, B = (q: V3, s: V3, c: string, k: Parameters<typeof bx>[4], nom?: string | false, lum?: number) => bx(L, q, s, c, k, undefined, M, lum, nom ?? N);
  B([0, 0.6, 0], [l + 0.06, 0.76, l + 0.06], "#4A2A20", "bois", "vitrine"); B([0, 0.25, 0], [l + 0.16, 0.08, l + 0.16], "#C8963E", "metal"); B([0, base - 0.02, 0], [l + 0.16, 0.08, l + 0.16], "#C8963E", "metal"); B([0, base + 0.05, 0], [l - 0.2, 0.1, l - 0.2], "#8A2040", "tissu");
  for (const x of [-1, 1]) for (const z of [-1, 1]) { cy(L, [x * (l / 2 - 0.14), 0.11, z * (l / 2 - 0.14)], [0.22, 0.1, 0.22], "#1E1E24", "lisse", [o.roule ? (o.roule / 0.11) % 6.283 : 0, 0, PI / 2], M, undefined, N); B([x * (l / 2 - 0.14), 0.2, z * (l / 2 - 0.14)], [0.16, 0.08, 0.16], "#C8963E", "metal"); B([x * (l / 2 - 0.03), base + h / 2, z * (l / 2 - 0.03)], [0.07, h, 0.07], "#E0B050", "metal"); }
  pq(L, [0, 0.6, l / 2 + 0.05], [1.72, 0.46], texPlaque(["LIGUE DES CHAMPIONS"]), { M }); B([0, base + h + 0.03, 0], [l + 0.1, 0.09, l + 0.1], "#C8963E", "metal"); B([0, base + h - 0.03, 0], [l - 0.4, 0.04, l - 0.4], "#FFF0D0", "lum", N, o.lampe ?? 1.8);
  for (const c of o.vitre ?? []) { const a = c === "avant" || c === "arriere", s = c === "avant" || c === "gauche" ? 1 : -1, r = a ? (s > 0 ? 0 : PI) : (s * PI) / 2, q: V3 = a ? [0, base + h / 2, s * (l / 2 - 0.02)] : [s * (l / 2 - 0.02), base + h / 2, 0]; for (const f of [0, PI]) pq(L, q, [l - 0.14, h - 0.08], texReflet(), { r: [0, r + f, 0], M, alpha: true, brut: 0.9 }); }
  const C = tr(M, [o.dx ?? 0, base + 0.1, 0]); if (!o.nue) coupe(L, C, "argent", o.e ?? CUP);
  return C;
}

// ------------------------------------------------------------------ Le bureau du contrat (2001)
function bureau(L: ListeO): void {
  bx(L, [0, -0.15, 0], [16, 0.3, 14], "#7A4A2E", "parquet", undefined, null, undefined, "sol"); mur(L, [-8, -4], [8, -4], 6, { c: "#E8E0D0", k: "platre", plinthe: "#8A5E36", corniche: "#F6F0E4" });
  chaise(L, repere([0, 0, -1.1]), 0.48, "#5A2E1E", "bois", "#8A2A36"); table(L, repere([0, 0, 0.35]), [4.4, 1.32, 1.7], "#8A4E2A"); bx(L, [0, 1.335, 0.3], [2.2, 0.03, 1.2], "#2E4A3A", "cuir", undefined, null, undefined, N);
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) bx(L, [s * (3.3 + i * 0.32), 3, -3.6 + 0.08 * (i % 2)], [0.34, 5.8, 0.24], i % 2 ? "#F2F0EA" : "#D8DCE6", "tissu", undefined, null, undefined, N); }
  bx(L, [0, 3.3, -3.74], [5.4, 3.4, 0.08], "#BFE0F8", "lum", undefined, null, 1.05, N); for (const x of [-2.7, 0, 2.7]) bx(L, [x, 3.3, -3.66], [0.14, 3.5, 0.12], "#F6F0E4", "bois", undefined, null, undefined, N); for (const y of [1.6, 5.0]) bx(L, [0, y, -3.66], [5.5, 0.14, 0.12], "#F6F0E4", "bois", undefined, null, undefined, N);
  for (let i = 0; i < 8; i++) bx(L, [-2.4 + i * 0.7, 1.9 + 0.35 * alea(i * 3), -3.68], [0.6, 0.6 + 0.7 * alea(i * 3), 0.04], i % 2 ? "#E8C89A" : "#D8A878", "sans", undefined, null, undefined, N);
  plante(L, [-4.4, 0, -2.6], 2.6, 0, "#E8E0D0", 4); plante(L, [4.6, 0, -2.7], 2.2, 0, "#E8E0D0", 9);
  balle(L, [1.62, 1.64, 0.5], [0.4, 0.7, 0]); cy(L, [1.62, 1.36, 0.5], [0.5, 0.08, 0.5], "#C8963E", "metal", undefined, null, undefined, N);
  const P = tr(null, [-1.36, 1.72, 0.62], [-0.14, 0.24, 0]); bx(L, [0, 0, -0.04], [1.2, 0.72, 0.06], "#C8963E", "metal", undefined, P, undefined, N); pq(L, [0, 0, 0.0], [1.1, 0.6], texGrand("2001", "", "#26304E", "#FFFFFF", "#C8963E"), { M: P });
  cy(L, [0.9, 1.5, 0.02], [0.16, 0.3, 0.16], "#1E2A4A", "lisse", undefined, null, undefined, N); for (let i = 0; i < 3; i++) tube(L, [0.88 + 0.02 * i, 1.5, 0.02], [0.84 + 0.06 * i, 1.94, -0.02 + 0.04 * i], 0.05, ["#C8963E", "#C8262E", "#E8E4DA"][i], "lisse");
}

// ------------------------------------------------------------------ La salle des trophées : une longue armoire de niches allumées, UNE place vide (en x = 0)
export const NICHE = { y: 1.45, z: -0.35, l: 1.75, h: 2.0 };
function tresor(L: ListeO): void {
  bx(L, [0, -0.15, 3], [30, 0.3, 14], "#3A2A22", "lisse", undefined, null, undefined, "sol"); bx(L, [0, -0.004, 2.6], [26, 0.05, 2.6], "#2E3A6E", "laine", undefined, null, undefined, N); bx(L, [0, 3, -1.45], [30, 6.2, 0.4], "#2A1A14", "bois", undefined, null, undefined, "mur"); bx(L, [0, 6.2, 3], [30, 0.3, 14], "#241A1E", "sans", undefined, null, undefined, "plafond");
  const { y, z, l, h } = NICHE;
  for (let i = -6; i <= 6; i++) {
    const x = i * (l + 0.2); for (const e of [0, 1]) {
      const Y = y + e * (h + 0.22); if (e && Y + h > 6.1) continue; const vide = i === 0 && e === 0;
      bx(L, [x, Y - 0.06, z - 0.1], [l + 0.22, 0.12, 1.5], "#6A3E24", "bois", undefined, null, undefined, vide ? "étagère" : N); bx(L, [x, Y + h / 2, z - 0.78], [l, h, 0.06], vide ? "#8A5A2A" : "#5A2A30", "tissu", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [x + s * (l / 2 + 0.05), Y + h / 2, z - 0.1], [0.11, h + 0.1, 1.5], "#6A3E24", "bois", undefined, null, undefined, N);
      bx(L, [x, Y + h - 0.02, z], [l * 0.8, 0.06, 0.5], "#FFE8B0", "lum", undefined, null, vide ? 2.6 : 1.7, N); bx(L, [x, Y + 0.01, z + 0.62], [l + 0.1, 0.05, 0.06], "#C8963E", "metal", undefined, null, undefined, N);
      if (vide) { cy(L, [x, Y + 0.02, z - 0.1], [0.95, 0.05, 0.95], "#A87838", "tissu", undefined, null, undefined, N); continue; }
      const g = i * 7 + e * 31 + 50, M = tr(null, [x, Y, z - 0.12], [0, 0.3 * (alea(g) - 0.5), 0]); if (alea(g * 3) > 0.72) ballonOr(L, M, 1.05); else coupe(L, M, "or", 1.05 + 0.4 * alea(g * 7));
    }
    bx(L, [x, 0.7, z + 0.02], [l + 0.16, 1.24, 1.3], i % 2 ? "#5A3420" : "#623A24", "bois", undefined, null, undefined, "armoire"); sp(L, [x + 0.6, 0.8, z + 0.7], [0.1, 0.1, 0.1], "#C8963E", "metal");
  }
  pq(L, [0, y - 0.32, z + 0.69], [1.5, 0.32], texPlaque(["LIGUE DES CHAMPIONS"])); for (let i = -5; i <= 5; i++) if (i) pq(L, [i * (l + 0.2), y - 0.3, z + 0.69], [0.8, 0.2], texPlaque([""]));
  for (let i = -2; i <= 2; i++) spot(L, [i * 5, 6.0, 2.6]);
  for (const s of [-1, 1]) { bx(L, [s * 14.6, 3, 3], [0.4, 6.2, 14], "#4A2C3A", "platre", undefined, null, undefined, "mur"); for (let i = 0; i < 3; i++) { bx(L, [s * 14.3, 3.2, 1.8 + i * 3.1], [0.1, 3.0, 1.7], i % 2 ? "#C8963E" : "#7E1C2C", "tissu", undefined, null, undefined, N); bx(L, [s * 14.2, 5.0, 1.8 + i * 3.1], [0.16, 0.12, 0.9], "#FFE8B0", "lum", undefined, null, 1.5, N); } }
  // le fond de la salle, derrière lui : colonnes, tentures, lumières floues
  bx(L, [0, 3, 9.8], [30, 6.2, 0.4], "#3A3460", "platre", undefined, null, undefined, "mur"); for (let i = -4; i <= 4; i++) { bx(L, [i * 3.2, 3, 9.4], [0.6, 6, 0.6], "#F2ECE0", "platre", undefined, null, undefined, N); bx(L, [i * 3.2 + 1.6, 3.4, 9.55], [1.5, 2.6, 0.1], i % 2 ? "#C8963E" : "#E8E4DA", "tissu", undefined, null, undefined, N); sp(L, [i * 3.2 + 1.6, 5.2, 9.2], [0.32, 0.32, 0.32], "#FFD890", "lum", undefined, null, 2.4); }
}

// ------------------------------------------------------------------ L'œil, en très grand (iris au centre, rayon 1 ; on regarde vers −z)
function oeil(L: ListeO): void {
  sp(L, [0, 0, -2.3], [6.2, 4.6, 4.6], "#FFFFFF", "lisse"); pq(L, [0, 0, 0.012], [6.4, 4.7], texBlanc());
  L.p.push({ m: tr(null, [0, 0, 0.05], undefined, [2.7, 2.7, 1]), tex: texIris(), alpha: true, rug: 0.25 }); L.p.push({ m: tr(null, [0, 0, 0.03], undefined, [3.3, 3.3, 1]), tex: texHalo(), alpha: true, opac: 0.4, brut: 0.02 });
  for (const [p, s, r] of [[[0, 2.62, -0.3], [9, 1.9, 1.9], 0], [[-3.6, 1.72, -0.35], [3.4, 1.9, 1.7], 0.42], [[3.6, 1.72, -0.35], [3.4, 1.9, 1.7], -0.42], [[0, -2.7, -0.4], [9, 1.7, 1.6], 0], [[-3.6, -1.9, -0.45], [3.4, 1.7, 1.5], -0.38], [[3.6, -1.9, -0.45], [3.4, 1.7, 1.5], 0.38]] as Array<[V3, V3, number]>) bx(L, p, s, "#E0B088", "peau", [0, 0, r], null, undefined, N);
  bx(L, [0, 1.66, 0.62], [5.4, 0.16, 0.2], "#2A1E22", "mat", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [s * 3.5, 1.16, 0.5], [2.4, 0.16, 0.2], "#2A1E22", "mat", [0, 0, -s * 0.42], null, undefined, N);
  for (let i = 0; i < 17; i++) { const x = -3.4 + i * 0.425, a = x * 0.2; bx(L, [x + Math.sin(a) * 0.2, 1.62 - 0.02 * x * x + 0.18, 0.84], [0.11, 0.56, 0.09], "#1E1614", "mat", [0.9, 0, -a], null, undefined, N); }
  bx(L, [0, 4.1, 0.2], [7.4, 0.95, 1.2], "#2A1E18", "laine", [0, 0, 0.05], null, undefined, N); for (let i = 0; i < 15; i++) bx(L, [-3.4 + i * 0.49, 4.2 + 0.2 * (i % 2), 0.78], [0.4, 1.0, 0.2], i % 3 ? "#2A1E18" : "#3A2A20", "laine", [0, 0, 0.5], null, undefined, N);
  for (let i = 0; i < 60; i++) { const h = i % 2, x = (alea(i * 3) - 0.5) * 9, y = h ? -2.5 - 1.6 * alea(i * 5) : 2.7 + 0.5 * alea(i * 5), e = 0.07 + 0.16 * alea(i * 7) ** 2; sp(L, [x, y, h ? 0.42 : 0.68], [e, e * 1.3, e * 0.7], "#E8F2FF", "lisse"); }
}

// ------------------------------------------------------------------ La table de café, en 2020 (plateau en y = 1.2)
export const CAFE = 1.2;
function cafe(L: ListeO): void {
  bx(L, [0, -0.15, 0], [22, 0.3, 18], "#C8A078", "parquet", undefined, null, undefined, "sol"); mur(L, [-11, -6], [11, -6], 6.4, { c: "#3E6A66", k: "platre", plinthe: "#E8DCC4", corniche: "#E8DCC4", soubassement: { h: 1.5, c: "#8A5A36", k: "bois" } });
  for (const x of [-5.2, 5.2]) { bx(L, [x, 3.5, -5.76], [3.4, 3.2, 0.06], "#CFE8F8", "lum", undefined, null, 1.1, N); for (let i = 0; i < 5; i++) bx(L, [x - 1.3 + i * 0.65, 2.5 + 0.5 * alea(i + x), -5.72], [0.56, 1.1 + 0.8 * alea(i * 3 + x), 0.03], ["#D8A878", "#C88A6A", "#E8C89A"][i % 3], "sans", undefined, null, undefined, N); for (const q of [-1.7, 0, 1.7]) bx(L, [x + q, 3.5, -5.68], [0.12, 3.4, 0.12], "#F2ECE0", "bois", undefined, null, undefined, N); for (const y of [1.85, 5.15]) bx(L, [x, y, -5.68], [3.6, 0.14, 0.14], "#F2ECE0", "bois", undefined, null, undefined, N); }
  bx(L, [0, 2.5, -5.55], [4.4, 0.12, 0.6], "#6A3E24", "bois", undefined, null, undefined, N); bx(L, [0, 4.0, -5.55], [4.4, 0.12, 0.6], "#6A3E24", "bois", undefined, null, undefined, N); for (let i = 0; i < 17; i++) { const e = i > 8 ? 1 : 0; cy(L, [-1.9 + (i % 9) * 0.47, 2.56 + e * 1.5 + 0.24, -5.5], [0.2, 0.48 + 0.3 * alea(i), 0.2], ["#C8462E", "#E8B84A", "#4E8A6A", "#F2ECE0", "#8A3A5A"][i % 5], "lisse", undefined, null, undefined, N); }
  chaise(L, repere([0, 0, 3.06], PI), 0.48, "#8A5230", "bois", "#3E6A66"); cy(L, [0, CAFE - 0.06, 0], [4.2, 0.12, 4.2], "#8A5230", "bois", undefined, null, undefined, N); cy(L, [0, CAFE - 0.16, 0], [4.0, 0.12, 4.0], "#5A3420", "bois", undefined, null, undefined, N); cy(L, [0, 0.55, 0], [0.26, 1.1, 0.26], "#2E2A30", "metal", undefined, null, undefined, N); cy(L, [0, 0.05, 0], [1.6, 0.1, 1.6], "#2E2A30", "metal", undefined, null, undefined, N);
  const T: V3 = [1.28, CAFE, -0.98]; cy(L, [T[0], T[1] + 0.03, T[2]], [0.92, 0.05, 0.92], "#F6F0E4", "lisse", undefined, null, undefined, N); cy(L, [T[0], T[1] + 0.27, T[2]], [0.52, 0.44, 0.52], "#D8463A", "lisse", undefined, null, undefined, N); cy(L, [T[0], T[1] + 0.485, T[2]], [0.44, 0.03, 0.44], "#4A2A18", "lisse", undefined, null, undefined, N); for (const [a, b] of [[[0.26, 0.4], [0.42, 0.36]], [[0.42, 0.36], [0.42, 0.2]], [[0.42, 0.2], [0.26, 0.14]]] as const) tube(L, [T[0] + a[0], T[1] + a[1], T[2]], [T[0] + b[0], T[1] + b[1], T[2]], 0.07, "#D8463A", "lisse"); bx(L, [T[0] - 0.1, T[1] + 0.08, T[2] + 0.36], [0.5, 0.04, 0.08], "#D8DEE8", "metal", [0, 0.3, 0], null, undefined, N);
  for (const [x, z, r] of [[-1.55, -0.62, 0.4], [-1.35, -0.86, 1.2]] as const) { bx(L, [x, CAFE + 0.07, z], [0.34, 0.14, 0.2], "#D89A4A", "sans", [0, r, 0], null, undefined, N); bx(L, [x, CAFE + 0.15, z], [0.26, 0.05, 0.16], "#B8742E", "sans", [0, r, 0], null, undefined, N); }
  for (const [x, z] of [[-6.4, -2.4], [6.6, -2.8]] as const) { cy(L, [x, 1.1, z], [2.2, 0.12, 2.2], "#8A5230", "bois", undefined, null, undefined, N); cy(L, [x, 0.55, z], [0.2, 1.1, 0.2], "#2E2A30", "metal", undefined, null, undefined, N); }
  for (const x of [-3.4, 0.6, 4.2]) { tube(L, [x, 6.4, -3.2], [x, 4.9, -3.2], 0.06, "#2E2A30"); sp(L, [x, 4.6, -3.2], [0.8, 0.62, 0.8], "#FFD890", "lum", undefined, null, 1.6); cy(L, [x, 4.92, -3.2], [0.5, 0.2, 0.5], "#C8963E", "metal", undefined, null, undefined, N); }
  plante(L, [-8.6, 0, -4.4], 3.2, 0, "#C86A3E", 3); plante(L, [8.8, 0, -4.4], 2.8, 0, "#C86A3E", 8);
  // de l'autre côté (derrière le lecteur) : comptoir, étagères, ardoise, guirlande
  mur(L, [11, 8.4], [-11, 8.4], 6.4, { c: "#C8704A", k: "platre", plinthe: "#E8DCC4", corniche: "#E8DCC4" }); bx(L, [2.6, 0.75, 6.6], [7.4, 1.5, 1.0], "#6A3E24", "bois", undefined, null, undefined, "comptoir"); bx(L, [2.6, 1.54, 6.6], [7.7, 0.12, 1.2], "#E8DCC4", "pierre", undefined, null, undefined, N); for (let i = 0; i < 7; i++) bx(L, [-0.6 + i * 1.06, 0.78, 6.08], [0.94, 1.1, 0.05], "#7E4C2E", "bois", undefined, null, undefined, N);
  for (const y of [2.9, 4.1]) { bx(L, [2.6, y, 8.0], [7, 0.1, 0.6], "#6A3E24", "bois", undefined, null, undefined, N); for (let i = 0; i < 14; i++) cy(L, [-0.6 + i * 0.49, y + 0.3, 7.96], [0.24, 0.5 + 0.3 * alea(i * 3 + y), 0.24], ["#3E8A6A", "#E8B84A", "#F2ECE0", "#8A3A5A", "#4E7AA8"][Math.floor(alea(i * 5 + y) * 5)], "lisse", undefined, null, undefined, N); }
  bx(L, [-5.2, 3.2, 8.16], [3.4, 2.4, 0.12], "#C8963E", "bois", undefined, null, undefined, N); bx(L, [-5.2, 3.2, 8.08], [3.1, 2.1, 0.06], "#22302E", "mat", undefined, null, undefined, N); for (let i = 0; i < 5; i++) bx(L, [-5.2 + 0.2 * (i % 2), 3.9 - i * 0.36, 8.03], [2.2 - 0.3 * (i % 3), 0.09, 0.03], "#E8E4DA", "mat", undefined, null, undefined, N);
  for (let i = 0; i < 17; i++) sp(L, [-9 + i * 1.12, 5.5 - 0.35 * Math.sin((i % 4) * 0.785), 7.4], [0.24, 0.24, 0.24], "#FFD890", "lum", undefined, null, 2.2); cy(L, [5.2, 2.1, 6.6], [0.9, 1.0, 0.7], "#C8CCD4", "metal", undefined, null, undefined, N); bx(L, [5.2, 2.7, 6.6], [1.1, 0.2, 0.8], "#C8463A", "lisse", undefined, null, undefined, N);
}
/** Le magazine. `M` = centre du dos, à plat (y = haut), le bas de la page vers +z. `k` 0 = fermé (couverture dessus), 1 = ouvert sur la page « ? ». `plat` = épaisseur. */
export function magazine(L: ListeO, M: M4, k: number, couv: Parameters<typeof pq>[3], e = 1): void {
  const l = 1.5 * e, h = 2.0 * e, a = PI * k;
  // bloc de droite (pages restantes)
  bx(L, [l / 2, 0.03 * e, 0], [l, 0.05 * e, h], "#F4F0E4", "papier", undefined, M, undefined, N); pq(L, [l / 2, 0.06 * e, 0], [l * 0.99, h * 0.99], texPage(1, true), { r: [-PI / 2, 0, 0], M });
  // la couverture, puis des pages qui la suivent : charnière sur l'axe z
  for (let i = 0; i < 4; i++) {
    const ai = PI * Math.min(1, Math.max(0, k * 1.5 - i * 0.16)) - 0.012 * i, G = tr(M, [0, 0.066 * e + 0.004 * (4 - i), 0], [0, 0, ai], undefined);
    if (i && k < 0.02) continue; const ep = i ? 0.005 : 0.028; if (!i) bx(L, [l / 2, 0.024, 0], [l, 0.05, h], "#16305E", "papier", undefined, G, undefined, N);
    if (!i) pq(L, [l / 2, 0.052, 0], [l, h], couv, { r: [-PI / 2, 0, 0], M: G }); else pq(L, [l / 2, ep, 0], [l * 0.98, h * 0.98], texPage(i + 1), { r: [-PI / 2, 0, 0], M: G });
    pq(L, [l / 2, i ? -ep : -0.004, 0], [l * 0.98, h * 0.98], texPage(i + 6), { r: [PI / 2, 0, 0], M: G });
  }
  void a;
}

// ------------------------------------------------------------------ La statue d'or, sur son socle de marbre (dessus en y = SOCLE)
export const SOCLE = 1.5;
function statue(L: ListeO): void {
  cy(L, [0, -0.15, 0], [44, 0.3, 44], "#1E1830", "lisse", undefined, null, undefined, "sol"); for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; bx(L, [Math.sin(a) * 6.4, -0.012, Math.cos(a) * 6.4], [1.72, 0.05, 0.14], "#C8963E", "metal", [0, a, 0], null, undefined, N); }
  bx(L, [0, 0.3, 0], [5.6, 0.6, 4.4], "#E8E4DE", "pierre", undefined, null, undefined, "socle"); bx(L, [0, 0.98, 0], [4.8, 0.8, 3.6], "#F4F0EA", "pierre", undefined, null, undefined, "socle"); bx(L, [0, SOCLE - 0.08, 0], [5.1, 0.16, 3.9], "#C8963E", "metal", undefined, null, undefined, "socle"); bx(L, [0, 0.62, 0], [5.0, 0.08, 3.8], "#C8963E", "metal", undefined, null, undefined, N);
  for (const [r, s] of [[0, 1.82], [PI, -1.82]] as const) pq(L, [0, 0.98, s], [3.6, 0.56], texPlaque(["LE PLUS BEAU BUT"]), { r: [0, r, 0] });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI + 0.3, x = Math.sin(a) * 13, z = Math.cos(a) * 13; cy(L, [x, 4.4, z], [1.5, 8.8, 1.5], i % 2 ? "#4A447E" : "#544C8A", "pierre", undefined, null, undefined, N); cy(L, [x, 0.3, z], [2.0, 0.6, 2.0], "#C8963E", "metal", undefined, null, undefined, N); cy(L, [x, 8.7, z], [2.0, 0.6, 2.0], "#C8963E", "metal", undefined, null, undefined, N); cy(L, [x, 0.66, z], [1.7, 0.08, 1.7], "#FFD890", "lum", undefined, null, 1.6, N); const b = a + PI / 10; bx(L, [Math.sin(b) * 15.4, 4.4, Math.cos(b) * 15.4], [8.6, 9, 0.4], "#26204A", "platre", [0, b, 0], null, undefined, N); bx(L, [Math.sin(b) * 15.0, 4.0, Math.cos(b) * 15.0], [3.4, 6, 0.2], i % 2 ? "#7E1C2C" : "#6A1826", "tissu", [0, b, 0], null, undefined, N); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; cy(L, [Math.sin(a) * 5, 0.5, Math.cos(a) * 5], [0.14, 1.0, 0.14], "#C8963E", "metal", undefined, null, undefined, N); sp(L, [Math.sin(a) * 5, 1.06, Math.cos(a) * 5], [0.24, 0.24, 0.24], "#E8B84A", "metal"); const b = a + PI / 16; bx(L, [Math.sin(b) * 4.9, 0.78, Math.cos(b) * 4.9], [1.92, 0.1, 0.1], "#8A2030", "tissu", [0, b, 0], null, undefined, N); }
}

/** La volée figée en or : le même corps qu'au contact, recouvert de métal. `S_APP` = pied d'appui, `S_CAP` = orientation. */
export const S_APP: V3 = [-0.42, SOCLE, 0.1], S_CAP = -0.35;
export const CORPS_OR = corpsVolee(0, { app: S_APP, cap: S_CAP, cible: contact(corpsVolee(0, { app: S_APP, cap: S_CAP })).b }), BALLE_OR = contact(CORPS_OR);
function statueOr(L: ListeO): void {
  const G = liste(), a = acteur("statue", CORPS_OR.p, CORPS_OR.ry, ECH.adulte, CORPS_OR.pose, ZZ.madrid, F("plisse", "colere", "force")); a.sq = CORPS_OR.sq; personnage(G, a, 0); maillot(G, a.sq, EQ.madrid);
  const or = (c: string): string => { const n = parseInt(c.slice(1), 16), v = (0.3 * ((n >> 16) & 255) + 0.6 * ((n >> 8) & 255) + 0.1 * (n & 255)) / 255; return v > 0.8 ? "#F0C452" : v > 0.5 ? "#E8B63E" : v > 0.25 ? "#D29C2C" : "#B07E1E"; };
  for (const q of ["b", "c", "s"] as const) for (const x of G[q]) L[q].push({ ...x, c: or(x.c), k: "metal", lum: undefined, nom: N });
  const H = a.sq.tete; bx(L, [0, 0.4, 0], [0.79, 0.79, 0.79], "#E8B63E", "metal", undefined, H, undefined, N); for (const s of [-1, 1]) { sp(L, [s * 0.17, 0.43, 0.385], [0.17, 0.17, 0.08], "#F6D878", "metal", undefined, H); sp(L, [s * 0.17, 0.42, 0.42], [0.07, 0.08, 0.04], "#7A5410", "metal", undefined, H); bx(L, [s * 0.18, 0.57, 0.41], [0.24, 0.06, 0.06], "#A87418", "metal", [0, 0, s * 0.28], H, undefined, N); } bx(L, [0, 0.17, 0.4], [0.24, 0.06, 0.04], "#8A6010", "metal", undefined, H, undefined, N); bx(L, [0, 0.31, 0.42], [0.1, 0.14, 0.08], "#E0AC34", "metal", undefined, H, undefined, N);
  pq(L, [0, 0.58, -0.285], [0.62, 0.62], texAn("5", "#8A6010", "rgba(255,230,150,0.6)"), { r: [0, PI, 0], M: a.sq.torse, alpha: true });
  balle(L, BALLE_OR.b, [0.9, 0.4, 0.3], { c: "#F0C452", c2: "#A87418", metal: true });
}

// ------------------------------------------------------------------ La scène de 2003 (plancher en y = 0.8)
export const SCENE = 0.8;
function scene(L: ListeO): void {
  cy(L, [0, SCENE / 2, -3], [16, SCENE, 16], "#1E3A5E", "lisse", undefined, null, undefined, "scène"); for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI; sp(L, [Math.sin(a) * 8.02, SCENE - 0.1, -3 + Math.cos(a) * 8.02], [0.2, 0.2, 0.2], "#FFE0A0", "lum", undefined, null, 1.8); } cy(L, [0, SCENE - 0.01, -3], [9, 0.05, 9], "#2A4E7A", "lisse", undefined, null, undefined, N); cy(L, [0, SCENE - 0.005, -3], [5.4, 0.05, 5.4], "#C8963E", "metal", undefined, null, undefined, N); cy(L, [0, SCENE + 0.0, -3], [5.0, 0.05, 5.0], "#22446E", "lisse", undefined, null, undefined, N);
  bx(L, [0, -0.15, 6], [50, 0.3, 30], "#141A30", "sans", undefined, null, undefined, "sol"); bx(L, [0, 6, -11.4], [40, 14, 0.4], "#122244", "sans", undefined, null, undefined, "mur");
  // arches dorées en éventail, écran
  for (const [r, z, c] of [[8.6, -10.6, "#1E4A7A"], [7.4, -10.2, "#C8963E"], [7.0, -9.9, "#1A3A66"]] as const) for (let i = 0; i < 18; i++) { const a = ((i + 0.5) / 18) * PI; bx(L, [Math.cos(a) * r, SCENE + Math.sin(a) * r * 0.98, z], [0.62, r * 0.19, 0.5], c, c === "#C8963E" ? "metal" : "sans", [0, 0, a], null, undefined, N); }
  bx(L, [0, 5.55, -9.6], [8.1, 3.3, 0.3], "#0E1830", "lisse", undefined, null, undefined, N); pq(L, [0, 5.55, -9.43], [7.8, 2.98], texGrand("2003", "MEILLEUR JOUEUR DU MONDE", "#10264E"), { brut: 1.1 });
  for (let i = 0; i < 60; i++) sp(L, [(alea(i * 3) - 0.5) * 30, 2 + 10 * alea(i * 5), -11.1], [0.12, 0.12, 0.06], "#BFE0FF", "lum", undefined, null, 0.8 + 1.6 * alea(i * 7));
  for (const s of [-1, 1]) { cy(L, [s * 5.6, SCENE + 0.7, -6.4], [1.1, 1.4, 1.1], "#E8E0D0", "pierre", undefined, null, undefined, "colonne"); for (let i = 0; i < 14; i++) sp(L, [s * 5.6 + 0.5 * Math.sin(i * 2.4), SCENE + 1.6 + 0.14 * (i % 4), -6.4 + 0.5 * Math.cos(i * 2.4)], [0.46, 0.46, 0.46], ["#F6F4EE", "#E8506A", "#4E9A5A", "#F2C23A"][i % 4], "sans"); }
  for (let i = 0; i < 6; i++) { const x = -10 + i * 4; bx(L, [x, 11.4, -4], [0.6, 0.8, 0.6], "#22242C", "metal", [0.4, 0, 0], null, undefined, N); cy(L, [x, 11.0, -3.8], [0.44, 0.1, 0.44], "#FFF4D8", "lum", [0.4, 0, 0], null, 2.6, N); }
}

// ------------------------------------------------------------------ Chez lui : le meuble bas, un mur chaud, une fenêtre du soir (dessus en y = MEUBLE)
export const MEUBLE = 1.12;
function etagereDecor(L: ListeO): void {
  bx(L, [0, -0.15, 0], [20, 0.3, 16], "#A8703E", "parquet", undefined, null, undefined, "sol"); mur(L, [-10, -2.6], [10, -2.6], 6.2, { c: "#D8A878", k: "platre", plinthe: "#F2E8D8", corniche: "#F2E8D8" }); bx(L, [0, 0.0, 2.2], [9, 0.05, 4], "#8A3A3A", "laine", undefined, null, undefined, N);
  bx(L, [0, MEUBLE - 0.06, 0], [6.4, 0.12, 1.5], "#7A4626", "bois", undefined, null, undefined, "meuble"); bx(L, [0, (MEUBLE - 0.1) / 2, -0.04], [6.2, MEUBLE - 0.14, 1.36], "#8A5230", "bois", undefined, null, undefined, "meuble"); for (let i = 0; i < 4; i++) { bx(L, [-2.3 + i * 1.53, 0.78, 0.66], [1.4, 1.02, 0.06], "#9A6238", "bois", undefined, null, undefined, N); sp(L, [-2.3 + i * 1.53 + (i % 2 ? -0.55 : 0.55), 0.8, 0.72], [0.1, 0.1, 0.1], "#C8963E", "metal"); }
  bx(L, [-4.3, 3.7, -2.36], [2.6, 3.0, 0.06], "#F0A060", "lum", undefined, null, 0.95, N); for (const q of [-1.3, 0, 1.3]) bx(L, [-4.3 + q, 3.7, -2.3], [0.12, 3.2, 0.12], "#F2E8D8", "bois", undefined, null, undefined, N); for (const y of [2.2, 3.7, 5.2]) bx(L, [-4.3, y, -2.3], [2.8, 0.12, 0.12], "#F2E8D8", "bois", undefined, null, undefined, N); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [-4.3 + s * (1.6 + i * 0.2), 3.6, -2.2 + 0.06 * (i % 2)], [0.22, 3.8, 0.16], i % 2 ? "#E8DCC4" : "#D8C8A8", "tissu", undefined, null, undefined, N);
  // un cadre d'enfance : le petit au maillot jaune et son ballon (dessin simple)
  bx(L, [1.0, 4.0, -2.34], [1.9, 1.5, 0.1], "#5A3420", "bois", undefined, null, undefined, N); bx(L, [1.0, 4.0, -2.27], [1.66, 1.26, 0.04], "#BFE0F0", "mat", undefined, null, undefined, N); bx(L, [1.0, 3.55, -2.24], [1.66, 0.36, 0.03], "#C8B89A", "mat", undefined, null, undefined, N); bx(L, [0.86, 3.86, -2.22], [0.26, 0.34, 0.03], "#E8B83A", "mat", undefined, null, undefined, N); bx(L, [0.86, 4.14, -2.22], [0.22, 0.22, 0.03], "#E0B088", "mat", undefined, null, undefined, N); bx(L, [0.86, 4.25, -2.21], [0.24, 0.08, 0.03], "#2A1E18", "mat", undefined, null, undefined, N); bx(L, [0.86, 3.64, -2.22], [0.22, 0.14, 0.03], "#2E5AA8", "mat", undefined, null, undefined, N); cy(L, [1.32, 3.62, -2.22], [0.18, 0.03, 0.18], "#F6F4EE", "mat", [PI / 2, 0, 0], null, undefined, N);
  plante(L, [4.4, 0, -1.3], 3.0, 0, "#E8DCC4", 5); cy(L, [2.72, MEUBLE + 0.42, -0.3], [0.3, 0.84, 0.3], "#3E6A8A", "lisse", undefined, null, undefined, N); for (let i = 0; i < 6; i++) sp(L, [2.72 + 0.2 * Math.sin(i * 2.2), MEUBLE + 1.0 + 0.12 * (i % 3), -0.3 + 0.2 * Math.cos(i * 2.2)], [0.26, 0.26, 0.26], i % 2 ? "#F6F4EE" : "#E8B84A", "sans");
}

const FIXES = memoLieu((ou) => {
  const L = liste();
  if (ou === "vitrine") galerie(L); else if (ou === "bureau") bureau(L); else if (ou === "tresor") tresor(L); else if (ou === "oeil") oeil(L); else if (ou === "cafe") cafe(L); else if (ou === "statue") { statue(L); statueOr(L); } else if (ou === "scene") scene(L); else if (ou === "etagere") etagereDecor(L);
  else { const j = ou === "madrid"; pelouseG(L, j ? { a: "#5EB04E", b: "#52A244" } : {}); butG(L, 0, -1); cuvetteG(L, j ? "jour" : "nuit"); if (!j) flaques(L, [[2.6, 24.6, 1.5], [-1.9, 24.4, 1.1], [18.6, 20.6, 1.6], [21.4, 25.0, 1.3], [-3.6, 29.4, 1.2], [5.6, 27.6, 1.0], [-6, -3.2, 1.6], [3.1, -5.2, 1.4], [0.6, 3.1, 1.3]]); if (ou === "ville") ville(L); }
  return tronconne(L);
});
export const fixe = (ou: string): ListeO => FIXES(ou);
void texHaloChaud; void nuance;
