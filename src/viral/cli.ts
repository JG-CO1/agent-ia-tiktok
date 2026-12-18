/** Sous-commandes `npm run fm -- viral …` (Viral Intelligence System, docs/VIRAL.md). */
import fs from "node:fs";
import path from "node:path";
import { FmError, log } from "../lib/log";
import { ROOT } from "../lib/paths";
import {
  ajouterConcept,
  ajouterElement,
  ajouterPerformance,
  chargerBase,
  chargerConcepts,
  chargerPerformances,
  chercher,
  entretenir,
  sauverBase,
  sauverConcepts,
  sauverPerformances,
  VIRAL_DIR,
} from "./bibliotheque";
import { analyserPerformances, etiqueter, performancesMarkdown } from "./performances";
import { lireMecanismes } from "./youtube";
import { ecrireRadar, genererFiche, genererRadar } from "./radar";
import { LotSchema } from "./schema";
import { scorer } from "./score";

type Flags = Record<string, string | boolean>;

export const AIDE_VIRAL = `
  Viral Intelligence System (histoire-roblox) — docs/VIRAL.md
    viral collecte [--budget 1600]       Collecte YouTube (Shorts récents par univers + suivi + nos Shorts) -> data/viral/
    viral radar [--complet] [--date J]   Écrit le Viral Radar du jour (data/viral/radar/<date>.md)
    viral ajout <lot.json>               Ajoute éléments / concepts / performances (validés, dédoublonnés)
    viral fiche <concept-id>             Fiche de production pour le créateur (data/viral/fiches/<id>.md)
    viral produit <concept-id> --video <dossier|url>   Marque un concept comme produit
    viral cherche "<texte>" [--univers roblox|humour|son|montage|meme] [--type son|video|…] [--archives]
    viral sons [--categorie humoristique|reaction|surprise|malaise|dramatique|transition|musique_tendance|meme_audio|bruitage]
    viral perf [--depuis AAAA-MM-JJ]     Ce qui marche chez nous (médianes par format et par mécanisme)
    viral etat                           Résumé de la bibliothèque
    viral entretien                      Statuts, obsolètes, archivage (fait aussi par « collecte »)
`;

const jour = () => new Date().toISOString().slice(0, 10);

export async function viral(args: string[], flags: Flags): Promise<void> {
  const [sous, ...reste] = args;
  switch (sous) {
    case undefined:
    case "aide":
      console.log(AIDE_VIRAL);
      return;
    case "collecte": {
      const { collecterYouTube, chargerConfig } = await import("./youtube");
      const cfg = chargerConfig();
      if (flags.budget) cfg.youtube.budget_unites = Number(flags.budget);
      const bilan = await collecterYouTube({ config: cfg });
      const base = chargerBase();
      const ent = entretenir(base);
      sauverBase(base);
      if (ent.obsoletes || ent.archives) log("info", "viral", `${ent.obsoletes} élément(s) devenus obsolètes, ${ent.archives} archivé(s)`);
      // Rien lu du tout = panne réelle (clé, jeton, quota) : on échoue pour que le workflow le signale
      if (bilan.requetes_faites === 0 && bilan.vues_lues === 0) throw new FmError(`collecte vide : ${bilan.erreurs.join(" | ") || "aucune réponse"}`, "viral");
      return;
    }
    case "radar": {
      const date = typeof flags.date === "string" ? flags.date : jour();
      const complet = Boolean(flags.complet);
      const base = chargerBase();
      const concepts = chargerConcepts();
      let journal: string | undefined;
      try {
        journal = fs.readFileSync(path.join(VIRAL_DIR, "journal.jsonl"), "utf8").trim().split("\n").at(-1);
      } catch {
        /* pas encore de collecte */
      }
      const { markdown, proposes } = genererRadar(base, concepts, etiqueter(chargerPerformances(), lireMecanismes(VIRAL_DIR)), { date, complet, journal });
      const f = ecrireRadar(markdown, date, complet);
      if (!f) {
        log("info", "viral", `radar complet déjà écrit pour ${date} : le radar automatique ne l'écrase pas`);
        return;
      }
      if (complet) {
        for (const c of proposes) base.elements[c].proposes = [...new Set([...(base.elements[c].proposes ?? []), date])];
        sauverBase(base);
      }
      log("ok", "viral", `radar ${complet ? "complet" : "automatique"} → ${path.relative(ROOT, f)} (${proposes.length} éléments)`);
      return;
    }
    case "ajout": {
      const fichier = reste[0];
      if (!fichier) throw new FmError("viral ajout <lot.json>", "viral");
      const lot = LotSchema.parse(JSON.parse(fs.readFileSync(fichier, "utf8")));
      const base = chargerBase();
      const concepts = chargerConcepts();
      let perf = chargerPerformances();
      const res: string[] = [];
      for (const e of lot.elements) {
        const r = ajouterElement(base, e);
        const s = r.element.notes ? scorer(r.element.notes, r.element) : null;
        res.push(`${r.nouveau ? "NOUVEAU " : "DÉJÀ VU "} ${r.cle}  ${r.element.statut}${s ? `  ${s.total}/100${s.alertes.length ? `  ⚠ ${s.alertes.join(" ; ")}` : ""}` : ""}`);
      }
      for (const c of lot.concepts) {
        const r = ajouterConcept(concepts, c, base);
        res.push(`${r.nouveau ? "CONCEPT " : "CONCEPT EXISTANT "} ${r.id}${r.alerte ? `  ⚠ ${r.alerte}` : ""}`);
      }
      for (const p of lot.performances) perf = ajouterPerformance(perf, p);
      sauverBase(base);
      sauverConcepts(concepts);
      if (lot.performances.length) sauverPerformances(perf);
      console.log(res.join("\n"));
      log("ok", "viral", `${lot.elements.length} élément(s), ${lot.concepts.length} concept(s), ${lot.performances.length} performance(s) traités`);
      return;
    }
    case "fiche": {
      const id = reste[0];
      const concepts = chargerConcepts();
      const c = id ? concepts[id] : undefined;
      if (!c) throw new FmError(`concept inconnu : ${id ?? "(aucun)"} (voir data/viral/concepts.json)`, "viral");
      const base = chargerBase();
      const f = path.join(VIRAL_DIR, "fiches", `${c.id}.md`);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, genererFiche(c, base.elements[c.source_cle], base));
      concepts[c.id] = { ...c, statut: c.statut === "produit" ? "produit" : "selectionne", fiche: path.relative(ROOT, f) };
      sauverConcepts(concepts);
      log("ok", "viral", `fiche → ${path.relative(ROOT, f)}`);
      return;
    }
    case "produit": {
      const concepts = chargerConcepts();
      const c = concepts[reste[0] ?? ""];
      if (!c || typeof flags.video !== "string") throw new FmError("viral produit <concept-id> --video <dossier|url>", "viral");
      concepts[c.id] = { ...c, statut: "produit", video: flags.video };
      sauverConcepts(concepts);
      log("ok", "viral", `${c.id} marqué produit (${flags.video})`);
      return;
    }
    case "cherche": {
      const r = chercher(chargerBase(), reste.join(" "), { univers: flags.univers as string, type: flags.type as string, archives: Boolean(flags.archives) });
      console.table(r.slice(0, 30).map((e) => ({ cle: e.cle, type: e.type, statut: e.statut, score: e.score ?? "", titre: e.titre.slice(0, 60), url: e.url })));
      return;
    }
    case "sons": {
      const sons = Object.values(chargerBase().elements).filter((e) => e.type === "son" && (!flags.categorie || e.categorie_son === flags.categorie));
      console.table(sons.map((e) => ({ categorie: e.categorie_son ?? "", statut: e.statut, titre: e.titre.slice(0, 50), contexte: (e.contexte_usage ?? "").slice(0, 50), usage: (e.usage_autorise ?? "").slice(0, 40), url: e.url })));
      return;
    }
    case "perf": {
      console.log(performancesMarkdown(analyserPerformances(etiqueter(chargerPerformances(), lireMecanismes(VIRAL_DIR)), { depuis: typeof flags.depuis === "string" ? flags.depuis : undefined })));
      return;
    }
    case "etat": {
      const base = chargerBase();
      const els = Object.values(base.elements);
      const compte = (f: (e: (typeof els)[number]) => string) => els.reduce<Record<string, number>>((a, e) => ((a[f(e)] = (a[f(e)] ?? 0) + 1), a), {});
      const concepts = Object.values(chargerConcepts());
      console.log(`Bibliothèque : ${els.length} éléments (maj ${base.maj || "jamais"})`);
      console.log("  par univers :", compte((e) => e.univers));
      console.log("  par type    :", compte((e) => e.type));
      console.log("  par statut  :", compte((e) => e.statut));
      console.log(`Concepts : ${concepts.length}`, concepts.reduce<Record<string, number>>((a, c) => ((a[c.statut] = (a[c.statut] ?? 0) + 1), a), {}));
      console.log(`Performances : ${chargerPerformances().length} relevé(s)`);
      return;
    }
    case "entretien": {
      const base = chargerBase();
      const r = entretenir(base);
      sauverBase(base);
      log("ok", "viral", `${r.obsoletes} obsolète(s), ${r.archives} archivé(s)`);
      return;
    }
    default:
      throw new FmError(`sous-commande viral inconnue : ${sous ?? "(aucune)"}\n${AIDE_VIRAL}`, "viral");
  }
}
