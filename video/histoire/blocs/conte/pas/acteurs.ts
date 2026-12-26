/** « Les pas de mon frère » — qui est là, à chaque plan. PUR. Ruben et Lison marchent dans LA liste d'empreintes (histoire.ts) ; chaque pied se pose dans la sienne. */
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { b0, cartable, godillots, piedsNus, sacVoyage, sacoche, type Sq } from "./objets";
import type { ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { G, debout, mixM } from "../fleurs/poses";
import { assisSur, bond, brasVers, mixP, plante, regarde, saisir, squelette, suit, trajet } from "../physique/mouvement";
import type { Prise } from "../physique/corps";
import { COTE, E, E12, E7, ENJAMBEES, ER, FIN_L, FIN_R, GRANDS, MINI, NF, PETITS, PI, PORTE_Z, REPART_L, REPART_R, STOP11, STOP_Z, Z0, borne, dit, fen, k01, ligne, lisse, mel, planDe, pt, tr, type Donnees, type Empreinte, type Pose, type V3 } from "./histoire";
import { auPas, corps, ici, quatrePattes, surPieds } from "./marche";
import { DAME, SAUTS } from "./sable";
import { tex47 } from "./toile";

// ------------------------------------------------------------------ Styles
const PEAU_L = "#F4C8A4", PEAU_R = "#E4B08A";
const ROUX = "#C8532A", CIRE = "#F7C51E";
export const LISON: Style = { peau: PEAU_L, poil: ROUX, coupe: "carre", iris: "#3E8A5E", tenue: "manteau", haut: CIRE, c2: "#E8AE14", bas: "#3A5E96", pied: "#2E8A5A", semelle: "#F2EEE6", mhaut: "lisse" };
const NUS: Style = { ...LISON, court: true, bas: PEAU_L, mbas: "peau", pied: PEAU_L, semelle: PEAU_L };
export const RUBEN: Style = { peau: PEAU_R, poil: "#5A3A24", coupe: "court", iris: "#5A7A9A", tenue: "manteau", haut: "#2F5FA8", c2: "#24406E", c3: "#8C9098", bas: "#3E4250", pied: "#6A452C", semelle: "#D8A24A", acc: ["bonnet"], mhaut: "tissu" };
const FACTEUR: Style = { peau: "#E8B48C", poil: "#6A4A30", coupe: "court", iris: "#4A3A2A", tenue: "chemise", haut: "#7FB4DC", c2: "#F4F0E6", c3: "#24406E", bas: "#24406E", pied: "#2A2A32", acc: ["casquette"] };
const MONSIEUR: Style = { peau: "#F0BE98", poil: "#7A7068", coupe: "couronne", iris: "#3A5A7A", tenue: "costume", haut: "#6E5A8A", c3: "#E2A02E", bas: "#4E4266", pied: "#5A3420", acc: ["noeud"], carrure: 1.08 };
const DAMEE: Style = { peau: "#C88E62", poil: "#2A1E1A", coupe: "chignon", iris: "#3A2A1E", tenue: "robe", haut: "#C8485E", c2: "#F6E8D8", c3: "#F2C14A", bas: "#C8485E", pied: "#7A2E3A" };
const PASSANTS: Record<string, { s: Style; e: number }> = {
  presse: { e: 1.02, s: { peau: "#EAB88E", poil: "#3A2A20", coupe: "degrade", tenue: "chemise", haut: "#F2F2EE", c2: "#C8485E", c3: "#C8485E", bas: "#3E5A7E", pied: "#3A2A20", acc: ["cravate"] } },
  mamie: { e: 0.86, s: { peau: "#F2CCAE", poil: "#E4E0DC", coupe: "chignon", tenue: "robe", haut: "#5E8E8A", c2: "#F6E8D8", c3: "#E8A8B0", bas: "#5E8E8A", pied: "#6A4A5A", acc: ["lunettes"] } },
  gamin: { e: 0.66, s: { peau: "#8E5A3A", poil: "#1E1614", coupe: "afro", tenue: "tshirt", haut: "#F0803A", c2: "#FFF4E0", bas: "#2F6A8A", pied: "#F2F2EE", court: true } },
  papa: { e: 1.05, s: { peau: "#D8A078", poil: "#2A1E1A", coupe: "boucles", tenue: "salopette", haut: "#F0E0C0", c2: "#F0E0C0", bas: "#4E7A5A", pied: "#6A452C" } },
};
const T_L: NonNullable<Face["traits"]> = ["taches", "joues"], T_R: NonNullable<Face["traits"]> = ["cernes"];
const fl = (y: Face["yeux"], s: Face["sourcils"], b: Face["bouche"], r: [number, number] = [0, 0], l: 0 | 1 | 2 = 0): Face => F(y, s, b, r, T_L, l);
const fr = (y: Face["yeux"], s: Face["sourcils"], b: Face["bouche"], r: [number, number] = [0, 0], o: NonNullable<Face["traits"]> = []): Face => F(y, s, b, r, [...T_R, ...o]);

// ------------------------------------------------------------------ Les deux héros
type Opt = Partial<ActeurM> & { rx?: number };
type OptR = Opt & { n47?: boolean; poches?: [boolean, boolean]; sac?: boolean };
export function ruben(p: V3, ry: number, pose: Pose, face: Face, o: OptR = {}): ActeurM {
  const { n47, poches: q, sac, plus, ...r } = o;
  return acteur("ruben", p, ry, ER, pose, RUBEN, face, { ...r, plus: (L, sq, T) => { godillots(L, sq as Sq, n47 ? tex47() : undefined); if (q) for (const [on, s] of [[q[0], 1], [q[1], -1]] as Array<[boolean, number]>) if (on) { b0(L, [s * 0.49, 0.12, 0.09], [0.3, 0.4, 0.44], "#2F5FA8", "tissu", undefined, sq.torse); b0(L, [s * 0.5, 0.325, 0.1], [0.34, 0.07, 0.48], "#24406E", "tissu", undefined, sq.torse); } if (sac) sacVoyage(L, tr(null, pt(sq.coudeG, [0, -0.5, 0]), [0, ry, 0], ER)); plus?.(L, sq, T); } });
}
type OptL = Opt & { nus?: boolean; sac?: number };
function lisonA(id: string, ech: number, p: V3, ry: number, pose: Pose, face: Face, o: OptL = {}): ActeurM {
  const { nus, sac = ech < 0.7 ? 1.12 : 1.04, plus, ...r } = o;
  return acteur(id, p, ry, ech, pose, nus ? NUS : LISON, face, { ...r, plus: (L, sq, T) => { if (nus) piedsNus(L, sq as Sq, PEAU_L); else for (const g of [sq.genouG, sq.genouD]) { b0(L, [0, -0.17, 0], [0.43, 0.36, 0.44], "#2E8A5A", "lisse", undefined, g); b0(L, [0, 0.01, 0], [0.455, 0.06, 0.465], "#F2D24A", "lisse", undefined, g); } if (sac > 0) cartable(L, sq as Sq, sac); plus?.(L, sq, T); } });
}
export const lison = (p: V3, ry: number, pose: Pose, face: Face, o: OptL = {}): ActeurM => lisonA("lison", E12, p, ry, pose, face, o);
export const petite = (p: V3, ry: number, pose: Pose, face: Face, o: OptL = {}): ActeurM => lisonA("petite", E7, p, ry, pose, face, o);
/** Mains dans les poches. */
export function enPoche(p: V3, ry: number, ech: number, pose: Pose, g = 1, d = 1): Pose { const sq = squelette(p, ry, pose, ech), q = { ...pose }; if (g > 0) q.bg = mixM(pose.bg, brasVers(sq, "g", pt(sq.torse, [0.5, 0.13, 0.1])).m, lisse(g)); if (d > 0) q.bd = mixM(pose.bd, brasVers(sq, "d", pt(sq.torse, [-0.5, 0.13, 0.1])).m, lisse(d)); return q; }
/** Point près du visage (repère de la tête), en monde. */
const visage = (p: V3, ry: number, ech: number, pose: Pose, v: V3): V3 => pt(squelette(p, ry, pose, ech).tete, v);
const immobile = (T: number, g = 0): Pose => ({ ...debout(T, g), y: -0.02 });
/** Suite de déplacements d'un pied : [début, fin, arrivée, hauteur]. */
export function chemin(T: number, p0: V3, K: Array<[number, number, V3, number]>): V3 { let p = p0; for (const [a, b, q, h] of K) { if (T <= a) return p; const u = borne((T - a) / Math.max(0.01, b - a)), k = lisse(u); if (u < 1) return [mel(p[0], q[0], k), mel(p[1], q[1], k) + Math.sin(PI * u) * h, mel(p[2], q[2], k)]; p = q; } return p; }

// ------------------------------------------------------------------ Lison devant le premier pas (toutes les scènes d'aujourd'hui)
/** Les bottes vertes, posées bien droites. */
export const BOTTE: [V3, V3] = [[-0.76, 0, 2.3], [-0.42, 0, 2.3]];
const PIED_G: V3 = [0.0, 0, 2.42], PIED_D: V3 = [0.38, -0.085, 1.66], CORPS: V3 = [0.2, 0, 2.06];
/** Le pied droit dans l'empreinte : corps, pieds. `h` = hauteur du pied droit au-dessus de l'empreinte. */
function dansLePas(T: number, haut: Partial<Pose> = {}, y = 0): { p: V3; pose: Pose } { const p = CORPS; return { p, pose: surPieds(p, PI, E12, { ...immobile(T), ...haut, y: -0.075 + y }, PIED_G, PIED_D) }; }
export const TETE_L: V3 = [CORPS[0], 1.72, CORPS[2]];

function avantLePas(d: Donnees, T: number): ActeurM {
  const e = E(d), pl = planDe(d, T), a = e.leve6;
  // accroupie derrière ses bottes, puis elle se lève, avance, lève le pied droit, le pose dans l'empreinte
  const G = chemin(T, [-0.6, 0, 2.86], [[a + 0.34, a + 0.62, PIED_G, 0.12]]), D = chemin(T, [-0.18, 0, 2.86], [[a + 0.08, a + 0.36, [0.36, 0, 2.6], 0.12], [a + 0.66, a + 0.98, [0.38, 0.3, 1.66], 0.1], [e.contact - 0.36, e.contact, PIED_D, 0]]);
  const k = lisse((T - a - 0.02) / 0.34), m = lisse((T - a - 0.62) / 0.36), p: V3 = [mel(-0.39, 0.08, k01(T, a + 0.1, a + 0.6)) + 0.12 * m, 0, mel(mel(2.9, 2.62, k01(T, a + 0.1, a + 0.62)), CORPS[2], m)];
  const enAir = k01(T, a + 0.62, a + 0.86) * (1 - k01(T, e.contact - 0.3, e.contact)), bas = 1 - k;
  let q: Pose = { ...immobile(T), y: -0.02 - 0.4 * bas - 0.055 * m, torse: 0.5 * bas + 0.1 * enAir, tete: [0, 0.34 * bas + 0.42 * k * mel(0.6, 1, m), 0], bg: mixM([0.1, 0.1, -0.1], [-0.2, 0.75, -0.25], enAir), bd: mixM([0.1, 0.1, -0.1], [-0.2, 0.75, -0.25], enAir) };
  q = surPieds(p, PI, E12, q, G, D, { d: 0.24 * enAir });
  if (pl === "chaussures" || bas > 0.01) { // une botte dans chaque main, puis l'une après l'autre sur le sable
    const g = chemin(T, [BOTTE[0][0] + 0.06, 0.55, BOTTE[0][2] - 0.02], [[e.pose1 - 0.36, e.pose1, BOTTE[0], 0.05]]), r = chemin(T, [BOTTE[1][0] + 0.12, 0.3, BOTTE[1][2] + 0.02], [[e.pose2 - 0.36, e.pose2, BOTTE[1], 0.05]]), l = k01(T, a - 0.05, a + 0.22);
    const pris = saisir(p, PI, E12, q, { g: [g[0], g[1] + 0.34, g[2] + 0.04], d: [r[0], r[1] + 0.34, r[2] + 0.04] }, 1); q = { ...q, bg: mixM(pris.bg, q.bg, l), bd: mixM(pris.bd, q.bd, l) };
  }
  const calme = T > e.contact, f = pl === "chaussures" ? fl("bas", "doux", T > e.pose2 ? "sourire" : "pince", [0, 0.5]) : calme ? fl(T < e.contact + 0.5 ? "grand" : "bas", "haut", "o", [0, 0.6]) : fl("bas", "inquiet", "pince", [0, 0.8]);
  return lison(p, PI, q, f, { nus: true, ouv: 0 });
}
/** Où est la botte tenue (dans la main, puis posée). */
export function bottes(d: Donnees, T: number): [V3, V3] { const e = E(d); return [chemin(T, [BOTTE[0][0] + 0.06, 0.27, BOTTE[0][2] - 0.02], [[e.pose1 - 0.36, e.pose1, BOTTE[0], 0.05]]), chemin(T, [BOTTE[1][0] + 0.12, 0.3, BOTTE[1][2] + 0.02], [[e.pose2 - 0.36, e.pose2, BOTTE[1], 0.05]])]; }

function posee(d: Donnees, T: number): ActeurM {
  const e = E(d), pl = planDe(d, T), base = (h: Partial<Pose>, y = 0) => dansLePas(T, h, y), tang = 0.05 * Math.sin((T - e.nuit) * 2.6);
  if (pl === "sommeil") { // la nuit lui tombe dessus : elle bâille, la main sur la joue
    const n = k01(T, e.nuit, e.nuit + 0.35), b = fen(T, e.baille, e.baille + 0.3, e.baille + 1.0, e.baille + 1.3), a = base({ torse: 0.04 + 0.05 * n - 0.1 * b, roulis: tang * n, tete: [0.08 * n, 0.12 * n - 0.36 * b, 0.16 * n * (1 - b)], bd: [0.05, 0.1, -0.12] }, -0.02 * n), j = visage(a.p, PI, E12, a.pose, [0.5, 0.16, 0.24]);
    return lison(a.p, PI, saisir(a.p, PI, E12, a.pose, { g: j }, k01(T, e.baille - 0.15, e.baille + 0.3)), b > 0.35 ? fl("ferme", "haut", "o") : n > 0.5 ? fl("plisse", "inquiet", "ferme") : fl("normal", "haut", "ferme", [0, 0.3]), { nus: true, ouv: b > 0.75 ? 2 : b > 0.35 ? 1 : 0 });
  }
  if (pl === "jamais") { // la main quitte la joue, elle comprend ce qu'il a tu
    const u = k01(T, e.c("jamais") + 0.1, e.c("jamais") + 0.7), v = k01(T, e.jourFin - 0.75, e.jourFin - 0.2), a = base({ torse: 0.05, tete: [0.06 * (1 - u), 0.12 + 0.24 * v, 0.1 * (1 - v)], bd: [0.05, 0.1, -0.12] }), j = visage(a.p, PI, E12, a.pose, [0.5, 0.16, 0.24]);
    return lison(a.p, PI, saisir(a.p, PI, E12, a.pose, { g: j }, 1 - u), v > 0.5 ? fl("bas", "triste", "triste", [0, 0.6], 1) : fl("grand", "triste", "ferme", [0, 0], 1), { nus: true });
  }
  if (pl === "truc" || pl === "enormes" || pl === "minuscules") { // elle se penche, mains sur les genoux, puis son doigt va d'une trace à l'autre
    const k = k01(T, e.penche, e.penche + 0.45), g = k01(T, e.entre - 0.05, e.entre + 0.35), a = base({ torse: 0.04 + 0.34 * k, tete: [0.0, mel(0.18, 0.46, k), -0.12 * k + 0.24 * g] }, -0.05 * k), gen = squelette(a.p, PI, a.pose, E12);
    let q = saisir(a.p, PI, E12, a.pose, { g: pt(gen.jambeG, [0.02, -0.36, 0.26]), d: pt(gen.jambeD, [0.02, -0.36, 0.26]) }, k);
    if (g > 0) q = { ...q, bd: mixM(q.bd, brasVers(gen, "d", [0.42, 0.42, 0.62]).m, g) };
    return lison(a.p, PI, q, k > 0.5 ? fl("grand", "haut", g > 0.5 ? "o" : "pince", [0, 0.8]) : fl("bas", "plat", "ferme", [0, 0.6]), { nus: true });
  }
  // « Il traînait pas. » Elle se redresse, elle a compris ; puis elle tourne la tête vers les petits pas, à côté.
  const r = k01(T, e.c("traine"), e.c("traine") + 0.45), c = k01(T, e.comprend, e.comprend + 0.35), v = k01(T, e.allume - 0.75, e.allume - 0.25), loin = k01(T, e.allume + 0.5, e.allume + 1.3), a = base({ torse: mel(0.38, 0.03, r), tete: [-0.75 * v * (1 - 0.7 * loin), mel(0.46, 0.0, r) + 0.12 * v * (1 - loin), 0], bg: [0.05, 0.1, -0.12] }, -0.05 * (1 - r)), m = pt(squelette(a.p, PI, a.pose, E12).torse, [0.1, 0.62, 0.42]);
  const gen = squelette(a.p, PI, a.pose, E12), q = saisir(a.p, PI, E12, a.pose, { g: pt(gen.jambeG, [0.02, -0.36, 0.26]), d: pt(gen.jambeD, [0.02, -0.36, 0.26]) }, 1 - r);
  return lison(a.p, PI, { ...q, bd: mixM(q.bd, brasVers(gen, "d", m).m, c * (1 - 0.0 * v)) }, c > 0.4 ? fl("grand", "triste", "o", [0, 0], 1) : fl("normal", "haut", "ferme"), { nus: true });
}

// ------------------------------------------------------------------ Les autres plans
const phiR = (d: Donnees, T: number, p: "matins" | "retard" | "lent", f0: number, v = 1.55): number => f0 + v * (T - E(d).c(p));
export const PHI = { matins: 12, retard: 71, avance: 24.5, lent: 30 } as const;
/** Lison à reculons : même file, tournée vers nous. */
const envers = (E: Empreinte[]): Empreinte[] => E.map((e) => ({ ...e, ry: e.ry + PI, c: -e.c as 1 | -1 }));
const PETITS_R = envers(PETITS);
export const CHAUSSE: V3 = [0.02, 0, Z0 - 8.5 * 0.66];
export const BUS_Z = -1.62, SIEGE = [-0.6, 0.62, -1.15] as const;
export const busX = (d: Donnees, T: number): number => { const u = Math.max(0, T - E(d).depart); return 0.1 + 2.15 * u * u; };
export function rubenBus(d: Donnees, T: number): V3 { return [busX(d, T) + SIEGE[0], SIEGE[1], BUS_Z + SIEGE[2]]; }
/** Le facteur sur le toit, le chat au bout du faîte. */
export const CHAT_TOIT: V3 = [1.05, 0, 0], CHAT_VILLE: V3 = [1.12, 0, 2.6], CHAT_38: V3 = [0.98, 0, 0];

function sauteur(d: Donnees, T: number, i: number): ActeurM {
  const S = SAUTS[i], q = PASSANTS[S.id], t0 = E(d).c("regle") - 0.5 + S.dec, n = S.pts.length, k = Math.max(0, Math.min(n - 2, Math.floor((T - t0) / S.dt))), B = (j: number) => bond(T, t0 + j * S.dt + 0.2, 0.3), b = B(k), a = k > 0 ? B(k - 1) : null, c = k < n - 2 ? B(k + 1) : null, u = borne((T - t0 - k * S.dt - 0.2) / (b.t1 - (t0 + k * S.dt + 0.2))), A = S.pts[k], Z = S.pts[k + 1];
  const p: V3 = [mel(A[0], Z[0], u), b.y, mel(A[1], Z[1], u)], plie = Math.max(b.plie, a?.plie ?? 0, c?.plie ?? 0), w = Math.sin(T * 5 + i), leve = (j: number) => (j % 2 ? 1 : -1), cote = mel(leve(k), leve(k + 1), lisse(u));
  let r = plante(p, S.ry, q.e, { ...immobile(T, i), y: -0.02 - plie * 0.8, torse: 0.08 + 0.3 * plie, roulis: 0.06 * w, tete: [0, 0.42, 0], bg: [-0.2 + 0.2 * w, 0.62 + 0.4 * b.y, -0.25], bd: [-0.2 - 0.2 * w, 0.62 + 0.4 * b.y, -0.25] });
  const l = (m: number): number => lisse(borne(m)); r = { ...r, jg: mixM(r.jg, [-0.35, 0.05, 1.35], l(cote)), jd: mixM(r.jd, [-0.35, 0.05, 1.35], l(-cote)), pg: 0.5 * l(cote), pd: 0.5 * l(-cote) };
  return acteur(S.id, p, S.ry, q.e, r, q.s, F("bas", i % 2 ? "inquiet" : "haut", i === 1 ? "langue" : i === 0 ? "pince" : "o", [0, 0.8], i === 2 ? ["rides"] : i === 1 ? ["joues"] : []), { figurant: true, etat: { enLair: true, recule: true } });
}
/** Le monsieur, l'orteil, et ce que la dame avait sur le cœur. */
const TRACE_M: Empreinte = DAME[3];
function monsieur(d: Donnees, T: number): ActeurM {
  const e = E(d), p: V3 = [TRACE_M.x + 0.24, 0, 0.52], PG: V3 = [p[0] + 0.24, 0, 0.5], D = chemin(T, [p[0] - 0.24, 0, 0.5], [[e.orteil - 0.1, e.orteil + 0.3, [TRACE_M.x, 0.36, 1.02], 0.05], [e.dedans - 0.16, e.dedans, [TRACE_M.x, 0.17, 1.06], 0], [e.retire, e.retire + 0.34, [p[0] - 0.24, 0, 0.5], 0.22]]);
  const l = fen(T, e.orteil - 0.05, e.orteil + 0.3, e.retire + 0.05, e.retire + 0.34), s = fen(T, e.pleure - 0.05, e.pleure + 0.16, e.sec - 0.02, e.sec + 0.2), h = Math.sin(T * 22) * s, fin = k01(T, e.sec + 0.1, e.sec + 0.5);
  let q: Pose = { ...immobile(T), y: -0.03 - 0.03 * l + 0.012 * h, torse: 0.1 * l - 0.16 * s, tete: [0.25 * fin, 0.32 * l * (1 - s) - 0.3 * s, 0.03 * h], roulis: -0.05 * l, bg: mixM(mixM([0, 0.1, -0.1], [-0.3, 0.9, -0.3], l), G_PLEURE(1), s), bd: mixM(mixM([0, 0.1, -0.1], [-0.3, 0.9, -0.3], l), G_PLEURE(-1), s) };
  q = { ...q, bg: mixM(q.bg, G.quoi(), fin), bd: mixM(q.bd, G.quoi(), fin) };
  const f = s > 0.5 ? F("ferme", "triste", "rire", [0, 0], ["rides", "tombante"], 2) : fin > 0.3 ? F("grand", "haut", "ferme", [0, 0], ["rides", "tombante"]) : F("bas", "inquiet", "pince", [0, 0.8], ["rides", "tombante"]);
  return acteur("monsieur", p, 0, 1.02, surPieds(p, 0, 1.02, q, PG, D, { d: 0.62 * l }), MONSIEUR, f, { ouv: s > 0.5 ? (Math.sin(T * 13) > 0 ? 2 : 1) : 0 });
}
const G_PLEURE = (s: number): [number, number, number] => [-0.35, 0.55, -0.7 + 0.0 * s];
function dame(T: number): ActeurM { const z = DAME[DAME.length - 1], p: V3 = [z.cx + 0.12, 0, z.cz], ry = 1.05, h = 0.02 * Math.sin(T * 9), a: Pose = { ...immobile(T, 2), torse: 0.12 + h, tete: [-0.1, 0.3 + h, 0.06] }; return acteur("dame", p, ry, 0.96, plante(p, ry, 0.96, saisir(p, ry, 0.96, a, { d: visage(p, ry, 0.96, a, [-0.42, 0.06, 0.42]) }, 1)), DAMEE, F("ferme", "triste", "triste", [0, 0], ["cils"], 2), { plus: (L, sq) => { const M = tr(sq.coudeD, [0, -0.52, 0.12], [0.3, 0, 0.2]); b0(L, [0, 0, 0], [0.3, 0.05, 0.3], "#FFFFFF", "tissu", undefined, M); b0(L, [0.08, -0.12, 0.05], [0.2, 0.24, 0.05], "#F2F6FF", "tissu", [0, 0, 0.3], M); } }); }
export const facteurX = (d: Donnees, T: number): number => { const [a, b] = [E(d).c("chat"), E(d).fc("chat")]; return mel(-1.95, -0.92, borne((T - a) / Math.max(0.5, b - a))); };
function facteur(d: Donnees, T: number): ActeurM {
  const pl = planDe(d, T), e = E(d), pas = 0.42, lignee = (x: number) => x / (2 * pas);
  if (pl === "chat") { const x = facteurX(d, T), p: V3 = [x, 0, 2.6]; return acteur("facteur", p, PI / 2, 0.98, quatrePattes(p, PI / 2, 0.98, T, { f: lignee(x), pas, ec: 0.2, tete: [-0.35, -0.95, 0.05 * Math.sin(T * 5)] }), FACTEUR, F("grand", "haut", "pince", [0, 0], ["moustache", "sueur"]), { posture: "genoux", plus: (L, sq) => sacoche(L, sq as Sq) }); }
  const demain = pl === "demain", u = demain ? 0 : T - e.c("toit"), x = demain ? -1.55 + 0.02 * Math.sin(T * 23) : -2.0 + 0.5 * lisse(borne(u / 1.3)), p: V3 = [x, 0, 0], tr0 = 0.02 * Math.sin(T * 27);
  return acteur("facteur", p, PI / 2, 0.98, quatrePattes(p, PI / 2, 0.98, T, { f: lignee(x), pas: demain ? 0 : 0.3, ec: 0.15, tete: [demain ? -0.75 : -0.62, -0.95 + tr0, tr0] }), FACTEUR, F(demain ? "grand" : T > e.miaou + 0.3 ? "ferme" : "grand", "triste", demain ? "force" : "o", [0, 0], ["moustache", "sueur"]), { posture: "genoux", ouv: demain ? 0 : 1, plus: (L, sq) => sacoche(L, sq as Sq) });
}
/** Ruben est venu jusqu'à elle, le lendemain : sa course depuis la digue. */
export const X11 = ligne(STOP11), RZ0 = STOP11 + 8.6;
const course = (d: Donnees) => { const e = E(d), b = e.c("petitspas") + 0.8; return { a: trajet([[X11 - 3.3, RZ0 + 2.6], [X11 - 0.7, RZ0 + 1.3], [X11 - 0.2, RZ0]], e.eh - 2.0, 2.4, { ryFin: PI, arrivee: e.eh - 0.15 }), b: trajet([[X11 - 0.2, RZ0], [X11, STOP11]], e.fc("matin") + 0.02, 3, { ry0: PI, ryFin: PI, arrivee: b }), t: b }; };
export const depart11 = (d: Donnees): number => course(d).t + 0.32;

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = planDe(d, T);
  switch (pl) {
    case "vague": case "abonne": return [];
    case "pieds": { // deux pieds nus arrivent et s'arrêtent pile devant
      const f = (a: number, b: number, x: number, z0: number, z1: number): V3 => chemin(T, [x, 0, z0], [[a, b, [x, 0, z1], 0.2]]), a = e.arret0, G = f(a - 0.42, a - 0.12, -0.2, 3.3, 2.46), D = f(a - 0.14, a + 0.14, 0.18, 2.95, 2.4), p: V3 = [0, 0, mel(3.1, 2.52, k01(T, a - 0.45, a + 0.12))];
      return [lison(p, PI, surPieds(p, PI, E12, { ...immobile(T), y: -0.03 - 0.03 * fen(T, a - 0.3, a - 0.1, a + 0.05, a + 0.3), tete: [0, 0.4, 0] }, G, D), fl("grand", "haut", "o", [0, 0.8]), { nus: true })];
    }
    case "haut": { const p: V3 = [0, 0, 2.52], u = k01(T, e.c("haut") + 0.1, e.c("haut") + 0.6); return [lison(p, PI, surPieds(p, PI, E12, { ...immobile(T), tete: [0, 0.4 - 0.5 * u, 0], bg: [-0.1 * u, 0.1 + 0.5 * u, -0.2], bd: [-0.1 * u, 0.1 + 0.5 * u, -0.2] }, [-0.2, 0, 2.46], [0.18, 0, 2.4]), fl("grand", "haut", "o", [0, 0]), { nus: true })]; }
    case "regle": case "marelle": case "orteil": {
      const A = SAUTS.map((_, i) => sauteur(d, T, i));
      if (pl === "orteil") A.push(monsieur(d, T), dame(T));
      else if (pl === "regle") { const p: V3 = [-0.8, 0, 0.35], m = k01(T, e.montre1 - 0.2, e.montre1 + 0.15), v = dit(d, T, 1, 0, 6); const a: Pose = { ...immobile(T), torse: 0.02, tete: [0.1 + 0.18 * m * Math.sin(T * 2.2), -0.02, 0.04 * Math.sin(T * 3.1)], bg: mixM([-0.1, 0.12, -0.35], [-0.55, 1.35, -0.12], m), bd: mixM([-0.1, 0.12, -0.35], G.hanche(), m) }; A.push(lison(p, 0.06, plante(p, 0.06, E12, a), fl("normal", m > 0.5 ? "haut" : "doux", v ? "o" : "sourire", [0, 0]), { ouv: v })); }
      return A;
    }
    case "chat": case "toit": case "demain": return [facteur(d, T)];
    case "frere": {
      const p = CHAUSSE, ry = PI + 0.12, l = k01(T, e.semelle - 0.15, e.semelle + 0.3), r = Math.sin(T * 6) * 0.02 * l, base: Pose = { ...immobile(T), y: -0.02 - 0.02 * l, torse: 0.02 - 0.2 * l, roulis: -0.05 * l, tete: [-0.2, 0.24 + 0.12 * l, 0] };
      let q = surPieds(p, ry, ER, base, ici(p, ry, mel(0.3, 0.12, l), 0), mel3(ici(p, ry, -0.3, 0), ici(p, ry, -0.34, 1.02, 0.95 + r), l), { d: -1.42 * l }); q = enPoche(p, ry, ER, q);
      const lp: V3 = [1.36, 0, p[2] - 1.12], lry = -PI / 2 - 0.42, mes = k01(T, e.semelle + 0.25, e.semelle + 0.6), pied = ici(p, ry, -0.34, 1.02, 0.95), a: Pose = { ...immobile(T, 1), tete: [0.1, mel(-0.62, -0.2, mes), 0.1 * mes], torse: -0.06 }, w = 0.03 * Math.sin(T * 9) * mes;
      return [ruben(p, ry, q, fr("bas", "doux", "sourire", [0.6, 0.6]), { n47: true, poches: [true, true] }), petite(lp, lry, plante(lp, lry, E7, saisir(lp, lry, E7, a, { g: [pied[0] + 0.38, 0.72 + w, pied[2] - 0.12], d: [pied[0] + 0.38, 1.44 - w, pied[2] - 0.12] }, mes)), fl("grand", "haut", mes > 0.5 ? "o" : "sourire", [0, mes > 0.5 ? 0 : -0.6]), { ouv: mes > 0.6 ? 1 : 0, etat: { touche: ["ruben"] } })];
    }
    case "matins": {
      const f = phiR(d, T, "matins", PHI.matins), u = T - e.c("matins"), R = auPas(GRANDS, f, ER, T, { amp: 0.1, haut: { tete: [-0.24, 0.16, 0] }, leve: 0.07 }), L = auPas(PETITS, PHI.matins - 0.4 + 2.55 * u, E7, T, { amp: 1.1, leve: 0.2, torse: 0.1, haut: { tete: [0.35 * Math.sin(u * 1.9), -0.12, 0] } });
      return [ruben(R.p, R.ry, enPoche(R.p, R.ry, ER, R.pose), fr("bas", "doux", "sourire", [0.4, 0.4]), { poches: [true, true] }), petite(L.p, L.ry, L.pose, fl("joie", "haut", "rire"), { ouv: 0, etat: { touche: ["ruben"] } })];
    }
    case "retard": {
      const f = phiR(d, T, "retard", PHI.retard), u = T - e.c("retard"), R = auPas(GRANDS, f, ER, T, { amp: 0.1, leve: 0.07, haut: { tete: [-0.1, 0.05, 0] } }), w = Math.sin(T * 10), L = auPas(PETITS_R, f + 1.5 + 0.25 * u, E7, T, { leve: 0.14, haut: { torse: -0.05, tete: [0.3, -0.35, 0.08 * w], bg: [-2.5 + 0.35 * w, 0.35, -0.3], bd: [-2.5 - 0.35 * w, 0.35, -0.3] } });
      return [ruben(R.p, R.ry, enPoche(R.p, R.ry, ER, R.pose), fr("plisse", "doux", "sourire"), { poches: [true, true] }), petite(L.p, L.ry, L.pose, fl("grand", "colere", "rire"), { ouv: Math.sin(T * 9) > 0 ? 1 : 2, etat: { recule: true, touche: ["ruben"] } })];
    }
    case "avance": {
      const k = k01(T, e.tire, e.tire + 0.3), ce = e.t0(4, 4) + 0.3, m = PHI.avance + 1.0 * k01(T, ce, e.fc("avance") + 0.25), pu = 0.5 + 0.5 * Math.sin((T - e.tire) * 11), R0 = auPas(GRANDS, m, ER, T, { amp: 0, leve: 0.09, haut: { torse: 0.05 + 0.05 * k * pu, tete: [-0.2, 0.3, 0.05] } }), ry = R0.ry, main = ici(R0.p, ry, -0.7, 0.5 + 0.07 * pu, 1.1), P = saisir(R0.p, ry, ER, enPoche(R0.p, ry, ER, R0.pose, 1, 1 - k), { d: main }, k);
      const lp = ici(R0.p, ry, -0.7, 0.9), lry = ry + PI, rx = -0.15 * k - 0.08 * k * pu, s = Math.sin((m - PHI.avance) * PI * 2) * 0.4 * k01(T, ce, ce + 0.15), a: Pose = { ...debout(T), y: -0.01, torse: 0.2 * k, tete: [0, -0.34 * k, 0.06 * Math.sin(T * 12) * k], jg: [-0.2 * k + s, 0.12, 0.12 + Math.max(0, s)], jd: [-0.2 * k - s, 0.12, 0.12 + Math.max(0, -s)] }, v = dit(d, T, 4, 4, 5), t0 = saisir(lp, lry, E7, a, { g: [main[0] - 0.07, main[1] - 0.04, main[2] - 0.02], d: [main[0] + 0.07, main[1] + 0.02, main[2] - 0.02] }, k, rx);
      return [ruben(R0.p, ry, P, fr("bas", "doux", T > ce ? "rire" : "sourire", [0.4, 0.6]), { poches: [true, k < 0.5], etat: { touche: ["petite"] } }), petite(lp, lry, t0, fl(v ? "ferme" : "plisse", "colere", v ? "rire" : "force"), { rx, ouv: v ? 2 : 0, etat: { touche: ["ruben"], recule: true, glisse: true } })];
    }
    case "lent": {
      const f = phiR(d, T, "lent", PHI.lent, 1.35), s = fen(T, e.soupire - 0.1, e.soupire + 0.35, e.fc("lent") + 1, e.fc("lent") + 2), R = auPas(GRANDS, f, ER, T, { amp: 0.1, leve: 0.07, haut: { tete: [-0.36, 0.26, 0.04] } }), L = auPas(PETITS, f, E7, T, { amp: 0.7 * (1 - s), leve: 0.12, torse: 0.04 + 0.12 * s, haut: { tete: [0.16, -0.18 + 0.2 * s, -0.1 * s] } });
      return [ruben(R.p, R.ry, enPoche(R.p, R.ry, ER, R.pose), fr("bas", "doux", "sourire", [0.5, 0.5]), { poches: [true, true] }), petite(L.p, L.ry, L.pose, s > 0.4 ? fl("haut", "plat", "o", [0, -0.6]) : fl("normal", "colere", "pince", [0.4, 0]), { ouv: s > 0.6 ? 1 : 0, etat: { touche: ["ruben"] } })];
    }
    case "quai": {
      const p = rubenBus(d, T), sg = assisSur(T, 0.68, ER), h: Pose = { ...sg, tete: [-1.05, 0.12, 0], torse: 0.02 }, w = 0.07 * Math.sin(T * 7), R = saisir(p, PI / 2, ER, h, { d: [p[0] + 1.3 + w, p[1] + 2.12, BUS_Z - 0.34] }, k01(T, e.main5 - 0.25, e.main5 + 0.2));
      const u = Math.max(0, T - e.depart), lp: V3 = [-1.15, 0, 0.75], tour = k01(T, e.depart + 0.25, e.depart + 1.35), lry = mel(PI - 0.35, PI / 2 + 0.05, tour), lv = fen(T, e.main5 + 0.1, e.main5 + 0.5, e.depart + 1.2, e.depart + 1.6), q = plante(lp, lry, E12, { ...immobile(T), tete: [mel(-0.35, -0.5, tour), -0.3 + 0.3 * tour, 0], bd: mixM([0.02, 0.08, -0.1], [-2.7, 0.3 + 0.16 * Math.sin(T * 8), -0.35], lv) });
      void u; return [ruben(p, PI / 2, R, fr("normal", "triste", "sourire"), { posture: "assis", etat: { enLair: true, glisse: true, saisit: ["siege", "bus"] } }), lison(lp, lry, q, fl("grand", "triste", tour > 0.8 ? "triste" : "ferme", [0.3, -0.2], 1), {})];
    }
    case "restes": { const p: V3 = [0.1, 0, 3.1]; return [lison(p, PI, plante(p, PI, E12, { ...immobile(T), tete: [0, 0.34, 0], bg: [0.12, 0.1, -0.5], bd: [0.12, 0.1, -0.5] }), fl("bas", "triste", "ferme", [0, 0.6]))]; }
    case "chaussures": case "premier": return [avantLePas(d, T)];
    case "sommeil": case "jamais": case "truc": case "enormes": case "minuscules": case "traine": case "effet": return [posee(d, T)];
    case "entrepot": { // cinq heures : il tire un chariot, les yeux lourds
      const u = T - e.c("entrepot"), j = trajet([[0.5, -2.4], [0.5, 6]], e.c("entrepot") - 1.2, 1.7), nod = 0.5 + 0.5 * Math.sin(u * 3.1 - 1.2), m = suit(j, T, ER, undefined, { amp: 0.3, haut: { torse: 0.2, roulis: 0.04 * Math.sin(u * 2.4), tete: [0.06, 0.1 + 0.26 * nod, 0.08 * Math.sin(u * 2.4)] } }), q = saisir(m.p, m.ry, ER, m.pose, { d: ici(m.p, m.ry, -0.72, -0.5, 1.28) }, 1);
      return [ruben(m.p, m.ry, q, fr(nod > 0.62 ? "ferme" : "plisse", "triste", "ferme", [0, 0.3], ["sueur"]))];
    }
    case "dernier": { const p: V3 = [0.28, 0, -0.62], r = k01(T, e.regarde10 - 0.1, e.regarde10 + 0.35), k = k01(T, e.c("dernier") + 0.15, e.c("dernier") + 0.75), a: Pose = { ...immobile(T), y: -0.02 - 0.05 * r, torse: 0.04 + 0.26 * r, tete: [-0.06, mel(0.02, 0.44, Math.max(0.55 * k, r)), 0], bg: mixM([0.04, 0.1, -0.15], [-0.35, 0.02, -0.55], r), bd: mixM([0.04, 0.1, -0.15], [-0.35, 0.02, -0.55], r) }; return [lison(p, 0.0, plante(p, 0, E12, a), fl(r > 0.5 ? "bas" : "grand", "triste", r > 0.5 ? "ferme" : "o", [0, 0.7], 1))]; }
    case "restait": case "ferme": {
      const p: V3 = [0, 0, STOP_Z], cl = pl === "restait", sg = k01(T, e.claque - 0.1, e.claque + 0.4), a: Pose = { ...immobile(T), y: -0.05, tete: [cl ? 0.1 : 0, cl ? 0.1 + 0.05 * Math.sin(T * 1.2) : 0.12, 0] }, R = enPoche(p, PI, ER, surPieds(p, PI, ER, a, [-0.41, -0.09, STOP_Z], [0.41, -0.09, STOP_Z])), A = [ruben(p, PI, R, fr("normal", "doux", "sourire", [0, cl ? 0.2 : 0]), { poches: [true, true], etat: { saisit: ["sable"] } })]; void sg;
      if (!cl) { const u = T - e.entre10, j = trajet([[0.1, PORTE_Z + 0.5], [0.0, -5.4], [-0.5, -6.8]], e.entre10, 2.5, { ryFin: PI + 0.55 }), m = suit(j, T, E7, undefined, { amp: 1, haut: { tete: [0, -0.05, 0] } }), g = k01(T, j.t1 + 0.05, j.t1 + 0.45); void u; A.push(petite(m.p, m.ry, { ...m.pose, tete: [0.1 * g, -0.1 * g, 0], bg: mixM(m.pose.bg, [-0.2, 0.12, -1.5], g), bd: mixM(m.pose.bd, [-0.2, 0.12, -1.5], g) }, fl(g > 0.5 ? "joie" : "normal", "haut", "sourire"))); }
      return A;
    }
    case "matin": case "souriant": case "petitspas": {
      const C = course(d), A: ActeurM[] = [], dep = C.t + 0.32;
      // elle : à grandes enjambées, s'arrête net, se retourne ; puis c'est elle qui raccourcit ses pas
      if (T < dep) {
        const f = 10.5 - 2.15 * Math.max(0, e.stop - 0.05 - T), av = f < 10.45, q = auPas(ENJAMBEES, f, E12, T, { amp: av ? 0.95 : 0, leve: 0.2, torse: 0.06 }), t1 = k01(T, e.tourne, e.tourne + 0.5) * (1 - k01(T, C.t - 0.2, C.t + 0.24)), ry = q.ry + PI * t1, p: V3 = [COTE + X11, 0, STOP11];
        if (av) A.push(lison(q.p, q.ry, q.pose, fl("normal", "plat", "sourire")));
        else { const s = fen(T, e.stop - 0.05, e.stop + 0.12, e.stop + 0.25, e.stop + 0.6), a: Pose = { ...immobile(T), y: -0.03 - 0.04 * s, torse: 0.08 * s, tete: [mel(0, 0.2, k01(T, C.t - 0.7, C.t - 0.2)) * t1, mel(-0.1, -0.35, k01(T, C.t - 0.9, C.t - 0.2)) * t1, 0] }; const pl0 = plante(p, ry, E12, a), k = k01(T, e.stop - 0.05, e.stop + 0.2); A.push(lison(p, ry, k < 1 ? mixP(q.pose, pl0, k) : pl0, fl("grand", "haut", T > e.tourne + 0.5 ? "sourire" : "o"), { etat: { touche: ["ruben"] } })); }
        // lui : il arrive de la digue, il la hèle, il la rejoint
        if (T > C.a.t0 - 0.2) { const pr = T > C.t - 0.5, m = T < C.b.t0 ? suit(C.a, T, ER, undefined, { amp: 0.7 }) : suit(C.b, T, ER, undefined, { amp: 0.8 }), v = dit(d, T, 11, 8, 14), h = fen(T, e.eh - 0.25, e.eh + 0.1, e.fc("matin") + 0.8, e.fc("matin") + 1.2); A.push(ruben(m.p, m.ry, { ...m.pose, bg: [0.02, 0.1, -0.06], bd: mixM(mixM(m.pose.bd, [0.02, 0, -0.1], k01(T, C.t - 0.6, C.t - 0.2)), [-2.75, 0.22 + 0.14 * Math.sin(T * 9), -0.3], h), tete: [0, 0.04, 0] }, fr(v ? "joie" : "normal", "doux", v ? "rire" : "sourire"), { sac: true, ouv: v, etat: pr ? { touche: ["lison"] } : {} })); }
        return A;
      }
      const f = 0.5 + 1.75 * (T - dep) * lisse((T - dep) / 0.3 + 0.4), R = auPas(REPART_R, f, ER, T, { amp: 0.12, leve: 0.08, haut: { tete: [-0.24, 0.16, 0], bg: [0.02, 0.1, -0.06] } }), L = auPas(REPART_L, f, E12, T, { amp: 0.45, leve: 0.13, haut: { tete: [0.16, -0.1, 0] } });
      return [ruben(R.p, R.ry, enPoche(R.p, R.ry, ER, R.pose, 0, k01(T, dep, dep + 0.4)), fr("bas", "doux", "sourire", [0.4, 0.4]), { sac: true, poches: [false, T > dep + 0.3], etat: { touche: ["lison"] } }), lison(L.p, L.ry, L.pose, fl("joie", "doux", "sourire", [-0.3, 0]), { etat: { touche: ["ruben"] } })];
    }
    case "question": {
      const a = e.c("question"), f = NF - 1.5 - 1.55 * Math.max(0, a + 1.15 - T), h = k01(T, a + 1.0, a + 1.35), R = auPas(FIN_R, f, ER, T, { amp: 0.1, leve: 0.07 }), L = auPas(FIN_L, f, E12, T, { amp: 0.4, leve: 0.12 }), v = dit(d, T, 12, 9, 17), rg = k01(T, e.regard - 0.1, e.regard + 0.3) * (1 - k01(T, e.finQ - 0.2, e.finQ + 0.2)), pen = 0.06 * Math.sin(T * 2.3);
      const RP: Pose = { ...R.pose, tete: [mel(0.42, 0.16, h) + 0.24 * rg, 0.02 + 0.02 * rg, 0.02] }, LP: Pose = { ...L.pose, tete: [mel(-0.3, -0.12, h) - 0.2 * rg, -0.06 - 0.16 * rg, 0.05 + pen * 0.4], bd: mixM(L.pose.bd, [-0.9, 0.12, -0.75], h * 0.0) };
      return [ruben(R.p, 0.2 * h, enPoche(R.p, 0.2 * h, ER, h > 0 ? surPieds(R.p, 0.2 * h, ER, RP, pt(R0(FIN_R, NF - 2), [0, 0, 0]), pt(R0(FIN_R, NF - 1), [0, 0, 0])) : RP), fr("normal", "doux", "sourire", [0.5 * rg, 0.3 * rg]), { poches: [true, true], etat: { touche: ["lison"] } }), lison(L.p, -0.16 * h, h > 0 ? surPieds(L.p, -0.16 * h, E12, LP, pt(R0(FIN_L, NF - 2), [0, 0, 0]), pt(R0(FIN_L, NF - 1), [0, 0, 0])) : LP, fl(v ? "grand" : "normal", "haut", v ? "o" : "sourire", [0, 0]), { ouv: v, etat: { touche: ["ruben"] } })];
    }
    case "mini1": { // la bouche ouverte, son petit pied au-dessus de l'empreinte géante
      const p: V3 = [0.2, 0, 2.16], b: Pose = { ...immobile(0), y: -0.05, torse: 0.3, tete: [0, 0.2, 0.06], bg: [-0.5, 0.95, -0.35], bd: [-0.4, 0.9, -0.3] }; return [lison(p, PI, surPieds(p, PI, E12, b, [0.0, 0, 2.4], [0.38, 0.42, 1.5], { d: -0.25 }), fl("grand", "haut", "o", [0, 0.2]), { nus: true, ouv: 2 })];
    }
    case "mini2": { const p: V3 = [0.05, 0, -1.6]; return [lison(p, 0, plante(p, 0, E12, { ...debout(0), y: -0.02, torse: -0.1, tete: [0.1, -0.52, 0.06], bg: [-0.5, 1.2, -0.25], bd: [-0.5, 1.2, -0.25] }), fl("grand", "haut", "o", [0, 0.2]), { ouv: 2 })]; }
  }
  void MINI; void regarde; void nuance; void corps; return [];
}
/** Où un pied est posé (matrice de translation) : la k-ième empreinte de la file. */
const R0 = (E: Empreinte[], k: number) => tr(null, [E[k].x, -0.04, E[k].z]);
const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ Pour les caméras, les effets, la physique
const memoA = new WeakMap<Donnees, { T: number; A: ActeurM[] }>();
export function gens(d: Donnees, T: number): ActeurM[] { const m = memoA.get(d); if (m && m.T === T) return m.A; const A = acteurs(d, T); memoA.set(d, { T, A }); return A; }
export const teteDe = (d: Donnees, T: number, id: string): V3 | null => { const a = gens(d, T).find((x) => x.id === id); return a ? pt((a.sq as Sq).tete, [0, 0.4, 0]) : null; };
/** Où en est le corps de Ruben (z), pour ne montrer les traces que derrière lui ; `s` = 1 : visibles au-delà de z, −1 : en deçà. */
export function jusque(d: Donnees, T: number): { z: number; s: 1 | -1 } | null {
  const p = planDe(d, T); if (p === "question") { const a = gens(d, T).find((x) => x.id === "ruben"); return a ? { z: a.p[2] + 0.1, s: -1 } : null; }
  if (p === "frere" || p === "matins" || p === "retard" || p === "avance" || p === "lent") { const a = gens(d, T).find((x) => x.id === "ruben"); return a ? { z: a.p[2] - (p === "frere" ? 0 : 0.1), s: 1 } : null; } return null;
}
export function prises(d: Donnees, T: number): Prise[] {
  const e = E(d), pl = planDe(d, T); if (pl === "avance" && T > e.tire + 0.35) { const r = gens(d, T).find((a) => a.id === "ruben")!, m = pt(r.sq.coudeD, [0, -0.5, 0]); return [{ id: "petite", cote: "g", p: m, objet: "la manche de Ruben" }, { id: "petite", cote: "d", p: m, objet: "la manche de Ruben" }]; }
  if (pl === "chaussures") { const b = bottes(d, T); return [{ id: "lison", cote: "g", p: [b[0][0], b[0][1] + 0.34, b[0][2] + 0.04], objet: "la botte gauche" }, { id: "lison", cote: "d", p: [b[1][0], b[1][1] + 0.34, b[1][2] + 0.04], objet: "la botte droite" }]; }
  return [];
}
export type { ListeO };
