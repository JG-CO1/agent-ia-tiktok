/**
 * Méthode des 5 accroches (skills `ecrire-episode` §2 et `moteur-idees` §2) rendue vérifiable :
 * `fm hook --episode <id> "…" ×5` note les candidates et écrit `episodes/<id>/accroches.json` ;
 * `fm valider` et `fm qc` refusent une vidéo sans cette trace (constat : l'étape était sautée presque chaque jour du 12 au 27/12/2026).
 */
import { noterHook, type NoteHook } from "../veille/scoring";
import type { Episode } from "../schema/episode";
import type { Issue } from "./editorial";

/** Vidéos publiées à partir de cette date (les vidéos déjà écrites avant la règle ne sont pas bloquées). */
export const ACCROCHES_DEPUIS = "2026-12-29";
export const ACCROCHES_MIN = 5;
export const FICHIER_ACCROCHES = "accroches.json";

export interface TraceAccroches {
  date: string;
  candidates: NoteHook[];
}

const norm = (t: string) => t.replace(/\*/g, "").replace(/\s+/g, " ").trim().toLowerCase();

/** Note les candidates (même calcul que `fm hook`) et prépare la trace à enregistrer. */
export function traceAccroches(textes: string[], date = new Date().toISOString()): TraceAccroches {
  return { date, candidates: textes.map(noterHook).sort((a, b) => b.score - a.score) };
}

export function controleAccroches(ep: Pick<Episode, "id" | "accroche" | "publication_prevue">, trace: unknown): Issue[] {
  if (ep.publication_prevue.slice(0, 10) < ACCROCHES_DEPUIS) return [];
  const commande = `npm run fm -- hook --episode ${ep.id} "<accroche 1>" … "<accroche 5>"`;
  if (!trace) {
    return [{ bloquant: true, message: `Les 5 accroches candidates n'ont pas été notées : écrire 5 façons de dire le résultat (5 leviers), puis ${commande} (l'accroche retenue en fait partie)` }];
  }
  const t = trace as Partial<TraceAccroches>;
  if (!Array.isArray(t.candidates) || t.candidates.some((c) => typeof c?.texte !== "string" || typeof c?.score !== "number")) {
    return [{ bloquant: true, message: `${FICHIER_ACCROCHES} illisible : relancer ${commande}` }];
  }
  const issues: Issue[] = [];
  const distinctes = new Set(t.candidates.map((c) => norm(c.texte)));
  if (distinctes.size < ACCROCHES_MIN) issues.push({ bloquant: true, message: `${distinctes.size} accroches distinctes notées : ${ACCROCHES_MIN} minimum, avec des leviers différents (${commande})` });
  const retenue = t.candidates.find((c) => norm(c.texte) === norm(ep.accroche));
  if (!retenue) issues.push({ bloquant: true, message: `L'accroche retenue (« ${ep.accroche} ») n'est pas parmi les candidates notées : la noter avec les autres (${commande})` });
  // recalcul : une trace ancienne ou retouchée à la main ne fait pas passer une promesse de gains
  const alertes = noterHook(ep.accroche).alertes;
  if (alertes.some((a) => a.includes("gains"))) issues.push({ bloquant: true, message: "Accroche retenue : promesse de gains interdite par la ligne éditoriale" });
  else if (retenue && t.candidates[0] && retenue.score < t.candidates[0].score - 15) {
    issues.push({ bloquant: false, message: `Accroche retenue notée ${retenue.score}/100, la meilleure ${t.candidates[0].score}/100 : dire pourquoi dans le bilan (vérité, source)` });
  }
  return issues;
}
