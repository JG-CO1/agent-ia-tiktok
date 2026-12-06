/**
 * Lieu « quartier » — bande son (aucune voix, aucune musique) : vent de rue et grillons du soir, pas sur le trottoir, tempête (pluie, tonnerre),
 * souffle du terrain vide, poignée secouée, serrure, coupure de toutes les lumières, porte qui grince, inscription qui s'allume, photo, bip du téléphone, cloche lointaine.
 * Sons synthétisés par `npx tsx scripts/gen-sfx-longue-a.ts` (video/public/sfx/longue/quartier/). Tous les instants viennent des événements (mots).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../contrat";
import type { DonneesConte } from "../../../lib";

const S = (n: string) => `sfx/longue/quartier/${n}.wav`;

export function sons(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const fin = data.fin;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number, extra: Partial<Son> = {}) => out.push({ src: S(n), t, volume, duree, ...extra });
  const pas = (t0: number, t1: number, pas_s: number, v: number) => {
    let k = 0;
    for (let t = t0; t < t1; t += pas_s) ajoute(k++ % 2 ? "pas-trottoir-b" : "pas-trottoir-a", t, v, 0.28);
  };
  const boucleDe = (n: string, t0: number, t1: number, v: number, ent = 1.0, sor = 1.0) => out.push({ src: S(n), t: t0, volume: v, duree: t1 - t0, boucle: true, enveloppe: [[0, 0], [ent, 1], [Math.max(ent, t1 - t0 - sor), 1], [t1 - t0, 0]] });

  const t0 = ev["quartier.debut"];
  const tempete = ev["quartier.tempete"];
  const matin = ev["quartier.matin"];
  const soir = ev["quartier.soir"];

  // rue du soir (début) puis soir suivant
  boucleDe("vent-rue", t0, tempete + 0.5, 0.08, 0.8, 0.8);
  boucleDe("grillons", t0, tempete + 0.3, 0.07, 1.0, 0.6);
  pas(t0 + 0.2, data.mot(1, 17), 0.5, 0.2);
  pas(data.mot(1, 20), ev["quartier.voisin"] + 1.0, 0.5, 0.18);

  // tempête racontée par le voisin
  boucleDe("pluie", tempete, matin + 0.4, 0.2, 0.5, 0.6);
  for (let k = 0; k < 3; k++) ajoute("tonnerre", ev[`quartier.eclair${k}`] + 0.12, 0.38 - k * 0.06, 4.0);
  ajoute("souffle-vide", tempete, 0.1, 6.0);

  // le lendemain : le terrain vide
  boucleDe("vent-vide", matin, soir + 0.4, 0.1, 0.8, 0.6);
  ajoute("souffle-vide", ev["quartier.disparait"] - 0.4, 0.22, 7.0);

  // un soir : la petite fille
  boucleDe("vent-rue", soir - 0.4, data.mot(1, 89), 0.07, 1.0, 0.5);
  boucleDe("grillons", soir - 0.4, data.mot(1, 89), 0.06, 1.0, 0.5);
  pas(soir - 0.2, soir + 1.6, 0.34, 0.2);
  const essaie = ev["quartier.essaie"];
  ajoute("poignee", essaie, 0.4, 1.6);
  ajoute("poignee", essaie + 2.5, 0.3, 1.6);
  ajoute("serrure", ev["quartier.verrou"] - 0.3, 0.38, 0.9);

  // toutes les fenêtres s'éteignent d'un coup
  ajoute("coupure", ev["quartier.eteint"], 0.5, 1.8);
  ajoute("souffle-vide", ev["quartier.eteint"] + 0.5, 0.16, 7.0);
  ajoute("serrure", ev["quartier.cle"], 0.32, 0.9);
  ajoute("porte-grince", ev["quartier.ouvre"] - 0.1, 0.4, 2.4);

  // l'inscription
  ajoute("inscription", ev["quartier.inscr"], 0.34, 3.6);
  for (let i = 0; i < 5; i++) ajoute("bip", ev[`quartier.mots${i}`], 0.05, 0.5);

  // le téléphone
  ajoute("photo-clic", ev["quartier.photo"], 0.5, 0.5);
  ajoute("bip", ev["quartier.tel"], 0.18, 0.5);
  ajoute("bip", ev["quartier.galerie"], 0.12, 0.5);
  ajoute("cloche-lointaine", ev["quartier.cloche"], 0.4, Math.max(1, fin - ev["quartier.cloche"]));

  return out.filter((s) => s.t >= 0 && (s.duree ?? 1) > 0.05 && (s.volume ?? 1) > 0.01);
}
