/** Configuration de la chaîne (config/chaine.json) + variables d'environnement (.env optionnel). */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { CONFIG_DIR, ROOT } from "./paths";

const ChaineSchema = z.object({
  nom: z.string(),
  /** @ de la chaîne sur chaque plateforme (null = pas encore de compte). */
  handles: z.object({ youtube: z.string().nullable(), tiktok: z.string().nullable(), instagram: z.string().nullable() }),
  promesse: z.string(),
  fuseau: z.string().default("Europe/Paris"),
  /** Nombre de jours d'avance de la production : la vidéo du jour J est produite le jour J - avance (3 = trois jours d'avance). */
  avance_production_jours: z.number().int().min(1).max(7).default(1),
  creneaux: z.object({ matin: z.string(), midi: z.string(), soir: z.string() }),
  formats_par_creneau: z.object({ matin: z.string(), midi: z.string(), soir: z.string() }),
  /**
   * Heure de publication propre à chaque plateforme pour chaque créneau (ex. YouTube à 13 h, TikTok à 14 h pour le
   * créneau « midi »). Absent = l'heure de `creneaux` pour toutes les plateformes.
   */
  horaires: z
    .object({
      youtube: z.object({ matin: z.string(), midi: z.string(), soir: z.string() }).optional(),
      tiktok: z.object({ matin: z.string(), midi: z.string(), soir: z.string() }).optional(),
      instagram: z.object({ matin: z.string(), midi: z.string(), soir: z.string() }).optional(),
    })
    .default({}),
  duree: z.object({ min: z.number(), max: z.number(), cible: z.number() }),
  /**
   * Ligne éditoriale du 2026-12-08 (vidéos plus courtes, ouverture « résultat d'abord », plus de « Arrête de scroller »).
   * S'applique aux vidéos publiées à partir de `depuis` ; celles d'avant gardent `duree_avant` (déjà produites et contrôlées).
   */
  nouvelle_ligne: z
    .object({ depuis: z.string(), duree_avant: z.object({ min: z.number(), max: z.number(), cible: z.number() }) })
    .optional(),
  voix: z.object({
    fournisseur: z.enum(["elevenlabs", "local"]),
    voice_id: z.string(),
    modele: z.string(),
    stabilite: z.number(),
    similarite: z.number(),
    style: z.number(),
    vitesse: z.number(),
    voix_locale: z.string(),
  }),
  musique: z.object({ fichier: z.string().nullable(), volume: z.number() }),
  publication: z.object({
    mode: z.enum(["approbation", "autonome"]),
    youtube: z.object({ actif: z.boolean(), categorie: z.string(), confidentialite_revue: z.enum(["private", "unlisted"]) }),
    tiktok: z.object({ actif: z.boolean(), mode: z.enum(["brouillon", "direct"]), contenu_ia: z.boolean() }),
    /** Reels Instagram (compte professionnel + app Meta) : désactivé tant que l'accès n'est pas configuré. */
    instagram: z
      .object({
        actif: z.boolean(),
        partager_fil: z.boolean().default(true),
        /** « facebook » : Facebook Login for Business (graph.facebook.com, jeton system-user) ; « instagram » : ancien mode. */
        connexion: z.enum(["facebook", "instagram"]).default("facebook"),
        /**
         * Rattrapage : republie en Reels, du plus ancien au plus récent, les épisodes déjà partis sur TikTok
         * (publiés ou brouillons : PUBLISH_COMPLETE, SEND_TO_USER_INBOX) qui ne sont pas encore sur Instagram. Au plus 1 Reel toutes les
         * `rattrapage_minutes` (aucun Reel, rattrapage ou non, publié dans cet intervalle).
         */
        rattrapage: z.boolean().default(false),
        rattrapage_minutes: z.number().int().min(30).default(60),
      })
      .default({ actif: false, partager_fil: true, connexion: "facebook", rattrapage: false, rattrapage_minutes: 60 }),
    sauvegarde_releases: z.boolean(),
  }),
  hashtags_base: z.array(z.string()),
  mention_independance: z.string(),
});
export type Chaine = z.infer<typeof ChaineSchema>;

/**
 * Texte d'identité incrusté dans la vidéo (haut de chaque plan, appel à s'abonner) : le @ s'il est le même sur toutes
 * les plateformes, sinon le nom de la chaîne. Une même vidéo part sur toutes les plateformes, et chacune affiche déjà
 * le @ du compte sous la vidéo : un @ propre à une seule plateforme serait faux ailleurs.
 */
export function signatureVideo(c: Chaine = chaine()): string {
  const connus = Object.values(c.handles).filter((h): h is string => Boolean(h && h.trim()));
  const uniques = new Set(connus.map((h) => h.trim().toLowerCase()));
  return connus.length && uniques.size === 1 ? connus[0].trim() : c.nom;
}

/** Vrai si la vidéo (date de publication prévue) suit la ligne éditoriale du 2026-12-08. */
export function suitNouvelleLigne(publicationPrevue: string, c: Chaine = chaine()): boolean {
  return !c.nouvelle_ligne || publicationPrevue.slice(0, 10) >= c.nouvelle_ligne.depuis;
}

/** Durée cible d'une vidéo selon sa date de publication (les vidéos produites avant le changement gardent l'ancienne). */
export function dureeCible(publicationPrevue: string, c: Chaine = chaine()): Chaine["duree"] {
  return suitNouvelleLigne(publicationPrevue, c) ? c.duree : c.nouvelle_ligne!.duree_avant;
}

let cached: Chaine | null = null;
export function chaine(): Chaine {
  if (!cached) cached = ChaineSchema.parse(JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, "chaine.json"), "utf8")));
  return cached;
}

let envLoaded = false;
/** Lit une variable d'environnement (charge .env une seule fois s'il existe). */
export function env(name: string, required = false): string | undefined {
  if (!envLoaded) {
    envLoaded = true;
    const f = process.env.FM_ENV_FICHIER || path.join(ROOT, ".env"); // FM_ENV_FICHIER : tests uniquement
    if (fs.existsSync(f)) process.loadEnvFile(f);
  }
  const v = process.env[name];
  if (required && !v) throw new Error(`Variable d'environnement manquante : ${name} (voir docs/INSTALLATION.md)`);
  return v || undefined;
}
