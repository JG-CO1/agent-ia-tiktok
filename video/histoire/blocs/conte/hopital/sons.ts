/**
 * « Dans cet hôpital… » — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, Fa mineur, boucle de 626 images) orchestrée pour cette histoire
 * + bruitages synthétisés (src/audio/synth-hopital.ts). Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix (jamais de
 * temps fixes) ; la musique reste sous la voix (ducking sur la présence des mots).
 *
 * Plan sonore :
 *   1 la règle : néon, tic-tac d'institution, coup sourd sur PERSONNE ; le fauteuil de Tom roule
 *   2 les portes battent, les adultes arrivent, les bracelets s'allument un à un (carillon doré, mode majeur le temps de la lumière) ; Lila court ; le mien reste noir (retour au mineur)
 *   3 le rejet : murmures, chuchotis ; la cantine : plateau posé, couverts lointains, silence
 *   4 chambre : feuilles de calendrier, papier glissé sous la porte, drap ; la nuit : ventilation, pas furtifs, clé
 *   5 rampe de service, archives (grave), tiroir, feuille ; la note
 *   6 le verso, le souvenir doré (souffle chaud, cordes majeures), « sans qu'il le sache »
 *   7 l'aile B : course, portes battantes, bip du moniteur, goutte de perfusion, respiration
 *   8 le bracelet de maman s'allume (cloche chaude), ses yeux s'ouvrent
 *   9 le stylo, le bracelet s'allume, l'étreinte, le couloir doré, la question finale.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, ech, valides, type Pt } from "../numbers";

const O = (n: string) => `sfx/hopital/${n}.wav`;

export function sonsHopital(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as DonneesConte;
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;

  // repères de lieux (mêmes instants que les sauts de caméra et de personnage)
  const tCantine = ev.cantine - 0.1;
  const tChambre = ev.maman - 0.02;
  const tCouloir2 = ev.infirmieres - 0.3;
  const tNuit = ev.s4;
  const tRampe = ev.dossier - 0.1;
  const tArchives = ev.note - 0.1;
  const tAile = ev.s6;
  const tSouv0 = ev.mamanMot - 0.35;
  const tSouv1 = ev.demande - 0.2;
  const tMaman = ev.branchee - 0.1;
  const tFinal = ev.et - 0.1;

  // ---------------------------------------------------------------- Ambiances de lieux
  c.piste(O("neon"), G, 0.55, [[0, 0.3], [tCantine - 0.2, 0.3], [tCantine, 0], [tCouloir2 - 0.1, 0], [tCouloir2, 0.3], [ev.s4 - 0.1, 0.3], [ev.s4 + 0.4, 0], [tFinal - 0.1, 0], [tFinal, 0.2], [d.fin, 0.1]], { periode: 8 });
  c.piste(NUM("murmure"), G, 0.6, [[0, 0], [ev.regardent - 0.2, 0], [ev.regardent + 0.5, 0.5], [tCantine - 0.4, 0.5], [tCantine - 0.05, 0], [tCantine + 0.1, 0.45], [ev.plateau - 0.3, 0.45], [ev.plateau + 0.3, 0.1], [tChambre - 0.2, 0.1], [tChambre, 0]], { periode: 8 });
  c.piste(O("nuit-couloir"), G, 0.5, [[0, 0], [tNuit - 0.05, 0], [tNuit + 0.4, 0.5], [tRampe - 0.1, 0.5], [tRampe + 0.3, 0], [tAile - 0.1, 0], [tAile + 0.4, 0.4], [ev.mamanDort - 0.2, 0.4], [ev.mamanDort + 0.3, 0]], { periode: 8 });
  c.piste(O("rampe-air"), G, 0.5, [[0, 0], [tRampe - 0.05, 0], [tRampe + 0.3, 0.55], [tArchives - 0.1, 0.55], [tArchives + 0.5, 0.15], [tArchives + 1.5, 0]], { periode: 8 });
  c.piste(O("archives-air"), G, 0.5, [[0, 0], [tArchives - 0.1, 0], [tArchives + 0.5, 0.5], [tSouv0 - 0.1, 0.5], [tSouv0 + 0.6, 0.15], [tSouv1 - 0.1, 0.15], [tSouv1 + 0.6, 0.5], [tAile - 0.1, 0.5], [tAile + 0.3, 0]], { periode: 8 });
  c.piste(O("moniteur-boucle"), G, 0.55, [[0, 0], [tMaman - 0.05, 0], [tMaman + 0.2, 0.34], [tFinal - 0.2, 0.34], [tFinal, 0]], { periode: 8 });
  c.piste(O("nuit-couloir"), G, 0.5, [[0, 0], [tMaman, 0], [tMaman + 0.8, 0.22], [tFinal - 0.3, 0.22], [tFinal, 0]], { periode: 8, t0: 0.5 });
  // roues du fauteuil de Tom (il avance lentement dans le couloir)
  c.piste(O("roues"), G, 0.55, [[0, 0], [1.0, 0], [1.6, 0.16], [6.4, 0.16], [7.0, 0], [d.fin, 0]], { periode: 4, t1: 8 });
  c.piste(O("roues"), G, 0.55, [[0, 0], [ev.s4 - 0.1, 0], [d.fin, 0]], { periode: 4, t0: 8, t1: 9 });

  // ---------------------------------------------------------------- Musique (stems)
  // La règle : institution, froide ; aucune chaleur (mode mineur) jusqu'aux bracelets
  c.piste(STEM("arpege"), G, 0.55, [[0, 0], [0.05, 0.55], [ev.sur, 0.55], [ev.personne0 - 0.2, 0.3], [ev.s1, 0.5], [ev.mien - 0.3, 0.5], ...ech(ev.mien + 0.1, 0.5, 0), [ev.s3, 0], [ev.cantine, 0], [ev.plateau + 0.5, 0], [tChambre, 0.0], [tCouloir2, 0], [tNuit - 0.1, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [0.4, 0.45], [ev.s1, 0.4], [ev.allument, 0.3], [ev.mien, 0.3], [ev.s2, 0.35], [tCantine, 0.25], [tChambre, 0.35], [tNuit - 0.3, 0.2], [tNuit + 0.5, 0.0],
    [tArchives, 0.0], [tArchives + 1.0, 0.3], [ev.verso, 0.35], [tSouv0 - 0.3, 0.15], [tAile - 0.2, 0.3], [tAile + 0.3, 0.0], [tMaman, 0.0], [tMaman + 0.8, 0.3], [ev.sonBr - 0.2, 0.25], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [
    [0, 0], [ev.s1 - 0.3, 0], [ev.s1, 0.4], [ev.mien, 0.4], [ev.s2, 0.45], [tChambre - 0.3, 0.35], [tChambre, 0.0],
    [tNuit, 0.0], [tNuit + 0.6, 0.35], [tRampe, 0.45], [tArchives, 0.0], [ev.verso, 0.0], [tSouv1, 0.4], [tAile - 0.2, 0.5], [ev.mamanDort - 0.1, 0.5], [ev.mamanDort + 0.4, 0.0],
    [ev.fils + 0.5, 0.0], [ev.bracelet9, 0.0], [ev.allume, 0.35], [tFinNarr, 0.3], [tFinMus, 0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [
    [0, 0], [0.05, 0.35], [ev.sur, 0.35], [ev.personne0, 0.15], [ev.allument - 0.2, 0.0],
    [ev.mien - 0.2, 0.0], [ev.mien + 0.2, 0.3], [ev.s2, 0.35], [ev.cantine - 0.4, 0.0],
    [ev.depuis - 0.2, 0.0], [ev.depuis + 0.2, 0.4], [ev.mois + 0.5, 0.4], [ev.trouve - 0.2, 0.0],
    [tNuit, 0.0], [tNuit + 0.4, 0.4], [ev.cle + 0.4, 0.4], [tRampe, 0.5], [tArchives, 0.0],
    [tAile, 0.0], [tAile + 0.2, 0.5], [ev.mamanDort - 0.1, 0.5], [ev.mamanDort + 0.2, 0], [d.fin, 0],
  ], { niveau: NIV });
  // tension : l'archive, le souvenir, la course
  c.piste(STEM("tension"), G, 0.45, [
    [0, 0], [ev.s2 + 1.0, 0], [ev.mien, 0.2], [ev.regardent, 0.4], [tCantine, 0.35], [ev.plateau, 0.45], [tChambre, 0.0],
    [tNuit + 0.3, 0.0], [tNuit + 1.0, 0.35], [ev.cle, 0.45], [tRampe, 0.5], [tArchives - 0.1, 0.4], [ev.note, 0.35], [ev.donneuse - 0.2, 0.5], [ev.personne5, 0.55], [ev.verso, 0.0],
    [ev.doit, 0.0], [ev.porte, 0.3], [ev.mamanMot - 0.4, 0.0], [ev.demande, 0.3], [ev.cache, 0.5], [tAile - 0.2, 0.55], [ev.mamanDort - 0.1, 0.55], [ev.mamanDort + 0.1, 0.0],
    [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.35, [
    [0, 0], [ev.regardent, 0], [ev.regardent + 0.5, 0.35], [tCantine, 0.3], [ev.plateau + 0.4, 0.35], [tChambre - 0.2, 0.0],
    [ev.donneuse - 0.4, 0], [ev.donneuse, 0.4], [ev.personne5 + 0.3, 0.4], [ev.verso + 0.3, 0.0], [ev.cache - 0.5, 0], [ev.cache, 0.4], [tAile, 0.3], [tAile + 0.4, 0.0],
    [d.fin, 0],
  ], { niveau: NIV });
  // piano (thème) : maman qui ne vient plus, la note, la phrase, la fin
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [ev.depuis - 0.3, 0], [ev.depuis + 0.4, 0.35], [ev.dessin + 0.6, 0.4], [ev.chaque, 0.4], [tCouloir2, 0.1], [tNuit, 0.0],
    [ev.verso - 0.2, 0], [ev.phrase - 0.2, 0.15], [ev.phrase + 0.4, 0.4], [ev.mamanMot, 0.4], [tAile - 0.4, 0.15], [tAile, 0.0],
    [ev.sonBr, 0.0], [ev.doree, 0.3], [ev.fils, 0.4], [ev.ouvre, 0.35], [ev.rien, 0.4], [ev.s8 + 0.0, 0.4], [ev.barre, 0.4], [ev.vie, 0.3], [tFinNarr, 0.25], [tFinMus, 0.05], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.donneuse - 0.2, 0], [ev.donneuse + 0.6, 0.3], [ev.personne5, 0.4], [ev.verso + 0.2, 0.0],
    [tMaman, 0.0], [tMaman + 1.0, 0.3], [ev.maigre, 0.4], [ev.moi, 0.4], [ev.sonBr - 0.2, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [tAile - 0.1, 0], [tAile + 0.1, 0.45], [ev.mamanDort - 0.2, 0.5], ...ech(ev.mamanDort + 0.1, 0.5, 0), [d.fin, 0]], { niveau: NIV });
  // majeur : les bracelets qui s'allument (S2), le souvenir doré, maman, la fin
  c.piste(STEM("pad-majeur"), G, 0.3, [
    [0, 0], [ev.allument - 0.1, 0], [ev.allument + 0.4, 0.4], [ev.pereMot + 0.5, 0.4], [ev.mien - 0.2, 0.1], [ev.mien + 0.3, 0.0],
    [tSouv0, 0], [tSouv0 + 0.5, 0.5], [tSouv1 - 0.2, 0.45], [tSouv1 + 0.4, 0.0],
    [ev.doree - 0.2, 0], [ev.doree + 0.4, 0.4], [ev.yeux, 0.45], [ev.murmure, 0.4], [ev.s8, 0.4], [ev.allume, 0.55], [tFinal, 0.5], [ev.vie, 0.5], [tFinMus, 0.1], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [
    [0, 0], [tSouv0 + 0.2, 0], [tSouv0 + 1.0, 0.4], [tSouv1 - 0.3, 0.4], [tSouv1 + 0.3, 0.0],
    [ev.fils - 0.2, 0], [ev.fils + 0.4, 0.4], [ev.ouvre, 0.45], [ev.rien + 0.5, 0.4], [ev.barre, 0.4], [ev.allume, 0.5], [ev.sien, 0.5], [tFinal + 1.0, 0.5], [ev.toi, 0.45], [tFinNarr, 0.25], [tFinMus, 0.06], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [
    [0, 0], [ev.allument, 0], [ev.allument + 0.2, 0.4], [ev.pereMot + 0.6, 0.4], [ev.mien - 0.3, 0.3], ...ech(ev.mien, 0.3, 0),
    [ev.allume - 0.3, 0], [ev.allume + 0.3, 0.45], [tFinal, 0.5], [ev.toi, 0.45], [tFinNarr - 1.0, 0.25], [tFinNarr, 0.0], [d.fin, 0],
  ], { niveau: NIV });

  // ---------------------------------------------------------------- S1 : la règle
  H(O("coup-sourd"), ev.s0 + 0.02, 0.22, { duck: 0.25 });
  H(NUM("tic"), ev.docteur - 0.05, 0.12, { duck: 0.4 });
  H(NUM("tic"), ev.papa - 0.05, 0.12, { duck: 0.4 });
  H(NUM("tic"), ev.mamie - 0.05, 0.12, { duck: 0.4 });
  H(O("coup-sourd"), ev.personne0 - 0.1, 0.3, { duck: 0.2 });
  H(NUM("swell-grave"), ev.sur - 0.2, 0.12, { duck: 0.4 });

  // ---------------------------------------------------------------- S2 : portes, adultes, bracelets
  H(O("porte-battante"), ev.portes - 0.05, 0.4, { duck: 0.3 });
  const pas = (nom: string[], t0: number, t1: number, gap: number, vol: number) => {
    let k = 0;
    for (let t = t0; t < t1; t += gap, k++) H(O(nom[k % nom.length]), t, vol, { duck: 0.55 });
  };
  const LINO = ["pas-lino-a", "pas-lino-b"];
  const SALLE = ["pas-salle-a", "pas-salle-b"];
  pas(LINO, ev.portes + 0.35, ev.portes + 3.4, 0.46, 0.14);
  pas(LINO, ev.portes + 0.9, ev.portes + 4.0, 0.5, 0.11);
  H(O("carillon-bracelet"), ev.allument - 0.15, 0.3, { duck: 0.4 });
  H(O("carillon-bracelet"), ev.allument + 0.7, 0.24, { duck: 0.4 });
  H(O("carillon-bracelet"), ev.passe - 0.1, 0.3, { duck: 0.4 });
  H(O("carillon-bracelet"), ev.brille - 0.12, 0.42, { duck: 0.35 });
  pas(LINO, ev.brille + 0.05, ev.pereMot + 0.35, 0.2, 0.16);
  H(O("etreinte"), ev.pereMot + 0.7, 0.3, { duck: 0.4 });
  H(NUM("coup-basse"), ev.mien - 0.05, 0.22, { duck: 0.25 });
  H(NUM("swell-grave"), ev.noir - 0.3, 0.14, { duck: 0.35 });

  // ---------------------------------------------------------------- S3 : le rejet, la cantine
  H(NUM("murmure"), ev.regardent - 0.2, 0.16, { duck: 0.5, fade: 0.8, duree: 3.0 });
  H(NUM("coup-basse"), ev.personneDit - 0.05, 0.18, { duck: 0.3 });
  H(NUM("coup-basse-long"), ev.pris - 0.05, 0.2, { duck: 0.3 });
  H(O("porte-battante"), tCantine - 0.15, 0.22, { duck: 0.4 });
  pas(LINO, ev.cantine + 0.05, ev.cantine + 1.3, 0.34, 0.1);
  H(O("plateau"), ev.plateau + 0.35, 0.32, { duck: 0.4 });
  H(NUM("poussiere"), ev.seul - 0.1, 0.12, { duck: 0.5 });

  // ---------------------------------------------------------------- S4 : maman ne vient plus
  H(O("page-calendrier"), ev.depuis + 0.2, 0.3, { duck: 0.4 });
  H(O("page-calendrier"), ev.depuis + 0.65, 0.3, { duck: 0.4 });
  H(O("page-calendrier"), ev.mois - 0.12, 0.3, { duck: 0.4 });
  H(O("papier-porte"), ev.trouve - 0.1, 0.28, { duck: 0.5 });
  H(O("stylo"), ev.chaque - 0.1, 0.12, { duck: 0.5 });
  H(O("porte-douce"), tCouloir2 + 0.05, 0.14, { duck: 0.5 });
  pas(LINO, tCouloir2 - 0.9, tCouloir2 - 0.1, 0.5, 0.1);
  H(NUM("murmure"), ev.baissent - 0.2, 0.12, { duck: 0.55, fade: 0.8, duree: 3.0 });
  H(NUM("swell-grave"), ev.occupee - 0.3, 0.16, { duck: 0.35 });

  // ---------------------------------------------------------------- S5 : la nuit, la clé, l'archive
  pas(LINO, tNuit + 0.1, ev.cle - 0.25, 0.62, 0.07);
  H(O("cle"), ev.cle + 0.1, 0.34, { duck: 0.35 });
  pas(LINO, ev.cle + 0.9, tRampe - 0.1, 0.52, 0.08);
  H(NUM("coup-basse"), ev.vole - 0.05, 0.2, { duck: 0.3 });
  H(O("porte-douce"), ev.archive - 0.2, 0.2, { duck: 0.4 });
  pas(SALLE, tRampe + 0.05, tRampe + 0.95, 0.26, 0.16);
  H(O("tiroir"), ev.note - 0.05, 0.4, { duck: 0.3 });
  H(NUM("poussiere"), ev.note + 0.1, 0.14, { duck: 0.5 });
  H(NUM("swell-grave"), ev.donneuse - 0.3, 0.2, { duck: 0.3 });
  H(NUM("coup-basse-long"), ev.mere - 0.05, 0.28, { duck: 0.2 });
  H(O("stylo"), ev.ecrire - 0.1, 0.14, { duck: 0.5 });
  H(O("coup-sourd"), ev.personne5 - 0.1, 0.36, { duck: 0.2 });

  // ---------------------------------------------------------------- S6 : le verso, le souvenir
  H(O("coeur"), ev.doit - 0.1, 0.3, { duck: 0.3 });
  H(O("coeur"), ev.doit + 1.1, 0.22, { duck: 0.3 });
  H(O("souvenir-chaud"), tSouv0, 0.46, { duck: 0.3, fade: 1.2, duree: Math.max(4, tSouv1 - tSouv0 + 1.0) });
  H(O("note-seule"), ev.mamanMot - 0.1, 0.14, { duck: 0.4, fade: 1.2, duree: 4.0 });
  H(O("respiration"), ev.moitie - 0.2, 0.12, { duck: 0.5 });
  H(O("goutte"), ev.foie + 0.1, 0.16, { duck: 0.5 });
  H(NUM("swell-grave"), ev.demande - 0.2, 0.18, { duck: 0.3 });
  H(O("coeur"), ev.cache - 0.1, 0.34, { duck: 0.25 });

  // ---------------------------------------------------------------- S7 : l'aile B
  pas(LINO, tAile + 0.1, ev.mamanDort - 0.15, 0.2, 0.17);
  H(O("porte-battante"), ev.aileB - 0.1, 0.34, { duck: 0.35 });
  H(O("porte-battante"), ev.mamanDort + 0.45, 0.4, { duck: 0.3 });
  H(O("bip"), ev.branchee - 0.05, 0.18, { duck: 0.5 });
  pas(LINO, ev.branchee + 0.1, ev.maigre + 0.1, 0.55, 0.07);
  H(O("respiration"), ev.maigre + 0.3, 0.14, { duck: 0.55 });
  H(O("goutte"), ev.maigre + 1.2, 0.16, { duck: 0.5 });
  H(O("goutte"), ev.occupee7 - 0.4, 0.14, { duck: 0.5 });
  H(O("respiration"), ev.remettait + 0.1, 0.12, { duck: 0.55 });
  H(O("coeur"), ev.moi - 0.1, 0.26, { duck: 0.3 });

  // ---------------------------------------------------------------- S8 : son bracelet
  H(O("bracelet-mere"), ev.brille8 - 0.15, 0.5, { duck: 0.3, fade: 1.2, duree: 5.5 });
  H(O("carillon-bracelet"), ev.doree - 0.1, 0.26, { duck: 0.4 });
  H(O("goutte"), ev.mon, 0.12, { duck: 0.5 });
  H(O("respiration"), ev.ouvre - 0.2, 0.18, { duck: 0.5 });
  H(O("note-seule"), ev.yeux - 0.1, 0.16, { duck: 0.4, fade: 1.2, duree: 4.0 });
  H(NUM("murmure"), ev.murmure - 0.1, 0.1, { duck: 0.55, fade: 0.8, duree: 2.5 });

  // ---------------------------------------------------------------- S9 : le stylo, l'étreinte, la fin
  H(O("stylo"), ev.barre - 0.1, 0.34, { duck: 0.35 });
  H(O("stylo"), ev.ecritS - 0.1, 0.34, { duck: 0.35 });
  H(O("carillon-bracelet"), ev.allume - 0.1, 0.5, { duck: 0.3 });
  H(O("bracelet-mere"), ev.aussi - 0.1, 0.3, { duck: 0.35, fade: 1.2, duree: 5.0 });
  H(O("etreinte"), ev.sien - 0.4, 0.34, { duck: 0.35 });
  H(O("coeur"), ev.sien + 0.2, 0.18, { duck: 0.3 });
  H(O("or-final"), tFinal, 0.5, { duck: 0.3, fade: 1.8, duree: Math.max(4, d.fin - tFinal) });
  H(O("note-finale"), ev.vie - 0.1, 0.14, { duck: 0.45, fade: 1.8, duree: Math.max(3, d.fin - ev.vie) });
  H(O("note-seule"), ev.remercie - 0.2, 0.12, { duck: 0.5, fade: 1.6, duree: Math.max(3, d.fin - ev.remercie) });
  void sc;

  return valides(c.sons);
}
