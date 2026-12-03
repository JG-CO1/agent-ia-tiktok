/**
 * « Bébés de l'horloge » — personnages (habitants) et événements calés sur les mots.
 * Repères [scène, mot] : voir histoires/recits/bebes-horloge.json (scène 1 = indice 0 ; `npx tsx scripts/mots.ts bebes-horloge`).
 * Apparences FIXES : Tom (12 ans, sweat vert rayé, cheveux bruns en bataille, échelle 0,9), Clara sa mère infirmière (blouse blanc-menthe, chignon,
 * dossier), Odette sa grand-mère (chignon gris, lunettes rondes dorées au verre fêlé, gilet lilas, canne), Tom enfant (échelle 0,62, pull jaune),
 * un médecin (blouse, moustache), sept habitants en robe de chambre et pantoufles, 47 bébés (dessinés par Decor, pas des habitants).
 * Repères : maternité = salle des berceaux (voir monde.ts), berceau 13 à x = X0 + 12·PAS = -20 (local) ; la porte de la cloison est en x -10…-5.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import { BERCEAU, BERCEUSE_POS, CUISINIERE_POS, MA, MS, TABLE_POS, xBerceau } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
export const T_TOM: Tenue = { genre: "figurant", peau: "#EDC29A", haut: "#4E9A6A", bas: "#3F4F7A", chaussures: "#EDE6D8", cheveux: "#4A2F1F" };
export const T_CLARA: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#F4F8F5", bas: "#8FD1B8", chaussures: "#F3F3EE", cheveux: "#5A3A2A", manteau: "#E4F3EB" };
export const T_ODETTE: Tenue = { genre: "dame", peau: "#E3BC9A", haut: "#B48FD8", bas: "#6B5A78", chaussures: "#4B3A45", cheveux: "#BEBEC6", bas2: "#B3A398", robe: "#8F78BC", lunettes: "#D6A733" };
export const T_TOMPETIT: Tenue = { genre: "figurant", peau: "#EDC29A", haut: "#E8B84A", bas: "#5B6FA8", chaussures: "#EDE6D8", cheveux: "#4A2F1F" };
export const T_MEDECIN: Tenue = { genre: "figurant", peau: "#D9AE8B", haut: "#F0F4F2", bas: "#4F7A8E", chaussures: "#2A2A30", cheveux: "#2B2118", manteau: "#F4F6F2", lunettes: "#2A2A30" };
export const T_GENS: Record<string, Tenue> = {
  g1: { genre: "figurant", peau: "#EDC29A", haut: "#F0E6E6", bas: "#6B5A78", chaussures: "#F6C8D8", cheveux: "#7A4E2D", longs: "#7A4E2D", manteau: "#C46A8A" },
  g2: { genre: "figurant", peau: "#C99A72", haut: "#E8E0D0", bas: "#4A5A66", chaussures: "#B9D4F0", cheveux: "#1F1A17", manteau: "#3E8F86" },
  g3: { genre: "figurant", peau: "#E6B98F", haut: "#F2EEDC", bas: "#8A6A5A", chaussures: "#F6E3A8", cheveux: "#B8863A", longs: "#B8863A", manteau: "#E8C77A", bandeau: "#F2A79A" },
  g4: { genre: "figurant", peau: "#DDB08A", haut: "#D8D8DC", bas: "#4A4F58", chaussures: "#9FB4E0", cheveux: "#2B2118", manteau: "#7A86C0" },
  g5: { genre: "figurant", peau: "#EDC29A", haut: "#F0E6D2", bas: "#7A5A6A", chaussures: "#F6E3EA", cheveux: "#5A3A2A", longs: "#5A3A2A", manteau: "#B8506A" },
  g6: { genre: "figurant", peau: "#D9AE8B", haut: "#E8E0D0", bas: "#4A5A66", chaussures: "#C9E6D8", cheveux: "#3A2A1E", manteau: "#5E9C86" },
  g7: { genre: "figurant", peau: "#EDC29A", haut: "#9FD0F0", bas: "#6A8FD0", chaussures: "#F0E0A8", cheveux: "#7A4E2D" },
};
export const E_TOM = 0.9;
export const E_CLARA = 1.0;
export const E_ODETTE = 0.94;
export const E_TOMPETIT = 0.62;
export const E_MEDECIN = 1.04;

// ------------------------------------------------------------------ Repères
export const NORD = Math.PI; // regarde vers -z
export const SUD = 0; // regarde vers +z
export const EST = Math.PI / 2; // regarde vers +x
export const OUEST = -Math.PI / 2;
export const X13 = xBerceau(13);
export const Y_COULOIR = 12.2;
export const POS_PORTE: V3 = MA(-7.5, 0, Y_COULOIR);
export const POS_ALLEE: V3 = MA(-7.5, 0, 3.4);
/** Position de Tom (monde) au pied du berceau 13 : il se penche par-dessus le panneau de pied. */
export const TOM_B13: V3 = MA(X13 + 0.4, 0, -1.55);
export const CLARA_B13: V3 = MA(X13 + 2.3, 0, -0.7);
export const MEDECIN_POS: V3 = MA(18, 0, 2.3);
export const GENS: Record<string, V3> = {
  g1: [-4.6, 0, 6.5],
  g2: [-1.8, 0, 8.2],
  g3: [1.2, 0, 6.0],
  g4: [3.9, 0, 8.8],
  g5: [-7.4, 0, 9.8],
  g6: [6.9, 0, 6.7],
  g7: [0.3, 0, 11.7],
};
export const ODETTE_CHAISE: V3 = MS(BERCEUSE_POS[0], 0, BERCEUSE_POS[2] - 0.15);
export const SOUPE_ODETTE: V3 = MS(2.9, 0, -4.9);
export const SOUPE_TOM: V3 = MS(TABLE_POS[0], 0, TABLE_POS[2] - 2.5);
export const BOL_SOUPE: V3 = MS(TABLE_POS[0], 2.35, TABLE_POS[2] - 1.15);
void CUISINIERE_POS;

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const zero = mot(6, 4) + 0.15;
  return {
    // scène 1 : les bébés ouvrent les yeux tous ensemble à « nés »
    yeux: mot(0, 19) + 0.02,
    // scène 2 : arrivée de Tom et Clara par le couloir
    arrive: mot(1, 0) - 2.4,
    // scène 3 : Odette s'efface dans son fauteuil (maison), puis la maison vide
    efface0: mot(2, 11) - 0.12,
    efface1: mot(2, 11) + 0.55,
    // scène 4 : l'horloge de la mairie recule
    horloge0: mot(3, 3),
    recule0: mot(3, 7) - 0.05,
    annee0: mot(3, 13),
    // scène 5 : le bébé 13 attrape le doigt, lunettes
    suit: mot(4, 0) - 0.6,
    grab: mot(4, 9) + 0.12,
    lunettes: mot(4, 14),
    // scène 6 : le bébé murmure, le twist, les anciens apparaissent puis rembobinent
    parle0: mot(5, 4) + 0.08,
    parle1: mot(5, 8) + 0.34,
    flash: mot(5, 5),
    anciens0: mot(5, 17) - 0.1,
    rembobine0: mot(5, 22) - 0.1,
    anciens1: mot(5, 26) + 0.2,
    // scène 7 : l'aube, l'arrêt sur zéro, le sourire, le dernier plan
    aube0: mot(6, 0) - 0.35,
    zero,
    sourit: mot(6, 7) - 0.05,
    tourne: mot(6, 22) + 0.35,
    marqueTom: mot(6, 23) + 0.45,
  };
}

// ------------------------------------------------------------------ L'horloge : année à rebours, angles des aiguilles
type Cle = [number, number];
function cles(ev: Record<string, number>): Cle[] {
  return [
    [0, 2026],
    [ev.recule0, 2026],
    [ev.recule0 + 1.1, 2021],
    [ev.annee0 + 0.5, 2016],
    [ev.annee0 + 1.4, 2010],
    [ev.annee0 + 2.7, 1996],
    [ev.annee0 + 3.9, 1976],
    [ev.annee0 + 6.1, 1925],
    [ev.annee0 + 9.1, 1815],
    [ev.annee0 + 11.7, 1690],
    [ev.annee0 + 14.1, 1445],
    [ev.annee0 + 15.8, 1110],
    [ev.annee0 + 17.1, 770],
    [ev.annee0 + 18.0, 470],
    [ev.annee0 + 18.8, 270],
    [ev.annee0 + 19.5, 90],
    [ev.zero - 0.2, 14],
    [ev.zero, 0],
    [ev.zero + 99, 0],
  ];
}
/** Année affichée par le compteur à l'instant T (2026 → 0, jamais en dessous). */
export function anneeDe(T: number, ev: Record<string, number>): number {
  const K = cles(ev);
  for (let i = 0; i < K.length - 1; i++) {
    if (T >= K[i][0] && T < K[i + 1][0]) {
      const k = (T - K[i][0]) / Math.max(1e-6, K[i + 1][0] - K[i][0]);
      return K[i][1] + (K[i + 1][1] - K[i][1]) * k;
    }
  }
  return T < K[0][0] ? K[0][1] : 0;
}
/** Vitesse (années / s) de l'horloge à l'instant T. */
export function vitesseHorloge(T: number, ev: Record<string, number>): number {
  return Math.abs(anneeDe(T + 0.05, ev) - anneeDe(T - 0.05, ev)) / 0.1;
}
/** Aiguilles : angles (degrés, sens horaire depuis 12 h) ; avant le recul elles marquent 3 h 33 ; arrêt sur 12 h pile à zéro. */
export function aiguilles(T: number, ev: Record<string, number>): { h: number; m: number; flou: number; vib: number; lueur: number } {
  const M = 2026 - anneeDe(T, ev);
  let m = 198 - 6.1391 * M;
  let h = 106.5 - 0.5856 * M;
  // avant le recul : léger tic avancé, puis soubresaut juste avant de repartir à l'envers
  if (T < ev.recule0) {
    const u = ev.recule0 - T;
    const tic = Math.floor(T * 1.0) * 0 + (u < 0.7 ? 4 * Math.sin(u * 22) * u : 0);
    m += tic;
  }
  const deg = vitesseHorloge(T, ev) * 6.14;
  const flou = Math.min(1, Math.max(0, (deg - 90) / 800));
  const apresZero = T >= ev.zero;
  const vib = apresZero ? Math.exp(-(T - ev.zero) * 3.5) * 0.9 : T > ev.zero - 1.2 ? 0.18 * ((T - (ev.zero - 1.2)) / 1.2) : T > ev.recule0 ? 0.04 : 0;
  const lueur = apresZero ? 0.1 : Math.min(1, Math.max(0, (T - ev.recule0) / 6) * 0.35 + flou * 0.65);
  if (apresZero) {
    m = 0;
    h = 0;
  }
  return { h, m, flou, vib, lueur };
}

// ------------------------------------------------------------------ Aides
const dep = (id: string, tenue: Tenue, graine: number, echelle: number, etapes: Etape[], extra: Partial<Habitant> = {}): Habitant => ({ id, tenue, graine, echelle, etapes, ...extra });
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Etape["emotion"], extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const V = 3.1;

  // ---------------- Tom et Clara : couloir (est), porte, allée, berceau 13
  const cA: V3 = MA(-24, 0, 11.0);
  const cB: V3 = MA(PORTE_X(), 0, 11.0);
  const t0 = ev.arrive;
  const tPorte = t0 + duree(cA, cB, V);
  const tAllee = tPorte + duree(cB, POS_ALLEE, V);
  const tTom13 = tAllee + duree(POS_ALLEE, TOM_B13, V);
  const apres = tTom13 + 0.6;
  const loinTom: V3 = MA(X13 + 7.5, 0, 2.2);
  const loinClara: V3 = MA(X13 + 8.7, 0, 1.2);
  out.push(
    dep("tom", T_TOM, 0.3, E_TOM, [
      pt(t0, cA, "debout", EST, "inquiet"),
      pt(t0 + 0.05, cA, "marche", undefined, "inquiet"),
      pt(tPorte, cB, "marche", undefined, "inquiet"),
      pt(tAllee, POS_ALLEE, "marche", undefined, "curieux"),
      pt(tTom13, TOM_B13, "debout", NORD, "inquiet"),
      pt(mot(2, 0) + 0.3, TOM_B13, "debout", NORD, "effraye"),
      pt(mot(2, 3) + 0.2, TOM_B13, "debout", NORD, "effraye"),
      // pendant la scène 4 (place) il s'éloigne du berceau, puis revient derrière sa mère
      pt(mot(2, 4) + 0.3, loinTom, "debout", OUEST, "inquiet"),
      pt(ev.suit, loinTom, "debout", OUEST, "inquiet"),
      pt(ev.suit + 0.05, loinTom, "marche", undefined, "inquiet"),
      pt(mot(4, 6) + 0.1, TOM_B13, "debout", NORD, "inquiet"),
      pt(ev.grab - 0.1, TOM_B13, "debout", NORD, "surpris"),
      pt(mot(4, 21) - 0.15, TOM_B13, "debout", NORD, "effraye"),
      pt(mot(5, 4), TOM_B13, "debout", NORD, "surpris"),
      pt(ev.rembobine0, TOM_B13, "debout", NORD, "effraye"),
      pt(ev.sourit, TOM_B13, "debout", NORD, "larmes"),
      pt(mot(6, 12) + 0.1, TOM_B13, "debout", NORD, "apaise"),
      pt(ev.tourne, TOM_B13, "debout", NORD, "inquiet"),
    ]),
  );
  void apres;
  out.push(
    dep("clara", T_CLARA, 0.7, E_CLARA, [
      pt(t0 - 0.2, MA(-23.2, 0, 14.0), "debout", EST, "inquiet"),
      pt(t0 - 0.15, MA(-23.2, 0, 14.0), "marche", undefined, "inquiet"),
      pt(tPorte - 0.3, MA(PORTE_X() + 0.2, 0, 14.0), "marche", undefined, "inquiet"),
      pt(tPorte + 0.3, MA(PORTE_X(), 0, Y_COULOIR - 1.4), "marche", undefined, "inquiet"),
      pt(tAllee - 0.2, MA(PORTE_X() - 0.5, 0, 3.2), "marche", undefined, "curieux"),
      pt(tTom13 - 0.3, CLARA_B13, "debout", NORD, "inquiet"),
      pt(mot(2, 3) + 0.2, CLARA_B13, "debout", NORD, "effraye"),
      pt(mot(2, 4) + 0.3, loinClara, "debout", OUEST, "inquiet"),
      pt(ev.suit - 0.3, loinClara, "debout", OUEST, "inquiet"),
      pt(ev.suit - 0.25, loinClara, "marche", undefined, "inquiet"),
      pt(mot(4, 6), CLARA_B13, "debout", NORD, "inquiet"),
      pt(ev.grab, CLARA_B13, "debout", NORD, "surpris"),
      pt(ev.rembobine0, CLARA_B13, "debout", NORD, "effraye"),
    ]),
  );
  // le médecin, au poste des infirmières : regarde les berceaux
  out.push(
    dep("medecin", T_MEDECIN, 0.5, E_MEDECIN, [
      pt(ev.arrive - 1.0, MEDECIN_POS, "debout", NORD, "inquiet"),
      pt(mot(1, 14), MEDECIN_POS, "debout", NORD, "effraye"),
      pt(mot(2, 3), MEDECIN_POS, "debout", NORD, "vide"),
    ]),
  );

  // ---------------- Séjour d'Odette : fauteuil à bascule (scène 3), puis souvenir de la soupe (scène 6)
  out.push(
    dep("odette", T_ODETTE, 0.6, E_ODETTE, [
      pt(mot(2, 0) - 1.2, ODETTE_CHAISE, "assis", SUD, "apaise", { h: 1.5 }),
      pt(ev.efface0, ODETTE_CHAISE, "assis", SUD, "apaise", { h: 1.5 }),
      pt(ev.efface0 + 0.2, ODETTE_CHAISE, "assis", SUD, "surpris", { h: 1.5 }),
    ]),
  );
  out.push(
    dep("odetteSoupe", T_ODETTE, 0.6, E_ODETTE, [
      pt(mot(4, 19) - 0.8, SOUPE_ODETTE, "debout", 0.1, "apaise"),
      pt(mot(5, 10), SOUPE_ODETTE, "debout", 0.1, "sourire"),
    ]),
  );
  out.push(
    dep("tomPetit", T_TOMPETIT, 0.2, E_TOMPETIT, [
      pt(mot(4, 19) - 0.8, SOUPE_TOM, "assis", SUD, "attente", { h: 1.25 }),
      pt(mot(5, 10) + 0.1, SOUPE_TOM, "assis", SUD, "sourire", { h: 1.25 }),
    ]),
  );

  // ---------------- Place : les habitants en robe de chambre regardent l'horloge
  const ids = ["g1", "g2", "g3", "g4", "g5", "g6", "g7"];
  ids.forEach((id, i) => {
    const p = GENS[id];
    const ry = Math.PI + (id === "g1" ? 0.15 : id === "g4" ? -0.2 : id === "g6" ? 0.2 : 0);
    out.push(
      dep(id, T_GENS[id], 0.8 + i * 0.37, id === "g7" ? 0.72 : id === "g1" || id === "g5" ? 0.97 : id === "g3" ? 0.93 : 1.03, [
        pt(mot(3, 0) - 1.4, p, "debout", ry, "inquiet"),
        pt(mot(3, 21), p, "debout", ry, "inquiet"),
        pt(mot(3, 22) + 0.1 * i, p, "debout", ry, i % 2 ? "effraye" : "surpris"),
        pt(ev.aube0, p, "debout", ry, "inquiet"),
        pt(ev.zero + 0.1, p, "debout", ry, "apaise"),
      ]),
    );
  });
  return out;
}
function PORTE_X() {
  return -7.5;
}
void BERCEAU;
