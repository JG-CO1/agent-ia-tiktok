/**
 * « Dans ce village, quand quelqu'un pleure, tout le monde s'arrête » — personnages (habitants) et événements calés sur les MOTS
 * (scène 1 = indice 0 ; `npx tsx scripts/mots.ts village-pleurs`).
 * Apparences FIXES : le narrateur (garçon d'une dizaine d'années, parka MOUTARDE, échelle 0,8), sa mère (cardigan vert forêt, tablier, tresse brune),
 * le boulanger (grand, tablier blanc, toque, échelle 1,12), Odile (châle, chignon gris, lunettes), le maire (rond, écharpe bleu-blanc-rouge, moustache),
 * un bambin qui pleure, un enfant au genou écorché et quelques villageois. Le père n'apparaît qu'en objets (veste, chapeau, portrait) et dans les obsèques.
 * Les étapes des villageois sont écrites dans LEUR horloge : un villageois gelé garde sa place et reprend son chemin au dégel (voir temps.ts).
 * Les personnages dont l'identifiant commence par « x » (bambin, personnes des souvenirs) et le narrateur ne gèlent jamais.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { BAT, MN, cu, ci, ma, O_CHA } from "./monde";
import { CENTRE } from "./temps";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;

// ------------------------------------------------------------------ Tenues
export const E_GAR = 0.8;
export const E_MERE = 1.0;
export const E_BOU = 1.12;
export const E_ODI = 0.92;
export const E_MAI = 1.04;
export const T_GAR: Tenue = { genre: "figurant", peau: "#F0C09A", haut: "#E8A317", bas: "#2B3A5C", chaussures: "#5A3A26", cheveux: "#33241A" };
export const T_MERE: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#2F6B4A", bas: "#5B4636", bas2: "#F2C9A5", chaussures: "#4A3426", cheveux: "#6B4226", robe: "#5B4636", tablier: "#F1E8D6" };
export const T_BOU: Tenue = { genre: "figurant", peau: "#EBB690", haut: "#F2EFE6", bas: "#3C3A46", chaussures: "#2A2A2E", cheveux: "#4A3A2E", tablier: "#FFFFFF" };
export const T_ODI: Tenue = { genre: "dame", peau: "#E0B898", haut: "#6E5A82", bas: "#4B4352", chaussures: "#33302F", cheveux: "#B8B8B8", bas2: "#B3A398", lunettes: "#33333C" };
export const T_MAI: Tenue = { genre: "figurant", peau: "#E8B08C", haut: "#2F3B5E", bas: "#2A2F42", chaussures: "#1E1E24", cheveux: "#4A3A2E" };
export const T_VOI: Tenue = { genre: "figurant", peau: "#F0C4A0", haut: "#B8483A", bas: "#5E3A2E", bas2: "#F0C4A0", chaussures: "#3A2A24", cheveux: "#2E2A28", robe: "#B8683A", longs: "#2E2A28" };
export const T_BAM: Tenue = { genre: "figurant", peau: "#F6D0AE", haut: "#E5736B", bas: "#E5736B", chaussures: "#F5F1E6", cheveux: "#B07A3E" };
export const T_ENF: Tenue = { genre: "figurant", peau: "#E8B48C", haut: "#D86A5A", bas: "#4F6E8E", chaussures: "#4A3A33", cheveux: "#2A1D14" };
const NOIR = "#1C1C22";
export const T_DEUIL = (i: number): Tenue => ({ genre: "figurant", peau: ["#F0C4A0", "#E0A97E", "#C9966C", "#F6D0AE"][i % 4], haut: NOIR, bas: "#15151A", chaussures: "#0E0E12", cheveux: ["#2A1D14", "#8A8A8A", "#4B3426", "#1E1612"][i % 4], manteau: i % 2 ? "#1A1A20" : undefined, robe: i % 3 === 0 ? "#1A1A20" : undefined, bas2: i % 3 === 0 ? ["#F0C4A0", "#E0A97E", "#C9966C", "#F6D0AE"][i % 4] : undefined });
export const T_DEUIL_M: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#22222A", bas: "#1A1A20", chaussures: "#0E0E12", cheveux: "#6B4226", robe: "#22222A", bas2: "#F2C9A5", longs: "#6B4226" };
const T_V = (i: number): Tenue => {
  const H = ["#4F7A8E", "#8A5A36", "#B8483A", "#6E8A44", "#7A5A9A", "#C98A3E"];
  const P = ["#F0C4A0", "#E0A97E", "#C9966C", "#F6D0AE"];
  const Cv = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5"];
  const f = i % 2 === 1;
  return { genre: "figurant", peau: P[i % 4], haut: H[i % 6], bas: ["#3C4A66", "#4A3A2E", "#5E4A3A"][i % 3], chaussures: "#3A2A24", cheveux: Cv[i % 6], robe: f ? H[i % 6] : undefined, bas2: f ? P[i % 4] : undefined, casquette: i % 4 === 2 ? "#4A5A7A" : undefined };
};

// ------------------------------------------------------------------ Repères
const BM = BAT.mn;
const BB = BAT.boul;
const BO = BAT.odile;
/** La mère à sa fenêtre de cuisine (debout sur un marchepied caché : le visage est dans le vitrage). */
export const FEN_M: V3 = BM.L(MN.fenX, 1.25, -1.8);
export const RY_M = BM.ry;
export const PORTE_M: V3 = BM.L(MN.porteX, 0, 1.4);
/** Le boulanger derrière son étal (rehaussé d'un cran caché), le bol sur l'étal. */
export const STALL: V3 = BB.L(-3.9, 0.45, 2.7);
export const BOL: V3 = BB.L(-3.9, 2.0, 3.85);
/** Odile sur le banc de pierre devant sa maison. */
export const BANC_O: V3 = BO.L(-2.8, 0, 3.8);
export const POS_BAKER_FRONT: V3 = BB.L(-3.9, 0, 6.4);
export const FONT_G: V3 = [7.1, 0, 2.8];
export const LOIN: V3 = [0, 0, -420];
/** Point de rencontre de la mère et du narrateur (scène 10). */
export const RENCONTRE: V3 = [21.2, 0, 9.3];
/** Où la mère s'arrête pour étreindre le garçon (face à lui, bras contre bras). */
export const RENC_M: V3 = [22.1, 0, 9.87];
export const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const SRC_BEB2: V3 = [-4, 0, 11];
/** Cercle des villageois autour du narrateur */
export const IDS_CERCLE = ["bou", "odi", "voi", "v1", "v2", "v3", "v4", "v5", "v6", "mai", "enf"];
export const R_CERCLE = 5.6;
export const slotCercle = (i: number): { p: V3; ry: number } => {
  const a = (i / IDS_CERCLE.length) * PI * 2 + 0.35;
  const p: V3 = [CENTRE[0] + Math.sin(a) * R_CERCLE, 0, CENTRE[2] + Math.cos(a) * R_CERCLE];
  return { p, ry: ryVers(p, CENTRE) };
};

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  return {
    sc: mot(0, 0),
    s2: mot(1, 0),
    s3: mot(2, 0),
    s4: mot(3, 0),
    s5: mot(4, 0),
    s6: mot(5, 0),
    s7: mot(6, 0),
    s8: mot(7, 0),
    s9: mot(8, 0),
    s10: mot(9, 0),
    // scène 1 : la règle
    pleure1: mot(0, 5),
    arrete: mot(0, 9),
    ferme: mot(0, 11),
    fini: mot(0, 18),
    // scène 2 : le bébé, la rue se fige
    bebe: mot(1, 1),
    hurle: mot(1, 2),
    fige: mot(1, 7),
    boulanger: mot(1, 10),
    chats: mot(1, 12),
    vent: mot(1, 15),
    droit: mot(1, 21),
    seul: mot(1, 23),
    // scène 3 : 21 h 37, la cloche
    heures: mot(2, 10),
    cloche: mot(2, 13),
    sonne: mot(2, 14),
    fige3: mot(2, 17),
    moi: mot(2, 20),
    seul3: mot(2, 24),
    bouger: mot(2, 26),
    // scène 4 : la photo
    marche: mot(3, 1),
    photo: mot(3, 4),
    boulanger4: mot(3, 7),
    carafe: mot(3, 9),
    lait: mot(3, 11),
    suspendue: mot(3, 12),
    voisine: mot(3, 17),
    levee: mot(3, 20),
    sanglote: mot(3, 22),
    part: mot(3, 24),
    // scène 5 : papa
    mort: mot(4, 5),
    papa: mot(4, 7),
    obseques: mot(4, 9),
    felicite: mot(4, 12),
    courage: mot(4, 16),
    larme: mot(4, 19),
    depuis: mot(4, 22),
    maman5: mot(4, 23),
    evite: mot(4, 24),
    matin: mot(4, 29),
    oreiller: mot(4, 31),
    trempe: mot(4, 33),
    pleuvoir: mot(4, 36),
    // scène 6 : l'enquête
    nuit6: mot(5, 1),
    cherche: mot(5, 3),
    maire: mot(5, 7),
    fige6: mot(5, 8),
    soupe: mot(5, 11),
    odile: mot(5, 14),
    main6: mot(5, 16),
    coeur6: mot(5, 19),
    tous: mot(5, 20),
    yeux6: mot(5, 22),
    personne: mot(5, 24),
    // scène 7 : la joue
    fontaine: mot(6, 2),
    maman7: mot(6, 3),
    figee: mot(6, 4),
    fenetre: mot(6, 7),
    yeux7: mot(6, 9),
    tournee: mot(6, 11),
    moi7: mot(6, 13),
    chose: mot(6, 16),
    chaud: mot(6, 18),
    joue: mot(6, 21),
    touche: mot(6, 23),
    trempee: mot(6, 27),
    // scène 8 : moi
    larmes8: mot(7, 1),
    coulaient: mot(7, 2),
    debut: mot(7, 5),
    celui: mot(7, 6),
    pleurait8: mot(7, 8),
    moi8: mot(7, 10),
    trois8: mot(7, 11),
    savoir: mot(7, 18),
    cercle: mot(7, 20) - 0.05,
    village8: mot(7, 23),
    retenait: mot(7, 24),
    souffle: mot(7, 26),
    // scène 9 : pour de vrai
    tombe: mot(8, 3),
    genoux: mot(8, 5),
    pleure9: mot(8, 8),
    vrai: mot(8, 11),
    bout: mot(8, 13),
    fini9: mot(8, 16),
    cloche9: mot(8, 18),
    tue: mot(8, 20),
    tout9: mot(8, 21),
    rouvert: mot(8, 25),
    yeux9: mot(8, 27),
    // scène 10 : les bras
    couru: mot(9, 2),
    bras: mot(9, 5),
    murmure: mot(9, 8),
    attendait: mot(9, 12),
    toi: mot(9, 15),
    pleure10: mot(9, 18),
    derniere: mot(9, 21),
    sache: mot(9, 28),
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
  const T0 = -1;
  const cercle = (id: string) => slotCercle(IDS_CERCLE.indexOf(id));

  // ================= LE NARRATEUR (temps réel : jamais gelé)
  const aBak = ryVers(POS_BAKER_FRONT, STALL);
  const NB: V3 = [20.6, 0, 1.8];
  const eG = new Parcours()
    .at(12.3, [-11, 0, 15.5], 2.23, "neutre")
    .va(12.3, [-2, 0, 8.5], 2.3, undefined, "neutre")
    .va(ev.fige3 + 0.4, [3.5, 0, 7.2], 3.0, undefined, "curieux")
    // scène 4 : le boulanger, la voisine
    .saute(ev.s4 - 0.05, [19.5, 0, -4.9], ryVers([19.5, 0, -4.9], POS_BAKER_FRONT), "curieux")
    .va(ev.s4, POS_BAKER_FRONT, 2.3, undefined, "curieux")
    .at(ev.voisine - 0.2, POS_BAKER_FRONT, aBak, "curieux")
    .saute(ev.voisine - 0.1, NB, -PI / 2, "curieux")
    .at(ev.s5 - 0.15, NB, -PI / 2, "triste")
    // scène 5 : obsèques (cimetière), cuisine
    .saute(ev.s5 - 0.05, ci(0, 0, 1.5), PI, "neutre")
    .at(ev.depuis - 0.2, ci(0, 0, 1.5), PI, "neutre")
    .saute(ev.depuis - 0.05, cu(6.7, 0, 1.8), -PI / 2, "triste", { mode: "assis", h: 1.4 / E_GAR })
    .at(ev.matin - 0.2, cu(6.7, 0, 1.8), -PI / 2, "triste", { mode: "assis", h: 1.4 / E_GAR })
    .saute(ev.matin - 0.05, LOIN, 0, "neutre")
    .at(ev.s6 - 0.2, LOIN, 0, "neutre")
    // scène 6 : l'enquête de nuit
    .saute(ev.s6 - 0.1, [-6.5, 0, -10.5], 1.1, "curieux")
    .va(ev.s6, [-3, 0, -9.5], 2.4, undefined, "curieux")
    .at(ev.maire - 0.12, [-3, 0, -9.5], 1.5, "curieux")
    .saute(ev.maire - 0.1, ma(-3.9, 0, -2.9), ryVers(ma(-3.9, 0, -2.9), ma(0, 0, -4.6)), "curieux")
    .at(ev.odile - 0.2, ma(-3.9, 0, -2.9), ryVers(ma(-3.9, 0, -2.9), ma(0, 0, -4.6)), "curieux")
    .saute(ev.odile - 0.1, BO.L(-2.6, 0, 7.0), BO.ry + PI, "curieux")
    .at(ev.personne - 0.4, BO.L(-2.6, 0, 7.0), BO.ry + PI, "curieux")
    .saute(ev.personne - 0.3, [-2, 0, -8], 0.5, "triste")
    .at(ev.s7 - 0.2, [-2, 0, -8], 0.5, "triste")
    // scène 7 : à la fontaine
    .saute(ev.s7 - 0.1, FONT_G, ryVers(FONT_G, FEN_M), "neutre")
    .at(ev.trempee - 0.1, FONT_G, ryVers(FONT_G, FEN_M), "surpris")
    .at(ev.s8 - 0.2, FONT_G, ryVers(FONT_G, FEN_M), "larmes")
    // scène 8-9 : le cercle, les genoux
    .saute(ev.s8 - 0.1, CENTRE, ryVers(CENTRE, FEN_M), "larmes")
    .at(ev.fini9, CENTRE, ryVers(CENTRE, FEN_M), "larmes")
    .at(ev.tout9 + 0.6, CENTRE, ryVers(CENTRE, FEN_M), "apaise")
    .va(ev.rouvert + 0.5, RENCONTRE, 3.0, undefined, "apaise")
    .at(FIN, RENCONTRE, ryVers(RENCONTRE, RENC_M), "larmes");
  out.push(dep("gar", T_GAR, 0.5, E_GAR, eG.fin()));

  // ================= LA MÈRE : à sa fenêtre de cuisine, puis elle court
  const eM = new Parcours()
    .at(T0, FEN_M, RY_M, "neutre")
    .at(ev.s10 - 0.1, FEN_M, RY_M, "neutre")
    .saute(ev.s10 - 0.05, PORTE_M, ryVers(PORTE_M, RENC_M), "surpris")
    .va(ev.couru - 0.05, RENC_M, 8.6, undefined, "larmes", { mode: "course" })
    .at(FIN, RENC_M, ryVers(RENC_M, RENCONTRE), "larmes");
  out.push(dep("mere", T_MERE, 0.8, E_MERE, eM.fin()));

  // ================= LE BOULANGER : verse du lait à son étal
  const eB = new Parcours().at(T0, STALL, BB.ry, "sourire", { objet: "carafe" });
  {
    const s = cercle("bou");
    eB.saute(ev.cercle, s.p, s.ry, "sourire").at(FIN, s.p, s.ry, "sourire");
  }
  out.push(dep("bou", T_BOU, 0.3, E_BOU, eB.fin()));

  // ================= ODILE : tricote sur son banc, puis la main sur le cœur
  const eO = new Parcours().at(T0, BANC_O, BO.ry, "neutre", { mode: "assis", h: 1.4 / E_ODI });
  {
    const s = cercle("odi");
    eO.saute(ev.cercle, s.p, s.ry, "neutre").at(FIN, s.p, s.ry, "neutre");
  }
  out.push(dep("odi", T_ODI, 0.6, E_ODI, eO.fin()));

  // ================= LE MAIRE : traverse la place en lisant (son double mange sa soupe chez lui)
  const eMa = new Parcours().at(T0, [-9, 0, -20], 1.6, "neutre").va(0, [6, 0, -15.5], 1.05, undefined, "neutre");
  {
    const s = cercle("mai");
    eMa.saute(ev.cercle, s.p, s.ry, "neutre").at(FIN, s.p, s.ry, "neutre");
  }
  out.push(dep("mai", T_MAI, 0.2, E_MAI, eMa.fin()));
  out.push(dep("mair", T_MAI, 0.2, E_MAI, new Parcours().at(T0, ma(0, 0, -4.5), 0, "neutre", { mode: "assis", h: 1.4 / E_MAI }).at(FIN, ma(0, 0, -4.5), 0, "neutre", { mode: "assis", h: 1.4 / E_MAI }).fin()));

  // ================= LA VOISINE : la main levée (salue le narrateur)
  const eV = new Parcours().at(T0, [17.6, 0, 0.7], PI / 2, "sourire");
  {
    const s = cercle("voi");
    eV.saute(ev.cercle, s.p, s.ry, "sourire").at(FIN, s.p, s.ry, "sourire");
  }
  out.push(dep("voi", T_VOI, 0.9, 0.98, eV.fin()));

  // ================= VILLAGEOIS
  const vil = (id: string, i: number, ech: number, base: Parcours) => {
    const s = cercle(id);
    base.saute(ev.cercle, s.p, s.ry, "neutre").at(FIN, s.p, s.ry, "neutre");
    out.push(dep(id, T_V(i), 0.1 + i * 0.37, ech, base.fin()));
  };
  // mère au panier : vient vers le bambin
  vil("v1", 1, 0.98, new Parcours().at(T0, [16, 0, -14], 4.0, "neutre").va(0, [-6, 0, -9], 1.45, undefined, "neutre"));
  // homme qui traverse
  vil("v2", 2, 1.04, new Parcours().at(T0, [-17, 0, -10], 1.57, "neutre").va(0, [10, 0, -12.5], 1.55, undefined, "neutre"));
  // deux voisins qui bavardent près d'une lanterne
  vil("v3", 3, 1.0, new Parcours().at(T0, [-17.5, 0, 2.5], 1.2, "sourire"));
  vil("v4", 4, 0.94, new Parcours().at(T0, [-15.7, 0, 3.6], -1.9, "sourire"));
  // passantes sur la route du sud
  vil("v5", 5, 0.96, new Parcours().at(T0, [6.5, 0, 24], PI, "neutre").va(0, [1.5, 0, 14], 1.35, undefined, "neutre"));
  vil("v6", 6, 1.0, new Parcours().at(T0, [-9, 0, 21], 0.2, "sourire"));
  // l'enfant au genou écorché, assis par terre, tenu par un adulte ; debout dans le cercle
  vil("enf", 7, 0.62, new Parcours().at(T0, [-9.5, 0, 6.5], 0.9, "triste"));

  // ================= LE BAMBIN QUI PLEURE (jamais gelé : c'est lui qui pleure) — deux endroits (scène 1, scène 2)
  out.push(dep("xbam", T_BAM, 0.4, 0.45, new Parcours().at(T0, [3.2, 0, -7.5], 0.6, "larmes").at(ev.s2 - 0.1, [3.2, 0, -7.5], 0.6, "larmes").saute(ev.s2 - 0.05, SRC_BEB2, 1.0, "larmes").at(ev.seul + 0.6, SRC_BEB2, 1.0, "larmes").at(ev.seul + 0.7, SRC_BEB2, 1.0, "apaise").at(FIN, SRC_BEB2, 1.0, "apaise").fin()));

  // ================= SOUVENIRS (jamais gelés) : obsèques, cuisine
  const hors = (id: string, i: number, tenue: Tenue, graine: number, ech: number, p: V3, ry: number, t0: number, t1: number, e2?: Etape[]) => {
    const pa = new Parcours().at(T0, LOIN, 0, "neutre").saute(t0, p, ry, "triste").at(t1, p, ry, "triste").saute(t1 + 0.1, LOIN, 0, "neutre");
    out.push(dep(id, tenue, graine, ech, pa.fin()));
    void i;
    void e2;
  };
  const tF0 = ev.s5 - 0.05;
  const tF1 = ev.depuis - 0.1;
  const deuil: Array<[V3, number]> = [
    [ci(-3.2, 0, 1.7), PI],
    [ci(3.3, 0, 1.7), PI],
    [ci(-5.4, 0, -1.8), PI / 2],
    [ci(5.4, 0, -1.8), -PI / 2],
    [ci(-2.0, 0, 3.8), PI],
    [ci(2.4, 0, 3.6), PI],
    [ci(-5.6, 0, 3.2), PI - 0.4],
    [ci(5.6, 0, 3.3), PI + 0.4],
  ];
  deuil.forEach(([p, ry], i) => hors(`x${i + 1}`, i, T_DEUIL(i), 0.15 + i * 0.11, 0.96 + (i % 3) * 0.04, p, ry, tF0, tF1));
  // la mère : aux obsèques à côté de lui, puis de dos à l'évier
  {
    const pa = new Parcours()
      .at(T0, LOIN, 0, "neutre")
      .saute(tF0, ci(-1.9, 0, 1.6), PI, "triste")
      .at(tF1, ci(-1.9, 0, 1.6), PI, "triste")
      .saute(ev.depuis - 0.05, LOIN, 0, "neutre");
    out.push(dep("xm", T_DEUIL_M, 0.8, E_MERE, pa.fin()));
    out.push(dep("xk", T_MERE, 0.8, E_MERE, new Parcours().at(T0, LOIN, 0, "neutre").saute(ev.depuis - 0.05, cu(-6.4, 0, -6.8), PI, "triste").at(ev.matin - 0.2, cu(-6.4, 0, -6.8), PI, "triste").saute(ev.matin - 0.1, LOIN, 0, "neutre").fin()));
    void O_CHA;
  }
  void MN;
  return out;
}
