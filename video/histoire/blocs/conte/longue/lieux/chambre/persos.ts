/**
 * Lieu « chambre » — personnages (SANS React) : le narrateur (tenue de cast.ts), la mère, le petit frère et le narrateur enfant (flashbacks et apparitions lumineuses).
 * Scène 10 (règle n°10) = indice 10 du récit ; scène 11 (conclusion, mots 0 à 130) = indice 11. Tous les instants viennent des mots.
 * Les souvenirs sont translucides et se dessinent dans Decor.tsx avec un halo blanc-doré ; `opacites(T, ev)` donne leur présence à l'instant T.
 */
import type { Habitant } from "../../../../ville/foule";
import type { MotFn } from "../../contrat";
import { E_FRERE, E_MERE, E_NAR, E_NAR_ENFANT, T_FRERE, T_MERE, T_NAR, T_NAR_ENFANT } from "../../cast";
import { CHAISE, NAR_SOL, SEUIL, clamp01, lisse, type V3 } from "./repere";

export const SC10 = 10;
export const SC11 = 11;

/** Fenêtre de présence : monte entre a0 et a1, redescend entre b0 et b1. */
export const fen = (T: number, a0: number, a1: number, b0: number, b1: number) => lisse(clamp01((T - a0) / Math.max(1e-6, a1 - a0))) * (1 - lisse(clamp01((T - b0) / Math.max(1e-6, b1 - b0))));

/** Positions des souvenirs. */
export const P_MERE_BUREAU: V3 = [CHAISE[0], 0, CHAISE[2]];
export const P_FRERE_TAPIS: V3 = [-2.6, 0, 1.2];
export const P_ENFANT_TAPIS: V3 = [-1.0, 0, 1.4];
export const P_MERE_PORTE: V3 = [3.8, 0, 6.3];
export const P_ENFANT_PORTE: V3 = [3.3, 0, 4.3];
export const P_MERE_MEM: V3 = [-1.7, 0, 2.5];
export const P_FRERE_MEM: V3 = [2.2, 0, 2.5];

export function habitantsChambre(mot: MotFn): Habitant[] {
  const a = (k: number) => mot(SC10, k);
  const b = (k: number) => mot(SC11, k);
  const PI = Math.PI;
  const e = 0.02;
  const nar: Habitant = {
    id: "chambre.nar",
    tenue: T_NAR,
    graine: 2,
    echelle: E_NAR,
    etapes: [
      { t: a(0) - 10, p: SEUIL, mode: "debout", ry: PI, emotion: "neutre" },
      { t: a(0) + 0.1, p: [3.6, 0, 6.4], mode: "debout", ry: PI, emotion: "neutre" },
      { t: a(13) - 0.4, p: [1.4, 0, 2.4], mode: "debout", emotion: "triste" },
      { t: a(24) - 0.5, p: [-0.4, 0, -3.5], mode: "debout", ry: PI, emotion: "triste" },
      { t: a(27), p: [-0.4, 0, -3.5], mode: "debout", ry: PI, emotion: "vide" },
      { t: a(31) - 0.3, p: [NAR_SOL[0], 0, NAR_SOL[2] - 0.2], mode: "debout", ry: PI, emotion: "attente" },
      { t: a(35), p: NAR_SOL, mode: "debout", ry: PI, emotion: "curieux" },
      { t: a(59), p: NAR_SOL, mode: "debout", ry: PI, emotion: "surpris" },
      { t: a(64), p: NAR_SOL, mode: "debout", ry: PI, emotion: "triste" },
      { t: a(75), p: NAR_SOL, mode: "debout", ry: PI, emotion: "vide" },
      { t: a(92), p: NAR_SOL, mode: "debout", ry: PI, emotion: "inquiet" },
      { t: a(115), p: NAR_SOL, mode: "debout", ry: PI, emotion: "triste" },
      { t: a(139), p: NAR_SOL, mode: "debout", ry: PI, emotion: "attente" },
      { t: a(147), p: NAR_SOL, mode: "debout", ry: PI, emotion: "inquiet" },
      { t: b(0), p: NAR_SOL, mode: "debout", ry: PI, emotion: "attente" },
      { t: b(8), p: NAR_SOL, mode: "debout", ry: PI, emotion: "triste" },
      { t: b(42), p: NAR_SOL, mode: "debout", ry: PI, emotion: "inquiet" },
      { t: b(55), p: NAR_SOL, mode: "debout", ry: PI, emotion: "larmes" },
      { t: b(107), p: NAR_SOL, mode: "debout", ry: PI, emotion: "larmes" },
      { t: b(119), p: NAR_SOL, mode: "debout", ry: PI, emotion: "apaise" },
      { t: b(135) + 6, p: NAR_SOL, mode: "debout", ry: PI, emotion: "apaise" },
    ],
  };
  // La mère : au bureau (écrit à la lumière de la lampe), à la porte, puis debout près du narrateur (apparition mémorielle)
  const mere: Habitant = {
    id: "chambre.mere",
    tenue: T_MERE,
    graine: 5,
    echelle: E_MERE,
    etapes: [
      { t: a(0) - 10, p: P_MERE_BUREAU, mode: "debout", ry: PI, emotion: "apaise" },
      { t: a(139) + 3, p: P_MERE_BUREAU, mode: "debout", ry: PI, emotion: "apaise" },
      { t: b(24) - 1, p: P_MERE_BUREAU, mode: "debout", ry: PI, emotion: "apaise" },
      { t: b(55) + 0.6, p: P_MERE_BUREAU, mode: "debout", ry: PI, emotion: "triste" },
      { t: b(55) + 0.6 + e, p: P_MERE_PORTE, mode: "debout", ry: PI, emotion: "triste" },
      { t: b(96) - 0.5, p: P_MERE_PORTE, mode: "debout", ry: PI, emotion: "triste" },
      { t: b(107) + 1.0, p: [3.8, 0, 9.6], mode: "debout", ry: PI, emotion: "apaise" },
      { t: b(107) + 1.0 + e, p: P_MERE_MEM, mode: "debout", ry: 1.0, emotion: "apaise" },
      { t: b(135) + 6, p: P_MERE_MEM, mode: "debout", ry: 1.0, emotion: "apaise" },
    ],
  };
  const frere: Habitant = {
    id: "chambre.frere",
    tenue: T_FRERE,
    graine: 11,
    echelle: E_FRERE,
    etapes: [
      { t: a(0) - 10, p: P_FRERE_TAPIS, mode: "debout", ry: 0.6, emotion: "sourire" },
      // joue sur le tapis, puis court vers la porte (jamais montré plus loin que le seuil)
      { t: a(64) + 0.2, p: P_FRERE_TAPIS, mode: "debout", ry: 0.6, emotion: "sourire" },
      { t: a(64) + 2.4, p: [3.8, 0, 9.5], mode: "debout", emotion: "sourire" },
      { t: a(64) + 2.8, p: [3.8, 0, 9.5], mode: "debout", emotion: "sourire" },
      { t: a(64) + 2.8 + e, p: P_FRERE_TAPIS, mode: "debout", ry: 0.6, emotion: "sourire" },
      { t: a(101) - 1, p: P_FRERE_TAPIS, mode: "debout", ry: 0.6, emotion: "sourire" },
      { t: b(8) - 1, p: P_FRERE_TAPIS, mode: "debout", ry: 0.6, emotion: "sourire" },
      { t: b(24), p: P_FRERE_TAPIS, mode: "debout", ry: 0.6, emotion: "triste" },
      { t: b(24) + e, p: P_FRERE_MEM, mode: "debout", ry: -1.0, emotion: "sourire" },
      { t: b(135) + 6, p: P_FRERE_MEM, mode: "debout", ry: -1.0, emotion: "sourire" },
    ],
  };
  const enfant: Habitant = {
    id: "chambre.nar_enfant",
    tenue: T_NAR_ENFANT,
    graine: 3,
    echelle: E_NAR_ENFANT,
    etapes: [
      { t: a(0) - 10, p: P_ENFANT_TAPIS, mode: "debout", ry: -0.6, emotion: "sourire" },
      { t: a(101) + 20, p: P_ENFANT_TAPIS, mode: "debout", ry: -0.6, emotion: "neutre" },
      // il tourne le dos aux jouets et s'en va vers la porte
      { t: b(8), p: P_ENFANT_TAPIS, mode: "debout", ry: 1.2, emotion: "vide" },
      { t: b(8) + 3.6, p: [3.4, 0, 5.4], mode: "debout", emotion: "vide" },
      { t: b(8) + 3.6 + e, p: P_ENFANT_PORTE, mode: "debout", ry: PI, emotion: "vide" },
      { t: b(135) + 6, p: P_ENFANT_PORTE, mode: "debout", ry: PI, emotion: "vide" },
    ],
  };
  return [nar, mere, frere, enfant];
}

export function evenementsChambre(mot: MotFn): Record<string, number> {
  const a = (k: number) => mot(SC10, k);
  const b = (k: number) => mot(SC11, k);
  return {
    "chambre.debut": a(0),
    "chambre.mur": a(13),
    "chambre.efface": a(24),
    "chambre.boite": a(31),
    "chambre.lettres": a(35),
    "chambre.histoire": a(49),
    "chambre.frere0": a(59),
    "chambre.accident0": a(64),
    "chambre.lampe": a(73) + 0.2,
    "chambre.vide": a(75),
    "chambre.preserver": a(80),
    "chambre.terrible": a(92),
    "chambre.oublie0": a(101),
    "chambre.oublie1": a(115),
    "chambre.regles": a(115),
    "chambre.creation": a(139),
    "chambre.derniere0": a(147),
    "chambre.enveloppe": a(153),
    "chambre.ouvre": b(0) + 1.0,
    "chambre.enfant0": b(8),
    "chambre.cartes0": b(24),
    "chambre.cartes1": b(37),
    "chambre.lire": b(42),
    "chambre.brise": b(55),
    "chambre.phrase": b(62),
    "chambre.tranquille": b(91),
    "chambre.porte0": b(78),
    "chambre.souvenir": b(96),
    "chambre.comprendre": b(107),
    "chambre.attendu": b(119),
    "chambre.fin": b(131) - 0.06,
  };
}

/** Présence (0 à 1) des souvenirs à l'instant T : mere, frere, enfant. */
export function opacites(T: number, ev: Record<string, number>): { mere: number; frere: number; enfant: number } {
  const e = ev;
  // mère
  let mere = 0;
  mere = Math.max(mere, fen(T, e["chambre.histoire"] - 1.2, e["chambre.histoire"] + 0.6, e["chambre.frere0"] - 0.4, e["chambre.frere0"] + 0.5)); // elle écrit : « une histoire »
  mere = Math.max(mere, fen(T, e["chambre.preserver"] - 0.6, e["chambre.preserver"] + 0.5, e["chambre.oublie1"] - 0.6, e["chambre.oublie1"] + 0.4)); // préserver / terrible / oubliait
  mere = Math.max(mere, fen(T, e["chambre.creation"] - 0.5, e["chambre.creation"] + 0.5, e["chambre.derniere0"] - 0.5, e["chambre.derniere0"] + 0.2)); // participé à leur création
  mere = Math.max(mere, fen(T, e["chambre.cartes0"] - 0.6, e["chambre.cartes0"] + 0.6, e["chambre.brise"] - 0.4, e["chambre.brise"] + 0.4)); // les dix règles
  mere = Math.max(mere, fen(T, e["chambre.porte0"] - 0.7, e["chambre.porte0"] + 0.6, e["chambre.souvenir"] + 2.6, e["chambre.souvenir"] + 4.6)); // à la porte, puis elle s'efface
  mere = Math.max(mere, 0.95 * fen(T, e["chambre.comprendre"] + 1.0, e["chambre.attendu"] - 0.3, 1e9, 1e9 + 1)); // apparition mémorielle
  // petit frère
  let frere = 0;
  frere = Math.max(frere, fen(T, e["chambre.frere0"] - 0.2, e["chambre.frere0"] + 0.7, e["chambre.accident0"] + 1.7, e["chambre.accident0"] + 2.6)); // joue, puis court vers la porte
  frere = Math.max(frere, fen(T, e["chambre.oublie0"] - 0.4, e["chambre.oublie0"] + 0.5, e["chambre.oublie1"] - 0.3, e["chambre.oublie1"] + 0.6));
  frere = Math.max(frere, fen(T, e["chambre.enfant0"] - 0.5, e["chambre.enfant0"] + 0.5, e["chambre.cartes0"] - 1.2, e["chambre.cartes0"] - 0.2));
  frere = Math.max(frere, 0.95 * fen(T, e["chambre.comprendre"] + 1.4, e["chambre.attendu"] + 0.2, 1e9, 1e9 + 1));
  // narrateur enfant : sa présence s'efface quand sa mère se souvient du petit frère
  let enfant = 0;
  const oubli = 1 - 0.85 * lisse(clamp01((T - e["chambre.oublie0"] - 0.6) / (e["chambre.oublie1"] - e["chambre.oublie0"] - 1.2)));
  enfant = Math.max(enfant, oubli * fen(T, e["chambre.oublie0"] - 0.4, e["chambre.oublie0"] + 0.5, e["chambre.oublie1"] - 0.1, e["chambre.oublie1"] + 0.6));
  enfant = Math.max(enfant, fen(T, e["chambre.enfant0"] - 0.5, e["chambre.enfant0"] + 0.5, e["chambre.cartes0"] - 1.2, e["chambre.cartes0"] - 0.2));
  enfant = Math.max(enfant, fen(T, e["chambre.porte0"] - 0.7, e["chambre.porte0"] + 0.6, e["chambre.souvenir"] - 0.5, e["chambre.souvenir"] + 0.5));
  return { mere, frere, enfant };
}
