/** Tout ce qui joue dans « castellane » : personnages, ballon, coupe, plan par plan. `jeu(d, T)` sert aux acteurs, aux effets ET aux caméras. PUR. */
import type { Donnees } from "../../../atelier/temps";
import { dit } from "../../../atelier/temps";
import { COPAINS, ECH, GENS, ZZ, coupe, leveCoupe, maillot, point, rebonds, roule, vol, type Equipe } from "./foot";
import { H, K, PRISES, deb, fin, prise } from "./coupe";
import { BARRE, MUR, balcon, cageot } from "./decor-cite";
import { LAINE, LIT_B, LIT_S, VITRE, sac } from "./decor-int";
import { VARRAUD } from "./decor-stage";
import { pointeSchema } from "./toile";
import { suit, trajet } from "../../../physique/mouvement";
import { F, PI, TACLE, acteur, alea, borne, bx, cap, cligne, court, cy, debout, jambeVers, joie, k01, lisse, loc, m3, mel, melAngle, mixP, nuance, parTerre, piste, plante, pret, pt, regarde, respire, sZ, saisir, sp, squelette, sur, surBallon, tient, tr, tube, vers, type ActeurM, type ListeO, type P2, type Pose, type Style, type V3 } from "./outils";
import { personnage } from "../../../atelier/persos";
import { liste } from "../../../atelier/dessin";

export type Jeu = { A: ActeurM[]; /** centre du ballon, rotation, échelle */ b?: V3; rot?: V3; e?: number; /** objets animés */ plus?: (L: ListeO) => void };
export const ZE = ECH.enfant, ZA = ECH.ado, EB = 0.87, RB = 0.3 * EB, RA = 0.3;
const CE = [0.7, 0.62, 0.74, 0.66, 0.6, 0.72, 0.64, 0.7, 0.68, 0.63, 0.71];
const styleC = (i: number): Style => (i < 8 ? COPAINS[i] : { ...COPAINS[(i * 3) % 8], haut: ["#4E8E9A", "#D8B83A", "#B85A8A"][i % 3] });
const RAVI = F("joie", "haut", "rire", [0, 0], ["joues"]), BABA = F("grand", "haut", "o", [0, 0]), MALIN = F("plisse", "haut", "sourire", [0, 0], ["joues"]), DOUX = F("normal", "haut", "sourire", [0, 0], ["joues"]);
const cop = (T: number, i: number, p: V3, ry: number, o: Parameters<typeof tient>[6] & { face?: ReturnType<typeof F> } = {}): ActeurM => tient(T, `cop${i}`, styleC(i), o.face ?? DOUX, p, ry, { ech: CE[i], g: i * 2.3, ...o });
const TETE_MAINS = { bg: [-2.55, 0.35, -1.55] as [number, number, number], bd: [-2.55, 0.35, -1.55] as [number, number, number] };

// ------------------------------------------------------------------ Ouverture : la chute du ballon, les rebonds, la semelle
const G0 = 30, REPOS: V3 = [-1.0, RB, 2.4];
export function chute(d: Donnees, T: number): V3 {
  const k = K(d), D = k.chute - k.apex, y0 = RB + (G0 / 2) * D * D, I: V3 = [-4.6, RB, -6.4];
  if (T < k.chute) { const u = Math.max(0, T - k.apex); return [I[0] - 0.9 * (D - u), y0 - (G0 / 2) * u * u - 0.4 * Math.max(0, k.apex - T), I[2] - 1.9 * (D - u)]; }
  const U = k.semelle - k.chute; let u = T - k.chute, y = 0; for (const h of [2.9, 0.8, 0.16]) { const q = 2 * Math.sqrt((2 * h) / 26); if (u < q) { y = 13 * u * (q - u); break; } u -= q; }
  const f = 1 - (1 - borne((T - k.chute) / U)) ** 1.7; return [mel(I[0], REPOS[0], f), RB + y, mel(I[2], REPOS[2], f)];
}
function ouverture(d: Donnees, T: number): Jeu {
  const k = K(d), b = chute(d, T), rot: V3 = [(b[2] * 2.4), 0, -b[0] * 1.6];
  if (T < deb(d, "LUN-02")) return { A: [], b, rot, e: EB };
  // le petit arrive de la gauche, s'arrête derrière le ballon, pose la semelle
  const P: V3 = [REPOS[0] + 0.16, 0, REPOS[2] - 0.5], q = piste([[-7.4, 0.4], [-5, 0.9], [-2.6, 1.5], [P[0], P[2]]]), v = 2.7, t1 = k.semelle - 0.24, u = t1 - T, s = q.l - (u > 0.4 ? v * (u - 0.2) : u > 0 ? (v * u * u) / 0.8 : 0), kf = k01(T, t1 - 0.05, k.semelle + 0.04);
  if (u > 0) { const c = court(q, s, 2.4, ZE), ry = melAngle(c.ry, 0, k01(T, t1 - 0.5, t1)); const c2 = court(q, s, 2.4, ZE, { ry }); return { A: [acteur("zz", c2.p, ry, ZE, c2.pose, ZZ.enfant, DOUX)], b, rot, e: EB }; }
  const leve = T >= k.leve, pose0: Pose = { ...debout(T), tete: leve ? [0, -0.1, 0] : [0, 0.4, 0], bg: [-0.1, 0.18, -0.4], bd: [-0.1, 0.18, -0.4] };
  return { A: [acteur("zz", P, 0, ZE, surBallon(P, 0, ZE, respire(pose0, T, 0, 0.1), "d", b, RB, kf), ZZ.enfant, MALIN)], b, rot: [REPOS[2] * 2.4, 0, -REPOS[0] * 1.6], e: EB };
}

/** Point au-dessus de la cité que vise la Lune dans la seconde moitié de l'ouverture (dans la trouée entre les deux immeubles). */
export const REPOS_LUNE: V3 = [12.6, 13.5, -13];

// ------------------------------------------------------------------ Le bébé
const BB = 0.44, LAYETTE: Style = { peau: ZZ.enfant.peau, iris: ZZ.enfant.iris, poil: ZZ.enfant.poil, coupe: "court", tenue: "pyjama", haut: "#F6F0DC", bas: "#F6F0DC", pied: "#F2C84A", c2: "#F2C84A", semelle: "#F2C84A" };
export const TETE_BB: V3 = [0, LIT_B.mat + 0.24, -0.72];
/** Coups de pied dans la pelote suspendue. */
export const coupsBB = (d: Donnees): number[] => { const k = K(d); return [k.gigote - 0.35, k.gigote + 0.4, k.zinedine + 0.05, k.zinedine + 0.95, k.parents - 0.55, k.parents + 0.9, k.parents + 1.9, k.lui + 0.15, k.lui + 0.8, k.dernier + 0.15]; };
export const laine = (d: Donnees, T: number): V3 => { let x = 0.05 * Math.sin(T * 1.7), z = 0; for (const t of coupsBB(d)) if (T > t && T < t + 2) { const u = T - t; z += 0.4 * Math.exp(-u / 0.55) * Math.sin(u * 7.2); x += 0.12 * Math.exp(-u / 0.6) * Math.sin(u * 5); } const h = 0.5 * k01(T, deb(d, "BEB-04") - 0.01, deb(d, "BEB-04")); return [LAINE[0] + x, LAINE[1] + h + 0.35 * (x * x + z * z), LAINE[2] + z * (1 - h) + h * 0.2]; };
function bebe(d: Donnees, T: number, o: { face?: ReturnType<typeof F>; tete?: [number, number, number] } = {}): ActeurM {
  let kg = 0, kd = 0; coupsBB(d).forEach((t, i) => { const q = k01(T, t - 0.14, t) * (1 - k01(T, t + 0.06, t + 0.34)); if (i % 2) kg = Math.max(kg, q); else kd = Math.max(kd, q); });
  const a = 0.25 * Math.sin(T * 5.1), b = 0.25 * Math.cos(T * 4.3), jambe = (k: number, r: number): [number, number, number] => [mel(-1.2 + r * 0.6, -1.12, k), 0.3 - 0.25 * k, mel(1.55 + r * 0.5, 0.12, k)];
  const pose: Pose = { y: 0, torse: 0.06, tete: o.tete ?? [0.1 * Math.sin(T * 1.1), 0.12, 0], bg: [-1.9 + a, 0.55, -0.9 + b], bd: [-1.9 - b, 0.55, -0.9 - a], jg: jambe(kg, b), jd: jambe(kd, a), pg: -0.25, pd: -0.25 };
  // couché sur le dos, tête vers −z : les « pieds » du repère sont à +0,95 × ech derrière le bassin
  return acteur("bebe", [0, LIT_B.mat + 0.13, 0.36], 0, BB, pose, LAYETTE, o.face ?? F(cligne(T, 2) ? "ferme" : "grand", "haut", Math.max(kg, kd) > 0.4 ? "rire" : "sourire", [0, -0.2], ["joues"]), { rx: -PI / 2, posture: "couche", etat: { enLair: true, touche: ["maman", "papa", "fr0", "fr1", "fr2", "fr3"] } });
}
/** Vue du berceau : ses deux petits pieds au premier plan, qui tapent dans la pelote. */
export function coupsPieds(L: ListeO, d: Donnees, T: number): void {
  const c = coupsBB(d); for (const s of [-1, 1]) { let k = 0; c.forEach((t, i) => { if ((i % 2 ? 1 : -1) === s) k = Math.max(k, k01(T, t - 0.14, t) * (1 - k01(T, t + 0.06, t + 0.34))); }); const M = tr(null, [s * 0.24, 1.06, 0.42], [0.3 + 0.5 * k + 0.12 * Math.sin(T * 5 + s), 0, s * -0.16]), h = 0.26 + 0.16 * k; bx(L, [0, h * 0.4, 0], [0.18, h, 0.18], LAYETTE.haut, "laine", undefined, M, undefined, false); bx(L, [0, h * 0.95, -0.05], [0.2, 0.13, 0.32], "#F2C84A", "laine", undefined, M, undefined, false); bx(L, [0, h * 0.95 + 0.07, -0.05], [0.21, 0.03, 0.33], "#F8F0DC", "laine", undefined, M, undefined, false); }
}
/** Hauteur du petit marchepied de chacun : les plus petits montent dessus pour voir. */
export const TABOURET = [0.2, 0.26, 0.42, 0.56];
export const FRATRIE: Array<{ st: Style; e: number; x: number; z: number; ry: number }> = [
  { st: { ...COPAINS[3], peau: "#DCA880", poil: "#2A1E18", haut: "#3A7AA8", bas: "#2A3448", coupe: "court" }, e: 0.88, x: -1.08, z: 2.15, ry: PI - 0.2 },
  { st: { ...COPAINS[5], peau: "#E2B48C", poil: "#3A2620", haut: "#D86A5A", bas: "#5A4634", coupe: "tresses", court: false }, e: 0.84, x: 1.08, z: 2.15, ry: PI + 0.2 },
  { st: { ...COPAINS[0], peau: "#DCA880", poil: "#2A1E18", haut: "#4E8E5A", bas: "#3A3E4A", coupe: "boucles" }, e: 0.78, x: -2.16, z: 1.2, ry: PI - 0.85 },
  { st: { ...COPAINS[6], peau: "#E2B48C", poil: "#2A1E18", haut: "#E8B04A", bas: "#2E5AA8", coupe: "court" }, e: 0.72, x: 2.16, z: 1.2, ry: PI + 0.85 },
];
function berceau(d: Donnees, T: number): Jeu {
  const s = H.seg(d, T), k = K(d), A: ActeurM[] = [], lp = laine(d, T);
  if (s === "BEB-04") {
    FRATRIE.forEach((f, i) => { const t0 = k.cinq - 0.18 + i * 0.24, m = k01(T, t0, t0 + 0.24), reb = 0.05 * Math.sin(PI * k01(T, t0 + 0.2, t0 + 0.45)); const y = -0.62 * (1 - m) + reb; A.push(tient(T, `fr${i}`, f.st, F(cligne(T, i) ? "ferme" : i % 2 ? "joie" : "grand", "haut", i % 2 ? "rire" : "sourire", [0, 0.3], ["joues"]), [f.x, TABOURET[i], f.z], f.ry, { ech: f.e, y, torse: 0.14, regard: [0, 1.75, -0.3], g: i * 2, ...(i < 2 ? { [i ? "mg" : "md"]: [i ? 0.6 : -0.6, LIT_B.haut + 0.06, 1.4] as V3, [i ? "kg" : "kd"]: m } : { bg: [-0.4, 0.2, -0.9] as [number, number, number], bd: [-0.4, 0.2, -0.9] as [number, number, number] }), ouv: i % 2 ? 1 : 0, touche: ["bebe", "fr0", "fr1", "fr2", "fr3"] })); });
  } else {
    A.push(bebe(d, T));
    const pen = 0.2 + 0.05 * Math.sin(T * 1.1), vb: V3 = [0, 1.35, -0.5];
    if (s === "BEB-03") {
      A.push(tient(T, "maman", GENS.maman, F(cligne(T, 1) ? "ferme" : "joie", "doux", "sourire", [0.1, 0.4], ["joues"]), [-0.86, 0, -1.9], 0.2, { ech: 1.0, torse: 0.12 + 0.4 * (pen - 0.2), roulis: -0.05, regard: [0, 1.7, -0.3], bg: [-0.05, 0.02, -0.15], bd: [-0.4, 0.1, -0.9], touche: ["bebe", "papa"] }));
      A.push(tient(T, "papa", GENS.papa, F(cligne(T, 5) ? "ferme" : "normal", "doux", "sourire", [-0.1, 0.4], ["moustache"]), [0.9, 0, -1.98], -0.2, { ech: 1.06, torse: 0.12 + 0.4 * (pen - 0.2), roulis: 0.05, regard: [0, 1.7, -0.3], bg: [-0.3, 0.1, -0.9], bd: [-0.05, 0.02, -0.15], touche: ["bebe", "maman"] }));
    }
  }
  return { A, plus: (L) => { // pelote de laine jaune suspendue à un fil
    tube(L, [LAINE[0], 4.8, LAINE[2]], lp, 0.022, "#E8D8B0"); sp(L, lp, [0.3, 0.3, 0.3], "#F2C23A", "laine"); for (let i = 0; i < 5; i++) { const a = i * 1.26; cy(L, lp, [0.31, 0.04, 0.31], i % 2 ? "#D89A2A" : "#F8D86A", "laine", [a, a * 0.7, a * 1.3], null, undefined, false); }
    bx(L, [0, LIT_B.mat + 0.04, 0.56], [1.35, 0.1, 1.15], "#8CB4CC", "laine", undefined, null, undefined, false); for (const z of [0.2, 0.55, 0.9]) bx(L, [0, LIT_B.mat + 0.095, z], [1.36, 0.02, 0.09], "#F4F0E6", "laine", undefined, null, undefined, false);
  } };
}

// ------------------------------------------------------------------ La rue
function rue(d: Donnees, T: number): Jeu {
  const s = H.seg(d, T), k = K(d);
  if (s === "BEB-01") { // en bas, quatre petits jouent déjà
    const u = T - deb(d, "BEB-01"), P: V3[] = [[-5, 0, 1], [2, 0, -3], [6, 0, 3], [-1, 0, 5]], per = 1.15, n = Math.floor(u / per), f = u / per - n, a = P[n % 4], b = P[(n + 1) % 4], v = vol(f, 0, 1, [a[0], RB, a[2]], [b[0], RB, b[2]], 0.7);
    return { A: P.map((p, i) => cop(T, i + 1, p, vers(p, [0.5, 0, 1.5]), { regard: v.p, figurant: true })), b: v.p, rot: v.rot, e: EB };
  }
  if (s === "RUE-01") { // il court vers son immeuble, ballon devant lui
    const q = piste([[7.4, 9.4], [5.6, 6.6], [3, 3.6], [0.6, 0], [-1.6, -4]]), v = 4.3, u = T - deb(d, "RUE-01"), S = 0.6 + v * u, c = court(q, S, v, ZE), av = sur(q, S + 0.72 + 0.28 * Math.sin(S * 2.6)), ct = cap(q, S);
    return { A: [acteur("zz", c.p, c.ry, ZE, { ...c.pose, tete: [0, 0.1, 0] }, ZZ.enfant, RAVI), cop(T, 1, [-6.6, 0, -4.4], 0.9, { regard: c.p, bg: [-2.6, 0.4, -0.3] }), cop(T, 4, [-7.9, 0, -3.4], 1.2, { regard: c.p }), cop(T, 3, [5.2, 0, -5.4], -0.6, { regard: c.p })], b: [av.x, RB, av.z], rot: roule(S, ct), e: EB };
  }
  if (s === "RUE-02") { // l'ascenseur est en panne : maman, les courses, le petit qui prend un sac
    const t0 = deb(d, "RUE-02"), le = k01(T, t0 + 0.35, t0 + 0.8), Pm: V3 = [0.85, 0, -0.35], Pz: V3 = [2.35, 0, 0.7], Sac: V3 = [2.0, mel(0.02, 0.12, le) + 0.03 * Math.sin(T * 13) * le, 1.28];
    return { A: [
      tient(T, "maman", GENS.maman, F(cligne(T, 2) ? "ferme" : "normal", T < t0 + 0.55 ? "triste" : "doux", T < t0 + 0.55 ? "ferme" : "sourire", [0.4, 0.3], ["joues"]), Pm, 0.3, { ech: 0.96, tete: [mel(-0.2, 0.42, k01(T, t0 + 0.4, t0 + 0.75)), mel(0, 0.1, k01(T, t0 + 0.4, t0 + 0.75)), 0], bd: [-0.05, 0.14, -0.2], bg: [-0.3, 0.3, -0.5], touche: ["zz"] }),
      tient(T, "zz", ZZ.enfant, F(le > 0.1 && le < 1 ? "plisse" : "joie", "haut", le > 0.3 ? "rire" : "sourire", [0, -0.3], ["joues"]), Pz, -0.42, { ech: ZE, torse: 0.3 * (1 - le) - 0.12 * le, y: -0.2 * (1 - le), tete: [mel(0, -0.35, k01(T, t0 + 0.75, t0 + 1.05)), mel(0.3, -0.12, k01(T, t0 + 0.5, t0 + 0.9)), 0], mg: [Sac[0] + 0.3, Sac[1] + 0.5, Sac[2] - 0.02], md: [Sac[0] - 0.3, Sac[1] + 0.5, Sac[2] - 0.12], touche: ["maman"] }),
    ], plus: (L) => { const a = squelette(Pm, 0.3, plante(Pm, 0.3, 0.96, { ...debout(T), bd: [-0.05, 0.14, -0.2] }), 0.96), m = pt(a.coudeD, [0, -0.5, 0]); courses(L, [m[0], m[1] - 0.72, m[2]], 0.2, 1); courses(L, Sac, -0.42, 2); } };
  }
  if (s === "RUE-03") { // le ballon arrive au ras du sol, semelle, regard
    const S3: V3 = [0, RB, 1.3], Pz: V3 = [0.15, 0, 0.82], q = borne((k.arrete - T) / 1.3), b: V3 = [mel(S3[0], -1.95, q), RB + Math.abs(Math.sin(q * 2.42 * PI)) * 1.35 * q ** 1.25, mel(S3[2], 1.75, q)], kf = k01(T, k.arrete - 0.24, k.arrete + 0.03), z = T > k.arrete + 0.2;
    return { A: [acteur("zz", Pz, 0, ZE, surBallon(Pz, 0, ZE, { ...debout(T), y: -0.03, torse: 0.05, tete: z ? [mel(0, 0.22, k01(T, k.arrete + 0.2, k.arrete + 0.5)), mel(0.35, 0.16, k01(T, k.arrete + 0.2, k.arrete + 0.5)), 0] : regarde(Pz, 0, ZE, b, 0.6), bg: [-0.35 * (1 - kf) - 0.05, 0.4, -0.5], bd: [-0.35 * (1 - kf) - 0.05, 0.4, -0.5] }, "d", b, RB, kf), ZZ.enfant, z ? F(cligne(T, 1) ? "ferme" : "joie", "haut", T > k.sourit ? "rire" : "sourire", [0.1, 0.2], ["joues"]) : DOUX), cop(T, 2, [-4.6, 0, -4.4], 0.7, { regard: b }), cop(T, 0, [3.9, 0, -5.2], -0.5, { regard: b })], b, rot: roule(-6 * q, Math.atan2(1.95, -0.45)), e: EB };
  }
  // RUE-04 : le cercle, vu du ciel ; le ballon monte jusqu'à nous
  const n = 11, R4 = 3.5, a0: V3 = [0.1, 1.5, 2.5], b0: V3 = [0.2, RB, 0.1], v = vol(T, k.lance, k.retombe, a0, b0, 10.4), parti = T > k.retombe, b: V3 = T < k.lance ? [0.1, mel(1.05, 1.5, k01(T, k.lance - 0.16, k.lance)), 2.62] : parti ? [b0[0] + 5.5 * (T - k.retombe), RB + Math.max(0, 5 * (T - k.retombe) - 13 * (T - k.retombe) ** 2), b0[2] - 3 * (T - k.retombe)] : v.p;
  return { A: Array.from({ length: n }, (_, i) => {
    const an = (i / n) * 2 * PI, p: V3 = [R4 * Math.sin(an), 0, R4 * Math.cos(an)], ry = an + PI;
    if (parti || T > k.retombe - 0.12) { const e = i ? CE[i] : ZE, w = suit(trajet([[p[0], p[2]], [p[0] + 4.4 * Math.sin(an + 1.15), p[2] + 4.4 * Math.cos(an + 1.15)]], k.retombe, 3.7, { ry0: ry }), T, e, () => 0, { amp: 1.15 }); return acteur(i ? `cop${i}` : "zz", w.p, w.ry, e, w.pose, i ? styleC(i) : ZZ.enfant, RAVI, { ouv: 1 }); }
    const st = { ech: i ? CE[i] : ZE, regard: b, g: i * 1.7, ...(i === 0 ? (T < k.lance + 0.02 ? { mg: [b[0] + 0.24, b[1], b[2] + 0.04] as V3, md: [b[0] - 0.24, b[1], b[2] + 0.04] as V3 } : { bg: [-2.5, 0.3, -0.2] as [number, number, number], bd: [-2.5, 0.3, -0.2] as [number, number, number] }) : alea(i * 5) < 0.55 && T > k.lance + 0.3 && T < k.retombe - 0.25 ? { bg: [-2.4 + 0.2 * Math.sin(T * 7 + i), 0.4, -0.3] as [number, number, number], bd: [-2.4 - 0.2 * Math.sin(T * 7 + i), 0.4, -0.3] as [number, number, number] } : {}) };
    return tient(T, i ? `cop${i}` : "zz", i ? styleC(i) : ZZ.enfant, F("grand", "haut", "rire", [0, -0.4], ["joues"]), p, ry, { ...st, torse: T > k.lance && T < k.retombe - 0.2 ? -0.16 : 0 });
  }), b, rot: [T * 7, T * 2, 0], e: EB };
}
/** Sac de courses en papier : pain, poireaux, oranges. */
function courses(L: ListeO, p: V3, ry: number, g: number): void {
  const M = tr(null, p, [0, ry, 0]), B = (q: V3, s: V3, c: string, f: Parameters<typeof bx>[4] = "papier", r?: V3) => bx(L, q, s, c, f, r, M, undefined, false);
  B([0, 0.33, 0], [0.62, 0.66, 0.42], "#C8A06A"); B([0, 0.67, 0], [0.64, 0.05, 0.44], "#B88E58"); for (const s of [-1, 1]) for (const x of [-0.14, 0.14]) B([x, 0.74, s * 0.18], [0.04, 0.16, 0.03], "#8A6A3E");
  for (let i = 0; i < 2; i++) B([-0.16 + i * 0.12, 0.86, 0.02], [0.13, 0.5, 0.13], i ? "#D89A4A" : "#E0A85A", "papier", [0.12, 0, 0.14 - i * 0.2]); for (let i = 0; i < 3; i++) { B([0.14 + i * 0.05, 0.78, -0.04], [0.06, 0.34, 0.06], "#F0F4E0", "mat", [0, 0, -0.1 * i]); B([0.15 + i * 0.07, 1.0, -0.04], [0.09, 0.26, 0.04], "#5E9A46", "mat", [0, 0, -0.18 * i]); } if (g > 1) for (let i = 0; i < 3; i++) sp(L, [-0.02 + i * 0.12, 0.7, 0.12], [0.17, 0.17, 0.17], "#F08A2A", "mat", undefined, M);
}

// ------------------------------------------------------------------ Le geste
/** Plaque du dessin à la craie, et point où trace la craie. */
export const SCHEMA = { p: [3.0, 0, 4.7] as V3, l: 2.7, h: 2.025 };
export const traceEn = (d: Donnees, T: number): number => borne(0.7 + (0.3 * (T - deb(d, "GES-03"))) / 1.3);
export const craieEn = (d: Donnees, T: number): V3 => { const [x, y] = pointeSchema(traceEn(d, T)); return [SCHEMA.p[0] + x * SCHEMA.l, 0.03, SCHEMA.p[2] - y * SCHEMA.h]; };
export const LIGNE = -5.85, FIN5: V3 = [2.3, 0, 0.9];
const cartable = (L: ListeO, p: V3, ry: number, c: string): void => { const M = tr(null, p, [0, ry, 0]), B = (q: V3, s: V3, k: string, f: Parameters<typeof bx>[4] = "cuir") => bx(L, q, s, k, f, undefined, M, undefined, false); B([0, 0.36, 0], [0.9, 0.7, 0.32], c); B([0, 0.52, 0.17], [0.92, 0.42, 0.04], nuance(c, 1.16)); for (const x of [-0.24, 0.24]) { B([x, 0.42, 0.2], [0.1, 0.5, 0.03], nuance(c, 0.7)); B([x, 0.3, 0.215], [0.14, 0.12, 0.03], "#E8D8A0", "metal"); } B([0, 0.76, 0], [0.34, 0.08, 0.08], nuance(c, 0.7)); };
/** Attitude du geste raté, chute comprise : `f` = façon de rater, `u` 0..1. */
function rate(T: number, i: number, u: number, id: string, st: Style, e: number, p: V3, ry0: number): { a: ActeurM; b: V3 } {
  const f = [0, 1, 3, 2, 0, 3, 1, 4][i], t = lisse(borne(u * 1.25)), DUR = F("ferme", "inquiet", "o", [0, 0]);
  const loc2 = (x: number, z: number): V3 => { const q = loc(p, ry0, [x, 0, z]); return [q[0], RB, q[2]]; };
  if (f === 0) { const pose = mixP({ ...debout(T), y: -0.1, torse: -0.2, bg: [-1.6, 1.0, -0.2], bd: [-1.2, 1.1, -0.2], jd: [-0.95, 0.1, 0.25], jg: [-0.2, 0.1, 0.35], pd: -0.5, pg: 0 }, parTerre(T), t); return { a: acteur(id, p, ry0 + 0.6 * t, e, pose, st, u > 0.55 ? F("ferme", "triste", "force") : DUR, { etat: { enLair: true } }), b: loc2(-0.3 - 0.4 * u, 0.7 + 1.5 * u) }; }
  if (f === 1) { const r = 0.4 * Math.sin(T * 17) * (1 - u * 0.5), q = surBallon(p, ry0, e, { ...debout(T), y: -0.12, torse: 0.1, roulis: r * 0.6, bg: [-1.2 + r, 1.2, -0.3], bd: [-1.2 - r, 1.2, -0.3], tete: [0, 0.35, 0] }, "d", loc2(-0.2 - 0.3 * u, 0.45 + 0.14 * u), RB, 1 - 0.5 * u); return { a: acteur(id, p, ry0, e, q, st, DUR, { etat: { enLair: true } }), b: loc2(-0.2 - 0.9 * u, 0.45 + 0.9 * u) }; }
  if (f === 2) { const q = plante(p, ry0, e, { ...debout(T), torse: 0.12 + 0.12 * u, tete: [0.3 * Math.sin(T * 9), 0.2, 0], ...TETE_MAINS }); return { a: acteur(id, p, ry0, e, q, st, F("ferme", "triste", "force")), b: loc2(0.5 + 1.6 * u, 0.6 + 1.2 * u) }; }
  if (f === 4) { const r = { ...debout(T), y: -0.1, torse: 0.1, bg: [-0.6, 1.0, -0.5] as [number, number, number], bd: [-0.6, 1.0, -0.5] as [number, number, number], tete: [0, 0.3, 0] as [number, number, number] }, ry = ry0 + 2.6 * t; return { a: acteur(id, p, ry, e, plante(p, ry, e, r), st, F("joie", "haut", "sourire", [0, 0], ["joues"])), b: loc2(0.3 * Math.sin(6 * u), 0.4 + 0.2 * u) }; }
  const a = lisse(borne(u * 1.5)), pose: Pose = { ...debout(T), y: 0, torse: 0, tete: [0, -0.95 * a, 0], bg: [-2.6, 0.5, -0.3], bd: [-2.6, 0.5, -0.3], jg: [0.1, 0.1, 0.4 + 0.5 * a], jd: [0.2, 0.12, 0.9 * a], pg: 0.9, pd: 0.9 };
  return { a: acteur(id, [p[0], 0.26 * e * a + 0.7 * Math.sin(PI * a) * e * 0.5, p[2] - 0.5 * a], ry0, e, pose, st, DUR, { rx: (PI / 2) * a, posture: a > 0.6 ? "couche" : undefined, etat: { enLair: true } }), b: loc2(-0.4 - 1.4 * u, 1.0 + 1.4 * u) };
}
function geste(d: Donnees, T: number): Jeu {
  const s = H.seg(d, T), k = K(d);
  if (s === "GES-01") { // il pourrait marquer : il s'arrête sur la ligne, sourit, et repart
    const q = piste([[-1.6, 3.2], [-0.9, 0.4], [0.5, -2.4], [0, -5.2]]), t0 = deb(d, "GES-01"), L = q.l, D = k.ligne - t0, v = 1.24 * L / D, u = borne((T - t0) / D), S = L * (u < 0.62 ? 1.24 * u : 1 - ((1 - u) ** 2) * (1 - 1.24 * 0.62) / 0.38 ** 2), Pz: V3 = [0, 0, -5.2];
    const sacs = (l: ListeO) => { cartable(l, [-1.55, 0, LIGNE], 0.2, "#8A4A2A"); cartable(l, [1.55, 0, LIGNE], -0.3, "#2E5A8A"); }, autres = [acteur("cop0", [2.35, 0, -4.1], -2.4, CE[0], { ...parTerre(T, 1), tete: [-0.7, 0.1, 0] }, styleC(0), BABA, { ouv: 1 }), cop(T, 2, [-3.2, 0, -1.2], PI - 0.7, { regard: Pz, ...TETE_MAINS, face: BABA, ouv: 1 }), cop(T, 5, [2.9, 0, -0.4], PI + 0.4, { regard: Pz, bg: [-2.6 + 0.3 * Math.sin(T * 9), 0.4, -0.2], bd: [-1.2, 0.3, -1.2], face: F("grand", "colere", "rire"), ouv: 1 })];
    if (u < 1) { const c = court(q, S, 4, ZE), a = sur(q, S + mel(0.75 + 0.2 * Math.sin(S * 3), 0.62, k01(u, 0.6, 1))); return { A: [acteur("zz", c.p, c.ry, ZE, { ...c.pose, tete: [0, 0.18, 0] }, ZZ.enfant, DOUX), ...autres], b: [a.x, RB, a.z], rot: roule(S, c.ry), e: EB, plus: sacs }; }
    const r = k01(T, k.demiTour + 0.02, k.demiTour + 0.4), ry = PI + PI * r, b: V3 = [mel(0, 0.42, Math.sin(PI * r)), RB, mel(LIGNE, -4.55, r)], kb = (1 - k01(T, k.demiTour + 0.12, k.demiTour + 0.22)) * k01(T, k.ligne - 0.02, k.ligne + 0.08);
    return { A: [acteur("zz", Pz, ry, ZE, surBallon(Pz, ry, ZE, { ...debout(T), y: -0.05, tete: [0, -0.02, 0], bg: [-0.5, 0.6, -0.5], bd: [-0.5, 0.6, -0.5] }, "d", b, RB, kb), ZZ.enfant, MALIN), ...autres], b, rot: roule(-(b[2] - LIGNE), 0), e: EB, plus: sacs };
  }
  if (s === "GES-02") { // la semelle caresse le ballon, puis tire et tourne
    const w = 2 * PI * 1.05 * (T - deb(d, "GES-02")), r = k01(T, k.geste, k.geste + 0.5), ry = -1.35 * r, b: V3 = T < k.geste ? [-0.14 + 0.17 * Math.sin(w), RB, 0.46 + 0.07 * Math.cos(w)] : m3([-0.14 + 0.17 * Math.sin(2 * PI * 1.05 * (k.geste - deb(d, "GES-02"))), RB, 0.46 + 0.07 * Math.cos(2 * PI * 1.05 * (k.geste - deb(d, "GES-02")))], [-0.72, RB, -0.06], r), P: V3 = [0, 0, 0];
    return { A: [acteur("zz", P, ry, ZE, surBallon(P, ry, ZE, { ...debout(T), y: -0.06, torse: 0.06, tete: [0, 0.35, 0], bg: [-0.35, 0.6, -0.5], bd: [-0.35, 0.6, -0.5] }, "d", b, RB, 1 - k01(T, k.geste + 0.1, k.geste + 0.22)), ZZ.enfant, MALIN), cop(T, 1, [-2.6, 0, -3.4], 0.6, { regard: b }), cop(T, 6, [2.2, 0, -4.0], -0.4, { regard: b })], b, rot: [b[2] / RB, 0, -b[0] / RB], e: EB };
  }
  if (s === "GES-04") { const { i, u } = prise(d, T), P: V3 = [0, 0, 2], r = rate(T, i, u, `zz${i}`, ZZ.enfant, ZE, P, 0), r2 = rate(T, (i + 3) % 8, borne(u * 0.8 + 0.1), `copa${i}`, styleC(2), CE[2], [-3.1, 0, -0.6], 0.4), r3 = rate(T, (i + 5) % 8, borne(u * 0.9), `copb${i}`, styleC(7), CE[7], [2.7, 0, -1.4], -0.4); return { A: [r.a, r2.a, r3.a], b: r.b, rot: [u * 7, i, u * 3], e: EB, plus: (L) => { for (const q of [r2.b, r3.b]) boule(L, q, [u * 5, i, 0]); } }; }
  if (s === "GES-05") { // la démonstration : roulette devant l'un, coup du sombrero sur l'autre, ballon mort sous la semelle
    const t0 = deb(d, s), v = 3.6, q = piste([[-5.2, 0.75], [-3.5, 0.7], [-2.2, 0.85], [-0.6, 0.95], [0.9, 1.55], [FIN5[0], FIN5[2]]]), t1 = k.pose, tf = t1 - (2 * (q.l - 0.5 - v * (t1 - t0))) / -v, S = (() => { const reste = q.l - 0.5, a = Math.min(t1 - 0.3, tf), da = v * (a - t0); return T < a ? 0.5 + v * (T - t0) : T < t1 ? 0.5 + da + (reste - da) * (1 - (1 - (T - a) / (t1 - a)) ** 2) : q.l; })();
    const c0 = cap(q, S), tour = k01(T, k.roulette, k.roulette + 0.72), fl = k.roulette + 0.78, re = fl + 0.8, face = k01(T, t1 - 0.3, t1 + 0.05), ry = melAngle(c0 + 2 * PI * tour, 0, face), roul = tour > 0 && tour < 1;
    const D1: V3 = [-2.25, 0, -0.55], D2: V3 = [0.7, 0, -0.3];
    const sB = (t: number) => { const x = t < t1 ? 0.5 + v * (t - t0) : q.l, a = sur(q, Math.min(q.l + 0.45, x + 0.6)); return [a.x, a.z] as const; }, A1 = sB(fl), pieds: V3 = [FIN5[0] - 0.14, RB, FIN5[2] + 0.44];
    const b: V3 = T < fl ? [sB(T)[0], RB, sB(T)[1] - 0.25 * Math.sin(PI * tour)] : T < re ? [mel(A1[0], pieds[0], (T - fl) / (re - fl)), RB + 13 * (T - fl) * (re - T), mel(A1[1], pieds[2], (T - fl) / (re - fl)) - 0.75 * Math.sin(PI * (T - fl) / (re - fl))] : pieds;
    const public7 = [[-5.4, -2.2], [-3.9, -3.3], [-2.1, -3.0], [-0.4, -3.8], [1.4, -3.1], [3.2, -3.5], [4.8, -2.4]].map(([x, z], i) => { const p: V3 = [x, 0, z], n = [3, 4, 5, 6, 7, 8, 9][i]; return cop(T, n, p, vers(p, b) * 0.5, { regard: b, face: T > fl ? BABA : DOUX, ouv: T > fl ? 1 : 0, ...(i % 3 === 1 && T > fl ? TETE_MAINS : {}) }); });
    const zz = T >= t1 ? acteur("zz", FIN5, 0, ZE, surBallon(FIN5, 0, ZE, respire({ ...debout(T), y: -0.03, tete: [0, 0, 0], bg: [-0.35, 1.05, -0.3], bd: [-0.35, 1.05, -0.3] }, T, 0, 0.6), "d", b, RB, k01(T, t1 - 0.02, t1 + 0.1)), ZZ.enfant, MALIN) : (() => { const c = court(q, S, v, ZE, { ry, haut: roul ? { bg: [-0.4, 1.0, -0.5], bd: [-0.4, 1.0, -0.5], tete: [0, 0.3, 0] } : { tete: T > fl ? [0, -0.4, 0] : [0, 0.25, 0] } }); return acteur("zz", c.p, ry, ZE, c.pose, ZZ.enfant, roul ? DOUX : MALIN); })();
    const tomb = k01(T, k.roulette + 0.45, k.roulette + 0.75), d1 = acteur("cop1", D1, vers(D1, [-5, 0, 0.7]) + 2.4 * tomb, CE[1], mixP(plante(D1, vers(D1, [-5, 0, 0.7]), CE[1], pret(T, 1)), parTerre(T, 2), tomb), styleC(1), tomb > 0.2 ? BABA : DOUX, { etat: { enLair: tomb > 0.02 && tomb < 0.98 } });
    const leve = k01(T, fl, fl + 0.4), d2 = tient(T, "cop2", styleC(2), T > fl ? BABA : F("normal", "colere", "ferme"), D2, -PI / 2 + PI * 0.9 * k01(T, fl + 0.4, re), { ech: CE[2], y: -0.18, torse: mel(0.28, -0.2, leve), regard: b, bg: [mel(-0.35, -0.5, leve), 0.6, -0.6], bd: [mel(-0.35, -0.5, leve), 0.6, -0.6], ouv: T > fl ? 1 : 0 });
    return { A: [zz, d1, d2, ...public7], b, rot: [S / RB, 0, 0], e: EB };
  }
  const pieds: V3 = [FIN5[0] - 0.14, RB, FIN5[2] + 0.44];
  if (s === "GES-06") { const c = T > k.clin, non = 0.16 * Math.sin((T - deb(d, s)) * 11) * (1 - k01(T, k.clin, k.clin + 0.15)); return { A: [tient(T, "zz", ZZ.enfant, c ? F("normal", "haut", "rire", [0, 0.1], ["joues"]) : F("normal", "colere", "ferme", [0, 0], ["joues"]), FIN5, 0, { ech: ZE, tete: [non, 0.02, 0.07], ouv: 0 }), cop(T, 5, [0.6, 0, -2.6], 0.5, { face: BABA }), cop(T, 8, [4.1, 0, -2.2], -0.6, { face: BABA })], b: pieds, rot: [0, 0, 0], e: EB }; }
  if (s === "GES-07") { // la folie
    const q = T - k.folie, R7: Array<[number, number, number]> = [[-1.75, 0.35, 1], [-1.35, -1.55, 2], [0.15, -2.15, 3], [1.65, -1.5, 5], [1.95, 0.4, 6], [-3.1, -1.1, 7], [3.3, -1.2, 8], [-0.9, -3.5, 9], [1.6, -3.4, 10]];
    return { A: [tient(T, "zz", ZZ.enfant, F("joie", "haut", "rire", [0, 0], ["joues"]), FIN5, 0, { ech: ZE, bg: [-2.5 * k01(q, 0.25, 0.5) - 0.2, 0.42, -0.25], bd: [-2.5 * k01(q, 0.35, 0.6) - 0.2, 0.42, -0.25], tete: [0.12 * Math.sin(T * 6), -0.12, 0], ouv: 1 }), ...R7.map(([x, z, n]) => { const p: V3 = [FIN5[0] + x, 0, FIN5[2] + z]; return q < 0.16 + 0.05 * (n % 3) ? cop(T, n, p, vers(p, FIN5), { face: BABA, regard: [FIN5[0], 1.6, FIN5[2]] }) : joie(T, `cop${n}`, styleC(n), p, vers(p, FIN5) + (n % 2 ? 0.25 : -0.25), CE[n], n, { h: 0.42 + 0.2 * alea(n), regard: [FIN5[0], 1.8, FIN5[2] + 1], bras: (n % 3 === 0 ? 1 : 2) as 1 | 2 }); })], b: pieds, rot: [0, 0, 0], e: EB };
  }
  if (s === "GES-03") { // il dessine le geste à la craie devant deux copains
    const q = craieEn(d, T), S = SCHEMA.p, acc = { y: -0.42, torse: 0.26, bg: [-0.9, 0.05, -0.9] as [number, number, number], bd: [-0.9, 0.05, -0.9] as [number, number, number], regard: [q[0], 0.25, q[2]] as V3 };
    return { A: [tient(T, "zz", ZZ.enfant, F(cligne(T, 1) ? "ferme" : "normal", "haut", "sourire", [0, 0.6], ["joues"]), [S[0] + 0.32, 0, S[2] - 0.72], 0.02, { ech: ZE, y: -0.42, torse: 0.7, tete: [borne((q[0] - S[0] - 0.3) * 0.5, -0.3, 0.3), -0.3, 0], md: [q[0], 0.3, q[2] - 0.03], bg: [-0.5, 0.35, -0.6] }), cop(T, 1, [S[0] - 1.55, 0, S[2] - 0.95], 0.85, { ...acc, face: BABA }), cop(T, 7, [S[0] + 2.0, 0, S[2] - 0.8], -0.95, { ...acc, face: DOUX })] };
  }
  return ombres(d, T);
}
/** Le petit jongle ; sur le mur, son ombre est celle d'un grand joueur. */
export const PETIT8: V3 = [1.7, 0, -0.9];
function jongleur(T: number, id: string, p: V3, ry: number, e: number, st: Style, r: number, face: ReturnType<typeof F>): { a: ActeurM; b: V3 } {
  const per = 0.66, x = T / per, k = x - Math.floor(x), touche = Math.max(0, 1 - Math.min(k, 1 - k) / 0.24), t = lisse(touche), g = Math.floor(x + 0.5) % 2 === 0, cote = g ? "g" as const : "d" as const, sg = g ? 1 : -1, sg0 = Math.floor(x) % 2 === 0 ? 1 : -1, C = (s: number): V3 => loc(p, ry, [s * 0.2 * e, 0.5 * e, 0.62 * e]);
  const base: Pose = { ...debout(T), y: -0.05 - 0.03 * t, torse: 0.1, tete: [0, 0.28 - 0.3 * Math.sin(PI * k), 0], bg: [-0.35 - 0.2 * t, 0.75, -0.5], bd: [-0.35 - 0.2 * t, 0.75, -0.5] }, q = plante(p, ry, e, base), sq = squelette(p, ry, q, e), c = C(sg), sol = loc(p, ry, [sg * 0.23 * e, 0, 0]), J = jambeVers(sq, cote, [mel(sol[0], c[0], t), mel(0, c[1] - r - 0.05, t), mel(sol[2], c[2] - 0.12 * e * Math.cos(ry), t)]);
  const A = C(sg0), B = C(-sg0), h = 0.62 * e; return { a: acteur(id, p, ry, e, g ? { ...q, jg: J, pg: -0.35 * t } : { ...q, jd: J, pd: -0.35 * t }, st, face), b: [mel(A[0], B[0], k), A[1] + 4 * h * k * (1 - k), mel(A[2], B[2], k)] };
}
function ombres(d: Donnees, T: number): Jeu {
  const z = jongleur(T, "zz", PETIT8, 0.12, ZE, ZZ.enfant, RB, F(cligne(T, 3) ? "ferme" : "joie", "haut", "sourire", [0, 0.2], ["joues"]));
  return { A: [z.a], b: z.b, rot: [T * 6, 0.4, 0], e: EB, plus: (L) => {
    const E = 2.7, per = 0.66, w = (T / per) * 2 * PI, c = "#7A4632", p: V3 = [-2.9, -0.05, 0], ry = 0, t = 0.5 + 0.5 * Math.cos(w);
    const base: Pose = { y: -0.04, torse: 0, roulis: -0.3 - 0.06 * t, tete: [0, 0, -0.12], bg: [0, 1.75 + 0.12 * t, -0.35], bd: [0, 1.05 - 0.12 * t, -0.3], jg: [0], jd: [0] }, sq0 = squelette(p, ry, base, E), pose: Pose = { ...base, jg: jambeVers(sq0, "g", [p[0] + 0.35, 0.05, 0]), pg: 0, jd: [0, 1.12 + 0.2 * t, 0.12], pd: 0.4 };
    const o = acteur("ombre", p, ry, E, pose, { ...ZZ.bleus, coupe: "court" }, F("normal", "plat", "ferme")), G = liste(); o.sq.tete = tr(o.sq.torse, [0, 1.0, 0], [base.tete![1], 0, 0], 0.76); personnage(G, o, T);
    const P = tr(null, [-0.45, 0, MUR.z + 0.05], undefined, [0.86, 1.1, 0.006]); for (const f of ["b", "c", "s"] as const) for (const x of G[f]) L[f].push({ m: P.clone().multiply(x.m), c, k: "lum", lum: 0.62, nom: false });
    for (const m of [o.sq.brasG, o.sq.brasD, o.sq.coudeG, o.sq.coudeD]) { const q = pt(m, [0, 0, 0]); L.s.push({ m: P.clone().multiply(tr(null, q, undefined, [1.25, 1.1, 1.2])), c, k: "lum", lum: 0.62 }); }
    const pied = pt((o.sq as ReturnType<typeof squelette>).piedD, [0, 0, 0.35]), k = ((T / per) % 1 + 1) % 1; L.s.push({ m: P.clone().multiply(tr(null, [pied[0] - 0.75, pied[1] + 0.75 + 7 * k * (1 - k), 0], undefined, [1.6, 1.45, 1.6])), c, k: "lum", lum: 0.62 });
  } };
}
export function boule(L: ListeO, p: V3, rot: V3, e = EB): void { const M = tr(null, p, rot, e); sp(L, [0, 0, 0], [0.6, 0.6, 0.6], "#EDE6D4", "lisse", undefined, M); for (const q of PENT) sp(L, [q[0] * 0.1, q[1] * 0.1, q[2] * 0.1], [0.42, 0.42, 0.42], "#3A3A42", "lisse", undefined, M); }
const PENT: V3[] = (() => { const f = (1 + Math.sqrt(5)) / 2, P: V3[] = []; for (const a of [-1, 1]) for (const b of [-f, f]) P.push([0, a, b], [a, b, 0], [b, 0, a]); return P.map((q) => { const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l] as V3; }); })();

// ------------------------------------------------------------------ La coupe des copains
export const TABLEAU: V3 = [3.6, 1.85, -9.1];
export const ATELIER: V3 = [0, 0.46, 3], PODIUM: V3 = [10.4, 0, -2.8], EC = 0.92;
/** La coupe en train de naître : boîte de conserve, alu qui s'enroule (`k` 0..1), anses (`a` 0..1). */
function naissance(L: ListeO, M: ReturnType<typeof tr>, k: number, a: number, e: number, T: number): void {
  const G = tr(M, [0, 0, 0], undefined, e); bx(L, [0, 0.1, 0], [0.46, 0.2, 0.46], "#B8905A", "papier", undefined, G, undefined, false); cy(L, [0, 0.44, 0], [0.35, 0.5, 0.35], "#C8783A", "tole", undefined, G, undefined, false); for (const y of [0.22, 0.44, 0.68]) cy(L, [0, y, 0], [0.365, 0.03, 0.365], "#D8DCE0", "metal", undefined, G, undefined, false);
  if (k > 0.04) cy(L, [0, 0.19 + 0.255 * k, 0], [0.372, 0.51 * k, 0.372], "#C8CDD2", "metal", undefined, G, undefined, false);
  for (let i = 0; i < 16; i++) { const w = borne(k * 17 - i), an = i * 1.15, y = 0.24 + 0.03 * i, fr = 0.05 * Math.sin(T * 23 + i) * (w < 1 ? 1 : 0); if (w <= 0) continue; bx(L, [(0.165 + fr + 0.14 * (1 - w)) * Math.sin(an), y, (0.165 + fr + 0.14 * (1 - w)) * Math.cos(an)], [0.17, 0.15, 0.05], ["#E4E8EC", "#C8CDD2", "#AEB4BA"][i % 3], "metal", [0.25 * Math.sin(i * 2) + fr, an, 0.35 * Math.cos(i * 3)], G, undefined, false); }
  if (a > 0) for (const s of [-1, 1]) { const P: V3[] = [[s * 0.2, 0.74, 0], [s * 0.42, 0.76, 0], [s * 0.44, 0.56, 0], [s * 0.2, 0.44, 0]]; const n = a * 3; for (let i = 0; i < Math.min(3, Math.ceil(n)); i++) tube(L, pt(G, P[i]), pt(G, m3(P[i], P[i + 1], borne(n - i))), 0.055 * e, "#AEB4BA", "metal"); }
}
function trophee(d: Donnees, T: number): Jeu {
  const s = H.seg(d, T), k = K(d);
  if (s === "CDC-01") {
    const u = borne((T - k.alu) / (k.anse - k.alu + 0.25)), a = k01(T, k.anse, k.brille), P: V3 = [0, 0, ATELIER[2] - 0.86], w = T * 11, sr = 0.03 * Math.sin(w) * (T < k.brille ? 1 : 0), fierte = k01(T, k.brille - 0.05, k.brille + 0.15), y = ATELIER[1] + 0.34 + 0.12 * u;
    const pose: Pose = { y: -0.47, torse: 0.2, tete: [0.12, mel(0.2, 0.0, fierte), 0], bg: [-0.8, 0.1, -0.6], bd: [-0.8, 0.1, -0.6], jg: [0.05, 0.12, 1.6], jd: [0.05, 0.12, 1.6], pg: 1.2, pd: 1.2 }, m = 0.235 + 0.1 * fierte;
    return { A: [acteur("zz", P, 0.12, ZE, saisir(P, 0.12, ZE, pose, { g: [m + sr, y + sr, ATELIER[2] - 0.02 + 0.06 * Math.sin(w * 0.5)], d: [-m + sr, y - sr, ATELIER[2] - 0.02 - 0.06 * Math.sin(w * 0.5)] }), ZZ.enfant, fierte > 0.4 ? RAVI : F(cligne(T, 1) ? "ferme" : "bas", "plat", "langue", [0, 0.6], ["joues"]), { posture: "genoux" }), cop(T, 1, [-1.9, 0, 2.3], 1.0, { regard: ATELIER, y: -0.25, torse: 0.4, face: DOUX, bg: [-0.5, 0.05, -0.9], bd: [-0.5, 0.05, -0.9] }), cop(T, 3, [-1.05, 0, 0.75], 0.4, { regard: ATELIER, y: -0.12, torse: 0.35, face: BABA })], plus: (L) => {
      naissance(L, tr(null, ATELIER, [0, 0.12, 0]), u, a, EC, T); cageot(L, tr(null, [0, 0, ATELIER[2]]), "#D8B47A", false); bx(L, [0, 0.45, ATELIER[2]], [1.1, 0.04, 0.8], "#C8A06A", "bois", undefined, null, undefined, false);
      cy(L, [0.42, 0.56, 3.24], [0.17, 0.52, 0.17], "#D8DEE4", "metal", [0, 0.4, PI / 2], null, undefined, false); bx(L, [0.42, 0.485, 3.12], [0.44, 0.02, 0.3], "#DCE2E8", "metal", [0.05, 0.4, 0], null, undefined, false); // rouleau d'alu
    } };
  }
  if (s === "CDC-02") { // le tableau : dernière étoile
    const Pc: V3 = [5.3, 0, -8.2], pointe: V3 = [TABLEAU[0] + 0.64 + 0.1 * Math.sin(T * 9), 1.06 + 0.09 * Math.cos(T * 9), TABLEAU[2] + 0.12], Pz: V3 = [1.42, 0, -7.9];
    return { A: [tient(T, "cop7", styleC(7), DOUX, Pc, PI + 0.8, { ech: CE[7], regard: pointe, md: pointe, g: 3 }), tient(T, "zz", ZZ.enfant, RAVI, Pz, 0.5, { ech: ZE, regard: [3.4, 1.6, -4], mg: [2.2, 1.55, -8.55], bd: [-0.3, 0.35, -1.6] }), cop(T, 6, [0.2, 0, -8.3], 0.75, { regard: [3.6, 2, -9], face: BABA })], plus: (L) => bx(L, [pointe[0], pointe[1] + 0.02, pointe[2] - 0.07], [0.06, 0.06, 0.16], "#FFF6E0", "mat", undefined, null, undefined, false) };
  }
  // le podium de cagettes ; puis il la serre contre lui
  const X = PODIUM[0], Z = PODIUM[2], P: V3 = [X, 0.92, Z], gros = s === "CDC-04", bas = gros ? k01(T, k.retiens - 0.42, k.retiens + 0.3) : 0, haut = k01(T, k.leveC - 0.25, k.leveC + 0.12), saute = 0.05 * Math.abs(Math.sin(T * 9)) * haut * (1 - bas);
  const base: Pose = { ...debout(T), y: -0.03, torse: -0.04 * haut * (1 - bas), roulis: -0.05 * bas, tete: [0.4 * bas, mel(-0.22 * haut, 0.12, bas), -0.1 * bas] }, pose = plante(P, 0, ZE, respire(base, T, 0, 0.2)), lc = leveCoupe(P, 0, ZE, pose, haut, EC), e = lc.M.elements;
  const C: V3 = m3([e[12], e[13] + saute, e[14]], [X + 0.42, 1.5 + 0.02 * Math.sin(T * 1.7), Z + 0.5], bas), M = tr(null, C, [0, 1.25 * bas, -0.1 * bas]), serre = saisir(P, 0, ZE, pose, { g: [C[0] + 0.2, C[1] + 0.2, C[2] + 0.05], d: [C[0] - 0.12, C[1] + 0.12, C[2] + 0.2] }), T2 = mixP(lc.pose, serre, bas);
  const A: ActeurM[] = [acteur("zz", P, 0, ZE, { ...pose, bg: T2.bg, bd: T2.bd }, ZZ.enfant, gros && bas > 0.5 ? F(T > k.compter + 0.3 ? "joie" : cligne(T, 1) ? "ferme" : "normal", "doux", "sourire", [0.35, 0.2], ["joues"]) : RAVI, { ouv: gros ? 0 : 1, etat: { touche: ["cop2", "cop5"] } })];
  if (gros) A.push(joie(T, "cop2", styleC(2), [X - 1.7, 0, Z - 1.5], 0.4, CE[2], 2, { h: 0.2, bras: 2, regard: [X, 2, Z] }), joie(T, "cop5", styleC(5), [X + 1.9, 0, Z - 1.6], -0.4, CE[5], 5, { h: 0.2, bras: 2, regard: [X, 2, Z] }));
  else A.push(joie(T, "cop2", styleC(2), [X - 1.2, 0.46, Z], 0.2, CE[2], 2, { h: 0.12, bras: -1, regard: [X, 3, Z + 0.8] }), joie(T, "cop5", styleC(5), [X + 1.2, 0.46, Z], -0.2, CE[5], 5, { h: 0.1, bras: 1, regard: [X, 3, Z + 0.8] }));
  for (const [x, z, n] of [[-2.9, 0.7, 1], [2.9, 0.6, 3], [-2.2, -1.9, 6], [2.2, -1.9, 7], [-4.2, -0.6, 8], [4.2, -0.8, 9], [0.1, -2.2, 10]] as const) if (!gros || (z < 0 && n !== 6 && n !== 7)) A.push(joie(T, `cop${n}`, styleC(n), [X + x, 0, Z + z], vers([x, 0, z], [0, 0, 2.2]), CE[n], n, { h: 0.4, regard: [X, 3, Z + 1], bras: 2 }));
  return { A, plus: (L) => coupe(L, M, "carton", EC) };
}

// ------------------------------------------------------------------ Le stage
const BLANC: Equipe = { haut: "#F2F0E6", bas: "#2A3A6A", bas2: "#F2F0E6", c2: "#2A3A6A", encre: "#2A3A6A" }, VERT: Equipe = { haut: "#3E8A6A", bas: "#F2F0E6", bas2: "#3E8A6A", c2: "#F2F0E6", encre: "#FFFFFF" };
const PEAUX = ["#F0C8A4", "#A06A44", "#E8B48C", "#7A5038", "#D8A070", "#F0C8A4", "#C08A60"], POILS = ["#5E4630", "#17110F", "#C2934E", "#120E0C", "#2A1E18", "#8A4A2A", "#2A1E18"], COUPES = ["degrade", "afro", "carre", "court", "boucles", "court", "degrade"] as const;
const GE = [1.04, 0.98, 1.08, 1.0, 1.06, 1.02, 1.1];
const styleG = (i: number, e: Equipe): Style => ({ peau: PEAUX[i % 7], iris: "#4A4A54", poil: POILS[i % 7], coupe: COUPES[i % 7], tenue: "tshirt", haut: e.haut, bas: e.bas, pied: "#1E1E22", c2: e.c2, court: true });
const grand = (i: number, e: Equipe, p: V3, ry: number, pose: Pose, face: ReturnType<typeof F>, o: Partial<ActeurM> & { rx?: number } = {}): ActeurM => acteur(`gr${i}`, p, ry, GE[i], pose, styleG(i, e), face, { ...o, plus: (L, sq) => maillot(L, sq, e) });
export function varraud(d: Donnees, T: number, o: { regard?: V3; note?: boolean; lache?: number; face?: ReturnType<typeof F>; ouv?: number } = {}): ActeurM {
  const ry = PI / 2, P = VARRAUD, carnet: V3 = [P[0] + 0.72, 1.6, P[2] + 0.12], ecrit = o.note ? 0.05 * Math.sin(T * 21) : 0, l = o.lache ?? 0;
  const a = tient(T, "varraud", GENS.varraud, o.face ?? F(cligne(T, 4) ? "ferme" : "plisse", "plat", "ferme", [0, 0.1], ["rides"]), P, ry, { ech: 1, ...(o.note ? { tete: [0.35, 0.2, 0] as [number, number, number] } : { regard: o.regard }), mg: [carnet[0], carnet[1] - 0.05, carnet[2] - 0.26], md: [carnet[0] - 0.02, carnet[1] + 0.12 + mel(0, -0.02, l), carnet[2] + 0.2 + ecrit], ouv: o.ouv ?? 0 });
  return a;
}
/** Carnet et crayon du recruteur. `chute` : secondes depuis que le crayon a lâché (−1 : il le tient). */
export function carnet(L: ListeO, T: number, chute = -1, page?: (L: ListeO, M: ReturnType<typeof tr>) => void): void {
  const c: V3 = [VARRAUD[0] + 0.76, 1.6, VARRAUD[2] + 0.02], M = tr(null, c, [0, PI / 2, 0]), N = tr(M, [0, 0, 0], [0.95, 0, 0]); bx(L, [0, 0, -0.02], [0.62, 0.8, 0.05], "#7A2E24", "cuir", undefined, N, undefined, false); bx(L, [0, 0.01, 0.02], [0.57, 0.74, 0.05], "#F8F2DE", "papier", undefined, N, undefined, false); page?.(L, N);
  const y = chute > 0 ? c[1] + 0.2 - 7 * chute * chute + 0.6 * chute : c[1] + 0.2, s = 0.05 * Math.sin(T * 21), q: V3 = chute > 0 ? [c[0] + 0.12 + 0.55 * chute, Math.max(0.05, y), c[2] - 0.2 + 0.1 * chute] : [c[0] + 0.06, y, c[2] - 0.12 + s], r: V3 = chute > 0 ? [chute * 9, 0.3, 0.5 + chute * 12] : [0.35, 0, 0.5], C = tr(null, q, r);
  cy(L, [0, 0.08, 0], [0.07, 0.42, 0.07], "#F2B02A", "bois", undefined, C, undefined, false); cy(L, [0, 0.31, 0], [0.075, 0.07, 0.075], "#D86A6A", "mat", undefined, C, undefined, false); cy(L, [0, -0.17, 0], [0.045, 0.09, 0.045], "#F0D8B0", "bois", undefined, C, undefined, false);
}
// la course aux six dribbles
export const V6 = 6.3, X6 = [-0.72, 0.8, -1.02, -1.15, 1.05, -0.76], XP = [1.12, -1.08, 1.15, 1.1, -1.12, 1.1], Z60 = -13;
const memoSix = new WeakMap<Donnees, { z: number[]; P: ReturnType<typeof piste>; B: ReturnType<typeof piste>; t: readonly number[]; zf: number; tf: number }>();
export function six(d: Donnees) {
  let m = memoSix.get(d);
  if (!m) { const t = K(d).six, z = t.map((x) => Z60 + V6 * (x - t[0])), tf = K(d).fin6 - 0.05, zf = Z60 + V6 * (tf - t[0]); const pts = (x4: number, x6: number): P2[] => [[0.1, z[0] - 7], [0.2, z[0] - 3.2], ...z.map((q, i): P2 => [i === 3 ? x4 : i === 5 ? x6 : XP[i], q]), [0.1, z[5] + 2.6], [0, z[5] + 6], [0, z[5] + 12]]; memoSix.set(d, (m = { z, P: piste(pts(XP[3], XP[5])), B: piste(pts(X6[3], X6[5] - 0.1)), t, zf, tf })); }
  return m;
}
export const zJ = (d: Donnees, T: number): number => { const m = six(d); return Z60 + V6 * (Math.min(T, m.tf + 0.35) - m.t[0]) - (T > m.tf ? (V6 / 0.7) * Math.min(0.35, T - m.tf) ** 2 : 0); };
/** Centre du ballon pendant les six dribbles. */
export function balle6(d: Donnees, T: number): V3 {
  const m = six(d), z = zJ(d, T), t3 = m.t[2], pres = k01(T, t3 - 0.4, t3 - 0.15) * (1 - k01(T, t3 + 0.35, t3 + 0.6)), zb = z + mel(0.78 + 0.22 * Math.sin(T * 9), 0.42, pres), x = sur(m.B, sZ(m.B, zb)).x, a = m.t[5] - 0.42, b = m.t[5] + 0.58; // par-dessus le sixième
  return [x, RA + (T > a && T < b ? 13 * (T - a) * (b - T) : 0), zb];
}
function defenseurs(d: Donnees, T: number): ActeurM[] {
  const m = six(d), S = F("ferme", "inquiet", "o"), ASS = F("grand", "haut", "o"), GR = F("normal", "colere", "ferme"), pj: V3 = [0, 1.8, zJ(d, T)];
  return m.t.map((t, i) => {
    const x = X6[i], z = m.z[i], ry0 = PI, e = GE[i], as = parTerre(T, i), pr = (p: V3, ry = ry0) => plante(p, ry, e, { ...pret(T, i), tete: regarde(p, ry, e, pj) });
    if (i === 0) { const u = borne((T - (t - 0.42)) / 1.0), f = 1 - (1 - u) ** 2, p: V3 = [x - 0.34, 0, z + 2.5 - 4.2 * f], k = k01(T, t - 0.5, t - 0.3), a = k01(T, t + 0.6, t + 1.0); return grand(i, BLANC, p, ry0, mixP(mixP(pr(p), TACLE, k), as, a), k > 0.3 && a < 0.5 ? S : ASS, { etat: { glisse: true, enLair: true } }); }
    if (i === 1) { const k = k01(T, t - 0.4, t + 0.1), ry = ry0 + 3.6 * k, f = k01(T, t - 0.2, t + 0.08), p: V3 = [x + 0.4 * k, 0, z - 0.15 * k]; return grand(i, VERT, p, ry, mixP(mixP(pr(p, ry0), { ...debout(T), y: -0.1, torse: 0.1, roulis: 0.3, bg: [-1.4, 1.2, -0.2], bd: [-0.4, 1.3, -0.2], jg: [-0.3, 0.1, 0.4], jd: [0.2, 0.3, 0.5], pg: 0, pd: 0.4 }, k01(T, t - 0.4, t - 0.22)), as, f), f > 0.1 ? ASS : GR, { ouv: f > 0.1 ? 1 : 0, etat: { glisse: true, enLair: true } }); }
    if (i === 2) { const k = borne((T - (t - 0.2)) / 0.85), ry = ry0 - 5.6 * (1 - (1 - k) ** 1.6), f = k01(T, t + 0.42, t + 0.7), p: V3 = [x - 0.75 * lisse(k), 0, z - 0.95 * lisse(k)]; return grand(i, BLANC, p, ry, mixP(k > 0 ? { ...debout(T), y: -0.08, torse: 0.05, bg: [-0.5, 1.05, -0.4], bd: [-0.5, 1.05, -0.4], jg: [0, 0.05, 0.1], jd: [-0.4, 0.2, 0.9], pg: 0, pd: 0.5 } : pr(p), as, f), f > 0.1 || k > 0.2 ? ASS : GR, { ouv: f > 0.1 ? 1 : 0, etat: { glisse: true, enLair: true } }); }
    if (i === 3) { const k = k01(T, t - 0.3, t - 0.1), b = k01(T, t - 0.1, t + 0.12), f = k01(T, t + 0.22, t + 0.5), p: V3 = [x, 0, z]; const ec: Pose = { ...debout(T), y: -0.36, torse: 0.35 + 0.75 * b, tete: [0, 0.5 * b, 0], jg: [-0.45, 0.5, 0.75], jd: [-0.45, 0.5, 0.75], pg: 0, pd: 0, bg: [-0.7 - 0.5 * b, 0.5, -0.4], bd: [-0.7 - 0.5 * b, 0.5, -0.4] }; return grand(i, VERT, p, ry0 + 0.5 * f, mixP(mixP(pr(p), ec, k), as, f), b > 0.1 ? ASS : GR, { ouv: b > 0.1 ? 1 : 0, etat: { enLair: true, glisse: true } }); }
    if (i === 4) { const u = borne((T - (t - 0.2)) / 0.6), f = lisse(borne(u * 1.4)), p: V3 = [x + 0.9 * f, 0.3 * e * f + 0.5 * Math.sin(PI * borne(u * 1.2)) * 0.7, z + 0.1], ry = ry0 - 1.1 * f, pl: Pose = { ...debout(T), y: 0, tete: [0, -0.5, 0], bg: [-2.8, 0.3, -0.1], bd: [-2.7, 0.35, -0.1], jg: [0.15, 0.1, 0.5], jd: [0.25, 0.12, 0.9], pg: 1, pd: 1 }; return grand(i, BLANC, p, ry, mixP(pr([x, 0, z], ry0), pl, f), f > 0.1 ? S : GR, { rx: (PI / 2) * f, posture: f > 0.6 ? "couche" : undefined, etat: { enLair: true, glisse: true } }); }
    const c = k01(T, t - 0.35, t), f = k01(T, t + 0.1, t + 0.5), p: V3 = [x + 0.1 * f, 0, z + 0.5 * f], b = balle6(d, T); return grand(i, VERT, p, ry0, mixP(mixP(pr(p), plante(p, ry0, e, { ...debout(T), y: -0.12, torse: -0.34, tete: [0, -0.5, 0], bg: [-1.4, 0.9, -0.3], bd: [-1.4, 0.9, -0.3] }), c), { ...as, tete: [0, T < m.t[5] + 0.9 ? -0.3 : 0.1, 0] }, f), c > 0.2 ? ASS : GR, { ouv: c > 0.2 ? 1 : 0, etat: { enLair: true, glisse: true, touche: b ? [] : [] } });
  });
}
function coureur6(d: Donnees, T: number): ActeurM {
  const m = six(d), z = zJ(d, T), s = sZ(m.P, z), t3 = m.t[2], tour = k01(T, t3 - 0.34, t3 + 0.36), c0 = cap(m.P, s, 0.7), vir = cap(m.P, s + 0.8, 0.5) - cap(m.P, s - 0.8, 0.5), ry = c0 + 2 * PI * tour, r = tour > 0 && tour < 0.5, haut = T > m.t[5] - 0.42 && T < m.t[5] + 0.58;
  const c = court(m.P, s, V6, ZA, { ry, plie: 0.05, haut: { roulis: borne(vir * 0.28, -0.3, 0.3), ...(r ? { bg: [-0.3, 0.85, -0.5], bd: [-0.3, 0.85, -0.5] } : {}), tete: haut ? [0, -0.42, 0] : [borne(-vir * 0.3, -0.4, 0.4), 0.14, 0] } });
  return acteur("zz", c.p, ry, ZA, c.pose, ZZ.ado, F("grand", "plat", T > m.t[5] ? "sourire" : "ferme", [0, 0.25]));
}
function stage(d: Donnees, T: number): Jeu {
  const s = H.seg(d, T), k = K(d), t0 = deb(d, s), VJ = (o: Parameters<typeof varraud>[2] = {}) => varraud(d, T, o), pc = (L: ListeO) => carnet(L, T);
  if (s === "STA-01") { // même semelle, même ballon : il a grandi
    const P: V3 = [5, 0, -4], B: V3 = [P[0] - 0.12, RA, P[2] + 0.56], ta = t0 + 0.42, b: V3 = T < ta ? [mel(B[0], B[0] - 0.95, (ta - T) / 0.42), RA + 2.3 * (ta - T) + 13 * (ta - T) * (0.46 - (ta - T)) * 0.4, mel(B[2], B[2] + 0.3, (ta - T) / 0.42)] : B, kf = k01(T, ta - 0.2, ta + 0.03), r = k01(T, k.quatorze - 0.5, k.quatorze - 0.1);
    return { A: [acteur("zz", P, 0, ZA, surBallon(P, 0, ZA, respire({ ...debout(T), y: -0.04, torse: 0.05, tete: [mel(0, 0.25, r), mel(0.35, 0.02, r), 0], bg: [-0.2, 0.3, -0.45], bd: [-0.2, 0.3, -0.45] }, T, 0, 0.2), "d", b, RA, kf), ZZ.ado, F(cligne(T, 2) ? "ferme" : "normal", "haut", "sourire", [0.2, 0])), ...[0, 1, 2].map((i) => { const p: V3 = [-1 + i * 5.2, 0, -12 - i * 2.2]; return grand(i, i % 2 ? VERT : BLANC, p, 0.4 * (i - 1), plante(p, 0.4 * (i - 1), GE[i], respire({ ...debout(T, i), ...(i === 1 ? { bg: [-2.7, 0.4, -0.6] as [number, number, number], roulis: 0.25 } : {}) }, T, i, 0.4)), F("normal", "plat", "ferme"), { figurant: true }); })], b, rot: [b[2] * 3, 0, 0], e: 1 };
  }
  if (s === "STA-02") { // la ligne : cinq grands gaillards… et lui
    const X = [-0.6, 1.5, 3.6, 7.22, 9.3], Pz: V3 = [5.4, 0, -4];
    return { A: [...X.map((x, i) => { const p: V3 = [x, 0, -4 - 0.12 * (i % 2)], n = i, saute = Math.abs(Math.sin(T * 5 + i)) * 0.0; return grand(n, i % 2 ? VERT : BLANC, [p[0], saute, p[2]], 0, plante(p, 0, GE[n], respire({ ...debout(T, i), y: -0.01, bg: i === 2 ? [-0.5, 0.35, -1.7] : [0.05, 0.22, -0.3], bd: i === 2 ? [-0.5, 0.35, -1.7] : [0.05, 0.22, -0.3], tete: i === 2 ? [0.62, 0.16, 0] : i === 3 ? [-0.62, 0.16, 0] : [0.1 * Math.sin(T + i), 0, 0] }, T, i, 0.3)), i === 2 || i === 3 ? F("plisse", "haut", "sourire", [0, 0.3]) : F(cligne(T, i) ? "ferme" : "normal", "plat", "ferme")); }), tient(T, "zz", ZZ.ado, F(cligne(T, 7) ? "ferme" : "grand", "haut", "pince", [T < t0 + 0.75 ? -0.3 : 0.3, -0.3]), Pz, 0, { ech: ZA, tete: [mel(0.6, -0.55, k01(T, t0 + 0.6, t0 + 0.95)), -0.28, 0], bg: [0.05, 0.12, -0.2], bd: [0.05, 0.12, -0.2] })], b: [5.95, RA, -3.3], rot: [0.4, 0, 0], e: 1 };
  }
  if (s === "STA-03" || s === "STA-04") { // Jean Varraud derrière la main courante
    const gros = s === "STA-04", u = T - deb(d, "STA-03"), pass = 6.6 * u, q1 = piste([[-4.4, 6.2], [-5.6, 0], [-5.4, -20]]), q2 = piste([[-2.4, 5.4], [-3.4, 0], [-3.2, -20]]), voit = gros ? k01(T, k.sappelle, k.sappelle + 0.18) : 0;
    const A = [VJ(gros ? (voit < 0.5 ? { note: true, face: F("bas", "plat", "ferme", [0, 0.5], ["rides"]) } : { regard: [-3.6, 2.0, 7.2], face: F(T > k.jean + 0.35 ? "plisse" : cligne(T, 4) ? "ferme" : "normal", "haut", T > k.jean ? "sourire" : "ferme", [0, 0], ["rides"]) }) : u < 1.25 ? { regard: [-4.5, 1.9, 6.0 - 1.2 * u], face: F("plisse", "plat", "ferme", [0, 0], ["rides"]) } : { note: true, face: F("bas", "plat", "sourire", [0, 0.5], ["rides"]) })];
    if (!gros) { const c = court(q1, pass, 6, GE[1]), c3 = court(q2, pass, 6, GE[2], { g: 0.6 }); A.push(grand(1, VERT, c.p, c.ry, c.pose, F("grand", "colere", "force")), grand(2, BLANC, c3.p, c3.ry, c3.pose, F("grand", "colere", "force"))); }
    return { A, plus: pc };
  }
  if (s === "STA-05") { // l'épaule du géant : il vole de côté, mais reste debout
    const tc = k.costaud, v = 5.2, zc = -1, u = T - tc, S = (t: number) => zc + v * (t - tc), qg = piste([[0.9, -20], [0.55, -8], [0.9, -2.4], [1.55, 0.4], [1.2, 4], [0.6, 14]]), pousse = k01(u, 0, 0.42), qz = piste([[2.6, -20], [2.5, -8], [2.62, -2.4], [2.9, -0.9], [4.3, 1.0], [4.9, 3.4], [5, 12]]), zz0 = S(T) - 0.1 - 1.2 * Math.max(0, u) ** 1.2, cz = court(qz, sZ(qz, zz0), v, ZA, { ry: cap(qz, sZ(qz, zz0)) - 1.0 * Math.sin(PI * borne(u / 0.7)), haut: { roulis: -0.5 * Math.sin(PI * borne(u / 0.62)), tete: [u > 0.1 ? 0.45 * pousse : 0.25, 0.05, 0], ...(u > 0 && u < 0.7 ? { bg: [-0.9, 1.2, -0.3], bd: [-0.6, 1.3, -0.3] } : {}) } }), cg = court(qg, sZ(qg, S(T)), v, 1.12, { haut: { roulis: -0.16 * Math.sin(PI * borne((u + 0.15) / 0.4)), tete: [0, 0.12, 0] } });
    const av = zc + v * (T - tc) + 0.95, bb = sur(qg, sZ(qg, av)), mix = k01(u, -0.1, 0.25), b: V3 = [mel(2.2, bb.x, mix), RA, av];
    return { A: [acteur("zz", cz.p, cz.ry, ZA, cz.pose, ZZ.ado, u > 0 ? F("ferme", "inquiet", "force") : F("grand", "plat", "ferme", [0, 0.2]), { etat: { touche: ["gr6"] } }), { ...grand(6, BLANC, cg.p, cg.ry, cg.pose, F("normal", "colere", "force"), { etat: { touche: ["zz"] } }), ech: 1.12, sq: squelette(cg.p, cg.ry, cg.pose, 1.12) }, VJ({ regard: cz.p })], b, rot: roule(av, 0), e: 1, plus: pc };
  }
  if (s === "DRI-01") { // le sprint : il arrive dernier
    const u = T - t0, Q = [[-2.6, 0, 8.0], [-0.85, 1, 7.3], [1.5, 2, 8.4], [3.4, 3, 7.0]] as const, z0 = -6.4;
    return { A: [...Q.map(([x, i, v]) => { const q = piste([[x, -30], [x * 1.05, -8], [x * 1.25, 4], [x * 1.4, 22]]), z = z0 + v * u + 0.7 * (i % 2) + 1.6, c = court(q, sZ(q, z), v, GE[i], { g: i * 0.7 }); return grand(i, i % 2 ? VERT : BLANC, c.p, c.ry, c.pose, F("grand", "colere", "force")); }), (() => { const q = piste([[0.3, -30], [0.3, 0], [0.3, 20]]), z = z0 - 2.6 + 4.7 * u, c = court(q, sZ(q, z), 4.7, ZA, { haut: { tete: [0.1 * Math.sin(T * 13), -0.12, 0.08 * Math.sin(T * 13)] } }); return acteur("zz", c.p, c.ry, ZA, c.pose, ZZ.ado, F("ferme", "inquiet", "force", [0, 0], ["sueur", "joues"])); })(), VJ({ regard: [0, 1.8, z0 + 4 * u] })], plus: pc };
  }
  if (s === "DRI-02") { // lui, le ballon ; et six joueurs devant
    const P: V3 = [0.15, 0, Z60 - 7], b: V3 = [P[0] - 0.12 + 0.1 * Math.sin(T * 6) * (1 - k01(T, k.dribbler - 0.3, k.dribbler)), RA, P[2] + 0.56], r = k01(T, k.dribbler - 0.1, k.dribbler + 0.14);
    return { A: [acteur("zz", P, 0, ZA, surBallon(P, 0, ZA, respire({ ...debout(T), y: -0.05, torse: 0.1, tete: [0, mel(0.42, -0.02, r), 0], bg: [-0.25, 0.35, -0.5], bd: [-0.25, 0.35, -0.5] }, T, 0, 0.5), "d", b, RA), ZZ.ado, r > 0.5 ? F("plisse", "haut", "sourire", [0, 0], ["sueur"]) : F("bas", "plat", "ferme", [0, 0.6], ["sueur"])), ...defenseurs(d, T), VJ({ regard: P })], b, rot: [0, 0, -b[0] / RA], e: 1, plus: pc };
  }
  const L6 = { A: [coureur6(d, T), ...defenseurs(d, T)], b: balle6(d, T), rot: roule(zJ(d, T) * 1.2, 0), e: 1 };
  if (s === "DRI-03") return { ...L6, A: [...L6.A, VJ({ regard: [0, 1.6, zJ(d, T)], face: T > six(d).t[2] ? F("grand", "haut", "o", [0, 0], ["rides"]) : F("plisse", "haut", "ferme", [0, 0], ["rides"]), ouv: T > six(d).t[2] ? 1 : 0 })], plus: pc };
  if (s === "DRI-04") return { ...L6, A: [...L6.A.slice(1).map((a) => ({ ...a, figurant: true, etat: { ...a.etat, fond: true } })), VJ({ regard: [0.5, 1.7, zJ(d, T) + 1.5], lache: k01(T, k.crayon - 0.06, k.crayon + 0.05), face: F(T > k.crayon + 0.32 && T < k.crayon + 0.4 ? "ferme" : "grand", "haut", T > k.crayon + 0.45 ? "sourire" : "o", [0, 0], ["rides"]), ouv: T > k.crayon + 0.45 ? 0 : 1 })], plus: (L) => carnet(L, T, T - k.crayon) };
  // DRI-05 : vu du ciel, arrêté au bout de sa phrase
  const m = six(d), zf = zJ(d, m.tf + 2), P: V3 = [sur(m.P, sZ(m.P, zf)).x, 0, zf], b: V3 = [P[0] - 0.12, RA, zf + 0.56];
  return { A: [acteur("zz", P, 0, ZA, surBallon(P, 0, ZA, respire({ ...debout(T), y: -0.04, tete: [0.3, -0.2, 0], bg: [-0.3, 0.6, -0.4], bd: [-0.3, 0.6, -0.4] }, T, 0, 0.6), "d", b, RA), ZZ.ado, F("joie", "haut", "sourire", [0, 0], ["joues"])), ...defenseurs(d, T), VJ({ regard: P, face: F("grand", "haut", "sourire", [0, 0], ["rides"]) })], b, rot: [0, 0, 0], e: 1 };
}

// ------------------------------------------------------------------ Le départ
export const SAC: V3 = [0.25, LIT_S + 0.16, -0.62];
function depart(d: Donnees, T: number): Jeu {
  const k = K(d), t0 = deb(d, "SAC-01"), P: V3 = [0.25, 0, -1.86];
  const desc = k01(T, k.coupeSac - 0.55, k.coupeSac + 0.3), lache = k01(T, k.coupeSac + 0.34, k.coupeSac + 0.54), zip = k01(T, k.zip, k.zip + 0.4), C: V3 = m3([P[0] + 0.56, 1.5, P[2] + 0.62], [SAC[0] + 0.36, SAC[1] + 0.02, SAC[2]], desc), M = tr(null, C, [0, 0.35, 0.2 * desc]), haut = SAC[1] + 0.74;
  const mg: V3 = m3([C[0] + 0.26, C[1] + 0.5, C[2]], [SAC[0] + 0.55, haut, SAC[2] - 0.2], lache), md: V3 = m3([C[0] - 0.26, C[1] + 0.42, C[2] + 0.02], [SAC[0] + mel(-0.6, 0.4, zip), haut, SAC[2] - 0.05], lache), rel = k01(T, k.zip + 0.05, k.zip + 0.3);
  return { A: [tient(T, "zz", ZZ.ado, F(cligne(T, 1) ? "ferme" : rel > 0.5 ? "joie" : "normal", "doux", "sourire", [rel > 0.5 ? 0 : 0.35, rel > 0.5 ? 0 : 0.35], ["joues"]), P, -0.12, { ech: ZA, torse: mel(0.06, 0.3, desc) - 0.3 * lache, tete: [mel(0.3, -0.35, rel), mel(mel(0.12, 0.1, desc), -0.1, rel), 0], mg, md }), tient(T, "maman", { ...GENS.maman, poil: "#4A342C" }, F(cligne(T, 6) ? "ferme" : "normal", "doux", "sourire", [-0.1, 0.1], ["joues"]), [2.75, 0, -2.3], -0.5, { ech: 0.96, tete: [-0.35, 0.05, 0.06], mg: [2.78, 1.45, -1.72], md: [2.5, 1.4, -1.78] })], plus: (L) => { sac(L, tr(null, SAC, [0, 0.08, 0], [0.86, 0.72, 0.9]), 1 - zip); if (zip < 0.8) coupe(L, M, "carton", EC * 0.82); } };
}
export const TRAIN_P: V3 = [0.12, 1.1, -0.86], MAIN_V: V3 = [0.62, 3.0, -0.16];
/** Décalage du quai quand le train démarre (le train reste fixe dans le décor : c'est le quai qui part). */
export const glisseQuai = (d: Donnees, T: number): number => { const u = Math.max(0, T - K(d).train); return -0.62 * u * u - 0.05 * u; };
function train(d: Donnees, T: number): Jeu {
  const k = K(d), g = glisseQuai(d, T), sal = (i: number) => 0.35 * Math.sin(T * 7.5 + i), pose0 = { ech: ZA, torse: 0.1, tete: [mel(-0.05, -0.42, k01(T, k.train, k.train + 1.2)), 0.12, 0.05] as [number, number, number], mg: MAIN_V, bd: [-0.1, 0.12, -0.3] as [number, number, number] };
  const f = F(cligne(T, 2) ? "ferme" : "normal", "triste", T > k.cannes + 0.35 ? "sourire" : "ferme", [-0.3, 0.1], [], 1);
  return { A: [tient(T, "zz", ZZ.ado, f, TRAIN_P, 0, pose0), acteur("maman", [-0.72 + g, 0, 1.62], PI - 0.35, 0.96, plante([-0.72 + g, 0, 1.62], PI - 0.35, 0.96, { ...debout(T), bg: [0.05, 0.1, -0.2], bd: [-2.5, 0.4 + sal(0), -0.35], tete: [-0.15, -0.15, 0] }), { ...GENS.maman, poil: "#4A342C" }, F("joie", "triste", "sourire", [0, 0], [], 1), { etat: { glisse: true } }), acteur("papa", [-2.35 + g, 0, 1.5], PI - 0.6, 1.04, plante([-2.35 + g, 0, 1.5], PI - 0.6, 1.04, { ...debout(T), bd: [-2.6, 0.35 + sal(2), -0.3] }), GENS.papa, F("normal", "triste", "sourire", [0, 0], ["moustache"]), { etat: { glisse: true } })] };
}

// ------------------------------------------------------------------
function calcul(d: Donnees, T: number): Jeu {
  const s = H.seg(d, T), f = s.slice(0, 3);
  if (f === "LUN") return ouverture(d, T);
  if (s === "BEB-01" || f === "RUE") return rue(d, T);
  if (f === "BEB") return berceau(d, T);
  if (f === "GES") return geste(d, T);
  if (f === "CDC") return trophee(d, T);
  if (f === "STA" || f === "DRI") return stage(d, T);
  return s === "SAC-01" ? depart(d, T) : train(d, T);
}
let dernier: { d: Donnees; T: number; j: Jeu } | null = null;
export function jeu(d: Donnees, T: number): Jeu { if (dernier && dernier.d === d && dernier.T === T) return dernier.j; const j = calcul(d, T); dernier = { d, T, j }; return j; }
export const qui = (j: Jeu, id: string): ActeurM => j.A.find((a) => a.id === id) ?? j.A[0];
export { BARRE, VITRE, balcon, dit, fin, point, rebonds, PRISES };
