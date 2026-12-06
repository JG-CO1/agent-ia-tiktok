/**
 * Lieu « maison » — personnages (SANS React) : le narrateur (tenue de cast.ts) et le gardien (veste, trousseau de clés, lanterne).
 * Tous les instants viennent des mots de la scène 9 (indice 9 du récit : « Règle n°9 »).
 */
import type { Habitant } from "../../../../ville/foule";
import type { Tenue } from "../../../../avatar";
import type { MotFn } from "../../contrat";
import { E_NAR, T_NAR } from "../../cast";
import { GARDIEN_RUE, NAR_RUE, type V3 } from "./repere";

export const SC = 9;

/** Le gardien : veste de laine brun-olive, casquette sombre, cheveux gris, bottes. Tenue fixe dans toute la scène. */
export const T_GARDIEN: Tenue = { genre: "figurant", peau: "#DDB18C", haut: "#6A5B3A", bas: "#3A3A44", chaussures: "#201C18", cheveux: "#9A9AA2", casquette: "#2F2E2A", echarpe: "#6B2F2F" };
export const E_GARDIEN = 1.04;

/** Position du narrateur à la porte, puis dans la cuisine. */
export const NAR_PORTE: V3 = [-7.2, 0, 5.4];
export const NAR_TABLE: V3 = [-17.5, 0, 0.5];

export function habitantsMaison(mot: MotFn): Habitant[] {
  const m = (k: number) => mot(SC, k);
  const PI = Math.PI;
  const nar: Habitant = {
    id: "maison.nar",
    tenue: T_NAR,
    graine: 2,
    echelle: E_NAR,
    etapes: [
      { t: m(0) - 8, p: NAR_RUE, mode: "debout", ry: PI, emotion: "neutre" },
      { t: m(14), p: NAR_RUE, mode: "debout", ry: PI, emotion: "curieux" },
      { t: m(29), p: NAR_RUE, mode: "debout", ry: PI, emotion: "inquiet" },
      { t: m(50), p: NAR_RUE, mode: "debout", ry: PI, emotion: "curieux" },
      { t: m(61), p: NAR_RUE, mode: "debout", ry: PI, emotion: "inquiet" },
      { t: m(69), p: NAR_RUE, mode: "debout", ry: PI + 0.25, emotion: "surpris" },
      { t: m(75) + 0.3, p: NAR_RUE, mode: "debout", ry: PI + 0.25, emotion: "surpris" },
      // saut (plan subjectif : le narrateur n'est pas à l'écran) jusqu'au seuil
      { t: m(75) + 0.45, p: NAR_PORTE, mode: "debout", ry: -PI / 2, emotion: "resolu" },
      { t: m(81) - 0.2, p: NAR_PORTE, mode: "debout", ry: -PI / 2, emotion: "resolu" },
      { t: m(81) + 2.3, p: [-13.9, 0, 5.0], mode: "debout", emotion: "inquiet" },
      { t: m(81) + 3.9, p: [-17.6, 0, 2.3], mode: "debout", ry: -PI / 2, emotion: "triste" },
      { t: m(98) - 0.6, p: [-17.6, 0, 2.3], mode: "debout", ry: -PI / 2, emotion: "triste" },
      { t: m(99) + 0.5, p: NAR_TABLE, mode: "debout", ry: -PI / 2, emotion: "attente" },
      { t: m(108), p: NAR_TABLE, mode: "debout", ry: -PI / 2, emotion: "triste" },
      { t: m(135) + 6, p: NAR_TABLE, mode: "debout", ry: -PI / 2, emotion: "apaise" },
    ],
  };
  const gardien: Habitant = {
    id: "maison.gardien",
    tenue: T_GARDIEN,
    graine: 7,
    echelle: E_GARDIEN,
    etapes: [
      { t: m(0) - 8, p: GARDIEN_RUE, mode: "lanterne", ry: 0, emotion: "neutre", objet: "lanterne" },
      { t: m(34), p: GARDIEN_RUE, mode: "lanterne", ry: 0, emotion: "resolu" },
      { t: m(61), p: GARDIEN_RUE, mode: "lanterne", ry: 0, emotion: "sinistre" },
      { t: m(61) + 1.4, p: GARDIEN_RUE, mode: "lanterne", ry: 0, emotion: "neutre" },
      // il repart dans la rue, dos au narrateur, la lanterne qui se balance
      { t: m(61) + 9.5, p: [-3.6, 0, 66], mode: "lanterne", emotion: "neutre" },
    ],
  };
  return [nar, gardien];
}

export function evenementsMaison(mot: MotFn): Record<string, number> {
  const m = (k: number) => mot(SC, k);
  return {
    "maison.debut": m(0),
    "maison.lumiere": m(14),
    "maison.diners0": m(50),
    "maison.diners1": m(61) + 0.6,
    "maison.etage0": m(72),
    "maison.etage1": m(79),
    "maison.saut": m(75) + 0.4,
    "maison.porte0": m(81) - 0.7,
    "maison.porte1": m(81) + 1.9,
    "maison.entree": m(81) + 2.3,
    "maison.tasse": m(92),
    "maison.assiettes": m(94),
    "maison.calendrier": m(96),
    "maison.lettre": m(99),
    "maison.ouvre": m(108),
    "maison.mots": m(118),
    "maison.fin": m(135) + 1.0,
  };
}
