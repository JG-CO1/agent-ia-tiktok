/** « Règle n°31 » (masque31) — les gens : Lina (12 ans, cheveux en bataille, grosses chaussures jaunes, masque rond à l'étoile), Jade (12 ans, longue queue de cheval noire, veste blanche, masque à la couronne), les deux copines, les élèves, les habitants. Tout le monde porte un masque ; le visage de Jade n'apparaît qu'à la scène 8. PUR. */
import { type ListeO } from "../atelier/dessin";
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { dit } from "../atelier/temps";
import { pq } from "../atelier/dessin";
import { G, debout, mixM, tr, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, bond, flechit, mainDe, plante, regarde, respire, saisir, suit, trajet, type Trajet } from "../physique/mouvement";
import { BANC, BANCV, C10, C20, E, EA, EC, EJ, EL, H, HB, HBC, J0, JMIR, JS, L0, LMIR, LS, LTOUCHE, PI, QV, RJ0, RL0, XM, ZM, alea, borne, fen, k01, lisse, mel, t, type Donnees, type Plan, type V3 } from "./histoire";
import { M_JADE, M_LINA, entreMains, front2visage, godasses, loc, masque, queue, sandwich, surFront, surVisage, type Masque, type Sq } from "./objets";
import { texRougeYeux } from "./toile";

type O = Partial<ActeurM> & { rx?: number };
const LINA: Style = { peau: "#F0C49E", poil: "#9A5228", coupe: "petard", tenue: "hoodie", haut: "#E2506A", bas: "#3B5BA8", pied: "#FFC61E", semelle: "#FFFDF2", c2: "#FFD9C8", c3: "#FFC61E", mhaut: "tissu", iris: "#5A7A2E" };
/** Lina telle que Jade la voit : les mêmes couleurs, en plein soleil. */
export const LINA_OR: Style = { ...LINA, peau: "#F8CFA4", poil: "#D07A2C", haut: "#F25E74", bas: "#4A70C8", c2: "#FFE6D0", iris: "#6A9A2E" };
const JADE: Style = { peau: "#EFC6A4", poil: "#1C1824", coupe: "queue", tenue: "veste", haut: "#FBF9F4", bas: "#4A3A78", pied: "#FFFFFF", semelle: "#D9CDEB", c2: "#C9B2EE", c3: "#F2BC34", mhaut: "tissu", iris: "#3E6A7A" };
type Hab = { st: Style; m: Masque; ech: number };
const C1: Hab = { ech: EC, m: { forme: "rond", motif: "papillon", bord: "#A66AE0" }, st: { peau: "#8E5E40", poil: "#221816", coupe: "tresses", tenue: "pull", haut: "#A66AE0", bas: "#2E3A5E", pied: "#F2EEE6", c2: "#E6D2FA", c3: "#E6D2FA", mhaut: "laine", iris: "#3A2216" } };
const C2: Hab = { ech: EC * 0.97, m: { forme: "long", motif: "coeur", bord: "#F0508A" }, st: { peau: "#F4D0B0", poil: "#E0B050", coupe: "carre", tenue: "veste", haut: "#F0709A", bas: "#5A4A7A", pied: "#FFFFFF", c2: "#FFE0EA", c3: "#F0508A", mhaut: "tissu", iris: "#3E7AB8" } };
const ELEVES: Hab[] = [
  { ech: 0.76, m: { forme: "rond", motif: "goutte", bord: "#5AC0E8", porcelaine: "#EEF6FA" }, st: { peau: "#D8A078", poil: "#2A1A12", coupe: "court", tenue: "tshirt", haut: "#2FA38A", bas: "#6A5A4A", pied: "#E2506A", c2: "#D6F2E8", c3: "#F0803A", acc: ["sac"] } },
  { ech: 0.86, m: { forme: "carre", motif: "eclair", bord: "#3E8AE8" }, st: { peau: "#F0C8A6", poil: "#6A4426", coupe: "meche", tenue: "hoodie", haut: "#2A6BDB", bas: "#3A3A4A", pied: "#F2EEE6", c2: "#CFE0FA", c3: "#FFC61E" } },
  { ech: 0.83, m: { forme: "ovale", motif: "fleur", bord: "#F0803A" }, st: { peau: "#6E4630", poil: "#1A1210", coupe: "afro", tenue: "salopette", haut: "#FFF2D6", bas: "#F0803A", pied: "#2E8A7A", c2: "#FFE2A0", c3: "#FFC61E" } },
  { ech: 0.88, m: { forme: "angle", motif: "carreaux", bord: "#2FA38A" }, st: { peau: "#EBC09A", poil: "#C8602A", coupe: "boucles", tenue: "chemise", haut: "#FFE08A", bas: "#4A6A8A", pied: "#8A4A2A", c2: "#FFF6DC", c3: "#E2352B", iris: "#3E8A4E" } },
  { ech: 0.82, m: { forme: "ovale", motif: "lune", bord: "#7A8AE8" }, st: { peau: "#C98C62", poil: "#241814", coupe: "long", tenue: "robe", haut: "#7A8AE8", bas: "#5A4A7A", pied: "#F2EEE6", c2: "#DDE2FF", c3: "#FFC61E", jupe: "#7A8AE8" } },
  { ech: 0.8, m: { forme: "rond", motif: "feuille", bord: "#5EB04A" }, st: { peau: "#F2CDAA", poil: "#3A2A20", coupe: "couettes", tenue: "pull", haut: "#7AC25A", bas: "#3B4C86", pied: "#FFFFFF", c2: "#E6F6D6", c3: "#F0508A", mhaut: "laine" } },
  { ech: 0.9, m: { forme: "carre", motif: "soleil", bord: "#E8902A" }, st: { peau: "#8E5E40", poil: "#1E1614", coupe: "degrade", tenue: "maillot", haut: "#E8902A", bas: "#2E3A5E", pied: "#FFFFFF", c2: "#FFF2D0", c3: "#2E3A5E" } },
];
const GENS: Hab[] = [
  { ech: EA * 0.96, m: { forme: "ovale", motif: "moustache", bord: "#8A6A4A" }, st: { peau: "#F0C8A6", poil: "#7A5236", coupe: "court", tenue: "pull", haut: "#5A7AB8", bas: "#6A5444", pied: "#5A3A28", c2: "#F2E2C0", c3: "#C84A3A", mhaut: "laine", acc: ["beret"] } },
  { ech: EA * 0.97, m: { forme: "rond", motif: "fleur", bord: "#F0803A" }, st: { peau: "#C98C62", poil: "#2A1A14", coupe: "carre", tenue: "robe", haut: "#F0A030", bas: "#8A4A2A", pied: "#F2EEE6", c2: "#FFF0C8", c3: "#2E8A7A", jupe: "#F0A030" } },
  { ech: EA, m: { forme: "carre", motif: "carreaux", bord: "#2FA38A" }, st: { peau: "#8E5E40", poil: "#1E1614", coupe: "boucles", tenue: "tablier", haut: "#F2EEE6", bas: "#4A4A5A", pied: "#3A2A24", c2: "#FFFFFF", c3: "#2FA38A", acc: ["toque"] } },
  { ech: 0.62, m: { forme: "rond", motif: "coeur", bord: "#F0508A" }, st: { peau: "#F4C9A4", poil: "#D8A050", coupe: "couettes", tenue: "salopette", haut: "#FFF2D6", bas: "#7A8AE8", pied: "#E2506A", c2: "#FFE2A0", c3: "#F0508A" } },
];
const cligne = (f: Face, T: number, g: number): Face => (f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g, fort));
/** Mains posées en un point du repère du corps (unités du corps : épaules à 1,85, tête à 2,35). */
const mains = (p: V3, ry: number, ech: number, pose: Pose, m: { g?: V3; d?: V3 }, k = 1): Pose => { const w = (v?: V3) => (v ? loc(p, ry, [v[0] * ech, v[1] * ech, v[2] * ech]) : undefined); return saisir(p, ry, ech, pose, { g: w(m.g), d: w(m.d) }, k); };
/** Rire par saccades : 0..1, `v` coups par seconde. */
const saccade = (T: number, v = 6.5): number => Math.abs(Math.sin(T * v * 1.6)) ** 1.5;

type OL = O & { /** son propre masque : relevé sur le front, sur le visage (k), accroché à la hanche, absent */ sien?: "front" | "visage" | "hanche" | "non"; /** le masque de Jade : sur le visage, dans les deux mains (cap, tangage), ou absent */ autre?: "visage" | "mains"; tourne?: [number, number]; pose01?: number; or?: number };
const lina = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: OL = {}): ActeurM => {
  const { sien = "front", autre, tourne = [0, 0], pose01 = 0, or = 0, plus, ...r } = o;
  return acteur("lina", p, ry, EL, pose, or ? LINA_OR : LINA, cligne({ ...face, traits: ["taches", ...(face.traits ?? [])] }, T, 0.2), { ...r, plus: (L, sq, tt) => {
    godasses(L, sq, or); if (sien === "front") masque(L, surFront(sq), M_LINA, { creux: true }); else if (sien === "visage") masque(L, surVisage(sq), M_LINA, { sangles: true }); else if (sien === "hanche") masque(L, tr(sq.bassin, [0.6, -0.12, 0.12], [0.06, 1.05, 0]), M_LINA, { creux: true });
    if (autre === "visage") masque(L, surVisage(sq), M_JADE, { sangles: true }); else if (autre === "mains") { const t0 = sq.torse.elements, A = entreMains(sq, Math.atan2(t0[8], t0[10]) + tourne[0], tourne[1], EL), B = surVisage(sq), k = lisse(borne(pose01)); if (k <= 0) masque(L, A, M_JADE, { creux: true }); else { const M = A.clone(); for (let i = 0; i < 16; i++) M.elements[i] = mel(A.elements[i], B.elements[i], k); masque(L, M, M_JADE, { sangles: k > 0.95, creux: k < 0.4 }); } }
    plus?.(L, sq, tt);
  } });
};
type OJ = O & { /** masque sur le visage (true), visage nu (false) */ m?: boolean; elan?: number; nu?: "main" | "rien" };
const jade = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: OJ = {}): ActeurM => {
  const { m = true, elan = 0, nu = "rien", plus, ...r } = o;
  return acteur("jade", p, ry, EJ, pose, JADE, cligne(m ? face : { ...face, traits: ["cils", ...(face.traits ?? [])] }, T, 0.6), { ...r, plus: (L, sq, tt) => { queue(L, sq, tt, JADE.poil, elan); if (m) masque(L, surVisage(sq), M_JADE, { sangles: true }); else if (nu === "main") masque(L, tr(mainDe(sq, "g"), [0.1, -0.2, 0.08], [0.1, 0.7, 0.2]), M_JADE, { creux: true }); plus?.(L, sq, tt); } });
};
const hab = (id: string, h: Hab, p: V3, ry: number, pose: Pose, face: Face, T: number, g: number, o: O & { front?: number; ech?: number } = {}): ActeurM => { const { front, plus, ech, ...r } = o; return acteur(id, p, ry, ech ?? h.ech, pose, h.st, cligne(face, T, g), { ...r, plus: (L, sq, tt) => { masque(L, front === undefined ? surVisage(sq) : front2visage(sq, 1 - front), h.m, { sangles: front === undefined, creux: (front ?? 0) > 0.6 }); plus?.(L, sq, tt); } }); };
const YEUX = (y: Face["yeux"] = "normal", s: Face["sourcils"] = "doux", r: [number, number] = [0, 0]): Face => F(y, s, "sourire", r);

// ------------------------------------------------------------------ La moquerie, jouée deux fois avec EXACTEMENT les mêmes gestes
/** Temps de la moquerie : au second passage (scène 6), on rejoue la même séquence depuis son début ; vue de dos, on reprend à l'instant du rire, les deux mains cachées derrière le dos. */
export const tMoq = (d: Donnees, T: number): number => { const e = E(d), p = H.seg(d, T); return p === "peur1" ? T - e.c("peur1") + e.c("droles") : p === "peur2" ? T - e.c("peur2") + e.retard - 0.3 : T; };
export function moquerie(d: Donnees, T: number, tremble: number): ActeurM[] {
  const e = E(d), u = tMoq(d, T), kp = k01(u, e.pointe - 0.24, e.pointe), rel = k01(u, e.retard - 0.45, e.retard - 0.2), rit = k01(u, e.retard - 0.35, e.retard - 0.15), ritC = k01(u, e.retard + 0.12, e.retard + 0.3), s = saccade(u);
  // Jade : la main droite montre les chaussures (main ouverte), l'autre est cachée derrière son dos
  const cible: V3 = [L0[0] + 0.7, 0.74, L0[2] + 0.2];
  let pj = deb(J0, RJ0, EJ, T, 0.6, { torse: mel(0.1, -0.12, rel) - 0.05 * rit * s, roulis: 0.05, tete: [-0.42 + 0.16 * rel, mel(0.26, -0.18, rel) + 0.06 * rit * s, 0.1 * Math.sin(u * 5)], bd: mixM(G.hanche(), [-1.0, 0.1, -0.15], kp) });
  pj = saisir(J0, RJ0, EJ, pj, { d: cible }, kp * (1 - rel)); const tr1 = tremble * Math.sin(T * 41), tr2 = tremble * Math.sin(T * 53 + 1); pj = mains(J0, RJ0, EJ, pj, { g: [0.13 + 0.04 * tr1, 1.06 + 0.045 * tr2, -0.44] }); if (rel > 0) pj = mains(J0, RJ0, EJ, pj, { d: [-0.13 + 0.04 * tr2, 1.12 - 0.045 * tr1, -0.44] }, rel);
  const fj = tremble ? F("grand", "inquiet", "pince", [0.5, 0.2]) : YEUX(rit > 0.5 ? "joie" : "plisse", "haut", [0.6, 0.4]);
  // Lina : elle baisse les yeux vers ses chaussures, puis rit aussi, pour faire bien
  const vue = k01(u, e.pointe + 0.1, e.pointe + 0.35) * (1 - rel), ritL = k01(u, e.retard + 0.35, e.retard + 0.55);
  let pl = deb(L0, RL0, EL, T, 0.2, { torse: 0.12 * vue - 0.04 * ritL * s, tete: [mel(0.35, 0.05, vue), 0.3 * vue - 0.02, 0.08 * ritL * Math.sin(u * 8)], bg: [0.25, 0.14, -0.5], bd: [0.25, 0.14, -0.5] }); pl = mains(L0, RL0, EL, pl, { d: [-0.28, 2.95, 0.02] }, ritL); void 0;
  const fl = vue > 0.5 ? F("bas", "inquiet", "pince", [0, 0.6]) : ritL > 0.4 ? F("plisse", "inquiet", "force", [0.6, 0]) : F("normal", "inquiet", "ferme", [0.7, 0]);
  const cop = (h: Hab, id: string, p: V3, ry: number, g: number): ActeurM => { const r = ritC, q = saccade(u + g * 0.13, 7); let o = deb(p, ry, h.ech, T, g, { torse: 0.12 * r * q, tete: [...regarde(p, ry, h.ech, r > 0.2 ? [J0[0], 2.1, J0[2]] : [L0[0], 1.4, L0[2]]).slice(0, 2), 0.12 * r * Math.sin(u * 9 + g)] as [number, number, number], bg: mixM([0.05, 0.1, -0.2], [-0.7, -0.35, -1.7], r) }); o = mains(p, ry, h.ech, o, { d: [-0.1, 1.95, 0.72] }, r); return hab(id, h, p, ry, o, YEUX(r > 0.4 ? "joie" : "normal", "haut"), T, g); };
  return [jade(J0, RJ0, pj, fj, T, { elan: 0.35 * kp * Math.exp(-Math.max(0, u - e.pointe) / 0.4) }), lina(L0, RL0, pl, fl, T), cop(C1, "copine1", C10, -0.25, 0.3), cop(C2, "copine2", C20, -0.4, 0.75)];
}

// ------------------------------------------------------------------ La foule vue par Jade
const PLACES: Array<[number, number]> = [[-0.86, 0.9], [0.86, 0.75], [-1.62, -0.55], [0.0, -0.75], [1.62, -0.5], [-2.35, -2.1], [-0.8, -2.3], [0.85, -2.2], [2.4, -2.0]];
/** `tour` : instant où toutes les têtes se tournent d'un bloc ; `pres` : ils avancent et se penchent. */
function foule(T: number, cible: V3, tour: number, o: { dz?: number; pres?: number; n?: number; dx?: number } = {}): ActeurM[] {
  return PLACES.slice(0, o.n ?? 9).map(([x, z], i) => {
    const h = i === 0 ? C1 : i === 1 ? C2 : ELEVES[i - 2], p: V3 = [x + (o.dx ?? 0), 0, z + (o.dz ?? 0)], cap = [1.0, -0.9, 0.8, -1.1, -0.7, 1.2, -1.0, 0.9, -1.2][i], k = k01(T, tour, tour + 0.13), ry = cap * (1 - 0.72 * k), R = regarde(p, ry, h.ech, cible, 1, 1.4), a = [0.5, -0.6, 0.4, -0.2, 0.6, -0.5, 0.5, 0.2, -0.4][i], pe = o.pres ?? 0;
    const pose = deb(p, ry, h.ech, T, i, { torse: 0.03 + 0.3 * pe, tete: [mel(a, R[0], k), mel(0.05, R[1] - 0.24 * pe, k), mel(0, 0.13 * (i % 2 ? 1 : -1), pe)], bg: [-0.1 * k, 0.08, -0.15], bd: [-0.1 * k, 0.08, -0.15] });
    return hab(i < 2 ? `copine${i + 1}` : `eleve${i - 2}`, h, p, ry, pose, YEUX(k > 0.5 ? "grand" : "normal", "plat"), T, i * 0.13, { figurant: i !== 3 });
  });
}

// ------------------------------------------------------------------ Trajets
export const jJade = (d: Donnees): Trajet => trajet([[0.15, -6.6], [0.25, -3.0], [0.35, 0.3]], E(d).c("celuila") - 0.5, 1.8, { arrivee: E(d).c("moque") - 0.05, ryFin: -0.1 });
const jCop = (d: Donnees, s: -1 | 1): Trajet => trajet([[0.15 + s * 1.05, -7.9], [0.25 + s * 1.08, -4.2], [0.35 + s * 1.2, -1.0]], E(d).c("celuila") - 0.5, 1.8, { arrivee: E(d).c("moque"), ryFin: -s * 0.2 });
export const jEntre = (d: Donnees): Trajet => trajet([[-2.6, 3.4], [-1.4, 0.6], [-1.0, -0.5]], E(d).c("vestiaire") - 0.6, 2, { arrivee: Math.max(E(d).c("vestiaire") + 0.5, E(d).c("depasse") - 0.1), ryFin: 1.55 });
export const jPasse = (d: Donnees): Trajet => trajet([[-2.0, -0.55], [0.6, -0.6], [2.35, -0.72]], E(d).c("passe") - 0.35, 1.8, { arrivee: E(d).c("yeux") + 0.15, ryFin: 2.2 });
const jJournee = (d: Donnees): Trajet => trajet([[-2.6, -0.6], [2.4, -0.4]], E(d).c("journee") - 0.7, 1.9);

// ------------------------------------------------------------------ Les reflets (dessinés dans effets.ts)
/** Lina telle que Jade la voit : elle rit, les cheveux dans le soleil. Rendue dans la glace, tournée vers nous. */
export function linaOr(p: V3, ry: number, T: number, o: { main?: V3; doux?: number } = {}): ActeurM {
  const s = saccade(T, 3.2), dx = o.doux ?? 0; let pose = deb(p, ry, EL, T, 0.2, { torse: -0.06 - 0.05 * s, tete: [0.08 * Math.sin(T * 1.3), -0.14 - 0.06 * s, 0.13 + 0.05 * Math.sin(T * 1.7)], bg: [-0.5 - 0.1 * s, 0.35, -1.1], bd: [-0.4 - 0.08 * s, 0.35, -1.0] }, 1);
  pose = mains(p, ry, EL, pose, { g: [0.17, 1.42 + 0.04 * s, 0.42] }, 1 - dx); if (o.main) pose = saisir(p, ry, EL, pose, { d: o.main }, 1);
  return lina(p, ry, pose, F("joie", "haut", "rire", [0, 0], ["joues"]), T, { sien: "non", or: 1 });
}

const LV = (d: Donnees, T: number, s: number, a: number, b: number): 0 | 1 | 2 => dit(d, T, s, a, b);
export function acteurs(d: Donnees, T: number): ActeurM[] {
  if (T >= 200) return affiche(T);
  const e = E(d), pl: Plan = H.seg(d, T), c = e.c(pl), u = T - c;
  switch (pl) {
    // ---------------------------------------------------------------- 0 : le masque arrive
    case "pose": return [];
    case "dehors": { const p: V3 = [0.02, 0, -0.75], k = k01(u, 0.02, 0.32), w = 0.12 * Math.sin(T * 7); let q = deb(p, 0.06, EL, T, 0.2, { torse: -0.05 + 0.16 * k, tete: [0.25 * Math.sin(u * 4), 0.05, 0.1 * Math.sin(u * 5)], bg: [-0.9, 0.65 + w, -0.7], bd: [-0.9, 0.65 - w, -0.7] }); q = mains(p, 0.06, EL, q, { g: [0.52, 2.2, 0.5], d: [-0.52, 2.2, 0.5] }, 1 - 0.55 * k); return [lina(p, 0.06, q, YEUX("grand", "haut", [0.4 * Math.sin(u * 6), 0]), T, { sien: "hanche", autre: "visage" })]; }
    case "entend": return foule(T, [0, 2.0, 3.2], e.tourne0, { dz: -0.56, n: 5, dx: -0.1 });
    // ---------------------------------------------------------------- 1 : la règle
    case "regle": { const p: V3 = [0.36, 0, -2.5], ry = -0.18, k = k01(T, t(d, 1, 2) - 0.2, t(d, 1, 2) + 0.15); let q = deb(p, ry, EL, T, 0.2, { torse: 0.02, tete: [mel(-0.7, 0.12, k01(T, t(d, 1, 4) - 0.1, t(d, 1, 4) + 0.2)), -0.06, 0.08], bg: G.hanche() }); q = mains(p, ry, EL, q, { d: [-1.05, 1.95, 0.2] }, k); return [lina(p, ry, q, F("normal", "haut", "sourire", [-0.3, 0]), T), hab("petite", GENS[3], [1.2, 0, -5.4], 0.1, deb([1.2, 0, -5.4], 0.1, 0.62, T, 2, { bd: G.quoi() }), YEUX(), T, 0.4, { figurant: true })]; }
    case "chacun": { const k = k01(T, e.ajuste, e.ajuste + 0.18), pop = Math.exp(-Math.max(0, T - e.ajuste - 0.18) / 0.12) * k; return ([[0, -0.98, -1.9, 0.3], [1, 0.26, -3.05, -0.05], [2, 1.26, -1.95, -0.3], [3, 0.12, -0.7, 0.05]] as const).map(([i, x, z, ry]) => { const h = GENS[i], p: V3 = [x, 0, z]; let q = deb(p, ry, h.ech, T, i, { torse: -0.04 * pop, tete: [mel([0.5, -0.4, -0.5, 0.3][i], 0, k), mel(0.12, -0.04, k), 0.1 * (1 - k) * (i % 2 ? 1 : -1)], bg: G.quoi(), bd: G.quoi() }); q = mains(p, ry, h.ech, q, { g: [0.52, 2.18, 0.5], d: [-0.52, 2.18, 0.5] }, k01(T, c - 0.2, e.ajuste)); return hab(["papi", "dame", "boulanger", "petite"][i], h, p, ry, q, YEUX(k > 0.5 ? "joie" : "normal", "doux"), T, i * 0.2, { front: 0.55 * (1 - k) }); }); }
    case "autres": case "jamais": {
      const pa: V3 = [-0.8, 0, -2.0], pb: V3 = [0.96, 0, -2.05], ra = 0.75, rb = -0.75, k = k01(T, e.prend, e.prend + 0.3), n = pl === "jamais" ? k01(T, e.non - 0.05, e.non + 0.16) : 0;
      let qa = deb(pa, ra, GENS[0].ech, T, 0, { torse: 0.1 * k * (1 - n) - 0.12 * n, tete: [0.42 - 0.3 * n, 0.04, 0.12 * n * Math.sin(T * 14)], bg: [0.05, 0.1, -0.2] }); const mA = loc(pb, rb, [0.42 * 0.97, 2.12, 0.62]); qa = saisir(pa, ra, GENS[0].ech, qa, { d: loc(pa, ra, [-0.42, 1.3, 0.5]), g: mA }, k * (1 - n)); qa = mains(pa, ra, GENS[0].ech, qa, { g: [0.52, 2.25, 0.5], d: [-0.52, 2.25, 0.5] }, n);
      let qb = deb(pb, rb, GENS[1].ech, T, 1, { torse: -0.03 - 0.1 * n, tete: [-0.42 + 0.25 * n, 0.02 + 0.06 * k, -0.1 * k], bg: G.quoi(), bd: [0.25, 0.1, -0.25] }); qb = mains(pb, rb, GENS[1].ech, qb, { g: [0.52, 2.25, 0.5], d: [-0.52, 2.25, 0.5] }, n);
      const A = [hab("papi", GENS[0], pa, ra, qa, YEUX(n > 0.4 ? "grand" : "plisse", "haut", [0.5, 0]), T, 0.1, { etat: { touche: ["dame"] } }), hab("dame", GENS[1], pb, rb, qb, YEUX(n > 0.4 ? "grand" : "normal", "haut", [-0.5, 0]), T, 0.5, { etat: { touche: ["papi"] } })];
      if (pl === "jamais") { const p: V3 = [0.95, 0, 0.0], x = k01(T, c - 0.05, e.non), s = 0.05 * Math.sin(T * 9) * x; let q = deb(p, 0.02, EL, T, 0.2, { torse: 0.04, tete: [0.34 * Math.sin((T - e.non) * 9) * x * Math.exp(-Math.max(0, T - e.non) / 0.9), 0.0, 0], bg: G.hanche(), bd: G.tend() }); q = mains(p, 0.02, EL, q, { d: [-0.3 + 2 * s, 1.72, 1.02] }, x); A.push(lina(p, 0.02, q, F("normal", "plat", "pince"), T)); }
      return A;
    }
    // ---------------------------------------------------------------- 2 : la reine du collège
    case "celuila": case "reine": {
      const m = suit(jJade(d), T, EJ, undefined, { haut: { bd: G.hanche(), tete: [0.12 * Math.sin(T * 2.2), -0.12, 0.08 * Math.sin(T * 3.4)] } }); const R: ActeurM[] = [jade(m.p, m.ry, m.pose, YEUX("plisse", "haut"), T, { elan: 0.5 * Math.sin(T * 5.2) })];
      for (const [h, s, i] of [[C1, -1, 1], [C2, 1, 2]] as const) { const q = suit(jCop(d, s), T, h.ech, undefined, { g: i, haut: { tete: [-s * 0.35, 0, 0.06 * Math.sin(T * 5 + i)] } }); R.push(hab(`copine${i}`, h, q.p, q.ry, q.pose, YEUX("normal", "haut"), T, i * 0.3)); }
      const EC2: Array<[number, number, number, number, number]> = [[0, -0.72, -0.4, -1.42, -0.15], [1, 1.25, -0.2, 2.05, 0.0], [2, -1.6, -2.9, -2.3, -3.0], [3, 2.35, -3.0, 2.95, -3.2]];
      for (const [i, x0, z0, x1, z1] of EC2) { const h = ELEVES[i], j = trajet([[x0, z0], [x1, z1]], e.ecarte - (i > 1 ? 0.9 : 0.15), 1.7, { ryFin: x1 < 0 ? 1.2 : -1.2 }), q = suit(j, T, h.ech, undefined, { g: i }), R2 = regarde(q.p, q.ry, h.ech, [m.p[0], 2.1, m.p[2]], 1, 1.3); const pose = { ...q.pose, tete: [R2[0], 0.05, 0] as [number, number, number] }; R.push(hab(`eleve${i}`, h, q.p, q.ry, pose, YEUX("grand", "inquiet"), T, i * 0.2, { figurant: true })); }
      return R;
    }
    case "moque": {
      const p: V3 = [0.35, 0, 0.3], e0: V3 = [-1.18, 0, 0.75], e1: V3 = [2.08, 0, 0.85], a = k01(T, e.vise - 0.2, e.vise), b = k01(T, e.vise2 - 0.15, e.vise2 + 0.1), s = saccade(T), ry = mel(-0.5, 0.5, b); let q = deb(p, ry, EJ, T, 0.6, { torse: -0.05 - 0.05 * s, tete: [mel(-0.5, 0.5, b), -0.06 + 0.06 * s, 0.1], bg: G.hanche(), bd: G.hanche() }); q = saisir(p, ry, EJ, q, { d: [e0[0] + 0.72, 1.75, e0[2] - 0.05] }, a * (1 - b)); q = saisir(p, ry, EJ, q, { g: [e1[0] - 0.72, 1.75, e1[2] - 0.05] }, b);
      const vic = (i: number, v: V3, r: number, k: number): ActeurM => { const h = ELEVES[i]; let o = deb(v, r, h.ech, T, i, { torse: 0.2 * k, tete: [-0.3 * Math.sign(r) * k, 0.12 + 0.38 * k, 0], bg: [-0.6, 0.1, -1.6], bd: [-0.6, 0.1, -1.6] }); o = mains(v, r, h.ech, o, { g: [0.32, 1.55, 0.36], d: [-0.32, 1.55, 0.36] }, k); return hab(`eleve${i}`, h, v, r, o, YEUX("bas", "triste"), T, i * 0.2); };
      const cop = (h: Hab, id: string, v: V3, r: number, g: number): ActeurM => { const k = k01(T, e.vise + 0.45, e.vise + 0.65), z = saccade(T + g * 0.1, 7); let o = deb(v, r, h.ech, T, g, { torse: 0.12 * k * z, tete: [r > 0 ? 0.2 : -0.2, 0.05, 0.12 * k * Math.sin(T * 9 + g)] }); o = mains(v, r, h.ech, o, { d: [-0.1, 1.95, 0.72] }, k); return hab(id, h, v, r, o, YEUX(k > 0.4 ? "joie" : "normal", "haut"), T, g); };
      return [jade(p, ry, q, YEUX("joie", "haut"), T, { elan: 0.5 * (b - 0.5) }), vic(0, e0, 0.75, a), vic(1, e1, -0.75, b), cop(C1, "copine1", [-0.85, 0, -1.0], 0.15, 0.3), cop(C2, "copine2", [1.55, 0, -1.0], -0.2, 0.8)];
    }
    case "rire": { const p: V3 = [-0.66, 0, 1.0], j: V3 = [0.86, 0, -0.2], s = saccade(T, 6), kI = k01(T, e.imite, e.imite + 0.2); const ql = deb(p, 0.3, EL, T, 0.2, { torse: -0.14 + 0.1 * s, tete: [0, -0.2 + 0.12 * s, 0.14], bg: [-0.55, 0.4, -1.2], bd: [-0.55, 0.4, -1.2] }); let qj = deb(j, -0.45, EJ, T, 0.6, { torse: -0.2 + 0.16 * s, roulis: 0.08 * Math.sin(T * 11), tete: [-0.35, -0.3 + 0.2 * s, 0.24 * Math.sin(T * 11)], bg: [-1.5, 0.75, -1.5], bd: [-1.5, 0.75, -1.5] }); qj = mains(j, -0.45, EJ, qj, { g: [0.72, 2.25 + 0.12 * s, 0.3], d: [-0.72, 2.25 + 0.12 * s, 0.3] }, kI); return [lina(p, 0.3, ql, F("joie", "haut", "rire", [0, 0], ["joues"]), T), jade(j, -0.45, qj, YEUX("joie", "haut"), T, { elan: 0.8 * Math.sin(T * 11) }), hab("copine2", C2, [1.95, 0, -1.5], -0.5, deb([1.95, 0, -1.5], -0.5, C2.ech, T, 2, { tete: [-0.2, 0, 0.1 * s] }), YEUX("joie"), T, 0.4, { figurant: true })]; }
    case "sandwich": { const p: V3 = [BANC[0] - 0.52, 0, PLB[2]], j: V3 = [-2.72, 0, 2.42], g = k01(u, 0.05, 0.3); const x = mel(0, 1, k01(T, e.croque - 0.15, e.croque + 0.05)) * (1 - k01(T, e.croque + 0.25, e.croque + 0.45)); let q = assisSur(T, HBC, EL, 0.2); q = { ...q, torse: 0.04 + 0.1 * x, tete: [0.5 * k01(T, e.croque + 0.3, e.croque + 0.5), 0.1, 0] }; q = mains(p, 0, EL, q, { g: [0.14, mel(1.55, 1.95, x), 0.62], d: [-0.14, mel(1.55, 1.95, x), 0.62] }); let qj = deb(j, -1.0, EJ, T, 0.6, { torse: -0.14 * g, tete: [-0.25, -0.05, 0.16], bg: G.hanche() }); qj = mains(j, -1.0, EJ, qj, { d: [-0.06, 1.98, 0.8] }, g); return [lina(p, 0, q, x > 0.4 ? F("ferme", "doux", "rire") : F("normal", "inquiet", "pince", [0.8, 0]), T, { posture: "assis", plus: (L, sq) => sandwich(L, entreMains(sq, 0, 0, 0.95), 1, true) }), jade(j, -1.0, qj, YEUX("plisse", "colere", [-0.5, 0]), T)]; }
    case "chauss": { const p: V3 = [-0.1, 0, 0.6], k = k01(T, e.regarde - 0.05, e.regarde + 0.2), q = deb(p, 0.2, EL, T, 0.2, { torse: 0.14 * k, tete: [0, 0.06 + 0.2 * k, 0.05], bg: [-0.2, 0.35, -0.5], bd: [-0.2, 0.35, -0.5] }), l = 0.16 * fen(T, e.regarde + 0.2, e.regarde + 0.4, e.regarde + 0.7, e.regarde + 0.95); return [lina(p, 0.2, { ...q, jg: [q.jg[0] - 1.6 * l, q.jg[1], (q.jg[2] ?? 0) + 1.2 * l], pg: -0.3 * l }, F(k > 0.5 ? "bas" : "normal", "inquiet", "pince", [0, 0.6]), T)]; }
    case "droles": case "humains": return moquerie(d, T, 0);
    // ---------------------------------------------------------------- 3 : le masque dans le casier
    case "vestiaire": { const m = suit(jEntre(d), T, EL, undefined, { haut: { tete: [0.1, 0.05, 0] } }); return [lina(m.p, m.ry, m.pose, F("normal", "doux", "ferme", [0.3, 0]), T)]; }
    case "depasse": { const p: V3 = [-1.0, 0, -0.5], ry = 1.55, k = k01(T, e.voit - 0.1, e.voit + 0.12), w = k01(T, e.sort + 0.05, e.sort + 0.4), R = regarde(p, ry, EL, [-0.05, 2.0, -1.75], 1, 1.3); let q = deb(p, ry, EL, T, 0.2, { torse: -0.08 * k * (1 - w) + 0.18 * w, tete: [mel(-0.7, 0.45 * R[0], k), 0.02, 0.12 * w], bg: [-0.3, 0.2, -0.8], bd: [-0.3, 0.2, -0.8] }); q = mains(p, ry, EL, q, { g: [0.25, 1.75, 0.75] }, w * 0.8); return [lina(p, ry, q, F(k > 0.5 ? "grand" : "normal", "haut", w > 0.5 ? "sourire" : "o", [k > 0.5 ? 0.7 : 0, 0]), T)]; }
    case "minute": { const p: V3 = [-0.55, 0, -0.75], ry = 0.25, k = lisse(k01(T, c - 0.1, c + 0.35)), oeil = k01(T, t(d, 3, 14) - 0.05, t(d, 3, 14) + 0.15); let q = deb(p, ry, EL, T, 0.2, { torse: 0.06, tete: [mel(0.1, -0.55, oeil), mel(0.42, 0.05, oeil), 0.06], bg: G.lire(), bd: G.lire() }); q = mains(p, ry, EL, q, { g: [0.42, mel(1.35, 1.62, k), 0.66], d: [-0.42, mel(1.35, 1.62, k), 0.66] }); return [lina(p, ry, q, oeil > 0.5 ? F("normal", "haut", "pince", [-0.8, 0]) : F("bas", "haut", "sourire", [0, 0.5]), T, { sien: "hanche", autre: "mains", tourne: [0, -0.35 + 0.1 * Math.sin(T * 6)] })]; }
    case "lareine": { const p = QV, ry = 0.08, k = k01(T, e.met, e.met + 0.42), r = k01(T, e.reine, e.reine + 0.25); let q = deb(p, ry, EL, T, 0.2, { torse: -0.1 * r, roulis: 0.05 * Math.sin(T * 5) * r, tete: [0.3 * Math.sin((T - e.reine) * 3) * r, mel(0.1, -0.16, r), 0.08 * r], bg: G.lire(), bd: G.lire() }); q = mains(p, ry, EL, q, { g: [0.5, mel(1.65, 2.3, k), mel(0.7, 0.52, k)], d: [-0.5, mel(1.65, 2.3, k), mel(0.7, 0.52, k)] }, 1 - r); if (r > 0) q = { ...q, bg: mixM(q.bg, G.hanche(), r), bd: mixM(q.bd, [-2.2, 0.75, -0.5 + 0.25 * Math.sin(T * 9)], r) }; return [lina(p, ry, q, k > 0.8 ? YEUX("joie", "haut") : F("ferme", "haut", "sourire"), T, { sien: "hanche", autre: k < 1 ? "mains" : "visage", tourne: [0, 0], pose01: k01(k, 0.35, 1) })]; }
    // ---------------------------------------------------------------- 4 : le ventre
    case "ventre": { const p: V3 = [0.05, 0, -0.5], k = k01(T, e.plie, e.plie + 0.22), b = Math.exp(-(((T * 1.25) % 1) / 0.12)); let q = deb(p, 0.35, EL, T, 0.2, { torse: mel(-0.05, 0.92, k) + 0.05 * b * k, tete: [mel(0.2, -0.25, k), mel(-0.1, -0.42, k), 0.06 * k], bg: G.hanche(), bd: G.hanche() }); q = flechit(p, 0.35, EL, q, 0.24 * k); q = mains(p, 0.35, EL, q, { g: [0.12, mel(1.4, 0.98, k), mel(0.42, 0.62, k)], d: [-0.14, mel(1.3, 0.9, k), mel(0.42, 0.62, k)] }, k); return [lina(p, 0.35, q, YEUX("grand", "inquiet", [0, 0.4]), T, { sien: "hanche", autre: "visage" })]; }
    case "controle": { const p: V3 = [BANCV[0] + 0.06, 0, 0.35], ry = PI / 2, s = Math.sin(T * 26) * 0.05; let q = assisSur(T, HB, EL, 0.2); q = { ...q, torse: 0.42, tete: [-0.35 + 0.2 * Math.sin(T * 2), -0.12, 0.08], jg: [q.jg[0] + s, q.jg[1], q.jg[2]], jd: [q.jd[0] - s, q.jd[1], q.jd[2]] }; q = mains(p, ry, EL, q, { g: [0.13, 1.1, 0.5], d: [-0.13, 1.02, 0.52] }); return [lina(p, ry, q, YEUX("grand", "inquiet", [0, 0.2]), T, { sien: "hanche", autre: "visage", posture: "assis" })]; }
    case "arrete": { const p: V3 = [-1.3, 0, 0.1], k = k01(T, e.encore - 0.2, e.encore + 0.1), a = 0.5 * Math.sin(u * 3.4); let q = deb(p, 0.15 + 0.35 * a, EL, T, 0.2, { torse: 0.3 + 0.16 * k, tete: [0.6 * a, -0.05 - 0.15 * k, 0.06], bg: G.lire(), bd: G.lire() }); q = flechit(p, 0.15 + 0.35 * a, EL, q, 0.08 + 0.08 * k); q = mains(p, 0.15 + 0.35 * a, EL, q, { g: [0.13, 1.15, 0.5], d: [-0.13, 1.08, 0.52] }); return [lina(p, 0.15 + 0.35 * a, q, YEUX("grand", "triste", [0.6 * a, 0]), T, { sien: "hanche", autre: "visage" })]; }
    // ---------------------------------------------------------------- 5 : sa voix, dedans
    case "voix": case "dedans": case "nulle": case "vite": {
      const p: V3 = pl === "voix" || pl === "dedans" ? [-0.6, 0, -0.35] : [0.1, 0, -0.3], v = pl === "vite" ? 1 : 0, n = pl === "nulle" ? k01(T, e.tombe - 0.1, e.tombe + 0.25) : 0, a = Math.sin(u * (v ? 6.5 : 3.6)), ry = v ? 0.7 * Math.sin(u * 4.4) : 0.05, k = pl === "voix" ? k01(T, e.ecoute, e.ecoute + 0.3) : 1;
      let q = deb(p, ry, EL, T, 0.2, { torse: mel(0.18, 0.02, k) + 0.24 * n - 0.1 * v, tete: [0.36 * a * (1 - n) * (pl === "dedans" ? 0.1 : 1), 0.04 + 0.22 * n - 0.16 * v, 0.1 * a], bg: G.tete(), bd: G.tete() }); q = flechit(p, ry, EL, q, 0.1 * n); q = mains(p, ry, EL, q, { g: [0.6, 2.42, 0.16], d: [-0.6, 2.42, 0.16] }, k); return [lina(p, ry, q, YEUX("grand", n > 0.5 ? "triste" : "haut", [0.6 * a, n * 0.4]), T, { sien: "hanche", autre: "visage" })];
    }
    case "ilsvont": return foule(T, [0.1, 2.0, 4.4], e.bloc);
    case "blague": return foule(T, [0.1, 2.0, 4.4], c - 3, { dz: mel(0.25, 0.55, lisse(k01(T, e.penche, e.penche + 0.5))), pres: lisse(k01(T, e.penche, e.penche + 0.45)), n: 7 });
    // ---------------------------------------------------------------- 6 : c'était de la peur
    case "peur1": return moquerie(d, T, 0.001);
    case "peur2": return moquerie(d, T, 1);
    case "journee": { const m = suit(jJournee(d), T, EJ, undefined, { haut: { torse: 0.06, tete: [0.45 * Math.sin(T * 5), 0.06, 0] } }), R: ActeurM[] = [jade(m.p, m.ry, m.pose, YEUX("grand", "inquiet", [0.5 * Math.sin(T * 5), 0]), T, { elan: 0.3 * Math.sin(T * 4) })]; ([[0, -1.9, -2.3], [2, -0.4, -2.6], [4, 1.1, -2.4], [6, 2.5, -2.7]] as const).forEach(([i, x, z]) => { const h = ELEVES[i], p: V3 = [x, 0, z], ry = 0.1; R.push(hab(`eleve${i}`, h, p, ry, deb(p, ry, h.ech, T, i, { tete: regarde(p, ry, h.ech, [m.p[0], 2.0, m.p[2]], 1, 1.3), bd: G.croise(), bg: G.croise() }), YEUX("normal", "plat"), T, i * 0.2, { figurant: true })); }); return R; }
    case "jours": { const p: V3 = [BANC[0], 0, BANC[2] + 0.05], s = 0.03 * Math.sin(T * 43); let q = assisSur(T, HBC, EJ, 0.6); q = { ...q, torse: 0.24, tete: [0.16 * Math.sin(T * 1.2), 0.3, 0.05] }; q = mains(p, 0, EJ, q, { g: [0.09 + s, 0.98, 0.78], d: [-0.09 + s, 0.94 - s, 0.8] }); return [jade(p, 0, q, YEUX("bas", "triste", [0, 0.5]), T, { posture: "assis" })]; }
    // ---------------------------------------------------------------- 7 : le miroir
    case "passe": { const m = suit(jPasse(d), T, EL, undefined, { haut: { torse: 0.12, tete: [k01(T, t(d, 7, 4), t(d, 7, 5)) * -0.1, 0.12 - 0.1 * k01(T, t(d, 7, 4), t(d, 7, 5)), 0], bg: [-0.6, 0.0, -1.4], bd: [-0.4, 0.0, -1.0] } }); return [lina(m.p, m.ry, m.pose, YEUX("grand", "inquiet", [0.4, 0]), T, { sien: "hanche", autre: "visage" })]; }
    case "yeux": case "vois": return [];
    case "elle": case "aimerais": return [face2glace(T)];
    case "copine": return [touche(d, T)];
    // ---------------------------------------------------------------- 8 : sans masque
    case "enleve": { const p = LMIR, ry = PI - 0.1, k = lisse(k01(T, e.baisse, e.baisse + 0.5)); let q = deb(p, ry, EL, T, 0.2, { torse: 0.04 * k, tete: [0, 0.1 * k, 0.03], bg: G.lire(), bd: G.lire() }); q = mains(p, ry, EL, q, { g: [0.48, mel(2.28, 1.5, k), mel(0.55, 0.64, k)], d: [-0.48, mel(2.28, 1.5, k), mel(0.55, 0.64, k)] }); return [lina(p, ry, q, F("grand", "inquiet", "o", [0, 0], [], 1), T, { sien: "hanche", autre: "mains", tourne: [0, -0.2 * k], pose01: 1 - k01(k, 0.02, 0.5) })]; }
    case "derriere": return []; // vu dans la glace, à la place des yeux de Lina (effets.ts)
    case "sans": { const k = k01(T, e.c("sans") - 0.35, e.c("sans") + 0.25), ry = mel(-2.6, -1.25, lisse(k)); let q = deb(LS, ry, EL, T, 0.2, { torse: 0.02, tete: [-0.12, 0.04, 0.05], bg: G.lire(), bd: G.lire() }); q = mains(LS, ry, EL, q, { g: [0.44, 1.3, 0.62], d: [-0.44, 1.3, 0.62] }); return [lina(LS, ry, q, F("normal", "triste", "ferme", [-0.3, 0]), T, { sien: "hanche", autre: "mains", tourne: [0.35, -0.35] }), jadeNue(JS, 1.05, T, 0.16)]; }
    // ---------------------------------------------------------------- 9 : la moitié
    case "repeter": {
      const p: V3 = [BANC[0], HBC, BANC[2] + 0.02], k = k01(T, e.crie - 0.25, e.crie), s = saccade(T, 5); let q = deb(p, 0.35, EL, T, 0.2, { torse: mel(0.05, -0.12, k) - 0.03 * s, tete: [0.3 * Math.sin(u * 2.4), -0.12 * k, 0], bg: G.bouche(), bd: G.bouche() }); q = mains(p, 0.35, EL, q, { g: [0.34, 2.05, 0.68], d: [-0.34, 2.05, 0.68] }, k);
      const R: ActeurM[] = [lina(p, 0.35, q, F("normal", "colere", "rire"), T, { sien: "hanche", ouv: k > 0.5 ? (Math.floor(T * 8) % 2 ? 2 : 1) : 0 })]; ([[1, -5.65, 2.45, 1.2], [3, -4.95, 4.35, 0.75], [2, -1.75, 2.75, -1.2], [5, -2.25, 4.0, -0.75], [6, -0.95, 1.2, -1.4]] as const).forEach(([i, x, z, r]) => { const h = ELEVES[i], v: V3 = [x, 0, z], ry = r + (z > 3.5 ? 2 * (PI / 2 - Math.abs(r)) * Math.sign(r) : 0); R.push(hab(`eleve${i}`, h, v, ry, deb(v, ry, h.ech, T, i, { tete: regarde(v, ry, h.ech, [p[0], 2.6, p[2]], 1, 1.2), bg: mixM([0, 0.1, -0.2], [-2.5, 0.3, -0.4 + 0.2 * Math.sin(T * 9 + i)], k * (i % 2)), bd: G.quoi() }), YEUX("grand", "haut"), T, i * 0.2, { figurant: true })); }); return R;
    }
    case "dit": case "moitie": {
      const r = pl === "dit" ? lisse(k01(T, e.rend, e.rend + 0.35)) : 1, m = pl === "moitie", te = m ? lisse(k01(T, e.tend, e.tend + 0.3)) : 0, pr = m ? lisse(k01(T, e.sprend, e.sprend + 0.4)) : 0, op = m ? lisse(k01(T, e.coupe, e.coupe + 0.25)) : 0, rl = -1.2, rj = 1.15;
      let ql = deb(LS, rl, EL, T, 0.2, { torse: 0.06 + 0.1 * r * (m ? 0.4 : 1), tete: [0.1, 0.02 + (m ? 0.12 * (1 - te) : 0), 0.1], bg: G.lire(), bd: G.lire() }), qj = deb(JS, rj, EJ, T, 0.6, { torse: 0.03, tete: [-0.12, 0.14, -0.06], bg: [-0.1, 0.05, -0.2], bd: [-0.1, 0.05, -0.2] });
      if (!m) { ql = mains(LS, rl, EL, ql, { g: [0.44, mel(1.3, 1.62, r), mel(0.62, 0.98, r)], d: [-0.44, mel(1.3, 1.62, r), mel(0.62, 0.98, r)] }); qj = mains(JS, rj, EJ, qj, { g: [0.3, 1.45, 0.7], d: [-0.3, 1.45, 0.7] }, 0.7 * k01(T, e.rend + 0.3, e.rend + 0.6)); }
      else { ql = mains(LS, rl, EL, ql, { g: [mel(0.1, 0.42, op), 1.42, 0.66], d: [mel(-0.1, -0.2, op), mel(1.42, 1.54, te), mel(0.66, 1.05, te)] }); qj = { ...qj, tete: [-0.12, mel(0.34, 0.12, te), -0.06] }; qj = saisir(JS, rj, EJ, qj, { d: demi(d, T) }, pr); }
      const fl = m ? F("normal", "doux", "doux", [-0.2, 0]) : F("normal", "doux", "doux", [-0.2, 0.2]), oL = LV(d, T, 9, 12, 19);
      return [lina(LS, rl, ql, fl, T, { sien: "hanche", ouv: oL, autre: m ? undefined : "mains", tourne: [mel(0.35, PI * 0.12, r), -0.2], plus: (L, sq) => { if (m) { sandwich(L, tr(mainDe(sq, "g"), [0, -0.06, 0.12], undefined), 1.0); if (pr < 0.9) sandwich(L, tr(mainDe(sq, "d"), [0, -0.06, 0.12], undefined), 1.0); } } }),
        jade(JS, rj, qj, F("normal", "triste", te > 0.6 ? "o" : "ferme", [0.3, m && te > 0.4 ? 0.3 : 0], ["joues"], 1), T, { m: false, nu: m ? "main" : "rien", plus: (L, sq) => { rougis(L, sq); if (pr >= 0.9) sandwich(L, tr(mainDe(sq, "d"), [0, -0.06, 0.12]), 1.0); } })];
    }
    // ---------------------------------------------------------------- 10 : thon-banane
    case "quoi": case "thon": case "bizarre": case "ri": return surLeBanc(d, T, pl);
    // ---------------------------------------------------------------- 11 : la ville, demain, et toi ?
    case "abonne": case "demain": {
      const p: V3 = [0.35, 0, -2.4], ab = pl === "abonne", k = ab ? k01(T, t(d, 11, 2) - 0.25, t(d, 11, 2) + 0.1) : 0, dm = ab ? 0 : k01(T, e.pan - 0.1, e.pan + 0.25), b = ab ? bond(T, t(d, 11, 5) - 0.1, 0.32) : { y: 0, plie: 0, enLair: false, t1: 0 }, ry = ab ? 0.02 : -0.12;
      let q: Pose = { ...debout(T, 0.2), torse: -0.04 * k, tete: [mel(0, -0.6, dm), -0.06, 0.08 * Math.sin(T * 4) * k], bg: mixM([-0.1, 0.1, -0.3], [-2.2, 0.72, -0.25 + 0.2 * Math.sin(T * 10)], k), bd: mixM([-0.1, 0.1, -0.3], [-1.35, 1.1, -0.2], k) }; if (dm) q = { ...q, bg: G.hanche(), bd: mixM([-0.1, 0.1, -0.3], [-1.45, 0.75, -0.2], dm) }; const P: V3 = [p[0], b.y, p[2]]; if (!b.enLair) q = flechit(p, ry, EL, plante(p, ry, EL, q), b.plie * 0.3);
      const R: ActeurM[] = [lina(P, ry, q, ab ? F(LV(d, T, 11, 0, 5) ? "normal" : "joie", "haut", "rire", [0, 0], ["joues"]) : F("normal", "haut", "sourire", [mel(0, -0.6, dm), 0]), T, { ouv: LV(d, T, 11, 0, 8), etat: b.enLair ? { enLair: true } : undefined })];
      const pj: V3 = [1.78, 0, -3.2], sj = Math.sin(T * 10); if (ab) R.push(jade(pj, -0.2, deb(pj, -0.2, EJ, T, 0.6, { tete: [-0.15, -0.02, -0.1], bd: mixM([0, 0.1, -0.2], [-2.5, 0.4, -0.35 + 0.25 * sj], k), bg: G.hanche() }), F("joie", "doux", "sourire", [0, 0], ["joues"]), T, { m: false, plus: (L, sq) => masque(L, surFront(sq), M_JADE, { creux: true }) }));
      if (ab) ([[0, -2.9, -5.6, 0.35], [1, -1.2, -7.2, 0.2], [2, 0.75, -6.4, -0.05], [3, 2.5, -5.4, -0.35]] as const).forEach(([i, x, z, r]) => { const h = GENS[i], v: V3 = [x, 0, z]; R.push(hab(["papi", "dame", "boulanger", "petite"][i], h, v, r, deb(v, r, h.ech, T, i, { bd: mixM([0, 0.1, -0.2], [-2.6, 0.4, -0.35 + 0.3 * Math.sin(T * 9 + i * 2)], k) }), F("joie", "haut", "rire"), T, i * 0.2, { figurant: true, front: k01(T, t(d, 11, 2) + 0.1 * i, t(d, 11, 2) + 0.3 + 0.1 * i) })); });
      return R;
    }
    default: { const p: V3 = [-0.86, 0, 0.35], k = lisse(k01(T, e.allume - 0.15, e.allume + 0.25)), w = lisse(k01(T, e.penchent + 0.35, e.penchent + 0.7)); let q = deb(p, 0.2, EL, T, 0.2, { torse: 0.02, tete: [mel(0, 0.75, k) * (1 - w) + 0.02, mel(0, -0.22, k) * (1 - w), 0.09], bd: [-0.05, 0.12, -0.25], bg: [-0.05, 0.12, -0.25] }); q = mains(p, 0.2, EL, q, { g: [0.75, 2.05, 0.35] }, k * (1 - 0.5 * w)); return [lina(p, 0.2, q, F("normal", "haut", "doux", [mel(0, 0.6, k) * (1 - w), 0]), T, { ouv: LV(d, T, 11, 9, 17) })]; }
  }
}

/** « Elle était derrière moi » : ce que la glace montre à Lina, le masque baissé dans ses mains ; Jade, visage nu, arrive derrière elle (poses du monde réel, retournées dans effets.ts). */
export function derriere(d: Donnees, T: number, moi: V3): ActeurM[] {
  const e = E(d), ry = PI, k = k01(T, e.apparait + 0.15, e.apparait + 0.45), z = lisse(k01(T, e.apparait - 0.1, e.apparait + 0.45)); let q = deb(moi, ry, EL, T, 0.2, { torse: 0.04, tete: [0.14 * k, 0.12 - 0.12 * k, 0.03], bg: G.lire(), bd: G.lire() }); q = mains(moi, ry, EL, q, { g: [0.44, 1.32, 0.62], d: [-0.44, 1.32, 0.62] });
  const R = [lina(moi, ry, q, F("grand", "haut", k > 0.4 ? "o" : "doux", [0.5 * k, 0], [], 1), T, { sien: "hanche", autre: "mains", tourne: [0, -0.3] })]; if (z > 0) R.push(jadeNue([JMIR[0] - 1.5 * (1 - z), 0, JMIR[2]], PI - 0.12, T, 0.1)); return R;
}

// ------------------------------------------------------------------ Poses partagées
/** Place de Lina sur le banc (la même dans les scènes 2 et 10) et celle de Jade. */
export const PLB: V3 = [BANC[0] - 0.74, 0, BANC[2] + 0.05], PJB: V3 = [BANC[0] + 0.74, 0, BANC[2] + 0.05];
/** Jade visage nu, yeux rouges, bras serrés contre elle. */
function jadeNue(p: V3, ry: number, T: number, baisse: number): ActeurM { let q = deb(p, ry, EJ, T, 0.6, { torse: 0.06, tete: [-0.04, baisse, 0.05], bg: G.croise(), bd: G.croise() }, 1); q = mains(p, ry, EJ, q, { g: [-0.2, 1.38, 0.5], d: [0.2, 1.24, 0.46] }); return jade(p, ry, q, F("normal", "triste", "ferme", [0, 0], ["joues"], 1), T, { m: false, plus: rougis }); }
export function rougis(L: ListeO, sq: Sq): void { pq(L, [0, 0.4, 0.4135], [0.79, 0.79], texRougeYeux(), { M: sq.tete, alpha: true, rug: 0.7 }); }
/** Lina devant la glace, masquée ; elle penche la tête. */
export const face2glace = (T: number): ActeurM => { const p = LMIR, ry = PI - 0.05; return lina(p, ry, deb(p, ry, EL, T, 0.2, { torse: 0.03, tete: [0.05 * Math.sin(T), 0.0, 0.12], bg: [-0.15, 0.1, -0.35], bd: [-0.15, 0.1, -0.35] }, 1), YEUX("grand", "haut"), T, { sien: "hanche", autre: "visage" }); };
/** Le point de la glace qu'elle touche. */
export const POINT: V3 = [LTOUCHE[0] - 0.42, 1.62, ZM + 0.09];
export const touche = (d: Donnees, T: number): ActeurM => { const e = E(d), p = LTOUCHE, ry = PI + 0.1, k = lisse(k01(T, e.touche - 0.2, e.touche + 0.3)); let q = deb(p, ry, EL, T, 0.2, { torse: 0.06, tete: [0.05, 0.02, 0.1], bg: [-0.1, 0.1, -0.3], bd: [-0.1, 0.1, -0.3] }, 1); q = saisir(p, ry, EL, q, { g: POINT }, k); return lina(p, ry, q, YEUX("grand", "doux"), T, { sien: "hanche", autre: "visage" }); };
/** Où Jade prend sa moitié : au bout du bras tendu de Lina. */
const demi = (d: Donnees, T: number): V3 => { void d; void T; return loc(LS, -1.2, [-0.22 * EL, 1.5 * EL, 1.28 * EL]); };

/** Les deux, sur le banc, tournées l'une vers l'autre : la question, la grimace, puis le vrai rire. */
function surLeBanc(d: Donnees, T: number, pl: Plan): ActeurM[] {
  const e = E(d), rl = 0.8, rj = -0.8, mo = lisse(k01(T, e.mord, e.mord + 0.2)) * (1 - k01(T, e.mord + 0.45, e.mord + 0.65)), th = k01(T, t(d, 10, 5) - 0.1, t(d, 10, 5) + 0.15), gr = pl === "bizarre" ? 1 : pl === "ri" ? 1 - k01(T, e.ri - 0.45, e.ri - 0.15) : pl === "thon" ? k01(T, t(d, 10, 5) + 0.35, t(d, 10, 5) + 0.55) : 0, r = pl === "ri" ? k01(T, e.ri - 0.12, e.ri + 0.12) : 0, s = saccade(T, 5.2);
  let ql = assisSur(T, HBC, EL, 0.2), qj = assisSur(T, HBC, EJ, 0.6); const RL = regarde(PLB, rl, EL, [PJB[0], 2.0, PJB[2] + 0.35], 1, 1.2), RJ = regarde(PJB, rj, EJ, [PLB[0], 2.0, PLB[2] + 0.35], 1, 1.2);
  ql = { ...ql, torse: 0.06 - 0.1 * r * s, tete: [RL[0] * (1 - 0.35 * r), 0.0 - 0.1 * r * s, 0.08 + 0.1 * r] }; ql = mains(PLB, rl, EL, ql, { d: [mel(-0.14, 0.05, th), 1.42 + 0.1 * th, 0.66], g: [0.24, 1.3, 0.6] });
  // le vrai rire : pliée en avant, une main sur le ventre, les pieds qui battent, rien à voir avec l'autre
  const f = 0.5 + 0.5 * Math.sin((T - e.ri) * 5.2 - 1.2); qj = { ...qj, torse: 0.05 - 0.16 * gr + r * (0.5 * f - 0.12), tete: [RJ[0] * (1 - 0.45 * r), 0.02 - 0.08 * gr + r * (-0.32 + 0.3 * f), -0.06 - 0.14 * gr + 0.12 * r * Math.sin(T * 7)] }; if (r > 0) { const b = 0.34 * r * Math.max(0, Math.sin(T * 13)), b2 = 0.34 * r * Math.max(0, -Math.sin(T * 13)); qj = { ...qj, jg: [qj.jg[0] - 0.12 * r, qj.jg[1], (qj.jg[2] ?? 0) - 0.55 * b], jd: [qj.jd[0] - 0.12 * r, qj.jd[1], (qj.jd[2] ?? 0) - 0.55 * b2], pg: undefined, pd: undefined }; }
  qj = mains(PJB, rj, EJ, qj, { d: [mel(-0.16, -0.3, gr), mel(mel(1.42, 1.92, mo), 1.35, gr), mel(0.7, 0.92, gr)], g: [mel(0.22, 0.1, r), mel(1.3, 1.12, r), mel(0.6, 0.44, r)] });
  const fj = r > 0.3 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : gr > 0.4 ? F("plisse", "colere", "langue", [0.2, 0.4], ["joues"]) : F("normal", "haut", "ferme", [-0.3, 0.2], ["joues"]), fl = r > 0.4 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : gr > 0.4 ? F("normal", "haut", "sourire", [0.4, 0], ["joues"]) : F("normal", "haut", "doux", [0.4, 0]);
  return [lina(PLB, rl, ql, fl, T, { sien: "non", posture: "assis", ouv: LV(d, T, 10, 5, 5), plus: (L, sq) => sandwich(L, tr(mainDe(sq, "d"), [0, -0.05, 0.12]), 1.0) }), jade(PJB, rj, qj, fj, T, { m: false, posture: "assis", ouv: r > 0.3 ? 0 : (LV(d, T, 10, 0, 4) || LV(d, T, 10, 6, 8)) as 0 | 1 | 2, elan: 0.4 * r * Math.sin(T * 7), plus: (L, sq) => { if (r < 0.5) rougis(L, sq); sandwich(L, tr(mainDe(sq, "d"), [0, -0.05, 0.12]), 1.0); } })];
}

// ------------------------------------------------------------------ Miniatures (T ≥ 200)
/** 200 : Lina de face, le masque de Jade à demi posé (un œil à elle, un œil peint). 210 : devant la glace, de dos, le masque sur le visage. */
function affiche(T: number): ActeurM[] {
  if (T >= 210) return [face2glace(T)];
  const p: V3 = [-0.4, 0, -0.4], ry = 0.0; let q = deb(p, ry, EL, T, 0.2, { torse: 0.04, tete: [0.06, 0.02, 0.1], bg: G.tete(), bd: G.lire() }); q = mains(p, ry, EL, q, { d: [-0.72, 2.0, 0.62], g: [0.62, 1.55, 0.5] });
  return [lina(p, ry, q, F("grand", "haut", "o", [0.2, 0], ["joues"]), T, { sien: "non", plus: (L, sq) => masque(L, tr(sq.tete, [-0.3, 0.38, 0.56], [0, -0.28, 0.12]), M_JADE) })];
}
export { XM, alea };
