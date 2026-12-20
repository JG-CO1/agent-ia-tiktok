/**
 * MUSIQUE DE MARQUE — musique de fond PAR DÉFAUT de toutes les vidéos depuis le lot 31 (validée par Gabriel le 20/12/2026), à la place
 * des stems « Numbers ». Composée pour la chaîne, 100 % synthèse locale (src/audio/synth-marque.ts, scripts/gen-musique-marque.ts) ;
 * note de création : output/musique_marque/NOTE_DE_CREATION.md. Motif signature commun : La4 – Ré5 – Do5 – Fa5.
 *  - « melancolique » (Ré mineur, 72 BPM, boucle de 3200 images) : récits émotion (A), règles de la ville (B), vidéos longues ;
 *  - « rapide » (Fa majeur, ≈ 124 BPM, boucle de 3250 images) : humour (C).
 * Consignes permanentes : gain linéaire NIVEAU_MUSIQUE = 0,30 sur la piste (jamais plus fort), ducking sous la voix, voix nettement
 * au-dessus. UNE seule piste de musique : elle démarre au début de la boucle à t0 (0 par défaut) et se répète par tuiles exactes
 * (boucle parfaite) pour les vidéos longues. La courbe `c` (0..1, 1 = plein niveau 0,30) sert aux respirations : silences
 * stratégiques (coussin ≥ 0,25, jamais de vide), montées au twist, fondu final.
 */
import { FPS, NIVEAU_MUSIQUE, type Chef, type Courbe, type Pt } from "./numbers";

export type VersionMarque = "melancolique" | "rapide";
export const MARQUE: Record<VersionMarque, { src: string; images: number }> = {
  melancolique: { src: "musique/marque-melancolique-boucle.wav", images: 3200 },
  rapide: { src: "musique/marque-rapide-boucle.wav", images: 3250 },
};

/** Pose la musique de marque. `duck` : baisse sous la voix (0,5 par défaut ; 0,6–0,7 conseillé en humour très bavard). */
export function musiqueMarque(c: Chef, version: VersionMarque, courbe: Courbe = () => 1, o: { duck?: number; t0?: number; niveau?: Pt[] } = {}) {
  const { src, images } = MARQUE[version];
  c.piste(src, 1, o.duck ?? 0.5, courbe, { niveau: o.niveau ?? [[0, NIVEAU_MUSIQUE]], periode: images / FPS, t0: o.t0 ?? 0 });
}

/** Courbe standard : entrée en 1,2 s, plein niveau, fondu final de 1,5 s ; `creux` = intervalles [début, fin] ramenés au coussin (0,3). */
export function courbeMarque(fin: number, creux: Array<[number, number]> = []): (t: number) => number {
  return (t) => {
    let v = Math.min(1, t / 1.2) * Math.min(1, Math.max(0, (fin - t) / 1.5));
    for (const [a, b] of creux) {
      if (t > a - 0.4 && t < b + 0.6) {
        const k = t < a ? (a - t) / 0.4 : t > b ? (t - b) / 0.6 : 0;
        v *= 0.3 + 0.7 * Math.min(1, k);
      }
    }
    return v;
  };
}
