/** Lieu « retour » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Un objet tenu est dessiné dans `plus`, à partir des vraies mains. */
import { bx, type ListeO } from "../../../atelier/dessin";
import { acteur } from "../../../atelier/persos";
import { dit, type Donnees } from "../../../atelier/temps";
import { PI, debout, fen, k01, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { jambeVers, plante, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { ARMAND_NU, ECH, F, FACE, FOSSES, PETITE, TOMBE, aGenoux, bouquet, casquetteTenue, centreCloche, moufleMain, parTerre, paume, perso, voute, type ActeurM, type Face, type Nom, type Style } from "../../commun";
import { jeu as jeuAube } from "../enterrement/jeu";
import { H, K, av, deb, finDe, saisonDim, type Seg } from "./coupe";
import { H_MARCHE, PAILLASSON } from "./decor";
import { ENFANT, FILLE, PRENOM, REGARD, ciseau, maillet, meches, photoMari, poignee, repereBr, terreux } from "./objets";

type Sq = ReturnType<typeof squelette>;
type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; saisit?: string[]; touche?: string[]; ech?: number; style?: Partial<Style>; dos?: number; base?: Pose; posture?: "genoux" | "assis" };
/** Pose complète, pieds plantés (sauf `base` : à genoux, assis par terre) ; `g` / `d` : points du monde que touchent les mains ; `dos` : voûte. */
function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O): Pose {
  let q: Pose = o.base ? { ...o.base } : { ...debout(T, gr), torse: 0.02 }; if (o.torse !== undefined) q.torse = o.torse;
  if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd; if (o.dos) q = voute(q, o.dos);
  const b = q.tete ?? [0, 0, 0]; q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), b[1] + 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.06);
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1); if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  return o.base ? q : plante(p, ry, ech, q);
}
const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? ECH[nom], ry = o.ry ?? 0; return perso(nom, p, ry, tenue(T, p, ry, e, p[0] * 3 + p[2] * 5, { dos: nom === "armand" ? 0.12 : nom === "dame" ? 0.1 : undefined, ...o }), face, { ouv: o.ouv, plus: o.plus, ech: e, style: o.style, ...(o.posture ? { posture: o.posture } : {}), etat: { touche: o.touche, saisit: o.saisit } } as Partial<ActeurM>); };
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Un point du repère du corps (x à sa gauche, z devant), en monde. */
const dev = (p: V3, ry: number, e: number, q: V3): V3 => pt(tr(null, p, [0, ry, 0], e), q);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const larme = (f: Face, n: 1 | 2 = 1): Face => ({ ...f, larmes: n });
const RIT = (T: number, g = 0): 1 | 2 => (Math.sin(T * 11 + g) > -0.2 ? 2 : 1);
/** Rire : le corps se secoue (un aller-retour en 0,57 s). */
const secoue = (T: number, g = 0) => Math.sin(T * 11 + g);

// ------------------------------------------------------------------ À l'aube : la dame vient, elle lui prend la main
const FM = FOSSES.maman, P_MOI: V3 = [16.05, 0, -4.15];
const J_MAIN: V3 = [16.34, 1.12, -2.9];
function aube(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), e = ECH.dame, R = jeuAube(d, T).filter((a) => a.id === "armand" || /^a\d/.test(a.id)), a = deb(d, "VUE"), j = trajet([[13.1, -0.5], [15.3, -0.7], [16.6, -2.2]], a - 0.5, 2.05, { ryFin: PI + 0.24 }), w = suit(j, T, e, () => 0, { amp: 0.4, haut: { bd: [-0.5, -0.42, -1.1], tete: [0.1, 0.12, 0] } });
  const pris = s === "MAN" ? k01(T, k.main - 0.42, k.main) : 0, serre = s === "MAN" ? k01(T, k.main + 0.1, k.main + 0.35) : 0, vu = k01(T, a + 0.35, a + 0.85), J: V3 = [J_MAIN[0], J_MAIN[1] + 0.07 * serre, J_MAIN[2]];
  let q = voute(w.pose, 0.1); q.tete = regarde(w.p, w.ry, e, [16.05, 2.0, -4.15]); if (pris > 0.01) { q.torse = (q.torse ?? 0) + 0.1 * pris; q = saisir(w.p, w.ry, e, q, { g: [J[0] - 0.12, J[1] - 0.13, J[2] + 0.12], d: [J[0] + 0.12, J[1] + 0.17, J[2] + 0.06] }, pris); }
  R.push(perso("dame", w.p, w.ry, q, larme(F("normal", "doux", pris > 0.5 ? "sourire" : "doux"))));
  // lui, à genoux près de la fleur ; il la voit venir, puis lui tend la main
  const g = aGenoux(T, 1), rA = regarde(P_MOI, -PI / 2, 1, [w.p[0], 2.1, w.p[2]]), base: Pose = { ...g, torse: 0.14, tete: [mel(0.12, rA[0], vu), mel(0.2, -0.12, vu), 0.05] }, h = dev(P_MOI, -PI / 2, 1, [0.05, 0.98, 0.8]);
  R.push(pers(T, "moi", P_MOI, larme(F(vu > 0.5 ? "normal" : "bas", "doux", "sourire")), { ry: -PI / 2, base, tete: base.tete, posture: "genoux", d: [h[0], h[1], h[2] - 0.22], g: m3([15.12, 0.8, -3.95], J, s === "MAN" ? k01(T, k.main - 0.5, k.main - 0.05) : 0) }));
  return R;
}

// ------------------------------------------------------------------ Devant la pierre de son mari, main dans la main
const TM = TOMBE("mari"), CL = centreCloche("mari"), STELE: V3 = [TM.x, 1.5, TM.z];
export const P_DAME: V3 = [-19.35, 0, 20.3], P_LUI: V3 = [-17.25, 0, 20.4], JOINTES: V3 = [-18.32, 1.02, 20.12], LEVEES: V3 = [-18.5, 2.66, 20.05];
/** Deux paumes l'une contre l'autre : la sienne (droite) d'un côté, celle du narrateur (gauche) de l'autre. */
const ELLE = (J: V3, e = 0): V3 => [J[0] - 0.17 - 1.9 * e, J[1] - 0.05, J[2] + 0.02], LUI = (J: V3, e = 0): V3 => [J[0] + 0.17 + 0.5 * e, J[1] + 0.05, J[2] - 0.02];
/** Le portrait contre son cœur (repère), tenu par le bas de la main gauche. */
const coeur = (sq: Sq) => tr(sq.torse, [0.02, 0.3, 0.45], [-0.12, 0, 0]);
/** La dame debout, le portrait de son mari contre elle ; `d` : ce que fait sa main droite. */
function dameP(T: number, p: V3, ry: number, face: Face, o: O = {}): ActeurM {
  const e = ECH.dame, gr = p[0] * 3 + p[2] * 5; let q = tenue(T, p, ry, e, gr, { dos: 0.1, ...o }); const C = coeur(squelette(p, ry, q, e)); q = plante(p, ry, e, saisir(p, ry, e, q, { g: pt(C, [0.3, -0.3, 0.1]) }));
  return perso("dame", p, ry, q, face, { ouv: o.ouv, plus: (L, sq) => photoMari(L, coeur(sq), 0.66) });
}
function banc(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), e = ECH.dame, lui = (face: Face, o: O = {}) => pers(T, "moi", P_LUI, face, { ry: PI, g: LUI(JOINTES), bd: [-0.05, 0.06, -0.15], ...o });
  if (s === "TOU") { // elle le regardait ; elle se tourne vers la tombe
    const u = k01(T, k.tournee - 0.3, k.tournee + 0.45), v = k01(T, k.tournee - 0.05, k.tournee + 0.6), ry = PI - mel(0.95, 0, u), r0 = regarde(P_DAME, ry, e, [P_LUI[0], 2.3, P_LUI[2]]), r1 = regarde(P_DAME, ry, e, STELE);
    return [dameP(T, P_DAME, ry, larme(v > 0.5 ? F("normal", "triste", "doux") : F("normal", "doux", "sourire")), { d: ELLE(JOINTES), tete: [mel(r0[0], r1[0], v), mel(r0[1], 0.04, v), 0.04] }), lui(FACE.doux, { regard: m3([P_DAME[0], 2.1, P_DAME[2]], [CL[0], CL[1], CL[2]], k01(T, k.mari - 0.3, k.mari + 0.2)) })];
  }
  if (s === "POS") { const u = k01(T, k.pose - 0.35, k.pose + 0.15), v = k01(T, k.question - 0.2, k.question + 0.25), r = regarde(P_DAME, PI, e, STELE); return [dameP(T, P_DAME, PI, larme(F(v > 0.5 ? "normal" : "bas", "inquiet", "ferme")), { d: ELLE(JOINTES), tete: [mel(0.05, r[0], v), mel(0.42 * u + 0.1, 0.02, v), 0.03], fort: 0.1 }), lui(F("normal", "doux", "doux"), { regard: [P_DAME[0], 1.9, P_DAME[2]] })]; }
  if (s === "OSE") { // un an sans oser : elle baisse les yeux, il serre sa main, elle prend son souffle
    const serre = fen(T, k.jamais - 0.05, k.jamais + 0.25, k.ose + 0.5, k.ose + 0.9), rL = regarde(P_DAME, PI, e, [P_LUI[0], 2.2, P_LUI[2]]), v = fen(T, k.jamais + 0.1, k.jamais + 0.5, k.ose + 0.55, k.ose + 0.95), fin = k01(T, k.ose + 0.7, k.qui - 0.15), J: V3 = [JOINTES[0], JOINTES[1] + 0.22 * serre, JOINTES[2] - 0.05 * serre];
    return [dameP(T, P_DAME, PI, larme(v > 0.5 ? F("normal", "inquiet", "doux") : fin > 0.5 ? F("grand", "haut", "ferme") : F("bas", "triste", "ferme")), { d: ELLE(J), tete: [mel(0.04, rL[0], v), mel(mel(0.32, -0.02, fin), rL[1], v), 0.04 * v], torse: 0.04 - 0.1 * fin, fort: 0.12 + 0.3 * fin }), lui(F("normal", "doux", v > 0.4 ? "sourire" : "doux"), { g: LUI(J), tete: [regarde(P_LUI, PI, 1, [P_DAME[0], 2.1, P_DAME[2]])[0] * 0.95, 0.06 + 0.13 * Math.sin((T - k.ose) * 6.5) * fen(T, k.ose, k.ose + 0.25, k.ose + 0.7, k.ose + 0.95), 0.03] })];
  }
  if (s === "QUI") { // « Qui tu voulais me présenter ? »
    const o = dit(d, T, 6, 75, 81), r = regarde(P_DAME, PI, e, CL), p = k01(T, k.qui - 0.05, k.qui + 0.45), fin = k01(T, k.presenter + 0.6, k.presenter + 1.0), rB = regarde(P_LUI, PI, 1, CL);
    return [dameP(T, P_DAME, PI, larme(F("normal", "inquiet", o ? "o" : "ferme")), { ouv: o, d: ELLE(JOINTES), torse: mel(-0.05, 0.14, p) - 0.05 * fin, tete: [mel(0, r[0], 0.4 + 0.6 * k01(T, k.presenter - 0.4, k.presenter)), -0.04 + (o ? 0.05 * Math.sin(T * 7) : 0), 0.12 * p], fort: 0.1 }), lui(F(fin > 0.4 ? "grand" : "normal", fin > 0.4 ? "haut" : "doux", "ferme"), { tete: [mel(regarde(P_LUI, PI, 1, [P_DAME[0], 2.1, P_DAME[2]])[0], rB[0], k01(T, k.presenter, k.presenter + 0.45)), 0.04, 0] })];
  }
  if (s === "ARR") { const u = k01(T, k.arretee + 0.02, k.arretee + 0.4), bas = k01(T, k.arretee + 0.45, k.arretee + 1.4), r = regarde(P_DAME, PI, e, CL), rB = regarde(P_LUI, PI, 1, CL); return [dameP(T, P_DAME, PI, larme(F("grand", u > 0.5 ? "haut" : "inquiet", u > 0.5 ? "o" : "ferme")), { d: ELLE(JOINTES), torse: 0.06 - 0.12 * u, tete: [r[0], mel(0.02, 0.22, bas), 0.05 * u] }), lui(F("grand", "haut", u > 0.5 ? "doux" : "ferme"), { torse: 0.02 - 0.06 * u, tete: [rB[0], mel(0.02, 0.2, bas), 0] })]; }
  // RIR : le rire éclate, avec les larmes ; elle lève leurs deux mains
  const c0 = k.an2 - 0.12, c = k01(T, c0, c0 + 0.3), plie = fen(T, c0, c0 + 0.3, c0 + 0.5, c0 + 0.85), leve = k01(T, c0 + 0.62, c0 + 1.12), large = 0.16 * Math.sin(PI * leve), z = secoue(T) * c, J = m3(JOINTES, LEVEES, leve), Jz: V3 = [J[0], J[1] + 0.05 * z * leve, J[2]], v = k01(T, c0 + 0.85, c0 + 1.25), rL = regarde(P_DAME, PI, e, [P_LUI[0], 2.3, P_LUI[2]]);
  return [dameP(T, P_DAME, PI, c > 0.35 ? larme(F("joie", "haut", "rire"), 2) : larme(F("grand", "haut", "o")), { ouv: c > 0.35 ? RIT(T) : 1, d: ELLE(Jz, large), torse: 0.05 + 0.3 * plie - 0.14 * leve + 0.045 * z, tete: [mel(0.1, rL[0] * 0.75, v), mel(0.1 + 0.2 * plie, -0.26, leve) + 0.05 * z, 0.08 * z] }),
    lui(k01(T, c0 + 0.35, c0 + 0.6) > 0.5 ? larme(F("joie", "haut", "rire")) : F("grand", "haut", "sourire"), { ouv: k01(T, c0 + 0.35, c0 + 0.6) > 0.5 ? RIT(T, 1.7) : 0, g: LUI(Jz, large), torse: 0.02 - 0.05 * leve + 0.03 * secoue(T, 2) * c, tete: [regarde(P_LUI, PI, 1, [P_DAME[0], 2.2, P_DAME[2]])[0] * 0.9, 0.02 - 0.08 * leve + 0.03 * secoue(T, 2) * c, 0] })];
}
/** Elle court, à sa façon : tout petits pas, le portrait brandi à deux mains au-dessus de la tête. Lui, sous les cyprès, salue. */
export const trajetCourse = (d: Donnees) => trajet([[0.7, 28.4], [0.5, 32.0], [-0.1, 36.0], [0.0, 44]], deb(d, "COU") - 0.9, 3.9);
function course(d: Donnees, T: number): ActeurM[] {
  const e = ECH.dame, z = secoue(T), w = suit(trajetCourse(d), T, e, () => 0, { amp: 0.2, haut: { torse: 0.06, tete: [0.08 * Math.sin(T * 5.5), -0.12, 0.12 * Math.sin(T * 5.5)] } }), sq0 = squelette(w.p, w.ry, w.pose, e), C = tr(sq0.torse, [-0.98, 2.02 + 0.05 * z, 0.3], [-0.1, 0, -0.08 + 0.1 * Math.sin(T * 5.5)]), q = saisir(w.p, w.ry, e, { ...w.pose, bg: [-1.5 + 0.3 * z, 0.75, -0.9] }, { d: pt(C, [0.06, -0.44, 0.0]) }), p: V3 = [w.p[0], w.p[1], w.p[2]];
  const L0: V3 = [1.85, 0, 26.6], h = 2.95 + 0.1 * Math.sin(T * 9);
  return [perso("dame", p, w.ry, q, larme(F("joie", "haut", "rire"), 2), { ouv: RIT(T), plus: (L) => photoMari(L, C, 0.66) }), pers(T, "moi", L0, larme(F("joie", "doux", "rire")), { ry: -0.1, d: [L0[0] - 0.95 + 0.26 * Math.sin(T * 9), h, L0[2] + 0.35], bg: [-0.1, 0.1, -0.2], ouv: 1 })];
}
// ------------------------------------------------------------------ Une porte s'ouvre : les mêmes yeux
export const ouvrePorte = (d: Donnees, T: number): number => 0.5 + 0.5 * k01(T, deb(d, "POR") - 0.05, deb(d, "POR") + 0.4);
function village(d: Donnees, T: number): ActeurM[] {
  const a = deb(d, "POR"), e = ECH.dame, p: V3 = [-2.02, 0, 1.25], ry = vers(p, [0.1, 0, 0.2]), leve = k01(T, a + 0.42, a + 0.85), z = secoue(T), f: V3 = [0.2, H_MARCHE, 0.14], vu = k01(T, a + 0.62, a + 0.85);
  const base = tenue(T, p, ry, e, 3, { dos: 0.06, torse: 0.03, regard: [f[0], 2.4, f[2]], fort: 0.4 }), bas = dev(p, ry, e, [-0.05, 1.45, 0.62]), haut: V3 = [-1.06, 2.02, 1.1], c = m3(bas, haut, leve), C = tr(null, [c[0], c[1] + 0.02 * z * leve, c[2]], [-0.06, mel(ry, 0.12, leve), 0], e), q = plante(p, ry, e, saisir(p, ry, e, base, { d: pt(C, [-0.05, -0.47, 0.02]), g: m3(pt(C, [0.3, -0.35, 0.05]), dev(p, ry, e, [0.22, 1.72, 0.52]), leve) }));
  const fi = 0.97, bf: Pose = tenue(T, f, 0, fi, 7, { bg: mixM([-0.1, 0.12, -0.25], [-1.0, -0.42, -1.95], vu), bd: mixM([-0.55, 0.2, -0.8], [-1.0, -0.42, -1.95], vu), tete: [mel(0, regarde(f, 0, fi, [-1.06, 2.1, 1.1])[0] * 0.75, vu), 0.02, 0.05 * vu], torse: 0.02 + 0.05 * vu });
  return [perso("dame", p, ry, q, larme(F("grand", "haut", "sourire"), 2), { ouv: 1, plus: (L) => photoMari(L, C, 0.66) }), acteur("fille", f, 0, fi, bf, FILLE, vu > 0.5 ? { ...REGARD, bouche: "o", larmes: 1 } : REGARD, {})];
}

/** « Aujourd'hui » : le pull de la maison (le même que dans la cuisine, juste après). */
const AUJ: Partial<Style> = { tenue: "pull", haut: "#34343F", c2: "#3A3A46", c3: "#34343F" };
// ------------------------------------------------------------------ La petite pierre
/** Où il se tient pour graver, pour cacher le prénom, pour raconter. */
export const P_GRA: V3 = [5.02, 0, -31.28], RY_GRA = PI + 0.5, P_RAC: V3 = [4.0, 0, -30.35];
/** Où se pose sa main : au milieu de la bande, donc sur le prénom, à chaque image où la face de la pierre se voit. */
const MAIN_P: V3 = [PRENOM[0] + 0.02, PRENOM[1] + 0.03, PRENOM[2] + 0.13];
/** Coups de maillet (instants) : ils cessent à « c'est moi qui l'ai choisi ». */
export const coupsMaillet = (d: Donnees): number[] => { const a = deb(d, "NOM"), k = K(d); return [0, 1, 2, 3].map((i) => a + 0.24 + i * 0.52).filter((t) => t < k.nom + 0.15); };
function pierre(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), g = aGenoux(T, 1), ry = RY_GRA, p = P_GRA;
  if (s === "NOM") {
    const C = coupsMaillet(d), t1 = C[C.length - 1] + 0.3, fini = k01(T, t1, t1 + 0.4); let u = 0; for (const c of C) u = Math.max(u, fen(T, c - 0.3, c - 0.08, c - 0.08, c)); // il arme, puis frappe
    const pointe: V3 = [PRENOM[0] + 0.1, PRENOM[1] + 0.05, PRENOM[2] + 0.02], tete: V3 = [pointe[0] + 0.14, pointe[1] + 0.2, pointe[2] + 0.5], tenu: V3 = [pointe[0] + 0.08, pointe[1] + 0.1, pointe[2] + 0.3], md: V3 = m3([tete[0] + 0.32, tete[1] + 0.02, tete[2] + 0.36], [tete[0] + 0.62, tete[1] + 0.34, tete[2] + 0.5], u), repos = dev(p, ry, 1, [-0.42, 1.02, 0.42]), r = regarde(p, ry, 1, [PRENOM[0], 0.4, PRENOM[2]]), loin = k01(T, k.choisi - 0.45, k.choisi + 0.05);
    return [pers(T, "moi", p, fini > 0.5 ? larme(F(loin > 0.5 ? "normal" : "bas", "doux", "sourire")) : F("bas", "doux", "doux"), { ry, style: AUJ, base: { ...g, torse: 0.13 }, torse: 0.13, tete: [r[0] * (1 - 0.6 * loin) + 0.05, mel(0.3, -0.02, loin), 0.1 * loin], g: m3(tenu, MAIN_P, fini), d: m3(md, repos, fini), posture: "genoux", saisit: ["tombe"], plus: (L, sq) => { if (fini < 0.35) ciseau(L, pointe, tete); maillet(L, sq); } })];
  }
  const pG: V3 = [4.98, 0, -31.3], rG = -PI / 2 - 0.5;
  // GRA : la main posée à plat sur le prénom ; on ne lit que la date
  const v = k01(T, k.dessus - 0.2, k.dessus + 0.35), w = k01(T, k.grave + 0.5, k.grave + 1.0), cote = regarde(pG, rG, 1, [1.2, 2.2, -29.6], 1, 1.1);
  return [pers(T, "moi", pG, larme(F(w > 0.5 ? (T > k.date + 0.05 ? "joie" : "normal") : "bas", "doux", "sourire")), { ry: rG, style: AUJ, base: { ...g, torse: 0.13 }, torse: 0.13, tete: [mel(-0.12, cote[0] * 0.95, w), mel(0.3, 0.06, w) - 0.04 * v, 0.1], d: [MAIN_P[0] - 0.28, MAIN_P[1] - 0.07, MAIN_P[2]], g: dev(pG, rG, 1, [0.32, 0.88, 0.42]), posture: "genoux", saisit: ["tombe"] })];
}

// ------------------------------------------------------------------ Les dimanches : il raconte sa semaine avec les mains, comme maman
/** Assis par terre devant la pierre, les mains qui racontent (grands gestes : un aller-retour en 0,9 s). */
function raconte(T: number, p: V3, ry: number, face: Face, o: O & { ampl?: number } = {}): ActeurM {
  const w = 7.0, A = o.ampl ?? 1, x = Math.sin(T * w), y = Math.sin(T * w * 0.5 + 1); const b = parTerre(T);
  return pers(T, "moi", p, face, { ry, base: { ...b, torse: 0.1 }, torse: 0.1 + 0.03 * y, bg: [-0.55 + 0.26 * A * x, 0.42 + 0.2 * A * y, -0.72], bd: [-0.55 - 0.26 * A * x, -0.42 - 0.2 * A * y, -0.72], tete: [0.12 * y, 0.05 + 0.05 * x, 0.08 * y], posture: "assis", ouv: ([1, 2, 1, 0, 2, 1] as const)[Math.floor(T * 7) % 6], ...o });
}
const RY_RAC = vers(P_RAC, [PETITE[0], 0, PETITE[2]]);
const CHEMISE: Style = { peau: "#E9BE98", poil: "#6A4428", iris: "#5A3E26", coupe: "court", tenue: "chemise", haut: "#7FB2DE", c2: "#F4F0E6", bas: "#5A5A66", pied: "#4A3A32", semelle: "#3A363A" };
function dimanches(d: Donnees, T: number): ActeurM[] {
  const s = saisonDim(d, T), a = raconte(T, P_RAC, RY_RAC, F("joie", "haut", "rire"));
  if (s === "ete") return [acteur("moi", a.p, a.ry, 1, a.pose, CHEMISE, { ...a.face, traits: [] }, { ouv: a.ouv, posture: "assis", plus: (L, sq) => meches(L, sq.tete) } as Partial<ActeurM>)];
  return [raconte(T, P_RAC, RY_RAC, F("joie", "haut", "rire"), s === "hiver" ? { plus: (L, sq) => { moufleMain(L, sq, "g"); moufleMain(L, sq, "d"); } } : {})];
}
/** Armand arrive par l'allée qui vient de chez maman, s'arrête, soulève sa casquette aux trois : à lui, à la petite pierre, à la tombe de maman au loin. */
export const saluts = (d: Donnees): number[] => { const k = K(d); return [k.raconte + 0.4, k.semaine + 0.25, k.semaine + 0.58]; };
const ARM_FIN: V3 = [5.95, 0, -24.6];
export const trajetArmand = (d: Donnees) => trajet([[10.6, -24.6], [ARM_FIN[0], ARM_FIN[2]]], deb(d, "RAC") - 1.2, 2.9, { arrivee: K(d).raconte + 0.1 });
function semaine(d: Donnees, T: number): ActeurM[] {
  const e = ECH.armand, C = saluts(d), w = suit(trajetArmand(d), T, e, () => 0, { amp: 0.05, haut: { torse: 0.12 } }), M = repereBr(w.p, w.ry, 0.19), pris = k01(T, C[0] - 0.32, C[0] - 0.06), leve = k01(T, C[0] - 0.05, C[0] + 0.2), haut = squelette(w.p, w.ry, w.pose, e), front = pt(haut.tete, [-0.42, 0.86, 0.34]), air = dev(w.p, w.ry, e, [-0.86, 2.95, -0.22]);
  const cibles: V3[] = [[P_RAC[0], 1.6, P_RAC[2]], [PETITE[0], 0.4, PETITE[2]], [P_RAC[0] - 3, 1.6, -30]], n = T < C[1] - 0.1 ? 0 : T < C[2] - 0.1 ? 1 : 2, u = n === 0 ? 1 : k01(T, C[n] - 0.1, C[n] + 0.16), r0 = regarde(w.p, w.ry, e, cibles[Math.max(0, n - 1)]), r1 = regarde(w.p, w.ry, e, cibles[n]), hoche = C.reduce((m, c) => m + 0.2 * fen(T, c - 0.02, c + 0.16, c + 0.18, c + 0.38), 0);
  let q = voute({ ...w.pose }, 0.12); q.tete = [mel(r0[0], r1[0], u), mel(r0[1], r1[1], u) * 0.6 + hoche, 0]; const po: V3 = poignee(M, -1), dD = T < C[0] - 0.32 ? po : leve > 0 ? m3(front, air, leve) : m3(po, front, pris); q = saisir(w.p, w.ry, e, q, { g: poignee(M, 1), d: dD });
  return [raconte(T, P_RAC, RY_RAC, F("joie", "haut", "rire"), { style: AUJ }), perso("armand", w.p, w.ry, q, F("joie", "doux", "sourire"), { ...(leve > 0 ? { style: ARMAND_NU } : {}), plus: (L, sq) => { if (leve > 0) casquetteTenue(L, tr(null, pt(paume(sq, "d"), [0.12, 0.06, 0.02]), [-0.9, w.ry, 0])); } })];
}

// ------------------------------------------------------------------ Les chaussures pleines de terre ; quelqu'un demande
const PULL = AUJ;
function seuil(d: Donnees, T: number): ActeurM[] {
  const k = K(d), p: V3 = [PAILLASSON[0] - 0.02, 0.04, PAILLASSON[2] - 0.2], ry = -PI / 2 + 0.42, a = deb(d, "PAI"), u = k01(T, a + 0.1, a + 0.45), tape = u * Math.max(0, Math.sin((T - a - 0.45) * 7.4)) * k01(T, a + 0.42, a + 0.5), e = 1;
  let q: Pose = { ...debout(T, 2), torse: 0.1 + 0.05 * u, tete: [-0.12, 0.44, 0.06], bg: [-0.2, 0.34, -0.45], bd: [-0.45, 0.4, -0.95] }; q = plante(p, ry, e, respire(q, T, 2, 0.08)); const sq = squelette(p, ry, q, e); q.jd = jambeVers(sq, "d", dev(p, ry, e, [-0.28, 0.42 * u - 0.12 * tape + 0.02, 0.5 * u])); q.pd = -0.5 * u - 0.12 * tape;
  return [perso("moi", p, ry, q, F("bas", "haut", T > k.terre - 0.1 ? "sourire" : "doux"), { style: PULL, plus: (L, s2) => terreux(L, s2, 0.85) })];
}
/** Instants où un talon tape le paillasson (mottes qui tombent, sons). */
export const tapes = (d: Donnees): number[] => { const a = deb(d, "PAI") + 0.45; return [0, 1].map((i) => a + (Math.PI * (0.5 + 2 * i)) / 7.4); };
export const P_ENF: V3 = [13.3, 0, 39.25], P_DEM: V3 = [11.75, 0, 40.1];
function demande(d: Donnees, T: number): ActeurM[] {
  const k = K(d), a = deb(d, "DEM"), eE = 0.62, rE = vers(P_ENF, P_DEM) + 0.5, rM = vers(P_DEM, P_ENF) - 0.6, montre = fen(T, a + 0.12, a + 0.5, k.dis + 0.1, k.dis + 0.5), parle = T > k.demande - 0.4 && T < k.demande + 0.45, arche: V3 = [0.8, 3.6, 30];
  const vA = k01(T, k.dis + 0.95, k.dis + 1.4), rA = regarde(P_DEM, rM, 1, [15.0, 4.0, 42.2], 1, 1.1), rB = regarde(P_DEM, rM, 1, [P_ENF[0], 1.75, P_ENF[2]]), non = 0.17 * Math.sin((T - k.dis) * 8) * fen(T, k.dis, k.dis + 0.2, k.dis + 0.65, k.dis + 0.9);
  const sh = squelette(P_ENF, rE, debout(T, 1), eE), ep = pt(sh.brasD, [0, 0, 0]), dir: V3 = [arche[0] - ep[0], arche[1] - ep[1], arche[2] - ep[2]], n = Math.hypot(...dir), bout: V3 = [ep[0] + dir[0] / n * 0.62, ep[1] + dir[1] / n * 0.62 + 0.12, ep[2] + dir[2] / n * 0.62], rEA = regarde(P_ENF, rE, eE, arche, 1, 1.05), rEM = regarde(P_ENF, rE, eE, [P_DEM[0], 1.75, P_DEM[2]]);
  const pe = tenue(T, P_ENF, rE, eE, 1, { torse: 0.02 - 0.06 * montre, tete: [mel(rEM[0], rEA[0] * 0.75, montre * (1 - k01(T, k.demande - 0.35, k.demande - 0.05))), mel(rEM[1], -0.16, montre), 0.08], bg: [-0.3, 0.2, -0.5], bd: [-0.1, 0.1, -0.2], d: bout, kd: montre });
  const g = aGenoux(T, 1), base: Pose = { ...g, torse: 0.08 };
  const R: ActeurM[] = [pers(T, "moi", P_DEM, vA > 0.4 ? F("joie", "doux", "sourire") : F("normal", "doux", T > k.dis + 0.25 ? "sourire" : "doux"), { ry: rM, style: AUJ, base, torse: 0.08, tete: [mel(rB[0] * 0.4, rA[0] * 0.8, vA) + non, mel(rB[1], rA[1], vA), 0.06 * (1 - vA)], posture: "genoux", d: dev(P_DEM, rM, 1, [-0.34, 1.0, 0.42]), g: dev(P_DEM, rM, 1, [0.34, 1.0, 0.42]), plus: (L, sq) => terreux(L, sq, 0.7) }), acteur("enfant", P_ENF, rE, eE, pe, ENFANT, F("grand", "haut", parle ? "o" : T > k.dis + 0.5 ? "sourire" : "doux", [0, 0], ["taches", "joues"]), { ouv: parle ? ([1, 2, 1, 0] as const)[Math.floor(T * 8) % 4] : 0 })];
  // au fond, la dame et la fille de son mari montent ensemble vers l'arche, un bouquet dans les bras
  const j = trajet([[4.6, 39.6], [1.0, 32.6]], a - 0.8, 1.05), w = suit(j, T, ECH.dame, () => 0, { amp: 0.3, haut: { bg: [-0.8, -0.3, -1.0], bd: [-0.8, -0.3, -1.0], tete: [-0.35, 0, 0] } }), j2 = trajet([[6.3, 38.8], [2.7, 31.8]], a - 0.8, 1.05), w2 = suit(j2, T, 0.97, () => 0, { amp: 0.6, haut: { tete: [0.4, 0.05, 0] } });
  R.push(perso("dame", w.p, w.ry, voute(w.pose, 0.08), F("joie", "doux", "sourire"), { plus: (L, sq) => bouquet(L, tr(sq.torse, [0, 0.25, 0.62], [0.2, 0, 0]), 9, ["#F7DC4A", "#FFFFFF", "#F2A0B8"], 1.0) }), acteur("fille", w2.p, w2.ry, 0.97, w2.pose, FILLE, REGARD, {}));
  return R;
}

export function jeu(d: Donnees, T: number): ActeurM[] {
  const s = H.seg(d, T);
  if (s === "VUE" || s === "MAN") return aube(d, T, s);
  if (s === "COU") return course(d, T); if (s === "POR") return village(d, T);
  if (s === "NOM" || s === "GRA") return pierre(d, T, s); if (s === "DIM") return dimanches(d, T); if (s === "RAC") return semaine(d, T);
  if (s === "PAI") return seuil(d, T); if (s === "DEM") return demande(d, T);
  return banc(d, T, s);
}
void bx; void av; void finDe; void FM; void ({} as ListeO);
