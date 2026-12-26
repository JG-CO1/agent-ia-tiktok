import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { actionRevue, dateAProduire, heuresDesCreneaux, instant, journeeATerminer, jourEtHeure, passages, planRelais, plusJours, revueAFaire } from "./horloge.mjs";

const tz = "Europe/Paris";
const config = {
  fuseau: tz,
  avance_production_jours: 3,
  creneaux: { matin: "09:00", midi: "13:00", soir: "19:00" },
  horaires: {
    youtube: { matin: "08:15", midi: "14:15", soir: "18:15" },
    tiktok: { matin: "08:15", midi: "14:15", soir: "18:15" },
    instagram: { matin: "08:15", midi: "14:15", soir: "18:15" },
  },
};
const paris = (iso) => new Date(iso); // les dates des tests portent leur décalage (+01:00 l'hiver, +02:00 l'été)

test("jour, heure et instant dans le fuseau de la chaîne", () => {
  assert.deepEqual(jourEtHeure(paris("2026-12-03T23:30:00Z"), tz), { jour: "2026-12-04", heure: 0 });
  assert.equal(plusJours("2026-12-30", 3), "2027-01-02");
  assert.equal(new Date(instant("2026-12-04", "08:15", tz)).toISOString(), "2026-12-04T07:15:00.000Z");
  assert.equal(new Date(instant("2026-07-04", "08:15", tz)).toISOString(), "2026-07-04T06:15:00.000Z"); // heure d'été
  assert.equal(new Date(instant("2027-03-28", "08:15", tz)).toISOString(), "2027-03-28T06:15:00.000Z"); // jour du passage à l'heure d'été
});

test("production sans date : règle de base quand rien ne manque", () => {
  const plein = () => false;
  const base = { fuseau: tz, avance: 3, estVide: plein };
  assert.equal(dateAProduire({ ...base, maintenant: paris("2026-12-03T15:10:00+01:00") }), "2026-12-06"); // après midi : J+3
  assert.equal(dateAProduire({ ...base, maintenant: paris("2026-12-04T02:10:00+01:00") }), "2026-12-06"); // avant midi : J+2, la même journée
  assert.equal(dateAProduire({ ...base, avance: 1, maintenant: paris("2026-12-03T15:10:00+01:00") }), "2026-12-04");
  assert.equal(dateAProduire({ ...base, avance: 1, maintenant: paris("2026-12-04T02:10:00+01:00") }), "2026-12-04");
  assert.equal(dateAProduire({ ...base, avance: 0, maintenant: paris("2026-12-04T02:10:00+01:00") }), "2026-12-04"); // jamais la veille
});

test("production sans date : une journée vide plus proche passe d'abord", () => {
  // Cas réel du 3/12/2026 à 17 h 30 : 4 et 5/12 vides (limite d'usage Claude), 6/12 pas encore produit.
  const vides = new Set(["2026-12-04", "2026-12-05", "2026-12-06"]);
  const args = { fuseau: tz, avance: 3, estVide: (d) => vides.has(d) };
  assert.equal(dateAProduire({ ...args, maintenant: paris("2026-12-03T17:30:00+01:00") }), "2026-12-04");
  vides.delete("2026-12-04");
  assert.equal(dateAProduire({ ...args, maintenant: paris("2026-12-03T23:42:00+01:00") }), "2026-12-05");
  vides.delete("2026-12-05");
  assert.equal(dateAProduire({ ...args, maintenant: paris("2026-12-04T05:38:00+01:00") }), "2026-12-06");
});

test("production sans date : aujourd'hui n'est rattrapé qu'avant 6 h", () => {
  const args = { fuseau: tz, avance: 3, estVide: (d) => d === "2026-12-04" };
  assert.equal(dateAProduire({ ...args, maintenant: paris("2026-12-04T05:59:00+01:00") }), "2026-12-04");
  assert.equal(dateAProduire({ ...args, maintenant: paris("2026-12-04T06:00:00+01:00") }), "2026-12-06"); // trop tard pour 8 h 15
  assert.equal(dateAProduire({ ...args, maintenant: paris("2026-12-04T15:10:00+01:00") }), "2026-12-07");
});

test("relais : les passages sont les créneaux (1 min avant) et leur suivi (45 min après)", () => {
  assert.deepEqual(heuresDesCreneaux(config), ["08:15", "14:15", "18:15"]);
  assert.deepEqual(heuresDesCreneaux({ creneaux: config.creneaux }), ["09:00", "13:00", "19:00"]);
  const duJour = passages(config, paris("2026-12-04T12:00:00+01:00"))
    .filter((p) => new Date(p.t).toISOString().startsWith("2026-12-04"))
    .map((p) => `${new Date(p.t).toISOString().slice(11, 16)}${p.creneau ? " créneau" : " suivi"}`);
  assert.deepEqual(duJour, ["07:14 créneau", "08:00 suivi", "13:14 créneau", "14:00 suivi", "17:14 créneau", "18:00 suivi"]);
});

test("relais : attend le prochain passage, sans dépasser 5 h", () => {
  // 18 h 20 : prochain passage = suivi de 19 h (publication seule)
  let p = planRelais(config, paris("2026-12-03T18:20:00+01:00"), paris("2026-12-03T18:14:05+01:00").getTime());
  assert.deepEqual(p, { rattrapage: false, attente: 2400, publier: true, produire: false, prochain: "2026-12-03T18:00:00.000Z" });
  // 19 h 01 : prochain passage à 8 h 14 demain, trop loin -> 5 h d'attente puis simple relance
  p = planRelais(config, paris("2026-12-03T19:01:00+01:00"), paris("2026-12-03T19:00:03+01:00").getTime());
  assert.deepEqual(p, { rattrapage: false, attente: 18000, publier: false, produire: false, prochain: "2026-12-04T07:14:00.000Z" });
  // 5 h 01 : 8 h 14 est à moins de 5 h -> on y va, avec la production (c'est un créneau)
  p = planRelais(config, paris("2026-12-04T05:01:00+01:00"), paris("2026-12-03T19:00:03+01:00").getTime());
  assert.deepEqual(p, { rattrapage: false, attente: 11580, publier: true, produire: true, prochain: "2026-12-04T07:14:00.000Z" });
  // passage imminent : jamais moins d'une minute d'attente (pas de boucle rapide)
  p = planRelais(config, paris("2026-12-04T08:13:50+01:00"), paris("2026-12-03T19:00:03+01:00").getTime());
  assert.equal(p.attente, 60);
  assert.equal(p.publier, true);
});

test("relais : au démarrage, un passage manqué depuis le dernier run est rattrapé", () => {
  // chaîne arrêtée dans la nuit, réamorcée à 9 h 30 : le créneau de 8 h 15 et son suivi n'ont pas eu de passage
  assert.equal(planRelais(config, paris("2026-12-04T09:30:00+01:00"), paris("2026-12-03T19:00:03+01:00").getTime()).rattrapage, true);
  // un passage a déjà eu lieu après le dernier moment prévu (même 2 s « avant » : écart d'horloge toléré)
  assert.equal(planRelais(config, paris("2026-12-04T09:30:00+01:00"), paris("2026-12-04T08:59:58+01:00").getTime()).rattrapage, false);
  assert.equal(planRelais(config, paris("2026-12-04T09:30:00+01:00"), paris("2026-12-04T09:05:00+01:00").getTime()).rattrapage, false);
  // dernier run inconnu : on lance, par prudence
  assert.equal(planRelais(config, paris("2026-12-04T09:30:00+01:00"), null).rattrapage, true);
  // rien de prévu depuis plus de 12 h (ex. horaires regroupés le matin) : pas de rattrapage tardif
  const matin = { fuseau: tz, horaires: { tiktok: { matin: "08:15" } } };
  assert.equal(planRelais(matin, paris("2026-12-04T22:00:00+01:00"), null).rattrapage, false);
});

// ───────────────────────────── Envoi en revue (Production) ─────────────────────────────

test("revue : en mode autonome, une vidéo restée « en_revue » est à approuver de nouveau, sans la renvoyer", () => {
  // constaté le 7/12/2026 : YouTube répond 503 pendant l'approbation automatique, la vidéo du 10/12 à 8 h 15 reste « en_revue »
  assert.equal(actionRevue({ statut: "en_revue", publiable: true, mode: "autonome" }), "approuver");
});

test("revue : en mode « approbation », une vidéo « en_revue » attend la décision du propriétaire", () => {
  assert.equal(actionRevue({ statut: "en_revue", publiable: true, mode: "approbation" }), null);
});

test("revue : une vidéo prête et jamais envoyée est à envoyer, si son contrôle qualité est publiable", () => {
  assert.equal(actionRevue({ statut: "qc_ok", publiable: true, mode: "autonome" }), "envoyer");
  assert.equal(actionRevue({ statut: "qc_ok", publiable: true, mode: "approbation" }), "envoyer");
  assert.equal(actionRevue({ statut: "qc_ok", publiable: false, mode: "autonome" }), null);
});

test("revue : une vidéo déjà programmée, publiée, rejetée ou pas finie n'est ni renvoyée ni approuvée", () => {
  for (const statut of ["approuve", "programme", "publie", "rejete", "rendu", "voix", "brouillon"]) {
    assert.equal(actionRevue({ statut, publiable: true, mode: "autonome" }), null, statut);
  }
});

/** Dépôt temporaire : un dossier par épisode, avec son statut et, s'il est donné, le verdict du contrôle qualité. */
function depotTemporaire(episodes) {
  const racine = mkdtempSync(join(tmpdir(), "fm-revue-"));
  for (const [id, { statut, publiable }] of Object.entries(episodes)) {
    mkdirSync(join(racine, "episodes", id), { recursive: true });
    if (statut) writeFileSync(join(racine, "episodes", id, "episode.json"), JSON.stringify({ id, statut }));
    if (publiable !== undefined) writeFileSync(join(racine, "episodes", id, "qc.json"), JSON.stringify({ publiable }));
  }
  return racine;
}

test("revue : la liste d'une journée ne garde que les vidéos à envoyer ou à approuver, dans l'ordre des créneaux", () => {
  // la journée du 10/12/2026 telle qu'elle est restée après l'erreur 503, plus une vidéo prête jamais envoyée
  const racine = depotTemporaire({
    "2026-12-10-3-claude-enterprise-file-checks": { statut: "qc_ok", publiable: true },
    "2026-12-10-1-walle-nettoyage-agents": { statut: "en_revue", publiable: true },
    "2026-12-10-2-blueprint-visites-3d-service": { statut: "programme", publiable: true },
    "2026-12-10-3-claude-code-2-1-337-skill-arriere-plan": { statut: "rejete" },
    "2026-12-10-2-dossier-sans-episode": {},
    "2026-12-11-1-autre-journee": { statut: "qc_ok", publiable: true },
  });
  try {
    assert.deepEqual(revueAFaire("2026-12-10", "autonome", racine), [
      { id: "2026-12-10-1-walle-nettoyage-agents", action: "approuver" },
      { id: "2026-12-10-3-claude-enterprise-file-checks", action: "envoyer" },
    ]);
    assert.deepEqual(revueAFaire("2026-12-10", "approbation", racine), [{ id: "2026-12-10-3-claude-enterprise-file-checks", action: "envoyer" }]);
  } finally {
    rmSync(racine, { recursive: true, force: true });
  }
});

test("revue : une vidéo prête dont le contrôle qualité manque ou n'est pas publiable n'est pas envoyée", () => {
  const racine = depotTemporaire({
    "2026-12-10-1-sans-controle": { statut: "qc_ok" },
    "2026-12-10-2-controle-refuse": { statut: "qc_ok", publiable: false },
  });
  try {
    assert.deepEqual(revueAFaire("2026-12-10", "autonome", racine), []);
  } finally {
    rmSync(racine, { recursive: true, force: true });
  }
});

test("revue : une journée sans épisode, ou un dépôt sans dossier d'épisodes, ne demande rien", () => {
  const racine = depotTemporaire({ "2026-12-09-1-la-veille": { statut: "en_revue", publiable: true } });
  const vide = mkdtempSync(join(tmpdir(), "fm-revue-vide-"));
  try {
    assert.deepEqual(revueAFaire("2026-12-10", "autonome", racine), []);
    assert.deepEqual(revueAFaire("2026-12-10", "autonome", vide), []);
  } finally {
    rmSync(racine, { recursive: true, force: true });
    rmSync(vide, { recursive: true, force: true });
  }
});

test("revue : la commande écrit « action identifiant », une ligne par vidéo, avec le mode lu dans config/chaine.json", () => {
  const racine = depotTemporaire({
    "2026-12-10-1-walle-nettoyage-agents": { statut: "en_revue", publiable: true },
    "2026-12-10-2-blueprint-visites-3d-service": { statut: "programme", publiable: true },
    "2026-12-10-3-claude-enterprise-file-checks": { statut: "qc_ok", publiable: true },
  });
  const script = fileURLToPath(new URL("./horloge.mjs", import.meta.url));
  const lancer = (mode) => {
    mkdirSync(join(racine, "config"), { recursive: true });
    writeFileSync(join(racine, "config", "chaine.json"), JSON.stringify({ publication: { mode } }));
    return execFileSync(process.execPath, [script, "revue", "2026-12-10"], { cwd: racine, encoding: "utf8" });
  };
  try {
    assert.equal(lancer("autonome"), "approuver 2026-12-10-1-walle-nettoyage-agents\nenvoyer 2026-12-10-3-claude-enterprise-file-checks\n");
    assert.equal(lancer("approbation"), "envoyer 2026-12-10-3-claude-enterprise-file-checks\n");
  } finally {
    rmSync(racine, { recursive: true, force: true });
  }
});

test("revue : la commande n'écrit rien quand la journée ne demande rien, et refuse une date mal formée", () => {
  const racine = depotTemporaire({ "2026-12-10-2-blueprint-visites-3d-service": { statut: "programme", publiable: true } });
  mkdirSync(join(racine, "config"), { recursive: true });
  writeFileSync(join(racine, "config", "chaine.json"), JSON.stringify({ publication: { mode: "autonome" } }));
  const script = fileURLToPath(new URL("./horloge.mjs", import.meta.url));
  try {
    assert.equal(execFileSync(process.execPath, [script, "revue", "2026-12-10"], { cwd: racine, encoding: "utf8" }), "");
    assert.throws(() => execFileSync(process.execPath, [script, "revue", "demain"], { cwd: racine, encoding: "utf8", stdio: "pipe" }), /Usage/);
    assert.throws(() => execFileSync(process.execPath, [script, "revue"], { cwd: racine, encoding: "utf8", stdio: "pipe" }), /Usage/);
  } finally {
    rmSync(racine, { recursive: true, force: true });
  }
});

// ───────────────────────────── Journée à terminer ─────────────────────────────

test("à terminer : épisodes écrits mais aucune vidéo prête (quota de voix vide), même si le bilan existe", () => {
  // constaté le 25/12/2026 : ElevenLabs à 0 crédit, bilan écrit, les passages suivants s'arrêtaient sans rien reprendre
  const racine = depotTemporaire({
    "2026-12-28-1-a": { statut: "redige" },
    "2026-12-28-2-b": { statut: "verifie" },
    "2026-12-28-3-c": { statut: "voix" },
  });
  mkdirSync(join(racine, "data/plans"), { recursive: true });
  writeFileSync(join(racine, "data/plans/2026-12-28-bilan.md"), "bilan");
  assert.equal(journeeATerminer("2026-12-28", racine), true);
});

test("à terminer : non dès qu'une vidéo est prête, si tout est rejeté, ou si la journée est vide", () => {
  const racine = depotTemporaire({
    "2026-12-29-1-a": { statut: "qc_ok" }, // mieux vaut 2 vidéos parfaites que 3 moyennes : le choix de l'agent tient
    "2026-12-29-2-b": { statut: "rendu" },
    "2026-12-30-1-a": { statut: "rejete" },
  });
  for (const d of ["2026-12-29", "2026-12-30", "2026-12-31"]) assert.equal(journeeATerminer(d, racine), false, d);
});
