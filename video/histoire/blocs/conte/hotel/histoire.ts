/**
 * « Chambre 31 » — personnages (habitants) et événements calés sur les mots (scène 1 = indice 0 ; `npx tsx scripts/mots.ts hotel-chambre31`).
 * Apparences FIXES : Gabriel, le narrateur (30 ans, réceptionniste de nuit : gilet bordeaux, nœud papillon, cheveux châtains), monsieur Paul (directeur,
 * environ 65 ans : cheveux blancs, costume gris, lunettes, légèrement voûté), quelques figurants (couple de clients, serveur). La mère n'apparaît JAMAIS :
 * seulement par des objets (tablier, chariot, berceau, lettre, ombre).
 * Lieux (dioramas éloignés de plus de 400 unités) : extérieur (0,0,0), hall (600,0,0), restaurant (0,0,600), couloir + chambre 31 (-600,0,0),
 * cabine (600,0,600), cave (-600,0,600).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { ca, co, cv, ha, re, crochetCle } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
export const E_GAB = 1.0;
export const E_PAUL = 0.97;
export const T_GAB: Tenue = { genre: "figurant", peau: "#EBC09A", haut: "#F2EBDC", bas: "#241E2A", chaussures: "#14100F", cheveux: "#5B3A22" };
export const T_PAUL: Tenue = { genre: "figurant", peau: "#E6B995", haut: "#6D727B", bas: "#4A4E57", chaussures: "#17120F", cheveux: "#ECE8E0", lunettes: "#26262C" };
const T_CLIENTE: Tenue = { genre: "figurant", peau: "#EBC09A", haut: "#7A2438", bas: "#7A2438", bas2: "#EBC09A", chaussures: "#1A1210", cheveux: "#2A1A12", longs: "#2A1A12", feutre: "#2B1D26" };
const T_CLIENT: Tenue = { genre: "figurant", peau: "#D8A87E", haut: "#2E3B4F", bas: "#262A33", chaussures: "#14100F", cheveux: "#7A7A7A", echarpe: "#B8872F" };
const T_SERVEUR: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#F4EFE4", bas: "#1A1A20", chaussures: "#101012", cheveux: "#1E1612" };

// ------------------------------------------------------------------ Repères de cap (lacet : 0 = vers +z)
export const SUD = 0;
export const NORD = Math.PI;
export const EST = Math.PI / 2;
export const OUEST = -Math.PI / 2;

// ------------------------------------------------------------------ Lieux de scène
// hall
export const G_COMPT: V3 = ha(-3.6, 0, -15.0);
export const P_RACK: V3 = ha(crochetCle(31)[0] - 600, 0, -20.45);
export const G_CACHE: V3 = ha(-15.3, 0, -1.6);
export const ASC_NICHE: V3 = ha(-34.5, 0, -4);
// restaurant
export const G_RESTO: V3 = re(3.0, 0, -10);
export const P_RESTO: V3 = re(-1.4, 0, -10);
export const G_PORTE: V3 = re(24.6, 0, 5.6);
// cabine
export const P_CAB: V3 = ca(3.1, 0, 1.64);
export const G_CAB: V3 = ca(-1.3, 0, 0.7);
// cave
export const P_CAVE: V3 = cv(-5.7, 0, -21.0);
export const G_CAVE: V3 = cv(-2.5, 0, -21.0);
// couloir et chambre 31
export const G_COR: V3 = co(-0.9, 0, -27.2);
export const P_COR: V3 = co(2.0, 0, -27.2);
export const G_LOCK: V3 = co(-0.5, 0, -28.7);
export const G_LIT: V3 = co(-6.7, 0, -43.0);
export const HAUT_ASSISE = 1.58;

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  return {
    s2: mot(1, 0), s3: mot(2, 0), s4: mot(3, 0), s5: mot(4, 0), s6: mot(5, 0), s7: mot(6, 0), s8: mot(7, 0), s9: mot(8, 0),
    // scène 2 : le registre, la clé
    ligne: mot(1, 8),
    ligneNom: mot(1, 14),
    cleBrille: mot(1, 24),
    // scène 3 : la chaise haute, le calendrier, minuit
    chaise: mot(2, 3),
    calendrier: mot(2, 17),
    paul: mot(2, 25),
    renvoie: mot(2, 29),
    minuit: mot(2, 34),
    // scène 4 : désobéir, trois heures, la clé décrochée, il pleurait
    desobei: mot(3, 3),
    reste: mot(3, 6),
    trois: mot(3, 8),
    paulEntre: mot(3, 11),
    decroche: mot(3, 15),
    cleOff: mot(3, 15) + 0.12,
    pleure: mot(3, 23),
    // scène 5 : ascenseur
    ascFerme: mot(4, 2) - 0.15,
    fredonne: mot(4, 4),
    connaissais: mot(4, 9),
    bouton: mot(4, 14),
    etage: mot(4, 19),
    cave: mot(4, 25),
    // scène 6 : la fiche
    arrCave: mot(5, 4) - 0.052,
    fiche: mot(5, 7),
    vie: mot(5, 35),
    // scène 7 : souvenir (tempête)
    nom: mot(6, 2),
    monde: mot(6, 12),
    tempete: mot(6, 19),
    partie: mot(6, 24),
    paye: mot(6, 29),
    jamais: mot(6, 37),
    // scène 8 : la clé, la porte, le berceau, le tablier, la lettre
    donne: mot(7, 3),
    cle: mot(7, 5),
    porte: mot(7, 6),
    berceau: mot(7, 12),
    tablier: mot(7, 14),
    lettre: mot(7, 21),
    l1: mot(7, 24),
    l2: mot(7, 27),
    l3: mot(7, 33),
    // scène 9 : l'aube
    aube: mot(8, 0),
    fin: mot(8, 21),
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
    if (t0 < l.t) t0 = l.t;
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
const LOIN: V3 = [2500, 0, 2500];

/** Marche à travers une suite de points (t0 = départ ; renvoie l'instant d'arrivée). */
function chaine(p: Parcours, t0: number, v: number, pts: Array<[V3, number | undefined]>, emotion: Emotion): number {
  let t = t0;
  let prev = p.e[p.e.length - 1].p;
  for (const [q, ry] of pts) {
    p.va(t, q, v, ry, emotion);
    t += duree(prev, q, v);
    prev = q;
  }
  return t;
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const fin = 90;

  // ---------------- GABRIEL
  const eG = new Parcours()
    // scène 1 : au couloir, devant la porte 31 (vu de dos)
    .at(-1, co(1.1, 0, -20.2), NORD, "inquiet")
    .va(mot(0, 14) - 0.3, co(1.0, 0, -23.6), 1.4, NORD, "inquiet")
    .at(ev.s2 - 0.12, co(1.0, 0, -23.6), NORD, "inquiet")
    // scène 2 : derrière le comptoir
    .saute(ev.s2 - 0.052, G_COMPT, SUD, "neutre")
    .at(ev.s3 - 0.2, G_COMPT, SUD, "neutre")
    // scène 3 : au restaurant, face à monsieur Paul
    .saute(ev.s3 - 0.052, re(-1.0, 0, -1.0), NORD, "neutre")
    .va(ev.s3 - 0.04, G_RESTO, 2.2, OUEST, "neutre")
    .at(ev.paul + 0.2, G_RESTO, OUEST, "neutre")
    .at(ev.renvoie + 0.3, G_RESTO, OUEST, "triste")
    .saute(ev.minuit + 0.25, re(23.4, 0, 4.2), EST, "triste")
    .va(ev.minuit + 0.25, G_PORTE, 2.2, EST, "triste")
    .at(ev.s4 + 1.1, G_PORTE, SUD, "inquiet")
    // scène 4 : il est resté, caché derrière une colonne du hall
    .saute(ev.reste - 0.052, G_CACHE, NORD, "inquiet", { mode: "cache" })
    .at(ev.pleure + 0.55, G_CACHE, NORD, "inquiet", { mode: "cache" })
    // scène 5 : avec Paul dans l'ascenseur, puis dans la cabine
    .saute(ev.s5 - 0.052, ha(-33.4, 0, -2.9), EST, "inquiet")
    .at(ev.ascFerme + 0.05, ha(-33.4, 0, -2.9), EST, "inquiet")
    .saute(ev.fredonne - 0.052, G_CAB, SUD, "curieux")
    .at(ev.connaissais - 0.6, G_CAB, SUD, "curieux")
    .at(ev.connaissais + 0.3, G_CAB, SUD, "surpris")
    .at(ev.cave - 0.12, G_CAB, SUD, "inquiet")
    // scène 6 : la cave
    .saute(ev.s6 - 0.052, cv(22.2, 0, -4.4), OUEST, "inquiet")
    .va(ev.s6 - 0.04, cv(13.0, 0, -6.0), 3.0, OUEST, "inquiet")
    .saute(ev.arrCave, G_CAVE, OUEST, "inquiet")
    .at(ev.fiche + 0.8, G_CAVE, OUEST, "curieux")
    .at(mot(5, 24), G_CAVE, OUEST, "surpris")
    .at(mot(5, 30), G_CAVE, OUEST, "effraye")
    // scène 7 : « C'était mon nom. » — larmes
    .at(ev.s7 + 0.05, G_CAVE, OUEST, "surpris")
    .at(ev.nom - 0.05, G_CAVE, OUEST, "surpris")
    .at(ev.nom + 0.6, G_CAVE, OUEST, "larmes")
    .at(ev.s8 - 0.12, G_CAVE, OUEST, "larmes")
    // scène 8 : couloir, la clé, la porte, la chambre
    .saute(ev.s8 - 0.052, G_COR, EST, "larmes")
    .at(ev.donne + 0.1, G_COR, EST, "apaise", { objet: "cle" })
    .va(ev.donne + 0.3, G_LOCK, 2.6, NORD, "resolu", { objet: "cle" })
    .at(ev.porte + 0.5, G_LOCK, NORD, "resolu", { objet: "" })
    .va(ev.porte + 0.5, co(-1.2, 0, -35.0), 3.3, NORD, "apaise")
    .va(ev.porte + 0.5, co(-5.4, 0, -41.2), 3.3, OUEST, "apaise")
    .va(ev.l1 - 1.0, G_LIT, 2.0, SUD, "curieux", { mode: "assis", h: HAUT_ASSISE })
    .at(ev.l2, G_LIT, SUD, "larmes", { mode: "assis", h: HAUT_ASSISE })
    .at(ev.l3, G_LIT, SUD, "larmes", { mode: "assis", h: HAUT_ASSISE })
    .at(ev.l3 + 0.9, G_LIT, SUD, "sourire", { mode: "assis", h: HAUT_ASSISE })
    .at(fin, G_LIT, SUD, "sourire", { mode: "assis", h: HAUT_ASSISE });
  out.push(dep("gabriel", T_GAB, 0.5, E_GAB, eG.fin()));

  // ---------------- MONSIEUR PAUL
  const eP = new Parcours()
    // scène 1 : au hall, près du panneau de clés (il le regarde, puis s'en détourne)
    .at(-1, ha(10.4, 0, -18.4), OUEST, "neutre")
    .va(0.4, P_RACK, 1.4, NORD, "neutre")
    .at(ev.s2 - 0.2, P_RACK, NORD, "neutre")
    .saute(ev.s2 - 0.052, LOIN, SUD, "neutre")
    // scène 3 : restaurant
    .saute(ev.paul - 1.7, re(-6.4, 0, -3.0), EST, "neutre")
    .va(ev.paul - 1.6, P_RESTO, 2.6, EST, "neutre")
    .at(ev.paul + 0.3, P_RESTO, EST, "neutre")
    .at(ev.minuit + 0.5, P_RESTO, EST, "neutre")
    .saute(ev.s4 - 0.3, LOIN, SUD, "neutre")
    // scène 4 : 3 h du matin, hall : il vient au panneau, décroche la clé, pleure
    .saute(ev.trois - 0.05, ha(P_RACK[0] - 600 + 6.0, 0, -20.45), OUEST, "neutre")
    .va(ev.trois, P_RACK, 3.3, NORD, "triste")
    .at(ev.cleOff + 0.1, P_RACK, NORD, "triste", { objet: "cle" })
    .at(ev.cleOff + 1.0, P_RACK, SUD, "triste", { objet: "cle" })
    .at(ev.pleure, P_RACK, SUD, "larmes", { objet: "cle" })
    // scène 5 : ascenseur (hall), puis cabine
    .saute(ev.s5 - 0.052, ha(-34.6, 0, -5.0), EST, "triste", { objet: "cle" })
    .at(ev.ascFerme + 0.05, ha(-34.6, 0, -5.0), EST, "triste", { objet: "cle" })
    .saute(ev.fredonne - 0.052, P_CAB, EST, "triste", { objet: "cle" })
    .at(ev.bouton - 0.2, P_CAB, EST, "triste", { objet: "cle" })
    .at(ev.cave - 0.12, P_CAB, EST, "apaise", { objet: "cle" })
    // scène 6 : cave
    .saute(ev.s6 - 0.052, cv(23.2, 0, -2.6), OUEST, "apaise", { objet: "" })
    .va(ev.s6 - 0.04, cv(14.0, 0, -5.0), 3.0, OUEST, "apaise")
    .saute(ev.arrCave, P_CAVE, EST, "apaise")
    .at(mot(5, 6), P_CAVE, EST, "apaise")
    .at(ev.s8 - 0.12, P_CAVE, EST, "apaise")
    // scène 8 : couloir
    .saute(ev.s8 - 0.052, P_COR, OUEST, "apaise", { objet: "cle" })
    .at(ev.donne + 0.05, P_COR, OUEST, "apaise", { objet: "" })
    .va(ev.donne + 0.4, co(2.0, 0, -29.4), 2.4, NORD, "sourire")
    .at(ev.aube + 1.2, co(2.0, 0, -29.4), NORD, "sourire")
    .va(ev.aube + 1.4, co(2.0, 0, -12.0), 2.4, SUD, "sourire")
    .at(fin, co(2.0, 0, -12.0), SUD, "sourire");
  out.push(dep("paul", T_PAUL, 0.8, E_PAUL, eP.fin()));

  // ---------------- FIGURANTS : couple de clients (hall, scènes 1-2), serveur (restaurant, scène 3)
  const montee = (i: number): Array<[V3, number | undefined]> => [[ha(9.0 + i * 1.6, 0, 11.0), undefined], [ha(24.4 + i * 1.4, 0, 16.0), undefined], [ha(26.4 + i * 1.1, 0.5, 19.2), NORD], [ha(26.4 + i * 1.1, 7.5, 4.2), NORD]];
  const cE = new Parcours().at(-1, ha(2.2, 0, 19.6), NORD, "sourire");
  chaine(cE, 3.0, 2.7, montee(0), "sourire");
  cE.saute(ev.s3 - 0.5, LOIN, SUD, "neutre");
  out.push(dep("clientE", T_CLIENTE, 0.3, 0.98, cE.fin()));
  const cM = new Parcours().at(-1, ha(3.8, 0, 19.6), NORD, "neutre");
  chaine(cM, 3.2, 2.7, montee(1), "neutre");
  cM.saute(ev.s3 - 0.5, LOIN, SUD, "neutre");
  out.push(dep("client", T_CLIENT, 0.9, 1.03, cM.fin()));
  const sv = new Parcours().at(-1, LOIN, SUD, "neutre").saute(ev.s3 - 0.3, re(14.5, 0, 2.0), OUEST, "neutre");
  const route: V3[] = [re(5.0, 0, 3.4), re(-5.2, 0, 3.4), re(-5.2, 0, -5.4), re(5.6, 0, -6.2), re(14.5, 0, -6.2), re(14.5, 0, 2.0)];
  let tt = ev.s3;
  let prev: V3 = re(14.5, 0, 2.0);
  for (let r = 0; r < 3; r++) for (const p of route) {
    if (tt + duree(prev, p, 2.3) > ev.s4 - 0.6) break;
    sv.va(tt, p, 2.3, undefined, "neutre");
    tt += duree(prev, p, 2.3) + 0.25;
    prev = p;
  }
  sv.saute(ev.s4 - 0.2, LOIN, SUD, "neutre");
  out.push(dep("serveur", T_SERVEUR, 0.6, 1.0, sv.fin()));
  return out;
}
export const finHistoire = 90;
