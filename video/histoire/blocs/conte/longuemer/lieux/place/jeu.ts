/** Lieu « place » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Avant la fin du film, tout le monde est tourné vers la mer (ry = π). */
import { ASSISE } from "../../../atelier/decors";
import { bx, cy, tube, type ListeO } from "../../../atelier/dessin";
import { bavarde, dit, type Donnees } from "../../../atelier/temps";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, melAngle, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { ECH, F, FACE, FACE_MER, aReculons, habitant, ou as corps, perso, recule, type ActeurM, type Face, type Nom, type Passant } from "../../commun";
import { D_PLOUF, H, K, deb, fin, plongeon, type Plongeon, type Seg } from "./coupe";
import { ARRIERE, BANC, CHARIOT, FON, H_FOND, H_MARG, OEILS, R_EXT, X0, Y, Z_DOS } from "./decor";
import { X_PERLE, Z_PERLE, aiguilles, cornet3, mouette, tricot } from "./objets";

type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; roulis?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; plie?: number; touche?: string[]; saisit?: string[]; glisse?: boolean; id?: string };
/** Pose debout, pieds plantés ; `g` / `d` : points du monde que touchent les mains. */
function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O): Pose {
  let q: Pose = { ...debout(T, gr), torse: o.torse ?? 0.02, roulis: o.roulis };
  if (o.bg) q.bg = o.bg;
  if (o.bd) q.bd = o.bd;
  q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.06);
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1);
  if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  q = plante(p, ry, ech, q);
  return o.plie ? flechit(p, ry, ech, q, o.plie) : q;
}
const etat = (o: O): ActeurM["etat"] => ({ touche: o.touche, saisit: o.saisit, glisse: o.glisse });
/** Un personnage nommé, debout. */
export const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => perso(nom, p, o.ry ?? FACE_MER, tenue(T, p, o.ry ?? FACE_MER, ECH[nom], p[0] * 3 + p[2] * 5, o), face, { ouv: o.ouv, plus: o.plus, id: o.id ?? nom, etat: etat(o) } as Partial<ActeurM>);
/** Un habitant debout. */
export const hab = (T: number, id: string, i: number, p: V3, face: Face, o: O & { ech?: number } = {}): ActeurM => { const e = o.ech ?? 0.93 + 0.12 * alea(i * 5 + 2), ry = o.ry ?? FACE_MER; return habitant(id, i, p, ry, tenue(T, p, ry, e, i * 1.7, o), face, { ech: e, ouv: o.ouv, plus: o.plus, etat: etat(o) }); };
export const qui = (A: ActeurM[], id: string): ActeurM => A.find((a) => a.id === id) ?? A[0];

// ------------------------------------------------------------------ Le facteur
type Cle = { t: number; b: V3; rx: number; q: Pose; ry?: number };
const EF = ECH.facteur, Z_M = FON[2] - R_EXT; // bord de la margelle côté mer
/** Pieds à partir du bassin : `b` = centre du bassin (monde), corps basculé de `rx`. */
const pieds = (b: V3, ry: number, rx: number, y: number, e: number): V3 => { const h = (0.95 + y) * e; return [b[0] - Math.sin(ry) * Math.sin(rx) * h, b[1] - Math.cos(rx) * h, b[2] - Math.cos(ry) * Math.sin(rx) * h]; };
const P0: Pose = { bg: [0, 0.06, -0.05], bd: [0, 0.06, -0.05], jg: [0, 0.03, 0.04], jd: [0, 0.03, 0.04], tete: [0, 0, 0] };
const po = (o: Partial<Pose>): Pose => ({ ...P0, ...o });
/** Temps relatifs au plouf : il se relève en salua(n)t ; `salue` et `leve` = délais après le plouf (Infinity : jamais dans ce plan). */
export type SpecPlouf = Plongeon & { leve?: number; salue?: number; z0?: number; v?: number };
export const specPlouf = (d: Donnees, s: Seg): SpecPlouf | null => {
  const q = plongeon(d, s); if (!q) return null;
  switch (s) {
    case "FAC-1": return { ...q, salue: 0.2, leve: Infinity };
    case "FAC-2": return { ...q, leve: 0.3, salue: 0.42 };
    case "FAC-3": return { ...q, leve: 0.75, salue: 1.05 };
    case "FAC-4": return { ...q, leve: 0.75, salue: 1.05 };
    case "QUE-4": case "QUE-5": return { ...q, salue: 0.42, leve: Infinity, v: 1.35 };
    default: return { ...q, leve: 0.62, salue: 0.98, v: 2.05 };
  }
};
/** À la fin, il arrive de côté, en avant : ligne z de sa marche, bord de la margelle sur cette ligne, et l'endroit où il se relève. */
const Z_AV = FON[2] - 1.5, X_BORD = X0 + Math.sqrt(R_EXT * R_EXT - 1.5 * 1.5), RY_AV = -PI / 2;
export const AVANT: V3 = [X0 + 1.15, Y, FON[2] - 1.65];
/** Le facteur, à reculons (ou en avant, à la fin) : la marche, la margelle, le plouf, et le salut. */
export function facteur(T: number, s: SpecPlouf): ActeurM {
  const C = s.plouf - D_PLOUF, e = EF, dos = !s.avant, ry0 = dos ? FACE_MER : RY_AV, x = X0, zc = Z_M - 0.3, xc = X_BORD + 0.5;
  const v = s.v ?? 1.75;
  // la marche : le trajet continue un peu après la margelle, pour que rien ne ralentisse avant le choc
  const marche = (t: number) => {
    if (dos) { const l = v * 3.2, j = aReculons([[x, zc - l], [x, zc + 0.9]], 0, v), t0 = C - (l + v * 0.16) / v; return recule({ ...j, t0, t1: t0 + j.j.t1 }, t, e, () => Y, { haut: { bg: [-0.5, 0.02, -1.5], bd: [-0.42 - 0.12 * Math.sin(t * 3.1), 0.02, -1.55], tete: [0.12 * Math.sin(t * 1.1), 0.12, 0] } }); }
    const l = v * 3.0, j = trajet([[xc + l, Z_AV], [xc - 0.9, Z_AV]], C - (l + v * 0.16) / v, v), h = k01(t, C - 1.2, C - 0.8); return suit(j, t, e, () => Y, { amp: 1.25, haut: { tete: [mel(0, 0.62, h), mel(-0.1, -0.42, h), 0], torse: -0.05 } });
  };
  if (T <= C) { const m = marche(T); return perso("facteur", m.p, m.ry, m.pose, dos ? F("normal", "doux", "doux", [0, 0.2]) : F("joie", "haut", "doux"), { etat: { recule: dos }, plus: dos ? courrier : undefined }); }
  const m0 = marche(C), b0: V3 = [m0.p[0], m0.p[1] + (0.95 + (m0.pose.y ?? 0)) * e, m0.p[2]], u = T - s.plouf, eau = Y + 0.42; let ry = ry0;
  const agite = 0.16 * Math.sin(T * 9) * (1 - k01(u, 0.2, 0.8));
  const assisEau = (k: number): Pose => po({ bg: [-0.9 + agite, 0.75, -0.3], bd: [-0.9 - agite, 0.75, -0.3], jg: [-1.98 + 0.5 * agite * k, 0.12, 0.92], jd: [-1.84 - 0.5 * agite * k, 0.16, 0.84], tete: [0, 0.42, 0] });
  const sol: V3 = dos ? [x, Y + H_FOND, Z_M + 1.35] : [AVANT[0], Y + H_FOND, AVANT[2]], deb0 = plante(sol, FACE_MER, e, { ...debout(T, 1), y: -0.02, torse: 0.02 }), bD: V3 = [sol[0], sol[1] + (0.95 - 0.02) * e, sol[2]];
  const L = s.plouf + (s.leve ?? Infinity);
  const cles: Cle[] = dos
    ? [
      { t: C, b: b0, rx: 0, q: m0.pose },
      { t: C + 0.17, b: [x, Y + 0.91, zc + 0.06], rx: -0.22, q: po({ bg: [-1.9, 0.75, -0.35], bd: [-1.3, 0.95, -0.4], jg: [0.08, 0.05, 0.06], jd: [-0.06, 0.05, 0.1], tete: [0, 0.2, 0] }) },
      { t: C + 0.33, b: [x, Y + 0.98, Z_M + 0.36], rx: -0.92, q: po({ bg: [-2.7, 0.55, -0.25], bd: [-2.3, 0.85, -0.3], jg: [-0.3, 0.08, 0.3], jd: [-0.12, 0.12, 0.34], tete: [0, 0.3, 0] }) },
      { t: s.plouf, b: [x, eau + 0.06, Z_M + 0.86], rx: -0.66, q: po({ bg: [-2.2, 0.8, -0.25], bd: [-2.0, 0.95, -0.3], jg: [-1.7, 0.12, 0.7], jd: [-1.5, 0.18, 0.6], tete: [0, 0.4, 0] }) },
      { t: s.plouf + 0.16, b: [x, eau - 0.02, Z_M + 0.92], rx: -0.6, q: assisEau(1) },
      { t: s.plouf + 0.34, b: [x, eau + 0.03, Z_M + 0.92], rx: -0.52, q: assisEau(1) },
    ]
    : [
      { t: C, b: b0, rx: 0, q: m0.pose },
      { t: C + 0.16, b: [xc - 0.12, Y + 0.93, Z_AV], rx: 0.3, q: po({ bg: [-1.2, 0.5, -0.4], bd: [-1.5, 0.5, -0.3], jg: [0.16, 0.05, 0.1], jd: [0.05, 0.05, 0.2], tete: [0, -0.2, 0] }) },
      { t: C + 0.33, b: [xc - 0.72, Y + 1.04, Z_AV], rx: 1.0, q: po({ bg: [-2.3, 0.4, -0.2], bd: [-2.5, 0.35, -0.2], jg: [0.1, 0.08, 0.3], jd: [0.02, 0.1, 0.5], tete: [0, -0.4, 0] }) },
      { t: s.plouf, b: [xc - 1.2, Y + 0.72, Z_AV], rx: 1.4, q: po({ bg: [-2.8, 0.4, -0.15], bd: [-2.9, 0.4, -0.15], jg: [0.12, 0.1, 0.9], jd: [0.2, 0.14, 1.2], tete: [0, -0.5, 0] }) },
      { t: s.plouf + 0.18, b: [xc - 1.3, eau + 0.06, Z_AV], rx: 1.34, q: po({ bg: [-2.5, 0.6, -0.2], bd: [-2.5, 0.6, -0.2], jg: [0.05, 0.1, 1.2 + agite], jd: [0.1, 0.14, 1.3 - agite], tete: [0, -0.55, 0] }) },
      { t: s.plouf + 0.4, b: [xc - 1.32, eau + 0.08, Z_AV], rx: 1.2, q: po({ bg: [-1.9, 0.5, -0.4], bd: [-1.9, 0.5, -0.4], jg: [-0.1, 0.1, 1.0 + agite], jd: [0, 0.14, 1.1 - agite], tete: [0, -0.55, 0] }) },
    ];
  if (L < 1e6) { const acc: Cle = { t: L + 0.3, b: [sol[0], Y + 0.72, sol[2] + (dos ? -0.12 : 0)], rx: dos ? -0.05 : 0.2, ry: FACE_MER, q: po({ bg: [-0.7, 0.5, -0.5], bd: [-0.7, 0.5, -0.5], jg: [-1.5, 0.12, 1.62], jd: [-1.5, 0.12, 1.62], tete: [0, 0.15, 0], torse: 0.2 }) }, der = cles[cles.length - 1]; cles.push({ ...der, t: L }, acc, { t: L + 0.64, b: bD, rx: 0, ry: FACE_MER, q: { ...deb0, tete: [0.05 * Math.sin(T * 2), 0.0, 0.03] } }); }
  let i = 0; while (i < cles.length - 1 && T >= cles[i + 1].t) i++;
  const a = cles[i], z = cles[Math.min(cles.length - 1, i + 1)], w = z.t > a.t ? borne((T - a.t) / (z.t - a.t)) : 1, tombe = z.t <= s.plouf + 1e-3, k = tombe ? w : lisse(w); // la chute ne marque aucun arrêt
  const b = [0, 1, 2].map((n) => mel(a.b[n], z.b[n], k)) as V3, rx = mel(a.rx, z.rx, k); ry = dos ? FACE_MER : melAngle(a.ry ?? RY_AV, z.ry ?? RY_AV, k); let q = mixP(a.q, z.q, k);
  const debt = T >= L + 0.64, kS = s.salue === undefined ? 0 : k01(u, s.salue, s.salue + 0.28);
  let p = pieds(b, ry, rx, q.y ?? 0, e); if (debt) { p = sol; q = { ...deb0, tete: [0.05 * Math.sin(T * 2), 0.0, 0.03] }; }
  const r = debt ? 0 : rx; if (kS > 0) { const sq = squelette(p, ry, q, e, r); q = saisir(p, ry, e, q, { d: pt(sq.tete, [-0.56, 0.74, 0.34]) }, kS, r); }
  const f: Face = T < C + 0.06 ? F("normal", "doux", "doux") : u < 0.24 ? F("grand", "haut", "o") : F("joie", "haut", "rire");
  return perso("facteur", p, ry, q, f, { rx: r, ouv: u > 0.24 ? 1 : 2, posture: debt ? "debout" : "assis", etat: { enLair: !debt, glisse: debt && T < L + 1.2, saisit: ["margelle", "fond du bassin", "colonne", "vasque"] }, plus: dos && T < C + 0.2 ? courrier : undefined });
}
/** La lettre qu'il lit en marchant : tenue des deux mains, devant lui, sous le visage. */
const courrier: NonNullable<ActeurM["plus"]> = (L, sq) => { const g = pt(sq.coudeG, [-0.1, -0.5, 0.06]), d = pt(sq.coudeD, [0.1, -0.5, 0.06]), m: V3 = [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2 + 0.1, (g[2] + d[2]) / 2 - 0.05]; bx(L, m, [0.52, 0.03, 0.36], "#FFFFFF", "papier", [0.6, 0, 0], null, undefined, false); bx(L, [m[0] - 0.05, m[1] - 0.05, m[2] + 0.03], [0.5, 0.05, 0.36], "#F4E8C8", "papier", [0.6, 0.12, 0], null, undefined, false); };

/** Parapluie ouvert de `k` 0..1, tenu dans la main droite. */
const parapluie = (k: number, c: string): NonNullable<ActeurM["plus"]> => (L, sq) => {
  const h = pt(sq.coudeD, [0, -0.5, 0.06]), M = tr(null, h, [0, 0, 0]); tube(L, [h[0], h[1] - 0.35, h[2]], [h[0], h[1] + 1.75, h[2]], 0.05, "#4A3A30", "bois");
  const r = mel(0.12, 1.25, k), y = 1.66, pen = mel(1.45, 0.42, k), l = r / Math.max(0.12, Math.cos(pen)); for (let i = 0; i < 8; i++) { const P = tr(M, [0, y, 0], [0, (i * PI) / 4, 0]); bx(L, [0, -Math.sin(pen) * Math.min(l, 1.36) * 0.5, Math.cos(pen) * Math.min(l, 1.36) * 0.5], [Math.max(0.1, 0.98 * k), 0.05, Math.min(l, 1.36)], i % 2 ? c : "#FFF4E4", "tissu", [pen, 0, 0], P, undefined, false); } cy(L, [0, y + 0.08, 0], [0.07, 0.2, 0.07], "#4A3A30", "bois", undefined, M, undefined, false);
};
const X_VOIS = X0 + 4.5, Z_VOIS = 19.0;
/** La voisine de la fontaine : mouillée la première fois, trop lente la deuxième, prête la troisième. */
function voisine(T: number, s: Seg, pl: number): ActeurM {
  const u = T - pl, k = s === "FAC-1" ? 0 : s === "FAC-2" ? k01(u, 0.34, 0.72) : 1, arr = s === "FAC-1" ? k01(u, 0.08, 0.36) : 0, p: V3 = [X_VOIS, Y, Z_VOIS];
  const leve: Mb = [-1.2, 0.3, -1.35], rab = s === "FAC-2" ? k01(u, 0.1, 0.36) : 1, f = s === "FAC-1" ? (u < 0.08 ? FACE.calme : F("ferme", "inquiet", "pince")) : s === "FAC-2" ? (u < 0.1 ? FACE.loin : F("grand", "haut", "pince")) : F("joie", "doux", "sourire");
  return hab(T, "voisine", 1, p, f, { ech: 0.96, bg: arr > 0 ? mixM([0, 0.06, -0.05], [-0.5, 0.9, -0.6], arr) : undefined, bd: s === "FAC-1" ? mixM([0, 0.06, -0.05], [-0.5, 0.9, -0.6], arr) : mixM([0, 0.06, -0.05], leve, rab), torse: 0.02 + 0.12 * arr, plie: 0.08 * arr, plus: s === "FAC-1" ? undefined : parapluie(k, "#E0506A") });
}
/** Deux habitants derrière la fontaine : ils regardent la mer, et voient tout. */
const temoins = (T: number, pl: number): ActeurM[] => { const vu = T > pl + 0.12, r = 0.05 * Math.sin(T * 8) * (vu ? 1 : 0); return [hab(T, "v1", 8, [X0 - 4.25, Y, 22.8], vu ? F("grand", "haut", "o") : FACE.loin, { bd: [0.3, 0.1, -0.9], bg: [0.3, 0.1, -0.9], tete: [0.45, 0.06, 0] }), hab(T, "v2", 3, [X0 - 5.75, Y, 22.5], vu ? FACE.rit : FACE.doux, { ech: 0.7, tete: [0.5, 0.02 + r, 0] })]; };

// ------------------------------------------------------------------ Madame Perle, sur son banc
const EP = ECH.perle, P_PERLE: V3 = [X_PERLE, Y, Z_PERLE];
/** Milieu du tricot, entre les mains. */
const M_TRICOT: V3 = [X_PERLE, Y + 1.0, Z_PERLE - 0.72];
type OPerle = { /** mouvement des aiguilles 0..1 */ vite?: number; tremble?: number; file?: number; ouv?: 0 | 1 | 2; tete?: [number, number, number?]; face?: Face; /** 0 = tricote, 1 = tricot posé à côté d'elle */ pose?: number };
export function perle(T: number, o: OPerle = {}): ActeurM {
  const v = o.vite ?? 1, tb = o.tremble ?? 0, k = v * Math.sin((T * 2 * PI) / 0.62), dx = 0.024 * tb * Math.sin(T * 23), dy = 0.02 * tb * Math.sin(T * 27 + 1);
  const g: V3 = [M_TRICOT[0] - 0.3 + dx, M_TRICOT[1] + 0.02 + 0.035 * k + dy, M_TRICOT[2] + 0.02], d: V3 = [M_TRICOT[0] + 0.3 - dx, M_TRICOT[1] + 0.02 - 0.035 * k - dy, M_TRICOT[2] + 0.02 * k];
  let q = respire(assisSur(T, ASSISE(), EP, 2), T, 2, 0.05 + 0.2 * tb); q.torse = 0.1; q.tete = o.tete ?? [0.02 * Math.sin(T * 0.7), 0.3, 0.02 * Math.sin(T * 0.9)];
  const kp = o.pose ?? 0; if (kp < 1) q = saisir(P_PERLE, FACE_MER, EP, q, { g, d }, 1 - kp); // les mains quittent l'ouvrage une fois qu'il est posé
  return perso("perle", P_PERLE, FACE_MER, q, o.face ?? F("bas", "doux", "ferme"), { ouv: o.ouv, assise: true, posture: "assis", etat: { saisit: ["dossier", "banc"] }, plus: (L, sq) => { if (kp > 0) return; const a = pt(sq.coudeG, [0, -0.5, 0.06]), b = pt(sq.coudeD, [0, -0.5, 0.06]), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - 0.1]; tricot(L, [m[0], m[1] + 0.02, m[2]], T, o.file ?? 0); aiguilles(L, a, b, m, k); } } as Partial<ActeurM>);
}
/** Le petit (ou le garçon) assis à côté d'elle, jambes ballantes. */
const X_COTE = X_PERLE - 1.14;
const aCote = (T: number, nom: "petit" | "garcon", face: Face, o: O = {}): ActeurM => { const e = ECH[nom], p: V3 = [X_COTE - (nom === "garcon" ? 0.22 : 0), Y, Z_PERLE + 0.02]; let q = respire(assisSur(T, ASSISE(), e, 5, { bg: o.bg, bd: o.bd }), T, 5); q.tete = o.tete ?? [0, 0.02, 0]; if (nom === "petit") { q.jg = [q.jg[0], 0.04, (q.jg[2] ?? 1) + 0.16 * Math.sin(T * 3.4)]; q.jd = [q.jd[0], 0.04, (q.jd[2] ?? 1) - 0.16 * Math.sin(T * 3.4)]; } const sq = squelette(p, FACE_MER, q, e), gen = (m: typeof sq.genouG, x: number): V3 => pt(m, [x, 0.36, 0.02]); q = saisir(p, FACE_MER, e, q, { g: gen(sq.genouG, 0.05), d: gen(sq.genouD, -0.05) }, 1); /* les mains sur les genoux */ return perso(nom, p, FACE_MER, q, face, { ouv: o.ouv, assise: true, posture: "assis", etat: { saisit: ["dossier", "banc"], enLair: nom === "petit" }, plus: o.plus } as Partial<ActeurM>); };

// ------------------------------------------------------------------ Se retourner
/** Demi-tour sur place, à petits pas : le corps passe de la mer (π) à la ville (0) entre `t0` et `t0 + d`. */
const tourne = (T: number, t0: number, d = 0.62, vers = 0.0): number => melAngle(FACE_MER - 1e-3, vers, k01(T, t0, t0 + d));
/** La foule de la fin de la nuit : rangs face à la mer, qui se retournent de proche en proche depuis madame Perle. */
type Rang = { p: V3; i: number; t: number; enfant: boolean };
const PLACES: Rang[] = [];
for (let r = 0; r < 4; r++) for (let k = -13; k <= 13; k++) { const i = r * 40 + k + 20, x = X0 + (k + (r % 2 ? 0.5 : 0)) * 1.75 + 0.3 * (alea(i) - 0.5), z = 13.5 + r * 2.35 + 0.35 * (alea(i * 3) - 0.5); if (Math.hypot(x - FON[0], z - FON[2]) < 4.0 || (Math.abs(x - BANC[0]) < 3.1 && z > 12.9 && z < 19.4) || (Math.abs(x - CHARIOT[0]) < 2.6 && Math.abs(z - CHARIOT[2]) < 1.9) || Math.hypot(x - X0 - 12.2, z - 14.4) < 0.9 || Math.hypot(x - X0 + 12.6, z - 14.4) < 0.9 || Math.hypot(x - X0 + 5.6, z - 17.6) < 1.1) continue; PLACES.push({ p: [x, Y, z], i, t: Math.min(1.7, 0.066 * Math.hypot(x - BANC[0], z - BANC[2]) + 0.4 * alea(i * 11)), enfant: alea(i * 7) > 0.8 }); }
/** Instant où chacun se retourne (s après le début de VIL-4). */
export const foule = (d: Donnees, T: number, loinDe?: [number, number, number]): Passant[] => { const t0 = deb(d, "VIL-4") - 0.35; return PLACES.filter((q) => !loinDe || Math.hypot(q.p[0] - loinDe[0], q.p[2] - loinDe[1]) > loinDe[2]).map((q) => { const k = k01(T, t0 + q.t, t0 + q.t + 0.6), ry = FACE_MER * (1 - k) * (q.i % 2 ? 1 : -1); return { p: q.p, ry, i: q.i, ech: q.enfant ? 0.66 : 0.92 + 0.12 * alea(q.i * 5), bras: q.i % 5 === 0 ? "lampion" : "bas" } as Passant; }); };

// ------------------------------------------------------------------ Le marchand de glaces
const P_GLA: V3 = [CHARIOT[0] + 0.3, Y, CHARIOT[2] + 1.32];
/** Point où il tient le cornet, au bout du chariot (côté du garçon). */
export const CORNET: V3 = [CHARIOT[0] + 1.62, Y + 1.72, CHARIOT[2] + 0.72];
/** Instant où les boules quittent le cornet, durée de la chute (ralentie), point d'arrivée au sol. */
export const chuteBoules = (d: Donnees) => { const k = K(d); return { t0: k.tomber + 0.12, t1: k.coup + 0.05 }; };

// ------------------------------------------------------------------ L'arrière des maisons : les fenêtres qu'on perce
/** Instant où chaque fenêtre s'ouvre. Les deux premières sont celles du plan rapproché. */
export const ouvre = (d: Donnees, n: number): number => { const k = K(d), a = deb(d, "FEN-1"), b = deb(d, "FEN-2"); void k; return n === 0 ? a - 0.35 : n === 1 ? a + 0.34 : n < 6 ? b + 0.1 + 0.16 * (n - 2) : b + 0.2 + 0.095 * (n - 5); };
/** Quelqu'un penché à sa nouvelle fenêtre : le bas du corps est derrière le mur. */
function auBalcon(T: number, n: number, t0: number): ActeurM | null {
  const k = k01(T, t0 + 0.3, t0 + 0.62); if (k < 0.02) return null; const q = OEILS[n], i = [7, 11, 3, 5, 9, 1, 4, 13, 2, 6, 10, 0, 8, 12][n % 14], e = n % 3 === 1 ? 0.68 : 0.9, salut = n % 2 === 0;
  const p: V3 = [q.p[0] + 0.04, q.p[1] - 0.1 - 1.98 * e + mel(-0.5, 0, k), Z_DOS - 0.62 + 0.24 * k], s = 0.24 * Math.sin(T * 7 + n);
  return habitant(`f${n}`, i, p, 0, { ...debout(T, n), torse: 0.34 * k, tete: [0.14 * Math.sin(T * 1.6 + n), -0.24, 0.06 * Math.sin(T * 2 + n)], bg: salut ? [-2.7, 0.42 + s, -0.25] : [-1.0, 0.1, -0.9], bd: salut ? [-1.0, 0.1, -0.9] : [-2.7, 0.42 + s, -0.25] }, F("joie", "haut", "rire"), { ech: e, ouv: 1, etat: { enLair: true, fond: true, saisit: ["maison"] } });
}

/** Sa toque, un peu plus large que ses cheveux : on la voit aussi de dos. */
const toque = (L: ListeO, sq: Parameters<NonNullable<ActeurM["plus"]>>[1]): void => { bx(L, [0, 0.99, 0], [1.0, 0.3, 1.0], "#FFFFFF", "tissu", undefined, sq.tete, undefined, false); bx(L, [0, 0.86, 0], [1.03, 0.09, 1.03], "#F2A0B8", "tissu", undefined, sq.tete, undefined, false); };

// ------------------------------------------------------------------ La distribution
export function jeu(d: Donnees, T: number): ActeurM[] {
  const s = H.seg(d, T) as Seg, k = K(d), A: ActeurM[] = [], a0 = deb(d, s), a1 = fin(d, s), sp = specPlouf(d, s);
  if (s === "FAC-1" || s === "FAC-2" || s === "FAC-3" || s === "FAC-4") { A.push(facteur(T, sp!), voisine(T, s, sp!.plouf), ...temoins(T, sp!.plouf)); return A; }
  switch (s) {
    case "PER-1": { // « pourquoi ? » : il tire la main de maman ; puis on y va, le long du quai
      const j = trajet([[X0 - 1.4, 15.0], [X_PERLE - 3.0, 14.75]], k.emmene - 0.12, 2.0), m = suit(j, T, ECH.petit, () => Y), jm = trajet([[X0 - 2.55, 15.35], [X_PERLE - 4.15, 15.1]], k.emmene - 0.02, 2.0), mm = suit(jm, T, ECH.mere, () => Y), parle = bavarde(T, k.pourquoi - 0.3, k.pourquoi + 0.5, 1);
      const tire = 0.05 * Math.sin(T * 9) * fen(T, a0, a0 + 0.3, k.pourquoi + 0.4, k.emmene - 0.1), main: V3 = [(m.p[0] + mm.p[0]) / 2 + 0.05, Y + 1.12 + tire, (m.p[2] + mm.p[2]) / 2], piv = (t0: number, q: number) => (T < t0 + 0.3 ? melAngle(FACE_MER, 1.62, k01(T, t0 - 0.55, t0 + 0.02)) : q), r0 = piv(j.t0, m.ry), r1 = piv(jm.t0, mm.ry);
      const lvg = !m.enMarche; if (lvg) A.push(pers(T, "petit", [m.p[0], Y, m.p[2]], F(parle ? "grand" : "normal", "haut", parle ? "o" : "doux", [-0.4, -0.4]), { ry: r0, ouv: parle, tete: [0.62, -0.42, 0.05 * Math.sin(T * 6)], g: main, touche: ["mere"] })); else A.push(perso("petit", m.p, r0, { ...m.pose, tete: [0, -0.1, 0] }, F("joie", "haut", "sourire"), { etat: { touche: ["mere"] } }));
      A.push(mm.enMarche ? perso("mere", mm.p, r1, mm.pose, FACE.doux, { etat: { touche: ["petit"] } }) : pers(T, "mere", [mm.p[0], Y, mm.p[2]], T < k.pourquoi + 0.45 ? F("normal", "haut", "ferme", [0.4, 0.4]) : FACE.sourit, { ry: r1, tete: [mel(0, -0.5, fen(T, k.petit, k.petit + 0.35, k.pourquoi + 0.6, k.emmene)), 0.22, 0], d: main, touche: ["petit"] }));
      A.push(hab(T, "v5", 5, [X0 - 4.4, Y, 24.0], FACE.loin, { bd: [0.3, 0.12, -1.1], bg: [0.3, 0.12, -1.1] }), hab(T, "v6", 9, [X0 + 3.6, Y, 24.6], FACE.calme)); return A;
    }
    case "PER-2": { const j = trajet([[X_PERLE - 6.2, 14.75], [X_PERLE - 2.95, 14.55]], a0 - 0.7, 2.0, { ryFin: FACE_MER }), jm = trajet([[X_PERLE - 7.4, 15.2], [X_PERLE - 4.2, 15.0]], a0 - 0.66, 2.0, { ryFin: FACE_MER }), m = suit(j, T, ECH.petit, () => Y), mm = suit(jm, T, ECH.mere, () => Y);
      A.push(perle(T)); const reg = k01(T, j.t1 + 0.1, j.t1 + 0.45); A.push(perso("petit", m.p, m.ry, { ...m.pose, tete: [0.95 * -reg, -0.05, 0] }, F(reg > 0.5 ? "grand" : "normal", "haut", "doux"), {}), perso("mere", mm.p, mm.ry, m.enMarche || mm.enMarche ? mm.pose : { ...mm.pose, tete: [-0.2, 0.1, 0] }, FACE.doux, {})); A.push(hab(T, "v7", 0, [X_PERLE + 4.6, Y, 17.0], FACE.loin)); return A; }
    case "ECH-1": A.push(perle(T), aCote(T, "petit", F("grand", "haut", "sourire"), { tete: [-0.7 * (1 - k01(T, a0 + 0.9, a0 + 1.4)) + 0.3 * k01(T, a0 + 1.4, a0 + 2.4), 0.15, 0] }), hab(T, "v8", 8, [X0 - 3.0, Y, 15.2], FACE.loin), hab(T, "v9", 3, [X0 - 1.6, Y, 15.0], FACE.doux, { ech: 0.72 })); return A;
    case "PER-4": { // tout le monde pose la même question, elle répond sans lever les yeux
      A.push(perle(T, { ouv: bavarde(T, k.repond, a1 - 0.1, 2), face: F("bas", "doux", "doux") }));
      const D: Array<[number, number, number, number]> = [[-3.05, 15.9, 4, 0.93], [1.3, 17.7, 2, 0.98], [-1.25, 17.6, 11, 0.76], [2.95, 15.9, 10, 0.98]];
      D.forEach(([dx, z, i, e], n) => { const t0 = a0 + 0.18 + 0.4 * n, q = fen(T, t0, t0 + 0.28, t0 + 0.62, t0 + 0.95), p: V3 = [X_PERLE + dx, Y, z], parle = bavarde(T, t0 + 0.12, t0 + 0.6, n); A.push(hab(T, `q${n}`, i, p, F(q > 0.4 ? "grand" : "normal", "haut", q > 0.4 ? "o" : "doux"), { ech: e, ouv: parle, torse: 0.03 + 0.16 * q, tete: [borne(-dx * 0.22, -0.8, 0.8) * (dx < -3 ? -1 : 1) * (Math.abs(dx) > 3 ? -Math.sign(dx) : 1), 0.12 + 0.12 * q, 0], bd: n % 2 ? undefined : mixM([0, 0.06, -0.05], [-0.7, 0.25, -1.4], q), bg: n % 2 ? mixM([0, 0.06, -0.05], [-0.7, 0.25, -1.4], q) : undefined })); });
      return A; }
    case "PER-5": A.push(perle(T, { ouv: dit(d, T, 1, 187, 195), face: F("bas", "doux", "doux") }), aCote(T, "petit", F("grand", "haut", "ferme"), { tete: [-0.85, 0.02 - 0.1 * k01(T, a0 + 0.6, a0 + 1.0), 0.04] }), hab(T, "v7", 0, [X_PERLE + 4.8, Y, 16.8], FACE.loin)); return A;
    case "PER-6": { const st = 1 - k01(T, k.dos - 0.12, k.dos + 0.16); A.push(perle(T, { vite: st, ouv: dit(d, T, 1, 187, 195), face: F("bas", "plat", "ferme") }), aCote(T, "petit", F("grand", "inquiet", "ferme"), { tete: [mel(-0.85, 0, k01(T, k.dos, k.dos + 0.4)), 0.04, 0] })); return A; }

    // ---------------------------------------------------------------- Chapitre 4
    case "QUE-1": { // personne n'en parle : l'un siffle, l'autre se tait
      const u = k01(T, k.personne - 0.1, k.personne + 0.25), chut = fen(T, k.personne, k.personne + 0.3, a1 - 0.1, a1 + 0.3), p: V3 = [X0 + 0.2, Y, 14.9];
      A.push(pers(T, "garcon", p, F("normal", "inquiet", "ferme", [Math.round(3 * Math.sin((T - a0) * 2.1)) / 5, 0]), { tete: [0.5 * Math.sin((T - a0) * 2.1), 0.02, 0], bg: [0.1, 0.12, -0.3], bd: [0.1, 0.12, -0.3] }));
      A.push(hab(T, "q1", 13, [X0 - 1.75, Y, 15.1], u > 0.5 ? F("ferme", "haut", "pince") : FACE.calme, { ech: 0.98, bd: mixM([0, 0.06, -0.05], G.bouche(), chut), tete: [0.32 * u, 0.02, 0] }), hab(T, "q2", 12, [X0 + 2.1, Y, 15.1], u > 0.5 ? F("haut", "haut", "o") : FACE.loin, { ech: 1.02, bg: [0.35, 0.1, -1.0], bd: [0.35, 0.1, -1.0], tete: [-0.3 * u, -0.24 * u, 0] }), hab(T, "q3", 7, [X0 - 3.7, Y, 15.7], FACE.loin, { tete: [0.5 * u, 0.05, 0] }), hab(T, "q4", 2, [X0 + 4.1, Y, 15.6], FACE.calme, { tete: [-0.5 * u, 0.05, 0] })); return A; }
    case "QUE-2": case "QUE-3": {
      const parle = s === "QUE-2" ? bavarde(T, k.demande1 - 0.1, k.glaces + 0.45, 1) : 0, { t0 } = chuteBoules(d), peur = s === "QUE-3" ? k01(T, t0 - 0.3, t0 - 0.02) : 0, n = T < t0 ? 3 : 0, sec = peur * 0.05 * Math.sin(T * 21) * (1 - k01(T, t0 + 0.3, t0 + 0.7));
      const co: V3 = [CORNET[0], CORNET[1] + 0.14 * peur * (1 - k01(T, t0 + 0.2, t0 + 0.6)), CORNET[2]], pg: V3 = [CHARIOT[0] + 3.05, Y, CHARIOT[2] + 0.5];
      A.push(pers(T, "garcon", pg, s === "QUE-2" ? F("normal", "haut", "doux", [0.4, 0]) : F("grand", "haut", T > t0 + 0.2 ? "o" : "ferme", [0.4, 0.2]), { tete: [s === "QUE-2" ? 0.7 : 0.62, s === "QUE-3" ? 0.3 * k01(T, t0 + 0.1, t0 + 0.6) - 0.02 : -0.08, 0], ouv: parle, bd: [-0.1, 0.1, -0.2] }));
      A.push(pers(T, "glacier", P_GLA, peur > 0.4 ? F("grand", "inquiet", "o") : F("normal", "doux", "sourire", [0, 0.2]), { d: [co[0] + sec, co[1], co[2]], bg: peur > 0.02 ? mixM([-0.75, 0.1, -0.9], [-1.5, 0.6, -1.0], peur) : [-0.75, 0.1, -0.9], tete: [mel(-0.28, 0.0, peur), mel(0.2, 0.05, peur), 0], torse: 0.04 - 0.1 * peur, ouv: peur > 0.4 ? 2 : 0, saisit: ["chariot"], plus: (L, sq) => { toque(L, sq); const h = pt(sq.coudeD, [0, -0.52, 0.08]); cornet3(L, [h[0], h[1] + 0.12, h[2]], n, [peur * 0.25, 0, -0.35 * peur]); } }));
      A.push(hab(T, "v4", 6, [CHARIOT[0] - 3.4, Y, CHARIOT[2] + 0.6], FACE.loin)); return A; }
    case "QUE-4": case "QUE-5": { const parle = s === "QUE-4" ? bavarde(T, k.demande2 - 0.05, k.facteur + 0.35, 1) : 0, u = T - sp!.plouf, saut = fen(u, 0.02, 0.27, 0.6, 1.0);
      A.push(facteur(T, sp!), pers(T, "garcon", [X0 - 3.5, Y, 16.1], u < 0 ? F("normal", "haut", "doux", [-0.4, 0]) : F("ferme", "inquiet", "pince"), { ouv: parle, tete: [u < 0 ? -0.75 : -0.35, u < 0 ? -0.05 : 0.15, 0], bg: mixM([0, 0.06, -0.05], [-0.6, 0.8, -0.7], saut), bd: mixM([0, 0.06, -0.05], [-0.6, 0.8, -0.7], saut), torse: 0.02 + 0.08 * saut }), voisine(T, "FAC-3", sp!.plouf), hab(T, "v1", 8, [X0 - 6.6, Y, 15.0], FACE.loin, { bd: [0.3, 0.1, -0.9], bg: [0.3, 0.1, -0.9] })); return A; }
    case "DEU-1": { const r = k01(T, k.perle2, k.perle2 + 0.4); A.push(perle(T), aCote(T, "garcon", F("normal", "haut", "doux"), { tete: [-0.75 * r, 0.02, 0], ouv: bavarde(T, k.perle2 + 0.2, a1 - 0.12, 1) }), hab(T, "v8", 8, [X0 - 2.6, Y, 15.0], FACE.loin), hab(T, "v9", 3, [X0 - 1.2, Y, 14.8], FACE.doux, { ech: 0.72 }), hab(T, "v7", 0, [X_PERLE + 6.6, Y, 19.4], FACE.loin)); return A; }
    case "DEU-2": A.push(perle(T, { vite: 1 - k01(T, a0 + 0.35, a0 + 0.9), face: T > a0 + 0.6 ? F("haut", "inquiet", "ferme", [0, 0]) : F("bas", "doux", "ferme"), tete: [0, mel(0.3, 0.04, k01(T, a0 + 0.45, a0 + 0.95)), 0] }), aCote(T, "garcon", F("normal", "haut", "ferme"), { tete: [-0.8, 0.02, 0] })); return A;
    case "DEU-3": A.push(perle(T, { vite: 0.15, tremble: k01(T, a0, k.mains), file: k01(T, k.tremblaient + 0.05, a1 - 0.2), face: F("bas", "inquiet", "pince"), tete: [0, 0.32, 0] }), aCote(T, "garcon", F("grand", "inquiet", "ferme"), { tete: [-0.7, 0.24, 0] })); return A;
    case "DEU-4": case "DEU-5": case "DEU-6": { const f = s === "DEU-4" ? F("normal", "inquiet", "ferme") : F("grand", "doux", "doux"); A.push(perle(T, { vite: 0, tremble: 0.35, file: 1, ouv: dit(d, T, 4, 186, 197), face: f, tete: [0.03 * Math.sin(T * 0.9), mel(0.14, -0.02, s === "DEU-4" ? k01(T, a0, a0 + 0.6) : 1), 0] }), aCote(T, "garcon", F("grand", "haut", "ferme"), { tete: [s === "DEU-4" ? mel(-0.8, -0.6, k01(T, k.nous - 0.5, k.nous - 0.1)) : -0.72, 0.0, 0] })); if (s === "DEU-5") A.push(hab(T, "v8", 8, [X0 - 2.6, Y, 15.0], FACE.loin), hab(T, "v7", 0, [X_PERLE + 6.6, Y, 19.4], FACE.loin)); return A; }

    // ---------------------------------------------------------------- Chapitre 6 : elle se retourne la première
    case "VIL-1": { const po1 = k01(T, k.madame, k.madame + 0.42); A.push(perle(T, { vite: 1 - k01(T, a0, a0 + 0.3), pose: 0, face: po1 > 0.5 ? F("normal", "doux", "doux") : F("bas", "doux", "ferme"), tete: [0, mel(0.3, -0.04, po1), 0] })); A.push(...rangDos(T, 2)); return A; }
    case "VIL-2": { const t0 = k.levee - 0.02, up = k01(T, t0, t0 + 0.6), t1 = k.retournee - 0.12, ry = tourne(T, t1, 0.62, 0.5), av = k01(T, t0 + 0.05, t0 + 0.6), z = mel(Z_PERLE, Z_PERLE - 1.0, av), p: V3 = [X_PERLE, Y, z];
      const as0 = assisSur(T, ASSISE(), EP, 2), de = tenue(T, p, ry, EP, 2, { bg: mixM([-0.6, 0.1, -0.9], [-0.5, 0.25, -0.5], up), bd: mixM([-0.6, 0.1, -0.9], T > t1 + 0.2 ? mixM([0, 0.06, -0.05], [-0.95, -0.35, -1.75], k01(T, t1 + 0.2, t1 + 0.55)) : [0, 0.06, -0.05], up), tete: [0, mel(0.1, -0.12, k01(T, t1, t1 + 0.5)), 0] });
      A.push(perso("perle", p, ry, up < 1 ? { ...mixP(as0, de, up), torse: mel(0.05, 0.02, up) + 0.45 * Math.sin(PI * up) } : de, T < t1 + 0.3 ? F("normal", "doux", "ferme") : F("haut", "haut", "sourire"), { etat: { saisit: ["dossier", "banc"], enLair: up < 1, glisse: true }, posture: up < 0.7 ? "assis" : "debout" } as Partial<ActeurM>)); A.push(...rangDos(T, 0)); return A; }
    case "VIL-3": { const t0 = a0 + 0.02, ry = tourne(T, t0 - 0.05, 0.58), vu = T > t0 + 0.5; A.push(pers(T, "facteur", [X0 - 2.3, Y, 16.4], vu ? F("grand", "haut", "o") : FACE.calme, { ry, glisse: true, tete: [0, 0.22 * k01(T, t0 + 0.4, t0 + 0.7), 0], bg: mixM([0, 0.06, -0.05], [-0.5, 0.7, -0.7], k01(T, t0 + 0.4, t0 + 0.7)), bd: mixM([0, 0.06, -0.05], [-0.5, 0.7, -0.7], k01(T, t0 + 0.4, t0 + 0.7)) })); A.push(...rangDos(T, 1)); return A; }
    case "VIL-4": { A.push(pers(T, "perle", [X_PERLE, Y, Z_PERLE - 1.0], F("joie", "doux", "sourire"), { ry: 0.0, bd: [-0.95, -0.35, -1.75] }), pers(T, "facteur", [X0 - 2.3, Y, 16.4], FACE.rit, { ry: 0, bd: [-2.5, 0.4 + 0.16 * Math.sin(T * 7), -0.4] })); const tg = tourne(T, a0 + 0.35); A.push(pers(T, "glacier", P_GLA, T > a0 + 0.7 ? FACE.etonne : FACE.calme, { ry: tg, glisse: true, saisit: ["chariot"], plus: toque })); return A; }

    // ---------------------------------------------------------------- Aujourd'hui
    case "FEN-1": case "FEN-2": { OEILS.forEach((_, n) => { const a = auBalcon(T, n, ouvre(d, n)); if (a && (s === "FEN-2" || n < 2)) A.push(a); });
      const pein: V3 = [X0 + ARRIERE[2].x - 5.0, Y, 40.7]; if (s === "FEN-2") { const s1 = 0.3 * Math.sin((T * 2 * PI) / 0.7); A.push(hab(T, "pe1", 6, pein, FACE.rit, { ry: PI - 0.5, bd: [-1.7 + s1, 0.05, -0.35], plus: (L, sq) => pinceau(L, sq) }), hab(T, "pe2", 3, [X0 - 4.4, Y, 42.2], FACE.rit, { ry: 0.35, ech: 0.7, bg: [-2.8, 0.4 + 0.2 * Math.sin(T * 8), -0.2] }), hab(T, "pe3", 11, [X0 - 5.8, Y, 42.6], FACE.sourit, { ry: 0.6, ech: 0.62, bd: [-2.8, 0.4 + 0.2 * Math.sin(T * 7), -0.2] })); }
      return A; }
    case "FEN-3": { // face à face : il sert des gens qui ont des yeux
      const t0 = k.regarde - 0.35, ry = tourne(T, a0 + 0.02, 0.55, -0.35), p: V3 = [P_GLA[0] - 0.2, Y, P_GLA[2] + 0.3], tend = k01(T, a0 + 0.55, a0 + 1.0), vu = T > t0 + 0.2;
      A.push(pers(T, "glacier", p, vu ? F("grand", "haut", T > k.yeux + 0.1 ? "rire" : "o") : F("joie", "doux", "sourire"), { ry, glisse: true, saisit: ["chariot"], tete: [0.12 * Math.sin((T - a0) * 2.4), -0.02, 0], bg: mixM([-0.7, 0.08, -0.9], [-0.98, 0.0, -0.4], tend), bd: mixM([0, 0.06, -0.05], [-1.0, 0.7, -0.8], k01(T, k.yeux - 0.2, k.yeux + 0.15)), plus: (L, sq) => { toque(L, sq); const h = pt(sq.coudeG, [0, -0.52, 0.08]); cornet3(L, [h[0], h[1] + 0.12, h[2]], 2); } }));
      const C: Array<[number, number, number, number]> = [[-0.35, 2.4, 7, 0.74], [1.25, 2.95, 0, 0.98], [2.6, 2.7, 9, 0.95], [3.9, 3.1, 3, 0.72]];
      C.forEach(([dx, dz, i, e], n) => { const q: V3 = [p[0] + dx, Y, p[2] + dz], r = Math.atan2(p[0] - q[0], p[2] - q[2]), r1 = n === 0 ? k01(T, a0 + 0.85, a0 + 1.25) : 0; A.push(hab(T, `c${n}`, i, q, F("grand", "haut", n % 2 ? "sourire" : "rire", [0, -0.2]), { ry: r, ech: e, regard: [p[0], Y + 2.4, p[2]], bd: n ? [-0.1, 0.1, -0.2] : mixM([0, 0.06, -0.05], [-1.7, 0.0, -0.3], r1), bg: n === 1 ? [-0.75, 0.3, -1.3] : undefined })); });
      return A; }
    case "FEN-4": case "FEN-5": { const u = T - sp!.plouf, rit = u > 0.1, clap = (n: number) => G.clap(0.5 + 0.5 * Math.sin((T * 2 * PI) / 0.56 + n)); A.push(facteur(T, sp!));
      const V: Array<[number, number, number, number]> = [[-4.5, 18.2, 1, 0.96], [-4.9, 21.0, 3, 0.72], [3.9, 23.7, 5, 1.0], [-2.7, 24.3, 9, 0.98]];
      V.forEach(([dx, z, i, e], n) => { const q: V3 = [X0 + dx, Y, z], c: V3 = u < 0 ? [X0 + 4.5, Y + 2.2, Z_AV] : [AVANT[0], Y + 1.9, AVANT[2]], r = Math.atan2(X0 + 2.4 - q[0], Z_AV - q[2]); A.push(hab(T, n ? `w${n}` : "voisine", i, q, rit ? F("joie", "haut", "rire") : F("grand", "haut", "ferme"), { ry: r + (n === 0 ? 0.5 : 0), ech: e, regard: c, ouv: rit ? 1 : 0, bg: rit && n ? clap(n) : undefined, bd: n === 0 ? [-1.2, 0.3, -1.35] : rit ? clap(n) : undefined, plus: n === 0 ? parapluie(k01(T, sp!.plouf - 0.75, sp!.plouf - 0.4), "#E0506A") : undefined })); });
      return A; }
    default: return A;
  }
}
/** Pinceau et pot de peinture. */
const pinceau = (L: ListeO, sq: Parameters<NonNullable<ActeurM["plus"]>>[1]): void => { const h = pt(sq.coudeD, [0, -0.52, 0.1]), b = pt(sq.coudeD, [0, -0.95, 0.2]); tube(L, h, b, 0.06, "#8A5A36", "bois"); bx(L, b, [0.2, 0.22, 0.1], "#E8602E", "laine", undefined, null, undefined, false); };
/** Quelques dos, tout près, quand elle se retourne : personne d'autre n'a encore bougé. */
function rangDos(T: number, v: 0 | 1 | 2): ActeurM[] {
  const D: Array<[number, number, number, number]> = v === 0 ? [[X_PERLE - 6.4, 14.2, 5, 1.0], [X_PERLE - 4.7, 16.7, 7, 0.96], [X_PERLE - 8.2, 13.8, 2, 1.0], [X_PERLE - 3.5, 17.5, 11, 0.68]] : v === 1 ? [[X0 - 5.0, 15.2, 0, 1.0], [X0 + 0.4, 15.0, 7, 0.97], [X0 + 2.1, 15.4, 10, 1.02], [X0 - 6.7, 14.9, 9, 0.95]] : [[X_PERLE - 2.5, 19.4, 5, 1.0], [X_PERLE + 3.7, 17.4, 2, 0.98]];
  return D.map(([x, z, i, e], n) => hab(T, `r${v}${n}`, i, [x, Y, z], FACE.loin, { ech: e }));
}
export { corps };
void H_MARG; void mouette;
