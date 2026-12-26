/**
 * « La salle d'arcade » (arcade-souvenir) — LES SOUVENIRS : des boules de lumière grosses comme une balle, avec une scène minuscule qui bouge dedans. UNE seule fabrique :
 * `boules(d, T, cam)` dit où est chaque boule à l'instant T (pâle pour les petites, dorée pour les grandes), `dessineBoule` la dessine, `Lueur` est sa lumière (dessinée dans Decor.tsx).
 */
import { bx, cy, sp, tube, type ListeO } from "./outils";
import { FENTE_M, etatBorne } from "./borne";
import { ATTENTE, E, EC, EN, FENTE, HEURES, MAIN0_, MINI2, PI, PLAF, RANG, S, TAB, VITRE, alea, borne, departs, fen, k01, lisse, mel, planDe, tr, type Donnees, type M4, type V3 } from "./histoire";

export type Scene = "gateau" | "mardi" | "maths" | "brocoli" | "cabane" | "velo" | "genoux" | "flaque" | "rire" | "deux" | "ballon";
export type Boule = { p: V3; r: number; or: boolean; sc?: Scene; /** étirement : direction et longueur (1 = ronde) */ s?: { dir: V3; k: number }; /** éclat 0..1 */ k?: number; g?: number };
export type Lueur = { p: V3; /** taille ; négative = halo jamais coupé par le sol */ t: number; c: string; k: number; /** 1 = bulle (bord brillant), 0 = halo */ m?: number };
export type Cam = { pos: V3; look: V3; fov: number };

const ma = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Vol d'une boule : départ doux, arc, puis aspirée de plus en plus vite. */
export const vol = (T: number, t0: number, t1: number, a: V3, b: V3, arc = 0.6): V3 => { const u = borne((T - t0) / Math.max(0.05, t1 - t0)), k = mel(lisse(u), u * u * u, 0.45), p = ma(a, b, k); return [p[0], p[1] + arc * 4 * k * (1 - k), p[2]]; };

// ------------------------------------------------------------------ Les places des mains (les acteurs y posent VRAIMENT la main)
/** Image 0 : la main de Côme, d'où la boule s'étire. */
export const MAIN0: V3 = MAIN0_;
/** Trois paumes : mardi, maths, brocoli. */
export const PAUMES: V3[] = [[0.3, 1.4, 1.62], [0.2, 1.36, 1.42], [0.24, 1.42, 1.54]];
export const R_PAUME = 0.36;
const SUR_VITRE: V3 = [VITRE[0], VITRE[1] + 0.34, VITRE[2]];

// ------------------------------------------------------------------ L'EFFET : elles tournent autour de Côme, puis entrent dans sa poitrine
export const NB_LUCIOLES = 260, NB_GRANDES = 13;
const DEUX: Scene[] = ["cabane", "velo", "genoux", "rire", "flaque", "deux", "ballon"];
export const POITRINE: V3 = [ATTENTE[0] - 0.02, 1.36, ATTENTE[2] + 0.2];
const TETES: V3[] = [[ATTENTE[0], 1.98, ATTENTE[2] + 0.1], [TAB[0], 1.98, TAB[2] + 0.05]];
/** Rien ne passe devant un visage : une boule qui croiserait la ligne caméra-visage glisse autour, en rond. */
export function contourne(p: V3, r: number, cam: V3): V3 {
  let q = p;
  for (const h of TETES) {
    const v: V3 = [h[0] - cam[0], h[1] - cam[1], h[2] - cam[2]], L = Math.hypot(...v), u: V3 = [v[0] / L, v[1] / L, v[2] / L], w: V3 = [q[0] - cam[0], q[1] - cam[1], q[2] - cam[2]], s = w[0] * u[0] + w[1] * u[1] + w[2] * u[2];
    if (s < 0.4 || s > L + 0.6) continue; const pe: V3 = [w[0] - s * u[0], w[1] - s * u[1], w[2] - s * u[2]], l = Math.hypot(...pe) || 1e-3, z = L / s, R0 = 0.56 + r * z * 1.1, lz = l * z; if (lz > 3 * R0) continue;
    const n = (lz ** 4 + R0 ** 4) ** 0.25, f = mel(1, n / lz, 1 - lisse(borne((s - L) / 0.6))); q = [q[0] + pe[0] * (f - 1), q[1] + pe[1] * (f - 1), q[2] + pe[2] * (f - 1)];
  }
  return q;
}
function tourbillon(d: Donnees, T: number, cam: Cam): { b: Boule[]; l: Lueur[] } {
  const e = E(d), B: Boule[] = [], G: Lueur[] = [], C = ATTENTE, src = FENTE_M(etatBorne(d, T)); if (T < e.jaillit) return { b: B, l: G };
  const n = NB_LUCIOLES + NB_GRANDES;
  for (let i = 0; i < n; i++) {
    const grande = i >= NB_LUCIOLES, j = grande ? i - NB_LUCIOLES : i, a = (k: number) => alea(i * 7.3 + k * 91.7);
    const t0 = e.jaillit + (grande ? 0.1 + 0.1 * j : 1.25 * a(1) ** 1.3), u = T - t0; if (u < 0) continue;
    const y0 = grande ? 0.95 + 2.9 * ((j * 0.618) % 1) : 0.25 + 4.95 * a(2), bas = y0 < 2.5, R = grande ? mel(1.12, 1.62, a(3)) : bas ? mel(0.72, 1.16, a(3)) : mel(0.9, 2.7, a(3) ** 0.8), w = grande ? 0.95 : mel(1.5, 2.5, a(4)) / Math.sqrt(R);
    const an = grande ? 2.2 + (j / NB_GRANDES) * 2 * PI * 2 + w * u : a(5) * 2 * PI + w * u, m = lisse(borne(u / 0.85)), tour: V3 = [C[0] + Math.sin(an) * R, y0 + 0.14 * Math.sin(T * 1.7 + i), C[2] + Math.cos(an) * R];
    let p: V3 = ma(src, tour, m); p[1] += 1.1 * Math.sin(PI * m) * (0.5 + a(6));
    // elles entrent une par une dans la poitrine
    const te = mel(e.entrent, e.entrentF - 0.5, grande ? 0.1 + 0.85 * (j / NB_GRANDES) : a(7)), v = borne((T - te) / 0.5); if (v >= 1) continue;
    const r0 = grande ? 0.33 : mel(0.035, 0.085, a(8)); let r = r0 * (0.4 + 0.6 * k01(u, 0, 0.3));
    if (v > 0) { const q = v * v * (1.6 - 0.6 * v), an2 = an + 1.5 * v, R2 = R * (1 - q); p = [POITRINE[0] + Math.sin(an2) * R2, mel(tour[1], POITRINE[1], q), mel(C[2], POITRINE[2], q) + Math.cos(an2) * R2]; r *= 1 - 0.65 * v; }
    p = contourne(p, r, cam.pos); if (p[1] > PLAF - 0.15 - r) p[1] = PLAF - 0.15 - r;
    if (grande) B.push({ p, r, or: true, sc: DEUX[j % DEUX.length], k: 1, g: j }); else { B.push({ p, r, or: true, k: 1, g: i }); G.push({ p, t: r * 7.5, c: i % 5 === 0 ? "#FFF0C0" : "#FFB43C", k: 0.5 }); }
  }
  const c = k01(T, e.entrent + 0.3, e.entrentF) * (1 - 0.6 * k01(T, e.entrentF, e.entrentF + 0.8)); if (c > 0) G.push({ p: POITRINE, t: 1.5, c: "#FFB84A", k: 0.42 * c });
  return { b: B, l: G };
}

// ------------------------------------------------------------------ Où est chaque boule
export function boules(d: Donnees, T: number, cam: Cam): { b: Boule[]; l: Lueur[] } {
  const e = E(d), p = planDe(d, T), B: Boule[] = [], G: Lueur[] = [], fente = FENTE_M(etatBorne(d, T));
  switch (p) {
    case "gomme": {
      if (T < e.clac) { const k = k01(T, -0.35, e.clac), P = ma(MAIN0, fente, mel(0.36, 0.56, k)); B.push({ p: [P[0], P[1] - 0.1 + 0.02 * Math.sin(T * 30), P[2]], r: 0.42, or: true, sc: "gateau", s: { dir: [fente[0] - MAIN0[0], fente[1] - MAIN0[1], fente[2] - MAIN0[2]], k: mel(1.12, 1.4, k) }, k: 1 }); }
      else if (T < e.avale0) { const k = borne((T - e.clac) / (e.avale0 - e.clac)), P = ma(ma(MAIN0, fente, 0.56), [fente[0] - 0.05, fente[1], fente[2] - 0.12], k * k); B.push({ p: P, r: mel(0.42, 0.18, k * k), or: true, sc: "gateau", s: { dir: [1, 0, 0.3], k: 1 + 0.35 * Math.sin(k * 14) * (1 - k) }, k: 1 }); }
      break;
    }
    case "mini1": { const P = ma([0.75, 1.62, 1.55], fente, 0.48); B.push({ p: P, r: 0.42, or: true, sc: "deux", s: { dir: [fente[0] - 0.75, fente[1] - 1.62, fente[2] - 1.55], k: 1.25 }, k: 1 }); break; }
    case "mini2": B.push({ p: [fente[0], fente[1] + 0.02, fente[2] + 0.12], r: 0.44, or: true, sc: "deux", k: 1 }); break;
    case "trois": RANG.forEach((q, i) => { const a = e.lumieres[i], b = a + 0.42; if (T > e.mains[i] + 0.15 && T < b) B.push({ p: T < a ? [q.vitre[0], q.vitre[1] + 0.3 * k01(T, e.mains[i] + 0.15, a), q.vitre[2]] : vol(T, a, b, [q.vitre[0], q.vitre[1] + 0.3, q.vitre[2]], q.fente, 0.35), r: 0.17 * k01(T, e.mains[i] + 0.1, e.mains[i] + 0.4) * (T > b - 0.1 ? 0.8 : 1), or: false, sc: (["mardi", "ballon", "maths"] as Scene[])[i], k: 1, g: i }); }); break;
    case "petits": if (T > e.donne1 - 0.25 && T < e.avale1) { const h = k01(T, e.donne1 - 0.2, e.donne1 + 0.15); B.push({ p: T < e.donne1 + 0.25 ? [SUR_VITRE[0], VITRE[1] + 0.1 + 0.3 * h, SUR_VITRE[2]] : vol(T, e.donne1 + 0.25, e.avale1, [SUR_VITRE[0], VITRE[1] + 0.4, SUR_VITRE[2]], fente, 0.35), r: 0.24 * h, or: false, sc: "mardi", k: 1 }); } break;
    case "mardi": case "maths": case "brocoli": case "debarras": {
      const i = p === "mardi" ? 0 : p === "maths" ? 1 : 2, a = e.jette[i], b = p === "debarras" || i === 2 ? e.gobe : e.fc(p) - 0.05, h = p === "debarras" ? 1 : k01(T, e.c(p) - 0.12, e.c(p) + 0.12), P0: V3 = [PAUMES[i][0], PAUMES[i][1] + R_PAUME * 0.95 + 0.1 + 0.035 * Math.sin(T * 5), PAUMES[i][2]];
      if (T < b) B.push({ p: T < a ? P0 : vol(T, a, b, P0, fente, i === 1 ? 0.75 : 0.5), r: R_PAUME * mel(0.6, 1, h) * mel(1, 0.6, k01(T, a, b)), or: false, sc: (["mardi", "maths", "brocoli"] as Scene[])[i], k: 1 }); break;
    }
    case "oui": { const h = k01(T, e.sort, e.haut), a: V3 = [VITRE[0], VITRE[1] + 0.2, VITRE[2]], top: V3 = [0.25, 4.05, 0.55], r = mel(0.15, 0.66, h) * mel(1, 0.5, k01(T, e.gobe2 - 0.22, e.gobe2)); if (T > e.sort) B.push({ p: T < e.haut + 0.12 ? ma(a, top, h) : vol(T, e.haut + 0.12, e.gobe2 + 0.02, top, fente, 0), r, or: true, sc: "cabane", k: 1 }); break; }
    case "assis": case "h1": case "h2": case "h3": case "h4": {
      const i = p === "assis" ? 0 : 1 + HEURES.indexOf(p as never), [a, b] = departs(d)[i], h = k01(T, a - 0.25, a + 0.05); if (T > a - 0.25 && T < b) B.push({ p: T < a + 0.08 ? [VITRE[0], VITRE[1] + 0.12 + 0.34 * h, VITRE[2]] : vol(T, a + 0.08, b, [VITRE[0], VITRE[1] + 0.46, VITRE[2]], fente, 0.45), r: 0.3 * h * mel(1, 0.7, k01(T, b - 0.2, b)), or: true, sc: (["cabane", "velo", "rire", "flaque", "genoux"] as Scene[])[i], k: 1 }); break;
    }
    case "paye": { const a = e.paye, b = e.fc("paye") - 0.12, h = k01(T, e.c("paye") - 0.3, a); if (T < b) B.push({ p: T < a ? [VITRE[0], VITRE[1] + 0.12 + 0.36 * h, VITRE[2]] : vol(T, a, b, [VITRE[0], VITRE[1] + 0.48, VITRE[2]], fente, 0.4), r: 0.34 * mel(0.6, 1, h) * mel(1, 0.7, k01(T, b - 0.2, b)), or: true, sc: "deux", k: 1 }); break; }
    case "effet": case "poitrine": { const q = tourbillon(d, T, cam); B.push(...q.b); G.push(...q.l); break; }
    case "cabanes": { const k = 1 - (1 - borne((T - e.roule) / 1.15)) ** 2.4, x = mel(-0.6, 1.3, k), al = k01(T, e.allume, e.allume + 0.35); B.push({ p: [x, 0.21, mel(0.8, 4.2, k)], r: 0.21, or: true, sc: "cabane", k: mel(0.25, 1, al) }); break; }
    default: break;
  }
  for (const b of B) if (b.sc) { const k = b.k ?? 1; G.push({ p: b.p, t: b.r * 2.72 * (b.s ? 1 : 1), c: b.or ? "#FFC04A" : "#CFE6FF", k: 0.85 * k * (b.s && Math.abs(b.s.k - 1) > 0.25 ? 0 : 1), m: 1 }, { p: b.p, t: b.r * (b.or ? 6.5 : 5), c: b.or ? "#FFA832" : "#9CC4FF", k: (b.or ? 0.42 : 0.26) * k }); }
  if (p === "cabanes") for (const g of G) g.t = -g.t;
  return { b: B, l: G };
}

// ------------------------------------------------------------------ Les scènes minuscules (repère : boule de rayon 1, face à nous)
const petit = (L: ListeO, M: M4, x: number, y: number, h: number, habit: string, tete: string, T: number, o: { seau?: boolean; bras?: number; assis?: boolean; g?: number } = {}): void => {
  const b = (p: V3, s: V3, c: string, r?: V3) => bx(L, [x + p[0] * h, y + p[1] * h, p[2] * h + 0.05], [s[0] * h, s[1] * h, s[2] * h], c, "lum", r, M, 0.95, false), q = o.bras ?? 0.5 + 0.5 * Math.sin(T * 6 + (o.g ?? 0));
  if (!o.assis) for (const s of [-1, 1]) b([s * 0.12, 0.12, 0], [0.18, 0.26, 0.2], "#2E4A8A"); else for (const s of [-1, 1]) b([s * 0.13, 0.2, 0.18], [0.18, 0.18, 0.42], "#2E4A8A");
  b([0, 0.42, 0], [0.46, 0.4, 0.3], habit); b([0, 0.8, 0], [0.42, 0.38, 0.38], "#F4C49C"); for (const s of [-1, 1]) { b([s * 0.1, 0.82, 0.2], [0.07, 0.09, 0.03], "#1E1018"); b([s * 0.34, 0.5 + 0.14 * q, 0], [0.13, 0.36, 0.14], habit, [0, 0, s * (0.5 + 1.9 * q)]); }
  b([0, 0.69, 0.2], [0.18, 0.05, 0.03], "#B8403A"); if (o.seau) { cy(L, [x, y + 1.1 * h, 0.05], [0.56 * h, 0.34 * h, 0.52 * h], tete, "lum", undefined, M, 1.0, false); cy(L, [x, y + 0.95 * h, 0.05], [0.64 * h, 0.06 * h, 0.6 * h], tete, "lum", undefined, M, 1.25, false); } else b([0, 1.02, -0.02], [0.46, 0.14, 0.44], tete);
};
const VERT = "#4FD8A8", ORANGE = "#FF8A2E", NOIR = "#2A2030", CHAT = "#9A5A30";
export function scene(L: ListeO, M: M4, sc: Scene, T: number, g = 0): void {
  const b = (p: V3, s: V3, c: string, r?: V3, lum = 0.95) => bx(L, p, s, c, "lum", r, M, lum, false), c = (p: V3, s: V3, k: string, r?: V3, lum = 0.95) => cy(L, p, s, k, "lum", r, M, lum, false), h = Math.sin(T * 5 + g);
  switch (sc) {
    case "gateau": c([0, -0.34, 0], [1.06, 0.34, 0.8], "#FFF2DC"); c([0, -0.16, 0], [1.08, 0.07, 0.82], "#FF7FA0", undefined, 1.1); c([0, -0.52, 0], [1.24, 0.05, 0.96], "#7AD8FF"); b([0.24, -0.36, 0.36], [0.3, 0.3, 0.3], "#8A4A2A", [0, 0.5, 0]); for (let i = 0; i < 4; i++) { const x = -0.36 + i * 0.24; c([x, 0.04, 0], [0.075, 0.34, 0.075], ["#5CE0FF", "#FFD23E", "#7CF08A", "#C89AFF"][i]); sp(L, [x + 0.02 * h, 0.31, 0], [0.12, 0.2, 0.12], "#FFE27A", "lum", undefined, M, 1.8); } return;
    case "mardi": b([0.46, -0.05, -0.1], [0.07, 1.15, 0.07], "#8AA0C0"); b([0.46, 0.46, -0.08], [0.42, 0.26, 0.05], "#2F7AE0", undefined, 1.1); b([0.46, 0.46, -0.04], [0.26, 0.1, 0.03], "#FFFFFF"); b([0, -0.62, 0], [1.2, 0.07, 0.6], "#7A8AA4"); petit(L, M, -0.2, -0.58, 0.72, "#5A7AC0", NOIR, T, { bras: 0.1 }); c([-0.12, 0.46, 0.05], [0.94, 0.08, 0.7], "#E0405A", [0, 0, 0.06 * h]); c([-0.12, 0.55, 0.05], [0.56, 0.12, 0.42], "#E0405A", [0, 0, 0.06 * h]); b([0.06, 0.16, 0.18], [0.04, 0.6, 0.04], "#D8D8E4"); for (let i = 0; i < 9; i++) b([-0.68 + i * 0.17, 0.66 - ((T * 1.6 + i * 0.37) % 1.2), 0.22], [0.026, 0.15, 0.026], "#BFE4FF", undefined, 1.3); return;
    case "maths": { const r: V3 = [0, 0, 0.1 + 0.05 * h]; b([0, 0, 0], [0.92, 1.18, 0.04], "#FFFDF4", r, 1.0); for (let i = 0; i < 5; i++) b([-0.1 + 0.05 * (i % 2), 0.12 - i * 0.15, 0.035], [0.52, 0.035, 0.02], "#8AA4D8", r); b([0.0, 0.36, 0.05], [0.11, 0.05, 0.03], "#E02A48", [0, 0, 0.6], 1.2); chiffre(L, M, "4", -0.2, 0.38, "#E02A48"); chiffre(L, M, "20", 0.24, 0.32, "#E02A48"); for (const s of [-1, 1]) b([0.22, -0.34, 0.06], [0.5, 0.07, 0.03], "#E02A48", [0, 0, s * 0.7], 1.2); return; }
    case "brocoli": c([0, -0.34 + 0.03 * h, 0], [0.32, 0.52, 0.3], "#A8D86A", [0, 0, 0.08]); for (const [x, y, s] of [[-0.3, 0.05, 0.5], [0.3, 0.05, 0.5], [0, 0.28, 0.6], [-0.18, 0.32, 0.42], [0.22, 0.32, 0.42], [0, 0.04, 0.5]]) sp(L, [x, y + 0.03 * h, 0.06], [s, s * 0.9, s], y > 0.1 ? "#4EB848" : "#379A3E", "lum", undefined, M, 0.95); for (const s of [-1, 1]) b([s * 0.09, -0.2 + 0.03 * h, 0.18], [0.06, 0.09, 0.04], "#1E2A14"); c([0, -0.66, 0], [1.1, 0.06, 0.8], "#F0F4FF"); return;
    case "cabane": b([0, -0.56, -0.05], [1.3, 0.09, 0.6], "#B06A34"); for (const s of [-1, 1]) b([s * 0.58, -0.06, -0.1], [0.1, 1.0, 0.1], "#9A5628", [0, 0, s * 0.05]); b([0, 0.5, 0], [1.4, 0.12, 0.62], "#C87A3C", [0, 0, 0.13]); b([-0.02, 0.63, -0.02], [1.0, 0.1, 0.5], "#A8622C", [0, 0, -0.07]); petit(L, M, -0.26, -0.52, 0.62, VERT, "#3E9BFF", T, { seau: true, g }); petit(L, M, 0.27, -0.52, 0.62, ORANGE, "#FFD23E", T, { seau: true, g: g + 2.4 }); return;
    case "velo": { const a = T * 5; for (const x of [-0.38, 0.38]) { c([x, -0.42, 0], [0.5, 0.05, 0.5], "#2A2A3A", [PI / 2, 0, 0]); c([x, -0.42, 0.02], [0.36, 0.05, 0.36], "#CFE0F0", [PI / 2, 0, 0]); for (let i = 0; i < 2; i++) b([x, -0.42, 0.055], [0.04, 0.4, 0.02], "#5A6A84", [0, 0, -a + i * 1.57]); } b([0, -0.24, 0], [0.62, 0.07, 0.07], "#E8364E", [0, 0, 0.18]); petit(L, M, 0.08, -0.2, 0.62, VERT, NOIR, T, { assis: true, bras: 0.2 }); petit(L, M, -0.36, -0.12, 0.58, ORANGE, CHAT, T, { assis: true, bras: 0.9 + 0.1 * h }); return; }
    case "genoux": b([0, -0.56, 0], [1.3, 0.08, 0.6], "#7CB04A"); petit(L, M, -0.3, -0.56, 0.78, VERT, NOIR, T, { assis: true, bras: 0.15 }); petit(L, M, 0.3, -0.56, 0.78, ORANGE, CHAT, T, { assis: true, bras: 0.15 }); for (const x of [-0.4, -0.2, 0.2, 0.4]) b([x, -0.38, 0.38], [0.13, 0.13, 0.05], "#58C8F8", undefined, 1.35); return;
    case "flaque": c([0, -0.52, 0.05], [1.25, 0.05, 0.75], "#58B8F0"); petit(L, M, -0.28, -0.44 + 0.18 * Math.abs(h), 0.7, VERT, NOIR, T, { bras: 0.9 }); petit(L, M, 0.28, -0.44 + 0.18 * Math.abs(Math.cos(T * 5 + g)), 0.7, ORANGE, CHAT, T, { bras: 0.9 }); for (let i = 0; i < 7; i++) sp(L, [-0.6 + i * 0.2, -0.36 + 0.34 * Math.abs(Math.sin(T * 5 + i)), 0.3], [0.09, 0.12, 0.09], "#CFF0FF", "lum", undefined, M, 1.3); return;
    case "rire": b([0, -0.36, 0.2], [1.24, 0.08, 0.4], "#D8A060"); for (const s of [-1, 1]) b([s * 0.5, -0.55, 0.2], [0.07, 0.36, 0.3], "#8A94A8"); petit(L, M, -0.28, -0.5 + 0.03 * h, 0.78, VERT, NOIR, T * 1.6, { bras: 0.3 + 0.3 * Math.abs(h) }); petit(L, M, 0.28, -0.5 - 0.03 * h, 0.78, ORANGE, CHAT, T * 1.6, { bras: 0.4 + 0.3 * Math.abs(h) }); b([0, 0.5, -0.2], [1.0, 0.34, 0.03], "#2E6A50"); return;
    case "ballon": b([0, -0.56, 0], [1.2, 0.07, 0.6], "#7CB04A"); petit(L, M, -0.3, -0.52, 0.76, VERT, NOIR, T, { bras: 0.4 }); sp(L, [0.32, -0.3 + 0.4 * Math.abs(h), 0.1], [0.34, 0.34, 0.34], "#FF6A5A", "lum", undefined, M, 1.1); return;
    case "deux": b([0, -0.6, 0], [1.24, 0.09, 0.6], "#A8622C"); petit(L, M, -0.3, -0.56, 0.86, VERT, "#3E9BFF", T, { seau: true, g }); petit(L, M, 0.31, -0.56, 0.86, ORANGE, "#FFD23E", T, { seau: true, g: g + 2 }); return;
  }
}
const chiffre = (L: ListeO, M: M4, s: string, x0: number, y: number, c: string): void => { [...s].forEach((q, i) => { const x = x0 + (i - (s.length - 1) / 2) * 0.2, S: Array<[number, number, number, number]> = q === "4" ? [[-0.06, 0.06, 0.04, 0.13], [0.06, 0, 0.04, 0.26], [0, 0, 0.14, 0.04]] : q === "2" ? [[0, 0.12, 0.14, 0.04], [0.06, 0.06, 0.04, 0.12], [0, 0, 0.14, 0.04], [-0.06, -0.06, 0.04, 0.12], [0, -0.12, 0.14, 0.04]] : [[0, 0.12, 0.14, 0.04], [0, -0.12, 0.14, 0.04], [-0.06, 0, 0.04, 0.26], [0.06, 0, 0.04, 0.26]]; for (const [a, b, w, h] of S) bx(L, [x + a, y + b, 0.05], [w, h, 0.03], c, "lum", undefined, M, 1.2, false); }); };

/** Repère d'une boule tournée vers la caméra. */
export function repereBoule(b: Boule, cam: V3): M4 {
  const ry = Math.atan2(cam[0] - b.p[0], cam[2] - b.p[2]), rx = -Math.atan2(cam[1] - b.p[1], Math.hypot(cam[0] - b.p[0], cam[2] - b.p[2])) * 0.6;
  return tr(tr(null, b.p, [0, ry, 0]), [0, 0, 0], [rx, 0, 0], b.r);
}
export function dessineBoule(L: ListeO, b: Boule, T: number, cam: V3): void {
  if (!b.sc) { sp(L, b.p, [b.r * 2, b.r * 2, b.r * 2], "#FFD27A", "lum", undefined, null, 1.5); return; }
  const M = repereBoule(b, cam); let kx = 1, ky = 1;
  if (b.s && Math.abs(b.s.k - 1) > 0.02) { // étirée à l'écran, le long du fil
    kx = b.s.k; ky = 1 / Math.sqrt(b.s.k);
  }
  sp(L, [0, 0, 0], [2.0 * kx, 2.0 * ky, 2.0 * ky], b.or ? "#FFCB66" : "#DCEBFF", "verre", undefined, M);
  scene(L, tr(M, [0, 0.03, 0], undefined, [0.86 * Math.sqrt(kx), 0.86 * ky, 0.86]), b.sc, T, b.g ?? 0);
}
/** Le chewing-gum de lumière : un fil de perles, épais aux bouts, fin au milieu, qui pend un peu ; `lache` : il a claqué, chaque bout se rétracte. */
export function gomme(L: ListeO, G: Lueur[], a: V3, b: V3, T: number, o: { mou?: number; lache?: number } = {}): void {
  const n = 46, la = o.lache ?? 0;
  for (let i = 0; i <= n; i++) {
    const u = i / n; if (la > 0 && u > 0.5 * (1 - la) && u < 1 - 0.5 * (1 - la)) continue;
    const bord = Math.min(u, 1 - u), e = 0.075 + 0.17 * Math.exp(-bord * 11) + 0.012 * Math.sin(u * 40 + T * 24), p = ma(a, b, u); p[1] -= (o.mou ?? 0.16) * 4 * u * (1 - u) * (1 - la) - 0.05 * Math.sin(T * 34 + u * 7) * la;
    sp(L, p, [e, e, e], i % 3 ? "#FFCE62" : "#FFE6A4", "lum", undefined, null, 1.25); if (i % 6 === 0) G.push({ p, t: e * 5, c: "#FFA832", k: 0.22 });
  }
}
void tube; void fen; void EC; void EN; void MINI2; void S; void FENTE;
