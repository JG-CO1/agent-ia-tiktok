/**
 * « Le monstre à la porte » — personnages (habitants) et événements calés sur les mots (histoires/recits/monstre-porte.json ;
 * scène 1 = indice 0 ; `npx tsx scripts/mots.ts monstre-porte`).
 * Apparences FIXES : Inès (13 ans, sweat orange, cheveux noirs courts, échelle 0,9), son père (barbe courte, chemise grise sous un
 * cardigan brun), la visiteuse (long manteau marron foncé, grand chapeau noir, cheveux gris, échelle 1,45 : « immense »).
 * Deux décors séparés : la rue (id « monstre » = la visiteuse dehors) et le salon (ids « femme », « ines », « pere »).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant } from "../../ville/foule";
import { BAS_MARCHES, CHAISE_PERE, ARMOIRE, PERRON, ZM, NOTRE_I, S } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
export const T_INES: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#E8741E", bas: "#2F3B52", chaussures: "#EDEDED", cheveux: "#16120F" };
export const T_PERE: Tenue = { genre: "figurant", peau: "#DDB08A", haut: "#5B4636", bas: "#2B2E36", chaussures: "#1A1A1F", cheveux: "#2B2118" };
export const T_FEMME: Tenue = { genre: "dame", peau: "#CDB8A2", haut: "#4A3426", bas: "#2E2018", chaussures: "#1A1612", cheveux: "#9A9A9A", manteau: "#4A3426", feutre: "#15130F" };
export const E_INES = 0.9;
export const E_PERE = 1.04;
export const E_FEMME = 1.45;
export const H_ASSIS_FEMME = 0.62; // hauteur du bassin de la visiteuse assise (repère local, avant échelle)

export const PI = Math.PI;
export const NORD = PI; // regarde vers −z
export const SUD = 0;
export const EST = PI / 2;
export const OUEST = -PI / 2;

// ------------------------------------------------------------------ Lieux et postes (repère monde)
export const PIED_ALLEE = -6.6; // où la visiteuse s'arrête au bord de la chaussée, face à la maison
export const PERE_AU_MUR: V3 = S(-7.35, 0, CHAISE_PERE[2]);
export const FEMME_ASSISE: V3 = S(CHAISE_PERE[0], 0, CHAISE_PERE[2]);
const dist = (a: V3, b: V3, v = 3) => Math.hypot(b[0] - a[0], b[2] - a[2]) / v;
void dist;

/** Position de l'armoire (x du centre) à l'instant T : au fond à droite, poussée devant la porte par le père, puis repoussée par Inès. */
export function xArmoire(T: number, ev: Record<string, number>): number {
  const u = (t0: number, t1: number) => Math.min(1, Math.max(0, (T - t0) / (t1 - t0)));
  const a = ARMOIRE.xLoin + (ARMOIRE.xBloque - ARMOIRE.xLoin) * u(ev.arm0, ev.arm1);
  return a + (ARMOIRE.xLoin - ARMOIRE.xBloque) * u(ev.desarm0, ev.desarm1);
}

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const coup1 = mot(2, 0) + 0.3;
  return {
    minuit: mot(0, 9), // « à minuit » : l'horloge atteint douze
    lum0: mot(1, 8) - 0.05, // « Les lumières » : la vague d'extinction part du fond de la rue
    lum1: mot(1, 8) + 1.5,
    cache: mot(1, 11), // « chacun se cache »
    arm0: mot(1, 14) + 0.15, // « Mon père » : il pousse l'armoire
    arm1: mot(1, 21) + 0.1,
    judas0: mot(1, 22) + 0.2, // « Moi, je regarde » : Inès va à la serrure
    coup1,
    coup2: coup1 + 0.72,
    coup3: coup1 + 1.4,
    arrivee: coup1 - 0.12, // la visiteuse atteint le perron
    main0: mot(2, 20), // « Juste une main » : la main se pose sur le bois
    ecoute1a: mot(2, 17) - 0.05, // « pas de crocs » : Inès se détourne du trou, yeux grands ouverts
    ecoute1b: mot(2, 20) + 0.1,
    ecoute2a: mot(3, 13), // « elle a murmuré » : elle entend, se retourne
    ecoute2b: mot(3, 17) + 0.5,
    coupB1: mot(3, 2) + 0.15, // « elle frappe »
    coupB2: mot(3, 2) + 0.65,
    attend0: mot(3, 4), // « attend dix minutes » : accéléré
    attend1: mot(3, 7),
    repart0: mot(3, 7) + 0.05, // « puis repart »
    revient0: mot(3, 12) - 0.2, // « elle a murmuré » : elle se retourne vers la maison, au bord de la chaussée
    revient1: mot(3, 14) + 0.5, // « murmuré » : elle est revenue sur le perron
    murmure: mot(3, 17), // « S'il vous plaît »
    desarm0: mot(4, 1) + 0.0, // « poussé l'armoire »
    desarm1: mot(4, 1) + 0.7,
    porte0: mot(4, 4) + 0.25, // « j'ai ouvert » : elle court à la poignée et tire
    porte1: mot(4, 4) + 1.1,
    entre0: mot(4, 6) + 0.0, // « Elle est entrée »
    regarde0: mot(4, 9), // « a regardé le salon »
    regarde1: mot(4, 13) + 0.5,
    visage0: mot(4, 6) + 0.5, // le visage sort de l'ombre du chapeau
    visage1: mot(4, 10) + 0.3,
    larmes: mot(4, 13), // « les larmes aux yeux »
    assoit0: mot(4, 17), // « s'est assise »
    parle0: mot(4, 29), // « Voilà quarante ans… »
    parle1: mot(4, 37) + 0.2,
    tw0: mot(5, 0), // « Elle ne nous voyait pas » : Inès agite la main
    ghostP0: mot(5, 6) + 0.05, // « traversait » : le père devient translucide
    ghostI0: mot(5, 8) + 0.05, // « père, » : Inès aussi
    traverse0: mot(5, 5) + 0.1, // le bras passe à travers l'épaule du père
    traverse1: mot(5, 9) - 0.05,
    caresse0: mot(5, 9), // « caressait le papier peint »
    avant0: mot(5, 9) - 0.15, // le salon d'avant se superpose
    avant1: mot(5, 13) + 0.2,
    monstre: mot(5, 13), // « Le monstre, ce n'était pas elle »
    fantomes: mot(5, 20), // « c'était nous, les fantômes »
    derriere0: mot(5, 20), // « c'était nous » : ils dérivent derrière elle
    toi: mot(5, 27), // « Et toi, tu es sûr… »
    nous: mot(0, 16), // « Cette année, c'est la nôtre » : le 7 orange de notre porte pulse
  };
}

// ------------------------------------------------------------------ Habitants
export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const st = (t: number, p: V3, mode: Etape["mode"], ry?: number, emotion?: Etape["emotion"], extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });

  // --- la visiteuse dehors : elle descend la rue, tourne vers la maison, monte les marches, frappe, attend, repart, revient
  const zN = ZM(NOTRE_I);
  const monstre: Habitant = {
    id: "monstre",
    tenue: T_FEMME,
    graine: 3,
    echelle: E_FEMME,
    sansClin: true,
    etapes: [
      st(0, [-0.4, 0, 12], "marche", NORD, "neutre"),
      st(7.4, [-0.7, 0, -5], "marche", undefined, "neutre"),
      st(13.4, [-6.5, 0, zN + 0.5], "marche", undefined, "neutre"),
      st(14.3, [BAS_MARCHES[0] - 0.8, 0, zN], "marche", undefined, "neutre"),
      st(14.6, [-10.1, 0.6, zN], "marche", undefined, "neutre"),
      st(ev.arrivee + 0.1, [PERRON[0], PERRON[1], PERRON[2]], "debout", OUEST, "neutre"),
      st(ev.repart0, [PERRON[0], PERRON[1], PERRON[2]], "debout", OUEST, "neutre"),
      st(ev.repart0 + 0.45, [-10.1, 0.6, zN], "marche", undefined, "neutre"),
      st(ev.repart0 + 0.75, [-9.4, 0, zN], "marche", undefined, "neutre"),
      st(ev.repart0 + 1.35, [PIED_ALLEE, 0, zN + 0.2], "debout", EST, "neutre"),
      st(ev.revient0, [PIED_ALLEE, 0, zN + 0.2], "debout", OUEST, "neutre"),
      st(ev.murmure + 0.9, [PIED_ALLEE, 0, zN + 0.2], "debout", OUEST, "neutre"), // « S'il vous plaît » murmuré au bord de la chaussée, puis elle remonte
      st(ev.murmure + 1.5, [-10.1, 0.6, zN + 0.9], "marche", undefined, "neutre"),
      st(ev.murmure + 2.0, [PERRON[0], PERRON[1], PERRON[2]], "debout", OUEST, "neutre"),
    ],
  };

  // --- la visiteuse dedans : sur le seuil, elle entre, regarde, s'assoit à la place du père
  const femme: Habitant = {
    id: "femme",
    tenue: T_FEMME,
    graine: 3,
    echelle: E_FEMME,
    sansClin: false,
    etapes: [
      st(0, S(-1.0, 0, 7.2), "debout", NORD, "neutre"),
      st(ev.entre0, S(-1.0, 0, 7.2), "debout", NORD, "neutre"),
      st(ev.entre0 + 0.8, S(-1.1, 0, 4.2), "marche", undefined, "triste"),
      st(ev.regarde0 + 0.6, S(-2.6, 0, 3.0), "debout", NORD + 0.3, "triste"),
      st(ev.larmes - 0.1, S(-2.6, 0, 3.0), "debout", NORD + 0.3, "larmes"),
      st(ev.assoit0 - 0.14, S(-2.6, 0, 3.0), "debout", NORD + 0.3, "larmes"),
      st(ev.assoit0 + 0.75, FEMME_ASSISE, "assis", NORD, "larmes", { h: H_ASSIS_FEMME }),
      st(ev.parle1, FEMME_ASSISE, "assis", NORD, "triste", { h: H_ASSIS_FEMME }),
      st(ev.avant0, FEMME_ASSISE, "assis", NORD, "apaise", { h: H_ASSIS_FEMME }),
    ],
  };

  // --- Inès : près de la table, à la serrure, pousse l'armoire, recule, s'approche de la visiteuse, se tient derrière elle
  const ines: Habitant = {
    id: "ines",
    tenue: T_INES,
    graine: 5,
    echelle: E_INES,
    etapes: [
      st(0, S(-3.0, 0, 3.4), "debout", EST, "inquiet"),
      st(ev.judas0 - 0.45, S(-3.0, 0, 3.4), "debout", EST, "inquiet"),
      st(ev.judas0 + 0.35, S(-2.55, 0, 4.7), "debout", SUD, "inquiet"),
      st(ev.desarm0 - 0.3, S(-2.55, 0, 4.7), "debout", SUD, "inquiet"),
      st(ev.desarm0, S(-2.4, 0, 4.55), "pousse", EST, "resolu"), // elle pousse l'armoire, de la gauche vers la droite
      st(ev.desarm1, S(0.5, 0, 4.55), "pousse", EST, "resolu"),
      st(ev.porte0, S(-2.25, 0, 4.4), "debout", SUD, "effraye"), // elle court à la poignée
      st(ev.porte1 + 0.1, S(-2.25, 0, 4.4), "debout", SUD, "effraye"),
      st(ev.entre0 + 0.9, S(-3.9, 0, 4.3), "debout", EST, "effraye"), // elle recule pour laisser passer la visiteuse
      st(ev.assoit0 + 0.3, S(-3.9, 0, 4.3), "debout", NORD, "triste"),
      st(ev.assoit0 + 1.5, S(-2.0, 0, 3.0), "debout", NORD, "curieux"), // elle contourne la table par l'est
      st(ev.assoit0 + 2.9, S(-2.0, 0, -1.9), "debout", OUEST, "curieux"),
      st(ev.assoit0 + 4.1, S(-4.7, 0, -1.9), "debout", SUD, "curieux"), // face à la visiteuse, de l'autre côté de la table
      st(ev.tw0 + 1.2, S(-4.7, 0, -1.9), "debout", SUD, "effraye"),
      st(ev.monstre, S(-4.7, 0, -1.9), "debout", SUD, "effraye"),
      st(ev.derriere0 - 0.1, S(-4.7, 0, -1.9), "debout", SUD, "larmes"),
      st(ev.derriere0 + 2.0, S(-4.2, 0, 4.0), "debout", NORD, "triste"), // fantôme : elle traverse la table et vient derrière la visiteuse
    ],
  };

  // --- le père : pousse l'armoire, se retire contre le mur ouest, se tient près de la chaise, puis derrière elle
  const pere: Habitant = {
    id: "pere",
    tenue: T_PERE,
    graine: 9,
    echelle: E_PERE,
    etapes: [
      st(0, S(ARMOIRE.xLoin + 2.15, 0, ARMOIRE.z), "debout", OUEST, "inquiet"),
      st(ev.arm0, S(ARMOIRE.xLoin + 2.15, 0, ARMOIRE.z), "debout", OUEST, "resolu"),
      st(ev.arm1, S(ARMOIRE.xBloque + 2.15, 0, ARMOIRE.z), "pousse", OUEST, "resolu"),
      st(ev.arm1 + 0.4, S(ARMOIRE.xBloque + 2.15, 0, ARMOIRE.z), "debout", OUEST, "effraye"),
      st(ev.arm1 + 3.2, [PERE_AU_MUR[0], 0, PERE_AU_MUR[2]], "debout", EST, "effraye"),
      st(ev.porte0, [PERE_AU_MUR[0], 0, PERE_AU_MUR[2]], "debout", EST, "effraye"),
      st(ev.visage0, [PERE_AU_MUR[0], 0, PERE_AU_MUR[2]], "debout", EST, "surpris"),
      st(ev.assoit0 + 0.3, [PERE_AU_MUR[0], 0, PERE_AU_MUR[2]], "debout", EST, "inquiet"),
      st(ev.tw0, [PERE_AU_MUR[0], 0, PERE_AU_MUR[2]], "debout", EST, "inquiet"),
      st(ev.ghostP0, [PERE_AU_MUR[0], 0, PERE_AU_MUR[2]], "debout", EST, "surpris"),
      st(ev.monstre, [PERE_AU_MUR[0], 0, PERE_AU_MUR[2]], "debout", EST, "triste"),
      st(ev.derriere0, [PERE_AU_MUR[0], 0, PERE_AU_MUR[2]], "debout", EST, "triste"),
      st(ev.derriere0 + 2.0, S(-7.5, 0, 3.8), "debout", NORD, "triste"),
    ],
  };
  return [monstre, femme, ines, pere];
}
