/** Lieu « nuit » (chapitres 4 et 5) : la table unique des plans [plan, scène, mot] (indices : `npx tsx scripts/mots.ts longue-cimetiere`), le décor de chacun, les instants clés, et la partition des deux cloches. PUR. */
import { berceuse, frappes, reponse } from "../../commun";
import { bornes as passage, f, horloge, t, type Donnees } from "../../temps";

export const COUPE = [
  // ---- chapitre 4 : la deuxième cloche. Minuit, la berceuse, la réponse
  ["MIN-1", 4, 0], ["MIN-2", 4, 3], ["MIN-3", 4, 11], ["MIN-4", 4, 20], ["NOT-1", 4, 24], ["NOT-2", 4, 30], ["BER", 4, 35], ["LA", 4, 38], ["REP", 4, 40],
  ["FON-1", 4, 45], ["FON-2", 4, 51], ["FON-3", 4, 56], ["FON-4", 4, 63],
  // ---- la marche : un même mouvement derrière lui, raccordé dans la brume
  ["MAR-1", 4, 67], ["MAR-2", 4, 75], ["MAR-3", 4, 80], ["MAR-4", 4, 88], ["MAR-5", 4, 92],
  // ---- la tombe minuscule, les objets un par un, la date
  ["TOM-1", 4, 103], ["TOM-2", 4, 109], ["TOM-3", 4, 114], ["OBJ-1", 4, 117], ["OBJ-2", 4, 120], ["OBJ-3", 4, 130], ["OBJ-4", 4, 134], ["OBJ-5", 4, 144], ["OBJ-6", 4, 152], ["OBJ-7", 4, 156],
  ["MOU-1", 4, 159], ["MOU-2", 4, 166], ["MOU-3", 4, 172], ["MOU-4", 4, 175], ["MOU-5", 4, 179],
  // ---- chapitre 5 : le douze mars. Armand, le frère
  ["PAS-1", 5, 0], ["PAS-2", 5, 6], ["PAS-3", 5, 12], ["PAS-4", 5, 17], ["PAS-5", 5, 25], ["ARM-1", 5, 31], ["ARM-2", 5, 39], ["FRE-1", 5, 43], ["FRE-2", 5, 48], ["FRE-3", 5, 55], ["FRE-4", 5, 61],
  ["MOI-1", 5, 65], ["MOI-2", 5, 69], ["DEM", 5, 80], ["ESS", 5, 89],
  // ---- la cuisine, ce qu'elle disait sans le dire, les dimanches
  ["CUI-1", 5, 92], ["CUI-2", 5, 97], ["CUI-3", 5, 104], ["SOU-1", 5, 107], ["SOU-2", 5, 111], ["SOU-3", 5, 113], ["SOU-4", 5, 118], ["SOU-5", 5, 126], ["DIM-1", 5, 132], ["DIM-2", 5, 138], ["DIM-3", 5, 143], ["DIM-4", 5, 147],
  ["LUI-1", 5, 150], ["LUI-2", 5, 156],
  // ---- le moment vrai : entre les deux cloches
  ["CLO-1", 5, 163], ["CLO-2", 5, 172], ["CLO-3", 5, 176], ["CLO-4", 5, 178], ["ENT-1", 5, 186], ["ENT-2", 5, 194], ["ENT-3", 5, 198], ["FRERE", 5, 212], ["TUE-1", 5, 215], ["TUE-2", 5, 222],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof COUPE)[number][0];
export const H = horloge(COUPE);
export const deb = (d: Donnees, s: Seg): number => H.bornes(d, s)[0];
/** Fin du plan (le dernier de chaque passage s'arrête avec lui). */
export const finDe = (d: Donnees, s: Seg): number => (s === "MOU-5" ? passage(d, "minuit")[1] : s === "TUE-2" ? passage(d, "mars")[1] : H.bornes(d, s)[1]);
/** Avancement 0..1 dans le plan. */
export const av = (d: Donnees, T: number, s: Seg): number => Math.min(1, Math.max(0, (T - deb(d, s)) / (finDe(d, s) - deb(d, s))));
const rang = (s: Seg): number => COUPE.findIndex((x) => x[0] === s);
/** Le plan `s` est-il compris entre `a` et `b` (inclus) ? */
export const entreP = (s: Seg, a: Seg, b: Seg): boolean => rang(s) >= rang(a) && rang(s) <= rang(b);

/** Décors : la nuit (le cimetière même du soir) ; la cuisine jaune ; les dimanches de maman, une saison par plan. */
export type Ou = "nuit" | "cuisine" | "printemps" | "ete" | "automne" | "hiver";
export const ouDe = (s: Seg): Ou => (entreP(s, "CUI-1", "SOU-1") ? "cuisine" : s === "DIM-1" ? "printemps" : s === "DIM-2" ? "ete" : s === "DIM-3" ? "automne" : s === "DIM-4" ? "hiver" : "nuit");
export const ouA = (d: Donnees, T: number): Ou => ouDe(H.seg(d, T));

export type Instants = ReturnType<typeof calcul>;
const calcul = (d: Donnees) => {
  const A1 = berceuse(t(d, 4, 24) + 0.05, 0.6), BERC = berceuse(f(d, 4, 37) + 0.22, 0.68), R1 = reponse(f(d, 4, 44) + 0.06, 0.46), frere = t(d, 5, 214), duo = t(d, 5, 163) - 0.02;
  return {
    remise: t(d, 4, 17), quatre: t(d, 4, 24), connais: t(d, 4, 32), berceuse: t(d, 4, 37), la: t(d, 4, 39), repondu: t(d, 4, 44), suite: t(d, 4, 66),
    pris: t(d, 4, 68), lampe: t(d, 4, 70), suivie: t(d, 4, 74), dame: t(d, 4, 83), dormait: t(d, 4, 87), chapelle: t(d, 4, 91), jamais: t(d, 4, 101), vu: f(d, 4, 102),
    carre: t(d, 4, 105), coupee: t(d, 4, 108), tombe: t(d, 4, 113), minuscule: t(d, 4, 114), nom: f(d, 4, 116), occupait: t(d, 4, 119), fleurs: t(d, 4, 122), cuisine: t(d, 4, 129), cuillere: t(d, 4, 133), pierre: t(d, 4, 138), moufles: t(d, 4, 143),
    petites: t(d, 4, 146), moyennes: t(d, 4, 148), grandes: t(d, 4, 151), hiver: t(d, 4, 155), exact: t(d, 4, 156), miennes: t(d, 4, 158), mousse: t(d, 4, 162), doigt: t(d, 4, 165), pasnom: t(d, 4, 168), date: t(d, 4, 171), douze: t(d, 4, 173), mars: t(d, 4, 174), annee: t(d, 4, 176), mienne: t(d, 4, 179),
    pas: t(d, 5, 3), derriere: t(d, 5, 4), armand: t(d, 5, 8), lanterne: t(d, 5, 11), vuTombe: t(d, 5, 16), vuDate: t(d, 5, 24), baisse: t(d, 5, 28), yeux: t(d, 5, 30), deux: t(d, 5, 37), respire: t(d, 5, 42), un: t(d, 5, 43), frere1: t(d, 5, 44), frere2: t(d, 5, 47), ensemble: t(d, 5, 51), su: t(d, 5, 60), colere: t(d, 5, 64), moitie: t(d, 5, 68), autre: t(d, 5, 78),
    demande: t(d, 5, 81), pourquoi: t(d, 5, 83), dit: f(d, 5, 88), essaye: t(d, 5, 91), chaque: t(d, 5, 92), anniv: t(d, 5, 96), content: t(d, 5, 100), gateau: t(d, 5, 103), osait: t(d, 5, 105), osePas: t(d, 5, 106), part: t(d, 5, 108), chanson: t(d, 5, 117), cent: t(d, 5, 122), moi: t(d, 5, 127), entendu: t(d, 5, 131),
    dimanches: t(d, 5, 134), semaine: t(d, 5, 142), betises: t(d, 5, 146), dent: t(d, 5, 148), connait: t(d, 5, 153), toi: t(d, 5, 158), fort: t(d, 5, 171), devant: t(d, 5, 173), derr2: t(d, 5, 177), noir: t(d, 5, 185), entre: t(d, 5, 191), souffle: t(d, 5, 197), haute: t(d, 5, 203), vie: t(d, 5, 210), jai: t(d, 5, 212), frere, tues: t(d, 5, 221), temps: t(d, 5, 224),
    /** Les quatre notes de maman : la reprise douce, « quatre notes » (elles montent), la berceuse seule dans le silence, la question avant « la suite ». */
    A0: berceuse(t(d, 4, 17) + 0.02, 0.62), A1, BERC, A3: berceuse(t(d, 4, 56) + 0.02, 0.38),
    /** La réponse de la petite cloche : après « répondu », après « la suite », après « sans nom », après « la mienne », sur « la suite de la chanson ». */
    R1, R2: reponse(f(d, 4, 66) + 0.12, 0.4), R4: reponse(f(d, 4, 116) + 0.3, 0.4), R5: reponse(f(d, 4, 179) + 0.35, 0.56), R6: reponse(t(d, 5, 114) - 0.02, 0.36),
    /** Les deux cloches ensemble, de plus en plus fort : première frappe ; elles s'arrêtent d'un coup, sur « frère ». */
    duo,
  };
};
const memo = new WeakMap<Donnees, Instants>();
export const K = (d: Donnees): Instants => { let k = memo.get(d); if (!k) memo.set(d, (k = calcul(d))); return k; };

// ------------------------------------------------------------------ La partition : les MÊMES instants pour l'image et pour le son
export type Note = { t: number; n: "sol" | "la" | "si" | "re" | "do"; v: number };
const Q = ["sol", "la", "si", "re"] as const, R = ["do", "si", "la", "sol"] as const;
const memoP = new WeakMap<Donnees, { maman: Note[]; petite: Note[] }>();
/** Les coups isolés et les phrases, avant le duo final. `v` = force 0..1. */
export function partition(d: Donnees): { maman: Note[]; petite: Note[] } {
  let p = memoP.get(d); if (p) return p; const k = K(d), q = (T: number[], v: number): Note[] => T.map((t, i) => ({ t, n: Q[i], v })), r = (T: number[], v: number): Note[] => T.map((t, i) => ({ t, n: R[i], v }));
  // pendant la marche, la petite cloche l'appelle : toujours les mêmes quatre notes, de plus en plus près
  const marche: Note[] = []; for (let i = 0, t = k.R2[3] + 1.0; t < k.vu - 0.2; i++, t += i % 4 === 0 ? 0.95 : 0.62) marche.push({ t, n: R[i % 4], v: 0.4 + 0.045 * i });
  // devant la petite tombe : un coup de temps en temps, jamais sur les mots qui comptent
  const seuls: Note[] = ([[k.tombe + 0.1, 0.8], [k.cuisine + 0.55, 0.35], [k.moufles + 0.55, 0.35], [k.hiver + 0.3, 0.35], [k.miennes + 0.75, 0.5], [k.mars + 0.4, 0.7]] as Array<[number, number]>).map(([t, v], i) => ({ t, n: R[(i * 3) % 4], v }));
  const loin: Note[] = ([[k.yeux + 0.75, 0.5], [k.respire + 1.55, 0.6], [k.colere + 0.35, 0.3], [k.autre + 0.35, 0.4]] as Array<[number, number]>).map(([t, v]) => ({ t, n: "sol" as const, v }));
  p = { maman: [...q(k.A0, 0.6), ...q(k.A1, 0.85), ...q(k.BERC, 0.9), ...q(k.A3, 0.5)], petite: [...r(k.R1, 0.9), ...r(k.R2, 0.8), ...marche, ...seuls, ...r(k.R4, 0.8), ...r(k.R5, 0.8), ...loin, ...r(k.R6, 0.85)].sort((a, b) => a.t - b.t) };
  memoP.set(d, p); return p;
}
/** Le duo : pas de 0,8 s, la petite répond entre deux coups de maman ; `v` monte jusqu'au mot « frère ». */
export function duo(d: Donnees): { maman: number[]; petite: number[]; t0: number; t0p: number; t1: number } { const k = K(d), t0 = k.duo, t0p = t0 + 0.4, t1 = k.frere; return { maman: frappes(t0, t1), petite: frappes(t0p, t1), t0, t0p, t1 }; }
/** Force du duo à l'instant T : 0,45 au début, 1 juste avant le mot. */
export const crescendo = (d: Donnees, T: number): number => { const k = K(d), u = Math.min(1, Math.max(0, (T - k.duo) / (k.jai - k.duo))); return 0.45 + 0.55 * u; };
