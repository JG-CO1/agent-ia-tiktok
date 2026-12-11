/**
 * Lieu « miami » (vidéo LeBron) — personnages et instants clés calés sur les MOTS (`npx tsx scripts/mots.ts sportif-lebron`), scène 4 (indice 4), mots 0 à 190 :
 *   « 8 juillet 2010 » (0), « The Decision » (14), annonce (16), « Miami Heat » (24) ; Cleveland : réaction (26), supporters trahis (32), maillot brûlé (38) ;
 *   Miami (44), les trois joueurs (50) ; première saison (63), « 2011 » (73), défaite (80), critiques (85), épisode important (90) ; « il doit répondre » (99),
 *   panier (108) ; « 2012 » (109), titre (114), meilleur joueur des finales (120) ; « 2013 » (131), série en sept matchs (142), « 4 – 3 » (147) ;
 *   deux titres (152), quatrième trophée de la saison (159-161) ; champion (169) ; la suite à Cleveland (183) : Miami s'éteint, route vers le nord.
 * Identifiants `miami.*`. Coéquipiers et adversaires GÉNÉRIQUES (aucun numéro, aucune inscription, aucune ressemblance) : Miami = noir ;
 * adversaires 2011 = bleu marine, 2012 = bleu / orange, 2013 = argent / noir. Supporters de Cleveland : silhouettes bordeaux / or.
 * Chaque ensemble (studio, rue, ville, arène) est loin des autres (monde.ts) ; un personnage absent d'un plan est rangé hors de vue.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Etape, Habitant } from "../../../../ville/foule";
import { T_LBJ_COSTUME, T_LBJ_MIAMI, E_LBJ } from "../../cast";
import { OR, OS, TABOURET_HOTE, TABOURET_LBJ, CAMERAS, BARIL } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
export const S4 = 4;
const E = PI / 2;
const O = -PI / 2;

export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(S4, k);
  return {
    miami_debut: m(0) - 0.06,
    miami_decision: m(14),
    miami_s2: m(16) - 0.06,
    miami_flip: m(24),
    miami_rue: m(26) - 0.06,
    miami_detour: m(32),
    miami_feu: m(38) - 0.06,
    miami_brule: m(39),
    miami_ville: m(44) - 0.06,
    miami_trio: m(50) - 0.06,
    miami_lumiere: m(54),
    miami_saison: m(63) - 0.06,
    miami_tir1: m(69),
    miami_2011: m(73) - 0.06,
    miami_perd: m(80),
    miami_critiques: m(85) - 0.06,
    miami_vide: m(90) - 0.06,
    miami_entr: m(99) - 0.06,
    miami_tir2: m(108) - 0.75,
    miami_2012: m(109) - 0.06,
    miami_champion: m(114),
    miami_mvpf: m(120) - 0.06,
    miami_2013: m(131) - 0.06,
    miami_tir3: m(140) - 0.75,
    miami_serie: m(142) - 0.06,
    miami_43: m(147),
    miami_coupes: m(152) - 0.06,
    miami_mvp: m(159) - 0.06,
    miami_mvp4: m(161),
    miami_seul: m(169) - 0.06,
    miami_nuit: m(183) - 0.06,
    miami_eteint: m(184) + 0.3,
    miami_neons: m(187),
    miami_fin: m(190) + 3.0,
  };
}

// ------------------------------------------------------------------ tenues (génériques, aucune inscription)
const fig = (peau: string, cheveux: string, haut: string, bas: string, chaussures = "#F2F2F2"): Tenue => ({ genre: "figurant", peau, haut, bas, chaussures, cheveux });
const MIA = (p: string, c: string) => fig(p, c, "#1A1A1E", "#1A1A1E");
const NAVY = (p: string, c: string) => fig(p, c, "#1C2C52", "#1C2C52");
const OKC = (p: string, c: string) => fig(p, c, "#2A6FD0", "#F07A22");
const SAS = (p: string, c: string) => fig(p, c, "#B8BCC4", "#202024");
const T_ARB: Tenue = fig("#C9966C", "#3A2A20", "#C8CCD4", "#1B1B1F", "#1B1B1F");

// ------------------------------------------------------------------ chemins par plans
/** point : instant, x, z, mode, lacet, hauteur du sol */
type Pt = [t: number, x: number, z: number, mode?: Etape["mode"], ry?: number, y?: number];
type Seg = [t0: number, t1: number, pts: Pt[]];
const RANGE: V3 = [0, 0, -720];
const et = ([t, x, z, mode, ry, y]: Pt): Etape => ({ t, p: [x, y ?? 0, z], mode: mode ?? "debout", ry });
/**
 * Compose les étapes d'un personnage plan par plan : rangé hors de vue entre les plans, téléporté juste avant le début de chaque plan
 * (deux étapes à 6 ms d'écart, AVANT la coupe), tenu à sa dernière position jusqu'à la fin du plan.
 */
function plans(t0: number, segs: Seg[]): Etape[] {
  const L: Etape[] = [{ t: t0, p: RANGE, mode: "debout" }];
  for (const [a, b, pts] of segs) {
    const p0 = pts[0];
    L.push({ t: a - 0.012, p: RANGE, mode: "debout" });
    L.push(et([a - 0.006, p0[1], p0[2], "debout", p0[4], p0[5]]));
    for (const p of pts) L.push(et([Math.max(p[0], a - 0.004), p[1], p[2], p[3], p[4], p[5]]));
    const q = pts[pts.length - 1];
    L.push(et([b - 0.014, q[1], q[2], "debout", q[4], q[5]]));
    L.push({ t: b - 0.008, p: RANGE, mode: "debout" });
  }
  return L;
}
const vers = (a: [number, number], b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[1]);
/** un plan immobile */
const fixe = (a: number, b: number, x: number, z: number, ry: number, y = 0): Seg => [a, b, [[a, x, z, "debout", ry, y]]];

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.miami_debut - 4;
  const L: Habitant[] = [];
  const add = (id: string, tenue: Tenue, graine: number, echelle: number, segs: Seg[]) => L.push({ id, tenue, graine, echelle, etapes: plans(t0, segs) });

  // ================================================================ STUDIO (8 juillet 2010)
  const s0 = ev.miami_debut;
  const s1 = ev.miami_rue;
  const ST = (p: V3): [number, number] => [OS[0] + p[0], OS[2] + p[2]];
  const [lx, lz] = ST(TABOURET_LBJ);
  const [hx, hz] = ST(TABOURET_HOTE);
  add("miami.lbjc", T_LBJ_COSTUME, 0.31, E_LBJ, [fixe(s0, s1, lx, lz, O + 0.55)]);
  add("miami.hote", fig("#C9966C", "#5A5A5E", "#3A3F4A", "#2E323C", "#101014"), 0.47, 0.98, [fixe(s0, s1, hx, hz, E - 0.55)]);
  CAMERAS.forEach(([x, z, r], i) => {
    if (i === 1) return;
    add(`miami.op${i}`, fig(["#EDBE98", "#8A5A3C"][i % 2], "#17120F", "#16161A", "#202026", "#101014"), 0.2 + i * 0.3, 0.97, [fixe(s0, s1, OS[0] + x + Math.sin(r) * 1.25, OS[2] + z + Math.cos(r) * 1.25, r + PI)]);
  });

  // ================================================================ RUE de Cleveland
  const r0 = ev.miami_rue;
  const r1 = ev.miami_feu;
  const r2 = ev.miami_ville;
  const SUP: Array<[string, string, string, string]> = [
    ["#EDBE98", "#7A5A38", "#6E1F2E", "#2C3A55"],
    ["#8A5A3C", "#0C0A09", "#E8B84A", "#22262E"],
    ["#C9966C", "#3A2A20", "#6E1F2E", "#2C3A55"],
    ["#6B4630", "#17120F", "#2A2A30", "#3A3A44"],
    ["#F0C4A0", "#B9B9B9", "#6E1F2E", "#22262E"],
    ["#A8714A", "#17120F", "#E8B84A", "#2C3A55"],
    ["#EDBE98", "#3A2A20", "#6E1F2E", "#3A3A44"],
    ["#8A5A3C", "#0C0A09", "#5A1424", "#22262E"],
  ];
  // devant la vitrine (dos à la rue), puis ils se détournent ; autour du baril
  const vitrine: Array<[number, number]> = [[-2.2, -4.6], [2.3, -4.5], [-1.2, -3.5], [1.3, -3.5], [-3.6, -4.0], [3.7, -3.9], [-4.4, -5.2], [4.6, -5.4]];
  const baril: Array<[number, number]> = [[12.4, -4.7], [15.7, -4.9], [12.6, -6.0], [15.9, -5.9], [11.0, -3.0], [17.6, -3.6], [10.0, -5.2], [18.4, -5.0]];
  const sol = (z: number) => (z < -3.2 ? 0.18 : 0);
  SUP.forEach(([p, c, h, b], i) => {
    const [vx, vz] = vitrine[i];
    const d = ev.miami_detour + i * 0.13;
    const part = i === 5 ? -9.5 : i === 6 ? 9.5 : null;
    const ptsA: Pt[] = [[r0, vx, OR[2] + vz, "debout", PI + (vx * -0.05), sol(vz)], [d, vx, OR[2] + vz, "debout", PI, sol(vz)], [d + 0.35, vx, OR[2] + vz, "debout", (i % 2 ? 0.4 : -0.4), sol(vz)]];
    if (part !== null) ptsA.push([d + 0.5, vx, OR[2] + vz, "marche", undefined, sol(vz)], [d + 3.2, part, OR[2] + vz - 0.4, "debout", part > 0 ? E : O, 0.18]);
    const [bx2, bz] = baril[i];
    const fb = vers([bx2, bz], [BARIL[0], BARIL[2]]);
    add(`miami.f${i + 1}`, fig(p, c, h, b, "#22222A"), 0.13 + i * 0.11, 0.94 + (i % 3) * 0.04, [
      [r0, r1, ptsA],
      fixe(r1, r2, bx2, OR[2] + bz, fb, sol(bz)),
    ]);
  });

  // ================================================================ ARÈNE (2010-2013)
  const W = {
    trio: [ev.miami_trio, ev.miami_saison],
    saison: [ev.miami_saison, ev.miami_2011],
    a2011: [ev.miami_2011, ev.miami_critiques],
    crit: [ev.miami_critiques, ev.miami_vide],
    vide: [ev.miami_vide, ev.miami_entr],
    entr: [ev.miami_entr, ev.miami_2012],
    a2012: [ev.miami_2012, ev.miami_mvpf],
    mvpf: [ev.miami_mvpf, ev.miami_2013],
    a2013: [ev.miami_2013, ev.miami_coupes],
    coupes: [ev.miami_coupes, ev.miami_mvp],
    seul: [ev.miami_seul, ev.miami_nuit],
  } as const;
  const tr = ev.miami_trio;
  const t1a = ev.miami_tir1;
  const t2a = ev.miami_tir2;
  const t3a = ev.miami_tir3;
  // ---- LeBron (noir, bandeau rouge)
  add("miami.lbj", T_LBJ_MIAMI, 0.31, E_LBJ, [
    [W.trio[0], W.trio[1], [[tr, -45.0, 7.1, "debout", E], [tr + 2.4, -35.6, 7.1, "debout", E], [tr + 5.2, -25.6, 7.1, "debout", E]]],
    [W.saison[0], W.saison[1], [[W.saison[0], 7.6, -3.2, "debout", E], [t1a - 1.1, 10.2, -2.5, "debout", 1.35]]],
    [W.a2011[0], W.a2011[1], [[W.a2011[0], -2.6, 3.6, "debout", -2.2], [W.a2011[1] - 0.3, -8.4, 7.4, "debout", -1.0]]],
    fixe(W.crit[0], W.crit[1], 0, 0, 0),
    fixe(W.vide[0], W.vide[1], -9.5, -14.15, 0),
    [W.entr[0], W.entr[1], [[W.entr[0], 5.2, 4.6, "debout", 1.6], [W.entr[0] + 1.0, 8.4, 3.0, "debout", vers([8.4, 3.0], [20.2, 0])]]],
    fixe(W.a2012[0], W.a2012[1], 0.4, 0.2, 0.3),
    fixe(W.mvpf[0], W.mvpf[1], 0, 0, 0.15),
    [W.a2013[0], W.a2013[1], [[W.a2013[0], 6.0, -4.4, "debout", 1.3], [t3a - 1.2, 7.6, -3.6, "debout", vers([7.6, -3.6], [20.2, 0])]]],
    fixe(W.coupes[0], W.coupes[1], 0, -2.1, 0),
    fixe(W.seul[0], W.seul[1], 0, 0, 0),
  ]);
  // ---- coéquipiers (noir) : deux d'entre eux sont les « silhouettes » du tunnel
  const coeq = (id: string, tenue: Tenue, graine: number, ech: number, s: Seg[]) => add(id, tenue, graine, ech, s);
  coeq("miami.t1", MIA("#6B4630", "#0C0A09"), 0.21, 1.02, [
    [W.trio[0], W.trio[1], [[tr, -34.4, 5.4, "debout", E + 0.2], [tr + 2.4, -34.4, 5.4, "debout", E], [tr + 5.2, -24.4, 5.0, "debout", E]]],
    fixe(W.saison[0], W.saison[1], 15.0, 6.6, E),
    fixe(W.a2011[0], W.a2011[1], -4.2, -3.0, -2.6),
    fixe(W.a2012[0], W.a2012[1], -1.6, 1.9, 2.4),
    fixe(W.mvpf[0], W.mvpf[1], -2.3, -1.1, 0.9),
    fixe(W.a2013[0], W.a2013[1], 14.2, 5.0, E),
    fixe(W.coupes[0], W.coupes[1], -3.4, -1.7, 0.3),
  ]);
  coeq("miami.t2", MIA("#C9966C", "#17120F"), 0.58, 1.09, [
    [W.trio[0], W.trio[1], [[tr, -34.4, 8.8, "debout", E - 0.2], [tr + 2.4, -34.4, 8.8, "debout", E], [tr + 5.2, -24.4, 9.2, "debout", E]]],
    fixe(W.saison[0], W.saison[1], 16.6, -7.0, E),
    fixe(W.a2011[0], W.a2011[1], -7.2, 0.8, -1.4),
    fixe(W.a2012[0], W.a2012[1], 2.4, 2.0, -2.4),
    fixe(W.mvpf[0], W.mvpf[1], 2.4, -1.0, -0.8),
    fixe(W.a2013[0], W.a2013[1], 17.0, 3.2, O),
    fixe(W.coupes[0], W.coupes[1], 3.5, -1.6, -0.3),
  ]);
  coeq("miami.t3", MIA("#EDBE98", "#7A5A38"), 0.36, 0.95, [
    fixe(W.saison[0], W.saison[1], 5.6, 6.2, E),
    fixe(W.a2012[0], W.a2012[1], -1.1, -1.7, 0.6),
    fixe(W.mvpf[0], W.mvpf[1], -1.3, -2.7, 0.4),
    fixe(W.a2013[0], W.a2013[1], 4.0, 5.0, E),
  ]);
  coeq("miami.t4", MIA("#8A5A3C", "#17120F"), 0.74, 1.0, [
    fixe(W.saison[0], W.saison[1], 13.2, 1.8, E),
    fixe(W.a2012[0], W.a2012[1], 2.1, -1.5, -0.6),
    fixe(W.mvpf[0], W.mvpf[1], 1.5, -2.8, -0.4),
    fixe(W.a2013[0], W.a2013[1], 14.0, 2.5, E),
  ]);
  // ---- adversaires 2011 (bleu marine) : en défense, puis ils fêtent leur titre au centre
  const nav: Array<[string, string, number, [number, number, number], [number, number, number]]> = [
    ["#8A5A3C", "#0C0A09", 1.03, [11.6, -2.2, O], [1.5, 1.2, -2.0]],
    ["#EDBE98", "#7A5A38", 0.97, [16.0, 5.0, O], [2.9, -0.6, -1.0]],
    ["#C9966C", "#3A2A20", 1.06, [17.2, -5.0, O], [0.5, -1.7, 0.6]],
    ["#6B4630", "#17120F", 1.0, [12.2, 4.6, O], [3.3, 2.3, 2.6]],
  ];
  nav.forEach(([p, c, e, a, b], i) =>
    add(`miami.n${i + 1}`, NAVY(p, c), 0.15 + i * 0.2, e, [
      i === 0 ? [W.saison[0], W.saison[1], [[W.saison[0], a[0], a[1], "debout", a[2]], [t1a - 1.1, 12.0, -2.2, "debout", O - 0.1]]] : fixe(W.saison[0], W.saison[1], a[0], a[1], a[2]),
      fixe(W.a2011[0], W.a2011[1], b[0], b[1], b[2]),
    ]),
  );
  // ---- adversaires 2012 (bleu / orange) : abattus, ils quittent le terrain
  const okc: Array<[string, string, number, [number, number], [number, number]]> = [
    ["#8A5A3C", "#0C0A09", 1.04, [8.0, 3.2], [13.5, 4.4]],
    ["#C9966C", "#17120F", 0.98, [9.5, -2.6], [14.5, -3.8]],
    ["#6B4630", "#0C0A09", 1.08, [11.0, 0.8], [16.4, 0.6]],
    ["#EDBE98", "#3A2A20", 0.96, [7.0, -5.4], [12.0, -6.6]],
  ];
  okc.forEach(([p, c, e, a, b], i) =>
    add(`miami.o${i + 1}`, OKC(p, c), 0.33 + i * 0.17, e, [
      [W.a2012[0], W.a2012[1], [[W.a2012[0], a[0], a[1], "debout", O], [ev.miami_champion + 0.6 + i * 0.2, a[0], a[1], "debout", O], [W.a2012[1] - 0.1, b[0], b[1], "debout", E]]],
    ]),
  );
  // ---- adversaires 2013 (argent / noir)
  const sas: Array<[string, string, number, [number, number, number]]> = [
    ["#EDBE98", "#7A5A38", 1.04, [9.6, -3.0, vers([9.6, -3.0], [7.6, -3.6])]],
    ["#8A5A3C", "#0C0A09", 1.0, [15.2, 4.0, O]],
    ["#C9966C", "#3A2A20", 1.07, [18.4, 1.2, O]],
    ["#6B4630", "#17120F", 0.97, [12.5, 2.8, O]],
  ];
  sas.forEach(([p, c, e, a], i) =>
    add(`miami.s${i + 1}`, SAS(p, c), 0.42 + i * 0.13, e, [
      i === 0
        ? [W.a2013[0], W.a2013[1], [[W.a2013[0], 8.6, -3.8, "debout", O], [t3a - 1.2, a[0], a[1], "debout", a[2]]]]
        : fixe(W.a2013[0], W.a2013[1], a[0], a[1], a[2]),
    ]),
  );
  add("miami.arb", T_ARB, 0.5, 1.0, [fixe(W.saison[0], W.saison[1], 15.0, -10.6, 0), fixe(W.a2013[0], W.a2013[1], 13.0, 10.6, PI)]);
  void t2a;
  return L;
}
