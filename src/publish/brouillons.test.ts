/** Relecture du statut des brouillons TikTok à chaque passage (publication et statistiques). Aucun appel réseau, aucun fichier. */
import { test } from "node:test";
import assert from "node:assert/strict";
process.env.FM_NO_JOURNAL = "1";
import { majBrouillonsTikTok } from "./publish";
import type { Episode } from "../schema/episode";
import type { PublishStatus } from "./tiktok";

type EtatTikTok = NonNullable<Episode["diffusion"]["tiktok"]>;

const HIER = "2026-12-03T07:21:46.000Z";
const brouillon = (publish_id: string, statut: string, reste: Partial<EtatTikTok> = {}): EtatTikTok => ({ publish_id, mode: "brouillon", statut, verifie_le: HIER, ...reste });

/** Dépôt d'épisodes en mémoire : `enregistres` garde ce que la relecture a réécrit. */
function depot(episodes: Record<string, EtatTikTok | undefined>) {
  const enregistres: Episode[] = [];
  return {
    enregistres,
    lister: () => Object.keys(episodes),
    charger: (id: string) => ({ id, statut: "publie", diffusion: { tiktok: episodes[id] } }) as unknown as Episode,
    enregistrer: (ep: Episode) => void enregistres.push(ep),
  };
}

/** TikTok simulé : un statut par publish_id ; `demandes` garde les identifiants interrogés. */
function tiktok(statuts: Record<string, PublishStatus | Error>) {
  const demandes: string[] = [];
  const lire = async (publish_id: string) => {
    demandes.push(publish_id);
    const s = statuts[publish_id];
    if (s instanceof Error) throw s;
    return s;
  };
  return { demandes, lire };
}

test("un brouillon publié depuis l'appli est enregistré comme publié, avec l'identifiant de la vidéo", async () => {
  const d = depot({ "ep-a": brouillon("p-a", "SEND_TO_USER_INBOX") });
  const t = tiktok({ "p-a": { status: "PUBLISH_COMPLETE", publicaly_available_post_id: ["7715138948330229025"] } });

  const modifies = await majBrouillonsTikTok(t.lire, d);

  assert.deepEqual(modifies, ["ep-a"]);
  assert.equal(d.enregistres.length, 1);
  const etat = d.enregistres[0].diffusion.tiktok;
  assert.equal(etat?.statut, "PUBLISH_COMPLETE");
  assert.equal(etat?.post_id, "7715138948330229025");
  assert.equal(etat?.publish_id, "p-a");
  assert.equal(etat?.mode, "brouillon");
  assert.notEqual(etat?.verifie_le, HIER);
});

test("l'arrivée du brouillon dans la boîte de réception est enregistrée", async () => {
  const d = depot({ "ep-a": brouillon("p-a", "PROCESSING_UPLOAD") });
  const t = tiktok({ "p-a": { status: "SEND_TO_USER_INBOX" } });

  const modifies = await majBrouillonsTikTok(t.lire, d);

  assert.deepEqual(modifies, ["ep-a"]);
  assert.equal(d.enregistres[0].diffusion.tiktok?.statut, "SEND_TO_USER_INBOX");
  assert.equal(d.enregistres[0].diffusion.tiktok?.post_id, undefined);
});

test("un brouillon dont le statut n'a pas changé n'est pas réécrit", async () => {
  const d = depot({ "ep-a": brouillon("p-a", "SEND_TO_USER_INBOX") });
  const t = tiktok({ "p-a": { status: "SEND_TO_USER_INBOX" } });

  const modifies = await majBrouillonsTikTok(t.lire, d);

  assert.deepEqual(t.demandes, ["p-a"]);
  assert.deepEqual(modifies, []);
  assert.equal(d.enregistres.length, 0);
});

test("un épisode déjà publié, en échec ou jamais envoyé n'est pas redemandé à TikTok", async () => {
  const d = depot({
    "ep-publie": brouillon("p-1", "PUBLISH_COMPLETE", { post_id: "7715138948330229025" }),
    "ep-echec": brouillon("p-2", "FAILED"),
    "ep-sans-tiktok": undefined,
  });
  const t = tiktok({});

  const modifies = await majBrouillonsTikTok(t.lire, d);

  assert.deepEqual(t.demandes, []);
  assert.deepEqual(modifies, []);
  assert.equal(d.enregistres.length, 0);
});

test("un envoi finalement refusé par TikTok est enregistré avec sa cause", async () => {
  const d = depot({ "ep-a": brouillon("p-a", "PROCESSING_UPLOAD") });
  const t = tiktok({ "p-a": { status: "FAILED", fail_reason: "file_format_check_failed" } });

  const modifies = await majBrouillonsTikTok(t.lire, d);

  assert.deepEqual(modifies, ["ep-a"]);
  assert.equal(d.enregistres[0].diffusion.tiktok?.statut, "FAILED");
  assert.equal(d.enregistres[0].diffusion.tiktok?.erreur, "file_format_check_failed");
});

test("une réponse de TikTok sans statut ne modifie pas l'épisode", async () => {
  const d = depot({ "ep-a": brouillon("p-a", "SEND_TO_USER_INBOX") });
  const t = tiktok({ "p-a": {} as PublishStatus });

  const modifies = await majBrouillonsTikTok(t.lire, d);

  assert.deepEqual(modifies, []);
  assert.equal(d.enregistres.length, 0);
});

test("une erreur de TikTok sur un épisode n'empêche pas de relire les suivants", async () => {
  const d = depot({ "ep-a": brouillon("p-a", "SEND_TO_USER_INBOX"), "ep-b": brouillon("p-b", "SEND_TO_USER_INBOX") });
  const t = tiktok({ "p-a": new Error("rate_limit_exceeded"), "p-b": { status: "PUBLISH_COMPLETE", publicaly_available_post_id: ["7715138948330229026"] } });

  const modifies = await majBrouillonsTikTok(t.lire, d);

  assert.deepEqual(t.demandes, ["p-a", "p-b"]);
  assert.deepEqual(modifies, ["ep-b"]);
  assert.equal(d.enregistres.length, 1);
  assert.equal(d.enregistres[0].id, "ep-b");
});
