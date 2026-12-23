/** Aides du lieu « epreuves » : acteurs debout ou assis, gants lisses, ceinture polie, public en blocs, flamme, sac, objets d'époque. PUR. */
import type * as THREE from "three";
import { nuance } from "../../../atelier/decors";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { acteur, F, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { texHalo, texHaloChaud } from "../../../atelier/toile";
import { PI, alea, borne, debout, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, plante, regarde } from "../../../physique/mouvement";
export { F, acteur, PI, alea, borne, k01, lisse, mel, pt, tr, bx, cy, pq, sp, tube, nuance };
export type { ActeurM, Face, Style, Fam, ListeO, V3, M4, Mb, Pose };
export type Cam3 = { pos: V3; look: V3; fov: number };

// ------------------------------------------------------------------ Acteurs
export type Opt = { g?: number; regard?: V3; bg?: Mb; bd?: Mb; torse?: number; roulis?: number; y?: number; tete?: [number, number, number]; ecart?: number } & Partial<ActeurM>;
/** Debout, pieds plantés, qui respire et regarde quelque chose. */
export function tient(id: string, p: V3, ry: number, ech: number, style: Style, face: Face, T: number, o: Opt = {}): ActeurM {
  const { g = 0, regard, bg, bd, torse, roulis, y, tete, ecart, ...r } = o, b = debout(T, g), s = Math.sin(T * 1.7 + g);
  const pose = plante(p, ry, ech, { ...b, y: (y ?? 0) - 0.015, torse: (torse ?? 0.02) + 0.012 * s, roulis: roulis ?? 0, tete: tete ?? (regard ? regarde(p, ry, ech, regard) : [0, 0, 0]), bg: bg ?? b.bg, bd: bd ?? b.bd }, ecart);
  return acteur(id, p, ry, ech, pose, style, face, r);
}
/** Assis sur une assise à `h` ; `p` = point du sol sous le bassin. */
export function assis(id: string, p: V3, ry: number, ech: number, h: number, style: Style, face: Face, T: number, o: Opt = {}): ActeurM {
  const { g = 0, regard, bg, bd, torse, tete, roulis: _r, y: _y, ecart: _e, ...r } = o, b = assisSur(T, h, ech, g);
  return acteur(id, p, ry, ech, { ...b, torse: torse ?? b.torse, tete: tete ?? (regard ? regarde([p[0], p[1] - 0.65, p[2]], ry, ech, regard) : b.tete), bg: bg ?? b.bg, bd: bd ?? b.bd }, style, face, { posture: "assis", ...r });
}
export const crie = (T: number, g: number): 0 | 1 | 2 => ([2, 1, 2, 2, 1, 2] as const)[Math.floor(T * 6 + g * 2.3) % 6];

const B1 = "#8E5E40", B2 = "#7A5038", B3 = "#A9714A", B4 = "#5E3C2A", C1 = "#F0C8A4", C2 = "#E8B48C", C3 = "#D8A070";
export const QUI = {
  sergent: { peau: C2, poil: "#6A5440", iris: "#4A6A8A", coupe: "degrade", tenue: "chemise", haut: "#7C7A5A", bas: "#5E5C44", pied: "#1E1A16", c2: "#6A684A", c3: "#4A4834", acc: ["cravate"], carrure: 1.06 } as Style,
  officier: { peau: C1, poil: "#9A958E", iris: "#5A6A7A", coupe: "court", tenue: "costume", haut: "#6A6A50", bas: "#5E5C44", pied: "#1E1A16", c2: "#FFFFFF", c3: "#3E3C2C", acc: ["cravate", "lunettes"], carrure: 1.08 } as Style,
  policier: { peau: "#EBC09C", poil: "#4A3A2E", iris: "#4A6A8A", coupe: "court", tenue: "chemise", haut: "#4A5E86", bas: "#22304E", pied: "#16161A", c2: "#3A4E76", c3: "#1E2C4C", acc: ["casquette", "cravate"], carrure: 1.1 } as Style,
  policier2: { peau: C3, poil: "#2A1E18", coupe: "court", tenue: "chemise", haut: "#4A5E86", bas: "#22304E", pied: "#16161A", c2: "#3A4E76", c3: "#1E2C4C", acc: ["casquette", "cravate"], carrure: 1.06 } as Style,
  agent: { peau: C1, poil: "#5A4030", iris: "#5A6A5A", coupe: "degrade", tenue: "costume", haut: "#4A4640", bas: "#3E3A36", pied: "#1A1614", c2: "#FFFFFF", c3: "#4A5A5A", acc: ["cravate", "lunettes"], carrure: 1.06 } as Style,
  juge: { peau: C1, poil: "#D8D4CC", iris: "#5A6A7A", coupe: "court", tenue: "manteau", haut: "#1C1A20", bas: "#1C1A20", pied: "#121216", c2: "#F4F0E8", c3: "#121216", acc: ["lunettes"], carrure: 1.16 } as Style,
  avocat: { peau: C2, poil: "#3A2A1E", iris: "#3A5A4A", coupe: "court", tenue: "costume", haut: "#4E5A6E", bas: "#465062", pied: "#1A1614", c2: "#FFFFFF", c3: "#8A3A3A", acc: ["cravate", "lunettes"] } as Style,
  officiel: { peau: C2, poil: "#E2DED6", iris: "#4A6A8A", coupe: "couronne", tenue: "costume", haut: "#2E4A3E", bas: "#4A4640", pied: "#1A1614", c2: "#FFFFFF", c3: "#C8A04A", acc: ["cravate"], carrure: 1.1 } as Style,
  relais: { peau: C1, poil: "#7A4E2E", iris: "#3E6A8A", coupe: "queue", tenue: "tshirt", haut: "#FBFBF8", bas: "#F2F2EE", pied: "#FFFFFF", c2: "#EDEDE8", c3: "#F2C23C" } as Style,
  infirmiere: { peau: B3, poil: "#1E1614", iris: "#3A2416", coupe: "chignon", tenue: "blouse", haut: "#BFE0DC", bas: "#8FC0BC", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#E88A6A" } as Style,
};
/** Jeunes appelés de 1967 : chemises unies, coupes courtes. */
export function appele(i: number): Style {
  const P = [C1, B2, C2, C3, B3, C1, B4, C2], Q = ["#6A4A30", "#17110F", "#3A2A1E", "#2A1E18", "#17110F", "#B8935A", "#120E0C", "#8A5E34"], H = ["#A8B0B4", "#8E8674", "#7E8E9E", "#B4A68E", "#8A9A8A", "#9A8E9A", "#A09078", "#7A8896"];
  return { peau: P[i % 8], poil: Q[i % 8], coupe: (["court", "degrade", "meche", "court", "degrade", "court", "court", "boucles"] as const)[i % 8], tenue: (["chemise", "tshirt", "chemise", "veste", "pull", "chemise", "chemise", "tshirt"] as const)[i % 8], haut: H[i % 8], bas: ["#4A4E58", "#5A5448", "#3E4A62"][i % 3], pied: "#2A2622", c2: nuance(H[i % 8], 1.2), c3: "#5A5A5A" };
}
/** Boxeurs de quartier : tous différents, tous sérieux. */
export function voisin(i: number): Style {
  const P = [B2, C2, B4, C3, B1, B3], pe = P[i % 6];
  return { peau: pe, poil: ["#141010", "#4A2E1C", "#120E0C", "#2A1E18", "#1A1210", "#17110F"][i % 6], iris: "#2E1C12", coupe: (["afro", "court", "degrade", "meche", "boucles", "court"] as const)[i % 6], tenue: i % 3 === 1 ? "maillot" : "boxe", haut: i % 3 === 1 ? "#D8D0BE" : pe, bas: ["#C8862E", "#2E5A4A", "#3A4A8A", "#8A2A34", "#5A5A60", "#C8C0AE"][i % 6], c2: ["#2A2A30", "#F0E8D8", "#E8C050", "#F0E8D8", "#E8C050", "#2A2A30"][i % 6], pied: i % 2 ? "#1E1E22" : "#E8E2D6", c3: ["#8E2A22", "#5A3A22", "#2A4A7A", "#7E1A1E", "#4A2A1E", "#2E5A3A"][i % 6], court: true, acc: ["gants"], carrure: [1.12, 1.0, 1.2, 1.05, 1.1, 0.98][i % 6] };
}
/** Enfants de l'hôpital. */
export const ENFANTS: Style[] = [
  { peau: C1, poil: "#8A5E34", iris: "#4A7A9A", coupe: "chauve", tenue: "pyjama", haut: "#8EC4E8", bas: "#8EC4E8", pied: "#F2C23C", c2: "#FFFFFF", c3: "#D8343E", acc: ["gants"] },
  { peau: B1, poil: "#1E1614", iris: "#3A2416", coupe: "tresses", tenue: "pyjama", haut: "#F2B0C0", bas: "#F2B0C0", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#F2C23C" },
  { peau: C3, poil: "#2A1E18", iris: "#3A2A1E", coupe: "chauve", tenue: "pyjama", haut: "#F2D27A", bas: "#F2D27A", pied: "#E8604A", c2: "#FFFFFF", c3: "#4A8AC0", acc: ["bonnet"] },
  { peau: C2, poil: "#B8743A", iris: "#4A8A5A", coupe: "couettes", tenue: "pyjama", haut: "#B4DCA8", bas: "#B4DCA8", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#8A6AC0" },
  { peau: B4, poil: "#120E0C", iris: "#2A1A10", coupe: "court", tenue: "pyjama", haut: "#C8B4E8", bas: "#C8B4E8", pied: "#F2C23C", c2: "#FFFFFF", c3: "#E8604A" },
];

// ------------------------------------------------------------------ Gants lisses
/** Un gant dans le repère du coude (main vers −y). */
export function gant(L: ListeO, k: M4, s: 1 | -1, c: string): void {
  sp(L, [0, -0.53, 0.03], [0.55, 0.52, 0.59], c, "lisse", undefined, k);
  sp(L, [-s * 0.215, -0.43, 0.17], [0.19, 0.33, 0.23], nuance(c, 1.1), "lisse", [0.35, 0, s * 0.12], k);
  cy(L, [0, -0.53, 0.03], [0.558, 0.016, 0.598], nuance(c, 0.6), "lisse", [0.12, 0, 0], k, undefined, false);
  bx(L, [0, -0.29, 0], [0.43, 0.19, 0.44], "#E2DCCE", "mat", undefined, k, undefined, false); bx(L, [0, -0.29, 0], [0.44, 0.05, 0.45], c, "lisse", undefined, k, undefined, false);
}
const sans = new WeakMap<Style, Style>();
/** Remplace les gants du moteur par des gants lisses ; pose et physique inchangées. */
export function ganter(a: ActeurM): ActeurM {
  if (!a.style.acc?.includes("gants")) return a;
  let st = sans.get(a.style);
  if (!st) sans.set(a.style, (st = { ...a.style, acc: a.style.acc.filter((x) => x !== "gants") }));
  const c = a.style.c3 ?? "#B8262E", plus = a.plus;
  return { ...a, style: st, plus: (L, sq, T) => { gant(L, sq.coudeG, 1, c); gant(L, sq.coudeD, -1, c); plus?.(L, sq, T); } };
}
/** Bandes de coton aux mains (entraînement). */
export const bandes = (L: ListeO, sq: { coudeG: M4; coudeD: M4 }): void => { for (const k of [sq.coudeG, sq.coudeD]) { bx(L, [0, -0.41, 0.01], [0.345, 0.16, 0.355], "#EDE6D6", "tissu", undefined, k, undefined, false); bx(L, [0, -0.3, 0], [0.36, 0.05, 0.37], "#D8CFBA", "tissu", undefined, k, undefined, false); } };
/** Paire de gants pendus par les lacets : accroche en `p`, sortie vers +z du repère tourné de `ry`. `chute` 0..1 : les gants descendent au bout des lacets. */
export function paire(L: ListeO, p: V3, ry: number, bal: number, c = "#8E1E22", e = 1, chute = 1): void {
  const M0 = tr(null, p, [0, ry, 0], e);
  for (const s of [-1, 1] as const) {
    const a = bal + s * 0.03, l = mel(0.45, 0.62, chute), Q = tr(M0, [0, 0, 0.13], [0.05, 0, a]), x = s * 0.21;
    tube(L, pt(Q, [s * 0.02, 0, -0.06]), pt(Q, [x, -l, 0]), 0.026 * e, "#EDE6D6", "tissu"); tube(L, pt(Q, [-s * 0.02, 0, -0.06]), pt(Q, [x + s * 0.07, -l, 0.04]), 0.026 * e, "#EDE6D6", "tissu");
    gant(L, tr(Q, [x, -l + 0.24, 0], [0.05, s * 0.5, s * 0.06 - a * 0.3], 0.92), s, c);
  }
}

/** Ceinture de champion : or clair et poli, cabochon rouge, ni inscription ni emblème. `M` = centre, face vers +z. */
export function ceinture(L: ListeO, M: M4, e = 1): void {
  const R: V3 = [PI / 2, 0, 0];
  bx(L, [0, 0, -0.02 * e], [1.5 * e, 0.3 * e, 0.06 * e], "#8E2430", "lisse", undefined, M, undefined, false);
  for (const [z, d, h, c] of [[0.025, 0.64, 0.07, "#C98F22"], [0.05, 0.57, 0.06, "#F2BE3C"], [0.075, 0.37, 0.06, "#C98F22"], [0.085, 0.33, 0.06, "#FFEDB8"], [0.095, 0.2, 0.06, "#D89A2A"]] as const) cy(L, [0, 0, z * e], [d * e, h * e, d * e], c, "lisse", R, M, undefined, false);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; bx(L, [Math.cos(a) * 0.232 * e, Math.sin(a) * 0.232 * e, 0.082 * e], [0.075 * e, 0.022 * e, 0.012 * e], "#FFE391", "lisse", [0, 0, a], M, undefined, false); }
  sp(L, [0, 0, 0.12 * e], [0.14 * e, 0.14 * e, 0.07 * e], "#B4202A", "lisse", undefined, M);
  for (const s of [-1, 1]) { bx(L, [s * 0.48 * e, 0, 0.02 * e], [0.27 * e, 0.25 * e, 0.06 * e], "#F2BE3C", "lisse", undefined, M, undefined, false); bx(L, [s * 0.48 * e, 0, 0.05 * e], [0.18 * e, 0.16 * e, 0.02 * e], "#FFE391", "lisse", undefined, M, undefined, false); }
}
/** Médaille d'or polie : disque au centre du repère, face vers +z. */
export function disqueOr(L: ListeO, M: M4 | null, p: V3, d: number, r?: V3): void {
  const N = tr(M, p, r);
  for (const [z, k, h, c] of [[0, 1, 0.14, "#C98F22"], [0.02, 0.9, 0.14, "#F2BE3C"], [0.035, 0.66, 0.14, "#FFDF86"], [0.045, 0.58, 0.14, "#F2BE3C"]] as const) cy(L, [0, 0, z * d * 2], [d * k, d * h, d * k], c, "lisse", [PI / 2, 0, 0], N, undefined, false);
  for (let i = 0; i < 5; i++) { const a = PI / 2 + (i * 2 * PI) / 5; bx(L, [Math.cos(a) * 0.12 * d, Math.sin(a) * 0.12 * d, 0.17 * d], [0.24 * d, 0.07 * d, 0.03 * d], "#FFF0BE", "lisse", [0, 0, a], N, undefined, false); }
}
/** Ruban bleu autour du cou et médaille sur la poitrine, dans le repère du buste. `k` : 0 = tenu au-dessus de la tête, 1 = posé. */
export function rubanPorte(L: ListeO, T0: M4, w: number): void {
  const zf = 0.26 * w;
  for (const s of [-1, 1]) { bx(L, [s * 0.17, 0.76, zf + 0.05], [0.11, 0.5, 0.03], "#2E5AA8", "tissu", [0, 0, -s * 0.36], T0, undefined, false); bx(L, [s * 0.26, 1.0, 0.02], [0.11, 0.05, 0.58 * w], "#2E5AA8", "tissu", undefined, T0, undefined, false); }
  disqueOr(L, T0, [0, 0.44, zf + 0.07], 0.42);
}

// ------------------------------------------------------------------ Public en blocs (trois niveaux de détail)
export type Place = { p: V3; ry: number; q: number; n: number };
/** Rangs droits : `c` = milieu du premier rang, `ry` = direction du regard. */
export function rangs(o: { c: V3; ry: number; rangs: number; par: number; pas?: number; prof?: number; h?: number; nuit?: number; g?: number; vide?: (x: number, z: number) => boolean }): Place[] {
  const P: Place[] = [], M = tr(null, o.c, [0, o.ry, 0]), pas = o.pas ?? 1.02;
  for (let i = 0; i < o.rangs; i++) for (let j = 0; j < o.par; j++) {
    const q = i * 97 + j * 13 + (o.g ?? 0), p = pt(M, [(j - (o.par - 1) / 2) * pas + (alea(q * 3) - 0.5) * 0.2, i * (o.h ?? 0), -i * (o.prof ?? 1.05)]);
    if (alea(q) < 0.04 || o.vide?.(p[0], p[2])) continue;
    P.push({ p, ry: o.ry, q, n: 1 - (o.nuit ?? 0.3) * (i / Math.max(1, o.rangs - 1)) });
  }
  return P;
}
const PEAUX = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#5E3C2A", "#E8B48C"], POILS = ["#1E1614", "#1E1614", "#3A2A1E", "#8A5E34", "#B8B0A4"];
export type SpecPublic = { teintes: string[]; energie: number; k?: number; costume?: number; chapeau?: number; pres?: number; garde?: number; /** petites lumières tenues à la main */ lampes?: number; /** décalage vertical : assis */ assis?: boolean };
export function public3(L: ListeO, T: number, P: Place[], cam: Cam3, o: SpecPublic): void {
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], l = Math.hypot(...f) || 1, k0 = o.k ?? 1, en = o.energie, pres = o.pres ?? 15;
  const cosM = Math.cos(Math.atan(Math.tan((cam.fov * PI) / 360) * 2.04) + 0.07);
  for (const s of P) {
    const dx = s.p[0] - cam.pos[0], dy = s.p[1] + 1 - cam.pos[1], dz = s.p[2] - cam.pos[2], D = Math.hypot(dx, dy, dz);
    if (D < (o.garde ?? 2.4) || (D > 4 && (dx * f[0] + dy * f[1] + dz * f[2]) / (D * l) < cosM)) continue;
    const q = s.q, a = alea(q * 1.7), b = alea(q * 3), nu = s.n * k0, saut = Math.max(0, Math.sin(T * (4.2 + 3 * b) + q)) * en, db = en > 0.55 ? Math.min(1, (en - 0.55) * 3.2) : 0;
    const N = tr(null, [s.p[0], s.p[1] + 0.26 * saut + 0.4 * db, s.p[2]], [0, s.ry + (alea(q * 7) - 0.5) * 0.4, 0.05 * en * Math.sin(T * 3 + q)], 0.9 + 0.16 * a);
    const haut = nuance(o.teintes[Math.floor(alea(q * 5) * o.teintes.length)], nu), peau = nuance(PEAUX[Math.floor(alea(q * 11) * 6)], nu), poil = nuance(POILS[Math.floor(alea(q * 17) * 5)], nu), leve = alea(q * 19) < en * 0.8;
    const B = (p: V3, d: V3, c: string, fam: Fam = "sans", r?: V3) => bx(L, p, d, c, fam, r, N, undefined, false);
    B([0, 0.62 - 0.2 * db, 0], [0.64, 0.85 + 0.4 * db, 0.42], haut, "tissu"); B([0, 1.32, 0.02], [0.54, 0.54, 0.52], peau, "peau");
    if (alea(q * 29) < (o.chapeau ?? 0)) { B([0, 1.58, 0.02], [0.82, 0.06, 0.82], nuance("#3A322C", nu)); B([0, 1.72, 0], [0.56, 0.26, 0.56], nuance("#3A322C", nu)); }
    else { B([0, 1.6, -0.03], [0.58, 0.16, 0.58], poil); if (alea(q * 31) < 0.36) B([0, 1.26, -0.27], [0.62, 0.62, 0.14], poil); }
    if (D < pres) {
      for (const c of [-1, 1]) { B([c * 0.12, 1.36, 0.285], [0.075, 0.1, 0.02], "#1A1412"); B([c * 0.12, 1.45, 0.285], [0.12, 0.03, 0.02], poil); }
      B([0, 1.18, 0.285], en > 0.55 ? [0.2, 0.12 + 0.05 * saut, 0.02] : [0.17, 0.03, 0.02], en > 0.55 ? "#5A1A1A" : "#7A3A30");
      if (alea(q * 41) < (o.costume ?? 0)) { B([0, 0.82, 0.215], [0.22, 0.42, 0.02], nuance("#F4F0E6", nu)); B([0, 0.8, 0.23], [0.07, 0.4, 0.02], nuance(alea(q * 43) > 0.5 ? "#7A1E28" : "#22262E", nu)); }
    }
    if (D < 26 || leve) for (const c of [-1, 1]) B([c * 0.41, leve ? 1.38 + 0.14 * saut : 0.62, leve ? 0.05 : 0.12], [0.17, 0.66, 0.18], leve ? peau : haut, "tissu", [leve ? 0 : -0.35, 0, -c * (leve ? 0.22 : 0.05)]);
    if (o.lampes && alea(q * 53) < o.lampes) bx(L, [0.42, leve ? 1.84 + 0.14 * saut : 1.1, 0.32], [0.1, 0.14, 0.1], "#FFE9B0", "lum", undefined, N, 1.5 + 0.5 * Math.sin(T * 5 + q), false);
  }
}

// ------------------------------------------------------------------ Feu et lumière
const q20 = (x: number) => Math.round(x * 20) / 20;
/** Halo additif doux tourné vers la caméra. */
export function halo(L: ListeO, p: V3, e: number, cam: V3, op: number, chaud = true, brut = 0.9): void {
  const o = q20(op); if (o < 0.05) return;
  L.p.push({ m: tr(null, p, [Math.atan2(p[1] - cam[1], Math.hypot(cam[0] - p[0], cam[2] - p[2])), Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], [e, e, 1], "YXZ"), tex: chaud ? texHaloChaud() : texHalo(), alpha: true, additif: true, opac: o, brut });
}
/** Flamme en blocs : langues qui montent, cœur clair, pointes rouges. `p` = base, `h` = hauteur, `l` = largeur. */
export function flamme(L: ListeO, T: number, p: V3, h: number, l: number, o: { n?: number; g?: number; vite?: number; penche?: number; M?: M4 | null; lum?: number } = {}): void {
  const n = Math.round((o.n ?? 26) * 1.6), g = o.g ?? 0, v = o.vite ?? 1.9, lu = o.lum ?? 1;
  for (let i = 0; i < n; i++) {
    const x = alea(g + i * 3) + T * v * (0.75 + 0.5 * alea(g + i * 7)), u = x - Math.floor(x), k = Math.floor(x) * 17 + i, a = alea(g + k * 5) * 2 * PI, r = 0.5 * l * Math.sqrt(alea(g + k * 11)) * (1 - u) ** 0.75;
    const e = l * 0.33 * (1 - u) ** 0.8 * (0.6 + 0.6 * alea(k * 13)) + 0.012 * l, dx = Math.sin(a) * r + 0.1 * l * Math.sin(T * 9 + i + u * 5) * u + (o.penche ?? 0) * u * u * h, dz = Math.cos(a) * r + 0.08 * l * Math.cos(T * 7.3 + i) * u;
    const c = r < 0.14 * l && u < 0.34 ? "#FFE69A" : u < 0.26 + 0.12 * alea(k * 19) ? "#FFAE28" : u < 0.62 ? "#FF7A18" : "#EE4416";
    bx(L, [p[0] + dx, p[1] + u * h, p[2] + dz], [e, e * (1.3 + 1.1 * u), e], c, "lum", [0, a + T * 2, 0.5 * Math.sin(T * 5 + i)], o.M ?? null, lu * (c === "#FFE69A" ? 1.5 : c === "#FFAE28" ? 1.3 : 1.35), false);
  }
}
/** Étincelles qui montent d'un feu en tournoyant. */
export function etincelles(L: ListeO, T: number, p: V3, s: [number, number], h: number, n: number, o: { v?: number; e?: number; g?: number; vent?: number } = {}): void {
  for (let i = 0; i < n; i++) {
    const q = (o.g ?? 0) + i, x = alea(q * 3) + T * (o.v ?? 0.5) * (0.6 + 0.8 * alea(q * 5)), u = x - Math.floor(x), k = Math.floor(x) * 31 + q, e = (o.e ?? 0.09) * (0.5 + 0.8 * alea(k * 3)) * (1 - u * 0.7);
    bx(L, [p[0] + (alea(k * 7) - 0.5) * s[0] * (1 + u) + 0.5 * Math.sin(T * 2.3 + q) * u + (o.vent ?? 0) * u * h, p[1] + u * h, p[2] + (alea(k * 11) - 0.5) * s[1] * (1 + u) + 0.4 * Math.cos(T * 2 + q) * u], [e, e, e], u < 0.4 ? "#FFD27A" : "#FF8A2E", "lum", [T * 3 + q, q, 0], null, 1.9 * (1 - u) + 0.2, false);
  }
}
/** Feu d'artifice discret au loin : boule de points qui s'ouvre puis retombe. */
export function fusee(L: ListeO, T: number, t0: number, p: V3, r: number, c: string, g = 0): void {
  const u = (T - t0) / 1.9; if (u < 0 || u > 1) return;
  const R = r * (1 - (1 - Math.min(1, u * 1.5)) ** 3);
  for (let i = 0; i < 64; i++) { const a = alea(g + i * 3) * 2 * PI, b = Math.asin(2 * alea(g + i * 5) - 1), k = 0.75 + 0.3 * alea(g + i * 7), e = 0.028 * r * (1 - u); bx(L, [p[0] + Math.cos(a) * Math.cos(b) * R * k, p[1] + Math.sin(b) * R * k - 0.35 * r * u * u, p[2] + Math.sin(a) * Math.cos(b) * R * k], [e, e * 1.6, e], i % 5 ? c : "#FFF6DC", "lum", undefined, null, 1.7 * (1 - u) ** 0.6, false); }
}
/** Volutes ou poussière au ras du sol, soulevées à `t0`. */
export function nuage(L: ListeO, T: number, t0: number, p: V3, l: number, tex: THREE.Texture, cam: V3, o: { n?: number; e?: number; op?: number; v?: number; brut?: number } = {}): void {
  const u = T - t0; if (u < 0 || u > 2.6) return;
  for (let i = 0; i < (o.n ?? 14); i++) {
    const x = (alea(i * 3) - 0.5) * l, v = (o.v ?? 2.6) * (0.4 + 0.8 * alea(i * 5)), d = v * (1 - Math.exp(-u * 1.7)) / 1.7, e = (o.e ?? 1.6) * (0.5 + 0.7 * alea(i * 7)) * (0.5 + 0.9 * u), q: V3 = [p[0] + x * (1 + 0.15 * u), p[1] + e * 0.22 + 0.25 * u * alea(i * 9), p[2] + d];
    if (Math.hypot(q[0] - cam[0], q[2] - cam[2]) < 2.2) continue;
    L.p.push({ m: tr(null, q, [0, Math.atan2(cam[0] - q[0], cam[2] - q[2]), i], [e, e * 0.7, 1]), tex, alpha: true, opac: q20((o.op ?? 0.45) * Math.max(0, 1 - u / 2.4) * Math.min(1, u * 9)), brut: o.brut ?? 0.7 });
  }
}

// ------------------------------------------------------------------ Objets
/** Sac de frappe pendu : accroche en `p` (haut), balancements `bal` (gauche-droite) et `bal2` (avant-arrière). */
export function sac(L: ListeO, p: V3, bas: number, bal: number, bal2: number, c = "#7A3A2A", l = 1.9): void {
  const M = tr(null, p, [bal2, 0, bal]), d = p[1] - bas - l;
  tube(L, pt(M, [0, 0, 0]), pt(M, [0, -d + 0.35, 0]), 0.05, "#A8ACB4", "metal");
  for (let i = 0; i < 4; i++) tube(L, pt(M, [0, -d + 0.35, 0]), pt(M, [0.28 * Math.sin(i * 1.57), -d, 0.28 * Math.cos(i * 1.57)]), 0.03, "#A8ACB4", "metal");
  cy(L, [0, -d - l / 2, 0], [0.78, l, 0.78], c, "cuir", undefined, M, undefined, "~sac"); for (const u of [0.14, 0.5, 0.86]) cy(L, [0, -d - l * u, 0], [0.795, 0.08, 0.795], nuance(c, 0.6), "cuir", undefined, M, undefined, false);
  bx(L, [0.2, -d - l * 0.68, 0.35], [0.26, 0.2, 0.05], "#C8B088", "tissu", [0, 0.5, 0.1], M, undefined, false);
}
/** Corde à sauter : tourne autour du corps entre les deux mains. `ph` = angle (0 = en bas). */
export function corde(L: ListeO, a: V3, b: V3, ry: number, ph: number, r: number): void {
  const n = 18, fx = Math.sin(ry), fz = Math.cos(ry); let q = a;
  for (let i = 1; i <= n; i++) {
    const u = i / n, k = Math.sin(PI * u) ** 0.62, x = mel(a[0], b[0], u), y = mel(a[1], b[1], u), z = mel(a[2], b[2], u), R = r * k, s: V3 = [x + fx * Math.sin(ph) * R, y - Math.cos(ph) * R, z + fz * Math.sin(ph) * R];
    tube(L, q, s, 0.045, "#D8A04A", "tissu"); q = s;
  }
  for (const m of [a, b]) sp(L, m, [0.12, 0.12, 0.12], "#8A4A22", "bois");
}
/** Micro d'époque sur pied de table. */
export function microTable(L: ListeO, p: V3, ry: number, h = 0.42): void {
  cy(L, [p[0], p[1] + 0.025, p[2]], [0.3, 0.05, 0.3], "#2E3038", "metal", undefined, null, undefined, false); tube(L, p, [p[0], p[1] + h, p[2]], 0.04, "#A8ACB4", "metal");
  const M = tr(null, [p[0], p[1] + h, p[2]], [-0.35, ry, 0]); cy(L, [0, 0.06, 0.08], [0.13, 0.34, 0.13], "#3A3C44", "lisse", [PI / 2, 0, 0], M, undefined, false); sp(L, [0, 0.06, 0.27], [0.19, 0.19, 0.17], "#22242A", "tissu", undefined, M);
}
/** Dossier ou registre épais, posé à plat, tranche de papier visible. */
export function dossier(L: ListeO, M: M4, s: V3, c: string): void {
  bx(L, [0, 0, 0.03], [s[0] - 0.14, s[1] - 0.14, s[2] - 0.12], "#D8D2C2", "papier", undefined, M, undefined, false);
  for (const y of [-1, 1]) bx(L, [0, y * (s[1] / 2 - 0.035), 0], [s[0], 0.07, s[2]], c, "papier", undefined, M, undefined, false);
  bx(L, [0, 0, -s[2] / 2 + 0.05], [s[0], s[1], 0.1], nuance(c, 0.8), "papier", undefined, M, undefined, false);
  for (const x of [-1, 1]) bx(L, [x * s[0] * 0.28, 0, 0], [0.12, s[1] + 0.03, s[2] + 0.03], "#8A4A3A", "tissu", undefined, M, undefined, false);
}
/** Torche générique : manche de bois clair cerclé, coupe de métal. Repère : +y = vers la flamme, origine = la main. */
export function torche(L: ListeO, M: M4): void {
  cy(L, [0, 0.05, 0], [0.13, 0.95, 0.13], "#C89A62", "lisse", undefined, M, undefined, false); for (const y of [-0.38, 0.0, 0.42]) cy(L, [0, y, 0], [0.16, 0.06, 0.16], "#E8C060", "lisse", undefined, M, undefined, false);
  for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; bx(L, [Math.sin(a) * 0.1, 0.68, Math.cos(a) * 0.1], [0.045, 0.5, 0.045], "#E6E2D8", "lisse", [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12], M, undefined, false); }
  cy(L, [0, 0.9, 0], [0.3, 0.07, 0.3], "#E8C060", "lisse", undefined, M, undefined, false);
}
/** Lampe suspendue (abat-jour émaillé) ; renvoie le point de lumière. */
export function lampe(L: ListeO, p: V3, plafond: number, on: number, c = "#3E5A4A", e = 1): V3 {
  tube(L, [p[0], p[1] + 0.2, p[2]], [p[0], plafond, p[2]], 0.035, "#2A2A2E");
  cy(L, [p[0], p[1] + 0.12 * e, p[2]], [0.34 * e, 0.24 * e, 0.34 * e], c, "lisse", undefined, null, undefined, false); cy(L, [p[0], p[1], p[2]], [0.86 * e, 0.12 * e, 0.86 * e], c, "lisse", undefined, null, undefined, false);
  sp(L, [p[0], p[1] - 0.07 * e, p[2]], [0.28 * e, 0.24 * e, 0.28 * e], on > 0.05 ? "#FFE2A8" : "#8A867A", on > 0.05 ? "lum" : "lisse", undefined, null, 0.5 + 1.5 * on);
  return [p[0], p[1] - 0.35, p[2]];
}
/** Colombe blanche : corps rond, ailes en deux panneaux qui battent. `M` = corps, avant vers +z ; `ph` = phase du battement, `ouv` 0 (repliées) à 1. */
export function colombe(L: ListeO, M: M4, ph: number, ouv = 1): void {
  const c = "#F6F4EE", o = "#DCDDE2", a = ouv * (0.15 + 0.85 * Math.sin(ph)), S = (p: V3, s: V3, k: string, r?: V3) => sp(L, p, s, k, "mat", r, M);
  S([0, 0, 0], [0.34, 0.32, 0.66], c, [-0.15, 0, 0]); S([0, 0.2, 0.3], [0.24, 0.25, 0.26], c); bx(L, [0, 0.18, 0.46], [0.05, 0.05, 0.12], "#E8A060", "lisse", [0.2, 0, 0], M, undefined, false);
  for (const s of [-1, 1]) {
    sp(L, [s * 0.105, 0.23, 0.36], [0.05, 0.05, 0.05], "#1A1412", "lisse", undefined, M);
    if (ouv < 0.1) { S([s * 0.16, 0.04, -0.08], [0.1, 0.24, 0.62], o, [-0.2, 0, 0]); continue; }
    const A = tr(M, [s * 0.12, 0.08, 0.06], [0, 0, s * a * 0.9]), B2 = tr(A, [s * 0.44, 0, 0], [0, 0, s * (a * 0.7 - 0.25)]);
    bx(L, [s * 0.24, 0, 0], [0.5, 0.05, 0.4], c, "mat", undefined, A, undefined, false); bx(L, [s * 0.24, 0, -0.04], [0.52, 0.04, 0.34], o, "mat", [0, s * 0.18, 0], B2, undefined, false); for (let i = 0; i < 3; i++) bx(L, [s * (0.44 + i * 0.05), 0, -0.14 - i * 0.05], [0.16, 0.03, 0.1], c, "mat", [0, s * (0.4 + i * 0.2), 0], B2, undefined, false);
  }
  for (const s of [-1, 0, 1]) bx(L, [s * 0.09, -0.02, -0.42], [0.11, 0.03, 0.36], s ? o : c, "mat", [0.1, -s * 0.3, 0], M, undefined, false);
}
