/**
 * MUHAMMAD ALI — boîte à outils commune à tous les lieux : le même Ali partout (âges, tenues), ses adversaires, le ring, la foule, et la BOXE
 * (garde, jeu de jambes, coups qui touchent, encaissements, cordes, chute, relevé). Tout est fonction de T ; aucune ressemblance réelle, aucune
 * marque, aucun logo. Échelle : adulte 1 (≈ 2,9 u de haut), enfant de 12 ans 0,74. PUR (aucun DOM).
 */
import { acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, debout, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { jambeVers, mixP, regarde, squelette } from "../physique/mouvement";

// ------------------------------------------------------------------ Le même Ali à tous les âges
const PEAU = "#A06A44", POIL = "#17110F", IRIS = "#3A2416";
const base = { peau: PEAU, poil: POIL, iris: IRIS, coupe: "court" as const };
export const ALI = {
  /** 12 ans, Louisville : tee-shirt rayé clair, jean, baskets */ enfant: { ...base, tenue: "tshirt", haut: "#F0E6D0", bas: "#3E5C8E", pied: "#F4F0E8", c2: "#C83A32", c3: "#C83A32" } as Style,
  /** 12 ans, en short de boxe et maillot blanc de la petite salle */ enfantBoxe: { ...base, tenue: "tshirt", haut: "#F6F4EE", bas: "#B8303A", pied: "#2A2A30", c2: "#E4DED2", c3: "#8E2A2A", court: true, acc: ["gants"] } as Style,
  /** 18 ans, Rome 1960 : maillot blanc d'amateur, short blanc */ rome: { ...base, tenue: "maillot", haut: "#FAFAF6", bas: "#F4F4F0", pied: "#26262C", c2: "#2E4A9A", c3: "#7A2A26", court: true, acc: ["gants"] } as Style,
  /** 18 ans, en ville : blazer bleu nuit, pantalon clair, médaille */ medaille: { ...base, tenue: "costume", haut: "#22386E", bas: "#D8D0BE", pied: "#3A2418", c2: "#FFFFFF", acc: ["medaille"] } as Style,
  /** voyage, sans médaille */ jeune: { ...base, tenue: "chemise", haut: "#E8EEF4", bas: "#4A4438", pied: "#3A2418", c2: "#FFFFFF" } as Style,
  /** 22 ans, Miami 1964 : short blanc à bande rouge */ miami: { ...base, tenue: "boxe", haut: PEAU, bas: "#F8F6F0", c2: "#C8262E", pied: "#F4F2EC", c3: "#8E1E22", acc: ["gants"] } as Style,
  /** 1970 (Atlanta) et 1974 (Kinshasa) : short blanc à bande noire */ adulte: { ...base, tenue: "boxe", haut: PEAU, bas: "#F8F6F0", c2: "#1A1A1E", pied: "#F4F2EC", c3: "#A82028", acc: ["gants"], carrure: 1.05 } as Style,
  /** New York 1971 : short rouge à bande blanche */ rouge: { ...base, tenue: "boxe", haut: PEAU, bas: "#C0242C", c2: "#F8F6F0", pied: "#F4F2EC", c3: "#8E1E22", acc: ["gants"], carrure: 1.05 } as Style,
  /** peignoir blanc avant et après le combat */ peignoir: { ...base, tenue: "peignoir", haut: "#F6F3EA", bas: "#F8F6F0", c2: "#1A1A1E", pied: "#F4F2EC", c3: "#A82028", acc: ["gants"], carrure: 1.05 } as Style,
  /** entraînement : survêtement gris, sans gants (ajouter acc: ["gants"] au besoin) */ entrainement: { ...base, tenue: "hoodie", haut: "#8E9298", bas: "#6E7278", pied: "#F4F2EC", c2: "#D8DADE", carrure: 1.05 } as Style,
  /** costume sombre, cravate : presse, tribunal, 1967 */ costume: { ...base, tenue: "costume", haut: "#26262E", bas: "#26262E", pied: "#15151A", c2: "#FFFFFF", c3: "#7A1E28", acc: ["cravate"], carrure: 1.05 } as Style,
  /** 1984-2005 : tempes grisonnantes, costume bleu */ age: { ...base, poil: "#4A4442", tenue: "costume", haut: "#2E3A56", bas: "#2E3A56", pied: "#15151A", c2: "#FFFFFF", c3: "#B08A3A", acc: ["cravate"], carrure: 1.08 } as Style,
  /** Atlanta, 19 juillet 1996 : tout en blanc */ flamme: { ...base, poil: "#3E3836", tenue: "tshirt", haut: "#FBFBF8", bas: "#F2F2EE", pied: "#FFFFFF", c2: "#EDEDE8", carrure: 1.08 } as Style,
};
export const ECH = { enfant: 0.74, jeune: 0.97, adulte: 1.02 };
/** Adversaires : silhouettes en blocs, reconnaissables à leur short et à leur carrure, jamais ridiculisés. */
export const LUI = {
  foreman: { peau: "#7E5236", poil: "#141010", iris: "#2E1C12", coupe: "afro", tenue: "boxe", haut: "#7E5236", bas: "#B81E2A", c2: "#2A3A86", pied: "#F0ECE4", c3: "#B01E26", acc: ["gants"], carrure: 1.22 } as Style,
  frazier: { peau: "#6E4630", poil: "#120E0C", iris: "#2A1A10", coupe: "court", tenue: "boxe", haut: "#6E4630", bas: "#1E6A48", c2: "#E8C050", pied: "#1E1E22", c3: "#8E1E22", acc: ["gants"], carrure: 1.14 } as Style,
  liston: { peau: "#5E3C2A", poil: "#100C0A", iris: "#241610", coupe: "degrade", tenue: "boxe", haut: "#5E3C2A", bas: "#F0ECE2", c2: "#16161A", pied: "#16161A", c3: "#7E1A1E", acc: ["gants"], carrure: 1.24 } as Style,
  polonais: { peau: "#EBC09C", poil: "#8A5E34", iris: "#4A6A8A", coupe: "degrade", tenue: "maillot", haut: "#C8323A", bas: "#F6F4F0", c2: "#F6F4F0", pied: "#26262C", c3: "#7A2A26", court: true, acc: ["gants"], carrure: 1.12 } as Style,
  spinks: { peau: "#7A5038", poil: "#120E0C", iris: "#2A1A10", coupe: "afro", tenue: "boxe", haut: "#7A5038", bas: "#F2EEE4", c2: "#C0242C", pied: "#F4F2EC", c3: "#8E1E22", acc: ["gants"], carrure: 1.06 } as Style,
  /** adversaire quelconque (Atlanta, amateur) */ autre: { peau: "#E6B48C", poil: "#4A2E1C", iris: "#4A6A3A", coupe: "court", tenue: "boxe", haut: "#E6B48C", bas: "#22386E", c2: "#F4F0E6", pied: "#1E1E22", c3: "#7E1A1E", acc: ["gants"], carrure: 1.08 } as Style,
  /** arbitre : chemise claire, nœud papillon */ arbitre: { peau: "#E2B08A", poil: "#8E8A86", coupe: "couronne", tenue: "chemise", haut: "#DCE6F2", bas: "#1E1E24", pied: "#121216", c2: "#FFFFFF", c3: "#15151A", acc: ["noeud"] } as Style,
  /** homme de coin : gilet et serviette */ coin: { peau: "#C08A60", poil: "#2A1E18", coupe: "court", tenue: "pull", haut: "#F0EBDD", bas: "#26262C", pied: "#F0ECE4", c2: "#C0242C" } as Style,
};

// ------------------------------------------------------------------ Boxe : poses
/** Garde haute, poings au menton (`h` 0..1 : de relâchée à fermée devant le visage). */
export function garde(T: number, g = 0, h = 0.6): { bg: Mb; bd: Mb } {
  const r = Math.sin(T * 3.1 + g) * 0.05;
  return { bg: [mel(-0.75, -1.15, h) + r, mel(-0.12, -0.36, h), mel(-1.7, -2.0, h)], bd: [mel(-0.6, -1.05, h) - r, mel(-0.16, -0.42, h), mel(-1.8, -2.1, h)] };
}
/** Pieds à plat, décalés (gauche devant), quelle que soit la bascule `rx` du corps. `large` = écart entre les pieds. */
export function appuis(p: V3, ry: number, ech: number, pose: Pose, rx = 0, avance = 0.26, large = 0.27, recul = 0): Pose {
  const sq = squelette(p, ry, pose, ech, rx), s = Math.sin(ry), c = Math.cos(ry);
  const q = (x: number, z: number): V3 => [p[0] + (c * x + s * z) * ech, p[1], p[2] + (-s * x + c * z) * ech];
  return { ...pose, jg: jambeVers(sq, "g", q(large, avance + recul)), jd: jambeVers(sq, "d", q(-large, -avance + recul)), pg: 0, pd: 0 };
}
export type Coup = {
  /** instant du contact */ t: number; de: string; vers: string; cote: "g" | "d"; genre: "direct" | "crochet" | "uppercut" | "corps";
  /** manqué ou bloqué : pas de réaction de la tête */ rate?: boolean; /** 0,4 (jab) à 1,5 (coup décisif) */ force?: number;
};
/** 0 → 1 → 0 : armé (−0,22 s), départ (−0,1 s), contact (0), retour (+0,3 s). */
const elan = (T: number, t0: number) => (T < t0 ? k01(T, t0 - 0.11, t0) : 1 - k01(T, t0 + 0.05, t0 + 0.34));
const arme = (T: number, t0: number) => k01(T, t0 - 0.3, t0 - 0.12) * (1 - k01(T, t0 - 0.11, t0 - 0.02));
export type Boxeur = {
  id: string; p: V3; ry: number; ech?: number; style: Style; face: Face; ouv?: number;
  /** danse : rebondit sur la pointe des pieds ; pesant : avance lourd ; cordes : adossé, garde fermée ; groggy : vacille */ jeu?: "danse" | "pesant" | "cordes" | "groggy";
  /** 0..1 : fatigue (épaules basses, souffle) */ fatigue?: number; /** garde 0..1 */ garde?: number; /** regarde ce point (tête) */ regard?: V3;
  /** déplacement glissé en cours (u/s) : active les petits pas */ pas?: number;
};
/**
 * Un boxeur à l'instant T, avec tous les coups qu'il donne et encaisse. Les deux boxeurs doivent être FACE À FACE à ≈ 1,9 u × ech pour que le gant touche
 * la tête, 2,4 u quand ils s'observent (`ecartCombat` donne la bonne distance ; les têtes font 0,8 u de large : plus près, elles se traversent). Un coup non `rate` rejette la tête de l'autre, dans le sens du coup.
 */
export function boxeur(T: number, b: Boxeur, coups: Coup[], plus: Partial<ActeurM> = {}): ActeurM {
  const ech = b.ech ?? 1, jeu = b.jeu ?? "danse", g = b.id.length * 1.7, fat = b.fatigue ?? 0;
  const reb = jeu === "danse" ? Math.abs(Math.sin(T * 6.2 + g)) : jeu === "pesant" ? 0.35 + 0.3 * Math.sin(T * 2.6 + g) : 0.4 + 0.2 * Math.sin(T * 2 + g);
  let ry = b.ry, torse = mel(0.16, 0.26, fat) + (jeu === "pesant" ? 0.06 : 0), roulis = Math.sin(T * 3.1 + g) * 0.05, rx = 0, y = -0.15 + 0.07 * reb - 0.05 * fat;
  let p: V3 = [...b.p];
  const G0 = garde(T, g, b.garde ?? mel(0.6, 0.25, fat));
  let { bg, bd } = G0;
  let tete: [number, number, number] = b.regard ? regarde(b.p, b.ry, ech, b.regard) : [0, 0.12, 0];
  if (jeu === "cordes") { rx = -0.2 + 0.02 * Math.sin(T * 2.3); torse = -0.05; y = -0.12; tete = [0.12 * Math.sin(T * 1.7), 0.3, 0]; }
  if (jeu === "groggy") { torse += 0.16 * Math.sin(T * 2.1); roulis += 0.16 * Math.sin(T * 1.6); bg = mixM(bg, [-0.2, 0.1, -0.5], 0.7); bd = mixM(bd, [-0.15, 0.1, -0.4], 0.7); tete = [0.2 * Math.sin(T * 1.9), 0.25, 0.2 * Math.sin(T * 1.4)]; }
  for (const c of coups) {
    if (T < c.t - 0.35 || T > c.t + 1.1) continue;
    const s = c.cote === "g" ? 1 : -1, f = c.force ?? 0.7;
    if (c.de === b.id) {
      const k = elan(T, c.t), a = arme(T, c.t);
      const B: Mb = c.genre === "direct" ? [-1.72, -0.34, -0.04] : c.genre === "crochet" ? [-1.5, 0.32 - 0.75 * k01(T, c.t - 0.1, c.t + 0.04), -1.05] : c.genre === "uppercut" ? [-1.45, -0.34, -1.25] : [-1.05, -0.3, -0.25];
      const A: Mb = c.genre === "crochet" ? [-0.7, 0.85, -1.5] : c.genre === "uppercut" ? [0.1, -0.1, -1.7] : [-0.35, 0.12, -2.0];
      const cur = mixM(mixM(c.cote === "g" ? bg : bd, A, a), B, k);
      if (c.cote === "g") bg = cur; else bd = cur;
      ry += -s * (0.42 * k - 0.3 * a) * (0.6 + 0.4 * f); // rotation des épaules : le poing avance, l'autre recule
      torse += 0.14 * k * f; y -= 0.05 * k + 0.04 * a;
      const av = 0.16 * k * f; p = [p[0] + Math.sin(b.ry) * av, p[1], p[2] + Math.cos(b.ry) * av];
      tete[0] += s * 0.36 * k * (0.6 + 0.4 * f);
    }
    if (c.vers === b.id && T >= c.t - 0.02) {
      const u = T - c.t, k = lisse(borne((u + 0.02) / 0.07)) * Math.exp(-Math.max(0, u - 0.06) / (0.16 + 0.16 * f));
      if (c.rate) { torse += 0.05 * k; roulis += s * 0.05 * k; bg = mixM(bg, [bg[0] + 0.12, bg[1] ?? 0, (bg[2] ?? 0) - 0.05], k); continue; }
      if (c.genre === "corps") { torse += 0.3 * k * f; y -= 0.06 * k * f; continue; }
      tete = c.genre === "crochet" ? [tete[0] - s * 0.85 * k * f, tete[1] - 0.1 * k * f, tete[2] + s * 0.4 * k * f] : [tete[0] - s * 0.2 * k * f, tete[1] - (c.genre === "uppercut" ? 0.75 : 0.5) * k * f, tete[2]];
      torse -= 0.26 * k * f; roulis += (c.genre === "crochet" ? s * 0.18 : 0) * k * f;
    }
  }
  tete = [borne(tete[0], -1.2, 1.2), borne(tete[1], -0.8, 0.7), borne(tete[2], -0.6, 0.6)];
  const pose = appuis(p, ry, ech, { y, torse, roulis, tete, bg, bd, jg: [0], jd: [0] }, rx, 0.26, 0.27, jeu === "cordes" ? 0.34 : 0);
  return acteur(b.id, p, ry, ech, pose, b.style, b.face, { rx, ouv: b.ouv ?? 0, ...plus, etat: { glisse: true, recule: true, touche: [...new Set(coups.flatMap((c) => (c.de === b.id ? [c.vers] : c.vers === b.id ? [c.de] : [])))], ...(plus.etat ?? {}) } });
}
/** Distance entre les deux boxeurs : 2,4 quand ils s'observent, 1,9 au moment d'un coup (à multiplier par l'échelle). */
export function ecartCombat(T: number, coups: Coup[], loin = 2.4, pres = 1.9): number {
  let k = 0;
  for (const c of coups) k = Math.max(k, k01(T, c.t - 0.45, c.t - 0.1) * (1 - k01(T, c.t + 0.25, c.t + 0.7)));
  return mel(loin, pres, k);
}
/** Deux boxeurs qui tournent autour de `centre` : positions et orientations face à face. `a` = angle du premier (rad). */
export function duel(centre: V3, a: number, ecart: number): { p1: V3; ry1: number; p2: V3; ry2: number } {
  const s = Math.sin(a), c = Math.cos(a), e = ecart / 2;
  return { p1: [centre[0] + s * e, centre[1], centre[2] + c * e], ry1: a + PI, p2: [centre[0] - s * e, centre[1], centre[2] - c * e], ry2: a };
}
/** Chute en arrière à partir de `t0` (≈ 0,75 s) puis couché sur le dos. `p` = pieds ; il tombe à l'opposé de son regard. */
export function chute(T: number, t0: number, p: V3, ry: number, ech: number, depart: Pose): { p: V3; pose: Pose; rx: number; posture?: "couche"; aTerre: boolean } {
  const u = borne((T - t0) / 0.72), k = u * u * (1.6 - 0.6 * u), choc = T > t0 + 0.72 ? Math.exp(-(T - t0 - 0.72) / 0.12) * 0.1 * Math.abs(Math.sin((T - t0 - 0.72) * 18)) : 0;
  const rx = -(PI / 2) * Math.min(1, k) + choc;
  const couche: Pose = { y: 0, torse: 0.03, tete: [0.2, 0.05, 0.1], bg: [-0.2, 1.15, -0.3], bd: [-0.1, 0.95, -0.5], jg: [-0.12, 0.16, 0.25], jd: [-0.45, 0.14, 0.8] };
  return { p: [p[0], p[1] + 0.34 * ech * k01(T, t0 + 0.2, t0 + 0.72), p[2]], pose: mixP(depart, couche, k01(T, t0 + 0.05, t0 + 0.6)), rx, posture: u > 0.6 ? "couche" : undefined, aTerre: u >= 1 };
}
/** Se relève (couché → un genou → debout) en ≈ 1,5 s à partir de `t0`. */
export function releve(T: number, t0: number, p: V3, ry: number, ech: number, fin: Pose): { p: V3; pose: Pose; rx: number; posture?: "couche" | "genoux" } {
  const a = k01(T, t0, t0 + 0.55), b = k01(T, t0 + 0.6, t0 + 1.4);
  const couche: Pose = { y: 0, torse: 0.03, tete: [0.2, 0.05, 0.1], bg: [-0.2, 1.15, -0.3], bd: [-0.1, 0.95, -0.5], jg: [-0.12, 0.16, 0.25], jd: [-0.45, 0.14, 0.8] };
  const genou: Pose = { y: -0.47, torse: 0.35, tete: [0, -0.2, 0], bg: [-0.9, 0.1, -0.5], bd: [-0.5, 0.15, -0.6], jg: [-1.45, 0.05, 1.45], jd: [0.05, 0.05, 1.6], pg: 0, pd: 1.2 };
  const q = T < t0 + 0.6 ? mixP(couche, genou, a) : mixP(genou, fin, b);
  return { p: [p[0], p[1] + 0.34 * ech * (1 - a), p[2]], pose: q, rx: -(PI / 2) * (1 - a), posture: a < 0.5 ? "couche" : b < 0.4 ? "genoux" : undefined };
}
/** Bras levés de victoire (respirés). */
export const victoire = (T: number, g = 0): Pose => { const d = debout(T, g), r = Math.sin(T * 5 + g) * 0.07; return { ...d, bg: [-2.8 + r, 0.3, -0.25], bd: [-2.8 - r, 0.3, -0.25], tete: [0, -0.22, 0] }; };

// ------------------------------------------------------------------ Le ring
export type SpecRing = { /** demi-côté du tapis (u) */ r?: number; /** hauteur du plancher */ h?: number; tapis?: string; tapis2?: string; jupe?: string; cordes?: string[]; coins?: [string, string, string, string]; nb?: 3 | 4 };
export const RING = { r: 3.7, h: 1.15 };
/** Plancher, jupe, poteaux, coussins de coin, marches. Les CORDES sont à part (`cordes`) : elles plient. `M` = centre du ring au sol. */
export function ring(L: ListeO, c: V3, o: SpecRing = {}): void {
  const r = o.r ?? RING.r, h = o.h ?? RING.h, [x, y, z] = c, e = r + 0.75;
  bx(L, [x, y + h - 0.09, z], [e * 2, 0.18, e * 2], o.tapis ?? "#C9C2B0", "tissu", undefined, null, undefined, "tapis du ring");
  bx(L, [x, y + (h - 0.18) / 2, z], [e * 2 - 0.12, h - 0.18, e * 2 - 0.12], o.jupe ?? "#23315E", "tissu", undefined, null, undefined, "jupe du ring");
  if (o.tapis2) for (const s of [-1, 1]) { bx(L, [x + s * (r - 0.1), y + h + 0.002, z], [0.12, 0.012, r * 2], o.tapis2, "tissu", undefined, null, undefined, false); bx(L, [x, y + h + 0.002, z + s * (r - 0.1)], [r * 2, 0.012, 0.12], o.tapis2, "tissu", undefined, null, undefined, false); }
  const C = o.coins ?? ["#B8242C", "#F2EEE4", "#23418E", "#F2EEE4"];
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => {
    const px = x + a * (r + 0.32), pz = z + b * (r + 0.32);
    cy(L, [px, y + h + 0.95, pz], [0.17, 1.95, 0.17], "#B8BCC4", "metal", undefined, null, undefined, "poteau");
    sp(L, [px, y + h + 1.95, pz], [0.24, 0.24, 0.24], "#D8DCE2", "metal");
    bx(L, [px - a * 0.17, y + h + 0.92, pz - b * 0.17], [0.34, 1.42, 0.2], C[i], "cuir", [0, (a * b > 0 ? 1 : -1) * PI / 4, 0], null, undefined, false);
  });
  for (let i = 0; i < 3; i++) bx(L, [x + r - 0.6, y + (h * (3 - i)) / 8, z + e + 0.22 + i * 0.36], [1.3, (h * (3 - i)) / 4, 0.36], "#7A5A3A", "bois", undefined, null, undefined, "marche");
}
export type Appui = { /** 0 = côté −z, 1 = +x, 2 = +z, 3 = −x */ cote: 0 | 1 | 2 | 3; /** position le long de la corde, en u depuis le milieu */ u: number; /** enfoncement vers l'extérieur (u) */ d: number };
/** Les cordes, tendues, qui PLIENT là où un dos s'appuie. À dessiner dans `mobile` (elles bougent). Décor traversable pour le détecteur. */
export function cordes(L: ListeO, c: V3, T: number, o: SpecRing = {}, appuis: Appui[] = []): void {
  const r = (o.r ?? RING.r) + 0.32, y0 = c[1] + (o.h ?? RING.h), nb = o.nb ?? 3, CO = o.cordes ?? ["#C8262E", "#F6F2EA", "#2B4AA0"], N = 16;
  for (let s = 0; s < 4; s++) for (let q = 0; q < nb; q++) {
    const y = y0 + 0.5 + (q * 1.35) / (nb - 1), pts: V3[] = [];
    for (let i = 0; i <= N; i++) {
      const u = -r + (2 * r * i) / N;
      let d = 0.012 * Math.sin(T * 9 + q + i) * (appuis.length ? 1 : 0.2), v = -0.02 * (1 - (u / r) ** 2);
      for (const a of appuis) if (a.cote === s) { const w = u < a.u ? (u + r) / Math.max(0.2, a.u + r) : (r - u) / Math.max(0.2, r - a.u); const k = Math.max(0, w); d += a.d * k ** 1.4; v -= 0.14 * a.d * k ** 1.4; }
      pts.push(s === 0 ? [c[0] + u, y + v, c[2] - r - d] : s === 1 ? [c[0] + r + d, y + v, c[2] + u] : s === 2 ? [c[0] + u, y + v, c[2] + r + d] : [c[0] - r - d, y + v, c[2] + u]);
    }
    for (let i = 0; i < N; i++) tube(L, pts[i], pts[i + 1], 0.085, CO[q % CO.length], "tissu");
  }
}
export function tabouret(L: ListeO, p: V3, h = 0.6): void {
  cy(L, [p[0], p[1] + h - 0.05, p[2]], [0.68, 0.1, 0.68], "#8A2A2A", "cuir", undefined, null, undefined, "tabouret");
  for (let i = 0; i < 3; i++) tube(L, [p[0] + 0.16 * Math.sin(i * 2.1), p[1] + h - 0.08, p[2] + 0.16 * Math.cos(i * 2.1)], [p[0] + 0.32 * Math.sin(i * 2.1), p[1], p[2] + 0.32 * Math.cos(i * 2.1)], 0.055, "#A8ACB4", "metal");
}

// ------------------------------------------------------------------ La salle : foule, projecteurs, micros
const PEAUX = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#5E3C2A", "#E8B48C"];
export type SpecFoule = { /** centre du premier rang, orientation du regard */ c: V3; ry: number; rangs: number; parRang: number; pas?: number; marche?: number; /** 0 = assis calme, 1 = debout en délire */ energie?: number; teintes?: string[]; g?: number; /** assombrit les rangs du fond */ nuit?: number };
const fonce = (c: string, k: number) => { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`; };
/** Public en gradins : 5 blocs par personne, sautille et lève les bras selon `energie`. À dessiner dans `effets` (fond de salle, hors physique). */
export function foule(L: ListeO, T: number, o: SpecFoule): void {
  const pas = o.pas ?? 0.95, h = o.marche ?? 0.5, en = o.energie ?? 0.4, TE = o.teintes ?? ["#C0392B", "#2E5AA8", "#E8B04A", "#EDE6D8", "#3A7A5A", "#6A4A8A", "#D8733A", "#4A4A54"], M = tr(null, o.c, [0, o.ry, 0]);
  for (let i = 0; i < o.rangs; i++) {
    const nuit = 1 - (o.nuit ?? 0.55) * (i / Math.max(1, o.rangs - 1));
    for (let j = 0; j < o.parRang; j++) {
      const q = i * 97 + j * 13 + (o.g ?? 0), a = alea(q), b = alea(q * 3);
      if (a < 0.05) continue;
      const s = Math.max(0, Math.sin(T * (4 + 3 * b) + q)), y = i * h + en * 0.28 * s, x = (j - (o.parRang - 1) / 2) * pas + (b - 0.5) * 0.24, z = -i * 0.95;
      const N = tr(M, [x, y, z], [0, (alea(q * 7) - 0.5) * 0.5, 0], 0.9 + 0.16 * a), haut = fonce(TE[Math.floor(alea(q * 5) * TE.length)], nuit), peau = fonce(PEAUX[Math.floor(alea(q * 11) * PEAUX.length)], nuit);
      bx(L, [0, 0.62, 0], [0.62, 0.85, 0.42], haut, "tissu", undefined, N, undefined, false);
      bx(L, [0, 1.32, 0.02], [0.52, 0.52, 0.5], peau, "peau", undefined, N, undefined, false);
      bx(L, [0, 1.6, -0.03], [0.56, 0.16, 0.56], fonce(alea(q * 17) > 0.8 ? "#8A5E34" : "#1E1614", nuit), "mat", undefined, N, undefined, false);
      const leve = alea(q * 19) < en * 0.75 ? 1 : 0;
      for (const k of [-1, 1]) bx(L, [k * 0.4, leve ? 1.36 + 0.14 * s : 0.62, leve ? 0.05 : 0.12], [0.17, 0.66, 0.18], leve ? peau : haut, "tissu", [leve ? 0 : -0.35, 0, -k * (leve ? 0.22 : 0.05)], N, undefined, false);
    }
  }
}
/** Marches des gradins (solide simple sous la foule). */
export function gradins(L: ListeO, o: SpecFoule, c = "#3A3E4A", k: Fam = "beton"): void {
  const pas = o.pas ?? 0.95, h = o.marche ?? 0.5, M = tr(null, o.c, [0, o.ry, 0]);
  for (let i = 1; i < o.rangs; i++) bx(L, [0, (i * h) / 2 - 0.02, -i * 0.95], [o.parRang * pas + 0.6, i * h, 0.95], c, k, undefined, M, undefined, "gradin");
}
/** Rampe de projecteurs au-dessus du ring ; renvoie les positions des lampes (pour `lumiere`). */
export function rampe(L: ListeO, c: V3, y: number, on = 1, r = 3): V3[] {
  const P: V3[] = [];
  for (const s of [-1, 1]) { bx(L, [c[0], y, c[2] + s * r * 0.8], [r * 2.4, 0.12, 0.12], "#2A2C34", "metal", undefined, null, undefined, false); bx(L, [c[0] + s * r * 0.95, y, c[2]], [0.12, 0.12, r * 1.7], "#2A2C34", "metal", undefined, null, undefined, false); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q: V3 = [c[0] - r + (i * 2 * r) / 3, y - 0.24, c[2] + s * r * 0.8]; cy(L, q, [0.56, 0.4, 0.56], "#1E2028", "metal", undefined, null, undefined, false); cy(L, [q[0], q[1] - 0.21, q[2]], [0.48, 0.04, 0.48], "#FFF2D0", "lum", undefined, null, 2.4 * on, false); P.push(q); }
  return P;
}
/** Petits éclairs d'appareils photo dans la foule (rares, minuscules : jamais un flash plein écran). */
export function photos(L: ListeO, T: number, zone: { c: V3; s: V3 }, parSeconde = 3): void {
  const k = Math.floor(T * parSeconde), u = T * parSeconde - k;
  if (u > 0.3) return;
  sp(L, [zone.c[0] + (alea(k * 3) - 0.5) * zone.s[0], zone.c[1] + (alea(k * 5) - 0.5) * zone.s[1], zone.c[2] + (alea(k * 7) - 0.5) * zone.s[2]], [0.16, 0.16, 0.16], "#FFFFFF", "lum", undefined, null, 3 * (1 - u / 0.3));
}
/** Micro d'époque sur pied (sans marque). `p` = base du pied. */
export function micro(L: ListeO, p: V3, h = 1.9, ry = 0): void {
  cy(L, [p[0], p[1] + 0.03, p[2]], [0.5, 0.06, 0.5], "#3A3C44", "metal", undefined, null, undefined, false);
  tube(L, [p[0], p[1], p[2]], [p[0], p[1] + h, p[2]], 0.05, "#B8BCC4", "metal");
  bx(L, [p[0], p[1] + h + 0.16, p[2]], [0.24, 0.34, 0.2], "#C8CCD4", "metal", [-0.2, ry, 0], null, undefined, false);
  for (let i = 0; i < 3; i++) bx(L, [p[0], p[1] + h + 0.07 + i * 0.09, p[2]], [0.26, 0.025, 0.22], "#4A4C54", "metal", [-0.2, ry, 0], null, undefined, false);
}
/** Ceinture de champion, sans inscription. `M` = repère du centre, face vers +z. */
export function ceinture(L: ListeO, M: M4, e = 1): void {
  bx(L, [0, 0, -0.02 * e], [1.5 * e, 0.3 * e, 0.06 * e], "#7A1E28", "cuir", undefined, M, undefined, false);
  cy(L, [0, 0, 0.03 * e], [0.62 * e, 0.08 * e, 0.62 * e], "#F2C040", "metal", [PI / 2, 0, 0], M, undefined, false);
  cy(L, [0, 0, 0.07 * e], [0.36 * e, 0.06 * e, 0.36 * e], "#FFE08A", "metal", [PI / 2, 0, 0], M, undefined, false);
  for (const s of [-1, 1]) bx(L, [s * 0.48 * e, 0, 0.02 * e], [0.26 * e, 0.24 * e, 0.06 * e], "#F2C040", "metal", undefined, M, undefined, false);
}
/** Médaille d'or au bout de son ruban (objet seul). `p` = point d'accroche du ruban. */
export function medaille(L: ListeO, p: V3, l = 0.7, ry = 0, bal = 0): V3 {
  const q: V3 = [p[0] + Math.sin(bal) * l, p[1] - Math.cos(bal) * l, p[2]];
  for (const s of [-1, 1]) tube(L, [p[0] + s * 0.12, p[1], p[2]], [q[0], q[1] + 0.12, q[2]], 0.05, "#2E5AA8", "tissu");
  cy(L, q, [0.34, 0.05, 0.34], "#F2C040", "metal", [PI / 2, 0, ry], null, undefined, false); cy(L, [q[0], q[1], q[2] + 0.03], [0.22, 0.03, 0.22], "#FFE08A", "metal", [PI / 2, 0, ry], null, undefined, false);
  return q;
}
/** Paire de gants pendus par leurs lacets à un clou en `p`. */
export function gantsPendus(L: ListeO, p: V3, bal = 0, c = "#A82028", e = 1): void {
  sp(L, p, [0.09, 0.09, 0.09], "#8A8E96", "metal");
  for (const s of [-1, 1]) {
    const q: V3 = [p[0] + (s * 0.24 + Math.sin(bal + s * 0.1) * 0.5) * e, p[1] - 0.85 * e, p[2] + 0.12];
    tube(L, p, [q[0], q[1] + 0.34 * e, q[2]], 0.025, "#F2EEE4", "tissu");
    const M = tr(null, q, [0.1, s * 0.3, Math.sin(bal) * 0.5], e);
    bx(L, [0, 0.24, 0], [0.32, 0.2, 0.3], "#F4F0E8", "cuir", undefined, M, undefined, false); sp(L, [0, -0.06, 0.02], [0.46, 0.56, 0.46], c, "cuir", undefined, M); sp(L, [-s * 0.18, 0.02, 0.14], [0.18, 0.3, 0.2], c, "cuir", [0.3, 0, 0], M);
  }
}
/** Point du monde d'une partie du corps d'un acteur (gant, tête, pied) : pour viser la caméra ou poser un effet. */
export const point = (a: ActeurM, ou: "tete" | "gantG" | "gantD" | "torse"): V3 => (ou === "tete" ? pt(a.sq.tete, [0, 0.4, 0]) : ou === "torse" ? pt(a.sq.torse, [0, 0.55, 0]) : pt(ou === "gantG" ? a.sq.coudeG : a.sq.coudeD, [0, -0.52, 0.03]));
/** Gouttes de sueur et choc de l'air au contact d'un coup (petit anneau de poussière), à dessiner dans `effets`. */
export function impact(L: ListeO, T: number, t0: number, p: V3, dir: number, force = 1): void {
  const u = T - t0;
  if (u < 0 || u > 0.8) return;
  for (let i = 0; i < 22 * force; i++) {
    const a = alea(i * 3) * 2 * PI, v = (1.6 + 3.4 * alea(i * 7)) * force, e = (0.03 + 0.05 * alea(i * 11)) * (1 - u / 0.8);
    sp(L, [p[0] + (Math.sin(dir) * 1.1 + Math.cos(a) * 0.7) * v * u, p[1] + (0.5 + Math.sin(a) * 0.8) * v * u - 5 * u * u, p[2] + (Math.cos(dir) * 1.1 + Math.sin(a) * 0.3) * v * u], [e, e * 1.3, e], "#EAF6FF", "lisse");
  }
}
