/**
 * Lieu « arene » — scénario : personnages (routes datées calées sur les mots), actions (poses datées), trajectoires des ballons, instants clés et ambiance de la salle.
 * Scènes couvertes (indice dans `npx tsx scripts/mots.ts sportif-jordan`) :
 *   3 (mots 24 → fin) : première saison, blessure, 63 points à Boston, 37,1, trophées de 1988, Pistons, salle vide qui s'éclaire (164,7 → 236,9 s)
 *   4 (mots 0 → 77) : finales 1991, trois titres, trois MVP des Finales ; (mots 162 → fin) : 1993, arène presque vide, tunnel (236,9 → 272,5 et 304,5 → 324,5 s)
 *   5 (mots 40 → 121) : retour de 1995 (vestiaire, téléphone « I'M BACK »), 72 victoires, 1996-1997-1998 (342,4 → 377,2 s)
 *   6 (mots 0 → 17) : janvier 1999, il pose la balle au centre, les lumières s'éteignent une à une (416,2 → 424,5 s)
 * Aucun dialogue, aucun nom lisible, aucun numéro, aucun logo : maillots génériques (blanc/rouge, vert, sombre, violet/or, bleu-vert/jaune).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, type Mode } from "../../../../ville/foule";
import { T_MJ_PRO } from "../../cast";
import { VX, VZ } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
const E = PI / 2; // regarde vers +x (panier est)
const W = -PI / 2; // regarde vers -x (tunnel)
const N = PI; // regarde vers -z (nord)
const SUD = 0; // regarde vers +z (banc)

// ------------------------------------------------------------------ Tenues (génériques, sans inscription ni numéro)
const PEAUX = ["#8A5A3C", "#E6B98F", "#6B4430", "#C98F66", "#A87048", "#F0C9A8"];
const CHEV = ["#0C0A09", "#17120F", "#3A2A1C", "#0C0A09", "#6B6B70"];
const jeu = (haut: string, bas: string, i: number, chaussures = "#F2F2F2"): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut, bas, chaussures, cheveux: CHEV[(i * 2) % CHEV.length] });
export const T_BULLS = (i: number) => jeu("#F2F2F2", "#B3202A", i, "#14151A");
export const T_CELTICS = (i: number) => jeu("#1F8A4C", "#F2F2F2", i + 1);
export const T_PISTONS = (i: number) => jeu("#22232B", "#2D3E73", i + 2, "#14151A");
export const T_LAKERS = (i: number) => jeu("#6B3FA0", "#E8B93A", i + 3);
export const T_SEATTLE = (i: number) => jeu("#1F9C94", "#F1D04A", i + 4);
export const T_ARBITRE: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#3A3A40", bas: "#1C1C20", chaussures: "#101014", cheveux: "#17120F" };
export const T_SOIGNEUR: Tenue = { genre: "figurant", peau: "#D9A77E", haut: "#E8E8EE", bas: "#2E7D8C", chaussures: "#F2F2F2", cheveux: "#3A2A1C" };

// ------------------------------------------------------------------ Types
export type NomAction =
  | "dribble" | "tir" | "dunk" | "defense" | "contre" | "attente" | "passe" | "tetebasse" | "mainsgenoux" | "regarde" | "celebre" | "coupe" | "groupe"
  | "banc" | "banc-bless" | "assissol" | "bequilles" | "depose" | "salut" | "brascroises" | "arbitre" | "sautballe" | "ballon-sous";
export type Action = { t0: number; t1: number; n: NomAction; /** hauteur de saut ou fréquence de dribble */ a?: number };
type Ancre = "dribble" | "haut" | "sous" | "poitrine" | "bas";
export type Ref = V3 | { id: string; ancre: Ancre };
export type SegBalle =
  | { k: "main"; t0: number; t1: number; id: string; ancre: Ancre; freq?: number }
  | { k: "vol"; t0: number; t1: number; de: Ref; vers: Ref; arc: number }
  | { k: "chute"; t0: number; t1: number; p: V3; dx?: number; dz?: number }
  | { k: "pos"; t0: number; t1: number; p: V3 }
  | { k: "rebond"; t0: number; t1: number; p: V3; freq: number; amp: number };
export type Scenario = {
  habitants: Habitant[];
  actions: Record<string, Action[]>;
  vis: Record<string, Array<[number, number]>>;
  balles: SegBalle[][];
  ev: Record<string, number>;
};

// ------------------------------------------------------------------ Route : liste d'étapes avec « téléportation » entre deux plans
class Route {
  e: Etape[] = [];
  constructor(public id: string, public tenue: Tenue, public graine: number) {}
  private get dernier(): Etape {
    return this.e[this.e.length - 1];
  }
  start(t: number, x: number, z: number, ry?: number) {
    this.e.push({ t, p: [x, 0, z], mode: "debout", ry });
    return this;
  }
  go(t: number, x: number, z: number, mode: Mode = "debout", ry?: number) {
    const d = this.dernier;
    this.e.push({ t: Math.max(t, d.t + 0.002), p: [x, 0, z], mode, ry });
    return this;
  }
  /** Garde la position jusqu'à t. */
  hold(t: number) {
    const d = this.dernier;
    this.e.push({ t: Math.max(t, d.t + 0.002), p: d.p, mode: "debout", ry: d.ry });
    return this;
  }
  /** Apparition ailleurs à l'instant t (coupe entre deux plans). */
  tp(t: number, x: number, z: number, ry?: number) {
    const d = this.dernier;
    const t1 = Math.max(t - 0.003, d.t + 0.001);
    this.e.push({ t: t1, p: d.p, mode: "debout", ry: d.ry });
    this.e.push({ t: t1 + 0.002, p: [x, 0, z], mode: "debout", ry });
    return this;
  }
  habitant(): Habitant {
    return { id: this.id, tenue: this.tenue, etapes: this.e, graine: this.graine, echelle: 1 };
  }
}

/** Ordre dans lequel les projecteurs s'allument (centre d'abord). */
export const ORDRE_LAMPES = [1, 6, 3, 4, 0, 7, 2, 5];

export function scenario(mot: Mot): Scenario {
  /** Les coupes de plan arrivent 0,06 s avant le mot : tous les instants de mise en scène sont avancés d'autant. */
  const t: Mot = (s, k) => mot(s, k) - 0.06;
  const ev: Record<string, number> = {};
  const actions: Record<string, Action[]> = {};
  const vis: Record<string, Array<[number, number]>> = {};
  const act = (id: string, t0: number, t1: number, n: NomAction, a?: number) => {
    (actions[id] ??= []).push({ t0, t1, n, a });
  };
  const visible = (id: string, ...fenetres: Array<[number, number]>) => {
    vis[id] = [...(vis[id] ?? []), ...fenetres];
  };
  const routes: Route[] = [];
  const R = (id: string, tenue: Tenue, g: number) => {
    const r = new Route(id, tenue, g);
    routes.push(r);
    return r;
  };
  const balles: SegBalle[][] = [];
  const B = (...segs: SegBalle[]) => balles.push(segs);

  // ---------- instants clés (secondes globales)
  Object.assign(ev, {
    a3_debut: t(3, 24), a3_28: t(3, 33), a3_rookie: t(3, 42), a3_fracture: t(3, 67), a3_64: t(3, 77), a3_retour: t(3, 79), a3_63: t(3, 94), a3_ot: t(3, 104),
    a3_371: t(3, 127), a3_tr1: t(3, 145), a3_tr2: t(3, 154), a3_p88: t(3, 188), a3_p89: t(3, 190), a3_p90: t(3, 193), a3_vide: t(3, 194), a3_fin: t(4, 0),
    a4_0: t(4, 0), a4_def: t(4, 18), a4_fete: t(4, 29), a4_c1: t(4, 41), a4_c2: t(4, 42), a4_c3: t(4, 44), a4_m1: t(4, 48), a4_m2: t(4, 50), a4_m3: t(4, 52),
    a4_h: t(4, 56), a4_b1: t(4, 67), a4_b2: t(4, 68), a4_b3: t(4, 70), a4_monte: t(4, 71), a4_fin1: t(4, 78),
    a4_93: t(4, 162), a4_pere: t(4, 180), a4_plaque: t(4, 201), a4_fin2: t(5, 0),
    a5_0: t(5, 40), a5_vest: t(5, 57), a5_tel: t(5, 63), a5_texte: t(5, 70), a5_sortie: t(5, 79), a5_96: t(5, 85), a5_72: t(5, 94), a5_p96: t(5, 103), a5_p97: t(5, 109), a5_p98: t(5, 112),
    a5_v1: t(5, 116), a5_v2: t(5, 119), a5_v3: t(5, 121), a5_fin: t(5, 122),
    a6_0: t(6, 0), a6_off: t(6, 9), a6_fin: t(6, 18),
  });
  // pastilles de la finale 1991 : [instant, victoires Bulls, victoires adverses]
  ev.a4_pa0 = t(4, 18);
  ev.a4_pa1 = t(4, 25) - 0.2;
  ev.a4_pa2 = t(4, 26) + 0.05;
  ev.a4_pa3 = t(4, 27) + 0.1;
  ev.a4_pa4 = t(4, 28) + 0.1;

  // =========================================================== MICHAEL JORDAN (tenue « pro »)
  const mj = R("arene.mj", T_MJ_PRO, 1);
  const a = ev;
  mj.start(a.a3_debut - 0.6, -4, 0.5, E).hold(a.a3_debut + 1.0);
  mj.go(t(3, 31) - 0.35, 8.5, -2, "course").go(t(3, 33) - 0.05, 13, -1.5).hold(t(3, 40) - 0.2);
  mj.tp(t(3, 40), 3.4, 0.8, W).hold(t(3, 50) - 0.05);
  // montée rapide et dunk
  mj.tp(t(3, 50), -4, -1.5, E).go(t(3, 49) + 2.55, 14.5, 0, "course").go(t(3, 49) + 3.5, 17.9, 0).hold(t(3, 57) - 0.1);
  // la chute
  mj.tp(t(3, 57), -2, 5.5, E).go(a.a3_fracture - 0.1, 7.5, -0.5).hold(t(3, 73) - 0.1);
  // béquilles puis banc
  mj.tp(t(3, 73), -2.5, 8.8, SUD).go(t(3, 73) + 1.5, -5.9, 12.2).go(t(3, 73) + 2.0, -6.5, 13.4, "debout", N).hold(t(3, 79) - 0.4);
  // retour par le tunnel
  mj.tp(t(3, 79), -44, 0, E).go(t(3, 88) - 0.1, -21.5, 0.3, "course").hold(t(3, 88) - 0.05);
  mj.tp(t(3, 88), -1.3, 0, E).hold(t(3, 94) - 0.05);
  // 63 points
  mj.tp(t(3, 94), 3, -5, E).go(t(3, 94) + 0.95, 9.5, -2.5).hold(t(3, 101) - 0.05);
  mj.tp(t(3, 101), 12.5, 0, W).hold(t(3, 106) - 0.05);
  mj.tp(t(3, 106), 0.8, 0.5, E).hold(t(3, 121) - 0.05);
  // 37,1 : deux tirs
  mj.tp(t(3, 121), -9, 3, E).go(t(3, 121) + 0.9, 3, 3.5).hold(t(3, 133) - 0.05);
  mj.tp(t(3, 133), 5, -6, E).go(t(3, 133) + 1.5, 14.8, -1.0, "course").go(t(3, 133) + 2.2, 17.9, -0.2).hold(t(3, 141) - 0.05);
  // cérémonie 1988
  mj.tp(t(3, 141), 0, -1.2, SUD).hold(t(3, 158) - 0.05);
  // seul contre les Pistons
  mj.tp(t(3, 158), -6, 0, E).go(t(3, 158) + 1.4, -1, -1.5).go(t(3, 158) + 2.2, 4, 0.5).hold(t(3, 169) - 0.05);
  mj.tp(t(3, 169), 8, 0.5, E).hold(t(3, 174) - 0.05);
  mj.tp(t(3, 174), -14, 0, E).hold(t(3, 182) - 0.05);
  mj.tp(t(3, 182), -2, 0, E).hold(t(3, 189) - 0.06);
  mj.tp(t(3, 189), 0, 6, N).hold(t(3, 194));
  // 1991
  mj.tp(t(4, 0) - 0.03, -1.6, 0, E).hold(t(4, 0) + 3.2).go(t(4, 0) + 4.0, -6, 3).hold(t(4, 10) - 0.05);
  mj.tp(t(4, 10), -6, 4, E).go(t(4, 10) + 1.9, 12.5, 1.5, "course").go(t(4, 10) + 2.8, 16.3, 0.8).hold(t(4, 18) - 0.05);
  mj.tp(t(4, 18), -5.6, 13.45, N).hold(t(4, 29) - 0.1);
  mj.tp(t(4, 29) - 0.05, 0, 0, SUD).hold(t(4, 45) - 0.05);
  mj.tp(t(4, 56), 0, 2.6, SUD).hold(t(4, 78));
  // 1993
  mj.tp(t(4, 162) - 0.03, 1.5, 0.5, E).hold(t(4, 174) - 0.05);
  mj.tp(t(4, 174), 5.5, 0.4, E).hold(t(4, 180) - 0.05);
  mj.tp(t(4, 180), -10, 0, W).hold(t(4, 195) - 0.05);
  mj.go(t(4, 195) + 2.5, -16, 2.4).go(t(4, 195) + 18, -64, 2.4);
  // 1995 : aube, vestiaire, retour
  mj.tp(t(5, 40) - 0.03, -3, 0, E).hold(t(5, 74) - 0.2);
  mj.tp(t(5, 74) - 0.03, VX, VZ + 9, N).go(t(5, 79) - 0.2, VX, VZ + 1.2).hold(t(5, 79) - 0.05);
  mj.tp(t(5, 79), -38, 0, E).go(t(5, 84) - 0.05, -17, 0.5, "course").hold(t(5, 84) - 0.03);
  mj.tp(t(5, 84), -8, -3, E).go(t(5, 84) + 2.1, 13.3, -1.2, "course").go(t(5, 84) + 2.9, 17.5, -0.5).hold(t(5, 90) - 0.05);
  mj.tp(t(5, 90), 0, 5, SUD).hold(t(5, 103) - 0.05);
  mj.tp(t(5, 113), 0, -1.4, SUD).hold(t(5, 122));
  // 1999
  mj.tp(t(6, 0) - 0.03, -17, 0, E).go(t(6, 0) + 3.8, -1.2, 0).hold(t(6, 9) - 1.4).go(t(6, 9) - 0.6, -1.2, 0).hold(t(6, 9) + 1.4).go(t(6, 9) + 3.2, -6.5, 0.2).hold(t(6, 18));
  visible("arene.mj", [a.a3_debut - 0.7, t(3, 194)], [t(4, 0) - 0.03, t(4, 45)], [t(4, 56), t(4, 78)], [t(4, 162) - 0.03, t(5, 0) + 0.3], [t(5, 40) - 0.03, t(5, 103)], [t(5, 113) - 0.03, t(5, 122)], [t(6, 0) - 0.03, t(6, 18)]);
  // actions du héros
  const mjA = (t0: number, t1: number, n: NomAction, x?: number) => act("arene.mj", t0, t1, n, x);
  mjA(a.a3_debut - 0.6, t(3, 31) - 0.35, "dribble");
  mjA(t(3, 31) - 0.35, t(3, 33) - 0.05, "dribble", 3.1);
  mjA(t(3, 33) - 0.05, t(3, 33) + 0.8, "tir", 1.5);
  mjA(t(3, 40), t(3, 50) - 0.05, "ballon-sous");
  mjA(t(3, 50), t(3, 49) + 2.55, "dribble", 3.1);
  mjA(t(3, 49) + 2.55, t(3, 49) + 3.4, "dunk", 1.4);
  mjA(t(3, 57), a.a3_fracture - 0.1, "dribble", 2.8);
  mjA(a.a3_fracture - 0.05, t(3, 73) - 0.05, "assissol");
  mjA(t(3, 73), t(3, 73) + 1.9, "bequilles");
  mjA(t(3, 73) + 1.9, t(3, 79) - 0.3, "banc-bless");
  mjA(t(3, 88), t(3, 88) + 1.1, "attente");
  mjA(t(3, 88) + 1.1, t(3, 94) - 0.05, "sautballe");
  mjA(t(3, 94), t(3, 94) + 0.95, "dribble", 3);
  mjA(t(3, 94) + 0.95, t(3, 94) + 2.25, "tir", 1.55);
  mjA(t(3, 101), t(3, 106) - 0.05, "mainsgenoux");
  mjA(t(3, 106), t(3, 121) - 0.05, "regarde");
  mjA(t(3, 121), t(3, 121) + 0.9, "dribble", 3);
  mjA(t(3, 121) + 0.9, t(3, 121) + 1.7, "tir", 1.5);
  mjA(t(3, 121) + 2.15, t(3, 121) + 2.85, "tir", 1.5);
  mjA(t(3, 133), t(3, 133) + 1.5, "dribble", 3.1);
  mjA(t(3, 133) + 1.5, t(3, 133) + 2.3, "dunk", 1.4);
  mjA(t(3, 141), a.a3_tr2 + 1.4, "celebre");
  mjA(t(3, 158), t(3, 158) + 2.2, "dribble", 2.6);
  mjA(t(3, 158) + 2.2, t(3, 158) + 2.9, "tir", 1.4);
  mjA(t(3, 158) + 3.0, t(3, 169) - 0.05, "tetebasse");
  mjA(t(3, 169), t(3, 169) + 0.5, "ballon-sous");
  mjA(t(3, 169) + 0.5, t(3, 169) + 0.95, "passe");
  mjA(t(3, 169) + 1.9, t(3, 169) + 2.4, "attente");
  mjA(t(3, 182), t(3, 189) - 0.1, "dribble", 2.2);
  mjA(t(3, 189), t(3, 194), "tetebasse");
  mjA(t(4, 0) - 0.03, t(4, 0) + 3.2, "groupe");
  mjA(t(4, 0) + 4.0, t(4, 10) - 0.05, "attente");
  mjA(t(4, 10), t(4, 10) + 1.9, "dribble", 3.0);
  mjA(t(4, 10) + 1.9, t(4, 10) + 2.8, "tir", 1.5);
  mjA(t(4, 18), t(4, 29) - 0.1, "banc");
  mjA(t(4, 29) - 0.05, t(4, 45), "coupe");
  mjA(t(4, 56), t(4, 78), "coupe");
  mjA(t(4, 162) - 0.03, t(4, 167), "dribble", 1.7);
  mjA(t(4, 167), t(4, 174) - 0.05, "ballon-sous");
  mjA(t(4, 174), t(4, 174) + 0.9, "dribble", 1.9);
  mjA(t(4, 174) + 0.9, t(4, 174) + 1.7, "tir", 0.6);
  mjA(t(4, 174) + 1.8, t(4, 195) - 0.05, "tetebasse");
  mjA(t(4, 195), t(5, 0) + 0.3, "ballon-sous");
  mjA(t(5, 40) - 0.03, t(5, 57), "regarde");
  mjA(t(5, 74), t(5, 79), "attente");
  mjA(t(5, 79), t(5, 84), "dribble", 0.0);
  mjA(t(5, 84), t(5, 84) + 2.1, "dribble", 3.0);
  mjA(t(5, 84) + 2.1, t(5, 84) + 3.0, "dunk", 1.4);
  mjA(t(5, 90), t(5, 103), "celebre");
  mjA(t(5, 113), t(5, 122), "celebre");
  mjA(t(6, 0), t(6, 9) - 1.4, "ballon-sous");
  mjA(t(6, 9) - 1.4, t(6, 9) - 0.3, "depose");
  mjA(t(6, 9) - 0.3, t(6, 9) + 1.4, "tetebasse");

  // ---------- ballons de Jordan
  // première saison : dribble, tir, ballon dans le filet
  const tirer = (id: string, t0: number, tRel: number, tIn: number, sx: number, z0 = 0) => {
    const but: V3 = [sx * 18.3, 4.95, z0];
    return [
      { k: "main", t0, t1: tRel, id, ancre: "haut" },
      { k: "vol", t0: tRel, t1: tIn, de: { id, ancre: "haut" }, vers: but, arc: 1.8 },
      { k: "chute", t0: tIn, t1: tIn + 2.2, p: [sx * 18.3, 4.5, z0], dx: sx * 0.6 },
    ] as SegBalle[];
  };
  B(
    { k: "main", t0: a.a3_debut - 0.6, t1: t(3, 33) - 0.05, id: "arene.mj", ancre: "dribble", freq: 3.0 },
    ...tirer("arene.mj", t(3, 33) - 0.05, t(3, 33) + 0.4, t(3, 33) + 1.1, 1),
    { k: "pos", t0: t(3, 33) + 3.3, t1: t(3, 40), p: [19.5, 0.3, 1.5] },
    { k: "main", t0: t(3, 40), t1: t(3, 50) - 0.05, id: "arene.mj", ancre: "sous" },
    { k: "main", t0: t(3, 50), t1: t(3, 49) + 2.55, id: "arene.mj", ancre: "dribble", freq: 3.1 },
    { k: "main", t0: t(3, 49) + 2.55, t1: t(3, 49) + 3.2, id: "arene.mj", ancre: "haut" },
    { k: "chute", t0: t(3, 49) + 3.2, t1: t(3, 57) - 0.05, p: [18.3, 4.6, -0.2], dx: 0.9 },
    { k: "main", t0: t(3, 57), t1: a.a3_fracture - 0.1, id: "arene.mj", ancre: "dribble", freq: 2.8 },
    { k: "vol", t0: a.a3_fracture - 0.1, t1: a.a3_fracture + 0.55, de: { id: "arene.mj", ancre: "dribble" }, vers: [11.5, 0.3, 2.4], arc: 1.2 },
    { k: "pos", t0: a.a3_fracture + 0.55, t1: t(3, 73), p: [11.5, 0.3, 2.4] },
    { k: "pos", t0: t(3, 73), t1: t(3, 79), p: [-10.2, 0.3, 11.2] },
  );
  // 63 points
  B(
    { k: "main", t0: t(3, 88) - 0.05, t1: t(3, 88) + 1.4, id: "arene.arb", ancre: "haut" },
    { k: "vol", t0: t(3, 88) + 1.4, t1: t(3, 94) - 0.04, de: [0, 5.0, 0.2], vers: [0, 3.2, 0.1], arc: 4.4 },
  );
  B(
    { k: "main", t0: t(3, 94), t1: t(3, 94) + 0.95, id: "arene.mj", ancre: "dribble", freq: 3.0 },
    ...tirer("arene.mj", t(3, 94) + 0.95, t(3, 94) + 1.6, t(3, 94) + 2.3, 1, 0.0),
    { k: "pos", t0: t(3, 94) + 4.5, t1: t(3, 121), p: [19.7, 0.3, 2.4] },
  );
  // 37,1 : deux tirs, une passe
  B(
    { k: "main", t0: t(3, 121), t1: t(3, 121) + 0.9, id: "arene.mj", ancre: "dribble", freq: 3.0 },
    ...tirer("arene.mj", t(3, 121) + 0.9, t(3, 121) + 1.3, t(3, 121) + 2.0, 1, 0),
  );
  B(
    { k: "main", t0: t(3, 121) + 0.9, t1: t(3, 121) + 1.75, id: "arene.b1", ancre: "poitrine" },
    { k: "vol", t0: t(3, 121) + 1.75, t1: t(3, 121) + 2.1, de: { id: "arene.b1", ancre: "poitrine" }, vers: { id: "arene.mj", ancre: "poitrine" }, arc: 0.5 },
    { k: "main", t0: t(3, 121) + 2.1, t1: t(3, 121) + 2.2, id: "arene.mj", ancre: "poitrine" },
    { k: "main", t0: t(3, 121) + 2.2, t1: t(3, 121) + 2.45, id: "arene.mj", ancre: "haut" },
    { k: "vol", t0: t(3, 121) + 2.45, t1: t(3, 121) + 3.0, de: { id: "arene.mj", ancre: "haut" }, vers: [18.3, 4.95, 0], arc: 1.6 },
    { k: "chute", t0: t(3, 121) + 3.0, t1: t(3, 133) - 0.05, p: [18.3, 4.5, 0], dx: 0.5 },
  );
  B(
    { k: "main", t0: t(3, 133), t1: t(3, 133) + 1.5, id: "arene.mj", ancre: "dribble", freq: 3.1 },
    { k: "main", t0: t(3, 133) + 1.5, t1: t(3, 133) + 2.1, id: "arene.mj", ancre: "haut" },
    { k: "chute", t0: t(3, 133) + 2.1, t1: t(3, 141) - 0.05, p: [18.3, 4.6, -0.2], dx: 0.9 },
  );
  // seul contre les Pistons : tir manqué ; ronde de passes
  B(
    { k: "main", t0: t(3, 158), t1: t(3, 158) + 2.2, id: "arene.mj", ancre: "dribble", freq: 2.6 },
    { k: "main", t0: t(3, 158) + 2.2, t1: t(3, 158) + 2.55, id: "arene.mj", ancre: "haut" },
    { k: "vol", t0: t(3, 158) + 2.55, t1: t(3, 158) + 3.1, de: { id: "arene.mj", ancre: "haut" }, vers: [17.9, 4.85, 0.3], arc: 1.2 },
    { k: "vol", t0: t(3, 158) + 3.1, t1: t(3, 158) + 3.75, de: [17.9, 4.85, 0.3], vers: [14.0, 0.3, 2.6], arc: 2.2 },
    { k: "rebond", t0: t(3, 158) + 3.75, t1: t(3, 169) - 0.05, p: [14.0, 0.3, 2.6], freq: 1.2, amp: 0.3 },
  );
  B(
    { k: "main", t0: t(3, 169), t1: t(3, 169) + 0.5, id: "arene.mj", ancre: "poitrine" },
    { k: "vol", t0: t(3, 169) + 0.5, t1: t(3, 169) + 0.95, de: { id: "arene.mj", ancre: "poitrine" }, vers: { id: "arene.b1", ancre: "poitrine" }, arc: 0.6 },
    { k: "main", t0: t(3, 169) + 0.95, t1: t(3, 169) + 1.25, id: "arene.b1", ancre: "poitrine" },
    { k: "vol", t0: t(3, 169) + 1.25, t1: t(3, 169) + 1.7, de: { id: "arene.b1", ancre: "poitrine" }, vers: { id: "arene.b2", ancre: "poitrine" }, arc: 0.6 },
    { k: "main", t0: t(3, 169) + 1.7, t1: t(3, 169) + 1.95, id: "arene.b2", ancre: "poitrine" },
    { k: "vol", t0: t(3, 169) + 1.95, t1: t(3, 169) + 2.35, de: { id: "arene.b2", ancre: "poitrine" }, vers: { id: "arene.mj", ancre: "poitrine" }, arc: 0.5 },
    { k: "main", t0: t(3, 169) + 2.35, t1: t(3, 174) - 0.05, id: "arene.mj", ancre: "poitrine" },
  );
  B({ k: "main", t0: t(3, 182), t1: t(3, 189) - 0.1, id: "arene.mj", ancre: "dribble", freq: 2.2 }, { k: "pos", t0: t(3, 189) - 0.1, t1: t(3, 194), p: [-0.4, 0.3, 6.8] });
  // salle vide : le ballon au centre
  B({ k: "pos", t0: t(3, 194), t1: t(4, 0) + 0.2, p: [0, 0.3, 0] });
  // 1991
  B(
    { k: "main", t0: t(4, 10), t1: t(4, 10) + 1.9, id: "arene.mj", ancre: "dribble", freq: 3.0 },
    ...tirer("arene.mj", t(4, 10) + 1.9, t(4, 10) + 2.3, t(4, 10) + 2.8, 1, 0.7),
  );
  B({ k: "rebond", t0: t(4, 18), t1: t(4, 29), p: [-3.5, 0.3, 12.0], freq: 0.9, amp: 0.22 });
  B({ k: "main", t0: t(4, 162) - 0.03, t1: t(4, 167), id: "arene.mj", ancre: "dribble", freq: 1.7 }, { k: "main", t0: t(4, 167), t1: t(4, 174) - 0.05, id: "arene.mj", ancre: "sous" });
  B(
    { k: "main", t0: t(4, 174), t1: t(4, 174) + 0.9, id: "arene.mj", ancre: "dribble", freq: 1.9 },
    ...tirer("arene.mj", t(4, 174) + 0.9, t(4, 174) + 1.35, t(4, 174) + 1.95, 1, 0),
    { k: "pos", t0: t(4, 174) + 4.2, t1: t(4, 180), p: [19.6, 0.3, 1.8] },
    { k: "main", t0: t(4, 180), t1: t(5, 0) + 0.3, id: "arene.mj", ancre: "sous" },
  );
  // 1995 : ballon au sol dans l'arène vide de l'aube
  B({ k: "pos", t0: t(5, 40) - 0.03, t1: t(5, 57), p: [-2.0, 0.3, 1.0] });
  B({ k: "main", t0: t(5, 79), t1: t(5, 84), id: "arene.mj", ancre: "sous" });
  B(
    { k: "main", t0: t(5, 84), t1: t(5, 84) + 2.1, id: "arene.mj", ancre: "dribble", freq: 3.0 },
    { k: "main", t0: t(5, 84) + 2.1, t1: t(5, 84) + 2.65, id: "arene.mj", ancre: "haut" },
    { k: "chute", t0: t(5, 84) + 2.65, t1: t(5, 90), p: [18.3, 4.6, -0.5], dx: 0.8 },
  );
  // 1999 : il pose la balle au centre
  B(
    { k: "main", t0: t(6, 0), t1: t(6, 9) - 0.9, id: "arene.mj", ancre: "sous" },
    { k: "vol", t0: t(6, 9) - 0.9, t1: t(6, 9) - 0.25, de: { id: "arene.mj", ancre: "sous" }, vers: [0, 0.3, 0], arc: 0.3 },
    { k: "pos", t0: t(6, 9) - 0.25, t1: t(6, 18) + 1, p: [0, 0.3, 0] },
  );

  // =========================================================== COÉQUIPIERS (maillot blanc, short rouge)
  const eq = (n: number) => R(`arene.b${n}`, T_BULLS(n), 2 + n);
  const b1 = eq(1), b2 = eq(2), b3 = eq(3);
  const a24 = a.a3_debut;
  b1.start(a24 - 0.6, -6, 5, E).hold(a24 + 1.0).go(t(3, 31) - 0.3, 7, 6, "course").go(t(3, 33), 12, 5.5).hold(t(3, 40) - 0.2);
  b2.start(a24 - 0.6, -7, -5, E).hold(a24 + 1.0).go(t(3, 31) - 0.3, 6, -6.5, "course").go(t(3, 33), 11, -6).hold(t(3, 40) - 0.2);
  b3.start(a24 - 0.6, -9, 0, E).hold(a24 + 1.0).go(t(3, 31) - 0.3, 4, 1.5, "course").go(t(3, 33), 9, 1).hold(t(3, 40) - 0.2);
  b1.tp(t(3, 50), -6, 4, E).go(t(3, 49) + 2.55, 12, 4.5, "course").hold(t(3, 49) + 3.6);
  b2.tp(t(3, 50), -7, -4, E).go(t(3, 49) + 2.55, 11, -5.5, "course").hold(t(3, 49) + 3.6);
  // match de 1986 (équipiers immobiles autour)
  b1.tp(t(3, 88), -5, 5, E).hold(t(3, 94) - 0.05);
  b2.tp(t(3, 88), -5, -5, E).hold(t(3, 94) - 0.05);
  b3.tp(t(3, 88), -8, 0, E).hold(t(3, 94) - 0.05);
  // 37,1 : un équipier qui passe
  b1.tp(t(3, 121), 10.5, 5.5, W).hold(t(3, 121) + 3.9);
  b2.tp(t(3, 121), 12, -6.5, W).hold(t(3, 121) + 3.9);
  // seul contre les Pistons, puis la ronde de passes
  b1.tp(t(3, 158), 11, 6, W).hold(t(3, 169) - 0.05);
  b2.tp(t(3, 158), 11, -6, W).hold(t(3, 169) - 0.05);
  b3.tp(t(3, 158), 15, 0.5, W).hold(t(3, 169) - 0.05);
  b1.tp(t(3, 169), 12, 6, W).hold(t(3, 174) - 0.05);
  b2.tp(t(3, 169), 12, -6, W).hold(t(3, 174) - 0.05);
  b3.tp(t(3, 169), 15.5, 0.5, W).hold(t(3, 174) - 0.05);
  // 1991 : cercle, match, banc, fête
  b1.tp(t(4, 0) - 0.03, 0, 1.6, N).hold(t(4, 0) + 3.2).go(t(4, 0) + 4.0, 2, 6).hold(t(4, 10) - 0.05);
  b2.tp(t(4, 0) - 0.03, 1.6, 0, W).hold(t(4, 0) + 3.2).go(t(4, 0) + 4.0, 4, -5).hold(t(4, 10) - 0.05);
  b3.tp(t(4, 0) - 0.03, 0, -1.6, SUD).hold(t(4, 0) + 3.2).go(t(4, 0) + 4.0, -3, -2).hold(t(4, 10) - 0.05);
  b1.tp(t(4, 10), -3, -4, E).go(t(4, 10) + 2.0, 8, -5, "course").hold(t(4, 18) - 0.05);
  b2.tp(t(4, 10), -8, -1, E).go(t(4, 10) + 2.0, 11, 4.5, "course").hold(t(4, 18) - 0.05);
  b3.tp(t(4, 10), -9, 5, E).go(t(4, 10) + 2.0, 6, 6, "course").hold(t(4, 18) - 0.05);
  b1.tp(t(4, 29) - 0.05, -3.2, 2.6, SUD).hold(t(4, 40));
  b2.tp(t(4, 29) - 0.05, 3.2, 2.6, SUD).hold(t(4, 40));
  b3.tp(t(4, 29) - 0.05, 0.4, -3.6, SUD).hold(t(4, 40));
  // vestiaire de 1995
  b1.tp(t(5, 74) - 0.03, VX - 5, VZ - 4.2, SUD).hold(t(5, 75) + 0.8).go(t(5, 76) + 0.4, VX - 4, VZ - 1.6).hold(t(5, 79) - 0.05);
  b2.tp(t(5, 74) - 0.03, VX, VZ - 4.2, SUD).hold(t(5, 75) + 1.0).go(t(5, 76) + 0.6, VX + 0.6, VZ - 1.0).hold(t(5, 79) - 0.05);
  b3.tp(t(5, 74) - 0.03, VX + 5, VZ - 4.2, SUD).hold(t(5, 75) + 1.2).go(t(5, 76) + 0.8, VX + 4, VZ - 1.6).hold(t(5, 79) - 0.05);
  // 1996 : la fête sous le tableau
  b1.tp(t(5, 90), -3.5, 5.5, SUD).hold(t(5, 103) - 0.05);
  b2.tp(t(5, 90), 3.5, 5.5, SUD).hold(t(5, 103) - 0.05);
  visible("arene.b1", [a24 - 0.7, t(3, 49) + 3.7], [t(3, 88) - 0.05, t(3, 94) + 0.0], [t(3, 121) - 0.05, t(3, 121) + 3.95], [t(3, 158) - 0.05, t(3, 174) - 0.02], [t(4, 0) - 0.03, t(4, 18) - 0.02], [t(4, 29) - 0.1, t(4, 40)], [t(5, 74) - 0.03, t(5, 79)], [t(5, 90), t(5, 103)]);
  visible("arene.b2", [a24 - 0.7, t(3, 49) + 3.7], [t(3, 88) - 0.05, t(3, 94)], [t(3, 121) - 0.05, t(3, 121) + 3.95], [t(3, 158) - 0.05, t(3, 174) - 0.02], [t(4, 0) - 0.03, t(4, 18) - 0.02], [t(4, 29) - 0.1, t(4, 40)], [t(5, 74) - 0.03, t(5, 79)], [t(5, 90), t(5, 103)]);
  visible("arene.b3", [a24 - 0.7, t(3, 40) - 0.2], [t(3, 88) - 0.05, t(3, 94)], [t(3, 158) - 0.05, t(3, 174) - 0.02], [t(4, 0) - 0.03, t(4, 18) - 0.02], [t(4, 29) - 0.1, t(4, 40)], [t(5, 74) - 0.03, t(5, 79)]);
  act("arene.b1", a24, t(3, 31) - 0.3, "attente");
  for (const [id, t0, t1, n] of [
    ["arene.b1", t(3, 121) + 2.1, t(3, 121) + 2.5, "passe"], ["arene.b1", t(3, 169) + 0.95, t(3, 169) + 1.25, "attente"], ["arene.b1", t(3, 169) + 1.25, t(3, 169) + 1.65, "passe"], ["arene.b2", t(3, 169) + 1.95, t(3, 169) + 2.3, "passe"],
    ["arene.b1", t(4, 0) - 0.03, t(4, 0) + 3.2, "groupe"], ["arene.b2", t(4, 0) - 0.03, t(4, 0) + 3.2, "groupe"], ["arene.b3", t(4, 0) - 0.03, t(4, 0) + 3.2, "groupe"],
    ["arene.b1", t(4, 29) - 0.05, t(4, 40), "celebre"], ["arene.b2", t(4, 29) - 0.05, t(4, 40), "celebre"], ["arene.b3", t(4, 29) - 0.05, t(4, 40), "celebre"],
    ["arene.b1", t(5, 76) + 0.4, t(5, 79), "celebre"], ["arene.b2", t(5, 76) + 0.6, t(5, 79), "celebre"], ["arene.b3", t(5, 76) + 0.8, t(5, 79), "celebre"],
    ["arene.b1", t(5, 90), t(5, 103), "celebre"], ["arene.b2", t(5, 90), t(5, 103), "celebre"],
  ] as Array<[string, number, number, NomAction]>) act(id, t0, t1, n);
  for (const id of ["arene.b1", "arene.b2", "arene.b3"]) {
    act(id, t(3, 88), t(3, 94), "attente");
    act(id, t(3, 158), t(3, 169) - 0.05, "attente");
    act(id, t(4, 18) - 2, t(4, 18), "attente");
  }
  act("arene.b1", t(5, 74) - 0.03, t(5, 76) + 0.4, "attente");

  // =========================================================== CELTICS (vert et blanc) : entre-deux, 63 points
  const ce = (n: number) => R(`arene.ce${n}`, T_CELTICS(n), 10 + n);
  const ce1 = ce(1), ce2 = ce(2), ce3 = ce(3), ce4 = ce(4);
  ce1.start(t(3, 88) - 0.03, 1.3, 0, W).hold(t(3, 94) - 0.05).tp(t(3, 94), 10.8, -1.2, W).hold(t(3, 101) - 0.05).tp(t(3, 101), 5.5, -4, E).hold(t(3, 106) - 0.05);
  ce2.start(t(3, 88) - 0.03, 5, 5, W).hold(t(3, 94) - 0.05).tp(t(3, 94), 10.6, -4.3, W).hold(t(3, 101) - 0.05).tp(t(3, 101), 7.5, 3.4, E).hold(t(3, 106) - 0.05);
  ce3.start(t(3, 88) - 0.03, 5, -5, W).hold(t(3, 94) - 0.05).tp(t(3, 94), 11.8, 2.2, W).hold(t(3, 101) - 0.05).tp(t(3, 101), 3.8, 3.8, E).hold(t(3, 106) - 0.05);
  ce4.start(t(3, 88) - 0.03, 8, 0, W).hold(t(3, 94) - 0.05).tp(t(3, 94), 13.5, 5, W).hold(t(3, 101) - 0.05).tp(t(3, 101), 9, -2, E).hold(t(3, 106) - 0.05);
  for (const id of ["arene.ce1", "arene.ce2", "arene.ce3", "arene.ce4"]) {
    visible(id, [t(3, 88) - 0.03, t(3, 106)]);
    act(id, t(3, 88) - 0.03, t(3, 94) - 0.05, "attente");
    act(id, t(3, 101), t(3, 106), "celebre");
  }
  act("arene.ce1", t(3, 88) + 1.1, t(3, 88) + 1.9, "sautballe");
  act("arene.ce1", t(3, 94), t(3, 94) + 0.95, "defense");
  act("arene.ce1", t(3, 94) + 0.95, t(3, 94) + 2.25, "contre");
  act("arene.ce2", t(3, 94), t(3, 94) + 1.0, "defense");
  act("arene.ce2", t(3, 94) + 1.0, t(3, 94) + 2.2, "contre");
  act("arene.ce3", t(3, 94), t(3, 101), "defense");
  act("arene.ce4", t(3, 94), t(3, 101), "defense");

  // arbitre
  const arb = R("arene.arb", T_ARBITRE, 3);
  arb.start(t(3, 88) - 0.03, 0, 3.6, N).hold(t(3, 94) + 0.4);
  visible("arene.arb", [t(3, 88) - 0.03, t(3, 94) + 0.4]);
  act("arene.arb", t(3, 88) - 0.03, t(3, 88) + 1.4, "arbitre");
  act("arene.arb", t(3, 88) + 1.4, t(3, 94) + 0.4, "attente");

  // soigneur
  const soi = R("arene.soi", T_SOIGNEUR, 4);
  soi.start(a.a3_fracture + 0.3, -4, 13.4, N).go(a.a3_fracture + 1.1, 6.4, 1.6, "course").hold(t(3, 73) - 0.05);
  visible("arene.soi", [a.a3_fracture + 0.2, t(3, 73) - 0.04]);
  act("arene.soi", a.a3_fracture + 1.15, t(3, 73) - 0.05, "attente");

  // =========================================================== PISTONS (maillots sombres)
  const pi = (n: number) => R(`arene.pi${n}`, T_PISTONS(n), 20 + n);
  const pi1 = pi(1), pi2 = pi(2), pi3 = pi(3), pi4 = pi(4), pi5 = pi(5);
  pi1.start(t(3, 158) - 0.02, -3.5, 1.2, W).go(t(3, 158) + 1.4, 0.2, 0.2).go(t(3, 158) + 2.2, 5.6, 2.2).hold(t(3, 169) - 0.05);
  pi2.start(t(3, 158) - 0.02, -1.5, -2.4, W).go(t(3, 158) + 1.4, 1.5, -2.0).go(t(3, 158) + 2.2, 6.5, -2.4).hold(t(3, 169) - 0.05);
  pi3.start(t(3, 158) - 0.02, 0.5, 2.5, W).go(t(3, 158) + 1.4, 3.4, 1.6).go(t(3, 158) + 2.2, 8.0, 3.4).hold(t(3, 169) - 0.05);
  pi1.tp(t(3, 169), 10.2, 2.8, W).hold(t(3, 174) - 0.05);
  pi2.tp(t(3, 169), 13.4, -3, W).hold(t(3, 174) - 0.05);
  pi3.tp(t(3, 169), 9.6, -4.2, W).hold(t(3, 174) - 0.05);
  [pi1, pi2, pi3, pi4, pi5].forEach((p, i) => (i < 3 ? p.tp(t(3, 174), 3, -8 + i * 4, W) : p.start(t(3, 174), 3, -8 + i * 4, W)).hold(t(3, 182) - 0.05));
  const rayon = 2.5;
  pi1.tp(t(3, 182), -2 + rayon, 0, W).hold(t(3, 189) - 0.05);
  pi2.tp(t(3, 182), -2 - rayon * 0.5, -rayon * 0.866, 0.5236).hold(t(3, 189) - 0.05);
  pi3.tp(t(3, 182), -2 - rayon * 0.5, rayon * 0.866, 2.618).hold(t(3, 189) - 0.05);
  for (const id of ["arene.pi1", "arene.pi2", "arene.pi3"]) {
    visible(id, [t(3, 158) - 0.03, t(3, 189) - 0.03]);
    act(id, t(3, 158) - 0.02, t(3, 169) - 0.05, "defense");
    act(id, t(3, 169), t(3, 174) - 0.05, "defense");
    act(id, t(3, 182), t(3, 189) - 0.04, "defense");
  }
  for (const id of ["arene.pi4", "arene.pi5"]) visible(id, [t(3, 174), t(3, 182) - 0.02]);
  for (const id of ["arene.pi1", "arene.pi2", "arene.pi3", "arene.pi4", "arene.pi5"]) act(id, t(3, 174), t(3, 182) - 0.04, "brascroises");

  // =========================================================== LAKERS (violet et or)
  const la = (n: number) => R(`arene.la${n}`, T_LAKERS(n), 30 + n);
  const la1 = la(1), la2 = la(2), la3 = la(3), la4 = la(4);
  [la1, la2, la3, la4].forEach((p, i) => p.start(t(4, 0) - 0.03, 9, -6 + i * 4, W).hold(t(4, 10) - 0.05));
  la1.tp(t(4, 10), -3.5, 3, E).go(t(4, 10) + 1.9, 10.5, 1.2, "course").hold(t(4, 18) - 0.05);
  la2.tp(t(4, 10), 0, 6.5, E).go(t(4, 10) + 2.0, 13.5, 3.5, "course").hold(t(4, 18) - 0.05);
  la3.tp(t(4, 10), -6, -3, E).go(t(4, 10) + 2.0, 8.5, -3.5, "course").hold(t(4, 18) - 0.05);
  la4.tp(t(4, 10), 2, -6, E).go(t(4, 10) + 2.0, 14, -4.5, "course").hold(t(4, 18) - 0.05);
  for (const id of ["arene.la1", "arene.la2", "arene.la3", "arene.la4"]) {
    visible(id, [t(4, 0) - 0.03, t(4, 18) - 0.02]);
    act(id, t(4, 0) - 0.03, t(4, 0) + 3.9, "brascroises");
    act(id, t(4, 10) + 1.9, t(4, 18), "defense");
  }
  act("arene.la1", t(4, 10) + 2.1, t(4, 10) + 2.8, "contre");

  // =========================================================== SEATTLE (bleu-vert et jaune)
  const se = (n: number) => R(`arene.se${n}`, T_SEATTLE(n), 40 + n);
  const se1 = se(1), se2 = se(2), se3 = se(3), se4 = se(4);
  se1.start(t(5, 84) - 0.03, -4.5, -2, E).go(t(5, 84) + 2.2, 14.5, -1.0, "course").hold(t(5, 90) - 0.05);
  se2.start(t(5, 84) - 0.03, -3, -6, E).go(t(5, 84) + 2.2, 11.5, -3.6, "course").hold(t(5, 90) - 0.05);
  se3.start(t(5, 84) - 0.03, -1, 1, E).go(t(5, 84) + 2.2, 13, 2.8, "course").hold(t(5, 90) - 0.05);
  se4.start(t(5, 84) - 0.03, 3, 5, E).go(t(5, 84) + 2.2, 15.5, 4.8, "course").hold(t(5, 90) - 0.05);
  for (const id of ["arene.se1", "arene.se2", "arene.se3", "arene.se4"]) {
    visible(id, [t(5, 84) - 0.03, t(5, 90)]);
    act(id, t(5, 84) + 2.0, t(5, 90), "defense");
  }
  act("arene.se1", t(5, 84) + 2.2, t(5, 84) + 3.0, "contre");

  return { habitants: routes.map((r) => r.habitant()), actions, vis, balles, ev };
}

// ------------------------------------------------------------------ Interface du lieu (contrat)
let cache: { mot: Mot; sc: Scenario } | null = null;
export const scenarioDe = (mot: Mot): Scenario => {
  if (!cache || cache.mot !== mot) cache = { mot, sc: scenario(mot) };
  return cache.sc;
};
export const habitants = (mot: Mot): Habitant[] => scenarioDe(mot).habitants;
export const evenements = (mot: Mot): Record<string, number> => scenarioDe(mot).ev;
