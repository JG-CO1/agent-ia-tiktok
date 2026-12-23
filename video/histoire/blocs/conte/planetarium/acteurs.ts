/**
 * « Planétarium » — qui est là, à chaque plan. PUR : tout est fonction de T.
 * Maya : bombers violet, chignon boule. Mamie : bleu de travail, chignon gris piqué d'un tournevis, gants, harnais orange toujours attaché.
 */
import { PI, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { bx, cy, sp, tube, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { dit, type Donnees } from "../atelier/temps";
import { assisSur, brasVers, choc, flechit, jambeVers, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { AL, BOITE, DERNIERS, DEUX, E, EG, EM, GAMIN, H, HP, MAYA_SOL, PAS_B, PETITE, PLANCHE, PSI, RANGEE, RYC, pol, surEchelle, surPlateau } from "./histoire";
import { ANNEAU, HS, INCL, corde, etoile, hBarreau, marcheEsc, mat, mousqueton, pile, sandwich } from "./lieux";
import { assisA, placeA, publicProche, telephone } from "./public";

type Sq = ReturnType<typeof squelette>;
type O = Partial<ActeurM> & { rx?: number; non?: boolean };
const N = false as const;
export const MAYA: Style = { peau: "#D09A6C", poil: "#2C1D1A", coupe: "chignon", iris: "#6A4326", tenue: "veste", mhaut: "tissu", haut: "#8546E8", c2: "#FFE9C8", c3: "#FFC93C", bas: "#34457E", mbas: "tissu", pied: "#F4F4FA", semelle: "#FF6FA0" };
export const MAMIE: Style = { peau: "#D9A67A", poil: "#D3D4DE", coupe: "chignon", iris: "#4A6A8A", tenue: "salopette", mhaut: "tissu", haut: "#FFF0D6", c2: "#FFE2B8", c3: "#FF8A2A", bas: "#2E6CE0", mbas: "tissu", pied: "#6E4226", semelle: "#2E2620" };
const JEUNE: Style = { ...MAMIE, poil: "#6A3A22", tenue: "robe", haut: "#E8505E", c2: "#FFF0D6", bas: "#E8505E", pied: "#8A3040", c3: "#FFF0D6" };
const PETITE_FILLE: Style = { ...JEUNE, pied: "#F6E6C8", semelle: "#E8908A", coupe: "tresses", tenue: "pyjama", haut: "#F6E6C8", bas: "#F6E6C8", c2: "#E8505E", c3: "#E8505E" };
const R0: Face["traits"] = ["rides", "joues"], J: Face["traits"] = ["joues"];
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.034 ? { ...f, yeux: "ferme" } : f);
/** Point du repère d'un personnage (pieds + lacet), en unités du monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
export const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), y: -0.012, ...o }, T, g, fort));
const vif = (k: number) => 1 - (1 - borne(k)) ** 2.4;

// ------------------------------------------------------------------ Tenues : harnais, gants, tournevis, lampe frontale
function harnais(L: ListeO, sq: Sq, c = "#FF8A2A"): void {
  const B = (p: V3, s: V3, M: M4, r?: V3, k = c) => bx(L, p, s, k, "tissu", r, M, undefined, N);
  B([0, 0.13, 0], [1.02, 0.13, 0.62], sq.torse); bx(L, [0, 0.13, 0.32], [0.2, 0.15, 0.03], "#D6DEEA", "metal", undefined, sq.torse, undefined, N);
  for (const s of [-1, 1]) { B([s * 0.39, 0.56, 0], [0.1, 0.9, 0.6], sq.torse); B([0, -0.14, 0], [0.46, 0.09, 0.47], s > 0 ? sq.jambeG : sq.jambeD); }
  B([0, 0.6, 0.29], [0.72, 0.09, 0.03], sq.torse); cy(L, [0, 0.62, -0.32], [0.2, 0.04, 0.2], "#D6DEEA", "metal", [PI / 2, 0, 0], sq.torse, undefined, N);
}
const dos = (sq: Sq): V3 => pt(sq.torse, [0, 0.62, -0.36]);
function gants(L: ListeO, sq: Sq): void { for (const k of [sq.coudeG, sq.coudeD]) { bx(L, [0, -0.44, 0.0], [0.4, 0.3, 0.42], "#E0A24E", "cuir", undefined, k, undefined, N); bx(L, [0, -0.28, 0], [0.46, 0.09, 0.47], "#B87A30", "cuir", undefined, k, undefined, N); } }
function tournevis(L: ListeO, sq: Sq): void { const M = tr(sq.tete, [0.0, 1.06, -0.26], [0, 0.35, 1.18]); cy(L, [0, 0.36, 0], [0.13, 0.32, 0.13], "#FF4A3A", "lisse", undefined, M, undefined, N); cy(L, [0, 0.36, 0], [0.138, 0.06, 0.138], "#FFD23C", "lisse", undefined, M, undefined, N); cy(L, [0, -0.12, 0], [0.045, 0.7, 0.045], "#D6DEEA", "metal", undefined, M, undefined, N); }
function frontale(L: ListeO, sq: Sq, on = 0): void { bx(L, [0, 0.7, 0], [0.9, 0.1, 0.9], "#22263A", "tissu", undefined, sq.tete, undefined, N); cy(L, [0, 0.72, 0.49], [0.22, 0.1, 0.22], "#D6DEEA", "metal", [PI / 2, 0, 0], sq.tete, undefined, N); cy(L, [0, 0.72, 0.545], [0.16, 0.02, 0.16], on > 0.1 ? "#FFF6DC" : "#A8B4C8", on > 0.1 ? "lum" : "lisse", [PI / 2, 0, 0], sq.tete, on > 0.1 ? 1.4 : undefined, N); }
/** Reflets de petites lumières dans les yeux (`k` = force, `n` par œil). */
export function reflets(L: ListeO, sq: Sq, k: number, T: number, c = "#FFFFFF", n = 3): void { if (k < 0.05) return; for (const s of [-1, 1]) for (let i = 0; i < n; i++) bx(L, [s * 0.154 + [0.045, -0.04, 0.01, -0.055, 0.06][i], 0.43 + [0.045, 0.0, -0.05, 0.05, -0.01][i], 0.417], [0.032, 0.032, 0.006], c, "lum", [0, 0, 0.78], sq.tete, k * (1.5 + 0.4 * Math.sin(T * 2 + i * 2.1)), N); }

type OM = O & { /** corde : false = pas attachée (au sol, en ville) */ cordeA?: V3 | false; tremble?: number; sansHarnais?: boolean };
function mamie(p: V3, ry: number, pose: Pose, face: Face, T: number, o: OM = {}): ActeurM {
  const { plus, non, cordeA, tremble = 0, sansHarnais, ...r } = o;
  return acteur("mamie", p, ry, EG, pose, MAMIE, cligne({ ...face, traits: [...(R0 ?? []), ...(face.traits ?? [])] }, T, 0.42, non), { ...r, plus: (L, sq, t) => {
    gants(L, sq); tournevis(L, sq); if (!sansHarnais) harnais(L, sq);
    if (cordeA !== false && !sansHarnais) { const a = cordeA ?? ANNEAU, b = dos(sq), v: V3 = [a[0], a[1] - 0.14 + 0.012 * tremble * Math.sin(T * 47), a[2]]; mousqueton(L, v, [0.25 * tremble * Math.sin(T * 41), RYC, 0.35 * tremble * Math.sin(T * 53)]); corde(L, [v[0], v[1] - 0.1, v[2]], b, 0.16 + 0.12 * Math.hypot(a[0] - b[0], a[2] - b[2])); }
    plus?.(L, sq, t);
  } });
}
type OY = O & { lampe?: boolean; harnais?: boolean };
function maya(p: V3, ry: number, pose: Pose, face: Face, T: number, o: OY = {}): ActeurM {
  const { plus, non, lampe, harnais: h, ...r } = o;
  return acteur("maya", p, ry, EM, pose, MAYA, cligne({ ...face, traits: [...(J ?? []), "cils", ...(face.traits ?? [])] }, T, 0.08, non), { ...r, plus: (L, sq, t) => { if (lampe) frontale(L, sq); if (h) harnais(L, sq, "#FFC93C"); plus?.(L, sq, t); } });
}

// ------------------------------------------------------------------ La grande étoile
export const R_ASTRE = 0.98;
export const LOGE: V3 = surPlateau(1.04, 0, 3.14);
export type Astre = { p: V3; ry: number; rz: number; R: number; lum: number; vis: boolean };
/** Où est l'étoile énorme : vissée au ciel, dévissée à deux mains, dans le dos de mamie qui remonte. */
export function astre(d: Donnees, T: number, lux: number): Astre {
  const pl = H.seg(d, T), e = E(d), fixe: Astre = { p: LOGE, ry: RYC, rz: 0, R: R_ASTRE, lum: lux, vis: true };
  if (pl === "devisse") { const tw = -0.52 + 0.62 * vif((T + 0.12) / 0.62) + 0.62 * k01(T, 0.78, 1.42); return { ...fixe, p: [LOGE[0], LOGE[1] - 0.05 * k01(T, 0, 1.4), LOGE[2]], ry: RYC + tw, rz: 0.02 * Math.sin(T * 31) * k01(T, 0.9, 1.3), lum: 1.05 + 0.08 * Math.sin(T * 9) }; }
  if (pl === "pop") { const u = T - e.pop, k = vif(u / 0.45), y = 0.34 * Math.sin(PI * borne(u / 0.5)); return { ...fixe, p: surPlateau(mel(1.04, 1.32, k), 0, 3.08 - 0.02 * k + y * 0.4), ry: RYC + 0.72 - 0.72 * k, rz: 0.1 * Math.sin(u * 7) * k, lum: 1.15 }; }
  if (pl === "recule") return { ...fixe, vis: false };
  if (pl === "tourne") { const c = e.c("tourne"), tw = -0.55 + 0.5 * k01(T, c - 0.1, c + 0.3) + 0.55 * k01(T, c + 0.36, e.hop - 0.06), l = k01(T, e.hop - 0.02, e.hop + 0.12); return { ...fixe, ry: RYC + tw * (1 - k01(T, e.hop + 0.1, e.hop + 0.45)), lum: mel(0.16, 1.05 + 0.35 * Math.exp(-(T - e.hop) * 4) * (T > e.hop ? 1 : 0), l) }; }
  return fixe;
}
/** Point de prise sur une branche basse (repère de l'étoile). */
const prise = (a: Astre, c: 1 | -1, y = -0.7): V3 => { const M = tr(null, a.p, [0, a.ry, a.rz], 1, "YXZ"); return pt(M, [c * 0.47 * a.R, y * a.R, 0.1]); };

/** Main qui montre : poing fermé, index tendu vers +z de `M` au bord du poing, trois doigts repliés dessous, pouce couché. */
function indexPointe(L: ListeO, M: M4, peau: string): void {
  bx(L, [0, 0, 0], [0.35, 0.37, 0.34], peau, "peau", undefined, M, undefined, N); bx(L, [0, 0.125, 0.31], [0.11, 0.105, 0.34], peau, "peau", undefined, M, undefined, N);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13], peau, "peau", undefined, M, undefined, N);
  bx(L, [0.17, 0.09, 0.08], [0.08, 0.1, 0.24], peau, "peau", [0.35, 0, 0], M, undefined, N);
}

// ------------------------------------------------------------------ Grimper : pieds et mains sur les barreaux
export function grimpe(h: number, T: number, ech = EG, tete: V3 = [0.1, -0.3, 0], ecart = 0.5, haut = 1.95): { p: V3; pose: Pose; rx: number } {
  const p = surEchelle(h, 0, ecart * ech), f = (h - 0.42) / PAS_B, cyc = (x: number): [number, number] => { const m = Math.floor(x / 2), u = borne(x - 2 * m); return [2 * m + 2 * lisse(u), Math.sin(PI * u)]; };
  const base: Pose = { y: -0.1 + 0.02 * Math.sin(f * PI * 2), torse: 0.02, roulis: 0.05 * Math.sin(f * PI), tete, bg: [-2, 0, -0.5], bd: [-2, 0, -0.5], jg: [-0.5, 0, 0.8], jd: [-0.5, 0, 0.8], pg: 0.1, pd: 0.1 };
  const sq = squelette(p, RYC, base, ech, PSI), [g, vg] = cyc(f + 0.5), q = cyc(f - 0.5), dr = q[0] + 1, vd = q[1], nM = Math.round((haut * ech) / PAS_B);
  const pied = (n: number, l: number, v: number) => surEchelle(hBarreau(n), l, 0.1 + 0.2 * v), main = (n: number, l: number, v: number) => surEchelle(hBarreau(n + nM), l, 0.06 + 0.16 * v);
  return { p, rx: PSI, pose: { ...base, jg: jambeVers(sq, "g", pied(g, 0.2, vg)), jd: jambeVers(sq, "d", pied(dr, -0.2, vd)), bg: brasVers(sq, "g", main(dr - 1, 0.32, vd)).m, bd: brasVers(sq, "d", main(g, -0.32, vg)).m } };
}

// ------------------------------------------------------------------ Mamie dans le noir, agrippée au mât
export const PN: V3 = surPlateau(1.86, -0.92), RYN = (AL * PI) / 180 - 0.12;
/** `lache` 0..1 : la main quitte le barreau ; `bas` : genoux fléchis ; `souffle` : essoufflée ; `tr` : tremblement. */
export function agrippee(T: number, o: { bas?: number; lache?: number; souffle?: number; tr?: number; tete?: V3; ry?: number; torse?: number; vers?: Mb }): Pose {
  const t = o.tr ?? 1, ry = o.ry ?? RYN, l = lisse(o.lache ?? 0), y = -0.02 - (o.bas ?? 0.2) + 0.006 * t * Math.sin(T * 43);
  const te = o.tete ?? [0, 0.1, 0], base: Pose = { y, torse: (o.torse ?? 0.16) + 0.008 * t * Math.sin(T * 37), roulis: 0.012 * t * Math.sin(T * 29), tete: [te[0] + 0.012 * t * Math.sin(T * 39), te[1], te[2]], bg: [-0.8, 0.2, -0.6], bd: [-0.8, 0.1, -0.8], jg: [0], jd: [0] };
  const q = plante(PN, ry, EG, respire(base, T, 0, o.souffle ?? 0.8), 0.27), m = saisir(PN, ry, EG, q, { d: mat(1.08, -0.47), g: surPlateau(2.18, -1.72, 1.04) }, 1);
  return l > 0 ? { ...m, bd: mixM(m.bd, o.vers ?? [-1.0, -0.5, -1.9], l) } : m;
}
const PEUR = (o: Partial<Face> = {}): Face => ({ ...F("grand", "inquiet", "triste", [0, 0]), ...o });

// ------------------------------------------------------------------ Maya au pied de l'échelle
const auPied = (T: number, tete: V3 = [0, -0.55, 0], g = 0): Pose => saisir(MAYA_SOL, RYC, EM, deb(MAYA_SOL, RYC, EM, T, g, { torse: -0.04, tete }), { g: surEchelle(1.42, 0.5, 0.06), d: surEchelle(1.62, -0.5, 0.06) }, 1);
export const P_ALLUME: V3 = pol(6.9, 171), RY_ALLUME = -0.3, P_ECOUTE: V3 = pol(6.9, 158);
const brasTel = (T: number, k: number): Mb => mixM([-1.05, -0.18, -1.35], [-2.92 + 0.03 * Math.sin(T * 1.9), 0.06, -0.14], k);
const poseTel = (T: number, k: number, tete: V3): Pose => deb(P_ALLUME, RY_ALLUME, EM, T, 0, { tete, bd: brasTel(T, k), bg: [-0.15 - 0.2 * (1 - k), 0.12, -0.3] });
/** Où brille vraiment la lampe du téléphone de Maya (même squelette que le dessin). */
export function lampeTel(d: Donnees, T: number): V3 { const e = E(d), sq = squelette(P_ALLUME, RY_ALLUME, EM, poseTel(T, k01(T, e.leve, e.leve + 0.4), [0, 0, 0])); return pt(tr(sq.coudeD, [0, -0.72, 0.07]), [0, -0.2, -0.03]); }
/** Maya, téléphone levé. `k` 0..1 : bras levé. */
function mayaTel(d: Donnees, T: number, face: Face, tete: V3, k: number): ActeurM {
  const e = E(d), on = k01(T, e.ecran, e.ecran + 0.14);
  return maya(P_ALLUME, RY_ALLUME, poseTel(T, k, tete), face, T, { plus: (L, sq) => { telephone(L, tr(sq.coudeD, [0, -0.72, 0.07], [0, k < 0.5 ? 0 : 0, 0]), on); reflets(L, sq, on * 0.9, T, "#FFFFFF", 2); } });
}

// ------------------------------------------------------------------ Sur la planche, devant la porte
const YP = PLANCHE.y;
export const M_SAUF: V3 = [-0.98, YP, -15.02], G_SAUF: V3 = [0.86, YP, -14.96];
export const marcheRangee = (d: Donnees) => { const e = E(d); return trajet([[-4.12, -15.0], [-2.5, -15.0]], e.c("toucher") + 0.1, 1, { ry0: PI / 2 - 0.25, ryFin: 0.95, arrivee: e.touche[2] - 0.05 }); };

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), u = T - c, A: ActeurM[] = [];
  const PM = surPlateau(1.74), surP = (o: Partial<Pose>, g = 0, fort = 0) => deb(PM, RYC, EG, T, g, o, fort);
  switch (pl) {
    case "devisse": {
      const a = astre(d, T, 1), eff = 0.5 + 0.5 * Math.sin(T * 9);
      const po = saisir(PM, RYC, EG, surP({ torse: -0.1, roulis: 0.05 * Math.sin(T * 4.2), tete: [0.28 + 0.1 * Math.sin(T * 4), -0.2, 0.08 * Math.sin(T * 4.2)] }), { g: prise(a, 1), d: prise(a, -1) }, 1);
      A.push(mamie(PM, RYC, po, F(T < 0.55 || eff > 0.6 ? "haut" : "plisse", "haut", "langue", [0, -0.6]), T, { non: true, plus: (L, sq) => reflets(L, sq, 1.1, T, "#FFE9A0", 2) }));
      A.push(maya(MAYA_SOL, RYC, auPied(T), F("grand", "haut", "o", [0, -0.7]), T, { lampe: true }));
      break;
    }
    case "pop": {
      const a = astre(d, T, 1), k = vif(u / 0.4), rec = 0.16 * Math.sin(PI * borne(u / 0.6));
      const po = saisir(PM, RYC, EG, surP({ torse: -0.06 - rec, tete: [0.1, -0.24, 0.05 * Math.sin(u * 7)] }), { g: prise(a, 1), d: prise(a, -1) }, 1);
      A.push(mamie(PM, RYC, po, F("joie", "haut", "rire", [0, 0]), T));
      const sur = 0.07 * Math.sin(PI * borne((u - 0.05) / 0.35));
      A.push(maya(MAYA_SOL, RYC + 0.25, flechit(MAYA_SOL, RYC + 0.25, EM, saisir(MAYA_SOL, RYC + 0.25, EM, deb(MAYA_SOL, RYC + 0.25, EM, T, 0, { torse: -0.08 * k, tete: [0.25, -0.5, 0] }), { g: surEchelle(1.42, 0.5, 0.06), d: surEchelle(1.5, -0.5, 0.06) }, 1), sur), F("grand", "haut", "rire", [0.2, -0.7]), T, { lampe: true, non: true }));
      break;
    }
    case "recule": {
      const h = 6.6 + 1.5 * u - 0.1 * Math.cos(u * 6), g = grimpe(h, T, EG, [0.92, -0.02, 0.05], 0.85, 1.2);
      A.push(mamie(g.p, RYC, g.pose, F("normal", "haut", "sourire", [0.45, 0]), T, { rx: g.rx, posture: "assis", etat: { enLair: true, saisit: ["echelle"] }, cordeA: surEchelle(h + 2.6, 0, 0.05), plus: (L, sq) => { for (const s of [-1, 1]) tube(L, pt(sq.torse, [s * 0.3, 0.9, -0.3]), pt(sq.torse, [s * 0.3, 0.2, -0.36]), 0.05, "#8A5230", "cuir"); etoile(L, tr(sq.torse, [0, 0.62, -0.6], [0.06, PI, 0.1]), 0.86, 0.26, "#FFC638", "#FFF1B4", 0.9); } }));
      A.push(maya(MAYA_SOL, RYC, auPied(T, [0.1, -0.5, 0]), F("haut", "haut", "sourire", [0, -0.6]), T, { lampe: true }));
      break;
    }
    case "tourne": {
      const a = astre(d, T, 1), l = k01(T, e.hop + 0.02, e.hop + 0.3);
      const po = saisir(PM, RYC, EG, surP({ torse: -0.08, roulis: 0.05 * Math.sin(u * 7) * (1 - l), tete: [0.25 * (1 - l) - 0.12 * l, -0.2 - 0.02 * l, 0.06 * Math.sin(u * 7) * (1 - l)] }), { g: prise(a, 1), d: prise(a, -1) }, 1);
      const ouv: Pose = { ...surP({ torse: -0.1, tete: [-0.1, -0.12, 0.08] }), bg: [-1.5, 1.25, -0.5], bd: [-1.5, 1.25, -0.5] };
      A.push(mamie(PM, RYC, mixP(po, ouv, l), l > 0.4 ? F("joie", "haut", "rire") : F("haut", "haut", "langue", [0, -0.6]), T, { non: true, plus: (L, sq) => reflets(L, sq, k01(T, e.hop, e.hop + 0.1), T, "#FFE9A0", 2) }));
      A.push(maya(MAYA_SOL, RYC, auPied(T), F("haut", "haut", "o", [0, -0.6]), T, { lampe: true }));
      break;
    }
    case "trois": {
      const pg = pol(5.7, 164), ry = -0.32, k = k01(u, 0.0, 0.35), mt = k01(T, e.onde - 0.7, e.onde - 0.25);
      A.push(mamie(pg, ry, deb(pg, ry, EG, T, 0, { torse: -0.05, tete: [mel(0.05, 0.1, mt), mel(0.0, -0.42, mt), 0.05], bd: mixM([0.2, 0.5, -1.4], [0.28, 0.62, -1.5], k), bg: mixM([0.28, 0.62, -1.5], [-2.35 + 0.05 * Math.sin(T * 5), 0.55, -0.35], mt) }), mt > 0.5 ? F("haut", "haut", "rire", [0, -0.5]) : F("normal", "haut", "sourire", [0, 0]), T, { cordeA: false }));
      const pm = pol(6.1, 182.4), rm = 0.02; A.push(maya(pm, rm, deb(pm, rm, EM, T, 1, { torse: -0.03, tete: [mel(0.55, 0.15, mt), mel(-0.05, -0.5, mt), 0], bg: [-0.5, 0.05, -1.7], bd: [0.1, 0.1, -0.2] }), mt > 0.5 ? F("grand", "haut", "o", [0, -0.6]) : F("normal", "doux", "sourire", [0.6, -0.1]), T, { lampe: true, plus: (L, sq) => { const M = tr(sq.coudeG, [0.0, -0.62, 0.1], [0.4, 0, 0]); cy(L, [0, 0, 0], [0.34, 0.4, 0.34], "#2EA8A0", "tole", undefined, M, undefined, N); for (let i = 0; i < 5; i++) sp(L, [Math.cos(i * 1.26) * 0.09, 0.22, Math.sin(i * 1.26) * 0.09], [0.13, 0.15, 0.13], ["#FFE9A8", "#CFE2FF"][i % 2], "lisse", undefined, M); } }));
      break;
    }
    case "grille": {
      const mont = Math.max(0, T - e.clip - 0.35);
      if (T < e.clip - 0.12) {
        const pg = pol(8.0, 141), ry = 3.3; A.push(mamie(pg, ry, deb(pg, ry, EG, T, 0, { torse: -0.06, tete: [0.0, -0.5, 0.04], bg: mixM([-0.2, 0.1, -0.3], [-2.5, 0.2, -0.3], k01(T, e.tzz + 0.05, e.tzz + 0.35)), bd: [0.28, 0.62, -1.5] }), F("haut", "colere", "pince", [0, -0.7]), T, { cordeA: false }));
        const pm = pol(6.0, 158.5); A.push(maya(pm, 2.85, deb(pm, 2.85, EM, T, 1, { tete: [0.1, -0.5, 0], bg: [-0.4, 0.1, -0.4] }), F("grand", "haut", "o", [0, -0.7]), T, { lampe: true }));
      } else {
        const g = grimpe(0.42 + 1.35 * mont + 0.5 * k01(T, e.clip, e.clip + 0.35), T, EG, [-0.85, -0.05, 0.05], 0.8, 1.2);
        A.push(mamie(g.p, RYC, g.pose, F("joie", "haut", "sourire", [-0.3, 0]), T, { rx: g.rx, posture: "assis", etat: { enLair: true, saisit: ["echelle"], apparait: T < e.clip }, cordeA: surEchelle(3.4 + 1.35 * mont, 0, 0.05) }));
        const pm = pol(6.0, 158.5), rm = -1.95, mo = k01(T, e.clip + 0.1, e.clip + 0.5); A.push(maya(pm, rm, deb(pm, rm, EM, T, 1, { torse: -0.05, tete: [mel(-0.1, 0.05, mo), -0.06 - 0.1 * mo, -0.08 * mo], bg: [0.28, 0.6, -1.5], bd: mixM([-0.2, 0.1, -0.3], [-2.05 + 0.1 * Math.sin(T * 5), 0.62, -0.35], mo) }), F("normal", "haut", mo > 0.5 ? "rire" : "sourire", [0, -0.1]), T, { lampe: true, etat: { apparait: T < e.clip } })); // coupe dans le plan : elle s'est retournée vers nous entre les deux images
      }
      break;
    }
    case "age": {
      // en équilibre sur un pied, elle astique une étoile à bout de bras
      const a = astre(d, T, 1), k = k01(u, -0.2, 0.45), w = 0.05 * Math.sin(T * 3.1), rond = T * 8.5, pg = surPlateau(1.7, 0.05), haut: Pose = { y: 0.0, torse: 0.26 * k, roulis: w, tete: [0.24, -0.42 - 0.2 * k, w], jg: [0, 0], jd: [0.75 * k, 0.08, 0.25], bg: [-2, 0, 0], bd: [0.55, 0.75 + w * 3, -0.2], pg: 0 };
      const sq = squelette(pg, RYC, haut, EG), po: Pose = { ...haut, jg: jambeVers(sq, "g", loc(pg, RYC, [0.12, 0, 0])) }, B = prise(a, 1, -0.66);
      const fin = saisir(pg, RYC, EG, po, { g: [B[0] + 0.12 * Math.cos(rond), B[1] + 0.1 * Math.sin(rond), B[2]] }, 1);
      A.push(mamie(pg, RYC, fin, F(T > e.c("age") + 1.3 ? "joie" : "haut", "haut", "sourire", [0, -0.4]), T, { etat: { enLair: true }, plus: (L, s) => { bx(L, [0, -0.6, 0.06], [0.42, 0.14, 0.4], "#FF6FA0", "tissu", [0.3 * Math.sin(rond), 0, 0.2], s.coudeG, undefined, N); reflets(L, s, 0.8, T, "#FFE9A0", 2); } }));
      A.push(maya(MAYA_SOL, RYC, auPied(T), F("grand", "inquiet", "o", [0, -0.7]), T, { lampe: true }));
      break;
    }
    case "sandwich": {
      const pg = surPlateau(1.16, 0.1), ry = RYC + 0.12, m = k01(T, e.croque - 0.25, e.croque), mache = T > e.croque + 0.1 ? 0.5 + 0.5 * Math.sin(T * 17) : 0;
      const po: Pose = { ...assisSur(T, 0, EG, 0), y: 0.21 - 0.95, torse: 0.04 + 0.05 * m, tete: [0.12, mel(-0.02, 0.1, m), 0.06], jg: [-1.45, 0.06, 1.15 + 0.4 * Math.sin(T * 5)], jd: [-1.45, 0.06, 1.15 + 0.4 * Math.sin(T * 5 + PI)], pg: undefined, pd: undefined, bd: mixM([-0.95, -0.1, -1.5], [-1.4, -0.36, -1.95], m * (1 - 0.7 * k01(T, e.croque + 0.18, e.croque + 0.5))), bg: [0.18, 0.35, -0.25] };
      A.push(mamie(pg, ry, po, T > e.croque + 0.08 ? F("joie", "doux", mache > 0.5 ? "pince" : "sourire") : F("normal", "haut", m > 0.5 ? "o" : "sourire", [0, 0.2]), T, { posture: "assis", etat: { enLair: true, saisit: ["plateau"] }, plus: (L, s) => sandwich(L, tr(s.coudeD, [0.0, -0.66, 0.16], [1.25, 0.2, 1.35], 1.35), T > e.croque ? 0.72 : 1) }));
      A.push(maya(MAYA_SOL, RYC, { ...auPied(T), bg: [-2.45, -0.3, -2.1] }, F("ferme", "inquiet", "force"), T, { lampe: true }));
      break;
    }
    case "toucher": {
      const m = suit(marcheRangee(d), T, EM, () => YP, { amp: 0.6 }); let i = 0; while (i < 2 && T > e.touche[i] + 0.24) i++;
      const but = RANGEE[i], pr = i ? RANGEE[i - 1] : but, k = i ? k01(T, e.touche[i - 1] + 0.24, e.touche[i] - 0.02) : k01(T, c + 0.05, e.touche[0]), bu: V3 = [mel(pr[0], but[0], k), mel(pr[1], but[1], k) + 0.12 * Math.sin(PI * k) * (i ? 1 : 0), mel(pr[2], but[2], k) + 0.12];
      const P: V3 = [m.p[0], YP, m.p[2]], po = saisir(P, m.ry, EM, { ...m.pose, tete: [mel(-0.35, -0.5, k01(T, e.touche[2], e.touche[2] + 0.4)), -0.1, 0] }, { g: bu }, i ? 1 : k);
      A.push(maya(P, m.ry, po, F(k > 0.9 ? "joie" : "haut", "haut", "rire", [0.7, -0.2]), T, { lampe: true, plus: (L, sq) => reflets(L, sq, 0.8, T, "#FFE9A0", 1) }));
      break;
    }
    case "sauf": case "pasCelle": {
      const arr = k01(T, e.arrete - 0.18, e.arrete + 0.12), k = k01(T, e.doigt, e.doigt + 1.0), tre = 0.012 * Math.sin(T * 6), retour = k01(T, e.arrete + 0.25, e.arrete + 0.75);
      const ryM = 1.02, doigt: V3 = [mel(-0.66, PETITE[0] - 0.47, k) - 0.06 * arr + tre, mel(3.0, PETITE[1] - 0.12, k) - 0.42 * retour, mel(-15.2, PETITE[2] + 0.14, k) + 0.12 * retour];
      const pm = saisir(M_SAUF, ryM, EM, deb(M_SAUF, ryM, EM, T, 0, { torse: 0.05 * k * (1 - arr), tete: [mel(0.35, 0.12, arr), mel(-0.12, -0.06, arr), 0.05 * arr], bd: [0.05, 0.1, -0.25] }), { g: doigt }, 1);
      A.push(maya(M_SAUF, ryM, pm, arr > 0.5 ? F("grand", "haut", retour > 0.5 ? "ferme" : "o", [0.5, -0.1]) : F(k > 0.4 ? "grand" : "normal", "haut", k > 0.4 ? "o" : "sourire", [0.6, -0.1]), T, { lampe: true, etat: { touche: ["mamie"] }, plus: (L, sq) => { if (k < 0.45) indexPointe(L, tr(sq.coudeG, [0, -0.46, 0], [PI / 2, 0, PI / 2]), MAYA.peau); reflets(L, sq, 0.9, T, "#FFD86A", 1); } }));
      // mamie : sa main vient se poser sur le poignet de la petite, sans un geste brusque
      if (pl === "sauf") break;
      const vient = k01(T, e.arrete - 0.42, e.arrete), ryG = -0.98, but: V3 = [doigt[0] + 0.14, doigt[1] - 0.1, doigt[2] + 0.12], look = fen(T, e.regard - 0.12, e.regard + 0.08, e.regard + 0.5, e.regard + 0.75);
      const pg = saisir(G_SAUF, ryG, EG, deb(G_SAUF, ryG, EG, T, 1, { torse: 0.04 + 0.05 * vient, tete: [mel(-0.16, 0.62, look), mel(0.1, 0.28, look), -0.05], bg: [0.28, 0.62, -1.5], bd: [-0.5, 0.05, -0.8] }), { d: but }, vient);
      A.push(mamie(G_SAUF, ryG, pg, look > 0.4 ? F("bas", "triste", "doux", [0.4, 0.5]) : F(vient > 0.5 ? "normal" : "bas", vient > 0.5 ? "doux" : "plat", "doux", [-0.5, 0]), T, { cordeA: false, ouv: dit(d, T, 3, 15, 18), etat: { touche: ["maya"] } }));
      break;
    }
    case "photo": {
      const k = k01(T, c + 0.05, e.ferme), pg: V3 = [0.86, YP, -14.96], ry = 0.98, ps = k01(T, e.ferme + 0.05, e.ferme + 0.5);
      const po = saisir(pg, ry, EG, flechit(pg, ry, EG, deb(pg, ry, EG, T, 1, { torse: 0.3, tete: [0.12, 0.34 - 0.2 * ps, 0], bg: [-0.7, 0.1, -0.9], bd: [-0.6, 0.1, -0.7] }), 0.32), { g: [1.68, YP + mel(1.3, 0.76, k), -15.05 + 0.1 * k], d: [1.6, YP + mel(1.0, 0.76, k), -14.7] }, 1);
      A.push(mamie(pg, ry, po, F(k > 0.85 ? "ferme" : "bas", "triste", "doux", [0.2, 0.6]), T, { cordeA: false, non: true }));
      const pm: V3 = [-0.72, YP, -14.98]; A.push(maya(pm, 0.72, deb(pm, 0.72, EM, T, 0, { tete: [mel(0.5, 0.2, ps), 0.06, 0.12], bd: mixM([0, 0.1, -0.2], [-2.35, -0.25, -2.15], k01(T, c + 0.2, c + 0.6)) }), F("normal", "haut", "pince", [0.6, 0.1]), T, { lampe: true }));
      break;
    }
    case "samedi": {
      A.push(...publicProche(d, T));
      A.push(maya(MAYA_SOL, RYC, auPied(T, [0.1, -0.35, 0]), F("haut", "haut", "sourire", [0, -0.5]), T)); // en bas de l'échelle, comme chaque samedi
      A.push(mamie(PM, RYC, surP({ torse: -0.04, tete: [0.1, 0.2, 0], bg: [-2.6 + 0.25 * Math.sin(T * 6), 0.4, -0.3], bd: [0.28, 0.62, -1.5] }), F("joie", "haut", "sourire"), T));
      break;
    }
    case "enHaut": {
      const s = k01(T, e.clac + 0.1, e.clac + 0.32), PH = PN, a = astre(d, T, 1), rond = T * 5, B = prise(a, -1, -0.7);
      A.push(...publicProche(d, T));
      if (T < e.coup - 0.12) { const calme = saisir(PH, RYC, EG, deb(PH, RYC, EG, T, 0, { torse: -0.08, tete: [0.1, -0.3, 0], bg: [0.1, 0.35, -0.4] }), { d: [B[0] + 0.1 * Math.cos(rond), B[1] + 0.08 * Math.sin(rond), B[2]] }, 1), eff = deb(PH, RYC, EG, T, 0, { y: -0.28, torse: 0.2, tete: [0, 0.1, 0], bg: [-1.2, 0.7, -0.5], bd: [-1.2, 0.7, -0.5] }, 0.6); A.push(mamie(PH, RYC, mixP(calme, eff, s), s > 0.3 ? PEUR({ bouche: "o" }) : F("haut", "haut", "sourire", [0, -0.5]), T, { tremble: s })); }
      else A.push(mamie(PN, RYN, agrippee(T, { bas: 0.26 }), PEUR(), T, { tremble: 1, etat: { apparait: T < e.coup } })); // coupe dans le plan (contrechamp) : elle s'est retournée vers le mât entre les deux images
      A.push(maya(MAYA_SOL, RYC, auPied(T, [0.3 * Math.sin(T * 1.6) * s, -0.45, 0]), s > 0.3 ? F("grand", "inquiet", "o", [0, -0.5]) : F("haut", "haut", "sourire", [0, -0.5]), T));
      break;
    }
    case "plusCiel": {
      A.push(mamie(PN, RYN, agrippee(T, { bas: 0.2 + 0.08 * k01(u, 0.1, 1.2), tete: [mel(0.35, -0.3, k01(u, 0.2, 1.4)), 0.12, 0] }), PEUR({ bouche: "force", regard: [mel(0.5, -0.5, k01(u, 0.2, 1.3)), 0.1] }), T, { tremble: 1, non: true }));
      break;
    }
    case "entendue": {
      const k = k01(u, 0.55, 1.05); A.push(...publicProche(d, T));
      const p = P_ECOUTE, po = deb(p, RYC - 0.2, EM, T, 0, { torse: 0.06 * (1 - k), tete: [mel(0.6, 0.2, k), mel(0.05, -0.42, k), mel(0.18, 0, k)], bg: [-2.3, 0.25, -2.35], bd: [-0.35, 0.25, -0.6] });
      A.push(maya(p, RYC - 0.2, po, F("grand", "inquiet", k > 0.5 ? "o" : "pince", [mel(0.6, 0, k), mel(0, -0.6, k)]), T, { non: true }));
      break;
    }
    case "respire": {
      A.push(mamie(PN, RYN, agrippee(T, { bas: 0.34, souffle: 1, torse: 0.22, tete: [0.1, 0.12, 0] }), PEUR({ yeux: Math.sin(T * 3.4) > 0.55 ? "ferme" : "grand", bouche: Math.sin(T * 7.5) > 0 ? "o" : "triste" }), T, { tremble: 1, non: true }));
      break;
    }
    case "mayaOu": {
      const k = k01(T, e.appel2 - 0.1, e.appel2 + 0.3); A.push(mamie(PN, RYN, agrippee(T, { bas: 0.24, souffle: 0.7, torse: mel(0.18, 0.26, k), tete: [mel(0.24, -0.06, k), mel(0.1, 0.2, k), 0] }), PEUR({ yeux: "grand", bouche: "triste", regard: [mel(0.3, 0, k), 0.35], larmes: k > 0.5 ? 1 : 0 }), T, { tremble: 1, non: true, ouv: dit(d, T, 6, 9, 14), plus: (L, sq) => reflets(L, sq, 0.45, T, "#BFD8FF", 1) }));
      break;
    }
    case "jamais": {
      const p: V3 = [-1.02, 0, -14.55], ry = 1.25, b = k01(u, 0.35, 0.8), env = k01(u, 1.25, 1.7); // elle ferme la salle : bonsoir, petite étoile
      A.push(mamie(p, ry, deb(p, ry, EG, T, 0, { tete: [0.42, -0.36, 0.1 * b], bg: [-0.1, 0.08, -0.3], bd: mixM(mixM([-0.3, 0.05, -0.4], [-1.5, -0.42, -2.15], b), [-1.75, 0.1, -0.55], env) }), F(env > 0.2 && env < 0.95 ? "ferme" : "haut", "doux", b > 0.5 && env < 0.5 ? "pince" : "doux", [0.4, -0.5]), T, { sansHarnais: true, non: true, plus: (L, sq) => reflets(L, sq, 0.9, T, "#FFD86A", 1) }));
      break;
    }
    case "papi": {
      const p: V3 = [0.78, 0, -14.1], ry = -0.3, l = k01(T, e.eclaire, e.eclaire + 0.3);
      const po: Pose = { ...assisSur(T, 0.62, EG, 0, { bg: mixM([-0.75, 0.0, -1.0], [-1.35, -0.42, -1.75], l), bd: mixM([-0.75, 0.0, -1.0], [-1.35, -0.42, -1.75], l) }), torse: -0.1, tete: [0.02, -0.38, 0.08] };
      A.push(acteur("jeune", p, ry, EG, po, JEUNE, F(l > 0.4 ? "joie" : "haut", "haut", l > 0.4 ? "rire" : "sourire", [-0.4, -0.5], ["joues", "cils"]), { posture: "assis", etat: { saisit: ["caissette"] }, plus: (L, sq) => { for (let i = 0; i < 5; i++) sp(L, [-0.28 + 0.14 * i, 0.4 + 0.12 * (i % 2), 0.275], [0.09, 0.09, 0.03], "#FFF0D6", "mat", undefined, sq.torse); reflets(L, sq, l, T, "#FFD86A", 2); } }));
      break;
    }
    case "noir": {
      if (T < e.toujours) A.push(mamie(PN, RYN, agrippee(T, { bas: 0.36, souffle: 0.8, torse: 0.26, tete: [mel(0.2, 0.0, k01(u, 0.2, 1.4)), 0.24, 0] }), PEUR({ yeux: u > 1.55 && u < 1.95 ? "ferme" : "grand", bouche: "triste", regard: [0, 0.3], larmes: 1 }), T, { tremble: 1, non: true }));
      else {
        // elle avait déjà peur, toute petite
        const v = T - e.toujours, p: V3 = [0.12, 0.86, -1.62], ry = 0.0, po: Pose = { ...assisSur(T, 0, 0.56, 0), y: 0.22 - 0.95, torse: 0.02 + 0.02 * Math.sin(T * 6), tete: [0.16 * Math.sin(v * 2.4), 0.06, 0], jg: [-1.52, 0.04, 0.1], jd: [-1.52, 0.04, 0.1], pg: undefined, pd: undefined, bg: [-1.05, -0.28, -1.75], bd: [-1.05, -0.28, -1.75] };
        A.push(acteur("fillette", p, ry, 0.56, po, PETITE_FILLE, F("grand", "inquiet", "triste", [0.6 * Math.sin(v * 2.4), 0], ["joues", "taches"]), { posture: "assis", etat: { enLair: true, saisit: ["matelas", "couette", "oreiller", "~matelas", "~oreiller"] } }));
      }
      break;
    }
    case "morte": {
      const k = k01(T, e.meurt + 0.25, e.meurt + 0.75), p: V3 = [1.05, 0, -14.1]; A.push(...publicProche(d, T)); // elle regarde la porte ; l'étoile s'éteint ; elle se retourne vers le haut
      const ry = mel(-1.75, -1.05, k); A.push(maya(p, ry, deb(p, ry, EM, T, 0, { tete: [mel(-0.6, 0.12, k), mel(-0.46, -0.26, k), 0], bg: mixM([-0.1, 0.1, -0.2], [-1.4, -0.35, -2.1], k), bd: [-0.1, 0.1, -0.2] }), F("grand", "inquiet", k > 0.3 ? "o" : "ferme", [0.2, -0.3]), T, { non: true }));
      break;
    }
    case "allume": case "point": case "gamin": {
      const k = k01(T, e.leve, e.leve + 0.4), g = pl === "gamin" ? k01(T, c + 0.35, c + 0.8) : 0, vers = k01(T, e.sien + 0.1, e.sien + 0.5);
      A.push(...publicProche(d, T)); A.push(mayaTel(d, T, pl === "gamin" ? F(vers > 0.5 ? "grand" : "normal", "haut", vers > 0.5 ? "sourire" : "ferme", [0.7 * g, 0.2]) : F("normal", k > 0.4 ? "haut" : "plat", k > 0.4 ? "ferme" : "pince", [0, k > 0.4 ? -0.6 : 0.5]), pl === "gamin" ? [mel(0, 0.85, g), mel(-0.35, 0.12, g), 0] : [0, mel(0.32, -0.42, k), 0], k));
      if (pl === "point") A.push(mamie(PN, RYN, agrippee(T, { bas: 0.28, tete: [-0.1, 0.4, 0] }), PEUR({ regard: [0, 0.5] }), T, { tremble: 1 }));
      break;
    }
    case "effet": case "regarde": case "enBas": {
      const q = pl === "effet" ? 0 : pl === "regarde" ? k01(T, c + 0.1, c + 0.7) : 1, calme = 1 - 0.75 * q;
      A.push(...publicProche(d, T)); A.push(mayaTel(d, T, F("joie", "haut", "sourire", [0, -0.5]), [0, -0.45, 0], 1));
      A.push(mamie(PN, RYN, agrippee(T, { bas: mel(0.24, 0.06, q), souffle: 0.7 * calme, tr: calme, torse: mel(0.2, 0.16, q), tete: pl === "enBas" ? [0.4 * Math.sin((T - c) * 1.6), 0.32, 0] : [mel(-0.1, 0.12, q), mel(0.44, 0.3, q), 0] }), pl === "effet" ? PEUR({ regard: [0, 0.5], bouche: "o" }) : F("grand", "haut", q > 0.6 ? "sourire" : "o", [0, 0.45], [], 1), T, { tremble: calme * 0.8, non: true, plus: (L, sq) => reflets(L, sq, 1.5 * k01(T, e.vague + 0.4, e.vague + 1.5), T, "#FFFFFF", 5) }));
      break;
    }
    case "tousLa": {
      const l = k01(T, e.lache - 0.1, e.lache + 0.45), o = dit(d, T, 10, 9, 14), rit = k01(T, e.lache + 0.3, e.lache + 0.6);
      A.push(...publicProche(d, T)); A.push(mayaTel(d, T, F("joie", "haut", "rire", [0, -0.4]), [0, -0.45, 0], 1));
      A.push(mamie(PN, RYN, agrippee(T, { bas: mel(0.06, 0, l), souffle: 0.12, tr: 0.15 * (1 - l), torse: mel(0.14, 0.02, l), tete: [mel(0.12, -0.14, l), mel(0.24, 0.12, l), 0.07 * l], lache: l, vers: [-1.15, -0.42, -1.55] }), F(rit > 0.5 && o === 0 ? "joie" : "normal", rit > 0.4 ? "haut" : "doux", "sourire", [0.1, 0.35], [], 2), T, { ouv: o, non: true, plus: (L, sq) => reflets(L, sq, 1.4, T, "#FFFFFF", 4) }));
      break;
    }
    case "lendemain": {
      // les rôles s'échangent : Maya a le harnais, mamie éclaire et regarde
      const p: V3 = [0.78, 0, -15.0], ry = 1.35, k = k01(T, e.pile - 0.32, e.pile), re = k01(T, e.pile + 0.08, e.pile + 0.42), m: V3 = [mel(1.32, 1.5, k), mel(1.55, 1.98, k), mel(-15.35, -15.66, k)];
      const po = saisir(p, ry, EM, deb(p, ry, EM, T, 0, { torse: 0.04, tete: [mel(0.35, 0.3, re), mel(0.02, -0.42, re), 0], bd: mixM([-1.0, 0.0, -1.0], [0.1, 0.2, -0.4], re) }), { g: m }, 1 - 0.0 * re);
      A.push(maya(p, ry, po, re > 0.5 ? F("haut", "haut", "rire", [0.3, -0.6]) : F("normal", "plat", "langue", [0.5, 0]), T, { harnais: true, lampe: true, plus: (L, sq) => { if (k < 0.98) pile(L, tr(sq.coudeG, [0, -0.68, 0.05], [0, 0, 0])); } }));
      const pg: V3 = [-0.72, 0, -14.5], rg = 1.18; A.push(mamie(pg, rg, deb(pg, rg, EG, T, 1, { tete: [mel(0.12, 0.5, re), mel(0.05, -0.32, re), 0], bg: [-0.95, -0.1, -1.1], bd: mixM([-0.9, -0.2, -1.2], [-1.35, -0.42, -1.75], re) }), re > 0.5 ? F("haut", "haut", "sourire", [0.4, -0.5]) : F("normal", "doux", "sourire", [0.3, 0.1]), T, { sansHarnais: true, plus: (L, sq) => pile(L, tr(sq.coudeG, [0, -0.62, 0.06], [0.2, 0, 0.3]), true) }));
      break;
    }
    case "deuxieme": {
      const q = marcheEsc(5), p: V3 = [q[0], q[1], q[2] - 0.12], ry = -1.18, tour = T * 7, v = k01(T, e.visse2 - 0.3, e.visse2), l = k01(T, e.allume2 + 0.12, e.allume2 + 0.5), a: V3 = [DEUX[0] + 0.16 + 0.05 * Math.cos(tour) * (1 - l), DEUX[1] - 0.12 + 0.04 * Math.sin(tour) * (1 - l), DEUX[2] + 0.1];
      const po = saisir(p, ry, EM, deb(p, ry, EM, T, 0, { torse: 0.03 - 0.06 * l, tete: [mel(-0.2, 0.15, l), mel(-0.2, -0.05, l), 0.06 * Math.sin(tour * 0.5) * (1 - l)], bg: mixM([-0.4, 0.1, -0.5], [-0.5, 0.9, -0.4], l), bd: [-1.2, 0.1, -0.6] }), { d: a }, v * (1 - 0.85 * l));
      A.push(maya(p, ry, po, l > 0.4 ? F("joie", "haut", "rire", [0, 0]) : F("haut", "haut", "langue", [-0.5, -0.4]), T, { harnais: true, lampe: true, non: true, etat: { saisit: ["marche"] }, plus: (L, sq) => reflets(L, sq, 0.8, T, "#FFD86A", 2) }));
      const pg: V3 = [2.46, 0, -14.42], rg = -1.22; A.push(mamie(pg, rg, saisir(pg, rg, EG, deb(pg, rg, EG, T, 1, { torse: 0.04, tete: [0.12 + 0.08 * Math.sin(T * 2), -0.4, 0] }), { d: [q[0] + 0.58, 1.36, -14.62], g: [q[0] + 0.58, 1.05, -14.22] }, 1), F("haut", l > 0.4 ? "haut" : "doux", l > 0.4 ? "rire" : "sourire", [-0.1, -0.6]), T, { sansHarnais: true, plus: (L, sq) => reflets(L, sq, 0.7, T, "#FFD86A", 1) }));
      break;
    }
    case "question": {
      const [sy, sg] = DERNIERS, k = k01(T, e.tourneTete, e.tourneTete + 0.55), py = placeA(sy, EM), pg = placeA(sg, EG);
      const main: V3 = [(sy.p[0] + sg.p[0]) / 2 + 0.05, HS + 0.5, (sy.p[2] + sg.p[2]) / 2 + 0.32];
      A.push(maya(py, sy.ry, saisir(py, sy.ry, EM, { ...assisA(sy, T, EM), tete: [mel(0.12, -0.42, k), mel(-0.3, 0.3, k), 0.05 * k] }, { d: main }, 1), k > 0.4 ? F("normal", "haut", "sourire", [-0.1, 0]) : F("haut", "doux", "sourire", [0, -0.4]), T, { posture: "assis", ouv: dit(d, T, 12, 0, 9), etat: { saisit: ["fauteuil", "~fauteuil"], touche: ["mamie"] }, plus: (L, sq) => reflets(L, sq, 0.9, T, "#FFD86A", 2) }));
      A.push(mamie(pg, sg.ry, saisir(pg, sg.ry, EG, { ...assisA(sg, T, EG), tete: [mel(0.3, 0.5, k01(T, e.tourneTete + 0.6, e.tourneTete + 1.3)), mel(-0.22, 0.08, k01(T, e.tourneTete + 0.6, e.tourneTete + 1.3)), 0.04] }, { g: main }, 1), F("normal", "doux", "sourire", [0.3, -0.1]), T, { sansHarnais: true, posture: "assis", etat: { saisit: ["fauteuil", "~fauteuil"], touche: ["maya"] }, plus: (L, sq) => reflets(L, sq, 0.8, T, "#FFD86A", 2) }));
      break;
    }
  }
  return A;
}
export { BOITE, GAMIN, HP, INCL, choc, regarde };
