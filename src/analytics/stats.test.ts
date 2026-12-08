/** Enregistrement d'un relevé de statistiques : un relevé sans aucun chiffre n'écrase jamais le précédent. Aucun appel réseau, aucun fichier. */
import { test } from "node:test";
import assert from "node:assert/strict";
process.env.FM_NO_JOURNAL = "1";
import { blocTikTok, enregistrerReleve, type EpisodeStats } from "./stats";

type Releve = Record<string, EpisodeStats>;

const QUAND = "2026-12-08T08:21:59.000Z";
const SANS_JETON_YOUTUBE = "Pas de jeton YouTube : lancer le workflow « Autorisation » (service youtube) ou `fm auth youtube`";
const SANS_JETON_INSTAGRAM = "Variable d'environnement manquante : INSTAGRAM_ACCESS_TOKEN (voir docs/INSTALLATION.md)";

/** Dépôt de statistiques en mémoire : `ecrits` garde chaque relevé dont l'écriture a été demandée. */
function depot(precedent: Releve = {}) {
  const ecrits: Releve[] = [];
  return { ecrits, lire: () => structuredClone(precedent), ecrire: (episodes: Releve) => void ecrits.push(episodes) };
}

const youtube = (vues: number | null, reste: Partial<NonNullable<EpisodeStats["youtube"]>> = {}): NonNullable<EpisodeStats["youtube"]> => ({
  id: "yt",
  vues,
  vues_engagees: null,
  minutes_vues: null,
  duree_moyenne_s: null,
  pourcentage_moyen: null,
  likes: null,
  commentaires: null,
  partages: null,
  abonnes_gagnes: null,
  retention: null,
  ...reste,
});
const tiktok = (vues: number | null, note?: string): NonNullable<EpisodeStats["tiktok"]> => ({ id: "tt", vues, likes: null, commentaires: null, partages: null, ...(note ? { note } : {}) });
const instagram = (vues: number | null, note?: string): NonNullable<EpisodeStats["instagram"]> => ({
  id: "ig",
  vues,
  couverture: null,
  likes: null,
  commentaires: null,
  partages: null,
  enregistrements: null,
  ...(note ? { note } : {}),
});

/** Épisode relevé normalement, avec des vues sur les trois réseaux. */
const mesure = (id: string, vues: number): EpisodeStats => ({ id, maj: QUAND, youtube: youtube(vues), tiktok: tiktok(vues), instagram: instagram(vues) });
/** Épisode relevé sans aucun identifiant (ce qu'écrit `fm stats` lancé là où les secrets sont absents). */
const sansAcces = (id: string): EpisodeStats => ({
  id,
  maj: QUAND,
  youtube: youtube(null, { note: SANS_JETON_YOUTUBE }),
  tiktok: tiktok(null, "vidéo absente des 0 dernières du compte"),
  instagram: instagram(null, SANS_JETON_INSTAGRAM),
});

test("un relevé sans aucun chiffre est refusé et n'écrase pas le relevé précédent", () => {
  const d = depot({ "ep-a": mesure("ep-a", 1200), "ep-b": mesure("ep-b", 300) });

  assert.throws(() => enregistrerReleve([sansAcces("ep-a"), sansAcces("ep-b")], d), /relevé précédent conservé/);

  assert.equal(d.ecrits.length, 0);
});

test("le refus donne la cause relevée sur chaque réseau, une seule fois", () => {
  const d = depot({ "ep-a": mesure("ep-a", 1200) });

  assert.throws(
    () => enregistrerReleve([sansAcces("ep-a"), sansAcces("ep-b"), sansAcces("ep-c")], d),
    (e: Error) => {
      assert.equal(e.message.split(SANS_JETON_YOUTUBE).length - 1, 1);
      assert.equal(e.message.split(SANS_JETON_INSTAGRAM).length - 1, 1);
      return true;
    },
  );
});

test("sans note sur les mesures, le refus dit que la cause est inconnue", () => {
  const d = depot({ "ep-a": mesure("ep-a", 1200) });

  assert.throws(() => enregistrerReleve([{ id: "ep-a", maj: QUAND, youtube: youtube(null), tiktok: tiktok(null), instagram: null }], d), /Cause\(s\) : inconnue$/);
});

test("un premier relevé sans aucun chiffre est refusé lui aussi", () => {
  const d = depot();

  assert.throws(() => enregistrerReleve([sansAcces("ep-a")], d), /Aucun chiffre relevé/);

  assert.equal(d.ecrits.length, 0);
});

test("un relevé chiffré est écrit et garde les épisodes qui n'ont pas été relevés cette fois", () => {
  const d = depot({ ancien: mesure("ancien", 900), "ep-a": mesure("ep-a", 10) });

  const suivis = enregistrerReleve([mesure("ep-a", 12), mesure("ep-b", 7)], d);

  assert.equal(suivis, 3);
  assert.equal(d.ecrits.length, 1);
  assert.deepEqual(Object.keys(d.ecrits[0]).sort(), ["ancien", "ep-a", "ep-b"]);
  assert.equal(d.ecrits[0].ancien.youtube?.vues, 900);
  assert.equal(d.ecrits[0]["ep-a"].youtube?.vues, 12);
});

test("un seul réseau qui répond suffit : le relevé est écrit, les autres réseaux restent sans chiffre", () => {
  const d = depot({ "ep-a": mesure("ep-a", 1200) });
  const partiel: EpisodeStats = { id: "ep-a", maj: QUAND, youtube: youtube(1300), tiktok: tiktok(null, "vidéo absente des 0 dernières du compte"), instagram: instagram(null, SANS_JETON_INSTAGRAM) };

  enregistrerReleve([partiel], d);

  assert.equal(d.ecrits.length, 1);
  assert.equal(d.ecrits[0]["ep-a"].youtube?.vues, 1300);
  assert.equal(d.ecrits[0]["ep-a"].tiktok?.vues, null);
  assert.equal(d.ecrits[0]["ep-a"].instagram?.vues, null);
});

test("zéro vue est un chiffre relevé", () => {
  const d = depot();

  enregistrerReleve([{ id: "ep-a", maj: QUAND, youtube: youtube(0), tiktok: null, instagram: null }], d);

  assert.equal(d.ecrits.length, 1);
});

test("une courbe de rétention seule est un chiffre relevé", () => {
  const d = depot();

  enregistrerReleve([{ id: "ep-a", maj: QUAND, youtube: youtube(null, { retention: { a3s: 0.71, a50: null, a90: null } }), tiktok: null, instagram: null }], d);

  assert.equal(d.ecrits.length, 1);
});

test("quand il n'y avait rien à mesurer, le relevé est écrit sans erreur", () => {
  const d = depot({ ancien: mesure("ancien", 900) });

  const suivis = enregistrerReleve([{ id: "ep-a", maj: QUAND, youtube: null, tiktok: null, instagram: null }], d);

  assert.equal(suivis, 2);
  assert.equal(d.ecrits.length, 1);
});

const SANS_JETON_TIKTOK = "Variable d'environnement manquante : TIKTOK_REFRESH_TOKEN (voir docs/INSTALLATION.md)";

test("TikTok injoignable : le bloc donne la panne, et non une vidéo absente", () => {
  const bloc = blocTikTok("7716512131369274663", undefined, 0, SANS_JETON_TIKTOK);

  assert.deepEqual(bloc, { id: "7716512131369274663", vues: null, likes: null, commentaires: null, partages: null, note: `TikTok indisponible : ${SANS_JETON_TIKTOK}` });
});

test("vidéo absente d'une liste bien lue : le bloc dit combien de vidéos ont été regardées", () => {
  const bloc = blocTikTok("7716512131369274663", undefined, 100, null);

  assert.equal(bloc.vues, null);
  assert.equal(bloc.note, "vidéo absente des 100 dernières du compte");
});

test("vidéo trouvée : ses compteurs sont repris, sans note", () => {
  const bloc = blocTikTok("7716512131369274000", { id: "7716512131369274663", view_count: 512, like_count: 20, comment_count: 1, share_count: 3 }, 100, null);

  assert.deepEqual(bloc, { id: "7716512131369274663", vues: 512, likes: 20, commentaires: 1, partages: 3 });
});
