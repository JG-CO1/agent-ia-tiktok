/** « La salle d'arcade » (arcade-souvenir) — qui est là : Côme, Naël, ceux qui jouent, et le même pansement au même coude. */
import { F, acteur, personnage, type ActeurM, type Face, type Style } from "../atelier/persos";
import type { ListeO } from "../atelier/dessin";
import { G, debout } from "../fleurs/poses";
import { assisSur, bond, flechit, mixP, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import type { Mb, Pose } from "../fleurs/poses";
import { bx, cy, sp } from "./outils";
import { POSTES } from "./lieux";
import { MAIN0, PAUMES } from "./souvenirs";
import { ATTENTE, E, EC, EN, FENTE, H_TAB, JOUEUR, J_COME, J_NAEL, MANCHE, NON_L, N_JEU, OUI, PI, PLANCHE, RANG, RYJ, RYN, TAB, VITRE, alea, borne, fen, k01, lisse, mel, parle, planDe, pt, solEsc, surPupitre, tr, trajets, type Donnees, type Evts, type M4, type PlanM, type V3 } from "./histoire";

type C = { d: Donnees; T: number; e: Evts; p: PlanM };
type O = Partial<ActeurM> & { rx?: number };
const COME: Style = { peau: "#F2C096", poil: "#241C28", coupe: "court", iris: "#5A3A22", tenue: "veste", haut: "#5CE0B2", bas: "#34447A", pied: "#F6F2EA", c2: "#FFFFFF", mhaut: "tissu", bras: true };
const NAEL: Style = { peau: "#D99C6C", poil: "#9C6032", coupe: "boucles", iris: "#3E7A4A", tenue: "hoodie", haut: "#FF8A2E", bas: "#5E6E8A", pied: "#E8E4DA", c2: "#FFDDB0", carrure: 1.12 };

/** LE pansement : bleu ciel, carré blanc, étoiles jaunes, enroulé juste sous le coude droit. Le même chez les deux. */
export function pansement(L: ListeO, coude: M4, gros = 1): void {
  const y = -0.13, B = (p: V3, s: V3, c: string, r?: V3) => bx(L, p, s, c, "lum", r, coude, c === "#FFFFFF" ? 0.86 : 0.92, false);
  B([0, y, 0], [0.38 * gros, 0.22, 0.39 * gros], "#38B8FF"); B([0, y, 0], [0.394 * gros, 0.15, 0.17], "#FFFFFF"); B([0, y, 0], [0.17, 0.15, 0.404 * gros], "#FFFFFF");
  for (const s of [-1, 1]) { for (const q of [-1, 1]) { B([s * 0.193 * gros, y, q * 0.135], [0.02, 0.07, 0.07], "#FFD23E", [0.78, 0, 0]); B([q * 0.13, y, s * 0.198 * gros], [0.07, 0.07, 0.02], "#FFD23E", [0, 0, 0.78]); } }
}
const come = (c: C, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { plus, ...r } = o; return acteur("come", p, ry, EC, pose, COME, face, { ouv: parle(c.d, c.T, "come"), ...r, plus: (L, sq, T) => { pansement(L, sq.coudeD); plus?.(L, sq, T); } }); };
/** `m` : manche droite relevée (0..1) ; le pansement n'apparaît qu'à ce moment-là. */
const nael = (c: C, p: V3, ry: number, pose: Pose, face: Face, o: O & { m?: number } = {}): ActeurM => {
  const { plus, m = 0, ...r } = o;
  return acteur("nael", p, ry, EN, pose, m > 0 ? { ...NAEL, bras: true } : NAEL, face, { ouv: parle(c.d, c.T, "nael"), ...r, plus: (L, sq, T) => {
    if (m > 0) { // la manche gauche reste baissée ; la droite remonte en bourrelet jusqu'au coude
      bx(L, [0, -0.15, 0], [0.42, 0.4, 0.43], NAEL.haut, "tissu", undefined, sq.coudeG, undefined, false); bx(L, [0, -0.33, 0], [0.44, 0.08, 0.45], NAEL.c2!, "tissu", undefined, sq.coudeG, undefined, false);
      const b = mel(-0.33, 0.02, m); if (m < 0.98) bx(L, [0, b / 2 + 0.02, 0], [0.42, Math.abs(b) + 0.06, 0.43], NAEL.haut, "tissu", undefined, sq.coudeD, undefined, false); bx(L, [0, b, 0], [0.47, mel(0.08, 0.15, m), 0.48], NAEL.c2!, "tissu", undefined, sq.coudeD, undefined, false); pansement(L, sq.coudeD);
    }
    plus?.(L, sq, T);
  } });
};
/** Debout, pieds plantés, qui respire, avec ce haut du corps. */
const sta = (T: number, p: V3, ry: number, ech: number, h: Partial<Pose> = {}, g = 0): Pose => plante(p, ry, ech, { ...respire(debout(T, g), T, g), ...h });
/** Tête tournée vers un point du monde, avec un petit vivant ; `add` : lacet ajouté (vers nous). */
const vers = (p: V3, ry: number, ech: number, q: V3, T: number, g = 0, add = 0, k = 1): [number, number, number] => { const [a, b] = regarde(p, ry, ech, q, k); return [a + add + 0.03 * Math.sin(T * 1.1 + g), b + 0.02 * Math.sin(T * 1.7 + g), 0.03 * Math.sin(T * 0.9 + g * 2)]; };
const ECRAN: V3 = [-0.95, 2.85, -0.1], LOIN_BAS: Mb = [0.08, 0.1, -0.12];
/** Côme joue : la main droite sur les boutons, la gauche secoue le manche. */
const PJ: V3 = [JOUEUR[0], 0, JOUEUR[2]];
function joue(T: number, k: number, tete: [number, number, number], torse = 0.06): Pose {
  const q = Math.sin(T * 11) * k, b = Math.max(0, Math.sin(T * 23)) * k, m: V3 = [MANCHE[0] + 0.07 * q, MANCHE[1] + 0.02, MANCHE[2] + 0.05 * Math.cos(T * 8) * k];
  const base = sta(T, PJ, RYJ, EC, { torse: torse + 0.02 * q, roulis: 0.04 * q, tete }); return saisir(PJ, RYJ, EC, base, { g: m, d: [OUI[0], OUI[1] + 0.03 + 0.05 * b, OUI[2]] });
}
/** Naël à la borne d'à côté : il joue, sans rien demander à personne. */
const naelJoue = (c: C, h: Partial<Pose> = {}, face = F("bas", "haut", "sourire", [0, 0.4])): ActeurM => { const q = Math.sin(c.T * 9.3) * 0.08; return nael(c, N_JEU, RYN, sta(c.T, N_JEU, RYN, EN, { torse: 0.05, roulis: 0.25 * q, tete: [0.05, 0.2, q * 0.5], bg: [-0.78 + q, 0.0, -0.85], bd: [-0.78 - q, 0.0, -0.85], ...h }, 3), face, { etat: { fond: true } }); };

// ------------------------------------------------------------------ Ceux qui jouent, absorbés
const FIG: Array<{ i: number; e: number; s: Partial<Style> & Pick<Style, "coupe" | "haut" | "poil">; f?: Face }> = [
  { i: 0, e: 0.8, s: { coupe: "queue", haut: "#E86AA0", poil: "#7A3E20" } }, { i: 1, e: 0.88, s: { coupe: "afro", haut: "#F2C23E", poil: "#1E1620", peau: "#8A5A3A" } }, { i: 5, e: 0.78, s: { coupe: "carre", haut: "#7AC4FF", poil: "#D8A03E" } },
  { i: 7, e: 0.9, s: { coupe: "petard", haut: "#C84A4A", poil: "#3A2A20" } }, { i: 9, e: 0.82, s: { coupe: "couettes", haut: "#9A7AF0", poil: "#2A1C18", peau: "#C88A5A" } }, { i: 11, e: 0.86, s: { coupe: "meche", haut: "#4AB87A", poil: "#B86A2E" } }, { i: 14, e: 0.8, s: { coupe: "degrade", haut: "#F2EEE6", poil: "#1E1620", peau: "#A8703E" } },
];
const styleF = (s: (typeof FIG)[number]["s"]): Style => ({ peau: "#EDBE98", tenue: "tshirt", bas: "#3A4A6E", pied: "#E8E4DC", c2: "#FFFFFF", ...s });
/** `react` 0..1 : ils lèvent la tête et se tournent vers la lumière (seulement au moment fort). */
function joueurs(c: C, react = 0, cible: V3 = [ATTENTE[0], 3.6, ATTENTE[2]], garde: (i: number) => boolean = () => true): ActeurM[] {
  return FIG.filter((q) => garde(q.i)).map((q, n) => {
    const s = POSTES[q.i], ry0 = s.ry + PI, p: V3 = [s.p[0] + 1.12 * Math.sin(s.ry), 0, s.p[2] + 1.12 * Math.cos(s.ry)], r = lisse(borne(react * 1.6 - 0.09 * n)), vise = Math.atan2(cible[0] - p[0], cible[2] - p[2]), da = Math.atan2(Math.sin(vise - ry0), Math.cos(vise - ry0)), ry = ry0 + da * 0.92 * r, w = Math.sin(c.T * (7 + n) + n * 2) * 0.1 * (1 - r);
    return acteur(`joueur${n}`, p, ry, q.e, sta(c.T, p, ry, q.e, { torse: 0.08 * (1 - r), roulis: 0.3 * w, tete: [w * 0.5, mel(0.12, -0.32, r), 0], bg: [mel(-1.0 + w, -0.35, r), mel(0.02, 0.3, r), mel(-0.7, -0.5, r)], bd: [mel(-1.0 - w, -0.35, r), mel(0.02, 0.3, r), mel(-0.7, -0.5, r)] }, n), styleF(q.s), r > 0.4 ? F("grand", "haut", "o", [0, 0.3]) : F("normal", "plat", "ferme"), { figurant: true });
  });
}
// ------------------------------------------------------------------ Le tabouret, assis
const assisN = (T: number, h: Partial<Pose>, main = 1): Pose => saisir(TAB, RYJ, EN, { ...assisSur(T, H_TAB, EN, 1), ...h }, { d: [VITRE[0], VITRE[1] + 0.02, VITRE[2]] }, main);

// ------------------------------------------------------------------ La mise en scène, plan par plan
export function acteurs(d: Donnees, T: number): ActeurM[] {
  T = Math.round(T * 30) / 30; const e = E(d), p = planDe(d, T), c: C = { d, T, e, p }, tj = trajets(d), h = (f: number, a: number, g = 0) => a * Math.sin(T * f + g);
  switch (p) {
    // 0. un bout d'anniversaire s'étire entre sa main et la borne
    case "gomme": {
      const P: V3 = [1.3, 0, 0.62], ry = -0.95, k = k01(T, -0.4, e.clac), r = k01(T, e.clac, e.clac + 0.12), z = r * Math.exp(-Math.max(0, T - e.clac) / 0.35);
      const b = sta(T, P, ry, EC, { torse: -0.1 * k - 0.2 * z, roulis: h(26, 0.02) * (1 - r), tete: [0.42 + 0.1 * r, -0.02 - 0.12 * z, h(25, 0.03) * (1 - r)], bg: [mel(-1.1, -0.9, r), mel(0.25, 0.5, r), mel(-0.6, -0.9, r)] });
      return [come(c, P, ry, mixP(saisir(P, ry, EC, b, { d: [MAIN0[0] + h(28, 0.015), MAIN0[1] + h(33, 0.015), MAIN0[2]] }), { ...b, bd: [-1.95, 0.25, -0.35] }, r * 0.75), F("grand", "haut", r > 0.5 ? "rire" : "force", [-0.7, 0], ["joues"])), ...joueurs(c, 0, undefined, (i) => i !== 1)];
    }
    case "mache": { const P: V3 = [1.3, 0, 0.62], ry = -0.85, k = k01(T, e.c("mache") + 0.25, e.c("mache") + 0.7); return [come(c, P, ry, sta(T, P, ry, EC, { torse: 0.03, tete: [mel(0.12, 0.45, k), mel(-0.02, 0.3, k), 0.06 * k], bd: [mel(-1.5, -1.15, k), 0.12, mel(-0.4, -0.95, k)], bg: [-0.1, 0.1, -0.2] }), F(k > 0.5 ? "bas" : "grand", "haut", k > 0.5 ? "pince" : "o", [k > 0.5 ? 0 : -0.7, k > 0.5 ? 0.5 : -0.2])), ...joueurs(c, 0, undefined, (i) => i !== 1)]; }
    case "cherche": {
      const P: V3 = [1.05, 0, 0.75], a = k01(T, e.c("cherche"), e.gratte), f = k01(T, e.hausse - 0.12, e.hausse + 0.16), ry = mel(-0.55, -0.15, f), q = Math.sin(T * 21) * a * (1 - f), b = sta(T, P, ry, EC, { torse: 0.02 - 0.03 * f, tete: [mel(0.16, 0.06, f) + 0.3 * k01(T, e.gratte + 0.1, e.gratte + 0.45) * (1 - f), mel(-0.1, 0.03, f), mel(0.14, -0.13, f)], bg: [mel(-0.15, -0.72, f), mel(0.1, 0.42, f), mel(-0.25, -1.15, f)], bd: [-0.72, 0.42, -1.15] });
      const M = squelette(P, ry, b, EC).tete, g = pt(M, [-0.52, 0.66 + 0.05 * q, -0.1 + 0.06 * q]); return [come(c, P, ry, saisir(P, ry, EC, b, { d: g }, a * (1 - f)), f > 0.5 ? F("grand", "inquiet", "pince", [0, 0]) : F("haut", "inquiet", "pince", [mel(-0.5, 0.6, k01(T, e.gratte + 0.1, e.gratte + 0.5)), -0.5])), ...joueurs(c, 0, undefined, (i) => i !== 5)];
    }
    // 1. la salle
    case "escalier": { const m = suit(tj.descend, T, EC, solEsc, { regard: [-0.6, 2.4, 9] }); return [come(c, m.p, m.ry, m.pose, F("grand", "haut", "sourire", [0.1, -0.1], ["joues"]), { etat: { fond: false } })]; }
    case "non": {
      const P: V3 = [1.15, 0, 0.45], ry = -0.95, a = k01(T, e.c("non") - 0.2, e.c("non") + 0.2), b = k01(T, e.nonB, e.nonB + 0.35);
      const q = sta(T, P, ry, EC, { torse: 0.04, tete: [0.3, mel(-0.12, 0.2, b), 0.07 * (1 - b)], bg: [mel(-0.3, mel(-0.95, -0.3, b), a), mel(0.1, 0.35, a), mel(-0.3, -1.0, a)], bd: [mel(-0.3, -0.95, a), mel(0.1, 0.3, a), mel(-0.3, -1.0, a)] });
      return [come(c, P, ry, saisir(P, ry, EC, q, { d: [VITRE[0] - 0.05, VITRE[1] + 0.35, VITRE[2] + 0.05] }, b), F("grand", b > 0.5 ? "haut" : "inquiet", b > 0.5 ? "o" : "pince", [-0.6, b > 0.5 ? 0.3 : -0.3])), ...joueurs(c, 0, undefined, (i) => i !== 1)];
    }
    case "trois": {
      const S3: Style[] = [{ peau: "#C88A5A", poil: "#2A1C18", coupe: "tresses", tenue: "salopette", haut: "#FFD23E", bas: "#3E6AC8", pied: "#F2EEE6", c2: "#FFFFFF", c3: "#FF5CA8" }, { peau: "#F2C49C", poil: "#C8702E", coupe: "petard", tenue: "tshirt", haut: "#E8455A", bas: "#3A4A6E", pied: "#F2EEE6", c2: "#FFFFFF", bras: true }, { peau: "#8A5A3A", poil: "#1E1620", coupe: "degrade", tenue: "pull", haut: "#7AD0FF", bas: "#4A3A5E", pied: "#F2EEE6", c2: "#FFFFFF" }];
      return RANG.map((r, i) => { const ec = [0.78, 0.8, 0.82][i], P = r.j, k = k01(T, e.mains[i] - 0.22, e.mains[i]), a = k01(T, e.lumieres[i], e.lumieres[i] + 0.3), q = sta(T, P, RYJ, ec, { torse: 0.08, tete: [0.45 - 0.2 * a, 0.12 - 0.2 * a, 0], bg: [-0.2 - 0.3 * a, 0.12, -0.3], bd: [-1.7, 0.1, -0.5] }, i * 2); return acteur(`enfant${i}`, P, RYJ, ec, saisir(P, RYJ, ec, q, { d: [r.vitre[0], r.vitre[1] + 0.02, r.vitre[2]] }, k), S3[i], a > 0.4 ? F("grand", "haut", "o", [-0.6, -0.2]) : F("bas", "plat", "pince", [-0.2, 0.4])); });
    }
    // 2. des petits
    case "petits": { const k = k01(T, e.donne1 - 0.4, e.donne1 - 0.12), a = k01(T, e.avale1, e.avale1 + 0.15), P: V3 = [PJ[0], 0, PJ[2]], q = sta(T, P, RYJ, EC, { torse: 0.03, tete: [0.42, mel(0.16, -0.06, k01(T, e.donne1 + 0.2, e.avale1)), 0.05], bg: [mel(-0.1, -0.75, a), mel(0.1, 0.45, a), mel(-0.15, -1.1, a)], bd: [-1.2, 0.1, -0.4] }); return [come(c, P, RYJ, saisir(P, RYJ, EC, q, { d: [VITRE[0], VITRE[1] + 0.02, VITRE[2]] }, k), F(a > 0.5 ? "normal" : "bas", a > 0.5 ? "haut" : "plat", "sourire", [-0.6, a > 0.5 ? -0.1 : 0.2])), ...joueurs(c, 0, undefined, (i) => i !== 1)]; }
    case "mardi": case "maths": case "brocoli": {
      const i = p === "mardi" ? 0 : p === "maths" ? 1 : 2, P = ([[1.16, 0, 1.36], [1.04, 0, 1.14], [1.1, 0, 1.28]] as V3[])[i], ry = [-0.62, -0.5, -0.7][i], a = k01(T, e.jette[i] - 0.05, e.jette[i] + 0.16), M = PAUMES[i], arme = fen(T, e.jette[i] - 0.22, e.jette[i] - 0.06, e.jette[i], e.jette[i] + 0.1);
      const q = sta(T, P, ry, EC, { torse: 0.02 + 0.08 * a, roulis: [0, -0.05, 0.05][i], tete: [[0.25, 0.42, 0.42][i] - 0.2 * a, [0.2, 0.1, 0.0][i] - 0.12 * a, [0.1, -0.1, 0.12][i]], bg: ([[-0.1, 0.1, -0.2], [-0.3, 0.55, -1.7], [-0.75, 0.35, -1.3]] as Mb[])[i], bd: [-1.2, 0.1, -0.4] }, i);
      const s = saisir(P, ry, EC, q, { d: [M[0] + 0.06 * arme, M[1] - 0.16 * arme + 0.02 * Math.sin(T * 5), M[2] + 0.03] });
      return [come(c, P, ry, mixP(s, { ...q, bd: [-1.95, -0.25, -0.12] }, a), [F("bas", "plat", "pince", [-0.4, 0.2]), F("grand", "inquiet", "force", [-0.5, 0], ["joues", "sueur"]), F("plisse", "colere", "langue", [-0.4, 0])][i]), ...joueurs(c, 0, undefined, (n) => n !== 5 && n !== 1)];
    }
    case "debarras": { const P: V3 = [1.04, 0, 1.24], ry = -0.6, w = Math.sin(T * 13), l = k01(T, e.c("debarras") - 0.05, e.c("debarras") + 0.22); return [come(c, P, ry, sta(T, P, ry, EC, { torse: -0.03, roulis: 0.03 * w, tete: [0.3, 0.0, 0.1 + 0.04 * w], bg: [mel(-1.0, -2.55, l), 0.42 + 0.16 * w * l, -0.4 - 0.25 * w * l], bd: [0.25, 0.5, -1.5] }), F("joie", "haut", "rire", [0, 0], ["joues"])), ...joueurs(c, 0, undefined, (i) => i !== 5 && i !== 1)]; }
    // 3. le record : Naël est là, à la borne d'à côté
    case "joue": case "score": return [come(c, PJ, RYJ, joue(T, 1, [0.4, -0.05 + h(9, 0.03), h(5.5, 0.06)]), F(p === "score" ? "grand" : "normal", "colere", p === "score" ? "force" : "langue", [-0.75, -0.25], ["joues"])), naelJoue(c), ...joueurs(c, 0, undefined, (i) => i !== 5)];
    case "demande": { const s = k01(T, e.fige3, e.fige3 + 0.2), a = k01(T, e.penche - 0.05, e.penche + 0.4); return [come(c, PJ, RYJ, joue(T, 1 - s, [mel(0.4, 0.34, s), mel(-0.05, -0.2, a), 0.08 * a], mel(0.06, -0.07, a)), a > 0.4 ? F("grand", "haut", "o", [-0.7, -0.4]) : F("grand", "inquiet", "pince", [-0.7, -0.3])), naelJoue(c), ...joueurs(c, 0, undefined, (i) => i !== 5)]; }
    // 4. oui
    case "doigt": {
      const k = k01(T, e.appuie - 0.16, e.appuie), u = (T - e.c("doigt")) / Math.max(0.1, e.appuie - e.c("doigt")), N = surPupitre(NON_L), x = 0.5 + 0.5 * Math.cos(borne(u) * PI * 2), b = sta(T, PJ, RYJ, EC, { torse: 0.1, tete: [0.4, 0.22, 0.06], bg: [-0.5, 0.3, -1.2] });
      const m: V3 = [mel(mel(N[0], OUI[0], x), OUI[0], k), OUI[1] + mel(0.2, 0.03, k), mel(mel(N[2], OUI[2], x), OUI[2], k)]; return [come(c, PJ, RYJ, saisir(PJ, RYJ, EC, b, { d: m }), F("bas", k > 0.6 ? "haut" : "inquiet", k > 0.6 ? "rire" : "pince", [-0.3, 0.5], k > 0.6 ? ["joues"] : ["sueur"])), naelJoue(c)];
    }
    case "oui": { const k = k01(T, e.sort + 0.05, e.haut); return [come(c, PJ, RYJ, joue(T, 1, [0.36, -0.12, h(6, 0.05)]), F("grand", "colere", "rire", [-0.8, -0.35], ["joues"])), naelJoue(c, { tete: [mel(0.05, -0.4, k), mel(0.2, -0.42, k), 0.06 * k], torse: mel(0.05, -0.05, k), bg: [mel(-0.78, -0.5, k), 0.08, -0.85], bd: [mel(-0.78, -0.55, k), 0.08, -0.85] }, F("grand", "haut", "o", [-0.3, -0.5])), ...joueurs(c, 0, undefined, (i) => i !== 5)]; }
    // 5. record battu ; le garçon d'à côté ; « On se connaît ? »
    case "battu": case "lumieres": {
      const t0 = [e.saut, e.saut + 0.86, e.saut + 1.7, e.saut + 2.5], n = Math.max(0, t0.filter((x) => T > x - 0.3).length - 1), b = bond(T, t0[n], p === "battu" ? 0.62 : 0.42), P: V3 = [PJ[0] + 0.24, b.y, PJ[2] + 0.12], ry = mel(RYJ, -0.35, k01(T, e.battu, e.battu + 0.35)), w = h(12, 0.12), sol: V3 = [P[0], 0, P[2]];
      const q = flechit(sol, ry, EC, sta(T, sol, ry, EC, { torse: -0.06, tete: [0.1, -0.16, w * 0.6], bg: [-2.75 + w, 0.42, -0.35 - w], bd: [-2.75 - w, 0.42, -0.35 + w] }), b.plie); return [come(c, P, ry, q, F("joie", "haut", "rire", [0, 0], ["joues"]), { etat: { enLair: b.y > 0.01 } }), naelJoue(c, { tete: [mel(0.05, -0.55, k01(T, e.battu, e.battu + 0.3)), 0.0, 0.08], bg: [-0.72, 0.1, -1.0], bd: [-0.72, 0.1, -1.0] }, F("joie", "haut", "rire", [-0.2, 0], ["joues"])), ...joueurs(c, 0.55 * k01(T, e.battu + 0.2, e.battu + 0.6), [0.9, 2.0, 0], (i) => i !== 5)];
    }
    case "crie": case "inconnu": case "pasri": {
      const a = k01(T, e.tourne5, e.tourne5 + 0.4), PC: V3 = [1.12, 0, 0.5], rc = mel(-0.35, 0.42, a), m = suit(tj.accourt, T, EN), b = bond(T, e.epaule - 0.62, 0.38), main = k01(T, e.epaule - 0.16, e.epaule + 0.06) * (1 - k01(T, e.tombe, e.tombe + 0.5)), gel = k01(T, e.silence, e.silence + 0.35), w = h(12, 0.1) * (1 - a), fete = 1 - a, fg = fete * (1 - k01(T, e.epaule - 0.4, e.epaule - 0.05));
      // Côme : il fête, il se retourne, poli
      const tC = vers(PC, rc, EC, [2.68, 2.0, 0.35], T, 0, 0, 0.5), qc = sta(T, PC, rc, EC, { torse: 0, tete: [mel(0.1, tC[0], a), mel(-0.12, tC[1], a), 0.1 * a], bg: [mel(-0.15, -2.7 + w, fg), mel(0.12, 0.42, fg), mel(-0.2, -0.4, fg)], bd: [mel(-0.12, -2.7 - w, fete), mel(0.1, 0.42, fete), mel(-0.2, -0.4, fete)] });
      const cf = a < 0.5 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : p === "inconnu" ? F("normal", "haut", "doux", [0.7, 0]) : F("grand", "inquiet", "pince", [0.6, 0]);
      // Naël : il accourt, saute, lui prend l'épaule, crie son nom ; son sourire tombe
      const saute = !m.enMarche && b.y > 0, PN: V3 = [m.p[0], m.p[1] + (T > e.epaule - 0.7 && T < e.epaule + 0.2 ? b.y : 0), m.p[2]], rn = mel(m.ry, -0.42, gel), tN = vers(PN, rn, EN, [PC[0], 2.05, PC[2]], T, 2, 0, 0.42), libre: Pose = m.enMarche ? m.pose : sta(T, [PN[0], 0, PN[2]], rn, EN, {}, 2), tombe = k01(T, e.tombe, e.tombe + 0.45);
      let qn: Pose = { ...libre, torse: mel(libre.torse ?? 0, mel(0.02, 0.09, tombe), gel), tete: m.enMarche ? [0.35, -0.05, 0] : [tN[0], tN[1] + 0.12 * tombe, 0.05 * (1 - tombe)], bg: m.enMarche ? libre.bg : mel3b([-0.7 + 1.4 * h(11, 0.1), 0.35, -0.9], [0.04, 0.08, -0.12], tombe) };
      if (!m.enMarche) qn = saisir(PN, rn, EN, { ...qn, bd: [0.0, 0.08, -0.15] }, { d: [PC[0] + 0.52, 1.74 + 0.02 * h(10, 1) * (1 - gel), PC[2] - 0.06] }, main);
      const nf = T < e.silence ? F("joie", "haut", "rire", [-0.2, 0], ["joues"]) : p === "inconnu" ? F("grand", "haut", T > e.silence + 0.75 ? "sourire" : "rire", [-0.7, 0], ["joues"]) : T < e.tombe ? F("grand", "haut", "sourire", [-0.6, 0]) : T < e.tombe + 0.35 ? F("grand", "inquiet", "pince", [-0.6, 0]) : F("grand", "triste", "triste", [T > e.regard ? -0.95 : -0.5, T > e.regard ? -0.35 : 0.15]);
      return [come(c, PC, rc, qc, cf, { etat: { touche: ["nael"], recule: true } }), nael(c, PN, rn, qn, nf, { etat: { touche: ["come"], enLair: saute, recule: true } }), ...joueurs(c, 0.4 * (1 - k01(T, e.silence, e.silence + 0.6)), [0.9, 2, 0], (i) => i !== 5 && i !== 7)];
    }
    case "regarde": case "pixels": case "compris": {
      // il s'est avancé vers l'écran ; Côme, derrière lui, ne comprend pas
      const PN: V3 = p === "regarde" ? [1.14, 0, 0.5] : [1.25, 0, 0.6], PC: V3 = p === "pixels" ? [4.9, 0, 0.4] : p === "regarde" ? [2.5, 0, -0.25] : [2.79, 0, 0.5], u = p === "compris" ? k01(T, e.versCome, e.versCome + 0.45) : 0, rn = mel(-0.5, 0.42, u), s = p === "compris" ? k01(T, e.comprend, e.comprend + 0.5) : 0, l = p === "pixels" ? k01(T, e.a("pixels", 0.25), e.a("pixels", 0.6)) : p === "compris" ? 1 - u : 0;
      const tS = vers(PN, rn, EN, ECRAN, T, 2, 0, 0.5), tN = vers(PN, rn, EN, [PC[0], 2.0, PC[2]], T, 2, 0, 0.34), qn = sta(T, PN, rn, EN, { torse: mel(-0.03, 0.03, u), tete: [mel(tS[0], tN[0], u), mel(tS[1] - 0.06, tN[1] - 0.04 * s, u), 0.1 * s], bg: [mel(mel(-0.1, -0.3, s), -1.0, l), 0.08, mel(mel(-0.2, -0.5, s), -0.9, l)], bd: [-0.08, 0.06, -0.12] }, 2);
      const rc = -0.42, k = p === "regarde" ? k01(T, e.regard + 0.35, e.regard + 0.8) : 1 - u, tE = vers(PC, rc, EC, ECRAN, T, 0, 0, 0.35), tV = vers(PC, rc, EC, [PN[0], 2.0, PN[2]], T, 0, 0, 0.35), qc = sta(T, PC, rc, EC, { tete: [mel(tV[0], tE[0], k), mel(tV[1], tE[1], k), 0.12 * u], bg: [mel(-0.15, -0.5, u), mel(0.12, 0.35, u), mel(-0.3, -1.0, u)], bd: [mel(-0.15, -0.1, u), mel(0.12, 0.03, u), mel(-0.3, -0.3, u)] });
      return [nael(c, PN, rn, qn, p === "regarde" ? F("grand", "inquiet", "pince", [-0.8, -0.5]) : p === "pixels" ? F("grand", "triste", l > 0.4 ? "o" : "pince", [-0.8, -0.45], [], 1) : u < 0.5 ? F("grand", "triste", "pince", [-0.8, -0.35], [], 1) : F("normal", "triste", s > 0.5 ? "doux" : "pince", [0.6, 0], s > 0.5 ? ["joues"] : [], 1)), come(c, PC, rc, qc, F("grand", "inquiet", u > 0.5 ? "pince" : "ferme", [-0.6, k > 0.5 ? -0.35 : 0])), ...joueurs(c, 0, undefined, (i) => i !== 5)];
    }
    // 7. « Bouge pas. » Il s'assoit, il paye, une heure
    case "bouge": {
      const PC: V3 = [2.72, 0, 0.4], PN: V3 = [1.14, 0, 0.62], rc = -0.42, rn = 0.42, k = k01(T, e.main7, e.main7 + 0.3), r = k01(T, e.reste, e.reste + 0.25), q = sta(T, PN, rn, EN, { torse: 0.04, tete: [...vers(PN, rn, EN, [PC[0], 2.0, PC[2]], T, 1, 0, 0.32)], bg: [mel(-0.2, -1.1, r), mel(0.1, -0.32, r), mel(-0.2, -1.1, r)], bd: [-0.1, 0.1, -0.2] }, 1);
      return [nael(c, PN, rn, saisir(PN, rn, EN, q, { g: [PC[0] - 0.46, 1.72, PC[2] + 0.04] }, k * (1 - r)), F("normal", "triste", "doux", [0.4, 0], ["joues"]), { etat: { touche: ["come"] } }), come(c, PC, rc, sta(T, PC, rc, EC, { tete: vers(PC, rc, EC, [PN[0], 2.05, PN[2]], T, 0, 0, 0.35), bg: [-0.2, 0.15, -0.35], bd: [0.06, 0.02, -0.1] }), F("grand", "inquiet", "pince", [-0.4, 0]), { etat: { touche: ["nael"] } }), ...joueurs(c, 0, undefined, (i) => i !== 5)];
    }
    case "assis": {
      const s = k01(T, e.assis - 0.12, e.assisF), m1 = k01(T, e.manche, e.manche2), po = k01(T, e.manche2 + 0.02, e.pose), D: V3 = [TAB[0], 0, TAB[2]], deb = sta(T, D, RYJ, EN, { torse: 0.02, tete: [0.6, 0.0, 0], bg: LOIN_BAS, bd: LOIN_BAS }, 1);
      const a0: Pose = { ...assisSur(T, H_TAB, EN, 1), tete: [mel(0.55, 0.42, po), mel(0.24, 0.05, k01(T, e.sort7, e.sort7 + 0.3)), 0.04], torse: 0.06 }, man = m1 > 0 && po < 1, sq0 = squelette(D, RYJ, { ...a0, bd: [-0.95, 0.62, -1.62] }, EN), pr = pt(sq0.coudeD, [0.12, mel(-0.36, -0.02, m1), 0.16]);
      let q: Pose = { ...a0, bg: [-0.42, 0.1, -0.75], bd: mel3b([-0.7, 0.1, -0.8], [-0.95, 0.62, -1.62], k01(T, e.manche - 0.25, e.manche)) }; if (man) q = saisir(D, RYJ, EN, q, { g: pr }, k01(T, e.manche - 0.2, e.manche) * (1 - po)); q = saisir(D, RYJ, EN, q, { d: [VITRE[0], VITRE[1] + 0.02, VITRE[2]] }, po);
      return [nael(c, D, RYJ, mixP(deb, q, s), F(T > e.sort7 - 0.2 ? "normal" : "bas", "doux", "sourire", [-0.5, T > e.sort7 - 0.2 ? -0.1 : 0.3], ["joues"]), { m: Math.max(0.001, m1), posture: s > 0.5 ? "assis" : "debout", etat: { saisit: ["tabouret", "pupitre"], recule: true } }), attend(c, 0), ...joueurs(c, 0, undefined, (i) => i !== 5)];
    }
    case "h1": case "h2": case "h3": case "h4": {
      const i = Number(p[1]) - 1, f = [F("normal", "haut", "sourire", [-0.6, -0.1], ["joues"]), F("normal", "doux", "doux", [-0.6, -0.1]), F("bas", "plat", "ferme", [-0.5, 0.2]), F("bas", "triste", "doux", [-0.4, 0.3], ["cernes"])][i], w = h(9 + i, 0.05);
      return [nael(c, TAB, RYJ, assisN(T, { torse: 0.05 + 0.03 * i, roulis: 0.6 * w, tete: [0.44, 0.02 + 0.07 * i, w], bg: [-0.42 + w, 0.1, -0.75] }), f, { m: 1, posture: "assis", etat: { saisit: ["tabouret", "pupitre"] } }), attend(c, i + 1), ...joueurs(c, 0, undefined, (n) => (i < 2 ? n !== 5 : n === 0 || n === 9 || n === 14))];
    }
    // 8. elle rend tout
    case "tousse": { const s = k01(T, e.cale, e.cale + 0.25); return [nael(c, TAB, RYJ, assisN(T, { torse: -0.04 * s, tete: [0.42, -0.1 * s, 0], bg: [mel(-0.42, -0.75, s), mel(0.1, 0.35, s), mel(-0.75, -1.0, s)] }), F("grand", "haut", s > 0.6 ? "o" : "pince", [-0.6, -0.2]), { m: 1, posture: "assis", etat: { saisit: ["tabouret", "pupitre"] } }), come(c, ATTENTE, -0.75, sta(T, ATTENTE, -0.75, EC, { torse: -0.05 * s, tete: [0.12, -0.08, 0], bg: [-0.3 - 0.5 * s, 0.25, -0.7], bd: [-0.3 - 0.5 * s, 0.25, -0.7] }), F("grand", "haut", s > 0.6 ? "o" : "pince", [-0.5, -0.1])), ...joueurs(c, 0.35 * s, [-1.3, 2, 0], (i) => i !== 5)]; }
    case "effet": case "poitrine": {
      const k = k01(T, e.jaillit + 0.1, e.jaillit + 0.7), m = k01(T, e.entrent + 0.1, e.entrent + 0.6), fin = k01(T, e.entrentF - 0.4, e.entrentF), ry = mel(-0.75, -0.18, k), tour = Math.sin((T - e.jaillit) * 1.9) * 0.42 * (1 - m);
      const b = sta(T, ATTENTE, ry, EC, { torse: mel(-0.02, -0.08, k) + 0.05 * m, roulis: 0.03 * Math.sin(T * 2.1), tete: [mel(0.1, -0.1 + tour, k), mel(mel(-0.06, -0.24, k), 0.06, m), 0.05 * Math.sin(T * 1.6)], bg: [mel(-0.7, mel(-0.75, -0.95, m), k), mel(0.3, mel(0.78, 0.1, m), k), mel(-0.8, mel(-0.45, -1.75, m), k)], bd: [mel(-0.7, mel(-0.75, -0.95, m), k), mel(0.3, mel(0.78, 0.1, m), k), mel(-0.8, mel(-0.45, -1.75, m), k)] });
      const cf = m < 0.4 ? F("grand", "haut", T < e.jaillit + 1.0 ? "o" : "rire", [tour * 1.2, -0.3], ["joues"]) : fin < 0.5 ? F("ferme", "triste", "doux", [0, 0], ["joues"], 1) : F("grand", "triste", "o", [-0.6, 0], ["joues"], 2);
      const tn = k01(T, e.jaillit + 0.2, e.jaillit + 0.7); const to = squelette(ATTENTE, ry, b, EC).torse; return [come(c, ATTENTE, ry, saisir(ATTENTE, ry, EC, b, { g: pt(to, [0.1, 0.66, 0.4]), d: pt(to, [-0.14, 0.52, 0.42]) }, m), cf), nael(c, TAB, RYJ, assisN(T, { torse: -0.02, tete: [mel(0.42, 1.05, tn), mel(-0.1, -0.16, tn), 0.05], bg: [-0.55, 0.15, -0.9] }, 1 - tn * 0.999), F("grand", "haut", "sourire", [0.2, -0.3], ["joues"]), { m: 1, posture: "assis", etat: { saisit: ["tabouret", "pupitre"] } }), ...joueurs(c, k, [ATTENTE[0], 3.4, ATTENTE[2]], (i) => i !== 5)];
    }
    case "nael": { const m = suit(tj.court, T, EC, () => 0, { amp: 1.2 }), a = k01(T, tj.court.t1 - 0.2, tj.court.t1 + 0.1); return [come(c, m.p, m.ry, { ...m.pose, torse: (m.pose.torse ?? 0) + 0.06, tete: [0.1, -0.02, 0], bg: mel3b(m.pose.bg, [-1.25, 0.32, -0.5], a), bd: mel3b(m.pose.bd, [-1.15, 0.2, -0.55], a) }, F("joie", "haut", "rire", [-0.3, 0], ["joues"], 2)), nael(c, TAB, RYJ, assisN(T, { torse: 0.12, tete: [0.3, 0.26, 0.04], bg: [-0.42, 0.1, -0.75] }), F("bas", "plat", "ferme", [-0.3, 0.4]), { m: 1, posture: "assis", etat: { saisit: ["tabouret", "pupitre"] } }), ...joueurs(c, 0.3, [2, 2.4, 0.5], (i) => i !== 5)]; }
    // 9. poliment
    case "retourne": case "connait": {
      const PC: V3 = [2.0, 0, 0.62], rc = -0.5, r = k01(T, e.seTourne, e.seTourne + 0.6), u = k01(T, e.debout9 - 0.05, e.debout9 + 0.45), DN: V3 = [TAB[0] + 0.12 * u, 0, TAB[2] + 0.42 * u], rn = mel(RYJ, 0.66, r), su = k01(T, e.sourit, e.sourit + 0.3), a = { ...assisSur(T, H_TAB, EN, 1), torse: 0.06, bd: [-0.7, 0.1, -0.8] as Mb, bg: [-0.6, 0.1, -0.8] as Mb, tete: [mel(0.42, 0.15, r), mel(0.2, -0.02, r), 0] as [number, number, number] }, b = sta(T, DN, rn, EN, { tete: [...vers(DN, rn, EN, [PC[0], 2.0, PC[2]], T, 1, 0, 0.4)].map((x, i) => (i === 2 ? 0.1 * su : x)) as [number, number, number], bg: [mel(-0.1, 0.0, su), 0.08, -0.16], bd: [mel(-0.1, -0.2, su), 0.1, -0.4] }, 1);
      const att = k01(T, e.sourit + 0.35, e.sourit + 1.2); return [nael(c, DN, rn, mixP(a, b, u), su < 0.5 ? F("normal", "haut", "ferme", [0.4, 0]) : F("normal", "haut", p === "connait" ? "sourire" : "sourire", [0.4, 0]), { m: 1, posture: u > 0.5 ? "debout" : "assis", etat: { saisit: ["tabouret", "pupitre"], recule: true, glisse: true } }), come(c, PC, rc, sta(T, PC, rc, EC, { torse: 0.02 + 0.05 * att, tete: vers(PC, rc, EC, [DN[0], 2.05, DN[2]], T, 0, 0, 0.32), bg: [mel(-1.0, -0.15, att), mel(0.3, 0.1, att), mel(-0.6, -0.2, att)], bd: [mel(-0.9, -0.12, att), mel(0.2, 0.1, att), mel(-0.6, -0.2, att)] }), att < 0.4 ? F("joie", "haut", "rire", [-0.3, 0], ["joues"], 2) : F("grand", "triste", p === "connait" ? "pince" : "sourire", [-0.4, 0], ["joues"], 2)), ...joueurs(c, 0, undefined, (i) => i === 0 || i === 9 || i === 14)];
    }
    // 10. les siens
    case "paye": { const a = k01(T, e.paye, e.paye + 0.4); return [nael(c, TAB, RYJ, assisN(T, { torse: 0.06, tete: [0.44, mel(0.22, -0.02, a), 0.05], bg: [-0.42, 0.1, -0.75] }), a < 0.5 ? F("bas", "doux", "doux", [-0.4, 0.3], ["joues"]) : F("normal", "triste", "doux", [-0.6, -0.1], ["joues"], 1), { m: 1, posture: "assis", etat: { saisit: ["tabouret", "pupitre"] } }), ...joueurs(c, 0, undefined, (i) => i !== 5)]; }
    case "sien": case "pansements": {
      const PN: V3 = [1.14, 0, 0.5], PC: V3 = [2.68, 0, 0.6], rn = 0.52, rc = -0.42, a = k01(T, e.voit, e.voit + 0.35), b = k01(T, e.sien - 0.2, e.sien + 0.25), lev = p === "pansements" ? 1 : b, fr = k01(T, e.c("sien") - 0.1, e.c("sien") + 0.4);
      const qn = sta(T, PN, rn, EN, { tete: [0.28, mel(0.0, 0.14, lev), 0.07], bg: [-0.12, 0.1, -0.2], bd: [mel(-0.35, -0.92, fr), 0.16, mel(-1.0, -1.35, fr)] }, 1), sq = squelette(PC, rc, sta(T, PC, rc, EC), EC), tb = vers(PC, rc, EC, [PN[0] - 0.1, 1.35, PN[2] + 0.35], T, 0, 0, 0.5); void sq;
      const qc = sta(T, PC, rc, EC, { torse: 0.03, tete: [mel(mel(0.05, tb[0], a), 0.08, b), mel(mel(0.05, 0.22, a), 0.4, b), 0.05 * b], bd: [mel(-0.2, -0.95, lev), 0.14, mel(-0.3, -1.4, lev)], bg: [mel(-0.15, -0.55, lev), 0.02, mel(-0.2, -1.2, lev)] });
      return [nael(c, PN, rn, qn, F("normal", "haut", p === "pansements" ? "doux" : "sourire", [0.4, p === "pansements" ? 0.1 : 0]), { m: 1 }), come(c, PC, rc, qc, b < 0.5 ? F(a > 0.5 ? "bas" : "grand", "triste", "pince", [-0.4, a > 0.5 ? 0.4 : 0], [], 1) : F("bas", "triste", "triste", [-0.1, 0.5], [], 2)), ...joueurs(c, 0, undefined, (i) => i === 0 || i === 9 || i === 14)];
    }
    // 11. « Salut. Moi, c'est Côme. »
    case "tend": case "cabanes": {
      const PN: V3 = [1.14, 0, 0.5], PC: V3 = [2.42, 0, 0.6], rn = 0.85, rc = -0.62, es = fen(T, e.essuie, e.essuie + 0.22, e.tend - 0.18, e.tend + 0.04), te = k01(T, e.tend, e.tend + 0.35), pr = k01(T, e.prend - 0.35, e.prend), J: V3 = [1.62, 1.36 + 0.06 * Math.sin((T - e.prend) * 11) * fen(T, e.prend, e.prend + 0.1, e.prend + 1.2, e.prend + 1.6), 0.98];
      const qc = sta(T, PC, rc, EC, { torse: 0.04, tete: [mel(0.1, -0.06, te), mel(0.16, 0.0, te), -0.05 * es + 0.05 * te], bg: [-0.12, 0.1, -0.25], bd: [-0.15, 0.1, -0.3] }), jo = pt(squelette(PC, rc, qc, EC).tete, [0.5, 0.16, 0.34 + 0.05 * Math.sin(T * 14)]); let q1 = saisir(PC, rc, EC, qc, { g: jo }, es); q1 = saisir(PC, rc, EC, q1, { d: [J[0] + 0.1 * (1 - pr), J[1], J[2]] }, te);
      const hes = fen(T, e.salut + 0.05, e.salut + 0.3, e.prend - 0.45, e.prend - 0.3), qn = sta(T, PN, rn, EN, { torse: 0.02 + 0.03 * pr, tete: [0.0, mel(mel(0.02, 0.24, hes), -0.02, pr), 0.09 * pr], bg: [-0.1, 0.1, -0.2], bd: [mel(-0.15, -0.5, hes), 0.12, mel(-0.3, -1.0, hes)] }, 1), rit = k01(T, e.dit11 + 0.04, e.dit11 + 0.3);
      return [nael(c, PN, rn, saisir(PN, rn, EN, qn, { d: [J[0] - 0.05, J[1] + 0.02, J[2]] }, pr), rit > 0.5 ? F("joie", "haut", "rire", [0.3, 0], ["joues"]) : pr > 0.5 ? F("normal", "haut", "sourire", [0.4, 0], ["joues"]) : hes > 0.4 ? F("bas", "haut", "pince", [0.3, 0.4]) : F("normal", "haut", "doux", [0.4, 0]), { m: 1, etat: { touche: ["come"] } }), come(c, PC, rc, q1, es > 0.3 ? F("ferme", "triste", "doux", [0, 0], ["joues"], 1) : F("normal", p === "cabanes" ? "haut" : "doux", "sourire", [-0.4, 0], ["joues"], p === "cabanes" ? 0 : 1), { etat: { touche: ["nael"] } }), ...joueurs(c, 0, undefined, (i) => i === 0 || i === 9 || i === 14)];
    }
    // 12. et toi ? Le jardin, le seau sur la tête
    case "jardin": {
      const u = T - e.c("jardin"), coup = (x: number) => Math.max(0, Math.sin(x * PI * 2.3)) ** 3, tb = k01(T, e.tombe12, e.tombe12 + 0.14), r = k01(T, e.rit12 - 0.15, e.rit12 + 0.15), m = coup(u) * (1 - tb), bout: V3 = [PLANCHE[0] - 0.34, PLANCHE[1] + 0.13, PLANCHE[2] - 0.04], q0 = sta(T, J_COME, 0.3, EC, { torse: 0.02, tete: [-0.2 - 0.05 * r, -0.03 + 0.05 * m, -0.05 + 0.06 * r], bd: [mel(-0.35, -0.55, r), 0.2, mel(-0.6, -0.9, r)], bg: [-1.3, 0.1, -0.6] }), n0 = sta(T, J_NAEL, -0.34, EN, { torse: 0.03 - 0.02 * m, tete: [0.24 + 0.04 * r, 0.03 + 0.06 * m, 0.06 + 0.08 * r], bg: [mel(-0.35, -0.6, r), 0.25, -0.7], bd: [-1.3, 0.1, -0.6] }, 2);
      const seau = (coul: string) => (L: ListeO, sq: ReturnType<typeof squelette>) => { const M = tr(sq.tete, [0, 0.98, -0.02], [-0.1, 0, 0.06]); cy(L, [0, 0.12, 0], [0.86, 0.46, 0.86], coul, "lisse", undefined, M, undefined, false); cy(L, [0, -0.1, 0], [0.98, 0.09, 0.98], coul, "lisse", undefined, M, undefined, false); cy(L, [0, 0.36, 0], [0.7, 0.05, 0.7], coul, "lisse", undefined, M, undefined, false); };
      return [come(c, J_COME, 0.3, saisir(J_COME, 0.3, EC, q0, { g: bout }, 1 - 0.75 * tb), r > 0.5 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("normal", "haut", "sourire", [0, 0], ["joues"]), { plus: seau("#3E9BFF") }), nael(c, J_NAEL, -0.34, saisir(J_NAEL, -0.34, EN, n0, { d: [PLANCHE[0] + 0.36, PLANCHE[1] + 0.32 + 0.42 * m, PLANCHE[2] - 0.36] }, 1 - 0.7 * tb), r > 0.5 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("normal", "colere", "langue", [-0.3, 0], ["joues"]), { m: 1, plus: (L, sq) => { seau("#FFD23E")(L, sq); const D = tr(sq.coudeD, [0, -0.46, 0.04]); cy(L, [0, -0.17, 0], [0.07, 0.5, 0.07], "#A8703A", "bois", undefined, D, undefined, false); bx(L, [0, -0.42, 0], [0.16, 0.16, 0.36], "#8A94A4", "metal", undefined, D, undefined, false); } })];
    }
    case "mini1": { const P: V3 = [1.12, 0, 1.55], ry = -0.4, q = sta(T, P, ry, EC, { torse: -0.03, tete: [0.28, -0.03, 0.1], bg: [-0.2, 0.2, -0.4], bd: [-1.2, 0.1, -0.5] }); return [come(c, P, ry, saisir(P, ry, EC, q, { d: [0.62, 1.52, 2.05] }), F("grand", "inquiet", "sourire", [-0.35, 0], ["joues"]))]; }
    case "mini2": return [];
    default: return [];
  }
}
const mel3b = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
/** Côme attend, dans une posture différente à chaque image de l'heure qui passe. */
function attend(c: C, i: number): ActeurM {
  const T = c.T, P: V3 = [ATTENTE[0], 0, ATTENTE[2]], ry = -0.7;
  if (i === 0) return come(c, P, ry, sta(T, P, ry, EC, { tete: vers(P, ry, EC, [TAB[0], 1.6, TAB[2] + 0.3], T, 0, 0.2, 0.8), bg: [-0.15, 0.12, -0.3], bd: [-0.15, 0.12, -0.3] }), F("grand", "inquiet", "pince", [-0.4, 0.1]));
  if (i === 1) return come(c, P, ry, sta(T, P, ry, EC, { torse: -0.03, tete: [0.12, -0.05, 0.06], bg: [-0.85, -0.45, -1.65], bd: [-0.8, -0.42, -1.6] }), F("normal", "haut", "pince", [-0.5, -0.1]));
  if (i === 2) return come(c, P, -0.5, sta(T, P, -0.5, EC, { torse: 0.04, tete: [0.0, -0.2, 0.14], bg: [0.22, 0.5, -1.5], bd: [0.22, 0.5, -1.5] }), F("plisse", "haut", "o", [0, 0]));
  if (i === 3) { const h = 0.02, A = tr(null, P, [0, -0.62, 0]); void A; return come(c, P, -0.62, { ...assisSur(T, h, EC, 0), jg: [-1.95, 0.18, 1.15], jd: [-1.95, 0.18, 1.15], pg: undefined, pd: undefined, torse: 0.16, tete: [0.02, 0.0, 0.12], bg: [-1.05, -0.05, -0.9], bd: [-1.05, -0.05, -0.9] }, F("plisse", "plat", "ferme", [-0.4, 0]), { posture: "assis" }); }
  return come(c, P, ry, sta(T, P, ry, EC, { torse: 0.02, tete: [0.12, 0.0, -0.05], bg: [-0.15, 0.12, -0.3], bd: [-1.45, 0.05, -0.12] }), F("joie", "haut", "rire", [-0.4, 0], ["joues"]));
}
export { personnage };
void alea; void G; void FENTE; void sp;
