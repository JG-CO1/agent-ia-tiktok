/**
 * Apprentissage à partir de NOS résultats : quels mécanismes et quels formats font le plus de vues chez nous.
 * Médianes (pas de moyennes : un seul hit les fausse), effectifs affichés, et rappel systématique que
 * corrélation ≠ causalité (lieu, jour, heure, algorithme… ne sont pas contrôlés).
 */
import { derniersReleves } from "./bibliotheque";
import type { Performance } from "./schema";

export interface Groupe {
  nom: string;
  n: number;
  mediane: number;
  ratio: number; // médiane du groupe / médiane générale
  meilleur?: { video: string; vues: number };
}

/** Applique les étiquettes de data/viral/nos-mecanismes.json (clé = id YouTube) aux relevés de nos vidéos. */
export function etiqueter(liste: Performance[], mecas: Record<string, { format?: Performance["format"]; mecanismes?: string[] } | string>): Performance[] {
  return liste.map((p) => {
    const id = p.url?.match(/(?:shorts\/|v=|youtu\.be\/)([\w-]{6,})/)?.[1];
    const m = id ? mecas[id] : undefined;
    if (!m || typeof m === "string") return p;
    return { ...p, ...(m.format ? { format: m.format } : {}), mecanismes: m.mecanismes?.length ? m.mecanismes : p.mecanismes };
  });
}

export function mediane(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function analyserPerformances(liste: Performance[], o: { depuis?: string } = {}) {
  const videos = derniersReleves(liste).filter((p) => p.vues !== undefined && (!o.depuis || (p.date_publication ?? p.releve_le) >= o.depuis));
  const generale = mediane(videos.map((p) => p.vues!));
  const grouper = (cle: (p: Performance) => string[]): Groupe[] => {
    const g = new Map<string, Performance[]>();
    for (const p of videos) for (const k of cle(p)) g.set(k, [...(g.get(k) ?? []), p]);
    return [...g.entries()]
      .map(([nom, ps]) => {
        const best = ps.reduce((a, b) => (b.vues! > a.vues! ? b : a));
        const med = mediane(ps.map((p) => p.vues!));
        return { nom, n: ps.length, mediane: med, ratio: generale ? Math.round((med / generale) * 100) / 100 : 0, meilleur: { video: best.video, vues: best.vues! } };
      })
      .sort((a, b) => Number(b.n >= 3) - Number(a.n >= 3) || b.mediane - a.mediane); // les groupes de 3 vidéos ou plus d'abord
  };
  return {
    videos: videos.length,
    mediane_generale: generale,
    sans_mecanisme: videos.filter((p) => !p.mecanismes.length).length,
    par_format: grouper((p) => [p.format]),
    par_mecanisme: grouper((p) => p.mecanismes),
  };
}

export function performancesMarkdown(a: ReturnType<typeof analyserPerformances>): string {
  const ligne = (g: Groupe) => `| ${g.nom} | ${g.n}${g.n < 3 ? " (trop peu)" : ""} | ${fmt(g.mediane)} | ×${g.ratio} | ${g.meilleur ? `${g.meilleur.video.slice(0, 50)} (${fmt(g.meilleur.vues)})` : ""} |`;
  const tete = "| Groupe | Vidéos | Médiane des vues | vs médiane générale | Meilleure |\n|---|---|---|---|---|";
  return [
    `Vidéos prises en compte : ${a.videos} ; médiane générale ${fmt(a.mediane_generale)} vues${a.sans_mecanisme ? ` ; ${a.sans_mecanisme} sans mécanisme étiqueté (data/viral/nos-mecanismes.json)` : ""}.`,
    "",
    "**Par format**",
    tete,
    ...a.par_format.map(ligne),
    "",
    "**Par mécanisme**",
    tete,
    ...(a.par_mecanisme.length ? a.par_mecanisme.map(ligne) : ["| (aucun mécanisme étiqueté) | | | | |"]),
    "",
    "_Corrélation, pas causalité : un mécanisme associé à plus de vues n'en est pas forcément la cause (lieu, jour, heure, tirage de l'algorithme). En dessous de 3 vidéos, ne rien conclure._",
  ].join("\n");
}

export const fmt = (x: number) => Math.round(x).toLocaleString("fr-FR").replace(/\u202f/g, " ");
