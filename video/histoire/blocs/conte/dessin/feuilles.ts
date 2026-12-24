/**
 * « Règle n°30 » (dessin) — ce que font les dessins : le premier (trois bras, une jambe trop courte), l'armée des quarante, le soleil et le chien de la rue, les feuilles du mur, la Zoé dessinée. PUR.
 * Tout ce qui est dessiné avance à 8 images par seconde (`huit`) et son trait bout (`bout`) ; seul le papier en vol se déplie en douceur, à 30.
 */
import { cadreDe, cleDe, toileDe, type Dess, type Feuille, type Forme, type PoseP, type Ruban } from "./papiers";
import { MURP, PGF, Z_ETR, coup, fait, mainLance, pageDonnee, pageHaute, pageJambe, pageNez, pagePire, vol } from "./acteurs";
import { CHEMIN, CORB_C, CORB_N, E, H, HC, HTZ, LCH, MUR, PI, POUB, TABZ, UC, XFR, XPR, ZMUR, ZR, alea, borne, bout, huit, k01, lisse, mel, surChemin, trace, type Donnees, type V3 } from "./histoire";
import { HCB } from "./objets";

const REPOS: PoseP = { bras: [2.45, 0.62, -0.42], bouche: "sourire", sourcils: "haut" };
/** Les trois mains font coucou. */
export const coucou3 = (T: number, k = 1): PoseP => { const q = huit(T), s = (g: number) => Math.sin(q * 11 + g); return { bras: [2.3 + 0.34 * k * s(0), 0.86 + 0.34 * k * s(1.6), 0.05 + 0.3 * k * s(3.1)], bouche: "grande", sourcils: "haut" }; };
type ON = { f?: Forme; lum?: number; e?: number; rz?: number; rx?: number; res?: number; id?: string };
const premier = (T: number, pose: PoseP, p: V3, ry: number, o: ON = {}): Feuille => ({ id: o.id ?? "premier", d: { k: "noah", p: pose }, b: bout(T), p, ry, rx: o.rx, rz: o.rz, e: o.e, f: { cb: 0.3, ond: 0.02, ph: huit(T) * 6, ...o.f }, lum: o.lum ?? 0.3, res: o.res ?? 6 });
/** Marche de papier : une image sur huit, les jambes se plient, il boite (il tombe sur la jambe trop courte). */
function marche(T: number, a: [number, number], b: [number, number], t0: number, t1: number, boite = 1): { p: V3; f: Forme; rz: number; k: number; pas: number } {
  const q = huit(T), k = borne((q - t0) / (t1 - t0)), en = k > 0 && k < 1, n = Math.floor((q - t0) * 8), c = en ? [0, 1, 0, -1][((n % 4) + 4) % 4] : 0;
  return { p: [mel(a[0], b[0], k), en && c === 0 ? 0.05 : 0, mel(a[1], b[1], k)], f: { pas: 0.26 * c, pli: 0.1 + 0.08 * (c === 0 ? 1 : 0) }, rz: en ? boite * (c > 0 ? -0.13 : c < 0 ? 0.05 : -0.02) : -0.05 * boite, k, pas: c };
}
/** Atterrissage : la feuille se tasse puis se redresse. */
const amorti = (T: number, t1: number): number => (T < t1 ? 0 : Math.exp(-(T - t1) / 0.16) * Math.cos((T - t1) * 17));

// ------------------------------------------------------------------ L'armée
type Place = { i: number; p: V3; ry: number; e: number; vole?: boolean };
const hautU = (i: number): number => toileDe({ k: "q", i }, 0).h * UC;
/** Quarante places : deux haies, six rangs de plus en plus hauts, quatre en l'air. */
let places: Place[] | undefined;
export function armeePlaces(): Place[] {
  if (places) return places; const R: Place[] = [], HAIE: Array<[number, V3, number, number]> = [[8, [-1.5, 0, 2.45], 0.6, 0.74], [0, [-1.3, 0, -1.2], 0.4, 0.94], [10, [-1.36, 0, -0.55], 0.55, 0.9], [36, [-1.3, 0, 0.35], 0.6, 0.8], [5, [1.5, 0, 2.45], -0.62, 0.78], [4, [1.3, 0, 1.5], -0.5, 0.86], [12, [1.4, 0, 0.35], -0.6, 0.84], [14, [1.36, 0, -0.6], -0.55, 0.88]];
  for (const [i, p, ry, e] of HAIE) R.push({ i, p, ry, e });
  const AIR: Array<[number, V3, number, number]> = [[1, [-0.55, 2.62, -1.6], 0.1, 0.78], [39, [0.95, 2.72, -2.6], -0.15, 0.62], [6, [1.25, 2.55, -4.6], -0.1, 0.56], [15, [-1.2, 1.0, -3.4], 0.12, 0.82]]; for (const [i, p, ry, e] of AIR) R.push({ i, p, ry, e, vole: true });
  const pris = new Set(R.map((q) => q.i)), reste = [3, 2, 18, 7, 16, 21, 32, 28, 25, 34, 9, 38, 13, 33, 22, 19, 24, 30, 26, 35, 11, 23, 17, 20, 27, 29, 31, 37].filter((i) => !pris.has(i)); let k = 0;
  for (let r = 0; r < 6; r++) { const X = r < 2 ? [-1.42, -0.5, 0.48, 1.4] : [-1.66, -0.86, 0.0, 0.84, 1.64]; X.forEach((x, c) => { const i = reste[k++]; if (i === undefined) return; const e0 = 0.9 + 0.15 * r, e = Math.min(e0, 4.05 / hautU(i)); R.push({ i, p: [x + 0.08 * (alea(k * 3) - 0.5), 0, -1.95 - r * 0.98 + (c % 2 ? 0.17 : -0.12) + 0.06 * alea(k)], ry: -x * 0.16 + 0.1 * (alea(k * 5) - 0.5), e }); }); }
  return (places = R);
}
const SEQ = [0, 0, 2, 2, 1, 1, 2, 2];
/** La case du mur du « sans nez ». */
const SNEZ = MUR.findIndex((m) => m.i === 5);
/** Aucune feuille ne traverse le plafond du couloir : on la descend juste assez. */
function sousPlafond(f: Feuille): void {
  if (f.p[1] < 0.3) return; const C = cadreDe(f), z = f.rz ?? 0, haut = Math.max(...C.x.flatMap((x) => C.y.map((y) => x * Math.sin(z) + y * Math.cos(z)))) * Math.abs(Math.cos(f.rx ?? 0)) + 0.5 * Math.abs(Math.sin(f.rx ?? 0)); f.p[1] = Math.min(f.p[1], HC - 0.14 - haut);
}
/** Une feuille de l'armée à l'instant T : boule, vol, dépliage, atterrissage, puis coucou. */
function soldat(d: Donnees, T: number, q: Place, n: number, salut = 1): Feuille | null {
  const e = E(d), t0 = e.vol + 0.34 * alea(n * 7 + 1) - 0.14 * borne((q.p[2] + 2) / 5), dur = 0.62 + 0.14 * alea(n * 3), u = (T - t0) / dur; if (u <= 0) return null; const s0: V3 = [CORB_C[0], HCB + 0.2, CORB_C[2]];
  const b = salut ? SEQ[(Math.floor(T * 8 + 1e-4) + n * 3) % 8] : (Math.floor(T * 8 + 1e-4) + n) % 2, base = { id: `q${q.i}`, d: { k: "q", i: q.i } as Dess, b, lum: 0.2, res: 2.5 };
  if (u < 1) { const k = lisse(borne(u)), h = 1.5 + 0.9 * alea(n * 11), fr = 1 - k01(u, 0.3, 0.78), r = 1 - k01(u, 0.2, 0.96); return { ...base, b: 0, p: [mel(s0[0], q.p[0], k) + 0.5 * Math.sin(u * PI) * (alea(n) - 0.5), mel(s0[1], q.p[1], k) + h * 4 * k * (1 - k) * 0.8, mel(s0[2], q.p[2], k)], ry: q.ry + r * (alea(n * 5) - 0.5) * 7, rx: r * (alea(n * 9) - 0.3) * 4.5, rz: r * (alea(n * 13) - 0.5) * 4, e: q.e * mel(0.36, 1, k01(u, 0.1, 0.75)), f: { fr, cb: 0.3 + 0.9 * r, pli: 0.5 * (1 - k) }, plein: fr > 0.42 }; }
  const a = amorti(T, t0 + dur), w = huit(T) * 5 + n, vo = q.vole ? 0.1 * Math.sin(T * 2.1 + n) : 0;
  return { ...base, p: [q.p[0], q.p[1] + vo, q.p[2]], ry: q.ry + 0.03 * Math.sin(w), rz: 0.035 * Math.sin(w * 0.8), e: q.e, f: { cb: 0.32 * (n % 2 ? 1 : -1), pli: 0.06 + 0.7 * Math.abs(a) * (q.vole ? 0 : 1), yp: 0.34, ond: 0.02 + 0.03 * Math.abs(a), ph: w } };
}
const armee = (d: Donnees, T: number, garde: (q: Place) => boolean = () => true, ailleurs: Record<number, Place> = {}): Feuille[] => armeePlaces().map((q, n) => (ailleurs[q.i] ? soldat(d, T, ailleurs[q.i], n) : garde(q) ? soldat(d, T, q, n) : null)).filter((x): x is Feuille => !!x);

// ------------------------------------------------------------------ Le mur de la chambre
/** Instant où la feuille n° `n` se plaque sur le mur. */
export const instantMur = (d: Donnees, n: number): number => { const e = E(d), i = MUR[n].i; if (i === 5) return e.nez; if (i === -2) return 1e9; const r = MUR.map((m, k) => [alea(k * 17 + 3) + (YMAX - m.p[1]) * -0.0, k] as const).filter(([, k]) => MUR[k].i !== 5 && MUR[k].i !== -2).sort((a, b) => a[0] - b[0]).findIndex(([, k]) => k === n), N = 40; return r === 30 ? e.c("unparun") + 0.16 : e.colle + 0.12 + 2.35 * (r / N) ** 0.92; };
const YMAX = 5;
const memoI = new WeakMap<Donnees, number[]>();
const instants = (d: Donnees): number[] => { let m = memoI.get(d); if (!m) memoI.set(d, (m = MUR.map((_, n) => instantMur(d, n)))); return m; };
const carteDe = (dd: Dess): [number, number] => { const t = toileDe(dd, 0), h = 0.6; return [Math.min(0.62, Math.max(0.42, h * (t.w / t.h) * 1.06)), h]; };
export function mur(d: Donnees, T: number, tout: boolean, salut: boolean): Feuille[] {
  const R: Feuille[] = [], I = instants(d), depart: V3 = [-0.12, 1.22, -1.0];
  MUR.forEach((m, n) => {
    const dd: Dess = m.i === -1 ? { k: "noah", p: salut ? coucou3(T, 1) : REPOS } : m.i === -2 ? { k: "pageZoe" } : { k: "q", i: m.i }; if (m.i === -2 && !tout) return; const u = tout ? 9 : (T - I[n] + 0.34) / 0.34; if (u <= 0) return;
    const c = m.i === -2 ? ([0.46, 0.62] as [number, number]) : carteDe(dd), b = m.i === -2 ? 0 : salut ? SEQ[(Math.floor(T * 8 + 1e-4) + n * 3) % 8] % (m.i === -1 ? 2 : 3) : 0, k = lisse(borne(u)), w = 1 - k;
    R.push({ id: `mur${n}`, d: dd, b, p: [mel(depart[0], m.p[0], k), mel(depart[1], m.p[1], k) + 0.5 * k * w * 2, mel(depart[2], m.p[2], k) + 0.25 * Math.sin(PI * borne(u))], ry: w * (alea(n) - 0.5) * 3, rx: -w * 0.9, rz: mel(1.5 * (alea(n * 5) - 0.5), m.r, k), carte: c, f: { cb: 0.1 + 1.2 * w, ond: 0.004 + 0.05 * w, ph: n }, lum: 0.1, res: m.i < 0 ? 3 : 2.5, ombre: true });
  });
  return R;
}

// ------------------------------------------------------------------ Qui est là, à quel moment
const cacheF = new WeakMap<Donnees, { T: number; f: Feuille[] }>();
export const feuilles = (d: Donnees, T: number): Feuille[] => { const c = cacheF.get(d); if (c && c.T === T) return c.f; const f = T >= 200 ? affiche(T) : joue(d, T); if (T < 200 && COUL.has(H.seg(d, T))) f.forEach(sousPlafond); cacheF.set(d, { T, f }); return f; };
const page = (id: string, p: V3, s: [number, number], o: Partial<Feuille> = {}, n = 1): Feuille => ({ id, d: { k: "page", n: Math.round(n * 14) / 14 }, b: 0, p, carte: s, f: { cb: 0.22 }, lum: 0.14, res: 5, ...o });
export const FRIGO: Array<[number, number, number]> = [[31, -0.36, 2.3], [20, 0.02, 2.36], [37, 0.4, 2.28], [35, -0.4, 1.02], [23, 0.34, 1.0], [26, -0.02, 0.98]];
function joue(d: Donnees, T: number): Feuille[] {
  const e = E(d), p = H.seg(d, T), q8 = huit(T), v = (i: number, x: Partial<Feuille> & { p: V3 }): Feuille => ({ id: `v${i}`, d: { k: "q", i }, b: 0, lum: 0.1, res: 2.5, f: { cb: 0.12 }, ...x });
  switch (p) {
    case "couloir": { const m = marche(T, [-0.86, -3.3], [-0.95, -1.35], -0.15, 1.35); return [premier(T, coucou3(T), m.p, 0.1, { f: m.f, rz: m.rz, lum: 0.62 })]; }
    case "attend": { const a = k01(T, e.c("attend") + 0.28, e.c("attend") + 0.5), b = k01(T, e.c("attend") + 0.82, e.c("attend") + 1.08), po: PoseP = b > 0.5 ? coucou3(T) : { bras: [3.6, -0.45 + 0.1 * Math.sin(q8 * 9), 0.35], bouche: "sourire", sourcils: "haut" }; return [premier(T, po, [-0.38, b > 0.3 && b < 1 ? 0.07 : 0, -1.05], 0.05 + 1.46 * (a - b), { f: { cb: 0.42 }, lum: 0.5, rz: -0.05 })]; }
    case "regle": case "fait": case "sinon": case "pied": case "demain": return rue(d, T, p);
    case "soeur": { const c = pageDonnee(d, T), u = k01(T, e.donne, e.donne + 0.5); return [page("page", c, [0.62, 0.86], { ry: mel(0.12, 0.0, u), rz: 0.05 - 0.05 * u, f: { cb: 0.25, ond: 0.02, ph: T * 7 } })]; }
    case "jour": { const J = [8, 31, 19, 24, -1]; return J.map((i, n) => { const u = lisse(borne((T - e.c("jour") - 0.02 - n * 0.17) / 0.3)), dd: Dess = i < 0 ? { k: "page" } : { k: "q", i }; return { id: `j${n}`, d: dd, b: 0, p: [-2.42 + 0.5 * (alea(n * 5) - 0.5) + 0.14 * n, 0.062 + 0.012 * n, mel(ZMUR - 0.75, ZMUR + 2.1 - 0.36 * n, u)] as V3, rx: -PI / 2, rz: 0.55 * (alea(n * 3 + 1) - 0.5) * u, carte: [0.66, 0.9] as [number, number], f: { cb: 0.05 + 0.25 * (1 - u) }, lum: 0.12, res: 3 }; }); }
    case "frerot": return [page("page", [-0.05, 1.12, 1.42], [0.6, 0.83], { ry: -0.12, rz: 0.06, f: { cb: 0.25, ond: 0.01, ph: T * 5 } })];
    case "mal": case "casse": { const n = p === "mal" ? mel(0.35, 0.62, H.k(d, T)) : mel(0.62, 0.7, H.k(d, T)); return [page("page", [TABZ[0] + 0.02, HTZ + 0.012, TABZ[2] + 0.1], [0.66, 0.9], { rx: -PI / 2, ry: 0, rz: 0.06, f: {}, res: 7 }, n)]; }
    case "brandit": { const c = pageHaute(d, T); return [page("page", c, [0.72, 0.99], { rz: 0.05 * Math.sin(T * 7), rx: -0.08, f: { cb: 0.3, ond: 0.03, ph: T * 8 } })]; }
    case "feuille": return [page("page", [PGF.c[0], PGF.c[1] + 0.008 * Math.sin(T * 2.1), PGF.c[2]], PGF.s, { rx: -0.1, rz: 0.012 * Math.sin(T * 1.7), b: bout(T) * 0, res: 8, lum: 0.2 })];
    case "jambe": return [page("page", pageJambe(T), [0.76, 1.05], { rz: 0.06, ry: 0.16, rx: -0.06 })];
    case "poubelle": { // la feuille se froisse dans la main, vole au ralenti, tombe dans la corbeille (rayon ≈ 0,16)
      const u = borne((T - e.lance) / (e.tombe - e.lance)), h = mainLance(d, Math.min(T, e.lance)), fr = 0.62 + 0.38 * k01(T, e.froisse - 0.05, e.lance - 0.04), b: V3 = [CORB_N[0], HCB * 0.5, CORB_N[2]], bl = (p: V3, o: Partial<Feuille>): Feuille[] => [page("page", [p[0], p[1] + 0.52, p[2]], [1.0, 1.36], { plein: true, lum: 0.24, ...o })];
      if (T > e.tombe) { const r = Math.max(0, 1 - (T - e.tombe) / 0.25); return bl([b[0], b[1] + 0.1 * r * Math.abs(Math.sin((T - e.tombe) * 18)), b[2]], { f: { fr: 1 }, ry: 2.8 }); }
      return bl([mel(h[0], b[0], u), mel(h[1], b[1], u) + 3.6 * u * (1 - u), mel(h[2], b[2], u)], { f: { fr }, ry: 0.4 + 2.4 * u, rx: 0 }); }
    case "nuit": case "scritch": case "mur": return [];
    case "bout": { const r = k01(T, e.montre + 0.1, e.montre + 0.42), po: PoseP = r > 0.6 ? coucou3(T) : { ...REPOS, bras: [3.5, -0.5, 0.2] }; return [premier(T, po, [0.32, r > 0.2 && r < 0.95 ? 0.06 : 0, -2.6], 1.5 * (1 - r), { lum: 0.6, f: { cb: 0.4 } })]; }
    case "salut": const s3 = coucou3(T, 0.8); return [premier(T, { ...s3, bras: [s3.bras[0], s3.bras[1], s3.bras[2] - 0.95], bouche: "ouverte", cligne: T > e.salut + 0.62 && T < e.salut + 0.76 }, [0, 0, -1.9], 0.08, { lum: 0.42, res: 11, rz: -0.04 })];
    case "boite": { const m = marche(T, [0.1, -1.5], [0.0, -0.75], e.c("boite") - 0.02, e.jambeD), j = T > e.jambeD, po: PoseP = j ? { bras: [2.05, -1.18, -0.98 + 0.12 * Math.sin(q8 * 12)], bouche: "petite", sourcils: "triste", regard: [0.5, -0.9], leve: [0, 7 + 5 * Math.sin(q8 * 12)] } : { bras: [2.9, 0.3, -0.5], bouche: "petite", sourcils: "triste", regard: [0, 0.1] }; return [premier(T, po, m.p, 0.05, { f: m.f, rz: j ? -0.09 : m.rz, lum: 0.42 })]; }
    case "elle": { const m = T > e.porteZ; return [premier(T, m ? { bras: [2.75, 0.06 + 0.05 * Math.sin(q8 * 11), -0.32], bouche: "sourire", sourcils: "haut", regard: [0.95, 0.1] } : { bras: [2.6, 0.7, -0.5], bouche: "petite", sourcils: "triste", regard: [0.6, 0] }, [0.3, 0, -0.75], 0.12, { rz: -0.05, lum: 0.42 })]; }
    case "derriere": { const g = T > e.gonfle; return [premier(T, g ? { bras: [2.7, 0.25 + 0.12 * Math.sin(q8 * 12), -0.12], bouche: "grande", sourcils: "haut", regard: [0.9, 0.2] } : REPOS, [-1.02, 0, -4.4], 0.3, { rz: -0.05, lum: 0.42 })]; }
    case "quarante": return [...armee(d, T), premier(T, coucou3(T), [-1.02, 0, 1.25], 0.42, { e: 0.92, lum: 0.3 })];
    case "pompier": return armee(d, T, (q) => q.p[2] < 0.1 && !(q.vole && q.p[1] < 2), { 0: { i: 0, p: [-0.42, 0, 1.6], ry: 0.12, e: 0.86 } });
    case "maison": return armee(d, T, (q) => q.p[2] < -1.4 && q.i !== 1 && !(q.vole && q.p[1] < 2) && q.i !== 13, { 2: { i: 2, p: [-0.62, 0, -0.3], ry: 0.16, e: 1.0 }, 3: { i: 3, p: [-0.72, 0, -1.75], ry: 0.1, e: 0.95 } });
    case "vole": { const f = vol(d, T), g = vol(d, T + 0.05); return [...armee(d, T, (q) => q.i !== 1 && q.p[2] < 1.5), { id: "q1", d: { k: "q", i: 1 }, b: SEQ[Math.floor(T * 8 + 1e-4) % 8], p: f, ry: 0.5 - (g[0] - f[0]) * 5, rx: -0.12, rz: 0.2 + (g[1] - f[1]) * 5, e: 0.88, f: { cb: 0.5, ond: 0.09, ph: T * 13 }, lum: 0.3, res: 4 }]; }
    case "mais": case "voit": { const L: Array<[number, number, number, number]> = [[4, -1.32, 2.25, 0.86], [0, 1.28, 2.2, 0.84], [12, 1.5, 3.3, 0.94], [36, -1.5, 3.35, 0.94], [21, -0.78, 4.35, 0.95], [18, 0.82, 4.4, 1.1], [9, 1.55, 5.3, 1.15], [38, -1.5, 5.35, 1.2], [15, 0.0, 5.7, 0.92]]; return L.map(([i, x, z, s], n) => ({ id: `q${i}`, d: { k: "q", i } as Dess, b: (Math.floor(T * 8 + 1e-4) + n) % 2, p: [x, 0, z] as V3, ry: PI + x * 0.3, rz: 0.03 * Math.sin(q8 * 3 + n), e: s, f: { cb: n % 2 ? 0.3 : -0.3, pli: 0.05, ond: 0.015, ph: q8 * 4 + n }, lum: 0.2, res: 2.5 })); }
    case "bensi": return [premier(T, { bras: [2.62, 0.4, -0.4], bouche: "sourire", sourcils: "haut", regard: [0, 0.1] }, [0, 0, -1.2], 0.02, { lum: 0.4, res: 10 }), ...armee(d, T, (q) => q.p[2] < -6.4 && !q.vole)];
    case "couronne": { const C: Array<[number, number]> = [[10, -1.35], [18, 0], [4, 1.35]]; return [...C.map(([i, x], n) => { const y = 2.02 / hautCour(i); return { id: `q${i}`, d: { k: "q", i } as Dess, b: (Math.floor(T * 8 + 1e-4) + n) % 2, p: [x, 0, -1.6 - 0.1 * (n % 2)] as V3, ry: -x * 0.06, e: y, f: { cb: 0.26, ond: 0.01, ph: q8 * 4 }, lum: 0.26, res: 6 }; }), ...armee(d, T, (q) => q.p[2] < -6.4 && !q.vole)]; }
    case "jours": { const S: Array<[number, number, number, number]> = [[7, 0.98, 2.5, -0.05], [22, 1.74, 2.42, 0.06], [34, 2.5, 2.52, -0.04]]; return [...S.map(([i, x, y, r], n) => v(i, { id: `m${n}`, p: [x, y, -2.6], rz: r, carte: [0.66, 0.78] })), { id: "nuit", d: { k: "q", i: 19 }, b: 0, p: [1.66, 1.125, -0.35], rx: -PI / 2 + 0.03, rz: 0.3, carte: [0.44, 0.53], f: { cb: 0.12 }, lum: 0.1, res: 4 }]; }
    case "colle": case "unparun": return mur(d, T, false, false);
    case "nez": return [...mur(d, T, false, false).filter((f) => f.id !== `mur${SNEZ}`), { id: "snez", d: { k: "q", i: 5 }, b: 0, p: pageNez(T), ry: -0.12, rz: 0.03 * Math.sin(T * 2.6), carte: [0.86, 1.02], f: { cb: 0.2, ond: 0.008, ph: T * 3 }, lum: 0.14, res: 6 }];
    case "tour": case "cape": { const n = p === "tour" ? mel(0.1, 0.96, H.k(d, T)) : 0.97, cape = p === "cape" ? mel(0.12, 1, H.k(d, T) ** 0.8) : 0; return [{ id: "page", d: { k: "pageZoe", n: Math.round(n * 12) / 12 - 0.001, cape: Math.round(cape * 12) / 12 }, b: 0, p: [TABZ[0], HTZ + 0.012, TABZ[2] + 0.1], rx: -PI / 2, rz: -0.05, carte: [0.68, 0.94], f: {}, lum: 0.12, res: 7 }]; }
    case "pire": { const c = pagePire(d, T); return [{ id: "page", d: { k: "pageZoe" }, b: 0, p: c, rx: -0.1, rz: 0.03 * Math.sin(T * 3), carte: [0.88, 1.21], f: { cb: 0.24, ond: 0.01, ph: T * 4 }, lum: 0.16, res: 6 }]; }
    case "moi": return [{ id: "page", d: { k: "pageZoe" }, b: 0, p: [TABZ[0] + 0.1, 0.56, 1.6], rx: -0.42, carte: [0.62, 0.86], f: { cb: 0.22 }, lum: 0.14, res: 6 }];
    case "sorti": case "bras": return dehors(d, T, p);
    case "abonne": return [...mur(d, T, true, true), { id: "toi", d: { k: "toi" }, b: bout(T), p: [0.62, 0.93, 0.3], rx: -0.06, rz: 0.03 * Math.sin(T * 3), carte: [0.9, 1.2], f: { cb: 0.22, ond: 0.01, ph: T * 4 }, lum: 0.2, res: 6 }];
    default: return mur(d, T, true, true);
  }
}
/** Hauteur (unités) du haut de la couronne d'un dessin, pour les aligner. */
const hautCour = (i: number): number => ({ 10: 140, 18: 142, 4: 141 } as Record<number, number>)[i] * UC;

// ------------------------------------------------------------------ La rue
function rue(d: Donnees, T: number, p: string): Feuille[] {
  const e = E(d), R: Feuille[] = [], q8 = huit(T), carte = (id: string, i: number, c: V3, s: [number, number], rz = 0): Feuille => ({ id, d: { k: "q", i }, b: 0, p: c, rz, carte: s, f: { cb: 0.05 }, lum: 0.16, res: 2.5, ombre: false }), n4 = Math.floor(T * 8 + 1e-4);
  FRIGO.forEach(([i, x, y], n) => { if (p === "pied" && n > 2) return; R.push(carte(`f${n}`, i, [XFR + 0.42 + x, y + 0.1, ZR - 1.085], [0.36, 0.42], 0.12 * (alea(n) - 0.5))); });
  if (p === "fait") { const c = fait(d, T), u = k01(T, e.c("fait") + 0.45, e.c("fait") + 0.8); R.push({ id: "mamie", d: { k: "q", i: 19 }, b: 0, p: c, ry: mel(0.35, 0, u), carte: [0.5, 0.58], f: { cb: 0.3 * (1 - u) + 0.04 }, lum: 0.18, res: 4 }); }
  if (p === "sinon") { // la boule saute de la poubelle, se déplie, retombe debout : le soleil à lunettes
    const t1 = e.eclos + 0.72, u = (T - e.eclos) / 0.72; if (u > 0) { const k = lisse(borne(u)), fr = u < 1 ? 1 - k01(u, 0.32, 0.8) : 0, r = 1 - k01(u, 0.2, 0.95), a = amorti(T, t1), m = marche(T, [0, 0], [0.28, 0.1], t1 + 0.2, t1 + 0.9, 0); R.push({ id: "soleil", d: { k: "soleil", ph: T > t1 + 0.2 ? n4 % 4 : 0 }, b: bout(T), p: [mel(POUB[0], -0.16, k) + m.p[0], mel(1.3, 0, k) + 3.4 * k * (1 - k) + m.p[1], mel(POUB[2], -0.55, k) + m.p[2]], ry: 5 * r + 0.1, rx: 2.4 * r, rz: 0.06 * Math.sin(q8 * 9) * (u > 1 ? 1 : 0), e: 0.98 * mel(0.4, 1, k01(u, 0.1, 0.7)), f: { fr, cb: 0.3 + r, pli: 0.6 * Math.abs(a) }, plein: fr > 0.42, lum: 0.34, res: 6 }); }
  }
  if (p === "pied") { const m = marche(T, [0.45, -0.55], [0.98, -0.5], e.c("pied") - 0.2, e.c("pied") + 1.15, 0); R.push({ id: "soleil", d: { k: "soleil", ph: n4 % 4 }, b: bout(T), p: m.p, ry: 0.12, rz: 0.05 * Math.sin(q8 * 9), e: 0.98, f: { cb: 0.3, pli: 0.06 }, lum: 0.3, res: 6 }); R.push({ id: "chien", d: { k: "chien", ph: n4 % 4 }, b: bout(T), p: [XPR - 1.12, 0, ZR + 1.05], ry: 0.12, rz: 0.03 * Math.sin(q8 * 14), e: 0.86, f: { cb: 0.24 }, lum: 0.3, res: 6 }); }
  return R;
}

// ------------------------------------------------------------------ La Zoé dessinée sort de sa feuille, puis l'enveloppe
const EPZ = 1.42, SOL_P: V3 = [-0.02, 0.055, 1.42];
export const P_ZD: V3 = [Z_ETR[0] + 0.03, 0, Z_ETR[2] - 0.34];
function dehors(d: Donnees, T: number, p: string): Feuille[] {
  const e = E(d), R: Feuille[] = [], vide = p === "bras" || T > e.sort; R.push({ id: "page", d: { k: "pageZoe", n: vide ? -1 : 1 }, b: 0, p: p === "bras" ? [0.55, 0.055, 1.95] : SOL_P, rx: -PI / 2, rz: p === "bras" ? 0.35 : -0.03, carte: [0.72, 1.0], f: { cb: 0.04 }, lum: 0.14, res: 6 });
  if (p === "sorti") { if (!vide) return R; const a = k01(T, e.sort, e.sort + 0.5), b = k01(T, e.sort + 0.42, e.debout), ep = (1.0 * 0.94) / 232 / UC, s = mel(ep, EPZ, k01(T, e.sort + 0.1, e.debout + 0.05)), z0 = SOL_P[2] + 0.5 * 0.94 * 0.5 - 0.02, am = amorti(T, e.debout); R.push({ id: "zd", d: { k: "zoe", ouverts: b > 0.9 ? 0.5 + 0.5 * Math.sin(huit(T) * 7) : 0.2 }, b: bout(T), p: [SOL_P[0], SOL_P[1] + 0.02 - 0.05 * b, mel(z0 - 0.1, SOL_P[2] - 0.25, b)], rx: -(PI / 2) * (1 - b), rz: 0.04 * Math.sin(huit(T) * 6) * b, e: s, f: { cb: 0.12 + 0.2 * b, pli: 1.15 * a * (1 - b) + 0.3 * Math.abs(am), yp: 0.3 + 0.12 * a }, lum: 0.34, res: 7 }); return R; }
  const w = k01(T, e.clos - 0.1, e.clos + 0.25); R.push({ id: "zd", d: { k: "zoe", bras: false, cligne: w > 0.5 }, b: bout(T), p: P_ZD, ry: 0.05, rz: 0.03 * Math.sin(huit(T) * 4), e: EPZ, f: { cb: 0.22, pli: 0.04 + 0.1 * w, yp: 0.62 }, lum: 0.32, res: 7 }); return R;
}
/** Un bras plat : part de l'épaule, tourne deux fois et se referme devant, comme un pan de couverture. `k` : 0 ouvert, 1 refermé. */
function brasPlat(T: number, s: 1 | -1, k: number, leve: number): { pts: V3[]; n: V3[] } {
  const L = 1.72, m = 90, pts: V3[] = [], n: V3[] = [], y0 = 72 * UC * EPZ; let x = P_ZD[0] + s * 0.21, z = P_ZD[2] + 0.05; const br = 0.02 * Math.sin(huit(T) * 8 + s);
  for (let i = 0; i <= m; i++) { const u = i / m, a = k * (PI * 0.5 * lisse((u - 0.16) / 0.24) + PI * 0.53 * lisse((u - 0.52) / 0.22)), y = mel(y0 + leve * u * 0.55 + br * u * 6, mel(y0 - 0.04, 0.8 + (s > 0 ? 0.1 : -0.06), lisse(u / 0.55)), k); pts.push([x, y, z]); n.push([s * Math.sin(a), 0, -Math.cos(a)]); x += (s * Math.cos(a) * L) / m; z += (Math.sin(a) * L) / m; }
  // les deux pans ne se touchent pas : celui de gauche passe devant
  return { pts: pts.map(([a, b, c], i) => [a, b, c + (s < 0 ? 0.05 * lisse((i / m - 0.5) / 0.3) * k : 0)]), n };
}
export function rubans(d: Donnees, T: number): Ruban[] {
  const R: Ruban[] = [], p = T >= 210 ? "poub" : T >= 200 ? "affiche" : H.seg(d, T), ou = T >= 210 ? "" : T >= 200 ? "couloir" : COUL.has(p) ? "couloir" : "";
  if (ou === "couloir") { const s = trace(d, T); if (s > 0.2) { const pts: V3[] = [], n: V3[] = []; let a = 0; for (let i = 0; i < CHEMIN.length; i++) { if (i) a += Math.hypot(CHEMIN[i].p[0] - CHEMIN[i - 1].p[0], CHEMIN[i].p[1] - CHEMIN[i - 1].p[1], CHEMIN[i].p[2] - CHEMIN[i - 1].p[2]); if (a > s) break; pts.push(CHEMIN[i].p); n.push(CHEMIN[i].n); } const f = surChemin(s); if (s < LCH) { pts.push(f.p); n.push(f.n); } R.push({ id: "trait", t: "trait", b: bout(T), pts: pts.map((q, i) => [q[0] + n[i][0] * 0.016, q[1], q[2] + n[i][2] * 0.016]), n, l: 0.13, rep: 0.62, lum: 0.18 }); } }
  if (p === "bras") { const e = E(d), k = k01(T, e.serre - 0.35, e.clos), l = 0.35 + 0.45 * k01(T, e.c("bras") - 0.1, e.c("bras") + 0.3); for (const s of [1, -1] as const) { const b = brasPlat(T, s, k, l); R.push({ id: `bras${s}`, t: "bras", b: bout(T, s + 1), ...b, l: 0.52, lum: 0.3 }); } }
  if (p === "derriere" || p === "poub") { const M = p === "poub", g = M ? 1 : k01(T, E(d).gonfle, E(d).gonfle + 0.4), c = M ? CORB_N : CORB_C, B: Array<[number, number, number, number]> = M ? [[0.02, 0.1, -0.24, 1.4]] : [[-0.2, 0.1, -0.5, 0.7], [0.16, 0.12, 0.45, 0.8], [0.02, -0.12, 0.05, 0.92]]; B.forEach(([x, z, pen, l], i) => { const h = l * g; if (h < 0.1) return; const pts: V3[] = [], n: V3[] = [], w = 0.22 * Math.sin(huit(T) * 9 + i * 2); const J = M ? 110 : 40; for (let j = 0; j <= J; j++) { const u = j / J; pts.push([c[0] + x + pen * u * u * h + w * u * u * 0.6, c[1] + (M ? 0.06 : HCB * 0.42) + (h + (M ? 0.75 : 0.42)) * u, c[2] + z + 0.05 * u]); n.push([0, 0, 1]); } R.push({ id: `main${i}`, t: "manche", b: bout(T, i), pts, n, l: M ? 0.48 : 0.42, lum: 0.34 }); }); }
  return R;
}
const COUL = new Set(["couloir", "attend", "scritch", "mur", "bout", "salut", "boite", "elle", "derriere", "quarante", "pompier", "vole", "maison", "mais", "bensi", "voit", "couronne"]);

// ------------------------------------------------------------------ Miniatures
function affiche(T: number): Feuille[] {
  if (T < 210) return [premier(200.5, { bras: [2.35, 0.95, 0.2], bouche: "grande", sourcils: "haut", regard: [0.5, -0.1] }, [-0.78, 0.08, 1.35], 0.16, { lum: 0.42, res: 10, e: 1.12, rz: 0.05 })];
  return [];
}
/** Boîte du premier dessin (contrôle de cadrage) : tête, corps. */
export function sujetsF(d: Donnees, T: number): Array<{ id: string; parle?: boolean; boites: Array<{ c: V3; h: V3 }> }> {
  const f = feuilles(d, T).find((x) => x.id === "premier"); if (!f || T >= 200) return []; const e = UC * (f.e ?? 1), c = Math.abs(Math.cos(f.ry ?? 0)), p = H.seg(d, T), y = f.p[1];
  return [{ id: "premier", parle: p === "salut" || p === "boite" || p === "elle" || p === "bensi", boites: [{ c: [f.p[0], y + 104 * e, f.p[2]], h: [23 * e * c + 0.05, 25 * e, 0.12] }, { c: [f.p[0], y + 48 * e, f.p[2]], h: [18 * e * c + 0.05, 12 * e, 0.12] }, { c: [f.p[0], y + 72 * e, f.p[2]], h: [(p === "salut" || p === "bensi" ? 30 : 52) * e * c + 0.05, 71 * e, 0.14] }] }];
}
export { cleDe, coup, MURP };
