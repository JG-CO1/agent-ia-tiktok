/** Viral Intelligence System : bibliothèque, anti-doublons, score, cycle de vie, collecte (API simulée), radar, fiche. Aucun appel réseau. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
process.env.FM_NO_JOURNAL = "1";
import { ajouterConcept, ajouterElement, chargerBase, chargerPerformances, cleCanonique, cleElement, entretenir, type Base } from "./bibliotheque";
import { analyserPerformances, mediane } from "./performances";
import { ecrireRadar, genererFiche, genererRadar } from "./radar";
import { LotSchema, type Concept, type Notes } from "./schema";
import { dynamiqueMesuree, scorer, statutCalcule } from "./score";
import { collecterYouTube, dureeSecondes, formatDepuisTitre, Quota, type ConfigViral } from "./youtube";

const NOW = new Date("2026-12-18T07:00:00Z");
const vide = (): Base => ({ maj: "", elements: {} });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "viral-"));
const notes = (n: number, dyn = n): Notes =>
  Object.fromEntries(["dynamique", "retention", "partage", "compatibilite", "production", "originalite", "timing"].map((k) => [k, { note: k === "dynamique" ? dyn : n, pourquoi: "justification assez longue pour passer" }])) as Notes;

test("clé canonique : même vidéo = même clé, quelle que soit l'adresse", () => {
  assert.equal(cleCanonique("https://www.youtube.com/shorts/AbC123xyz_-?feature=share"), "yt:AbC123xyz_-");
  assert.equal(cleCanonique("https://youtu.be/AbC123xyz_-"), "yt:AbC123xyz_-");
  assert.equal(cleCanonique("https://m.youtube.com/watch?v=AbC123xyz_-&t=3"), "yt:AbC123xyz_-");
  assert.equal(cleCanonique("https://www.tiktok.com/@z01nk5_/video/7718821499397885215?lang=fr"), "tt:7718821499397885215");
  assert.equal(cleCanonique("https://www.tiktok.com/music/boom-clap-7301234567890123456"), "ttson:7301234567890123456");
  assert.equal(cleCanonique("https://virlo.ai/trends/in-this-town-the-monster-dances-first/"), "url:virlo.ai/trends/in-this-town-the-monster-dances-first");
  // deux sons du même classement, ou une technique relevée sur une vidéo, ne prennent pas la clé de la page
  assert.equal(cleElement("son", "https://tokchart.com/trending/US", "Boom Clap"), "son:boom-clap");
  assert.notEqual(cleElement("son", "https://tokchart.com/trending/US", "Autre son"), cleElement("son", "https://tokchart.com/trending/US", "Boom Clap"));
  assert.equal(cleElement("montage", "https://youtu.be/AbC123xyz_-", "Zoom punch sur la chute"), "montage:zoom-punch-sur-la-chute");
  assert.equal(cleElement("video", "https://youtu.be/AbC123xyz_-", "x"), "yt:AbC123xyz_-");
});

test("anti-doublon : un élément revu fusionne ses relevés au lieu d'être recréé", () => {
  const b = vide();
  const e = { type: "video" as const, univers: "roblox" as const, titre: "In this town…", url: "https://youtu.be/AAAAAAAAAAA", plateforme: "youtube" as const, date_publication: "2026-12-15" };
  const r1 = ajouterElement(b, { ...e, releves: [{ date: "2026-12-16T07:00:00Z", source: "https://youtu.be/AAAAAAAAAAA", vues: 100_000 }] }, new Date("2026-12-16T07:00:00Z"));
  const r2 = ajouterElement(b, { ...e, url: "https://www.youtube.com/shorts/AAAAAAAAAAA", releves: [{ date: "2026-12-17T07:00:00Z", source: "https://youtu.be/AAAAAAAAAAA", vues: 400_000 }] }, new Date("2026-12-17T07:00:00Z"));
  assert.equal(r1.nouveau, true);
  assert.equal(r2.nouveau, false);
  assert.equal(Object.keys(b.elements).length, 1);
  assert.equal(b.elements["yt:AAAAAAAAAAA"].releves.length, 2);
  assert.equal(b.elements["yt:AAAAAAAAAAA"].date_decouverte, "2026-12-16");
});

test("score : la dynamique sans aucun chiffre relevé est plafonnée à 4/10", () => {
  const s = scorer(notes(10), { type: "tendance", releves: [], date_publication: undefined }, NOW);
  assert.equal(s.detail.dynamique, 10); // 4/10 × 25
  assert.equal(s.total, 85);
  assert.match(s.alertes.join(), /plafonnée/);
  assert.equal(scorer(notes(10), { type: "video", releves: [{ date: "2026-12-17", source: "https://x.y/z", vues: 3_000_000 }], date_publication: "2026-12-16" }, NOW).total, 100);
});

test("dynamique mesurée : sons par utilisations/jour, vidéos par vues/jour", () => {
  assert.equal(dynamiqueMesuree({ type: "son", releves: [{ date: "2026-12-17", source: "https://t.c/x", utilisations: 99_000, utilisations_jour: 10_000 }] }, NOW), 7);
  assert.equal(dynamiqueMesuree({ type: "video", releves: [{ date: "2026-12-17T07:00:00Z", source: "https://t.c/x", vues: 100_000 }], date_publication: "2026-12-07" }, NOW), 5);
  assert.equal(dynamiqueMesuree({ type: "tendance", releves: [] }, NOW), null);
});

test("cycle de vie : son émergent, saturé, vidéo obsolète", () => {
  const son = (u: number, j: number) => statutCalcule({ type: "son", releves: [{ date: "2026-12-17", source: "https://t.c/x", utilisations: u, utilisations_jour: j }], vu_le: NOW.toISOString() }, NOW);
  assert.equal(son(25_000, 2_500), "emergent");
  assert.equal(son(3_000_000, 68_000), "croissance");
  assert.equal(son(1_000_000, 500), "populaire");
  assert.equal(son(12_000, -225), "sature");
  assert.equal(statutCalcule({ type: "video", releves: [], vu_le: "2026-11-01T00:00:00Z" }, NOW), "obsolete");
});

test("entretien : obsolète depuis plus de 30 jours = archivé, retrouvable", () => {
  const dir = tmp();
  const b = vide();
  ajouterElement(b, { type: "meme", univers: "meme", titre: "Vieux mème", url: "https://knowyourmeme.com/memes/vieux", plateforme: "web" }, new Date("2026-10-01T00:00:00Z"));
  const r = entretenir(b, NOW, dir);
  assert.equal(r.archives, 1);
  assert.equal(Object.keys(b.elements).length, 0);
  assert.ok(fs.existsSync(path.join(dir, "archives", "2026-10.json")));
});

test("lot : un élément sans URL est refusé ; un concept sans source connue aussi ; un titre déjà proposé n'est pas recréé", () => {
  assert.throws(() => LotSchema.parse({ elements: [{ type: "son", univers: "son", titre: "Boom", plateforme: "tiktok" }] }));
  const b = vide();
  ajouterElement(b, { type: "tendance", univers: "roblox", titre: "Monster dances first", url: "https://virlo.ai/trends/in-this-town-the-monster-dances-first", plateforme: "web" }, NOW);
  const c: Record<string, Concept> = {};
  const concept = {
    source_cle: "url:virlo.ai/trends/in-this-town-the-monster-dances-first",
    variante: "A" as const,
    format: "humour_C" as const,
    titre: "Dans ma ville, le monstre danse en premier",
    accroche: "Dans ma ville, le monstre danse en premier…",
    deroulement: ["une", "deux", "trois"],
    chute: "la chute",
    question_finale: "Et vous ?",
    mecanisme_viral: "défi de danse sous menace absurde",
    ne_pas_reprendre: ["la musique accélérée de la référence"],
  };
  assert.throws(() => ajouterConcept(c, { ...concept, source_cle: "url:inconnu" }, b, NOW));
  const r1 = ajouterConcept(c, concept, b, NOW);
  const r2 = ajouterConcept(c, { ...concept, variante: "B" }, b, NOW);
  assert.equal(r1.nouveau, true);
  assert.equal(r2.nouveau, false);
  assert.match(r2.alerte ?? "", /déjà proposé/);
  assert.throws(() => ajouterConcept(c, { ...concept, titre: "Autre titre assez long", ne_pas_reprendre: [] }, b, NOW));
});

test("collecte YouTube (API simulée) : filtre les non-Shorts et les faibles, suit nos vidéos, respecte le budget", async () => {
  const dir = tmp();
  const appels: string[] = [];
  const fetcher = (async (u: string) => {
    const url = new URL(u);
    appels.push(url.pathname.split("/").at(-1)!);
    const corps = (() => {
      switch (url.pathname.split("/").at(-1)) {
        case "search":
          return { items: [{ id: { videoId: "SHORTviral1" } }, { id: { videoId: "LONGvideo11" } }, { id: { videoId: "SHORTfaible" } }] };
        case "videos": {
          const tous: Record<string, unknown> = {
            SHORTviral1: { id: "SHORTviral1", snippet: { title: "In this town you can't cry", channelTitle: "Créa", publishedAt: "2026-12-16T10:00:00Z" }, statistics: { viewCount: "900000", likeCount: "50000", commentCount: "900" }, contentDetails: { duration: "PT1M12S" } },
            LONGvideo11: { id: "LONGvideo11", snippet: { title: "Long", channelTitle: "X", publishedAt: "2026-12-16T10:00:00Z" }, statistics: { viewCount: "5000000" }, contentDetails: { duration: "PT12M" } },
            SHORTfaible: { id: "SHORTfaible", snippet: { title: "Faible", channelTitle: "Y", publishedAt: "2026-12-10T10:00:00Z" }, statistics: { viewCount: "800" }, contentDetails: { duration: "PT40S" } },
            NOTRE00001: { id: "NOTRE00001", snippet: { title: "Règle n°13 de la ville : …", channelTitle: "histoire-roblox", publishedAt: "2026-12-17T10:00:00Z" }, statistics: { viewCount: "2100" }, contentDetails: { duration: "PT1M15S" } },
          };
          return { items: (url.searchParams.get("id") ?? "").split(",").map((i) => tous[i]).filter(Boolean) };
        }
        case "channels":
          return { items: [{ id: "UCnotre", snippet: { title: "histoire-roblox" }, contentDetails: { relatedPlaylists: { uploads: "UUnotre" } } }] };
        case "playlistItems":
          return { items: [{ contentDetails: { videoId: "NOTRE00001" }, snippet: { title: "Règle n°13 de la ville : …" } }] };
      }
      return {};
    })();
    return new Response(JSON.stringify(corps), { status: 200 });
  }) as typeof fetch;
  const config: ConfigViral = {
    youtube: { budget_unites: 250, fenetre_jours: 7, min_vues: 20_000, min_vues_par_jour: 5_000, suivi_jours: 14, max_par_requete: 25, requetes: [1, 2, 3].map((i) => ({ univers: "roblox" as const, q: `q${i}`, langue: "en", region: "US" })) },
    notre_chaine: { titre: "histoire-roblox", handles: ["@histoire-roblox"], titres_temoins: ["R[èe]gle n°\\s?\\d+ de la ville"] },
    sources_web: {},
  };
  const bilan = await collecterYouTube({ config, dir, maintenant: NOW, ctx: { fetcher, auth: async () => ({ key: "test" }), quota: new Quota(250) } });
  assert.equal(bilan.requetes_faites, 2); // 3e recherche refusée par le budget (250 unités)
  assert.match(bilan.erreurs.join(), /budget/);
  const base = chargerBase(dir);
  assert.deepEqual(Object.keys(base.elements), ["yt:SHORTviral1"]);
  assert.equal(base.elements["yt:SHORTviral1"].releves[0].vues, 900_000);
  const perf = chargerPerformances(dir);
  assert.equal(perf.length, 1);
  assert.equal(perf[0].format, "regle_B");
  assert.ok(fs.existsSync(path.join(dir, "notre-chaine.json")));
  assert.ok(bilan.unites <= 250);
});

test("radar : sections présentes, anti-répétition sur 7 jours, un radar automatique n'écrase jamais un complet", () => {
  const dir = tmp();
  const b = vide();
  const r = ajouterElement(b, { type: "video", univers: "roblox", titre: "Hit", url: "https://youtu.be/HHHHHHHHHHH", plateforme: "youtube", date_publication: "2026-12-16", releves: [{ date: "2026-12-17T07:00:00Z", source: "https://youtu.be/HHHHHHHHHHH", vues: 500_000 }] }, NOW);
  const auto = genererRadar(b, {}, [], { date: "2026-12-18", complet: false, maintenant: NOW });
  for (const s of ["TOP 5 — TENDANCES ROBLOX", "TOP 5 — TENDANCES HUMOUR", "TOP 5 — SONS ET AUDIOS", "TOP 3 — NOUVEAUX FORMATS DE MONTAGE", "TOP 3 — OPPORTUNITÉS"]) assert.match(auto.markdown, new RegExp(s));
  assert.match(auto.markdown, /500 000 vues/);
  b.elements[r.cle].proposes = ["2026-12-16"];
  assert.equal(genererRadar(b, {}, [], { date: "2026-12-18", complet: true, maintenant: NOW }).proposes.length, 0);
  assert.ok(ecrireRadar("# VIRAL RADAR\nRadar **complet**", "2026-12-18", true, dir));
  assert.equal(ecrireRadar("# auto", "2026-12-18", false, dir), null);
});

test("fiche : référence, mécanisme, ne pas reprendre et règles de fond", () => {
  const b = vide();
  ajouterElement(b, { type: "video", univers: "humour", titre: "Ref", url: "https://youtu.be/RRRRRRRRRRR", plateforme: "youtube" }, NOW);
  const c = { id: "x-a", source_cle: "yt:RRRRRRRRRRR", variante: "A", format: "humour_C", titre: "Titre", accroche: "Dans ma ville…", deroulement: ["a", "b", "c"], chute: "chute", question_finale: "Et vous ?", mecanisme_viral: "escalade absurde", sons_suggeres: [], montage: [], ne_pas_reprendre: ["les dialogues"], mecanismes: [], cree_le: "2026-12-18", statut: "propose" } as Concept;
  const f = genererFiche(c, b.elements["yt:RRRRRRRRRRR"], b);
  assert.match(f, /youtu\.be\/RRRRRRRRRRR/);
  assert.match(f, /Ne PAS reprendre[\s\S]*les dialogues/);
  assert.match(f, /rendu 100 % local/);
});

test("performances : médianes par format et par mécanisme, dernier relevé seulement", () => {
  assert.equal(mediane([1, 3, 2, 100]), 2.5);
  const a = analyserPerformances([
    { video: "mer", url: "https://youtu.be/m", format: "histoire_A", mecanismes: ["parent_disparu"], vues: 1000, releve_le: "2026-12-13", source: "test" },
    { video: "mer", url: "https://youtu.be/m", format: "histoire_A", mecanismes: ["parent_disparu"], vues: 72_577, releve_le: "2026-12-15", source: "test" },
    { video: "radar", url: "https://youtu.be/r", format: "humour_C", mecanismes: ["humour_autorite"], vues: 1_351, releve_le: "2026-12-15", source: "test" },
  ]);
  assert.equal(a.videos, 2);
  assert.equal(a.par_mecanisme[0].nom, "parent_disparu");
  assert.equal(a.par_mecanisme[0].mediane, 72_577);
});

test("notre chaîne : une homonyme ou un identifiant @ d'une autre chaîne est refusé ; seule la chaîne qui a NOS titres est retenue", async () => {
  const dir = tmp();
  const fetcher = (async (u: string) => {
    const url = new URL(u);
    const r = url.pathname.split("/").at(-1);
    const ch = (id: string, title: string) => ({ items: [{ id, snippet: { title }, contentDetails: { relatedPlaylists: { uploads: `UU${id}` } } }] });
    const corps =
      r === "channels" ? (url.searchParams.get("forHandle") ? ch("UCautre", "Berry Roblox") : ch(url.searchParams.get("id")!, "histoire-roblox"))
      : r === "search" ? { items: [{ id: { channelId: "UCfaux" }, snippet: { title: "Histoire Roblox" } }, { id: { channelId: "UCbon" }, snippet: { title: "histoire-roblox" } }] }
      : r === "playlistItems" ? { items: url.searchParams.get("playlistId") === "UUUCbon" ? [{ snippet: { title: "Règle n°12 de la ville : siffler" }, contentDetails: { videoId: "v1" } }] : [{ snippet: { title: "Mon histoire de 2025" }, contentDetails: { videoId: "v2" } }] }
      : { items: [] };
    return new Response(JSON.stringify(corps), { status: 200 });
  }) as typeof fetch;
  const { collecterNosVideos } = await import("./youtube");
  const cfg: ConfigViral = { youtube: { budget_unites: 500, fenetre_jours: 7, min_vues: 1, min_vues_par_jour: 1, suivi_jours: 14, max_par_requete: 5, requetes: [] }, notre_chaine: { titre: "histoire-roblox", handles: ["@histoire-roblox"], titres_temoins: ["R[èe]gle n°\\s?\\d+ de la ville"] }, sources_web: {} };
  await collecterNosVideos({ quota: new Quota(500), fetcher, auth: async () => ({ key: "k" }) }, cfg, NOW, dir);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, "notre-chaine.json"), "utf8")).id, "UCbon");
});

test("utilitaires YouTube", () => {
  assert.equal(dureeSecondes("PT1M12S"), 72);
  assert.equal(dureeSecondes("PT2H"), 7200);
  assert.equal(formatDepuisTitre("Règle n°12 de la ville : siffler", 70), "regle_B");
  assert.equal(formatDepuisTitre("Dans ma ville, il est interdit…", 75), "histoire_A");
  assert.equal(formatDepuisTitre("La vie de Messi", 600), "longue");
});
