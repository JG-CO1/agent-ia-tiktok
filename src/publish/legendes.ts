/**
 * Légendes TikTok prêtes à copier. L'envoi en brouillon (boîte de réception TikTok) n'accepte que la vidéo : aucune
 * légende ni aucun hashtag ne peut y être pré-rempli par l'API. data/legendes.json alimente donc la page publique
 * docs/legendes.html, où chaque légende (texte + hashtags) se copie d'un geste avant de publier dans l'app.
 */
import fs from "node:fs";
import path from "node:path";
import { chaine } from "../lib/config";
import { listEpisodes, loadEpisode } from "../lib/episodes";
import { log } from "../lib/log";
import { DATA_DIR } from "../lib/paths";
import type { Episode } from "../schema/episode";
import { finalDescription } from "./review";
import { heurePlateforme } from "./schedule";

export interface Legende {
  id: string;
  titre: string;
  format: string;
  /** Heure prévue de l'envoi du brouillon TikTok (ISO). */
  heure_tiktok: string;
  /** a_publier : brouillon envoyé à TikTok ; a_venir : pas encore envoyé ; publiee : déjà en ligne. */
  etat: "a_publier" | "a_venir" | "publiee";
  /** Pour un brouillon envoyé : TikTok a confirmé son arrivée dans la boîte de réception. */
  arrivee_confirmee?: boolean;
  legende: string;
  /** Commentaire à épingler (facultatif), prêt à coller. */
  commentaire_epingle?: string;
}

/** Adresse publique de la page des descriptions (GitHub Pages du dépôt), ou null hors de GitHub Actions. */
export function urlPageLegendes(id?: string): string | null {
  const [proprio, nom] = (process.env.GITHUB_REPOSITORY ?? "").split("/");
  if (!proprio || !nom) return null;
  return `https://${proprio.toLowerCase()}.github.io/${nom}/legendes.html${id ? `#${id}` : ""}`;
}

/** Bloc ajouté au commentaire de publication quand un brouillon TikTok vient de partir : la description à coller. */
export function aideBrouillonTikTok(ep: Episode): string {
  const page = urlPageLegendes(ep.id);
  return [
    "**Description TikTok à coller avant de publier** (TikTok n'accepte pas de description sur un brouillon envoyé par l'API)" + (page ? ` — bouton « Copier » : ${page}` : "") + " :",
    "",
    "```text",
    finalDescription(ep, "tiktok"),
    "```",
  ].join("\n");
}

const SUIVIS = new Set(["en_revue", "approuve", "programme", "publie"]);
const JOUR = 86400e3;

export function etatTikTok(ep: Pick<Episode, "diffusion">): Legende["etat"] {
  const t = ep.diffusion.tiktok;
  if (t?.statut === "PUBLISH_COMPLETE") return "publiee";
  // Envoyé : arrivé dans la boîte (SEND_TO_USER_INBOX) ou en cours d'arrivée (statut pas encore revérifié)
  if (t?.publish_id && t.statut !== "FAILED") return "a_publier";
  return "a_venir";
}

/** Toutes les vidéos envoyées sur TikTok (brouillons à publier et vidéos publiées) + les prochains envois. */
export function legendesTikTok(maintenant = Date.now()): Legende[] {
  const c = chaine();
  const out: Legende[] = [];
  for (const id of listEpisodes()) {
    let ep: Episode;
    try {
      ep = loadEpisode(id);
    } catch {
      continue;
    }
    if (!SUIVIS.has(ep.statut) || ep.diffusion.tiktok?.statut === "FAILED") continue;
    const heure = heurePlateforme(ep, "tiktok", c);
    const ecart = new Date(heure).getTime() - maintenant;
    const etat = etatTikTok(ep);
    // Une vidéo déjà envoyée garde sa bio pour toujours ; une vidéo pas encore envoyée apparaît dès qu'elle est prête.
    const garder = etat !== "a_venir" || ecart > -2 * JOUR;
    if (!garder) continue;
    out.push({
      id,
      titre: ep.publication.titre,
      format: ep.format,
      heure_tiktok: new Date(heure).toISOString(),
      etat,
      ...(etat === "a_publier" ? { arrivee_confirmee: ep.diffusion.tiktok?.statut === "SEND_TO_USER_INBOX" } : {}),
      legende: finalDescription(ep, "tiktok"),
      ...(ep.publication.commentaire_epingle ? { commentaire_epingle: ep.publication.commentaire_epingle } : {}),
    });
  }
  const rang = { a_publier: 0, a_venir: 1, publiee: 2 } as const;
  return out.sort((a, b) => rang[a.etat] - rang[b.etat] || (a.etat === "publiee" ? b.heure_tiktok.localeCompare(a.heure_tiktok) : a.heure_tiktok.localeCompare(b.heure_tiktok)));
}

/** Écrit data/legendes.json seulement s'il change (pas de commit pour rien). */
export function ecrireLegendes(): { fichier: string; change: boolean; legendes: Legende[] } {
  const legendes = legendesTikTok();
  const fichier = path.join(DATA_DIR, "legendes.json");
  const texte = JSON.stringify({ legendes }, null, 2) + "\n";
  const change = !fs.existsSync(fichier) || fs.readFileSync(fichier, "utf8") !== texte;
  if (change) fs.writeFileSync(fichier, texte);
  const n = legendes.filter((l) => l.etat === "a_publier").length;
  log("ok", "legendes", `${legendes.length} légende(s) TikTok, dont ${n} brouillon(s) à publier${change ? "" : " (inchangé)"}`);
  return { fichier, change, legendes };
}
