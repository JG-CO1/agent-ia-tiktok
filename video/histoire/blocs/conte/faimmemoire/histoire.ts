/**
 * « Faim-mémoire » — personnages (habitants) et événements calés sur les mots.
 * Repères [scène, mot] : voir histoires/recits/faim-memoire.json (scène 1 = indice 0 ; `npx tsx scripts/mots.ts faim-memoire`).
 * Apparences FIXES : Nina (11 ans, manteau moutarde, tresses brunes, écharpe grise, échelle 0,85), capitaine Brisk (uniforme bleu marine,
 * képi, grosse moustache, échelle 1,1), trois agents (képi bleu, lunettes noires, détecteur), une dizaine d'habitants gris, la mère
 * (tablier gris, foulard bleu-gris, barrette en étoile dorée), la petite Nina du souvenir (échelle 0,62), le père (visible en bulle seulement).
 * Lieux (dioramas éloignés de plus de 400 unités) : rue et cantine, verger caché, toit de l'école, commissariat, cuisine du souvenir.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { COMPTOIR_Z, DIST_X, DIST_Z, FACADE_Z, COMMIS_X, BRECHE_X, cm, cu, ru, to, vg } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
const GRIS = ["#8F9499", "#A39E92", "#7F878F", "#9A9A9A", "#8A8F86", "#B0A894", "#767C84", "#989EA3", "#A4A59F", "#85807A"];
export const T_NINA: Tenue = { genre: "figurant", peau: "#EBC09A", haut: "#D1A02C", bas: "#4A4E58", chaussures: "#3A2E24", cheveux: "#5A3A22", manteau: "#D1A02C" };
export const T_BRISK: Tenue = { genre: "figurant", peau: "#D2A07C", haut: "#1C2B55", bas: "#16203F", chaussures: "#0E0E12", cheveux: "#2C2118" };
export const T_AGENT: Tenue = { genre: "figurant", peau: "#D0A684", haut: "#1F3A78", bas: "#162A52", chaussures: "#111114", cheveux: "#2A1D14", lunettes: "#0A0A0E" };
export const T_MERE: Tenue = { genre: "figurant", peau: "#E3B995", haut: "#8E949B", bas: "#4F555C", chaussures: "#2B2B2F", cheveux: "#4A3322", longs: "#4A3322", tablier: "#B9BDC0" };
export const T_PETITE: Tenue = { genre: "figurant", peau: "#EBC09A", haut: "#D1A02C", bas: "#4A4E58", chaussures: "#3A2E24", cheveux: "#5A3A22", manteau: "#D1A02C" };
export const tenueGris = (i: number): Tenue => ({
  genre: "figurant",
  peau: ["#D8B89C", "#C9A98C", "#BE9F85", "#D2B496"][i % 4],
  haut: GRIS[i % GRIS.length],
  bas: i % 2 ? "#5E646B" : "#6A645C",
  chaussures: "#2A2A2E",
  cheveux: ["#4A4540", "#6B665E", "#8B8782", "#3A3633", "#5C564F"][i % 5],
  ...(i % 3 === 0 ? { longs: ["#4A4540", "#6B665E", "#8B8782", "#3A3633", "#5C564F"][i % 5] } : {}),
});
export const E_NINA = 0.85;
export const E_BRISK = 1.1;
export const E_PETITE = 0.62;
export const E_AGENT = 1.0;

// ------------------------------------------------------------------ Repères
export const NORD = Math.PI;
export const SUD = 0;
export const EST = Math.PI / 2;
export const OUEST = -Math.PI / 2;
export const PLAQUES_X = [-10.5, -7, -3.5, 0, 3.5, 7, 10.5];
export const Z_QUEUE = -3.35; // habitants en file devant le comptoir (cantine)
export const Z_AGENT = -5.75; // agents derrière le comptoir
export const POS_AG1: V3 = ru([0.62, 0, Z_AGENT]);
export const POS_H1: V3 = ru([0, 0, Z_QUEUE]);
export const POS_HG: V3 = ru([DIST_X, 0, DIST_Z + 2.35]); // habitant devant le distributeur de gélules
export const NINA_RUE: V3 = ru([-48.5, 0, 13.5]);
export const NINA_BRECHE: V3 = ru([BRECHE_X, 0, 19.9]);
export const NINA_POMMIER: V3 = vg([2.8, 0, 4.9]);
export const NINA_BORD: V3 = to([3.0, 14, -7.8]);
export const PORTE_TOIT: V3 = to([8.4, 14, -0.6]);
export const BRISK_TOIT: V3 = to([4.0, 14, -4.6]);
export const RY_BRISK_TOIT = Math.atan2(3.0 - 4.0, -7.8 + 4.6);
export const MERE_A: V3 = cm([-3.0, 0, -0.2]);
export const MERE_M: V3 = cm([1.2, 0, -0.3]);
export const NINA_N: V3 = cm([1.2, 0, 1.5]);
export const BRISK_BUREAU: V3 = cm([6.8, 0, -3.4]);
export const MERE_K: V3 = cu([-0.95, 0, -1.25]);
export const PETITE_K: V3 = cu([0.8, 0, -1.25]);
export const COUR: Array<[number, number]> = [[-6, -20.5], [-3.6, -19.2], [-1.2, -20.8], [1.2, -19.4], [3.6, -20.6], [6, -19.0], [-4.8, -23], [4.8, -23.2]];

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  return {
    // scène 1 : l'agent soulève la cloche (assiette vide), la gélule tombe dans le bac, l'habitant la prend, la porte à la bouche, l'avale
    cloche0: 0.35,
    cloche1: 0.95,
    gelTombe0: 4.5,
    tend0: 4.55,
    tend1: 4.95,
    gelPrend: 5.05,
    bouche0: 5.3,
    bouche1: 5.62,
    avale: 6.0,
    // scène 2 : Nina longe le mur, franchit la brèche, entre au verger, tend la main, cueille la pomme
    ninaApparait: 7.0,
    ninaMarche: 8.0,
    verger0: mot(1, 7) - 0.12,
    leve: 11.6,
    cueille: 12.75,
    // scène 3 : Brisk la voit, poursuite (verger, rue, toit), Nina coincée, elle croque
    brisk0: 14.4,
    voit: mot(2, 3) - 0.02,
    fuit0: mot(2, 3) + 0.2,
    rue0: mot(2, 5) - 0.1,
    toit0: mot(2, 8) - 0.1,
    coince: mot(2, 12) + 0.05,
    leveMain: mot(2, 13) - 0.1,
    bouche: mot(2, 14) + 0.05,
    croque: mot(2, 14) + 0.17,
    // scène 4 : la bulle dorée sort de sa tête, le visage du père, elle fond sur la langue, « ??? »
    bulle0: mot(3, 3) + 0.05,
    bulle1: mot(3, 10) + 0.12,
    face0: mot(3, 10) + 0.28,
    face1: mot(3, 11) + 0.12,
    fond0: mot(3, 17) - 0.02,
    fond1: mot(3, 22) + 0.0,
    oublie: mot(3, 23) + 0.05,
    interro0: mot(3, 25) - 0.02,
    interro1: mot(4, 7) + 0.6,
    // scène 5 : le képi baissé, la raison, les habitants détournent les yeux
    kepi0: mot(4, 3) - 0.05,
    kepi1: mot(4, 5) + 0.2,
    detourne: mot(4, 13) - 0.1,
    // scène 6 : commissariat, la femme de ménage, le verre d'eau, la barrette
    rue1: mot(5, 0) - 0.1,
    entre: mot(5, 5) - 0.12,
    tourne0: mot(5, 9) - 0.62,
    tourne1: mot(5, 9) - 0.05,
    mereVa: mot(5, 9) + 0.32,
    verreDonne: mot(5, 15) - 0.05,
    barrette: mot(5, 19),
    // scène 7 : « Maman ? », « Merci, mademoiselle », souvenir sépia, bulle de la mère, retour
    appelle: mot(6, 0),
    merci: mot(6, 5),
    poli: mot(6, 8),
    souvenir0: mot(6, 11) - 0.7,
    painLeve: mot(6, 15) - 0.1,
    painRompt: mot(6, 16) + 0.05,
    donne: mot(6, 17) + 0.1,
    recoit: mot(6, 19) + 0.1,
    mange: mot(6, 20) - 0.05,
    bulleMere0: mot(6, 21) - 0.1,
    envol: mot(6, 22) + 0.0,
    souvenir1: mot(6, 23) - 0.2,
    pomme: mot(6, 26),
  };
}

// ------------------------------------------------------------------ Aides de construction
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Emotion | undefined, extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });
type Ex = Partial<Etape> & { mode?: Etape["mode"] };

class Parcours {
  e: Etape[] = [];
  private get dernier(): Etape {
    return this.e[this.e.length - 1];
  }
  /** La marche en cours n'a pas fini quand l'étape suivante arrive (voix plus rapide) : on la coupe à `t` (position interpolée). */
  private rogne(t: number) {
    const l = this.dernier;
    const prev = this.e[this.e.length - 2];
    if (!prev || prev.t >= t - 0.0004 || l.t <= prev.t) return;
    const f = (t - 0.0004 - prev.t) / (l.t - prev.t);
    this.e.pop();
    this.e.push({ ...l, t: t - 0.0004, p: [0, 1, 2].map((k) => prev.p[k] + (l.p[k] - prev.p[k]) * f) as unknown as V3 });
  }
  /** Se tient en `p` à partir de `t`. */
  at(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    const { mode = "debout", ...r } = extra;
    if (this.e.length && t <= this.dernier.t) this.rogne(t);
    if (this.e.length && t <= this.dernier.t) throw new Error(`étape non croissante : ${t} <= ${this.dernier.t}`);
    this.e.push(pt(t, p, mode, ry, emotion, r));
    return this;
  }
  /** Apparaît ailleurs (changement de lieu : la caméra coupe au même instant). */
  saute(t: number, p: V3, ry: number | undefined, emotion: Emotion, extra: Ex = {}) {
    if (this.e.length && t - 0.0004 <= this.dernier.t) this.rogne(t - 0.0004 + 0.0002);
    const l = this.dernier;
    if (l) {
      if (t - 0.0004 <= l.t) throw new Error(`saut non croissant : ${t} <= ${l.t}`);
      this.e.push({ ...l, t: t - 0.0004, mode: "debout", ry: l.ry ?? 0 });
    }
    return this.at(t, p, ry, emotion, extra);
  }
  /** Part de sa position à `t0` et marche (ou court) vers `p` à la vitesse `v` ; arrive à `t0 + durée`. */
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
const COURSE: Ex = { mode: "course" };

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];

  // ---------------- CANTINE (scène 1) : file d'habitants devant le comptoir, agents derrière, habitant au distributeur
  PLAQUES_X.forEach((x, i) => {
    const e = new Parcours().at(-1, ru([x, 0, Z_QUEUE]), NORD, i === 3 ? "attente" : i % 2 ? "triste" : "neutre");
    if (i === 3) e.at(ev.cloche1, ru([x, 0, Z_QUEUE]), NORD, "triste");
    out.push(dep(`h${i + 1}`, tenueGris(i), 0.3 + i * 0.41, [1, 0.98, 1.03, 0.95, 1.02, 0.97, 1.0][i], e.fin()));
  });
  out.push(dep("ag1", T_AGENT, 0.6, E_AGENT, new Parcours().at(-1, POS_AG1, SUD, "resolu").fin()));
  out.push(dep("ag2", T_AGENT, 1.1, E_AGENT, new Parcours().at(-1, ru([-3.5, 0, Z_AGENT]), SUD, "resolu").fin()));
  out.push(dep("ag3", T_AGENT, 1.7, 1.04, new Parcours().at(-1, ru([3.5, 0, Z_AGENT]), SUD, "resolu").fin()));
  out.push(dep("hG", tenueGris(7), 0.77, 1.0, new Parcours().at(-1, POS_HG, NORD, "neutre").at(ev.gelPrend + 0.2, POS_HG, NORD, "attente").at(ev.avale, POS_HG, NORD, "vide").fin()));
  // passants dans la rue
  out.push(dep("p1", tenueGris(3), 0.9, 1.0, new Parcours().at(-1, ru([-26, 0, 9.5]), EST, "neutre").va(0.0, ru([12, 0, 9.5]), 1.7, EST, "neutre").fin()));
  out.push(dep("p2", tenueGris(5), 1.4, 0.97, new Parcours().at(-1, ru([30, 0, 12.4]), OUEST, "triste").va(0.0, ru([-16, 0, 12.4]), 1.9, OUEST, "triste").fin()));

  // ---------------- NINA : rue, brèche, verger, poursuite, toit, commissariat
  const eN = new Parcours()
    .at(ev.ninaApparait, NINA_RUE, NORD, "curieux")
    .va(ev.ninaMarche, NINA_BRECHE, 3.6, SUD, "inquiet")
    .saute(ev.verger0, vg([0.4, 0, 10.2]), NORD, "curieux")
    .va(ev.verger0 + 0.05, NINA_POMMIER, 5.2, NORD, "surpris")
    .at(ev.leve, NINA_POMMIER, NORD, "surpris")
    .at(ev.cueille, NINA_POMMIER, NORD, "sourire", { objet: "pomme" })
    .at(ev.voit, NINA_POMMIER, SUD, "effraye", { objet: "pomme" })
    .va(ev.fuit0, vg([2.3, 0, 7.4]), 6.5, SUD, "effraye", { ...COURSE, objet: "pomme" })
    .saute(ev.rue0, ru([-9.5, 0, 9.6]), EST, "effraye", { ...COURSE, objet: "pomme" })
    .va(ev.rue0 + 0.01, ru([-4.6, 0, 9.6]), 6.5, EST, "effraye", { ...COURSE, objet: "pomme" })
    .saute(ev.toit0, PORTE_TOIT, undefined, "effraye", { objet: "pomme" })
    .va(ev.toit0 + 0.02, NINA_BORD, 6.3, SUD, "effraye", { ...COURSE, objet: "pomme" })
    .at(ev.coince, NINA_BORD, SUD, "effraye", { objet: "pomme" })
    .at(ev.croque, NINA_BORD, SUD, "sourire", { objet: "pomme" })
    .at(ev.croque + 1.0, NINA_BORD, SUD, "apaise", { objet: "pomme" })
    .at(ev.bulle0, NINA_BORD, SUD, "surpris", { objet: "pomme" })
    .at(ev.face0, NINA_BORD, SUD, "triste", { objet: "pomme" })
    .at(ev.fond0, NINA_BORD, SUD, "surpris", { objet: "pomme" })
    .at(ev.oublie, NINA_BORD, SUD, "vide", { objet: "pomme" })
    .at(ev.interro1, NINA_BORD, SUD, "triste", { objet: "pomme" })
    // retour en ville avec Brisk : rue, puis commissariat
    .saute(ev.rue1, ru([COMMIS_X - 3.6, 0, 14.2]), EST, "triste", { objet: "pomme" })
    .va(ev.rue1 + 0.02, ru([COMMIS_X + 0.1, 0, 17.0]), 3.0, undefined, "triste", { objet: "pomme" })
    .saute(ev.entre, cm([5.8, 0, 2.5]), OUEST, "triste", { objet: "pomme" })
    .va(ev.entre + 0.1, NINA_N, 3.0, NORD, "triste", { objet: "pomme" })
    .at(ev.verreDonne + 1.2, NINA_N, NORD, "surpris", { objet: "pomme" })
    .at(ev.appelle + 0.1, NINA_N, NORD, "inquiet", { objet: "pomme" })
    .at(ev.merci + 0.1, NINA_N, NORD, "larmes", { objet: "pomme" });
  out.push(dep("nina", T_NINA, 0.5, E_NINA, eN.fin()));

  // ---------------- BRISK
  const eB = new Parcours()
    .at(ev.brisk0, vg([0, 0, 12.3]), NORD, "resolu")
    .at(ev.fuit0, vg([0, 0, 12.3]), NORD, "colere")
    .saute(ev.rue0, ru([-14.0, 0, 9.7]), EST, "colere", COURSE)
    .va(ev.rue0 + 0.01, ru([-9.4, 0, 9.7]), 6.4, EST, "colere", COURSE)
    .saute(ev.toit0 + 0.6, PORTE_TOIT, OUEST, "colere")
    .va(ev.toit0 + 0.62, BRISK_TOIT, 2.6, RY_BRISK_TOIT, "resolu")
    .at(ev.croque + 1.4, BRISK_TOIT, RY_BRISK_TOIT, "inquiet")
    .at(ev.face0, BRISK_TOIT, RY_BRISK_TOIT, "surpris")
    .at(ev.fond1 + 0.5, BRISK_TOIT, RY_BRISK_TOIT, "triste")
    .saute(ev.rue1, ru([COMMIS_X - 5.2, 0, 14.2]), EST, "triste")
    .va(ev.rue1 + 0.02, ru([COMMIS_X - 1.4, 0, 16.6]), 3.0, undefined, "triste")
    .saute(ev.entre, cm([7.4, 0, 2.5]), OUEST, "triste")
    .va(ev.entre + 0.1, BRISK_BUREAU, 3.0, NORD, "resolu")
    .at(ev.appelle, BRISK_BUREAU, NORD, "triste");
  out.push(dep("brisk", T_BRISK, 0.2, E_BRISK, eB.fin()));

  // ---------------- AGENTS à la poursuite (rue puis toit)
  const eA1 = new Parcours()
    .at(-1, ru([-19.0, 0, 9.4]), EST, "colere")
    .saute(ev.rue0, ru([-18.5, 0, 9.4]), EST, "colere", COURSE)
    .va(ev.rue0 + 0.01, ru([-13.8, 0, 9.4]), 6.4, EST, "colere", COURSE)
    .saute(ev.toit0 + 1.0, PORTE_TOIT, OUEST, "colere")
    .va(ev.toit0 + 1.02, to([6.6, 14, -2.6]), 2.4, OUEST, "resolu")
    .at(ev.interro1, to([6.6, 14, -2.6]), RY_BRISK_TOIT + 0.4, "resolu");
  out.push(dep("ag1b", T_AGENT, 0.6, E_AGENT, eA1.fin()));
  const eA2 = new Parcours()
    .at(-1, ru([-22.0, 0, 9.9]), EST, "colere")
    .saute(ev.rue0, ru([-21.5, 0, 9.9]), EST, "colere", COURSE)
    .va(ev.rue0 + 0.01, ru([-16.8, 0, 9.9]), 6.4, EST, "colere", COURSE)
    .saute(ev.toit0 + 1.3, PORTE_TOIT, OUEST, "colere")
    .va(ev.toit0 + 1.32, to([8.0, 14, -4.2]), 2.4, OUEST, "resolu");
  out.push(dep("ag2b", T_AGENT, 1.1, E_AGENT, eA2.fin()));

  // ---------------- COUR de l'école : les habitants regardent le toit, puis détournent les yeux
  COUR.forEach(([x, z], i) => {
    out.push(dep(`c${i + 1}`, tenueGris(i + 2), 0.4 + i * 0.37, [1, 0.97, 1.03, 0.95, 1.0, 1.04, 0.92, 0.98][i], new Parcours().at(-1, to([x, 0, z]), SUD, "inquiet").at(ev.interro0, to([x, 0, z]), SUD, "triste").fin()));
  });

  // ---------------- COMMISSARIAT : la femme de ménage
  const eM = new Parcours()
    .at(35.0, MERE_A, NORD, "vide")
    .at(ev.tourne1, MERE_A, SUD, "vide")
    .va(ev.mereVa, MERE_M, 3.8, SUD, "vide", { objet: "verre" })
    .at(ev.verreDonne, MERE_M, SUD, "vide", { objet: "" });
  out.push(dep("mere", T_MERE, 0.8, 1.0, eM.fin(), { sansClin: true }));

  // ---------------- SOUVENIR : la cuisine de la famine, mère vivante et petite Nina
  out.push(
    dep("mereM", T_MERE, 0.8, 1.0, new Parcours()
      .at(ev.souvenir0, MERE_K, NORD, "sourire")
      .at(ev.mange + 0.55, MERE_K, NORD, "apaise")
      .at(ev.envol + 0.4, MERE_K, NORD, "vide")
      .fin(), { sansClin: true }),
  );
  out.push(
    dep("ninaP", T_PETITE, 0.9, E_PETITE, new Parcours()
      .at(ev.souvenir0, PETITE_K, NORD, "attente")
      .at(ev.recoit, PETITE_K, NORD, "sourire")
      .fin()),
  );
  return out;
}
export { COMPTOIR_Z, FACADE_Z };
