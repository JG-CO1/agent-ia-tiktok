/** « Garantie » — qui est là et ce qu'ils font, plan par plan. PUR. */
import * as THREE from "three";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, mainDe, plante, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { F, acteur as acteurNu, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, sp, tube, type ListeO } from "../atelier/dessin";
import { C7, E, ECH, FILE, FILE9, FOND, H, HC, K10, K9, LIT_H, M1, M10, M3, M6, M9, MERE8, P6, PARF8, PARF8B, PT0, PT1, SOCLE, T1, T7, T9, TAPIS, V1, V10, V3P, YB, PAS, dit, lieuDe, t, type Donnees, type Plan } from "./histoire";
import { ADO1, ADO2, ADO3, CLIENTE, CLIENTS, MERE, MERE_MATIN, MERE_NUIT, PARFAIT, THEO, VENDEUSE } from "./styles";
import { bande, coupon, doigts, fer, gant, hurle, indexPointe, lambeau, loupe, marque, noeud, panier, paquet, plate, poignet, rayon, scanner, semelle, sourire, tampon, telephone, type SqP } from "./objets";

export type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
/** `mains` : quelles mains reçoivent leurs quatre doigts (aucune sous un gant) ; `ouv4` : doigts tendus */
type OA = Partial<ActeurM> & { mains?: "gd" | "g" | "d" | ""; ouv4?: boolean };
function acteur(id: string, p: V3, ry: number, ech: number, pose: Pose, st: Style, face: Face, o: OA & { rx?: number } = {}): ActeurM {
  const { mains = o.figurant ? "" : "gd", ouv4 = false, ...r } = o;
  return acteurNu(id, p, ry, ech, pose, st, face, { ...r, plus: (L, sq, T) => { if (mains.includes("g")) doigts(L, (sq as SqP).coudeG, st.peau, ouv4); if (mains.includes("d")) doigts(L, (sq as SqP).coudeD, st.peau, ouv4); r.plus?.(L, sq, T); } });
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const cligne = (T: number, g: number) => { const c = T / (2.7 + alea(g)) + alea(g * 3); return (c - Math.floor(c)) * 2.7 < 0.12; };
const vis = (T: number, g: number, f: Face, fixe = false): Face => (!fixe && cligne(T, g) && f.yeux !== "joie" && f.yeux !== "ferme" ? { ...f, yeux: "ferme" } : f);
const teteDe = (p: V3, ech: number): V3 => [p[0], p[1] + 2.35 * ech, p[2]];
/** repère en `p` dont +z vise `q` */
export function vise(p: V3, q: V3): M4 { const z = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = new THREE.Vector3().crossVectors(z, x); return new THREE.Matrix4().makeBasis(x, y, z).setPosition(...p); }
const main = (sq: SqP, c: "g" | "d"): V3 => pt(mainDe(sq, c), [0, 0, 0]);
/** debout, pieds plantés, respiration ; `haut` remplace le haut du corps */
const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, g = 0, fort = 0): Pose => plante(p, ry, ech, { ...respire({ ...debout(T, g) }, T, g, fort), ...haut, y: -0.015 + (haut.y ?? 0) });

// ------------------------------------------------------------------ Théo
type TO = { etat?: ActeurM["etat"]; posture?: ActeurM["posture"]; plus?: ActeurM["plus"]; fixe?: boolean; encre?: boolean; nb?: number; sansPoignet?: boolean; mains?: OA["mains"] };
function theo(c: Ctx, p: V3, ry: number, pose: Pose, f: Face, ouv = 0, o: TO = {}): ActeurM {
  const { T } = c, encre = o.encre ?? false;
  return acteur("theo", p, ry, ECH.theo, pose, THEO, vis(T, 1.3, { ...f, traits: ["taches", ...(f.traits ?? [])] }, o.fixe), {
    ouv, etat: o.etat, posture: o.posture, mains: o.mains ?? "gd",
    plus: (L, sq, t0) => { noeud(L, tr(sq.tete, [0, 1.02, 0.04]), 1.02, undefined, 0.05 * Math.sin(T * 5.3) + 0.12 * (o.nb ?? 0)); if (!o.sansPoignet) poignet(L, sq, ry, T); if (encre) marque(L, sq); o.plus?.(L, sq, t0); },
  });
}
/** assis sur le comptoir, jambes qui se balancent */
const surComptoir = (T: number, bras: { bg?: Mb; bd?: Mb }, haut: Partial<Pose> = {}, bal = 1): Pose => { const q = assisSur(T, HC, ECH.theo, 0, bras); return { ...q, jg: [q.jg[0], 0.05, 1.3 + 0.2 * bal * Math.sin(T * 5.5)], jd: [q.jd[0], 0.05, 1.3 - 0.2 * bal * Math.sin(T * 5.5)], ...haut }; };
const ASSIS: TO = { posture: "assis", etat: { saisit: ["comptoir"] } };
const surC = (c: Ctx, bras: { bg?: Mb; bd?: Mb }, haut: Partial<Pose>, f: Face, ouv = 0, o: TO = {}, bal = 1) => theo(c, T1, 0, surComptoir(c.T, bras, haut, bal), f, ouv, { ...ASSIS, ...o });
/** assis au fond du caddie, genoux relevés, mains sur les bords ; `M` = repère du caddie */
function enCaddie(c: Ctx, K: V3, ry: number, haut: Partial<Pose>, f: Face, ouv: number, o: TO = {}): ActeurM {
  const M = tr(null, K, [0, ry, 0]), p = pt(M, [0, 0, -0.12]), e = ECH.theo;
  let q: Pose = { y: FOND / e + 0.21 - 0.95, torse: -0.04, tete: [0, 0.02, 0], jg: [-2.0, 0.16, 1.75], jd: [-2.0, 0.16, 1.75], pg: 0, pd: 0, bg: [-0.8, 0.3, -1.2], bd: [-0.8, 0.3, -1.2], ...haut };
  if (!haut.bg) q = saisir(p, ry, e, q, { g: pt(M, [0.74, 1.42, 0.2]) }); if (!haut.bd) q = saisir(p, ry, e, q, { d: pt(M, [-0.74, 1.42, 0.2]) });
  return theo(c, p, ry, q, f, ouv, { encre: true, ...o, posture: "assis", etat: { saisit: ["caddie"], ...(o.etat ?? {}) } });
}

// ------------------------------------------------------------------ Les autres
const badge = (L: ListeO, sq: SqP) => { bx(L, [-0.24, 0.68, 0.285], [0.26, 0.16, 0.03], "#FFFFFF", "lisse", undefined, sq.torse, undefined, false); bx(L, [-0.24, 0.7, 0.302], [0.18, 0.035, 0.01], "#7A3FD0", "mat", undefined, sq.torse, undefined, false); bx(L, [-0.24, 0.65, 0.302], [0.12, 0.025, 0.01], "#8A8E9A", "mat", undefined, sq.torse, undefined, false); };
function vendeuse(c: Ctx, p: V3, ry: number, pose: Pose, f: Face, ouv = 0, o: OA = {}): ActeurM { return acteur("vendeuse", p, ry, ECH.vendeuse, pose, VENDEUSE, vis(c.T, 4.1, { ...f, traits: ["cernes", "cils", ...(f.traits ?? [])] }), { ouv, ...o, plus: (L, sq, T) => { badge(L, sq); o.plus?.(L, sq, T); } }); }
function mere(c: Ctx, p: V3, ry: number, pose: Pose, f: Face, ouv = 0, o: OA & { st?: Style } = {}): ActeurM { const { st, ...r } = o; return acteur("mere", p, ry, ECH.mere, pose, st ?? MERE, vis(c.T, 2.7, { ...f, traits: ["cils", "joues", ...(f.traits ?? [])] }), { ouv, ...r }); }
/** il ne cligne JAMAIS des yeux ; le sourire ne bouge pas quand il parle */
function parfait(p: V3, ry: number, pose: Pose, ouv = 0, o: OA & { rx?: number; ryy?: number } = {}): ActeurM {
  const { rx, ryy, ...r } = o;
  return acteur("parfait", p, ry, ECH.parfait, pose, PARFAIT, F("grand", "haut", "sourire"), { ...r, ouv: 0, plus: (L, sq, T) => { sourire(L, sq, ouv, rx ?? 0, ryy ?? 0); r.plus?.(L, sq, T); } });
}
const raide = (T: number, p: V3, ry: number, haut: Partial<Pose> = {}): Pose => plante(p, ry, ECH.parfait, { ...debout(0, 0), bg: [0.02, 0.05, -0.04], bd: [0.02, 0.05, -0.04], tete: [0, -0.03, 0], ...haut, y: -0.012 });
/** le matin, à la caisse : la même file, sans le panier perdu la veille */
const FILE10 = FILE.map((x) => ({ ...x }));
/** les moments où tout le magasin sursaute */
const CHOCS = (c: Ctx): number[] => { const { d, e } = c; return [t(d, 1, 9), e.debout, e.croque, e.tampon + 0.02, e.ha + 0.1, e.c("s6p3") + 0.12, e.tourne, e.freine, e.bip]; };
export const RETARD = (r: number): number => 0.06 + 0.075 * r;
/** réaction d'un figurant : `k` 0..1 (monte vite, tient, retombe), `s` = rebond amorti ; chacun part avec son retard */
function reac(c: Ctx, r: number, tenue = 1.05): { k: number; s: number } {
  let k = 0, s = 0; for (const ev of CHOCS(c)) { const a = ev + RETARD(r); if (c.T < a || c.T > a + 3) continue; k = Math.max(k, fen(c.T, a, a + 0.17, a + tenue, a + tenue + 0.6)); s += sursaut(c.T, a + 0.12, 15, 0.22); } return { k, s };
}
/** l'instant où le panier s'envole */
export const envol = (d: Donnees): number => E(d).debout + RETARD(2);
/** hauteur d'un objet lancé : monte, retombe, rebondit deux fois, s'arrête */
const vol = (u: number, y0: number, v: number, sol: number): number => { if (u < 0) return y0; const g = 10.5, t1 = (v + Math.sqrt(v * v + 2 * g * (y0 - sol))) / g; if (u < t1) return y0 + v * u - (g * u * u) / 2; let w = u - t1, h = 0.3; for (let i = 0; i < 3; i++, h *= 0.25) { const D = 2 * Math.sqrt((2 * h) / g); if (w < D) return sol + (g * w * (D - w)) / 2; w -= D; } return sol; };
/** le magasin derrière le héros : chacun s'occupe (téléphone, cadeau à rendre, panier), et tous réagissent au moment fort, l'un après l'autre */
function file(c: Ctx, places = FILE, vers: V3 = [0, 2.4, 0.3]): ActeurM[] {
  const { d, T } = c, soir = places === FILE, te = envol(d);
  return places.map(({ p, i, r }) => {
    const { s, ech, c: co, r: ru } = CLIENTS[i], g = i * 1.7, { k, s: reb } = reac(c, r), y = 1.35 * ech + 0.03 * Math.sin(T * 2 + g), z = 0.72 * ech;
    const cote = Math.max(-0.95, Math.min(0.95, Math.atan2(vers[0] - p[0], vers[2] - p[2]))), film = i === 0 || i === 6, pan = i === 3 || i === 5, perdu = i === 3 && soir && T > te;
    // au repos : le nez dans le téléphone, sur la liste, ou un bavardage de travers ; au choc : tout le monde vise le héros
    const oc = film ? [0.14 * Math.sin(T * 0.9 + g), 0.36, 0.06] : [(i % 2 ? 0.55 : -0.5) + 0.22 * Math.sin(T * 0.8 + g), 0.12 + 0.08 * Math.sin(T * 1.3 + g), 0.1 * Math.sin(T * 1.1 + g)];
    const tete: V3 = [mel(oc[0], cote, k) + 0.1 * reb, mel(oc[1], -0.1, k) - 0.08 * reb, mel(oc[2], i % 2 ? 0.12 : -0.1, k)];
    const recul = i === 2 || i === 4 ? 1 : 0.3, q0 = tient(T, p, 0, ech, { roulis: (i % 2 ? 1 : -1) * (0.05 + 0.03 * Math.sin(T * 1.3 + g)) + (i % 2 ? -0.07 : 0.07) * k, torse: -0.2 * recul * k + 0.04 * reb, tete }, g);
    let q: Pose;
    if (film) { // ils filment : le téléphone passe du ventre au bout des bras
      const h = mel(1.5, 2.62, k) * ech + 0.02 * Math.sin(T * 3 + g), f = mel(0.52, 0.72, k) * ech; q = saisir(p, 0, ech, q0, { d: [p[0] - 0.1, h, p[2] + f], g: [p[0] + mel(0.3, 0.16, k), h - 0.05, p[2] + f - 0.04] });
    } else if (pan) { // un panier au bout du bras ; au choc, les bras partent en l'air
      q = saisir(p, 0, ech, q0, { d: [p[0] - 0.62 * ech, 1.16 * ech + 0.04 * Math.sin(T * 1.9 + g), p[2] + 0.34 * ech] }); const w = 0.14 * Math.sin(T * 13 + g), kb = perdu ? Math.max(k, 0.0) : k;
      q = { ...q, bd: mixM(perdu ? [-0.35, 0.1, -0.5] : q.bd, i === 3 ? [-2.75 + w, 0.45, -0.3] : [-2.2, 0.32, -2.1], i === 3 ? kb : 0.0), bg: mixM([-0.3 + 0.08 * Math.sin(T * 1.7 + g), 0.08, -0.7], i === 3 ? [-2.75 - w, 0.45, -0.3] : [-2.3, 0.3, -2.15], kb) };
    } else { // un cadeau à rendre, tenu à deux mains : brandi, ou serré contre soi
      const haut = i === 1 || i === 7 ? 2.95 : 1.85; q = saisir(p, 0, ech, q0, { g: [p[0] + 0.36, mel(y, haut * ech, k) + 0.05 * reb, p[2] + mel(z, 0.42 * ech, k) - 0.1], d: [p[0] - 0.36, mel(y, haut * ech, k) + 0.05 * reb, p[2] + mel(z, 0.42 * ech, k) - 0.1] });
    }
    const f = k > 0.35 ? F("grand", "haut", "o") : F(film ? "bas" : i % 2 ? "normal" : "plisse", "plat", i % 3 ? "pince" : "ferme", [0.3 * Math.sin(T * 0.8 + g), 0]);
    return acteur(`client${i}`, p, 0, ech, q, s, vis(T, 7 + i, { ...f, traits: i === 5 || i === 3 || i === 6 ? ["cils"] : i === 0 ? ["moustache"] : [] }), { figurant: true, ouv: k > 0.35 ? 0.6 + 0.4 * k : 0, mains: film || pan ? "gd" : "", plus: (L, sq) => {
      const G2 = main(sq as SqP, "g"), D2 = main(sq as SqP, "d");
      if (film) telephone(L, tr(null, [D2[0] + 0.1, D2[1] + 0.12, D2[2] + 0.06], [mel(0.6, 0, k), 0, 0], 0.85));
      else if (pan) { if (!perdu) panier(L, tr(null, [D2[0], D2[1] - 0.04, D2[2]], [0.06 * Math.sin(T * 1.9 + g), 0.3, 0])); }
      else paquet(L, tr(null, [(G2[0] + D2[0]) / 2, (G2[1] + D2[1]) / 2 + mel(0.08, 0.2, k), (G2[2] + D2[2]) / 2 + 0.1], [0, 0.2 * Math.sin(g), 0.1 * reb]), [0.62, 0.5 + 0.12 * (i % 3), 0.5], co, ru);
    } });
  });
}
/** le panier perdu : il décolle, tourne, retombe derrière la file et y reste ; les articles s'éparpillent */
export function panierPerdu(L: ListeO, d: Donnees, T: number): void {
  const u = T - envol(d); if (u < 0) return; const P = FILE.find((x) => x.i === 3)!.p, a = 1 - Math.exp(-u * 2.2), x0 = P[0] - 0.6, z0 = P[2] + 0.34, rot = 1 - Math.exp(-u * 2.6);
  panier(L, tr(null, [x0 + 0.35 * a, vol(u, 1.14, 7.3, 0.32), z0 + 0.1 * a], [0, 0.3 + 2.2 * rot, (PI * 3.5) * rot]), false);
  [["#2E8AE8", 6.6, -0.15], ["#FFD21E", 8.0, 0.75], ["#2EB85A", 6.0, 0.55], ["#FF5AA0", 7.5, 0.1]].forEach(([co, v, dx], i) => bx(L, [x0 + (dx as number) * a, vol(u - 0.015 * i, 1.1, v as number, 0.11), z0 + (0.1 + 0.2 * alea(i * 7)) * a], [0.22, 0.22, 0.26], co as string, "papier", [PI * (i % 2 ? 4 : 2) * rot, alea(i) * 3 * rot, PI * 2 * rot], null, undefined, false));
}
/** le ticket de caisse sans fin : de la main au comptoir, puis jusqu'au sol, côté caméra */
export const ticketPts = (h: V3, x = 0.74): V3[] => [[h[0], h[1] + 0.12, h[2] + 0.1], [mel(h[0], x, 0.7), mel(h[1], 1.33, 0.72), mel(h[2], -0.2, 0.7) + 0.05], [x + 0.02, 1.335, 0.05], [x + 0.03, 1.335, 0.5], [x + 0.05, 0.75, 0.56], [x + 0.06, 0.1, 0.62], [x + 0.08, 0.03, 1.1], [x + 0.12, 0.03, 1.95]];
const bip = (T: number, b: number, l = 0.2) => fen(T, b, b + 0.03, b + l, b + l + 0.1);
const front = (th: ActeurM): M4 => tr(th.sq.tete, [0, 0.64, 0.43]);
/** la vendeuse pointe le scanner vers `cible` depuis la main posée en `h` */
function scanne(c: Ctx, p: V3, ry: number, cote: "g" | "d", h: V3, cible: M4, on: number, l: number, haut: Partial<Pose>, f: Face, ouv = 0, o: OA = {}): ActeurM {
  const q = saisir(p, ry, ECH.vendeuse, tient(c.T, p, ry, ECH.vendeuse, haut, 3), { [cote]: h });
  return vendeuse(c, p, ry, q, f, ouv, { ...o, plus: (L, sq, T) => { const a = main(sq as SqP, cote), b = pt(cible, [0, 0, 0]), n = scanner(L, vise(a, b), on); rayon(L, n, cible, l, on); o.plus?.(L, sq, T); } });
}
/** bulle de chewing-gum */
const bulle = (L: ListeO, sq: SqP, k: number) => { if (k > 0.03) sp(L, [0, 0.17, 0.42 + 0.2 * k], [0.42 * k, 0.42 * k, 0.4 * k], "#FF8AC0", "lisse", undefined, sq.tete); };

// ------------------------------------------------------------------ Scènes 1 et 2 : l'article à rendre
function s1(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, b2 = p === "s1p2", par = dit(d, T, 0, 0, 9), w = Math.sin(T * 6.5);
  const th = surC(c, b2 ? { bg: [-0.55, 0.32, -1.5 + 0.12 * w], bd: [-0.55, 0.32, -1.5 - 0.12 * w] } : { bg: [-0.62, 0.52, -1.15 + 0.1 * w], bd: [0.25, 0.2, -0.1] }, { torse: 0.03 + (b2 ? 0.05 : 0), tete: [0.05 * Math.sin(T * 1.9), 0.02 - 0.03 * bip(T, e.bip3), 0.07 * Math.sin(T * 3.3) + (b2 ? 0.08 : 0)] }, F(b2 ? "grand" : "grand", b2 ? "triste" : "haut", b2 ? "triste" : "o"), par, { fixe: true, nb: Math.sin(T * 7) * 0.5 });
  const on = Math.max(bip(T, e.bip1, 0.3), bip(T, e.bip2, 0.24), bip(T, e.bip3, 0.3));
  const A = [th, scanne(c, V1, 0.62, "g", b2 ? [-0.86, 2.52, 1.12] : [-0.52, 2.36, 0.98], front(th), on, 0.62, { bd: G.hanche(), tete: [-0.12, 0.02 + 0.03 * w, 0.1] }, F("plisse", "plat", "ferme", [0.3, 0.1]), 0, { plus: (L, sq) => bulle(L, sq as SqP, b2 ? 0 : k01(T, 0.35, 1.5)) })];
  const hm: V3 = [0.78, 2.02 + 0.06 * Math.sin(T * 7), -0.42], q = saisir(M1, -0.2, ECH.mere, tient(T, M1, -0.2, ECH.mere, { bg: G.hanche(), tete: [-0.12, 0.02, -0.08 + 0.04 * w] }, 1), { d: hm });
  A.push(mere(c, M1, -0.2, q, F("joie", "haut", "sourire"), 0, { plus: (L, sq) => bande(L, ticketPts(main(sq as SqP, "d")), 0.42) }));
  return [...A, ...file(c)];
}
function s2(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pv = dit(d, T, 1, 0, 5), pm = dit(d, T, 1, 6, 7), pt0 = dit(d, T, 1, 8, 10);
  // Théo : il suit l'échange, puis « UN REMBOURSEMENT ?! »
  const k = p === "s2p3" ? k01(T, e.penche, e.penche + 0.25) : 0, cri = p === "s2p3" ? k01(T, t(d, 1, 9) - 0.05, t(d, 1, 9) + 0.12) : 0, tr_ = cri * 0.02 * Math.sin(T * 60);
  const reg: V3 = p === "s2p1" ? [-0.75, 0, 0] : p === "s2p2" ? [mel(0.95, 0.25, k01(T, e.plaque + 0.15, e.plaque + 0.4)), -0.05, 0] : [0.05 * Math.sin(T * 3), -0.02 - 0.05 * cri, 0.06];
  A.push(surC(c, { bg: mixM([-0.85, 0.05, -0.75], [-0.75, 0.62, -1.35 + 4 * tr_], k), bd: mixM([-0.85, 0.05, -0.75], [-0.75, 0.62, -1.35 - 4 * tr_], k) }, { torse: 0.04 + 0.2 * k, tete: reg }, p === "s2p3" ? F("grand", cri > 0.3 ? "colere" : "haut", "o") : F("grand", "haut", p === "s2p2" ? "o" : "pince", p === "s2p1" ? [-0.4, 0] : [0.4, 0]), pt0, { fixe: p !== "s2p1", nb: cri * Math.sin(T * 24) * 0.6 }));
  // la vendeuse
  const br = 0.05 * Math.sin(T * 5);
  A.push(vendeuse(c, V1, 0.5, tient(T, V1, 0.5, ECH.vendeuse, { bd: [-0.7 + br, 0.12, -1.75], bg: [-0.12, 0.06, -0.3], tete: [-0.02, 0.03, p === "s2p1" ? 0.12 * Math.sin(T * 1.6) : 0.1] }, 3), F("plisse", "plat", "ferme", [p === "s2p1" ? 0.1 : 0.4, 0]), pv, { plus: (L, sq) => { scanner(L, vise(main(sq as SqP, "d"), [V1[0] + 0.1, 5, V1[2] + 1.2]), 0); } }));
  // la mère abat le ticket sur le comptoir
  const a = p === "s2p2" ? k01(T, e.c("s2p2") + 0.02, e.plaque - 0.1) : p === "s2p3" ? 1 : 0, z = p === "s2p2" ? k01(T, e.plaque - 0.09, e.plaque) : p === "s2p3" ? 1 : 0;
  const hm = m3(m3([0.78, 2.0, -0.42], [0.82, 2.72, -0.6], a), [0.74, 1.46, -0.32], z), sec = 0.05 * sursaut(T, e.plaque, 26, 0.12) * (p === "s2p2" ? 1 : 0);
  const q = saisir(M1, -0.12, ECH.mere, tient(T, M1, -0.12, ECH.mere, { torse: 0.02 + 0.12 * z + sec, bg: G.hanche(), tete: [p === "s2p2" ? -0.05 : -0.25, 0.02, -0.06] }, 1), { d: hm });
  A.push(mere(c, M1, -0.12, q, F(z > 0.5 ? "normal" : "grand", z > 0.5 ? "colere" : "haut", "sourire", [p === "s2p2" ? 0 : -0.4, 0]), pm, { etat: { saisit: ["comptoir"] }, plus: (L, sq) => bande(L, ticketPts(main(sq as SqP, "d")), 0.42) }));
  return [...A, ...file(c)];
}
// ------------------------------------------------------------------ Scène 3 : la liste des défauts
const clip = (L: ListeO, M: M4) => { bx(L, [0, 0, 0], [0.62, 0.8, 0.04], "#A86A34", "bois", undefined, M, undefined, false); bx(L, [0, -0.03, 0.026], [0.54, 0.68, 0.01], "#FFFFFF", "papier", undefined, M, undefined, false); bx(L, [0, 0.38, 0.03], [0.26, 0.09, 0.05], "#C8CED8", "metal", undefined, M, undefined, false); for (let i = 0; i < 4; i++) bx(L, [-0.02, 0.18 - i * 0.14, 0.034], [0.4, 0.025, 0.004], "#7A8090", "mat", undefined, M, undefined, false); };
/** sac à dos retourné, tenu par les bretelles */
const sacDos = (L: ListeO, M: M4) => { bx(L, [0, 0, 0], [0.76, 0.86, 0.4], "#2E6AE0", "tissu", undefined, M, undefined, false); bx(L, [0, 0.12, 0.22], [0.54, 0.4, 0.12], "#1E4AA8", "tissu", undefined, M, undefined, false); bx(L, [0, -0.42, 0], [0.8, 0.07, 0.44], "#FFD23A", "metal", undefined, M, undefined, false); for (const s of [-1, 1]) tube(L, pt(M, [s * 0.24, 0.42, -0.16]), pt(M, [s * 0.34, 0.1, -0.24]), 0.08, "#1E4AA8", "tissu"); };
export const chaussette = (L: ListeO, M: M4, e = 1, c = "#F4F0E0") => { bx(L, [0, -0.2 * e, 0], [0.18 * e, 0.42 * e, 0.16 * e], c, "laine", undefined, M, undefined, false); bx(L, [0, -0.42 * e, 0.09 * e], [0.18 * e, 0.16 * e, 0.36 * e], c, "laine", undefined, M, undefined, false); bx(L, [0, -0.43 * e, 0.24 * e], [0.186 * e, 0.166 * e, 0.09 * e], "#B8A860", "laine", undefined, M, undefined, false); bx(L, [0, -0.05 * e, 0], [0.19 * e, 0.05 * e, 0.17 * e], "#E83A4A", "laine", undefined, M, undefined, false); bx(L, [0.03 * e, -0.42 * e, 0.272 * e], [0.06 * e, 0.06 * e, 0.01], "#F0BE96", "peau", undefined, M, undefined, false); };
const MOI = "theo";
function s3(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pv = dit(d, T, 2, 0, 5), pm = dit(d, T, 2, 6, 16), pt0 = dit(d, T, 2, 17, 25);
  if (p === "s3p4") {
    // debout sur le comptoir : « C'est FAUX ! »
    const P: V3 = [0, HC, 0.08], f = k01(T, e.fier - 0.05, e.fier + 0.25), u = fen(T, e.debout - 0.02, e.debout + 0.16, e.fier - 0.1, e.fier + 0.2), h = Math.sin(T * 9);
    const po = tient(T, P, 0, ECH.theo, { torse: -0.04 - 0.05 * u, tete: [0.04 * h * u, -0.06 - 0.06 * f, 0.1 * f * Math.sin(T * 2.2)], bd: mixM([-2.75 + 0.16 * h * u, 0.14, -0.12], G.hanche(), f), bg: mixM(G.hanche(), [-1.05 + 0.1 * Math.sin(T * 6), 0.12, -1.95], f) }, 0);
    A.push(theo(c, P, 0, po, f > 0.5 ? F(T > t(d, 2, 23) ? "joie" : "plisse", "haut", "sourire") : F("grand", "colere", "o"), pt0, { fixe: true, etat: { saisit: ["comptoir"] }, nb: 0.6 * h * u }));
    A.push(vendeuse(c, V1, 0.75, tient(T, V1, 0.75, ECH.vendeuse, { bg: G.croise(), bd: G.croise(), tete: [0.35, -0.42, 0.06] }, 3), F("plisse", f > 0.5 ? "haut" : "plat", "ferme", [0.3, -0.6])));
    const MQ: V3 = [1.4, 0, -1.25]; A.push(mere(c, MQ, -0.35, tient(T, MQ, -0.35, ECH.mere, { bg: G.hanche(), bd: [-0.12, 0.05, -0.3], tete: [-0.4, -0.26, -0.06] }, 1), F("plisse", "colere", "pince", [-0.3, -0.6])));
    return [...A, ...file(c)];
  }
  // Théo
  let th: ActeurM;
  if (p === "s3p1") th = surC(c, { bg: G.croise(), bd: G.croise() }, { tete: [-0.35 + 0.1 * Math.sin(T * 2), -0.02, 0.08] }, F("plisse", "colere", "pince", [-0.6, 0]));
  else if (p === "s3p2") { const k = k01(T, e.vide + 0.1, e.vide + 0.35), r = k01(T, e.chaussette + 0.1, e.chaussette + 0.35); th = surC(c, { bg: [0.3, 0.14, -0.1], bd: [-0.8, 0.05, -0.8] }, { roulis: 0.1 * r, tete: [mel(0.62 * k, -0.3, r), mel(0.18 * k, -0.22, r), 0] }, F(r > 0.5 ? "haut" : "grand", r > 0.5 ? "haut" : "inquiet", r > 0.5 ? "pince" : "o", r > 0.5 ? [-0.6, -0.4] : [0.6, 0.4])); }
  else { // éteint : on appuie sur le nez, il s'allume au troisième clic
    const on = k01(T, e.clic3, e.clic3 + 0.08), h = Math.max(sursaut(T, e.clic1, 18, 0.12), sursaut(T, e.clic2, 18, 0.12), 0) * (1 - on);
    th = surC(c, { bg: [-0.35, 0.06, -0.3], bd: [-0.35, 0.06, -0.3] }, { torse: 0.12 * (1 - on) + 0.02, tete: [0.02, mel(0.2, -0.04, on) - 0.1 * h, mel(0.2, 0, on)] }, on > 0.5 ? F("grand", "haut", "o") : F("ferme", "doux", "ferme"), on > 0.5 ? 0 : Math.sin(T * 3.2) > 0.2 ? 1 : 0, { fixe: true, mains: "g", nb: 0.9 * (1 - on) }, 0.15);
  }
  A.push(th);
  // la vendeuse
  if (p === "s3p3") {
    const n = pt(th.sq.tete, [-0.06, 0.31, 0.5]), a = Math.max(fen(T, e.clic1 - 0.16, e.clic1, e.clic1 + 0.08, e.clic1 + 0.2), fen(T, e.clic2 - 0.13, e.clic2, e.clic2 + 0.08, e.clic2 + 0.2), fen(T, e.clic3 - 0.16, e.clic3, e.clic3 + 0.14, e.clic3 + 0.5));
    const q = saisir(V3P, 0.72, ECH.vendeuse, tient(T, V3P, 0.72, ECH.vendeuse, { torse: 0.06, bd: G.hanche(), tete: [0.15, 0.06, 0.12] }, 3), { g: m3([n[0] - 0.8, n[1] - 0.22, n[2] + 0.28], [n[0] - 0.43, n[1] - 0.12, n[2] + 0.15], a) });
    A.push(vendeuse(c, V3P, 0.72, q, F("plisse", a > 0.6 ? "haut" : "plat", "pince", [0.5, 0.1]), 0, { mains: "d", etat: { touche: [MOI], saisit: ["marchepied"] }, plus: (L, sq) => { const h = main(sq as SqP, "g"); indexPointe(L, vise(h, [n[0], h[1], n[2] - 0.06]), VENDEUSE.peau); } }));
  } else {
    const ec = 0.04 * Math.sin(T * 19) * (p === "s3p1" && !pv ? 1 : 0.4), q = saisir(V1, 0.42, ECH.vendeuse, tient(T, V1, 0.42, ECH.vendeuse, { torse: 0.04, tete: [p === "s3p1" ? 0.02 : 0.5, pv ? 0.0 : 0.2, 0.08] }, 3), { g: [V1[0] + 0.42, 1.55, V1[2] + 0.62], d: [V1[0] + 0.1 + ec, 1.72, V1[2] + 0.78] });
    A.push(vendeuse(c, V1, 0.42, q, F("plisse", "plat", "ferme", [p === "s3p1" ? 0.1 : 0.5, pv ? 0 : 0.5]), pv, { plus: (L, sq) => { const h = main(sq as SqP, "g"), m = main(sq as SqP, "d"); clip(L, tr(null, [h[0] - 0.24, h[1] + 0.12, h[2] + 0.08], [-0.95, 0.42, 0], 0.9, "YXZ")); tube(L, [m[0], m[1] + 0.2, m[2] - 0.02], [m[0] + 0.05, m[1] - 0.14, m[2] + 0.02], 0.045, "#FFD23A", "lisse"); } }));
  }
  // la mère vide le sac, pince la chaussette
  const s = p === "s3p2" ? k01(T, e.chaussette - 0.12, e.chaussette + 0.08) : 0, sec = fen(T, e.vide - 0.05, e.vide, e.chaussette - 0.3, e.chaussette - 0.15), PM: V3 = p === "s3p3" ? M3 : p === "s3p2" ? [1.36, 0, -1.0] : M1;
  let q: Pose;
  if (p === "s3p2") {
    const y = 1.86 + 0.08 * sec * Math.sin(T * 34), hg: V3 = m3([1.2, y, -0.36], [1.86, 1.7, -0.5], s), hd: V3 = m3([0.68, y, -0.36], [0.92, 2.36, -0.42], s);
    q = saisir(PM, -0.1, ECH.mere, tient(T, PM, -0.1, ECH.mere, { torse: 0.02, tete: [0.1 * s, 0.02, -0.18 * s] }, 1), { g: hg, d: hd });
    A.push(mere(c, PM, -0.1, q, F(s > 0.5 ? "plisse" : "grand", s > 0.5 ? "colere" : "haut", s > 0.5 ? "triste" : "ferme", [s > 0.5 ? -0.5 : 0, 0]), pm, { plus: (L, sq) => { const a = main(sq as SqP, "d"), b = main(sq as SqP, "g"); if (s < 0.5) sacDos(L, tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.1, a[2] + 0.12], [0.12, 0, 0.1 * sec * Math.sin(T * 29)])); else { sacDos(L, tr(null, [b[0] + 0.1, b[1] - 0.5, b[2] + 0.05], [0, 0, PI])); chaussette(L, tr(null, [a[0], a[1] - 0.04, a[2] + 0.16], [0, -0.7, 0.16 * Math.sin(T * 6)]), 1.5); } } }));
  } else {
    const g = p === "s3p3" ? 0.5 + 0.5 * Math.sin(T * 7) : 0;
    A.push(mere(c, PM, -0.2, tient(T, PM, -0.2, ECH.mere, { bd: [-0.75 - 0.35 * g, 0.25, -1.55], bg: G.hanche(), torse: 0.05, tete: [-0.12, 0.03, -0.1 + 0.06 * g] }, 1), F("normal", "colere", "ferme", [-0.1, 0]), pm));
  }
  return [...A, ...file(c)];
}
// ------------------------------------------------------------------ Scène 4 : « Il mord »
function s4(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pv = dit(d, T, 3, 0, 6), pm = dit(d, T, 3, 7, 8), b = p === "s4p2", g = b ? 1 : k01(T, e.grogne, e.grogne + 0.25), cr = b ? k01(T, e.croque - 0.05, e.croque) : 0, rec = b ? k01(T, e.croque + 0.24, e.croque + 0.5) : 0;
  const h1: V3 = [-0.17, 1.98, 0.98], h2: V3 = [0.17, 1.98, 0.98], tb = 0.012 * Math.sin(T * 50) * g;
  const po = saisir(T1, 0, ECH.theo, surComptoir(T, {}, { torse: 0.08 + 0.06 * cr * (1 - rec) + tb, tete: [mel(b ? -0.1 : 0, b ? 0.02 : -0.22, g) + 0.16 * cr * (1 - rec) * Math.sin(T * 38), mel(0.34, 0.06, g) - 0.12 * rec, tb * 2 + 0.05 * g] }, 0.4 * (1 - g)), { g: h2, d: h1 });
  const th = theo(c, T1, 0, po, g > 0.5 ? F(rec > 0.6 ? "plisse" : "plisse", "colere", "force", [b ? -0.1 : -0.5, 0]) : F("bas", "plat", "ferme"), 0, { ...ASSIS, fixe: true, nb: g * Math.sin(T * 31) * 0.4, plus: (L, sq) => { telephone(L, tr(null, [0, 2.06, 1.06], [0.5, 0, 0])); if (cr > 0.5) lambeau(L, sq as SqP, T); } });
  A.push(th);
  // la main gantée approche… et recule, rongée
  const bo = pt(th.sq.tete, [-0.02, 0.14, 0.52]), av = b ? 0.86 : 0.78 * k01(T, e.c("s4p1") + 0.5, e.grogne + 0.1), cible: V3 = b ? m3(m3([bo[0] - 0.5, bo[1] - 0.14, bo[2] + 0.35], [bo[0] - 0.12, bo[1] - 0.02, bo[2] + 0.06], cr), [bo[0] - 0.66, bo[1] - 0.02, bo[2] + 0.3], rec) : m3([-0.95, 1.7, 1.6], [-0.36, 1.98, 1.2], av);
  const q = saisir(V3P, 0.62, ECH.vendeuse, tient(T, V3P, 0.62, ECH.vendeuse, { torse: b ? 0.1 - 0.2 * rec : 0.05, roulis: b ? 0.06 * rec : 0, bd: G.hanche(), tete: [b ? 0.3 : -0.05 + 0.3 * k01(T, t(d, 3, 6), t(d, 3, 6) + 0.3), 0.04, 0.08] }, 3), { g: cible });
  A.push(vendeuse(c, V3P, 0.62, q, F(rec > 0.3 ? "normal" : "plisse", rec > 0.3 ? "haut" : "plat", rec > 0.3 ? "pince" : "ferme", [b ? 0.5 : 0.2, 0.1]), pv, { mains: "d", etat: { touche: [MOI], saisit: ["marchepied"] }, plus: (L, sq) => gant(L, (sq as SqP).coudeG, 1, cr > 0.5 ? 1 : 0) }));
  A.push(mere(c, M3, -0.2, tient(T, M3, -0.2, ECH.mere, { bg: G.croise(), bd: G.croise(), tete: [-0.15, 0.03, -0.1] }, 1), F(b ? "normal" : "plisse", b ? "haut" : "plat", "ferme", [b ? 0 : -0.4, 0]), pm));
  return [...A, ...file(c)];
}
// ------------------------------------------------------------------ Scène 5 : plus sous garantie
function s5(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pv = dit(d, T, 4, 0, 8), pv2 = dit(d, T, 4, 11, 16);
  if (p === "s5p4") return [parfait(surTapis(c), 0, raide(T, surTapis(c), 0), 0, { etat: { glisse: true, saisit: ["tapis"] } })];
  let th: ActeurM;
  if (p === "s5p1") {
    const q = surComptoir(T, { bg: [-0.15, 0.35, -0.2], bd: [-0.15, 0.35, -0.2] }, { torse: -0.1, tete: [-0.05, 0.16 - 0.06 * Math.sin(T * 2), 0.06 * Math.sin(T * 3)] }, 0.2); q.jd = [-1.5, 0.0, 0.02 + 0.02 * Math.sin(T * 6)]; delete q.pd;
    th = theo(c, T1, 0, q, F("grand", "haut", "pince", [-0.3, 0.3]), 0, { ...ASSIS, plus: (L, sq) => semelle(L, (sq as SqP).piedD) });
  } else {
    const st = p === "s5p2" ? fen(T, e.tampon - 0.02, e.tampon + 0.03, e.tampon + 0.12, e.tampon + 0.34) : 0, ha = p === "s5p2" ? k01(T, e.ha, e.ha + 0.16) : 0.55, pa = p === "s5p2" ? dit(d, T, 4, 9, 10) : 0, w = Math.sin(T * 13);
    th = surC(c, { bg: mixM([-0.75, 0.1, -0.9], [-2.7 + 0.2 * w, 0.42, -0.35], ha), bd: mixM([-0.75, 0.1, -0.9], [-2.7 - 0.2 * w, 0.42, -0.35], ha) }, { torse: 0.14 * (1 - ha) - 0.12 * st - 0.05 * ha, tete: [0.12 * ha * Math.sin(T * 5), 0.0 - 0.26 * st - 0.06 * ha, 0.08 * ha * w * 0.5] }, st > 0.3 ? F("ferme", "haut", "pince") : ha > 0.4 ? F("joie", "haut", "rire") : F("grand", "inquiet", "pince", [-0.2, -0.2]), ha > 0.4 ? (p === "s5p2" ? (T < e.ha + 1.1 ? 2 : 0) : 0) || pa : 0, { fixe: true, encre: p === "s5p3" || T > e.tampon + 0.04, nb: ha * w * 0.7, plus: (L, sq) => hurle(L, sq as SqP, p === "s5p2" && T < e.ha + 1.1 ? 0.8 * ha * (0.8 + 0.2 * Math.sin(T * 26)) : 0) }, 0.4 + ha);
  }
  A.push(th);
  if (p === "s5p1") {
    const pi = pt((th.sq as SqP).piedD, [0, 0.16, -0.05]), non = k01(T, t(d, 4, 2) - 0.12, t(d, 4, 2) + 0.12), P: V3 = [-1.2, 0, 1.12];
    const q = saisir(P, 0.62, ECH.vendeuse, tient(T, P, 0.62, ECH.vendeuse, { torse: mel(0.34, 0.12, non), bd: [-0.7, 0.1, -1.7], tete: [mel(0.35, -0.2, non) + 0.12 * non * Math.sin((T - t(d, 4, 2)) * 9), mel(0.3, 0.02, non), 0.05] }, 3), { g: [pi[0] - 0.24, pi[1] - 0.04, pi[2] + 0.06] });
    A.push(vendeuse(c, P, 0.62, q, F("plisse", non > 0.5 ? "haut" : "plat", non > 0.5 ? "triste" : "ferme", [non > 0.5 ? 0 : 0.6, non > 0.5 ? 0 : 0.6]), pv, { etat: { touche: [MOI] } }));
  } else if (p === "s5p2") {
    const fr = pt(th.sq.tete, [0, 0.76, 0.49]), a = k01(T, e.tampon - 0.14, e.tampon), r = k01(T, e.tampon + 0.12, e.tampon + 0.42), haut: V3 = [fr[0] - 0.72, fr[1] + 0.2, fr[2] + 0.5], h = m3(m3(haut, [fr[0] - 0.5, fr[1] + 0.06, fr[2] + 0.34], a), [-0.78, 1.95, 1.7], r);
    const q = saisir(V3P, 0.55, ECH.vendeuse, tient(T, V3P, 0.55, ECH.vendeuse, { torse: 0.05 + 0.1 * a * (1 - r), bd: G.hanche(), tete: [mel(0.2, -0.12, r), 0.02, 0.1] }, 3), { g: h });
    A.push(vendeuse(c, V3P, 0.55, q, F("plisse", "plat", "ferme", [mel(0.4, 0, r), 0]), pv, { etat: { touche: [MOI], saisit: ["marchepied"] }, plus: (L, sq) => { const m = main(sq as SqP, "g"), M = r > 0.4 ? tr(null, [m[0], m[1] - 0.1, m[2] + 0.05]) : vise(m, m3(fr, [fr[0], fr[1] + 0.2, fr[2]], 1 - a)).multiply(tr(null, [0, 0, 0], [-PI / 2, 0, 0])); tampon(L, M); } }));
  } else {
    // le gros bouton rouge
    const k = k01(T, e.bouton - 0.18, e.bouton) * (1 - 0.6 * k01(T, e.bouton + 0.12, e.bouton + 0.4)), B: V3 = [V1[0] + 0.42, 1.55, V1[2] + 0.72], q = saisir(V1, 0.3, ECH.vendeuse, tient(T, V1, 0.3, ECH.vendeuse, { tete: [0.02 + 0.1 * Math.sin(T * 1.7), 0.02, 0.14] }, 3), { g: [B[0] + 0.12, B[1] - 0.08, B[2]], d: [B[0] - 0.02, B[1] + mel(0.36, 0.2, k), B[2] + 0.02] });
    A.push(vendeuse(c, V1, 0.3, q, F("normal", T > t(d, 4, 14) ? "haut" : "plat", "doux", [0, 0]), pv2, { plus: (L) => { const M = tr(null, [B[0] - 0.02, B[1], B[2] + 0.02], [0.3, 0.2, 0]); bx(L, [0, 0, 0], [0.5, 0.2, 0.42], "#FFD23A", "lisse", undefined, M, undefined, false); bx(L, [0, 0.11, 0], [0.44, 0.03, 0.36], "#2A2C36", "lisse", undefined, M, undefined, false); sp(L, [0, 0.13 - 0.05 * k, 0], [0.34, 0.24, 0.3], "#F01E36", k > 0.5 ? "lum" : "lisse", undefined, M, 1.8); } }));
  }
  const mk = p === "s5p2" ? k01(T, e.tampon + 0.1, e.tampon + 0.4) : p === "s5p3" ? 1 : 0, MP = p === "s5p1" ? M1 : M3;
  A.push(mere(c, MP, -0.2, tient(T, MP, -0.2, ECH.mere, { bg: mixM(G.hanche(), [-2.35, 0.3, -2.2], mk), bd: mixM([-0.6, 0.2, -1.4], [-2.35, 0.3, -2.2], mk), tete: [-0.15, 0.02, -0.08] }, 1), mk > 0.5 ? F("grand", "inquiet", "o") : F("normal", "haut", "pince", [-0.3, 0])));
  return [...A, ...file(c)];
}
export function surTapis(c: Ctx): V3 { const { T, e, p } = c, a = e.rideau, b = e.fc("s5p4") - 0.02, k = p === "s5p4" ? borne((T - a) / (b - a)) : 1; return [TAPIS.x, TAPIS.y, mel(PT0, PT1, 1 - (1 - k) ** 1.6)]; }
// ------------------------------------------------------------------ Scène 6 : le modèle parfait
function s6(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pa = dit(d, T, 5, 0, 5), pm = dit(d, T, 5, 6, 11), pt0 = dit(d, T, 5, 12, 16);
  if (p === "s6p1") { const P: V3 = [TAPIS.x, TAPIS.y, PT1], k = k01(T, e.c("s6p1") + 0.05, e.c("s6p1") + 0.35); return [parfait(P, 0, raide(T, P, 0, { bd: mixM([0.02, 0.05, -0.04], [-0.7, 0.28, -2.0], k), tete: [0, -0.03 + 0.12 * fen(T, e.ting - 0.3, e.ting - 0.12, e.ting + 0.02, e.ting + 0.2), 0.12 * k01(T, e.ting - 0.1, e.ting + 0.1)] }), pa, { etat: { glisse: true, saisit: ["tapis"] } })]; }
  if (p === "s6p2") {
    const P: V3 = [-0.3, 0, 0.4], k = k01(T, t(d, 5, 3) - 0.1, t(d, 5, 3) + 0.2), Q: V3 = [1.35, 0, -2.6], w = Math.sin(T * 6);
    return [parfait(P, 0.08, raide(T, P, 0.08, { bg: mixM([0.02, 0.05, -0.04], [-1.35, 1.0, -0.1], k), tete: [0.05, -0.03, 0.1] }), pa),
      acteur("chauffeur", Q, -0.25, 1.0, tient(T, Q, -0.25, 1.0, { bg: [-2.4, 0.25, -2.15], bd: [-2.4, 0.25, -2.15], tete: [0.35 * w, -0.1, 0], y: -0.03 * Math.abs(w) }, 2), CLIENTS[0].s, F("grand", "inquiet", "o", [0, 0], ["moustache"]), { figurant: true, ouv: 1 })];
  }
  if (p === "s6p3") {
    const r = Math.sin(T * 3.2), q = tient(T, M6, -0.1, ECH.mere, { bg: [-1.05, -0.42, -1.95 + 0.05 * r], bd: [-1.05, -0.42, -1.95 - 0.05 * r], roulis: 0.05 * r, tete: [-0.25, 0.02, 0.16 + 0.05 * r] }, 1);
    return [mere(c, M6, -0.1, q, F(T < t(d, 5, 9) - 0.1 ? "grand" : "joie", "haut", "sourire", [-0.6, 0]), pm), parfait(P6, 0.12, raide(T, P6, 0.12, { tete: [0.1, -0.03, 0.06] }), 0, { rx: 0.2 }), ...file(c).filter((a) => a.id !== "client0" && a.id !== "client1")];
  }
  // « C'est QUI, ce fayot ?! »
  const k = k01(T, e.tourne - 0.1, e.tourne + 0.12) * (1 - k01(T, t(d, 5, 16) - 0.1, t(d, 5, 16) + 0.1)), w = Math.sin(T * 12), th = surC(c, { bg: [mel(-0.7, -1.25, k), mel(-0.1, 0.18, k), mel(-0.9, -1.0, k) + 0.05 * w], bd: [-0.7, 0.35, -1.45 + 0.1 * w] }, { torse: 0.03, roulis: 0.1 * k, tete: [0.6 * k, -0.02, 0.05] }, F("grand", k > 0.5 ? "colere" : "haut", k > 0.5 ? "triste" : "o", [0.5 * k, 0]), pt0, { fixe: true, encre: true, nb: 0.4 * w }), gl = k01(T, e.tourne - 0.25, e.tourne + 0.3);
  return [th, parfait(SOCLE, 0, raide(T, SOCLE, 0, { tete: [-0.42 * gl, -0.03, 0.05 * gl] }), 0, { rx: -0.3 * gl, etat: { saisit: ["socle"] } }), vendeuse(c, V1, 0.6, tient(T, V1, 0.6, ECH.vendeuse, { bg: G.hanche(), tete: [0.2, 0.03, 0.1] }, 3), F("plisse", "plat", "ferme", [0.5, 0])), ...file(c)];
}
// ------------------------------------------------------------------ Scène 7 : en rayon
function voisins(c: Ctx): ActeurM[] {
  const { d, T, e } = c, r = Math.sin(T * 1.4), ch = (g: number) => { let k = 0; for (const ev of [e.eti2, e.crie, t(d, 8, 7), e.calin]) k = Math.max(k, fen(T, ev + g, ev + g + 0.16, ev + g + 1.1, ev + g + 1.6)); return k; }, k1 = ch(0.16), k2 = ch(0.07), k3 = ch(0.26);
  const un = (id: string, x: number, st: Style, haut: Partial<Pose>, f: Face, plus?: ActeurM["plus"]) => acteur(id, [x, YB, 0.02], 0, 0.86, tient(T, [x, YB, 0.02], 0, 0.86, haut, x), st, f, { figurant: true, mains: "gd", plus });
  return [
    un("ado1", -PAS, ADO1, { bg: mixM([-0.1, 0.05, -0.1], [-1.7, 0.1, -0.7], k1), bd: [-0.1, 0.05, -0.1], tete: [mel(0.05, 0.75, k1), mel(0.3 + 0.05 * r, -0.04, k1), mel(0.3, 0.02, k1)] }, k1 > 0.4 ? F("grand", "haut", "o", [0.5, 0]) : F("ferme", "doux", "ferme"), (L, sq) => { const k = (0.5 + 0.5 * Math.sin(T * 2.1)) * (1 - k1); if (k > 0.02) sp(L, [0.06, 0.22, 0.45 + 0.08 * k], [0.24 * k + 0.03, 0.24 * k + 0.03, 0.22 * k + 0.03], "#CFEFFF", "lisse", undefined, sq.tete); }),
    un("ado2", PAS, ADO2, { bg: [-0.75, -0.25, -1.75], bd: [-0.75, -0.25, -1.75 + 0.05 * Math.sin(T * 17)], tete: [mel(-0.05, -0.75, k2), mel(0.32, -0.02, k2), 0.05] }, k2 > 0.4 ? F("grand", "haut", "o", [-0.5, 0]) : F("bas", "plat", "pince"), (L, sq) => { const a = main(sq as SqP, "g"), b = main(sq as SqP, "d"); telephone(L, tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.14, (a[2] + b[2]) / 2 + 0.06], [0.5, 0, 0], 0.9)); }),
    un("ado3", -2 * PAS, ADO3, { bg: G.croise(), bd: G.croise(), tete: [mel(0.3, 0.8, k3), 0.05 - 0.08 * k3, 0.1] }, k3 > 0.4 ? F("grand", "haut", "o", [0.5, 0]) : F("plisse", "plat", "triste", [0.4, 0])),
  ];
}
function s7(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pt0 = dit(d, T, 6, 0, 17), pc = dit(d, T, 6, 18, 24), pc2 = dit(d, T, 6, 25, 29), w = Math.sin(T * 7);
  if (p === "s7p3") {
    const ry = PI, q0 = tient(T, C7, ry, ECH.cliente, { torse: 0.14, tete: [0.04 * Math.sin(T * 2.3), -0.16, 0.1 * Math.sin(T * 1.9)] }, 5), sq0 = squelette(C7, ry, q0, ECH.cliente), L0 = tr(sq0.tete, [-0.18, 0.44, 0.66]), tp = Math.max(...[0, 0.2, 0.42].map((a) => fen(T, e.toc + a - 0.07, e.toc + a, e.toc + a + 0.03, e.toc + a + 0.1)));
    const q = saisir(C7, ry, ECH.cliente, q0, { d: pt(L0, [0, -0.62, 0]), g: [C7[0] - 0.44, 1.86, mel(1.06, 0.86, tp)] });
    return [acteur("cliente", C7, ry, ECH.cliente, q, CLIENTE, vis(T, 5.2, F("plisse", "haut", "doux", [0.1, -0.1], ["rides", "joues"])), { ouv: pc, etat: { saisit: ["boite"] }, plus: (L, sq) => { loupe(L, tr(sq.tete, [-0.18, 0.44, 0.66]), [0.6 * Math.sin(T * 2.6), 0.5 * Math.cos(T * 1.9)], cligne(T, 9)); } })];
  }
  let po: Pose, f: Face, o = pt0 as number;
  if (p === "s7p1") {
    const g = 0.04 * Math.sin(T * 3); po = tient(T, T7, 0, ECH.theo, { torse: 0.05, tete: [0.06 * Math.sin(T * 1.3), 0.0, 0.12 + 0.03 * w] }, 0); po = saisir(T7, 0, ECH.theo, po, { g: [0.56, 1.72 + g, 0.56], d: [-0.56, 1.66 - g, 0.56] }); f = F("grand", "triste", "triste");
  } else if (p === "s7p2") {
    const k = fen(T, e.eti1 - 0.05, e.eti1 + 0.2, e.eti2 - 0.3, e.eti2 - 0.05), h = 0.05 * sursaut(T, e.eti2, 30, 0.14), s = k01(T, e.sang - 0.1, e.sang + 0.2);
    po = tient(T, T7, 0, ECH.theo, { y: -Math.abs(h), torse: 0.02, tete: [0.03 * w, mel(mel(0, 0.14, k), -0.02, s), 0.06], bd: mixM([-0.55, 0.12, -1.75], [-0.75, 0.42, -1.5 + 0.12 * w], s), bg: mixM([-0.2, 0.08, -0.4], [-0.75, 0.42, -1.5 - 0.12 * w], s) }, 0); f = F(k > 0.5 ? "bas" : "grand", T > e.eti2 ? (s > 0.5 ? "colere" : "haut") : "triste", T > e.eti2 ? "o" : "triste");
  } else {
    const cr = k01(T, e.crie - 0.05, e.crie + 0.12), tb = 0.02 * Math.sin(T * 62) * cr * (pc2 ? 1 : 0.2);
    po = tient(T, T7, 0, ECH.theo, { torse: 0.12 * cr, tete: [tb * 2, -0.04, 0.05 * w] }, 0); const y = 1.74 + 0.1 * Math.abs(Math.sin(T * 13)); po = saisir(T7, 0, ECH.theo, po, { g: [0.58, y, 0.55], d: [-0.58, 3.5 - y, 0.55] }); f = F("grand", "colere", "force"); o = pc2;
  }
  const A = [theo(c, T7, 0, po, f, o, { fixe: true, encre: true, etat: { saisit: ["boite"] }, nb: p === "s7p4" ? 0.8 * w : 0.3 * w, plus: (L, sq) => hurle(L, sq as SqP, p === "s7p4" && T > e.crie - 0.02 && T < e.nuit - 0.15 ? 0.42 + 0.24 * pc2 : 0) }), ...voisins(c)];
  return A;
}
// ------------------------------------------------------------------ Scène 8 : trois heures du matin
export const P8 = (T: number): ActeurM => parfait(PARF8, PI, raide(T, PARF8, PI));
function s8(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c;
  if (p === "s8p2") {
    const k = k01(T, e.montre, e.montre + 0.22), P = PARF8, w = Math.sin(T * 5), q = saisir(P, PI, ECH.parfait, raide(T, P, PI, { tete: [0, -0.03, 0.12 * k] }), { g: m3([P[0] - 0.9, 1.18, P[2] - 0.45], [P[0] - 0.8, 1.86, P[2] - 0.6], k), d: [P[0] + 0.7, 1.72 + 0.03 * w, P[2] - 0.5] });
    return [parfait(P, PI, q, dit(d, T, 7, 5, 8), { plus: (L, sq) => { const a = main(sq as SqP, "g"), b = main(sq as SqP, "d"); plate(L, tr(null, [a[0] - 0.02, a[1] + 0.3, a[2] - 0.12], [0, PI, 0.08 * w]), 0.78, 2, "#E8304A"); fer(L, tr(null, [b[0], b[1] - 0.24, b[2] - 0.1], [-0.25, PI + 0.5, 0])); } })];
  }
  const k = k01(T, e.cri - 0.03, e.cri + 0.12), tb = 0.02 * Math.sin(T * 70) * k, P = MERE8, q: Pose = { y: LIT_H / ECH.mere + 0.21 - 0.95, torse: -0.12 + 0.16 * k + tb, tete: [tb, -0.05 - 0.05 * k, tb * 2], jg: [-1.52, 0.08, 0.02], jd: [-1.52, 0.08, 0.02], bg: [-2.15 + tb * 3, 0.62, -1.75], bd: [-2.15 - tb * 3, 0.62, -1.75] };
  const A = [mere(c, P, 0, q, F("grand", "inquiet", "o"), T > e.cri - 0.02 ? 2 : 1, { st: MERE_NUIT, posture: "assis", etat: { saisit: ["lit", "tete de lit"] }, plus: (L, sq) => { hurle(L, sq as SqP, k * (0.92 + 0.08 * Math.sin(T * 44))); lunettes(L, tr(sq.tete, [0, 0.46 + 0.05 * Math.abs(Math.sin(T * 47)) * k, 0.45 + 0.03 * k], [0, 0, 0.16 * Math.sin(T * 53) * k])); } })];
  const b = saisir(PARF8B, -0.12, ECH.parfait, raide(T, PARF8B, -0.12, { roulis: 0.26, tete: [-0.12, -0.03, -0.06] }), { d: [PARF8B[0] - 0.62, 1.42, PARF8B[2] + 0.62] });
  A.push(parfait(PARF8B, -0.12, b, 0, { plus: (L, sq) => { const m = main(sq as SqP, "d"); fer(L, tr(null, [m[0], m[1] - 0.24, m[2] + 0.12], [-0.2, 0.3, 0])); } }));
  return A;
}
/** vraies lunettes en 3D : elles sautent sur le nez */
function lunettes(L: ListeO, M: M4): void { for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI, b = ((i + 1) / 14) * 2 * PI, q = (x: number): V3 => pt(M, [s * 0.185 + 0.165 * Math.cos(x), 0.15 * Math.sin(x), 0]); tube(L, q(a), q(b), 0.035, "#2A2430", "lisse"); } tube(L, pt(M, [-0.03, 0.02, 0]), pt(M, [0.03, 0.02, 0]), 0.035, "#2A2430"); for (const s of [-1, 1]) tube(L, pt(M, [s * 0.35, 0.03, 0]), pt(M, [s * 0.44, 0.03, -0.4]), 0.03, "#2A2430"); }

// ------------------------------------------------------------------ Scène 9 : le retour en courant
export type Caddie = { K: V3; ry: number; roue: number };
const memoT = new WeakMap<Donnees, ReturnType<typeof trajet>>();
const course = (d: Donnees) => memoT.get(d) ?? (memoT.set(d, trajet([[-0.62, -11.5], [-0.62, -3.1]], E(d).c("s9p1") - 0.75, 6, { ry0: 0, ryFin: 0, arrivee: E(d).freine + 0.12 })), memoT.get(d)!);
export function caddieDe(c: Ctx): Caddie | null {
  const { d, T, e, p } = c;
  if (p === "s9p1") { const m = suit(course(d), T, ECH.mere), z = m.p[2] + 0.62, r = mel(0.98, 1.12, k01(T, e.freine - 0.28, e.freine + 0.16)) + 0.12 * sursaut(T, e.freine + 0.16, 12, 0.16) * (T > e.freine + 0.16 ? 1 : 0), M = tr(null, [m.p[0], 0, z], [0, r, 0]); return { K: pt(M, [0, 0, 1.12]), ry: r, roue: m.p[2] * 7.6 }; }
  if (p === "s9p3") return { K: K9, ry: -0.75, roue: 0 };
  if (p === "s10p1" || p === "s10p2") return { K: K10, ry: 0, roue: 0 };
  if (p === "s11p1") return { K: [0, 0, zFin(c)], ry: 0.03 * Math.sin(T * 2.1), roue: zFin(c) * 7.6 };
  return null;
}
/** dernière scène : le caddie roule vers la caméra */
const pousse = new WeakMap<Donnees, ReturnType<typeof trajet>>();
const balade = (d: Donnees) => pousse.get(d) ?? (pousse.set(d, trajet([[-0.66, -6.4], [-0.66, 0.4]], E(d).c("s11p1") - 0.8, 1.35, { ry0: 0, ryFin: 0 })), pousse.get(d)!);
export const zFin = (c: Ctx): number => suit(balade(c.d), c.T, ECH.mere).p[2] + 1.72;
function s9(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pm = dit(d, T, 8, 0, 4), pt0 = dit(d, T, 8, 5, 8), pm2 = dit(d, T, 8, 9, 13);
  if (p === "s9p1") {
    const cd = caddieDe(c)!, M = tr(null, cd.K, [0, cd.ry, 0]), m = suit(course(d), T, ECH.mere), v = k01(T, e.vite - 0.08, e.vite + 0.1);
    let q = saisir(m.p, m.ry, ECH.mere, { ...m.pose, tete: [0.02, -0.02, 0.05 * Math.sin(T * 9)] }, { d: pt(M, [-0.42, 1.76, -1.16]), g: pt(M, [0.3, 1.76, -1.16]) });
    if (!m.enMarche) q = { ...respire(q, T, 1, 0.8), jg: q.jg, jd: q.jd, bg: mixM(q.bg, [-2.35 + 0.35 * Math.sin(T * 16), 0.3, -0.5], v) };
    const pf = pt(M, [0, FOND, 0.08]), pen = -0.2 * sursaut(T, e.freine, 9, 0.22) * (T > e.freine - 0.02 ? 1 : 0);
    return [mere(c, m.p, m.ry, q, F("grand", "colere", "force"), pm, { st: MERE_MATIN, etat: { touche: ["parfait"], recule: true } }), parfait(pf, cd.ry * 0.35, { ...raide(T, pf, cd.ry * 0.35), roulis: pen }, 0, { etat: { glisse: true, saisit: ["caddie"], touche: ["mere"] } }), ...file(c, FILE9, [m.p[0], 2.4, m.p[2] + 0.6])];
  }
  if (p === "s9p2") {
    const h = 0.05 * Math.sin(T * 2.4), k = k01(T, t(d, 8, 7) - 0.1, t(d, 8, 7) + 0.12);
    return [theo(c, T7, 0, tient(T, T7, 0, ECH.theo, { bg: G.croise(), bd: G.croise(), torse: -0.05, roulis: 0.05, tete: [0.3 * (1 - k), -0.06 - 0.05 * k, 0.12 * k + h] }, 0), F("plisse", k > 0.5 ? "haut" : "plat", "sourire", [0.5 * (1 - k), 0]), pt0, { fixe: true, encre: true, etat: { saisit: ["boite"] } }), ...voisins(c)];
  }
  const cal = 1 - k01(T, t(d, 8, 10) - 0.2, t(d, 8, 10) + 0.12), mo = k01(T, e.montreCaddie, e.montreCaddie + 0.25), w = Math.sin(T * 8);
  const pT = tient(T, T9, 0.15, ECH.theo, { torse: 0.02, roulis: -0.13 * cal, tete: [mel(0.5, 0.0, cal), 0.04, mel(0.02, -0.06, cal)], bg: [-0.05, 0.04, -0.12], bd: mixM([-0.6, 0.15, -1.5], [-0.35, 0.6, -0.4], cal) }, 0);
  const th = theo(c, T9, 0.15, pT, cal > 0.5 ? F("grand", "haut", "pince", [0.2, 0]) : F("plisse", "haut", "sourire", [0.5, 0.2]), 0, { fixe: true, encre: true, etat: { touche: ["mere"] } });
  let pM = tient(T, M9, -0.55, ECH.mere, { torse: 0.03 + 0.05 * cal, roulis: 0.06 * cal, tete: [mel(0.5, 0.0, cal), 0.03, mel(0.02, 0.1, cal)] }, 1);
  pM = saisir(M9, -0.55, ECH.mere, pM, { d: pt(th.sq.torse, [0.02, 0.6, 0.72]), g: pt(th.sq.torse, [0.44, 0.86, 0.6]) }, cal);
  if (mo > 0) { pM.bg = mixM(pM.bg, [-1.15 + 0.12 * w, 0.42, -0.12], mo); pM.bd = mixM(pM.bd, [0.05, 0.05, -0.15], mo); }
  return [th, mere(c, M9, -0.55, pM, cal > 0.5 ? F("ferme", "triste", "force", [0, 0], ["joues"]) : F("normal", "colere", "ferme", [0.2, 0.1]), pm2, { st: MERE_MATIN, ouv4: true, etat: { touche: ["theo"] } })];
}
// ------------------------------------------------------------------ Scènes 10 et 11 : le bon de réduction, la question
function s10(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pt0 = dit(d, T, 9, 0, 8), A: ActeurM[] = [], w = Math.sin(T * 5);
  const b = p === "s10p2", red = b ? k01(T, e.reduc - 0.12, e.reduc + 0.1) : 0, leve = b ? k01(T, e.sort, e.sort + 0.3) : 0, on = b ? bip(T, e.bip, 0.34) : 0;
  const th = enCaddie(c, K10, 0, b ? { tete: [-0.05, mel(-0.22 * leve, 0.02, red), 0.08 * red], torse: -0.06 } : { torse: 0.02, tete: [0.04 * w, 0.02, 0.06], bd: [-0.75, 0.35, -1.6 + 0.12 * w] }, b ? (red > 0.5 ? F("normal", "plat", "pince") : F("haut", "inquiet", "triste", [0, -0.6])) : F("grand", "triste", "triste"), pt0, { fixe: true, nb: 0.3 * w });
  A.push(th);
  // la mère brandit le bon
  const hc: V3 = m3([M10[0] - 0.28, 1.5, M10[2] + 0.5], [M10[0] - 0.44, 2.66, M10[2] + 0.2], leve), PM = M10, qm = saisir(PM, -0.15, ECH.mere, tient(T, PM, -0.15, ECH.mere, { torse: 0.02, tete: [-0.1, -0.02, -0.08 + 0.04 * w], bg: G.hanche() }, 1), { d: hc });
  A.push(mere(c, PM, -0.15, qm, F("joie", "haut", "sourire"), 0, { st: MERE_MATIN, etat: { saisit: ["comptoir"] }, plus: (L, sq) => { if (leve > 0.02) { const m = main(sq as SqP, "d"); coupon(L, tr(null, [m[0] - 0.3, m[1] + 0.42 * leve, m[2] + 0.2], [0, -0.05, 0.05 + 0.04 * w]), 1.25); } } }));
  const cb = tr(null, [hc[0] - 0.42, hc[1] + 0.3, hc[2] + 0.24]);
  A.push(b ? scanne(c, V10, 0.45, "g", [V10[0] + 0.62, 2.3, V10[2] + 0.55], cb, on, 0.8, { bd: G.hanche(), tete: [0.15, -0.08, 0.1] }, F("plisse", "plat", "ferme", [0.4, -0.2])) : vendeuse(c, V10, 0.4, tient(T, V10, 0.4, ECH.vendeuse, { bg: G.hanche(), bd: [-0.7, 0.12, -1.75], tete: [0.05, 0.03, 0.1] }, 3), F("plisse", "plat", "ferme", [0.3, 0.2])));
  return [...A, ...file(c, FILE10, [0.3, 3, 1.75])];
}
function s11(c: Ctx): ActeurM[] {
  const { d, T, e } = c, cd = caddieDe(c)!, M = tr(null, cd.K, [0, cd.ry, 0]), pt0 = dit(d, T, 10, 0, 7), w = Math.sin(T * 4), k = k01(T, t(d, 10, 4) - 0.1, t(d, 10, 4) + 0.25);
  const A = [enCaddie(c, cd.K, cd.ry, { torse: 0.02 + 0.05 * k, tete: [0.04 * Math.sin(T * 1.7), -0.03, 0.05 + 0.07 * k * Math.sin(T * 2.4)], bd: mixM([-0.95, 0.12, -1.35 + 0.1 * w], [-0.7, 0.5, -1.5], k) }, F("grand", k > 0.5 ? "haut" : "triste", k > 0.5 ? "pince" : "triste"), pt0, { fixe: true, nb: 0.3 * w })];
  const m = suit(balade(d), T, ECH.mere), q = saisir(m.p, m.ry, ECH.mere, { ...m.pose, tete: [0.12, 0.0, 0.05 * w] }, { d: pt(M, [-0.62, 1.76, -1.16]), g: pt(M, [-0.2, 1.76, -1.16]) });
  A.push(mere(c, m.p, m.ry, q, F("joie", "haut", "sourire"), 0, { st: MERE_MATIN }));
  // … et lui, il glisse sans un bruit derrière Théo
  const s = lisse(borne((T - e.surgit) / 0.55)), P: V3 = [mel(4.6, 0.82, s), 0, m.p[2] - 0.02]; if (T > e.surgit - 0.02) A.push(parfait(P, 0, { ...raide(T, P, 0), tete: [mel(0, -0.22, k01(T, e.surgit + 0.5, e.surgit + 0.75)), -0.03, 0.06] }, 0, { rx: -0.2, etat: { glisse: true, touche: ["mere"] } }));
  return A;
}

// ------------------------------------------------------------------ Aiguillage (mémo : le même instant est demandé plusieurs fois par image)
const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); let A = m.get(T); if (A) return A;
  const c = ctx(d, T), ou = lieuDe(d, T), n = Number(c.p.slice(1).split("p")[0]);
  A = ou === "noir" || ou === "dehors" ? [] : [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11][n - 1](c);
  if (m.size > 90) m.clear(); m.set(T, A); return A;
}
export const ctx = (d: Donnees, T: number): Ctx => ({ d, T, e: E(d), p: H.seg(d, T) });
export { teteDe };
