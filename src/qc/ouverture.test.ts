/** Ligne éditoriale du 2026-12-08 : ouverture « résultat d'abord », vidéos courtes, plus de « Arrête de scroller ». */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { EpisodeSchema, type Episode } from "../schema/episode";
import { editorialLint } from "./editorial";

const base = (): Episode =>
  EpisodeSchema.parse(JSON.parse(fs.readFileSync(path.join(process.cwd(), "episodes/2026-12-11-1-orca-flotte-agents/episode.json"), "utf8")));
const bloquants = (ep: Episode) => editorialLint(ep).filter((i) => i.bloquant).map((i) => i.message);

test("une vidéo déjà produite (avant le 12/12) garde l'ancienne ligne", () => {
  assert.deepEqual(bloquants(base()), []);
});

test("après le 12/12, l'ancienne ouverture et la longue durée sont refusées", () => {
  const ep = { ...base(), publication_prevue: "2026-12-12T09:00:00+01:00" };
  const m = bloquants(ep).join(" | ");
  assert.match(m, /Ouverture abandonnée/);
  assert.match(m, /Durée estimée/);
});

test("un numéro de version dans l'accroche est refusé", () => {
  const ep = { ...base(), publication_prevue: "2026-12-12T09:00:00+01:00", accroche: "Claude Code 2.1.340 change tout." };
  assert.match(bloquants(ep).join(" | "), /Numéro de version/);
});

test("la 1re scène peut montrer le résultat (capture)", () => {
  const ep = base();
  const brut = JSON.parse(JSON.stringify(ep));
  brut.scenes[0] = { id: "resultat", type: "capture", voix: brut.scenes[0].voix, image: "x.jpg" };
  assert.equal(EpisodeSchema.safeParse(brut).success || !EpisodeSchema.safeParse(brut).error!.issues.some((i) => /première scène/.test(i.message)), true);
  brut.scenes[0] = { id: "t", type: "liste", voix: brut.scenes[0].voix, items: [{ texte: "a" }, { texte: "b" }] };
  assert.ok(EpisodeSchema.safeParse(brut).error!.issues.some((i) => /première scène/.test(i.message)));
});
