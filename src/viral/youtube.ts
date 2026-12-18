/**
 * Collecte YouTube (API officielle Data v3, lecture de contenus PUBLICS seulement) :
 *  1. recherche des Shorts récents par univers (config/viral.json > youtube.requetes), triés par vues ;
 *  2. compteurs publics (vues, likes, commentaires) de chaque vidéo, et suivi des vidéos déjà repérées
 *     (un relevé par jour : c'est ce qui donne la vitesse de progression) ;
 *  3. compteurs publics de NOS Shorts (chaîne histoire-roblox) pour la boucle d'apprentissage.
 * Authentification : YOUTUBE_API_KEY (clé d'un projet Google dédié, recommandé) sinon le jeton OAuth du studio.
 * Quota borné par youtube.budget_unites (recherche = 100 unités, lecture de 50 vidéos = 1 unité).
 */
import fs from "node:fs";
import path from "node:path";
import { env } from "../lib/config";
import { FmError, log, messageErreur } from "../lib/log";
import { CONFIG_DIR } from "../lib/paths";
import { ajouterElement, ajouterPerformance, chargerBase, chargerPerformances, sauverBase, sauverPerformances, VIRAL_DIR, type Base } from "./bibliotheque";
import type { Performance } from "./schema";

export interface ConfigViral {
  youtube: {
    budget_unites: number;
    fenetre_jours: number;
    min_vues: number;
    min_vues_par_jour: number;
    suivi_jours: number;
    max_par_requete: number;
    requetes: { univers: "roblox" | "humour" | "montage" | "meme"; q: string; langue: string; region: string }[];
  };
  notre_chaine: { titre: string; handles: string[]; id?: string; titres_temoins?: string[]; recherches_video?: string[] };
  sources_web: Record<string, string[]>;
}
export const chargerConfig = (): ConfigViral => JSON.parse(fs.readFileSync(path.join(CONFIG_DIR, "viral.json"), "utf8"));

const API = "https://www.googleapis.com/youtube/v3";

export class Quota {
  utilise = 0;
  constructor(public readonly budget: number) {}
  peut(cout: number) {
    return this.utilise + cout <= this.budget;
  }
}

type Fetch = typeof fetch;
export interface Contexte {
  quota: Quota;
  fetcher?: Fetch;
  auth?: () => Promise<{ key?: string; bearer?: string }>;
}

async function authParDefaut(): Promise<{ key?: string; bearer?: string }> {
  const key = env("YOUTUBE_API_KEY");
  if (key) return { key };
  const { accessToken } = await import("../publish/youtube");
  return { bearer: await accessToken() };
}

export async function appel<T>(ctx: Contexte, ressource: string, params: Record<string, string>, cout: number): Promise<T> {
  if (!ctx.quota.peut(cout)) throw new FmError(`budget de quota atteint (${ctx.quota.utilise}/${ctx.quota.budget} unités)`, "viral");
  const a = await (ctx.auth ?? authParDefaut)();
  const q = new URLSearchParams({ ...params, ...(a.key ? { key: a.key } : {}) });
  const res = await (ctx.fetcher ?? fetch)(`${API}/${ressource}?${q}`, {
    headers: a.bearer ? { Authorization: `Bearer ${a.bearer}` } : {},
    signal: AbortSignal.timeout(30_000),
  });
  ctx.quota.utilise += cout;
  const j = (await res.json().catch(() => ({}))) as T & { error?: { message?: string; errors?: { reason?: string }[] } };
  if (!res.ok) {
    const raison = j.error?.errors?.[0]?.reason ?? String(res.status);
    throw new FmError(`YouTube ${ressource} → ${res.status} ${raison} : ${j.error?.message ?? ""}`.trim(), raison === "quotaExceeded" ? "quota" : "viral");
  }
  return j;
}

/** Durée ISO 8601 (PT1M5S) en secondes. */
export function dureeSecondes(iso: string): number {
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return (+(m[1] ?? 0)) * 86400 + (+(m[2] ?? 0)) * 3600 + (+(m[3] ?? 0)) * 60 + +(m[4] ?? 0);
}

interface YtVideo {
  id: string;
  snippet: { title: string; channelTitle: string; publishedAt: string; defaultAudioLanguage?: string; description?: string };
  statistics?: { viewCount?: string; likeCount?: string; commentCount?: string };
  contentDetails?: { duration: string };
}

export async function lireVideos(ctx: Contexte, ids: string[]): Promise<YtVideo[]> {
  const out: YtVideo[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const lot = ids.slice(i, i + 50);
    const j = await appel<{ items?: YtVideo[] }>(ctx, "videos", { part: "snippet,statistics,contentDetails", id: lot.join(","), maxResults: "50" }, 1);
    out.push(...(j.items ?? []));
  }
  return out;
}

const n = (s?: string) => (s === undefined ? undefined : Number(s));
const releveDe = (v: YtVideo, quand: string) => ({
  date: quand,
  source: `https://www.youtube.com/shorts/${v.id}`,
  vues: n(v.statistics?.viewCount),
  likes: n(v.statistics?.likeCount),
  commentaires: n(v.statistics?.commentCount),
});

export interface BilanCollecte {
  date: string;
  unites: number;
  requetes_faites: number;
  requetes_prevues: number;
  vues_lues: number;
  nouveaux: string[];
  mis_a_jour: number;
  nos_videos: number;
  erreurs: string[];
}

/** Collecte complète. Écrit la bibliothèque même si une partie échoue (les erreurs sont listées dans le bilan). */
export async function collecterYouTube(o: { ctx?: Partial<Contexte>; maintenant?: Date; base?: Base; dir?: string; config?: ConfigViral } = {}): Promise<BilanCollecte> {
  const cfg = o.config ?? chargerConfig();
  const maintenant = o.maintenant ?? new Date();
  const quand = maintenant.toISOString();
  const ctx: Contexte = { quota: new Quota(cfg.youtube.budget_unites), ...o.ctx };
  const dir = o.dir ?? VIRAL_DIR;
  const base = o.base ?? chargerBase(dir);
  const bilan: BilanCollecte = { date: quand, unites: 0, requetes_faites: 0, requetes_prevues: cfg.youtube.requetes.length, vues_lues: 0, nouveaux: [], mis_a_jour: 0, nos_videos: 0, erreurs: [] };
  const depuis = new Date(maintenant.getTime() - cfg.youtube.fenetre_jours * 86_400_000).toISOString();

  // 1. Recherches
  const trouves = new Map<string, { univers: ConfigViral["youtube"]["requetes"][number]["univers"]; requete: string; langue: string; region: string }>();
  for (const r of cfg.youtube.requetes) {
    if (!ctx.quota.peut(100 + 10)) {
      bilan.erreurs.push(`budget atteint : requêtes restantes non faites à partir de « ${r.q} »`);
      break;
    }
    try {
      const j = await appel<{ items?: { id: { videoId?: string } }[] }>(
        ctx,
        "search",
        { part: "snippet", type: "video", videoDuration: "short", order: "viewCount", publishedAfter: depuis, q: r.q, relevanceLanguage: r.langue, regionCode: r.region, maxResults: String(cfg.youtube.max_par_requete), safeSearch: "moderate" },
        100,
      );
      bilan.requetes_faites++;
      for (const it of j.items ?? []) if (it.id.videoId && !trouves.has(it.id.videoId)) trouves.set(it.id.videoId, { univers: r.univers, requete: r.q, langue: r.langue, region: r.region });
    } catch (e) {
      bilan.erreurs.push(`recherche « ${r.q} » : ${messageErreur(e)}`);
      if ((e as FmError).etape === "quota") break;
    }
  }

  // 2. Vidéos déjà repérées encore suivies (progression jour après jour)
  const limiteSuivi = maintenant.getTime() - cfg.youtube.suivi_jours * 86_400_000;
  const suivis = Object.values(base.elements)
    .filter((e) => e.cle.startsWith("yt:") && e.statut !== "obsolete" && Date.parse(e.date_decouverte) >= limiteSuivi)
    .map((e) => e.cle.slice(3));
  const ids = [...new Set([...trouves.keys(), ...suivis])];
  try {
    const videos = await lireVideos(ctx, ids);
    bilan.vues_lues = videos.length;
    for (const v of videos) {
      const duree = dureeSecondes(v.contentDetails?.duration ?? "");
      if (duree > 180) continue; // pas un Short
      const vues = n(v.statistics?.viewCount) ?? 0;
      const ageJ = Math.max(0.25, (maintenant.getTime() - Date.parse(v.snippet.publishedAt)) / 86_400_000);
      const deja = base.elements[`yt:${v.id}`];
      const info = trouves.get(v.id);
      if (!deja && vues < cfg.youtube.min_vues && vues / ageJ < cfg.youtube.min_vues_par_jour) continue; // trop faible pour la bibliothèque
      const r = ajouterElement(
        base,
        {
          type: "video",
          univers: deja?.univers ?? info?.univers ?? "roblox",
          titre: v.snippet.title.slice(0, 200),
          url: `https://www.youtube.com/shorts/${v.id}`,
          plateforme: "youtube",
          createur: v.snippet.channelTitle,
          date_publication: v.snippet.publishedAt.slice(0, 10),
          langue: v.snippet.defaultAudioLanguage?.slice(0, 2) ?? info?.langue,
          pays: info?.region,
          releves: [releveDe(v, quand)],
          etiquettes: [`duree_${duree}s`],
        },
        maintenant,
        info ? { requete: info.requete, univers: info.univers } : undefined,
      );
      if (r.nouveau) bilan.nouveaux.push(r.cle);
      else bilan.mis_a_jour++;
    }
  } catch (e) {
    bilan.erreurs.push(`lecture des compteurs : ${messageErreur(e)}`);
  }

  // 3. Nos propres Shorts (compteurs publics)
  try {
    bilan.nos_videos = await collecterNosVideos(ctx, cfg, maintenant, dir);
  } catch (e) {
    bilan.erreurs.push(`notre chaîne : ${messageErreur(e)}`);
  }

  sauverBase(base, dir);
  bilan.unites = ctx.quota.utilise;
  fs.appendFileSync(path.join(dir, "journal.jsonl"), JSON.stringify({ etape: "collecte-youtube", ...bilan, nouveaux: bilan.nouveaux.length }) + "\n");
  log(bilan.erreurs.length ? "warn" : "ok", "viral", `YouTube : ${bilan.requetes_faites}/${bilan.requetes_prevues} recherches, ${bilan.vues_lues} vidéos lues, ${bilan.nouveaux.length} nouvelles, ${bilan.mis_a_jour} suivies, ${bilan.nos_videos} des nôtres, ${bilan.unites} unités${bilan.erreurs.length ? ` ; erreurs : ${bilan.erreurs.join(" | ")}` : ""}`);
  return bilan;
}

/** Retrouve l'identifiant de notre chaîne (mis en cache dans data/viral/notre-chaine.json), puis relève nos Shorts. */
export async function collecterNosVideos(ctx: Contexte, cfg: ConfigViral, maintenant: Date, dir: string): Promise<number> {
  const cache = path.join(dir, "notre-chaine.json");
  let ch: { id: string; titre: string; uploads: string; verifiee?: boolean } | null = (() => {
    try {
      return JSON.parse(fs.readFileSync(cache, "utf8")) as { id: string; titre: string; uploads: string; verifiee?: boolean };
    } catch {
      return null;
    }
  })();
  if (ch && !ch.verifiee) ch = null; // cache non vérifié par nos titres (anciennes versions) : on refait
  if (!ch) {
    type Ch = { id: string; snippet: { title: string }; contentDetails: { relatedPlaylists: { uploads: string } } };
    const vus: string[] = [];
    // Plusieurs chaînes s'appellent « Histoire Roblox » et un identifiant @ peut appartenir à une autre : une candidate
    // n'est retenue que si ses dernières vidéos contiennent un de NOS titres témoins (config notre_chaine.titres_temoins).
    const temoins = (cfg.notre_chaine.titres_temoins ?? []).map((t) => new RegExp(t, "i"));
    const essayer = async (p: Record<string, string>): Promise<boolean> => {
      const j = await appel<{ items?: Ch[] }>(ctx, "channels", { part: "snippet,contentDetails", ...p }, 1);
      const it = j.items?.[0];
      if (!it) return false;
      const up = it.contentDetails.relatedPlaylists.uploads;
      const l = await appel<{ items?: { snippet: { title: string } }[] }>(ctx, "playlistItems", { part: "snippet", playlistId: up, maxResults: "50" }, 1);
      const titres = (l.items ?? []).map((x) => x.snippet.title);
      const ok = temoins.length ? titres.some((t) => temoins.some((r) => r.test(t))) : Boolean(p.id);
      vus.push(`${Object.values(p)[0]} → « ${it.snippet.title} » ${ok ? "(nos titres)" : "(pas nos titres)"}`);
      if (ok) ch = { id: it.id, titre: it.snippet.title, uploads: up, verifiee: true };
      return ok;
    };
    let trouve = false;
    if (cfg.notre_chaine.id) trouve = await essayer({ id: cfg.notre_chaine.id });
    for (const h of cfg.notre_chaine.handles) if (!trouve) trouve = await essayer({ forHandle: h });
    if (!trouve) {
      // Recherche par nom (100 unités, une fois : le résultat vérifié est mis en cache)
      const j = await appel<{ items?: { id: { channelId?: string }; snippet: { title: string } }[] }>(ctx, "search", { part: "snippet", type: "channel", q: cfg.notre_chaine.titre, maxResults: "10" }, 100);
      for (const it of j.items ?? []) if (!trouve && it.id.channelId && ctx.quota.peut(2)) trouve = await essayer({ id: it.id.channelId });
    }
    for (const q of cfg.notre_chaine.recherches_video ?? []) {
      if (trouve || !ctx.quota.peut(110)) break;
      // Recherche d'une de NOS vidéos par son titre : la chaîne qui la publie est candidate (puis vérifiée)
      const j = await appel<{ items?: { snippet: { channelId: string; title: string } }[] }>(ctx, "search", { part: "snippet", type: "video", q, regionCode: "FR", relevanceLanguage: "fr", maxResults: "10" }, 100);
      const ids = [...new Set((j.items ?? []).filter((i) => temoins.some((r) => r.test(i.snippet.title))).map((i) => i.snippet.channelId))];
      for (const id of ids) if (!trouve && ctx.quota.peut(2)) trouve = await essayer({ id });
    }
    if (!ch) throw new FmError(`chaîne « ${cfg.notre_chaine.titre} » introuvable (${vus.join(" ; ")}) : renseigner notre_chaine.id (UC…) dans config/viral.json`, "viral");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(cache, JSON.stringify(ch, null, 2) + "\n");
  }
  const c = ch as { id: string; titre: string; uploads: string; verifiee?: boolean };
  const ids: string[] = [];
  let page: string | undefined;
  do {
    const j = await appel<{ items?: { contentDetails: { videoId: string } }[]; nextPageToken?: string }>(ctx, "playlistItems", { part: "contentDetails", playlistId: c.uploads, maxResults: "50", ...(page ? { pageToken: page } : {}) }, 1);
    ids.push(...(j.items ?? []).map((i) => i.contentDetails.videoId));
    page = j.nextPageToken;
  } while (page && ids.length < 300);
  const videos = await lireVideos(ctx, ids);
  let perf = chargerPerformances(dir);
  const mecas = lireMecanismes(dir);
  const jour = maintenant.toISOString().slice(0, 10);
  for (const v of videos) {
    const m = mecas[v.id];
    const p: Performance = {
      video: v.snippet.title.slice(0, 200),
      url: `https://www.youtube.com/shorts/${v.id}`,
      date_publication: v.snippet.publishedAt.slice(0, 10),
      format: m?.format ?? formatDepuisTitre(v.snippet.title, dureeSecondes(v.contentDetails?.duration ?? "")),
      ...(m?.concept_id ? { concept_id: m.concept_id } : {}),
      mecanismes: m?.mecanismes ?? [],
      vues: n(v.statistics?.viewCount),
      likes: n(v.statistics?.likeCount),
      commentaires: n(v.statistics?.commentCount),
      releve_le: jour,
      source: "API YouTube Data v3, videos.list (compteurs publics)",
    };
    perf = ajouterPerformance(perf, p);
  }
  sauverPerformances(perf, dir);
  return videos.length;
}

/** Même nom de chaîne, sans tenir compte de la casse, des espaces, tirets et accents. */
export const memeNom = (a: string, b: string) => {
  const n = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return n(a) === n(b);
};

/** data/viral/nos-mecanismes.json : { "<id YouTube>": { format, mecanismes[], concept_id? } }, tenu par l'agent Viral Researcher. */
export function lireMecanismes(dir: string): Record<string, { format: Performance["format"]; mecanismes: string[]; concept_id?: string }> {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, "nos-mecanismes.json"), "utf8"));
  } catch {
    return {};
  }
}

export function formatDepuisTitre(titre: string, duree: number): Performance["format"] {
  if (duree > 180) return "longue";
  if (/r[èe]gle\s*n[°o]/i.test(titre)) return "regle_B";
  if (/^dans\s/i.test(titre.trim())) return "histoire_A";
  return "autre";
}
