/** « Règle n°32 » (regle-vu) — les gens : Samir (14 ans), son père, la copine, les habitants. Chaque geste part d'un mot. PUR. */
import { acteur, F, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { debout, mixM, mixP as mixP0, pt, tr, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, flechit, mixP, parcouru, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { COIN, E, EC, EP, ES, H, H_BANC, HUBLOT, J_COPINE, J_DAME, J_FACTEUR, J_PAPA, J_SUIT, J_VEDETTE, PI, X_PAPA, X_SAMIR, alea, borne, fen, k01, lisse, mel, parle, t, type Donnees, type V3 } from "./histoire";
import { H_CH, H_PAPA, PAN33 } from "./lieux";
import { bonnetBain, brosse, casqueChantier, casqueCou, chaussons, cuillere, gamelle, gilet, neigeEpaules, telephone, trottinette } from "./objets";
import { CART } from "./vus";
void mixP0;

// ------------------------------------------------------------------ Styles
const PEAU = "#C98F63";
const SAMIR: Style = { peau: PEAU, poil: "#17151C", coupe: "degrade", iris: "#5A3A20", tenue: "hoodie", haut: "#2456D6", bas: "#2E3548", pied: "#F2EEE6", c2: "#7FA8FF", semelle: "#FF7A4A" };
const SAMIR_PYJ: Style = { ...SAMIR, tenue: "pyjama", haut: "#F2B04A", bas: "#F2B04A", c2: "#FFF0CC", pied: "#4FB8C8", semelle: "#2F8F9A" };
const SAMIR_BAIN: Style = { ...SAMIR, coupe: "chauve", tenue: "peignoir", haut: "#FFFFFF", bas: PEAU, c2: "#FFB8D0", pied: PEAU, semelle: "#2F8F9A", mhaut: "laine", mbas: "peau" };
export const PAPA: Style = { peau: "#BE8258", poil: "#2E2420", coupe: "court", iris: "#6A4426", tenue: "chemise", haut: "#4E5A74", bas: "#39425A", pied: "#7A4E30", c2: "#3E485E", semelle: "#2A2420", carrure: 1.08 };
const COPINE: Style = { peau: "#8A5A3C", poil: "#2A1A16", coupe: "boucles", iris: "#3A2418", tenue: "veste", haut: "#FFCB2E", bas: "#3E5FA8", pied: "#F0506A", c2: "#FFF3C8", semelle: "#FFFFFF", mhaut: "tissu" };
const DAME: Style = { peau: "#F0C8A4", poil: "#8A4A2E", coupe: "chignon", iris: "#3E7A5A", tenue: "manteau", haut: "#A84A8A", bas: "#4A3A5A", pied: "#5A2A4A", c2: "#F2C8E0", c3: "#5A2A5A", acc: ["chapeau", "boucles"], mhaut: "laine" };
const MONSIEUR: Style = { peau: "#E8B48C", poil: "#6A4A30", coupe: "meche", iris: "#3E8A5A", tenue: "costume", haut: "#3F7F6A", bas: "#2E5A4C", pied: "#4A2E20", c2: "#2E5A4C", c3: "#F0803A", acc: ["cravate"] };
const FACTEUR: Style = { peau: "#7A4E34", poil: "#1E1614", coupe: "court", iris: "#2A1A14", tenue: "veste", haut: "#3E6FD0", bas: "#28324E", pied: "#2A2A30", c2: "#FFD23A", c3: "#FFD23A", acc: ["casquette", "sac"], mhaut: "tissu" };

type O = Partial<ActeurM> & { rx?: number };
/** Samir : cheveux en brosse, casque autour du cou, et ce qu'il tient. */
const samir = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}, st: Style = SAMIR): ActeurM => { const { plus, ...r } = o; return acteur("samir", p, ry, ES, pose, st, face, { ...r, plus: (L, sq, T) => { if (st !== SAMIR_BAIN) brosse(L, sq); if (st === SAMIR) casqueCou(L, sq); plus?.(L, sq, T); } }); };
const papa = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { plus, ...r } = o; return acteur("papa", p, ry, EP, pose, PAPA, { ...face, traits: [...(face.traits ?? []), "barbe", "rides"] }, { ...r, plus: (L, sq, T) => { gilet(L, sq); plus?.(L, sq, T); } }); };
const deb = (p: V3, ry: number, ech: number, T: number, g = 0, o: Partial<Pose> = {}): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g));
const vg = (T: number, g = 0) => 0.04 * Math.sin(T * 1.3 + g);
/** Bouche de celui qui parle. */
const LV = (d: Donnees, T: number, q: "samir" | "papa" | "copine") => { const v = parle(d, T, q); return { ouv: v, parle: v > 0 }; };

function calcul(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), u = T - e.c(pl), S = LV(d, T, "samir");
  switch (pl) {
    case "cereales": case "gauche": case "regarde": {
      const p: V3 = [0, 0, 0], a = k01(T, e.g, e.g + 0.2) * (1 - k01(T, e.dr, e.dr + 0.24)), b = k01(T, e.dr, e.dr + 0.24) * (1 - k01(T, e.c("regarde") + 0.05, e.c("regarde") + 0.4)), A = a - b, n = k01(T, e.nous, e.nous + 0.24);
      const mv = k01(T, -0.35, e.fige), base = assisSur(T, H_CH, ES), rec = 0.1 * k01(T, 0, 0.3), M: V3 = [mel(-0.2, -0.36, mv) + 0.06 * A, mel(1.36, 1.32, mv), mel(0.74, 0.6, mv)];
      const reg = regarde(p, 0, ES, [0.2, 2.0, 5.2], 1), pose = saisir(p, 0, ES, { ...base, roulis: -0.46 * A, torse: -0.04 - rec, tete: [reg[0] * n, 0.03 + reg[1] * n, 0.34 * A] }, { d: M, g: [0.36, 1.1, 0.52] });
      return [samir(p, 0, pose, n > 0.5 ? F("grand", "inquiet", "pince") : F("grand", "haut", T < e.fige + 0.05 ? "o" : "pince", [-0.6, 0]), { ...S, posture: "assis", etat: { touche: ["chaise", "table"] }, plus: (L, sq) => cuillere(L, tr(null, pt(paume(sq, "d"), [0, 0, 0]), [0, 1.2, 0]), 1) })];
    }
    case "panneau": {
      const p: V3 = [-4.72, 0, 0.25], ry = 0.22, mo = k01(T, t(d, 1, 1), t(d, 1, 2)), w = k01(T, e.fc(pl) - 0.7, e.fc(pl) - 0.4);
      const base = deb(p, ry, ES, T, 0, { tete: [-0.5 * mo * (1 - w) + 0.1, 0, vg(T)], bg: [0.02, 0.1, -0.35] });
      return [samir(p, ry, saisir(p, ry, ES, base, { d: [-5.16, 1.5 + 0.03 * Math.sin(T * 5), 0.66] }, mo), F("normal", "haut", "doux", [0, 0]), { ...S })];
    }
    case "reponds": case "reste": {
      const pd: V3 = [-0.55, 0, 0.42], pm: V3 = [1.22, 0, 0.4], ok = k01(T, e.envoie, e.envoie + 0.15), rg = k01(T, e.range, e.range + 0.35), pp = k01(T, e.plop, e.plop + 0.12), tp = 0.03 * Math.sin(T * 26) * (1 - ok);
      const bd0 = deb(pd, 0.28, 0.98, T, 1, { tete: [0.05, 0.34 * (1 - ok), 0] }), pose1 = saisir(pd, 0.28, 0.98, bd0, { g: [pd[0] + 0.32, 1.52 - 0.35 * ok + tp, pd[2] + 0.62], d: [pd[0] - 0.02, 1.5 - 0.35 * ok - tp, pd[2] + 0.62] });
      const tm = regarde(pm, -0.2, 1.02, [pm[0] - 0.8, 2.55, pm[2] + 0.3], 1), bm = deb(pm, -0.2, 1.02, T, 2, { tete: [mel(mel(-0.1, 0.12, rg), 0.4 * tm[0], pp), mel(0.36 * (1 - rg), 0.05, pp), 0.12 * pp], torse: -0.08 * pp });
      const pose2 = saisir(pm, -0.2, 1.02, saisir(pm, -0.2, 1.02, bm, { d: [pm[0] - 0.3, 1.58, pm[2] + 0.62] }, 1 - rg), { d: [pm[0] - 0.56, 0.98, pm[2] + 0.22] }, rg);
      return [
        acteur("dame", pd, 0.28, 0.98, pose1, DAME, pl === "reste" && T > e.plop + 0.1 ? F("grand", "haut", "o") : ok > 0.5 ? F("joie", "haut", "sourire") : F("bas", "doux", "pince"), { plus: (L, sq) => telephone(L, tr(paume(sq, "g", [-0.12, 0.02, 0.12]), [0, 0, 0], [-0.7, 0.2, 0]), 0.9, "#F0506A") }),
        acteur("monsieur", pm, -0.2, 1.02, pose2, MONSIEUR, pp > 0.4 ? F("grand", "haut", "o") : rg > 0.4 ? F("normal", "plat", "pince") : F("bas", "plat", "pince"), { plus: (L, sq) => { if (rg < 0.75) telephone(L, tr(paume(sq, "d", [0, 0.02, 0.12]), [0, 0, 0], [-0.7, 0, 0]), 0.9, "#22305F"); } }),
        ...passants(d, T, [3]),
      ];
    }
    case "nait": {
      const j = J_SUIT(d), m = suit(j, T, ES, undefined, { amp: 1 }), so = k01(T, e.sort - 0.05, e.sort + 0.12), av = k01(T, e.part - 0.05, e.part + 0.25), p = m.p;
      const der = regarde(p, m.ry, ES, [p[0] - 1.4, 1.2, 0.9], 1), base: Pose = { ...m.pose, tete: [mel(0.05, der[0] * 0.9, av), mel(mel(0.36, -0.02, so), 0, av), 0], torse: (m.pose.torse ?? 0) - 0.08 * so * (1 - av) };
      return [samir(p, m.ry, saisir(p, m.ry, ES, base, { g: [p[0] + 0.3, 1.24, p[2] + 0.6] }, 1 - av), so > 0.4 && av < 0.6 ? F("grand", "haut", "o") : av > 0.6 ? F("normal", "inquiet", "pince") : F("bas", "plat", "pince"), { ...S, plus: (L, sq) => telephone(L, tr(paume(sq, "g", [0, 0.03, 0.12]), [0, 0, 0], [-0.75, 0, 0]), 0.9) }), ...passants(d, T, [4])];
    }
    case "cligne": {
      const p: V3 = [10.2, 0, 0.2], ry = 0.62, so = fen(T, e.souffle, e.souffle + 0.12, e.souffle + 0.5, e.souffle + 0.7), ag = fen(T, e.agite - 0.1, e.agite + 0.08, e.agite + 0.65, e.agite + 0.95), fin = k01(T, e.fc(pl) - 0.35, e.fc(pl) - 0.2), r = regarde(p, ry, ES, [p[0] + 1.3, 2.05, p[2] + 0.35], 0.85);
      const base = deb(p, ry, ES, T, 0, { torse: 0.1 * so, tete: [r[0] * (1 - 0.75 * fin), r[1] - 0.02, 0.06 * so] });
      return [samir(p, ry, saisir(p, ry, ES, base, { g: [p[0] + 0.72 + 0.1 * Math.sin(T * 15), 1.42 + 0.05 * Math.cos(T * 15), p[2] + 0.66] }, ag), fin > 0.5 ? F("plisse", "triste", "pince", [0, 0], [], 1) : so > 0.3 ? F("plisse", "colere", "o") : F("grand", "colere", "pince"), { ...S })];
    }
    case "gens": {
      const a = suit(J_FACTEUR(d), T, 1.0, undefined, { amp: 1.1 }), b = suit(J_DAME(d), T, 0.98, undefined, { amp: 0.6 });
      return [acteur("facteur", a.p, a.ry, 1.0, { ...a.pose, tete: [-0.5, -0.02, 0] }, FACTEUR, F("normal", "haut", "sourire")), acteur("dame", b.p, b.ry, 0.98, { ...b.pose, tete: [-0.5, -0.04, 0] }, DAME, F("normal", "doux", "sourire"))];
    }
    case "volets": case "claque": {
      const p: V3 = [0, 0, -0.72], cl = pl === "claque", o = k01(T, e.ouvre, e.ouvre + 0.32), voit = cl ? 1 : k01(T, t(d, 3, 8), t(d, 3, 8) + 0.2), f1 = cl ? k01(T, e.claque - 0.1, e.claque + 0.12) : 0, et = fen(T, e.ouvre + 0.3, e.ouvre + 0.5, t(d, 3, 8) - 0.05, t(d, 3, 8) + 0.15) * (cl ? 0 : 1);
      const base = deb(p, 0, ES, T, 0, { tete: [cl ? 0.22 * Math.sin(u * 9) * (1 - f1) : 0, -0.05 - 0.1 * et, 0], torse: -0.06 * voit - 0.05 * et, bg: mixM([-0.4, 0.2, -0.6], [-2.6, 0.35, -0.5], et), bd: mixM([-0.4, 0.2, -0.6], [-2.6, 0.35, -0.7], et) });
      const pousse = cl ? f1 * (1 - k01(T, e.claque + 0.25, e.claque + 0.35)) : 1 - k01(T, e.ouvre + 0.25, e.ouvre + 0.45), x = cl ? mel(0.62, 0.22, k01(T, e.claque, e.claque + 0.2)) : mel(0.2, 0.62, o), z = -0.12;
      return [samir(p, 0, saisir(p, 0, ES, base, { g: [x, 1.6, z], d: [-x, 1.6, z] }, pousse), voit > 0.5 ? F("grand", "haut", cl ? "force" : "o") : et > 0.3 ? F("joie", "doux", "sourire") : F("plisse", "doux", "pince"), { ...S, etat: { touche: ["volet"] } }, SAMIR_PYJ)];
    }
    case "douche": {
      const p: V3 = [0, 0, 0.5], k = k01(T, e.c(pl) + 0.12, e.c(pl) + 0.42), base = deb(p, 0, ES, T, 0, { tete: [mel(0, 0.62, k), mel(0.02, -0.34, k), 0.1 * k], torse: 0.05 });
      return [samir(p, 0.12, saisir(p, 0.12, ES, base, { g: [-0.12, 1.5, 0.98], d: [0.16, 1.38, 0.98] }), F("grand", "inquiet", "pince"), { ...S, plus: (L, sq) => { bonnetBain(L, sq); chaussons(L, sq, PEAU); } }, SAMIR_BAIN)];
    }
    case "cartable": {
      const p: V3 = [1.72, 0, -0.35], ry = 0.72, k = k01(T, e.cart - 0.25, e.cart - 0.05), rc = k01(T, e.cart + 0.02, e.cart + 0.22), r = regarde(p, ry, ES, [CART[0], CART[1] + mel(0.8, 1.2, rc), CART[2]], 0.9), q = p;
      const base = deb(q, ry, ES, T, 0, { tete: [r[0], r[1], 0], torse: 0.12 * (1 - rc) - 0.14 * rc, bg: mixM([-0.4, 0.1, -0.7], [-1.0, 0.5, -1.2], rc), bd: mixM([-0.3, 0.1, -0.6], [-1.1, 0.5, -1.3], rc) });
      return [samir(q, ry, saisir(q, ry, ES, base, { g: [CART[0] - 0.4, CART[1] + mel(0.78, 1.22, k), CART[2] + mel(0.2, -0.28, k)] }, 1 - rc), rc > 0.3 ? F("grand", "haut", "o") : F("bas", "plat", "pince"), { ...S, etat: { touche: ["cartable", "tabouret"] } })];
    }
    case "bus": {
      const p: V3 = [0, 0, 1.35], ry = 0, b = 0.03 * Math.sin(T * 2.6), g = Math.sin(u * 3.4), v = k01(T, e.pris + 0.2, e.pris + 0.4);
      const base = deb(p, ry, ES, T, 0, { roulis: b, tete: [0.6 * g * (1 - v), 0.02, -b], bg: [0.02, 0.1, -0.3] });
      return [samir(p, ry, saisir(p, ry, ES, base, { d: [-0.74, 2.34, 1.6] }), v > 0.5 ? F("normal", "triste", "pince") : F("grand", "inquiet", "pince", [0, 0]), { ...S }, { ...SAMIR, acc: ["sac"], c3: "#D8452F" })];
    }
    case "copine": {
      const j = J_COPINE(d), s = parcouru(j, T), pr = borne((T - j.t1 + 0.35) / 0.4), pc: V3 = [j.pts[0][0] + (j.pts[j.pts.length - 1][0] - j.pts[0][0]) * (s / j.l), 0.245, mel(j.pts[0][1], j.pts[j.pts.length - 1][1], s / j.l)], ryc = mel(PI / 2, 0.98, lisse(pr)), ps: V3 = [0.98, 0, 0.5], rys = -0.5, C = LV(d, T, "copine"), hau = k01(T, t(d, 5, 5), t(d, 5, 6)), n = [Math.sin(ryc), Math.cos(ryc)], q = [Math.cos(ryc), -Math.sin(ryc)];
      const gu = (s1: number): V3 => [pc[0] + n[0] * 0.5 + q[0] * 0.34 * s1, 1.8, pc[2] + n[1] * 0.5 + q[1] * 0.34 * s1], rc = regarde(pc, ryc, EC, [ps[0], 2.1, ps[2]], 0.75), bc = deb(pc, ryc, EC, T, 1, { tete: [mel(rc[0], rc[0] - 0.7, fen(T, t(d, 5, 4), t(d, 5, 4) + 0.15, t(d, 5, 7), t(d, 5, 8))), -0.04, 0.08 * Math.sin(T * 3)] });
      const rs = regarde(ps, rys, ES, [pc[0], 2.0, pc[2]], 0.6);
      return [
        acteur("copine", pc, ryc, EC, saisir(pc, ryc, EC, saisir(pc, ryc, EC, bc, { g: gu(1), d: gu(-1) }), { d: [pc[0] + 0.1, 1.72, pc[2] + 0.72] }, fen(T, t(d, 5, 5) - 0.1, t(d, 5, 5) + 0.15, t(d, 5, 8), t(d, 5, 8) + 0.3)), COPINE, F("grand", "haut", hau > 0.5 ? "rire" : "sourire"), { ...C, etat: { enLair: true, saisit: ["trottinette"] }, plus: (L) => trottinette(L, tr(null, [pc[0], 0, pc[2]], [0, ryc, 0]), s * 6) }),
        samir(ps, rys, deb(ps, rys, ES, T, 0, { tete: [rs[0], 0.04, vg(T)], bg: [0.02, 0.1, -0.3], bd: [0.02, 0.12, -0.3] }), F("normal", "inquiet", "pince"), { ...S }),
      ];
    }
    case "vedette": {
      const m = suit(J_VEDETTE(d), T, ES, undefined, { amp: 1.35 }), c = fen(T, e.col - 0.25, e.col, e.col + 0.6, e.col + 0.85), sq = squelette(m.p, m.ry, m.pose, ES), A = pt(sq.torse, [0.24, 0.92, 0.36]), B = pt(sq.torse, [-0.24, 0.92, 0.36]);
      return [samir(m.p, m.ry, saisir(m.p, m.ry, ES, { ...m.pose, torse: -0.09, roulis: 0.06 * Math.sin(m.s * 5.2), tete: [-0.32 + 0.12 * Math.sin(T * 1.6), -0.13, 0.05] }, { g: A, d: B }, c), F("plisse", "haut", "sourire"), { ...S }), ...passants(d, T, [6])];
    }
    case "soir": {
      const p: V3 = [X_SAMIR, 0, -0.02], k = k01(T, e.touche - 0.55, e.touche - 0.15), to = k01(T, e.touche - 0.25, e.touche + 0.1), r = regarde(p, 0.0, ES, [0.36, 1.6, 0.9], 0.8), base = assisSur(T, H_BANC, ES);
      const las: Pose = saisir(p, 0, ES, { ...base, torse: 0.34, tete: [0.05 + 0.1 * Math.sin(T * 2), 0.3, 0] }, { g: [p[0] + 0.32, 1.22, 0.62], d: [p[0] - 0.32, 1.22, 0.62] }), ouv = saisir(p, 0, ES, { ...base, torse: 0.1, tete: [r[0] * 0.8, r[1], 0], bd: [-0.7, 0.05, -0.8] }, { g: [-0.02, 0.92, 0.62] }, to);
      return [samir(p, 0, mixP(las, ouv, k), k > 0.6 ? F("normal", "inquiet", "pince") : F("bas", "triste", "triste", [0, 0], ["cernes"]), { ...S, posture: "assis", etat: { touche: ["banc", "dossier"] } })];
    }
    case "un": case "deux": case "quarante": return [pere(d, T, pl)];
    case "ilDit": return [pereEcrit(d, T)];
    case "grille": case "seule": {
      const p: V3 = [X_SAMIR, 0, -0.02], g = pl === "grille", c = T > e.compris, k = k01(T, t(d, 8, 7) - 0.1, t(d, 8, 7) + 0.15), base = assisSur(T, H_BANC, ES), r1 = regarde(p, 0, ES, [0.68, 1.0, 0.1], 0.72);
      const a: Pose = { ...base, torse: -0.02, tete: [g ? (c ? 0.05 : 0.55 * Math.sin((T - e.c("grille")) * 3.2)) : mel(r1[0], 0.12, k), g ? -0.16 : mel(r1[1], 0, k), 0.03] };
      return [samir(p, 0, a, g ? F("grand", "haut", c ? "o" : "pince") : k > 0.5 ? F("normal", "triste", "doux") : F("normal", "inquiet", "doux"), { ...S, posture: "assis", etat: { touche: ["banc", "dossier"] } })];
    }
    case "moi": {
      const p: V3 = [X_SAMIR, 0, -0.02], h = fen(T, t(d, 9, 13) - 0.1, t(d, 9, 13) + 0.12, t(d, 9, 18), t(d, 9, 18) + 0.35), base = assisSur(T, H_BANC, ES), w = k01(T, t(d, 9, 10), t(d, 9, 12));
      const a = saisir(p, 0, ES, { ...base, torse: mel(0.2, 0.02, h), tete: [mel(0.3, -0.05, w), mel(0.24, -0.02, w), 0.12 * h] }, { g: [p[0] + mel(0.3, 0.88, h), mel(0.86, 1.38, h), mel(0.62, 0.55, h)], d: [p[0] - mel(0.3, 0.86, h), mel(0.86, 1.38, h), mel(0.62, 0.55, h)] });
      return [samir(p, 0, a, h > 0.4 ? F("normal", "haut", "triste") : F(w > 0.4 ? "normal" : "bas", "triste", "triste"), { ...S, posture: "assis", etat: { touche: ["banc", "dossier"] } })];
    }
    case "jamais": case "pasUne": {
      const p: V3 = [0.02, 0, 1.45], b = pl === "pasUne" ? 0 : k01(T, t(d, 10, 7), t(d, 10, 8)), base = deb(p, 0, ES, T, 0, { tete: [vg(T), 0.05 + 0.08 * b, 0.04], torse: 0.04 });
      return [samir(p, 0, saisir(p, 0, ES, base, { g: [-0.06, 1.36, 1.98], d: [0.14, 1.24, 1.98] }), F(b > 0.6 ? "bas" : "normal", "triste", pl === "pasUne" ? "pince" : "triste", [0, 0], [], pl === "pasUne" ? 1 : 0), { ...S, plus: (L, sq) => telephone(L, tr(sq.torse, [0.04, 0.42, 0.62], [0, PI, 0.12]), 0.3) })];
    }
    case "ecrit": case "effet": case "points": case "longtemps": case "aussi": {
      const p: V3 = [X_SAMIR, 0, -0.02], base = assisSur(T, H_BANC, ES), leve = pl === "ecrit" ? 0 : k01(T, e.envoi + 0.25, e.envoi + 0.7), tape = pl === "ecrit" || T < e.envoi + 0.1 ? 0.02 * Math.sin(T * 24) : 0, ap = fen(T, e.envoi - 0.12, e.envoi, e.envoi + 0.06, e.envoi + 0.25);
      const dots: V3 = [0.7, 2.4, 1.75], ciel: V3 = [0.6, 4.6, 5], cib: V3 = pl === "effet" ? ciel : dots, voit = pl === "longtemps" ? k01(T, e.voit, e.voit + 0.35) : pl === "aussi" ? 1 : 0, r0 = regarde(p, 0, ES, cib, 0.9), r1 = regarde(p, 0, ES, [COIN[0], 2.2, COIN[2]], 1, 0.68);
      const pose = saisir(p, 0, ES, { ...base, torse: mel(0.14, 0.0, leve), tete: [mel(mel(0.03, r0[0], leve), r1[0], voit), mel(mel(0.26, r0[1], leve), r1[1], voit), 0] }, { g: [p[0] + 0.12, mel(1.0, 0.9, leve) + tape, mel(0.72, 0.66, leve)], d: [p[0] - 0.14, mel(0.97, 0.88, leve) - tape - 0.04 * ap, mel(0.72, 0.66, leve)] });
      const f = pl === "ecrit" ? F("bas", T > t(d, 11, 3) ? "doux" : "inquiet", T > t(d, 11, 3) ? "doux" : "pince") : pl === "effet" ? (leve > 0.5 ? F("grand", "haut", "o") : F("bas", "doux", "doux")) : pl === "points" ? F("grand", "haut", "doux") : voit > 0.5 ? F("grand", "haut", "sourire", [0.95, -0.12]) : F("normal", "inquiet", "doux");
      const S1 = samir(p, 0, pose, f, { ...S, posture: "assis", etat: { touche: ["banc", "dossier"] }, plus: (L, sq) => telephone(L, tr(paume(sq, "g", [-0.1, 0.03, 0.12]), [0, 0, 0], [-0.75, 0.2, 0]), 0.9) });
      if (pl !== "aussi" && !(pl === "longtemps" && T > e.voit)) return [S1];
      return [S1, rentre(d, T)];
    }
    case "abonne": {
      const p: V3 = [-0.86, 0, 1.6], ry = 0.3, k = fen(T, e.pousse - 0.35, e.pousse, e.pousse + 0.35, e.pousse + 0.7), base = deb(p, ry, ES, T, 0, { tete: [-0.2 + 0.22 * k, -0.02, 0.06 * Math.sin(T * 3)], bd: mixM([-0.05, 0.1, -0.3], [-0.5, 0.35, -1.5], k01(T, t(d, 13, 2), t(d, 13, 3))) });
      return [samir(p, ry, saisir(p, ry, ES, base, { g: [-0.12, 1.88, 2.06] }, k), F("normal", "haut", "sourire"), { ...S })];
    }
    case "demain": {
      const p: V3 = [PAN33[0] + 1.75, 0, PAN33[2] + 0.55], ry = -0.18, k = k01(T, e.tournePan - 0.15, e.tournePan + 0.2), base = deb(p, ry, ES, T, 0, { tete: [mel(0.1, -0.35, k) + 0.3 * k01(T, t(d, 13, 8) - 0.05, t(d, 13, 8) + 0.15), 0, 0.05], bg: [0.02, 0.1, -0.3] });
      return [samir(p, ry, saisir(p, ry, ES, base, { d: [p[0] - 0.72, 1.75, p[2] + 0.38] }, k), F("normal", "haut", "sourire"), { ...S })];
    }
    case "question": {
      const ps: V3 = [X_SAMIR, 0, -0.02], pp: V3 = [X_PAPA, 0, 0.0], bs = assisSur(T, H_BANC, ES), bp = assisSur(T, H_BANC, EP, 2), pr = fen(T, e.frite, e.frite + 0.3, e.frite + 0.55, e.frite + 0.95), man = fen(T, e.frite + 0.6, e.frite + 1.0, e.clin - 0.75, e.clin - 0.4), rire = k01(T, e.clin - 0.3, e.clin), ts = 0.14 + 0.2 * k01(T, e.clin + 0.1, e.clin + 0.4);
      const as: Pose = saisir(ps, 0, ES, { ...bs, torse: 0.03, tete: [ts, -0.02, 0.05 * Math.sin(T * 2)] }, { g: [ps[0] + 0.2, 0.86, 0.52], d: [ps[0] - 0.28, 0.86, 0.5] });
      const rp = regarde(pp, 0, EP, [ps[0], 1.75, 0.6], 0.62), ap: Pose = saisir(pp, 0, EP, saisir(pp, 0, EP, { ...bp, torse: 0.04, tete: [mel(-0.12, rp[0], mel(0.3, 0.45, rire)), 0.04, 0] }, { g: [pp[0] + 0.34, 0.95, 0.56], d: [pp[0] - 0.3, 0.95, 0.56] }), { d: [mel(0.26, 0.6, man), mel(0.98, 1.16, man), mel(0.34, 0.74, man)] }, Math.max(pr, man));
      return [samir(ps, 0, as, F("normal", rire > 0.5 ? "haut" : "doux", rire > 0.5 ? "rire" : "sourire"), { ...S, posture: "assis", etat: { touche: ["banc", "dossier"] } }), papa(pp, 0, ap, F("normal", rire > 0.5 ? "haut" : "doux", rire > 0.5 ? "rire" : "sourire"), { posture: "assis", etat: { touche: ["banc", "dossier"] }, plus: (L, sq) => { if (man > 0 || pr > 0.6) { const h = pt(paume(sq, "d"), [0, -0.04, 0.12]); L.b.push({ m: tr(null, [h[0], h[1] + 0.1, h[2]], [0.3, 0.2, 0.3], [0.05, 0.26, 0.05]), c: "#FFC93E", k: "mat", nom: false }); } } })];
    }
  }
  return [];
}

// ------------------------------------------------------------------ Le père
/** Dans la pupille : TOUJOURS la même place et la même pose ; seuls changent la pluie, le casque, la neige, la nuit. */
function pere(d: Donnees, T: number, pl: string): ActeurM {
  const e = E(d), p: V3 = [0, 0, 0], LP = LV(d, T, "papa"), h0 = pl === "un" ? t(d, 6, 8) : pl === "deux" ? t(d, 7, 2) : t(d, 7, 7), mal = pl === "un" ? T - e.c("un") : pl === "deux" ? T - e.c("deux") : T - e.c("quarante"), leve = k01(T, h0 - 0.35, h0 - 0.1), fils = pl === "quarante" ? k01(T, t(d, 7, 9) - 0.05, t(d, 7, 9) + 0.15) : 0;
  const base = assisSur(T, H_PAPA, EP), loin = 0.05 * Math.sin(mal * 2.4), pose = saisir(p, 0, EP, { ...base, torse: 0.02 + 0.015 * Math.sin(T * 2), tete: [mel(-0.24, 0.02, leve), mel(0.08, -0.03, leve), 0.05 * fils] }, { d: [-0.66, 1.42 + 0.02 * Math.sin(T * 7), 0.92 + loin], g: [0.3, 1.1, 0.62] });
  return papa(p, 0, pose, leve > 0.5 ? F("normal", fils > 0.5 ? "doux" : "haut", fils > 0.5 ? "sourire" : "doux") : F("plisse", "inquiet", "pince", [0, 0]), { ...LP, posture: "assis", etat: { touche: ["planche", "parpaing"] }, plus: (L, sq) => {
    telephone(L, tr(paume(sq, "d", [0.0, 0.05, 0.14]), [0, 0, 0], [-0.95, -0.25, 0]), 0.9, "#3A3E4A"); gamelle(L, tr(null, [0.02, 1.0, 0.56], [0.12, 0, 0]), true); if (pl !== "un") casqueChantier(L, sq, pl === "quarante" ? 1 : 0); if (pl === "quarante") neigeEpaules(L, sq, 1);
  } });
}
/** À midi, en vrai : il commence une phrase, l'efface, et écrit la sienne. */
function pereEcrit(d: Donnees, T: number): ActeurM {
  const e = E(d), p: V3 = [0, 0, 0], u = (T - e.c("ilDit")) / Math.max(0.5, e.fc("ilDit") - e.c("ilDit")), env = k01(T, t(d, 10, 16) - 0.05, t(d, 10, 16) + 0.15), so = fen(u, 0.3, 0.38, 0.46, 0.56), base = assisSur(T, H_PAPA, EP), tp = 0.022 * Math.sin(T * 17) * (1 - so) * (1 - env);
  const pose = saisir(p, 0, EP, { ...base, torse: 0.12 - 0.1 * so, tete: [0.02 + 0.05 * Math.sin(T * 1.7), mel(0.26, 0.02, Math.max(so, env)), 0] }, { g: [0.16, mel(1.36, 1.2, env) + tp, 0.8], d: [-0.2, mel(1.32, 1.16, env) - tp, 0.82] });
  return papa(p, 0, pose, so > 0.4 ? F("haut", "triste", "pince") : env > 0.5 ? F("normal", "doux", "doux") : F("bas", "inquiet", "pince"), { posture: "assis", etat: { touche: ["planche", "parpaing"] }, plus: (L, sq) => { telephone(L, tr(paume(sq, "g", [-0.16, 0.04, 0.12]), [0, 0, 0], [-0.7, 0.15, 0]), 0.9, "#3A3E4A"); } });
}
/** Il rentre, au coin de la rue, le téléphone à l'oreille, la gamelle à la main. */
function rentre(d: Donnees, T: number): ActeurM {
  const m = suit(J_PAPA(d), T, EP, undefined, { amp: 0.5 }), sq = squelette(m.p, m.ry, m.pose, EP), o = pt(sq.tete, [0.62, 0.28, 0.06]), LP = LV(d, T, "papa"), dit1 = T > E(d).aussi - 0.1;
  return papa(m.p, m.ry, saisir(m.p, m.ry, EP, { ...m.pose, tete: [-0.1, 0.04, 0.1], bd: [m.pose.bd[0] * 0.6, 0.1, -0.12] as Mb }, { g: o }), dit1 ? F("normal", "doux", "sourire") : F("normal", "doux", "doux"), { ...LP, plus: (L, q) => { telephone(L, tr(q.tete, [0.5, 0.3, 0.06], [0.2, PI / 2, 0]), 0.6, "#3A3E4A"); gamelle(L, tr(null, pt(paume(q, "d"), [0, -0.64, -0.06]), [0, m.ry, 0]), false); } });
}

// ------------------------------------------------------------------ Les habitants (figurants)
const HAB: Style[] = [
  { peau: "#E8B48C", poil: "#C8893A", coupe: "carre", tenue: "pull", haut: "#4FA87A", bas: "#3A4A6A", pied: "#F2EEE6", c2: "#8FD0A8", c3: "#F2F0E0" },
  { peau: "#8A5A3C", poil: "#1E1614", coupe: "afro", tenue: "tshirt", haut: "#F0705A", bas: "#4A5A8A", pied: "#FFFFFF", c2: "#FFD8C8" },
  { peau: "#F0C8A4", poil: "#D8D4CC", coupe: "couronne", tenue: "manteau", haut: "#5A7AA8", bas: "#3A3A4A", pied: "#4A3020", c2: "#A8C0E0", c3: "#5A7AA8" },
  { peau: "#C98F63", poil: "#2A1A16", coupe: "queue", tenue: "robe", haut: "#4FB8C8", bas: "#4FB8C8", pied: "#F0506A", c2: "#FFFFFF" },
];
const TRAJ: Record<number, { a: V3; b: V3; v: number; s: number; at: "reponds" | "nait" | "gens" | "vedette" }> = {
  3: { a: [6.6, 0, -0.8], b: [-9, 0, -0.8], v: 1.9, s: 1.2, at: "reponds" }, 4: { a: [13.5, 0, -0.8], b: [2, 0, -0.8], v: 1.7, s: 8.6, at: "nait" }, 6: { a: [-7, 0, -0.8], b: [12, 0, -0.8], v: 0.9, s: 3.0, at: "vedette" },
};
function passants(d: Donnees, T: number, ids: number[]): ActeurM[] {
  const R: ActeurM[] = [];
  for (const i of ids) {
    const q = TRAJ[i]; if (!q || q.v === 0) continue;
    const j = { ...suitDe(d, i, q) }, m = suit(j, T, 0.96, undefined, { amp: 0.9, g: i });
    R.push(acteur(`hab${i}`, m.p, m.ry, 0.92 + 0.1 * alea(i), m.pose, HAB[i % 4], F("normal", "doux", "sourire"), { figurant: true }));
  }
  return R;
}
import { trajet, type Trajet } from "../physique/mouvement";
const mp = new WeakMap<Donnees, Map<number, Trajet>>();
function suitDe(d: Donnees, i: number, q: { a: V3; b: V3; v: number; s: number; at: "reponds" | "nait" | "gens" | "vedette" }): Trajet { let m = mp.get(d); if (!m) mp.set(d, (m = new Map())); let j = m.get(i); if (!j) m.set(i, (j = trajet([[q.a[0], q.a[2]], [q.b[0], q.b[2]]], E(d).c(q.at) - q.s / q.v - 0.16, q.v))); return j; }
void flechit; void HUBLOT;

// ------------------------------------------------------------------ Mémoire (les yeux regardent la tête de Samir : on ne la recalcule pas quarante-six fois)
const mem = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] { let m = mem.get(d); if (!m) mem.set(d, (m = new Map())); const k = Math.round(T * 1e4); let a = m.get(k); if (!a) { if (m.size > 40) m.clear(); m.set(k, (a = calcul(d, T))); } return a; }
/** Centre de la tête de quelqu'un. */
export const teteDe = (d: Donnees, id: string, T: number): V3 | undefined => { const a = acteurs(d, T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : undefined; };
