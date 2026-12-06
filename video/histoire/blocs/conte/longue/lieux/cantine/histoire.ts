/**
 * Lieu « cantine » — personnages et événements calés sur les MOTS de la scène 5 (indice 4 ; `npx tsx scripts/mots.ts longue-dimanche`).
 *   cantine.nar      le narrateur (cast.ts) : entre par la grande porte, observe la famille, repart vers « sa » table
 *   cantine.pere/mere/enfant   la famille de trois personnes (tenues propres à la scène : ce n'est PAS la mère du narrateur)
 *   cantine.serveuse la serveuse : près du chariot à l'entrée ; prépare quatre assiettes pour le narrateur
 *   cantine.cuisinier  silhouette blanche derrière le passe-plat ; cantine.d1..d4 convives de deux tables « pleines » (la règle respectée)
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant, duree } from "../../../../ville/foule";
import { T_NAR, E_NAR } from "../../cast";
import { FAM_Z, NAR_Z, OFF, PAIRES, TABLE_H } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
export const S = 4; // indice de la scène

export const T_PERE: Tenue = { genre: "figurant", peau: "#E6B48C", haut: "#B5533C", bas: "#2E3A4E", chaussures: "#2A2420", cheveux: "#3A2A20" };
export const T_MAMAN: Tenue = { genre: "figurant", peau: "#EDBE98", haut: "#D9A441", bas: "#4A3A5A", chaussures: "#3A2A24", cheveux: "#3A2A22", robe: "#4A3A5A", bas2: "#EDBE98", longs: "#3A2A22" };
export const T_ENFANT: Tenue = { genre: "figurant", peau: "#F2C6A0", haut: "#E9C94A", bas: "#4A6A8A", chaussures: "#F0EBDD", cheveux: "#5A3A22" };
export const E_ENFANT = 0.75;
export const T_SERVEUSE: Tenue = { genre: "figurant", peau: "#E8B890", haut: "#EDE6D0", bas: "#2B3E5A", chaussures: "#2A2A2E", cheveux: "#7A4A2A", robe: "#2B3E5A", bas2: "#E8B890", longs: "#7A4A2A", tablier: "#C94A3A" };
export const T_CUISINIER: Tenue = { genre: "figurant", peau: "#F0C09A", haut: "#F4F2EA", bas: "#3A3A44", chaussures: "#E8E8E0", cheveux: "#3A2A1E", casquette: "#F4F2EA" };
export const T_D1: Tenue = { genre: "figurant", peau: "#F0C4A0", haut: "#6E8A44", bas: "#4A3A2E", chaussures: "#2A2A2E", cheveux: "#9A9A9A" };
export const T_D2: Tenue = { genre: "dame", peau: "#E0B898", haut: "#8A5AA0", bas: "#3C3446", chaussures: "#2B2420", cheveux: "#C8C8C8", bas2: "#B3A398", lunettes: "#33333C" };
export const T_D3: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#3F6E9A", bas: "#2E2E36", chaussures: "#3A2A24", cheveux: "#1E1612", casquette: "#C98A3E" };
export const T_D4: Tenue = { genre: "figurant", peau: "#F0C4A0", haut: "#C94A4A", bas: "#5B4636", chaussures: "#2A2A2E", cheveux: "#2A1D14", robe: "#C94A4A", bas2: "#F0C4A0", longs: "#2A1D14" };

/** Hauteur du bassin assis (repère de l'avatar : à diviser par l'échelle pour un enfant). */
export const H_ADULTE = 0.63;
export const H_ENFANT = H_ADULTE / E_ENFANT;

// ------------------------------------------------------------------ Repères
export const SIEGE_VIDE: V3 = [-9.7, 0, FAM_Z - OFF];
export const PERE_P: V3 = [-12.0, 0, FAM_Z - OFF];
export const MERE_P: V3 = [-7.4, 0, FAM_Z - OFF];
export const ENFANT_P: V3 = [-9.7, 0, FAM_Z + OFF];
export const NAR_1: V3 = [-2.4, 0, 15.8];
export const NAR_2: V3 = [2.6, 0, 19.6];
export const SERV_0: V3 = [15.6, 0, 27.0];
export const SERV_2: V3 = [3.7, 0, 24.5];
export const CUISINIER_P: V3 = [-2.0, 0, -29.5];
export const Y_ASSIETTE = TABLE_H + 0.06;

/** Assiettes de la famille : [x, z] sur la table (côté fond z - 0,55 ; côté entrée z + 0,55). */
export const ASSIETTES_FAM: Array<{ id: "pere" | "vide" | "mere" | "enfant"; p: V3 }> = [
  { id: "pere", p: [-12.0, Y_ASSIETTE, FAM_Z - 0.55] },
  { id: "mere", p: [-7.4, Y_ASSIETTE, FAM_Z - 0.55] },
  { id: "enfant", p: [-9.7, Y_ASSIETTE, FAM_Z + 0.55] },
  { id: "vide", p: [-9.7, Y_ASSIETTE, FAM_Z - 0.55] },
];
/** Les quatre assiettes préparées pour le narrateur (table de droite, rangée z = 22). */
export const ASSIETTES_NAR: V3[] = [5.6, 8.15, 10.7, 13.25].map((x) => [x, Y_ASSIETTE, NAR_Z - 0.55] as V3);

export function evenements(mot: Mot): Record<string, number> {
  return {
    cantine_s: mot(S, 0),
    cantine_fin: mot(S, 129) + 0.7,
    cantine_entre: mot(S, 23),
    cantine_nar: mot(S, 36),
    cantine_fam: mot(S, 28),
    cantine_p1: mot(S, 45),
    cantine_p2: mot(S, 46),
    cantine_p3: mot(S, 47) + 0.1,
    cantine_p4: mot(S, 49),
    cantine_retire: mot(S, 66),
    cantine_assis: mot(S, 73),
    cantine_reapparait: mot(S, 80),
    cantine_remplit: mot(S, 85),
    cantine_plein: mot(S, 89) + 0.3,
    cantine_silence: mot(S, 90),
    cantine_quittant: mot(S, 99),
    cantine_serveuse: mot(S, 84),
    cantine_quatre: mot(S, 97),
    cantine_prepare: mot(S, 107),
    cantine_parole: mot(S, 114),
    cantine_mere: mot(S, 120),
  };
}

const st = (p: V3, ry: number | undefined, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...e });

export function habitants(mot: Mot): Habitant[] {
  const t0 = mot(S, 0);
  const tFam = mot(S, 28);
  const nar: Habitant = {
    id: "cantine.nar",
    tenue: T_NAR,
    graine: 0.3,
    echelle: E_NAR,
    etapes: [
      st([0.4, 0, 33.2], PI, mot(S, 23)),
      st([0.4, 0, 31.2], undefined, mot(S, 23) + 0.8, { mode: "marche" }),
      st([-0.6, 0, 22], undefined, mot(S, 23) + 3.4, { mode: "marche" }),
      st(NAR_1, -2.28, mot(S, 36), { mode: "marche" }),
      st(NAR_1, -2.28, mot(S, 99)),
      st([0.5, 0, 17.6], undefined, mot(S, 99) + 2.4, { mode: "marche" }),
      st(NAR_2, 0.9, mot(S, 106), { mode: "marche" }),
      st(NAR_2, 0.9, mot(S, 129) + 3),
    ],
  };
  // famille : entre par la porte de gauche, s'assoit
  const entree = (id: string, tenue: Tenue, graine: number, echelle: number, retard: number, pts: V3[], siege: V3, ry: number, h: number): Habitant => {
    const etapes: Etape[] = [st([-20.7, 0, 13.3], -PI / 2, tFam + retard)];
    let t = tFam + retard + 0.4;
    let prev: V3 = [-20.7, 0, 13.3];
    for (const p of pts) {
      t += duree(prev, p, 3.8);
      etapes.push(st(p, undefined, t, { mode: "marche" }));
      prev = p;
    }
    t += duree(prev, siege, 2.8);
    etapes.push({ t, p: siege, mode: "assis", ry, h, emotion: "triste" });
    return { id, tenue, graine, echelle, etapes };
  };
  const pere = entree("cantine.pere", T_PERE, 0.2, 1, 0.5, [[-17, 0, 11.4], [-14.8, 0, 8.4]], PERE_P, 0, H_ADULTE);
  const mere = entree("cantine.mere", T_MAMAN, 0.5, 1, 0, [[-17.5, 0, 9.4], [-15.5, 0, 7.4], [-6.5, 0, 7.6]], MERE_P, 0, H_ADULTE);
  const enfant = entree("cantine.enfant", T_ENFANT, 0.7, E_ENFANT, 0.2, [[-15.0, 0, 12.9], [-11.3, 0, 11.4]], ENFANT_P, PI, H_ENFANT);
  const serveuse: Habitant = {
    id: "cantine.serveuse",
    tenue: T_SERVEUSE,
    graine: 0.4,
    etapes: [
      st(SERV_0, PI / 2, t0 - 1),
      st(SERV_0, PI / 2, mot(S, 84)),
      st([14.4, 0, 26.6], undefined, mot(S, 84) + 1.0, { mode: "marche" }),
      st([4.4, 0, 26.6], undefined, mot(S, 84) + 4.8, { mode: "marche" }),
      st(SERV_2, PI, mot(S, 84) + 6.2, { mode: "marche" }),
      st(SERV_2, -2.9, mot(S, 129) + 3, { emotion: "neutre" }),
    ],
  };
  const cuisinier: Habitant = { id: "cantine.cuisinier", tenue: T_CUISINIER, graine: 0.6, etapes: [st(CUISINIER_P, 0, t0 - 1)] };
  const dn = (id: string, tenue: Tenue, graine: number, [px, pz]: [number, number], cote: -1 | 1): Habitant => ({
    id,
    tenue,
    graine,
    etapes: [{ t: t0 - 1, p: [px, 0, pz + cote * OFF], mode: "assis", ry: cote < 0 ? 0 : PI, h: H_ADULTE, emotion: "neutre" }],
  });
  return [
    nar, pere, mere, enfant, serveuse, cuisinier,
    dn("cantine.d1", T_D1, 0.1, PAIRES[0], -1),
    dn("cantine.d2", T_D2, 0.9, PAIRES[0], 1),
    dn("cantine.d3", T_D3, 0.35, PAIRES[1], -1),
    dn("cantine.d4", T_D4, 0.75, PAIRES[1], 1),
  ];
}
