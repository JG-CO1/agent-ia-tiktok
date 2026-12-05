/**
 * « Règle n°2 : une seule photo par maison » — personnages (habitants) et événements calés sur les mots (scène 1 = indice 0 ; `npx tsx scripts/mots.ts regle-photo`).
 * Apparences FIXES : le narrateur (garçon de 12 ans, sweat rouge corail, jean pastel, cheveux châtains, échelle 0,9), sa mère (trentaine, robe jaune, chignon,
 * échelle 1,0), monsieur Étienne = le père (≈ 40 ans, cardigan vert, ceinture d'outils, barbe courte, échelle 1,08), la famille de la voisine (mère en rose,
 * père en bleu — celui que la maison efface —, petite fille lavande) et quelques passants pastel.
 * Tout se passe dans une seule rue ; les intérieurs (chez nous, chez la voisine) sont dans les maisons creuses de monde.ts.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { N, RY_N, W, RY_V, chaiseLoc, TABLE_N } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
export const E_GAR = 0.9;
export const E_MERE = 1.0;
export const E_PERE = 1.08;
export const T_GAR: Tenue = { genre: "figurant", peau: "#F0C09A", haut: "#F2756B", bas: "#6A86B0", chaussures: "#F7F2EA", cheveux: "#7A5538" };
export const T_MERE: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#F7D35A", bas: "#F7D35A", bas2: "#F2C9A5", chaussures: "#D9A06A", cheveux: "#8B5A36", robe: "#F7D35A" };
export const T_PERE: Tenue = { genre: "figurant", peau: "#E8B48C", haut: "#86B77E", bas: "#8A6A55", chaussures: "#6B4A35", cheveux: "#4B3426" };
export const T_VM: Tenue = { genre: "figurant", peau: "#EDBE98", haut: "#F4A6B8", bas: "#F4A6B8", bas2: "#EDBE98", chaussures: "#C98A7A", cheveux: "#5A3A2A", robe: "#F4A6B8", longs: "#5A3A2A" };
export const T_VP: Tenue = { genre: "figurant", peau: "#E8B48C", haut: "#7DB6E0", bas: "#6B7A99", chaussures: "#3E4A5A", cheveux: "#2E2A28" };
export const T_VF: Tenue = { genre: "figurant", peau: "#F4CBA8", haut: "#B79BE0", bas: "#B79BE0", bas2: "#F4CBA8", chaussures: "#E8D3F5", cheveux: "#C98A3E", robe: "#B79BE0", longs: "#C98A3E" };
const HAUTS = ["#F28B82", "#7FC8C0", "#F4C25E", "#8DA6EA", "#C59BE0", "#9BCB8E", "#F7B7A3", "#A7D4F2"];
const PEAUX = ["#F0C4A0", "#E0A97E", "#C9966C", "#F6D0AE"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5"];
const tenuePas = (i: number): Tenue => ({
  genre: "figurant", peau: PEAUX[i % 4], haut: HAUTS[(i * 3 + 1) % 8], bas: ["#6A86B0", "#8A6A55", "#7B6AA8", "#5E8F8D"][i % 4], chaussures: "#4A3A33", cheveux: CHEV[i % 6],
  robe: i % 2 ? HAUTS[(i * 3 + 1) % 8] : undefined, bas2: i % 2 ? PEAUX[i % 4] : undefined, chapeau: undefined, casquette: i % 5 === 2 ? "#F4C25E" : undefined,
});

// ------------------------------------------------------------------ Repères (monde)
/** Chez nous : plancher (lx, lz) et lacet pour regarder la direction locale φ (0 = côté rue/porte, π = mur du fond). */
export const nP = (lx: number, lz: number, y = 0): V3 => N(lx, y, lz);
export const nR = (phi: number) => RY_N + phi;
/** Chez la voisine. */
export const vP = (lx: number, lz: number, y = 0): V3 => W(lx, y, lz);
export const vR = (phi: number) => RY_V + phi;
export const PI = Math.PI;
export const EST = PI / 2;
export const OUEST = -PI / 2;
export const NORD = PI;
export const SUD = 0;
/** La photo accrochée au mur du fond (repère local de la maison) : centre et taille. */
export const PHOTO = { lx: 0, y: 4.95, lz: -11.22, l: 2.4, h: 3.0 };
/** Appareil sur le muret (poteau du côté sud de l'allée) et marques de la photo du minuteur. */
export const POS_APPAREIL: V3 = [-10.2, 2.0, 1.78];
export const MARQUE_MERE: V3 = [-15.7, 0.04, -1.6];
export const MARQUE_PERE: V3 = [-15.1, 0.04, 0.2];
export const MARQUE_GAR: V3 = [-14.3, 0.04, -1.0];
export const RY_GROUPE = Math.atan2(POS_APPAREIL[0] - MARQUE_PERE[0], POS_APPAREIL[2] - MARQUE_PERE[2]);
export const BANC: V3 = [8.0, 0.2, -3.6];
export const ETI: V3 = [12.0, 0.04, 3.0];
export const ECH_PIED: V3 = [-15.3, 0, -4.4];
export const ECH_TETE: V3 = [-18.9, 8.2, -4.4];
export const POS_ECHELLE = (u: number): V3 => [ECH_PIED[0] + (ECH_TETE[0] - ECH_PIED[0]) * u, ECH_PIED[1] + (ECH_TETE[1] - ECH_PIED[1]) * u, ECH_PIED[2]];
/** Le gâteau sur la marche de notre porte. */
export const GATEAU: V3 = [-18.0, 0.28, 1.0];
export const LOIN: V3 = [0, 0, -400];
/** Point à l'angle `a` et au rayon `r` de la table (repère local ; a = 0 : côté mur du fond). */
export const tablePt = (a: number, r: number, t = TABLE_N): [number, number] => [t.lx + Math.sin(a) * r, t.lz - Math.cos(a) * r];
/** Plat posé sur la table ronde (k : 0 chaise du fond, 1 droite, 2 gauche). */
export function posAssiette(k: number): V3 {
  const [x, z] = tablePt(ASSISES_[k], 1.55);
  return N(x, TABLE_N.y + 0.05, z);
}
const ASSISES_ = [0, 2.1, -2.1];

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  return {
    sc: mot(0, 0), // 0
    s2: mot(1, 0),
    s3: mot(2, 0),
    s4: mot(3, 0),
    s5: mot(4, 0),
    s6: mot(5, 0),
    s7: mot(6, 0),
    s8: mot(7, 0),
    s9: mot(8, 0),
    s10: mot(9, 0),
    // scène 1 : la règle, les fenêtres, la maison oublie
    chaque: mot(0, 7),
    oublie: mot(0, 20),
    // scène 2 : démonstration chez la voisine
    nuit: mot(1, 1),
    accroche: mot(1, 4) + 0.35,
    efface: mot(1, 7),
    matin: mot(1, 8) - 0.1,
    tasse: mot(1, 11),
    visage: mot(1, 13),
    voix: mot(1, 15),
    disparu: mot(1, 18),
    rue: mot(1, 19),
    tremble: mot(1, 22),
    // scène 3 : notre photo, M. Étienne
    mer: mot(2, 10),
    etienne: mot(2, 18),
    enFace: mot(2, 21),
    // scène 4 : le toit, les gâteaux, le banc, le noir, le cœur
    toit: mot(3, 1),
    demande: mot(3, 8),
    gateau: mot(3, 11),
    seuil: mot(3, 14),
    sait: mot(3, 16),
    chanson: mot(3, 22),
    noir: mot(3, 25),
    etrange: mot(3, 32),
    coeur: mot(3, 36),
    // scène 5 : les trois assiettes
    soir: mot(4, 3),
    dresse: mot(4, 7),
    trois: mot(4, 8),
    assiettes: mot(4, 9),
    sans: mot(4, 10),
    troisieme: mot(4, 15),
    intacte: mot(4, 17),
    vide: mot(4, 21),
    // scène 6 : le dos de la photo
    decroche: mot(5, 2),
    dos: mot(5, 6),
    prise: mot(5, 12),
    celui: mot(5, 15),
    nest: mot(5, 20),
    jetaime: mot(5, 23),
    papa: mot(5, 27),
    // scène 7 : révélation, flash-back
    pere: mot(6, 2),
    avait: mot(6, 5),
    donc: mot(6, 10),
    oubliePere: mot(6, 17),
    douze: mot(6, 20),
    rue7: mot(6, 27),
    // scène 8 : le minuteur
    appareil: mot(7, 3),
    muret: mot(7, 7),
    regle: mot(7, 8),
    minuteur: mot(7, 10),
    couru: mot(7, 12),
    mere8: mot(7, 17),
    moi: mot(7, 19),
    lui: mot(7, 21),
    traine: mot(7, 22),
    flash: mot(7, 26) - 0.22,
    accroche8: mot(7, 27),
    // scène 9 : le matin
    regarde: mot(8, 5),
    murmure: mot(8, 8),
    etienne9: mot(8, 11),
    pere9: mot(8, 14),
    seuil9: mot(8, 19),
    bras: mot(8, 21),
    // scène 10
    dur: mot(9, 2),
    prend: mot(9, 13),
    etVous: mot(9, 16),
    fin: mot(9, 26),
    // plats posés sur la table (scène 5)
    pl1: mot(4, 7) + 0.2,
    pl2: mot(4, 10) + 0.7,
    pl3: mot(4, 17) + 0.4,
  };
}


// ------------------------------------------------------------------ Aides de construction (parcours à étapes)
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Emotion | undefined, extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });
type Ex = Partial<Etape> & { mode?: Etape["mode"] };
class Parcours {
  e: Etape[] = [];
  private get dernier(): Etape {
    return this.e[this.e.length - 1];
  }
  at(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    const { mode = "debout", ...r } = extra;
    if (this.e.length && t <= this.dernier.t) throw new Error(`étape non croissante : ${t} <= ${this.dernier.t}`);
    this.e.push(pt(t, p, mode, ry, emotion, r));
    return this;
  }
  /** Téléportation entre deux instants très proches (cachée par une coupe). */
  saute(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    const l = this.dernier;
    if (l) {
      if (t - 0.0004 <= l.t) throw new Error(`saut non croissant : ${t} <= ${l.t}`);
      this.e.push({ ...l, t: t - 0.0004, mode: l.mode === "assis" ? "assis" : "debout", ry: l.ry ?? 0 });
    }
    return this.at(t, p, ry, emotion, extra);
  }
  va(t0: number, p: V3, v: number, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    const l = this.dernier;
    if (t0 < l.t - 1e-6) throw new Error(`départ trop tôt : ${t0} < ${l.t}`);
    if (t0 > l.t + 1e-6) this.e.push({ ...l, t: t0, mode: l.mode === "assis" ? "assis" : "debout" });
    const { mode = "marche", ...r } = extra;
    this.e.push(pt(t0 + duree(l.p, p, v), p, mode, ry, emotion, r));
    return this;
  }
  fin(): Etape[] {
    return this.e;
  }
}
const dep = (id: string, tenue: Tenue, graine: number, echelle: number, e: Etape[], extra: Partial<Habitant> = {}): Habitant => ({ id, tenue, graine, echelle, etapes: e, ...extra });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const FIN = 100;
  const cN = chaiseLoc(TABLE_N.lx, TABLE_N.lz, 1); // chaise de droite (narrateur)
  const [s1x, s1z] = tablePt(2.1 + 0.5, 3.2); // où la mère se tient pour poser le plat du narrateur
  const [s2x, s2z] = tablePt(-2.1 - 0.5, 3.2);
  const [s0x, s0z] = tablePt(-0.45, 2.7);
  const H_ASSIS = 1.38;

  // ---------------- LE NARRATEUR
  const eG = new Parcours()
    .at(14.9, nP(-1.9, -9.3), nR(PI), "sourire")
    .at(ev.s4 - 0.2, nP(-1.9, -9.3), nR(PI), "sourire")
    // scène 4 : à la fenêtre de droite (côté de l'échelle), puis le banc d'Étienne se voit de là
    .saute(ev.s4 - 0.05, nP(-3.9, -2.3), nR(0), "curieux")
    .at(ev.s5 - 0.2, nP(-3.9, -2.3), nR(0), "triste")
    // scène 5 : à table (chaise de droite)
    .saute(ev.s5 - 0.1, N(cN.lx, 0, cN.lz), nR(cN.dir), "neutre", { mode: "assis", h: H_ASSIS / E_GAR })
    .at(ev.s6 - 0.2, N(cN.lx, 0, cN.lz), nR(cN.dir), "triste", { mode: "assis", h: H_ASSIS / E_GAR })
    // scène 6 : devant le mur, il décroche la photo
    .saute(ev.s6 - 0.05, nP(0, -9.4), nR(PI), "neutre")
    .at(ev.decroche + 0.4, nP(0, -9.4), nR(PI), "neutre")
    .va(ev.decroche + 0.4, nP(0, -8.3), 1.1, nR(PI), "neutre")
    .at(ev.rue7 - 1.6, nP(0, -8.3), nR(PI), "larmes")
    .va(ev.rue7 - 1.6, nP(3.9, -2.3), 3.7, nR(0), "larmes")
    .at(ev.s8 - 0.35, nP(3.9, -2.3), nR(0), "triste")
    // scène 8 : la nuit, dehors
    .saute(ev.s8 - 0.1, [-14.2, 0.04, 1.0], EST, "resolu", { objet: "ph_appareil" })
    .va(ev.s8 + 0.05, [-9.4, 0.2, 2.5], 3.0, OUEST, "resolu")
    .at(ev.minuteur + 0.35, [-9.4, 0.2, 2.5], OUEST, "resolu", { objet: "" })
    .va(ev.minuteur + 0.4, [6.4, 0.2, -3.0], 7.0, EST, "resolu")
    .at(ev.traine - 0.09, [6.4, 0.2, -3.0], EST, "resolu")
    .saute(ev.traine - 0.061, [-11.6, 0.2, 3.0], OUEST, "resolu")
    .va(ev.traine, MARQUE_GAR, 5.4, RY_GROUPE, "sourire")
    .at(ev.accroche8 - 0.15, MARQUE_GAR, RY_GROUPE, "sourire")
    .saute(ev.accroche8 - 0.1, nP(-0.9, -9.4), nR(PI), "apaise")
    .at(ev.s9 - 0.05, nP(-0.9, -9.4), nR(PI), "apaise")
    // scène 9 : le matin, près de sa mère devant la photo, puis il court vers la porte
    .saute(ev.s9, nP(-1.9, -9.0), nR(PI), "sourire")
    .at(ev.pere9 + 0.35, nP(-1.9, -9.0), nR(PI), "sourire")
    .va(ev.pere9 + 0.4, nP(0.9, -1.1), 5.0, nR(0), "sourire")
    .at(FIN, nP(0.9, -1.1), nR(0), "larmes");
  out.push(dep("gar", T_GAR, 0.5, E_GAR, eG.fin()));

  // ---------------- LA MÈRE
  const eM = new Parcours()
    .at(14.8, nP(1.9, -9.3), nR(PI), "sourire")
    .at(ev.s4 - 0.2, nP(1.9, -9.3), nR(PI), "sourire")
    .saute(ev.s4 - 0.05, nP(3.6, -2.4), nR(0), "curieux")
    .at(ev.s5 - 0.2, nP(3.6, -2.4), nR(0), "inquiet")
    // scène 5 : elle dresse la table, trois plats, le troisième devant la chaise vide
    .saute(ev.s5 - 0.1, nP(1.0, -3.0), nR(EST), "sourire", { objet: "ph_assiette" })
    .va(ev.s5 + 0.4, N(s1x, 0, s1z), 3.2, undefined, "sourire")
    .at(ev.pl1 - 0.45, N(s1x, 0, s1z), nR(Math.atan2(TABLE_N.lx - s1x, TABLE_N.lz - s1z)), "sourire")
    .at(ev.pl1 + 0.3, N(s1x, 0, s1z), nR(Math.atan2(TABLE_N.lx - s1x, TABLE_N.lz - s1z)), "sourire", { objet: "ph_assiette" })
    .va(ev.pl1 + 0.35, N(s2x, 0, s2z), 3.6, undefined, "sourire")
    .at(ev.pl2 - 0.4, N(s2x, 0, s2z), nR(Math.atan2(TABLE_N.lx - s2x, TABLE_N.lz - s2z)), "sourire")
    .at(ev.pl2 + 0.25, N(s2x, 0, s2z), nR(Math.atan2(TABLE_N.lx - s2x, TABLE_N.lz - s2z)), "inquiet", { objet: "ph_assiette" })
    .va(ev.pl2 + 0.3, nP(-0.1, -6.0), 4.0, undefined, "inquiet")
    .va(ev.pl2 + 0.3 + duree(N(s2x, 0, s2z), nP(-0.1, -6.0), 4.0), N(s0x, 0, s0z), 4.0, undefined, "inquiet")
    .at(ev.pl3 + 0.45, N(s0x, 0, s0z), nR(Math.atan2(TABLE_N.lx - s0x, TABLE_N.lz - s0z)), "triste", { objet: "" })
    .at(ev.s6 - 0.15, N(s0x, 0, s0z), nR(Math.atan2(TABLE_N.lx - s0x, TABLE_N.lz - s0z)), "triste")
    .saute(ev.s6 - 0.1, LOIN, 0, "neutre")
    // scène 8 : sur le perron, au milieu de la nuit, puis sur sa marque
    .saute(ev.couru, [-17.2, 0.14, -0.9], EST, "curieux")
    .va(ev.couru + 0.2, MARQUE_MERE, 1.9, RY_GROUPE, "inquiet")
    .at(ev.accroche8 - 0.15, MARQUE_MERE, RY_GROUPE, "sourire")
    .saute(ev.accroche8, LOIN, 0, "neutre")
    // scène 9 : le matin, devant la nouvelle photo
    .saute(ev.s9, nP(1.9, -9.0), nR(PI), "neutre")
    .at(ev.regarde, nP(1.9, -9.0), nR(PI), "curieux")
    .at(ev.murmure, nP(1.9, -9.0), nR(PI), "surpris")
    .at(ev.pere9 + 0.2, nP(1.9, -9.0), nR(PI), "larmes")
    .va(ev.pere9 + 0.3, nP(-0.4, -1.0), 4.6, nR(0), "larmes")
    .at(FIN, nP(-0.4, -1.0), nR(0), "sourire");
  out.push(dep("mere", T_MERE, 0.8, E_MERE, eM.fin()));

  // ---------------- MONSIEUR ÉTIENNE (le père)
  const pied = ECH_PIED;
  const eP = new Parcours()
    .at(15.0, ETI, OUEST, "sourire")
    .at(ev.s4 - 0.1, ETI, OUEST, "sourire")
    // scène 4 : sur l'échelle, au toit de chez nous ; il redescend, prend un gâteau, le pose sur le seuil
    .saute(ev.s4 - 0.06, POS_ECHELLE(0.62), OUEST, "resolu")
    .at(ev.demande - 0.45, POS_ECHELLE(0.62), OUEST, "resolu")
    .va(ev.demande - 0.45, [pied[0] - 0.4, 0, pied[2]], 14, OUEST, "apaise", { mode: "debout" })
    .va(ev.demande - 0.15, [-16.6, 0.14, 1.0], 3.9, OUEST, "apaise", { objet: "ph_gateau" })
    .at(ev.seuil + 0.55, [-16.6, 0.14, 1.0], OUEST, "apaise", { objet: "" })
    .saute(ev.sait + 0.2, BANC, OUEST, "apaise", { mode: "assis", h: 1.44 })
    .at(ev.s8 - 0.2, BANC, OUEST, "triste", { mode: "assis", h: 1.44 })
    // scène 8 : tiré par la manche
    .at(ev.lui - 0.12, BANC, OUEST, "surpris", { mode: "assis", h: 1.44 })
    .saute(ev.lui - 0.1, [BANC[0] - 0.7, 0.2, BANC[2] + 0.2], OUEST, "surpris")
    .at(ev.traine - 0.09, [BANC[0] - 0.7, 0.2, BANC[2] + 0.2], OUEST, "surpris")
    .saute(ev.traine - 0.061, [-11.0, 0.2, 3.8], OUEST, "surpris")
    .va(ev.traine, MARQUE_PERE, 5.4, RY_GROUPE, "surpris")
    .at(ev.accroche8 - 0.15, MARQUE_PERE, RY_GROUPE, "sourire")
    .saute(ev.accroche8 - 0.05, LOIN, 0, "neutre")
    // scène 9 : sur le seuil, devant la porte
    .saute(ev.pere9 - 0.35, N(0, 0.28, 1.5), nR(PI), "apaise")
    .at(ev.seuil9 + 0.3, N(0, 0.28, 1.5), nR(PI), "apaise")
    .va(ev.bras + 0.05, N(0, 0.28, 0.35), 2.5, nR(PI), "larmes")
    .at(FIN, N(0, 0.28, 0.35), nR(PI), "sourire");
  out.push(dep("pere", T_PERE, 0.3, E_PERE, eP.fin()));

  // ---------------- FLASH-BACK (suggéré) : le père photographie la mère et le bébé, puis la maison l'oublie
  const tf0 = ev.avait - 0.2;
  const ppF: V3 = [-10.6, 0.2, 0.6];
  const pmF: V3 = [-13.6, 0.04, -0.2];
  out.push(dep("peF", T_PERE, 0.7, E_PERE, new Parcours()
    .at(-1, LOIN, 0, "neutre")
    .saute(tf0, ppF, Math.atan2(pmF[0] - ppF[0], pmF[2] - ppF[2]), "sourire", { objet: "ph_appareil" })
    .at(ev.oubliePere - 0.1, ppF, Math.atan2(pmF[0] - ppF[0], pmF[2] - ppF[2]), "neutre")
    .va(ev.oubliePere + 0.1, [-6.2, 0.2, 2.6], 2.8, EST, "neutre", { objet: "" })
    .saute(ev.rue7 - 0.4, LOIN, 0, "neutre")
    .fin(), { fantome: true }));
  out.push(dep("meF", T_MERE, 0.9, E_MERE, new Parcours()
    .at(-1, LOIN, 0, "neutre")
    .saute(tf0, pmF, Math.atan2(ppF[0] - pmF[0], ppF[2] - pmF[2]), "sourire", { objet: "ph_bebe" })
    .at(ev.oubliePere + 1.4, pmF, Math.atan2(ppF[0] - pmF[0], ppF[2] - pmF[2]), "sourire")
    .saute(ev.rue7 - 0.4, LOIN, 0, "neutre")
    .fin(), { fantome: true }));

  // ---------------- LA FAMILLE DE LA VOISINE (chez elle) : mère, père (que la maison efface), petite fille
  const t0 = ev.s2 - 0.05;
  out.push(dep("vm", T_VM, 0.2, 0.98, new Parcours()
    .at(t0, vP(-0.9, -9.3), vR(PI), "sourire", { objet: "ph_cadre" })
    .at(ev.accroche + 0.3, vP(-0.9, -9.3), vR(PI), "sourire")
    .at(ev.accroche + 0.36, vP(-0.9, -9.3), vR(PI), "sourire", { objet: "" })
    .at(ev.matin - 0.1, vP(-1.9, -8.4), vR(PI), "sourire")
    .va(ev.matin, vP(3.4, -6.6), 2.7, vR(EST), "neutre")
    .va(ev.matin + 2.2, vP(4.8, -4.0), 2.4, vR(0), "neutre")
    .saute(ev.rue + 0.05, LOIN, 0, "neutre")
    .fin()));
  out.push(dep("vf", T_VF, 0.6, 0.72, new Parcours()
    .at(t0, vP(-3.3, -8.3), vR(PI), "sourire")
    .at(ev.matin - 0.1, vP(-3.3, -8.3), vR(PI), "sourire")
    .va(ev.matin + 0.15, vP(2.6, -6.0), 2.5, vR(EST), "sourire")
    .va(ev.matin + 2.8, vP(3.8, -3.8), 2.4, vR(0), "sourire")
    .saute(ev.rue + 0.05, LOIN, 0, "neutre")
    .fin()));
  out.push(dep("vp", T_VP, 0.4, 1.06, new Parcours()
    .at(t0, vP(2.5, -9.0), vR(PI), "sourire")
    .at(ev.efface - 0.2, vP(2.5, -9.0), vR(PI), "sourire")
    .at(ev.efface + 0.5, vP(2.5, -9.0), vR(PI), "inquiet")
    .at(ev.matin + 0.2, vP(2.5, -9.0), vR(NORD * 0 + PI * 0.4), "inquiet")
    .va(ev.matin + 0.5, vP(1.8, -7.0), 1.1, vR(-PI / 2), "triste")
    .at(ev.rue, vP(1.8, -7.0), vR(-PI / 2), "triste")
    .saute(ev.rue + 0.05, LOIN, 0, "neutre")
    .fin()));

  // ---------------- PASSANTS (la rue vit) : le long des trottoirs
  const marche = (id: string, i: number, x: number, z0: number, z1: number, ech = 1) => {
    const ry = z1 > z0 ? SUD : NORD;
    out.push(dep(id, tenuePas(i), 0.1 + i * 0.37, ech, new Parcours().at(-1, [x, 0.2, z0], ry, "neutre").va(0, [x, 0.2, z1], 1.5, ry, i % 2 ? "sourire" : "neutre").at(FIN, [x, 0.2, z1], ry, "neutre").fin()));
  };
  marche("p1", 1, 9.0, -62, 70, 1.0);
  marche("p2", 2, -7.9, 66, -70, 0.78);
  marche("p3", 3, 8.9, -2, 92, 0.95);
  marche("p4", 4, -8.6, 30, -90, 1.02);
  marche("p5", 5, 9.0, 48, -90, 0.8);
  marche("p6", 6, -7.4, -44, 90, 0.98);
  return out;
}
