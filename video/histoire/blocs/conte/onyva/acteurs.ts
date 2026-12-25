/** Humour-on-y-va — qui est là, à chaque plan : poses, visages, regards. Fonctions PURES du temps. */
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { brasCroises } from "../gps/fleche";
import { assisSur, bond, flechit, jambeVers, mixP, parcouru, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { COULOIRS, CONSOLE_Z, EA, E, EP, ES, ET, FAUTEUIL, H_FAUT, H_SIEGE, J_JOUE, J_TONTON, PAPA12, PAPA3, PAPA3D, PAPA9, REHAUSSE, RV, SAL1, SAL9, TONTON12, cuisson, f, lent, parle, placePapa, planDe, poignee, t, vp, type Couloir, type Donnees, type Plan } from "./histoire";
import { ANC, BUT_Z, ETAL, H_TAB, RUE } from "./lieux";
import { ANCIEN, BONNET, BONNETS, CREME, ECHARPE, JAUNE, JAUNE_O, MANTEAUX, PAPA, PAPA_M, PEAUX, TONTON, TONTON_M, salomeS } from "./styles";
import { texHier } from "./toile";

const N = false as const;
type Sq = ReturnType<typeof squelette>;
type Ctx = { d: Donnees; T: number; p: Plan; e: ReturnType<typeof E> };
const J0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4, r?: V3) => bx(L, p, s, c, k, r, M, undefined, N);
const h = (T: number, w: number, g = 0) => Math.sin(T * w + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Paupières : elles descendent, restent, remontent (jamais en une image). */
function cligne(y: Face["yeux"], T: number, g: number): Face["yeux"] { if (y !== "normal" && y !== "grand") return y; const u = (T + g) % 3.7; return u > 0.32 ? y : u < 0.09 || u > 0.23 ? "plisse" : "ferme"; }
function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) J0(L, [-0.12 + i * 0.08, -0.525, 0.03], [0.07, 0.09, 0.26], peau, "peau", C); }
/** Index pointé dans l'axe du bras : au BORD du poing, trois doigts repliés, pouce couché. */
function index(L: ListeO, C: M4, peau: string): void { const M = tr(C, [0, -0.42, 0], [PI / 2, 0, 0]); J0(L, [0, 0, 0], [0.33, 0.37, 0.34], peau, "peau", M); J0(L, [0, 0.125, 0.31], [0.11, 0.105, 0.34], peau, "peau", M); for (let i = 0; i < 3; i++) J0(L, [0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13], peau, "peau", M); J0(L, [0.17, 0.09, 0.08], [0.08, 0.1, 0.24], peau, "peau", M, [0.35, 0, 0]); }

// ------------------------------------------------------------------ Les vêtements d'hiver
/** LA doudoune : des bourrelets jaunes partout. `gonfle` 1 = normale. */
export function doudoune(L: ListeO, sq: { torse: M4; bassin: M4; brasG: M4; coudeG: M4; brasD: M4; coudeD: M4 }, gonfle = 1): void {
  const g = gonfle, S = (M: M4, p: V3, s: V3, c = JAUNE) => sp(L, p, s, c, "lisse", undefined, M);
  ([[0.08, 1.46], [0.32, 1.5], [0.56, 1.44], [0.79, 1.3]] as const).forEach(([y, l]) => S(sq.torse, [0, y, 0.02], [l * g, 0.36, 1.1 * g])); S(sq.bassin, [0, -0.1, 0.02], [1.5 * g, 0.36, 1.14 * g]); S(sq.torse, [0, 0.98, 0], [1.02, 0.28, 0.92], JAUNE_O);
  J0(L, [0, 0.42, 0.55 * g], [0.09, 0.94, 0.06], CREME, "tissu", sq.torse); J0(L, [0.02, 0.86, 0.6 * g], [0.07, 0.13, 0.05], "#D8372E", "metal", sq.torse); for (const s of [-1, 1]) J0(L, [s * 0.4 * g, 0.2, 0.49 * g], [0.3, 0.06, 0.06], JAUNE_O, "tissu", sq.torse, [0, s * 0.35, s * 0.2]);
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as const) { S(b, [0, 0.02, 0], [0.66 * g, 0.36, 0.66 * g]); S(b, [0, -0.21, 0], [0.64 * g, 0.34, 0.64 * g]); S(c, [0, 0, 0], [0.6 * g, 0.34, 0.6 * g]); S(c, [0, -0.2, 0], [0.56 * g, 0.3, 0.56 * g]); cy(L, [0, -0.335, 0], [0.45, 0.09, 0.46], JAUNE_O, "laine", undefined, c, undefined, N); }
}
export function bonnet(L: ListeO, H: M4, c: string, c2: string, saut = 0): void { J0(L, [0, 0.98, -0.02], [0.96, 0.36, 0.96], c, "laine", H); for (let i = 0; i < 5; i++) J0(L, [-0.38 + i * 0.19, 0.98, 0.466], [0.05, 0.3, 0.02], c2, "laine", H); J0(L, [0, 0.82, -0.02], [1.02, 0.18, 1.02], c2, "laine", H); sp(L, [0, 1.36 + 0.12 * saut, -0.02 - 0.05 * saut], [0.5, 0.5, 0.5], c2, "laine", undefined, H); }
/** L'écharpe : `k` 0 = remontée jusqu'au nez, 1 = grande ouverte autour du cou. */
function echarpe(L: ListeO, sq: Sq, k: number, T: number): void {
  const H = sq.tete, y = mel(0.13, -0.09, k), l = mel(1.02, 1.12, k); J0(L, [0, y, 0.02], [l, 0.34, l + 0.02], ECHARPE, "laine", H); J0(L, [0, y - 0.05, 0.02], [l + 0.03, 0.09, l + 0.05], "#FFF0D0", "laine", H); if (k < 0.9) J0(L, [0.3, y - 0.02, 0.55], [0.3, 0.3, 0.12], "#289C92", "laine", H, [0, 0, 0.2]);
  for (const s of k > 0.9 ? [-1, 1] : [1]) { const b = 0.05 * h(T, 2.1, s); J0(L, [s * 0.34, 0.5, 0.62], [0.26, 0.86, 0.08], ECHARPE, "laine", sq.torse, [-0.06 + b, 0, s * (0.05 + b)]); J0(L, [s * 0.36, 0.14, 0.635], [0.27, 0.12, 0.09], "#FFF0D0", "laine", sq.torse, [-0.06 + b, 0, s * (0.05 + b)]); }
}
/** Raquette de plage (tenue par le manche dans la main de `C`). */
function raquette(L: ListeO, C: M4): void { const M = tr(C, [0, -0.52, 0.06], [-1.25, 0, 0]); cy(L, [0, 0.16, 0], [0.09, 0.5, 0.09], "#8E5A2E", "bois", undefined, M, undefined, N); cy(L, [0, 0.72, 0], [0.7, 0.07, 0.76], "#EA4F38", "bois", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 0.72, 0], [0.56, 0.08, 0.62], "#FFD23A", "bois", [PI / 2, 0, 0], M, undefined, N); }
/** Petite tasse tenue. */
export function tasseEnMain(L: ListeO, M: M4, c = "#FFF6E4"): void { cy(L, [0, 0.06, 0.12], [0.23, 0.24, 0.23], c, "lisse", undefined, M, undefined, N); cy(L, [0, 0.183, 0.12], [0.18, 0.01, 0.18], "#5A3420", "lisse", undefined, M, undefined, N); J0(L, [0.15, 0.06, 0.12], [0.09, 0.13, 0.04], c, "lisse", M); }

// ------------------------------------------------------------------ Les gens
type OS = Partial<ActeurM> & { sans?: boolean; ech?: number; echarpe?: number; tete?: "nue"; index?: "g" | "d"; raq?: boolean; rx?: number; cuit?: number; gonfle?: number; saut?: number; tenu?: (L: ListeO, sq: Sq) => void };
function salome(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OS = {}): ActeurM {
  const { sans, echarpe: ek = 1, tete, index: ix, raq, cuit, gonfle, saut = 0, ech: _e, tenu, ...r } = o, q = cuit ?? cuisson(c.d, c.T), st: Style = sans ? salomeS(q) : { ...salomeS(q), tenue: "pull", haut: JAUNE, c2: JAUNE_O }, ou = r.ouv ?? (ek > 0.5 ? parle(c.d, c.T, "salome") : 0);
  void _e; const tx: NonNullable<Face["traits"]> = ["cils", ...(q > 0.34 ? (["joues"] as const) : []), ...(q > 0.62 ? (["sueur"] as const) : []), ...(face.traits ?? [])];
  // dans la doudoune, les bras ne touchent plus le corps
  const gb = (m: Mb): Mb => (sans ? m : [m[0], Math.max(m[1] ?? 0, m[0] < -1.7 ? (m[1] ?? 0) : 0.3), m[2] ?? 0]), po: Pose = r.etat?.touche ? pose : { ...pose, bg: gb(pose.bg), bd: gb(pose.bd) };
  return acteur("salome", p, ry, ES, po, st, { ...face, yeux: cligne(face.yeux, c.T, 0.9), traits: tx }, { ...r, ouv: ou, plus: (L, sq, T) => {
    if (!sans) doudoune(L, sq, (gonfle ?? 1) * (1 + 0.012 * h(T, 3.1))); if (tete !== "nue") { bonnet(L, sq.tete, BONNET, CREME, saut); echarpe(L, sq, ek, T); } if (ix !== "g") doigts(L, sq.coudeG, st.peau); if (ix !== "d") doigts(L, sq.coudeD, st.peau); if (ix) index(L, ix === "g" ? sq.coudeG : sq.coudeD, st.peau);
    if (sans) { J0(L, [0.02, 0.6, 0.275], [0.16, 0.34, 0.02], "#FFE03A", "mat", sq.torse, [0, 0, 0.5]); J0(L, [-0.06, 0.4, 0.275], [0.16, 0.34, 0.02], "#FFE03A", "mat", sq.torse, [0, 0, 0.5]); } if (raq) raquette(L, sq.coudeD); tenu?.(L, sq); r.plus?.(L, sq, T);
  } });
}
type OP = Partial<ActeurM> & { manteau?: boolean; index?: "g" | "d"; croise?: number; tasse?: "g" | "d"; rx?: number; rouge?: number; id?: string };
function papa(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OP = {}): ActeurM {
  const { manteau, index: ix, croise = 0, tasse, rouge = 0, ...r } = o, st = manteau ? { ...PAPA_M, peau: rouge > 0.5 ? "#E08A62" : PAPA.peau } : PAPA, a = acteur("papa", p, ry, EP, pose, st, { ...face, yeux: cligne(face.yeux, c.T, 2.2), traits: ["moustache", ...(rouge > 0.5 ? (["joues", "sueur"] as const) : []), ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "papa"), plus: (L, sq, T) => {
    // chemise à carreaux
    if (!manteau) for (const s of [-1, 1]) { for (const x of [0.2, 0.36]) J0(L, [s * x, 0.5, 0.262], [0.045, 0.96, 0.012], "#F6D8C0", "tissu", sq.torse); for (const y of [0.2, 0.44, 0.68]) J0(L, [s * 0.26, y, 0.264], [0.4, 0.04, 0.012], "#8A1E22", "tissu", sq.torse); }
    if (ix !== "g") doigts(L, sq.coudeG, st.peau); if (ix !== "d") doigts(L, sq.coudeD, st.peau); if (ix) index(L, ix === "g" ? sq.coudeG : sq.coudeD, st.peau); if (tasse) tasseEnMain(L, tr(paume(sq, tasse), [0, 0, 0.02], [PI / 2, 0, 0]), "#E8504A"); r.plus?.(L, sq, T);
  } });
  return croise > 0.001 ? { ...a, sq: brasCroises(a.sq as Sq, croise, { z: 0.05 }) } : a;
}
function tonton(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OP = {}): ActeurM {
  const { manteau, index: ix, croise = 0, tasse, rouge = 0, ...r } = o, st = manteau ? TONTON_M : TONTON, a = acteur("tonton", p, ry, ET, pose, rouge > 0.5 ? { ...st, peau: "#E88E6A" } : st, { ...face, yeux: cligne(face.yeux, c.T, 3.1), traits: ["lunettes", ...(rouge > 0.5 ? (["joues", "sueur"] as const) : []), ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "tonton"), plus: (L, sq, T) => {
    // gilet sans manches et gros chaussons
    if (!manteau) { for (const s of [-1, 1]) J0(L, [s * 0.33, 0.5, 0.015], [0.42, 0.98, 0.64], "#3E8A5A", "laine", sq.torse); J0(L, [0, 0.5, -0.2], [1.0, 0.98, 0.24], "#3E8A5A", "laine", sq.torse); for (const s of [-1, 1]) J0(L, [s * 0.33, 0.3, 0.338], [0.36, 0.09, 0.02], "#F2C24A", "laine", sq.torse); }
    for (const P of [sq.piedG, sq.piedD]) { sp(L, [0, 0.0, 0.16], [0.52, 0.28, 0.62], "#E8504A", "laine", undefined, P); sp(L, [0, 0.12, 0.34], [0.2, 0.2, 0.2], "#FFF6E4", "laine", undefined, P); }
    if (ix !== "g") doigts(L, sq.coudeG, st.peau); if (ix !== "d") doigts(L, sq.coudeD, st.peau); if (ix) index(L, ix === "g" ? sq.coudeG : sq.coudeD, st.peau); if (tasse) tasseEnMain(L, tr(paume(sq, tasse), [0, 0, 0.02], [PI / 2, 0, 0])); r.plus?.(L, sq, T);
  } });
  return croise > 0.001 ? { ...a, sq: brasCroises(a.sq as Sq, croise, { z: 0.08 }) } : a;
}
const BLANC = "#ECE8DE", BLANC2 = "#D6D0C2", DUF = "#D8372E";
/** Le petit duffle-coat de CE1 : trop court d'une vingtaine d'années. */
export function duffle(L: ListeO, sq: { torse: M4; brasG: M4; brasD: M4 }): void { J0(L, [0, 0.73, 0.0], [1.06, 0.56, 0.64], DUF, "laine", sq.torse); J0(L, [0, 0.46, 0], [1.08, 0.06, 0.66], "#A8241E", "laine", sq.torse); for (const s of [-1, 1]) { J0(L, [s * 0.27, 0.56, 0.33], [0.24, 0.16, 0.03], "#B82A24", "laine", sq.torse); J0(L, [0, -0.13, 0], [0.5, 0.5, 0.5], DUF, "laine", s > 0 ? sq.brasG : sq.brasD); J0(L, [0, -0.38, 0], [0.52, 0.07, 0.52], "#A8241E", "laine", s > 0 ? sq.brasG : sq.brasD); } J0(L, [0, 0.93, -0.3], [0.8, 0.3, 0.24], DUF, "laine", sq.torse, [0.3, 0, 0]); }
function ancien(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { sans?: boolean; tasse?: boolean; index?: "g" | "d"; barbe?: number; rx?: number } = {}): ActeurM {
  const { sans, tasse, index: ix, barbe = 0, ...r } = o;
  return acteur("ancien", p, ry, EA, pose, sans ? ANCIEN : { ...ANCIEN, acc: ["sac"] }, { ...face, yeux: cligne(face.yeux, c.T, 1.6), traits: ["rides", ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "ancien"), plus: (L, sq, T) => {
    if (!sans) duffle(L, sq); bonnet(L, sq.tete, "#2E6AB8", "#F2B83A");
    // la barbe : moustache, joues, puis elle descend jusqu'à la ceinture
    const H = sq.tete, b = 0.05 * h(T, 1.9) - 0.5 * barbe; for (const s of [-1, 1]) { J0(L, [s * 0.15, 0.285, 0.44], [0.27, 0.08, 0.07], BLANC, "laine", H, [0, 0, s * -0.16]); J0(L, [s * 0.35, 0.14, 0.4], [0.14, 0.34, 0.1], BLANC2, "laine", H); }
    const B = tr(H, [0, 0.07, 0.43], [b, 0, 0]); [[0, 0.76, 0.3, 0.16], [-0.27, 0.68, 0.32, 0.17], [-0.54, 0.54, 0.32, 0.15], [-0.8, 0.36, 0.3, 0.13], [-1.0, 0.18, 0.2, 0.1]].forEach(([y, l, hh, z], i) => J0(L, [0.01 * i, y - 0.06, 0.02], [l, hh, z], i % 2 ? BLANC2 : BLANC, "laine", B)); for (let i = 0; i < 4; i++) J0(L, [-0.2 + i * 0.13, -0.4, 0.1], [0.04, 0.6 - 0.12 * Math.abs(i - 1.5), 0.03], BLANC2, "laine", B);
    if (ix !== "g") doigts(L, sq.coudeG, ANCIEN.peau); if (ix !== "d") doigts(L, sq.coudeD, ANCIEN.peau); if (ix) index(L, ix === "g" ? sq.coudeG : sq.coudeD, ANCIEN.peau); if (tasse) tasseEnMain(L, tr(paume(sq, "d"), [0, 0, 0.02], [PI / 2, 0, 0])); r.plus?.(L, sq, T);
  } });
}
const POILS = ["#3A2218", "#8A4E2A", "#1E1418", "#D89A3E", "#5A3420", "#B8542E"];
/** Un des quarante, version détaillée (premier rang). */
function gosse(c: Ctx, i: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { ech?: number; rx?: number } = {}): ActeurM {
  const { ech = 0.64, ...r } = o, st: Style = { peau: PEAUX[i % 6], poil: POILS[i % 6], coupe: (["court", "couettes", "boucles", "carre"] as const)[i % 4], iris: "#4A3426", tenue: "manteau", haut: MANTEAUX[(i * 3 + 1) % 10], bas: ["#3A4A7A", "#5A4A6A", "#4A5A4A"][i % 3], pied: ["#E8443A", "#2E6AB8", "#F2B83A"][i % 3], c2: BONNETS[(i + 2) % 8], c3: BONNETS[(i * 3 + 1) % 8], acc: ["echarpe"] };
  return acteur(`e${i}`, p, ry, ech, pose, st, { ...face, yeux: cligne(face.yeux, c.T, i * 0.7), traits: ["joues"] }, { figurant: true, ...r, plus: (L, sq, T) => { bonnet(L, sq.tete, BONNETS[(i * 3 + 1) % 8], BONNETS[(i + 4) % 8]); r.plus?.(L, sq, T); } });
}

// ------------------------------------------------------------------ Gestes
const PEND: Mb = [0.05, 0.12, -0.12];
/** Debout, semelles au sol. */
const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, d = 0, g = 0): Pose => { const b: Pose = { ...debout(T, g), y: -0.015, ...haut }; return respire(d > 0.004 ? flechit(p, ry, ech, plante(p, ry, ech, b), d) : plante(p, ry, ech, b), T, g, 0); };
const bras = (a: Mb, b: Mb, k: number): Mb => mixM(a, b, lisse(borne(k)));
const nez = (sq: Sq): V3 => pt(sq.tete, [0, 0.4, 0.4]);
/**
 * LE geste de papa : la main presque sur la porte. `k` 0 = bras le long du corps, 1 = les doigts TOUCHENT la poignée ; « presque » = 0,8, et ça ne va jamais plus loin.
 * Reprise partout (image 0, les trois « bon », la poignée, le jardin).
 */
const PRESQUE = 0.8;
function presque(C: Couloir, p: V3, ry: number, base: Pose, k: number, T: number, ech = EP): Pose { const g = poignee(C), hes = 0.035 * h(T, 2.4), loin: V3 = [g[0] - 0.2, g[1] + 0.16 + hes, g[2] + 0.52], but: V3 = [g[0] - 0.04, g[1] + 0.1, g[2] + 0.13]; return saisir(p, ry, ech, base, { g: m3(loin, but, borne((k - PRESQUE) / (1 - PRESQUE))) }, borne(k / PRESQUE)); }
/** Papa, planté devant la porte. */
function papaPorte(c: Ctx, C: Couloir, k: number, face: Face, o: OP & { ry?: number; haut?: Partial<Pose>; vers?: V3 } = {}): ActeurM { const { ry = 0.5, haut, vers, ...r } = o, p = placePapa(C), b = tient(c.T, p, ry, EP, { bd: [-0.1, 0.12, -0.35], tete: vers ? regarde(p, ry, EP, vers) : [-ry * 0.8, 0.02, 0], ...haut }); return papa(c, p, ry, presque(C, p, ry, b, k, c.T), face, r); }
/** Rire : tout le buste secoue. */
const rit = (T: number, a = 1): Partial<Pose> => ({ torse: -0.1 * a + 0.05 * a * h(T, 13), roulis: 0.02 * h(T, 6.5) });
/** Elle coule le long du mur : de debout (0) à assise par terre, jambes devant (1). */
function coule(T: number, p: V3, k: number): Pose {
  const y = mel(-0.05, -0.75, k), b: Pose = { ...debout(T), y, torse: mel(-0.06, 0.02, k), tete: [0.1 * h(T, 1.7), mel(-0.12, 0.2, k), 0.12 * h(T, 1.3) + 0.1 * k], bg: [mel(-0.35, 0.1, k), mel(0.7, 0.42, k), -0.25], bd: [mel(-0.3, 0.1, k), mel(0.75, 0.46, k), -0.25] };
  const sq = squelette(p, 0, b, ES), dz = mel(0.14, 0.72, lisse(k)), pied = (s: number): V3 => [p[0] + s * mel(0.24, 0.32, k), p[1], p[2] + dz];
  return { ...b, jg: jambeVers(sq, "g", pied(1)), jd: jambeVers(sq, "d", pied(-1)), pg: mel(0, -0.5, k01(k, 0.6, 1)), pd: mel(0, -0.5, k01(k, 0.6, 1)) };
}
/** Hauteur des mains autour d'une claque : au contact à `a` (première image du plan), rebond ; puis la suivante se prépare et retombe pile à la coupe `b`. */
const claque = (T: number, a: number, b: number): number => { const u = T - a, v = (T - (b - 0.66)) / 0.66; return (u >= 0 && u < 0.6 ? 0.3 * Math.sin((PI * u) / 0.6) * Math.exp(-u) : 0) + (v > 0 && v < 1 ? 0.44 * Math.sin(PI * v ** 1.15) : 0); };
/** Les mains sur les genoux (assis) ou les cuisses (debout). */
const surCuisses = (p: V3, assis: boolean, y: number, pose: Pose, ech = EP): Pose => { const c = (s: number): V3 => (assis ? [p[0] + s * 0.3 * ech, H_FAUT + 0.42 + y, p[2] + 0.42] : [p[0] + s * 0.42 * ech, 0.98 * ech + y, p[2] + 0.36 * ech]); return saisir(p, 0, ech, pose, { g: c(1), d: c(-1) }, 1); };

// ------------------------------------------------------------------ Les plans
const S2: V3 = [-0.62, 0, 1.25], S3: V3 = [-0.75, 0, 1.0], ST: V3 = [3.22, 0, -3.55], DX3 = COULOIRS.entree.dx + 0.95 - PAPA3D[0], DZ3 = COULOIRS.entree.zp + 1.5 - PAPA3D[2];
export const DEC3: V3 = [DX3, 0, DZ3];
const KID2: V3 = [0.42, 0.62, 1.0];
/** Salomé à côté du fauteuil : même place dans les trois « bon ». */
const SAL3: V3 = [-1.66, 0, 0.25];
export const SAL8: V3 = [0.98, 0, -0.9], ANC8: V3 = [-1.0, 0, -0.55];
type Fn = (c: Ctx) => ActeurM[];
const papasAuFond = (c: Ctx, o: { k?: number; rire?: boolean } = {}): ActeurM[] => { const C = COULOIRS.entree, T = c.T, r = o.rire !== false; return [papaPorte(c, C, o.k ?? PRESQUE, F("joie", "haut", r ? "rire" : "sourire"), { ouv: r ? (h(T, 13) > 0 ? 2 : 1) : undefined, haut: r ? rit(T) : {} }), tonton(c, ST, -0.45, tient(T, ST, -0.45, ET, { ...rit(T + 0.4), tete: [-0.1, 0.0, 0], bg: [-0.35, 0.2, -1.0], bd: [-0.5, 0.05, -1.3] }, 0, 1), F("joie", "haut", "rire"), { ouv: h(T + 0.4, 13) > 0 ? 2 : 1 })]; };

const PLANS: Partial<Record<Plan, Fn>> = {
  // 1. Y'A TROIS HEURES
  s1p1: (c) => { const u = borne(0.1 + c.T / 1.2), k = 1 - (1 - u) ** 1.7; return [salome(c, SAL1, 0, coule(c.T, SAL1, k), F(c.T < 0.5 ? "grand" : "plisse", "triste", "o", [0, 0.1]), { echarpe: 0.12 * k, etat: { glisse: true }, saut: 0.5 * h(c.T, 12) * (1 - u) }), ...papasAuFond(c)]; },
  s1p2: (c) => [salome(c, SAL1, 0, coule(c.T, SAL1, 1), F("plisse", "triste", "o"), { echarpe: 0.12, etat: { glisse: true } }), ...papasAuFond(c)],
  s1p3: (c) => { const a = c.e.c("s1p3"), k = k01(c.T, a + 0.1, a + 0.5), p = coule(c.T, SAL1, 1); return [salome(c, SAL1, 0, { ...p, tete: [mel(0.1, -0.28, k), mel(0.2, -0.22, k), 0.1 * h(c.T, 1.3)], bd: bras(p.bd, [-0.75, 0.5, -0.5], k) }, F("plisse", "triste", "triste", [mel(0, -0.4, k), 0.4 * k]), { echarpe: 0.82, etat: { glisse: true } }), ...papasAuFond(c)]; },
  // 2. JE CUIS, LÀ
  s2p1: (c) => { const { T, e } = c, m = fen(T, e.montreM - 0.22, e.montreM + 0.05, e.montreB - 0.4, e.montreB - 0.1), b = fen(T, e.montreB - 0.3, e.montreB, e.montreB + 0.42, e.montreB + 0.72), po = tient(T, S2, 0.08, ES, { tete: [0.05, 0.02 - 0.1 * b, 0.05 * h(T, 2.2)], bg: bras([-0.2, 0.42, -0.35], [-0.6, 0.12, -1.05], m), bd: bras(bras([-0.2, 0.42, -0.35], [-0.6, 0.12, -1.05], m), [-2.75, 0.24, -1.15], b) }, 0.04 * m); return [salome(c, S2, 0.08, po, F("normal", "inquiet", "triste", [0, 0]), { echarpe: 0.82, gonfle: 1 + 0.05 * sursaut(T, e.montreM, 16, 0.2), saut: sursaut(T, e.montreB, 15, 0.22) }), ...papasAuFond(c)]; },
  s2p2: (c) => { const { T, e } = c, k = k01(T, e.echarpe - 0.02, e.echarpe + 0.34), g = fen(T, e.echarpe - 0.32, e.echarpe - 0.02, e.echarpe + 0.4, e.echarpe + 0.75), q = fen(T, e.cuis - 0.3, e.cuis, e.cuis + 0.75, e.cuis + 1.1);
    const po = tient(T, S2, 0.08, ES, { tete: [0.04, mel(0.02, 0.05, q), 0.06 * h(T, 1.9)], bg: bras([-0.2, 0.42, -0.35], [-1.35, 0.15, mel(-1.9, -0.7, k)], g), bd: bras(bras([-0.2, 0.42, -0.35], [-1.35, 0.15, mel(-1.9, -0.7, k)], g), [-0.62, 0.62, -1.15], q) }, 0.05 * q);
    const kp = KID2, b = tient(T, kp, -0.42, 0.64, { tete: [-0.15, -0.1, 0.06 * h(T, 3)], bg: PEND }, 0, 2), tourne = 0.06 * h(T, 4.2); return [salome(c, S2, 0.08, po, F(q > 0.4 ? "plisse" : "normal", "triste", "triste", [0, 0]), { echarpe: mel(0.82, 1, k) }), gosse(c, 0, kp, -0.42, saisir(kp, -0.42, 0.64, b, { d: [kp[0] - 0.42, 2.34 + tourne, kp[2] + 0.28] }, 1), F("grand", "haut", "langue")), ...papasAuFond(c)]; },
  s2p3: (c) => { const { T, e } = c, C = COULOIRS.entree, a = e.raconte, k = 1 - k01(T, a - 0.02, a + 0.35), d = k01(T, a + 0.12, a + 0.5), p = placePapa(C), ry = mel(0.5, 0.75, d), b = tient(T, p, ry, EP, { torse: 0.06 * d, tete: [mel(-0.4, 0.1, d), 0.02 + 0.05 * h(T, 6) * d, 0.05 * h(T, 3)], bd: bras([-0.1, 0.12, -0.35], [-1.55 + 0.12 * h(T, 7), -0.05, -1.35], d) }); return [salome(c, SAL1, 0, tient(T, SAL1, 0, ES), F("plisse", "triste", "triste")), papa(c, p, ry, presque(C, p, ry, b, PRESQUE * mel(0.55, 1, k), T), F("grand", "haut", "sourire"), { index: "d" }), tonton(c, ST, -0.7, tient(T, ST, -0.7, ET, { tete: [-0.1, -0.02, 0.05 * h(T, 4)], torse: -0.05 + 0.03 * h(T, 12), bg: bras([-0.4, 0.2, -0.9], [-1.0, 0.5, -1.5], fen(T, a + 0.4, a + 0.75, a + 1.3, a + 1.6)), bd: [-0.55, 0.05, -1.35] }, 0, 1), F("joie", "haut", "rire"), { ouv: h(T, 12) > 0 ? 2 : 1 })]; },
  // 3. LES TROIS ÉTAPES
  s3p1: (c) => { const { T } = c, a = c.e.c("s3p1"), g = fen(T, a + 0.1, a + 0.45, a + 1.2, a + 1.6), p: V3 = [0.0, 0, 2.3], r: ActeurM[] = [salome(c, p, 0, tient(T, p, 0, ES, { tete: [0.25 * h(T, 1.8), 0, 0], bg: bras(PEND, [-1.15, 0.75, -0.35], g), bd: bras(PEND, [-1.15, 0.75, -0.35], g) }), F("normal", "plat", "triste"))];
    RUE.forEach(([x0, , z], i) => { const x = x0 + 1.025, q: V3 = [x - 0.55, 0.16, z + 0.62], ry = 0.42, b = tient(T, q, ry, 0.96, { ...rit(T + i, 0.6), tete: [-0.35, 0, 0.04 * h(T, 3, i)] }, 0, i); r.push(acteur(`par${i}`, q, ry, 0.96, saisir(q, ry, 0.96, b, { g: [x + 0.4, 1.62 + 0.04 * h(T, 2.4, i), z + 0.52] }, 1), { ...(i % 2 ? TONTON : PAPA), haut: ["#2EA86A", "#8A5AC8", "#F2862A"][i], poil: POILS[i], coupe: (["court", "chignon", "boucles"] as const)[i], tenue: "pull", carrure: 1 }, F("joie", "haut", "rire"), { figurant: true, ouv: h(T, 9, i) > 0 ? 2 : 1 })); const k: V3 = [x + 1.12, 0, z + 1.25]; r.push(gosse(c, i + 1, k, -0.15, { ...tient(T, k, -0.15, 0.64, { torse: 0.12, tete: [0.1, 0.3 + 0.05 * h(T, 1.6, i), 0.1], bg: [-0.2, 0.05, -0.05], bd: [-0.2, 0.05, -0.05] }, 0.05, i) }, F("plisse", "triste", "triste"))); }); return r; },
  s3p2: (c) => { const { T, e } = c, a = e.c("s3p2"), k = k01(T, a + 0.02, a + 0.34), y = mel(2.9, 2.1, k01(T, a + 0.35, a + 1.35)), ry = 0.32, b = tient(T, S3, ry, ES, { tete: [-0.15 + 0.12 * h(T, 1.6), 0.02, 0.04], bd: [-0.3, 0.4, -0.7] }); return [salome(c, S3, ry, saisir(S3, ry, ES, b, { g: [0.32, y, 1.28] }, k), F("normal", "plat", "triste", [0, 0]), { index: "g" })]; },
  s3p3: (c) => bon(c, 0), s3p4: (c) => bon(c, 1), s3p5: (c) => bon(c, 2),
  s3p6: (c) => { const { T } = c, a = c.e.pire, p: V3 = [0.02, 0, 0.75], k = k01(T, a, a + 0.4); return [salome(c, p, 0.12, tient(T, p, 0.12, ES, { torse: 0.1 * k, tete: [mel(0.4, -0.02, k), 0.06, 0.08 * k], bg: [-0.15, 0.32, -0.2], bd: bras([-0.15, 0.32, -0.2], [-0.95, 0.5, -1.2], fen(T, a + 0.25, a + 0.6, a + 1.0, a + 1.4)) }, 0.05), F("plisse", "triste", "triste", [0, 0])), ...papasAuFond(c)]; },
  // 4. QUARANTE
  s4p1: (c) => couloir40(c), s4p2: (c) => couloir40(c),
  // 5. L'ANCIEN
  s5p1: (c) => { const { T, e } = c, k = fen(T, e.cafe - 0.45, e.cafe - 0.1, e.cafe + 0.18, e.cafe + 0.5), p = ANC, b = assisSur(T, H_TAB, EA, 0, { bg: [-0.8, 0.12, -0.7], bd: bras([-1.0, -0.12, -1.2], [-1.38, -0.2, -1.75], k) }), s: V3 = [1.24, 0, 0.35]; return [ancien(c, p, 0.12, { ...respire(b, T, 1), tete: [0.12 * h(T, 1.1), mel(0.02, -0.16, k), 0.03 * h(T, 2)] }, F(k > 0.5 ? "ferme" : "normal", "doux", "sourire", [0, 0]), { tasse: true, posture: "assis" }), salome(c, s, -0.5, tient(T, s, -0.5, ES, { tete: [mel(0.1, -0.35, k01(T, e.c("s5p1") + 0.2, e.c("s5p1") + 0.7)), -0.04, 0.05 * h(T, 1.8)] }), F("grand", "haut", "o", [-0.3, 0.1]))]; },
  s5p2: (c) => { const { T, e } = c, a = e.c("s5p2"), k = k01(T, a + 0.04, a + 0.42), p = ANC, b = assisSur(T, H_TAB, EA, 0, { bg: [-0.8, 0.12, -0.7], bd: [-1.0, -0.12, -1.2] }), s: V3 = [1.24, 0, 0.35], pose = { ...respire(b, T, 1), tete: [mel(0.05, 0.42, k), -0.05, 0.04 * h(T, 2.2)] as [number, number, number] }; return [ancien(c, p, 0.12, saisir(p, 0.12, EA, pose, { g: [0.3, 2.02 + 0.04 * h(T, 5), -0.62] }, k), F("joie", "doux", "sourire"), { tasse: true, posture: "assis", index: "g" }), salome(c, s, -0.45, tient(T, s, -0.45, ES, { tete: [-0.45, -0.1 + 0.25 * k01(T, a + 0.5, a + 0.95) - 0.06, 0], bg: [-0.2, 0.32, -0.3] }), F("grand", "haut", "o", [-0.4, 0.2]))]; },
  s5p3: (c) => { const { T, e } = c, a = e.c("s5p3"), k = k01(T, a + 0.02, a + 0.36), bb = fen(T, e.barbe - 0.05, e.barbe + 0.3, e.barbe + 0.8, e.barbe + 1.15), p = ANC, b = assisSur(T, H_TAB, EA, 0, { bg: bras([-0.8, 0.12, -0.7], [-0.95, -0.28, -1.35], bb), bd: [-1.0, -0.12, -1.2] }), s: V3 = [1.2, 0, 0.6], ry = mel(-0.45, -0.15, k), po = tient(T, s, ry, ES, { tete: [mel(-0.3, 0.12, k), 0.02, 0.05 * h(T, 5)], bg: bras([-0.2, 0.32, -0.3], [-0.6, 0.7, -1.2], k) }); return [ancien(c, p, 0.12, { ...respire(b, T, 1), tete: [0.1, -0.06 * bb, 0.05 * h(T, 2.4)] }, F("joie", "doux", "sourire"), { tasse: true, posture: "assis", barbe: 0.34 * bb }), salome(c, s, ry, saisir(s, ry, ES, po, { d: [0.62, 1.58 + 0.04 * h(T, 7), 0.62] }, k), F("grand", "haut", "triste", [0, 0]), { index: "d" })]; },
  // 6. LA VILLE COULOIR
  s6p1: (c) => { const { T, e } = c, a = e.c("s6p1"), z = CONSOLE_Z, r: ActeurM[] = [], s: V3 = [1.42, 0, 0.55], g = fen(T, a + 0.1, a + 0.45, a + 0.9, a + 1.2), P: V3 = [-1.98, 0, z + 0.05], b = tient(T, P, 0.35, 0.66, { tete: [-0.1, -0.05, 0], bd: PEND }); r.push(salome(c, s, -0.18, tient(T, s, -0.18, ES, { tete: [0.1, 0.02, 0.05 * h(T, 2)], bg: PEND, bd: bras(PEND, [-1.1, 0.62, -0.4], g) }), F("normal", "plat", "triste")));
    r.push(gosse(c, 5, P, 0.35, saisir(P, 0.35, 0.66, b, { g: [-1.42, mel(1.95, 1.55, k01(T, a + 0.25, a + 0.85)), z + 0.3] }, 1), F("normal", "haut", "o"), { ech: 0.66, ouv: h(T, 9) > 0 ? 2 : 1, plus: (L, sq) => { const m = pt(sq.coudeG, [0, -0.52, 0.04]); tube(L, m, [m[0] + 0.5, m[1] + 0.2, m[2] - 0.55], 0.05, "#FFF0C0", "bois"); } }));
    [[-1.12, 0.35], [-0.32, 0.55], [0.42, 0.3]].forEach(([x, dz], i) => { const q: V3 = [x, 0, z + dz + 0.75], up = i === 1 ? fen(T, a + 0.3, a + 0.6, a + 1.1, a + 1.4) : 0.0; r.push(gosse(c, 7 + i, q, PI - 0.35 * (i - 1), { ...assisSur(T, 0.05, 0.56, i, { bg: [-0.7, 0.05, -0.9], bd: bras([-0.7, 0.05, -0.9], [-3.0, 0.05, -0.1], up) }), jg: [-1.55, 0.35, 0.9], jd: [-1.55, 0.35, 0.9], pg: undefined, pd: undefined }, F("normal", "plat", "ferme"), { ech: 0.56 })); }); return r; },
  s6p2: (c) => etal(c, false), s6p4: (c) => etal(c, true),
  s6p3: (c) => { const { T, e } = c, tir = e.tir, but = e.but, g: V3 = [mel(-0.35, 0.05, k01(T, tir, but)), 0, BUT_Z + 0.55], ch = sursaut(T, but, 13, 0.16), haut = fen(T, tir - 0.25, tir + 0.05, but + 0.5, but + 0.8); const r: ActeurM[] = [salome(c, g, 0, tient(T, g, 0, ES, { torse: -0.12 * Math.max(0, ch), tete: [0, 0.02, 0], bg: bras([-0.4, 0.6, -0.5], [-1.0, 1.15, -0.3], haut), bd: bras([-0.4, 0.6, -0.5], [-1.0, 1.15, -0.3], haut) }, 0.1), F("grand", "colere", T > but ? "rire" : "pince"), { gonfle: 1 + 0.08 * ch, saut: ch, etat: { glisse: true } })];
    const K: V3 = [-1.05, 0, 0.35], arm = k01(T, tir - 0.32, tir - 0.1) * (1 - k01(T, tir - 0.1, tir + 0.06)), av = k01(T, tir - 0.1, tir + 0.06) * (1 - k01(T, tir + 0.25, tir + 0.55)), kb = tient(T, K, PI - 0.2, 0.66, { torse: 0.12 * arm - 0.1 * av, bg: [-0.5, 0.7, -0.4], bd: [-0.3, 0.7, -0.4] }); r.push(gosse(c, 11, K, PI - 0.2, { ...kb, jd: [mel(kb.jd[0], 0.75, arm) - 1.05 * av, 0.04, mel(kb.jd[2] ?? 0, 1.0, arm) * (1 - av)], pd: undefined }, F("grand", "haut", "o"), { ech: 0.66 }));
    [[-1.85, -2.0], [1.72, -1.3]].forEach(([x, z], i) => { const b = bond(T, but + 0.16 + 0.1 * i, 0.4), q: V3 = [x, b.y, z]; r.push(gosse(c, 13 + i, q, x < 0 ? 0.7 : -0.7, { ...tient(T, q, x < 0 ? 0.7 : -0.7, 0.64, { bg: bras([-0.3, 0.4, -0.5], [-2.8, 0.35, -0.2], k01(T, but, but + 0.3)), bd: bras([-0.3, 0.4, -0.5], [-2.8, 0.35, -0.2], k01(T, but, but + 0.3)) }, b.plie) }, F(T > but ? "joie" : "grand", "haut", T > but ? "rire" : "o"), { etat: { enLair: b.enLair } })); }); return r; },
  // 7. DEUX SECONDES
  s7p1: (c) => { const { T, e } = c, p: V3 = [0, 0, 1.0], g = fen(T, e.tombe - 0.32, e.tombe, e.sol + 0.1, e.sol + 0.45), q = k01(T, e.sol + 0.15, e.sol + 0.55); return [salome(c, p, 0, tient(T, p, 0, ES, { torse: -0.14 * q, tete: [0, mel(0.04, -0.3, q), 0.08 * h(T, 2.2) * q], bg: bras(bras([-0.15, 0.32, -0.2], [0.35, 0.62, -0.75], g), [-0.35, 1.05, -0.15], q), bd: bras(bras([-0.15, 0.32, -0.2], [0.35, 0.62, -0.75], g), [-0.35, 1.05, -0.15], q) }), F(q > 0.5 ? "ferme" : "normal", q > 0.5 ? "doux" : "inquiet", q > 0.5 ? "sourire" : "triste"), { sans: T >= e.tombe })]; },
  s7p2: (c) => { const { T, e } = c, a = e.surgit, s: V3 = [-0.72, 0, 1.0], k = k01(T, a - 0.2, a + 0.24), p: V3 = [mel(2.6, 0.86, k), 0, 0.75], ry = -0.42, i = fen(T, a + 0.35, a + 0.7, a + 1.3, a + 1.65), b = tient(T, p, ry, EP, { torse: 0.1 + 0.03 * h(T, 8), roulis: 0.12 * (1 - k01(T, a + 0.1, a + 0.45)), tete: [0.16, 0.12, 0.05 * h(T, 6)], bg: [0.25, 0.55, -1.5], bd: bras([-0.5, 0.3, -0.6], [-1.1 + 0.12 * h(T, 7), -0.05, -0.35], i) }); return [salome(c, s, 0.25, tient(T, s, 0.25, ES, { torse: -0.1 * sursaut(T, a + 0.12, 9, 0.3), tete: [mel(0, 0.42, k01(T, a + 0.12, a + 0.42)), -0.12, 0], bg: [-0.5, 0.45, -1.1], bd: [-0.5, 0.45, -1.1] }, 0.05), F("grand", "inquiet", "o", [0.3, 0.1]), { sans: true, saut: sursaut(T, a + 0.12, 14, 0.2) }), papa(c, p, ry, b, F("grand", "colere", "force", [-0.3, 0]), { index: "d", etat: { glisse: true } })]; },
  s7p3: (c) => { const { T, e } = c, s: V3 = [-0.3, 0, 1.0], k = k01(T, e.remet, e.remet + 0.42), g = fen(T, e.c("s7p3") + 0.02, e.remet - 0.02, e.remet + 0.35, e.remet + 0.7); return [salome(c, s, 0.05, tient(T, s, 0.05, ES, { tete: [0.02, mel(0.1, 0.02, k), 0.05], torse: 0.1 * g, bg: bras([-0.1, 0.32, -0.2], [-0.55, 0.35, -0.5], g), bd: bras([-0.1, 0.32, -0.2], [-0.55, 0.35, -0.5], g) }, 0.12 * g), F("plisse", "triste", "pince", [0, 0]), { sans: k < 0.72 })]; },
  s7p4: (c) => { const { T, e } = c, a = e.rassis, k = fen(T, a + 0.22, a + 0.55, a + 0.72, a + 1.05), p = PAPA3, b = assisSur(T, H_FAUT, EP, 0, { bd: [-0.6, 0.55, -0.9], bg: bras([-1.0, 0.0, -1.25], [-1.4, -0.2, -1.8], k) }), s: V3 = SAL3; return [papa(c, p, 0, { ...b, ...rit(T, 0.5 * (1 - k)), y: b.y, tete: [0.12, mel(-0.05, -0.15, k), 0.04 * h(T, 2)] }, F("joie", "haut", k > 0.4 ? "pince" : "rire"), { tasse: "g", posture: "assis", ouv: k > 0.4 ? 0 : h(T, 12) > 0 ? 2 : 1 }), salome(c, s, 0.15, tient(T, s, 0.15, ES, { torse: 0.08, tete: [mel(0.5, -0.12, k01(T, a + 0.3, a + 0.75)), 0.1, 0.08], bg: [-0.05, 0.32, -0.05], bd: [-0.05, 0.32, -0.05] }, 0.05), F("plisse", "triste", "triste", [0, 0]))]; },
  // 8. LA POIGNÉE
  s8p1: (c) => attend(c), s8p3: (c) => attend(c), s8p5: (c) => attend(c),
  s8p2: (c) => poigneeP(c), s8p4: (c) => poigneeP(c),
  s8p6: (c) => { const { T, e } = c, k = k01(T, e.non - 0.05, e.non + 0.22), g = 0.03 * h(T, 26) * fen(T, e.non, e.non + 0.1, e.non + 0.6, e.non + 0.9); return [salome(c, SAL8, PI, tient(T, SAL8, PI, ES, { torse: -0.16 * k + g, tete: [0, mel(0.05, -0.28, k), g], bg: bras(PEND, [-2.55, 0.55, -0.6], k), bd: bras(PEND, [-2.55, 0.55, -0.6], k) }, 0.1 * k), F("ferme", "triste", "force"), { saut: sursaut(T, e.non, 14, 0.22) }), ancien(c, ANC8, PI, tient(T, ANC8, PI, EA, { torse: 0.2, tete: [0, 0.35, 0], bd: [-0.9, 0, -1.2] }, 0.06), F("ferme", "triste", "triste", undefined, undefined, 2), { tasse: true })]; },
  // 9. LA VITRE
  s9p1: (c) => auto(c), s9p2: (c) => auto(c), s9p3: (c) => auto(c), s9p4: (c) => auto(c), s9p5: (c) => auto(c), s9p6: (c) => auto(c), s10p1: (c) => auto(c),
  // 11. PUISQUE C'EST ÇA
  s11p1: (c) => { const { T, e } = c, p: V3 = [0, 0, 1.0], cl = fen(T, e.bonS - 0.4, e.bonS + 0.08, e.bonS + 0.12, e.bonS + 0.45), g = fen(T, e.enleve - 0.32, e.enleve, e.enleve + 0.3, e.enleve + 0.65), b = tient(T, p, 0, ES, { torse: 0.14 * cl, tete: [0, 0.06 * cl - 0.02, 0.03 * h(T, 3)], bg: bras([-0.1, 0.32, -0.2], [0.35, 0.62, -0.75], g), bd: bras([-0.1, 0.32, -0.2], [0.35, 0.62, -0.75], g) }, 0.05 * cl); return [salome(c, p, 0, cl > 0.01 ? saisir(p, 0, ES, b, { g: [0.46, 0.98, 1.42], d: [-0.46, 0.98, 1.42] }, cl) : b, F(T > e.enleve ? "normal" : "plisse", "colere", "pince", [0, 0]), { sans: T >= e.enleve, tete: T >= e.enleve + 0.32 ? "nue" : undefined, saut: sursaut(T, e.bonS + 0.08, 14, 0.2) })]; },
  s11p2: (c) => { const { T, e } = c, j = J_JOUE(c.d), m = suit(j, T, ES, undefined, { haut: { bd: [-1.0, 0.3, -1.1] } }), a = e.pile; if (m.enMarche || T > j.t1) return [salome(c, m.p, m.ry, m.pose, F("joie", "haut", "sourire"), { sans: true, tete: "nue", raq: true, etat: { glisse: false } })]; const g = fen(T, a + 0.1, a + 0.42, a + 0.75, a + 1.1); return [salome(c, m.p, m.ry * k01(T, j.t0 - 0.3, j.t0), tient(T, m.p, m.ry * k01(T, j.t0 - 0.3, j.t0), ES, { tete: [0.05, -0.02, 0.06 * h(T, 4)], bg: bras([-0.2, 0.1, -0.3], [0.25, 0.55, -1.5], g), bd: [-1.0, 0.3, -1.1] }), F("normal", "haut", "sourire"), { sans: true, tete: "nue", raq: true })]; },
  // 12. LE RETOURNEMENT
  s12p1: (c) => papas12(c), s12p3: (c) => papas12(c),
  s12p2: (c) => { const { T, e } = c, p: V3 = [0.1, 0, 1.2], a = e.encore, m = fen(T, a - 0.15, a + 0.2, a + 1.2, a + 1.55), sm = fen(T, a + 0.55, a + 0.85, a + 0.95, a + 1.25); return [salome(c, p, -0.1, tient(T, p, -0.1, ES, { torse: 0.03 * h(T, 4), tete: [0.35 * (1 - k01(T, a + 0.1, a + 0.5)) - 0.05, 0, 0.06 * h(T, 3)], bg: bras([-0.4, 0.35, -0.6], [-2.6, 0.5, -0.4], m), bd: [mel(-0.95, -1.5, sm), 0.32, -0.9] }, 0.05), F("joie", "haut", "sourire", [0, 0]), { sans: true, tete: "nue", raq: true }), ...jeu(c)]; },
  s13p1: (c) => { const { T, e } = c, p: V3 = [0.1, 0, 1.7], a = e.regard, k = k01(T, a + 0.3, a + 0.95), q = k01(T, e.pardon - 0.1, e.pardon + 0.2), o = fen(T, e.seule - 0.55, e.seule - 0.15, e.seule + 0.45, e.seule + 0.85), A: V3 = [-1.5, 0, 0.25];
    return [salome(c, p, -0.1, tient(T, p, -0.1, ES, { torse: 0.02 + 0.09 * q, tete: [mel(-0.75, 0.08, k), 0.02 + 0.05 * q, 0.1 * q], bg: bras([-0.1, 0.12, -0.25], [-0.75, 0.6, -1.15], q), bd: [-0.35, 0.25, -0.5] }), F(q > 0.3 ? "grand" : k > 0.8 ? "plisse" : "normal", q > 0.3 ? "colere" : k > 0.8 ? "plat" : "haut", q > 0.3 ? "force" : "pince", [mel(-0.4, 0, k), 0]), { sans: true, tete: "nue", raq: true }), ancien(c, A, 0.2, tient(T, A, 0.2, EA, { torse: -0.1 * o, tete: [0.1, mel(0.1, -0.2, o), 0], bg: bras([-0.1, 0.2, -0.3], [0.4, 0.7, -0.8], o), bd: bras([-0.1, 0.2, -0.3], [0.4, 0.7, -0.8], o) }), F(T > e.seule ? "joie" : "normal", "doux", "sourire", undefined, undefined, 1), { sans: T >= e.seule })]; },
  // 13. ET CHEZ TOI ?
  s14p1: (c) => { const { T, e } = c, a = e.question, p: V3 = [-0.5, 0, 1.7], q: V3 = [1.02, 0, 0.35], k = fen(T, a + 0.35, a + 0.75, a + 1.5, a + 1.9), m = fen(T, t(c.d, 13, 12) - 0.35, t(c.d, 13, 12), c.d.fin + 2, c.d.fin + 3), g = k01(T, e.doigt - 0.3, e.doigt + 0.05); return [salome(c, p, 0.06, tient(T, p, 0.06, ES, { tete: [0.04 * h(T, 1.3), -0.03, 0.05 * h(T, 1.9) + 0.1 * m], bg: bras([-0.15, 0.12, -0.3], [-0.72, 0.6, -1.2], m), bd: bras(bras([-0.3, 0.2, -0.45], [-1.3, 0.25, -0.75], k), [-0.72, 0.55, -1.1], m) }), F("normal", "haut", "sourire", [0, 0]), { sans: true, tete: "nue", index: k > 0.3 && m < 0.3 ? "d" : undefined }), papa(c, q, -0.12, tient(T, q, -0.12, EP, { torse: -0.03 * g, tete: [-0.05 + 0.12 * h(T, 1.1), -0.02, 0.05 * g], bg: [-0.1, 0.12, -0.25], bd: bras([-0.1, 0.12, -0.25], [-1.45 + 0.05 * h(T, 4), 0.32, -1.55], g) }, 0, 1), F(g > 0.5 ? "grand" : "normal", g > 0.5 ? "haut" : "plat", "sourire", [0, 0]), { manteau: true, index: g > 0.2 ? "d" : undefined })]; },
  // miniatures
  m1: (c) => { const p: V3 = [0, 0, 1.6]; return [salome(c, p, 0, tient(c.T, p, 0, ES, { torse: 0.05, tete: [0, 0.04, 0.09], bg: [-1.75, 0.45, -1.35], bd: [-1.75, 0.45, -1.35] }), F("grand", "triste", "force", [0, 0]), { cuit: 1, ouv: 2 }), ...papasAuFond(c)]; },
  m2: (c) => { const p: V3 = [0.25, 0, 3.0]; return [salome(c, p, 0, tient(c.T, p, 0, ES, { tete: [0, 0.05, 0.1], bg: [-0.2, 0.4, -0.3], bd: [-0.2, 0.4, -0.3] }), F("plisse", "triste", "triste", [0, 0]), { cuit: 0.8 })]; },
};
/** Les trois « bon » : même place, même cadre, même claque ; seul l'endroit change. Salomé, à côté, cuit un peu plus à chaque fois. */
function bon(c: Ctx, n: 0 | 1 | 2): ActeurM[] {
  const { T, e } = c, a = [e.bon1, e.bon2, e.bon3][n], z = [e.bon2, e.bon3, e.pire + 9][n], y = claque(T, a, z), D: V3 = n === 2 ? DEC3 : [0, 0, 0], p: V3 = n === 0 ? PAPA3 : [PAPA3D[0] + D[0], 0, PAPA3D[2] + D[2]], tet: [number, number, number] = [0.05 * h(T, 1.7), 0.05 + 0.12 * Math.exp(-(T - a) * 5), 0], b: Pose = n === 0 ? { ...assisSur(T, H_FAUT, EP, 0), torse: 0.16 - 0.12 * y, tete: tet } : tient(T, p, 0, EP, { torse: 0.2 - 0.2 * y, tete: tet }, 0.05), po = surCuisses(p, n === 0, y, b), s: V3 = [SAL3[0] + D[0], 0, SAL3[2] + D[2]], u = T - a, sau = sursaut(T, a, 13, 0.2), esp = n === 1 ? 0.5 : 1;
  return [papa(c, p, 0, po, F("joie", "haut", u < 0.35 ? "rire" : "sourire", undefined), { posture: n === 0 ? "assis" : undefined, ouv: u < 0.32 ? 2 : 0 }), salome(c, s, 0.3, tient(T, s, 0.3, ES, { torse: 0.03 + 0.05 * n - 0.07 * sau, tete: [mel(0.45, -0.25, k01(T, a + 0.45, a + 0.85)), 0.02 + 0.06 * n, 0.05 * n], bg: [-0.12, 0.32, -0.2], bd: [-0.12, 0.32, -0.2] }, 0.03 * n), F(u < 0.4 ? "grand" : "plisse", u < 0.4 ? "haut" : "triste", u < 0.4 ? "o" : "triste", [0.3 * esp, 0]), { saut: sau })];
}
function couloir40(c: Ctx): ActeurM[] { const { T, e } = c, a = e.c("s4p1"), p: V3 = [0, 0, 2.6], g = fen(T, a + 0.35, a + 0.75, a + 1.7, a + 2.1), m = fen(T, t(c.d, 3, 8) - 0.35, t(c.d, 3, 8), t(c.d, 3, 8) + 0.5, t(c.d, 3, 8) + 0.85); return [salome(c, p, 0, tient(T, p, 0, ES, { tete: [0.3 * h(T - a, 2.1) * g, 0, 0.05 * h(T, 1.8)], bg: bras(bras(PEND, [-0.9, 0.85, -0.5], g), [-0.6, 0.1, -1.05], m), bd: bras(bras(PEND, [-0.9, 0.85, -0.5], g), [-0.6, 0.1, -1.05], m) }), F("normal", "triste", "triste", [0, 0]), { gonfle: 1 + 0.05 * sursaut(T, t(c.d, 3, 8), 15, 0.2) })]; }
/** Le marché : le vendeur derrière le meuble, la cliente en doudoune. */
function etal(c: Ctx, chips: boolean): ActeurM[] {
  const { T, e } = c, a = e.c(chips ? "s6p4" : "s6p2"), s: V3 = [1.3, 0, 0.75], ry = -0.32, v: V3 = [ETAL[0] - 0.1, 0.55, ETAL[2] - 0.85], w: V3 = [ETAL[0] + 0.95, 0.5, ETAL[2] - 0.85], tou = chips ? k01(T, e.clac + 0.06, e.clac + 0.36) : 0, k = chips ? fen(T, e.croque - 0.42, e.croque - 0.08, e.croque + 0.2, e.croque + 0.5) : 0, crie = h(T, 9) > 0 ? 2 : 1, up = chips ? 0 : fen(T, a - 0.15, a + 0.2, a + 0.9, a + 1.2);
  const b = tient(T, s, ry, ES, { tete: [mel(0.2, 1.0, tou), mel(0.02, -0.06, k), 0.05 * h(T, 2.2)], bg: [-1.0, 0.05, -1.2], bd: bras([-0.95, 0.1, -1.1], [-1.5, -0.42, -1.95], k) });
  const vb = tient(T, v, 0.1, 0.68, { tete: [mel(0.2, -1.0, tou) * -1, -0.05, 0.05 * h(T, 4)], bg: bras([-0.9, 0.25, -0.8], [-2.7, 0.3, -0.3], up), bd: [-0.9 + 0.1 * h(T, 5), 0.25, -0.8] }), wb = tient(T, w, -0.1, 0.64, { tete: [mel(-0.2, 0.9, tou), 0, 0], bg: [-0.8, 0.2, -0.9], bd: bras([-0.8, 0.2, -0.9], [-2.6, 0.3, -0.5], chips ? 0 : fen(T, a, a + 0.35, a + 1, a + 1.3)) }, 0, 2);
  return [salome(c, s, ry, b, F(tou > 0.3 ? "grand" : "normal", tou > 0.3 ? "haut" : "plat", tou > 0.3 ? "o" : "triste", [0.4 * tou, 0]), { tenu: chips ? (L, sq) => { const M = tr(paume(sq, "g"), [0, 0, 0.12], [PI / 2 - 0.3, 0, 0]); J0(L, [0, 0.16, 0], [0.42, 0.54, 0.2], "#E8443A", "lisse", M); sp(L, [0, 0.14, 0.11], [0.24, 0.2, 0.03], "#FFD23A", "mat", undefined, M); if (T < e.croque + 0.1) sp(L, pt(sq.coudeD, [0, -0.58, 0.12]), [0.17, 0.05, 0.14], "#F2C24A", "mat"); } : undefined }), gosse(c, 15, v, 0.1, vb, F(tou > 0.3 ? "grand" : "joie", "haut", tou > 0.3 ? "o" : "rire"), { ech: 0.68, ouv: tou > 0.3 ? 1 : crie }), gosse(c, 16, w, -0.1, wb, F(tou > 0.3 ? "grand" : "joie", "haut", tou > 0.3 ? "o" : "rire"), { ouv: tou > 0.3 ? 1 : 3 - crie as 1 | 2 })];
}
/** Le couloir vu de la porte : l'ancien et Salomé devant, tous les autres derrière (les autres : effets). */
function attend(c: Ctx): ActeurM[] {
  const { T, p, e } = c, S = lent(c.d, T), le = k01(T, e.leve - 0.04, e.leve + 0.5), re = p === "s8p5" ? k01(T, e.retombe, e.retombe + 0.42) : 0, a = e.c("s8p1");
  if (p === "s8p1") { const k = k01(T, a + 0.12, a + 0.5), q = assisSur(T, H_ASS, EA, 0, { bg: [-0.8, 0.12, -0.7], bd: [-1.0, -0.12, -1.2] }); return [salome(c, SAL8, PI, tient(T, SAL8, PI, ES, { torse: 0.04, tete: [mel(-0.7, 0, k), 0, 0.02 * h(T, 2)], bg: bras([-0.5, 0.4, -0.7], [-0.9, 0.35, -1.15], k), bd: [-0.12, 0.32, -0.2] }), F("grand", "haut", "o", [0, 0])), ancien(c, ANC8, PI, { ...respire(q, T), tete: [mel(0.6, 0, k), 0, 0] }, F("grand", "haut", "ferme"), { tasse: true, posture: "assis" })]; }
  const k = p === "s8p3" ? le : 1, q = assisSur(T, H_ASS, EA, 0, { bg: [-0.8, 0.12, -0.7], bd: [-1.0, -0.12, -1.2] }), st = tient(S, ANC8, PI, EA, { torse: 0.0 + 0.22 * re, tete: [0, mel(-0.12, 0.4, re), 0.03 * h(S, 2)], bg: bras([-0.9, -0.3, -1.6], PEND, re), bd: [-1.0, -0.12, -1.25] }, 0.07 * re), sp0 = tient(S, SAL8, PI, ES, { torse: mel(-0.05, 0.16, re), tete: [0, mel(-0.1, 0.32, re), 0.03 * h(S, 2.4)], bg: bras([-1.15, 0.28, -1.5], PEND, re), bd: bras([-1.15, 0.28, -1.5], PEND, re) }, 0.05 * re);
  return [salome(c, SAL8, PI, sp0, F(re > 0.4 ? "plisse" : "grand", re > 0.4 ? "triste" : "haut", re > 0.4 ? "triste" : "sourire", [0, 0])), ancien(c, ANC8, PI, k < 0.999 ? mixP({ ...respire(q, T) }, st, k) : st, F(re > 0.4 ? "ferme" : "normal", "triste", re > 0.4 ? "triste" : "sourire", undefined, undefined, 2), { tasse: true, posture: k < 0.4 ? "assis" : undefined })];
}
/** Le tabouret de l'ancien, dans le couloir (mobile). */
export const H_ASS = 0.42, etapes3 = 3;
/** Papa et LA poignée ; puis « Ah ! Et le jardin… ». */
function poigneeP(c: Ctx): ActeurM[] {
  const { T, e, p } = c, C = COULOIRS.seuil, q = placePapa(C), V: V3 = [-1.45, 0, -6.35], lache = p === "s8p4" ? k01(T, e.eteint - 0.02, e.eteint + 0.3) : 0, k = p === "s8p2" ? mel(PRESQUE * 0.7, 1, k01(T, e.c("s8p2") - 0.2, e.touche)) : mel(1, 0.62, lache), i = p === "s8p4" ? fen(T, e.eteint + 0.1, e.eteint + 0.45, e.eteint + 1.4, e.eteint + 1.8) : 0, ry = mel(0.62, -0.3, k01(T, e.eteint + 0.02, e.eteint + 0.42) * (p === "s8p4" ? 1 : 0));
  const b = tient(T, q, ry, EP, { torse: p === "s8p4" ? 0.03 * h(T, 6) : 0.05, tete: p === "s8p2" ? [mel(-0.2, 0.5, k01(T, e.c("s8p2"), e.touche)), 0.12, 0] : [-0.3 * i, -0.02, 0.05 * h(T, 4) * i], bd: bras([-0.1, 0.12, -0.35], [-1.6 + 0.1 * h(T, 6), 0.12, -1.45], i) });
  return [papa(c, q, ry, presque(C, q, ry, b, k, T), p === "s8p2" ? F("normal", "doux", "sourire", [0.4, -0.2]) : F("grand", "haut", "sourire", [-0.2, 0]), { index: p === "s8p4" && i > 0.2 ? "d" : undefined }), tonton(c, V, 0.62, tient(T, V, 0.62, ET, { tete: [mel(0.2, 0.35, i), 0, 0.03 * h(T, 3)], bg: [-0.2, 0.2, -0.4], bd: bras([-0.5, 0.05, -1.3], [-1.2, 0.3, -1.3], i) }, 0, 1), F(p === "s8p4" ? "joie" : "normal", p === "s8p4" ? "haut" : "doux", "sourire"))];
}
/** L'allée : Salomé sur son rehausseur, papa au volant, tonton qui accourt en chaussons. */
export const MANIV: V3 = [-1.44, 1.42, 0.5], RALENTI = 0.55;
export const boutManiv = (a: number): V3 => [MANIV[0] + 0.36, MANIV[1] + 0.1 + 0.16 * Math.sin(a), MANIV[2] + 0.16 * Math.cos(a)];
function auto(c: Ctx): ActeurM[] {
  const { T, p, e, d } = c, hs = H_SIEGE + 0.16, r: ActeurM[] = [], bl = fen(T, e.ferme, e.ferme + 0.35, e.ferme + 0.7, e.ferme + 1.05), pen = p === "s9p5" || p === "s9p6" ? 1 : 0, ag = p === "s9p5" ? k01(T, e.c("s9p5") + 0.02, e.c("s9p5") + 0.34) : pen, hier = p === "s10p1", m = vp(MANIV), bout = vp(boutManiv(0)), tape = p === "s9p3" ? Math.max(0, h((T - e.tape - 0.12) / 0.56, PI * 2, -PI / 2) * 0.5 + 0.5) * fen(T, e.tape - 0.1, e.tape + 0.12, e.tape + 1.0, e.tape + 1.2) : 0;
  void REHAUSSE;
  if (hier) { // debout sur le siège, elle sort par le toit ouvrant
    const a = e.c("s10p1"), k = k01(T, a - 0.05, a + 0.38), q: V3 = [SAL9[0], mel(SAL9[1] - 0.1, SAL9[1] + hs, k), SAL9[2]], g = k01(T, a + 0.25, a + 0.6), s = fen(T, e.hier - 0.25, e.hier + 0.02, e.hier + 0.25, e.hier + 0.6);
    r.push(salome(c, q, RV * 0.5, tient(T, q, RV * 0.5, ES, { torse: 0.06 + 0.1 * s, tete: [mel(-0.2, 0.25 * h(T, 4.4), g), 0.06 * s, 0], bg: bras([-0.4, 0.4, -0.5], [-2.3, 0.75, -0.75], g), bd: bras([-0.4, 0.4, -0.5], [-2.3 + 0.35 * s, 0.75, -0.75], g) }), F(s > 0.4 ? "ferme" : "grand", "colere", "force"), { etat: { apparait: true, enLair: k < 1 }, saut: sursaut(T, e.hier, 14, 0.2) }));
  } else {
    const b: Pose = { ...assisSur(T, hs, ES, 0, { bg: [-0.9, 0.3, -0.9], bd: [-0.9, 0.3, -0.9] }), torse: p === "s9p1" ? -0.04 : 0.1 * ag }, reg = p === "s9p1" ? 0.2 * h(T, 1.4) : p === "s9p2" ? -0.05 + 0.1 * h(T, 1.6) : p === "s9p3" ? mel(0, -0.75, k01(T, e.tape + 0.2, e.tape + 0.55)) : p === "s9p4" ? -0.75 : p === "s9p5" ? mel(-0.4, 0.55, k01(T, e.c("s9p5") + 0.1, e.c("s9p5") + 0.5)) - 0.75 * k01(T, e.baisse - 0.1, e.baisse + 0.3) : mel(-0.2, -0.42, k01(T, e.jamais, e.jamais + 0.4));
    const pose = { ...respire(b, T, 0, 0.1), tete: [reg, p === "s9p1" ? -0.2 : 0.02, 0.05 * h(T, 2.1)] as [number, number, number] };
    r.push(salome(c, SAL9, RV, ag > 0 ? saisir(SAL9, RV, ES, pose, { g: [mel(m[0], bout[0], 0.55), m[1] + 0.12, mel(m[2], bout[2], 0.5) + 0.05], d: [m[0] + 0.04, m[1] - 0.02, m[2] + 0.02] }, ag) : pose, p === "s9p1" ? F("joie", "doux", "sourire") : p === "s9p2" ? F(T > e.moteur + 0.7 ? "normal" : "joie", "doux", "sourire", [0, 0]) : p === "s9p5" || p === "s9p6" ? F("grand", "colere", "force", [0, 0]) : F("grand", "inquiet", "o", [-0.4, 0]), { posture: "assis", echarpe: 1, etat: ag > 0 ? { touche: ["papa"] } : undefined }));
  }
  // papa, au volant ; puis le bras vers la manivelle
  const vol = (s: number): V3 => vp([0.8 + s * 0.33, 1.66, 0.62]), tend = p === "s9p5" ? k01(T, e.baisse - 0.5, e.baisse) : p === "s9p6" ? 1 : 0, pb: Pose = { ...assisSur(T, hs, EP, 1), roulis: 0.26 * tend, tete: [p === "s9p1" ? -0.15 : p === "s9p2" ? 0.1 * h(T, 1.3) : hier ? -0.55 : -0.5, 0.02, 0.03 * h(T, 2)] }, pg = saisir(PAPA9, RV, EP, pb, { g: vol(1), d: vol(-1) }, 1);
  r.push(papa(c, PAPA9, RV, tend > 0 ? saisir(PAPA9, RV, EP, pg, { d: vp([-0.2, 1.72, 0.72]) }, tend) : pg, hier ? F("grand", "haut", "o", [-0.4, 0]) : p === "s9p1" ? F("normal", "doux", "sourire") : F("joie", "haut", "sourire"), { posture: "assis" }));
  if (p === "s9p1") return r;
  // tonton
  const j = J_TONTON(d), P = suit(j, T, ET, undefined, { amp: 1.25 }), base = P.pose, fini = T > j.t1 + 0.1, but = vp([-1.86, 1.98, 0.4]), pres = vp([-2.0, 2.12, 0.86]), haut: Partial<Pose> = { torse: 0.12 + 0.02 * h(T, 5), tete: [p === "s9p4" ? 0.05 : hier ? 0.7 : 0.62, 0.05, 0.06 * h(T, 4)] };
  if (!fini) { r.push(tonton(c, P.p, P.ry, base, F("joie", "haut", "rire"), { ouv: h(T, 8) > 0 ? 2 : 1 })); return r; }
  const tb = tient(T, P.p, P.ry, ET, { ...haut, bd: p === "s9p4" ? [-1.75 + 0.12 * h(T, 7), 0.1, -1.3] : [-0.2, 0.15, -0.4] }, 0.03, 1), bat = m3(pres, but, tape);
  r.push(tonton(c, P.p, P.ry, p === "s9p3" ? saisir(P.p, P.ry, ET, tb, { g: bat }, k01(T, e.tape - 0.38, e.tape - 0.05)) : tb, hier ? F("grand", "haut", "o", [0.4, 0.2]) : F("joie", "haut", "sourire"), { index: p === "s9p4" ? "d" : undefined }));
  return r;
}
/** Papa et tonton, en manteau, bras croisés, à la place exacte de Salomé ; au fond, elle joue à la place de papa. */
function papas12(c: Ctx): ActeurM[] {
  const { T, p, e } = c, a = e.papas, der = p === "s12p3", l = der ? k01(T, e.heures - 0.35, e.heures) : 0, y = 0.06 * h(T, 7) * (parle(c.d, T, "papa") ? 1 : 0.2), C = COULOIRS.entree, s: V3 = [2.55, 0, C.zp + 1.5], tap = 0.12 * Math.max(0, h(T, 6.2)), S = h(T, 5.2);
  const pp = tient(T, PAPA12, 0.1, EP, { torse: 0.02 + 0.05 * l, tete: [der ? -0.02 : mel(0.05, 0.42, k01(T, a + 0.02, a + 0.35) * (1 - k01(T, a + 1.0, a + 1.3))), 0.02 + y, 0.04], bg: [-0.9, -0.2, -1.6], bd: [-0.9, -0.2, -1.6] }), tp = tient(T, TONTON12, -0.1, ET, { torse: 0.04, tete: [0.05 + 0.1 * h(T, 1.2), 0.03 + (der ? 0.09 * h(T, 7.5) * fen(T, e.heures, e.heures + 0.2, e.heures + 0.8, e.heures + 1.0) : 0), -0.03], bg: [-0.9, -0.2, -1.6], bd: [-0.9, -0.2, -1.6] }, 0, 1); pp.pd = -tap; 
  return [papa(c, PAPA12, 0.1, pp, F(der ? "grand" : "plisse", "colere", "force", [0, 0]), { manteau: true, croise: 1, rouge: der ? 1 : 0 }), tonton(c, TONTON12, -0.1, tp, F("plisse", "colere", "pince", [0, 0]), { manteau: true, croise: 1, rouge: der ? 1 : 0 }), salome(c, s, -0.5, tient(T, s, -0.5, ES, { tete: [0.1, -0.12 + 0.05 * S, 0], bg: [-0.5, 0.5, -0.5], bd: [mel(-0.9, -1.45, 0.5 + 0.5 * S), 0.3, -0.8] }, 0.05), F("joie", "haut", "rire"), { sans: true, tete: "nue", raq: true, ouv: der ? 1 : undefined })];
}
/** Des copains au fond, qui jouent aussi. */
function jeu(c: Ctx): ActeurM[] { return [[-1.35, -1.2, 0.5], [1.55, -1.9, -0.5]].map(([x, z, ry], i) => { const b = bond(c.T, c.e.encore + 0.5 + 0.35 * i, 0.35), q: V3 = [x, b.y, z]; return gosse(c, 18 + i, q, ry, tient(c.T, q, ry, 0.64, { bg: [-2.5 + 0.2 * h(c.T, 5, i), 0.4, -0.3], bd: [-2.5 + 0.2 * h(c.T, 5, i + 1), 0.4, -0.3] }, b.plie), F("joie", "haut", "rire"), { ouv: 2, etat: { enLair: b.enLair } }); }); }

export function acteurs(d: Donnees, T: number): ActeurM[] { const p = planDe(d, T); return PLANS[p]?.({ d, T, p, e: E(d) }) ?? []; }
export const trouve = (d: Donnees, T: number, id: string): ActeurM | undefined => acteurs(d, T).find((a) => a.id === id);
void [alea, cy, liste, pq, texHier, FAUTEUIL, parcouru, nez, f, ECHARPE];
