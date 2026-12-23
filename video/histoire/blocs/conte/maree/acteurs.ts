/** « La mer a sonné » — les gens : Lila (11 ans, ciré jaune, tresses, une dent en moins), Lila à six ans, sa mamie toute ronde, le voisin, la boulangère, la file, la rue. PUR. */
import { bx, cy, pq, type ListeO } from "../atelier/dessin";
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { dit, t } from "../atelier/temps";
import { debout, mixM, pt, tr, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, flechit, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { E, EL, EL6, EM, H, PI, alea, borne, fen, k01, lisse, mel, solVille, trajetMamie, type Donnees, type V3 } from "./histoire";
import { FILE, LILA_R, RL, SEAU, coquilleA, devantLila, gateauA, merA } from "./jeu";
import { JETEE, LIT, PANNEAU, YEAU, boule, coquillage } from "./lieux";
import { boitesMer } from "./mer";
import { nuance } from "../atelier/decors";
import { texLettre } from "./toile";

type Sq = ReturnType<typeof squelette>;
type O = Partial<ActeurM> & { rx?: number };
const CIRE = "#F7B916";
const LILA: Style = { peau: "#C98C62", poil: "#3A2016", coupe: "tresses", tenue: "manteau", haut: CIRE, bas: "#2C4A86", pied: "#D8303A", semelle: "#FFF6E0", c2: "#FFD24A", mhaut: "lisse", iris: "#5A3A1E" };
const LILA_IN: Style = { ...LILA, tenue: "pull", haut: "#F0A030", c2: "#FFF0D0", c3: "#D8453A", mhaut: "laine", pied: "#F2E6D0" };
const MAMIE: Style = { peau: "#B97C54", poil: "#E8E4DE", coupe: "court", tenue: "robe", haut: "#2F8F8A", bas: "#5A4A6A", pied: "#7A3A2E", c2: "#F2D27A", jupe: "#2F8F8A", carrure: 1.32, mhaut: "laine", iris: "#4A2E1A" };
const VOISIN: Style = { peau: "#F0C39C", poil: "#8A5A30", coupe: "couronne", tenue: "peignoir", haut: "#7A5AB8", bas: "#F2E2CC", pied: "#E8E4DA", c2: "#F2C84A", mhaut: "laine", iris: "#4A6A8A" };
const BOUL: Style = { peau: "#F2C8A4", poil: "#B4562A", coupe: "chignon", tenue: "tablier", haut: "#C8503A", bas: "#4A3A44", pied: "#5A3A2A", c2: "#FFF4E0", acc: ["boucles"], iris: "#3E7A4A" };
const GENS: Style[] = [
  { peau: "#8E5E40", poil: "#1E1614", coupe: "chignon", tenue: "manteau", haut: "#B8446A", bas: "#2E2A3A", pied: "#3A2A24", c2: "#8E2E4E", c3: "#F2E6D0", acc: ["echarpe", "boucles"] },
  { peau: "#EFC49E", poil: "#6A5A4A", coupe: "court", tenue: "manteau", haut: "#4A6A5A", bas: "#33364A", pied: "#3A2A24", c2: "#35503F", c3: "#D8963A", acc: ["beret", "lunettes"] },
  { peau: "#D8A078", poil: "#2A1A12", coupe: "boucles", tenue: "veste", haut: "#E8603A", bas: "#4A5A8A", pied: "#F2EEE6", c2: "#FFD27A", c3: "#3E7AB8", mhaut: "tissu", acc: ["sac"] },
  { peau: "#F2CDAA", poil: "#D8A050", coupe: "couettes", tenue: "veste", haut: "#6A8AD8", bas: "#8A4A6A", pied: "#F2EEE6", c2: "#FFE6B0", mhaut: "tissu" },
];
const N = false as const;
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g, fort));

/** Ciré : capuche, gros boutons-pression, bandes claires. */
function cire(L: ListeO, sq: Sq): void {
  const T0 = sq.torse, d = nuance(CIRE, 0.86); bx(L, [0, 0.99, -0.3], [0.78, 0.36, 0.34], CIRE, "lisse", [0.3, 0, 0], T0, undefined, N); bx(L, [0, 0.98, 0.0], [0.72, 0.16, 0.62], d, "lisse", undefined, T0, undefined, N);
  for (let i = 0; i < 4; i++) boule(L, [0.0, 0.84 - i * 0.24, 0.3], [0.09, 0.09, 0.04], "#FFF6E0", "lisse", T0); for (const s of [-1, 1]) bx(L, [s * 0.29, 0.22, 0.29], [0.28, 0.26, 0.05], d, "lisse", undefined, T0, undefined, N);
  bx(L, [0, 0.06, 0], [1.0, 0.07, 0.62], "#FFF0C0", "lisse", undefined, T0, undefined, N);
}
/** Rubans rouges au bout des tresses. */
const lila = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O & { dedans?: boolean; non?: boolean; id?: string; ech?: number } = {}): ActeurM => {
  const { dedans, non, id, ech, plus, ...r } = o; return acteur(id ?? "lila", p, ry, ech ?? EL, pose, dedans ? LILA_IN : LILA, cligne({ ...face, traits: ["joues", "trou", "taches", ...(face.traits ?? [])] }, T, 0.2, non), { ...r, plus: (L, sq, tt) => { if (!dedans) cire(L, sq); plus?.(L, sq, tt); } });
};
/** Mamie : foulard à fleurs noué, ventre rond, châle. `eau` = trempée jusqu'aux chaussettes. */
const mamie = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O & { non?: boolean } = {}): ActeurM => {
  const { non, plus, ...r } = o; return acteur("mamie", p, ry, EM, pose, MAMIE, cligne({ ...face, traits: ["joues", "rides", "cils", ...(face.traits ?? [])] }, T, 0.55, non), { ...r, plus: (L, sq, tt) => {
    const C = "#D02E62", h = sq.tete, T0 = sq.torse, B = (q: V3, s: V3, c: string, M = h, R?: V3) => bx(L, q, s, c, "tissu", R, M, undefined, N);
    B([0, 0.78, -0.05], [0.98, 0.34, 0.92], C); B([0, 0.42, -0.4], [0.98, 0.9, 0.26], C); for (const s of [-1, 1]) { B([s * 0.46, 0.4, -0.06], [0.16, 0.86, 0.7], C); B([s * 0.26, -0.02, 0.24], [0.4, 0.15, 0.34], C, h, [0, s * 0.5, -s * 0.4]); B([s * 0.13, -0.12, 0.44], [0.2, 0.24, 0.09], nuance(C, 1.12), h, [0, 0, s * 0.5]); }
    B([0, 0.7, 0.42], [0.8, 0.13, 0.08], "#E8E4DE"); boule(L, [0, -0.05, 0.47], 0.13, nuance(C, 0.9), "tissu", h);
    for (let i = 0; i < 17; i++) { const a = i * 2.4, q: V3 = i < 7 ? [0.36 * Math.sin(a), 0.955, -0.05 + 0.32 * Math.cos(a)] : i < 13 ? [(i % 2 ? 1 : -1) * 0.545, 0.16 + ((i * 0.37) % 1) * 0.58, -0.3 + 0.22 * (i % 3)] : [-0.3 + (i - 13) * 0.2, 0.8 + 0.06 * (i % 2), 0.42]; const c = ["#FFE27A", "#FFF4E8", "#7FD8C8"][i % 3]; for (let k = 0; k < 4; k++) { const b = k * 1.57 + i; boule(L, [q[0] + (i < 7 || i >= 13 ? 0.05 * Math.sin(b) : 0), q[1] + (i < 7 ? 0 : 0.05 * Math.cos(b)), q[2] + (i < 7 ? 0.05 * Math.cos(b) : i < 13 ? 0.05 * Math.sin(b) : 0)], [0.09, 0.09, 0.09], c, "mat", h); } boule(L, q, 0.07, "#F08A2A", "mat", h); }
    boule(L, [0, 0.36, 0.1], [1.4, 1.06, 1.12], MAMIE.haut, "laine", T0); boule(L, [0, 0.68, 0.2], [1.16, 0.62, 0.78], MAMIE.haut, "laine", T0); for (const s of [-1, 1]) B([s * 0.36, 0.66, 0.1], [0.46, 0.7, 0.86], "#F0C860", T0, [0, 0, s * 0.28]); B([0, 0.6, -0.34], [1.2, 0.74, 0.12], "#F0C860", T0); for (let i = 0; i < 3; i++) boule(L, [0, 0.6 - i * 0.2, 0.66 - 0.03 * i], [0.09, 0.09, 0.05], "#FFF4E0", "lisse", T0);
    plus?.(L, sq, tt);
  } });
};
const LV = (d: Donnees, T: number, s: number, a = 0, b = 999): number => dit(d, T, s, a, b);
/** Coquillage tenu dans la paume (droite sauf mention). */
const tient = (e = 0.4, r: V3 = [0.3, 0.6, 1.1], c: "g" | "d" = "d", q: V3 = [0, -0.62, 0.12]) => (L: ListeO, sq: Sq): void => coquillage(L, pt(c === "d" ? sq.coudeD : sq.coudeG, q), e, r);

/** Passants de la ville : ils ralentissent et regardent la mer. */
function passants(d: Donnees, T: number, n: number[], fixe = false): ActeurM[] {
  const S: Array<{ p: V3; ry: number; s: number }> = [{ p: [3.35, 0, 11.6], ry: PI + 0.9, s: 0 }, { p: [-3.35, 0, 10.4], ry: PI - 1.0, s: 1 }, { p: [3.3, 0, 15.2], ry: PI + 0.4, s: 2 }, { p: [-3.3, 0, 17.6], ry: PI - 0.5, s: 3 }, { p: [4.6, 0, 1.5], ry: -1.2, s: 0 }, { p: [-4.3, 0, 1.9], ry: 1.2, s: 1 }, { p: [-6.3, 0, 1.35], ry: 0.9, s: 2 }];
  return n.map((i) => { const q = S[i], p: V3 = [q.p[0], solVille(q.p[0], q.p[2]), q.p[2]], ech = q.s === 3 ? 0.66 : q.s === 2 ? 0.92 : 0.98, C = merA(d, T)[0], v: V3 = C ? [C.p[0], C.p[1] + 2.6, C.p[2]] : [0, 6, 40], w = Math.sin(T * 5 + i); const ps = deb(p, q.ry, ech, T, i * 1.7, { tete: regarde(p, q.ry, ech, v, 1), bd: i % 3 === 0 ? [-2.6 + 0.2 * w, 0.2, -0.5] : [0.1, 0.1, -0.2], bg: i % 3 === 1 ? [-1.5, -0.45, -2.1] : [0, 0.1, -0.2] }); return acteur(`passant${i}`, p, q.ry, ech, ps, GENS[q.s], F("grand", "haut", i % 3 === 1 ? "o" : "sourire"), { figurant: true, ouv: 1 }); });
}
/** Marcheurs qui traversent le fond. */
const marcheurs = (T: number, L: Array<[Array<[number, number]>, number, number, number]>): ActeurM[] => L.map(([pts, v, dec, s], i) => { const l = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), Pn = l / v + 0.8, k = Math.floor((T + dec) / Pn), m = suit(trajet(k % 2 ? [...pts].reverse() : pts, 0, v), T + dec - k * Pn, 0.95, solVille); return acteur(`marcheur${i}`, m.p, m.ry, 0.95, m.pose, GENS[s], F("normal", "doux", "sourire"), { figurant: true }); });

// ------------------------------------------------------------------ Qui joue quoi
export const acteurs = (d: Donnees, T: number): ActeurM[] => {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), u = T - c;
  switch (pl) {
    case "doigt": return [];
    case "sonne": {
      // de dos trois quarts, le coquillage caché derrière elle, le visage qui se retourne : prise en faute
      const p: V3 = [0.52, 0, -1.55], ry = -0.95, s = k01(T, 0.05, 0.3), b = 0.05 * Math.sin(T * 13) * (1 - k01(T, 0.5, 0.9));
      const base = deb(p, ry, EL, T, 0, { torse: 0.02 - 0.05 * s, tete: [mel(0.25, -0.98, s), mel(0, 0.1, s), mel(0, 0.08, s)], roulis: 0.03 * Math.sin(T * 6) }), m = loc(p, ry, [0.02 + b, 1.02 + 0.04 * Math.abs(b) * 10, -0.52]);
      return [lila(p, ry, saisir(p, ry, EL, base, { g: loc(p, ry, [0.16 + b, 0.98, -0.42]), d: loc(p, ry, [-0.14 + b, 0.98, -0.42]) }), F("grand", "inquiet", "force", [-0.8, 0.1]), T, { ouv: LV(d, T, 0), non: true, plus: (L) => coquillage(L, m, 0.5, [0.2, ry + PI + 0.4, 0.5]) })];
    }
    case "voulait": {
      const w = Math.sin(u * 3.6 + 0.5), p: V3 = [-0.12 * w, 0, -1.75], ry = 0.5 * w, tr0 = fen(T, c + 0.75, c + 1.0, c + 1.45, c + 1.7), base = deb(p, ry, EL, T, 0, { torse: -0.04, tete: [-0.4 * w - 0.95 * tr0, 0.02 - 0.05 * tr0, 0.06 * w], roulis: -0.06 * w }), m = loc(p, ry, [0.0, 1.02, -0.52]);
      return [lila(p, ry, saisir(p, ry, EL, base, { g: loc(p, ry, [0.16, 0.98, -0.42]), d: loc(p, ry, [-0.14, 0.98, -0.42]) }), F(u > 1.0 ? "normal" : "grand", "inquiet", "sourire", [-0.6 + 0.5 * w, 0.2]), T, { ouv: LV(d, T, 0), non: true, plus: (L) => coquillage(L, m, 0.46, [0.2, ry + PI, 0.5]) }), ...passants(d, T, [4, 6])];
    }
    case "regle": {
      const p: V3 = [0.42, 0, -0.55], ry = PI - 0.18, k = k01(T, e.montre - 0.2, e.montre + 0.15), g = 0.05 * Math.sin(T * 5), cible: V3 = [PANNEAU[0] + 0.72, 2.0 + g, -0.05], base = deb(p, ry, EL, T, 0, { torse: 0.04, tete: [mel(0, 0.32, fen(T, e.montre, e.montre + 0.3, e.montre + 1.0, e.montre + 1.4)), -0.04, 0.06 * Math.sin(T * 2.2)], bg: [-0.2, 0.1, -0.3] });
      return [lila(p, ry, mixP(base, saisir(p, ry, EL, base, { g: cible }), k), F("normal", "haut", "sourire", [0.1, 0]), T, { ouv: LV(d, T, 1, 0, 6) })];
    }
    case "caillou": {
      // Nino, six ans : il ramasse, on lui tape sur l'épaule, il repose
      const p: V3 = [1.12, -0.05, 0.75], ry = 2.35, ech = 0.68, bas1 = 1 - k01(T, e.ramasse + 0.05, e.ramasse + 0.42), bas2 = fen(T, e.repose - 0.1, e.repose + 0.25, e.repose + 0.42, e.repose + 0.75), b = Math.max(bas1, bas2), tourne = k01(T, e.tape + 0.12, e.tape + 0.4) * (1 - k01(T, e.repose - 0.2, e.repose + 0.1)), apres = k01(T, e.repose + 0.5, e.repose + 0.8);
      const base = flechit(p, ry, ech, deb(p, ry, ech, T, 2, { torse: 0.12 + 0.62 * b, tete: [mel(0, 1.05, Math.max(tourne, apres * 0.95)), mel(0.0, -0.25, tourne), 0] }), 0.42 * b), sol: V3 = loc(p, ry, [-0.12, 0.12, 0.82]), haut = loc(p, ry, [-0.12, 1.12, 0.62]), m: V3 = [mel(haut[0], sol[0], b), mel(haut[1], sol[1], b), mel(haut[2], sol[2], b)], tenu = T < e.repose + 0.28;
      return [acteur("nino", p, ry, ech, saisir(p, ry, ech, base, { d: m, g: apres > 0.5 ? undefined : loc(p, ry, [0.2, 0.75, 0.42]) }), GENS[2], F(tourne > 0.4 ? "grand" : "normal", tourne > 0.4 ? "haut" : "doux", tourne > 0.4 ? "o" : "sourire", [0.3, 0]), { ouv: 1, plus: (L) => { const q = tenu ? ([m[0], m[1] - 0.05, m[2]] as V3) : ([sol[0], 0.06, sol[2]] as V3); boule(L, q, [0.26, 0.2, 0.24], "#F2EEE6", "lisse"); } }),
        acteur("maman", [2.6, -0.05, 1.9], -2.5, 0.98, deb([2.6, -0.05, 1.9], -2.5, 0.98, T, 3, { tete: [0.5, 0, 0], bg: [-0.4, 0.2, -1.6] }), GENS[0], F("normal", "haut", "sourire"), { figurant: true })];
    }
    case "remonte": return [...passants(d, T, [0, 1, 2, 3]), ...marcheurs(T, [[[[14, 2.4], [-14, 2.3]], 1.5, 5.2, 1]])];
    case "chez": return [];
    case "baskets": case "parquet": return voisin(d, T);
    case "boulangere": case "queue": case "monde": return boutique(d, T);
    case "pris": {
      const p: V3 = [0.62, 0, -1.55], ry = PI + 0.1, k = k01(T, e.ouvre, e.ouvre + 0.4), a = 1 - k01(T, c, c + 0.35), base = deb(p, ry, EL, T, 0, { torse: 0.05, tete: [-0.1 + 0.18 * Math.sin(u * 1.4), 0.08 * k, -0.08], bg: [0.05, 0.1, -0.3] });
      const m = loc(p, ry, [mel(-0.1, -0.02, k), mel(0.95, 1.36, k), mel(-0.35, 0.74, k)]), ps = saisir(p, ry, EL, base, { d: m, g: k > 0.05 ? loc(p, ry, [0.22, mel(0.95, 1.28, k), mel(0.1, 0.66, k)]) : undefined }); void a;
      return [lila(p, ry, ps, F(k > 0.5 && u > 2.2 ? "plisse" : "normal", "inquiet", k > 0.6 ? "sourire" : "ferme", [0.05, 0.1 + 0.25 * k]), T, { ouv: LV(d, T, 4, 0, 7), plus: (L) => coquillage(L, [m[0], m[1] + 0.13, m[2] - 0.05], 0.44, [0.25, PI + 0.3 + 0.2 * Math.sin(T * 1.5), 0.7]) })];
    }
    case "mamie": case "jamais": case "oreille": return chambre(d, T);
    case "rends": case "part": case "goutte": case "bouteille": case "ecriture": case "sixans": return seuil(d, T);
    case "jetee": case "pousser": {
      const p: V3 = [0, JETEE.y, -0.75], ry = 0, j = e.jette;
      if (pl === "jetee") { const a = k01(T, c, j - 0.12), l = k01(T, j - 0.12, j + 0.12), base = deb(p, ry, EL6, T, 0, { torse: mel(-0.16 * a, 0.26, l) - 0.2 * k01(T, j + 0.4, j + 0.9), tete: [0, mel(-0.1, -0.12, l), 0], bg: [-0.5 * l - 0.3, 0.3, -0.5], bd: [mel(-2.6 - 0.5 * a, -1.1, l), 0.12, mel(-0.9, -0.1, l)] }); return [lila(p, ry, base, F("grand", "haut", "o", [0, 0]), T, { id: "lila6", ech: EL6, ouv: LV(d, T, 7, 0, 7), plus: (L, sq) => { if (T < j) bouteille(L, pt(sq.coudeD, [0, -0.66, 0.05]), [0.2, 0, 0.6 + 0.5 * a], 0.42); } })]; }
      const s = Math.sin(u * 9) * 0.05, k = k01(T, e.pousse - 0.1, e.pousse + 0.12) * (1 - 0.6 * k01(T, e.plait - 0.1, e.plait + 0.15)), pl2 = k01(T, e.plait - 0.1, e.plait + 0.15);
      const base = deb(p, ry, EL6, T, 0, { torse: 0.08 + 0.1 * k, tete: [0, mel(0.0, -0.04, pl2), 0.16 * pl2], bg: mixM([-0.2, 0.2, -0.5], [-1.35, 0.95, -0.2], k) as Mb, bd: mixM([-0.2, 0.2, -0.5], [-1.35, 0.95, -0.2], k) as Mb, roulis: s }), y = 0.98 + 0.03 * Math.sin(u * 14) * pl2;
      return [lila(p, ry, pl2 > 0.02 ? saisir(p, ry, EL6, base, { g: loc(p, ry, [0.09, y, 0.46]), d: loc(p, ry, [-0.09, y, 0.46]) }, pl2) : base, F(pl2 > 0.5 ? "joie" : "grand", pl2 > 0.5 ? "doux" : "haut", "o", [0, 0]), T, { id: "lila6", ech: EL6, ouv: LV(d, T, 7, 8, 12), non: true })];
    }
    case "jure": case "poussee": {
      const p: V3 = [0.35, solVille(0, 8.3), 8.3], f = T - e.fend, h = Math.exp(-Math.max(0, f) * 2.2) * (f > 0 ? 1 : 0), base = deb(p, 0, EL, T, 0, { torse: mel(-0.06, -0.16, h) , tete: pl === "jure" ? [0.75 * fen(T, c + 0.3, c + 0.6, c + 1.1, c + 1.4), mel(0.0, -0.36, k01(T, e.souffle, e.ouvreMer)), 0] : [0, -0.4, 0], bg: mixM([-0.1, 0.12, -0.3], [-0.9, 0.85, -0.4], pl === "poussee" ? k01(T, e.ouvreMer + 0.1, e.ouvreMer + 0.5) : 0) as Mb, bd: mixM(pl === "jure" ? [-1.9, -0.25, -1.3] : [-0.1, 0.12, -0.3], [-0.9, 0.85, -0.4], pl === "poussee" ? k01(T, e.ouvreMer + 0.1, e.ouvreMer + 0.5) : 0) as Mb });
      return [lila(p, pl === "jure" ? 0.35 : 0, plante(p, pl === "jure" ? 0.35 : 0, EL, base), F("grand", "haut", "o", [0, -0.3]), T, { ouv: LV(d, T, 8, 0, 4) }), ...passants(d, T, [4, 5, 0, 1]).map((a) => (a.id === "passant0" || a.id === "passant1" ? { ...a } : a))];
    }
    case "derriere": case "fauteuil": {
      const p = trajetMamie(d, T), ry = PI, ech = EM, w = pl === "fauteuil" ? fen(T, c + 0.2, c + 0.5, 1e6, 1e7) : 1, s = Math.sin(T * 8.5), base = { ...assisSur(T, 0.55, ech, 0.3), tete: [0.12 * Math.sin(T * 1.7), -0.04, 0.05 * s] as V3 };
      const L: ActeurM[] = [mamie(p, ry, { ...base, bd: mixM([-0.55, 0.1, -0.9], [-2.75, 0.32 + 0.24 * s, -0.25], w) as Mb, bg: [-0.62, 0.02, -1.0] }, F("joie", "haut", "rire"), T, { ouv: 1.2, posture: "assis", etat: { enLair: true, glisse: true }, non: true })];
      if (pl === "derriere") { const q: V3 = [-0.8, solVille(0, 34), 34]; L.push(lila(q, 0, deb(q, 0, EL, T, 0, { tete: [0, -0.12, 0], bg: [-0.9, 0.7, -0.5], bd: mixM([-0.9, 0.7, -0.5], [-2.7, 0.3 + 0.25 * Math.sin(T * 8), -0.3], k01(T, e.vue - 0.3, e.vue + 0.1)) as Mb }), F("grand", "haut", "o"), T, { ouv: 1 })); }
      return L;
    }
    case "entrer": case "petite": case "serre": return retrouvailles(d, T);
    default: return fin(d, T);
  }
};
export function bouteille(L: ListeO, p: V3, r: V3, e: number, devantEau = false): void {
  const M = tr3(p, r, e);
  // devant la mer, le vrai verre disparaît (l'eau translucide se dessine après lui) : bouteille en verre dépoli, la lettre roulée bien visible au milieu
  if (devantEau) { cy(L, [0, -0.3, 0], [0.5, 0.36, 0.5], "#6FC28E", "lisse", undefined, M, undefined, N); cy(L, [0, 0.34, 0], [0.5, 0.3, 0.5], "#8FD8A8", "lisse", undefined, M, undefined, N); cy(L, [0, 0.03, 0], [0.42, 0.36, 0.42], "#FBF0D2", "papier", undefined, M, undefined, N); cy(L, [0, 0.03, 0], [0.45, 0.09, 0.45], "#D8303A", "tissu", undefined, M, undefined, N); cy(L, [0, 0.6, 0], [0.26, 0.26, 0.26], "#8FD8A8", "lisse", undefined, M, undefined, N); cy(L, [0, 0.8, 0], [0.2, 0.2, 0.2], "#B8844A", "bois", undefined, M, undefined, N); bx(L, [-0.17, 0.0, 0.19], [0.05, 0.8, 0.02], "#F4FFF8", "lisse", undefined, M, undefined, N); return; }
  cy(L, [0, 0, 0], [0.5, 1.0, 0.5], "#8FD8A8", "verre", undefined, M, undefined, N); cy(L, [0, 0, 0], [0.46, 0.96, 0.46], "#BFEFCC", "verre", undefined, M, undefined, N); cy(L, [0, 0.62, 0], [0.24, 0.34, 0.24], "#7AC898", "verre", undefined, M, undefined, N); cy(L, [0, 0.86, 0], [0.2, 0.22, 0.2], "#B8844A", "bois", undefined, M, undefined, N); cy(L, [0, -0.02, 0], [0.24, 0.74, 0.24], "#FBF0D2", "papier", [0, 0, 0.12], M, undefined, N); cy(L, [0, -0.02, 0], [0.26, 0.08, 0.26], "#D8303A", "tissu", [0, 0, 0.12], M, undefined, N); cy(L, [0, -0.49, 0], [0.5, 0.05, 0.5], "#5AA87A", "lisse", undefined, M, undefined, N);
}
const tr3 = (p: V3, r: V3, e: number) => tr(null, p, r, e, "YXZ");
/** Une basket. */
export function basket(L: ListeO, p: V3, r: V3, e = 1): void { const M = tr3(p, r, e); bx(L, [0, 0.02, 0], [0.42, 0.1, 0.92], "#FFFFFF", "mat", undefined, M, undefined, N); bx(L, [0, 0.16, -0.12], [0.38, 0.24, 0.62], "#2E9AA8", "tissu", undefined, M, undefined, N); bx(L, [0, 0.12, 0.28], [0.38, 0.16, 0.3], "#F2EEE0", "tissu", [0.15, 0, 0], M, undefined, N); for (let i = 0; i < 3; i++) bx(L, [0, 0.26 - i * 0.03, 0.02 + i * 0.09], [0.3, 0.03, 0.04], "#FFF6E0", "mat", undefined, M, undefined, N); }

/** Le voisin : canapé qui dérive, peignoir violet, une basket au-dessus du seau. Le canapé : voir effets. */
export function canapeA(d: Donnees, T: number): { p: V3; ry: number; rz: number } { void d; return { p: [-1.2 + 0.14 * Math.sin(T * 0.8), YEAU - 0.28 + 0.05 * Math.sin(T * 1.9), 0.15 + 0.06 * Math.sin(T * 1.1)], ry: 0.32 + 0.06 * Math.sin(T * 0.7), rz: 0.045 * Math.sin(T * 1.5) }; }
function voisin(d: Donnees, T: number): ActeurM[] {
  const e = E(d), s = canapeA(d, T), ech = 0.98, pl = H.seg(d, T), cri = pl === "parquet", p = loc(s.p, s.ry, [0.35, 0.33, 0.28]), ry = s.ry + (cri ? 0.05 : 0.14), base = { ...assisSur(T, 0.5, ech, 0.4), torse: 0.12, tete: cri ? regarde(p, ry, ech, [1.9, 3.4, -1.5], 0.42) : ([0.3, 0.2, 0] as V3) }, v = k01(T, e.vide - 0.5, e.vide), m: V3 = [SEAU[0] - 0.02, SEAU[1] + mel(0.62, 0.84, v) + 0.03 * Math.sin(T * 9) * v, SEAU[2] + 0.02], stop = cri ? fen(T, e.crie, e.crie + 0.15, e.crie2 + 0.5, e.crie2 + 0.9) : 0;
  const pose = saisir(p, ry, ech, base, { g: m, d: cri ? loc(p, ry, [-0.62, mel(1.1, 1.95, stop), 0.75]) : loc(p, ry, [-0.34, 0.92, 0.72]) });
  return [acteur("voisin", p, ry, ech, pose, VOISIN, cligne(cri ? F("grand", "inquiet", "o", [0.3, 0], ["moustache", "sueur"]) : F("normal", "inquiet", "ferme", [0.5, 0.4], ["moustache"]), T, 0.4, cri), { posture: "assis", etat: { enLair: true, glisse: true }, ouv: cri ? dit(d, T, 2, 10, 15) : 0, plus: (L) => { basket(L, [m[0], m[1] + 0.02, m[2]], [mel(0.4, 2.2, v), 1.35, 0], 0.9); if (!cri) basket(L, loc(p, ry, [-0.34, 0.92, 0.82]), [0.3, ry + 0.8, 0], 0.9); } })];
}
/** La file : une cliente, un monsieur, LA MER, un enfant. */
function boutique(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), g = k01(T, e.galet - 0.15, e.galet + 0.25), pb: V3 = [-2.75, 0, -1.9], ryb = 0.22, base = deb(pb, ryb, 0.95, T, 1, { torse: 0.12, tete: [mel(-0.1, 0.25, g), mel(0.26, 0.1, g), 0] }), m: V3 = [mel(-1.76, -1.92, g), mel(1.98, 2.16, g), mel(-1.12, -0.98, g)], bp = saisir(pb, ryb, 0.95, base, { d: [mel(-2.01, -2.16, g), mel(1.96, 2.14, g), mel(-1.2, -1.04, g)], g: [mel(-1.51, -1.67, g), mel(1.96, 2.14, g), mel(-1.2, -1.04, g)] });
  const { a, b, c } = FILE, Q = -PI / 2, look = pl === "monde" ? k01(T, e.poisson - 0.35, e.poisson) : 0, pk = 0.5 + 0.5 * Math.sin(T * 1.7), rb = mel(Q, Q + 1.75, look);
  return [
    acteur("boulangere", pb, ryb, 0.95, bp, BOUL, cligne(F("normal", g > 0.5 ? "inquiet" : "doux", g > 0.5 ? "pince" : "sourire", [mel(0, 0.4, g), mel(0.5, 0.25, g)], ["joues"]), T, 0.7), { plus: (L) => { boule(L, [m[0], m[1] + 0.1, m[2]], [0.46, 0.34, 0.4], "#8FA0A8", "mat"); boule(L, [m[0] + 0.08, m[1] + 0.17, m[2] + 0.06], [0.26, 0.2, 0.24], "#A8B6BC", "mat"); } }),
    acteur("cliente", a, Q + 0.15, 0.96, deb(a, Q + 0.15, 0.96, T, 2, { tete: [mel(0, 0.7, 0.5 + 0.5 * Math.sin(T * 0.9)), 0, 0], bg: [-0.35, 0.05, -1.5] }), GENS[0], cligne(F("normal", "haut", "sourire", [0.6, 0]), T, 0.1), { figurant: true, plus: (L, sq) => { const q = pt(sq.coudeG, [0, -0.6, 0.1]); cy(L, [q[0], q[1] - 0.25, q[2]], [0.5, 0.36, 0.42], "#B88A4A", "laine", undefined, null, undefined, N); } }),
    acteur("monsieur", b, rb, 1.0, deb(b, rb, 1.0, T, 4, { torse: 0.06 * look, tete: pl === "monde" ? [mel(0.2, 0.0, look), mel(0, -0.02, look), 0.05 * Math.sin(T * 3)] : [0.15 * Math.sin(T), 0.25, 0], bd: [-0.8, 0.1, -1.4], bg: [-0.1, 0.1, -0.3] }), GENS[1], cligne(pl === "monde" && look > 0.6 ? F("grand", "haut", "ferme", [0, 0]) : F("normal", "plat", "ferme", [0, 0.5]), T, 0.45), { plus: (L, sq) => { const q = pt(sq.coudeD, [0, -0.6, 0.14]); if (pl !== "monde") bx(L, [q[0] - 0.05, q[1] + 0.2, q[2]], [0.05, 0.62, 0.5], "#F2EEE0", "papier", [0, 0, 0.3], null, undefined, N); } }),
    acteur("petit", c, Q, 0.64, deb(c, Q, 0.64, T, 5, { tete: [0.35 * Math.sin(T * 1.2), -0.34, 0], bd: [-1.6 - 0.3 * pk, 0.1, -0.2], bg: [0.1, 0.12, -0.3] }), GENS[3], cligne(F("grand", "haut", "sourire", [0, -0.5]), T, 0.8), { figurant: true }),
  ];
}
/** La chambre, le soir : le téléphone à l'oreille, puis le coquillage à la MÊME oreille, même geste. */
function chambre(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c, p: V3 = [LIT[0] - 0.15, 0.12, 0.0], ry = pl === "jamais" ? -0.35 : -0.1, tel = pl === "mamie" ? 1 : pl === "jamais" ? 1 - k01(T, e.baisse, e.baisse + 0.45) : 0, co = pl === "oreille" ? k01(T, e.porte, e.porte + 0.5) : 0, k = Math.max(tel, co);
  const base: Pose = { ...assisSur(T, 0.9, EL, 0.2), torse: 0.03 + 0.05 * co, tete: pl === "jamais" ? [mel(0.1, -0.42, k01(T, e.baisse, e.baisse + 0.5)), mel(0.05, -0.12, k01(T, e.baisse, e.baisse + 0.5)), 0.1] : [0.06 * Math.sin(T * 1.1), pl === "oreille" ? mel(0.22, 0.0, co) : 0.02, 0.16 * k] };
  const sq = squelette(p, ry, base, EL), or = pt(sq.tete, [-0.62, 0.42, 0.1]), bas = loc(p, ry, [-0.18, 1.12, 0.62]), m: V3 = [mel(bas[0], or[0], k), mel(bas[1], or[1], k), mel(bas[2], or[2], k)];
  const ps = saisir(p, ry, EL, base, { d: m, g: pl === "oreille" && co < 0.4 ? loc(p, ry, [0.12, 1.08, 0.62]) : loc(p, ry, [0.36, 0.98, 0.5]) }), ferme = pl === "oreille" && T > e.ecoute + 0.1;
  const f = pl === "mamie" ? F(u > 1.7 ? "joie" : "normal", "doux", "sourire", [0.2, -0.1]) : pl === "jamais" ? F(u > 0.7 ? "haut" : "normal", "triste", "triste", [-0.4, -0.2]) : F(ferme ? "ferme" : co < 0.3 ? "bas" : "normal", ferme ? "doux" : "haut", ferme ? "sourire" : "ferme", [0, 0]);
  return [lila(p, ry, ps, f, T, { dedans: true, posture: "assis", etat: { saisit: ["lit"], touche: ["lit", "matelas", "couette"] }, ouv: ferme && T > t(d, 4, 29) + 0.6 ? 0 : LV(d, T, 4, 8, 99), non: true, plus: (L) => {
    if (pl === "oreille") coquillage(L, [m[0] - 0.02, m[1] + 0.02, m[2] + 0.03], 0.46, [0.2, mel(0.4, 1.4, co), mel(1.1, 0.3, co)]);
    else { const M = tr3(m, [0.1, ry, mel(1.2, 0.12, tel)], 1); bx(L, [0, 0, 0], [0.13, 0.62, 0.15], "#D8303A", "lisse", undefined, M, undefined, N); for (const y of [-0.29, 0.29]) boule(L, [0.05, y, 0], [0.26, 0.22, 0.26], "#D8303A", "lisse", M); }
  } })];
}
/** Devant la porte : elle rend, elle attend, elle reçoit. Tout est posé dans SON repère (`devantLila`). */
function seuil(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c, p = LILA_R, V = devantLila; let base = deb(p, RL, EL, T, 0, { tete: [0, -0.18, 0] }), f = F("normal", "doux", "sourire", [0, -0.3]), mains: { g?: V3; d?: V3 } = {}, plus: ((L: ListeO, sq: Sq) => void) | undefined, ouv = 0;
  if (pl === "rends") { const r = k01(T, e.prend + 0.2, e.prend + 0.7), a = k01(T, e.sort, e.sort + 0.4), y = mel(1.0, 1.19, a) + 0.05 * k01(T, e.tiens, e.pardon) - 0.3 * r, z = mel(0.44, 0.6, a) + 0.24 * k01(T, e.tiens, e.tiens + 0.35) - 0.35 * r; mains = { g: V([0.13, y, z]), d: V([-0.13, y, z]) }; base = deb(p, RL, EL, T, 0, { torse: 0.08 + 0.1 * fen(T, e.pardon - 0.1, e.pardon + 0.1, e.pardon + 0.4, e.pardon + 0.7), tete: [0.0, mel(0.02, -0.16, k01(T, e.pardon, e.pardon + 0.4)), 0] }); f = F(T > e.pardon ? "normal" : "bas", "inquiet", T > e.prend + 0.4 ? "sourire" : "triste", [0, T > e.pardon ? -0.5 : 0.2]); ouv = LV(d, T, 5, 0, 5); }
  if (pl === "part") { const a = fen(T, e.salut, e.salut + 0.25, e.pas - 0.1, e.pas + 0.25), w = Math.sin(T * 10); base = deb(p, RL, EL, T, 0, { tete: [mel(0, -0.5, k01(T, e.pas + 0.1, e.pas + 0.5)), -0.15, 0.1 * k01(T, e.pas, e.pas + 0.4)], bg: mixM([0, 0.1, -0.2], [-2.7, 0.35 + 0.22 * w, -0.35], a) as Mb, bd: mixM([0, 0.1, -0.2], [-0.4, 0.55, -1.2], k01(T, e.pas, e.pas + 0.4)) as Mb }); f = F("normal", T > e.pas ? "haut" : "doux", T > e.pas ? "ferme" : "sourire", [0.4, -0.2]); ouv = LV(d, T, 5, 5, 10); }
  if (pl === "goutte") { base = deb(p, RL, EL, T, 0, { torse: -0.02, tete: [-0.3 + 0.25 * Math.sin(T * 1.6), -0.1, 0], bg: [0.28, 0.06, -0.5], bd: [0.28, 0.06, -0.5] }); f = F(u > 1.3 ? "plisse" : "normal", "inquiet", "pince", [0.5 * Math.sin(T * 4), -0.2]); ouv = LV(d, T, 5, 11, 15); }
  if (pl === "bouteille") { const k = k01(T, e.tend - 0.1, e.tend + 0.3), s = k01(T, e.saisit, e.saisit + 0.3); mains = k > 0.02 ? { g: V([0.23, mel(1.0, 1.58, k), mel(0.38, 0.92, k) - 0.1 * s]), d: V([-0.23, mel(1.0, 1.58, k), mel(0.38, 0.92, k) - 0.1 * s]) } : {}; base = deb(p, RL, EL, T, 0, { torse: 0.06 * k, tete: [0, mel(-0.16, 0.06, k), 0.05 * Math.sin(T * 2)] }); f = F("grand", "haut", s > 0.5 ? "sourire" : "o", [0, 0.1]); ouv = LV(d, T, 6, 0, 9) || 0.6 * (1 - s); }
  if (pl === "ecriture" || pl === "sixans") { const leve = pl === "sixans" ? k01(T, c + 0.12, c + 0.5) : 0, lu = pl === "ecriture", q = V([0, lu ? 1.2 : 0.98, lu ? 0.98 : 0.7]); mains = lu ? { g: V([0.4, 1.16, 0.84]), d: V([-0.4, 1.16, 0.84]) } : { g: V([0.38, 0.9, 0.66]), d: V([-0.38, 0.9, 0.66]) }; base = deb(p, RL, EL, T, 0, { torse: 0.04, tete: [0.03 * Math.sin(T * 2) - 0.2 * leve, lu ? -0.12 : mel(0.36, -0.12, leve), 0] }); f = F(pl === "sixans" && leve > 0.4 ? "grand" : "bas", "triste", "o", [0, mel(0.5, -0.3, leve)], [], pl === "sixans" ? 1 : 0); ouv = lu ? 0 : LV(d, T, 6, 9, 99); plus = (L) => feuille(L, q, lu ? -1.18 : -0.35, RL); }
  const ps = Object.keys(mains).length ? saisir(p, RL, EL, base, mains) : base;
  return [lila(p, RL, ps, f, T, { ouv, plus, non: pl === "ecriture" }), ...passants(d, T, pl === "part" || pl === "goutte" ? [4, 6] : [4])];
}
/** La lettre dépliée, tenue à deux mains : le texte regarde Lila. */
export function feuille(L: ListeO, p: V3, pen: number, ry = 0): void { const M = tr(null, p, [-pen, ry, 0], 1, "YXZ"); bx(L, [0, 0.04, 0.012], [0.78, 1.02, 0.012], "#F6ECD0", "papier", undefined, M, undefined, N); pq(L, [0, 0.04, -0.002], [0.78, 1.02], texLettre(), { M, r: [0, PI, 0], rug: 0.9 }); }

/** Mamie à la porte, puis dans les bras. */
export const PM: V3 = [-0.12, 0, 0.95];
function retrouvailles(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c;
  if (pl === "entrer") {
    const p = PM, ry = PI + 0.06, k = k01(T, e.entre - 0.15, e.entre + 0.2), w = Math.sin(T * 5), ps = deb(p, ry, EM, T, 1, { torse: 0.02, tete: [0.1 * Math.sin(T * 1.8), -0.08, 0.1 * w * 0.4], bg: mixM([-0.3, 0.32, -1.3], [-0.85, 0.75, -0.75], k) as Mb, bd: mixM([-0.3, 0.32, -1.3], [-0.85, 0.75, -0.75], k) as Mb });
    const q: V3 = [1.18, 0, -1.15], rl = -0.62, pk = k01(T, c + 0.2, c + 0.6);
    return [mamie(p, ry, ps, F(k > 0.5 && u > 1.8 ? "joie" : "normal", "haut", "rire", [0.2, 0.05]), T, { ouv: LV(d, T, 9, 11, 99) }), lila(q, rl, deb(q, rl, EL, T, 0, { torse: -0.05, tete: [-0.45, -0.04, 0], bg: mixM([0, 0.1, -0.2], [-1.6, -0.4, -2.1], pk) as Mb, bd: mixM([0, 0.1, -0.2], [-1.6, -0.4, -2.1], pk) as Mb }), F("grand", "haut", "o", [-0.3, 0], [], 1), T, { ouv: 0.8 })];
  }
  if (pl === "petite") {
    // face à face : la main de Lila mesure
    const p: V3 = [0.74, 0, 1.9], ry = -PI / 2 + 0.36, q: V3 = [-0.56, 0, 1.8], rl = PI / 2 - 0.36, k = k01(T, e.mesure, e.mesure + 0.3), v = k01(T, e.mesure + 0.45, e.mesure + 0.95), w = Math.sin(T * 5), m: V3 = loc(q, rl, [-0.12, mel(2.32, 2.3, v) - 0.16 * v, mel(0.4, 0.86, v)]);
    return [mamie(p, ry, deb(p, ry, EM, T, 1, { tete: [0, -0.2, 0.06 * w], bg: [-0.35, 0.4, -1.35], bd: [-0.35, 0.4, -1.35] }), F(u > 1.2 ? "joie" : "normal", "haut", "sourire", [0, -0.3]), T), lila(q, rl, saisir(q, rl, EL, deb(q, rl, EL, T, 0, { tete: [-0.1, 0.12, 0] }), { d: m }, k), F("normal", "haut", "sourire", [0, 0.4], [], 1), T, { ouv: LV(d, T, 10, 0, 6) })];
  }
  // elle serre super fort : les pieds de Lila quittent le sol
  const s = k01(T, e.serre, e.serre + 0.25), h = k01(T, e.souleve, e.souleve + 0.35), b = 0.03 * Math.sin(T * 14) * h, p: V3 = [0.55, 0, 1.95], ry = -PI / 2 + 0.3, dir: V3 = [Math.sin(ry), 0, Math.cos(ry)], dist = mel(0.82, 0.74, s), y = 0.42 * h + b, q: V3 = [p[0] + dir[0] * dist, y, p[2] + dir[2] * dist], rl = ry - PI, j = 0.35 * Math.sin(T * 11) * h;
  const pm = saisir(p, ry, EM, deb(p, ry, EM, T, 1, { torse: mel(0.05, -0.12, h), tete: [0.3, mel(0, -0.12, s), -0.12 * s] }), { g: loc(q, rl, [-0.32, 0.92 + 0.2 * (1 - s), -0.34]), d: loc(q, rl, [0.32, 0.76 + 0.2 * (1 - s), -0.36]) }, mel(0.6, 1, s));
  const base: Pose = { ...debout(T, 0), torse: 0.1 * s, tete: [-0.42 * s, mel(0, 0.1, s), 0.1 * s], jg: [mel(0, 0.34, h) + j * 0.4, 0.05, mel(0, 0.95, h)], jd: [mel(0, 0.1, h) - j * 0.4, 0.05, mel(0, 0.7, h)] }, pq0 = h < 0.05 ? plante(q, rl, EL, base) : base, pL = saisir(q, rl, EL, pq0, { g: loc(p, ry, [-0.42, 1.32, -0.3]), d: loc(p, ry, [0.42, 1.36, -0.3]) }, mel(0.5, 1, s));
  return [mamie(p, ry, pm, F("joie", "doux", "rire"), T, { non: true, ouv: 0.8, etat: { saisit: ["lila"], touche: ["lila"] } }), lila(q, rl, pL, F(h > 0.4 ? "ferme" : "joie", "haut", h > 0.4 ? "rire" : "sourire", [0, 0], [], 1), T, { non: true, ouv: LV(d, T, 10, 6, 11), etat: { enLair: h > 0.05, touche: ["mamie"], saisit: ["mamie"] } }), ...passants(d, T, [4])];
}
/** Tous les trois devant la porte. */
export const FIN_L: V3 = [-0.62, 0, 2.55], FIN_M: V3 = [0.98, 0, 2.35];
function fin(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c, w = Math.sin((T - e.salue) * 9), pas = passants(d, T, pl === "abonne" ? [4, 5] : [4]);
  if (pl === "abonne") return [lila(FIN_L, 0.12, deb(FIN_L, 0.12, EL, T, 0, { tete: [0, -0.02, 0.07 * w], torse: 0.03, roulis: 0.03 * w, bd: mixM([0, 0.1, -0.2], [-2.75, 0.3 + 0.24 * w, -0.3], k01(T, e.salue - 0.1, e.salue + 0.2)) as Mb, bg: [-0.15, 0.2, -0.5] }), F("normal", "haut", "sourire"), T, { ouv: LV(d, T, 11, 0, 5) }), mamie(FIN_M, -0.14, deb(FIN_M, -0.14, EM, T, 1, { tete: [0, -0.04, -0.07 * w], bg: mixM([0, 0.2, -0.3], [-2.6, 0.32 - 0.24 * w, -0.3], k01(T, e.salue, e.salue + 0.35)) as Mb, bd: [-0.3, 0.3, -1.2] }), F("joie", "doux", "rire"), T, { ouv: 0.7 }), ...pas];
  if (pl === "demain") {
    // elle veut soulever le voile du panneau n°26 ; la mer le retient
    const p: V3 = [0.12, 0, 3.1], ry = 1.0, k = fen(T, c + 0.35, e.voile - 0.1, e.voile + 0.2, e.voile + 0.6), base = deb(p, ry, EL, T, 0, { torse: 0.08 * k, tete: [mel(-0.72, 0.1, k01(T, c + 0.2, c + 0.5) * (1 - k01(T, e.voile + 0.35, e.voile + 0.7))), -0.05, 0.1 * k], bd: [-0.1, 0.15, -0.3] });
    return [lila(p, ry, saisir(p, ry, EL, base, { g: [0.86, 1.4, 2.86] }, k), F("normal", "haut", "sourire", [mel(0, 0.4, k), 0]), T, { ouv: LV(d, T, 11, 5, 8) }), ...pas];
  }
  const g = gateauA(d, T), k = fen(T, e.gateau, e.gateau + 0.3, e.prendG + 0.15, e.prendG + 0.5), r = k01(T, e.regarde, e.regarde + 0.3), fin2 = k01(T, e.croque + 0.2, e.croque + 0.6), main: V3 = [0.72, 1.42, 2.12]; void u; void g;
  const bm = deb(FIN_M, -0.14, EM, T, 1, { tete: [mel(-0.1, -0.62, k), mel(0.1, -0.14, k), 0.05 * Math.sin(T * 3)] }), box: V3 = [0.98, 1.0, 2.98], pm = saisir(FIN_M, -0.14, EM, saisir(FIN_M, -0.14, EM, bm, { g: [box[0] + 0.3, box[1] - 0.02, box[2] - 0.05], d: [box[0] - 0.3, box[1] - 0.02, box[2] - 0.05] }), { d: main }, k);
  return [lila(FIN_L, 0.1, deb(FIN_L, 0.1, EL, T, 0, { torse: 0.05 + 0.05 * r, tete: [mel(0.35, -0.06, r) + 0.55 * fin2 * (1 - k01(T, e.croque + 1.0, e.croque + 1.3)), -0.02, 0.08 * Math.sin(T * 2)], bg: mixM([-0.1, 0.15, -0.3], [-0.95, 0.42, -0.85], r * (1 - fin2)) as Mb, bd: mixM([-0.1, 0.15, -0.3], [-0.95, 0.42, -0.85], r * (1 - fin2)) as Mb }), F("normal", "haut", "sourire", [0, 0]), T, { ouv: LV(d, T, 11, 8, 99) }), mamie(FIN_M, -0.14, pm, F("normal", "doux", "sourire", [mel(0, -0.5, k), 0]), T), ...pas];
}

/** La mer est un personnage : ses boîtes, pour le cadrage. (Pas pendant les plans où elle n'est qu'un décor.) */
export function sujets(d: Donnees, T: number): Array<{ id: string; boites: Array<{ c: V3; h: V3 }> }> {
  const pl = H.seg(d, T); if (["regle", "doigt", "monde", "fauteuil", "poussee", "jure"].includes(pl)) return [];
  const C = merA(d, T)[0]; return C ? [{ id: "mer", boites: boitesMer(C, T) }] : [];
}
void alea; void borne; void lisse; void coquilleA;
