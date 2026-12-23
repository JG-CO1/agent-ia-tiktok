/**
 * Bruitages du lieu « lumiere » (chapitre 6) : la vitrine, la mer, les mains, le labo vide, Stockholm, le Panthéon, les cahiers, la porte et la rue du nom, l'aube.
 * Fichiers : `src/audio/synth-curie-lumiere.ts` → video/public/sfx/curie-lumiere/. Aucun mot, aucune musique (posée au mixage). Tout est calé sur les gestes de jeu.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { boucle, hit, valides } from "../../../sonslib";
import { K, deb, fin, type Seg } from "./coupe";

const O = (n: string) => `sfx/curie-lumiere/${n}.wav`;
export function sons(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, k = K(d), D = (s: Seg) => deb(d, s), E = (s: Seg) => fin(d, s), S: Son[] = [];
  /** Ambiance bornée à un passage du lieu : courts fondus à l'intérieur. */
  const B = (n: string, a: number, b: number, v: number, f = 0.3) => S.push(boucle(O(n), a, b, v, f)), H = (n: string, t: number, v: number, duree = 3) => S.push(hit(O(n), t, v, duree));
  // la vitrine
  B("rue-soir", D("GRA-1"), E("GRA-3"), 0.2); for (let i = 0; i < 8; i++) H(`pas-${1 + (i % 2)}`, D("GRA-1") + 0.1 + i * 0.345, 0.17, 0.5);
  B("lueur", D("GRA-2"), E("GRA-3"), 0.1, 0.5); k.prix.slice(0, 6).forEach((t, i) => H(`zero-${i % 3}`, t - 0.01, 0.24, 0.5)); H("dollar", k.prix[6] - 0.02, 0.28, 1.8); H("poches", k.poches - 0.08, 0.3, 1.2);
  // l'Amérique, le tube de main en main
  B("mer", D("AME-1"), E("AME-2"), 0.3, 0.2); H("sirene", D("AME-1") + 0.1, 0.2, 4.6); H("mouette", D("AME-1") + 1.5, 0.12, 2); H("mouette", D("AME-2") + 0.9, 0.13, 2);
  B("rue-soir", D("AME-3"), E("AME-3"), 0.14, 0.2); B("lueur", D("AME-3"), E("AME-3"), 0.12, 0.2); for (let i = 0; i < 4; i++) H(`tube-${i}`, k.passe0 + ((i + 0.62) / 4.23) * (k.passe1 - k.passe0), 0.22, 1.6);
  // les mains, la poche
  B("labo", D("MAI-1"), E("MAI-4"), 0.22, 0.4); H("plume", D("MAI-1") + 0.12, 0.3, 1.6); H("frole", k.calme + 0.05, 0.2, 0.5); H("souffle", k.ferme - 0.1, 0.15, 1.6); H("frole", D("MAI-3") + 0.4, 0.1, 0.5); H("frole", D("MAI-3") + 1.0, 0.1, 0.5);
  B("lueur", D("MAI-3"), E("MAI-4"), 0.15, 0.7); H("fiole", k.ajoute - 0.05, 0.24, 1.6);
  // 4 juillet 1934 : presque rien
  B("matin", D("DEP-1"), E("DEP-3"), 0.16, 0.7); H("rideau", D("DEP-1") + 0.25, 0.16, 2.6); H("grave", D("DEP-1"), 0.17, 4.4); B("lueur", D("DEP-2"), E("DEP-2"), 0.13, 0.8); H("rideau", D("DEP-2") + 1.5, 0.1, 2.6);
  // Stockholm
  B("salle-gala", D("FIL-1"), E("FIL-3"), 0.17); B("bravos", D("FIL-1"), D("FIL-3") + 0.5, 0.2, 0.5); H("medaille", D("FIL-2") + 0.3, 0.2, 3); H("medaille", D("FIL-2") + 1.7, 0.14, 3); H("souffle", k.cherche, 0.08, 1.4);
  // le Panthéon
  B("parvis", D("PAN-1"), E("PAN-1"), 0.2, 0.2); B("nef", D("PAN-2"), E("PAN-3"), 0.26, 0.4); H("coupole", D("PAN-2") - 0.05, 0.22, 4.6); for (let i = 0; i < 4; i++) H(`pas-${1 + (i % 2)}`, D("PAN-3") + 0.4 + i * 0.7, 0.07, 0.6);
  B("crypte", D("PAN-4"), E("PAN-5"), 0.3, 0.3); H("plomb", k.clac - 0.9, 0.42, 4.4); H("liseret", k.lisere - 0.1, 0.2, 3.6); B("lueur", D("PAN-5"), E("PAN-5"), 0.12, 0.7);
  // les cahiers
  B("archives", D("CAH-1"), E("CAH-3"), 0.2, 0.25); H("couvercle", k.couvercle - 0.02, 0.28, 2); H("compteur", k.crache - 1.05, 0.2, E("CAH-3") - (k.crache - 1.05)); H("page", k.page - 0.1, 0.2, 1.2); B("lueur", D("CAH-3"), E("CAH-3"), 0.14, 0.6);
  // la petite fille : la neige, la porte, les noms
  B("neige", D("PET-1"), E("PET-2"), 0.26, 0.4); H("frole", k.seTourne, 0.12, 0.5); H("souffle", D("PET-1") + 0.6, 0.08, 1.4); H("frole", k.pousse - 0.3, 0.16, 0.5); H("pousse", k.pousse - 0.12, 0.3, 1.6);
  H("grande-porte", k.ouvre - 0.04, 0.46, 4); H("noms", k.ouvre + 0.18, 0.34, 6.2); H("envol", k.ouvre + 0.2, 0.2, 3.2); B("rue-noms", D("PET-3"), k.fin, 0.15, 0.9);
  // la question, l'aube
  B("lueur", D("QUE-1"), k.eteint + 3.2, 0.11, 1.0); H("extinction", k.eteint, 0.24, 6); H("aube", k.aube0 - 0.2, 0.3, Math.max(1, k.fin - k.aube0 + 0.2)); B("aube-oiseaux", k.aube0 + 1.6, k.fin, 0.17, 2.2); H("envol", k.aube0 + 2.4, 0.08, 3.2);
  return valides(S);
}
