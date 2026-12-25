/**
 * « Règle n°33 » (regle-numero) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle se tait sur « Ses mains, non », puis revient avec la tresse.
 * Bruitages synthétisés (video/public/sfx/numero/, src/audio/synth-numero.ts), aucun mot ; tout est calé sur `E(d)`. LE dessert poussé a le même son aux trois âges et à la fin.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, EI, EZ, J_GARCON, J_OUBLI, J_PART_I, J_PART_Z, J_RUE, J_RUE2, J_VIENT, TEMPS_MAIN, mel, pas, t, type Plan } from "./histoire";
import type { Trajet } from "../physique/mouvement";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/numero/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { claque: 0.66, froisse: 0.5, montee: 0.22, cent: 0.44, plein: 0.36, bouton: 0.46, pose: 0.46, plateau: 0.46 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsNumero(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** Un son par appui, pendant le plan. */
  const foulees = (j: Trajet, ech: number, a: number, b: number, vol: number) => pas(j, ech).filter((x) => x > a + 0.03 && x < b - 0.02).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, vol));
  const P = (p: Plan): [number, number] => [e.c(p), e.fc(p)], sil0 = q("effet") + 0.04, sil1 = e.fil1;

  // ---------------------------------------------------------------- Musique : silence sur « Ses mains, non », retour avec le premier fil
  const base = courbeMarque(fin, [[t(d, 4, 3) - 0.1, t(d, 4, 4) + 0.7], [sil0, sil1]]);
  const souffle = (x: number) => (x > sil0 && x < sil1 ? 0 : x >= sil1 && x < sil1 + 0.7 ? (x - sil1) / 0.7 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * souffle(x), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x > sil0 && x < sil1 ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("cour", 0.5, fenetres([[0.35, q("panneau"), 0.34], [q("chanson"), q("nuit"), 0.36], [q("lendemain"), q("midi"), 0.36]], fin));
  boucle("rue", 0.5, fenetres([[q("panneau"), q("ciel"), 0.38], [q("abonne"), q("question"), 0.38]], fin));
  boucle("ciel", 0.5, fenetres([[q("ciel"), q("six"), 0.42]], fin));
  boucle("cantine", 0.5, fenetres([[q("six"), q("chanson"), 0.36], [q("midi"), q("plateau"), 0.42], [q("plateau"), sil0, 0.26], [e.plein - 0.4, q("abonne"), 0.36], [q("question"), fin + 1, 0.32]], fin));
  boucle("nuit", 0.5, fenetres([[q("nuit"), q("lendemain"), 0.4]], fin));

  // ---------------------------------------------------------------- 1 T'es qui ?
  J("claque", 0, 0.66, { duck: 0.2 }); J("froisse", 0.05, 0.46, { duck: 0.3 }); J("mollit", 1.0, 0.3); J("tissu", q("polie") + 0.06, 0.24); J("tissu", e.tend, 0.28); J("papier", q("prenom") + 0.1, 0.18);
  // ---------------------------------------------------------------- 2 La règle
  J("clochette", q("panneau") + 0.05, 0.24); J("colle", t(d, 1, 2) - 0.02, 0.3); foulees(J_RUE(d), 1, ...P("panneau"), 0.18); J("file", q("ciel") - 0.05, 0.34); for (let k = 0; k < 4; k++) J(`fil-${3 + 2 * k}`, q("ciel") + 0.15 + 0.36 * k, 0.13);
  J("eteint", e.eteint, 0.46, { duck: 0.35 }); foulees(J_OUBLI(d), 1, ...P("eteint"), 0.26);
  // ---------------------------------------------------------------- 3 Depuis le CP : LE geste, trois fois le même son
  for (const p of [e.p6, e.p9, e.p13]) { J("glisse", p + 0.28, 0.4, { duck: 0.4 }); J("tremble", p + 0.72, 0.2); J("cuillere", p + 0.98, 0.2); }
  J("sac", e.non, 0.36); J("chaise", e.non + 0.45, 0.24); foulees(J_GARCON(d), 0.86, ...P("place"), 0.2);
  for (let k = 0; k < 3; k++) J(`note-${1 + k}`, q("chanson") + 0.04 + 0.3 * k, 0.32); for (let k = 0; k < 5; k++) J(`tape-${1 + k}`, e.main0 + (k + 1) * TEMPS_MAIN - 0.03, 0.4, { duck: 0.45 });
  // ---------------------------------------------------------------- 4 Pour un feutre ; effacer
  J("tendue", q("duel") + 0.1, 0.34); J("tendue", q("duel") + 1.05, 0.38); J("roule", e.tombe - 0.3, 0.36); J("tombe", e.tombe + 0.38, 0.42, { duck: 0.4 }); foulees(J_PART_I(d), EI, ...P("feutre"), 0.28); foulees(J_PART_Z(d), EZ, ...P("feutre"), 0.24);
  J("hesite", t(d, 4, 0) + 0.2, 0.32); J("hesite", t(d, 4, 1) + 0.42, 0.34); J("cuillere", e.appuie + 0.14, 0.12); J("clic", e.clic, 0.48, { duck: 0.3 }); J("miettes", e.clic + 0.14, 0.38, { duck: 0.4 });
  // ---------------------------------------------------------------- 5 T'es nouvelle ?
  foulees(J_VIENT(d), EZ, ...P("lendemain"), 0.32); J("tissu", e.coucou, 0.26); J("larme", e.triste, 0.28);
  // ---------------------------------------------------------------- 6 Tout essayé
  for (let k = 0; k < 5; k++) J("vide", e.seuleMain + (k + 1) * TEMPS_MAIN - 0.1, 0.34 - 0.03 * k); J("clap-1", e.rien + 0.24, 0.22);
  J("papier", q("photos") + 0.02, 0.4); J("tissu", e.montre, 0.24); J("papier", q("photos") + 0.9, 0.16);
  for (let k = 0; k < 3; k++) J(`note-${1 + ((k * 2) % 3)}`, q("chante") + 0.03 + 0.3 * k, 0.3); for (let k = 0; e.applaudit + 0.45 + 0.62 * k < e.fc("chante") - 0.1; k++) { J("clap-1", e.applaudit + 0.25 + 0.5 * k, 0.32); J("clap-2", e.applaudit + 0.33 + 0.56 * k, 0.18); J("clap-3", e.applaudit + 0.41 + 0.62 * k, 0.16); }
  // ---------------------------------------------------------------- 7 Dans l'autre sens
  J("clic", e.tape + 0.2, 0.26); J("jaillit", e.jaillit, 0.42, { duck: 0.4 }); J("file", mel(e.jaillit, e.arrive, 0.4), 0.3); J("cherche", e.arrive, 0.34); J("retombe", e.retombe + 0.12, 0.4, { duck: 0.45 });
  // ---------------------------------------------------------------- 8 Toute seule ; un plateau (le bruit d'abord)
  J("chariot", q("midi") + 0.1, 0.26); J("feutre", e.poseFeutre, 0.4); J("chariot", q("fond") + 0.2, 0.3); J("cuillere", q("fond") + 0.9, 0.16); J("cuillere", q("fond") + 1.35, 0.13);
  J("plateau", e.bruit, 0.46, { duck: 0.3 }); J("pose", e.pose, 0.46, { duck: 0.35 }); J("tremble", e.pose + 0.1, 0.24); J("chaise", e.assied, 0.36);
  J("cuillere", e.regardeD + 0.1, 0.16); J("tissu", e.hausse, 0.24); J("larme", t(d, 11, 3), 0.28);
  // ---------------------------------------------------------------- 9 L'effet : silence, LE geste, un fil, dix, cent
  J("montee", q("effet") - 0.92, 0.18); J("glisse", e.p + 0.28, 0.32, { duck: 0.25 }); J("fil-1", e.fil1, 0.44, { duck: 0.35 });
  for (let k = 0; k < 9; k++) J(`fil-${2 + k}`, e.dix + 0.075 * k, 0.2 + 0.01 * k); J("cent", e.cent, 0.42, { duck: 0.4 }); J("plein", e.cent + 0.35, 0.34); J("chaise", e.cent + 0.3, 0.2); J("chaise", e.cent + 0.62, 0.16);
  // ---------------------------------------------------------------- 10 On a tout recommencé
  J("tissu", e.tendZ, 0.24); for (let k = 0; k < 3; k++) J(`tape-${1 + k}`, e.main1 + (k + 1) * TEMPS_MAIN - 0.03, 0.4, { duck: 0.45 }); J("fil-8", e.rire, 0.26); J("fil-10", e.rire + 0.14, 0.24); J("cent", q("debut") + 0.05, 0.24); J("cuillere", q("debut") + 0.7, 0.14);
  // ---------------------------------------------------------------- 11 Et toi ?
  J("file", q("abonne") - 0.05, 0.28); J("bouton", e.bouton + 0.55, 0.46, { duck: 0.35 }); foulees(J_RUE2(d), 1, ...P("abonne"), 0.14); J("panneau", e.tournePan, 0.38, { duck: 0.4 }); J("feutre", q("question") + 0.2, 0.26); J("clin", e.clin, 0.32); J("question", t(d, 13, 15) - 0.05, 0.28);
  return valides(c.sons);
}
