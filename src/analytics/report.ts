/**
 * Rapport de performance (chiffres uniquement, calculés depuis data/stats) :
 * par format, créneau, type d'accroche et durée. Les conclusions qualitatives sont rédigées par le skill
 * `bilan-performances` dans data/apprentissages.md, qui est relu avant chaque nouveau script.
 * Règle : aucun chiffre inventé ; « n/d » si absent ; pas de tendance sur moins de 3 vidéos.
 */
import fs from "node:fs";
import path from "node:path";
import { loadEpisode, readJson } from "../lib/episodes";
import { log } from "../lib/log";
import { DATA_DIR, ROOT } from "../lib/paths";
import { readHistory } from "../publish/publish";
import type { EpisodeStats } from "./stats";

function hookType(h: string): string {
  if (/^hop hop hop/i.test(h.trim())) return "ouverture « Hop hop hop »";
  if (/^arr[êe]te de scroller,? car/i.test(h.trim().replace(/\*/g, ""))) return "ouverture « Arrête de scroller, car maintenant… »";
  if (/\?/.test(h)) return "question";
  if (/\d/.test(h)) return "chiffre";
  if (/^(tu|toi|si tu|arrête|stop)\b/i.test(h.trim())) return "interpellation";
  return "affirmation";
}

const nombres = (xs: Array<number | null | undefined>) => xs.filter((x): x is number => typeof x === "number" && Number.isFinite(x));
const mean = (xs: Array<number | null | undefined>) => {
  const v = nombres(xs);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};
const fmt = (v: number | null, d = 1, suffix = "") => (v === null ? "n/d" : `${v.toLocaleString("fr-FR", { maximumFractionDigits: d })}${suffix}`);

/** Ce qu'il faut d'une vidéo pour résumer son groupe. */
export interface MesuresVideo {
  vues_total: number | null;
  yt_pct: number | null;
  yt_r3: number | null;
  yt_abos: number | null;
}

/** Valeur du milieu : contrairement à la moyenne, elle ne bouge pas avec un cas isolé (une vidéo à 12 000 vues, un % vu à 258 %). */
export const mediane = (xs: Array<number | null | undefined>): number | null => {
  const v = nombres(xs).sort((a, b) => a - b);
  if (!v.length) return null;
  return v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
};

/** Résumé d'un groupe de vidéos : effectifs, puis moyenne et médiane de chaque mesure (rétention à 3 s en %). */
export function resumerGroupe(rs: MesuresVideo[]) {
  const avecChiffres = rs.filter((r) => r.vues_total !== null).length;
  const vues = rs.map((r) => r.vues_total);
  const pct = rs.map((r) => r.yt_pct);
  const r3 = rs.map((r) => (r.yt_r3 === null ? null : Math.round(r.yt_r3 * 1000) / 10)); // part de l'audience (3 décimales) -> %
  return {
    videos: rs.length,
    avecChiffres,
    // Seules les vidéos qui ont des chiffres comptent : sinon « 4 vidéos » cache une moyenne sur une seule.
    assez: avecChiffres >= 3,
    vues: { moyenne: mean(vues), mediane: mediane(vues) },
    pct: { moyenne: mean(pct), mediane: mediane(pct), n: nombres(pct).length },
    r3: { moyenne: mean(r3), mediane: mediane(r3), n: nombres(r3).length },
    abos: mean(rs.map((r) => r.yt_abos)),
  };
}

export const ENTETE_GROUPES =
  "| Groupe | Vidéos avec chiffres | Vues moy. (YT+TT+IG) | Vues médianes | % vu moyen (YT) | % vu médian (YT) | Rét. 3 s moyenne (YT) | Rét. 3 s médiane (YT) | Abonnés gagnés moy. (YT) |\n|---|---|---|---|---|---|---|---|---|";

/** Ligne du tableau d'un groupe (colonnes de ENTETE_GROUPES). */
export function ligneGroupe(groupe: string, rs: MesuresVideo[]): string {
  const g = resumerGroupe(rs);
  const cellules = g.assez
    ? [
        fmt(g.vues.moyenne, 0),
        fmt(g.vues.mediane, 0),
        fmt(g.pct.moyenne, 0, " %"),
        `${fmt(g.pct.mediane, 0, " %")} (n ${g.pct.n})`,
        fmt(g.r3.moyenne, 0, " %"),
        `${fmt(g.r3.mediane, 0, " %")} (n ${g.r3.n})`,
        fmt(g.abos, 1),
      ]
    : ["échantillon < 3", "—", "—", "—", "—", "—", "—"];
  return `| ${groupe} | ${g.avecChiffres} sur ${g.videos} | ${cellules.join(" | ")} |`;
}

export async function writeReport(opts: { days: number }) {
  const stats = readJson<{ episodes: Record<string, EpisodeStats> }>(path.join(DATA_DIR, "stats", "derniers.json"))?.episodes ?? {};
  const since = Date.now() - opts.days * 86400e3;
  const rows = readHistory()
    .publications.filter((h) => new Date(h.date).getTime() >= since)
    .map((h) => {
      let accroche = "";
      let duree: number | null = null;
      try {
        accroche = loadEpisode(h.id).accroche;
        duree = readJson<{ duree: number }>(path.join(ROOT, "episodes", h.id, "voix.json"))?.duree ?? null;
      } catch {
        /* épisode supprimé */
      }
      const s = stats[h.id];
      const y = s?.youtube;
      const t = s?.tiktok;
      const i = s?.instagram;
      const vuesTotal = y?.vues != null || t?.vues != null || i?.vues != null ? (y?.vues ?? 0) + (t?.vues ?? 0) + (i?.vues ?? 0) : null;
      const inter = (n: number | null | undefined, v: number | null | undefined) => (n != null && v ? (100 * n) / v : null);
      return {
        id: h.id,
        format: h.format,
        creneau: h.creneau,
        accroche,
        type_accroche: hookType(accroche),
        duree,
        tranche: duree === null ? "n/d" : duree < 30 ? "< 30 s" : duree < 40 ? "30–40 s" : duree < 50 ? "40–50 s" : "50–60 s",
        yt_vues: y?.vues ?? null,
        yt_pct: y?.pourcentage_moyen ?? null,
        yt_r3: y?.retention?.a3s ?? null,
        yt_abos: y?.abonnes_gagnes ?? null,
        tt_vues: t?.vues ?? null,
        ig_vues: i?.vues ?? null,
        vues_total: vuesTotal,
        likes_pct: inter((y?.likes ?? 0) + (t?.likes ?? 0) + (i?.likes ?? 0), vuesTotal),
        partages_pct: inter((y?.partages ?? 0) + (t?.partages ?? 0) + (i?.partages ?? 0), vuesTotal),
      };
    });
  const groups = (key: keyof (typeof rows)[number]) => {
    const m = new Map<string, typeof rows>();
    for (const r of rows) m.set(String(r[key]), [...(m.get(String(r[key])) ?? []), r]);
    return [...m.entries()].map(([k, rs]) => ligneGroupe(k, rs));
  };
  const head = ENTETE_GROUPES;
  const today = new Date().toISOString().slice(0, 10);
  const md = `# Rapport de performance — ${today} (${opts.days} derniers jours)

> Chiffres issus de YouTube Analytics et de l'API TikTok. « n/d » = donnée absente (jamais estimée).
> Aucune tendance n'est tirée d'un groupe de moins de 3 vidéos.
> Pour comparer des groupes, lire la médiane : elle ne bouge pas avec un cas isolé (une vidéo à 12 000 vues, un % vu à 258 %),
> alors que la moyenne oui. « n » = nombre de vidéos qui ont la mesure (YouTube Analytics arrive sous 24 à 72 h).

## Par vidéo
| Épisode | Format | Créneau | Durée | Accroche | Vues YT | % vu YT | Rét. 3 s | Abonnés YT | Vues TT | Likes % | Partages % |
|---|---|---|---|---|---|---|---|---|---|---|---|
${rows.map((r) => `| ${r.id} | ${r.format} | ${r.creneau} | ${fmt(r.duree, 0, " s")} | ${r.accroche.slice(0, 50).replace(/\|/g, "/")} | ${fmt(r.yt_vues, 0)} | ${fmt(r.yt_pct, 0, " %")} | ${r.yt_r3 === null ? "n/d" : fmt(r.yt_r3 * 100, 0, " %")} | ${fmt(r.yt_abos, 0)} | ${fmt(r.tt_vues, 0)} | ${fmt(r.likes_pct, 1, " %")} | ${fmt(r.partages_pct, 2, " %")} |`).join("\n") || "| (aucune publication sur la période) |||||||||||"}

## Par format
${head}
${groups("format").join("\n")}

## Par créneau
${head}
${groups("creneau").join("\n")}

## Par type d'accroche
${head}
${groups("type_accroche").join("\n")}

## Par durée
${head}
${groups("tranche").join("\n")}
`;
  const dir = path.join(DATA_DIR, "rapports");
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `${today}.md`);
  fs.writeFileSync(out, md);
  log("ok", "rapport", `${path.relative(ROOT, out)} (${rows.length} vidéo(s))`);
  return out;
}
