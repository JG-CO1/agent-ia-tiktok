/**
 * MUSIQUE DE MARQUE — musique de fond PAR DÉFAUT de toutes les vidéos depuis le lot 31 (validée par Gabriel le 20/12/2026), à la place
 * des stems « Numbers ». Composée pour la chaîne, 100 % synthèse locale (src/audio/synth-marque.ts, scripts/gen-musique-marque.ts) ;
 * note de création : output/musique_marque/NOTE_DE_CREATION.md. Motif signature commun : La4 – Ré5 – Do5 – Fa5.
 *  - « melancolique » (Ré mineur, 72 BPM, boucle de 3200 images) : récits émotion (A), règles de la ville (B), vidéos longues ;
 *  - « rapide » (Fa majeur, ≈ 124 BPM, boucle de 3250 images) : humour (C).
 * Consignes permanentes (Gabriel, 26/12/2026) : gain linéaire NIVEAU_MUSIQUE = 0,40 sur la piste, ducking sous la voix (0,5), voix
 * toujours bien compréhensible, aucune crête au-dessus de −3 dBFS dans le MP4 livré (limiteur de scripts/assembler-videos.ts et de
 * scripts/longue/mixage.py, contrôlé par controler.py). La musique se COUPE 0,8 s juste avant la chute ou la dernière réplique, puis revient :
 * `chute` = instant(s) choisi(s) ; sans rien, c'est la dernière phrase prononcée.
 * UNE seule piste de musique : elle démarre au début de la boucle à t0 (0 par défaut) et se répète par tuiles exactes (boucle parfaite)
 * pour les vidéos longues. La courbe `c` (0..1, 1 = plein niveau) sert aux respirations : silences stratégiques, montées au twist, fondu final.
 */
import { FPS, val, type Chef, type Courbe, type Pt } from "./numbers";

/** Gain linéaire de la musique de fond, Shorts et longues (scripts/longue/musique-marque.py le lit ici). */
export const NIVEAU_MUSIQUE = 0.4;
/** Silence de la musique juste avant la chute (s) : entre 0,5 et 1. */
export const COUPURE = 0.8;

export type VersionMarque = "melancolique" | "rapide";
export const MARQUE: Record<VersionMarque, { src: string; images: number }> = {
  melancolique: { src: "musique/marque-melancolique-boucle.wav", images: 3200 },
  rapide: { src: "musique/marque-rapide-boucle.wav", images: 3250 },
};

/** 0 pendant les `duree` secondes qui précèdent chaque chute (coupée net en 0,06 s, revenue 0,5 s après le premier mot), 1 ailleurs. */
export function avantChute(chutes: number[], duree = COUPURE): (t: number) => number {
  const n = Math.min(1, Math.max(0.5, duree));
  return (t) => chutes.reduce((v, c) => v * (t < c - n - 0.06 || t > c + 0.5 ? 1 : t < c - n ? (c - n - t) / 0.06 : t < c ? 0 : (t - c) / 0.5), 1);
}

/**
 * Pose la musique de marque. `duck` : baisse sous la voix (0,5 par défaut ; 0,6–0,7 conseillé en humour très bavard).
 * `chute` : début (s) de la réplique qui frappe, ou de plusieurs ; par défaut la dernière phrase prononcée. `coupure` : 0,5 à 1 s.
 */
export function musiqueMarque(c: Chef, version: VersionMarque, courbe: Courbe = () => 1, o: { duck?: number; t0?: number; niveau?: Pt[]; chute?: number | number[]; coupure?: number } = {}) {
  const { src, images } = MARQUE[version];
  const coupe = avantChute([o.chute ?? c.derniere].flat(), o.coupure);
  c.piste(src, 1, o.duck ?? 0.5, (t) => val(courbe, t) * coupe(t), { niveau: o.niveau ?? [[0, NIVEAU_MUSIQUE]], periode: images / FPS, t0: o.t0 ?? 0 });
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
