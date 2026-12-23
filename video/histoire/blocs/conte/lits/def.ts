/** « Règle n°24 » (lits) — le MONDE : quel lieu, qui, quels objets solides, quelle lumière (nuit bleue, lampes de chevet, lune d'argent, or des nuages). PUR. */
import { bx, cy, liste, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { PI, k01, mel, pt, sursaut, tr, type V3 } from "../fleurs/poses";
import { acteurs, sqDe } from "./acteurs";
import { FEN, MUR_Z, battants, chambre, descendue, enseigne, facade, panneauRegle, ville } from "./decors";
import { CHEM, NUAGES, Y_VILLE, effets, traineauA } from "./effets";
import { COL_P, E, lits, seg, type Donnees, type EtatLit, type Plan } from "./histoire";
import { BALDAQUIN, DOUBLE, HC, JUMEAU_I, JUMEAU_N, ampoule, lit, matLit, plis, type OptLit, type StyleLit } from "./lit";
import { memo } from "./outils";

export const LIEU: Record<Plan, string> = Object.fromEntries((["envol", "vertige", "panneau", "pleinciel", "plane", "voisin", "pardon", "hop", "colette", "pas", "semaines", "monte"] as Plan[]).map((p) => [p, "ville"]).concat([["fache", "chambre-nuit"], ["decolle", "chambre-nuit"], ["pose", "chambre-nuit"], ["frere", "chambre-or"], ["parti", "facade"], ["doucement", "ville-or"], ["abonne", "chambre-matin"], ["question", "chambre-matin"]], NUAGES.map((p) => [p, p === "ouvre" ? "nuages-ouverts" : "nuages"]))) as Record<Plan, string>;
const VILLE = memo(() => ville("nuit")), OR = memo(() => ville("or")), BAS = memo(() => descendue(ville("eteinte"), Y_VILLE)), FACADE = memo(facade), CN = memo(() => chambre("nuit")), CO = memo(() => chambre("or")), CM = memo(() => chambre("matin")), VIDE = liste();
const fixe = (ou: string): ListeO => ou === "ville" ? VILLE() : ou === "ville-or" ? OR() : ou === "nuages-ouverts" ? BAS() : ou === "facade" ? FACADE() : ou === "chambre-nuit" ? CN() : ou === "chambre-or" ? CO() : ou === "chambre-matin" ? CM() : VIDE;

/** Lit superposé des deux sœurs : le même lit, avec un étage. */
const SUPERPOSE: StyleLit = { ...JUMEAU_I, w: 1.7, bois: "#4E7AA8", clair: "#7AA4D0", c1: "#7A5AC8", c2: "#A48AE4", c3: "#4E3496", boule: "#F0C860" };
function etage(L: ListeO, e: EtatLit, T: number): void {
  const M = matLit(e), M2 = tr(M, [0, 2.05, 0]), s = SUPERPOSE, F = false as const, w = s.w, l = s.l;
  for (const x of [-1, 1]) for (const z of [-1, 1]) bx(L, [x * (w / 2 + 0.01), 2.05, z * (l / 2 + 0.02)], [0.17, 2.7, 0.17], s.bois, "bois", undefined, M, undefined, "montant");
  for (const x of [-1, 1]) bx(L, [x * (w / 2 + 0.01), 0.55, 0], [0.12, 0.2, l], s.bois, "bois", undefined, M2, undefined, "longeron"); bx(L, [0, 0.5, 0], [w - 0.1, 0.08, l - 0.1], s.bois, "bois", undefined, M2, undefined, "~sommier"); bx(L, [0, 0.71, 0], [w - 0.1, 0.26, l - 0.14], "#F4EBDA", "tissu", undefined, M2, undefined, "~matelas"); bx(L, [0, 0.9, -0.3], [w - 0.02, 0.1, l - 0.9], "#F0B040", "tissu", undefined, M2, undefined, "~couette"); bx(L, [0, 0.74, -l / 2 - 0.02], [w - 0.12, 0.4, 0.1], s.clair, "bois", undefined, M2, undefined, "~pied"); bx(L, [0, 0.98, l / 2 - 0.45], [1.1, 0.22, 0.6], "#FFF4E0", "tissu", undefined, M2, undefined, "~oreiller"); bx(L, [0, 1.25, l / 2 + 0.02], [w - 0.12, 0.16, 0.12], s.clair, "bois", undefined, M2, undefined, "panneau-lit");
  const S2: StyleLit = { ...s, c1: "#F0B040", c2: "#FFD070", c3: "#D88A20" }; for (const c of [-1, 1] as const) for (let j = 0; j < 3; j++) plis(M2, S2, { ...e, g: (e.g ?? 0) + 0.7 }, T, c, j).forEach((q, i) => bx(L, [0, 0, 0], [q.l + 0.05, 0.13, 0.62], [S2.c1, S2.c2, S2.c3][(i * 2 + j) % 3], "tissu", undefined, q.m, undefined, F));
  enseigne(L, tr(M2, [-0.1, 0.76, -l / 2 - 0.1], [0, PI, 0]), ["ZONE SANS SŒUR"], 1.34, 0.36, "#FFF2CC", "#B8283A");
  for (const x of [0.18, 0.62]) bx(L, [x, 1.45, -l / 2 - 0.2], [0.08, 2.5, 0.08], s.clair, "bois", undefined, M, undefined, F); for (let i = 0; i < 6; i++) cy(L, [0.4, 0.45 + i * 0.38, -l / 2 - 0.2], [0.07, 0.44, 0.07], s.boule, "bois", [0, 0, PI / 2], M, undefined, F);
}
function traineau(L: ListeO, d: Donnees, T: number): void {
  const { p, ry } = traineauA(d, T), M = tr(null, p, [0, ry, 0]), F = false as const, B = (q: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "bois", r?: V3) => bx(L, q, s, c, k, r, M, undefined, F);
  for (const x of [-0.5, 0.5]) { B([x, 0.1, 0], [0.1, 0.12, 3.0], "#8A4A22"); B([x, 0.22, 1.56], [0.1, 0.1, 0.5], "#8A4A22", "bois", [-0.7, 0, 0]); for (const z of [-0.9, 0.9]) B([x, 0.24, z], [0.09, 0.22, 0.09], "#8A4A22"); } B([0, 0.38, 0], [1.2, 0.09, 2.8], "#B87A44");
  // matelas roulé, planches, tête de lit, oreiller, couette
  cy(L, [0, 0.82, -0.75], [0.84, 1.3, 0.84], "#F4EBDA", "tissu", [0, 0, PI / 2], M, undefined, F); for (const x of [-0.35, 0.35]) cy(L, [x, 0.82, -0.75], [0.87, 0.07, 0.87], "#8A5A34", "cuir", [0, 0, PI / 2], M, undefined, F);
  for (let i = 0; i < 4; i++) B([-0.4 + i * 0.26, 0.5 + 0.0 * i, 0.55], [0.2, 0.14, 1.9], i % 2 ? "#C07A3C" : "#DDA05A"); B([0, 1.25, -0.05], [1.55, 0.17, 0.12], "#DDA05A", "bois", [0.5, 0, 0]); B([0, 0.92, 0.12], [1.55, 0.1, 0.1], "#C07A3C", "bois", [0.5, 0, 0]); for (const x of [-0.78, 0.78]) { B([x, 1.02, 0.06], [0.17, 1.15, 0.17], "#C07A3C", "bois", [-0.32, 0, 0]); cy(L, [x, 1.62, -0.14], [0.26, 0.26, 0.26], "#E0A050", "bois", undefined, M, undefined, F); }
  for (let i = 0; i < 6; i++) B([-0.36 + 0.36 * (i % 3), 0.72 + 0.1 * Math.floor(i / 3), 0.72], [0.37, 0.18, 0.62], ["#1FA39A", "#4CC9B4", "#12716E"][i % 3], "tissu"); B([0.1, 1.0, 0.72], [0.8, 0.2, 0.5], "#FFF4E0", "tissu", [0, 0.2, 0]);
}
/** Les deux lits sont côte à côte : pas d'aile du côté du frère. */
const ENSEMBLE: Plan[] = ["revoir", "chiale", "colle", "ouvre", "doucement", "pose"];
function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d), B = lits(d, T), dort: OptLit = s === "doucement" || s === "pose" ? { bosse: true } : {};
  if (B.ilyes) lit(L, JUMEAU_I, B.ilyes, T, { ...dort, sansAile: ENSEMBLE.includes(s) ? (s === "doucement" ? 1 : -1) : undefined }); if (B.nassim) lit(L, JUMEAU_N, B.nassim, T, { ...dort, sansAile: ENSEMBLE.includes(s) ? (s === "doucement" ? -1 : 1) : undefined });
  if (B.voisin) lit(L, DOUBLE, B.voisin, T, { taches: true }); if (B.soeurs) { lit(L, SUPERPOSE, B.soeurs, T); etage(L, B.soeurs, T); }
  if (B.colette) { const M = lit(L, BALDAQUIN, B.colette, T); bx(L, [0.05, HC + 0.19, -0.42], [1.5, 0.42, 1.62], "#F6B4C6", "tissu", undefined, M, undefined, "~couette"); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) bx(L, [-0.46 + 0.51 * i, HC + 0.25, -1.0 + 0.55 * j], [0.5, 0.36 + 0.03 * ((i + j) % 2), 0.54], ["#E8769A", "#F6B4C6", "#B8486E"][(i + 2 * j) % 3], "tissu", undefined, M, undefined, false); }
  if (s === "colette" || s === "pas") { const [x, , z] = CHEM, h = COL_P[1] + 2.6; for (let i = 0; i < 4; i++) bx(L, [x, h - 0.6 - i * 1.6, z], [1.15, 1.6, 1.15], i % 2 ? "#A85A46" : "#9A4E3E", "brique", undefined, null, undefined, "cheminee"); bx(L, [x, h + 0.28, z], [1.4, 0.22, 1.4], "#7A6A64", "pierre", undefined, null, undefined, false); bx(L, [x, h + 0.46, z], [1.3, 0.2, 1.3], "#F2F7FF", "neige", undefined, null, undefined, false); for (const q of [-0.26, 0.26]) cy(L, [x + q, h + 0.75, z], [0.36, 0.5, 0.36], "#C86A4A", "beton", undefined, null, undefined, false); }
  if (B.colette && s !== "question") { const Me = tr(matLit(B.colette), [0, 4.02, -1.72], [0, PI, 0.03 * Math.sin(T * 1.9)]); for (const x of [-0.6, 0.6]) bx(L, [x, -0.42, -0.04], [0.09, 0.6, 0.09], "#7A5A8A", "bois", undefined, Me, undefined, false); enseigne(L, Me, ["JE BOUDE"], 1.9, 0.56, "#FFF4DC", "#A8325E"); }
  if (s === "hop") { const x = 25.6, z = -3.7; cy(L, [x, 1.6, z], [0.14, 3.2, 0.14], "#33508E", "metal", undefined, null, undefined, "poteau"); enseigne(L, tr(null, [x, 3.35, z + 0.12], [0, -0.16, 0]), ["ARRÊT", "DE LIT"], 1.16, 0.84, "#2E57B8", "#FFFFFF", "#F0F4FF"); bx(L, [x, 3.95, z + 0.05], [1.36, 0.16, 0.34], "#F2F7FF", "neige", undefined, null, undefined, false); }
  if (s === "panneau") { const v = T > e.frole ? sursaut(T, e.frole, 13, 0.45) : 0; panneauRegle(L, 0.05 * v, -0.13 * v); }
  if (s === "parti") traineau(L, d, T);
  if (ou.startsWith("chambre")) { const a = s === "decolle" ? 1.75 * k01(T, e.dehors - 0.5, e.dehors - 0.28) : s === "pose" ? 1.5 : 0; battants(L, a, s === "decolle" ? 0 : 1); }
  return L;
}

// ------------------------------------------------------------------ Lumière
const Nu = ECLAIRAGES.nuit, IN = ECLAIRAGES.interieurNuit, IJ = ECLAIRAGES.interieur;
const CIEL_V = { ...Nu.ciel, zen: "#0B1444", mil: "#22399A", hor: "#4F6CC4", nuages: 0.45, halo: 0.45, disque: 1, sol: [-0.24, 0.3, -1] as V3, solC: "#DCE6FF" };
const NUIT: Eclairage = { ...Nu, ciel: CIEL_V, hemi: ["#7E96E8", "#46548E", 0.78], envI: 0.3, soleil: { dir: [-0.42, 0.66, -0.62], c: "#CBD8FF", i: 1.9, ombre: 0.5, zone: 30 }, appoint: ["#FFE2C8", 0.12] };
const CIEL_N = { ...Nu.ciel, zen: "#070E38", mil: "#182C80", hor: "#4A66C8", nuages: 0, sol: [0.02, 0.2, -1] as V3 };
const LUNEUX: Eclairage = { ...Nu, ciel: CIEL_N, hemi: ["#93A8F4", "#6A7CCC", 0.95], envI: 0.32, soleil: { dir: [0.12, 0.62, -0.78], c: "#FFF0D0", i: 2.1, ombre: 0.45, zone: 16 }, appoint: ["#D8E2FF", 0.13] };
const CHAUD = "#FFC98A";
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const e = E(d), s = seg(d, T), B = lits(d, T), tete = (id: string): V3 => { const q = sqDe(d, T, id); return q ? pt(q.tete, [0, 0.4, 0]) : [0, -50, 0]; };
  const chevet = (id: keyof typeof B, st: StyleLit, i: number): Lampe | undefined => { const b = B[id]; if (!b) return; const a = ampoule(st); return { p: pt(matLit(b), [a[0], a[1] - 0.25, a[2] - 0.1]), c: CHAUD, i, dd: 6 }; };
  const face = (id: string, o: V3, i: number, c = "#FFE0C0", dd = 6): Lampe => { const h = tete(id); return { p: [h[0] + o[0], h[1] + o[1], h[2] + o[2]], c, i, dd }; };
  const G = (...x: Array<Lampe | undefined>): Lampe[] => x.filter((q): q is Lampe => !!q).slice(0, 6);
  if (ou === "ville" || ou === "ville-or") {
    const l: Lampe[] = s === "voisin" || s === "pardon" || s === "hop" ? G(chevet("voisin", DOUBLE, 5), face("voisin", [-0.7, 0.4, 2.2], 5), face("femme", [0.8, 0.3, 2.2], 6)) : s === "colette" || s === "pas" ? G({ p: pt(matLit(B.colette!), [0, 2.6, -0.2]), c: "#FFD9A8", i: 5, dd: 6 }, face("colette", [-1.0, 0.75, 2.7], 7)) : s === "plane" ? G(chevet("soeurs", SUPERPOSE, 5), face("soeur1", [-0.4, 0.2, 2.3], 6), face("soeur2", [0.6, 0.1, 2.2], 6), chevet("ilyes", JUMEAU_I, 6), face("ilyes", [0.8, 0.3, 2.0], 6))
      : s === "doucement" ? G(chevet("ilyes", JUMEAU_I, 4), chevet("nassim", JUMEAU_N, 4), face("ilyes", [0, 2.4, 0.4], 6), face("nassim", [0, 2.4, 0.4], 6)) : G(chevet("ilyes", JUMEAU_I, 6), face("ilyes", s === "semaines" ? [-0.8, 0.5, 2.0] : [0.5, 0.5, 2.2], 7), s === "semaines" && T > e.sonne && T < e.sonne + 1.6 ? { p: add3(tete("ilyes"), [0.75, -0.55, 0.75]), c: "#7AB4FF", i: 2.2, dd: 3 } : undefined);
    return ou === "ville-or" ? { ...NUIT, ciel: { ...CIEL_V, mil: "#3A3C94", hor: "#B88AA0" }, hemi: ["#A8A0E8", "#C08850", 0.95], soleil: { ...NUIT.soleil, i: 1.0 }, lampes: l } : { ...NUIT, lampes: l };
  }
  if (ou === "facade") return { ...NUIT, ciel: { ...CIEL_V, mil: "#2A3C8E", hor: "#6A78BE" }, hemi: ["#8C9EE4", "#5A6296", 0.82], lampes: G({ p: [-2.6, 4.9, -2.0], c: "#FFC98A", i: 16, dd: 12 }, { p: [-0.4, 5.7, -7.4], c: "#FFD9A0", i: 5, dd: 6 }, face("ilyes", [0.5, 0.0, 1.25], 2.2, "#FFD9B0", 3), face("nassim", [0.9, 0.4, 2.0], 5)) };
  if (ou.startsWith("chambre")) {
    if (ou === "chambre-matin") return { ...IJ, ciel: { ...IJ.ciel, zen: "#5C9AE0", mil: "#A8D0F2", hor: "#FFE4C0" }, hemi: ["#FFF2E0", "#B09478", 0.82], envI: 0.36, soleil: { dir: [-0.75, 0.8, 0.62], c: "#FFE0AE", i: 1.7, ombre: 0.55, zone: 12 }, appoint: ["#FFF0E0", 0.18], lampes: [{ p: [0, 3.5, -2.9], c: "#DCEBFF", i: 4, dd: 7 }] };
    if (ou === "chambre-or") return { ...IN, ciel: CIEL_V, hemi: ["#C8A48A", "#7A5038", 0.62], envI: 0.24, soleil: { dir: [0.4, 0.9, 0.7], c: "#FFD09A", i: 0.85, ombre: 0.5, zone: 12 }, appoint: ["#FFDDB0", 0.12], lampes: G({ p: [0, 1.75, 0.1], c: "#FFB860", i: 2.2, dd: 7 }, chevet("ilyes", JUMEAU_I, 2.6), chevet("nassim", JUMEAU_N, 2.6), { p: [0, 2.7, 2.7], c: "#FFD9A8", i: 6.5, dd: 8 }) };
    return { ...IN, ciel: CIEL_V, hemi: ["#8AA0E4", "#5A5068", 0.68], envI: 0.26, soleil: { dir: [0.35, 0.85, 0.9], c: "#B0C2FA", i: 0.75, ombre: 0.45, zone: 12 }, appoint: ["#FFE0C4", 0.1], lampes: s === "pose" ? G(chevet("ilyes", JUMEAU_I, 5), chevet("nassim", JUMEAU_N, 5), { p: [0, 3.0, -3.0], c: "#FFD890", i: 3.0 * (1 - 0.5 * k01(T, e.touche2, e.touche2 + 0.6)), dd: 7 }, face("ilyes", [0, 1.8, 1.0], 4), face("nassim", [0, 1.8, 1.0], 4)) : G(chevet("ilyes", JUMEAU_I, 6), face("ilyes", s === "fache" ? [0.5, 1.7, 1.4] : [0.4, 0.4, 2.2], 5), { p: [1.6, 3.4, -2.2], c: "#9AB8FF", i: 5, dd: 7 }) };
  }
  // au-dessus des nuages
  const or = T > e.choc ? k01(T, e.choc, e.choc + 0.25) : 0, lL = G(chevet("ilyes", JUMEAU_I, 5), chevet("nassim", JUMEAU_N, s === "autre" ? 0 : 5), B.ilyes ? face("ilyes", [s === "autre" ? -0.4 : B.nassim ? 0.5 : -0.7, B.nassim && s !== "autre" ? 0.35 : 1.15, 2.5], B.nassim && s !== "autre" ? 6.5 : 8, "#FFE6CC") : undefined, B.nassim && s !== "autre" ? face("nassim", [B.ilyes ? -0.5 : 0.7, B.ilyes ? -0.1 : -0.35, 2.8], B.ilyes ? 7 : 9, "#FFE6CC") : undefined, or > 0 ? { p: s === "ouvre" ? [0, 0.5, 3.4] : [0, 3.0, 2.6], c: "#FFC050", i: 16 * or, dd: 14 } : undefined);
  const h = s === "attendait" ? (T < e.nuit2 ? 0 : T < e.nuit3 ? 1 : 2) : -1;
  return { ...LUNEUX, ciel: h === 1 ? { ...CIEL_N, zen: "#0A1440", mil: "#2A3C86", hor: "#5C70B8" } : { ...CIEL_N, hor: or > 0 ? "#8A7CC0" : CIEL_N.hor }, hemi: or > 0.02 ? ["#B4B0F0", or > 0.5 ? "#D8A060" : "#A08A94", mel(0.95, 1.15, or)] : LUNEUX.hemi, lampes: lL };
}
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Les lits, héros sans squelette (cadrage) : dans les plans où c'est LUI qui joue, le lit doit tenir entier dans l'image. */
const LIT_JOUE: Plan[] = ["envol", "vertige", "decolle", "hop", "monte", "nuages", "moi", "ouvre", "doucement"];
const sujets = (d: Donnees, T: number) => !LIT_JOUE.includes(seg(d, T)) ? [] : Object.entries(lits(d, T)).filter(([, l]) => l).map(([id, l]) => {
  const s = id === "voisin" ? DOUBLE : JUMEAU_I, M = matLit(l!), w = s.w / 2 + 0.1, q = Math.abs(Math.sin(l!.ry)), r = Math.abs(Math.cos(l!.ry)), h = (x: number, y: number, z: number): V3 => [x * r + z * q, y, x * q + z * r];
  return { id: `lit-${id}`, boites: [{ c: pt(M, [0, 1.1, s.l / 2]), h: h(w, 0.6, 0.12) }, { c: pt(M, [0, 0.7, 0]), h: h(w, 0.2, 0.3) }, { c: pt(M, [0, 0.7, -s.l / 2]), h: h(w, 0.6, 0.12) }] };
});
export const DEF: DefMonde<Donnees> = { sujets, acteurs, lieu: (d, T) => LIEU[seg(d, T)], fixe, mobile, effets, lumiere, accroche: ["MON LIT", "S'EST ENVOLÉ"], jaune: [1], yAccroche: 0.15 };
export { FEN, MUR_Z };
