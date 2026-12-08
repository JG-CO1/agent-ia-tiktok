/** Résumé d'un groupe de vidéos dans le rapport : moyennes et médianes calculées par le code, jamais de tête. Aucun appel réseau, aucun fichier. */
import { test } from "node:test";
import assert from "node:assert/strict";
process.env.FM_NO_JOURNAL = "1";
import { ligneGroupe, mediane, resumerGroupe, type MesuresVideo } from "./report";

/** Les nombres du rapport sont écrits à la française (espace fine insécable entre les milliers) : on compare avec des espaces simples. */
const lisible = (ligne: string) => ligne.replace(/[\u202f\u00a0]/g, " ");

const video = (vues_total: number | null, reste: Partial<MesuresVideo> = {}): MesuresVideo => ({ vues_total, yt_pct: null, yt_r3: null, yt_abos: null, ...reste });

test("la médiane d'un nombre impair de valeurs est celle du milieu", () => {
  assert.equal(mediane([72, 34, 39]), 39);
});

test("la médiane d'un nombre pair de valeurs est le milieu des deux centrales", () => {
  assert.equal(mediane([72, 34, 36, 39]), 37.5);
});

test("la médiane ignore les valeurs absentes et vaut null s'il n'en reste aucune", () => {
  assert.equal(mediane([null, 51, undefined, 99, 34]), 51);
  assert.equal(mediane([null, undefined]), null);
});

test("un cas isolé déplace la moyenne du groupe, pas sa médiane", () => {
  const g = resumerGroupe([video(600), video(650), video(700), video(12168)]);

  assert.equal(g.vues.moyenne, 3529.5);
  assert.equal(g.vues.mediane, 675);
});

test("le % vu et la rétention sont résumés sur les seules vidéos qui en ont, avec leur effectif", () => {
  const g = resumerGroupe([video(600, { yt_pct: 34, yt_r3: 1.0 }), video(650, { yt_pct: 258, yt_r3: 3.17 }), video(700, { yt_pct: 51 }), video(640), video(660, { yt_pct: 72, yt_r3: 1.13 })]);

  assert.deepEqual(g.pct, { moyenne: 103.75, mediane: 61.5, n: 4 });
  assert.equal(g.r3.n, 3);
  assert.equal(g.r3.mediane, 113);
  assert.ok(Math.abs((g.r3.moyenne ?? 0) - 176.67) < 0.01);
});

test("le groupe compte ses vidéos, celles qui ont des chiffres, et la moyenne d'abonnés gagnés", () => {
  const g = resumerGroupe([video(600, { yt_abos: 1 }), video(null), video(650, { yt_abos: 0 }), video(700, { yt_abos: 2 })]);

  assert.equal(g.videos, 4);
  assert.equal(g.avecChiffres, 3);
  assert.equal(g.assez, true);
  assert.equal(g.abos, 1);
});

test("moins de 3 vidéos avec chiffres : le groupe n'est pas assez grand pour une tendance", () => {
  const g = resumerGroupe([video(600), video(650), video(null), video(null)]);

  assert.equal(g.avecChiffres, 2);
  assert.equal(g.assez, false);
});

test("la ligne du tableau donne moyenne puis médiane, avec l'effectif du % vu et de la rétention", () => {
  const ligne = ligneGroupe("question", [video(600, { yt_pct: 34, yt_r3: 1.0, yt_abos: 0 }), video(650, { yt_pct: 258, yt_r3: 3.17, yt_abos: 1 }), video(12168, { yt_pct: 51, yt_r3: 1.13 }), video(700)]);

  assert.equal(lisible(ligne), "| question | 4 sur 4 | 3 530 | 675 | 114 % | 51 % (n 3) | 177 % | 113 % (n 3) | 0,5 |");
});

test("la ligne d'un groupe trop petit n'affiche ni moyenne ni médiane", () => {
  const ligne = ligneGroupe("interpellation", [video(600, { yt_pct: 34 }), video(650, { yt_pct: 40 }), video(null)]);

  assert.equal(lisible(ligne), "| interpellation | 2 sur 3 | échantillon < 3 | — | — | — | — | — | — |");
});
