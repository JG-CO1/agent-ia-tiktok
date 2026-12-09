/**
 * Lieu « trophees » — personnages et événements calés sur les MOTS (`npx tsx scripts/mots.ts sportif-jordan`). Trois moments, sept décors (décalés en x, voir monde.ts) :
 *   scène 4 (indice 3), mots 0 à 23     la draft 1984 : trois pupitres numérotés 1 – 2 – 3, trois silhouettes (le « 3 » s'allume sur « troisième position »)
 *   scène 6 (indice 5), mots 122 à 134  la salle des trophées : douze objets (six coupes, six trophées de MVP) apparaissent par paires sur six socles
 *   scène 7 (indice 6), mots 72 à la fin  le palmarès (cartes chiffrées), le Hall of Fame 2009, l'héritage (quatre terrains de quartier du monde), la silhouette devant les six trophées,
 *                                        puis la question « quel est son moment le plus impressionnant ? » et trois années, fondu au noir
 * Personnages : trophees.dr1/dr2 (silhouettes, pupitres 1 et 2), trophees.mjd (Jordan en costume au pupitre 3), trophees.mjh (Jordan au Hall of Fame), trophees.sil (silhouette, salle des trophées),
 *               trophees.u1..u6 / p1..p6 / n1..n6 / t1..t6 (enfants et jeunes sur les terrains urbain, plage, neige, toit).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant } from "../../../../ville/foule";
import { T_MJ_COSTUME, E_MJ } from "../../cast";
import { OFFS, PUPITRES, PERSO_DRAFT_Z, Y_SCENE, RIM_V } from "./monde";
import { PI, ryVers, type CfgTir } from "./tir";

type Mot = (s: number, k: number) => number;
export const S_DRAFT = 3;
export const S_SALLE = 5;
export const S_FIN = 6;

export function evenements(mot: Mot): Record<string, number> {
  return {
    // --- draft 1984 (scène 4)
    trophees_draft: mot(S_DRAFT, 0),
    trophees_l3: mot(S_DRAFT, 6), // « Michael Jordan » : le pupitre 3 s'allume
    trophees_l1: mot(S_DRAFT, 15), // « Hakeem Olajuwon »
    trophees_l2: mot(S_DRAFT, 18), // « Sam Bowie »
    trophees_draft_fin: mot(S_DRAFT, 23) + 0.8,
    // --- salle des trophées (scène 6) : « six championnats NBA » (coupes), « six trophées de MVP des Finales »
    trophees_salle: mot(S_SALLE, 122),
    trophees_coupes: mot(S_SALLE, 125),
    trophees_mvp: mot(S_SALLE, 129),
    // --- palmarès (scène 7) : cartes chiffrées, chacune sur le nombre prononcé
    trophees_pal: mot(S_FIN, 72),
    trophees_c_titres: mot(S_FIN, 77),
    trophees_c_mvpf: mot(S_FIN, 80),
    trophees_c_mvps: mot(S_FIN, 86),
    trophees_c_marq: mot(S_FIN, 94),
    trophees_c_allstar: mot(S_FIN, 107),
    trophees_c_def: mot(S_FIN, 113),
    trophees_c_moy: mot(S_FIN, 123),
    trophees_pal_fin: mot(S_FIN, 139) - 0.15,
    // --- Hall of Fame 2009
    trophees_hof: mot(S_FIN, 139),
    trophees_rideau: mot(S_FIN, 142),
    // --- héritage : quatre terrains de quartier
    trophees_urbain: mot(S_FIN, 148),
    trophees_plage: mot(S_FIN, 156),
    trophees_neige: mot(S_FIN, 164),
    trophees_toit: mot(S_FIN, 175),
    // --- silhouette devant les six trophées, puis la question
    trophees_sil: mot(S_FIN, 186),
    trophees_sil2: mot(S_FIN, 199),
    trophees_q: mot(S_FIN, 208),
    trophees_a1982: mot(S_FIN, 225),
    trophees_a1995: mot(S_FIN, 229),
    trophees_a1998: mot(S_FIN, 235),
    trophees_fin: mot(S_FIN, 239) + 0.8,
  };
}

// ------------------------------------------------------------------ Tenues
const SIL: Tenue = { genre: "figurant", peau: "#2A2438", haut: "#161A33", bas: "#161A33", chaussures: "#0A0A12", cheveux: "#0A0A12" };
const PEAUX = ["#6B4430", "#8A5A3C", "#A06A45", "#C98F63", "#E6B48C", "#4E3326"];
const enfant = (peau: string, haut: string, bas: string, cheveux: string, casquette?: string): Tenue => ({ genre: "figurant", peau, haut, bas, chaussures: "#F2F2F2", cheveux, ...(casquette ? { casquette } : {}) });
const TENUES: Record<string, Tenue[]> = {
  u: [
    enfant(PEAUX[0], "#D6252B", "#2F3A5F", "#0C0A09"),
    enfant(PEAUX[3], "#F2C230", "#3E5C9A", "#2A1E16"),
    enfant(PEAUX[1], "#3FA66A", "#1F2430", "#0C0A09", "#1F2430"),
    enfant(PEAUX[4], "#8E5BD6", "#2F3A5F", "#8A5A28"),
    enfant(PEAUX[2], "#F07A2C", "#3A3F4E", "#17120F"),
    enfant(PEAUX[5], "#2A9BB8", "#F2F2F2", "#0C0A09"),
  ],
  p: [
    enfant(PEAUX[2], "#FF7B5C", "#2AA7C2", "#17120F"),
    enfant(PEAUX[4], "#FFD34A", "#E8452C", "#C8A25A"),
    enfant(PEAUX[1], "#31C7C0", "#F4F0E0", "#0C0A09"),
    enfant(PEAUX[3], "#F2F2F2", "#2A5FD6", "#3A2A20"),
    enfant(PEAUX[0], "#E8458C", "#F4F0E0", "#0C0A09"),
    enfant(PEAUX[2], "#8ED16A", "#2AA7C2", "#17120F"),
  ],
  n: [
    enfant(PEAUX[4], "#C8342E", "#1F2F5A", "#8A5A28", "#F2F2F2"),
    enfant(PEAUX[3], "#2A74D6", "#2B2F3A", "#2A1E16", "#C8342E"),
    enfant(PEAUX[1], "#F0A62A", "#1F2F5A", "#0C0A09", "#2A74D6"),
    enfant(PEAUX[2], "#3FA66A", "#2B2F3A", "#17120F", "#F2F2F2"),
    enfant(PEAUX[0], "#E8458C", "#1F2F5A", "#0C0A09", "#F0A62A"),
    enfant(PEAUX[4], "#8E5BD6", "#2B2F3A", "#C8A25A", "#3FA66A"),
  ],
  t: [
    enfant(PEAUX[0], "#5B3FA8", "#1B1F36", "#0C0A09", "#1B1F36"),
    enfant(PEAUX[2], "#E8458C", "#1B1F36", "#17120F"),
    enfant(PEAUX[3], "#2AA7C2", "#2B2F4A", "#2A1E16"),
    enfant(PEAUX[1], "#F0A62A", "#1B1F36", "#0C0A09", "#1B1F36"),
    enfant(PEAUX[5], "#D6252B", "#2B2F4A", "#0C0A09"),
    enfant(PEAUX[4], "#31C7C0", "#1B1F36", "#8A5A28"),
  ],
};

// ------------------------------------------------------------------ Terrains de quartier : enfants (trois tireurs, un dribbleur, deux supporters)
export type Vignette = "urbain" | "plage" | "neige" | "toit";
export const PREFIXE: Record<Vignette, string> = { urbain: "u", plage: "p", neige: "n", toit: "t" };
export const VIGNETTES: Vignette[] = ["urbain", "plage", "neige", "toit"];
export type Kid = { id: string; vig: Vignette; i: number; kind: "tir" | "dribble" | "fete"; spot: V3; e: number; graine: number; dribble: number };
const REL: Array<{ kind: Kid["kind"]; spot: V3; e: number }> = [
  { kind: "tir", spot: [-2.2, 0, -3.4], e: 0.78 },
  { kind: "tir", spot: [-0.6, 0, 3.6], e: 0.72 },
  { kind: "tir", spot: [-5.6, 0, 0.4], e: 0.86 },
  { kind: "dribble", spot: [-3.4, 0, 6.0], e: 0.8 },
  { kind: "fete", spot: [2.4, 0, -6.6], e: 0.74 },
  { kind: "fete", spot: [-7.4, 0, -4.4], e: 0.82 },
];
export const KIDS: Kid[] = VIGNETTES.flatMap((vig, v) =>
  REL.map((r, i) => ({
    id: `trophees.${PREFIXE[vig]}${i + 1}`,
    vig,
    i,
    kind: r.kind,
    // petit décalage propre à chaque terrain pour que les quatre plans ne se ressemblent pas
    spot: [OFFS[vig] + r.spot[0] + ((v * 1.3 + i * 0.7) % 1.6) - 0.8, 0, r.spot[2] + ((v * 0.9 + i * 1.1) % 1.4) - 0.7] as V3,
    e: r.e,
    graine: 0.13 * (v * 6 + i + 1),
    dribble: 1.56,
  })),
);
const hoopDe = (vig: Vignette): V3 => [OFFS[vig] + RIM_V[0], RIM_V[1], RIM_V[2]];
export const kidDe = (id: string): Kid | undefined => KIDS.find((k) => k.id === id);
/** Instant du début du plan du terrain (secondes globales). */
export const debutVignette = (ev: Record<string, number>, vig: Vignette) => ev[`trophees_${vig}`];
/** Configuration du cycle de tir d'un enfant : les trois lâchers tombent à 0,9 s, 1,8 s et 2,7 s après le début du plan de son terrain, puis tout se répète. */
export function cfgTir(ev: Record<string, number>, k: Kid): CfgTir {
  const lache = debutVignette(ev, k.vig) + 0.8 + 0.85 * k.i;
  const vol = 0.85 + 0.1 * k.i;
  return { spot: k.spot, ry: ryVers(k.spot, hoopDe(k.vig)), hoop: hoopDe(k.vig), e: k.e, t0: lache - (k.dribble + 0.3 + 0.62), dribble: k.dribble, vol, graine: k.graine };
}

const st = (p: V3, ry: number | undefined, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...e });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const tFin = ev.trophees_fin + 8;
  const out: Habitant[] = [];

  // ---------- draft : trois personnes derrière les pupitres (silhouettes ; le troisième est Jordan en costume sombre)
  const dr = (i: number): V3 => [PUPITRES[i][0], Y_SCENE, PERSO_DRAFT_Z];
  out.push({ id: "trophees.dr1", tenue: SIL, graine: 0.31, echelle: 1.1, etapes: [st(dr(0), 0, ev.trophees_draft - 1), st(dr(0), 0, ev.trophees_draft_fin + 4)] });
  out.push({ id: "trophees.dr2", tenue: { ...SIL, peau: "#322A40" }, graine: 0.47, echelle: 1.04, etapes: [st(dr(1), 0, ev.trophees_draft - 1), st(dr(1), 0, ev.trophees_draft_fin + 4)] });
  out.push({ id: "trophees.mjd", tenue: T_MJ_COSTUME, graine: 0.11, echelle: E_MJ, etapes: [st(dr(2), 0, ev.trophees_draft - 1), st(dr(2), 0, ev.trophees_draft_fin + 4)] });

  // ---------- Hall of Fame 2009 : Jordan en costume entre côté jardin, s'avance au centre de la scène et salue
  {
    const X = OFFS.hof;
    const y = 1.06;
    const t0 = ev.trophees_hof - 0.4;
    const e: Etape[] = [
      st([X - 15, y, -9], 0.6, t0),
      st([X - 15, y, -9], 0.6, ev.trophees_hof),
      st([X - 1.4, y, -4.6], undefined, ev.trophees_hof + 1.9, { mode: "marche" }),
      st([X - 1.4, y, -4.6], 0, ev.trophees_hof + 2.2),
      st([X - 1.4, y, -4.6], 0, tFin),
    ];
    out.push({ id: "trophees.mjh", tenue: T_MJ_COSTUME, graine: 0.19, echelle: E_MJ, etapes: e });
  }

  // ---------- silhouette devant les six trophées (de dos, face aux socles)
  out.push({ id: "trophees.sil", tenue: T_MJ_COSTUME, graine: 0.23, echelle: E_MJ, etapes: [st([OFFS.salle + 0, 0, -12.6], PI, ev.trophees_sil - 1), st([OFFS.salle + 0, 0, -12.6], PI, tFin)] });

  // ---------- terrains de quartier
  for (const k of KIDS) {
    const tenue = TENUES[PREFIXE[k.vig]][k.i];
    const ry = ryVers(k.spot, hoopDe(k.vig));
    out.push({ id: k.id, tenue, graine: k.graine, echelle: k.e, etapes: [st(k.spot, ry, debutVignette(ev, k.vig) - 3), st(k.spot, ry, tFin)] });
  }
  return out;
}
