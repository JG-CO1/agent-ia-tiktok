/** Méthode des 5 accroches (ecrire-episode §2) : trace écrite par `fm hook --episode`, exigée par `fm valider` et `fm qc`. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { EpisodeSchema, type Episode } from "../schema/episode";
import { ACCROCHES_DEPUIS, controleAccroches, traceAccroches } from "./accroches";

const base = (): Episode =>
  EpisodeSchema.parse(JSON.parse(fs.readFileSync(path.join(process.cwd(), "episodes/2026-12-11-1-orca-flotte-agents/episode.json"), "utf8")));
const apres = (): Episode => ({ ...base(), publication_prevue: `${ACCROCHES_DEPUIS}T09:00:00+01:00` });
const bloquants = (ep: Episode, trace: unknown) => controleAccroches(ep, trace).filter((i) => i.bloquant).map((i) => i.message).join(" | ");
const cinq = (ep: Episode) => [ep.accroche, "Ton code se relit pendant que tu dors.", "Claude Code a maintenant une flotte d'agents.", "Tu codes encore avec un seul agent ?", "Avant un agent, maintenant dix en parallèle."];

test("une vidéo publiée avant la date d'entrée en vigueur n'est pas concernée", () => {
  assert.equal(bloquants(base(), null), "");
});

test("sans trace des 5 accroches, la validation est refusée avec la commande à lancer", () => {
  const m = bloquants(apres(), null);
  assert.match(m, /5 accroches/);
  assert.match(m, /fm -- hook --episode/);
});

test("la trace écrite par fm hook --episode passe, accroche retenue comprise", () => {
  const ep = apres();
  assert.equal(bloquants(ep, traceAccroches(cinq(ep))), "");
});

test("moins de 5 candidates distinctes : refus", () => {
  const ep = apres();
  const t = traceAccroches([ep.accroche, ep.accroche, "Ton code se relit pendant que tu dors.", "Tu codes encore avec un seul agent ?", "Tu codes encore avec un seul agent ?"]);
  assert.match(bloquants(ep, t), /3 accroches distinctes/);
});

test("l'accroche retenue doit faire partie des candidates notées", () => {
  const ep = apres();
  const t = traceAccroches(cinq(ep).slice(1).concat("Une autre phrase sans rapport du tout."));
  assert.match(bloquants(ep, t), /pas parmi les candidates/);
});

test("astérisques, casse et espaces ne comptent pas pour retrouver l'accroche retenue", () => {
  const ep = { ...apres(), accroche: "Ton code se *relit*  pendant que tu dors." };
  const t = traceAccroches(cinq(apres()));
  assert.equal(bloquants(ep, t), "");
});

test("une accroche retenue qui promet des gains est refusée même si elle a été notée", () => {
  const ep = { ...apres(), accroche: "Gagne 5 000 € par mois avec Claude." };
  const t = traceAccroches([ep.accroche, ...cinq(apres()).slice(1)]);
  assert.match(bloquants(ep, t), /gains/);
});

test("trace illisible : refus", () => {
  assert.match(bloquants(apres(), { candidates: "pas une liste" }), /illisible/);
});
