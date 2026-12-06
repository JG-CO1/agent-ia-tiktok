/**
 * Vidéo longue « 10 règles de notre ville… » (lot 13) — CONTRAT COMMUN des lieux.
 * Un « lieu » = un décor 3D complet (géométrie, lumières, personnages, plans de caméra, sons) qui porte une ou plusieurs scènes du récit.
 * La composition (video/histoire/Longue.tsx) ne rend QUE le lieu du plan courant : chaque lieu a son propre repère (origine libre, +y = haut),
 * aucun décalage entre lieux. Un lieu n'importe rien d'un autre lieu (sauf ce qui est dans `cast.ts` et dans les bibliothèques communes).
 *
 * Format 16:9 (1920×1080) : le `fov` des caméras est VERTICAL (comme partout dans three.js) ; à fov 50 le champ horizontal fait ~80°.
 * Les cadrages des Shorts verticaux ne se transposent pas : composer pour un écran large (plans larges, profondeur, symétries).
 */
import type React from "react";
import type { PlanGen, CtxGen } from "../../types";
import type { EtatConte, DonneesConte } from "../lib";
import type { Habitant } from "../../ville/foule";
import type { Son } from "../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import { P } from "../cam";
import type { Cam } from "../../maths";

/** Un plan de la vidéo longue : un plan classique + le lieu qui le dessine. */
export type PlanLongue = PlanGen & { lieu: string };
export type MotFn = (scene: number, k: number) => number;

export type Lieu = {
  /** identifiant du dossier (ex. « atelier ») ; les identifiants de personnages du lieu commencent par « <id>. » (ex. « atelier.nar ») */
  id: string;
  /** Décor + personnages à l'instant T. Reçoit l'état du plan (caméra, brouillard, fx). Ne dessine rien d'autre que ce lieu. */
  Monde: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }>;
  /** couleur du ciel / du fond derrière le décor */
  ciel: (e: EtatConte) => string;
  /** personnages du lieu (étapes datées en secondes GLOBALES de la vidéo, calées sur les mots via `mot(scène, k)`) */
  habitants: (mot: MotFn) => Habitant[];
  /** instants clés (secondes globales) calés sur les mots ; clés préfixées par le lieu */
  evenements?: (mot: MotFn) => Record<string, number>;
  /** plans de caméra de TOUTES les scènes du lieu, dans l'ordre du récit */
  plans: PlanLongue[];
  /** sons (SFX, ambiances) du lieu, instants en secondes globales */
  sons: (recit: RecitBlocs, m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte) => Son[];
};

/** Constructeur de plan de la vidéo longue : `P` de cam.ts + le lieu. `mot` = indice du mot (dans la scène, séparés par des espaces) où le plan commence. */
export function PL(lieu: string, id: string, titre: string, scene: number, mot: number, f: (c: CtxGen) => EtatConte | Cam, opts: { continu?: boolean } = {}): PlanLongue {
  return { ...P(id, titre, scene, mot, f, opts), lieu };
}

/**
 * Fondu au noir d'un plan : `entree` secondes de noir qui s'éclaircit au début, `sortie` secondes qui s'assombrit à la fin (c.t = secondes depuis le début du plan, c.d = durée).
 * À mettre dans `fx.noir` de l'état du plan : `fx: { vignette: 0.3, noir: fondu(c, 0.5, 0.4) }`.
 */
export function fondu(c: CtxGen, entree = 0, sortie = 0): number {
  const a = entree > 0 ? Math.max(0, 1 - c.t / entree) : 0;
  const b = sortie > 0 ? Math.max(0, 1 - (c.d - c.t) / sortie) : 0;
  return Math.min(1, Math.max(a, b));
}

/**
 * Personnages visibles depuis la caméra, LIMITÉS au lieu (les habitants de tous les lieux sont dans `data` : sans ce filtre, les figurants
 * d'un autre lieu apparaîtraient dans celui-ci). À utiliser à la place de `visibles` de ../lib : `<Acteurs liste={visiblesDe("atelier", data, T, e.cam.pos)} … />`.
 */
import { visibles, type Visible } from "../lib";
export function visiblesDe(lieu: string, data: DonneesConte, T: number, cam: [number, number, number], portee = 140): Visible[] {
  return visibles(data, T, cam, portee).filter((v) => v.id.startsWith(`${lieu}.`));
}
