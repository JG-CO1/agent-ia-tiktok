/** « Règle n°27 » (carton) — les gens : Lou (13 ans, sweat jaune, queue de cheval, téléphone), Mia (6 ans, deux couettes, bottines aux lacets défaits), le voisin pressé, papi et son petit-fils, le couple du café, la rue. PUR. */
import { bx, cy, pq, type ListeO } from "../atelier/dessin";
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { dit, t } from "../atelier/temps";
import { debout, mixM, pt, tr, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, flechit, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type Marche } from "../physique/mouvement";
import { ARDOISE, BANC, CAFE, CARTON_T, E, EA, EL, EM, EP, H, H_MARCHE, LOU0, LOU_L, LOU_T, MIA0, MIA_L, MIA_T, PI, RY_ARD, RY_BANC, RY_L, S_T, TOUR, TROU_C, TROU_K, TROU_S, alea, borne, fen, k01, lisse, mel, type Donnees, type V3 } from "./histoire";
import { N, TEINTES, bottines, carton, chapeau, lacets, lacetsPlies, livre, loc, rep, surTete, telephone, type Sq } from "./objets";
import { texDessin, type Txt } from "./toile";

type O = Partial<ActeurM> & { rx?: number };
const LOU: Style = { peau: "#E8B48A", poil: "#4A2A1A", coupe: "queue", tenue: "hoodie", haut: "#FFC32E", bas: "#3A5A9A", pied: "#F2EEE6", semelle: "#D8453A", c2: "#FFF4D0", c3: "#35A898", iris: "#5A3A1E" };
const MIA: Style = { peau: "#EDBB92", poil: "#8A4A24", coupe: "couettes", tenue: "robe", haut: "#35A898", jupe: "#35A898", bas: "#F2E2C8", pied: "#8A4A2A", semelle: "#F2D27A", c2: "#FFF4DE", c3: "#E8508A", mhaut: "laine", iris: "#3E6A3A" };
const VOISIN: Style = { peau: "#EFC49E", poil: "#3A2A20", coupe: "degrade", tenue: "costume", haut: "#3E4E86", bas: "#34426E", pied: "#2E2420", c3: "#D8453A", acc: ["cravate", "montre"], iris: "#3E5A7A" };
const PAPI: Style = { peau: "#F0C8A6", poil: "#EDE8E0", coupe: "couronne", tenue: "pull", haut: "#3E7A5A", bas: "#6A5444", pied: "#5A3A28", c2: "#F2E2C0", c3: "#D8A03A", mhaut: "laine", iris: "#4A6A8A" };
const ADO: Style = { peau: "#C98C62", poil: "#241814", coupe: "boucles", tenue: "veste", haut: "#D8604A", bas: "#2E3450", pied: "#F2EEE6", c2: "#FFE2B0", c3: "#3E7AB8", mhaut: "tissu", iris: "#4A2E1A" };
const ELLE: Style = { peau: "#8E5E40", poil: "#1E1614", coupe: "chignon", tenue: "manteau", haut: "#C83A5E", bas: "#2E2A3A", pied: "#3A2A24", c2: "#8E2E4E", c3: "#F2C84A", acc: ["boucles"], iris: "#3A2216" };
const LUI: Style = { peau: "#F0C39C", poil: "#8A4A24", coupe: "meche", tenue: "pull", haut: "#3E6AA8", bas: "#4A4438", pied: "#3A2A24", c2: "#F2E6D0", c3: "#F2E6D0", mhaut: "laine", iris: "#3E6A4A" };
const GENS: Style[] = [
  { peau: "#8E5E40", poil: "#1E1614", coupe: "afro", tenue: "manteau", haut: "#E8903A", bas: "#2E2A3A", pied: "#3A2A24", c2: "#B86A24", c3: "#F2E6D0", acc: ["echarpe"] },
  { peau: "#EFC49E", poil: "#C8B8A8", coupe: "court", tenue: "manteau", haut: "#4A6A8A", bas: "#33364A", pied: "#3A2A24", c2: "#354A64", c3: "#D8453A", acc: ["beret", "echarpe"] },
  { peau: "#D8A078", poil: "#2A1A12", coupe: "carre", tenue: "veste", haut: "#8A4A9A", bas: "#4A5A8A", pied: "#F2EEE6", c2: "#FFD27A", mhaut: "tissu" },
  { peau: "#F2CDAA", poil: "#D8A050", coupe: "tresses", tenue: "veste", haut: "#D8453A", bas: "#4A5A8A", pied: "#F2EEE6", c2: "#FFE6B0", mhaut: "tissu", acc: ["bonnet"], c3: "#3E7AB8" },
];
/** Cartons-chapeaux (en unités de tête) : grand pour Mia, plus juste pour les autres. */
export const SC_M: V3 = [1.72, 1.12, 1.42], SC_P: V3 = [1.42, 0.98, 1.24];
/** Le même carton dans les bras de Mia (monde). */
const SCM: V3 = [SC_M[0] * EM, SC_M[1] * EM, SC_M[2] * EM];
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g, fort));
/** Choc sur la tête : les genoux plient, la tête s'enfonce, puis ça revient en souplesse. */
export const coup = (T: number, t0: number): number => (T < t0 ? 0 : Math.exp(-(T - t0) / 0.2) * Math.min(1, (T - t0) / 0.035 + 0.35));
const cogne = (p: V3, ry: number, ech: number, q: Pose, T: number, t0: number, f = 1): Pose => { const k = coup(T, t0); if (k < 0.01) return q; const a = q.tete ?? [0, 0, 0]; return flechit(p, ry, ech, { ...q, tete: [a[0], a[1] + 0.2 * k * f, (a[2] ?? 0) + 0.1 * k * f * Math.sin((T - t0) * 22)] }, 0.24 * k * f); };
type OL = O & { non?: boolean; id?: string; /** main qui tient le téléphone */ tel?: "g" | "d"; ecran?: number; rt?: V3 };
const lou = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: OL = {}): ActeurM => { const { non, id, tel, ecran, rt, plus, ...r } = o; return acteur(id ?? "lou", p, ry, EL, pose, LOU, cligne({ ...face, traits: ["taches", ...(face.traits ?? [])] }, T, 0.2, non), { ...r, plus: (L, sq, tt) => { if (tel) telephone(L, sq, tel, ecran ?? 1, rt); plus?.(L, sq, tt); } }); };
type OM = O & { non?: boolean; /** lacets : couleur, noués, traîne */ la?: { c?: string; noue?: [number, number]; traine?: number }; /** carton sur la tête */ ch?: { t0: number; txt: Txt; leve?: number }; ech?: number };
const mia = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: OM = {}): ActeurM => { const { non, la, ch, plus, ech, ...r } = o; return acteur("mia", p, ry, ech ?? EM, pose, MIA, cligne({ ...face, traits: ["joues", "taches", ...(face.traits ?? [])] }, T, 0.55, non), { ...r, plus: (L, sq, tt) => { bottines(L, sq, MIA.pied); lacets(L, sq, p, tt, la); if (ch) chapeau(L, sq, tt, ch.t0, SC_M, { txt: ch.txt, c: TEINTES[0] }, ch.leve); plus?.(L, sq, tt); } }); };
const LV = (d: Donnees, T: number, s: number, a = 0, b = 999): number => dit(d, T, s, a, b);
const RL = { c: "#E8323A", noue: [1, 1] as [number, number] };
const GN = { y: -0.275, jg: [0, 0.05, 1.5] as Mb, jd: [0, 0.05, 1.5] as Mb };
/** À genoux, buste penché de `a`. */
const genoux = (T: number, g: number, a: number, o: Partial<Pose> = {}): Pose => respire({ ...debout(T, g), ...GN, torse: a, bg: [-0.3, 0.1, -0.5], bd: [-0.3, 0.1, -0.5], ...o }, T, g);
/** Mains de Mia de chaque côté d'un carton dont le centre du dessous est en `c` (lacet `ry`). */
const bords = (c: V3, ry: number, w: number, y = 0.2, z = 0): { g: V3; d: V3 } => ({ g: loc(c, ry, [w / 2 + 0.03, y, z]), d: loc(c, ry, [-w / 2 - 0.03, y, z]) });
/** Marcheurs du fond, un carton sous le bras. */
const marcheurs = (T: number, Q: Array<[Array<[number, number]>, number, number, number]>): ActeurM[] => Q.map(([pts, v, dec, s], i) => { const l = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), Pn = l / v + 0.8, k = Math.floor((T + dec) / Pn), m = suit(trajet(k % 2 ? [...pts].reverse() : pts, 0, v), T + dec - k * Pn, 0.95, undefined, { haut: i % 2 ? { bg: [-0.75, -0.05, -1.35], bd: [-0.75, -0.05, -1.35] } : undefined }); return acteur(`marcheur${i}`, m.p, m.ry, 0.95, m.pose, GENS[s], F("normal", i % 2 ? "inquiet" : "doux", i % 2 ? "ferme" : "sourire"), { figurant: true, plus: i % 2 ? (L) => carton(L, rep(loc(m.p, m.ry, [0, 0.98, 0.62]), m.ry), [0.86, 0.6, 0.64], { muet: true, nom: N, c: TEINTES[2] }) : undefined }); });
/** Passants arrêtés qui regardent (le ciel, la scène). */
const badauds = (T: number, Q: Array<[V3, number, number, V3]>, face: Face = F("grand", "haut", "o"), bras = 0): ActeurM[] => Q.map(([p, ry, s, v], i) => { const w = Math.sin(T * 5 + i * 2); return acteur(`badaud${i}`, p, ry, s === 3 ? 0.72 : 0.96, deb(p, ry, s === 3 ? 0.72 : 0.96, T, i * 1.7, { tete: regarde(p, ry, 0.96, v), bg: bras ? [-2.3 + 0.15 * w, 0.35, -0.7] : [-0.1, 0.12, -0.3], bd: i % 2 ? [-1.5, -0.45, -2.1] : bras ? [-2.2 - 0.15 * w, 0.35, -0.7] : [0.05, 0.1, -0.2] }), GENS[s], face, { figurant: true, ouv: 1 }); });

// ------------------------------------------------------------------ Trajets partagés avec effets.ts
/** Mia repart avec son carton, jusqu'à la porte dorée. */
export const jMia = (d: Donnees) => trajet([[TROU_K[0], TROU_K[2]], [0.145, -4.4], [0.145, -9.6]], E(d).c("senva") + 0.12, 1.85, { ry0: PI * 0.72, ryFin: PI });
/** Le voisin pressé : il passe sans s'arrêter. */
export const jVoisin = (d: Donnees) => trajet([[1.75, 2.75], [-2.2, 2.55]], E(d).c("voisin") - 0.35, 1.5, { ry0: -PI / 2, ryFin: -PI / 2 });
/** La promenade, enfin : le chien devant, le voisin au bout de la laisse. */
const PV: Array<[number, number]> = [[0.45, -10.5], [0.4, -5.4], [-0.75, -0.6], [-3.4, 5.2]];
export const jChien = (d: Donnees) => trajet(PV, E(d).c("ville") - 0.62, 4.1);
export const jLaisse = (d: Donnees) => trajet(PV, E(d).c("ville") - 0.06, 4.1);
export const maVoisin = (d: Donnees, T: number): Marche => suit(jLaisse(d), T, EA, undefined, { amp: 1.2, haut: { torse: -0.16, bd: [-1.45, 0.02, -0.12], bg: [-1.15, 0.45, -0.7] } });

// ------------------------------------------------------------------ Qui joue quoi
export const acteurs = (d: Donnees, T: number): ActeurM[] => {
  if (T >= 200) return affiche(T);
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), u = T - c;
  switch (pl) {
    case "pouf": case "souleve": case "dehaut": return ouverture(d, T);
    case "regle": {
      const p: V3 = [-0.42, 0, -2.45], ry = 0.12, k = k01(T, e.montre - 0.25, e.montre + 0.1), w = Math.sin(T * 4.2) * 0.05, cible: V3 = [-1.0, 1.72 + w, -2.75];
      const base = deb(p, ry, EL, T, 0, { torse: 0.02, tete: [mel(-0.1, -0.62, fen(T, e.montre, e.montre + 0.3, e.montre + 1.0, e.montre + 1.35)), -0.03, 0.06 * Math.sin(T * 2.3)], bg: [-0.45 + 0.1 * Math.sin(T * 3), 0.12, -1.0] });
      const j = trajet([[3.0, -5.3], [-3.2, -5.5]], c - 0.5, 1.55), m = suit(j, T, EM, undefined, { haut: { bg: [-0.95, 0.02, -0.75], bd: [-0.95, 0.02, -0.75] } });
      return [lou(p, ry, mixP(base, saisir(p, ry, EL, base, { d: cible }), k), F("normal", "inquiet", "ferme", [0.0, 0]), T, { ouv: LV(d, T, 1, 0, 6), tel: "g", ecran: 0.2 }), mia(m.p, m.ry, m.pose, F("normal", "doux", "ferme"), T, { la: { traine: -0.7 }, etat: { fond: true }, plus: (L) => carton(L, rep(loc(m.p, m.ry, [0, 0.62, 0.6]), m.ry), SCM, { txt: "JOUER", nom: N }) }), ...marcheurs(T, [[[[3.4, -14.5], [-3.4, -14.2]], 1.4, 2.5, 0], [[[-3.4, -17.5], [3.4, -17.2]], 1.3, 2.2, 1]])];
    }
    case "couple": return couple(d, T);
    case "duciel": {
      const p: V3 = [-0.56, 0, 0.3], q: V3 = [0.84, 0, 0.66], a = k01(T, c + 0.05, c + 0.4), v: V3 = [0.6, 9, -2.5], sc = Math.max(...e.pluie.map((x) => coup(T, x)));
      const m0 = deb(q, -0.2, EM, T, 1, { tete: [-0.1, 0.05, 0], y: 0 }), mc = loc(q, -0.2, [0, 1.2, 0.06]);
      return [lou(p, 0.25, flechit(p, 0.25, EL, deb(p, 0.25, EL, T, 0, { torse: -0.05 * a, tete: [0.1 * a, -0.34 * a, 0.06 * a], bg: mixM([-0.2, 0.1, -0.4], [-1.15, 0.1, -1.7], a) as Mb, bd: [-0.9, 0.05, -1.5] }), 0.12 * sc), F("grand", "inquiet", "o", [0.1, -0.5]), T, { ouv: LV(d, T, 1, 14, 18), tel: "d", ecran: 0.2, non: true }),
        mia(q, -0.2, saisir(q, -0.2, EM, flechit(q, -0.2, EM, m0, 0.1 * sc), bords([mc[0], mc[1] + 0.52, mc[2]], -0.2, SCM[0] - 0.1, 0.02), 1), F("haut", "haut", "o", [0, -0.6]), T, { non: true, plus: (L) => carton(L, tr(rep([mc[0], mc[1] + 0.54 - 0.1 * sc, mc[2]], -0.2), [0, 0, 0], [0.12, 0, 0.05]), SCM, { txt: "JOUER", nom: N }) }), ...badauds(T, [[[-3.3, 0, -4.2], 0.9, 0, [0, 9, -3]], [[3.4, 0, -6.2], -0.9, 1, [0, 9, -3]], [[2.6, 0, -9.8], -0.5, 2, [0, 9, -3]]], F("grand", "haut", "o"), 1)];
    }
    case "autre": return banc2(d, T);
    case "chien": return [];
    case "promenade": return [];
    case "voisin": {
      const m = suit(jVoisin(d), T, EA, undefined, { amp: 0.9 }), cri = k01(T, e.oui - 0.15, e.oui + 0.15), w = Math.sin(T * 8) * 0.12 * k01(T, t(d, 2, 14) - 0.1, t(d, 2, 14) + 0.1);
      const pose: Pose = { ...m.pose, tete: [mel(0.3, 0.92, cri * (0.6 + 0.4 * Math.sin(u * 2.2))), 0, 0.05 * Math.sin(T * 6)], bg: [-1.2, 0.1, -1.25], bd: mixM([-0.6, 0.2, -1.2], [-2.35 + w, 0.35 + w, -0.45], k01(T, t(d, 2, 14) - 0.25, t(d, 2, 14))) as Mb };
      return [acteur("voisin", m.p, m.ry, EA, pose, VOISIN, cligne(F("normal", "haut", "force", [0.6, 0], ["sueur"]), T, 0.4), { ouv: LV(d, T, 2, 12, 15), plus: (L, sq) => { const M = tr(mainDe(sq, "g"), [0, -0.02, 0.14], [0.35, 0, 0]); cy(L, [0, 0.13, 0], [0.27, 0.4, 0.27], "#FFF6E4", "papier", undefined, M, undefined, N); cy(L, [0, 0.13, 0], [0.285, 0.15, 0.285], "#B0703E", "papier", undefined, M, undefined, N); cy(L, [0, 0.35, 0], [0.29, 0.05, 0.29], "#3A2A26", "mat", undefined, M, undefined, N); const m2 = mainDe(sq, "d"); void m2; } })];
    }
    case "truc": case "joues": return salon(d, T);
    case "regardes": return cuisine(d, T);
    case "lacets": case "rale": case "senva": case "jetait": case "porte": return couloir(d, T);
    case "ville": case "demain": case "question": return finale(d, T);
    default: return chambre(d, T);
  }
};
/** Miniatures (hors du film). 200 : Mia, les larmes aux yeux, sous « JOUER », et Lou sur son téléphone. 210 : Mia toute petite, fière, devant ses 212 cartons. */
function affiche(T: number): ActeurM[] {
  if (T < 210) {
    const p: V3 = [0.36, 0, 1.0], ry = -0.06, tb = deb(p, ry, EM, T, 1, { torse: 0.02, tete: [-0.02, -0.06, 0.07] }), M = surTete(squelette(p, ry, tb, EM), 0.36), lp: V3 = [-0.98, 0, -0.95], r = 0.36, lb = deb(lp, r, EL, T, 0, { torse: 0.08, tete: [0.02, 0.24, 0.05] });
    const ps = saisir(p, ry, EM, { ...tb, bg: [-1.6, 0.6, -0.8], bd: [-1.6, 0.6, -0.8] }, { g: pt(M, [SC_M[0] / 2 - 0.02, 0.06, 0.18]), d: pt(M, [-SC_M[0] / 2 + 0.02, 0.06, 0.18]) }, 1);
    return [mia(p, ry, ps, F("grand", "triste", "triste", [0, 0], [], 1), T, { ch: { t0: 190, txt: "JOUER", leve: 0.36 }, non: true, plus: (L) => { const C: Array<[V3, V3, number, Txt, number]> = [[[1.5, 0, -0.75], [1.05, 0.76, 0.86], -0.28, "REGARDER", 2], [[1.44, 0.76, -0.78], [0.98, 0.7, 0.82], -0.1, "LACETS", 0], [[1.52, 1.46, -0.76], [0.92, 0.66, 0.78], -0.36, "PROMENADE", 4]]; for (const [q, s, a, txt, c] of C) carton(L, rep(q, a), s, { txt, c: TEINTES[c], nom: N }); } }),
      lou(lp, r, saisir(lp, r, EL, lb, { d: loc(lp, r, [-0.16, 1.3, 0.56]), g: loc(lp, r, [0.2, 1.24, 0.5]) }), F("bas", "plat", "ferme", [0, 0.5]), T, { tel: "d", non: true })];
  }
  const p: V3 = [-0.15, 0, 0.75], w = 0.1 * Math.sin(T * 3);
  return [mia(p, 0.06, deb(p, 0.06, EM, T, 1, { torse: -0.05, tete: [0.03, -0.1, 0.08], bg: [-0.5, 1.75 + w, -0.25], bd: [-0.5, 1.75 - w, -0.25] }), F("grand", "haut", "rire"), T, { non: true, ouv: 1.2 })];
}
/** L'ouverture : le carton vient de s'écraser sur Mia, elle ne voit plus rien ; Lou, téléphone en main. */
function ouverture(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), p = MIA0, ry = pl === "pouf" ? -0.16 : -0.1, ch = { t0: e.pouf, txt: "JOUER" as Txt };
  const pa = [[-3.35, 0, -6.4], [3.3, 0, -9.5]] as V3[], fond = badauds(T, [[pa[0], 0.7, 0, [0, 2, 1]], [pa[1], -0.6, 1, [0, 2, 1]]], F("grand", "haut", "o"));
  if (pl === "pouf") {
    const s = Math.sin(T * 7.2), k = Math.exp(-T / 0.9), w = 0.3 * k + 0.16, dx = 0.16 * k01(T, 0.05, 0.75), q: V3 = [p[0] + dx, 0, p[2]];
    const base = cogne(q, ry, EM, deb(q, ry, EM, T, 1, { torse: 0.06 + 0.1 * k * Math.cos(T * 6), roulis: 0.1 * s * (0.3 + k), tete: [0.22 * Math.sin(T * 3.1), 0.02, 0.06 * s], bg: [-0.55 + w * s, 1.12 + 0.2 * Math.sin(T * 6.1), -0.35 - 0.3 * k01(T, 1.0, 1.4)], bd: [-0.55 - w * s, 1.12 - 0.2 * Math.sin(T * 6.1 + 1), -0.35 - 0.3 * k01(T, 1.0, 1.4)] }), T, -0.02, 1.5);
    const L0 = LOU0, r = 0.62, rec = 0.12 * k01(T, 0.02, 0.35), lp: V3 = [L0[0] - rec, 0, L0[2]], hop = coup(T, e.second);
    const lb = flechit(lp, r, EL, deb(lp, r, EL, T, 0, { torse: -0.12 * k01(T, 0.0, 0.25) + 0.16 * k01(T, 0.6, 1.0), tete: regarde(lp, r, EL, T > e.second - 0.25 && T < e.second + 0.55 ? [1.6, 2.2 + 4 * k01(e.second + 0.05 - T, 0, 0.3), -0.9] : [p[0], 1.75, p[2]], 1), bg: mixM([-1.7, 0.3, -1.4], [-1.1, 0.35, -0.7], k01(T, 0.5, 0.9)) as Mb }), 0.1 * hop);
    return [mia(q, ry, base, F("grand", "haut", T < 0.6 ? "o" : "force"), T, { ch, non: true, ouv: T < 0.55 ? 1.6 : 0.6 }), lou(lp, r, saisir(lp, r, EL, lb, { d: loc(lp, r, [-0.34, 1.32, 0.52]) }), F("grand", "haut", "o", [0.3, 0.1]), T, { ouv: Math.max(LV(d, T, 0, 0, 4), T < 0.3 ? 1.5 : 0), tel: "d", non: true }), ...fond];
  }
  const k = k01(T, e.leve, e.voit), u = T - e.c("souleve"), l2 = pl === "dehaut" ? 1 : k, tb = deb(p, ry, EM, T, 1, { torse: -0.04 * l2, tete: [0.12 * Math.sin(u * 2.4) * l2, -0.12 * l2, 0.05 * Math.sin(u * 3)] }), sq = squelette(p, ry, tb, EM), y0 = 0.06, M = surTete(sq, 0.44 * l2), g = pt(M, [SC_M[0] / 2 - 0.02, y0, 0.18]), dd = pt(M, [-SC_M[0] / 2 + 0.02, y0, 0.18]);
  const kb = k01(T, e.c("souleve") - 0.05, e.leve + 0.05), ps = saisir(p, ry, EM, { ...tb, bg: [-1.6, 0.6, -0.8], bd: [-1.6, 0.6, -0.8] }, { g, d: dd }, pl === "dehaut" ? 1 : 0.35 + 0.65 * kb);
  const r = 0.72, lp = LOU0, ciel = pl === "dehaut", lt = regarde(lp, r, EL, ciel ? [1.6, 7 - 6 * k01(T, e.dehaut - 0.3, e.dehaut + 0.05), 0.1] : [p[0], 1.5, p[2]], 1);
  const lb = deb(lp, r, EL, T, 0, { torse: ciel ? -0.06 : 0.1, tete: lt, bg: ciel ? [-1.5, 0.4, -0.9] : [-0.75, 0.42, -1.05] });
  return [mia(p, ry, ps, F(l2 > 0.5 ? "grand" : "normal", "haut", l2 > 0.6 ? "o" : "pince", [0.05, ciel ? -0.5 : -0.35]), T, { ch: { ...ch, leve: 0.44 * l2 }, non: true, ouv: 0.8 }), lou(lp, r, saisir(lp, r, EL, lb, { d: loc(lp, r, [-0.36, 1.18, 0.5]) }), F("grand", "inquiet", "force", [0.2, ciel ? -0.4 : 0.1]), T, { ouv: LV(d, T, 0, 6, 12), tel: "d", non: true }), ...fond];
}
/** Le café : il a dit « plus tard », ON EN PARLE tombe au milieu de la table. */
function couple(d: Donnees, T: number): ActeurM[] {
  const e = E(d), a: V3 = [CAFE[0] - 1.0, 0, CAFE[2] - 0.04], b: V3 = [CAFE[0] + 1.0, 0, CAFE[2] - 0.04], ra = PI / 2 - 0.55, rb = -PI / 2 + 0.55, h = 0.46, k = coup(T, e.parle), ap = k01(T, e.parle, e.parle + 0.12), v = k01(T, e.refus - 0.2, e.refus + 0.1) * (1 - ap), w = Math.sin(T * 9) * 0.14;
  const pa: Pose = { ...assisSur(T, h, EA, 0.2), torse: mel(0.03, -0.16, ap) + 0.03 * Math.sin(T * 2), tete: [mel(0.2, -0.05, ap), mel(-0.02, 0.05, ap) + 0.1 * k, 0.06 * Math.sin(T * 3)], bg: mixM([-0.3, 0.3, -1.9], [-1.2, 0.5, -1.75], ap) as Mb, bd: mixM([-0.28 + 0.16 * Math.sin(T * 5) * (1 - ap), 0.3, -1.9], [-1.2, 0.5, -1.75], ap) as Mb };
  const pb: Pose = { ...assisSur(T, h, EA, 1.3), torse: mel(0.0, -0.18, ap), tete: [mel(0.75, 0.0, ap), mel(0.16, 0.05, ap) + 0.1 * k, 0], bg: mixM([-0.2, 0.2, -1.5], [-1.2, 0.5, -1.75], ap) as Mb, bd: mixM([-0.2, 0.2, -1.55], [-0.9 + w, 0.75, -1.85], v) as Mb };
  return [acteur("elle", a, ra, EA, pa, ELLE, cligne(ap > 0.5 ? F("grand", "haut", "o", [0.3, 0.2]) : F("normal", "inquiet", "ferme", [0.5, 0], ["cils"]), T, 0.3), { posture: "assis", ouv: ap > 0.5 ? 1 : 0 }), acteur("lui", b, rb, EA, ap > 0 ? { ...pb, bd: mixM(pb.bd, [-1.2, 0.5, -1.75], ap) as Mb } : pb, LUI, cligne(ap > 0.5 ? F("grand", "haut", "o", [-0.3, 0.2]) : F("plisse", "plat", "pince", [0.5, 0.2], ["barbe"]), T, 0.7), { posture: "assis", ouv: ap > 0.5 ? 1 : 0 }), ...marcheurs(T, [[[[1.6, -17], [-3.2, -16.6]], 1.4, 2.6, 0]])];
}
/** « C'est pour l'autre » : l'ombre hésite sur le petit-fils, puis glisse sur papi. */
export const ADO_P: V3 = [-1.12, 0, -7.55];
function banc2(d: Donnees, T: number): ActeurM[] {
  const e = E(d), c = e.c("autre"), p = ADO_P, ry = 0.55, reg = fen(T, e.ombre + 0.25, e.ombre + 0.5, e.glisse + 0.1, e.glisse + 0.4), ap = k01(T, e.glisse + 0.05, e.papi - 0.1), k = coup(T, e.papi);
  const a = deb(p, ry, 0.94, T, 0, { torse: 0.02 - 0.06 * reg, tete: [mel(0.1, -1.0, ap) + 0.1 * Math.sin(T * 1.6), mel(0.05, -0.42, reg), 0.12 * (1 - ap)], bg: mixM([-0.35, 0.08, -1.0], [-1.35, 0.4, -1.1], Math.max(reg, k)) as Mb, bd: [-2.25, 0.28, -2.3] });
  const q: V3 = [BANC[0] + 0.05, 0, BANC[2] + 0.16], rq = RY_BANC, base: Pose = { ...assisSur(T, 0.44, EP, 0.5), torse: 0.06 + 0.05 * k, tete: [mel(0.35, 0.1, ap), mel(0.16, -0.2, fen(T, e.glisse + 0.1, e.glisse + 0.35, e.papi - 0.05, e.papi + 0.05)) + 0.24 * k, 0.05 * Math.sin(T * 1.8)] };
  const ps = saisir(q, rq, EP, base, { g: loc(q, rq, [0.17, 1.12, 0.62]), d: loc(q, rq, [-0.17, 1.12, 0.62]) });
  return [acteur("petitfils", p, ry, 0.94, a, ADO, cligne(reg > 0.4 ? F("haut", "inquiet", "o", [0, -0.6]) : ap > 0.6 ? F("grand", "inquiet", "force", [-0.5, 0]) : F("normal", "plat", "sourire", [0.2, 0]), T, 0.3), { ouv: T < c + 0.5 ? 1 : 0, plus: (L, sq) => telephone(L, sq, "d", 0.7, [-0.2, 0.9, 0]) }),
    acteur("papi", q, rq, EP, ps, PAPI, T > e.papi ? F("grand", "triste", "triste", [0, 0], ["moustache", "rides", "lunettes"]) : cligne(F("normal", "doux", "sourire", [0.3, 0.3], ["moustache", "rides", "lunettes"]), T, 0.6), { posture: "assis", plus: (L, sq) => { const M = rep(loc(q, rq, [0, 1.06, 0.68]), rq); bx(L, [0, 0.0, 0], [0.4, 0.1, 0.62], "#E8E0D0", "lisse", [0.5, 0, 0], M, undefined, N); bx(L, [0, 0.2, 0.2], [0.4, 0.44, 0.07], "#D8453A", "lisse", [-0.1, 0, 0], M, undefined, N); bx(L, [0, 0.21, 0.155], [0.3, 0.26, 0.02], "#CFEFD8", "lum", [-0.1, 0, 0], M, 0.7, N); chapeau(L, sq, T, e.papi, SC_P, { txt: "APPELER PAPI", c: TEINTES[2] }); } }), ...marcheurs(T, [[[[3.6, -18], [-3.2, -17.6]], 1.4, 0.2, 2]])];
}
/** Le canapé : Mia tire la manche. « Tu joues ? — Plus tard. » */
function salon(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c("truc"), p: V3 = [-1.12, 0, -1.1], ry = 0.16, dit1 = fen(T, t(d, 3, 13) - 0.05, t(d, 3, 13) + 0.1, t(d, 3, 14) + 0.3, t(d, 3, 14) + 0.5);
  const tire = Math.max(0, Math.sin((T - e.tire) * 6.5)) * fen(T, e.tire, e.tire + 0.2, e.tire + 1.5, e.tire + 1.7), sc = coup(T, e.joue);
  const lb: Pose = { ...assisSur(T, ASS, EL, 0.2), torse: 0.1 - 0.05 * sc, roulis: -0.07 * tire, tete: [0.05 + 0.1 * dit1, 0.3 - 0.1 * dit1, 0.1 + 0.05 * tire] }, lm = loc(p, ry, [0, 1.12 + 0.02 * Math.sin(T * 7), 0.56]);
  const L1 = lou(p, ry, saisir(p, ry, EL, lb, { g: [lm[0] + 0.13, lm[1], lm[2]], d: [lm[0] - 0.13, lm[1], lm[2]] }), F("bas", "plat", dit1 > 0.4 ? "ferme" : "pince", [0.1, 0.6]), T, { posture: "assis", ouv: LV(d, T, 3, 13, 14), plus: (L) => { const M = tr(null, [lm[0], lm[1] + 0.06, lm[2] + 0.02], [-0.65, ry, 0], 1, "YXZ"); bx(L, [0, 0.06, 0], [0.24, 0.46, 0.05], "#22304E", "lisse", undefined, M, undefined, N); bx(L, [0, 0.06, -0.03], [0.2, 0.4, 0.012], "#BFE6FF", "lum", undefined, M, 1.0, N); } });
  const q: V3 = [TROU_S[0], 0, TROU_S[2]], arr = pl === "truc" ? k01(T, c, c + 0.9) : 1, rq = -0.72;
  // elle arrive en trottinant, puis tire la manche
  const m = suit(trajet([[2.35, 0.95], [q[0], q[2]]], c - 0.55, 2.3, { ryFin: rq }), T, EM, undefined, { haut: { bg: [-0.5, 0.1, -1.2] } }), la = { traine: arr < 1 ? -0.4 : 0 };
  const man = loc(p, ry, [0.72, 1.12, 0.1]), jeu = k01(T, t(d, 3, 10) - 0.3, t(d, 3, 10));
  const bs = cogne(m.p, m.ry, EM, plantee(m, { ...m.pose, tete: [-0.3 + 0.08 * Math.sin(T * 3), -0.14, 0.08 * Math.sin(T * 2.2)], torse: 0.05 - 0.08 * tire }, T, jeu), T, e.joue, 1.25);
  const pose = T > e.joue ? { ...bs, bg: mixM(bs.bg, [-0.5, 0.85, -0.4], k01(T, e.joue, e.joue + 0.1)) as Mb, bd: mixM(bs.bd, [-0.5, 0.85, -0.4], k01(T, e.joue, e.joue + 0.1)) as Mb } : pl === "truc" ? saisir(m.p, m.ry, EM, bs, { d: [man[0] + 0.1 + 0.1 * tire, man[1], man[2] + 0.1], g: loc(m.p, m.ry, [0.42, 0.78, 0.3]) }, k01(T, e.tire - 0.3, e.tire)) : saisir(m.p, m.ry, EM, bs, { g: loc(m.p, m.ry, [0.2, 1.1 + 0.06 * Math.sin(T * 9), 0.44]), d: loc(m.p, m.ry, [-0.2, 1.1 + 0.06 * Math.sin(T * 9), 0.44]) });
  const fc = T > e.joue ? F("grand", "haut", T < e.joue + 0.35 ? "o" : "triste") : pl === "truc" ? F("grand", "haut", "sourire", [-0.2, -0.1]) : F("grand", "haut", "rire", [-0.2, -0.1]);
  return [L1, mia(m.p, m.ry, pose, fc, T, { ouv: T > e.joue ? 0.8 : LV(d, T, 3, 10, 11), la, ch: { t0: e.joue, txt: "JOUER" }, plus: (L, sq) => { const b = T > e.joue ? null : pl === "truc" ? pt(mainDe(sq, "g"), [0, 0.0, 0.16]) : loc(m.p, m.ry, [0, 1.12 + 0.06 * Math.sin(T * 9), 0.5]); if (b) balle(L, b, T); } })];
}
const ASS = 0.4;
const plantee = (m: Marche, pose: Pose, T: number, g: number): Pose => (m.enMarche ? pose : plante(m.p, m.ry, EM, respire(pose, T, g)));
/** Ballon rouge à étoile. */
export function balle(L: ListeO, p: V3, T: number, e = 0.42): void { L.s.push({ m: tr(null, p, [T * 1.2, 0, 0.4], e), c: "#E8453A", k: "lisse" }); L.c.push({ m: tr(null, p, [0.5, 0, 0.4], [e * 1.012, e * 0.16, e * 1.012]), c: "#FFF6E4", k: "lisse", nom: false }); }
/** La cuisine : le dessin. « Tu r'gardes ? — Plus tard. » */
function cuisine(d: Donnees, T: number): ActeurM[] {
  const e = E(d), c = e.c("regardes"), p: V3 = [-0.78, 0, -0.45], ry = 0.34, m0 = 0.5 + 0.5 * Math.sin(T * 5.5), dit1 = fen(T, t(d, 3, 18) - 0.05, t(d, 3, 18) + 0.12, t(d, 3, 19) + 0.3, t(d, 3, 19) + 0.5), sc = coup(T, e.regarde);
  const lb = deb(p, ry, EL, T, 0, { torse: 0.06, tete: [0.16 * dit1 - 0.18 * (1 - dit1), 0.26 - 0.14 * dit1, 0.06] }), q: V3 = [TROU_C[0], 0, TROU_C[2]], rq = -0.4, up = k01(T, c - 0.1, c + 0.35), bat = Math.sin(T * 10) * 0.03;
  const main = loc(p, ry, [0.2, mel(1.35, 1.72, m0 * (1 - dit1)), mel(0.62, 0.5, m0)]);
  const mb = cogne(q, rq, EM, deb(q, rq, EM, T, 1, { torse: -0.03, y: 0.04 * up, tete: [-0.42 + 0.06 * Math.sin(T * 4), -0.2, 0.07] }), T, e.regarde, 1.25), D = loc(q, rq, [0, mel(0.8, 1.02, up) + bat - 0.16 * k01(T, e.regarde, e.regarde + 0.3), 0.48]);
  return [lou(p, ry, flechit(p, ry, EL, saisir(p, ry, EL, lb, { d: loc(p, ry, [-0.36, 1.3, 0.56]), g: main }), 0.05 * sc), F("bas", "plat", m0 > 0.6 && dit1 < 0.2 ? "o" : "ferme", [-0.4, 0.6]), T, { tel: "d", ouv: LV(d, T, 3, 18, 19), plus: (L) => { L.s.push({ m: tr(null, [main[0], main[1] + 0.06, main[2] + 0.06], undefined, [0.27, 0.25, 0.27]), c: "#D8352E", k: "lisse" }); bx(L, [main[0], main[1] + 0.2, main[2] + 0.06], [0.03, 0.1, 0.03], "#5A3A22", "bois", undefined, null, undefined, N); } }),
    mia(q, rq, saisir(q, rq, EM, mb, { g: loc(D, rq, [0.33, 0, 0]), d: loc(D, rq, [-0.33, 0, 0]) }), T > e.regarde ? F("grand", "haut", T < e.regarde + 0.35 ? "o" : "triste") : F("grand", "haut", "rire", [-0.2, -0.2]), T, { ouv: T > e.regarde ? 0.8 : LV(d, T, 3, 15, 16), ch: { t0: e.regarde, txt: "REGARDER" }, plus: (L) => { const M = tr(null, D, [-0.12, rq, 0.04 * Math.sin(T * 8)], 1, "YXZ"); bx(L, [0, 0, 0], [0.74, 0.56, 0.03], "#FFFDF4", "papier", undefined, M, undefined, N); pq(L, [0, 0, 0.02], [0.72, 0.54], texDessin(), { M }); } })];
}
/** Le couloir : « Tu m'fais mes lacets ? — Plus tard, Mia ! », puis Mia s'en va avec son carton. */
function couloir(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c, q: V3 = [TROU_K[0], 0, TROU_K[2]], rq = -0.12;
  if (pl === "porte") {
    const k = k01(T, e.pousse - 0.15, e.pousse + 1.0), p: V3 = [0.28, 0, -6.72 - 0.16 * k01(T, e.pousse, e.pousse + 0.9)], ry = PI + 0.3, a = angleNuit(d, T), M = tr(null, [-0.75, 0, -8], [0, a, 0]), main = pt(M, [0.98, 1.62, 0.16]);
    const b = deb(p, ry, EL, T, 0, { torse: 0.1 * k, tete: [mel(0.8, 0.45, k01(T, e.pousse + 0.4, e.pousse + 1.0)), -0.06, 0.05], bd: [-0.15, 0.1, -0.35] });
    return [lou(p, ry, saisir(p, ry, EL, b, { g: main }, k01(T, c, e.pousse - 0.1)), F("grand", "inquiet", "ferme", [0, 0]), T, { tel: "d", ecran: 0.5 })];
  }
  if (pl === "lacets") {
    const m = suit(trajet([[-0.62, -1.3], [-0.68, 0.95]], c + 0.05, 0.8, { ry0: 0, ryFin: 0 }), T, EL, undefined, { amp: 0.6 }), rep1 = fen(T, t(d, 3, 25) - 0.1, t(d, 3, 25) + 0.1, t(d, 3, 27) + 0.3, t(d, 3, 27) + 0.5);
    const pied = fen(T, c + 0.05, c + 0.35, e.lacet - 0.15, e.lacet - 0.02), mb = deb(q, rq, EM, T, 1, { torse: 0.02 + 0.16 * pied, tete: [-0.3 + 0.1 * Math.sin(T * 3), mel(-0.05, 0.12, pied * (0.5 + 0.5 * Math.sin(u * 4))), 0.06], bg: mixM([-0.1, 0.1, -0.3], [-0.62, 0.12, -0.12], pied) as Mb, bd: mixM([-0.1, 0.1, -0.3], [-0.55, 0.3, -0.3], pied) as Mb }), cg = cogne(q, rq, EM, mb, T, e.lacet, 1.25), jg: Mb = [-0.52 - 0.06 * Math.sin(T * 9), 0.02, 0.18];
    const mp: Pose = { ...cg, jg: mixM(cg.jg, jg, pied) as Mb, pg: mel(0, -0.35, pied) }, lm = loc(m.p, m.ry, [-0.18, 1.32, 0.56]), lb: Pose = { ...m.pose, tete: [0.1 + 0.5 * rep1, 0.24 - 0.2 * rep1, 0.05], bg: [-0.2 + 0.5 * m.pose.bg[0], 0.1, -0.4] };
    return [lou(m.p, m.ry, saisir(m.p, m.ry, EL, lb, { d: lm }), F(rep1 > 0.4 ? "normal" : "bas", rep1 > 0.4 ? "colere" : "plat", rep1 > 0.4 ? "force" : "ferme", rep1 > 0.4 ? [0.6, 0] : [0, 0.6]), T, { tel: "d", ouv: LV(d, T, 3, 25, 28) }), mia(q, rq, mp, T > e.lacet ? F("grand", "haut", T < e.lacet + 0.3 ? "o" : "triste") : F("grand", "inquiet", "sourire", [-0.2, 0.1]), T, { ouv: T > e.lacet ? 0.8 : LV(d, T, 3, 20, 23), ch: { t0: e.lacet, txt: "LACETS" } })];
  }
  if (pl === "rale") {
    // elle enlève le carton, le regarde, l'essuie : même pas un soupir
    const k = k01(T, c + 0.02, e.enleve + 0.34), base = deb(q, 0.1, EM, T, 1, { torse: 0.03 - 0.1 * Math.sin(PI * k), tete: [0.04 * Math.sin(T * 3), mel(0, 0.32, k01(T, e.enleve + 0.2, e.enleve + 0.6)), 0.08 * k] }), sq = squelette(q, 0.1, base, EM), H0 = pt(sq.tete, [0, 0.36, 0]), B = loc(q, 0.1, [0, 0.36, 0.62]), ar = Math.sin(PI * k), P: V3 = [mel(H0[0], B[0], k), mel(H0[1], B[1], k) + 0.5 * ar, mel(H0[2], B[2], k) + 0.42 * ar], es = Math.sin(T * 14) * 0.14 * k01(T, e.enleve + 0.55, e.enleve + 0.7);
    const W = bords(P, 0.1, SCM[0] - 0.06, 0.24, -0.14), M = tr(rep(P, 0.1), [0, 0, 0], [-0.25 * ar, 0, 0.06 * (1 - k)]), dr: V3 = es ? loc(q, 0.1, [-0.1 + es, 1.05, 0.5]) : W.d;
    return [mia(q, 0.1, saisir(q, 0.1, EM, base, { g: W.g, d: dr }), F(k > 0.6 ? "bas" : "grand", "doux", "ferme", [0, 0.6]), T, { plus: (L) => carton(L, M, SCM, { txt: "LACETS", nom: N }) })];
  }
  // senva, jetait : de dos, un carton plus gros qu'elle, un lacet qui traîne
  const m = suit(jMia(d), T, EM, undefined, { haut: { bg: [-1.0, 0.18, -0.55], bd: [-1.0, 0.18, -0.55] } }), g = 1.0, SB: V3 = [1.2, 0.96, 0.88], P = loc(m.p, m.ry, [0, 0.6, 0.64]), W = bords(P, m.ry, SB[0] - 0.24, 0.12, -0.36);
  const A = mia(m.p, m.ry, saisir(m.p, m.ry, EM, { ...m.pose, torse: -0.1 }, W), F("normal", "doux", "ferme"), T, { la: { traine: -0.95 * g }, plus: (L) => carton(L, rep(P, m.ry + 0.03 * Math.sin(T * 9)), SB, { txt: "LACETS", nom: N, dos: true, c: TEINTES[2] }), etat: pl === "jetait" ? { fond: true } : undefined });
  if (pl === "senva") return [A];
  const p: V3 = [-0.62, 0, -1.6], ry = 0.3, s = fen(T, e.hausse - 0.1, e.hausse + 0.2, e.hausse + 0.75, e.hausse + 1.05), re = k01(T, c, c + 0.35) * (1 - k01(T, e.hausse - 0.2, e.hausse + 0.05));
  const b = deb(p, ry, EL, T, 0, { torse: 0.0, y: 0.0, tete: [mel(0.1, 1.0, re), 0.02 - 0.06 * s, 0.16 * s], bg: mixM([-0.25, 0.1, -0.5], [-0.75, 0.55, -1.25], s) as Mb, bd: mixM([-0.7, 0.05, -1.3], [-0.8, 0.5, -1.2], s) as Mb });
  return [lou(p, ry, b, F("normal", s > 0.4 ? "haut" : "doux", s > 0.4 ? "pince" : "ferme", [re * 0.6, 0]), T, { ouv: LV(d, T, 4, 12, 15), tel: "d", ecran: 0.4 }), A];
}
/** Ouverture des portes de la chambre (rad, vers l'intérieur). */
export const angleNuit = (d: Donnees, T: number): number => { const e = E(d); return 0.05 + 1.15 * k01(T, e.pousse, e.pousse + 1.7); };

// ------------------------------------------------------------------ La chambre
/** Mia sur la marche de la cabane. */
const surMarche = (T: number, g: number, o: Partial<Pose> = {}): Pose => ({ ...assisSur(T, H_MARCHE, EM, g), ...o });
/** Les pieds de Mia pendant la leçon : 0 = gauche, 1 = droit. */
export const poseLecon = (T: number, o: Partial<Pose> = {}): Pose => ({ ...assisSur(T, H_MARCHE, EM, 0.4), ...o });
const pieds = (T: number): [V3, V3] => { const s = squelette(MIA_L, RY_L, poseLecon(T), EM); return [pt(s.piedG, [0, 0.12, 0.18]), pt(s.piedD, [0, 0.12, 0.18])]; };
function chambre(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c;
  switch (pl) {
    case "wesh": {
      const p: V3 = [0.05, 0, 2.55], ry = PI + 0.1, k = k01(T, e.yeux, e.yeux + 0.7), b = deb(p, ry, EL, T, 0, { torse: -0.03 - 0.1 * k, tete: [0.35 * Math.sin(u * 2.0) * (1 - 0.5 * k), mel(0.05, -0.42, k), 0], bg: mixM([-0.1, 0.1, -0.3], [-0.6, 0.35, -0.7], k) as Mb, bd: [-0.35, 0.1, -0.6 - 0.3 * k] });
      return [lou(p, ry, b, F("grand", "haut", u > 0.5 ? "o" : "ferme", [0.1, mel(0, -0.6, k)]), T, { tel: "d", ecran: 0.3, non: true, ouv: Math.max(0.7 * k, LV(d, T, 5, 11, 12)) })];
    }
    case "plafond": { const p: V3 = [-0.3, 0, 0.45], ry = PI - 0.25, b = deb(p, ry, EL, T, 0, { torse: -0.12, tete: [0.12 * Math.sin(u * 1.6), -0.46 + 0.1 * Math.sin(u), 0], bg: [-0.4, 0.3, -0.5], bd: [-0.3, 0.12, -0.5] }); return [lou(p, ry, b, F("grand", "haut", "o", [0, -0.6]), T, { tel: "d", ecran: 0.25, ouv: 1, non: true })]; }
    case "ranges": {
      const p: V3 = [-0.78, 0, 0.1], ry = -0.85, tr1 = k01(T, t(d, 6, 7) - 0.15, t(d, 6, 7) + 0.4), b = deb(p, ry, EL, T, 0, { torse: 0.04, tete: [mel(-0.35, 1.1, tr1), mel(-0.02, -0.2, tr1), 0.05], bd: mixM([-0.4, 0.1, -0.6], [-0.85, 0.42, -1.25], fen(T, c + 0.1, c + 0.5, t(d, 6, 7), t(d, 6, 7) + 0.4)) as Mb, bg: [-0.1, 0.1, -0.3] });
      return [lou(p, ry, b, F("grand", "inquiet", "o", [tr1 * 0.6 - 0.2, 0]), T, { ouv: 0.5, tel: "g", ecran: 0.2 })];
    }
    case "cabane": {
      const p: V3 = [-0.02, 0.12, -2.22], ry = 0.05, pg = k01(T, e.tourne, e.tourne + 0.4), M0 = loc(p, ry, [0, 0.74, 0.5]), b: Pose = { ...assisSur(T, 0.26, EM, 0.6), torse: 0.05, tete: [0.12 * Math.sin(T * 1.6), 0.16, 0.12 * Math.sin(T * 1.1)] };
      return [mia(p, ry, saisir(p, ry, EM, b, { g: loc(M0, ry, [0.42, -0.06, 0.02]), d: loc(M0, ry, [mel(-0.42, -0.1, Math.sin(PI * pg)), -0.06, 0.02]) }), F("bas", "doux", "sourire", [0.3 * Math.sin(T * 1.6), 0.5]), T, { posture: "assis", plus: (L) => livreEnvers(L, M0, ry, pg) })];
    }
    case "pourquoi": case "ben": case "pasnon": return parle(d, T);
    case "petite": {
      const p: V3 = [0.95, 0, 0.45], ry = 0.16, k = k01(T, e.pose - 0.25, e.posee - 0.05) * (1 - 0.45 * k01(T, e.posee + 0.15, e.posee + 0.6)), b0 = deb(p, ry, EL, T, 0, { torse: 0.12, tete: [-0.15, 0.3 - 0.1 * k, 0.1], bg: [-0.3, 0.1, -0.5] }), b = flechit(p, ry, EL, b0, 0.52 * k), S = SOL_TEL, m: V3 = [mel(loc(p, ry, [-0.3, 1.1, 0.4])[0], S[0], k), mel(1.05, 0.12, k), mel(loc(p, ry, [-0.3, 1.1, 0.4])[2], S[2], k)];
      return [lou(p, ry, saisir(p, ry, EL, b, { d: m }), F("bas", "triste", "triste", [0, 0.5]), T, { tel: T < e.posee ? "d" : undefined, ecran: 0.6 * (1 - k01(T, c, c + 0.8)), rt: [mel(-0.5, -1.57, k), 0, 0] }), mia(MIA_T, 0.45, surMarche(T, 0.4, { tete: regarde(MIA_T, 0.45, EM, [p[0], 1.6, p[2]], 0.9), bg: [-0.7, 0.05, -0.9], bd: [-0.7, 0.05, -0.9] }), F("normal", "doux", "ferme", [0.3, 0]), T, { posture: "assis" })];
    }
    case "premier": case "ouvert": case "bulles": return decouverte(d, T);
    case "paire": case "genoux": case "boucle": case "commeca": return lecon(d, T);
    case "onze": {
      // Mia, sur un carton, efface le 2 et écrit 1 ; Lou regarde
      const p: V3 = [ARDOISE[0] + 1.28, 0.4, ARDOISE[2] + 0.46], ry = -0.62, k = fen(T, c - 0.2, c + 0.1, e.ecrit + 0.45, e.ecrit + 0.8), fro = T < e.efface + 0.75 ? 0.1 * Math.sin(T * 26) * k01(T, e.efface, e.efface + 0.1) : 0, tr2 = k01(T, e.ecrit, e.ecrit + 0.3), A = rep(ARDOISE, RY_ARD), cib = pt(A, [0.42 + fro, mel(1.7, 1.42, tr2) + 0.3 * fro, 0.12]);
      const b = deb(p, ry, EM, T, 1, { torse: 0.03, tete: [mel(0.25, -0.5, k), -0.05, 0.06], bg: [-0.35, 0.15, -0.5] }), fier = k01(T, e.ecrit + 0.4, e.ecrit + 0.7), q: V3 = [-0.07, 0, 0.02], rq = -0.85;
      return [mia(p, ry, saisir(p, ry, EM, b, { d: cib }, k), fier > 0.5 ? F("joie", "haut", "rire") : F("normal", "doux", "langue", [-0.5, 0]), T, { la: RL, ouv: 0.8, non: true, plus: (L, sq) => { const m = pt(mainDe(sq, "d"), [0, -0.03, 0.12]); if (T < e.efface + 0.8) bx(L, m, [0.24, 0.12, 0.14], "#E8508A", "laine", [0, ry, 0.2], null, undefined, N); else bx(L, m, [0.06, 0.06, 0.22], "#FFFFFF", "mat", [0.3, ry + 0.4, 0], null, undefined, N); } }),
        lou(q, rq, deb(q, rq, EL, T, 0, { torse: 0.05, tete: [0.12, 0.02, 0.1 + 0.03 * Math.sin(T * 2)], bg: [-0.72, -0.42, -1.65], bd: [-0.8, -0.35, -1.55] }), F("normal", "doux", "sourire", [-0.4, 0]), T, { ouv: LV(d, T, 11, 0, 5) })];
    }
    default: { // tous les soirs : à deux sur la marche, l'histoire du soir
      const p: V3 = [0.62, 0, -0.98], ry = -0.2, q: V3 = [-0.56, 0, -0.98], rq = 0.3, M0: V3 = [-0.02, 0.98, -0.36], pg = k01(T, c + 0.7, c + 1.1), rit = 0.5 + 0.5 * Math.sin(T * 6);
      const lb: Pose = { ...assisSur(T, H_MARCHE, EL, 0.2), torse: 0.06, tete: [-0.42, 0.3, 0.08] }, mb = surMarche(T, 0.7, { torse: 0.08, tete: [0.32, 0.18, -0.14], bg: [-0.8, 0.1, -0.7] });
      return [lou(p, ry, saisir(p, ry, EL, lb, { d: [M0[0] + 0.2, M0[1] - 0.24, M0[2]], g: [M0[0] + 0.46, M0[1] - 0.02, M0[2]] }), F("bas", "doux", "sourire", [-0.3, 0.4]), T, { posture: "assis", ouv: 0.5 + 0.6 * Math.max(0, Math.sin(T * 9)), etat: { touche: ["mia"] } }), mia(q, rq, saisir(q, rq, EM, mb, { d: [M0[0] - 0.44, M0[1] - 0.06, M0[2]] }), F(rit > 0.5 ? "joie" : "grand", "haut", "rire", [0.3, 0.2]), T, { posture: "assis", la: RL, ouv: 0.7 + 0.5 * rit, etat: { touche: ["lou"] }, plus: (L) => livre(L, tr(null, M0, [-0.5, PI + 0.05, 0], 0.92, "YXZ"), pg) })];
    }
  }
}
/** Où le téléphone reste, face contre le sol. */
export const SOL_TEL: V3 = [1.02, 0, 1.12];
/** Le livre tenu à l'envers : la couverture (et le titre) la tête en bas. */
function livreEnvers(L: ListeO, p: V3, ry: number, pg: number): void { const M = tr(null, p, [-0.75, ry, PI], 0.8, "YXZ"); livre(L, tr(M, [0, 0, 0], [0, 0, 0]), pg); }
/** « Mia… pourquoi tu gardes tout ça ? » */
function parle(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c, bas = pl === "pourquoi" ? 0 : k01(T, e.c("ben") - 0.1, e.c("ben") + 0.35);
  const p: V3 = [1.02, 0, -0.34], ry = -1.05, q = MIA_T, rq = 0.5, lt: V3 = [p[0], 2.0 - 0.55 * bas, p[2]], dem = fen(T, t(d, 7, 1) - 0.1, t(d, 7, 1) + 0.25, t(d, 7, 5) + 0.3, t(d, 7, 5) + 0.7);
  const lb = deb(p, ry, EL, T, 0, { torse: 0.05, tete: pl === "pourquoi" ? [mel(-0.15, 0.55, dem * (0.5 + 0.5 * Math.sin(u * 2.2))), mel(0.2, -0.05, dem), 0.08] : [-0.32 + 0.04 * Math.sin(u * 1.3), 0.1 + 0.03 * Math.sin(u * 1.9), 0.09], bg: mixM([-0.25, 0.1, -0.5], [-0.75, 0.55, -1.1], dem) as Mb, bd: [-0.3, 0.1, -0.7] }), L1 = flechit(p, ry, EL, lb, 0.5 * bas);
  const non = pl === "pasnon" ? k01(T, e.non - 0.35, e.non) : 0, ha = pl === "ben" ? fen(T, c + 0.15, c + 0.45, c + 1.2, c + 1.6) : 0, bal = 0.12 * Math.sin(T * 3.4);
  const mb = surMarche(T, 0.4, { torse: 0.02 - 0.03 * non, tete: (() => { const r = regarde(q, rq, EM, lt, 1); return [r[0] + 0.12 * ha, r[1] - 0.04, 0.12 * ha + 0.1 * non] as V3; })(), bg: mixM([-0.75, 0.05, -0.95], [-0.7, 0.55, -1.2], ha) as Mb, bd: mixM([-0.75, 0.05, -0.95], [-0.7, 0.55, -1.2], ha) as Mb }), jb: Pose = { ...mb, jg: [mb.jg[0] - 0.05, 0.04, (mb.jg[2] ?? 0) - 0.22 - bal], jd: [mb.jd[0] - 0.05, 0.04, (mb.jd[2] ?? 0) - 0.22 + bal], pg: undefined, pd: undefined };
  return [lou(p, ry, L1, pl === "pourquoi" ? F("normal", "inquiet", "ferme", [-0.3, 0.2]) : F("grand", "triste", "ferme", [-0.65, 0.15], undefined, pl === "pasnon" && T > e.non + 0.4 ? 1 : 0), T, { ouv: LV(d, T, 7, 0, 5), tel: "d", ecran: 0.25, non: pl === "pasnon" }), mia(q, rq, jb, non > 0.5 ? F("grand", "doux", "sourire", [0.3, -0.2]) : F("grand", "haut", "ferme", [0.3, -0.2]), T, { posture: "assis", non: pl === "pasnon", ouv: LV(d, T, 7, 6, 15), etat: { saisit: ["marche"] }, plus: (L) => livre(L, tr(null, loc(q, rq, [0, 0.74, 0.24]), [-1.35, rq, PI], 0.72, "YXZ")) })];
}
/** Position du tout premier carton : sous la tour, puis tiré devant Lou. */
export function premierA(d: Donnees, T: number): { p: V3; ry: number } { const e = E(d), k = k01(T, e.tire0 + 0.12, e.sort + 0.22); return { p: [mel(TOUR[0], CARTON_T[0], k), 0, mel(TOUR[2], CARTON_T[2], k)], ry: mel(-0.3, -0.12, k) }; }
/** Elle tire le premier carton, elle l'ouvre : tout s'allume. */
function decouverte(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), p = LOU_T, C = premierA(d, T), va = Math.atan2(C.p[0] - p[0], C.p[2] - p[2]), ry = mel(va, 0.62, 0.35), kt = k01(T, e.sort, e.sort + 0.45), ou = k01(T, e.ouvre - 0.1, e.ouvre + 0.22), ef = k01(T, e.bulles, e.bulles + 0.5);
  const dist = Math.hypot(C.p[0] - p[0], C.p[2] - p[2]), base = genoux(T, 0, mel(0.36, 0.12, Math.max(kt * 0.7, ou)) - 0.14 * ef, { tete: pl === "bulles" ? [0.35 * Math.sin((T - e.c("bulles")) * 1.7) - 0.1, -0.4, 0.05] : [mel(0.05, 0.12, kt), mel(-0.05, 0.22, kt) - 0.12 * ef, 0] });
  void dist; const yo = S_T[1], lv = 0.24 * ou * (1 - ef), sj = k01(T, e.tire0 + 0.12, e.sort + 0.22), g = ef > 0.02 ? loc(C.p, C.ry, [-0.02, yo + 0.5 + 0.12 * ef, -0.62]) : loc(C.p, C.ry, [mel(mel(-0.6, 0.1, sj), 0.28, ou), mel(0.42, yo + lv + 0.04, ou), mel(-0.06, -0.34, sj) - 0.08 * ou]), dd = ef > 0.02 ? loc(C.p, C.ry, [-0.95, yo + 0.5 + 0.12 * ef, -0.3]) : loc(C.p, C.ry, [-0.5 - 0.02 * ou, mel(0.36, yo + lv + 0.04, ou), 0.05]);
  const q = MIA_T, rq = 0.6, saute = pl === "bulles" ? 1 : 0, mb = surMarche(T, 0.4, { tete: pl === "bulles" ? [0.4 * Math.sin((T - e.c("bulles")) * 2.1), -0.4, 0] : regarde(q, rq, EM, [C.p[0], 0.8, C.p[2]], 1), bg: mixM([-0.75, 0.05, -0.95], [-2.3 + 0.2 * Math.sin(T * 7), 0.35, -0.5], ef * (0.5 + 0.5 * saute)) as Mb, bd: mixM([-0.75, 0.05, -0.95], [-2.1 - 0.2 * Math.sin(T * 7), 0.35, -0.5], ef * (0.5 + 0.5 * saute)) as Mb });
  return [lou(p, ry, saisir(p, ry, EL, base, { g, d: dd }), ef > 0.3 ? F("grand", "haut", "o", [0.1, -0.4]) : F(kt > 0.6 ? "bas" : "normal", "inquiet", "ferme", [0.3, 0.3]), T, { posture: "genoux", ouv: ef > 0.3 ? 1 : LV(d, T, 8, 99, 99), non: ef > 0.3, etat: { saisit: ["premier"] } }), mia(q, rq, mb, ef > 0.3 ? F("grand", "haut", "rire", [0, -0.4]) : F("grand", "haut", "o", [0.4, 0]), T, { posture: "assis", ouv: ef > 0.3 ? 1.2 : 0, non: ef > 0.3 })];
}
/** La leçon : les lacets rouges, les boucles, la langue tirée, réussi. */
function lecon(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c, P = pieds(T), n0 = pl === "paire" || pl === "genoux" ? 0 : pl === "boucle" ? 0.5 * k01(T, e.b1, e.b1 + 0.45) + 0.5 * k01(T, e.b2, e.b2 + 0.4) : 1, n1 = pl === "commeca" ? 0.35 * k01(T, c + 0.3, c + 0.9) + 0.65 * k01(T, e.bravo - 0.25, e.bravo + 0.1) : 0;
  const p = LOU_L, ry = Math.atan2(P[0][0] - p[0], P[0][2] - p[2]) + 0.16, A = P[0], t2 = 5.2 * u, js = pl === "commeca", bravo = k01(T, e.bravo, e.bravo + 0.25), ec = 0.12 + 0.06 * Math.sin(t2);
  const lb = genoux(T, 0, js ? mel(0.12, 0.0, bravo) : 0.27, { tete: js ? [mel(-0.05, 0.1, bravo), mel(0.2, -0.05, bravo), 0.08] : pl === "genoux" ? [0.05, mel(0.05, 0.28, k01(T, c + 0.7, c + 1.2)), 0] : [0.02, 0.3, 0.06 * Math.sin(u * 2)] });
  // la main offre les lacets rouges pliés, puis elle noue
  const offre = pl === "paire" ? 1 : pl === "genoux" ? 1 - k01(T, c + 0.6, c + 1.1) : 0, O: V3 = [A[0] + 0.42, mel(0.56, 0.62, k01(T, e.montreL - 0.3, e.montreL + 0.2)), A[2] + 0.16], nd = 0.1 * k01(n0, 0.05, 0.5), hg: V3 = js ? (bravo > 0.02 ? loc(p, ry, [0.1 + 0.1 * Math.abs(Math.sin(T * 14)), 1.2, 0.55]) : loc(p, ry, [0.3, 0.72, 0.42])) : [mel(A[0] + 0.02 + ec * 0.4, O[0] + 0.2, offre), mel(A[1] + 0.16 + nd, 0.52, offre), mel(A[2] - 0.12 - ec * 0.5, O[2] - 0.3, offre)], hd: V3 = js ? (bravo > 0.02 ? loc(p, ry, [-0.1 - 0.1 * Math.abs(Math.sin(T * 14)), 1.2, 0.55]) : loc(p, ry, [-0.3, 0.72, 0.42])) : [mel(A[0] + 0.12, O[0], offre), mel(A[1] + 0.16 + nd, O[1], offre), mel(A[2] + 0.16 + ec * 0.5, O[2], offre)];
  const La = lou(p, ry, saisir(p, ry, EL, lb, { g: hg, d: hd }), js ? F(bravo > 0.5 ? "joie" : "bas", "doux", "sourire", [-0.3, 0.4]) : F("bas", "doux", pl === "boucle" ? "ferme" : "sourire", [-0.2, 0.5]), T, { posture: "genoux", ouv: LV(d, T, 10, 6, 13) || LV(d, T, 10, 17, 18), non: js, etat: { touche: ["mia"] }, plus: (L, sq) => { if (offre > 0.3) lacetsPlies(L, tr(mainDe(sq, "d"), [0, -0.06, 0.1], [1.9, 0, 0]), 0.95); } });
  const pen = js ? mel(k01(T, c, c + 0.35), 0, bravo) : pl === "boucle" ? 0.35 : 0.1, D = P[1], mb = poseLecon(T, { torse: mel(0.04, 0.62, pen), tete: js ? [mel(0.1, 0.3, bravo), mel(0.18, -0.1, bravo), 0.1 * Math.sin(T * 5) * pen] : [0.12, mel(0.12, 0.2, pen), 0.05], bg: [-0.75, 0.1, -0.7], bd: [-0.75, 0.1, -0.7] }), w = 0.06 * Math.sin(T * 9);
  const mp = js ? mixP(saisir(MIA_L, RY_L, EM, mb, { g: [D[0] + 0.1 + w, D[1] + 0.16, D[2] - 0.1], d: [D[0] - 0.1 - w, D[1] + 0.16, D[2] + 0.1] }), { ...mb, bg: [-2.75 + 0.2 * Math.sin(T * 11), 0.35, -0.25], bd: [-2.75 - 0.2 * Math.sin(T * 11), 0.35, -0.25] }, bravo) : mb;
  return [mia(MIA_L, RY_L, mp, js ? (bravo > 0.4 ? F("joie", "haut", "rire") : F("bas", "inquiet", "langue", [0, 0.5])) : F(pl === "paire" ? "grand" : "bas", "haut", pl === "boucle" ? "pince" : "sourire", [0.2, 0.4]), T, { posture: "assis", ouv: js && bravo > 0.4 ? 1.4 : LV(d, T, 10, 14, 15), non: js, la: { c: pl === "paire" ? undefined : "#E8323A", noue: [n0, n1] }, etat: { touche: ["lou"], saisit: ["tabouret"] } }), La];
}

// ------------------------------------------------------------------ La fin
function finale(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c;
  if (pl === "ville") {
    const m = maVoisin(d, T), q: V3 = [BANC[0] + 0.05, 0, BANC[2] + 0.16], rq = RY_BANC, rit = Math.sin(T * 7), pp: Pose = { ...assisSur(T, 0.44, EP, 0.5), torse: -0.04 + 0.04 * rit, tete: [0.2, -0.1, 0.14 + 0.03 * rit], bd: [-2.25, 0.28, -2.3], bg: [-1.3 + 0.3 * rit, 0.4, -0.8] };
    const cp = (id: string, p: V3, ry: number, st: Style, g: number): ActeurM => acteur(id, p, ry, EA, { ...assisSur(T, 0.46, EA, g), torse: 0.02, tete: [-0.35 * Math.sin(ry), 0, 0.06 * Math.sin(T * 3 + g)], bg: [-0.24 + 0.1 * Math.sin(T * 5 + g), 0.22, -1.75], bd: [-0.24 - 0.1 * Math.sin(T * 5 + g), 0.22, -1.75] }, st, F("joie", "haut", "rire"), { figurant: true, posture: "assis", ouv: 1 });
    return [acteur("voisin", m.p, m.ry, EA, m.pose, VOISIN, F("grand", "haut", "rire", [0, 0], ["sueur"]), { ouv: 1.3 }), acteur("papi", q, rq, EP, pp, PAPI, F("joie", "haut", "rire", [0, 0], ["moustache", "rides", "lunettes"]), { figurant: true, posture: "assis", ouv: 1.2, plus: (L, sq) => { const M = tr(mainDe(sq, "d"), [0, 0, 0.12], [-0.2, 0.9, 0]); bx(L, [0, 0.12, 0], [0.3, 0.56, 0.09], "#D8453A", "lisse", undefined, M, undefined, N); } }), cp("elle", [CAFE[0] - 1.0, 0, CAFE[2] - 0.04], PI / 2 - 0.55, ELLE, 0.2), cp("lui", [CAFE[0] + 1.0, 0, CAFE[2] - 0.04], -PI / 2 + 0.55, LUI, 1.4)];
  }
  if (pl === "demain") {
    const p: V3 = [-0.42, 0, -2.4], ry = 0.12, q: V3 = [0.87, 0, -1.95], rq = -0.2, k = k01(T, e.soulevePan - 0.25, e.soulevePan + 0.05), ap = k01(T, e.soulevePan + 0.7, e.soulevePan + 1.0), b = deb(p, ry, EL, T, 0, { torse: 0.02, tete: [mel(-0.7 * k, 0.1, ap), -0.03, 0.08 * ap], bg: mixM([-0.2, 0.05, -0.4], [-0.55, 0.05, -1.7], ap) as Mb, bd: [-0.3, 0.1, -0.5] });
    return [lou(p, ry, saisir(p, ry, EL, b, { d: [-1.02, 1.7, -2.62] }, k * (1 - ap)), F(ap > 0.5 ? "normal" : "grand", "haut", "sourire", [mel(-0.5, 0, ap), 0]), T, { ouv: LV(d, T, 12, 0, 7) }), mia(q, rq, deb(q, rq, EM, T, 1, { torse: -0.03, tete: [-0.62, -0.16, 0.05 * Math.sin(T * 3)], bg: [-1.55, -0.45, -2.1], bd: [-0.3, 0.15, -0.6] }), F("grand", "haut", "o", [-0.4, -0.2]), T, { la: RL, ouv: 0.7 }), ...marcheurs(T, [[[[3.4, -14.5], [-3.4, -14.2]], 1.4, 2.6, 0], [[[-3.4, -17.5], [3.4, -17.2]], 1.3, 6.1, 2]])];
  }
  // la question : le carton sans nom tendu vers nous, l'ombre qui grandit, pouf
  const p: V3 = [-0.16, 0, 0.55], ry = 0.02, k = k01(T, c, e.tend + 0.45), haut = k01(T, e.regardeH, e.regardeH + 0.28) * (1 - k01(T, e.final - 0.02, e.final + 0.1)), q: V3 = [1.02, 0, -0.35], rq = -0.35, C = loc(p, ry, [0, mel(0.78, 0.98, k), mel(0.62, 0.86, k)]), W = bords(C, ry, 0.98, 0.3, -0.18), ap = k01(T, e.final + 0.25, e.final + 0.6);
  const b = cogne(p, ry, EL, deb(p, ry, EL, T, 0, { torse: 0.05, tete: [0.03 * Math.sin(T * 2), mel(0.02, -0.4, haut) + 0.02 * ap, 0.05 * Math.sin(T * 1.7) + 0.05 * ap] }), T, e.final, 1.05), rit = 0.5 + 0.5 * Math.sin(T * 12), dv = coup(T, e.final);
  return [lou(p, ry, saisir(p, ry, EL, b, { g: [W.g[0], W.g[1] - 0.12 * dv, W.g[2]], d: [W.d[0], W.d[1] - 0.12 * dv, W.d[2]] }), haut > 0.4 ? F("haut", "haut", "pince", [0, -0.6]) : ap > 0.3 ? F("grand", "doux", "sourire") : F("grand", T > e.final ? "haut" : "doux", T > e.final ? "force" : "ferme", [0, 0]), T, { ouv: LV(d, T, 12, 8, 18), non: true, plus: (L, sq) => { carton(L, rep([C[0], C[1] - 0.12 * dv, C[2]], ry + 0.03 * Math.sin(T * 1.9)), [0.98, 0.66, 0.78], { txt: "", nom: N, le: 0.88 }); chapeau(L, sq, T, e.final, SC_P, { txt: "", c: TEINTES[2] }); } }),
    mia(q, rq, flechit(q, rq, EM, deb(q, rq, EM, T, 1, { torse: 0.02 + 0.1 * ap * rit, tete: T > e.regardeH - 0.1 && T < e.final ? regarde(q, rq, EM, [p[0], 5.5, p[2]], 1) : [-0.42, 0.0, 0.08], bg: mixM([-0.1, 0.12, -0.3], [-1.5, -0.45, -2.1], k01(T, e.final, e.final + 0.2)) as Mb, bd: [-0.2, 0.12, -0.5] }), 0.08 * dv), T > e.final ? F("joie", "haut", "rire") : F("grand", "haut", "sourire", [-0.4, -0.2]), T, { la: RL, ouv: T > e.final ? 0.8 + 0.6 * rit : 0.3, non: true }), ...badauds(T, [[[-3.2, 0, -6.4], 0.5, 2, [0, 5, 0]], [[3.3, 0, -6.2], -0.5, 1, [0, 5, 0]]], F("normal", "haut", "sourire"))];
}
export { alea, borne, lisse, chambre as gensChambre };
