/**
 * Sons du lieu « rosario » (vidéo Messi) — aucune voix, aucune musique, aucun dialogue. Rumeur du quartier, oiseaux, enfants au loin,
 * passes et frappes sur la terre battue, filet, sifflet du club, applaudissements de la grand-mère ; bourdonnement du négatoscope ;
 * cuisine du soir (tic-tac, pages du calendrier, petit clic stylisé, pièces qui tintent, tirelire) ; clapotis du fleuve ;
 * conclusion au coucher du soleil (vent, avion lointain, averse, éclaircie, nappe finale qui s'éteint avec le fondu au noir).
 * Sons synthétisés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-messi-a.ts` (video/public/sfx/messi/rosario/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete } from "../../../sonslib";
import { evenements } from "./histoire";

const S = (n: string) => `sfx/messi/rosario/${n}.wav`;

export function sonsRosario(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = evenements(data.mot);
  const out: Son[] = [];
  const h = (n: string, t: number, v: number, d = 3) => out.push(hit(S(n), t, v, d));
  const L = (n: string, t0: number, t1: number, v: number, f = 1.0) => {
    if (t1 - t0 > 0.4) out.push(boucle(S(n), t0, t1, v, f));
  };
  let ip = 0;
  const passe = (t: number, v = 0.45) => h(`passe-${ip++ % 4}`, t, v, 0.4);
  const touches = (t0: number, t1: number, pas: number, v = 0.22) => {
    for (let t = t0; t < t1; t += pas) passe(t, v);
  };

  // ================================================================ scène 0 : la rue, puis l'ombre sur le mur
  {
    const a = ev.r0_garcon;
    const b = ev.r0_ballon;
    L("quartier", a - 0.1, ev.r0_nom - 0.05, 0.4, 0.4);
    L("enfants", a - 0.1, ev.r0_hormone, 0.35, 0.4);
    passe(a - 0.02, 0.5);
    passe(a + 1.05, 0.5);
    passe(a + 2.12, 0.5);
    h("course-terre", a + 0.6, 0.35, 1.5);
    touches(b + 0.1, ev.r0_hormone - 0.1, 0.38);
    L("vent", ev.r0_hormone - 0.1, ev.r0_nom - 0.05, 0.4, 0.4);
  }

  // ================================================================ scène 1 : Rosario
  {
    const d0 = ev.r1_debut - 0.06;
    L("quartier", d0, ev.r1_medecins - 0.1, 0.35, 0.8);
    L("oiseaux", d0, ev.r1_medecins - 0.1, 0.3, 0.8);
    L("enfants", d0, ev.r1_chose, 0.25, 0.6);
    // B2 : les frères et le petit Lionel dans la rue
    const a2 = ev.r1_freres;
    passe(a2 + 0.3, 0.5);
    passe(a2 + 1.6, 0.5);
    passe(a2 + 2.8, 0.5);
    h("course-terre", a2 + 1.4, 0.3, 1.5);
    touches(ev.r1_petit, ev.r1_selon - 0.1, 0.34);
    // B3 : slalom au club
    h("sifflet", ev.r1_selon + 0.15, 0.28, 1);
    touches(ev.r1_selon + 0.4, ev.r1_jour - 0.2, 0.41, 0.25);
    // B4-B5 : le rang des grands, la grand-mère et l'entraîneur (aucun dialogue audible)
    out.push(...repete(S("pas-terre-0"), ev.r1_jour + 0.4, ev.r1_jour + 2.2, 0.55, 0.25, 0.4));
    // B6 : il joue bien, but, applaudissements
    const ts = ev.r1_joue + 3.0;
    touches(ev.r1_joue - 0.05, ts - 0.2, 0.36, 0.25);
    h("frappe", ts, 0.65, 0.5);
    h("filet", ts + 0.45, 0.55, 1.2);
    h("applaudir", ts + 0.3, 0.38, 2.6);
    // B7 : club de jeunes (rouge et noir)
    const a7 = ev.r1_huit;
    h("sifflet", a7 + 0.05, 0.22, 1);
    passe(a7 + 0.25, 0.5);
    touches(a7 + 0.95, a7 + 3.5, 0.36, 0.25);
    h("frappe", a7 + 3.65, 0.65, 0.5);
    h("filet", a7 + 4.15, 0.55, 1.2);
    // B8 : le rang, le vent
    L("vent", ev.r1_chose - 0.06, ev.r1_medecins - 0.06, 0.3, 0.5);
    // B9 : cabinet médical
    L("bourdon", ev.r1_medecins - 0.06, ev.r1_parents - 0.06, 0.25, 0.3);
    h("lampe", ev.r1_cause - 0.6, 0.35, 1.2);
    // B10-B11 : la cuisine, le soir
    L("grillons", ev.r1_parents - 0.06, ev.r1_continuer - 0.06, 0.22, 0.4);
    for (let t = ev.r1_parents + 0.2, k = 0; t < ev.r1_continuer - 0.2; t += 0.9, k++) h(k % 2 ? "toc" : "tic", t, 0.14, 0.3);
    h("pages", ev.r1_soir, 0.32, 4);
    h("capuchon", ev.r1_injection - 0.05, 0.22, 0.5);
    for (let t = ev.r1_cout + 0.6, k = 0; t < ev.r1_payer + 1.3; t += 0.36, k++) h(`piece-${k % 3}`, t, 0.18, 0.7);
    h("tirelire", ev.r1_payer + 0.25, 0.4, 1.4);
    // B12 : la berge
    L("clapotis", ev.r1_continuer - 0.06, ev.r1_fin, 0.42, 0.6);
    L("vent", ev.r1_continuer - 0.06, ev.r1_fin, 0.28, 0.6);
    L("oiseaux", ev.r1_continuer - 0.06, ev.r1_fin, 0.18, 0.6);
    h("roule-terre", ev.r1_continuer + 0.25, 0.3, 1.6);
    h("souffle", ev.r1_fin - 0.8, 0.35, 1.2);
  }

  // ================================================================ scène 6 : la conclusion au coucher du soleil
  {
    const d0 = ev.r6_fond - 0.06;
    const fin = data.fin;
    L("vent", d0, fin, 0.3, 1.0);
    L("oiseaux", d0, ev.r6_finales, 0.2, 0.6);
    L("quartier", d0, ev.r6_finales, 0.22, 0.6);
    const b = ev.r6_rues;
    L("enfants", b - 0.1, ev.r6_ocean, 0.28, 0.4);
    touches(b + 0.25, b + 4.2, 0.36, 0.25);
    h("frappe", b + 4.4, 0.6, 0.5);
    h("filet-bois", b + 4.8, 0.45, 0.6);
    h("avion", ev.r6_ocean - 0.4, 0.45, 6);
    L("pluie", ev.r6_finales - 0.2, ev.r6_gagnee + 0.6, 0.45, 0.4);
    h("eclaircie", ev.r6_gagnee, 0.38, 6);
    h("nappe-fin", ev.r6_garcon - 0.2, 0.42, Math.max(1, fin - (ev.r6_garcon - 0.2)));
  }
  return out;
}
