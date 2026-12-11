/**
 * Sons du lieu « akron » — aucune voix, aucune musique : hiver (vent, neige), rue de jour (oiseaux, feuilles, ville lointaine), bus et freins, cartons du défilé,
 * sonnerie et craie de la classe, rumeur de la table partagée (sans paroles), clés / serrure / porte de l'appartement, ballon qui roule, rebonds et filets calés
 * sur les trajectoires, balle de mousse, football (lancer, réception, pas dans l'herbe), couloir et portes du gymnase ; scène 6 : cour d'école, portes vitrées,
 * pluie puis lumières, rebonds lents de la balle cubique, nuit (vent, grillons), tintement du titre.
 * Sons synthétisés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-akron.ts` (video/public/sfx/lebron/akron/). Tous les instants viennent des mots et des trajectoires.
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import type { Habitant } from "../../../../ville/foule";
import { DEFILE_X, etatBebe, etatFoot, etatTerrain, habitants, porteAppart, rebondsFinale } from "./histoire";
import { bouclePro, detecterBalle, pasDeHabitant } from "./sonsOutils";

const S = (n: string) => `sfx/lebron/akron/${n}.wav`;

export function sonsAkron(_r: RecitBlocs, m: Minutage, plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = data.ev;
  const out: Son[] = [];
  const ajoute = (n: string, t: number, volume: number, duree?: number) => out.push({ src: S(n), t, volume, duree });
  const boucle = (n: string, t0: number, t1: number, v: number, ent = 0.8, sor = 0.8) => {
    if (t1 - t0 > 0.3) out.push(bouclePro(S(n), t0, t1, v, ent, sor));
  };
  const P = (id: string) => plans.find((p) => p.def.id === id);
  const deb = (id: string, def: number) => P(id)?.debut ?? def;
  const fin = (id: string, def: number) => P(id)?.fin ?? def;
  const hab = (() => {
    const tous = habitants(data.mot);
    return (id: string): Habitant | undefined => tous.find((h) => h.id === id);
  })();
  const pas = (id: string, t0: number, t1: number, foulee: number, a: string, b: string, v: number) =>
    pasDeHabitant(hab(id), t0, t1, foulee, (t, k) => ajoute(k % 2 ? b : a, t, v, 0.4));
  const balle = (etat: Parameters<typeof detecterBalle>[0], t0: number, t1: number, v: number, nomFilet = "filet") => {
    const nom = ["rebond-a", "rebond-b", "rebond-c"];
    const d = detecterBalle(etat, t0, t1);
    d.rebonds.forEach((r, i) => ajoute(nom[i % 3], r.t, v * (0.5 + 0.5 * r.v), 0.5));
    d.filets.forEach((t) => ajoute(nomFilet, t - 0.02, v * 1.1, 0.9));
  };

  // ================================================================ SCÈNE 1 : enfance à Akron
  const s1 = deb("s01a1", ev.akron_s1);
  const p2 = deb("s01a2", ev.akron_gloria);
  const p6 = deb("s01a6", ev.akron_cm1);
  const p7 = deb("s01a7", ev.akron_familles);
  const p8 = deb("s01a8", ev.akron_sixieme);
  const p10 = deb("s01a10", ev.akron_sport0);
  const p11 = deb("s01a11", ev.akron_panier);
  const p12 = deb("s01a12", ev.akron_basket);
  const p13 = deb("s01a13", ev.akron_foot);
  const p14 = deb("s01a14", ev.akron_jeu);
  const p15 = deb("s01a15", ev.akron_avenir);
  const p17 = deb("s01a17", ev.akron_attention);
  const f17 = fin("s01a17", ev.akron_fin1);

  // hiver : vent, flocons, carillon discret sur la date et le lieu
  boucle("vent-hiver", s1, p2 + 0.4, 0.15, 0.6, 0.6);
  boucle("neige", s1, p2 + 0.4, 0.08, 0.6, 0.6);
  ajoute("carillon-date", ev.akron_date - 0.02, 0.13, 4.5);
  ajoute("whoosh", ev.akron_akron - 0.08, 0.07, 0.6);
  // rue de jour (porche, bus, défilé, école, classe exceptée, table, appartement, terrain)
  boucle("oiseaux", p2 - 0.3, p6 + 0.1, 0.1);
  boucle("feuilles", p2 - 0.3, p6 + 0.1, 0.06);
  boucle("ville-loin", p2 - 0.3, p6 + 0.1, 0.06);
  // le bus arrive et freine devant l'abri
  boucle("moteur-bus", ev.akron_pauvrete - 0.3, ev.akron_voiture + 1.9, 0.12, 1.0, 0.6);
  ajoute("freins", ev.akron_voiture + 1.05, 0.1, 1.1);
  // le défilé : un carton posé à chaque nouveau logement
  {
    const t0 = ev.akron_stab - 0.06;
    const d = (ev.akron_ecole - 0.06 - t0) / DEFILE_X.length;
    for (let i = 0; i < DEFILE_X.length; i++) ajoute("carton", t0 + i * d + 0.25, 0.11, 1);
  }
  ajoute("sonnerie", ev.akron_ecole + 0.25, 0.07, 3.5);
  // la classe : salle calme, craie sur « 83 JOURS »
  boucle("classe", p6 - 0.05, p7 + 0.05, 0.12, 0.3, 0.3);
  ajoute("craie", ev.akron_jours - 0.25, 0.12, 1.4);
  // la table partagée : rumeur sans paroles, oiseaux
  boucle("table", p7 - 0.05, p8 + 0.3, 0.12, 0.3, 0.5);
  boucle("oiseaux", p7 - 0.05, p13 + 0.4, 0.07);
  boucle("ville-loin", p8 - 0.2, p10 + 0.2, 0.05);
  // l'appartement : pas, clés, serrure, porte
  pas("akron.gloria_appart", p8, ev.akron_appart + 1.3, 0.8, "pas-a", "pas-b", 0.08);
  ajoute("cles", ev.akron_trouvent + 0.15, 0.14, 0.9);
  ajoute("serrure", ev.akron_appart - 0.05, 0.12, 1.3);
  if (porteAppart(ev.akron_appart + 1.3, ev) > 0) ajoute("porte", ev.akron_appart + 0.08, 0.13, 2.1);
  // le terrain : le ballon roule jusqu'à lui, il le ramasse
  ajoute("balle-roule", ev.akron_sport0 + 0.4, 0.12, 2.4);
  ajoute("reception", ev.akron_sport - 0.22, 0.1, 0.6);
  // souvenir : le petit panier en plastique et la balle de mousse
  {
    const d = detecterBalle((T) => etatBebe(T, ev), p11, p12 - 0.05);
    d.rebonds.forEach((r) => ajoute("mousse", r.t, 0.1, 0.4));
    d.filets.forEach((t) => ajoute("plastique", t, 0.08, 0.8));
  }
  // basket avec les copains, puis seul, puis la nuit
  balle((T) => etatTerrain(T, ev), p12, p13 - 0.05, 0.2);
  ajoute("crissement-a", p12 + 0.6, 0.07, 0.6);
  ajoute("crissement-b", p12 + 1.5, 0.06, 0.6);
  balle((T) => etatTerrain(T, ev), p14, p17 - 0.05, 0.18);
  // football : lancer, réception, course dans l'herbe
  {
    const t0 = ev.akron_foot - 0.06;
    const lache = t0 + 1.25;
    const recoit = lache + 1.1;
    ajoute("lancer", lache - 0.05, 0.12, 0.4);
    ajoute("reception", recoit - 0.03, 0.14, 0.6);
    for (let t = t0 + 0.1, k = 0; t < Math.min(p14, t0 + 4.6); t += 0.3, k++) ajoute(k % 2 ? "pas-herbe-b" : "pas-herbe-a", t, 0.06, 0.35);
    void etatFoot;
  }
  // le soir puis la nuit sur le terrain
  boucle("feuilles", p14 - 0.2, p15 + 0.3, 0.05);
  boucle("vent-nuit", p15 - 0.2, p17 + 0.2, 0.1);
  boucle("grillons", p15 - 0.2, p17 + 0.2, 0.06);
  // le couloir : néons, pas, portes du gymnase, lumière
  boucle("couloir", p17 - 0.05, f17, 0.13, 0.3, 0.7);
  pas("akron.lbj_couloir", p17, f17, 0.7, "pas-carrelage-a", "pas-carrelage-b", 0.07);
  ajoute("portes-gym", ev.akron_attention + 0.55, 0.13, 2.1);
  boucle("gymnase", ev.akron_attention + 0.7, f17, 0.1, 0.8, 0.7);
  ajoute("whoosh", ev.akron_attention + 0.6, 0.06, 0.6);

  // ================================================================ SCÈNE 6 : l'héritage, l'école I PROMISE
  const a1 = deb("s06a1", ev.akron_heritage);
  const a3 = deb("s06a3", ev.akron_destine);
  const a4 = deb("s06a4", ev.akron_date2018);
  const a6 = deb("s06a6", ev.akron_manque);
  const fa6 = Math.min(fin("s06a6", ev.akron_fin2), ev.akron_fin2 + 0.4);
  boucle("oiseaux", a1 - 0.1, a3 + 0.2, 0.09);
  boucle("ville-loin", a1 - 0.1, a3 + 0.2, 0.05);
  ajoute("tintement", ev.akron_2011 - 0.02, 0.08, 2.3);
  ajoute("tintement", ev.akron_promise - 0.02, 0.09, 2.3);
  pas("akron.f0", a1, a3, 0.6, "pas-a", "pas-b", 0.05);
  pas("akron.mentor0", a1, a3, 0.8, "pas-b", "pas-a", 0.05);
  boucle("classe", a3 - 0.05, a4 + 0.05, 0.1, 0.3, 0.3);
  ajoute("page", ev.akron_destine + 0.6, 0.1, 0.7);
  ajoute("page", ev.akron_destine + 2.1, 0.08, 0.7);
  // 30 juillet 2018 : cour pleine, portes vitrées qui s'ouvrent
  boucle("cour", a4 - 0.05, a6 + 0.3, 0.13, 0.4, 0.5);
  boucle("oiseaux", a4 - 0.05, a6 + 0.3, 0.07, 0.4, 0.5);
  ajoute("carillon-date", ev.akron_date2018 - 0.02, 0.13, 4.5);
  ajoute("portes-coulissent", ev.akron_ouvre - 0.12, 0.12, 1.4);
  for (let i = 0; i < 6; i++) pas(`akron.file${i}`, ev.akron_ouvre, a6, 0.6, "pas-carrelage-a", "pas-carrelage-b", 0.035);
  boucle("classe", a6 - 0.05, fa6, 0.11, 0.3, 0.5);
  ajoute("page", ev.akron_manque + 0.5, 0.08, 0.7);

  // ================================================================ SCÈNE 6 : conclusion
  const b1 = deb("s06b1", ev.akron_mais);
  const b2 = deb("s06b2", ev.akron_commence);
  const b3 = deb("s06b3", ev.akron_pression);
  const b4 = deb("s06b4", ev.akron_titres);
  const b5 = deb("s06b5", ev.akron_question);
  const b7 = deb("s06b7", ev.akron_car);
  const b8 = deb("s06b8", ev.akron_autres);
  const b9 = deb("s06b9", ev.akron_queue);
  const fin9 = Math.min(fin("s06b9", m.duree), m.duree);
  // crépuscule : vent doux, feuilles, pas de Gloria et de son fils
  boucle("vent-nuit", b1 - 0.1, b3 + 0.3, 0.08, 0.8, 0.6);
  boucle("feuilles", b1 - 0.1, b3 + 0.3, 0.05, 0.8, 0.6);
  pas("akron.age0", b1, b2, 0.8, "pas-a", "pas-b", 0.04);
  pas("akron.gloria_fin", b2, b3, 0.75, "pas-a", "pas-b", 0.06);
  pas("akron.lbj_fin", b2, b3, 0.6, "pas-b", "pas-a", 0.05);
  // la pression : pluie fine, puis elle cesse et des lumières montent
  boucle("pluie", b3 - 0.1, b4 + 1.6, 0.16, 0.5, 1.4);
  ajoute("scintille", b4 + 0.7, 0.09, 1.8);
  ajoute("scintille", b4 + 2.0, 0.07, 1.8);
  // grand plan du quartier, l'école éclairée
  boucle("ville-loin", b5 - 0.1, b7 + 0.2, 0.06);
  boucle("vent-nuit", b5 - 0.1, b9 + 0.5, 0.08);
  ajoute("tintement", ev.akron_reponse + 0.1, 0.08, 2.3);
  // la balle du début : ralenti, rebonds lents, l'enfant l'attrape
  ajoute("ralenti", b7 - 0.05, 0.08, 4.2);
  rebondsFinale(ev).forEach((t, i) => ajoute(i % 2 ? "rebond-lent-b" : "rebond-lent-a", t, Math.max(0.08, 0.2 - 0.03 * i), 0.6));
  ajoute("prise-cube", ev.akron_autres + 0.88, 0.13, 0.6);
  boucle("grillons", b8 - 0.1, fin9, 0.06, 0.8, 2.5);
  // la caméra monte au-dessus d'Akron : la ville lointaine, le titre, puis tout s'éteint
  boucle("ville-loin", b8, fin9, 0.05, 1.0, 3.0);
  boucle("vent-nuit", b9 - 0.1, fin9, 0.08, 0.6, 3.0);
  ajoute("whoosh", b9 + 0.05, 0.05, 0.6);
  ajoute("carillon-titre", ev.akron_queue + 0.48, 0.12, 6);

  return out.filter((s) => Number.isFinite(s.t) && s.t >= 0 && (s.duree ?? 1) > 0.05);
}
