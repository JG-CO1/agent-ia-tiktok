/**
 * « Bruits phonk » — personnages (habitants) et événements calés sur les mots.
 * Repères [scène, mot] : voir histoires/recits/bruits-phonk.json (scène 1 = indice 0 ; `npx tsx scripts/mots.ts bruits-phonk`).
 * Apparences FIXES : Kaï (15 ans, hoodie noir capuche abaissée, écouteurs autour du cou, cheveux noirs, échelle 0,95), huit voisins en
 * couleurs néon, le patient (même visage que Kaï, pâle, blouse d'hôpital, bracelet), le médecin (blouse blanche, stéthoscope) et
 * l'infirmière (tenue claire, cheveux longs).
 * Rue : axe z, Kaï marche vers -z (lacet π) jusqu'à la porte blanche du fond (z = -32). Chambre : le lit à x = 0, tête vers -z.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import { CHAMBRE, PATIENT_P, PORTES_IMM, Z_FOND } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
export const T_KAI: Tenue = { genre: "figurant", peau: "#E2B18A", haut: "#121218", bas: "#262A36", chaussures: "#F2F2F8", cheveux: "#0A0A0E" };
export const T_PATIENT: Tenue = { genre: "figurant", peau: "#EBCDB4", haut: "#CFE3EE", bas: "#CFE3EE", chaussures: "#EDEDED", cheveux: "#0A0A0E" };
export const T_MEDECIN: Tenue = { genre: "figurant", peau: "#D9AE8B", haut: "#F2F7F8", bas: "#2E4350", chaussures: "#EDEDED", cheveux: "#6B5A4A", lunettes: "#1B2530" };
export const T_INFIRMIERE: Tenue = { genre: "figurant", peau: "#EDC29A", haut: "#DDF1EE", bas: "#DDF1EE", chaussures: "#EDEDED", cheveux: "#3A2A22", longs: "#3A2A22" };
export const T_VOISINS: Tenue[] = [
  { genre: "figurant", peau: "#D9A57E", haut: "#FF2BD6", bas: "#1A1230", chaussures: "#F5F5FF", cheveux: "#101018" },
  { genre: "figurant", peau: "#EDC29A", haut: "#19E6FF", bas: "#241A44", chaussures: "#F5F5FF", cheveux: "#7A4E2D", longs: "#7A4E2D" },
  { genre: "figurant", peau: "#C99A72", haut: "#FF2D3A", bas: "#14101F", chaussures: "#E8E8F4", cheveux: "#101018" },
  { genre: "figurant", peau: "#E6B98F", haut: "#9B5CFF", bas: "#1D1B36", chaussures: "#F5F5FF", cheveux: "#2B2118" },
  { genre: "figurant", peau: "#D9AE8B", haut: "#EDE6FF", bas: "#2A1450", chaussures: "#19E6FF", cheveux: "#1F1A17", casquette: "#FF2BD6" },
  { genre: "figurant", peau: "#B98A66", haut: "#FF2BD6", bas: "#0F0C1E", chaussures: "#F5F5FF", cheveux: "#0A0A0E" },
  { genre: "figurant", peau: "#EDC29A", haut: "#2BFFE0", bas: "#1A1636", chaussures: "#FF2D3A", cheveux: "#E8C070", longs: "#E8C070" },
  { genre: "figurant", peau: "#D9A57E", haut: "#FF2D3A", bas: "#241A44", chaussures: "#F5F5FF", cheveux: "#3A2A22" },
];
export const E_KAI = 0.95;
export const E_VOISINS = [1.0, 0.94, 1.04, 0.98, 1.0, 0.96, 0.92, 1.02];

// ------------------------------------------------------------------ Postes
export const PI = Math.PI;
const FACE_Z_NEG = PI; // regarde vers -z
export const OUEST = -PI / 2;
export const EST = PI / 2;
/** poste de danse de chaque voisin : [x, z, lacet] */
export const POSTES: Array<[number, number, number]> = [
  [-8.2, 10.5, EST],
  [-8.3, 3, EST],
  [-8.2, -17.5, EST],
  [8.3, 17, OUEST],
  [8.3, 5, OUEST],
  [8.4, -7, OUEST],
  [8.3, -16, OUEST],
  [-3.6, 22.5, EST * 0.55],
];
const PORTE_G = [-8, 8, 8, 12, 12, -5, -22, 8]; // z de la porte où chacun rentre
const PORTE_COTE = [-1, -1, -1, 1, 1, 1, 1, -1];
export const KAI_DEPART: V3 = [0.5, 0, -2.6];
export const KAI_CROISE: V3 = [0.5, 0, -6];
export const KAI_ECOUTE: V3 = [0, 0, -9.5];
export const KAI_PORTE: V3 = [0, 0, Z_FOND + 3.8];
export const CH_PORTE: V3 = [CHAMBRE[0] + 2.0, 0, 6.2];
export const ch = (x: number, z: number): V3 => [CHAMBRE[0] + x, 0, z];

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const tg = mot(0, 19);
  const toux = mot(1, 13);
  const ev: Record<string, number> = {
    hook: mot(0, 0) + 0.02, // la porte claque, première image
    teaser1: mot(0, 8), // « musique »
    teaser2: mot(0, 9), // « phonk »
    pas: mot(0, 11), // « pas » : le pas devient une basse
    claque: mot(0, 15), // « claque » : la porte devient un kick
    klaxon: mot(0, 17), // « klaxon » : il devient un cowbell
    tg, // « tout » : le groove tombe
    cowbell: mot(0, 25), // « cowbell » : accent
    voisins: mot(1, 5), // « les voisins »
    toux, // « toussais »
    kick: mot(1, 15), // « kick » : le kick massif
    bruit: mot(1, 20), // « faisais (de bruit) » : il fait du bruit
    plus: mot(1, 23), // « plus la musique »
    lente: mot(1, 27),
    fin1: mot(2, 0) - 0.05, // « Un matin » : la musique s'arrête
    bip0: mot(2, 13) - 3 * 0.6, // le cowbell qui revient : un bip tous les 0,6 s (calé sur « bip, bip, bip »)
    bipMot: mot(2, 13),
    personne: mot(2, 19),
    battement: mot(2, 22),
    part: mot(2, 1), // « matin, » : il part marcher
    arriveEcoute: mot(2, 1) + duree(KAI_CROISE, KAI_ECOUTE, 3),
    marche: mot(3, 0) - 0.05,
    suit: mot(3, 0),
    porteBlanche: mot(3, 7),
    vague0: mot(3, 8), // « À chaque pas » : la ville se met à baisser
    vague1: mot(3, 21), // « volume » : tout est éteint
    porteOuvre: mot(4, 0) - 0.25,
    ecran: mot(4, 7),
    ligne: mot(4, 11),
    lit: mot(4, 19),
    ressemble: mot(4, 23),
    yeux: mot(4, 24),
    voix: mot(5, 1),
    repart: mot(5, 7) - 0.05, // « cœur » : le moniteur s'emballe
    repartMot: mot(5, 8),
    explose: mot(5, 13), // « explosé » : la ville explose en musique
    dormais: mot(5, 17),
    mois: mot(5, 24),
    toi: mot(5, 26),
    reveiller: mot(5, 30),
    main: mot(5, 26) + 0.5, // la main bouge
  };
  // voisins : instants où chacun rentre chez lui (échelonnés pendant « il n'y avait personne »)
  for (let i = 0; i < 8; i++) ev[`sortie${i}`] = mot(2, 3) + i * 0.16 + (i % 3) * 0.06;
  ev.retour = mot(5, 13) - 0.03; // les voisins reviennent sur l'éclat de l'explosion
  return ev;
}

// ------------------------------------------------------------------ Aides
const dep = (id: string, tenue: Tenue, graine: number, echelle: number, etapes: Etape[], extra: Partial<Habitant> = {}): Habitant => ({ id, tenue, graine, echelle, etapes, ...extra });
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Etape["emotion"], extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const marche = (a: V3, b: V3, v = 3) => duree(a, b, v);

  // ---------------- KAÏ (rue) : arrive, croise le pas, la porte, la fête ; écoute ; suit le cowbell jusqu'à la porte blanche
  const tToux = ev.toux;
  const aEcoute = ev.pas + 0.0;
  void aEcoute;
  const tPart = mot(2, 1); // « matin, » : il part marcher
  const tArriveEcoute = ev.arriveEcoute;
  const tMarche = ev.suit - 0.05;
  const kai: Etape[] = [
    pt(-1, KAI_DEPART, "debout", FACE_Z_NEG, "neutre"),
    pt(ev.pas - 1.15, KAI_DEPART, "debout", FACE_Z_NEG, "neutre"),
    pt(ev.pas + 0.15, KAI_CROISE, "marche", undefined, "curieux"), // il avance : le pas tombe sur « pas »
    pt(ev.claque - 0.1, KAI_CROISE, "debout", FACE_Z_NEG + 0.5, "surpris"),
    pt(ev.tg, KAI_CROISE, "debout", FACE_Z_NEG + 0.5, "sourire"),
    pt(tToux - 0.4, KAI_CROISE, "debout", FACE_Z_NEG + 0.5, "sourire"),
    pt(ev.kick + 0.3, KAI_CROISE, "debout", FACE_Z_NEG + 0.5, "effraye"),
    pt(ev.bruit, KAI_CROISE, "debout", FACE_Z_NEG + 0.5, "resolu"),
    pt(ev.plus, KAI_CROISE, "debout", FACE_Z_NEG + 0.5, "inquiet"),
    pt(tPart - 0.1, KAI_CROISE, "debout", FACE_Z_NEG, "inquiet"),
    pt(tPart, KAI_CROISE, "marche", undefined, "curieux"),
    pt(tArriveEcoute, KAI_ECOUTE, "debout", FACE_Z_NEG, "attente"),
    pt(ev.personne, KAI_ECOUTE, "debout", FACE_Z_NEG, "inquiet"),
    pt(tMarche, KAI_ECOUTE, "marche", undefined, "attente"),
    pt(tMarche + marche(KAI_ECOUTE, KAI_PORTE, 3.3) + 0.0, KAI_PORTE, "debout", FACE_Z_NEG, "inquiet"),
    pt(ev.porteOuvre + 0.55, KAI_PORTE, "debout", FACE_Z_NEG, "surpris"),
    pt(ev.porteOuvre + 1.5, [0, 0, Z_FOND + 0.8], "marche", undefined, "surpris"),
    pt(ev.porteOuvre + 3.0, [0, 0, Z_FOND - 1.4], "marche", undefined, "surpris"),
  ];
  out.push(dep("kai", T_KAI, 0.6, E_KAI, kai));

  // ---------------- VOISINS : dansent sur les trottoirs, puis rentrent chez eux ; reviennent à l'explosion
  for (let i = 0; i < 8; i++) {
    const [x, z, ry] = POSTES[i];
    const p0: V3 = [x, 0, z];
    const te = ev[`sortie${i}`];
    const cote = PORTE_COTE[i];
    const porte: V3 = [cote * 10.4, 0, PORTE_G[i]];
    const mur: V3 = [cote * 12.6, 0, PORTE_G[i]];
    const t1 = te + marche(p0, porte, 3.1);
    out.push(
      dep(`n${i}`, T_VOISINS[i], 1.7 + i * 0.9, E_VOISINS[i], [
        pt(-1, p0, "debout", ry, "sourire"),
        pt(mot(2, 0) + 0.4, p0, "debout", ry, "neutre"),
        pt(te - 0.12, p0, "debout", ry, "neutre"),
        pt(te, p0, "marche", undefined, "neutre"),
        pt(t1, porte, "marche", undefined, "neutre"),
        pt(t1 + 0.9, mur, "debout", cote < 0 ? OUEST : EST, "neutre"),
        pt(ev.retour, mur, "debout", cote < 0 ? OUEST : EST, "neutre"),
        pt(ev.retour + 0.02, p0, "debout", ry, "sourire"),
      ]),
    );
  }

  // ---------------- CHAMBRE : Kaï entre, regarde le moniteur, puis le lit ; le patient, le médecin, l'infirmière
  const t0 = mot(4, 2);
  const devant: V3 = ch(1.9, -0.4);
  const chevet: V3 = ch(2.0, -4.9);
  const tEcran = t0 + marche(CH_PORTE, devant, 3.1);
  const tChevet = Math.max(ev.lit - 0.3, tEcran + 0.9);
  out.push(
    dep("kaiCh", T_KAI, 0.6, E_KAI, [
      pt(-1, CH_PORTE, "debout", FACE_Z_NEG, "curieux"),
      pt(t0 - 0.3, CH_PORTE, "debout", FACE_Z_NEG, "curieux"),
      pt(t0, CH_PORTE, "marche", undefined, "curieux"),
      pt(tEcran, devant, "debout", FACE_Z_NEG, "curieux"),
      pt(ev.ecran + 0.5, devant, "debout", FACE_Z_NEG, "inquiet"),
      pt(tChevet - marche(devant, chevet, 2.6), devant, "marche", undefined, "inquiet"),
      pt(tChevet, chevet, "debout", OUEST, "inquiet"),
      pt(ev.ressemble - 0.2, chevet, "debout", OUEST, "surpris"),
      pt(ev.yeux, chevet, "debout", OUEST, "effraye"),
      pt(ev.voix - 0.2, chevet, "debout", OUEST, "attente"),
      pt(ev.repartMot, chevet, "debout", OUEST, "surpris"),
      pt(ev.explose + 0.3, chevet, "debout", OUEST, "effraye"),
      pt(ev.dormais - 0.2, chevet, "debout", OUEST, "triste"),
      pt(ev.mois - 0.7, chevet, "debout", OUEST, "larmes"),
      pt(ev.toi - 0.35, chevet, "debout", OUEST, "apaise"),
      pt(ev.toi - 0.3, chevet, "debout", 0, "apaise"),
      pt(ev.reveiller, chevet, "debout", 0, "resolu"),
    ]),
  );
  out.push(
    dep("patient", T_PATIENT, 0.6, E_KAI, [
      { t: -1, p: [CHAMBRE[0] + PATIENT_P[0], 0, PATIENT_P[2]], mode: "allonge", ry: 0, emotion: "dort", h: PATIENT_P[1] },
    ]),
  );
  out.push(
    dep("medecin", T_MEDECIN, 1.2, 1.04, [
      pt(-1, ch(-2.55, -3.1), "debout", EST, "neutre"),
      pt(ev.voix - 0.1, ch(-2.55, -3.1), "debout", EST, "neutre"),
      pt(ev.voix + 0.2, ch(-2.55, -3.1), "debout", EST, "surpris"),
      pt(ev.explose, ch(-2.55, -3.1), "debout", EST, "sourire"),
    ]),
  );
  out.push(
    dep("infirmiere", T_INFIRMIERE, 2.4, 0.97, [
      pt(-1, ch(-2.6, -4.9), "debout", EST, "neutre"),
      pt(ev.voix, ch(-2.6, -4.9), "debout", EST, "neutre"),
      pt(ev.repartMot, ch(-2.6, -4.9), "debout", EST, "surpris"),
      pt(ev.explose, ch(-2.6, -4.9), "debout", EST, "apaise"),
    ]),
  );
  void PORTES_IMM;
  return out;
}
