/**
 * « Règle n°3 : on ne parle jamais à la statue » — personnages (habitants) et événements calés sur les mots (scène 1 = indice 0 ; `npx tsx scripts/mots.ts regle-statue`).
 * Apparences FIXES : le garçon (≈ 10 ans, échelle 0,85 ; manteau marine, bonnet moutarde, GRANDE écharpe lavande = celle de sa mère), sa mère (souvenir : long manteau prune,
 * écharpe lavande, chignon, un peu pâle, petite toux), le vieux à la canne, la dame au panier, l'homme pressé, quelques passants et les conseillers du souvenir.
 * Lieux : la place (statue au centre, banc à z = 6,4, panneau à gauche) et la salle du conseil de la mairie (souvenir, x = 600).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { BANC, ma } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;

// ------------------------------------------------------------------ Tenues
export const E_GAR = 0.85;
export const E_MERE = 1.0;
export const T_GAR: Tenue = { genre: "figurant", peau: "#F0C09A", haut: "#2E3F73", bas: "#3B3F5C", chaussures: "#2A2A33", cheveux: "#6B4A33" };
export const T_MERE: Tenue = { genre: "figurant", peau: "#F6DCC8", haut: "#6E2F5E", bas: "#4A2A4A", chaussures: "#3A2A33", cheveux: "#5A3E30", manteau: "#6E2F5E" };
export const T_VIEUX: Tenue = { genre: "figurant", peau: "#E2B58F", haut: "#8A7B66", bas: "#5A5048", chaussures: "#3A3028", cheveux: "#E6E2D8", feutre: "#6A5A48" };
export const T_DAME: Tenue = { genre: "figurant", peau: "#EDBE98", haut: "#B8754A", bas: "#B8754A", bas2: "#EDBE98", chaussures: "#4A3A33", cheveux: "#8C8C94", robe: "#B8754A" };
export const T_PRESSE: Tenue = { genre: "figurant", peau: "#D9A97E", haut: "#3E4A5E", bas: "#2E3442", chaussures: "#1E1E24", cheveux: "#2A2018", casquette: "#3E4A5E" };
const HAUTS = ["#B8754A", "#6E8A7A", "#8A6E9A", "#A8884A", "#5E7E9A", "#9A5E5E", "#7A8A5E", "#C0A06A"];
const PEAUX = ["#F0C4A0", "#E0A97E", "#C9966C", "#F6D0AE"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#B8B2A6", "#1E1612", "#D9D2C5"];
const tenuePas = (i: number): Tenue => ({
  genre: "figurant", peau: PEAUX[i % 4], haut: HAUTS[(i * 3 + 1) % 8], bas: ["#4A4A60", "#5A4A3E", "#3E4A5E", "#5E5A4E"][i % 4], chaussures: "#2E2A30", cheveux: CHEV[i % 6],
  robe: i % 2 ? HAUTS[(i * 3 + 1) % 8] : undefined, bas2: i % 2 ? PEAUX[i % 4] : undefined, feutre: i % 5 === 2 ? "#5A4A3A" : undefined,
});
const CONSEIL = ["#4A3E5E", "#5E4A3E", "#3E5A5E", "#6E5A3E", "#5E3E4A", "#3E4A6E", "#5A5E3E", "#4A5E4A"];
const tenueConseil = (i: number): Tenue => ({ genre: "figurant", peau: PEAUX[i % 4], haut: CONSEIL[i % 8], bas: "#2E2A34", chaussures: "#1E1A22", cheveux: CHEV[(i + 2) % 6], feutre: i % 3 === 0 ? "#3E3A44" : undefined });

// ------------------------------------------------------------------ Repères
export const SUD = 0; // regarde +z
export const NORD = PI; // regarde -z (vers la statue depuis le banc)
export const EST = PI / 2;
export const OUEST = -PI / 2;
/** Le garçon assis sur le banc (bassin), face à la statue. */
export const SIEGE_GAR: V3 = [0, 0, BANC[2] + 0.2];
export const H_BANC = 1.42; // hauteur du bassin assis sur le banc
/** Le garçon debout près de la statue (marche du socle, y = 0,3). */
export const PRES_STATUE: V3 = [0, 0.3, 4.35];
export const ETREINTE_GAR: V3 = [0, 0.3, 3.95];
/** Assis sur la première marche du socle, face au public (dernier plan). */
export const MARCHE_GAR: V3 = [0.15, 0, 2.72];
export const H_MARCHE = 0.62; // bassin assis sur la marche (dessus à 0,5)
/** Le souvenir : la mère devant la statue. */
export const MERE_STATUE: V3 = [3.6, 0.12, 5.0];
export const LOIN: V3 = [0, 0, -400];
export const ENTREE_GAR: V3 = [3.0, 0.12, 12.0];
/** Le garçon debout près du banc (côté ouest) pendant les scènes 6 et 7. */
export const DEBOUT_GAR: V3 = [-3.4, 0.12, 4.9];
/** Salle du conseil : la mère devant le bureau, les conseillers sur leurs chaises (dos à la caméra). */
export const MERE_MAIRIE: V3 = ma(-0.4, 0, -4.0);
export const BUREAU_MAIRIE: V3 = ma(0, 3.2, -6.2);
export const CHAISES_CONSEIL: V3[] = [-6, -2, 2, 6].flatMap((x) => [-2.6, 0.4].map((z) => ma(x, 0, z + 0.1) as V3));
/** Hauteur du bassin d'un conseiller assis (assise à 1,32). */
export const H_CHAISE = 1.45;

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  return {
    s2: mot(1, 0), s3: mot(2, 0), s4: mot(3, 0), s5: mot(4, 0), s6: mot(5, 0), s7: mot(6, 0), s8: mot(7, 0), s9: mot(8, 0), s10: mot(9, 0),
    // scène 1 : la règle, la statue
    regle: mot(0, 7), jamais: mot(0, 10), statue1: mot(0, 13), apprend: mot(0, 20),
    // scène 2 : les bras ouverts, tout ce qu'on lui dit, le silence
    bras: mot(1, 4), retient: mot(1, 12), passe: mot(1, 15), silence: mot(1, 20),
    // scène 3 : le banc, les soirs
    desobei: mot(2, 1), maman3: mot(2, 5), chaque: mot(2, 8), assois: mot(2, 11), raconte: mot(2, 17), maison: mot(2, 26), soirB: mot(2, 12), soirC: mot(2, 17), soirD: mot(2, 23),
    // scène 4 : le doigt, la tête
    rien: mot(3, 2), soir4: mot(3, 5), doigtA: mot(3, 8) + 0.15, doigtB: mot(3, 11) + 0.25, teteA: mot(3, 13) - 0.05, teteB: mot(3, 18) + 0.55,
    // scène 5 : les voisins, les lèvres, les phrases répétées
    voisins: mot(4, 1), taistoi: mot(4, 7), bougeA: mot(4, 11), levres: mot(4, 13), repete: mot(4, 18), mamanM: mot(4, 24),
    // scène 6 : une autre voix
    elleDit: mot(5, 3), g1A: mot(5, 15), g1B: mot(5, 21), voixMaman: mot(5, 22),
    // scène 7 : le souvenir
    compris: mot(6, 0), maman7: mot(6, 2), devant: mot(6, 6), lacet: mot(6, 11), regle7: mot(6, 15), voter: mot(6, 20), annee: mot(6, 26), malade: mot(6, 30),
    // scène 8 : le message
    hier: mot(7, 0), agenA: mot(7, 3) - 0.3, agenB: mot(7, 5) + 0.15, mainA: mot(7, 5) + 0.05, mainB: mot(7, 10) + 0.15, g2A: mot(7, 22), g2B: mot(7, 36) + 0.7, savais: mot(7, 32),
    // scène 9 : l'année entière, l'étreinte
    toutDit: mot(8, 0), mots9: mot(8, 5), annee9: mot(8, 14), mainFin: mot(8, 23) - 0.15, ouvreA: mot(8, 23) + 0.35, ouvreB: mot(8, 28) + 0.2, embA: mot(8, 30) + 0.1, embB: mot(8, 31) + 0.45, lavande: mot(8, 36),
    // scène 10 : la question
    haute: mot(9, 5), repond: mot(9, 9), question: mot(9, 12), mere10: mot(9, 17),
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
const cap = (de: V3, vers: V3) => Math.atan2(vers[0] - de[0], vers[2] - de[2]);

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const FIN = 100;
  const siege = (e: number, p: V3 = SIEGE_GAR, h = H_BANC): Partial<Etape> => ({ mode: "assis", h: h / e });

  // ---------------- LE GARÇON
  const tArrivee = ev.chaque - 0.05;
  const eG = new Parcours()
    .at(-1, LOIN, 0, "neutre")
    // scène 3 : il traverse la place interdite et s'assoit sur le banc
    .saute(ev.s3 - 0.1, ENTREE_GAR, SUD + PI, "resolu")
    .va(ev.s3 - 0.1, [3.0, 0.12, 5.4], 3.4, NORD, "resolu")
    .va(ev.s3 - 0.1 + duree(ENTREE_GAR, [3.0, 0.12, 5.4], 3.4), [0.45, 0.12, 5.4], 3.0, OUEST, "triste")
    .at(tArrivee + 0.45, SIEGE_GAR, NORD, "triste", siege(E_GAR))
    .at(ev.s4 - 0.2, SIEGE_GAR, NORD, "triste", siege(E_GAR))
    // scène 4 : le doigt se referme, la tête se penche : il lève les yeux
    .at(ev.doigtB, SIEGE_GAR, NORD, "surpris", siege(E_GAR))
    .at(ev.teteA, SIEGE_GAR, NORD, "surpris", siege(E_GAR))
    .at(ev.s5 - 0.2, SIEGE_GAR, NORD, "curieux", siege(E_GAR))
    .at(ev.mamanM + 0.2, SIEGE_GAR, NORD, "triste", siege(E_GAR))
    // scène 6 : il se lève, saisi
    .at(ev.elleDit - 0.1, SIEGE_GAR, NORD, "surpris", siege(E_GAR))
    .saute(ev.elleDit - 0.07, DEBOUT_GAR, NORD, "surpris")
    .at(ev.s7 - 0.2, DEBOUT_GAR, NORD, "larmes")
    // scène 8 : sous la statue agenouillée
    .saute(ev.s8 - 0.1, PRES_STATUE, NORD, "triste")
    .at(ev.s9 - 0.3, PRES_STATUE, NORD, "larmes")
    // scène 9 : il se jette dans ses bras
    .at(ev.embA - 0.1, PRES_STATUE, NORD, "larmes")
    .va(ev.embA - 0.1, ETREINTE_GAR, 3.4, NORD, "sourire")
    .at(ev.s10 - 0.2, ETREINTE_GAR, NORD, "larmes")
    // scène 10 : assis sur la marche du socle, face au public
    .saute(ev.s10 - 0.1, MARCHE_GAR, SUD, "apaise", { mode: "assis", h: H_MARCHE / E_GAR })
    .at(FIN, MARCHE_GAR, SUD, "apaise", { mode: "assis", h: H_MARCHE / E_GAR });
  out.push(dep("gar", T_GAR, 0.5, E_GAR, eG.fin()));

  // ---------------- LA MÈRE (souvenir seulement)
  const tm = ev.maman7 - 0.05;
  const posCaree = (x: number, z: number): V3 => [x, 0.12, z];
  out.push(dep("mere", T_MERE, 0.8, E_MERE, new Parcours()
    .at(-1, LOIN, 0, "neutre")
    // devant la statue : elle arrive, s'arrête, s'accroupit « pour son lacet »
    .saute(tm, posCaree(8.6, 9.9), cap(posCaree(8.6, 9.9), MERE_STATUE), "sourire")
    .va(tm, MERE_STATUE, 3.6, NORD, "apaise")
    .at(ev.lacet - 0.6, MERE_STATUE, NORD, "apaise")
    .at(ev.regle7 - 0.1, MERE_STATUE, NORD, "apaise")
    .saute(ev.regle7 - 0.04, MERE_MAIRIE, SUD, "resolu")
    .at(ev.annee - 0.35, MERE_MAIRIE, SUD, "apaise")
    // la même, pâle, au pied de la statue : elle tousse puis s'éloigne
    .saute(ev.annee - 0.05, posCaree(3.8, 4.8), NORD, "triste")
    .at(ev.malade - 0.15, posCaree(3.8, 4.8), NORD, "triste")
    .va(ev.malade - 0.15, posCaree(4.2, 6.3), 2.0, SUD, "triste")
    .saute(ev.s8 - 0.02, LOIN, 0, "neutre")
    .fin(), { fantome: true }));

  // ---------------- LES CONSEILLERS (souvenir : dos à la caméra, bras levés au vote)
  CHAISES_CONSEIL.forEach((p, i) => {
    const ech = 0.98 + (i % 3) * 0.02;
    out.push(dep(`cs${i}`, tenueConseil(i), 0.2 + i * 0.13, ech, new Parcours()
      .at(-1, LOIN, 0, "neutre")
      .saute(ev.regle7 - 0.1, p, NORD, "neutre", { mode: "assis", h: H_CHAISE / ech })
      .at(ev.annee - 0.3, p, NORD, "neutre", { mode: "assis", h: H_CHAISE / ech })
      .saute(ev.annee - 0.1, LOIN, 0, "neutre")
      .fin(), { fantome: true }));
  });

  // ---------------- LE VIEUX À LA CANNE, LA DAME AU PANIER, L'HOMME PRESSÉ : ils passent la tête basse, la main sur la bouche
  const Z_RUE = 8.7;
  const traverse = (id: string, tenue: Tenue, g: number, ech: number, x0: number, x1: number, z: number, t0: number, v: number, tFin: number, extra: Partial<Habitant> = {}) => {
    const ry = x1 > x0 ? EST : OUEST;
    const run = Math.min(Math.abs(x1 - x0), v * Math.max(0.1, tFin - t0 - 0.02));
    const xe = x0 + Math.sign(x1 - x0) * run;
    out.push(dep(id, tenue, g, ech, new Parcours()
      .at(t0 - 0.02, [x0, 0.12, z], ry, "neutre")
      .va(t0, [xe, 0.12, z], v, ry, "inquiet")
      .saute(Math.max(tFin, t0 + duree([x0, 0.12, z], [xe, 0.12, z], v) + 0.01), LOIN, 0, "neutre")
      .fin(), extra));
  };
  // scène 1 : passent devant la règle (de gauche à droite et de droite à gauche), scène 2 : encore, en silence
  traverse("vieux", T_VIEUX, 0.3, 1.0, -7.2, 24, Z_RUE + 2.6, 0.2, 1.7, ev.s3 - 0.07);
  traverse("dame", T_DAME, 0.6, 0.97, 9, -22, Z_RUE + 2.0, 1.4, 1.6, ev.s3 - 0.07);
  traverse("presse", T_PRESSE, 0.1, 1.04, -14, 24, Z_RUE + 3.2, 5.2, 2.4, ev.s3 - 0.07);
  // scène 2 : trois passants de plus, la tête basse
  traverse("p1", tenuePas(1), 0.3, 1.0, 14, -22, Z_RUE + 2.2, ev.s2 + 0.4, 1.9, ev.s3 - 0.07);
  traverse("p2", tenuePas(2), 0.7, 0.8, -12, 24, Z_RUE + 2.9, ev.s2 + 1.7, 1.6, ev.s3 - 0.07);
  traverse("p3", tenuePas(3), 0.2, 1.02, 10, -22, Z_RUE + 2.0, ev.retient - 0.4, 2.1, ev.s3 - 0.07);
  traverse("p4", tenuePas(4), 0.9, 0.95, -9, 24, Z_RUE + 2.7, ev.passe - 0.2, 1.8, ev.s3 - 0.07);
  // scène 5 : les voisins arrêtés près du banc : « Tu l'entraînes, tais-toi ! »
  const pV: V3 = [-3.3, 0.12, 8.2];
  const pD: V3 = [3.6, 0.12, 8.5];
  out.push(dep("voisV", T_VIEUX, 0.31, 1.0, new Parcours()
    .at(-1, LOIN, 0, "neutre")
    .saute(ev.s5 - 0.05, [-6.4, 0.12, 9.4], EST, "neutre")
    .va(ev.s5 - 0.05, pV, 2.6, cap(pV, SIEGE_GAR), "inquiet")
    .at(ev.mamanM - 0.6, pV, cap(pV, SIEGE_GAR), "inquiet")
    .va(ev.mamanM - 0.6, [-7.2, 0.12, 9.4], 2.4, OUEST, "inquiet")
    .saute(ev.s6 - 0.05, LOIN, 0, "neutre")
    .fin()));
  out.push(dep("voisD", T_DAME, 0.61, 0.97, new Parcours()
    .at(-1, LOIN, 0, "neutre")
    .saute(ev.s5 - 0.05, [7.0, 0.12, 9.6], OUEST, "neutre")
    .va(ev.s5 - 0.05, pD, 2.6, cap(pD, SIEGE_GAR), "inquiet")
    .at(ev.mamanM - 0.6, pD, cap(pD, SIEGE_GAR), "inquiet")
    .va(ev.mamanM - 0.6, [7.4, 0.12, 9.8], 2.4, EST, "inquiet")
    .saute(ev.s6 - 0.05, LOIN, 0, "neutre")
    .fin()));
  // scène 3-4 : un ou deux passants au loin sur la place pendant que le garçon parle
  traverse("p5", tenuePas(5), 0.4, 1.0, 12, -22, 13.5, ev.s3 + 0.3, 2.0, ev.chaque - 0.07);
  traverse("p6", tenuePas(6), 0.8, 0.9, -12, 22, 12.4, ev.s4 + 0.6, 2.0, ev.s5 - 0.07);
  return out;
}
