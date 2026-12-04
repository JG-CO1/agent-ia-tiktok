/**
 * « Règle n°1 » — personnages (habitants) et événements calés sur les mots (scène 1 = indice 0 ; `npx tsx scripts/mots.ts regle-toise`).
 * Apparences FIXES : le narrateur (garçon de 12 ans, pull moutarde, culotte brune, cheveux noirs en épis, échelle 0,975 ≈ 1,59 m), la mère (robe verte
 * trop longue qui traîne, tablier, chignon châtain, talons-plateformes ; échelle 0,86 + semelles 0,42 = 1,60 m ; sans talons 1,48 m), le Toiseur
 * (chapeau haut, long manteau gris, moustache grise), une quinzaine d'habitants (mères et enfants en visite dominicale).
 * Lieux (dioramas éloignés de plus de 400 unités) : place de la Toise (0,0,0), cuisine (600,0,0), chambre du fils (-600,0,0), chambre de la mère (0,0,600).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { STAGE_Y, TABOURET, TABOURET_H, TABLE, cu, fi, me, pl } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
export const E_FILS = 0.975;
export const E_MERE = 0.86;
/** Hauteur des semelles-plateformes de la mère (unités monde) : 0,86 × 2,96 + 0,42 ≈ 2,96 (1,60 m). */
export const SEMELLE = 0.42;
export const T_FILS: Tenue = { genre: "figurant", peau: "#EBC09A", haut: "#D9A22B", bas: "#6A4528", chaussures: "#3A2416", cheveux: "#1E1612" };
const VERT = "#4F7A46";
export const T_MERE: Tenue = { genre: "figurant", peau: "#EDC4A0", haut: VERT, bas: VERT, bas2: "#EDC4A0", chaussures: "#2E1C12", cheveux: "#8B5A36", tablier: "#EDD8A4", longs: undefined };
/** Mère pieds nus : les pieds sont de la couleur de la peau. */
export const T_MERE_NUE: Tenue = { ...T_MERE, chaussures: "#EDC4A0" };
export const T_TOISEUR: Tenue = { genre: "figurant", peau: "#D8AD88", haut: "#7C7F83", bas: "#55585C", chaussures: "#1E1816", cheveux: "#9A9A9A", manteau: "#8A8D91", feutre: "#2A2624" };
const HAUTS = ["#B5532E", "#C98A3E", "#5C6B3A", "#7B3A5E", "#3E5A4A", "#8E3B1F", "#A9482A", "#6B8A8A"];
const PEAUX = ["#EBC09A", "#D8A87E", "#C9966C", "#F0CCA8"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#B07A48", "#1E1612"];
export const tenueMereFoule = (i: number): Tenue => ({
  genre: "figurant",
  peau: PEAUX[i % 4],
  haut: HAUTS[(i * 3 + 1) % HAUTS.length],
  bas: HAUTS[(i * 3 + 1) % HAUTS.length],
  bas2: PEAUX[i % 4],
  chaussures: "#2A1D14",
  cheveux: CHEV[i % 5],
  tablier: i % 2 ? "#EDD8A4" : undefined,
  feutre: i % 2 === 0 ? ["#5C3A24", "#7B3A5E", "#3E5A4A", "#8E3B1F"][(i >> 1) % 4] : undefined,
  longs: i % 3 === 0 ? CHEV[i % 5] : undefined,
});
export const tenueEnfant = (i: number): Tenue => ({
  genre: "figurant",
  peau: PEAUX[(i + 1) % 4],
  haut: HAUTS[(i * 5 + 2) % HAUTS.length],
  bas: ["#6A4528", "#4A3A2A", "#3E4A5A"][i % 3],
  chaussures: "#2A1D14",
  cheveux: CHEV[(i + 2) % 5],
  casquette: i % 3 === 1 ? ["#8E3B1F", "#5C6B3A"][i % 2] : undefined,
  echarpe: i % 4 === 2 ? "#D9A93C" : undefined,
});

// ------------------------------------------------------------------ Repères
export const NORD = Math.PI;
export const SUD = 0;
export const EST = Math.PI / 2;
export const OUEST = -Math.PI / 2;
// place : stalles de l'estrade, Toiseur, file de familles
export const STALLE_G: V3 = pl(-4.6, STAGE_Y, -5.0);
export const STALLE_D: V3 = pl(4.6, STAGE_Y, -5.0);
export const POS_TOISEUR: V3 = pl(-1.9, STAGE_Y, -4.45);
export const FILE_Z = [3.0, 6.8, 10.6, 14.4, 18.2];
// cuisine
export const K_FILS_A: V3 = cu(-0.4, 0, -4.4);
export const K_MERE_A: V3 = cu(2.4, 0, -4.4);
export const K_CHAISE: V3 = cu(TABLE.x - 0.6 + 0.0, 1.5, TABLE.z + 4.4);
export const K_FILS_CADRE: V3 = cu(-1.2, 0, -6.0);
export const K_TABOURET: V3 = cu(TABOURET[0], TABOURET_H, TABOURET[2] + 0.1);
export const K_COMPTOIR: V3 = cu(TABOURET[0] + 0.9, 0, TABOURET[2] + 0.9);
export const K_VIS_FILS: V3 = cu(-1.7, 0, -5.8);
export const K_VIS_MERE: V3 = cu(1.0, 0, -5.8);
// chambres
export const LIT_BOULE: V3 = fi(-6.5, 2.0, -5.3);
export const LIT_MERE_P: V3 = me(0, 2.2, 0.1);

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  return {
    soir: mot(4, 0),
    s3: mot(2, 0),
    marche3: mot(2, 18),
    s4: mot(3, 0),
    s5: mot(4, 0),
    s6: mot(5, 0),
    s8: mot(7, 0),
    s9: mot(8, 0),
    crepuscule: mot(8, 0) - 0.3,
    // scène 1 : la règle, la toise 1,60 / 1,59
    reglePanneau: mot(0, 0),
    toise160: mot(0, 17),
    cm1: mot(0, 21),
    // scène 2 : le curseur descend sur chaque tête, le Toiseur tamponne, la mère jamais revue
    curseurG: mot(1, 12) - 0.35,
    curseurD: mot(1, 15) - 0.35,
    tampon: mot(1, 19) + 0.05,
    revues: mot(1, 27),
    // scène 3 : 1,60 m / 1,59 m, il grandit, voûté, à genoux, en boule
    m160: mot(2, 5),
    m159: mot(2, 9),
    grandit: mot(2, 12),
    voute: mot(2, 22) - 0.1,
    genoux: mot(2, 24),
    boule: mot(2, 27),
    // scène 4 : les indices
    robes: mot(3, 7),
    manches: mot(3, 12),
    cuisine: mot(3, 19),
    montee: mot(3, 22) - 0.1,
    tabouret: mot(3, 23),
    talons: mot(3, 29),
    talonsLit: mot(3, 30),
    // scène 5 : le papier peint, le cadre de porte
    papierPeint: mot(4, 2),
    pan1: mot(4, 3),
    pan2: mot(4, 5),
    pan3: mot(4, 8),
    cadre: mot(4, 12),
    traits: mot(4, 17),
    traitsMontent: mot(4, 20),
    traitsDescendent: mot(4, 23),
    // scène 6 : 2 m 57, time-lapse
    trait257: mot(5, 7),
    geante: mot(5, 14),
    timelapseDebut: mot(5, 10),
    timelapseFin: mot(5, 29) + 0.3,
    perdait: mot(5, 26),
    // scène 7 : les talons retirés, 1,48 m, il est le plus grand, elle trichait
    surpris: mot(6, 0),
    mere0: mot(6, 3),
    talonsRetires: mot(6, 8),
    mere148: mot(6, 19),
    plusGrand: mot(6, 23),
    triche: mot(6, 29),
    // scène 8
    donnent: mot(7, 2),
    arreter: mot(7, 12),
    // scène 9 : pieds nus
    piedsNus: mot(8, 5),
    sourit: mot(8, 10),
    reste: mot(8, 24),
    finToise: mot(8, 40),
    fin: mot(8, 41),
  };
}

// ------------------------------------------------------------------ Aides de construction
type Ex = Partial<Etape> & { mode?: Etape["mode"] };
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Emotion | undefined, extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });
class Parcours {
  e: Etape[] = [];
  private get dernier(): Etape {
    return this.e[this.e.length - 1];
  }
  private rogne(t: number) {
    const l = this.dernier;
    const prev = this.e[this.e.length - 2];
    if (!prev || prev.t >= t - 0.0004 || l.t <= prev.t) return;
    const f = (t - 0.0004 - prev.t) / (l.t - prev.t);
    this.e.pop();
    this.e.push({ ...l, t: t - 0.0004, p: [0, 1, 2].map((k) => prev.p[k] + (l.p[k] - prev.p[k]) * f) as unknown as V3 });
  }
  at(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    const { mode = "debout", ...r } = extra;
    if (this.e.length && t <= this.dernier.t) this.rogne(t);
    if (this.e.length && t <= this.dernier.t) throw new Error(`étape non croissante : ${t} <= ${this.dernier.t}`);
    this.e.push(pt(t, p, mode, ry, emotion, r));
    return this;
  }
  saute(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    if (this.e.length && t - 0.0004 <= this.dernier.t) this.rogne(t - 0.0004 + 0.0002);
    const l = this.dernier;
    if (l) {
      if (t - 0.0004 <= l.t) throw new Error(`saut non croissant : ${t} <= ${l.t}`);
      this.e.push({ ...l, t: t - 0.0004, mode: "debout", ry: l.ry ?? 0 });
    }
    return this.at(t, p, ry, emotion, extra);
  }
  va(t0: number, p: V3, v: number, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    const l = this.dernier;
    if (t0 < l.t) throw new Error(`départ trop tôt : ${t0} < ${l.t}`);
    if (t0 > l.t) this.e.push({ ...l, t: t0, mode: "debout" });
    const { mode = "marche", ...r } = extra;
    this.e.push(pt(t0 + duree(l.p, p, v), p, mode, ry, emotion, { objet: l.objet, ...r }));
    return this;
  }
  fin(): Etape[] {
    return this.e;
  }
}
const dep = (id: string, tenue: Tenue, graine: number, echelle: number, e: Etape[], extra: Partial<Habitant> = {}): Habitant => ({ id, tenue, graine, echelle, etapes: e, ...extra });
/** Position de la file : x = ±1,9 (mère à droite de l'enfant), z = FILE_Z[k], visage vers la Toise. */
export const filePos = (k: number, cote: 1 | -1, avance = 0): V3 => pl(cote * 1.9, 0, FILE_Z[k] - avance);

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const noirEnd = 75;

  // ---------------- LE NARRATEUR : place (stalle gauche) → cuisine → chambre → cuisine (cadre) → place (pieds nus)
  const eF = new Parcours()
    .at(-1, STALLE_G, SUD, "inquiet")
    .at(ev.toise160, STALLE_G, SUD, "effraye")
    .at(ev.revues, STALLE_G, SUD, "triste")
    // scène 3 : cuisine, côte à côte avec la mère
    .saute(mot(2, 0) - 0.12, K_FILS_A, SUD, "neutre")
    .at(ev.m159, K_FILS_A, SUD, "inquiet")
    .at(mot(2, 18) - 0.2, K_FILS_A, SUD, "inquiet")
    .va(mot(2, 18) - 0.1, cu(-5.2, 0, -1.2), 2.7, undefined, "triste")
    .saute(mot(2, 24) - 0.1, K_CHAISE, NORD, "triste")
    .saute(mot(2, 27) - 0.1, LIT_BOULE, SUD, "dort")
    .at(mot(3, 0) - 0.05, LIT_BOULE, SUD, "dort")
    // scène 4 (au fond de la cuisine) puis scène 5 : devant le papier peint, la lanterne à la main
    .saute(mot(3, 0) - 0.01, cu(-3.6, 0, 6.4), NORD, "inquiet")
    .saute(mot(4, 0) - 0.12, cu(-2.2, 0, -4.0), NORD, "curieux", { objet: "lanterne" })
    .va(mot(4, 0), K_FILS_CADRE, 2.6, NORD, "curieux", { objet: "lanterne" })
    .at(ev.papierPeint + 0.3, K_FILS_CADRE, NORD, "curieux", { objet: "lanterne" })
    .at(ev.cadre + 0.8, K_FILS_CADRE, NORD, "surpris", { objet: "lanterne" })
    .at(ev.timelapseDebut - 0.25, K_FILS_CADRE, NORD, "surpris", { objet: "lanterne" })
    // time-lapse : le vrai garçon s'efface (ce sont ses versions successives qui défilent devant le cadre)
    .saute(ev.timelapseDebut - 0.15, pl(0, 0, -250), NORD, "surpris", { objet: "lanterne" })
    .saute(ev.timelapseFin - 0.08, K_FILS_CADRE, NORD, "surpris", { objet: "lanterne" })
    // scène 7 : surpris par sa mère
    .at(ev.surpris + 0.05, K_VIS_FILS, NORD, "effraye", { objet: "lanterne" })
    .at(ev.surpris + 0.9, K_VIS_FILS, EST, "inquiet", { objet: "lanterne" })
    .at(ev.talonsRetires, K_VIS_FILS, EST, "surpris", { objet: "lanterne" })
    .at(ev.mere148 + 0.5, K_VIS_FILS, EST, "inquiet", { objet: "lanterne" })
    .at(ev.plusGrand + 0.4, K_VIS_FILS, EST, "surpris", { objet: "lanterne" })
    .at(mot(7, 0) + 0.3, K_VIS_FILS, EST, "larmes", { objet: "" })
    .at(mot(8, 0) - 0.22, K_VIS_FILS, EST, "larmes")
    // scène 9 : de retour sur la place, au crépuscule
    .saute(mot(8, 0) - 0.12, pl(-1.5, 0, 1.2), NORD, "resolu")
    .va(mot(8, 0), STALLE_G, 2.7, SUD, "triste")
    .at(noirEnd, STALLE_G, SUD, "triste");
  out.push(dep("fils", T_FILS, 0.5, E_FILS, eF.fin()));

  // ---------------- LA MÈRE : place (stalle droite) → cuisine → chambre → cuisine → place pieds nus
  const eM = new Parcours()
    .at(-1, STALLE_D, SUD, "sourire")
    .at(ev.toise160, STALLE_D, SUD, "sourire")
    .saute(mot(2, 0) - 0.12, K_MERE_A, SUD, "sourire")
    .at(mot(2, 18) - 0.2, K_MERE_A, SUD, "sourire")
    .va(mot(2, 18) - 0.1, cu(-1.4, 0, -1.6), 2.6, undefined, "sourire")
    .saute(mot(2, 24) - 0.1, cu(2.6, 0, TABLE.z + 4.4), OUEST, "sourire")
    .saute(mot(2, 27) - 0.05, cu(11.0, 0, -3.1), OUEST, "neutre")
    // scène 4 : elle traverse la cuisine, la robe qui traîne, puis le comptoir
    .va(mot(3, 0), cu(1.4, 0, -3.1), 3.0, OUEST, "sourire")
    .at(ev.manches + 0.1, cu(1.4, 0, -3.1), SUD, "sourire")
    .saute(mot(3, 19) - 0.03, cu(TABOURET[0] + 0.7, 0, TABOURET[2] + 0.9), NORD, "sourire")
    .at(ev.montee, cu(TABOURET[0] + 0.7, 0, TABOURET[2] + 0.9), NORD, "sourire")
    .va(ev.montee, K_TABOURET, 3.0, NORD, "sourire")
    .at(ev.talonsLit - 0.4, K_TABOURET, NORD, "sourire")
    .saute(ev.talonsLit - 0.05, LIT_MERE_P, SUD, "dort", { mode: "debout" })
    .at(mot(4, 0) + 5, LIT_MERE_P, SUD, "dort")
    // scène 7 : elle surprend son fils
    .saute(ev.surpris - 0.3, cu(4.6, 0, -5.0), OUEST, "sourire")
    .va(ev.surpris, K_VIS_MERE, 2.1, OUEST, "sourire")
    .at(ev.talonsRetires + 1.3, K_VIS_MERE, OUEST, "apaise")
    .at(ev.plusGrand, K_VIS_MERE, OUEST, "apaise")
    .at(mot(8, 0) - 0.22, K_VIS_MERE, OUEST, "triste")
    // scène 9 : sur la place, pieds nus
    .saute(mot(8, 0) - 0.12, pl(1.5, 0, 1.2), NORD, "sourire")
    .va(mot(8, 0), STALLE_D, 2.7, SUD, "sourire")
    .at(noirEnd, STALLE_D, SUD, "sourire");
  out.push(dep("mere", T_MERE, 0.8, E_MERE, eM.fin(), { sansClin: false }));

  // ---------------- Retour sur la Toise (scène 7, « elle trichait avec la Toise ») : même mère, avec ses talons
  out.push(
    dep("mereT", T_MERE, 0.8, E_MERE, new Parcours()
      .at(-1, pl(0, 0, -250), SUD, "sourire")
      .saute(ev.triche - 0.5, STALLE_D, SUD, "sourire")
      .at(mot(7, 0) - 0.3, STALLE_D, SUD, "sourire")
      .saute(mot(7, 0) - 0.12, pl(0, 0, -250), SUD, "sourire")
      .fin()),
  );
  out.push(
    dep("filsT", T_FILS, 0.5, E_FILS, new Parcours()
      .at(-1, pl(0, 0, -250), SUD, "inquiet")
      .saute(ev.triche - 0.5, STALLE_G, SUD, "inquiet")
      .at(mot(7, 0) - 0.3, STALLE_G, SUD, "inquiet")
      .saute(mot(7, 0) - 0.12, pl(0, 0, -250), SUD, "inquiet")
      .fin()),
  );

  // ---------------- LE TOISEUR
  out.push(dep("toiseur", T_TOISEUR, 0.2, 1.08, new Parcours().at(-1, POS_TOISEUR, SUD, "sinistre").fin()));

  // ---------------- LA FILE DE FAMILLES (cinq paires mère + enfant, tous les enfants plus petits que leur mère ; deux mères minuscules)
  const MS = [1.02, 0.92, 0.78, 1.04, 0.96];
  const ES = [0.82, 0.76, 0.7, 0.9, 0.74];
  for (let k = 0; k < 5; k++) {
    const cote = k % 2 ? 1 : -1;
    const dx = k % 2 ? -0.4 : 0.4;
    const t0 = 6.9 + k * 0.5;
    const eMk = new Parcours().at(-1, filePos(k, cote as 1 | -1), NORD, "neutre").va(t0, filePos(k, cote as 1 | -1, 3.8), 1.2, NORD, "neutre").at(mot(2, 0) - 0.5, filePos(k, cote as 1 | -1, 3.8), NORD, "neutre");
    out.push(dep(`fm${k}`, tenueMereFoule(k), 0.3 + k * 0.37, MS[k], eMk.fin()));
    const pe: V3 = pl(cote * 1.9 + (k % 2 ? 1.1 : -1.1) + dx, 0, FILE_Z[k]);
    const pe2: V3 = [pe[0], pe[1], pe[2] - 3.8];
    const eEk = new Parcours().at(-1, pe, NORD, k === 2 ? "triste" : "inquiet").va(t0 + 0.1, pe2, 1.2, NORD, "inquiet").at(mot(2, 0) - 0.5, pe2, NORD, "inquiet");
    out.push(dep(`fe${k}`, tenueEnfant(k), 0.5 + k * 0.29, ES[k], eEk.fin()));
  }
  // passants sur la place
  out.push(dep("p1", tenueMereFoule(7), 0.9, 1.0, new Parcours().at(-1, pl(-26, 0, 14), EST, "neutre").va(0.0, pl(20, 0, 14), 1.4, EST, "neutre").fin()));
  out.push(dep("p2", tenueEnfant(5), 1.4, 0.8, new Parcours().at(-1, pl(24, 0, 24), OUEST, "neutre").va(0.0, pl(-16, 0, 24), 1.7, OUEST, "sourire").fin()));
  out.push(dep("p3", tenueMereFoule(4), 0.6, 0.95, new Parcours().at(-1, pl(-16, 0, -12), EST, "neutre").va(0.0, pl(14, 0, -12), 1.3, EST, "neutre").fin()));
  out.push(dep("p4", tenueEnfant(8), 1.1, 0.78, new Parcours().at(-1, pl(-12, 0, -12.6), EST, "sourire").va(0.0, pl(16, 0, -12.6), 1.3, EST, "sourire").fin()));
  // deux femmes à l'écart près de la fontaine (une mère petite sur de très hauts talons)
  out.push(dep("f1", tenueMereFoule(10), 0.7, 0.8, new Parcours().at(-1, pl(-16, 0, 11), EST, "sourire").fin()));
  out.push(dep("f2", tenueEnfant(11), 0.3, 0.7, new Parcours().at(-1, pl(-14.4, 0, 11.2), OUEST, "curieux").fin()));
  return out;
}
export const finPlace = 74;
