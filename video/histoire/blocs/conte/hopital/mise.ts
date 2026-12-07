/** Branchement de « Dans cet hôpital… » sur le moteur : données = acteurs (évalués à la demande) + instants des mots. */
import { tempsMot, type Minutage, type RecitBlocs } from "../../decoupage";
import { construire, evaluer, type ActeurH, type DonneesHopital } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesHopital => {
  const mot = (s: number, k: number) => tempsMot(r, m, s, k);
  const { habitants, ev } = construire(mot);
  const index = new Map(habitants.map((h) => [h.id, h]));
  const finNarration = m.mots.length ? m.mots[m.mots.length - 1].fin : m.duree;
  const cache = new Map<string, ActeurH | null>();
  return {
    mot,
    ev,
    habitants,
    finNarration,
    fin: Math.max(m.duree, m.dureeMin ?? 0),
    acteur: (id, T) => {
      const h = index.get(id);
      if (!h) return null;
      const cle = `${id}|${Math.round(T * 600)}`;
      if (cache.has(cle)) return cache.get(cle)!;
      const a = evaluer(h, T);
      if (cache.size > 6000) cache.clear();
      cache.set(cle, a);
      return a;
    },
  };
};
