/**
 * Son original d'une tendance (ex. « Bakoutoubo ») : piste audio dédiée, facultative.
 * Récit : `son_original: { base: "audio/bakoutoubo-original", mot: "bakoutoubo", volume?, decalage?, duree_max? }` et, sur les
 * répliques qui portent la balise [SON], `son: n` (n-ième occurrence du mot dans la réplique, 1 par défaut).
 * - Si le fichier `video/public/<base>.(mp3|wav|m4a)` existe au moment du rendu, `scripts/histoire.ts` le signale dans
 *   `minutage.sonOriginal` : il est alors joué à chaque balise, calé sur le début du mot, et la voix, la musique et les
 *   bruitages sont baissés pendant qu'il joue (ducking).
 * - Sinon rien ne change : la voix de synthèse dit le mot, et les mondes utilisent `balisesSon` pour leurs effets (zoom, secousse).
 * Fichier pur (aucun accès au DOM ni au disque) : utilisable par les mondes, la composition et les scripts.
 */
import type { Minutage, RecitBlocs } from "./decoupage";

export type ReglageSon = { base: string; mot: string; volume?: number; decalage?: number; duree_max?: number };
export type SonOriginal = { src: string; duree: number };
/** Une balise [SON] : `t` = début réel du mot dans la piste voix (s), `finMot` = fin du mot, `scene` et `mot` = indices (mot dans tout le minutage). */
export type BaliseSon = { t: number; finMot: number; scene: number; mot: number; qui: string };

type RepliqueRecit = { qui: string; texte: string; fond?: boolean; son?: number | boolean };
type RepliqueMinutee = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };

const nrm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

export const reglageSon = (spec: RecitBlocs): ReglageSon | null => (spec as unknown as { son_original?: ReglageSon }).son_original ?? null;
export const sonOriginalDe = (m: Minutage): SonOriginal | null => (m as unknown as { sonOriginal?: SonOriginal }).sonOriginal ?? null;

/** Instants de toutes les occurrences du mot (début réel dans la piste voix), pour les surbrillances et les timecodes. */
export function occurrencesMot(spec: RecitBlocs, m: Minutage): Array<{ t: number; finMot: number; scene: number; mot: number }> {
  const r = reglageSon(spec);
  if (!r) return [];
  const dec = (spec as unknown as { decalage_mots?: number }).decalage_mots ?? 0;
  const cle = nrm(r.mot);
  return m.mots.flatMap((w, i) => (nrm(w.texte).includes(cle) ? [{ t: w.debut - dec, finMot: w.fin - dec, scene: w.scene, mot: i }] : []));
}

/** Les balises [SON] du récit, dans l'ordre, calées sur le début du mot prononcé. */
export function balisesSon(spec: RecitBlocs, m: Minutage): BaliseSon[] {
  const r = reglageSon(spec);
  const minutees = (m as unknown as { repliques?: RepliqueMinutee[] }).repliques;
  if (!r || !minutees) return [];
  const dec = (spec as unknown as { decalage_mots?: number }).decalage_mots ?? 0;
  const cle = nrm(r.mot);
  const ecrites = (spec.scenes as Array<{ repliques?: RepliqueRecit[] }>).flatMap((s) => (s.repliques ?? []).filter((x) => !x.fond));
  const out: BaliseSon[] = [];
  ecrites.forEach((rep, i) => {
    if (!rep.son || !minutees[i]) return;
    const n = rep.son === true ? 1 : rep.son;
    let vu = 0;
    for (let k = minutees[i].mot0; k <= minutees[i].mot1; k++) {
      const w = m.mots[k];
      if (!nrm(w.texte).includes(cle)) continue;
      if (++vu === n) { out.push({ t: w.debut - dec, finMot: w.fin - dec, scene: w.scene, mot: k, qui: rep.qui }); break; }
    }
  });
  return out;
}

/** Fenêtre pendant laquelle le son original joue pour une balise : au moins la durée du mot dit, au plus `duree_max` (2,2 s par défaut). */
export function fenetreSon(b: BaliseSon, son: SonOriginal, r: ReglageSon): { debut: number; duree: number } {
  const max = r.duree_max ?? 2.2;
  const debut = Math.max(0, b.t + (r.decalage ?? 0));
  return { debut, duree: Math.max(b.finMot - b.t + 0.05, Math.min(son.duree, max)) };
}

/** Gain appliqué aux autres pistes à l'instant `t` (1 hors balise, `plancher` pendant que le son original joue ; rampes de 50 ms / 120 ms). */
export function gainDucking(t: number, fenetres: Array<{ debut: number; duree: number }>, plancher: number): number {
  let g = 1;
  for (const f of fenetres) {
    const a = f.debut - 0.05, b = f.debut + f.duree;
    if (t <= a || t >= b + 0.12) continue;
    const k = t < f.debut ? (t - a) / 0.05 : t > b ? 1 - (t - b) / 0.12 : 1;
    g = Math.min(g, 1 - (1 - plancher) * Math.max(0, Math.min(1, k)));
  }
  return g;
}
