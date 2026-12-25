/** Lieu « promenade » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Un objet tenu est dessiné dans `plus`, à partir des vraies mains. */
import { bx, sp } from "../../../atelier/dessin";
import { bavarde, dit, t, type Donnees } from "../../../atelier/temps";
import { ASSISE } from "../../../atelier/decors";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, mixP, pt, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, plante, regarde, respire, saisir } from "../../../physique/mouvement";
import { epaule, joue, retro } from "../../../plage/poses";
import { ECH, F, FACE, FACE_MER, KIOSQUE, PANNEAU, PROM, ROCHER_MERE, Y_PROM, aReculons, habitant, lampePoche, paume, perso, recule, retroviseur, type ActeurM, type Face, type Nom, type Passant, type Recul } from "../../commun";
import { H, K, deb, type Seg } from "./coupe";
import { BANCS, BANC_SOIR, CLASSE, ESTRADE, TABLE, xDineur } from "./decor";
import { cornet, craie, cymbales, grosseCaisse, porteLampion, trompette } from "./objets";
import { pointCraie, texReflet } from "./toile";
import { pq } from "../../../atelier/dessin";

const Y = Y_PROM;
type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; plie?: number; touche?: string[] };
/** Pose debout, pieds plantés ; `g` / `d` : points du monde que touchent les mains. */
function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O): Pose {
  let q: Pose = { ...debout(T, gr), torse: o.torse ?? 0.02 };
  if (o.bg) q.bg = o.bg;
  if (o.bd) q.bd = o.bd;
  q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.06);
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1);
  if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  q = plante(p, ry, ech, q);
  return o.plie ? flechit(p, ry, ech, q, o.plie) : q;
}
/** Un personnage nommé, debout. */
export const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => perso(nom, p, o.ry ?? FACE_MER, tenue(T, p, o.ry ?? FACE_MER, ECH[nom], p[0] * 3 + p[2] * 5, o), face, { ouv: o.ouv, plus: o.plus, etat: { touche: o.touche } } as Partial<ActeurM>);
/** Un habitant debout. */
const hab = (T: number, id: string, i: number, p: V3, face: Face, o: O & { ech?: number } = {}): ActeurM => { const e = o.ech ?? 0.93 + 0.12 * alea(i * 5 + 2), ry = o.ry ?? FACE_MER; return habitant(id, i, p, ry, tenue(T, p, ry, e, i * 1.7, o), face, { ech: e, ouv: o.ouv, plus: o.plus }); };

// ------------------------------------------------------------------ La fête : la foule de la promenade, la même pour l'ouverture et pour le chapitre 5
type Place = { p: V3; i: number; enfant: boolean };
/** Un couloir s'ouvre devant le garçon (côté ville) : on le voit de partout. */
const libre = (x: number, z: number): boolean => Math.abs(x) > 2.15 + Math.max(0, z - 24.2) * 0.78 && Math.abs(x - ESTRADE[0]) > 5.1 && Math.abs(x - KIOSQUE[0]) > 2.7 && !(Math.abs(x) > 8.4 && Math.abs(x) < 9.6 && z > 28) ;
const PLACES: Place[] = [], LOIN: Passant[] = [];
for (const [r, z, pas] of [[0, 23.65, 1.95], [1, 25.7, 2.05], [2, 27.6, 2.15]] as const) for (let k = -26; k <= 26; k++) {
  const x = (k + (r % 2 ? 0.5 : 0)) * pas, i = r * 60 + k + 30, X = x + 0.14 * (alea(i) - 0.5), Z = z + 0.22 * (alea(i * 3) - 0.5);
  if (!libre(X, Z) || Math.abs(X) > 46) continue;
  if (Math.abs(X) < (r === 0 ? 11 : 9.6)) PLACES.push({ p: [X, Y, Z], i, enfant: alea(i * 7) > 0.8 }); else LOIN.push({ p: [X, Y, Z], ry: FACE_MER, i, ech: 0.88 + 0.16 * alea(i * 2) });
}
export const NB_FOULE = PLACES.length + LOIN.length;
const CRIE = [F("grand", "inquiet", "o", [0, -0.15]), F("grand", "haut", "o", [0, -0.2]), F("grand", "inquiet", "rire", [0, -0.1])];
/** La foule. `cri` : ils hurlent, mains sur la tête ; sinon ils admirent, un lampion à la main. */
function foule(T: number, cri: boolean, o: { x0?: number; x1?: number; rangs?: number[] } = {}): ActeurM[] {
  return PLACES.filter((q) => (o.x0 === undefined || q.p[0] > o.x0) && (o.x1 === undefined || q.p[0] < o.x1) && (!o.rangs || o.rangs.includes(q.p[2] < 24.6 ? 0 : q.p[2] < 26.6 ? 1 : 2))).map((q) => {
    const { p, i } = q, g = i * 1.3, ech = q.enfant ? 0.68 : 0.92 + 0.12 * alea(i * 5 + 2), id = `h${i}`;
    if (cri) {
      const s = 0.09 * Math.sin(T * 9 + g), c = i % 4, ry = FACE_MER + (alea(i * 11) - 0.5) * 0.44;
      return hab(T, id, i, p, CRIE[i % 3], { ech, ry, bg: c === 3 ? joue(s) : [-2.5 + s, 0.3, -1.85], bd: c === 3 ? joue(-s) : c === 2 ? [-2.9 - s, 0.22, -0.3] : [-2.5 - s, 0.3, -1.85], tete: [0.16 * Math.sin(T * 3.1 + g), -0.22 + 0.05 * Math.sin(T * 7 + g), 0], torse: -0.09 + 0.03 * Math.sin(T * 5 + g), fort: 0.7, ouv: 2 });
    }
    const L = i % 3 !== 1;
    return hab(T, id, i, p, [FACE.sourit, FACE.doux, FACE.rit, FACE.loin][i % 4], { ech, bd: L ? [-2.35 + 0.06 * Math.sin(T * 1.4 + g), 0.22, -0.35] : undefined, tete: [0.12 * Math.sin(T * 0.9 + g), -0.05, 0], plus: L ? (Li, sq) => porteLampion(Li, sq, i, 1, T) : undefined });
  });
}
/** Les plus loin, silhouettes. */
export const fouleLoin = (cri: boolean): Passant[] => LOIN.map((q, n) => ({ ...q, bras: cri ? "tete" : n % 3 ? "lampion" : "bas" }));

/** Le garçon, dos à la mer, qui regarde par-dessus notre épaule. */
function garcon0(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d), non = fen(T, k.casse - 0.3, k.casse - 0.1, k.vole + 0.35, k.vole + 0.6), quoi = fen(T, k.hurlent + 0.6, k.casse - 0.05, k.regarde - 0.5, k.regarde - 0.1), fixe = 1 - non;
  const parle = s === "OUV-4" ? dit(d, T, 0, 17, 19) : s === "OUV-5" ? dit(d, T, 0, 20, 22) : s === "OUV-6" ? dit(d, T, 0, 23, 25) : 0;
  const f = s === "OUV-4" || s === "OUV-5" ? F("normal", "inquiet", "ferme", [0, 0]) : s === "OUV-6" ? F("grand", "inquiet", "ferme", [0, 0]) : s === "OUV-2" ? F("grand", "inquiet", "triste", [0, 0.05]) : F("grand", "haut", s === "OUV-7" ? "o" : "ferme", [0, -0.05]);
  const p = PROM as V3, tete: [number, number, number] = [0.42 * non * Math.sin((T - k.casse) * 9.5) + 0.05 * fixe * Math.sin(T * 1.7), -0.05 + (s === "OUV-2" ? 0.12 : 0), 0.04 * Math.sin(T * 1.3)];
  const vide = s === "OUV-5";
  return pers(T, "garcon", p, f, { ry: 0, tete, bg: mixM([-0.12, 0.1, -0.35], vide ? [-0.35, 0.62, -0.6] : G.quoi(0.05 * Math.sin(T * 4)), quoi), bd: mixM([-0.16, 0.1, -0.45], vide ? [-0.35, 0.62, -0.6] : G.quoi(-0.05 * Math.sin(T * 4)), quoi), fort: 0.45, ouv: parle, plus: (L, sq) => {
    if (vide) for (const c of [-1, 1]) { bx(L, [c * 0.44, -0.12, 0.05], [0.07, 0.3, 0.24], "#F4F0E4", "tissu", [0, 0, c * 0.35], sq.bassin, undefined, false); bx(L, [c * 0.49, -0.27, 0.05], [0.09, 0.08, 0.2], "#E4DCC8", "tissu", [0, 0, c * 0.35], sq.bassin, undefined, false); }
    if (s === "OUV-6" || s === "OUV-7") reflets(L, sq, 1);
  } });
}
/** Reflets jaunes dans les yeux. */
const reflets = (L: Parameters<NonNullable<ActeurM["plus"]>>[0], sq: Parameters<NonNullable<ActeurM["plus"]>>[1], k: number): void => { for (const s of [-1, 1]) sp(L, [s * 0.165 + 0.04, 0.485, 0.41], [0.05 * k, 0.055 * k, 0.012], "#FFD87A", "lum", undefined, sq.tete, 1.5); };

/** La fanfare, sur l'estrade, dos à la ville. `T` donne la mesure (deux temps par seconde environ). */
const FANF: V3[] = [-3.0, -1.0, 1.1, 3.1].map((x, i) => [ESTRADE[0] + x, ESTRADE[1], ESTRADE[2] - 0.35 + 0.5 * (i % 2)]);
function fanfare(T: number): ActeurM[] {
  const b = (T * 2) % 1, coup = Math.exp(-b * 7), sw = 0.05 * Math.sin(T * 2 * PI), costume = { haut: "#C2452F", bas: "#F4F2EC", c2: "#F2C21E" };
  const un = (i: number, n: number, face: Face, o: O) => { const p = FANF[i], a = hab(T, `fanf${i}`, n, p, face, { ech: 0.96 + 0.05 * (i % 2), ...o, torse: 0.02 + sw }); return { ...a, style: { ...a.style, tenue: "veste" as const, ...costume } }; };
  return [
    un(0, 0, F("ferme", "haut", "o"), { bg: [-1.35, -0.42, -1.45], bd: [-1.35, -0.42, -1.45], tete: [0.12 * Math.sin(T * PI), -0.1 + 0.05 * coup, 0], plus: (L, sq) => trompette(L, sq.tete) }),
    un(1, 12, FACE.sourit, { bg: [-0.9, 0.25, -0.9], bd: [-0.75 - 0.35 * (1 - coup), 0.62 + 0.35 * (1 - coup), -1.1], tete: [0, 0.05 * coup, 0.08 * Math.sin(T * PI)], plus: (L, sq) => { grosseCaisse(L, sq.torse, coup); const q = pt(paume(sq, "d"), [0, 0, 0.1]); sp(L, [q[0], q[1] + 0.12, q[2]], [0.24, 0.24, 0.24], "#F4F2EC", "laine"); } }),
    un(2, 10, FACE.rit, { bg: G.clap(1 - coup), bd: G.clap(1 - coup), tete: [0.1 * Math.sin(T * PI), 0, 0], plus: (L, sq) => cymbales(L, sq) }),
    un(3, 5, F("ferme", "haut", "o"), { bg: [-1.35, -0.42, -1.45], bd: [-1.35, -0.42, -1.45], tete: [-0.12 * Math.sin(T * PI), -0.12 + 0.05 * coup, 0], plus: (L, sq) => trompette(L, sq.tete) }),
  ];
}
/** Le garçon de la fête, face à la mer, sa vieille lampe serrée à deux mains contre lui. */
function garconFete(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d), p = PROM as V3, serre = s === "FET-6" ? k01(T, k.serrais - 0.1, k.serrais + 0.5) : 0, y = Y + mel(1.28, 1.42, serre), z = p[2] - mel(0.5, 0.42, serre);
  return pers(T, "garcon", p, serre > 0.5 ? F("bas", "inquiet", "ferme", [0, 0.1]) : F("normal", "inquiet", "ferme"), { tete: [0.1 * Math.sin(T * 1.1), serre * 0.16, 0], torse: 0.03 + 0.04 * serre, fort: 0.2, g: [p[0] - 0.12, y - 0.05, z], d: [p[0] + 0.1, y + 0.03, z], plus: (L, sq) => lampePoche(L, paume(sq, "d"), 0) });
}

// ------------------------------------------------------------------ Chapitre 1
/** Le marchand, dos au client : le cornet passe par-dessus son épaule. */
export const GLACIER: V3 = [KIOSQUE[0] + 0.1, Y, KIOSQUE[2] - 0.35], CLIENT: V3 = [KIOSQUE[0] + 0.72, Y, KIOSQUE[2] + 1.8];
export function glace(d: Donnees, T: number): { p: V3; penche: number; tenu: number } {
  const k = K(d), un = deb(d, "GLA-1") + 0.25, monte = k01(T, un, un + 1.3), passe = k01(T, k.dessus - 0.25, k.epaule + 0.1), pr = k01(T, k.epaule + 0.05, k.epaule + 0.4);
  const a: V3 = [GLACIER[0] + 0.3, Y + 1.55, GLACIER[2] - 0.72], b: V3 = [GLACIER[0] + 0.62, Y + 2.62, GLACIER[2] - 0.1], c: V3 = [GLACIER[0] + 0.68, Y + 2.5, GLACIER[2] + 0.8], e: V3 = [CLIENT[0] - 0.1, Y + 1.95, CLIENT[2] - 0.66];
  const m = (u: V3, v: V3, q: number): V3 => [mel(u[0], v[0], q), mel(u[1], v[1], q), mel(u[2], v[2], q)];
  const g1 = deb(d, "GLA-2"), p = T < g1 ? m(a, b, monte) : m(m(b, c, passe), e, pr);
  return { p, penche: 0.62 * fen(T, k.dessus, k.epaule - 0.05, k.epaule + 0.15, k.epaule + 0.45) + 0.05 * Math.sin(T * 6), tenu: pr };
}
function glaces(d: Donnees, T: number): ActeurM[] {
  const k = K(d), q = glace(d, T), main: V3 = [q.p[0], q.p[1] - 0.12, q.p[2]], veut = k01(T, k.tend - 0.35, k.tend + 0.3);
  const attrape = k01(T, k.dessus + 0.1, k.epaule + 0.12), cible: V3 = q.tenu > 0.02 ? main : [CLIENT[0] - 0.12, Y + mel(1.6, 2.0, attrape), CLIENT[2] - 0.72];
  return [
    pers(T, "glacier", GLACIER, F("joie", "haut", "sourire"), { d: q.tenu < 0.6 ? main : [GLACIER[0] + 0.62, Y + 1.7, GLACIER[2] - 0.5], bg: [-0.7 + 0.1 * Math.sin(T * 3), 0.15, -0.9], tete: [0.1 * Math.sin(T * 1.2), 0.03, 0.03 * Math.sin(T * 2)] }),
    pers(T, "garcon", CLIENT, q.tenu > 0.5 ? FACE.rit : F("grand", "haut", "sourire", [0, -0.1]), { d: veut > 0.02 ? cible : undefined, kd: veut, g: undefined, bg: [-0.2, 0.1, -0.4], tete: [0, -0.16 * veut, 0], plus: (L) => cornet(L, q.p, q.penche, [0.05, 0, 0]) }),
  ];
}
/** La maîtresse finit le calcul, à la craie, sur la vitre. */
export const kCraie = (d: Donnees, T: number): number => mel(0.83, 1, lisse((T - deb(d, "ECO-1") - 0.35) / 1.9));
export function pointVitre(k: number): V3 { const [u, v] = pointCraie(k), l = CLASSE.l, h = l * (640 / 1500); return [CLASSE.calcul[0] + (u - 0.5) * l, CLASSE.calcul[1] + (0.5 - v) * h, CLASSE.zv]; }
const MAIT: V3 = [2.72, CLASSE.y + CLASSE.marche, 11.12];
function classe(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = kCraie(d, T), c = pointVitre(k), fini = k01(T, deb(d, "ECO-1") + 2.25, deb(d, "ECO-1") + 2.7), cible: V3 = [mel(c[0], 1.95, fini), mel(c[1], 5.5, fini), mel(CLASSE.zv + 0.2, 10.75, fini)];
  const A: ActeurM[] = [(() => { const a = hab(T, "maitresse", 13, MAIT, FACE.sourit, { ech: 0.98, g: cible, tete: [0.25 - 0.2 * fini, -0.12, 0], plus: (L, sq) => craie(L, paume(sq, "g")) }); return { ...a, style: { ...a.style, tenue: "robe" as const, haut: "#3E7A6A", jupe: "#2E5A50", c2: "#F4F2EC", coupe: "chignon" as const, acc: ["lunettes" as const] } }; })()];
  CLASSE.zs.forEach((z, r) => CLASSE.xs.forEach((x, i) => {
    const n = r * 5 + i, p: V3 = [x, CLASSE.y, z], g = n * 1.7, ech = 0.7, h = 0.72 * ASSISE(), leve = n === 8 || n === 11, reve = n % 3 === 1;
    const nom: Nom | null = r === 0 && i === 2 ? "garcon" : r === 0 && i === 1 ? "lou" : null, e = nom ? ECH[nom] * 0.92 : ech;
    const q = respire(assisSur(T, h, e, g, leve ? { bd: [-2.95 + 0.06 * Math.sin(T * 5), 0.05, -0.1], bg: [-0.95, -0.1, -1.0] } : { bg: [-0.95, -0.12, -1.0], bd: [-0.95 + 0.05 * Math.sin(T * 7 + g) * (reve ? 0 : 1), -0.12, -1.0] }), T, g);
    q.tete = [0.16 * Math.sin(T * 0.7 + g), reve ? -0.14 : -0.02, 0.05 * Math.sin(T * 0.5 + g)];
    const f = [FACE.sourit, FACE.loin, FACE.doux, FACE.etonne][(n + (s === "ECO-2" ? 1 : 0)) % 4];
    A.push(nom ? perso(nom, p, FACE_MER, q, nom === "garcon" ? FACE.loin : FACE.sourit, { ech: e, assise: true, posture: "assis", figurant: true } as Partial<ActeurM>) : habitant(`e${n}`, n + 1, p, FACE_MER, q, f, { ech: e, assise: true, posture: "assis" } as Partial<ActeurM>));
  }));
  return A;
}
/** La grande marche arrière. Tout le monde du même pas ; `v` = 1,15 u/s ; ils montent de la mer (z petit) vers la ville (z grand). */
export const V_RUE = 1.15;
const CADENCE = (2 * PI * V_RUE) / 1.72;
export function marcheurs(d: Donnees, T: number): Passant[] {
  const T0 = deb(d, "RUE-1"), u = T - T0, G0: Passant[] = [];
  for (let r = 0; r < 25; r++) for (let c = 0; c < 8; c++) {
    const i = r * 8 + c, x = -5.0 + c * 1.43 + 0.4 * (alea(i) - 0.5) + (r % 2 ? 0.25 : -0.25), z = 20 + r * 1.95 + 0.5 * (alea(i * 3) - 0.5) + V_RUE * u;
    if (z < 23 || (H.seg(d, T) === "RUE-3" && z < ZT + 3.4 + V_RUE * (T - deb(d, "RUE-3")))) continue;
    G0.push({ p: [x, Y, z], ry: FACE_MER, i, ech: alea(i * 7) > 0.84 ? 0.66 : 0.88 + 0.16 * alea(i * 2), phase: -CADENCE * u + (c % 2) * 0.12, amp: 0.95, bras: Math.sin(T * 0.9 + i * 2.4) > 0.55 ? "salut" : "bas", g: i * 1.7 });
  }
  return G0;
}
/** Les quatre du premier plan (RUE-3) : à reculons, pieds posés, côte à côte, « bonne nuit » sans se tourner. */
export const ZT = 32;
const memR = new WeakMap<Donnees, Recul[]>();
function bonneNuit(d: Donnees, T: number): ActeurM[] {
  const T0 = deb(d, "RUE-3") - 1.2; let R = memR.get(d);
  if (!R) memR.set(d, (R = [-3.15, -1.05, 1.0, 3.1].map((x, i) => aReculons([[x, ZT - 1.4 + 0.35 * (i % 2)], [x, ZT + 8]], T0 + 0.05 * i, V_RUE))));
  const k = K(d), quand = [k.bonne - 0.35, k.bonne, k.bonne + 0.45, k.bonne + 0.2];
  return R.map((r, i) => {
    const nom = (["mere", "garcon", null, "perle"] as const)[i], ech = nom ? ECH[nom] : 1, sal = fen(T, quand[i] - 0.3, quand[i], quand[i] + 1.1, quand[i] + 1.4), main: Mb = [-2.6, 0.2 + 0.16 * Math.sin(T * 9 + i), -0.35];
    const m = recule(r, T, ech, () => Y, { g: i }), pose: Pose = { ...m.pose, [i < 2 ? "bg" : "bd"]: mixM(i < 2 ? m.pose.bg : m.pose.bd, main, sal), tete: [0.12 * Math.sin(T * 1.1 + i), 0.05 + 0.1 * Math.max(0, Math.sin((T - quand[i]) * 5)) * sal, (i % 2 ? 1 : -1) * 0.1 * sal] }, ouv = bavarde(T, quand[i], quand[i] + 0.62, i), f = sal > 0.3 ? FACE.sourit : FACE.doux;
    return nom ? perso(nom, m.p, m.ry, pose, f, { ouv }) : habitant("voisin", 5, m.p, m.ry, pose, f, { ech, ouv, figurant: false });
  });
}
/** Les rétroviseurs : cinq voisins alignés, clic, clic, clic. */
export const RETRO: V3 = [1.6, Y, 24.4];
export const clics = (d: Donnees): number[] => { const k = K(d); return [0, 1, 2, 3, 4].map((i) => mel(k.poignet, k.retro, i / 4)); };
const COQUES = ["#3E8AA0", "#C2452F", "#F2C21E", "#6A9A4A", "#8A7AB0"];
function retros(d: Donnees, T: number): ActeurM[] {
  const C = clics(d);
  return [-2, -1, 0, 1, 2].map((i) => {
    const n = i + 2, p: V3 = [RETRO[0] + i * 1.75, Y, RETRO[2]], nom = (["facteur", "mere", "garcon", "perle", null] as const)[n], ech = nom ? ECH[nom] : 0.98, k = lisse(borne((T - C[n] + 0.12) / 0.2)), sur = k * (1 + 0.12 * Math.exp(-Math.max(0, T - C[n]) * 9));
    const o: O = { bg: mixM([-0.1, 0.1, -0.2], [retro()[0], -0.12, -1.5], sur), tete: [0.22 * k, 0.12 * k, 0], plus: (L, sq) => { retroviseur(L, sq, COQUES[n]); } }, f = k > 0.6 ? F("bas", "haut", "sourire", [0.15, 0]) : FACE.calme;
    return nom ? pers(T, nom, p, f, o) : hab(T, "voisin5", 10, p, f, { ...o, ech });
  });
}
/** Le petit lève son miroir trop haut ; un doigt le lui baisse. */
export const DUO: V3 = [1.7, Y, 24.4];
function tropHaut(d: Donnees, T: number): ActeurM[] {
  const k = K(d), monte = k01(T, deb(d, "RET-3") - 0.1, k.pas - 0.25), baisse = k01(T, k.pas - 0.05, k.haut + 0.15), h = monte * (1 - baisse), PE: V3 = [DUO[0] + 0.72, Y, DUO[2] - 0.1], ME: V3 = [DUO[0] - 0.72, Y, DUO[2]];
  // la main du petit (gauche, vers la mère : +x local = −x monde)
  const main: V3 = [PE[0] - mel(0.3, 0.42, h), Y + mel(1.12, 1.98, h), PE[2] - mel(0.62, 0.4, h)], doigt = k01(T, k.pas - 0.45, k.pas - 0.05);
  const petit = perso("petit", PE, FACE_MER, saisir(PE, FACE_MER, ECH.petit, tenue(T, PE, FACE_MER, ECH.petit, 2, { tete: [0.2, mel(0.1, -0.24, h), 0] }), { g: main }, 1), h > 0.5 ? F("grand", "haut", "sourire", [0.1, -0.2]) : F("bas", "triste", "pince", [0.1, 0.2]), { ech: 0.64, plus: (L, sq) => { retroviseur(L, sq, "#F2C21E"); } });
  const touche: V3 = [main[0] - 0.05, main[1] + 0.46, main[2] - 0.04];
  return [pers(T, "mere", ME, doigt > 0.3 ? F("normal", "haut", "doux", [-0.3, 0.2]) : FACE.calme, { touche: ["petit"], d: doigt > 0.02 ? touche : undefined, kd: doigt * (1 - k01(T, k.haut + 0.35, k.haut + 0.7)), torse: 0.03 + 0.12 * doigt, tete: [-0.5 * doigt, 0.24 * doigt, 0] }), petit];
}
/** Trois vieux sur leurs bancs, face à la mer. */
function vieux(T: number): ActeurM[] {
  return BANCS.flatMap((b, i) => [-0.86, 0.86].map((dx, j) => {
    const n = i * 2 + j, p: V3 = [b[0] + dx, Y, b[2] - 0.02], e = 0.94 + 0.05 * (n % 3), q = respire(assisSur(T, ASSISE(), e, n, { bg: [-0.85, -0.14, -0.85], bd: [-0.85, -0.14, -0.85] }), T, n); q.tete = [0.1 * Math.sin(T * 0.8 + n), -0.03, 0];
    return habitant(`v${n}`, [4, 8, 0, 9, 8, 4][n], p, FACE_MER, q, [FACE.sourit, FACE.doux, FACE.loin][n % 3], { ech: e, assise: true, posture: "assis" } as Partial<ActeurM>);
  }));
}
/** La table du soir : douze, tous du même côté. */
export const MONDE_TABLE: Array<Nom | number> = [10, 6, "facteur", 7, "perle", "mere", "garcon", "lou", "glacier", 9, 5, 4];
/** Où est le plat (monde) : il passe de main en main, une place toutes les 0,62 s. */
export function platA(d: Donnees, T: number): { p: V3; x: number } {
  const u = (T - deb(d, "TAB-1") + 0.5) / 0.62, i = Math.floor(u), k = lisse(borne((u - i - 0.35) / 0.65)), x = xDineur(0) + borne(i + k, 0, 10.5) * TABLE.pas;
  return { x, p: [x + 0.0, TABLE.y + TABLE.h + 0.16 + 0.12 * Math.sin(PI * k), TABLE.zd - 0.98] };
}
function dineurs(d: Donnees, T: number): ActeurM[] {
  const k = K(d), P = platA(d, T);
  return MONDE_TABLE.map((m, i) => {
    const nom = typeof m === "string" ? m : null, ech = nom ? ECH[nom] : 0.95, e = nom === "garcon" || nom === "lou" ? 0.8 : ech, p: V3 = [xDineur(i), TABLE.y, TABLE.zd], n = i * 1.9, dx = P.x - p[0];
    let q = assisSur(T, 0.5, e, n, { bg: [-1.0 + 0.1 * Math.max(0, Math.sin(T * 2.3 + n)), -0.24, -1.15], bd: [-1.0 - 0.25 * Math.max(0, Math.sin(T * 2.9 + n)), -0.24, -1.15 - 0.3 * Math.max(0, Math.sin(T * 2.9 + n))] });
    q.tete = [0.1 * Math.sin(T * 0.8 + n), 0.05, 0]; q = respire(q, T, n);
    // le plat : celui qui donne le tient par le bord proche (main d = +x du monde), celui qui reçoit par l'autre bord (main g) ; au milieu, à deux mains
    const a = Math.abs(dx), pres = 1 - lisse(borne((a - 0.95) / 0.3)), loin = 1 - lisse(borne((a - 0.1) / 0.4)), bord = lisse(borne(a / 0.8)), hy = P.p[1] + 0.2;
    if (pres > 0.02) {
      const kd = dx >= 0 ? pres : loin, kg = dx >= 0 ? loin : pres;
      if (kd > 0.02) q = saisir(p, FACE_MER, e, q, { d: [P.p[0] + (dx > 0 ? mel(0.3, -0.3, bord) : 0.3), hy, P.p[2] + 0.06] }, kd);
      if (kg > 0.02) q = saisir(p, FACE_MER, e, q, { g: [P.p[0] - (dx < 0 ? mel(0.3, -0.3, bord) : 0.3), hy, P.p[2] + 0.06] }, kg);
      q.tete = [borne(-dx, -1, 1) * 0.4 * pres, 0.05 + 0.09 * pres, 0];
    }
    let f: Face = [FACE.sourit, FACE.doux, FACE.rit, FACE.calme][i % 4], ouv: 0 | 1 | 2 = 0;
    const demande = T > deb(d, "TAB-3") - 0.05, moi = nom === "garcon", maman = nom === "mere";
    if (demande) { if (moi) { ouv = dit(d, T, 1, 218, 222); f = F("grand", "haut", "ferme", [0, 0.05]); q.tete = [0.12, -0.06, 0.06]; } else { f = T > k.quoi ? F("normal", "inquiet", "ferme", [0, 0.1]) : FACE.calme; q.tete = [q.tete![0] * 0.4, 0.16 * k01(T, k.quoi - 0.2, k.quoi + 0.2), 0]; } if (maman && T >= k.personne - 0.05) { ouv = dit(d, T, 1, 224, 226); f = F("bas", "inquiet", "ferme"); } }
    const opt = { ech: e, assise: true, posture: "assis", ouv } as Partial<ActeurM>;
    return nom ? perso(nom, p, FACE_MER, q, f, opt) : habitant(`d${i}`, m as number, p, FACE_MER, q, f, { ...opt, ech: e });
  });
}

// ------------------------------------------------------------------ Qui est à l'image
export function jeu(d: Donnees, T: number): ActeurM[] {
  const s = H.seg(d, T);
  switch (s) {
    case "OUV-3": return [...foule(T, true, { x0: -4 }), garcon0(d, T, s)];
    case "OUV-1": case "OUV-2": case "OUV-4": case "OUV-5": case "OUV-6": case "OUV-7": case "OUV-8": case "OUV-9": case "OUV-10": case "OUV-11": return [garcon0(d, T, s), ...foule(T, true)];
    case "VIL-1": return [];
    case "VIL-2": return vieux(T);
    case "VIL-3": return baigneurs(T);
    case "VIL-4": case "VIL-5": return [];
    case "MAI-1": return [arrose(T)];
    case "GLA-1": case "GLA-2": return glaces(d, T);
    case "ECO-1": case "ECO-2": case "ECO-3": return classe(d, T, s);
    case "RUE-1": case "RUE-2": return [];
    case "RUE-3": return bonneNuit(d, T);
    case "RET-1": return retros(d, T);
    case "RET-2": return miroirProche(d, T);
    case "RET-3": return tropHaut(d, T);
    case "RET-4": return devantPanneau(T);
    case "OUB-1": return bancVide(T);
    case "TAB-1": case "TAB-2": case "TAB-3": case "TAB-4": case "TAB-5": return dineurs(d, T);
    case "FET-1": return [...fanfare(T), ...foule(T, false, { x0: 3 })];
    case "FET-2": return [garconFete(d, T, s), ...fanfare(T), ...foule(T, false)];
    case "FET-3": return [garconFete(d, T, s), ...foule(T, false)];
    case "FET-4": return [maman(T)];
    default: return [garconFete(d, T, s), ...foule(T, false)];
  }
}
export const qui = (A: ActeurM[], id: string): ActeurM => A.find((a) => a.id === id) ?? A[0];

/** Devant les cabanes : on lit, on se sèche, face aux vagues. */
function baigneurs(T: number): ActeurM[] {
  const y = (z: number) => 0.05 * z;
  return [[4.3, 12.4, 3], [8.0, 12.0, 9], [11.4, 12.5, 11]].map(([x, z, i], n) => hab(T, `b${n}`, i, [x, y(z), z], [FACE.sourit, FACE.loin, FACE.rit][n], { ech: n === 2 ? 0.68 : 0.96, bg: n === 1 ? G.hanche() : undefined, bd: n === 0 ? [-2.2, -0.25, -2.0] : n === 2 ? [-2.6, 0.75 + 0.2 * Math.sin(T * 8), -0.3] : undefined }));
}
/** Une voisine arrose ses fleurs, devant sa façade. */
export const VOISINE: V3 = [-2.55, Y, 38.55];
const arrose = (T: number): ActeurM => hab(T, "voisine", 9, VOISINE, FACE.doux, { ech: 0.96, ry: FACE_MER, bg: G.hanche(), tete: [0.1 * Math.sin(T), 0.02, 0] });
/** La main levée de RET-2 : on est derrière l'épaule du garçon ; dans le miroir, ses pieds. */
function miroirProche(d: Donnees, T: number): ActeurM[] {
  const a = deb(d, "RET-2"), p: V3 = [RETRO[0], Y, RETRO[2]];
  return [pers(T, "garcon", p, F("bas", "haut", "doux", [0.15, 0.1]), { bg: [-1.5 + 0.02 * Math.sin(T * 3), 0.2, -0.9], tete: [0.22, 0.14, 0], plus: (L, sq) => { const M = retroviseur(L, sq, "#F2C21E"); pq(L, [0, 0.03, 0.183], [0.37, 0.235], texReflet((T - a) * 9), { M, r: [0, 0, PI], rug: 0.3 }); } })];
}
/** Deux lecteurs devant le panneau de la règle, de dos. */
function devantPanneau(T: number): ActeurM[] {
  return [pers(T, "garcon", [PANNEAU[0] + 1.75, Y, PANNEAU[2] + 2.0], FACE.calme, { regard: [PANNEAU[0], Y + 2.4, PANNEAU[2]], ry: FACE_MER + 0.35 }), pers(T, "lou", [PANNEAU[0] - 1.7, Y, PANNEAU[2] + 2.2], FACE.calme, { regard: [PANNEAU[0], Y + 2.4, PANNEAU[2]], ry: FACE_MER - 0.35 })];
}
/** Le banc du soir : une place vide à côté d'elle, une casquette pliée. */
function bancVide(T: number): ActeurM[] {
  const p: V3 = [BANC_SOIR[0] - 0.72, Y, BANC_SOIR[2] - 0.02], e = 0.94, q = respire(assisSur(T, ASSISE(), e, 1, { bg: [-0.8, -0.2, -0.95], bd: [-0.8, -0.2, -0.95] }), T, 1); q.tete = [0.06 * Math.sin(T * 0.7), 0.02 + 0.06 * Math.sin(T * 0.5), 0.05];
  return [habitant("veuve", 4, p, FACE_MER, q, F("normal", "triste", "doux", [0, -0.1]), { ech: e, assise: true, posture: "assis", figurant: false } as Partial<ActeurM>)];
}
/** Maman, minuscule, assise sur ses rochers, face au large. */
function maman(T: number): ActeurM {
  const p: V3 = [ROCHER_MERE[0], ROCHER_MERE[1], ROCHER_MERE[2] - 0.2], q = respire(assisSur(T, 0.55, ECH.mere, 0, { bg: [-0.8, -0.16, -0.9], bd: [-0.8, -0.16, -0.9] }), T, 0); q.tete = [0.05 * Math.sin(T * 0.5), 0.0, 0]; q.torse = 0.08;
  return perso("mere", p, FACE_MER, q, F("normal", "triste", "ferme", [0, -0.1]), { assise: true, posture: "assis" } as Partial<ActeurM>);
}
void epaule; void mixP; void t;
export type { Seg };
