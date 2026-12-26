/** « Règle n°38 » (regle-cle) — les gens : Elio (qui raconte), le petit garçon de l'ancienne maison, la prof, le monsieur, les parents, la rue et l'école. Chaque geste part d'un mot ; toute pose se fond, rien ne saute. PUR. */
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { debout, type Pose } from "../fleurs/poses";
import { assisSur, bond, flechit, lancer, mixP, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { BUS, E, EE, EMO, EP, EPR, HL, HN, HR, HV, LITA, LITN, MINI, PAN, PI, POU, PSE, RAD, alea, borne, clac, fen, garde, k01, lisse, mel, parle, passe, planDe, sursaut, t, toc, trajet, type Donnees, type V3 } from "./histoire";
import { B, POIGNEE, S, TU, Y, carton, cle, creux, mains, plateau as PLAT, pt, tr, type Main } from "./objets";
import type { ListeO } from "./outils";
import { XE, pointPorte, zElio } from "./portes";

// ------------------------------------------------------------------ Styles
export const PEAU_E = "#EDB98E", PEAU_P = "#8E5C3E";
const ELIO_J: Style = { peau: PEAU_E, poil: "#6A3E22", coupe: "boucles", iris: "#4E8A46", tenue: "veste", haut: "#FFC42E", bas: "#3E5E92", pied: "#E2503A", c2: "#FFF6E4", semelle: "#FFFFFF", mhaut: "tissu" };
const ELIO_N: Style = { ...ELIO_J, tenue: "pyjama", haut: "#F2703A", bas: "#F2703A", c2: "#FFE9C4", pied: "#FFE9C4" };
const PETIT_S: Style = { peau: PEAU_P, poil: "#241814", coupe: "afro", iris: "#3A2618", tenue: "pyjama", haut: "#5ED0A0", bas: "#5ED0A0", pied: "#FFF6E0", c2: "#FFFFFF" };
const PROF_S: Style = { peau: "#E9B48E", poil: "#8E3A22", coupe: "chignon", iris: "#3A5A3E", tenue: "costume", haut: "#8E3E72", bas: "#3E2E4E", pied: "#2E2434", c2: "#FFF1DC", c3: "#F2C24A", jupe: "#6E2E5A", court: true, acc: ["lunettes"] };
const MONSIEUR_S: Style = { peau: "#C98F63", poil: "#C8C4BC", coupe: "couronne", iris: "#3A2618", tenue: "manteau", haut: "#5A7A4A", bas: "#4A3E38", pied: "#3A2A20", c2: "#F2E8D0", c3: "#D8503A", mhaut: "laine", acc: ["echarpe"] };
const PAPA_S: Style = { peau: "#E2A87C", poil: "#4A2E1E", coupe: "court", tenue: "pull", haut: "#3F8F86", bas: "#3A4468", pied: "#7A4A2A", c2: "#FFF1DC", mhaut: "laine" };
const MAMAN_S: Style = { peau: "#F0C09A", poil: "#7A4422", coupe: "queue", tenue: "chemise", haut: "#E8607A", bas: "#4A5A8A", pied: "#FFF1DC", c2: "#FFE4DC" };
const DAME_S: Style = { peau: "#8A5A3C", poil: "#1E1614", coupe: "chignon", tenue: "tablier", haut: "#FFFFFF", bas: "#3E5A72", pied: "#FFFFFF", c2: "#F2784A", c3: "#F2784A", acc: ["toque"] };
type O = Omit<Partial<ActeurM>, "style"> & { rx?: number; mg?: Main; md?: Main; st?: Partial<Style>; sac?: boolean; nuit?: boolean };
function cartable(L: ListeO, sq: ActeurM["sq"]): void { B(L, [0, 0.52, -0.42], [0.78, 0.86, 0.34], "#2FA08E", "tissu", sq.torse); B(L, [0, 0.36, -0.61], [0.6, 0.42, 0.08], "#37B8A4", "tissu", sq.torse); B(L, [0, 0.98, -0.42], [0.3, 0.07, 0.1], "#1F7A6C", "cuir", sq.torse); for (const s of [-1, 1]) B(L, [s * 0.3, 0.62, 0.275], [0.1, 0.74, 0.035], "#1F7A6C", "cuir", sq.torse); S(L, [0.2, 0.3, -0.66], [0.13, 0.13, 0.04], "#FFC42E", "lisse", sq.torse); }
function elio(p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { plus, mg = {}, md = {}, st, sac, nuit, ...r } = o;
  return acteur("elio", p, ry, EE, pose, { ...(nuit ? ELIO_N : ELIO_J), ...st }, { ...face, traits: [...(face.traits ?? []), "taches"] }, { ...r, plus: (L, sq, T) => { if (sac) cartable(L, sq); mains(L, sq, PEAU_E, mg, md); plus?.(L, sq, T); } });
}
function petit(p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { plus, mg = {}, md = {}, st, ...r } = o;
  return acteur("petit", p, ry, EP, pose, { ...PETIT_S, ...st }, { ...face, traits: [...(face.traits ?? []), "joues"] }, { ...r, plus: (L, sq, T) => { mains(L, sq, PEAU_P, { gros: 0.02, ...mg }, { gros: 0.02, ...md }); plus?.(L, sq, T); } });
}
/** Passants et élèves. */
const HAB: Style[] = [
  { peau: "#8A5A3C", poil: "#1E1614", coupe: "tresses", tenue: "hoodie", haut: "#E2506A", bas: "#4A4A7A", pied: "#FFF1DC", c2: "#FFE0D0" }, { peau: "#F2C49C", poil: "#E8B04A", coupe: "court", tenue: "tshirt", haut: "#3FA05A", bas: "#4A5A8A", pied: "#E2503A", c2: "#FFF6E0" },
  { peau: "#F4CDA8", poil: "#C8602F", coupe: "couettes", tenue: "salopette", haut: "#F2B52A", bas: "#3F7FD0", pied: "#7A3A5A", c2: "#FFF6E0" }, { peau: "#C98F63", poil: "#1A1612", coupe: "degrade", tenue: "sweat" as never, haut: "#7A5AC8", bas: "#3A3A4A", pied: "#F2F2F2", c2: "#E8DCFF" },
  { peau: "#6E4630", poil: "#1A1210", coupe: "afro", tenue: "pull", haut: "#F2784A", bas: "#2E4A5A", pied: "#FFF1DC", c2: "#FFE8C8" }, { peau: "#E8B48C", poil: "#4A2E1E", coupe: "carre", tenue: "robe", haut: "#2F9AA0", bas: "#3E4A6A", pied: "#B8402E", c2: "#D8F2E4" },
];
HAB[3].tenue = "hoodie";
const passant = (i: number, p: V3, ry: number, ech: number, T: number, face: Face, pose?: Pose, o: O = {}): ActeurM => { const { plus, mg = {}, md = {}, st, ...r } = o, s = HAB[i % HAB.length]; return acteur(`p${i}`, p, ry, ech, pose ?? deb(p, ry, ech, T, i), { ...s, ...st }, face, { figurant: true, ...r, plus: (L, sq, Q) => { mains(L, sq, s.peau, mg, md); plus?.(L, sq, Q); } }); };

// ------------------------------------------------------------------ Gestes communs
const LV = (v: 0 | 1 | 2) => ({ ouv: v, parle: v > 0 });
const deb = (p: V3, ry: number, ech: number, T: number, g = 0, o: Partial<Pose> = {}): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g));
const OUVERTE: Main = { plie: 0.04, ec: 0.13, pouce: 0 }, TIENT: Main = { plie: 0.5, ec: 0.04, pouce: 0.7 }, POING: Main = { plie: 0.95, ec: 0.02, pouce: 1 }, MOU: Main = { plie: 0.25, ec: 0.05, pouce: 0.35 }, POSEE: Main = { plie: 0.12, ec: 0.1, pouce: 0.2 };
const CALME = F("normal", "doux", "doux"), EPATE = F("grand", "haut", "o"), PEUR = F("grand", "inquiet", "o"), CONTENT = F("joie", "haut", "sourire"), GENE = F("grand", "inquiet", "pince");
/** Tête qui se fond vers une cible. */
const vers = (pose: Pose, p: V3, ry: number, ech: number, cible: V3, k = 1): Pose => { const a = pose.tete ?? [0, 0, 0], b = regarde(p, ry, ech, cible); return { ...pose, tete: [mel(a[0], b[0], k), mel(a[1], b[1], k), a[2] ?? 0] }; };

// ------------------------------------------------------------------ Trajets
const jSeuil = garde("seuil", (d) => { const e = E(d); return trajet([[-9.55, -7.35], [-9.62, -5.5]], e.c("seuil") - 0.5, 2.2, { ryFin: 0.42, arrivee: e.voit }); });
const jEcole = garde("ecole", (d) => passe([[-0.62, -7.6], [-0.62, 6]], 3.2, E(d).c("ecole"), 1.75));
const jFeu = garde("feu", (d) => { const e = E(d); return trajet([[-2.5, -5.35], [-0.35, -4.75]], e.c("feu") - 0.55, 2.0, { ryFin: 0.06, arrivee: e.q("feu", 0.42) }); });
const jMons = garde("mons", (d) => { const e = E(d); return trajet([[8.75, -4.85], [9.2, -3.95], [11.45, -3.95]], e.q("monsieur", 0.86), 2.3, { ry0: 0.3, ryFin: 0.62, arrivee: e.sort + 0.28 }); });
const jPapa = garde("papa", (d) => passe([[1.35, -4.0], [-3.7, -5.2]], 0.35, E(d).c("lance"), 0.72));
const jEntre = garde("entre", (d) => trajet([[0.0, 0.52], [0.0, -1.35]], E(d).entre, 1.5, { ry0: PI, ryFin: PI }));
const jQueue = garde("queue", (d) => trajet([[0.05, 0.1], [0.6, 0.1]], E(d).c("cantine") + 0.12, 1.1, { ry0: 0.7, ryFin: 0.62 }));

/** La clé lancée : elle tourne longtemps en l'air, au ralenti, puis plouf. */
export function cleVole(d: Donnees, T: number): { p: V3; r: V3 } | null { const e = E(d); if (T < e.lache || T > e.plouf) return null; const u = (T - e.lache) / (e.plouf - e.lache), a: V3 = [-0.62, 2.35, 0.35], b: V3 = [1.05, -1.12, 3.2]; return { p: [mel(a[0], b[0], u), mel(a[1], b[1], u) + 4 * 2.75 * u * (1 - u), mel(a[2], b[2], u)], r: [0.3, 0.4 + u * 3, -u * 21] }; }
export const PLOUF: V3 = [1.05, -1.14, 3.2];
/** Le verre de lait d'Elio (salon, la nuit). */
function verre(L: ListeO, M: ReturnType<typeof tr>, plein: number): void { Y(L, [0, 0.16, 0], [0.24, 0.32, 0.24], "#D8F0FF", "verre", M); Y(L, [0, 0.03 + 0.12 * plein, 0], [0.21, 0.24 * plein, 0.21], "#FFFFFF", "lisse", M); Y(L, [0, 0.01, 0], [0.22, 0.03, 0.22], "#BFE0F4", "lisse", M); }

// ------------------------------------------------------------------ Les plans
/** Au bord du lit, côte à côte : le petit à droite, Elio à gauche. */
export const PPE: V3 = [-1.42, 0, LITA[2] + 1.95], PEL: V3 = [-2.5, 0, LITA[2] + 1.95];
/** Autour du radiateur. */
export const REL: { p: V3; ry: number } = { p: [RAD[0] - 1.12, 0, RAD[2] + 0.62], ry: 0.62 }, RPE: { p: V3; ry: number } = { p: [RAD[0] + 1.12, 0, RAD[2] + 0.52], ry: -0.62 };
const MEL: V3 = [RAD[0] - 0.42, HR + 0.2, RAD[2] + 0.06], MPE: V3 = [RAD[0] + 0.48, HR + 0.19, RAD[2] + 0.06];
/** La clé passe d'une main à l'autre ici. */
export const DON: { e: V3; p: V3; q: V3 } = { e: [-0.72, 0, -1.75], p: [0.62, 0, -1.7], q: [0.1, 1.06, -2.12] };

function duo(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), k = clac(d, T), R: V3 = [RAD[0], HR, RAD[2]];
  // Elio : il écoute, pose la main, sourit, dit bonne nuit
  const penche = pl === "ecoute" ? 1 : pl === "coeur" ? 1 - 0.55 * k01(T, e.c("coeur"), e.c("coeur") + 0.6) : 0, main = pl === "ecoute" || pl === "coeur" ? 0 : k01(T, e.main - 0.34, e.main), q = REL, caresse = main * 0.06 * Math.sin((T - e.main) * 3.2) * k01(T, e.main + 0.2, e.main + 0.6);
  let a = deb(q.p, q.ry, EE, T, 1, { torse: 0.05 + 0.2 * penche + 0.05 * main }); a = vers(a, q.p, q.ry, EE, pl === "bonnenuit" || (pl === "dire" && T > e.q("dire", 0.3)) ? [RPE.p[0], 1.4, RPE.p[2]] : R, pl === "coeur" ? 0.35 * penche : 0.6); a = { ...a, tete: [a.tete![0], (a.tete![1] ?? 0) + 0.12 * penche + 0.05 * k, 0.16 * penche + (pl === "coeur" ? 0.1 * k01(T, e.ferme, e.ferme + 0.5) : 0)] };
  a = saisir(q.p, q.ry, EE, a, { g: [MEL[0] + caresse, MEL[1], MEL[2]] }, main);
  const ferme = pl === "coeur" && T > e.ferme, sourit = pl === "coeur" && T > e.sourit, fE = pl === "ecoute" ? F("grand", "haut", "ferme", [0.7, 0.2]) : pl === "coeur" ? (ferme ? F("ferme", "doux", sourit ? "sourire" : "ferme") : F("bas", "haut", "ferme", [0.4, 0.3])) : pl === "radiateur" ? F(T > e.main ? "joie" : "normal", "haut", "sourire", [0.6, 0.1]) : pl === "dire" ? F("normal", "doux", "sourire", [0.9, 0.1]) : F("joie", "doux", "sourire");
  // le petit
  const r = RPE, mp = pl === "bonnenuit" ? k01(T, e.petitMain - 0.36, e.petitMain) : 0; let b = deb(r.p, r.ry, EP, T, 4, { torse: 0.04 }); b = vers(b, r.p, r.ry, EP, pl === "ecoute" ? R : pl === "bonnenuit" && T > e.petitMain ? R : [q.p[0], 1.9, q.p[2]], 0.7); b = saisir(r.p, r.ry, EP, b, { d: MPE }, mp);
  const vp = parle(d, T, "petit"), fP = pl === "ecoute" ? F("grand", "inquiet", "pince", [-0.7, 0]) : pl === "coeur" || pl === "radiateur" ? F("grand", "haut", "ferme", [-0.7, -0.3]) : pl === "dire" ? F("grand", "haut", "doux", [-0.7, -0.4]) : T > e.clacs[3] ? F("joie", "haut", "rire") : F("normal", "doux", "sourire", [-0.6, 0.3]);
  return [elio(q.p, q.ry, a, fE, { nuit: true, mg: main > 0.5 ? POSEE : MOU, md: MOU, ...LV(parle(d, T, "elio")) }), petit(r.p, r.ry, b, fP, { md: mp > 0.5 ? POSEE : MOU, mg: MOU, ...LV(vp) })];
}
/** Elio couché puis assis dans son nouveau lit. */
export const COU: V3 = [LITN[0], HN + 0.24, LITN[2] + 0.82];
export const leve = (d: Donnees, T: number): number => { const e = E(d); return k01(T, e.sassoit, e.sassoit + 0.36) * (1 - k01(T, e.recouche, e.recouche + 0.7)); };
function auLit(d: Donnees, T: number, pl: string): ActeurM[] {
  const e = E(d), k = leve(d, T), v = parle(d, T, "elio"), n = clac(d, T), att = k01(T, e.attend, e.attend + 0.3), fini = T > e.clacs[6] + 0.12, tourne = 0.85 * k * (1 - 0.35 * att);
  const pose: Pose = { y: 0, torse: mel(0.36, 1.42, k) + 0.03 * n, tete: [tourne, mel(0.42, 0.02, k) - 0.1 * att * k, 0.06 * Math.sin(T * 0.9)], bg: [mel(-0.35, -0.75, k), 0.12, mel(-0.9, -0.55, k)], bd: [mel(-0.35, -0.75, k), 0.12, mel(-0.9, -0.55, k)], jg: [0, 0.03, 0], jd: [0, 0.03, 0] };
  const f = pl === "soir" ? (T > e.q("soir", 0.42) ? F("normal", "doux", "ferme", [0, -0.4]) : F("bas", "triste", "ferme")) : pl === "assis" ? (fini ? F("joie", "haut", "sourire") : k > 0.4 ? F("grand", "haut", "ferme", [0.7, 0]) : F("grand", "haut", "o")) : T > e.recouche + 0.75 ? F("joie", "doux", "sourire") : F("normal", "doux", "sourire");
  return [elio(COU, 0, pose, f, { nuit: true, rx: -PI / 2, mg: MOU, md: MOU, posture: "assis" as const, ...LV(v) })];
}

export function acteurs(d: Donnees, T0: number): ActeurM[] {
  const T = Math.round(T0 * 30) / 30, pl = planDe(d, T);
  if (T >= MINI) return mini(pl === "mini1");
  const e = E(d), v = parle(d, T, "elio");
  switch (pl) {
    case "traverse": case "pieds": {
      const z = zElio(d, T), cours = T >= e.court, p: V3 = [XE, 0, z], j = cours ? passe([[XE, z - 4.7 * (T - e.court) - 6], [XE, 40]], 6, e.court, 4.7) : passe([[XE, -7.95], [XE, 40]], 8, 0, 1.6), m = suit(j, T, EE, undefined, { amp: cours ? 1.25 : 1 }); void p;
      const k = cours ? 0 : k01(T, e.seretourne, e.seretourne + 0.18) * (1 - k01(T, e.c("pieds") + 0.1, e.c("pieds") + 0.35)), ec = cours ? fen(T, e.court + 0.35, e.court + 0.5, e.court + 0.7, e.court + 0.85) : 0; let q = m.pose; q = { ...q, torse: (q.torse ?? 0) + (cours ? 0.08 : 0), tete: [1.1 * k + 0.85 * ec, 0.02 - 0.05 * k, 0] };
      if (cours) q = { ...q, bg: [q.bg[0], 0.16, -1.15], bd: [q.bd[0], 0.16, -1.15] };
      return [elio(m.p, m.ry + 0.22 * k, q, cours ? PEUR : k > 0.3 ? GENE : F("normal", "haut", "ferme", [0.5, 0]), { sac: true, mg: cours ? POING : MOU, md: cours ? POING : MOU, ouv: cours ? 1 : 0 })];
    }
    case "panneau": {
      const p: V3 = [PAN[0] - 1.62, 0, PAN[2] + 0.72], ry = 0.14, g = k01(T, e.q("panneau", 0.08), e.q("panneau", 0.26)); let q = deb(p, ry, EE, T, 0); const c = squelette(p, ry, q, EE), m = pt(c.torse, [1.25, 1.18, 0.42]); q = saisir(p, ry, EE, q, { g: m }, g); q = { ...q, tete: [0.22 * fen(T, e.q("panneau", 0.1), e.q("panneau", 0.22), e.q("panneau", 0.4), e.q("panneau", 0.55)), 0.02 + 0.03 * Math.sin(T * 6) * (v ? 1 : 0), 0.03 * Math.sin(T * 1.7)] };
      return [elio(p, ry, q, F("normal", "haut", "sourire"), { sac: true, mg: OUVERTE, md: MOU, ...LV(v) }), passant(4, [2.6, 0, -6.35], 0.5, 0.98, T, F("grand", "haut", "ferme", [0.8, 0]))];
    }
    case "monsieur": case "portail": {
      const m = suit(jMons(d), T, EMO, undefined, { amp: 1.1 }), av = T < jMons(d).t0; let q = m.pose; const main: V3 = [POU[0] - 0.12, 1.72, POU[2] + 0.14];
      if (av) { const g = k01(T, e.c("monsieur") - 0.2, e.c("monsieur") + 0.35) * (1 - k01(T, e.jette + 0.5, e.jette + 0.85)), lg = k01(T, e.regG, e.regG + 0.16) * (1 - k01(T, e.regD, e.regD + 0.2)), ld = k01(T, e.regD, e.regD + 0.2) * (1 - k01(T, e.regD + 0.5, e.regD + 0.75)); q = saisir(m.p, m.ry, EMO, deb(m.p, m.ry, EMO, T, 2, { torse: 0.07 }), { g: main }, g); q = { ...q, tete: [T < e.regG ? 0.45 : 0.95 * lg - 0.95 * ld, 0.06, 0] }; }
      const s = k01(T, e.sort + 0.3, e.sort + 0.42), peur = T > e.sort + 0.3; if (peur) { q = flechit(m.p, m.ry, EMO, { ...q, bg: [mel(q.bg[0], -1.35, s), mel(0.06, 0.42, s), mel(-0.1, -1.3, s)], bd: [mel(q.bd[0], -1.35, s), mel(0.06, 0.42, s), mel(-0.1, -1.3, s)], torse: -0.1 * s }, 0.05 + 0.05 * sursaut(T, e.sort + 0.32, 13, 0.16)); q = { ...q, tete: [0.42 * s, 0, 0] }; }
      return [acteur("monsieur", m.p, m.ry, EMO, q, MONSIEUR_S, peur ? { ...EPATE, traits: ["moustache"] } : { ...F(av && T > e.regG ? "grand" : "normal", av ? "inquiet" : "haut", av ? "pince" : "sourire", av && T > e.regG ? [T < e.regD ? 0.8 : -0.8, 0] : [0, 0]), traits: ["moustache"] }, { ouv: peur ? 1 : 0, plus: (L, sq) => { mains(L, sq, "#C98F63", av && T < e.jette ? TIENT : OUVERTE, OUVERTE); if (av && T < e.jette) cle(L, tr(null, creux(sq, "g", [0, -0.08, -0.05]), [0, 0.6, -PI / 2]), { s: 0.85 }); } }), passant(5, [5.2, 0, -5.9], 0.75, 0.94, T, F("grand", "haut", "ferme", [0.7, 0])), passant(1, [14.2, 0, -7.6], -0.7, 0.8, T, F("grand", "haut", "o"))];
    }
    case "prof": case "arret": {
      const p: V3 = [BUS[0] - 0.95, 0, BUS[2] + 0.42], ry = 0.08, k = k01(T, t(d, 2, 9), t(d, 2, 9) + 0.22) * (1 - k01(T, e.sage, e.sage + 0.3)), dg = 0.1 * k01(T, e.sage - 0.2, e.sage + 0.2); let q = deb(p, ry, EPR, T, 3, { torse: -0.03 }); q = { ...q, bg: [-0.5, -0.12, -1.35], bd: [-0.5, -0.12, -1.35], tete: [0.5 * k, -0.06, 0] }; void dg;
      return [acteur("prof", p, ry, EPR, q, PROF_S, { ...F("normal", T > e.sage ? "colere" : "haut", "pince", [T > t(d, 2, 8) ? 0.9 : 0, 0]), traits: ["cils", "lunettes"] }, { plus: (L, sq) => { mains(L, sq, "#E9B48E", TIENT, TIENT); const C = pt(sq.torse, [0, 0.06, 0.62]), M = tr(null, C, [0, ry, 0]); B(L, [0, -0.28, 0], [0.74, 0.5, 0.2], "#8E3A22", "cuir", M); B(L, [0, -0.16, 0.11], [0.76, 0.2, 0.03], "#6E2A18", "cuir", M); S(L, [0, -0.24, 0.13], [0.09, 0.09, 0.05], "#F2C24A", "metal", M); for (const s of [-1, 1]) TU(L, M, [s * 0.2, -0.05, 0], [s * 0.1, 0.12, 0], 0.045, "#6E2A18", "cuir"); } }),
        passant(2, [BUS[0] - 2.35, 0, BUS[2] + 0.5], 0.5, 0.74, T, T > e.approche ? EPATE : F("normal", "haut", "sourire", [0.6, 0])), passant(0, [BUS[0] - 3.4, 0, BUS[2] + 0.1], 0.6, 0.78, T, F("grand", "haut", "ferme", [0.8, 0]))];
    }
    case "lance": case "demenage": case "colere": {
      const p: V3 = [-0.15, 0, -0.35], ry = 0.06, col = pl === "colere", b = lancer(T, e.lache), tape = col ? fen(T, e.pied - 0.2, e.pied - 0.03, e.pied, e.pied + 0.09) : 0, fin = k01(T, e.lache + 0.5, e.lache + 0.95); let q = deb(p, ry, EE, T, 0); const suivre = cleVole(d, T);
      q = { ...q, torse: 0.02 - 0.16 * k01(T, e.lache - 0.42, e.lache - 0.12) * (1 - k01(T, e.lache - 0.08, e.lache + 0.1)) + 0.16 * fen(T, e.lache - 0.06, e.lache + 0.1, e.lache + 0.3, e.lache + 0.8), bd: fin > 0.99 ? q.bd : T > e.lache - 0.5 ? [mel(b[0], q.bd[0], fin), mel(b[1] ?? 0, 0.1, fin), mel(b[2] ?? 0, -0.1, fin)] : q.bd };
      const poings: Pose = { ...q, torse: 0.1, bg: [0.12, 0.3, -0.75], bd: [0.12, 0.3, -0.75] }; q = mixP(q, poings, k01(T, e.c("demenage"), e.c("demenage") + 0.5)); if (suivre && !col) q = vers(q, p, ry, EE, suivre.p, k01(T, e.lache, e.lache + 0.3)); else q = { ...q, tete: [0, 0.1, 0] };
      if (tape > 0) q = { ...q, jg: [q.jg[0] - 0.75 * tape, 0, (q.jg[2] ?? 0) + 0.95 * tape], pg: 0.1 * tape };
      const m = suit(jPapa(d), T, 1.12, undefined, { amp: 0.2, haut: { bg: [-0.95, -0.02, -0.75], bd: [-0.95, -0.02, -0.75] } }), pm: V3 = [2.75, 0, -3.85], ryM = -0.55; let qm = deb(pm, ryM, 1.02, T, 5); qm = { ...qm, bg: [-0.62, -0.35, -1.5], bd: [-0.62, -0.35, -1.5] }; qm = vers(qm, pm, ryM, 1.02, [p[0], 1.9, p[2]], 0.8);
      return [elio(p, ry, q, F(col ? "plisse" : T < e.lache + 0.1 ? "plisse" : "normal", "colere", col ? "triste" : T < e.lache + 0.1 ? "force" : "triste", [0, 0], [], col ? 1 : 0), { mg: POING, md: T > e.lache && T < e.lache + 0.55 ? OUVERTE : POING, ...LV(v), plus: (L, sq) => { if (T < e.lache) cle(L, tr(sq.coudeD, [0, -0.58, 0.1], [0, 0, -PI / 2]), { s: 1 }); } }),
        acteur("papa", m.p, m.ry, 1.12, m.pose, PAPA_S, { ...F("normal", "inquiet", "ferme"), traits: ["barbe"] }, { figurant: true, plus: (L, sq) => { mains(L, sq, "#E2A87C", OUVERTE, OUVERTE); const C = pt(sq.torse, [0, 0.42, 0.78]); carton(L, [C[0], C[1] - 0.45, C[2]], [1.0, 0.8, 0.78], m.ry, "ELIO", 0, false); } }),
        acteur("maman", pm, ryM, 1.02, qm, MAMAN_S, { ...F("normal", "triste", "ferme"), traits: ["cils"] }, { figurant: true, plus: (L, sq) => { mains(L, sq, "#F0C09A", OUVERTE, OUVERTE); const M = tr(sq.torse, [0, 0.42, 0.52]); Y(L, [0, -0.2, 0], [0.4, 0.3, 0.4], "#C8643E", "beton", M); for (let i = 0; i < 7; i++) S(L, [0.16 * Math.sin(i * 2.1), 0.12 + 0.07 * (i % 3), 0.16 * Math.cos(i * 2.1)], [0.26, 0.24, 0.26], i % 2 ? "#5EAE50" : "#8AD070", "mat", M); } })];
    }
    case "seuil": { const m = suit(jSeuil(d), T, EE), s = k01(T, e.voit + 0.04, e.voit + 0.18); let q = vers(m.pose, m.p, m.ry, EE, [PSE[0], 2.2, PSE[2]], 0.75 * k01(T, e.voit - 0.1, e.voit + 0.08)); q = { ...q, torse: (q.torse ?? 0) - 0.12 * s + 0.05 * sursaut(T, e.voit + 0.06, 13, 0.15), bg: [mel(q.bg[0], -0.55, s), mel(q.bg[1] ?? 0, 0.42, s), mel(q.bg[2] ?? 0, -1.1, s)], bd: [mel(q.bd[0], -0.55, s), mel(q.bd[1] ?? 0, 0.42, s), mel(q.bd[2] ?? 0, -1.1, s)] }; return [elio(m.p, m.ry, q, T > e.voit ? { ...EPATE, regard: [0.6, 0] } : F("bas", "plat", "ferme"), { sac: true, mg: OUVERTE, md: OUVERTE, ouv: T > e.voit + 0.05 ? 1 : 0 })]; }
    case "ecole": {
      const m = suit(jEcole(d), T, EE), g = 0.15 * Math.sin(T * 4); const q: Pose = { ...m.pose, bg: [-0.55, -0.42, -1.75], bd: [-0.55, -0.42, -1.75], tete: [0.28 * fen(T, e.q("ecole", 0.3), e.q("ecole", 0.45), e.q("ecole", 0.62), e.q("ecole", 0.78)), 0.1, 0] }; void g;
      const L: ActeurM[] = [elio(m.p, m.ry, q, F("normal", "inquiet", "pince", [T > e.q("ecole", 0.4) ? 0.9 : 0, 0.2]), { sac: true, mg: MOU, md: MOU })]; ([[-1.95, -3.2, 0], [1.98, -2.4, 1], [-1.95, -5.6, 2], [1.98, -6.9, 4], [-1.95, -8.4, 5]] as Array<[number, number, number]>).forEach(([x, z, i]) => { const p: V3 = [x, 0, z], ry = x < 0 ? 0.95 : -0.95; let a = deb(p, ry, 0.8, T, i, { bg: [0.12, 0.3, -0.2], bd: [0.12, 0.3, -0.2], torse: -0.06 }); a = vers(a, p, ry, 0.8, [0.6, 2.0, Math.min(3, -6.4 + 1.75 * (T - e.c("ecole")))], 0.85); L.push(passant(i, p, ry, 0.8, T, i % 2 ? EPATE : F("grand", "haut", "ferme"), a, { mg: OUVERTE, md: OUVERTE })); });
      return L;
    }
    case "feu": { const m = suit(jFeu(d), T, EE), r = k01(T, e.q("feu", 0.5), e.q("feu", 0.66)); let q = vers(m.pose, m.p, m.ry, EE, [1.5, 2.6, -4.9], 0.85 * r * (1 - k01(T, e.q("feu", 0.82), e.q("feu", 0.96)))); q = { ...q, bg: [q.bg[0] - 0.12, 0.05, -0.35], bd: [q.bd[0] - 0.12, 0.05, -0.35] }; return [elio(m.p, m.ry, q, r > 0.3 ? F("normal", "plat", "pince", [0.9, -0.2]) : F("normal", "plat", "ferme"), { sac: true, mg: MOU, md: MOU }), passant(5, [-2.6, 0, -6.2], 0.7, 0.96, T, F("grand", "haut", "ferme", [0.9, 0]))]; }
    case "cantine": {
      const m = suit(jQueue(d), T, EE), r = k01(T, e.plateau + 0.1, e.plateau + 0.3); let q: Pose = { ...m.pose, bg: [-0.72, -0.1, -0.85], bd: [-0.72, -0.1, -0.85] }; q = { ...q, tete: [-0.35 - 0.3 * r, 0.05, 0] };
      const pd: V3 = [-0.55, 0, -2.75]; let qd = deb(pd, 0, 1.04, T, 6); qd = { ...qd, bg: [-0.5, 0.05, -1.1], bd: [-1.05 - 0.2 * Math.sin(T * 5) * (1 - r), 0.05, -0.8], tete: [-0.18, 0.05, 0] };
      return [elio(m.p, m.ry, q, F("normal", "inquiet", "pince", [-0.9, 0]), { mg: TIENT, md: TIENT, plus: (L, sq) => { const a = creux(sq, "g"), b = creux(sq, "d"), c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.04, (a[2] + b[2]) / 2]; const M = tr(null, [c[0] + Math.sin(m.ry) * 0.12, c[1], c[2] + Math.cos(m.ry) * 0.12], [0, m.ry, 0], 0.92); PLAT(L, M); } }),
        acteur("dame", pd, 0, 1.04, qd, DAME_S, { ...F("grand", "haut", r > 0.5 ? "o" : "ferme", [-0.4, 0.2]), traits: ["cils"] }, { figurant: true, plus: (L, sq) => { mains(L, sq, "#8A5A3C", TIENT, TIENT); const h = creux(sq, "d"); TU(L, null, h, [h[0] - 0.05, h[1] + 0.34, h[2] + 0.28], 0.05, "#D8DEE8", "metal"); S(L, [h[0] - 0.05, h[1] + 0.34, h[2] + 0.32], [0.24, 0.14, 0.24], "#F2D27A", "mat"); } }),
        passant(0, [1.95, 0, -0.05], 0.9, 0.8, T, F("grand", "haut", "ferme", [-0.9, 0]), { ...deb([1.95, 0, -0.05], 0.9, 0.8, T, 0), tete: [-0.7, 0, 0] }), passant(1, [-3.0, 0, 0.2], 0.7, 0.82, T, EPATE)];
    }
    case "ascenseur": { const p: V3 = [-0.98, 0, -0.95], ry = 0.05, r = fen(T, e.ding + 0.1, e.ding + 0.25, e.ding + 0.55, e.ding + 0.75); let q = deb(p, ry, EE, T, 0); q = { ...q, bg: [-0.32, -0.2, -0.75], bd: [-0.32, -0.2, -0.75], tete: [0, -0.1 + 0.02 * Math.sin(T * 4), 0] }; return [elio(p, ry, q, F("normal", "plat", "pince", [0.95 * r, -0.5 * (1 - r)]), { sac: true, mg: MOU, md: MOU })]; }
    case "nuit": case "coups": {
      const p: V3 = [-1.15, 0, 5.1], ry = 0.12, s = toc(d, T), der = T > e.toc[0], vir = k01(T, e.toc[1] + 0.05, e.toc[1] + 0.3); let q = deb(p, ry, EE, T, 0); q = { ...q, bg: [-0.72 - 0.55 * fen(T, e.q("nuit", 0.12), e.q("nuit", 0.35), e.q("nuit", 0.72), e.q("nuit", 0.95)), 0.02, -1.35 - 0.45 * fen(T, e.q("nuit", 0.12), e.q("nuit", 0.35), e.q("nuit", 0.72), e.q("nuit", 0.95))], torse: der ? -0.05 : 0.02, tete: [0.75 * vir, der ? -0.02 : -0.1 * fen(T, e.q("nuit", 0.12), e.q("nuit", 0.35), e.q("nuit", 0.72), e.q("nuit", 0.95)), 0] }; if (der) q = flechit(p, ry, EE, q, 0.06 * s + 0.02);
      return [elio(p, ry, q, der ? { ...GENE, regard: [vir > 0.3 ? 0.9 : 0, 0] } : F(pl === "nuit" ? "normal" : "normal", "doux", "ferme"), { nuit: true, mg: { plie: 0.6, pouce: 0.8 }, md: der ? OUVERTE : MOU, plus: (L, sq) => { const h = creux(sq, "g", [0, 0.02, 0.02]); verre(L, tr(null, [h[0], h[1] - 0.1, h[2] + 0.06], [0.05 * s, 0, 0.06 * s * Math.sin(T * 80)], 0.95), 0.75); } })];
    }
    case "ouvre": { const g = pointPorte(d, T, POIGNEE), u = borne((T - e.tourne) / Math.max(0.3, e.fc("ouvre") - e.tourne)), p: V3 = [0.02, 0, 1.12], ry = PI + 0.02; let q = deb(p, ry, EE, T, 0, { torse: 0.06 }); const c: V3 = u > 0.34 ? [g[0], g[1], g[2] + 0.5] : [g[0], g[1], g[2] + 0.07]; void c; const lach = k01(T, e.tourne + 0.22, e.tourne + 0.5); q = saisir(p, ry, EE, q, { d: [Math.min(0.6, g[0] + 0.02), g[1], Math.max(0.2, g[2] + 0.08)] }, 1 - 0.75 * lach); q = { ...q, torse: 0.06 - 0.12 * lach }; return [elio(p, ry, q, EPATE, { nuit: true, mg: OUVERTE, md: lach > 0.4 ? OUVERTE : TIENT })]; }
    case "chambre": { const m = suit(jEntre(d), T, EE, undefined, { amp: 0.6 }), k = k01(T, e.c("chambre") + 0.5, e.fc("chambre")); const q: Pose = { ...m.pose, tete: [-0.5 + 1.0 * k01(T, e.c("chambre") + 0.25, e.fc("chambre") - 0.2), -0.12, 0] }; void k; return [elio(m.p, m.ry, q, T > e.entre + 0.5 ? F("grand", "haut", "sourire", [0.3, -0.5]) : EPATE, { nuit: true, mg: OUVERTE, md: OUVERTE, ouv: T > e.entre + 0.5 ? 0 : 1 })]; }
    case "fusees": { const p: V3 = [2.02, 0, -1.02], ry = -2.55, k = k01(T, e.touche - 0.4, e.touche); let q = deb(p, ry, EE, T, 0); const g = 0.2 * k01(T, e.touche + 0.2, e.fc("fusees")); q = saisir(p, ry, EE, q, { g: [1.62 - g, 1.98 + 0.5 * g, -0.3] }, k); q = { ...q, tete: [0.42 * k, -0.2 * k, 0.05] }; return [elio(p, ry, q, F(T > e.touche ? "joie" : "grand", "haut", "sourire", [0.6, -0.5]), { nuit: true, mg: { plie: 0.02, ec: 0.12, pouce: 0.1 }, md: MOU })]; }
    case "petit": case "noir": case "maison": case "bruit": {
      const cs = pl === "petit" || pl === "noir", h = HL + 0.02, s = clac(d, T); let b = respire(assisSur(T, h, EP, 3, { bg: [-0.42, 0.1, -0.5], bd: [-0.42, 0.1, -0.5] }), T, 3);
      const mo = pl === "bruit" ? k01(T, e.montre - 0.3, e.montre) : 0, vp = parle(d, T, "petit"), ryP = cs ? 0.18 : -0.28; if (cs) b = { ...b, tete: [0.22 * k01(T, e.q("petit", 0.3), e.q("petit", 0.7)), -0.12, 0] }; else b = vers(b, PPE, ryP, EP, [PEL[0], 2.1, PEL[2]], 0.75 * (1 - 0.9 * mo)); if (pl === "bruit") b = { ...b, torse: (b.torse ?? 0) + 0.12 * (1 - mo), tete: [mel(b.tete![0], 0.75, mo), 0.02, -0.05] };
      const c = squelette(PPE, ryP, b, EP); b = saisir(PPE, ryP, EP, b, { g: pt(c.torse, [1.25, 1.2, -0.05]) }, mo);
      const R: ActeurM[] = [petit(PPE, ryP, b, pl === "noir" || pl === "petit" ? F("grand", "inquiet", "ferme", [0.3, -0.3]) : pl === "maison" ? F("grand", "haut", "doux", [-0.8, -0.4]) : F("grand", "inquiet", "o", mo > 0.5 ? [0.9, 0] : [-0.8, -0.3]), { mg: OUVERTE, md: MOU, posture: "assis" as const, ...LV(vp) })];
      if (pl === "petit") { const p: V3 = [0.42, 0, -1.55], ry = PI + 0.6; R.push(elio(p, ry, vers(deb(p, ry, EE, T, 0), p, ry, EE, [PPE[0], 1.2, PPE[2]], 0.6), CALME, { nuit: true, mg: MOU, md: MOU })); }
      if (!cs) { const ryE = 0.34; let a = respire(assisSur(T, h, EE, 1, { bg: [-0.62, 0.05, -0.6], bd: [-0.62, 0.05, -0.6] }), T, 1); a = vers(a, PEL, ryE, EE, mo > 0.4 ? [RAD[0], 1.2, RAD[2]] : [PPE[0], 1.3, PPE[2]], 0.7); R.push(elio(PEL, ryE, a, pl === "bruit" && mo > 0.4 ? F("grand", "haut", "ferme", [0.9, 0]) : F("normal", "doux", "doux", [0.8, 0.3]), { nuit: true, mg: MOU, md: MOU, posture: "assis" as const })); } void s;
      return R;
    }
    case "ecoute": case "coeur": case "radiateur": case "dire": case "bonnenuit": return duo(d, T, pl);
    case "donne": {
      const { e: pe, p: pp, q: Q } = DON, ryE = 2.08, ryP = -2.05, k = k01(T, e.c("donne") - 0.2, e.cle - 0.25), g = T > e.cle, r = k01(T, e.cle + 0.12, e.cle + 0.5); let a = flechit(pe, ryE, EE, deb(pe, ryE, EE, T, 0, { torse: 0.12 }), 0.12); a = saisir(pe, ryE, EE, a, { g: [Q[0] - 0.02, Q[1] + 0.24 + 0.16 * r, Q[2]] }, k); a = vers(a, pe, ryE, EE, [pp[0], 1.45, pp[2] - 0.2], 0.6); let b = deb(pp, ryP, EP, T, 4); b = saisir(pp, ryP, EP, b, { d: [Q[0] + 0.12, Q[1], Q[2]] }, k01(T, e.c("donne") - 0.4, e.cle - 0.45)); b = vers(b, pp, ryP, EP, g ? [Q[0], Q[1], Q[2]] : [pe[0], 2, pe[2]], 0.6);
      return [elio(pe, ryE, a, F(g ? "joie" : "normal", "doux", "sourire", [-0.4, 0.3]), { nuit: true, mg: { plie: 0.35 - 0.2 * r, ec: 0.05, pouce: 0.6 - 0.4 * r }, md: MOU }), petit(pp, ryP, b, g ? F("joie", "haut", "rire") : F("grand", "haut", "doux", [0.5, -0.4]), { md: { plie: g ? 0.6 * k01(T, e.cle, e.cle + 0.2) : 0.08, ec: 0.08, pouce: 0.2 }, mg: MOU })];
    }
    case "effet": { const p: V3 = [-11.0, 0, 2.7], u = k01(T, e.deplie + 0.32, e.deplie + 0.8), c = k01(T, e.part + 0.25, e.part + 0.6), ry = mel(0.35, 1.02, u); let q = deb(p, ry, EE, T, 0); q = vers(q, p, ry, EE, [-8.4 + 2 * c, 5.2, -0.8], 0.8 * u); const w = Math.sin((T - e.part) * 10) * 0.32; q = { ...q, torse: -0.06 * u * (1 - c), bg: [mel(-0.05, -2.75, c), mel(0.06, 0.32 + w * c, c), mel(-0.1, -0.4, c)] }; return [elio(p, ry, q, c > 0.4 ? CONTENT : u > 0.3 ? EPATE : F("normal", "doux", "sourire"), { nuit: true, mg: OUVERTE, md: MOU, ouv: u > 0.3 && c < 0.4 ? 1 : 0, st: { pied: "#2F6FD0" } })]; }
    case "soir": case "assis": case "chute": return auLit(d, T, pl);
    case "demain": { const p: V3 = [PAN[0] - 1.62, 0, PAN[2] + 0.72], ry = 0.14, g = k01(T, e.retourne - 0.15, e.retourne + 0.2) * (1 - 0.55 * k01(T, e.q("demain", 0.7), e.q("demain", 0.95))); let q = deb(p, ry, EE, T, 0); const c = squelette(p, ry, q, EE); q = saisir(p, ry, EE, q, { g: pt(c.torse, [1.2, 1.3, 0.35]) }, g); const z = bond(T, e.q("demain", 0.42), 0.0); void z; q = { ...q, tete: [0.1, -0.02 + 0.03 * Math.sin(T * 6) * (v ? 1 : 0), 0.05 * Math.sin(T * 2)] }; return [elio(p, ry, q, F("joie", "haut", "sourire"), { mg: OUVERTE, md: MOU, sac: true, ...LV(v) })]; }
    case "question": { const y = HV - 1.05, p: V3 = [-0.95, y, 0.86], tq = k01(T, e.c("question") + 0.15, e.traverse), ry = mel(-2.6 + 2 * PI, 0.32 + 2 * PI, 1) - 0 * tq; const r = mel(1.25, 0.12, tq); let q = deb(p, ry, EE, T, 0); q = { ...q, tete: [r, mel(0.2, 0, tq) + 0.03 * Math.sin(T * 5) * (v ? 1 : 0), 0.05 * Math.sin(T * 1.6)] }; q = saisir(p, ry, EE, q, { g: [0.02, HV + 0.12, 0.42] }, 1); return [elio(p, ry, q, F("normal", "doux", "sourire"), { nuit: true, mg: POSEE, md: MOU, ...LV(v) })]; }
    default: return [];
  }
}
/** Miniatures : 1 = terrifié, la porte juste derrière ; 2 = il se retourne à demi vers nous, la porte entrouverte dans la nuit. */
function mini(une: boolean): ActeurM[] {
  if (une) { const p: V3 = [-0.42, 0, 1.75], ry = 0.06, j = passe([[-0.42, -6], [-0.42, 9]], 7.75, 0, 4.7), m = suit(j, 0.02, EE, undefined, { amp: 1.2 }); void p; const q: Pose = { ...m.pose, tete: [0.06, 0.02, 0.05], bg: [-0.95, 0.42, -1.6], bd: [-0.95, 0.42, -1.6] }; return [elio(m.p, ry, q, F("grand", "inquiet", "o", [0.75, 0.1], ["sueur"]), { mg: OUVERTE, md: OUVERTE, ouv: 2, sac: true })]; }
  const p: V3 = [-0.62, 0, 4.9], ry = 0.3; const q = plante(p, ry, EE, { ...debout(0), bg: [-0.35, 0.1, -0.7], bd: [-0.35, 0.1, -0.7], tete: [0.02, 0.02, 0.05] }); return [elio(p, ry, q, F("grand", "haut", "o", [0.85, 0]), { nuit: true, mg: MOU, md: MOU, ouv: 1 })];
}
/** Le petit à la fenêtre de sa maison : il fait coucou des deux bras. `R` : repère de la maison, `q` : centre de la fenêtre. */
export function petitFenetre(R: ReturnType<typeof tr>, q: V3, T: number, k: number): ActeurM {
  const p = pt(R, [q[0], q[1] - 1.62, q[2] + 0.22]), ry = Math.atan2(R.elements[8], R.elements[10]), w = Math.sin(T * 11) * 0.34, pose: Pose = { ...debout(T), bg: [-2.7 * k, 0.35 + w * k, -0.35], bd: [-0.9 * k, 0.1, -1.2], tete: [0, 0.12, 0.08 * Math.sin(T * 5)] };
  return petit(p, ry, pose, F("joie", "haut", "rire"), { ouv: 2, mg: OUVERTE, md: MOU });
}
