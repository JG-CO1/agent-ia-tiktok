/**
 * « La salle d'arcade » (arcade-souvenir) — LA STAR : la borne rouge, haute et ronde. Un seul grand œil d'écran, une fente lumineuse qui sourit à peine : gourmande, pas méchante.
 * `etatBorne(d, T)` dit ce qu'elle fait (elle mâche, elle fait non, elle se penche, elle tousse, elle s'endort) ; `borne(L, st, T)` la dessine. Les petites cousines de la salle : `cabinet`.
 */
import { bx, cy, pq, sp, type ListeO } from "./outils";
import { BOUCHE, E, FENTE, HEURES, MINI1, OEIL, PI, RYS, S, alea, borne as bornee, departs, fen, k01, mel, planDe, pt, score, tr, type Donnees, type M4, type V3 } from "./histoire";
import { texBouton, texFronton, texGlobe, texIris, texJeu, texMots, texPaupiere } from "./toile";
import { H_PUP, MANCHE_L, NON_L, OUI_L, VITRE_L } from "./histoire";

export type Oeil = { mode: "oeil" | "mots" | "score" | "cabane"; reg?: [number, number]; /** paupières 0..10 */ paup?: number; rit?: boolean; or?: boolean; mots?: string[]; coul?: string[]; n?: number; /** pixels : début et fin de la dégringolade */ px?: [number, number] };
export type EtatB = { M: M4; /** bouche 0..1 */ ouv: number; /** joues gonflées 0..1 */ joues: number; /** intensité de l'ampoule i (0..1) */ lampe: (i: number) => number; oeil: Oeil; sourcil: number; /** lueur dorée dans la bouche */ or: number; c: string; fronton: boolean };
const ROUGE = "#CE2A46", CREME = "#FFE6BE", LAITON = "#E8B24A";
export const NL = 14;

const pose = (lacet = 0, rx = 0, rz = 0, sy = 1, dy = 0): M4 => tr(tr(null, [S[0], dy, S[2]], [0, RYS + lacet, 0]), [0, 0, 0], [rx, 0, rz], [1 + (1 - sy) * 0.6, sy, 1 + (1 - sy) * 0.6]);
/** Bouche qui s'ouvre pour avaler à l'instant `t0` (grande ouverte 0,3 s avant, refermée net). */
const gobe = (T: number, t0: number, large = 0.85) => large * k01(T, t0 - 0.42, t0 - 0.14) * (1 - k01(T, t0 - 0.01, t0 + 0.07));
/** Elle mâche : ouverture 0..1 et écrasement, tant de coups par seconde. */
const mache = (T: number, t0: number, f = 3.1) => { const q = Math.sin((T - t0) * PI * f); return { o: 0.07 + 0.3 * q * q, s: 1 + 0.035 * Math.cos((T - t0) * 2 * PI * f), r: 0.035 * Math.sin((T - t0) * PI * f) }; };
/** Les ampoules montent et descendent (une vague lente : jamais de clignotement). */
const vague = (T: number, v = 1, base = 0.35) => (i: number) => base + (1 - base) * Math.max(0, Math.sin(T * PI * v - i * 0.42)) ** 1.5;
const douce = (b: number) => () => b;

export function etatBorne(d: Donnees, T: number): EtatB {
  const e = E(d), p = planDe(d, T), oe = (o: Partial<Oeil> = {}): Oeil => ({ mode: "oeil", reg: [0.5, 0], paup: 2, ...o });
  const r: EtatB = { M: pose(), ouv: 0.04, joues: 0, lampe: vague(T, 0.7), oeil: oe(), sourcil: 0, or: 0, c: ROUGE, fronton: true };
  const cligne = (t0: number) => 10 * fen(T, t0 - 0.07, t0, t0 + 0.03, t0 + 0.12);
  switch (p) {
    case "mini1": case "gomme": {
      const m = p === "mini1", tire = m ? 0.75 : k01(T, -0.2, e.clac), lache = m ? 0 : k01(T, e.clac, e.clac + 0.1), av = m ? 0 : k01(T, e.avale0 - 0.12, e.avale0);
      r.M = pose(0.06 * tire * (1 - lache), -0.16 * tire * (1 - av) + 0.1 * lache * (1 - av), 0.05 * tire * (1 - lache), 1 + 0.05 * tire * (1 - lache) - 0.05 * av); r.ouv = mel(mel(0.6, 0.72, tire), 0.02, av); r.oeil = oe({ paup: 0, reg: [0.75, 0.15], or: true }); r.sourcil = 1; r.lampe = vague(T, 1.4, 0.45); r.or = 0.6 * (1 - av); r.joues = av; return r;
    }
    case "mini2": r.ouv = 0.62; r.or = 1; r.oeil = oe({ paup: 0, reg: [0, 0.3], or: true }); r.sourcil = 0.6; r.lampe = douce(1); return r;
    case "mache": { const q = mache(T, e.c("mache"), 3.0); r.M = pose(0.05 * q.r, 0, q.r * 1.6, q.s); r.ouv = q.o; r.joues = 0.6 + 0.4 * Math.sin((T - e.c("mache")) * PI * 6); r.oeil = oe({ paup: 5, rit: true, reg: [0.25, -0.2], or: true }); r.sourcil = 0.5; r.lampe = vague(T, 1.6, 0.2); r.or = 0.35; return r; }
    case "cherche": { const k = 1 - k01(T, e.c("cherche") + 0.7, e.c("cherche") + 1.2), q = mache(T, e.c("cherche"), 2.6); r.M = pose(0, 0, q.r * k, mel(1, q.s, k)); r.ouv = mel(0.03, q.o * 0.7, k); r.joues = 0.7 * k; r.oeil = oe({ paup: Math.max(3, cligne(e.hausse + 0.2)), reg: [0.8, -0.1] }); r.sourcil = 0.4 * (1 - k); return r; }
    case "non": { const u = T - e.nonA, k = fen(T, e.nonA, e.nonA + 0.15, e.nonB - 0.1, e.nonB + 0.15), q = Math.sin(u * PI * 3.4); r.M = pose(0.3 * q * k, 0, -0.04 * q * k); r.oeil = oe({ paup: 4 * k + 1, reg: [mel(0.55, 0.3 * q, k), -0.05] }); r.sourcil = -0.3 * k; r.ouv = 0.03; return r; }
    case "petits": r.ouv = Math.max(0.05, gobe(T, e.avale1)); r.joues = fen(T, e.avale1, e.avale1 + 0.1, e.avale1 + 0.5, e.avale1 + 0.8); r.oeil = oe({ paup: T > e.avale1 ? 5 : 1, rit: T > e.avale1, reg: [mel(0.7, 0.2, k01(T, e.donne1, e.avale1)), 0.3 * k01(T, e.donne1, e.avale1)] }); r.M = pose(0, 0.05 * gobe(T, e.avale1), 0, 1 - 0.04 * r.joues); return r;
    case "mardi": case "maths": case "brocoli": { const i = p === "mardi" ? 0 : p === "maths" ? 1 : 2, a = e.jette[i], b = Math.min(a + 0.5, e.fc(p) + (i === 2 ? 0.28 : -0.03)); r.ouv = Math.max(0.05, 0.9 * k01(T, a - 0.15, a + 0.1) * (1 - k01(T, b - 0.02, b + 0.06))); r.oeil = oe({ paup: 0, reg: [0.8, i === 2 ? 0.1 : -0.1] }); r.sourcil = i === 2 ? 0.9 : 0.4; r.M = pose(0, 0.08 * k01(T, a - 0.3, a), 0, 1); r.joues = k01(T, b, b + 0.08); return r; }
    case "debarras": { const g = Math.max(gobe(T, e.gobe, 0.9), 0.5 * fen(T, e.rote - 0.02, e.rote + 0.05, e.rote + 0.18, e.rote + 0.28)); r.ouv = Math.max(0.04, g); r.joues = fen(T, e.gobe, e.gobe + 0.08, e.rote - 0.12, e.rote); r.oeil = oe({ paup: 5, rit: true, reg: [0.6, -0.1] }); r.M = pose(0, -0.07 * fen(T, e.rote - 0.1, e.rote, e.rote + 0.1, e.rote + 0.35), 0, 1 + 0.05 * fen(T, e.rote - 0.12, e.rote, e.rote + 0.08, e.rote + 0.3)); return r; }
    case "joue": case "score": r.oeil = { mode: "score", n: score(d, T) }; r.lampe = vague(T, p === "score" ? 1.5 : 1.2, 0.3); r.M = pose(0, 0, 0.018 * Math.sin(T * 9), 1 + 0.012 * Math.sin(T * 18)); return r;
    case "demande": {
      const k = k01(T, e.penche - 0.15, e.penche + 0.45), dem = T >= e.demande; r.M = pose(0.18 * k, 0.09 * k, -0.05 * k); r.lampe = T < e.penche ? (i) => 0.3 + 0.5 * (1 - k01(T, e.fige3, e.fige3 + 0.5)) * (i % 2) : vague(T, 0.6, 0.5); r.sourcil = 0.7 * k;
      r.oeil = T < e.fige3 ? { mode: "score", n: score(d, T) } : dem ? { mode: "mots", mots: ["UN PLUS", "GROS ?", "OUI  NON"], coul: ["#FFFFFF", "#FFD23E", "#5CFFB0"] } : oe({ paup: Math.round(mel(10, 2, k01(T, e.penche - 0.2, e.penche + 0.1))), reg: [0.75, 0.05], or: true }); r.ouv = mel(0.03, 0.12, k); return r;
    }
    case "doigt": r.M = pose(0.18, 0.11, -0.06 + 0.01 * Math.sin(T * 9)); r.oeil = { mode: "mots", mots: ["UN PLUS", "GROS ?", "OUI  NON"], coul: ["#FFFFFF", "#FFD23E", "#5CFFB0"] }; r.ouv = mel(0.12, 0.45, k01(T, e.appuie - 0.1, e.appuie + 0.2)); r.sourcil = 1; r.lampe = (i) => 0.4 + 0.6 * k01(T, e.appuie + i * 0.015, e.appuie + 0.2 + i * 0.015); return r;
    case "oui": r.M = pose(0.12, mel(0.06, -0.12, k01(T, e.sort, e.haut)) + 0.16 * k01(T, e.gobe2 - 0.2, e.gobe2), 0, 1); r.oeil = { mode: "score", n: score(d, e.fige3) }; r.ouv = mel(0.45, 1, k01(T, e.haut - 0.2, e.haut + 0.2)); r.sourcil = 1; r.or = k01(T, e.sort, e.haut); r.lampe = douce(1); return r;
    case "battu": case "lumieres": case "crie": {
      const u = T - e.battu, s = p === "crie" ? 0.35 : 1; r.M = pose(0, 0, 0.05 * s * Math.sin(u * 8), 1 + 0.045 * s * Math.sin(u * 16), 0.1 * s * Math.abs(Math.sin(u * 8))); r.oeil = { mode: "mots", mots: ["RECORD", "BATTU !"], coul: ["#FFD23E", "#FFFFFF"], }; r.ouv = 0.32 + 0.1 * Math.sin(u * 8); r.or = 0.8; r.joues = fen(T, e.battu, e.battu + 0.1, e.battu + 0.5, e.battu + 0.9); r.lampe = vague(T, 1.5, 0.45); return r;
    }
    case "inconnu": { const k = k01(T, e.silence, e.silence + 0.5); r.oeil = { mode: "cabane", px: [e.pixels, e.pixelsF] }; r.lampe = douce(mel(0.8, 0.22, k)); r.ouv = mel(0.2, 0.03, k); return r; }
    case "pasri": case "regarde": case "pixels": case "compris": r.oeil = { mode: "cabane", px: [e.pixels, e.pixelsF] }; r.lampe = douce(0.24); r.ouv = p === "pixels" ? 0.16 : 0.1; r.or = p === "pixels" ? 0.7 : 0.4; r.M = pose(p === "pixels" ? 0.02 * Math.sin(T * 1.3) : 0, 0, 0); return r;
    case "bouge": r.oeil = oe({ paup: Math.max(4, cligne(e.reste + 0.5)), reg: [0.7, 0.1] }); r.sourcil = -0.8; r.lampe = vague(T, 0.4, 0.2); return r;
    case "paye": case "assis": case "h1": case "h2": case "h3": case "h4": {
      const D = departs(d), i = p === "assis" ? 0 : p === "paye" ? 0 : 1 + HEURES.indexOf(p as never), [a, b] = p === "paye" ? [e.paye, e.fc("paye") - 0.12] : D[i];
      r.ouv = Math.max(0.05, 0.75 * k01(T, a, mel(a, b, 0.55)) * (1 - k01(T, b - 0.02, b + 0.06))); r.or = 0.6 * r.ouv; r.joues = fen(T, b, b + 0.08, b + 0.3, b + 0.5); r.sourcil = p === "assis" || p === "paye" ? 0.5 : -0.6; r.M = pose(0.08, 0.04 * r.ouv, 0.012 * Math.sin(T * 6), 1 - 0.03 * r.joues); r.lampe = vague(T, 0.9, 0.3);
      r.oeil = p === "assis" || p === "paye" ? oe({ paup: T > b ? 5 : 1, rit: T > b, reg: [mel(0.8, 0.2, k01(T, a, b)), mel(0.3, 0.5, k01(T, a, b))], or: true }) : { mode: "mots", mots: ["PERDU"], coul: [["#FF7A9A", "#C89AFF", "#7AD8FF", "#FF9A5A"][i - 1]] }; return r;
    }
    case "tousse": {
      const k = Math.max(...e.toux.map((x) => fen(T, x - 0.1, x, x + 0.03, x + 0.2))), g = k01(T, e.cale, e.cale + 0.25) * (1 - 0.9 * k); r.joues = g; r.M = pose(0.05 * Math.sin(T * 31) * (1 - k), -0.14 * k, 0.035 * Math.sin(T * 27), 1 + 0.07 * k - 0.05 * g, 0.16 * k); r.ouv = 0.03 + 0.62 * k; r.or = 0.5 + 0.5 * k01(T, e.cale, e.jaillit); r.oeil = oe({ paup: 0, reg: [0.18 * Math.sin(T * 13), 0.2 + 0.3 * k], or: true }); r.sourcil = 1; r.lampe = (i) => 0.35 + 0.55 * k01(T, e.cale + i * 0.05, e.cale + i * 0.05 + 0.25); return r;
    }
    case "effet": case "poitrine": { const k = p === "effet" ? 1 : 1 - k01(T, e.entrent + 0.6, e.entrentF); r.M = pose(0, -0.17 * k + 0.012 * Math.sin(T * 24) * k, 0.02 * Math.sin(T * 7) * k, 1 + 0.03 * k); r.ouv = 0.06 + 0.92 * k; r.or = k; r.oeil = oe({ paup: Math.round(mel(5, 0, k)), rit: k < 0.6, reg: [0.45, p === "effet" ? -0.35 : 0.1], or: true }); r.sourcil = 0.9; r.lampe = vague(T, 1.0, 0.65); return r; }
    case "nael": r.oeil = oe({ paup: 5, reg: [0.8, 0.1], rit: true }); r.lampe = douce(0.6); r.ouv = 0.03; return r;
    case "retourne": { const k = k01(T, e.eteint, e.eteint + 0.55); r.oeil = oe({ paup: Math.round(mel(4, 10, k)), reg: [0.7, 0.15] }); r.sourcil = -0.7; r.lampe = (i) => 0.55 * (1 - k01(T, e.eteint + (NL - i) * 0.03, e.eteint + 0.25 + (NL - i) * 0.03)) + 0.06; r.M = pose(0, 0.05 * k, 0); return r; }
    case "cabanes": { const k = k01(T, e.allume, e.allume + 0.4); r.oeil = oe({ paup: Math.round(mel(8, 4, k)), rit: true, reg: [0.75, 0.55] }); r.lampe = (i) => 0.08 + 0.5 * k01(T, e.allume + i * 0.03, e.allume + 0.3 + i * 0.03); r.sourcil = 0.5 * k; return r; }
    default: r.oeil = oe({ paup: 10 }); r.lampe = douce(0.06); r.sourcil = -0.6; r.M = pose(0, 0.05, 0, 1 + 0.006 * Math.sin(T * 2)); return r;
  }
}

// ------------------------------------------------------------------ Dessin
const SEG: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", " ": "" };
/** Chiffres à sept barres (l'écran d'une borne, sans texture). */
export function chiffres(L: ListeO, M: M4, s: string, p: V3, h: number, c: string, lum = 1.4): void {
  const l = h * 0.56, ep = h * 0.13, pas = l + h * 0.26;
  [...s].forEach((x, i) => { const X = p[0] + (i - (s.length - 1) / 2) * pas; for (const g of SEG[x] ?? "") { const v = "bcef".includes(g), y = { a: h / 2, b: h / 4, c: -h / 4, d: -h / 2, e: -h / 4, f: h / 4, g: 0 }[g as "a"]!, dx = v ? ("bc".includes(g) ? l / 2 : -l / 2) : 0; bx(L, [X + dx, p[1] + y, p[2]], v ? [ep, h / 2 - ep * 0.5, 0.03] : [l - ep * 0.4, ep, 0.03], c, "lum", undefined, M, lum, false); } });
}
/** Le souvenir affiché : deux petits, un seau sur la tête, dans une cabane (24 × 24 pixels). Renvoie la couleur du pixel, ou null hors du rond. */
const NP = 26;
export function pixel(i: number, j: number, ph: number): string | null {
  const x = i - NP / 2 + 0.5, y = NP / 2 - j - 0.5; if (Math.hypot(x, y) > NP / 2 - 0.2) return null;
  const petit = (cx: number, seau: string, habit: string, haut: number): string | null => { const u = Math.round(x - cx), v = Math.round(y + 7 - haut); if (v >= 0 && v <= 3 && Math.abs(u) <= 1.5) return habit; if ((v === 3 + (ph ? 1 : 0) || v === 2 + (ph ? 1 : 0)) && Math.abs(u) === 3 - (ph ? 0 : 0)) return "#F2BE96"; if (v >= 4 && v <= 6 && Math.abs(u) <= 2) return v === 5 && Math.abs(u) === 1 ? "#2A1420" : v === 4 && u === 0 ? "#B8403A" : "#F2BE96"; if (v >= 7 && v <= 9 && Math.abs(u) <= (v === 7 ? 3 : 2)) return seau; return null; };
  const a = petit(-4, "#3E9BFF", "#4FD8A8", ph ? 1 : 0) ?? petit(4, "#FFD23E", "#FF7A2E", ph ? 0 : 1); if (a) return a;
  if (Math.abs(Math.abs(x) - 9.5) < 1) return "#8A4E26"; // poteaux
  if (y > 5 + 0.22 * x && y < 7.4 + 0.22 * x) return i % 3 ? "#B86A30" : "#8A4E26"; // toit de travers
  if (y < -9) return i % 2 ? "#5E8E3A" : "#4E7A32"; if (y <= -7 && Math.abs(x) < 10) return "#A05C2C";
  if (Math.hypot(x - 7.5, y + 1.5) < 2.4) return "#FFF2B0"; // soleil bas
  return y > 8 ? "#C8558A" : y > 2 ? "#F27A5A" : y > -4 ? "#FFA24E" : "#FFC46A";
}
/** Les pixels de l'écran : ceux qui sont encore là, ceux qui dégringolent vers la fente. */
function pixels(L: ListeO, M: M4, T: number, px: [number, number]): void {
  const e = 1.44 / NP, z = OEIL[2] + 0.2, ph = Math.sin(T * 5) > 0 ? 1 : 0;
  for (let i = 0; i < NP; i++) for (let j = 0; j < NP; j++) {
    const c = pixel(i, j, ph); if (!c) continue; const x = (i - NP / 2 + 0.5) * e, y = (NP / 2 - j - 0.5) * e;
    // ils partent du bord droit vers le milieu, un par un, sans ordre exact ; six sur dix seulement
    const o = 0.62 * (1 - i / NP) + 0.38 * alea(i * 31 + j * 57), t0 = mel(px[0], px[1] + 1.4, o), u = T - t0;
    if (u < 0) { bx(L, [x, OEIL[1] + y, z], [e * 0.9, e * 0.9, 0.03], c, "lum", undefined, M, 1.05, false); continue; }
    const D = 0.75; if (u > D) continue; const k = u / D, q = k * k, X = mel(x, 0.34 * (alea(i * 7 + j) - 0.5), q), Y = mel(OEIL[1] + y, BOUCHE[1] + 0.04, q), Z = z + 0.22 * Math.sin(PI * k) + 0.02;
    bx(L, [X, Y, Z], [e * 0.9 * (1 - 0.4 * q), e * 0.9 * (1 - 0.4 * q), 0.03], c, "lum", [0, 0, 3 * k * (alea(j) - 0.5)], M, 1.2, false);
  }
}
export function borne(L: ListeO, st: EtatB, T: number): void {
  const { M } = st, C = st.c, fonce = st.c === ROUGE ? "#8E1630" : "#2A2450", nom = "borne";
  cy(L, [0, 0.13, 0], [1.86, 0.26, 1.86], "#2A1430", "lisse", undefined, M, undefined, nom); cy(L, [0, 0.29, 0], [1.74, 0.07, 1.74], LAITON, "metal", undefined, M, undefined, false);
  cy(L, [0, 0.72, 0], [1.6, 0.82, 1.6], C, "lisse", undefined, M, undefined, nom);
  sp(L, [0, 1.62, 0], [2.04 + 0.1 * st.joues, 1.9, 1.86 + 0.12 * st.joues], C, "lisse", undefined, M); sp(L, [0, 2.86, 0], [2.12, 2.1, 1.74], C, "lisse", undefined, M);
  bx(L, [0, 1.8, -0.1], [1.3, 2.9, 1.1], C, "lisse", undefined, M, undefined, nom);
  // ceinture crème, rayures, joues roses
  cy(L, [0, 1.06, 0], [1.72, 0.1, 1.72], CREME, "lisse", undefined, M, undefined, false); cy(L, [0, 0.52, 0], [1.63, 0.05, 1.63], LAITON, "metal", undefined, M, undefined, false);
  for (const s of [-1, 1]) { sp(L, [s * (0.68 + 0.05 * st.joues), 1.66, 0.66 + 0.05 * st.joues], [0.34 + 0.16 * st.joues, 0.28 + 0.14 * st.joues, 0.16], "#FF7A8E", "lum", [0, s * 0.75, 0], M, 0.85); sp(L, [s * 0.98, 2.9, -0.05], [0.24, 0.62, 0.62], CREME, "lisse", undefined, M); }
  // la bouche : une fente lumineuse, un coin de sourire
  const o = st.ouv, n = 9, w = 0.5;
  sp(L, [0, BOUCHE[1] - 0.06 * o, BOUCHE[2] - 0.12], [0.98, 0.1 + 0.66 * o, 0.3], "#2C0612", "mat", undefined, M);
  if (o > 0.12) { sp(L, [0, BOUCHE[1] - 0.24 * o, BOUCHE[2] - 0.06], [0.56, 0.26 * o, 0.26], "#FF6A7E", "lisse", undefined, M); }
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) / ((n - 1) / 2), x = u * w, y = 0.085 * u * u, z = BOUCHE[2] - 0.24 * x * x, a = Math.atan(0.34 * u), bord = Math.sqrt(1 - 0.92 * u * u);
    bx(L, [x, BOUCHE[1] + y + (0.045 + 0.24 * o) * bord + 0.02, z + 0.035], [0.135, 0.075, 0.1], CREME, "lisse", [0, u * 0.35, a * (1 - o)], M, undefined, false);
    bx(L, [x, BOUCHE[1] + y - (0.045 + 0.36 * o) * bord - 0.02, z + 0.035], [0.135, 0.075, 0.1], CREME, "lisse", [0, u * 0.35, a * (1 + o)], M, undefined, false);
    if (o < 0.2) bx(L, [x, BOUCHE[1] + y, z + 0.02], [0.13, 0.05 + 0.1 * o, 0.05], "#FFC65A", "lum", [0, u * 0.35, a], M, 1.1 + 0.4 * st.or, false);
  }
  if (st.or > 0.02 && o > 0.12) sp(L, [0, BOUCHE[1] - 0.02, BOUCHE[2] - 0.1], [0.62 * bornee(st.or + 0.3), 0.46 * o, 0.12], "#FFC24A", "lum", undefined, M, 0.9 + 0.5 * st.or);
  // l'œil
  cy(L, [0, OEIL[1], OEIL[2] - 0.02], [1.84, 0.2, 1.84], CREME, "lisse", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, OEIL[1], OEIL[2] + 0.07], [1.68, 0.1, 1.68], LAITON, "metal", [PI / 2, 0, 0], M, undefined, false);
  cy(L, [0, OEIL[1], OEIL[2] + 0.1], [1.54, 0.08, 1.54], "#0C0A1E", "lisse", [PI / 2, 0, 0], M, undefined, false);
  const z = OEIL[2] + 0.15, q = st.oeil;
  if (q.mode === "oeil") {
    const [rx, ry] = q.reg ?? [0, 0], X = rx * 0.27, Y = -ry * 0.27, pa = Math.round(bornee(q.paup ?? 0, 0, 10));
    cy(L, [0, OEIL[1], z], [1.48, 0.02, 1.48], "#FFF6E2", "lum", [PI / 2, 0, 0], M, 0.7, false); pq(L, [0, OEIL[1], z + 0.015], [1.5, 1.5], texGlobe(), { M, brut: 0.86, alpha: true });
    cy(L, [X, OEIL[1] + Y, z + 0.022], [0.8, 0.012, 0.8], q.or ? "#FFB428" : "#22C4C0", "lum", [PI / 2, 0, 0], M, 0.8, false); cy(L, [X, OEIL[1] + Y, z + 0.032], [0.4, 0.012, 0.4], "#0A0714", "lum", [PI / 2, 0, 0], M, 1, false);
    pq(L, [X, OEIL[1] + Y, z + 0.045], [0.86, 0.86], texIris(!!q.or), { M, brut: 1.0, alpha: true });
    if (pa > 0) pq(L, [0, OEIL[1], z + 0.07], [1.54, 1.54], texPaupiere(pa, !!q.rit, st.c === ROUGE ? "#C22642" : st.c), { M, brut: 0.62, alpha: true });
  } else if (q.mode === "mots") pq(L, [0, OEIL[1], z + 0.02], [1.5, 1.5], texMots(q.mots ?? [], q.coul ?? ["#FFFFFF"]), { M, brut: 1.15, alpha: true });
  else if (q.mode === "score") {
    const u = bornee((q.n ?? 0) / 9900); chiffres(L, M, "9900", [0, OEIL[1] + 0.42, z + 0.02], 0.17, "#FF7AA8", 1.0); chiffres(L, M, String(q.n ?? 0), [0, OEIL[1] + 0.04, z + 0.02], 0.36, "#5CFFE0", 1.35);
    bx(L, [0, OEIL[1] - 0.38, z + 0.01], [0.92, 0.13, 0.02], "#2A2450", "lum", undefined, M, 1, false); bx(L, [-0.44 + 0.44 * u, OEIL[1] - 0.38, z + 0.03], [0.88 * u, 0.09, 0.02], u > 0.97 ? "#FFD23E" : "#5CFFE0", "lum", undefined, M, 1.3, false); bx(L, [0.45, OEIL[1] - 0.38, z + 0.04], [0.035, 0.2, 0.02], "#FF7AA8", "lum", undefined, M, 1.3, false);
  } else pixels(L, M, T, q.px ?? [1e9, 1e9]);
  // un sourcil : toute son humeur
  for (let i = 0; i < 5; i++) { const u = (i - 2) / 2, a = 0.95 * u; bx(L, [Math.sin(a) * 1.0, OEIL[1] + 0.16 + Math.cos(a) * (0.8 + 0.1 * st.sourcil) + (st.sourcil < 0 ? 0.14 * st.sourcil * Math.abs(u) : 0), OEIL[2] + 0.1 - 0.1 * u * u], [0.42, 0.12, 0.16], fonce, "lisse", [-0.1, 0, -a * (0.8 + 0.25 * Math.max(0, -st.sourcil))], M, undefined, false); }
  // ampoules : deux colonnes qui montent et descendent
  for (let i = 0; i < NL; i++) { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2) / (NL / 2 - 1), y = mel(0.72, 3.7, r), R = y < 1.05 ? 0.82 : y < 2.3 ? 0.98 * Math.sqrt(Math.max(0.2, 1 - ((y - 1.62) / 0.98) ** 2)) + 0.07 : 1.06 * Math.sqrt(Math.max(0.12, 1 - ((y - 2.86) / 1.06) ** 2)) + 0.06, a = 1.12, k = bornee(st.lampe(i)); sp(L, [s * Math.sin(a) * R, y, Math.cos(a) * R * 0.88], [0.17, 0.17, 0.17], k > 0.14 ? "#FFE08A" : "#8A6A4A", "lum", undefined, M, 0.16 + 1.35 * k); }
  // le fronton
  if (st.fronton) { bx(L, [0, 4.2, 0.1], [1.66, 0.76, 0.36], C, "lisse", undefined, M, undefined, false); pq(L, [0, 4.2, 0.3], [1.52, 0.66], texFronton(), { M, brut: 0.95 }); for (const s of [-1, 1]) cy(L, [s * 0.6, 3.84, 0.05], [0.12, 0.2, 0.12], LAITON, "metal", undefined, M, undefined, false); }
  else sp(L, [0, 4.02, 0], [0.3, 0.3, 0.3], LAITON, "metal", undefined, M);
}
/** Le pupitre : pied fin, plateau rond aux angles, vitre à souvenirs, OUI, NON, manche. `mk` = son repère. */
export function pupitre(L: ListeO, mk: M4, o: { vitre: number; or: number; boutons: number; appui: number; manche: [number, number]; c?: string }): void {
  const C = o.c ?? ROUGE, y = H_PUP;
  cy(L, [0, 0.05, 0], [0.78, 0.1, 0.62], "#2A1430", "lisse", undefined, mk, undefined, "pupitre"); cy(L, [0, 0.55, 0], [0.26, 0.95, 0.26], C, "lisse", undefined, mk, undefined, "pupitre"); cy(L, [0, 0.98, 0], [0.62, 0.12, 0.36], LAITON, "metal", undefined, mk, undefined, false);
  bx(L, [0, y - 0.06, 0], [1.3, 0.14, 0.46], CREME, "lisse", undefined, mk, undefined, "pupitre"); bx(L, [0, y + 0.02, 0], [1.24, 0.04, 0.4], "#3A2050", "lisse", undefined, mk, undefined, false);
  const [vx, vy, vz] = VITRE_L; cy(L, [vx, vy - 0.03, vz], [0.44, 0.05, 0.4], LAITON, "metal", undefined, mk, undefined, false); cy(L, [vx, vy - 0.005, vz], [0.36, 0.04, 0.33], o.or > 0.5 ? "#FFC24A" : "#7CF4E8", "lum", undefined, mk, 0.55 + 0.75 * o.vitre, false);
  for (const [p, c, t, a] of [[OUI_L, "#2BB673", "OUI", o.appui], [NON_L, "#8A4AE0", "NON", 0]] as Array<[V3, string, string, number]>) { cy(L, [p[0], p[1] - 0.05, p[2]], [0.25, 0.05, 0.25], "#1A1030", "lisse", undefined, mk, undefined, false); cy(L, [p[0], p[1] - 0.05 * a, p[2]], [0.2, 0.08, 0.2], c, "lum", undefined, mk, 0.35 + 0.85 * o.boutons, false); if (o.boutons > 0.3) pq(L, [p[0], p[1] + 0.042 - 0.05 * a, p[2]], [0.19, 0.19], texBouton(t, c), { M: mk, r: [-PI / 2, 0, PI], brut: 0.95, alpha: true }); }
  const m = tr(mk, [MANCHE_L[0], y + 0.03, MANCHE_L[2]], [0.38 * o.manche[1], 0, -0.38 * o.manche[0]]); cy(L, [0, 0, 0], [0.24, 0.06, 0.24], "#1A1030", "lisse", undefined, m, undefined, false); cy(L, [0, 0.14, 0], [0.06, 0.28, 0.06], "#C8CCD8", "metal", undefined, m, undefined, false); sp(L, [0, 0.29, 0], [0.16, 0.16, 0.16], "#FFD23E", "lisse", undefined, m);
}
/** Une borne ordinaire de la salle : caisse droite, écran de formes, bandeau lumineux ; `i` = son jeu et ses couleurs. */
export function cabinet(L: ListeO, M: M4, i: number): void {
  const C = ["#4A2E9A", "#1E7A8A", "#8A2E7A", "#2A4AA8", "#B8562A", "#2E6A4A"][i % 6], N = ["#2FD8C8", "#C84AE0", "#FFB23E", "#FF5C8A", "#5CE0FF", "#7CF08A"][(i * 5 + 1) % 6];
  bx(L, [0, 0.55, -0.02], [1.02, 1.1, 0.82], C, "lisse", undefined, M, undefined, "machine"); bx(L, [0, 1.95, -0.18], [1.02, 1.75, 0.5], C, "lisse", undefined, M, undefined, "machine"); bx(L, [0, 2.96, 0.02], [1.04, 0.4, 0.86], C, "lisse", undefined, M, undefined, "machine");
  for (const s of [-1, 1]) { bx(L, [s * 0.53, 1.6, 0.0], [0.05, 3.1, 0.92], "#171028", "lisse", undefined, M, undefined, false); bx(L, [s * 0.555, 1.6, 0.47], [0.05, 3.0, 0.05], N, "lum", undefined, M, 1.15, false); }
  bx(L, [0, 1.16, 0.36], [0.98, 0.12, 0.5], "#221838", "lisse", [0.12, 0, 0], M, undefined, "machine"); cy(L, [-0.26, 1.33, 0.4], [0.05, 0.24, 0.05], "#C8CCD8", "metal", undefined, M, undefined, false); sp(L, [-0.26, 1.46, 0.4], [0.13, 0.13, 0.13], N, "lisse", undefined, M); for (let k = 0; k < 3; k++) cy(L, [0.08 + k * 0.14, 1.24, 0.42 - 0.04 * (k % 2)], [0.1, 0.05, 0.1], ["#FF5C8A", "#FFD23E", "#2FD8C8"][k], "lum", [0.12, 0, 0], M, 0.9, false);
  pq(L, [0, 2.0, 0.09], [0.86, 0.7], texJeu(i), { M, r: [-0.12, 0, 0], brut: 0.95 }); bx(L, [0, 2.96, 0.46], [0.94, 0.28, 0.04], N, "lum", undefined, M, 0.85, false); for (let k = 0; k < 4; k++) bx(L, [-0.3 + k * 0.2, 2.96 + (k % 2 ? 0.03 : -0.03), 0.49], [0.11, 0.11, 0.03], "#FFFFFF", "lum", [0, 0, 0.78 * (k % 2)], M, 1.1, false);
  bx(L, [0, 0.5, 0.4], [0.7, 0.7, 0.03], "#171028", "lisse", undefined, M, undefined, false); bx(L, [0, 0.5, 0.42], [0.42, 0.07, 0.03], N, "lum", undefined, M, 1, false);
}
/** La machine de Naël : une console basse sur pied, l'écran tourné vers lui ; de notre côté, une étoile de néon. */
export function consoleN(L: ListeO, M: M4): void {
  cy(L, [0, 0.05, 0], [0.7, 0.1, 0.56], "#171028", "lisse", undefined, M, undefined, "console"); cy(L, [0, 0.5, 0], [0.26, 0.86, 0.26], "#1E7A8A", "lisse", undefined, M, undefined, "console"); bx(L, [0, 1.0, 0], [1.12, 0.26, 0.5], "#1E7A8A", "lisse", undefined, M, undefined, "console"); bx(L, [0, 1.14, 0.02], [1.16, 0.05, 0.54], "#2FE0D0", "lum", undefined, M, 1.05, false);
  bx(L, [0, 1.2, -0.08], [0.72, 0.1, 0.3], "#171028", "lisse", [-0.5, 0, 0], M, undefined, false); pq(L, [0, 1.26, -0.06], [0.62, 0.3], texJeu(1), { M, r: [-PI / 2 + 0.5, 0, 0], brut: 1.0 });
  for (const s of [-1, 1]) { sp(L, [s * 0.46, 1.24, 0.04], [0.13, 0.13, 0.13], "#FFD23E", "lisse", undefined, M); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI; bx(L, [-Math.sin(a) * 0.07, 1.0 + Math.cos(a) * 0.07, -0.255], [0.035, 0.13, 0.02], "#FF5CA8", "lum", [0, 0, a], M, 1.3, false); }
}
export const FENTE_M = (st: EtatB): V3 => pt(st.M, [0, BOUCHE[1], BOUCHE[2] + 0.1]);
void FENTE; void MINI1;
