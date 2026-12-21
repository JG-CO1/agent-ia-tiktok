/**
 * Sons du lieu « madere » (vidéo Ronaldo) — aucune voix, aucune musique, aucun dialogue. Ressac et vagues contre le mur de mer, mouettes,
 * vent du large, rue de Madère, oiseaux, enfants au loin (rumeur sans paroles) ; jonglages calés sur les rebonds visibles ; télévision
 * neigeuse, tôle qui craque, pièces, casserole, serpillière et seau ; porte et filet de ballons du local ; chaise, volets, saut, course dans
 * l'escalier ; dribbles, frappe au ralenti, filets, sifflet, applaudissements ; port, corne et moteur du ferry ; survol, rumeur de stades
 * lointains ; pluie, éclaircie et nappe finale qui s'éteint avec le fondu au noir.
 * Sons synthétisés par `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-ronaldo-a.ts` (video/public/sfx/ronaldo/madere/).
 */
import type { Son } from "../../../../minuit/sons";
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { PlanLongue } from "../../../longue/contrat";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, repete } from "../../../sonslib";
import { evenements } from "./histoire";
import { phaseJongle } from "./jeu";

const S = (n: string) => `sfx/ronaldo/madere/${n}.wav`;

export function sonsMadere(_r: RecitBlocs, _m: Minutage, _plans: PlanMinute<PlanLongue>[], data: DonneesConte): Son[] {
  const ev = evenements(data.mot);
  const out: Son[] = [];
  const h = (n: string, t: number, v: number, d = 3) => out.push(hit(S(n), t, v, d));
  const L = (n: string, t0: number, t1: number, v: number, f = 1.0) => {
    if (t1 - t0 > 0.4) out.push(boucle(S(n), t0, t1, v, Math.min(f, (t1 - t0) / 2.5)));
  };
  let ip = 0;
  const passe = (t: number, v = 0.42) => h(`passe-${ip++ % 4}`, t, v, 0.4);
  const touches = (t0: number, t1: number, pas: number, v = 0.22) => {
    for (let t = t0; t < t1; t += pas) passe(t, v);
  };
  let ir = 0;
  /** Rebonds de jonglage aux instants où le ballon touche le pied (même phase que l'image). */
  const jongles = (t0: number, t1: number, g: number, v = 0.32) => {
    for (let k = Math.ceil(t0 * 1.35 + g * 0.37); ; k++) {
      const t = (k - g * 0.37) / 1.35;
      if (t >= t1) break;
      if (t >= t0 && phaseJongle(t + 0.001, g) < 0.05) h(`rebond-${ir++ % 3}`, t, v, 0.5);
    }
  };
  let is = 0;
  const pas = (base: string, n: number, t0: number, t1: number, p: number, v: number) => {
    for (let t = t0; t < t1; t += p) h(`${base}-${is++ % n}`, t, v, 0.4);
  };

  // ================================================================ scène 0 : l'aube sur l'île, puis la valise sur la jetée
  {
    const a = ev.md0_enfant - 0.06;
    const t1 = ev.md0_nom - 0.06;
    const tj = ev.md0_enfant + 1.75;
    L("ressac", a, t1, 0.42, 0.5);
    L("vent", a, t1, 0.22, 0.5);
    L("mouettes", a, t1, 0.2, 0.5);
    h("chute", a + 0.15, 0.4, 2);
    h("prise", tj, 0.5, 0.6);
    jongles(tj + 0.3, t1, 5, 0.34);
    const d = ev.md0_depart - 0.06;
    const d1 = ev.md0_travail - 0.06;
    L("port", d, d1, 0.42, 0.4);
    L("mouettes", d, d1, 0.18, 0.4);
    h("corne-loin", d + 0.2, 0.28, 3);
    pas("pas-beton", 2, d + 0.25, d1, 0.46, 0.3);
  }

  // ================================================================ scène 1 : Madère
  {
    const d0 = ev.md1_debut - 0.06;
    // survol de l'île
    L("vent-large", d0, ev.md1_funchal + 0.4, 0.34, 0.6);
    L("ressac-loin", d0, ev.md1_funchal + 0.4, 0.28, 0.6);
    L("mouettes", d0 + 1.2, ev.md1_funchal + 0.4, 0.14, 0.6);
    h("souffle", d0, 0.4, 1.4);
    // Funchal, la terrasse : les quatre enfants
    const a2 = ev.md1_funchal;
    L("rue", a2 - 0.06, ev.md1_prenom, 0.3, 0.6);
    L("oiseaux", a2 - 0.06, ev.md1_prenom, 0.22, 0.6);
    h("whoosh", a2 - 0.1, 0.22, 1);
    passe(a2 + 1.0, 0.42);
    passe(a2 + 1.8, 0.42);
    touches(a2 + 2.3, ev.md1_jeune + 0.3, 0.34, 0.18);
    pas("pas-pierre", 2, ev.md1_jeune - 0.5, ev.md1_jeune + 0.3, 0.22, 0.16);
    // la télévision
    const a3 = ev.md1_prenom - 0.06;
    L("interieur", a3, ev.md1_famille, 0.22, 0.4);
    L("tv-neige", a3, ev.md1_prenom + 0.7, 0.3, 0.3);
    h("clic-tv", ev.md1_prenom + 0.65, 0.35, 0.6);
    L("tv-western", ev.md1_prenom + 0.65, ev.md1_famille - 0.06, 0.26, 0.4);
    // le toit de tôle, l'océan
    const a4 = ev.md1_famille - 0.06;
    L("vent", a4, ev.md1_argent, 0.3, 0.5);
    L("rue", a4, ev.md1_argent, 0.18, 0.5);
    L("ressac-loin", a4, ev.md1_argent, 0.22, 0.5);
    L("mouettes", a4, ev.md1_argent, 0.24, 0.5);
    h("tole", a4 + 0.9, 0.3, 1.5);
    h("tole", a4 + 3.4, 0.22, 1.5);
    jongles(a4 + 0.2, ev.md1_argent, 31, 0.12);
    // la cuisine
    const a5 = ev.md1_argent - 0.06;
    L("interieur", a5, ev.md1_pere, 0.22, 0.4);
    h("piece-0", ev.md1_argent + 0.15, 0.4, 0.8);
    h("piece-1", ev.md1_argent + 0.55, 0.34, 0.8);
    h("piece-2", ev.md1_argent + 1.25, 0.26, 0.8);
    L("casserole", ev.md1_mere - 0.3, ev.md1_menage + 0.4, 0.3, 0.4);
    h("seau", ev.md1_menage + 0.4, 0.38, 1);
    out.push(...repete(S("serpillere"), ev.md1_menage + 0.6, ev.md1_pere - 0.2, 0.74, 0.3, 0.7));
    // le local du matériel
    const a6 = ev.md1_pere - 0.06;
    L("salle", a6, ev.md1_vite, 0.24, 0.4);
    L("enfants", a6, ev.md1_vite, 0.1, 0.4);
    h("porte", a6 + 0.1, 0.38, 1.2);
    pas("pas-beton", 2, ev.md1_pere + 0.15, ev.md1_pere + 2.35, 0.48, 0.3);
    h("filet-ballons", ev.md1_pere + 2.65, 0.5, 1.2);
    h("prise", ev.md1_pere + 3.3, 0.4, 0.6);
    // la ruelle : jonglage
    const a7 = ev.md1_vite - 0.06;
    L("rue", a7, ev.md1_parrain, 0.3, 0.4);
    L("oiseaux", a7, ev.md1_parrain, 0.2, 0.4);
    h("whoosh", a7, 0.2, 1);
    jongles(a7, ev.md1_parrain, 60, 0.34);
    // l'assiette laissée, le parrain
    const a8 = ev.md1_parrain - 0.06;
    L("interieur", a8, ev.md1_ou, 0.22, 0.3);
    h("chaise", ev.md1_repas + 0.15, 0.4, 0.8);
    pas("pas-plancher", 1, ev.md1_repas + 0.35, ev.md1_ou, 0.2, 0.2);
    touches(ev.md1_repas + 0.7, ev.md1_ou - 0.1, 0.36, 0.16);
    // la fenêtre
    const a9 = ev.md1_ou - 0.06;
    const tf = ev.md1_fenetre - 0.2;
    const tsol = tf + 0.35 + 0.7 + 0.35;
    L("rue", a9, ev.md1_dix, 0.24, 0.4);
    L("ressac-loin", a9, ev.md1_dix, 0.2, 0.4);
    h("volet", ev.md1_fenetre - 0.45, 0.48, 1.4);
    h("saut", tsol, 0.45, 0.6);
    pas("pas-pierre", 2, tsol + 0.25, ev.md1_dix - 0.1, 0.17, 0.24);
    touches(tsol + 0.3, ev.md1_dix - 0.1, 0.34, 0.16);
    // le terrain de terre : dribbles, frappe au ralenti, encore
    const a10 = ev.md1_dix - 0.06;
    const ts = ev.md1_tire;
    const ts2 = ts + 2.3;
    L("enfants", a10, ev.md1_nacional, 0.24, 0.4);
    L("ressac", a10, ev.md1_nacional, 0.22, 0.4);
    touches(ev.md1_dix + 0.05, ts - 0.4, 0.3, 0.24);
    h("course-terre", ev.md1_dix + 0.3, 0.28, 2.5);
    h("frappe-lente", ts - 0.3, 0.62, 2.4);
    h("filet", ts + 1.0, 0.5, 1.2);
    h("applaudir", ts + 1.05, 0.32, 2.4);
    passe(ts + 1.4, 0.3);
    h("frappe", ts2, 0.6, 0.5);
    h("filet", ts2 + 0.42, 0.48, 1.2);
    // le petit club
    const a12 = ev.md1_nacional - 0.06;
    L("enfants", a12, ev.md1_2001, 0.22, 0.4);
    L("ressac-loin", a12, ev.md1_2001, 0.22, 0.4);
    h("sifflet", ev.md1_nacional + 0.02, 0.28, 0.8);
    passe(ev.md1_nacional + 0.1, 0.42);
    touches(ev.md1_nacional + 0.65, ev.md1_nacional + 2.6, 0.32, 0.22);
    h("frappe", ev.md1_nacional + 2.9, 0.62, 0.5);
    h("filet", ev.md1_nacional + 3.35, 0.5, 1.2);
    h("applaudir", ev.md1_nacional + 3.25, 0.34, 2.4);
    h("whoosh", ev.md1_talent - 0.3, 0.2, 1);
    // l'heure dorée, 2001
    const a13 = ev.md1_2001 - 0.06;
    L("vagues-mur", a13, ev.md1_reve, 0.4, 0.4);
    L("vent", a13, ev.md1_reve, 0.22, 0.4);
    L("mouettes", a13, ev.md1_reve, 0.18, 0.4);
    h("espoir", a13 + 0.1, 0.28, 4);
    // le départ
    const a14 = ev.md1_reve - 0.06;
    L("port", a14, ev.md1_fin, 0.38, 0.4);
    L("mouettes", a14, ev.md1_fin, 0.2, 0.4);
    pas("pas-beton", 2, ev.md1_reve + 0.2, ev.md1_reve + 2.4, 0.44, 0.26);
    pas("pas-beton", 2, ev.md1_reve + 3.7, ev.md1_reve + 5.3, 0.44, 0.22);
    h("corne", ev.md1_quitter, 0.36, 4);
    const tc = ev.md1_traverser + 0.6;
    L("moteur-ferry", ev.md1_traverser - 0.06, ev.md1_fin, 0.3, 0.8);
    L("vent-large", ev.md1_traverser - 0.06, ev.md1_fin, 0.24, 0.8);
    h("corne", tc - 0.4, 0.3, 4);
    h("whoosh", ev.md1_fin - 0.5, 0.3, 1);
  }

  // ================================================================ scène 6 : la conclusion au coucher du soleil
  {
    const d0 = ev.md6_ile - 0.06;
    const fin = data.fin;
    L("vent-large", d0, ev.md6_jamais, 0.32, 0.5);
    h("survol", d0, 0.42, 4.5);
    h("stade-loin", ev.md6_stades - 0.2, 0.26, 3.5);
    // retour à l'île
    const a2 = ev.md6_jamais - 0.06;
    L("ressac", a2, ev.md6_fond, 0.34, 0.5);
    L("mouettes", a2, ev.md6_fond, 0.2, 0.5);
    L("vent", a2, ev.md6_fond, 0.22, 0.5);
    // le ballon seul dans la ruelle
    const a3 = ev.md6_fond - 0.06;
    L("vent", a3, ev.md6_celui, 0.24, 0.5);
    L("ressac-loin", a3, ev.md6_celui, 0.24, 0.5);
    h("scintille", a3 + 0.1, 0.3, 2.5);
    // la fenêtre (rappel)
    const a4 = ev.md6_celui - 0.06;
    const tsol = ev.md6_celui + 1.75 + 0.45 + 0.65 + 0.35;
    L("interieur", a4, ev.md6_mer, 0.16, 0.4);
    L("ressac-loin", a4, ev.md6_mer, 0.24, 0.4);
    pas("pas-plancher", 1, ev.md6_celui + 0.1, ev.md6_celui + 1.7, 0.36, 0.2);
    h("prise", ev.md6_celui + 1.75, 0.34, 0.6);
    h("saut", tsol, 0.4, 0.6);
    pas("pas-pierre", 2, tsol + 0.25, ev.md6_mer - 0.1, 0.17, 0.18);
    // la promenade, le ferry au loin
    const a5 = ev.md6_mer - 0.06;
    L("vagues-mur", a5, ev.md6_celui3, 0.4, 0.4);
    L("mouettes", a5, ev.md6_celui3, 0.16, 0.4);
    h("corne-loin", ev.md6_mer + 1.2, 0.24, 3);
    // le terrain : but, pluie, éclaircie
    const a6 = ev.md6_celui3 - 0.06;
    const tf = ev.md6_finales + 0.35;
    L("enfants", a6, ev.md6_blessures, 0.18, 0.4);
    touches(ev.md6_celui3 + 0.1, tf - 0.2, 0.3, 0.22);
    h("frappe", tf, 0.58, 0.5);
    h("filet", tf + 0.45, 0.46, 1.2);
    L("pluie", ev.md6_blessures - 0.4, ev.md6_departs + 0.5, 0.42, 0.4);
    h("eclaircie", ev.md6_departs - 0.1, 0.36, 5);
    // l'enfant et l'adulte face à l'océan ; la grue ; le fondu au noir
    const a7 = ev.md6_enfant - 0.06;
    L("ressac", a7, fin, 0.3, 1.5);
    L("vent", a7, fin, 0.16, 1.5);
    h("nappe-fin", a7 - 0.15, 0.42, Math.max(1, fin - a7 + 0.15));
  }
  return out;
}
