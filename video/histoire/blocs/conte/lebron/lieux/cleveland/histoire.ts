/**
 * Lieu « cleveland » (vidéo LeBron) — scénario : personnages (routes datées calées sur les mots), actions (poses datées), ballons, instants clés.
 * Plages couvertes (indices de `npx tsx scripts/mots.ts sportif-lebron`) :
 *   scène 3, mots 18 → 224 (184,0 → 256,0 s) : Cleveland en hiver, la pression, 29 octobre 2003 (25 points), meilleur débutant, joueur complet,
 *     finales 2007, 48 points contre Detroit, 0 – 4, meilleur joueur 2009 et 2010, le titre qui échappe, l'arène s'assombrit ;
 *   scène 5, mots 0 → 44 (332,6 → 349,4 s) : 2014, retour en ville, accueil, l'arène se rallume, finale 2015 perdue ;
 *   scène 5, mots 150 → 194 (387,4 → 404,9 s) : 52 ans d'attente, ville en fête, bus à impériale, le trophée s'élève en lumière.
 * Aucun dialogue, aucun nom lisible, aucun numéro, aucun logo : maillots génériques (bordeaux pour Cleveland ; blanc/sarcelle, bleu/rouge,
 * noir/argent, bleu/or pour les adversaires). LeBron = `T_LBJ_CLEVELAND` (cast.ts), échelle 1 ; coéquipiers 0,95.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Etape, Habitant, Mode } from "../../../../ville/foule";
import { E_LBJ, T_LBJ_CLEVELAND } from "../../cast";
import { PORTE_X, PONT_TREILLIS_Z, RIV_X0, RUE_Z, VZ, BUS_PONT_Y } from "./ville";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
const E = PI / 2; // regarde vers +x (panier est)
const W = -PI / 2; // regarde vers -x
const N = PI; // regarde vers -z
const SUD = 0; // regarde vers +z

// ------------------------------------------------------------------ Tenues (génériques, sans inscription ni numéro)
const PEAUX = ["#8A5A3C", "#E6B98F", "#6B4430", "#C98F66", "#A87048", "#F0C9A8"];
const CHEV = ["#0C0A09", "#17120F", "#3A2A1C", "#0C0A09", "#6B6B70"];
const jeu = (haut: string, bas: string, i: number, chaussures = "#F2F2F2"): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut, bas, chaussures, cheveux: CHEV[(i * 2) % CHEV.length] });
export const T_CAVS = (i: number) => jeu("#6E1F2E", "#6E1F2E", i);
export const T_BLANCS = (i: number) => jeu("#F2F2F2", "#147A6E", i + 1, "#1A1C22");
export const T_BLEUROUGE = (i: number) => jeu("#1D4E9E", "#C8202F", i + 2);
export const T_NOIRARGENT = (i: number) => jeu("#1A1A1E", "#A9AEB8", i + 3, "#1A1C22");
export const T_BLEUOR = (i: number) => jeu("#24418C", "#E8B93A", i + 4);

// ------------------------------------------------------------------ Types
export type NomAction =
  | "dribble" | "tir" | "dunk" | "defense" | "contre" | "attente" | "passe" | "tetebasse" | "mainsgenoux" | "regarde" | "celebre" | "coupe" | "debutant"
  | "groupe" | "brascroises" | "rebond" | "organise" | "ballon-sous" | "braslever" | "fier";
export type Action = { t0: number; t1: number; n: NomAction; /** hauteur de saut ou fréquence de dribble */ a?: number; /** lacet imposé */ ry?: number };
type Ancre = "dribble" | "haut" | "sous" | "poitrine" | "bas";
export type Ref = V3 | { id: string; ancre: Ancre };
export type SegBalle =
  | { k: "main"; t0: number; t1: number; id: string; ancre: Ancre; freq?: number }
  | { k: "vol"; t0: number; t1: number; de: Ref; vers: Ref; arc: number }
  | { k: "chute"; t0: number; t1: number; p: V3; dx?: number; dz?: number }
  | { k: "pos"; t0: number; t1: number; p: V3 };
export type Scenario = {
  habitants: Habitant[];
  actions: Record<string, Action[]>;
  vis: Record<string, Array<[number, number]>>;
  balles: SegBalle[][];
  ev: Record<string, number>;
};

class Route {
  e: Etape[] = [];
  constructor(public id: string, public tenue: Tenue, public graine: number, public echelle = 1) {}
  private get dernier(): Etape {
    return this.e[this.e.length - 1];
  }
  start(t: number, x: number, z: number, ry?: number, y = 0) {
    this.e.push({ t, p: [x, y, z], mode: "debout", ry });
    return this;
  }
  go(t: number, x: number, z: number, mode: Mode = "debout", ry?: number, y?: number) {
    const d = this.dernier;
    this.e.push({ t: Math.max(t, d.t + 0.002), p: [x, y ?? d.p[1], z], mode, ry });
    return this;
  }
  hold(t: number) {
    const d = this.dernier;
    this.e.push({ t: Math.max(t, d.t + 0.002), p: d.p, mode: "debout", ry: d.ry });
    return this;
  }
  /** Départ en course : l'étape de départ passe en mode « course ». */
  run(t: number, x: number, z: number, ry?: number) {
    const d = this.dernier;
    d.mode = "course";
    this.e.push({ t: Math.max(t, d.t + 0.002), p: [x, d.p[1], z], mode: "debout", ry });
    return this;
  }
  tp(t: number, x: number, z: number, ry?: number, y = 0) {
    const d = this.dernier;
    const t1 = Math.max(t - 0.003, d.t + 0.001);
    this.e.push({ t: t1, p: d.p, mode: "debout", ry: d.ry });
    this.e.push({ t: t1 + 0.002, p: [x, y, z], mode: "debout", ry });
    return this;
  }
  habitant(): Habitant {
    return { id: this.id, tenue: this.tenue, etapes: this.e, graine: this.graine, echelle: this.echelle };
  }
}

/** Ordre d'extinction des rampes de lumière. */
export const ORDRE_RAMPES = [4, 0, 2, 5, 1, 3];
/** Bus du défilé : position du centre (x) à l'instant T. */
export const busX = (ev: Record<string, number>, T: number) => 38 + 2.1 * (T - ev.cle_52plan);
export const BUS_Z = RUE_Z - 2.5;

export function scenario(mot: Mot): Scenario {
  const t: Mot = (s, k) => mot(s, k) - 0.06;
  const ev: Record<string, number> = {};
  const actions: Record<string, Action[]> = {};
  const vis: Record<string, Array<[number, number]>> = {};
  const act = (id: string, t0: number, t1: number, n: NomAction, a?: number, ry?: number) => {
    (actions[id] ??= []).push({ t0, t1, n, a, ry });
  };
  const visible = (id: string, ...f: Array<[number, number]>) => {
    vis[id] = [...(vis[id] ?? []), ...f];
  };
  const routes: Route[] = [];
  const R = (id: string, tenue: Tenue, g: number, e = 0.95) => {
    const r = new Route(id, tenue, g, e);
    routes.push(r);
    return r;
  };
  const balles: SegBalle[][] = [];
  const B = (...segs: SegBalle[]) => balles.push(segs);
  const w3 = (a: number, b: number): [number, number] => [t(3, a) - 0.02, t(3, b)];

  // ---------- instants clés (secondes globales)
  Object.assign(ev, {
    cle_s3: t(3, 18), cle_pression: t(3, 34), cle_repond: t(3, 47), cle_date1: t(3, 52), cle_match: t(3, 55), cle_25: t(3, 62),
    cle_rookie: t(3, 64), cle_rookie_txt: t(3, 73), cle_leve: t(3, 83), cle_annees: t(3, 94), cle_passe: t(3, 108), cle_distribue: t(3, 115),
    cle_rebond: t(3, 119), cle_defend: t(3, 122), cle_organise: t(3, 124), cle_2007: t(3, 127), cle_franchise: t(3, 135),
    cle_detroit: t(3, 144), cle_48plan: t(3, 150), cle_48: t(3, 152), cle_25d: t(3, 158), cle_finale: t(3, 166), cle_serie: t(3, 176),
    cle_defaite: t(3, 184), cle_mvp: t(3, 193), cle_2009: t(3, 194), cle_2010: t(3, 197), cle_echappe: t(3, 207), cle_fantome: t(3, 215),
    cle_sombre: t(3, 217), cle_sud: t(3, 221), cle_fin3: t(4, 0),
    cle_s5: t(5, 0), cle_2014: t(5, 3), cle_accueil: t(5, 14), cle_rallume: t(5, 19), cle_2015plan: t(5, 29), cle_2015: t(5, 36), cle_perd: t(5, 37), cle_fin5a: t(5, 45),
    cle_52plan: t(5, 150), cle_52: t(5, 159), cle_rue: t(5, 161), cle_bus: t(5, 170), cle_brandit: t(5, 177), cle_maison: t(5, 186), cle_fin: t(6, 0),
  });
  ev.cle_p1 = t(3, 177) + 0.05;
  ev.cle_p2 = t(3, 179);
  ev.cle_p3 = t(3, 181) - 0.05;
  ev.cle_p4 = t(3, 183);
  ev.cle_envol = t(5, 186) + 0.55;
  const a = ev;

  // =========================================================== LEBRON
  const L = R("cleveland.lbj", T_LBJ_CLEVELAND, 1, E_LBJ);
  const lA = (t0: number, t1: number, n: NomAction, x?: number, ry?: number) => act("cleveland.lbj", t0, t1, n, x, ry);
  // la pression : seul au centre, face aux photographes
  L.start(a.cle_pression - 0.05, 0, 0, SUD).hold(a.cle_repond - 0.05);
  lA(a.cle_pression - 0.05, a.cle_repond, "regarde");
  // 29 octobre 2003 : montée de balle
  L.tp(a.cle_repond, -12, 2, E).run(a.cle_repond + 3.0, -1, 0.5).hold(a.cle_match - 0.05);
  lA(a.cle_repond, a.cle_match, "dribble", 3.0);
  // 25 points : percée et dunk
  const d25 = a.cle_25 - 0.85;
  L.tp(a.cle_match, 5, -3, E).run(d25, 15.0, -0.5).hold(a.cle_rookie - 0.05);
  lA(a.cle_match, d25, "dribble", 3.2);
  lA(d25, d25 + 0.85, "dunk", 1.45);
  lA(d25 + 0.95, a.cle_rookie, "fier");
  // meilleur débutant : il s'approche du trophée
  L.tp(a.cle_rookie, -6, 3, E).go(a.cle_rookie + 2.4, -2.0, 0.9, "debout", 2.4).hold(a.cle_leve - 0.05);
  lA(a.cle_rookie + 2.4, a.cle_leve, "regarde");
  // il lève la statuette
  L.tp(a.cle_leve, 0, 0, SUD).hold(a.cle_annees - 0.05);
  lA(a.cle_leve, a.cle_annees, "debutant");
  // au fil des années : contre-attaque
  L.tp(a.cle_annees, -15, -1, E).run(a.cle_annees + 2.9, 14.8, -0.4).hold(a.cle_passe - 0.05);
  lA(a.cle_annees, a.cle_annees + 2.9, "dribble", 3.2);
  lA(a.cle_annees + 2.9, a.cle_annees + 3.7, "dunk", 1.4);
  // il distribue
  const pS = a.cle_distribue - 0.25;
  L.tp(a.cle_passe, 2, -4, E).run(pS, 10.5, -2.0).hold(a.cle_rebond - 0.05);
  lA(a.cle_passe, pS, "dribble", 3.0);
  lA(pS, pS + 0.55, "passe");
  lA(pS + 0.55, a.cle_rebond, "attente");
  // rebond
  L.tp(a.cle_rebond, 15.4, -1.3, E).hold(a.cle_defend - 0.05);
  lA(a.cle_rebond, a.cle_rebond + 0.95, "rebond", 1.35);
  // défense puis organisation
  L.tp(a.cle_defend, -11.5, 1, W).hold(a.cle_2007 - 0.05);
  lA(a.cle_defend, a.cle_defend + 0.3, "defense");
  lA(a.cle_defend + 0.3, a.cle_defend + 0.85, "contre");
  lA(a.cle_organise, a.cle_2007, "organise", undefined, -0.4);
  // 2007 : l'équipe entre sur le parquet
  L.tp(a.cle_2007, -21, -1.6, E).go(a.cle_2007 + 3.4, -9, -0.6, "debout", E).hold(a.cle_franchise - 0.05);
  L.tp(a.cle_franchise, -3.5, 0, E).hold(a.cle_detroit - 0.05);
  lA(a.cle_franchise, a.cle_detroit, "attente");
  // Detroit : encerclé
  L.tp(a.cle_detroit, 0, 0, E).hold(a.cle_48plan - 0.05);
  lA(a.cle_detroit, a.cle_48plan, "dribble", 2.2);
  // 48 points : il perce et smashe
  const d48 = a.cle_48plan + 1.3;
  L.tp(a.cle_48plan, 4, 0.5, E).run(d48, 15.0, 0.2).hold(a.cle_25d - 0.05);
  lA(a.cle_48plan, d48, "dribble", 3.2);
  lA(d48, d48 + 0.85, "dunk", 1.5);
  lA(d48 + 0.95, a.cle_25d, "fier");
  // les vingt-cinq derniers points : tir en reculant
  const f0 = a.cle_25d + 0.3;
  L.tp(a.cle_25d, 8.5, -6.4, E).hold(a.cle_finale - 0.05);
  lA(a.cle_25d, f0, "dribble", 2.6);
  lA(f0, f0 + 0.95, "tir", 1.5);
  lA(f0 + 1.6, a.cle_finale, "celebre");
  // finale 2007 : contré
  const c0 = a.cle_finale + 1.6;
  L.tp(a.cle_finale, -2, 2, E).run(c0, 11.5, 0.8).hold(a.cle_serie - 0.05);
  lA(a.cle_finale, c0, "dribble", 3.0);
  lA(c0, c0 + 0.8, "tir", 1.2);
  lA(c0 + 1.2, a.cle_serie, "mainsgenoux");
  // 0 – 4
  L.tp(a.cle_serie, -1.5, 1.0, E).hold(a.cle_defaite - 0.05);
  lA(a.cle_serie, a.cle_defaite, "tetebasse");
  // la défaite ne met pas fin à son ascension
  L.tp(a.cle_defaite, 0, 0, SUD).hold(a.cle_mvp - 0.05);
  lA(a.cle_defaite, a.cle_defaite + 0.9, "tetebasse");
  lA(a.cle_defaite + 0.9, a.cle_mvp, "regarde");
  // 2009, 2010 : entre ses deux trophées
  L.tp(a.cle_mvp, 0, 1.0, SUD).hold(a.cle_echappe - 0.05);
  lA(a.cle_mvp, a.cle_echappe, "fier");
  // le titre lui échappe : face au socle vide
  L.tp(a.cle_echappe, 0, 4.6, N).hold(a.cle_sombre - 0.05);
  lA(a.cle_echappe, a.cle_sombre, "regarde");
  // l'arène s'assombrit
  L.tp(a.cle_sombre, 0, 1.5, N).hold(a.cle_sud + 0.2);
  lA(a.cle_sombre, a.cle_sud + 0.2, "tetebasse");
  visible("cleveland.lbj", [a.cle_pression - 0.06, a.cle_sud + 0.2]);

  // 2014 : il revient en ville par le pont d'acier (trottoir du pont, y = 0,3)
  const zP = PONT_TREILLIS_Z + 3.2;
  L.tp(a.cle_s5, RIV_X0 - 3, zP, E, 0.3).go(a.cle_accueil - 0.05, RIV_X0 + 12.5, zP, "debout", E, 0.3);
  // l'accueil : l'allée centrale de la place, vers l'arène
  L.tp(a.cle_accueil, PORTE_X, VZ + 44, SUD).go(a.cle_accueil + 4.6, PORTE_X, VZ + 56, "debout", SUD).hold(a.cle_2015plan - 0.05);
  // 2015 : percée puis défaite
  const k0 = a.cle_2015plan + 2.1;
  L.tp(a.cle_2015plan, -4, 1, E).run(k0, 12, -0.5).hold(a.cle_perd - 0.05);
  lA(a.cle_2015plan, k0, "dribble", 3.0);
  lA(k0, k0 + 0.85, "tir", 1.4);
  L.tp(a.cle_perd, -1, 1.5, E).hold(a.cle_fin5a);
  lA(a.cle_perd, a.cle_fin5a, "mainsgenoux");
  visible("cleveland.lbj", [a.cle_s5 - 0.05, a.cle_fin5a]);

  // 2016 : sur le pont du bus, le trophée à bout de bras
  const bx0 = busX(ev, a.cle_rue - 0.1);
  const bx1 = busX(ev, a.cle_fin + 0.5);
  L.tp(a.cle_rue - 0.1, bx0 + 2.4, BUS_Z, SUD, BUS_PONT_Y).go(a.cle_fin + 0.5, bx1 + 2.4, BUS_Z, "debout", SUD, BUS_PONT_Y);
  lA(a.cle_rue - 0.1, a.cle_envol, "coupe", undefined, SUD);
  lA(a.cle_envol, a.cle_fin + 0.5, "braslever", undefined, SUD);
  visible("cleveland.lbj", [a.cle_rue - 0.1, a.cle_fin + 0.5]);

  // ---------- ballons de LeBron
  const tirer = (id: string, t0: number, tRel: number, tIn: number, sx: number, z0 = 0) =>
    [
      { k: "main", t0, t1: tRel, id, ancre: "haut" },
      { k: "vol", t0: tRel, t1: tIn, de: { id, ancre: "haut" }, vers: [sx * 18.3, 4.95, z0], arc: 1.8 },
      { k: "chute", t0: tIn, t1: tIn + 2.4, p: [sx * 18.3, 4.5, z0], dx: sx * 0.6 },
    ] as SegBalle[];
  B({ k: "main", t0: a.cle_repond, t1: a.cle_match, id: "cleveland.lbj", ancre: "dribble", freq: 3.0 });
  B(
    { k: "main", t0: a.cle_match, t1: d25, id: "cleveland.lbj", ancre: "dribble", freq: 3.2 },
    { k: "main", t0: d25, t1: d25 + 0.62, id: "cleveland.lbj", ancre: "haut" },
    { k: "chute", t0: d25 + 0.62, t1: a.cle_rookie - 0.05, p: [18.3, 4.6, -0.2], dx: 0.9 },
  );
  B(
    { k: "main", t0: a.cle_annees, t1: a.cle_annees + 2.9, id: "cleveland.lbj", ancre: "dribble", freq: 3.2 },
    { k: "main", t0: a.cle_annees + 2.9, t1: a.cle_annees + 3.5, id: "cleveland.lbj", ancre: "haut" },
    { k: "chute", t0: a.cle_annees + 3.5, t1: a.cle_passe - 0.05, p: [18.3, 4.6, -0.2], dx: 0.9 },
  );
  B(
    { k: "main", t0: a.cle_passe, t1: pS, id: "cleveland.lbj", ancre: "dribble", freq: 3.0 },
    { k: "main", t0: pS, t1: pS + 0.25, id: "cleveland.lbj", ancre: "poitrine" },
    { k: "vol", t0: pS + 0.25, t1: pS + 0.6, de: { id: "cleveland.lbj", ancre: "poitrine" }, vers: { id: "cleveland.c1", ancre: "poitrine" }, arc: 0.5 },
    { k: "main", t0: pS + 0.6, t1: pS + 0.75, id: "cleveland.c1", ancre: "poitrine" },
    ...tirer("cleveland.c1", pS + 0.75, pS + 1.1, pS + 1.65, 1, 0),
  );
  B(
    { k: "vol", t0: a.cle_rebond - 0.05, t1: a.cle_rebond + 0.42, de: [17.7, 5.1, 0.3], vers: { id: "cleveland.lbj", ancre: "haut" }, arc: 0.9 },
    { k: "main", t0: a.cle_rebond + 0.42, t1: a.cle_defend - 0.05, id: "cleveland.lbj", ancre: "haut" },
  );
  B(
    { k: "main", t0: a.cle_defend, t1: a.cle_defend + 0.5, id: "cleveland.g1", ancre: "dribble", freq: 3.0 },
    { k: "vol", t0: a.cle_defend + 0.5, t1: a.cle_defend + 1.0, de: { id: "cleveland.g1", ancre: "poitrine" }, vers: [-8.5, 0.34, 6.5], arc: 1.6 },
    { k: "chute", t0: a.cle_defend + 1.0, t1: a.cle_2007 - 0.05, p: [-8.5, 0.6, 6.5], dx: 1.2, dz: 1.5 },
  );
  B({ k: "main", t0: a.cle_detroit, t1: a.cle_48plan, id: "cleveland.lbj", ancre: "dribble", freq: 2.2 });
  B(
    { k: "main", t0: a.cle_48plan, t1: d48, id: "cleveland.lbj", ancre: "dribble", freq: 3.2 },
    { k: "main", t0: d48, t1: d48 + 0.62, id: "cleveland.lbj", ancre: "haut" },
    { k: "chute", t0: d48 + 0.62, t1: a.cle_25d - 0.05, p: [18.3, 4.6, 0.1], dx: 0.9 },
  );
  B(
    { k: "main", t0: a.cle_25d, t1: f0, id: "cleveland.lbj", ancre: "dribble", freq: 2.6 },
    ...tirer("cleveland.lbj", f0, f0 + 0.45, f0 + 1.2, 1, 0),
  );
  B(
    { k: "main", t0: a.cle_finale, t1: c0, id: "cleveland.lbj", ancre: "dribble", freq: 3.0 },
    { k: "main", t0: c0, t1: c0 + 0.38, id: "cleveland.lbj", ancre: "haut" },
    { k: "vol", t0: c0 + 0.38, t1: c0 + 0.5, de: { id: "cleveland.lbj", ancre: "haut" }, vers: [13.0, 4.6, 0.7], arc: 0.2 },
    { k: "vol", t0: c0 + 0.5, t1: c0 + 1.25, de: [13.0, 4.6, 0.7], vers: [7.0, 0.34, 8.5], arc: 1.4 },
    { k: "chute", t0: c0 + 1.25, t1: a.cle_serie - 0.05, p: [7.0, 0.7, 8.5], dx: -1.5, dz: 2.0 },
  );
  B({ k: "pos", t0: a.cle_defaite, t1: a.cle_mvp, p: [1.4, 0.34, 1.6] });
  B(
    { k: "main", t0: a.cle_2015plan, t1: k0, id: "cleveland.lbj", ancre: "dribble", freq: 3.0 },
    ...tirer("cleveland.lbj", k0, k0 + 0.42, k0 + 1.1, 1, 0),
  );

  // =========================================================== COÉQUIPIERS (bordeaux)
  const c = [1, 2, 3, 4].map((i) => R(`cleveland.c${i}`, T_CAVS(i), 2 + i));
  const [c1, c2, c3, c4] = c;
  // 29 octobre : course de soutien
  c1.start(a.cle_repond, -14, 6.5, E).run(a.cle_repond + 3.0, -3, 7).hold(a.cle_match - 0.05);
  c2.start(a.cle_repond, -15, -5.5, E).run(a.cle_repond + 3.0, -4, -6).hold(a.cle_match - 0.05);
  c1.tp(a.cle_match, 3, 4.5, E).run(d25, 9.5, 2.6).hold(a.cle_rookie - 0.05);
  // il lève la statuette : coéquipiers autour
  c1.tp(a.cle_leve, -2.8, -1.3, SUD).hold(a.cle_annees - 0.05);
  c2.tp(a.cle_leve, 2.8, -1.3, SUD).hold(a.cle_annees - 0.05);
  c3.start(a.cle_leve, -1.3, -3.0, SUD).hold(a.cle_annees - 0.05);
  // contre-attaque
  c1.tp(a.cle_annees, -16, 5, E).run(a.cle_annees + 3.0, 10, 6).hold(a.cle_passe - 0.05);
  c2.tp(a.cle_annees, -17, -6, E).run(a.cle_annees + 3.0, 9, -7).hold(a.cle_passe - 0.05);
  // la passe décisive
  c1.tp(a.cle_passe, 9, 7, E).run(pS + 0.4, 14.2, 4.6, W).hold(a.cle_rebond - 0.05);
  c2.tp(a.cle_passe, 5, -9.5, E).hold(a.cle_rebond - 0.05);
  // organisation
  c1.tp(a.cle_defend, -6, 6, W).hold(a.cle_organise + 0.1).run(a.cle_organise + 1.0, -3.5, 8.5).hold(a.cle_2007 - 0.05);
  c2.tp(a.cle_defend, -7, -5, W).hold(a.cle_organise + 0.15).run(a.cle_organise + 1.0, -3, -7.5).hold(a.cle_2007 - 0.05);
  c3.tp(a.cle_defend, -4, 0.5, W).hold(a.cle_organise + 0.2).run(a.cle_organise + 1.0, 0.5, 0.5).hold(a.cle_2007 - 0.05);
  // 2007 : entrée sur le parquet, en file
  c1.tp(a.cle_2007, -23.5, 1.4, E).go(a.cle_2007 + 3.4, -11.5, 2.0, "debout", E).hold(a.cle_franchise - 0.05);
  c2.tp(a.cle_2007, -25.5, -4.2, E).go(a.cle_2007 + 3.4, -13.5, -3.4, "debout", E).hold(a.cle_franchise - 0.05);
  c3.tp(a.cle_2007, -27, 3.2, E).go(a.cle_2007 + 3.4, -15, 3.8, "debout", E).hold(a.cle_franchise - 0.05);
  c4.start(a.cle_2007, -29, -1.2, E).go(a.cle_2007 + 3.4, -17, -0.8, "debout", E).hold(a.cle_franchise - 0.05);
  c1.tp(a.cle_franchise, -6, 4.5, E).hold(a.cle_detroit - 0.05);
  c2.tp(a.cle_franchise, -6, -4.5, E).hold(a.cle_detroit - 0.05);
  c3.tp(a.cle_franchise, -8.5, 1.8, E).hold(a.cle_detroit - 0.05);
  c4.tp(a.cle_franchise, -8.5, -2.2, E).hold(a.cle_detroit - 0.05);
  // les 25 derniers points : ils exultent
  c1.tp(a.cle_25d, 2, 3, E).hold(a.cle_finale - 0.05);
  c2.tp(a.cle_25d, 1, -3, E).hold(a.cle_finale - 0.05);
  // 2016 : sur le pont du bus
  c1.tp(a.cle_rue - 0.1, bx0 - 1.2, BUS_Z + 0.9, SUD, BUS_PONT_Y).go(a.cle_fin + 0.5, bx1 - 1.2, BUS_Z + 0.9, "debout", SUD, BUS_PONT_Y);
  c2.tp(a.cle_rue - 0.1, bx0 - 3.8, BUS_Z - 0.6, SUD, BUS_PONT_Y).go(a.cle_fin + 0.5, bx1 - 3.8, BUS_Z - 0.6, "debout", SUD, BUS_PONT_Y);
  c3.tp(a.cle_rue - 0.1, bx0 - 0.2, BUS_Z - 1.0, SUD, BUS_PONT_Y).go(a.cle_fin + 0.5, bx1 - 0.2, BUS_Z - 1.0, "debout", SUD, BUS_PONT_Y);
  visible("cleveland.c1", w3(47, 64), w3(83, 94), w3(94, 108), w3(108, 119), w3(122, 144), w3(158, 166), [a.cle_rue - 0.1, a.cle_fin + 0.5]);
  visible("cleveland.c2", w3(47, 55), w3(83, 94), w3(94, 108), w3(108, 119), w3(122, 144), w3(158, 166), [a.cle_rue - 0.1, a.cle_fin + 0.5]);
  visible("cleveland.c3", w3(83, 94), w3(122, 144), [a.cle_rue - 0.1, a.cle_fin + 0.5]);
  visible("cleveland.c4", w3(127, 144));
  for (const id of ["cleveland.c1", "cleveland.c2", "cleveland.c3"]) {
    act(id, a.cle_leve, a.cle_annees, "celebre");
    act(id, a.cle_rue - 0.1, a.cle_fin + 0.5, "celebre", undefined, SUD);
  }
  act("cleveland.c1", pS + 0.4, pS + 0.75, "attente");
  act("cleveland.c1", pS + 0.75, pS + 1.6, "tir", 1.3);
  for (const id of ["cleveland.c1", "cleveland.c2", "cleveland.c3", "cleveland.c4"]) act(id, a.cle_franchise, a.cle_detroit, "attente");
  act("cleveland.c1", a.cle_25d, f0 + 1.5, "attente");
  act("cleveland.c2", a.cle_25d, f0 + 1.5, "attente");
  act("cleveland.c1", f0 + 1.5, a.cle_finale, "celebre");
  act("cleveland.c2", f0 + 1.6, a.cle_finale, "celebre");

  // =========================================================== ADVERSAIRES
  // blanc / sarcelle (premières saisons)
  const g = [1, 2, 3].map((i) => R(`cleveland.g${i}`, T_BLANCS(i), 10 + i));
  const [g1, g2, g3] = g;
  g1.start(a.cle_repond, -5, 1.5, W).go(a.cle_repond + 3.0, 4.2, 0.8, "debout", W).hold(a.cle_match - 0.05);
  g2.start(a.cle_repond, -3, -4, W).go(a.cle_repond + 3.0, 6, -3.5, "debout", W).hold(a.cle_match - 0.05);
  g1.tp(a.cle_match, 12.5, -2.6, W).go(d25 - 0.2, 16.3, -1.7, "debout", W).hold(a.cle_rookie - 0.05);
  g2.tp(a.cle_match, 8, -5, W).run(d25, 13.5, -2.5, W).hold(a.cle_rookie - 0.05);
  g1.tp(a.cle_annees, -10, 2, E).run(a.cle_annees + 3.0, 8.5, 1.8).hold(a.cle_passe - 0.05);
  g2.tp(a.cle_annees, -12, -3, E).run(a.cle_annees + 3.0, 7, -3).hold(a.cle_passe - 0.05);
  g1.tp(a.cle_passe, 8, 0, W).go(pS, 11.5, -0.8, "debout", W).hold(a.cle_rebond - 0.05);
  g2.tp(a.cle_passe, 13, -5, W).go(pS, 12, -3.2, "debout", W).hold(a.cle_rebond - 0.05);
  g3.start(a.cle_passe, 15.5, 2.5, W).hold(a.cle_rebond - 0.05);
  g2.tp(a.cle_rebond, 16.4, 0.9, E).hold(a.cle_defend - 0.05);
  g1.tp(a.cle_defend, -15, 1, E).go(a.cle_defend + 0.45, -13.4, 1.0, "debout", E).hold(a.cle_2007 - 0.05);
  g2.tp(a.cle_defend, -16, -4.5, E).hold(a.cle_2007 - 0.05);
  visible("cleveland.g1", w3(47, 64), w3(94, 119), w3(122, 127));
  visible("cleveland.g2", w3(47, 64), w3(94, 127));
  visible("cleveland.g3", w3(108, 119));
  for (const id of ["cleveland.g1", "cleveland.g2"]) {
    act(id, a.cle_repond, a.cle_match, "defense");
    act(id, a.cle_passe, a.cle_rebond, "defense");
  }
  act("cleveland.g1", a.cle_match, d25 + 0.1, "defense");
  act("cleveland.g1", d25 + 0.1, d25 + 0.95, "contre");
  act("cleveland.g1", d25 + 0.95, a.cle_rookie, "mainsgenoux");
  act("cleveland.g3", a.cle_passe, a.cle_rebond, "defense");
  act("cleveland.g2", a.cle_rebond, a.cle_rebond + 0.9, "contre");
  act("cleveland.g1", a.cle_defend, a.cle_defend + 0.5, "dribble", 3.0);
  act("cleveland.g1", a.cle_defend + 0.5, a.cle_2007, "attente");
  act("cleveland.g2", a.cle_defend, a.cle_2007, "defense");

  // bleu / rouge (Detroit, playoffs 2007)
  const d = [1, 2, 3, 4].map((i) => R(`cleveland.d${i}`, T_BLEUROUGE(i), 20 + i));
  const pos4: Array<[number, number]> = [[2.4, 1.2], [2.3, -1.7], [-1.3, 2.4], [-1.1, -2.5]];
  d.forEach((r, i) => {
    const [x, z] = pos4[i];
    r.start(a.cle_detroit, x, z, Math.atan2(-x, -z)).hold(a.cle_48plan - 0.05);
  });
  d[0].tp(a.cle_48plan, 2.5, 1.8, E).run(d48, 9.5, 2.8).hold(a.cle_25d - 0.05);
  d[1].tp(a.cle_48plan, 3, -2, E).run(d48, 10, -2.6).hold(a.cle_25d - 0.05);
  d[2].tp(a.cle_48plan, 16.4, -1.2, W).hold(a.cle_25d - 0.05);
  d[0].tp(a.cle_25d, 11.2, -5.5, W).hold(a.cle_finale - 0.05);
  d[1].tp(a.cle_25d, 13, -1.5, W).hold(a.cle_finale - 0.05);
  d.forEach((_r, i) => visible(`cleveland.d${i + 1}`, i < 2 ? w3(144, 166) : i === 2 ? w3(144, 158) : w3(144, 150)));
  for (let i = 1; i <= 4; i++) act(`cleveland.d${i}`, a.cle_detroit, a.cle_48plan, "defense");
  act("cleveland.d1", d48, a.cle_25d, "defense");
  act("cleveland.d2", d48, a.cle_25d, "defense");
  act("cleveland.d3", a.cle_48plan, d48 - 0.1, "defense");
  act("cleveland.d3", d48 - 0.1, d48 + 0.75, "contre");
  act("cleveland.d1", a.cle_25d, f0 + 0.2, "defense");
  act("cleveland.d1", f0 + 0.2, f0 + 1.0, "contre");
  act("cleveland.d1", f0 + 1.0, a.cle_finale, "tetebasse");
  act("cleveland.d2", a.cle_25d, a.cle_finale, "defense");

  // noir / argent (finale 2007)
  const s = [1, 2, 3, 4].map((i) => R(`cleveland.s${i}`, T_NOIRARGENT(i), 30 + i));
  s.forEach((r, i) => r.start(a.cle_2007, 8.5 + (i % 2) * 0.6, -4.5 + i * 3, W).hold(a.cle_franchise - 0.05));
  s.forEach((r, i) => r.tp(a.cle_franchise, 4.5 + (i % 2) * 1.2, -5 + i * 3.3, W).hold(a.cle_finale - 0.05));
  s[0].tp(a.cle_finale, 14, 0.4, W).hold(a.cle_serie - 0.05);
  s[1].tp(a.cle_finale, 5, -3, E).run(c0, 10.2, -2).hold(a.cle_serie - 0.05);
  s[2].tp(a.cle_finale, 4, -5, E).run(c0, 9.4, -3.6).hold(a.cle_serie - 0.05);
  s[3].tp(a.cle_finale, 16, -4.5, W).hold(a.cle_serie - 0.05);
  const fete: Array<[number, number]> = [[8, -2], [9.6, 1], [7.4, 3], [10.6, -3.8]];
  s.forEach((r, i) => r.tp(a.cle_serie, fete[i][0], fete[i][1], W).hold(a.cle_defaite - 0.05));
  for (let i = 1; i <= 4; i++) {
    visible(`cleveland.s${i}`, w3(127, 144), w3(166, 184));
    act(`cleveland.s${i}`, a.cle_2007, a.cle_detroit, "brascroises");
    act(`cleveland.s${i}`, a.cle_serie, a.cle_defaite, "celebre");
    if (i > 1) act(`cleveland.s${i}`, a.cle_finale, a.cle_serie, "defense");
  }
  act("cleveland.s1", a.cle_finale, c0 - 0.05, "defense");
  act("cleveland.s1", c0 - 0.05, c0 + 0.85, "contre");
  act("cleveland.s1", c0 + 0.85, a.cle_serie, "attente");

  // bleu / or (finale 2015)
  const wv = [1, 2, 3, 4].map((i) => R(`cleveland.w${i}`, T_BLEUOR(i), 40 + i));
  wv[0].start(a.cle_2015plan, 3, 2.5, W).run(k0, 13.4, 0.9, W).hold(a.cle_perd - 0.05);
  wv[1].start(a.cle_2015plan, 5, -3.5, W).run(k0, 11.2, -2.6, W).hold(a.cle_perd - 0.05);
  wv[2].start(a.cle_2015plan, 9, -5.5, W).hold(a.cle_perd - 0.05);
  wv.forEach((r, i) => (i < 3 ? r.tp(a.cle_perd, fete[i][0], fete[i][1], W) : r.start(a.cle_perd, fete[i][0], fete[i][1], W)).hold(a.cle_fin5a));
  for (let i = 1; i <= 4; i++) {
    visible(`cleveland.w${i}`, [a.cle_2015plan - 0.02, a.cle_fin5a]);
    act(`cleveland.w${i}`, a.cle_2015plan, a.cle_perd, "defense");
    act(`cleveland.w${i}`, a.cle_perd, a.cle_fin5a, "celebre");
  }
  act("cleveland.w1", k0, k0 + 0.85, "contre");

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
