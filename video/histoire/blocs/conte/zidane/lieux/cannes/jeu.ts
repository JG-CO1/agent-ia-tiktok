/** Jeu du lieu « cannes » : qui est là, où, et ce qu'il fait, plan par plan. Personne ne remue les lèvres sur la voix, sauf Lacombe quand il explique. PUR. */
import { ASSISE } from "../../../atelier/decors";
import { dit, type Donnees } from "../../../atelier/temps";
import { oiseau } from "../../../atelier/oiseaux";
import { paume } from "../../../atelier/persos";
import { COPAINS, EQ, GENS, ZZ, carton, coupe, eponge, frappe, joueur, seau, tenueDe, victoire, type Equipe } from "../../commun";
import { BANC, CUIS, HB, TEL, combine, valise, V } from "./decor";
import { H, K, boueux, deb, type Seg } from "./coupe";
import { E, ENTREE, P1, P3, PB, SEAU, TIR, V2, VITRE4, XM, Z2, balle1, balle5, coupeP, epongeM, eponge2, eponge3, eponge4, eponge6, friteTenue, gardien, jongleur, platP, rang, s1, s3, sB, seauBanc, servante } from "./trajets";
import { B, F, PI, PRET, TACLE, acteur, agenoux, alea, assied, assisSur, borne, bx, cligne, court, cy, debout, k01, liste, loc, m3, mel, mixP, piste, pq, pt, respire, saisir, sp, squelette, suit, tient, tr, trajet, tube, va, vers, type ActeurM, type Face, type P2, type Pose, type Style, type V3 } from "./outils";
import { texCarte } from "./toile";

type Fz = Parameters<typeof F>;
/** Visage de Yazid, qui cligne des yeux. */
const Z = (T: number, y: Fz[0], s: Fz[1], b: Fz[2], r?: Fz[3], tr0?: Fz[4]): Face => F(cligne(T, 2) && y !== "joie" ? "ferme" : y, s, b, r, tr0);
const PULL: Style = { ...ZZ.ado, coupe: "court" };
const MERE = GENS.accueil, COACH = GENS.lacombe;
const sifflet: ActeurM["plus"] = (L, sq) => { for (const s of [-1, 1]) B(L, [s * 0.15, 0.72, 0.29], [0.035, 0.5, 0.05], "#F2B82E", "tissu", sq.torse, [0, 0, s * -0.32]); B(L, [0, 0.46, 0.33], [0.16, 0.11, 0.1], "#D8DEE8", "metal", sq.torse); };
const BX = BANC[0];

// ------------------------------------------------------------------ Figurants qui jouent au fond (le terrain vit)
const COURSES: Array<[P2[], number, Equipe, number]> = [
  [[[-8, -14], [-3, -4], [-6, 6], [-1, 16]], 4.6, EQ.rouge, 1], [[[4, 14], [0, 5], [3, -6], [-3, -16]], 4.8, EQ.gardienGris, 2], [[[-12, 8], [-9, -2], [-2, -8], [6, -10]], 4.2, EQ.rouge, 3],
  [[[10, -12], [6, -2], [9, 9], [2, 15]], 4.4, EQ.gardienGris, 4], [[[-14, -8], [-12, 3], [-7, 12], [-10, 20]], 4.0, EQ.gardienGris, 5], [[[14, 6], [8, 1], [12, -10], [4, -18]], 4.5, EQ.rouge, 6],
];
const PISTES = COURSES.map((c) => piste(c[0]));
const match = (d: Donnees, T: number, s: Seg, dx = 0, n = 6, dz = 0): ActeurM[] => COURSES.slice(0, n).map(([, v, e, g], i) => { const q = PISTES[i], a = court(q, 1.5 + v * (T - deb(d, s)), v, 0.95, { g: alea(g) * 2 }); return joueur(`eq${i}`, [a.p[0] + dx, 0, a.p[2] + dz], a.ry, a.pose, e, { g, ech: 0.95, figurant: true }); });

/** Assis sur le banc de touche, à la place `z`. */
const auBanc = (T: number, id: string, st: Style, f: Face, z: number, e: number, o: Parameters<typeof assied>[7] = {}, ry = PI / 2): ActeurM => assied(T, id, st, f, [BX + 0.06, 0, z], ry, HB, { ech: e, ...o });
const coudes = (z: number, e: number, y = 1.0): { mg: V3; md: V3 } => ({ mg: [BX + 0.78 * e, y, z - 0.2 * e], md: [BX + 0.78 * e, y, z + 0.2 * e] });

const QUI: Record<Seg, (d: Donnees, T: number) => ActeurM[]> = {
  "ARR-1": (d, T) => {
    const t0 = deb(d, "ARR-1"), k = K(d), a = suit(trajet([[-5.6, 0.7], [0, 0.7]], t0 - 0.55, 2.35, { ryFin: 1.35 }), T, E.q, () => 0, { haut: { bd: [0.08, 0.1, -0.12] }, regard: T < k.loin ? [8, 2.6, 2.2] : [9, 2.6, -6] });
    const p = suit(trajet([[-3.4, 3.4], [-18, 3.4]], t0 - 1.2, 1.7), T, 1), q = suit(trajet([[-3.6, 5.45], [-18, 5.45]], t0 - 1.2, 1.7), T, 1);
    return [acteur("yazid", a.p, a.ry, E.q, a.pose, PULL, Z(T, "normal", "inquiet", "ferme"), { plus: (L, sq) => { const m = pt(sq.coudeD, [0, -0.5, 0]); valise(L, tr(null, [m[0], m[1] + 0.02, m[2]], [0, a.ry, 0])); } }),
      acteur("dame", p.p, p.ry, 1, p.pose, { ...COPAINS[2], tenue: "robe", haut: "#F2B84A", bas: "#F2B84A", coupe: "long", c2: "#FFFFFF", acc: ["chapeau"], c3: "#F6EAD0" }, F("normal", "plat", "sourire"), { figurant: true }), acteur("monsieur", q.p, q.ry, 1.04, q.pose, { ...COPAINS[6], tenue: "chemise", haut: "#FFFFFF", bas: "#C8B48A", court: false }, F("normal", "plat", "sourire"), { figurant: true })];
  },
  "ARR-2": (d, T) => {
    const k = K(d), p: V3 = [0.02, 0, -3.02], ry = 1.72, u = T - deb(d, "ARR-2"), lache = k01(T, k.yazid - 0.75, k.yazid - 0.3), lisseM = 0.5 + 0.5 * Math.sin(u * 4.2 - 1.2);
    const y = tient(T, "yazid", PULL, Z(T, "normal", "doux", T > k.yazid ? "sourire" : "ferme", T < k.yazid - 0.6 ? [0.8, -0.1] : undefined), p, ry, { ech: E.q, tete: [mel(0.24, -0.26, k01(T, k.yazid - 0.8, k.yazid - 0.35)), mel(0.06, -0.02, k01(T, k.yazid - 0.8, k.yazid - 0.35)), 0], mg: [mel(0.2, 0.72, lisseM), 2.0, -V.z + 0.2], kg: 1 - lache });
    const as = (i: number, x: number, st: Style, b: Pose["bg"]) => assied(T, `cop${i}`, st, F("normal", "plat", i ? "rire" : "ferme"), [x, 0, -V.z + 0.62], 0.1, 0.49, { ech: 0.92, g: i * 3, figurant: true, torse: i ? 0.02 : 0.42, bg: b, bd: b });
    return [y, as(0, -2.2, { ...COPAINS[0], haut: "#C8262E" }, [-1.05, 0.05, -0.3]), as(1, -4.15, { ...COPAINS[1], haut: "#A8ACB2" }, [-0.8, 0.1, -0.7]), tient(T, "cop2", { ...COPAINS[3], haut: "#C8262E" }, F("normal", "plat", "sourire"), [-3.6, 0, -0.9], 1.2, { ech: 0.94, figurant: true, bg: [-2.4, 0.3, -1.3], bd: [-2.4, 0.3, -1.3] })];
  },
  "FRI-1": (d, T) => {
    const c = coupeP(d, T), k = K(d), l = k01(T, k.coupe + 0.12, k.coupe + 0.5), p: V3 = [-1.0, 0, 0.42];
    const m = suit(trajet([[4.6, -0.75], [2.5, -0.6]], deb(d, "FRI-1") - 0.75, 1.9, { ryFin: -1.35 }), T, 0.98, () => 0, { haut: { bg: [-0.75, 0.12, -1.0], bd: [-0.75, 0.12, -1.0] }, regard: [-1, 1.9, 0.4] });
    return [tient(T, "yazid", PULL, Z(T, l > 0.5 ? "normal" : "bas", "doux", l > 0.4 ? "sourire" : "ferme"), p, -PI / 2, { ech: E.q, torse: 0.16 - 0.08 * l, tete: [-0.1 + 0.25 * l, 0.22 - 0.2 * l, 0], mg: [c[0] + 0.16, c[1] + 0.34, c[2] + 0.26], md: [c[0] + 0.16, c[1] + 0.34, c[2] - 0.26], kg: 1 - l, kd: 1 - l, plus: (L) => coupe(L, tr(null, c, [0, 1.1, 0]), "carton", 0.98) }),
      acteur("mere", m.p, m.ry, 0.98, m.pose, MERE, F("joie", "haut", "sourire"), { plus: (L, sq) => { const q = tr(sq.torse, [0, 0.32, 0.62]); for (let i = 0; i < 3; i++) B(L, [0, i * 0.13, 0], [0.8, 0.12, 0.52], ["#F6F0E4", "#8AC0D8", "#F2B8A0"][i], "laine", q); } })];
  },
  "FRI-2": (d, T) => [...table(d, T, { regard: m3([1.2, 1.7, 0.6], platP(d, T), 0.35), f: Z(T, T > K(d).plat ? "grand" : "normal", "haut", T > K(d).plat ? "o" : "ferme"), haut: T > K(d).plat }), mere(d, T)],
  "FRI-3": (d, T) => [...table(d, T, { regard: T < K(d).mercredi ? [CUIS.plat[0], 1.75, 0.4] : [2.2, 1.95, 1.9], f: Z(T, T < K(d).mercredi ? "grand" : "joie", "haut", "sourire"), leve: 0.05 }), mere(d, T)],
  "FRI-4": (d, T) => {
    const k = K(d), fr = friteTenue(d, T), fini = k01(T, k.pain - 0.62, k.pain - 0.42), ferme = k01(T, k.pain - 0.34, k.pain - 0.04), pain = CUIS.pain;
    const mg: V3 = fini > 0 ? m3([fr.p[0] + 0.02, fr.p[1] + 0.14, fr.p[2]], [pain[0] + 0.5, mel(1.5, 1.38, ferme), pain[2] - 0.02], fini) : [fr.p[0] + 0.12, fr.p[1] + 0.12, fr.p[2] + 0.02], md: V3 = m3([pain[0] - 0.56, 1.27, pain[2] - 0.05], [pain[0] - 0.5, mel(1.5, 1.38, ferme), pain[2] - 0.02], fini);
    return [assied(T, "yazid", { ...PULL, tenue: "tshirt" }, Z(T, "bas", "doux", "sourire"), [0, 0, -1.13], 0, ASSISE(0.96), { ech: E.q, torse: 0.1, tete: [-0.12, 0.3, 0], mg, md }), mere(d, T)];
  },
  "FRI-5": (d, T) => {
    const k = K(d), a = deb(d, "FRI-5"), m = croque(d, T), mord = T < k.jure - 0.1, mache = Math.sin((T - k.jure) * 15);
    return [assied(T, "yazid", { ...PULL, tenue: "tshirt" }, mord ? F(T > a + 0.2 ? "ferme" : "grand", "haut", "o") : F("joie", "haut", mache > 0 ? "pince" : "ferme", undefined, ["joues"]), [0, 0, -1.13], 0, ASSISE(0.96), { ech: E.q, torse: 0.1, ouv: mord ? 2 : 0, tete: [0, mord ? -0.06 : 0.02 + 0.03 * mache, 0], mg: [m[0] + 0.42, m[1] - 0.06, m[2]], md: [m[0] - 0.42, m[1] - 0.06, m[2]], plus: (L, sq) => { if (!mord) for (const s of [-1, 1]) sp(L, [s * 0.3, 0.19 + 0.012 * mache, 0.36], [0.26, 0.24 + 0.03 * mache, 0.18], PULL.peau, "peau", undefined, sq.tete); } }), mere(d, T, true)];
  },
  "FRI-6": (d, T) => { const a = deb(d, "FRI-6"), x = 3.25; return [tient(T, "mere", MERE, F("joie", "doux", "sourire"), [x, 0, -1.2], -1.12, { ech: 0.98, tete: [-0.12, -0.12, 0], md: [2.5 + 0.3 * Math.sin((T - a) * 7), 2.46, -1.78], plus: (L, sq) => { const q = pt(sq.coudeD, [0, -0.45, 0]), b: V3 = [q[0] - 0.42, q[1] + 0.32, q[2] - 0.22]; tube(L, q, b, 0.06, "#8A5A34", "bois"); for (let i = 0; i < 9; i++) sp(L, [b[0] + 0.13 * Math.sin(i * 2.1), b[1] + 0.12 * Math.cos(i * 1.7), b[2] + 0.1 * Math.sin(i * 1.3)], [0.24, 0.3, 0.24], i % 2 ? "#F2B8A0" : "#F6D8C4", "laine"); } })]; },
  "FRI-7": (d, T) => auTel(d, T), "FRI-8": (d, T) => auTel(d, T),
  "SUS-1": (d, T) => {
    const a = court(P1, s1(d, T), 5.6, E.q, { tete: [0, 0.16, 0] }), b = balle1(d, T).p, j = (i: number, p: V3, e: Equipe) => { const o = PRET(T, i); return joueur(`adv${i}`, p, vers(p, a.p), tient(T, "x", ZZ.cannes, F("normal", "plat", "ferme"), p, vers(p, a.p), { ...o, ech: 0.95 }).pose, e, { g: i, ech: 0.95, face: F("plisse", "colere", "ferme") }); };
    void b; return [va("yazid", a, E.q, ZZ.cannes, Z(T, "normal", "plat", "ferme")), j(1, [-3.6, 0, -7.4], EQ.gardienGris), j(2, [3.9, 0, -2.6], EQ.gardienGris), ...match(d, T, "SUS-1", 15, 4, -12)];
  },
  "SUS-2": (d, T) => {
    const k = K(d), D = deb(d, "SUS-2"), u = T - k.choc, q = piste([[0, Z2 - 2], [0, 14]]), s = 2 + V2 * (Math.min(T, k.choc) - D) + (u > 0 ? 1.7 * (1 - Math.exp(-2.6 * u)) : 0), a = court(q, s, V2, E.q, { tete: [0, 0.12, 0] });
    const c = k01(u, 0, 0.5), app = k01(u, 0.26, 0.5), bras: V3 = [mel(-2.35, -2.08, app), mel(0.45, 0.34, app), mel(-0.5, -0.12, app)], vole: Pose = { y: -0.05, torse: mel(-0.34, -0.26, app), tete: [0, mel(-0.6, -1.0, k01(u, 0.5, 0.8)), 0], bg: bras, bd: bras, jg: [0.35, 0.1, 0.5], jd: [0.1, 0.12, 0.9], pg: 1, pd: 1 };
    const y = u > 0 ? acteur("yazid", [0, 0.21 * c + 0.4 * Math.sin(PI * borne(u / 0.5)), a.p[2]], 0, E.q, mixP(a.pose, vole, k01(u, 0, 0.22)), ZZ.cannes, F(u > 0.45 ? "ferme" : "grand", "inquiet", u > 0.45 ? "pince" : "o"), { rx: 1.45 * c * c * (3 - 2 * c), posture: c > 0.6 ? "couche" : undefined, etat: { enLair: true, touche: ["tacle"], glisse: true } }) : va("yazid", a, E.q, ZZ.cannes, Z(T, "normal", "plat", T > k.trop ? "sourire" : "ferme"), { etat: { touche: ["tacle"] } });
    const zc = Z2 + V2 * (k.choc - D), t1 = k.choc - 0.42, qd = piste([[8.4, zc - 4.6], [5.4, zc - 1.4], [2.9, zc + 0.35]]), av = court(qd, Math.max(0.1, qd.l - 5.4 * (t1 - T)), 5.4, 0.97), g = k01(T, t1 - 0.05, t1 + 0.18), x = mel(2.9, 1.42, 1 - Math.exp(-4.2 * Math.max(0, T - t1)));
    const def = T < t1 ? joueur("tacle", av.p, av.ry, av.pose, EQ.gardienGris, { g: 1, ech: 0.97, face: F("plisse", "colere", "ferme") }) : joueur("tacle", [x, 0, zc + 0.35], mel(av.ry, -PI / 2, g), mixP(court(qd, qd.l, 5.4, 0.97).pose, TACLE, g), EQ.gardienGris, { g: 1, ech: 0.97, face: F("plisse", "colere", "ferme"), etat: { enLair: true, glisse: true, touche: ["yazid"] } });
    return [y, def, ...match(d, T, "SUS-2", 14, 4, -20)];
  },
  "SUS-3": (d, T) => {
    const k = K(d), a = deb(d, "SUS-3"), p: V3 = [0, 0, 3.6], lv = k01(T, a - 0.25, a + 0.62), part = k.rend - 0.02;
    const q = piste([[0, 3.6], [1.0, 2.7], [2.15, 1.1], [3, 0]]), c = court(q, 4.4 * Math.max(0, T - part) + 0.05, 3.6, E.q, { haut: { torse: 0.3 } }), tour = k01(T, part - 0.3, part + 0.08);
    const y = T < part ? { ...tient(T, "yazid", ZZ.cannes, F("plisse", "colere", "pince", undefined, ["sueur"]), p, mel(0, 2.3, tour), { ech: E.q, y: mel(-0.4, -0.02, lv), torse: mel(0.62, 0.12, lv), tete: [0, mel(-0.62, -0.1, lv), 0], bg: [mel(-0.5, 0.15, lv), 0.24, -0.7], bd: [mel(-0.6, 0.15, lv), 0.24, -0.7], fort: 0.7 }), etat: { glisse: true } } : va("yazid", c, E.q, ZZ.cannes, F("plisse", "colere", "pince"), { etat: { glisse: true, touche: ["tacle"] } });
    const dp: V3 = [3.5, 0, -0.5]; return [y, joueur("tacle", dp, 2.5, tient(T, "x", ZZ.cannes, F("normal", "plat", "ferme"), dp, 2.5, { ech: 0.97, bg: [-0.5, 0.35, -1.2], bd: [-0.5, 0.35, -1.2] }).pose, EQ.gardienGris, { g: 1, ech: 0.97, figurant: true }), ...match(d, T, "SUS-3", 12, 4, -18)];
  },
  "SUS-3B": (d, T) => {
    const k = K(d), p: V3 = [0, 0, 0], l = k01(T, k.susp[0] - 0.72, k.susp[0] - 0.42), e = 1.0, bouche = loc(p, 0, [0.16, 2.1, 0.56], e), gy: V3 = [2.7, 0, -4.2];
    return [tient(T, "arbitre", GENS.arbitre, F("plisse", "colere", "o", undefined, ["joues"]), p, 0, { ech: e, tete: [-0.06, -0.04, 0], mg: bouche, bd: [mel(-0.2, -2.95, l), mel(0.1, 0.24, l), mel(-0.7, -0.05, l)], plus: (L, sq) => { const q = tr(sq.tete, [0.02, 0.2, 0.5]); B(L, [0, 0, 0], [0.13, 0.12, 0.2], "#D8DEE8", "metal", q); if (l > 0.02) carton(L, tr(sq.coudeD, [0, -0.6, 0.02], [PI, 0, 0], 1.7)); } }),
      tient(T, "yazid", ZZ.cannes, Z(T, "normal", "inquiet", "o"), gy, -0.5, { ech: E.q, figurant: true, bg: [-0.8, 0.6, -0.9], bd: [-0.8, 0.6, -0.9] }), ...match(d, T, "SUS-3B", -10, 4, -20)];
  },
  "SUS-4": (_d, T) => [auBanc(T, "yazid", ZZ.cannes, Z(T, "normal", "triste", "ferme"), 0, E.q, { torse: 0.42, tete: [0.1, -0.12, 0.05], ...coudes(0, E.q, 1.02) })],
  "SUS-5": (_d, T) => [auBanc(T, "yazid", PULL, Z(T, "bas", "triste", "ferme"), 0, E.q, { torse: 0.24, tete: [0.06, 0.08, 0], bg: [-0.75, -0.12, -1.3], bd: [-0.75, -0.12, -1.3] })],
  "SUS-6": (_d, T) => [auBanc(T, "yazid", { ...PULL, acc: ["echarpe", "bonnet"], c3: "#E8B83A", c2: "#F6F2E6" }, F("ferme", "triste", "pince", undefined, ["joues"]), 0, E.q, { torse: 0.34, roulis: 0.02 * Math.sin(T * 44), tete: [0.03 * Math.sin(T * 40), 0.02, 0], bg: [-0.8, -0.14, -1.6], bd: [-0.8, -0.14, -1.6] })],
  "LAC-1": (d, T) => {
    const a = deb(d, "LAC-1"), m = suit(trajet([[BX + 1.75, -7.2], [BX + 1.5, -3.4], [BX + 1.0, -1.5]], a - 0.75, 2.5, { ryFin: 0.55 }), T, 1.02, () => 0, { regard: [BX, 1.7, 0.95] }), vu = k01(T, a + 1.0, a + 1.4);
    return [auBanc(T, "yazid", ZZ.cannes, Z(T, vu > 0.5 ? "normal" : "bas", "triste", "ferme"), 0.95, E.q, { torse: 0.4 - 0.12 * vu, tete: [mel(-0.18, 0.1, vu), mel(0.3, -0.08, vu), 0], ...coudes(0.95, E.q, 1.0) }), acteur("lacombe", m.p, m.ry, 1.02, m.pose, COACH, F("normal", "doux", "ferme"), { plus: sifflet }), ...match(d, T, "LAC-1", 4)];
  },
  "LAC-2": (d, T) => {
    const k = K(d), u = k01(T, k.assoit, k.assoit + 0.55), tourne = k01(T, k.assoit + 0.8, k.assoit + 1.2), p: V3 = [mel(BX + 0.78, BX + 0.06, u), 0, -0.85], a = debout(T), b = assisSur(T, HB, 1.02, 2);
    return [auBanc(T, "yazid", ZZ.cannes, Z(T, "normal", "triste", "ferme"), 0.95, E.q, { torse: 0.24, regard: [BX + mel(2, 1.2, tourne), mel(1.43, 1.9, tourne), mel(1.46, -0.8, tourne)], bg: [-0.8, 0.05, -0.9], bd: [-0.8, 0.05, -0.9] }), acteur("lacombe", p, PI / 2, 1.02, { ...mixP(a, b, u), torse: 0.3 * Math.sin(PI * u) + 0.12 * u, tete: [-0.75 * tourne, 0.02, 0] }, COACH, F("normal", "doux", "ferme"), { posture: u > 0.6 ? "assis" : undefined, plus: sifflet, ouv: T > k.assoit + 1.1 ? dit(d, T, 2, 111, 113) : 0, etat: { glisse: true } }), ...match(d, T, "LAC-2", 2)];
  },
  "LAC-3": (d, T) => [ecoute(d, T, 0.18), parle(d, T, 115, 130, 0.5 + 0.12 * Math.sin(T * 2.2))],
  "LAC-4": (d, T) => { const k = K(d), s = k01(T, k.venge - 0.25, k.venge + 0.1), y = 1.0; return [auBanc(T, "yazid", ZZ.cannes, Z(T, "normal", "inquiet", "pince"), 0.95, E.q, { torse: 0.26, tete: [mel(-0.42, 0.02, s), mel(0.02, 0.2, s), 0], ...coudes(0.95, E.q, y) }, 1.42), parle(d, T, 131, 137, 0.4)]; },
  "LAC-5": (d, T) => { const b = balle5(d, T).p, a = deb(d, "LAC-5"), u = T - a, j = (i: number, P: P2[], t0: number, v: number, e: Equipe) => { const q = piste(P), c = court(q, borne(v * (u - t0) + 0.3, 0.1, q.l - 0.1), v, 0.96); return joueur(`eq${i}`, c.p, c.ry, c.pose, e, { g: i, ech: 0.96, figurant: true }); }; return [auBanc(T, "yazid", ZZ.cannes, Z(T, "normal", "triste", "ferme"), 0, E.q, { torse: 0.34, regard: [b[0], 0.9, b[2]], ...coudes(0, E.q, 1.0) }), j(1, [[BX + 3.3, -8.5], [BX + 3.0, -2], [BX + 2.8, 9]], 0, 4.4, EQ.rouge), j(2, [[BX + 4.6, 12], [BX + 4.4, 9], [BX + 4.2, 6.6]], 0.2, 4.6, EQ.gardienGris)]; },
  "LAC-6": (d, T) => { const k = K(d), o = k01(T, k.defouler - 0.2, k.defouler + 0.15), z = -0.85; return [ecoute(d, T, 0.3), assied(T, "lacombe", COACH, F(cligne(T, 5) ? "ferme" : "normal", "haut", o > 0.6 ? "sourire" : "ferme"), [BX + 0.06, 0, z], 0.95, HB, { ech: 1.02, torse: 0.1, tete: [mel(-0.1, 0.12, o), 0.04, 0.05 * o], ouv: dit(d, T, 2, 150, 156), bg: [mel(-0.8, -1.05, o), mel(0.05, 0.42, o), -1.0], bd: [mel(-0.8, -0.95, o), mel(0.05, 0.5, o), -1.1], plus: sifflet, touche: ["yazid"] })]; },
  "LAC-7": (d, T) => {
    const k = K(d), s = seauBanc(d, T), pris = 1 - k01(T, k.seau + 0.12, k.seau + 0.45), voit = k01(T, k.seau - 0.15, k.seau + 0.1), cam = k01(T, k.quoi - 0.25, k.quoi);
    return [auBanc(T, "yazid", ZZ.cannes, T > k.seau ? F(cligne(T * 1.7, 4) ? "ferme" : "grand", "haut", "ferme") : Z(T, "normal", "inquiet", "ferme"), 0.95, E.q, { torse: 0.16, tete: [mel(mel(-0.55, -0.5, voit), -0.02, cam), mel(mel(-0.05, 0.42, voit), 0.02, cam), 0], bg: [-0.8, 0.05, -0.75], bd: [-0.8, 0.05, -0.75] }, 1.5),
      assied(T, "lacombe", COACH, F(cligne(T, 5) ? "ferme" : "normal", "haut", "sourire"), [BX + 0.06, 0, -0.9], 1.2, HB, { ech: 1.02, torse: mel(0.1, 0.52, pris), tete: [-0.35, mel(-0.02, -0.2, pris), 0], ouv: dit(d, T, 2, 157, 160), mg: [s[0] - 0.02, s[1] + 0.92, s[2]], kg: pris, plus: sifflet, touche: ["yazid"], saisit: ["seau"] })];
  },
  "SEA-1": (d, T) => { const a = suit(ENTREE(d), T, E.q, () => 0, { haut: { bd: [0.05, 0.2, -0.1], bg: [-0.6, 0.12, -1.0] }, regard: [0, 0.4, 0.4] }); return [acteur("yazid", a.p, a.ry, E.q, a.pose, ZZ.vestiaire, Z(T, "grand", "inquiet", "o"), { etat: { saisit: ["seau"] }, plus: (L, sq) => { const q = pt(sq.coudeD, [0, -0.47, 0]); seau(L, [q[0], q[1] - 0.76, q[2]], T, 0.82); eponge(L, tr(sq.coudeG, [0, -0.5, 0.06])); } })]; },
  "SEA-2": (d, T) => { const k = K(d), e = eponge2(d, T), f = k01(T, k.eponge + 0.05, k.frotte); return [agenoux(T, "yazid", ZZ.vestiaire, F(cligne(T, 2) ? "ferme" : "normal", "plat", "pince"), [0.12, 0, 0.12], -0.05, { ech: E.q, y: mel(-0.06, -0.24, f), torse: mel(0.42, 0.98, f), tete: [mel(-0.3, 0, f), mel(0.1, -0.52, f), 0], md: [e[0], e[1] + 0.1, e[2]], mg: [0.62, 0.12, 0.92], kg: f, fort: 0.5, plus: (L) => eponge(L, tr(null, [e[0], e[1] + 0.05, e[2] - 0.05], [0, 0.4 * Math.sin(T * 9), 0]), 1.15) })]; },
  "SEA-3": (d, T) => {
    const k = K(d), a = deb(d, "SEA-3"), e = eponge3(d, T), stop = k01(T, a + 0.3, a + 0.55) * (1 - k01(T, k.recommence - 0.25, k.recommence)), c = suit(trajet([[-1.6, 2.05], [5.4, 2.05]], a - 0.45, 3.3), T, 0.96);
    return [agenoux(T, "yazid", ZZ.vestiaire, F("normal", stop > 0.5 ? "triste" : "plat", stop > 0.5 ? "ferme" : "pince"), [-0.1, 0, -0.35], 0.12, { ech: E.q, y: mel(-0.24, -0.1, stop), torse: mel(0.95, 0.35, stop), tete: [stop * 0.75 * (1 - 1.1 * k01(T, a + 1.2, a + 1.5)), mel(-0.42, stop * 0.1 + 0.32 * k01(T, a + 1.2, a + 1.5), stop), 0], md: [e[0], e[1] + 0.1, e[2]], mg: [0.42, 0.12, 0.42], kg: 1 - stop, kd: 1 - 0.0 * stop, fort: 0.4, plus: (L) => eponge(L, tr(null, [e[0], e[1] + 0.05, e[2] - 0.05], [0, 0.3, 0]), 1.15) }),
      acteur("cop0", c.p, c.ry, 0.96, c.pose, { ...COPAINS[2], haut: "#C8262E", bas: "#F6F4EE" }, F("joie", "haut", "rire"), { figurant: true, plus: (L, sq) => { for (const g of [sq.piedG, sq.piedD]) B(L, [0, -0.1, 0.06], [0.5, 0.09, 0.74], "#5E4428", "lisse", g); B(L, [0, 1.02, 0.05], [0.9, 0.14, 0.62], "#F6F2E6", "laine", sq.torse); } })];
  },
  "SEA-4": (d, T) => { const r = rang(d, T), e = E.a[r], q = eponge4(d, T), z = VITRE4 - 0.72; return [tient(T, "yazid", { ...ZZ.vestiaire, haut: ["#A8ACB2", "#8AA0B4", "#B8A890"][r] }, Z(T, r === 1 ? "plisse" : "normal", r === 0 ? "plat" : "doux", r === 2 ? "sourire" : "pince"), [0.12, 0, z], -0.06, { ech: e, torse: 0.06, tete: [-0.05, 0.02, 0], md: q, bg: [-0.35, 0.12, -0.5], plus: (L) => eponge(L, tr(null, [q[0], q[1], q[2] + 0.06], [1.57, 0, 0.3]), 1.2) })]; },
  "SEA-5": (d, T) => {
    const u = T - deb(d, "SEA-5"), [z, y] = epongeM(u), main: V3 = [XM + 0.18, y, z], pz = 1.42, fini = k01(u, 1.5, 1.8);
    const fz: V3 = [-7.05, 0, 0.42], fm: V3 = [-6.36, mel(y, 1.74, fini), z + 0.08], leve = k01(u, 1.45, 1.9);
    return [tient(T, "yazid", ZZ.vestiaire, F("grand", "haut", "o"), [-5.32, 0, pz], -PI / 2 - 0.12, { ech: E.q, torse: 0.05, tete: [-0.62, -0.1, 0], md: main, bg: [-0.2, 0.12, -0.4], plus: (L) => eponge(L, tr(null, [main[0] - 0.02, main[1], main[2]], [0, 0, 1.57]), 1.2) }),
      joueur("futur", fz, PI / 2 - 0.16, saisir(fz, PI / 2 - 0.16, 1.02, respire({ ...debout(T), tete: [0.04, 0.02, 0], bg: [mel(-0.1, -2.75, leve), mel(0.1, 0.3, leve), mel(-0.2, -0.3, leve)] }, T, 1, 0.1), { d: fm }), EQ.bleus, { style: ZZ.bleus, ech: 1.02, face: F(cligne(T, 6) ? "ferme" : "normal", "doux", "sourire") })];
  },
  "SEA-6": (_d, T) => { const e = eponge6(T); return [agenoux(T, "yazid", { ...ZZ.vestiaire, haut: "#B8A890" }, F(cligne(T, 2) ? "ferme" : "normal", "doux", "sourire"), [0.0, 0, 0.0], 0.05, { ech: E.a[2], y: -0.24, torse: 0.98, tete: [0.05, -0.56, 0], md: [e[0], e[1] + 0.1, e[2]], mg: [0.55, 0.12, 0.88], fort: 0.4, plus: (L, sq) => { eponge(L, tr(null, [e[0], e[1] + 0.05, e[2] - 0.05], [0, 0.3 * Math.sin(T * 11), 0]), 1.15); for (let i = 0; i < 4; i++) sp(L, [0.03 * (i - 1.5), 0.35 + 0.035 * (i % 2), 0.47], [0.11, 0.1, 0.09], "#FBFDFF", "lisse", undefined, sq.tete); } })]; },
  "DEB-1": (_d, T) => { const j = jongleur(T); return [acteur("yazid", [0, 0, 0.1], 0.12, E.j, j.pose, { ...ZZ.vestiaire, haut: "#B8A890" }, F("normal", "doux", "sourire"), {})]; },
  "DEB-2": (d, T) => { const a = deb(d, "DEB-2"), m = (i: number, z: number, x: number) => suit(trajet([[x, -7.4 - z], [x, 3.2 - z]], a - 0.9, 2.75), T, E.j, () => 0, { g: i, haut: { torse: 0.03 } }), y = m(0, 0, 0.98); return [joueur("yazid", y.p, y.ry, respire({ ...y.pose, tete: [0, -0.04, 0] }, T, 0, 0.5), EQ.rouge, { style: ZZ.cannes, ech: E.j, face: Z(T, T > K(d).dixsept ? "grand" : "normal", "inquiet", "ferme") }), ...[1, 2].map((i) => { const c = m(i, i * 1.9 - 0.4 * (i - 1), i === 1 ? 1.3 : 1.25); return joueur(`cop${i}`, c.p, c.ry, c.pose, EQ.rouge, { g: i + 4, ech: 1.02, figurant: true }); })]; },
  "DEB-3": (d, T) => { const s = s3(d, T), a = court(P3, s, 4.3, E.j, { tete: [0.35 * Math.sin((T - deb(d, "DEB-3")) * 1.6 + 0.6), -0.16, 0] }), o = (i: number, dx: number, dz: number) => { const c = court(P3, s, 4.3, 1.02, { g: i * 0.4 }); return joueur(`cop${i}`, [c.p[0] + dx, 0, c.p[2] + dz], c.ry, c.pose, EQ.rouge, { g: i + 4, ech: 1.02, figurant: true }); }; return [joueur("yazid", a.p, a.ry, a.pose, EQ.rouge, { style: ZZ.cannes, ech: E.j, face: Z(T, "grand", "haut", T > K(d).premier ? "sourire" : "o") }), o(1, -2.6, -2.8), o(2, -4.4, 1.6), o(3, 1.4, -4.6)]; },
  "DEB-4": (_d, T) => [...[-1.95, 0, 1.95].map((x, i) => { const p: V3 = [x, 0, i === 1 ? 0.5 : 0], ry = -0.12 * x; return joueur(`nan${i}`, p, ry, tient(T, "x", ZZ.cannes, F("normal", "plat", "ferme"), p, ry, { ech: 1.05, g: i * 2, tete: [0, 0.06, 0], bg: [0.04, 0.14, -0.22], bd: [0.04, 0.14, -0.22] }).pose, EQ.jaune, { g: i + 2, ech: 1.05, face: F("plisse", "colere", "ferme") }); })],
  "NAN-1": (d, T) => { const s = sB(d, T), a = court(PB, s, 5.6, E.d, { tete: [0, 0.1, 0] }), c = court(PB, Math.max(0.2, s - 2.3), 5.5, 1.02, { g: 0.7 }), g = court(PB, Math.max(0.2, s - 1.2), 5.5, 1.02, { g: 0.2 }); return [joueur("yazid", a.p, a.ry, a.pose, EQ.rouge, { style: ZZ.cannes, ech: E.d, face: Z(T, "normal", "plat", "ferme") }), joueur("nan1", [c.p[0] + 2.0, 0, c.p[2]], c.ry - 0.1, c.pose, EQ.jaune, { g: 2, ech: 1.02, face: F("plisse", "inquiet", "o"), figurant: true }), joueur("nan2", [g.p[0] - 2.6, 0, g.p[2] - 1], g.ry + 0.1, g.pose, EQ.jaune, { g: 5, ech: 1.02, face: F("plisse", "colere", "ferme"), figurant: true })]; },
  "NAN-2": (d, T) => { const k = K(d), g = gardien(d, T), j = k01(T, k.filet + 0.12, k.filet + 0.4), y = mixP(frappe(T, k.tir, [TIR[0], 0.05, TIR[2]], 0.05, "d", 1.1, E.d), victoire(T), j); return [joueur("yazid", TIR, 0.05, y, EQ.rouge, { style: ZZ.cannes, ech: E.d, face: j > 0.3 ? F("joie", "haut", "rire") : F("plisse", "colere", "pince"), ouv: j > 0.3 ? 2 : 0 }), acteur("gardien", g.p, g.ry, 1.02, g.pose, GOAL, F("grand", "haut", "o"), { rx: g.rx, posture: g.posture, etat: { enLair: true, glisse: true }, plus: gantsG }), joueur("nan1", [3.4, 0, 33.6], 0.2, tient(T, "x", ZZ.cannes, F("normal", "plat", "ferme"), [3.4, 0, 33.6], 0.2, { ...PRET(T, 2) }).pose, EQ.jaune, { g: 2, ech: 1.02, figurant: true }), joueur("nan2", [-3.2, 0, 32.4], 0.2, tient(T, "x", ZZ.cannes, F("normal", "plat", "ferme"), [-3.2, 0, 32.4], 0.2, { ...PRET(T, 3) }).pose, EQ.jaune, { g: 5, ech: 1.02, figurant: true })]; },
  "NAN-3": (d, T) => { const k = K(d), s = k01(T, k.pauvres - 0.1, k.pauvres + 0.35), p: V3 = [0, 0, 38.4], ry = 0.08, h = squelette(p, ry, debout(T), 1.02), hg = pt(h.bassin, [0.52, 0.06, 0.12]), hd = pt(h.bassin, [-0.52, 0.06, 0.12]); return [tient(T, "gardien", GOAL, F(s > 0.55 ? "ferme" : "normal", "triste", s > 0.2 && s < 0.98 ? "o" : "ferme", undefined, ["sueur"]), p, ry, { ech: 1.02, y: -0.03 * s, torse: 0.02 + 0.12 * s, tete: [0.12 * Math.sin((T - k.pauvres) * 3) * s, 0.02 + 0.16 * s, 0], mg: hg, md: hd, bg: [0.3, 0.75, -1.3], bd: [0.3, 0.75, -1.3], plus: gantsG }), ...[0, 1, 2, 3].map((i) => { const x = -3.3 + (i % 2) * 1.6 + 0.4 * i, z = 31.6 - (i > 1 ? 1.5 : 0), b = Math.max(0, Math.sin(T * 7 + i * 1.3)); return joueur(i ? `cop${i}` : "yazid", [x, 0.3 * b, z], 0.5 - 0.3 * i, victoire(T, i), EQ.rouge, { style: i ? undefined : ZZ.cannes, g: i + 4, ech: i ? 1.02 : E.d, figurant: true, face: F("joie", "haut", "rire"), ouv: 2, etat: { enLair: true, fond: true } }); })]; },
};
const GOAL: Style = { ...tenueDe(EQ.jaune, 3), peau: "#F0C8A4", poil: "#8A5A34", coupe: "boucles", haut: "#F2C832", bas: "#26262C", c2: "#2E7A4A", bras: false, tenue: "pull" };
const gantsG: ActeurM["plus"] = (L, sq) => { for (const g of [sq.coudeG, sq.coudeD]) { B(L, [0, -0.46, 0.02], [0.36, 0.26, 0.37], "#F6F4EE", "laine", g); B(L, [0, -0.3, 0], [0.42, 0.08, 0.43], "#2E7A4A", "laine", g); } };

// ------------------------------------------------------------------ La table du mercredi
function table(d: Donnees, T: number, o: { regard: V3; f: Face; haut?: boolean; leve?: number }): ActeurM[] {
  return [assied(T, "yazid", { ...PULL, tenue: "tshirt" }, o.f, [0, 0, -1.13], 0, ASSISE(0.96), { ech: E.q, torse: 0.1, regard: o.regard, mg: [CUIS.pain[0] + 0.62, CUIS.h + 0.12, CUIS.pain[2] - 0.02], md: [CUIS.pain[0] - 0.62, CUIS.h + 0.12, CUIS.pain[2] - 0.02] })];
}
/** La mère d'accueil : elle apporte le plat à deux mains, le pose, puis regarde, ravie. */
function mere(d: Donnees, T: number, rit = false): ActeurM {
  const k = K(d), a = suit(servante(d), T, 0.98, () => 0, { regard: [0, 1.8, -0.9] }), p = platP(d, T), c = Math.cos(a.ry), s = Math.sin(a.ry), tenu = 1 - k01(T, k.plat + 0.12, k.plat + 0.5), pen = k01(T, k.plat - 0.45, k.plat) * tenu;
  let q: Pose = { ...a.pose, torse: (a.pose.torse ?? 0) + 0.42 * pen };
  q = mixP(q, { ...q, bg: [-0.9, -0.05, -1.35], bd: [-0.9, -0.05, -1.35] }, 1 - tenu);
  q = saisir(a.p, a.ry, 0.98, q, { g: [p[0] + 0.5 * c - 0.42 * s, p[1] + 0.08, p[2] - 0.5 * s - 0.42 * c], d: [p[0] - 0.5 * c - 0.42 * s, p[1] + 0.08, p[2] + 0.5 * s - 0.42 * c] }, tenu);
  return acteur("mere", a.p, a.ry, 0.98, respire(q, T, 3, 0.05), MERE, F(rit ? "joie" : cligne(T, 7) ? "ferme" : "normal", "haut", rit ? "rire" : "sourire"), {});
}
/** Le sandwich, de la table à la bouche. */
export function croque(d: Donnees, T: number): V3 { const a = deb(d, "FRI-5"), j = K(d).jure, va0 = k01(T, a - 0.25, a + 0.3), rec = k01(T, j - 0.08, j + 0.22); return [0, mel(1.34, 1.45, va0) - 0.15 * rec, mel(-0.5, -0.36, va0) + 0.05 * rec]; }

// ------------------------------------------------------------------ Le téléphone
function auTel(d: Donnees, T: number): ActeurM[] {
  const k = K(d), p: V3 = [3.05, 0, -0.95], ry = 0.28, e = 0.98, dec = k01(T, k.decroche, k.decroche + 0.45), c = k01(T, k.contact - 0.75, k.contact - 0.35), s = T > deb(d, "FRI-8");
  const tete = squelette(p, ry, { ...debout(T), torse: 0.02 }, e), or = pt(tete.tete, [0.6, 0.3, 0.16]), tel: V3 = [TEL[0] - 0.12, TEL[1] + 0.62, TEL[2] + 0.02];
  return [tient(T, "mere", MERE, s ? F(T > k.seul + 0.35 ? "joie" : "normal", "doux", "sourire", undefined, ["joues"], T > k.seul + 0.35 ? 1 : 0) : F(cligne(T, 7) ? "ferme" : c > 0.5 ? "bas" : "normal", "haut", "sourire"), p, ry, { ech: e, tete: s ? [0.02, 0.0, -0.06] : [mel(0.35, mel(0.02, -0.3, c), dec), mel(0.1, 0.16 * c, dec), -0.06], mg: m3(tel, or, dec), bd: [-0.3, 0.1, -0.6], md: [2.36, mel(1.1, s ? 1.12 : 1.36, c), -0.22], kd: c * (s ? 1 : 1), plus: (L, sq) => {
    const m = pt(sq.coudeG, [0, -0.46, 0.02]), M = dec > 0.6 ? tr(sq.tete, [0.52, 0.32, 0.14], [0.5, 0, 0.12]) : tr(null, [m[0], m[1] - 0.06, m[2]], [0, 0.2, mel(1.45, 0.3, dec)]); combine(L, M);
    const b = pt(M, [0, -0.3, 0]), a: V3 = [TEL[0] - 0.3, TEL[1] + 0.12, TEL[2] + 0.1]; let q = a; for (let i = 1; i <= 22; i++) { const u = i / 22, w = i * 1.9, r: V3 = [mel(a[0], b[0], u) + 0.045 * Math.sin(w), mel(a[1], b[1], u) - 1.1 * u * (1 - u) + 0.045 * Math.cos(w), mel(a[2], b[2], u)]; tube(L, q, r, 0.035, "#8A1E26", "lisse"); q = r; }
    if (c > 0.02) { const h = pt(sq.coudeD, [0, -0.5, 0.05]); const N = tr(null, [h[0] - 0.02, h[1] + 0.2, h[2] + 0.06], [-0.12, 0.2, 0.05], 0.86); bx(L, [0, 0, -0.008], [0.86, 0.6, 0.012], "#F6F2E6", "papier", undefined, N, undefined, false); pq(L, [0, 0, 0.002], [0.86, 0.6], texCarte(), { M: N, rug: 0.8 }); }
  } })];
}
// ------------------------------------------------------------------ Le banc à deux
const ecoute = (_d: Donnees, T: number, tor: number): ActeurM => auBanc(T, "yazid", ZZ.cannes, Z(T, "normal", "inquiet", "ferme"), 0.95, E.q, { torse: tor, tete: [-0.5, -0.06, 0], bg: [-0.8, 0.05, -0.85], bd: [-0.8, 0.05, -0.85], touche: ["lacombe"] }, 1.35);
const parle = (d: Donnees, T: number, a: number, b: number, tourne: number): ActeurM => { const g = 0.5 + 0.5 * Math.sin(T * 3.4); return assied(T, "lacombe", COACH, F(cligne(T, 5) ? "ferme" : "normal", "doux", "ferme"), [BX + 0.06, 0, -0.85], PI / 2 - tourne, HB, { ech: 1.02, torse: 0.12, tete: [-0.16 + 0.06 * Math.sin(T * 1.8), 0.03 + 0.05 * Math.sin(T * 3.1), 0.03 * Math.sin(T * 2.2)], ouv: dit(d, T, 2, a, b), bg: [-0.75, 0.05, -0.8], bd: [mel(-0.8, -1.0, g), mel(0.15, 0.4, g), mel(-0.9, -1.15, g)], plus: sifflet, touche: ["yazid"] }); };

export function jeu(d: Donnees, T: number): ActeurM[] { return QUI[H.seg(d, T)](d, T); }
export { SEAU, boueux, cy, liste, oiseau, paume };
