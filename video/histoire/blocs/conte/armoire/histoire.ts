/**
 * « Dans ma ville, quand ta mère cherche… elle TROUVE » (humour-maman-trouve) — le TEMPS : découpage calé sur les mots, événements nommés, places. PUR (aucun DOM).
 * Indices des mots : `npx tsx scripts/mots.ts humour-maman-trouve`. Aucune seconde en dur : tout suit les mots et les bornes de plan.
 * TROIS IDÉES D'ACCROCHE (image + mouvement + son + bandeau) :
 *  1. GARDÉE. Yanis, casque à lampe et baudrier, descend en rappel une falaise de t-shirts pliés ; la corde file, un pull géant lui tombe dessus, la caméra plonge avec lui.
 *     Son : corde qui file à 0,0 s, puis avalanche de tissu. Bandeau : « ALLÔ, MAMAN ? ». Lisible sans le son, un danger immédiat, une question (« dans quoi il descend ? »).
 *  2. Trois jours dans l'armoire : la tente, le feu de camp de cintres, les traits de comptage. Drôle mais posé : pas assez de mouvement à la première image.
 *  3. La rue figée d'un coup, seule la mère marche. Forte, mais elle donne la chute du deuxième temps trop tôt.
 */
import { dit, f, horloge, t, type Donnees } from "../atelier/temps";
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { parcouru, trajet, type Trajet } from "../physique/mouvement";
export { PI, alea, borne, dit, f, fen, k01, lisse, mel, t };
export { N, type Donnees } from "../atelier/temps";
export type { V3 };

export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 3], ["s1p3", 0, 7],
  ["s2p1", 1, 0], ["s2p2", 1, 5], ["s2p3", 1, 13],
  ["s3p1", 2, 0], ["s3p2", 2, 8], ["s3p3", 2, 12], ["s3p4", 2, 15], ["s3p5", 2, 20],
  ["s4p1", 3, 0], ["s4p2", 3, 8],
  ["s5p1", 4, 0], ["s5p2", 4, 2], ["s5p3", 4, 4],
  ["s6p1", 5, 0], ["s6p2", 5, 5],
  ["s7p1", 6, 0], ["s7p2", 6, 9], ["s7p3", 6, 17], ["s7p4", 6, 21], ["s7p5", 6, 26],
  ["s8p1", 7, 0], ["s8p2", 7, 5], ["s8p3", 7, 10], ["s8p4", 7, 16], ["s8p5", 7, 22],
  ["s9p1", 8, 0], ["s9p2", 8, 5],
  ["s10p1", 9, 0], ["s10p2", 9, 8], ["s10p3", 9, 12],
  ["s11p1", 10, 0], ["s11p2", 10, 4], ["s11p3", 10, 7],
  ["s12p1", 11, 0], ["s12p2", 11, 6],
  ["s13p1", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
/**
 * canyon = l'armoire immense, la falaise de t-shirts ; camp = le fond du canyon (tente, feu de cintres) ; cuisine = la mère ; rue = la ville (fontaine, vélo, pigeons) ;
 * chambre = la même armoire, toute petite ; coupe = un immeuble vu en coupe, six mères ; ile ; dome = l'observatoire ; place = toutes les mères alignées ;
 * salon = la maison en désordre, la baie et l'immeuble d'en face ; facade = toutes les fenêtres du quartier ; question = la chambre, à la fin.
 */
export type Lieu = "canyon" | "camp" | "cuisine" | "rue" | "chambre" | "coupe" | "ile" | "dome" | "place" | "salon" | "facade" | "question";
const LIEU: Record<Plan, Lieu> = {
  s1p1: "canyon", s1p2: "canyon", s1p3: "canyon", s2p1: "camp", s2p2: "camp", s2p3: "camp", s3p1: "camp", s3p2: "cuisine", s3p3: "camp", s3p4: "cuisine", s3p5: "camp",
  s4p1: "rue", s4p2: "rue", s5p1: "camp", s5p2: "chambre", s5p3: "chambre", s6p1: "chambre", s6p2: "chambre",
  s7p1: "coupe", s7p2: "ile", s7p3: "ile", s7p4: "ile", s7p5: "ile", s8p1: "dome", s8p2: "dome", s8p3: "dome", s8p4: "dome", s8p5: "dome", s9p1: "place", s9p2: "place",
  s10p1: "salon", s10p2: "salon", s10p3: "salon", s11p1: "salon", s11p2: "facade", s11p3: "salon", s12p1: "salon", s12p2: "salon", s13p1: "question",
};
export const lieuDe = (d: Donnees, T: number): Lieu => LIEU[H.seg(d, T)];

// ------------------------------------------------------------------ Événements (s)
/** Les quatre fois où quelqu'un lève le doigt : « Et », « là », « quoi » donnent TOUT le minutage du geste (voir `geste` dans acteurs.ts). */
export type Moment = { et: number; la: number; quoi: number; fin: number };
const moment = (d: Donnees, s: number, k: number, p: Plan): Moment => ({ et: t(d, s, k), la: t(d, s, k + 1), quoi: t(d, s, k + 3) - 0.05, fin: H.bornes(d, p)[1] });
const calcul = (d: Donnees) => {
  const c = (p: Plan) => H.bornes(d, p)[0], fc = (p: Plan) => H.bornes(d, p)[1];
  const serie = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => mel(a, b, (i + 0.5) / n));
  return {
    c, fc,
    /** la tête ressort par le col ; il jette le pull géant dans le vide */ sort: c("s1p2") + 0.12, jette: t(d, 0, 6) + 0.12,
    /** il se reçoit ; montre la corde ; tape son casque : la lampe s'allume */ corde: t(d, 1, 2), clic: t(d, 1, 4),
    /** le monsieur tourne la tête ; il lève sa seule chaussette ; la main sur l'épaule */ voit: c("s2p2") + 0.25, montre: t(d, 1, 11) - 0.05, trait: t(d, 1, 14), courage: t(d, 1, 16) - 0.12,
    /** les cris */ maman: t(d, 2, 0), pasla: t(d, 2, 4), oui: t(d, 2, 13), viens: t(d, 2, 17), trouve: t(d, 2, 22), eclair: c("s3p5") + 0.16, eclair2: t(d, 2, 22) + 0.32,
    /** « ça » : la ville se fige */ gel: t(d, 3, 7) - 0.02,
    /** les portes de l'armoire ; un pas, une seconde */ ouvre: c("s5p1") + 0.2, tire: c("s5p2") + 0.12, pas: [t(d, 4, 0), t(d, 4, 1)] as number[],
    plie: t(d, 5, 3), repasse: t(d, 5, 4), tente: t(d, 5, 8),
    /** six mères, six lumières, l'une après l'autre */ coupe: serie(c("s7p1") + 0.12, t(d, 6, 8) + 0.1, 6),
    /** le pirate retourne sa carte, encore à l'envers */ carte: t(d, 6, 11), rame: c("s7p3"), dessus: t(d, 6, 29) - 0.1,
    un: t(d, 7, 0), salue: t(d, 7, 21) - 0.05, crie: t(d, 7, 22),
    /** « FAITES » ; les épaules, TOUTES ENSEMBLE */ faites: t(d, 8, 3), hausse: t(d, 8, 5) - 0.04,
    /** elle cherche ; il s'arrête de manger ; il voit */ souleve: t(d, 9, 5), fige: t(d, 9, 7), ouvreT: t(d, 9, 9), saTete: t(d, 9, 14) - 0.05,
    /** L'EFFET : il se lève, la cape prend le vent ; les fenêtres s'ouvrent ; le doigt */ leve: c("s11p1"), cape: t(d, 10, 1), volets: c("s11p2"),
    /** elle baisse ses lunettes ; lui tapote la joue ; le projecteur s'éteint ; elle rend la chaussette */ baisse: t(d, 11, 2) - 0.1, tapote: t(d, 11, 4) - 0.05, eteint: t(d, 11, 5) + 0.6 * (f(d, 11, 5) - t(d, 11, 5)), rend: t(d, 11, 8) - 0.05,
    /** le monsieur voit sa chaussette sur l'oreille du chat */ trouveCh: t(d, 12, 5), prend: t(d, 12, 8),
    G1: moment(d, 4, 4, "s5p3"), G2: moment(d, 6, 21, "s7p4"), G3: moment(d, 7, 16, "s8p4"), G4: moment(d, 10, 7, "s11p3"),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calcul>>();
export const E = (d: Donnees): ReturnType<typeof calcul> => { let e = memo.get(d); if (!e) memo.set(d, (e = calcul(d))); return e; };

// ------------------------------------------------------------------ Places
/** échelles : Yanis, sa mère, le monsieur aux chaussettes, le pirate et sa mère, la dame aux courses, l'extraterrestre */
export const EY = 0.82, EM = 1.0, EMO = 0.98, EPI = 0.9, EMP = 0.74, EC = 1.0, EAL = 0.9;
/** LE GESTE, repère de celui qui montre (à multiplier par son échelle) : même place, même cible, même caméra, les quatre fois. */
export const GESTE = { ry: 0.5, cible: [2.14, 1.8, 0.12] as V3, cam: [1.2, 2.3, 9.2] as V3, vers: [1.08, 2.15, 0] as V3, fov: 52 };
export type Lieu4 = { p: V3; e: number };
/** Où se tient celui qui montre : la mère, la mère du pirate, la dame aux courses, Yanis. */
export const G_MAMAN: Lieu4 = { p: [-1.05, 0, 0.1], e: EM }, G_PIRATE: Lieu4 = { p: [-1.05, 0, 0.6], e: EMP }, G_COURSES: Lieu4 = { p: [-1.1, 0, 0.6], e: EC }, G_YANIS: Lieu4 = { p: [-0.95, 0, 0.5], e: EY };
export const cibleDe = (g: Lieu4): V3 => [g.p[0] + g.e * GESTE.cible[0], g.p[1] + g.e * GESTE.cible[1], g.p[2] + g.e * GESTE.cible[2]];
/** Canyon : la corde est en x = 0 ; hauteur des pieds de Yanis (il file, freine, puis glisse). */
export const HAUT_CORDE = 34, Y0 = 21;
export const descente = (d: Donnees, T: number): number => { const e = E(d), a = e.c("s1p2"), b = e.c("s1p3"), c = e.fc("s1p3"); return Y0 - 6.2 * Math.min(T, a) / Math.max(0.3, a) - 1.7 * k01(T, a, a + 0.5) - 1.5 * borne((T - a) / (b - a)) - 4.6 * lisse((T - b) / (c - b)); };
/** Camp : le monsieur sur sa boîte, le feu, la tente de Yanis et le pull pendu juste derrière. */
export const BOITE: V3 = [-1.35, 0, -0.35], H_BOITE = 0.52, FEU: V3 = [-0.5, 0, 1.05], TENTE_C: V3 = [1.95, 0, -1.55], PULL_C: V3 = [1.95, 3.35, -2.75];
/** Où Yanis s'arrête près du feu ; où il crie, devant sa tente. */
export const CAMPEUR: V3 = [0.32, 0, -0.2], CRIEUR: V3 = [0.75, 0, 0.9];
/** Chambre : l'armoire (façade en z = ARM[2]), la petite tente. */
export const ARM: V3 = [1.1, 0, -0.55], TENTE_P: V3 = [1.25, 0, 0.55];
/** Île : le coffre, le perchoir ; la barque de la mère du pirate. */
export const COFFRE: V3 = [G_PIRATE.p[0] + EMP * GESTE.cible[0] + 0.02, 0.28, 0.62], H_COFFRE = 1.02;
/** Observatoire : l'extraterrestre fait la queue derrière les trois savants. */
export const ALIEN: V3 = [G_COURSES.p[0] + GESTE.cible[0] + 0.12, 0, 0.62];
/** Salon : la mère à genoux, les lunettes sur la tête. */
export const MERE_G: V3 = [G_YANIS.p[0] + EY * GESTE.cible[0] + 0.22, 0, 0.52];
export const J_VOISIN = (d: Donnees): Trajet => trajet([[2.7, 1.5], [CAMPEUR[0], CAMPEUR[2]]], E(d).c("s2p2") - 0.35, 2.4, { ryFin: -0.35 });
export const J_MAMIE = (d: Donnees): Trajet => trajet([[-2.5, 1.7], [G_PIRATE.p[0], G_PIRATE.p[2]]], E(d).c("s7p3") - 0.15, 1.8, { ryFin: GESTE.ry, arrivee: E(d).fc("s7p3") - 0.1 });
export const J_COURSES = (d: Donnees): Trajet => trajet([[-3.5, 1.7], [G_COURSES.p[0], G_COURSES.p[2]]], E(d).c("s8p3") - 0.4, 1.8, { ryFin: GESTE.ry, arrivee: E(d).fc("s8p3") - 0.25 });
export const J_MERE = (d: Donnees): Trajet => trajet([[-4.4, 1.9], [G_MAMAN.p[0], G_MAMAN.p[2]]], E(d).c("s5p2") - 1.2, 3.0, { ryFin: GESTE.ry, arrivee: E(d).c("s5p2") + 0.45 });

/** Pas réels d'un trajet humain (un son par appui). */
export function pas(j: Trajet, ech = 1): number[] {
  const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7;
  for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; }
  return r;
}
/** Bouche de `qui` : seulement quand le personnage dit VRAIMENT sa réplique à l'image (Yanis raconte le reste en voix off). */
export function parle(d: Donnees, T: number, qui: "yanis" | "maman" | "mamiepirate" | "courses" | "chaussettes" | "alien"): 0 | 1 | 2 {
  if (qui === "maman") return dit(d, T, 2, 9, 11) || dit(d, T, 2, 15, 22) || dit(d, T, 4, 4, 7) || dit(d, T, 8, 5, 7) || dit(d, T, 11, 0, 5);
  if (qui === "mamiepirate") return dit(d, T, 6, 21, 24) || dit(d, T, 8, 5, 7);
  if (qui === "courses") return dit(d, T, 7, 16, 19) || dit(d, T, 8, 5, 7);
  if (qui === "chaussettes") return dit(d, T, 1, 13, 17);
  if (qui === "alien") return dit(d, T, 7, 21, 21);
  return dit(d, T, 0, 3, 9) || dit(d, T, 1, 0, 4) || dit(d, T, 2, 0, 7) || dit(d, T, 2, 13, 13) || dit(d, T, 5, 5, 9) || dit(d, T, 7, 22, 22) || dit(d, T, 8, 0, 3) || dit(d, T, 10, 7, 10) || dit(d, T, 11, 6, 10) || dit(d, T, 12, 0, 9);
}
