/** Humour-wifi — les dix-sept chiens de mamie, dans leurs cadres, chacun dans une pose absurde ; et le chat. PUR. */
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { PI, alea, pt, tr, type V3 } from "./histoire";
import type { M4 } from "../fleurs/poses";
import { CREME, OR } from "./styles";
import { texSigne } from "./toile";

const N = false as const;
const B = (L: ListeO, p: V3, s: V3, c: string, M: M4, r?: V3, k: Fam = "tissu", lum?: number) => bx(L, p, s, c, k, r, M, lum, N);
export type Chien = { c: string; c2: string; o: "tombe" | "pointe"; yeux?: "normal" | "ferme" | "grand" | "las"; langue?: boolean; tete?: V3; long?: number; queue?: number };
/** La tête seule (repère : centre du cou). */
export function teteChien(L: ListeO, M0: M4, s: Chien): void {
  const M = tr(M0, [0, 0, 0], s.tete ?? [0, 0, 0]), y = s.yeux ?? "normal"; B(L, [0, 0.3, 0], [0.66, 0.58, 0.54], s.c, M, undefined, "laine"); B(L, [0, 0.18, 0.33], [0.38, 0.3, 0.3], s.c2, M, undefined, "laine"); B(L, [0, 0.3, 0.485], [0.19, 0.14, 0.09], "#1E1418", M, undefined, "lisse"); B(L, [0, 0.47, 0.275], [0.13, 0.22, 0.03], s.c2, M, undefined, "laine");
  for (const q of [-1, 1]) {
    if (s.o === "tombe") B(L, [q * 0.39, 0.24, -0.02], [0.13, 0.54, 0.3], s.c2 === s.c ? "#5A3A2A" : s.c2, M, [0, 0, q * 0.14], "laine"); else B(L, [q * 0.23, 0.68, -0.04], [0.2, 0.34, 0.14], s.c, M, [0, 0, q * -0.16], "laine");
    if (y === "ferme") B(L, [q * 0.18, 0.37, 0.28], [0.15, 0.035, 0.03], "#1E1418", M, [0, 0, q * -0.15], "mat"); else { const e = y === "grand" ? 0.2 : 0.15; sp(L, [q * 0.18, 0.38, 0.27], [e, e, 0.07], "#FFFFFF", "lisse", undefined, M); sp(L, [q * 0.17, 0.375, 0.305], [e * 0.58, e * 0.62, 0.05], "#1E1418", "lisse", undefined, M); if (y === "las") B(L, [q * 0.18, 0.435, 0.29], [0.19, 0.08, 0.06], s.c, M, undefined, "laine"); }
  }
  if (s.langue) B(L, [0.05, 0.0, 0.42], [0.15, 0.2, 0.05], "#F0708A", M, [0.2, 0, 0], "lisse");
}
/** Chien assis, face à nous. */
export function chienAssis(L: ListeO, M: M4, s: Chien): void {
  B(L, [0, 0.46, -0.03], [0.56, 0.8, 0.44], s.c, M, [-0.1, 0, 0], "laine"); B(L, [0, 0.5, 0.2], [0.34, 0.5, 0.06], s.c2, M, [-0.1, 0, 0], "laine"); for (const q of [-1, 1]) { B(L, [q * 0.17, 0.26, 0.24], [0.17, 0.52, 0.18], s.c, M, undefined, "laine"); B(L, [q * 0.17, 0.05, 0.3], [0.2, 0.1, 0.26], s.c2, M, undefined, "laine"); B(L, [q * 0.36, 0.17, 0.02], [0.26, 0.34, 0.42], s.c, M, undefined, "laine"); }
  B(L, [0.42, 0.24, -0.2], [0.13, 0.42, 0.13], s.c, M, [0, 0, -0.5 - (s.queue ?? 0)], "laine"); B(L, [0, 0.84, 0.03], [0.5, 0.12, 0.42], "#D8372E", M, undefined, "cuir"); teteChien(L, tr(M, [0, 0.86, 0.06]), s);
}
/** Chien debout, de profil (tête vers +x local). */
export function chienProfil(L: ListeO, M: M4, s: Chien): void {
  const l = s.long ?? 0.9; B(L, [0, 0.58, 0], [l, 0.42, 0.4], s.c, M, undefined, "laine"); for (const x of [-l / 2 + 0.11, l / 2 - 0.11]) for (const z of [-0.12, 0.12]) B(L, [x, 0.2, z], [0.15, 0.4, 0.15], s.c, M, undefined, "laine"); B(L, [-l / 2 - 0.12, 0.8, 0], [0.12, 0.42, 0.12], s.c, M, [0, 0, 0.5 + (s.queue ?? 0)], "laine"); teteChien(L, tr(M, [l / 2 + 0.05, 0.62, 0.05], [0, 0.75, 0]), s);
}
export const ROBES: Chien[] = [
  { c: "#C8843E", c2: "#F4E4C4", o: "tombe" }, { c: "#F4ECDC", c2: "#D8B088", o: "tombe" }, { c: "#5A4A44", c2: "#D8A878", o: "pointe" }, { c: "#E8B45A", c2: "#FFF0D0", o: "tombe" }, { c: "#8E949E", c2: "#E8ECF0", o: "pointe" }, { c: "#7A4A2A", c2: "#C89464", o: "tombe" }, { c: "#FFFFFF", c2: "#3A3238", o: "tombe" }, { c: "#D8642E", c2: "#FFE8D0", o: "pointe" },
];
const FONDS = ["#2F8FC4", "#F2A83A", "#E8607A", "#3FA873", "#8A6AC8", "#F0D060", "#4AB0B8", "#D8583E"], BOIS = ["#7A4424", "#D8A83A", "#3E2A5A", "#A83A2E", "#2E6A58"];
/** Les seize fantaisies (repère : bas du cadre, centre ; hauteur utile 1,9). */
function pose(L: ListeO, M: M4, i: number, T: number, tete?: V3): void {
  const r = ROBES[(i * 3 + 1) % 8], s: Chien = { ...r, tete, queue: 0.25 * Math.sin(T * 9 + i) }, h = (w: number) => Math.sin(T * w + i);
  switch (i % 16) {
    case 0: chienAssis(L, M, { ...s, yeux: "las" }); sp(L, [0, 1.62, 0.04], [0.86, 0.46, 0.76], "#FF9AC0", "lisse", undefined, M); for (let k = 0; k < 7; k++) sp(L, [-0.5 + k * 0.17, 0.2 + 0.1 * alea(k), 0.36], [0.24, 0.24, 0.24], "#F4FBFF", "lisse", undefined, M); return; // bonnet de douche
    case 1: { const R = tr(M, [0, 1.75, 0], [0, 0, PI]); chienAssis(L, R, { ...s, yeux: "grand", langue: true }); return; } // la tête en bas
    case 2: chienAssis(L, M, s); { const K = tr(M, [0, 0.86, 0.06], tete); for (const q of [-1, 1]) B(L, [q * 0.19, 0.38, 0.32], [0.3, 0.22, 0.07], "#14141E", K, undefined, "lisse"); B(L, [0, 0.42, 0.32], [0.14, 0.05, 0.06], "#14141E", K, undefined, "lisse"); } return; // lunettes noires
    case 3: { const R = tr(M, [0, 0.22 + 0.05 * Math.abs(h(4)), 0], [0, 0, -0.18]); chienProfil(L, R, { ...s, yeux: "grand", langue: true }); B(L, [0, -0.05, 0], [1.3, 0.08, 0.36], "#E8443A", R, undefined, "bois"); for (const x of [-0.42, 0.42]) cy(L, [x, -0.15, 0.1], [0.18, 0.1, 0.18], "#FFFFFF", "lisse", [PI / 2, 0, 0], R, undefined, N); return; } // planche à roulettes
    case 4: chienAssis(L, M, s); B(L, [0, 1.56, 0.04], [0.6, 0.26, 0.52], "#FFFFFF", M); sp(L, [0, 1.76, 0.04], [0.82, 0.4, 0.7], "#FFFFFF", "tissu", undefined, M); return; // toque
    case 5: cy(L, [0, 0.42, 0.05], [1.1, 0.84, 0.66], "#F4F8FF", "lisse", undefined, M, undefined, N); cy(L, [0, 0.72, 0.05], [1.14, 0.1, 0.7], "#3A7AD0", "lisse", undefined, M, undefined, N); B(L, [0.66, 0.44, 0.05], [0.2, 0.42, 0.12], "#F4F8FF", M, undefined, "lisse"); teteChien(L, tr(M, [0, 0.84, 0.05]), { ...s, yeux: "ferme" }); return; // dans une tasse
    case 6: chienAssis(L, M, { ...s, yeux: "las" }); B(L, [0, 1.52, 0.04], [0.56, 0.12, 0.48], OR, M, undefined, "metal"); for (let k = 0; k < 4; k++) B(L, [-0.21 + k * 0.14, 1.66, 0.24], [0.1, 0.2, 0.05], OR, M, undefined, "metal"); return; // couronne
    case 7: B(L, [0, 0.55, 0], [0.7, 0.86, 0.5], s.c, M, undefined, "laine"); sp(L, [0, 0.98 + 0.03 * h(6), 0.3], [0.26, 0.3, 0.2], s.c2, "laine", undefined, M); for (const q of [-1, 1]) { B(L, [q * 0.26, 0.2, 0.2], [0.3, 0.38, 0.4], s.c, M, undefined, "laine"); B(L, [q * 0.24, 1.32, -0.12], [0.2, 0.44, 0.16], s.c2, M, [0, 0, q * -0.5], "laine"); } return; // de dos
    case 8: chienAssis(L, M, { ...s, yeux: "grand" }); { const K = tr(M, [0, 0.86, 0.06], tete); B(L, [0, 0.39, 0.3], [0.62, 0.3, 0.08], "#FF8A2A", K, undefined, "lisse"); B(L, [0, 0.39, 0.33], [0.5, 0.2, 0.06], "#A8E0F8", K, undefined, "lisse"); tube(L, pt(K, [0.42, 0.1, 0.3]), pt(K, [0.42, 0.95, 0.1]), 0.09, "#FF8A2A", "lisse"); } return; // masque et tuba
    case 9: { const R = tr(M, [0.05, 0.36, 0], [0, 0, PI / 2]); chienAssis(L, R, { ...s, yeux: "ferme" }); for (let k = 0; k < 3; k++) B(L, [-0.35 + k * 0.26, 1.15 + k * 0.22, 0.2], [0.16 + 0.05 * k, 0.05, 0.03], "#FFFFFF", M, undefined, "mat"); return; } // il dort
    case 10: chienAssis(L, M, { ...s, langue: true }); for (let k = 0; k < 7; k++) B(L, [(-0.42 + k * 0.14) * (1 + 0.2 * h(5)), 0.46, 0.46], [0.09, 0.46, 0.24], k % 2 ? "#D8242A" : "#FFF4DE", M, undefined, "papier"); for (const q of [-1, 1]) B(L, [q * 0.56 * (1 + 0.2 * h(5)), 0.46, 0.46], [0.13, 0.52, 0.28], "#6A1E2A", M, undefined, "lisse"); return; // accordéon
    case 11: { const R = tr(M, [0, 0, 0]); chienAssis(L, R, { ...s, c: "#FFC92E", yeux: "las" }); for (const y of [0.3, 0.56]) B(L, [0, y, -0.03], [0.6, 0.13, 0.5], "#22202A", R); for (const q of [-1, 1]) { B(L, [q * 0.56, 0.86, -0.16], [0.5, 0.3, 0.04], "#EAF6FF", R, [0, 0, q * (0.4 + 0.15 * h(14))], "lisse"); tube(L, pt(R, [q * 0.12, 1.4, 0.1]), pt(R, [q * 0.24, 1.76, 0.1]), 0.04, "#22202A"); sp(L, [q * 0.24, 1.78, 0.1], [0.12, 0.12, 0.12], "#22202A", "lisse", undefined, R); } return; } // abeille
    case 12: chienAssis(L, M, { ...s, yeux: "grand" }); for (let k = 0; k < 9; k++) tube(L, pt(M, [-0.3 + 0.075 * k, 1.5, 0.28]), pt(M, [-0.36 + 0.09 * k, 1.05 + 0.2 * alea(k), 0.4]), 0.06, "#FFE08A", "lisse"); B(L, [0, 1.5, 0.04], [0.68, 0.14, 0.56], "#FFE08A", M, undefined, "laine"); sp(L, [0.1, 1.62, 0.1], [0.24, 0.22, 0.24], "#B8442A", "laine", undefined, M); return; // nouilles
    case 13: chienAssis(L, M, s); B(L, [0, 1.6, 0.04], [1.5, 0.1, 0.5], "#F2C84A", M, [0, 0, 0.05], "bois"); cy(L, [0, 1.76, 0.04], [0.6, 0.34, 0.5], "#F2C84A", "bois", undefined, M, undefined, N); cy(L, [0, 1.67, 0.04], [0.62, 0.1, 0.52], "#E8443A", "tissu", undefined, M, undefined, N); return; // canotier
    case 14: chienProfil(L, tr(M, [-0.3, 0.05, 0]), { ...s, long: 1.5, yeux: "las" }); return; // trop long
    default: { const R = tr(M, [0, 0.75 + 0.04 * h(3), 0], [0, 0, 0.35]); chienProfil(L, R, { ...s, langue: true, yeux: "grand" }); for (const q of [-1, 1]) B(L, [q * 0.2, 0.75, -0.24], [0.7, 0.05, 0.4], "#E8443A", R, [0, 0, 0.3], "tissu"); } // il vole
  }
}
/** Un cadre et son chien. `M` = centre du bas du cadre, face vers +z. */
export function cadreChien(L: ListeO, M: M4, i: number, T: number, o: { tete?: V3; k?: number } = {}): void {
  const l = 1.62, h = 2.0, b = BOIS[i % 5]; B(L, [0, h / 2, 0.02], [l, h, 0.06], FONDS[(i * 5) % 8], M, undefined, "papier");
  for (const x of [-1, 1]) B(L, [x * (l / 2 + 0.04), h / 2, 0.1], [0.16, h + 0.24, 0.2], b, M, undefined, "bois"); for (const y of [0, h]) B(L, [0, y + (y ? 0.04 : -0.04), 0.1], [l + 0.08, 0.16, 0.2], b, M, undefined, "bois");
  if (i % 16 !== 15) B(L, [0, 0.09, 0.1], [l - 0.1, 0.1, 0.1], "#F4E4C4", M, undefined, "mat"); pose(L, tr(M, [0, 0.12, 0.17], undefined, [0.92, 0.92, 0.42]), i, T, o.tete);
}
/** MÉDOR DEUX : grand cadre doré, nœud papillon, médaille « 2 », très digne. `k` 0..1 : il lève le menton. */
export function medorDeux(L: ListeO, M: M4, k: number, T: number, n: "2" | "1" = "2"): void {
  const l = 2.3, h = 2.7; B(L, [0, h / 2, 0.02], [l, h, 0.06], n === "2" ? "#5A1E32" : "#B89A6A", M, undefined, "papier"); for (const x of [-1, 1]) { B(L, [x * (l / 2 + 0.08), h / 2, 0.12], [0.26, h + 0.4, 0.26], OR, M, undefined, "metal"); for (const y of [-0.02, h + 0.02]) sp(L, [x * (l / 2 + 0.08), y, 0.2], [0.42, 0.42, 0.3], OR, "metal", undefined, M); } for (const y of [-0.06, h + 0.06]) B(L, [0, y, 0.12], [l + 0.1, 0.26, 0.26], OR, M, undefined, "metal");
  const D = tr(M, [0, 0.16, 0.3], undefined, [1.36, 1.36, 0.8]), q: Chien = n === "2" ? { c: "#C8843E", c2: "#F8ECD4", o: "tombe", yeux: "las", tete: [-0.22 * k, 0, 0.03 * Math.sin(T * 1.3)] } : { c: "#D8C8A8", c2: "#F8F0E0", o: "tombe", yeux: "ferme", langue: true, tete: [0, 0, 0.12] }; chienAssis(L, D, q);
  for (const s of [-1, 1]) B(L, [s * 0.16, 0.8, 0.3], [0.24, 0.2, 0.08], "#D8242A", D, [0, 0, s * 0.3]); B(L, [0, 0.8, 0.32], [0.1, 0.12, 0.09], "#8E141E", D); cy(L, [0, 0.52, 0.27], [0.36, 0.05, 0.36], OR, "metal", [PI / 2, 0, 0], D, undefined, N); pq(L, [0, 0.52, 0.31], [0.26, 0.26], texSigne([n], "#F0C24A", "#3A1E14", 1, "#F0C24A"), { M: D });
}
/** Le chat : `k` 0 = assis tranquille, 1 = surfeur affolé, pattes écartées, poil dressé. */
export function chat(L: ListeO, M: M4, k: number, T: number, o: { c?: string; tete?: V3 } = {}): void {
  const c = o.c ?? "#F08A3A", c2 = "#FFF0DC", u = 0.5 + 0.1 * k; B(L, [0, 0.34 - 0.06 * k, -0.02], [0.42, 0.38 + 0.12 * (1 - k), 0.62], c, M, [-0.35 * (1 - k), 0, 0], "laine"); for (let i = 0; i < 3; i++) B(L, [0, 0.36 + 0.02 * (1 - k), -0.2 + i * 0.18], [0.44, 0.34 + 0.12 * (1 - k), 0.06], "#C8601E", M, [-0.35 * (1 - k), 0, 0], "laine");
  for (const s of [-1, 1]) for (const z of [-1, 1]) tube(L, pt(M, [s * 0.13, 0.26, z * 0.2]), pt(M, [s * (0.15 + 0.3 * k), 0.05, z * (0.2 + 0.3 * k)]), 0.14, c, "laine"); const Q = tr(M, [0, 0.4, -0.3], [-0.9 + 0.5 * k, 0, 0.3 * Math.sin(T * (3 + 15 * k))]); for (let i = 0; i < 4; i++) sp(L, [0, 0.12 + i * 0.16, 0], [0.13 + 0.2 * k, 0.24, 0.13 + 0.2 * k], i % 2 ? "#C8601E" : c, "laine", undefined, Q);
  const H = tr(M, [0, u, 0.3], o.tete ?? [0, 0, 0]); B(L, [0, 0.16, 0], [0.52, 0.42, 0.4], c, H, undefined, "laine"); B(L, [0, 0.07, 0.2], [0.26, 0.17, 0.08], c2, H, undefined, "laine"); sp(L, [0, 0.13, 0.25], [0.08, 0.06, 0.05], "#E8607A", "lisse", undefined, H); for (const s of [-1, 1]) { B(L, [s * 0.18, 0.43, 0], [0.16, 0.22, 0.09], c, H, [0, 0, s * -0.2], "laine"); const e = 0.13 + 0.06 * k; sp(L, [s * 0.13, 0.22, 0.2], [e, e, 0.05], k > 0.3 ? "#FFFFFF" : "#BFE86A", "lisse", undefined, H); sp(L, [s * 0.13, 0.22, 0.225], [0.055, 0.1 - 0.04 * k, 0.03], "#14101A", "lisse", undefined, H); for (const q of [-1, 1]) tube(L, pt(H, [s * 0.12, 0.08 + 0.02 * q, 0.23]), pt(H, [s * 0.4, 0.09 + 0.05 * q, 0.2]), 0.015, "#FFFFFF"); } if (k > 0.5) B(L, [0, 0.03, 0.24], [0.13, 0.12, 0.05], "#7A1E2A", H, undefined, "mat");
}
void CREME;
