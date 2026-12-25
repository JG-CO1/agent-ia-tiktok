/**
 * « Règle n°35 » (regle-gant) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle se tait juste avant l'effet, pendant la « seconde » arrêtée, et tant que la main de papi reste ouverte ; elle revient quand il la referme.
 * Bruitages synthétisés (video/public/sfx/gant/, src/audio/synth-gant.ts), aucun mot ; tout est calé sur `E(d)` et sur les appuis des trajets.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, EI, J_CHAINE, J_ECOLE, J_FOIREV, J_G1, J_G2, J_G3, J_MOUFLE, J_PONT, J_PORTAIL, J_REPART, J_SOIR, J_TIRE, mel, pas, t, type Plan, type Trajet } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/gant/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { claque: 0.7, montee: 0.24, allume: 0.44, orgue: 0.36, bouscule: 0.52, bouton: 0.46, pose: 0.5, bonnet: 0.46, freine: 0.46 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsGant(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const P = (p: Plan): [number, number] => [e.c(p), e.fc(p)];
  /** Un son par appui, pendant [a, b]. */
  const foulees = (j: Trajet, ech: number, [a, b]: [number, number], vol: number, son = "neige") => pas(j, ech).filter((x) => x > a + 0.03 && x < b - 0.02).forEach((x, k) => J(`${son}-${1 + (k % 3)}`, x - 0.01, vol));
  /** Les petits doigts qui trottent (index, majeur) : régulier et pressé. */
  const trotte = (a: number, b: number, vol: number, son = "trotte", dt = 0.115) => { for (let x = a, k = 0; x < b; x += dt, k++) J(`${son}-${1 + (k % 3)}`, x, vol * (k % 2 ? 0.8 : 1)); };
  const noir0 = q("foire") + 0.02, noir1 = e.allume, sec0 = e.fige + 0.2, sec1 = q("retrouve") + 0.1, main0 = e.donne - 0.15, main1 = e.ferme + 0.15;

  // ---------------------------------------------------------------- Musique : elle se tait avant l'effet, pendant la seconde arrêtée, et tant que sa main reste ouverte
  const trous: Array<[number, number]> = [[noir0 - 0.35, noir1], [sec0, sec1], [main0, main1]], base = courbeMarque(fin, trous);
  const tait = (x: number) => { for (const [a, b] of trous) { if (x >= a && x < b) return 0; if (x >= b && x < b + 0.7) return (x - b) / 0.7; if (x < a && x > a - 0.3) return (a - x) / 0.3; } return 1; };
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * tait(x), { duck: 0.5, chute: t(d, 11, 11) }); // chute : « Alors, j'ai pris la sienne »
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("parc", 0.5, fenetres([[0.3, q("guide"), 0.4], [q("rouge"), q("poche"), 0.42], [q("ville"), q("cuisine"), 0.44]], fin));
  boucle("rue", 0.5, fenetres([[q("guide"), q("rouge"), 0.42], [q("poche"), q("ville"), 0.42], [q("pieton"), q("table"), 0.34]], fin));
  boucle("cuisine", 0.5, fenetres([[q("cuisine"), q("piscine"), 0.4], [q("table"), noir0 + 0.1, 0.4], [q("retrouve"), q("heures"), 0.4], [q("personne"), q("lamain"), 0.42], [q("lamain"), q("soir"), 0.5]], fin));
  boucle("foire", 0.5, fenetres([[e.allume + 0.1, e.fige - 0.05, 0.42], [q("heures"), q("personne"), 0.2]], fin));
  boucle("fete", 0.5, fenetres([[q("soir"), fin + 1, 0.4]], fin));

  // ---------------------------------------------------------------- 0 Il l'arrache
  J("claque", 0, 0.7, { duck: 0.15 }); J("serre", e.agrippe, 0.4, { duck: 0.35 }); J("glisse", e.arrache, 0.42, { duck: 0.4 }); J("bonnet", e.bonnet - 0.03, 0.46, { duck: 0.35 }); J("poudre", e.arrache + 0.12, 0.3);
  J("gigote", q("dedans") + 0.03, 0.34, { duck: 0.45 }); J("renifle", q("dedans") + 0.5, 0.2, { duree: 0.4 }); J("crisse", q("tire") - 0.01, 0.42, { duck: 0.4 }); foulees(J_TIRE(d), EI, P("tire"), 0.32); J("poudre", q("tire") + 0.2, 0.28); J("tissu", e.q("tire", 0.42), 0.26);
  // ---------------------------------------------------------------- 1 La règle
  J("panneau", q("panneau") - 0.3, 0.3); J("freine", q("panneau") + 0.05, 0.28, { duree: 0.5 }); for (let k = 0; k < 3; k++) J("laine", q("panneau") + 0.55 + 0.75 * k, 0.14);
  J("grille", q("interdit") + 0.04, 0.26); J("gigote", t(d, 1, 9) - 0.05, 0.24); J("laine", t(d, 1, 12) + 0.12, 0.2); J("serre", t(d, 1, 13) + 0.12, 0.16);
  J("velo", q("guide") + 0.1, 0.18); foulees(J_G1(d), 0.96, P("guide"), 0.16); foulees(J_G2(d), 1, P("guide"), 0.14); foulees(J_G3(d), 1, [q("guide") + 1.2, e.fc("guide")], 0.22); J("laine", q("guide") + 0.4, 0.18); J("glisse", t(d, 1, 21) - 0.1, 0.2, { duree: 0.7 });
  // ---------------------------------------------------------------- 2 Le petit rouge
  J("gigote", t(d, 2, 3) - 0.05, 0.22); J("renifle", t(d, 2, 5) + 0.35, 0.26); J("laine", q("grille") + 0.1, 0.12); J("grille", q("grille") + 0.03, 0.14); J("cloche", q("grille") + 0.7, 0.1); J("tissu", q("doigt") + 0.1, 0.18);
  J("enfile", e.entre - 0.2, 0.32, { duck: 0.45 }); J("serre", e.serre, 0.4, { duck: 0.35 }); J("crisse", e.tire, 0.42, { duck: 0.35 }); J("glisse", e.tire + 0.06, 0.36, { duck: 0.4 }); J("poudre", e.tire + 0.12, 0.26);
  // ---------------------------------------------------------------- 3 Une poche, un porte-manteau, toute la ville
  trotte(q("poche") + 0.1, e.plonge - 0.2, 0.2); J("renifle", e.q("poche", 0.3), 0.26); J("poche", e.plonge - 0.2, 0.42, { duck: 0.4 }); J("chapeau", e.chapeau, 0.26); foulees(J_MOUFLE(d), 0.5, [q("poche"), q("poche") + 0.4], 0.1);
  trotte(q("manteau") + 0.03, e.enfile - 0.28, 0.22); J("enfile", e.enfile - 0.26, 0.28); J("cintre", e.enfile, 0.34, { duck: 0.45 });
  J("large", q("ville") - 0.05, 0.34); for (let k = 0; k < 9; k++) J(`neige-${1 + (k % 3)}`, q("ville") + 0.12 + 0.24 * k, 0.08); J("cloche", q("ville") + 0.9, 0.16);
  // ---------------------------------------------------------------- 4 Il cherche
  trotte(q("ecole") + 0.02, e.toc1 - 0.08, 0.2); foulees(J_ECOLE(d), EI, P("ecole"), 0.14); for (let k = 0; k < 2; k++) J("toc", e.toc1 + 0.04 + 0.31 * k, 0.4 - 0.08 * k, { duck: 0.4 });
  trotte(q("pont") + 0.02, e.fc("pont") - 0.05, 0.12, "trotte", 0.1); for (let k = 0; k < 3; k++) J("rambarde", e.q("pont", 0.12 + 0.3 * k), 0.2 - 0.03 * k); foulees(J_PONT(d), EI, P("pont"), 0.22);
  trotte(q("foire0") + 0.05, e.toc3 - 0.1, 0.18); foulees(J_FOIREV(d), EI, P("foire0"), 0.14); J("poteau", e.toc3 - 0.01, 0.34, { duck: 0.45 }); J("tremble", e.tremble, 0.36, { duck: 0.45 }); J("renifle", e.tremble + 0.75, 0.24); J("tremble", e.tremble + 1.5, 0.18); J("tissu", e.tremble + 0.35, 0.14);
  J("serre", e.repart - 0.08, 0.36, { duck: 0.4 }); J("crisse", e.repart, 0.4, { duck: 0.4 }); foulees(J_REPART(d), EI, P("repart"), 0.3); J("poudre", e.repart + 0.15, 0.26);
  // ---------------------------------------------------------------- 5 Chez moi
  foulees(J_PORTAIL(d), EI, P("portail"), 0.26); J("glisse", q("portail"), 0.24, { duree: 0.7 }); J("freine", e.freine - 0.4, 0.44, { duck: 0.4 }); J("portail", e.freine + 0.25, 0.22); for (let k = 0; k < 3; k++) J("laine", e.freine + 0.3 + 0.55 * k, 0.16);
  J("porte", q("cuisine") - 0.3, 0.4, { duck: 0.45 }); J("tissu", q("cuisine") + 0.4, 0.14); J("radio", e.radio, 0.4, { duck: 0.35 }); J("chaise", e.tourne + 0.2, 0.12); J("gigote", e.tourne + 0.6, 0.12);
  // ---------------------------------------------------------------- 6 Jamais la main
  J("eau", q("piscine") + 0.02, 0.34); J("baton", e.baton - 0.32, 0.36, { duck: 0.45 }); J("eau", e.baton + 0.35, 0.22); J("declic", q("photo") - 0.01, 0.42, { duck: 0.4 }); J("tissu", q("photo") + 0.4, 0.1); J("velo", q("pieton") + 0.08, 0.16); J("tissu", e.tend, 0.18); J("poche", e.poche - 0.12, 0.3, { duck: 0.45 });
  // ---------------------------------------------------------------- 7 Trop grande
  trotte(e.monte, e.arrive, 0.3, "nappe", 0.125); J("renifle", e.q("table", 0.48), 0.26); J("main", q("glisse") + 0.4, 0.24); J("laine", e.essaie, 0.24); for (let k = 0; k < 4; k++) J("laine", mel(e.essaie + 0.25, e.coiffe - 0.2, k / 4), 0.16); J("enfile", e.coiffe - 0.4, 0.34, { duck: 0.45 }); J("serre", e.coiffe + 0.06, 0.24); J("lunettes", e.lunettes + 0.2, 0.32); J("tissu", e.lunettes, 0.14); J("lunettes", e.lunettes + 1.05, 0.2);
  // ---------------------------------------------------------------- 8 L'EFFET : montée, noir, lampions ; bousculade ; tout s'arrête, le gant tombe
  J("montee", noir0 - 1.0, 0.24, { duree: 0.98 }); J("eteint", noir0 + 0.02, 0.4, { duck: 0.35 }); J("allume", e.allume, 0.44, { duck: 0.35 }); J("orgue", e.allume + 0.25, 0.36, { duck: 0.35, duree: Math.min(duree("orgue"), e.fige + 0.35 - e.allume) });
  for (let k = 0; k < 4; k++) J(`court-${1 + (k % 2)}`, e.allume + 0.05 + 0.16 * k, 0.16); J("bouscule", e.pousse, 0.52, { duck: 0.3 }); J("lache", e.lache - 0.04, 0.42, { duck: 0.35 }); J("fige", e.fige - 0.05, 0.4, { duck: 0.35 });
  J("coeur", e.fige + 0.95, 0.26); J("chute", e.tombe + 0.1, 0.24, { duck: 0.4 }); J("pose", e.pose - 0.02, 0.5, { duck: 0.2 });
  // ---------------------------------------------------------------- 9 Trois heures
  J("chaise", q("retrouve") + 0.3, 0.1); J("tissu", q("retrouve") + 0.08, 0.16); for (let k = 0; q("heures") + 0.04 + 0.19 * k < e.voit - 0.1; k++) J(`court-${1 + (k % 2)}`, q("heures") + 0.04 + 0.19 * k, 0.3); J("freine", e.voit - 0.12, 0.26, { duree: 0.4 }); J("sucre", e.voit + 0.3, 0.26); J("croc", t(d, 9, 10) - 0.02, 0.4, { duck: 0.45 }); J("sucre", t(d, 9, 11), 0.2); J("laine", e.mains + 0.1, 0.22); J("tissu", e.mains + 0.75, 0.16); J("coeur", e.mains + 0.9, 0.14);
  // ---------------------------------------------------------------- 10 Je lâche personne
  J("nappe-1", q("personne") + 0.02, 0.24); J("main", q("personne") + 0.03, 0.26); J("tissu", e.leve - 0.1, 0.16); J("main", e.couche + 0.2, 0.24); J("chaise", t(d, 10, 7) - 0.15, 0.1); J("laine", e.couche + 0.4, 0.12); J("coeur", t(d, 10, 9) + 0.35, 0.16);
  // ---------------------------------------------------------------- 11 La main : elle trotte, elle se pose ; puis presque rien ; puis il referme
  J("tissu", e.montre - 0.05, 0.16); J("gigote", e.va - 0.3, 0.18); trotte(e.va, t(d, 11, 9) - 0.02, 0.26, "nappe", 0.125); J("renifle", t(d, 11, 9) + 0.1, 0.28); J("laine", e.avance, 0.14); J("tissu", e.avance + 0.1, 0.12); J("main", e.donne - 0.04, 0.36, { duck: 0.25 });
  J("serre", e.ferme + 0.08, 0.26, { duck: 0.35 }); J("coeur", e.ferme + 0.3, 0.24); J("lueur", e.ferme + 0.4, 0.26);
  // ---------------------------------------------------------------- 12 On a traversé
  foulees(J_SOIR(d), 1, P("soir"), 0.26); foulees(J_SOIR(d), EI, P("soir"), 0.12); J("cloche", q("soir") + 0.1, 0.2); J("velo", q("soir") + 1.7, 0.1); J("foule", q("chaine") - 0.4, 0.4); foulees(J_CHAINE(d), 1, P("chaine"), 0.24); for (let k = 0; k < 14; k++) J(`trotte-${1 + (k % 3)}`, q("chaine") + 0.08 + 0.18 * k, 0.12); J("lueur", t(d, 12, 13), 0.26);
  // ---------------------------------------------------------------- 13 Et toi ?
  J("laine", q("abonne") + 0.02, 0.24); J("bouton", e.salut, 0.46, { duck: 0.35 }); for (let k = 0; k < 4; k++) J("tissu", e.salut + 0.35 + 0.37 * k, 0.12); J("panneau", e.tournePan, 0.36, { duck: 0.4 }); J("vibre", e.sonne, 0.38, { duck: 0.45 }); J("tissu", e.sonne - 0.05, 0.14); J("gigote", q("question") + 0.6, 0.12); J("lueur", t(d, 13, 13), 0.14); J("question", t(d, 13, 17) - 0.05, 0.28);
  return valides(c.sons);
}
