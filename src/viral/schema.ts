/**
 * Viral Intelligence System (chaîne histoire-roblox, série « In This Town ») : le contrat des données.
 *
 * Tout vit dans le dépôt (git = base de données, comme le reste du studio) :
 *   data/viral/bibliotheque.json   éléments repérés (vidéos, tendances, sons, mèmes, expressions, techniques de montage)
 *   data/viral/concepts.json       adaptations proposées pour notre univers (A proche, B créative, C détournée)
 *   data/viral/performances.json   résultats de nos propres vidéos, reliés aux mécanismes utilisés
 *   data/viral/radar/<date>.md     Viral Radar (automatique chaque jour, complété par l'IA lun/mer/ven)
 *   data/viral/fiches/<id>.md      fiche de production transmise au créateur
 *   data/viral/archives/<AAAA-MM>.json   éléments devenus obsolètes (historique)
 *
 * Règle d'or : on distingue toujours FAITS observés (avec URL et date du relevé), HYPOTHÈSES et données INDISPONIBLES.
 * Aucun chiffre sans source : un compteur est un `Releve` (valeur + où + quand).
 */
import { z } from "zod";

export const UNIVERS = ["roblox", "humour", "son", "montage", "meme"] as const;
export const TYPES = ["video", "tendance", "son", "meme", "expression", "montage", "createur"] as const;
export const STATUTS = ["emergent", "croissance", "populaire", "sature", "obsolete"] as const;
export const CATEGORIES_SON = [
  "humoristique",
  "reaction",
  "surprise",
  "malaise",
  "dramatique",
  "transition",
  "musique_tendance",
  "meme_audio",
  "bruitage",
] as const;
export const PLATEFORMES = ["youtube", "tiktok", "instagram", "web"] as const;

const dateJ = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date AAAA-MM-JJ");
const url = z.string().url();

/** Un chiffre observé : jamais sans l'endroit et le moment où on l'a lu. */
export const ReleveSchema = z.object({
  date: z.string().min(10), // ISO (AAAA-MM-JJ ou horodatage complet)
  source: url, // page ou API où la valeur a été lue
  vues: z.number().int().nonnegative().optional(),
  likes: z.number().int().nonnegative().optional(),
  commentaires: z.number().int().nonnegative().optional(),
  partages: z.number().int().nonnegative().optional(),
  /** Nombre de vidéos qui utilisent un son / un format. */
  utilisations: z.number().int().nonnegative().optional(),
  /** Variation quotidienne affichée par la source (ex. « +10 200 vidéos / jour » sur tokchart). */
  utilisations_jour: z.number().int().optional(),
  /** Nombre de créateurs distincts sur 7 jours (pages de tendances). */
  createurs_7j: z.number().int().nonnegative().optional(),
});
export type Releve = z.infer<typeof ReleveSchema>;

/** Les 7 critères du score viral (/100). Notes 0–10 données par l'agent, calcul en code (score.ts). */
export const CRITERES = {
  dynamique: 25,
  retention: 20,
  partage: 15,
  compatibilite: 15,
  production: 10,
  originalite: 10,
  timing: 5,
} as const;
export type Critere = keyof typeof CRITERES;

export const NotesSchema = z.object(
  Object.fromEntries(
    (Object.keys(CRITERES) as Critere[]).map((k) => [k, z.object({ note: z.number().min(0).max(10), pourquoi: z.string().min(8) })]),
  ) as Record<Critere, z.ZodObject<{ note: z.ZodNumber; pourquoi: z.ZodString }>>,
);
export type Notes = z.infer<typeof NotesSchema>;

/** Analyse en profondeur d'une vidéo ou d'une tendance (les 13 points demandés). */
export const AnalyseSchema = z.object({
  sujet: z.string().min(3),
  accroche: z.string().min(3), // texte exact (dans sa langue) OU description du mécanisme, préfixée « mécanisme : »
  deroulement: z.string().min(10),
  moment_fort: z.string().min(3),
  chute: z.string().min(3),
  mecanisme_psychologique: z.string().min(10),
  raisons_succes: z.array(z.string().min(5)).min(1), // HYPOTHÈSES : formulées comme telles
  potentiel_roblox: z.string().min(10),
  /** Ce qui a été réellement vu ou lu (pas déduit). */
  faits: z.array(z.string().min(5)).default([]),
  /** Ce qu'on n'a pas pu lire (connexion demandée, page bloquée, compteur absent…). */
  indisponible: z.array(z.string()).default([]),
  /** Mécanismes réutilisables (étiquettes libres, en minuscules, ex. « parent_disparu », « gag_escalade »). */
  mecanismes: z.array(z.string().regex(/^[a-z0-9_]+$/)).default([]),
});
export type Analyse = z.infer<typeof AnalyseSchema>;

export const ElementSchema = z.object({
  /** Clé canonique (anti-doublon) : yt:<id>, tt:<id>, ttson:<id>, url:<adresse normalisée>, nom:<slug>. Calculée si absente. */
  cle: z.string().optional(),
  type: z.enum(TYPES),
  univers: z.enum(UNIVERS),
  titre: z.string().min(2),
  url,
  plateforme: z.enum(PLATEFORMES),
  createur: z.string().optional(),
  date_publication: dateJ.optional(),
  date_decouverte: dateJ.optional(), // posée par la bibliothèque à la 1re vue
  langue: z.string().optional(), // fr, en, es…
  pays: z.string().optional(), // FR, US…
  resume: z.string().optional(),
  releves: z.array(ReleveSchema).default([]),
  analyse: AnalyseSchema.optional(),
  notes: NotesSchema.optional(),
  /** Sonothèque */
  categorie_son: z.enum(CATEGORIES_SON).optional(),
  contexte_usage: z.string().optional(), // type d'humour ou situation associée
  videos_exemples: z.array(url).default([]),
  /** Comment l'utiliser chez nous SANS télécharger l'audio : bibliothèque de l'appli, son original recréé, bruitage synthétisé… */
  usage_autorise: z.string().optional(),
  statut: z.enum(STATUTS).optional(), // calculé par la bibliothèque si absent
  etiquettes: z.array(z.string()).default([]),
});
export type ElementEntree = z.input<typeof ElementSchema>;
export type Element = z.infer<typeof ElementSchema> & {
  cle: string;
  date_decouverte: string;
  vu_le: string; // dernière fois que l'élément a été vu dans une collecte ou un ajout
  statut: (typeof STATUTS)[number];
  score?: number;
  proposes: string[]; // dates des radars où l'élément a été proposé (anti-répétition)
  collecte?: { requete: string; univers: string };
};

export const ConceptSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/).optional(),
  source_cle: z.string().min(3), // élément de la bibliothèque qui l'inspire
  variante: z.enum(["A", "B", "C"]), // A proche de la tendance · B plus créative · C complètement détournée
  format: z.enum(["histoire_A", "regle_B", "humour_C", "longue"]),
  titre: z.string().min(5).max(100),
  accroche: z.string().min(5), // 1re phrase (règle dite dès la 1re seconde)
  deroulement: z.array(z.string().min(3)).min(3),
  chute: z.string().min(5),
  question_finale: z.string().min(5),
  mecanisme_viral: z.string().min(10),
  sons_suggeres: z.array(z.object({ description: z.string(), cle: z.string().optional(), source: url.optional() })).default([]),
  montage: z.array(z.string()).default([]),
  /** Ce qu'on NE reprend PAS (dialogues, personnages, éléments propriétaires) : obligatoire, c'est le garde-fou anti-copie. */
  ne_pas_reprendre: z.array(z.string().min(3)).min(1),
  mecanismes: z.array(z.string().regex(/^[a-z0-9_]+$/)).default([]),
});
export type ConceptEntree = z.input<typeof ConceptSchema>;
export type Concept = z.infer<typeof ConceptSchema> & {
  id: string;
  cree_le: string;
  statut: "propose" | "selectionne" | "produit" | "abandonne";
  fiche?: string;
  video?: string; // dossier ou URL de notre vidéo une fois produite
};

export const PerformanceSchema = z.object({
  video: z.string().min(2), // titre ou dossier de notre vidéo
  url: url.optional(),
  date_publication: dateJ.optional(),
  format: z.enum(["histoire_A", "regle_B", "humour_C", "longue", "autre"]),
  concept_id: z.string().optional(),
  mecanismes: z.array(z.string().regex(/^[a-z0-9_]+$/)).default([]),
  vues: z.number().int().nonnegative().optional(),
  likes: z.number().int().nonnegative().optional(),
  commentaires: z.number().int().nonnegative().optional(),
  partages: z.number().int().nonnegative().optional(),
  duree_moyenne_s: z.number().nonnegative().optional(),
  pourcentage_vu: z.number().min(0).max(200).optional(),
  ctr: z.number().min(0).max(100).optional(),
  releve_le: dateJ,
  source: z.string().min(5), // « API YouTube (videos.list) », « rapport de l'analyste du 2026-12-15 (doc Pilotage) »…
});
export type Performance = z.infer<typeof PerformanceSchema>;

/** Lot envoyé par l'agent Viral Researcher (`fm viral ajout <fichier.json>`). */
export const LotSchema = z.object({
  elements: z.array(ElementSchema).default([]),
  concepts: z.array(ConceptSchema).default([]),
  performances: z.array(PerformanceSchema).default([]),
});
export type Lot = z.input<typeof LotSchema>;
