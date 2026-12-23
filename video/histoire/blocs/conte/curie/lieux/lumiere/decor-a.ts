/** Lieu « lumiere », décors 1 : la vitrine au gramme de radium (rue de Paris, un soir), le paquebot devant New York, le pont. PUR. */
import { lampadaire, banc, maison, mur, repere, sol } from "../../../atelier/decors";
import { PI, alea, bx, cy, liste, mel, nuance, pq, sp, tr, tube, type Fam, type ListeO, type V3 } from "./outils";
import { texPrix } from "./toile";

type Bx = (p: V3, s: V3, c: string, k?: Fam, r?: V3, nom?: string | false, lum?: number) => void;
const poser = (L: ListeO): Bx => (p, s, c, k = "mat", r, nom = false, lum) => bx(L, p, s, c, k, r, null, lum, nom);

// ================================================================== La vitrine. Façade z = 0, trottoir z 0 → 3,4 (y = 0), rue au-delà ; intérieur z < 0
/** Milieu du tube sous la cloche ; étiquette de prix. */
export const TUBE_V: V3 = [-0.62, 1.44, -0.72], PRIX_V: V3 = [0.66, 1.32, -0.62];
export function vitrine(): ListeO {
  const L = liste(), B = poser(L);
  sol(L, 0, 1.7, 46, 3.4, "#9A938A", "pierre"); sol(L, 0, 12.2, 46, 17.6, "#605C66", "pave", -0.14); B([0, -0.07, 3.42], [46, 0.16, 0.24], "#B8B0A4", "pierre");
  for (let i = 0; i < 22; i++) B([-22 + i * 2.1, 0.004, 1.7], [0.03, 0.01, 3.3], "#7E776E");
  // façade percée : la vitrine au milieu, une porte à droite, une fenêtre à gauche
  mur(L, [-15, -0.15], [15, -0.15], 8.6, { c: "#C9B79E", k: "platre", soubassement: { h: 0.72, c: "#8E8072", k: "pierre" }, plinthe: null, ouv: [{ d: 12.4, l: 5.2, h: 3.2, y: 0.74 }, { d: 19.2, l: 1.7, h: 3.4 }, { d: 6.4, l: 1.7, h: 2.2, y: 1.2 }, { d: 23.6, l: 1.7, h: 2.2, y: 1.2 }], cadre: "#5A2A32" });
  for (const x of [-7.75, 9.45]) { B([x, 2.3, -0.32], [1.6, 2.1, 0.06], "#FFC98A", "lum", undefined, false, 0.75); for (const d of [-0.4, 0.4]) B([x + d, 2.3, -0.2], [0.06, 2.1, 0.06], "#F0E6D4", "bois"); B([x, 2.5, -0.2], [1.6, 0.06, 0.06], "#F0E6D4", "bois"); for (const s of [-1, 1]) B([x + s * 1.3, 2.3, 0.06], [0.72, 2.3, 0.1], "#6A7A88", "bois"); }
  B([5.05, 1.7, -0.3], [1.6, 3.4, 0.12], "#6A3038", "bois", undefined, "porte"); B([5.05, 2.35, -0.22], [1.0, 1.5, 0.05], "#FFD29A", "lum", undefined, false, 0.6); sp(L, [4.45, 1.45, -0.18], [0.14, 0.14, 0.14], "#D8B44A", "metal"); B([5.05, 0.06, 0.4], [1.9, 0.12, 0.8], "#A8A096", "pierre", undefined, "marche");
  // devanture de bois lie-de-vin, bandeau nu, moulures dorées
  B([0, 0.4, 0.06], [5.9, 0.7, 0.16], "#5A2A32", "bois"); for (let i = 0; i < 4; i++) B([-2.1 + i * 1.4, 0.4, 0.15], [1.12, 0.46, 0.05], "#6E3640", "bois");
  B([0, 4.36, 0.08], [6.1, 0.72, 0.3], "#5A2A32", "bois"); B([0, 4.36, 0.25], [5.4, 0.42, 0.04], "#6E3640", "bois"); for (const y of [4.04, 4.7]) B([0, y, 0.24], [6.2, 0.07, 0.12], "#D0A04A", "metal");
  for (const s of [-1, 1]) { B([s * 2.8, 2.3, 0.06], [0.36, 3.5, 0.2], "#5A2A32", "bois"); B([s * 2.8, 2.3, 0.17], [0.16, 3.1, 0.04], "#D0A04A", "metal"); sp(L, [s * 2.8, 4.1, 0.42], [0.3, 0.3, 0.3], "#FFE2AC", "lum", undefined, null, 1.5); tube(L, [s * 2.8, 4.32, 0.2], [s * 2.8, 4.24, 0.42], 0.06, "#C8983E", "metal"); }
  // store rayé
  for (let i = 0; i < 12; i++) B([-2.86 + i * 0.52, 5.0, 0.86], [0.52, 0.05, 1.5], i % 2 ? "#F0E4CC" : "#8A3A42", "tissu", [0.42, 0, 0]);
  for (let i = 0; i < 12; i++) B([-2.86 + i * 0.52, 4.56, 1.56], [0.5, 0.26, 0.04], i % 2 ? "#F0E4CC" : "#8A3A42", "tissu");
  // l'intérieur : velours, rideau de fond en plis, planchette
  B([0, 0.44, -1.4], [5.2, 0.9, 2.2], "#3A2440", "tissu", undefined, "presentoir"); B([0, 0.91, -0.38], [5.0, 0.05, 0.08], "#D0A04A", "metal");
  for (let i = 0; i < 19; i++) B([-2.7 + i * 0.3, 2.45, -2.62 + 0.05 * (i % 2)], [0.3, 3.2, 0.14], i % 2 ? "#2E3560" : "#3A4274", "tissu"); B([0, 4.1, -1.35], [5.6, 0.12, 2.6], "#4A3038", "bois"); for (const s of [-1, 1]) B([s * 2.7, 2.4, -1.4], [0.14, 3.4, 2.5], "#4E343C", "bois");
  for (const x of [-1.5, 0, 1.5]) { cy(L, [x, 3.98, -0.8], [0.3, 0.1, 0.3], "#D0A04A", "metal", undefined, null, undefined, false); sp(L, [x, 3.9, -0.8], [0.2, 0.16, 0.2], "#FFE8BC", "lum", undefined, null, 1.6); }
  // socle de la cloche, porte-tube de laiton
  const [x, , z] = TUBE_V; cy(L, [x, 0.97, z], [1.02, 0.13, 1.02], "#6E3F26", "bois", undefined, null, undefined, false); cy(L, [x, 1.05, z], [0.86, 0.05, 0.86], "#1E1A2A", "tissu", undefined, null, undefined, false);
  cy(L, [x, 1.12, z], [0.3, 0.1, 0.3], "#D0A04A", "metal", undefined, null, undefined, false); for (const s of [-1, 1]) B([x + s * 0.11, 1.26, z], [0.03, 0.3, 0.05], "#D0A04A", "metal");
  // petite balance de précision, flacons
  B([2.0, 0.97, -1.1], [0.9, 0.12, 0.5], "#6E3F26", "bois"); tube(L, [2.0, 1.0, -1.1], [2.0, 1.75, -1.1], 0.05, "#D0A04A", "metal"); B([2.0, 1.74, -1.1], [0.84, 0.04, 0.05], "#D0A04A", "metal", [0, 0, 0.06]); for (const s of [-1, 1]) { tube(L, [2.0 + s * 0.4, 1.74 + s * 0.024, -1.1], [2.0 + s * 0.4, 1.36 + s * 0.02, -1.1], 0.012, "#D0A04A", "metal"); cy(L, [2.0 + s * 0.4, 1.35 + s * 0.02, -1.1], [0.3, 0.03, 0.3], "#E0B45A", "metal", undefined, null, undefined, false); }
  for (const [fx, fz, h, c] of [[-1.95, -1.2, 0.5, "#C88A5A"], [-1.6, -1.55, 0.38, "#7A8AC0"], [-2.2, -1.6, 0.62, "#D8C08A"]] as Array<[number, number, number, string]>) { cy(L, [fx, 0.92 + h / 2, fz], [0.32, h, 0.32], "#DCE8EE", "verre", undefined, null, undefined, false); cy(L, [fx, 0.92 + h * 0.3, fz], [0.27, h * 0.55, 0.27], c, "lisse", undefined, null, undefined, false); cy(L, [fx, 0.96 + h, fz], [0.14, 0.12, 0.14], "#8A5E36", "bois", undefined, null, undefined, false); }
  // la rue : réverbères, banc, seau de fleurs, voiture d'époque, maisons d'en face aux fenêtres allumées
  lampadaire(L, [-6.6, 0, 3.0], PI, 1, 5.2); lampadaire(L, [8.6, 0, 3.0], PI, 1, 5.2); banc(L, repere([-4.9, 0, 0.72]), 2.2, "#7A5232");
  for (let i = 0; i < 3; i++) { const bx0 = 3.6 + i * 0.44; cy(L, [bx0, 0.24, 0.5 + 0.2 * (i % 2)], [0.36, 0.48, 0.36], "#8A929C", "metal", undefined, null, undefined, i ? false : "seau"); for (let k = 0; k < 7; k++) { const a = k * 2.4; tube(L, [bx0, 0.4, 0.5 + 0.2 * (i % 2)], [bx0 + Math.cos(a) * 0.17, 0.72 + 0.1 * alea(k + i), 0.5 + 0.2 * (i % 2) + Math.sin(a) * 0.17], 0.02, "#5A7A48"); sp(L, [bx0 + Math.cos(a) * 0.17, 0.76 + 0.1 * alea(k + i), 0.5 + 0.2 * (i % 2) + Math.sin(a) * 0.17], [0.13, 0.12, 0.13], ["#E8A0A8", "#F0D070", "#C88AD0"][(k + i) % 3], "tissu"); } }
  const V = (p: V3, s: V3, c: string, k: Fam = "lisse", nom: string | false = false, r?: V3) => B([p[0] + 9.6, p[1] - 0.14, p[2] + 6.4], s, c, k, r, nom);
  V([0, 0.95, 0], [4.4, 0.6, 1.7], "#2A2E3E", "lisse", "voiture"); V([0.5, 1.75, 0], [2.2, 1.1, 1.6], "#2A2E3E", "lisse", "voiture"); V([0.5, 1.85, 0], [2.24, 0.6, 1.62], "#FFD9A0", "lum"); V([0.5, 2.34, 0], [2.5, 0.12, 1.8], "#1E202C"); V([-1.7, 1.2, 0], [1.3, 0.5, 1.2], "#343A4E"); V([0.5, 1.85, 0], [0.12, 0.7, 1.66], "#2A2E3E");
  for (const s of [-1, 1]) for (const q of [-1.45, 1.45]) { cy(L, [9.6 + q, 0.36, 6.4 + s * 0.86], [1.0, 0.24, 1.0], "#1A1A1E", "mat", [PI / 2, 0, 0], null, undefined, false); cy(L, [9.6 + q, 0.36, 6.4 + s * 0.99], [0.44, 0.05, 0.44], "#C8A050", "metal", [PI / 2, 0, 0], null, undefined, false); } for (const s of [-1, 1]) sp(L, [7.35, 1.1, 6.4 + s * 0.6], [0.3, 0.34, 0.34], "#FFF0C8", "lum", undefined, null, 1.8);
  const coul = ["#C8B49A", "#B8A08E", "#D0BCA2", "#A89488", "#C2AA94", "#CDB8A6"];
  for (let i = 0; i < 6; i++) maison(L, tr(null, [-19 + i * 7.6, -0.1, 19.6], [0, PI, 0]), { l: 7.3, h: 9.4 + 1.6 * alea(i), p: 6, c: coul[i], toit: "#5E6470", volets: i % 2 ? "#6A7A88" : "#8A7A6A", etages: 3, lum: (k) => (alea(i * 9 + k * 5) > 0.45 ? 0.35 + 0.35 * alea(k + i) : 0) });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) maison(L, tr(null, [s * (22 + i * 1.2), -0.1, 1.6 + i * 7.6], [0, -s * PI / 2, 0]), { l: 7.2, h: 9 + 2 * alea(i + s), p: 6, c: coul[(i + 3) % 6], toit: "#5E6470", etages: 3, lum: (k) => (alea(i * 3 + k * 7 + s) > 0.5 ? 0.5 : 0) });
  return L;
}
/** Cloche de verre (levée de `h`, penchée de `a`), étiquette de prix (n = 0…7, tombée si `chute` > 0). */
export function cloche(L: ListeO, h = 0, a = 0, n = 7, chute = 0): void {
  const [x, , z] = TUBE_V, M = tr(null, [x - 0.9 * h * 0.4, 1.08 + h, z - 0.1 * h], [0, 0, a]);
  cy(L, [0, 0.42, 0], [0.76, 0.84, 0.76], "#DCECF4", "verre", undefined, M, undefined, false); sp(L, [0, 0.84, 0], [0.76, 0.6, 0.76], "#DCECF4", "verre", undefined, M); sp(L, [0, 1.19, 0], [0.13, 0.13, 0.13], "#E8F4FA", "lisse", undefined, M); cy(L, [0, 0.02, 0], [0.8, 0.04, 0.8], "#E8F4FA", "verre", undefined, M, undefined, false);
  bx(L, [-0.3, 0.5, 0.2], [0.03, 0.56, 0.012], "#FFFFFF", "lum", [0, -0.9, 0], M, 0.5, false);
  const P = tr(null, [PRIX_V[0], PRIX_V[1] - 0.34 * chute, PRIX_V[2] + 0.2 * chute], [-0.12 - 1.32 * chute, -0.06, 0.02 + 0.2 * chute]);
  bx(L, [0, 0, -0.03], [1.5, 0.6, 0.05], "#D0A04A", "metal", undefined, P, undefined, false); pq(L, [0, 0, 0.002], [1.42, 0.5325], texPrix(n), { M: P, rug: 0.8 }); if (chute < 0.1) bx(L, [0, -0.2, -0.2], [0.08, 0.7, 0.04], "#6E3F26", "bois", [0.4, 0, 0], P, undefined, false);
}

// ================================================================== Le paquebot, New York au loin (étrave vers -x). Mer à y = 0
export function mer(): ListeO {
  const L = liste(), B = poser(L);
  B([0, -1.0, -60], [360, 1.9, 260], "#2C5876", "lisse");
  const n = 9; // coque : étrave qui s'affine
  B([4, 2.4, -24], [38, 4.8, 7], "#22242F", "tole"); B([4, 0.35, -24], [38.2, 0.7, 7.1], "#9A3A30", "tole"); B([4, 4.9, -24], [38.4, 0.24, 7.2], "#F0EADA", "tole");
  for (let i = 0; i < n; i++) { const u = (i + 1) / n, l = 7 * (1 - u * 0.9), x = -15 - i * 0.92 - 0.46; B([x, 2.4 + 0.07 * i, -24], [0.94, 4.8 + 0.14 * i, l], "#22242F", "tole"); B([x + 0.1 * u, 0.35, -24], [0.94, 0.7, l + 0.05], "#9A3A30", "tole"); B([x, 4.94 + 0.14 * i, -24], [0.94, 0.22, l + 0.16], "#F0EADA", "tole"); }
  for (let i = 0; i < 26; i++) sp(L, [-13 + i * 1.35, 3.6, -20.46], [0.4, 0.4, 0.12], "#FFE2A8", "lum", undefined, null, 0.9); for (let i = 0; i < 26; i++) sp(L, [-13 + i * 1.35, 2.5, -20.46], [0.34, 0.34, 0.12], alea(i) > 0.4 ? "#FFD890" : "#5A6478", alea(i) > 0.4 ? "lum" : "lisse", undefined, null, 0.8);
  for (const [x, l, y, h, p] of [[4, 29, 6.1, 2.3, 6.2], [4.5, 25, 8.2, 1.9, 5.6], [5, 20, 10.0, 1.6, 4.8]] as number[][]) {
    B([x, y, -24], [l, h, p], "#F2ECDE", "tole"); B([x, y + h / 2, -24], [l + 0.7, 0.16, p + 0.7], "#C89A5A", "bois"); const q = Math.floor(l / 1.25); for (let i = 0; i < q; i++) B([x - l / 2 + 0.8 + i * 1.25, y + 0.1, -24 + p / 2 + 0.02], [0.6, 0.74, 0.06], alea(i * 3 + y) > 0.35 ? "#FFDCA0" : "#56667A", alea(i * 3 + y) > 0.35 ? "lum" : "lisse", undefined, false, 0.85);
    for (let i = 0; i <= q; i++) B([x - l / 2 + i * 1.25, y + h / 2 + 0.45, -24 + p / 2 + 0.3], [0.05, 0.8, 0.05], "#FFFFFF"); B([x, y + h / 2 + 0.86, -24 + p / 2 + 0.3], [l + 0.4, 0.06, 0.06], "#FFFFFF");
  }
  for (const x of [-1.5, 5, 11.5]) { cy(L, [x, 13.2, -24], [2.3, 5.6, 2.3], "#C8743A", "tole", [0, 0, -0.1], null, undefined, false); cy(L, [x + 0.3, 16.1, -24], [2.36, 1.1, 2.36], "#24242C", "tole", [0, 0, -0.1], null, undefined, false); }
  for (let i = 0; i < 6; i++) { B([-6 + i * 3.6, 11.4, -21.6], [2.2, 0.5, 0.8], "#F6F2E6", "lisse"); B([-6 + i * 3.6, 11.7, -21.6], [2.3, 0.08, 0.86], "#C89A5A", "bois"); }
  for (const x of [-13.5, 20]) { tube(L, [x, 5, -24], [x, 19, -24], 0.24, "#C89A5A"); for (let i = 0; i < 5; i++) tube(L, [x, 18.4, -24], [x + (i - 2) * 3.4, 5.4 + (Math.abs(i - 2) < 1 ? 5 : 0), -24 + (i % 2 ? 2 : -2)], 0.04, "#5A5A62"); } tube(L, [-13.5, 18.6, -24], [20, 18.6, -24], 0.04, "#5A5A62");
  // New York : tours en gradins, la statue, dans l'or du matin (silhouettes génériques)
  for (let i = 0; i < 46; i++) { const x = -150 + i * 4.6 + 2 * alea(i), h = 9 + 30 * alea(i * 3) ** 1.6 * (0.4 + 0.8 * Math.exp(-(((x + 74) / 34) ** 2))), l = 4 + 3 * alea(i * 5), z = -128 - 14 * alea(i * 7), c = ["#9A8CA8", "#B09AA6", "#C4A6A2", "#8E86A4"][i % 4]; B([x, h / 2, z], [l, h, 5], c, "sans"); if (h > 18) { B([x, h + 2.4, z], [l * 0.6, 5, 3], nuance(c, 1.06), "sans"); B([x, h + 6, z], [l * 0.24, 4, 1.4], nuance(c, 1.1), "sans"); } for (let k = 0; k < h / 3 - 1; k++) for (const s of [-1, 0, 1]) if (alea(i * 13 + k * 3 + s) > 0.55) B([x + s * l * 0.28, 2 + k * 3, z + 2.55], [0.6, 1.0, 0.06], "#FFE0A8", "lum", undefined, false, 0.9); }
  const S = (p: V3, s: V3, r?: V3) => B([-40 + p[0], p[1], -84 + p[2]], s, "#7E9C96", "sans", r); B([-40, 0.4, -84], [16, 1.2, 9], "#8A7E78", "sans"); B([-40, 3.2, -84], [6, 5, 5], "#B0A290", "sans"); B([-40, 7.0, -84], [4, 3.4, 3.4], "#C0B09C", "sans");
  S([0, 11.6, 0], [2.4, 6.4, 1.9]); S([0, 9.6, 0], [2.9, 2.6, 2.3]); S([0, 15.8, 0], [1.3, 1.5, 1.2]); for (let i = 0; i < 5; i++) S([-0.6 + i * 0.3, 16.9, 0.3], [0.1, 0.9, 0.1], [0, 0, 0.5 - i * 0.25]); S([-1.5, 16.6, 0], [0.7, 4.4, 0.7], [0, 0, 0.16]); S([1.2, 13.4, 0.8], [0.9, 1.7, 0.4], [0, 0, -0.2]); B([-41.95, 19.3, -84], [0.8, 0.9, 0.8], "#FFD070", "lum", undefined, false, 1.6);
  return L;
}
/** Vagues, écume d'étrave, fumée, mouettes. */
export function vagues(L: ListeO, T: number): void {
  for (let i = 0; i < 150; i++) { const x = -46 + 92 * alea(i * 3), z = 4 - 46 * alea(i * 5) ** 1.3, v = Math.sin(T * 1.5 + i * 1.9 + x * 0.3), l = 1.6 + 3.4 * alea(i * 7); if (z < -20 && z > -28 && x > -24) continue; bx(L, [x + ((T * 1.7) % 6) * 0.35, -0.03 + 0.09 * v, z], [l, 0.16, 0.5 + 0.4 * alea(i)], ["#3A6E8C", "#4A86A2", "#7AA6B4", "#E8B88A"][i % 4], "lisse", [0.12 * v, 0.1 * (alea(i) - 0.5), 0.03 * v], null, undefined, false); }
  for (let i = 0; i < 34; i++) { const u = (T * 0.5 + alea(i)) % 1, s = i % 2 ? 1 : -1, e = 0.75 * (1 - u) * (0.5 + 0.7 * alea(i * 3)); sp(L, [-23.6 + u * 13, 0.1 + 0.7 * Math.sin(PI * u) * (1 - u), -24 + s * (0.5 + u * 5.2)], [e * 1.7, e * 0.7, e], "#F4F2EC", "neige"); }
  for (const x of [-1.2, 5.3, 11.8]) for (let i = 0; i < 8; i++) { const u = (T * 0.16 + i / 8) % 1, e = 1.6 + 4.4 * u; sp(L, [x + u * 17, 17 + u * 5 + Math.sin(i * 2 + T * 0.4) * 0.5, -24 - u * 4], [e * 1.3, e * 0.8, e], ["#C8AFA8", "#D8BEB0", "#B8A2A4"][i % 3], "sans"); }
}
/** Une mouette : deux ailes qui battent. */
export function mouette(L: ListeO, p: V3, T: number, g = 0, e = 1, ry = 0): void {
  const M = tr(null, p, [0, ry, 0.1 * Math.sin(T + g)], e), b = 0.5 * Math.sin(T * 5.4 + g * 3); sp(L, [0, 0, 0], [0.62, 0.2, 0.22], "#F8F6F0", "sans", undefined, M); sp(L, [-0.34, 0.06, 0], [0.2, 0.18, 0.18], "#F8F6F0", "sans", undefined, M); bx(L, [-0.47, 0.04, 0], [0.14, 0.05, 0.05], "#F0A840", "sans", undefined, M, undefined, false);
  for (const s of [-1, 1]) { const N = tr(M, [0, 0.05, s * 0.08], [s * -b, 0, 0]); bx(L, [0, 0, s * 0.3], [0.26, 0.03, 0.62], "#ECEAE4", "sans", undefined, N, undefined, false); bx(L, [0.03, 0, s * 0.72], [0.18, 0.03, 0.3], "#5A6068", "sans", [s * 0.3, 0, 0], N, undefined, false); }
}

// ================================================================== Le pont : la rambarde est à z = 0,62, la mer du côté +z et à gauche (-x), le château du navire derrière
export const RAMBARDE = { z: 0.66, y: 1.4 };
export function pont(): ListeO {
  const L = liste(), B = poser(L), z = RAMBARDE.z;
  B([3, -2.4, -20], [260, 0.4, 220], "#33607E", "lisse"); sol(L, 2, -1.9, 26, 5.8, "#C79E6C", "parquet"); B([2, -0.28, 0.98], [26, 0.5, 0.14], "#F4EEE0", "tole");
  for (let i = 0; i < 17; i++) { const x = -10.4 + i * 1.5; B([x, 0.7, z], [0.09, 1.4, 0.09], "#FAF6EC", "metal", undefined, i === 7 ? "rambarde" : false); } for (const y of [0.34, 0.7, 1.06]) B([1.6, y, z], [24.4, 0.05, 0.05], "#FAF6EC", "metal"); B([1.6, RAMBARDE.y - 0.06, z], [24.4, 0.1, 0.2], "#8E5C34", "bois");
  // bouée (sans nom)
  for (let i = 0; i < 14; i++) { const a = (i * 2 * PI) / 14; B([-1.62 + Math.cos(a) * 0.38, 0.82 + Math.sin(a) * 0.38, z + 0.1], [0.19, 0.2, 0.18], i % 4 === 0 ? "#C8483A" : "#FAF4E6", "tissu", [0, 0, a]); }
  // château : tôle blanche, hublots de laiton, porte, coursive haute, manche à air, chaloupe, cheminée
  B([8.0, 1.9, -5.0], [17, 3.8, 0.5], "#F0E9DA", "tole", undefined, "chateau"); B([8.0, 3.86, -4.2], [17.4, 0.16, 2.2], "#C79E6C", "bois"); B([8.0, 3.72, -3.16], [17.4, 0.2, 0.08], "#FAF6EC", "tole"); for (let i = 0; i < 7; i++) if (i !== 2) { cy(L, [0.6 + i * 2.3, 2.1, -4.72], [0.8, 0.12, 0.8], "#C8983E", "metal", [PI / 2, 0, 0], null, undefined, false); cy(L, [0.6 + i * 2.3, 2.1, -4.69], [0.58, 0.12, 0.58], "#FFDCA0", "lum", [PI / 2, 0, 0], null, 0.8, false); }
  B([5.2, 1.55, -4.7], [1.3, 3.1, 0.12], "#8E5C34", "bois", undefined, "porte"); cy(L, [5.2, 2.2, -4.62], [0.5, 0.08, 0.5], "#C8DCE8", "lisse", [PI / 2, 0, 0], null, undefined, false);
  for (let i = 0; i < 12; i++) B([-0.3 + i * 1.5, 4.5, -3.2], [0.07, 1.2, 0.07], "#FAF6EC", "metal"); for (const y of [4.5, 5.1]) B([8, y, -3.2], [17, 0.06, 0.06], "#FAF6EC", "metal"); B([9.0, 6.2, -6.0], [14, 4.4, 1.4], "#F0E9DA", "tole"); for (let i = 0; i < 6; i++) B([3.4 + i * 2.2, 6.0, -5.26], [1.2, 1.0, 0.08], "#FFDCA0", "lum", undefined, false, 0.7);
  cy(L, [4.6, 11, -8.5], [3.4, 7, 3.4], "#C8743A", "tole", [0, 0, 0], null, undefined, false); cy(L, [4.6, 14.6, -8.5], [3.5, 1.3, 3.5], "#24242C", "tole", undefined, null, undefined, false);
  cy(L, [-1.9, 1.1, -3.7], [0.62, 2.2, 0.62], "#F4EEE0", "tole", undefined, null, undefined, "manche à air"); sp(L, [-1.9, 2.3, -3.6], [0.9, 0.9, 0.9], "#F4EEE0", "tole"); cy(L, [-1.9, 2.35, -3.24], [0.78, 0.2, 0.78], "#C8483A", "mat", [PI / 2, 0, 0], null, undefined, false);
  const C = (p: V3, s: V3, c: string, k: Fam = "bois", r?: V3) => B([-6.6 + p[0], 2.2 + p[1], -3.4 + p[2]], s, c, k, r); C([0, 0, 0], [3.6, 0.7, 1.1], "#F6F0E2", "lisse"); C([0, 0.4, 0], [3.8, 0.1, 1.24], "#8E5C34"); C([0, 0.56, 0], [3.5, 0.26, 0.9], "#D8CDB2", "tissu"); for (const s of [-1, 1]) { C([s * 2.0, -0.1, 0], [0.24, 0.6, 0.6], "#F6F0E2", "lisse"); tube(L, [-6.6 + s * 1.3, 0, -4.3], [-6.6 + s * 1.3, 3.7, -4.3], 0.14, "#FAF6EC", "metal"); tube(L, [-6.6 + s * 1.3, 3.7, -4.3], [-6.6 + s * 1.3, 3.9, -3.4], 0.12, "#FAF6EC", "metal"); tube(L, [-6.6 + s * 1.3, 3.9, -3.4], [-6.6 + s * 1.3, 2.7, -3.4], 0.04, "#8A7A62"); }
  // transats et plaid
  for (const x of [3.0, 7.4]) { const M = repere([x, 0, -2.7], -0.1); bx(L, [0, 0.42, 0.1], [0.8, 0.08, 1.5], "#D8C49A", "tissu", undefined, M, undefined, "transat"); bx(L, [0, 0.86, -0.86], [0.8, 0.08, 1.1], "#D8C49A", "tissu", [-0.95, 0, 0], M, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.44, 0.24, 0.1], [0.08, 0.5, 1.5], "#8E5C34", "bois", undefined, M, undefined, false); } bx(L, [0, 0.5, 0.34], [0.86, 0.09, 0.84], x < 5 ? "#8A4A4E" : "#4A6078", "laine", undefined, M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0, 0.55, 0.1 + i * 0.24], [0.87, 0.01, 0.05], "#E8D8B0", "laine", undefined, M, undefined, false); }
  // au loin : les tours, dans la brume dorée
  for (let i = 0; i < 30; i++) { const x = -120 + i * 4.4, h = 6 + 26 * alea(i * 3) ** 1.5; B([x, h / 2 - 2, -112 - 9 * alea(i * 7)], [3.6 + 2 * alea(i), h, 4], ["#A898AE", "#BCA4AA", "#CDB0A6"][i % 3], "sans"); if (h > 17) B([x, h + 0.6, -112], [1.6, 5, 1.6], "#CDB0A6", "sans"); }
  return L;
}
export const poseTag = (T: number, t: readonly number[]): number => { let n = 0; for (const x of t) if (T >= x) n++; return n; };
export { mel };
