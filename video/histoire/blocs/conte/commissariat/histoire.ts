/**
 * « Le commissariat des tickets » (humour) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène (`debut - decalage_mots`). Aucun temps fixe.
 * Un seul lieu : la salle d'attente d'un commissariat de quartier (chaises orange, fontaine, guichet vitré à droite, machine à tickets au fond),
 * plus la façade (S1, une seconde). Running gag : à chaque réplique de la machine, elle CRACHE un ticket, gros plan lisible du ticket ;
 * l'écran d'appel reste bloqué sur « N° 2 ».
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { ASSISE, PI, TABOURET, abattu, assis, borne, caresse, coeur, course, croise, debout, designe, doigt, dort, fen, guichet, k01, lisse, lit, mel, mixM, mixP, pantin, pas, piedsPourBassin, rage, recule, sonne, sursaut, tampon, voute, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesC = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  e: Ev;
};
export const R = (c: { data: unknown }) => c.data as DonneesC;
export const t = (d: { mw: DonneesC["mw"] }, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: { mw: DonneesC["mw"] }, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesC {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesC["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec, mw, e: evenements({ mw }) };
}

// ------------------------------------------------------------------ Lieux
/** La salle : x ∈ [-8, 8], z ∈ [-6, 6], plafond à 5,4. Mur de droite (x = 8) : la porte battante (centre z = 3) puis, dehors, la façade et la rue. */
export const SALLE = { x0: -8, x1: 8, z0: -6, z1: 6, h: 5.4 };
export const PORTE = { x: 8, z: 3.0, l: 2.4, h: 3.4 };
/** Le guichet vitré, le long du mur de droite : comptoir x ∈ [5.3, 5.9], z ∈ [-4.4, -0.8] ; l'agente assise derrière, tournée vers -x. */
export const GUICHET = { xa: 5.3, xb: 5.9, za: -4.4, zb: -0.8, h: 1.15, vitre: 5.62 };
export const AGENTE: V3 = [6.75, 0, -2.6];
/** Devant le guichet : la tête de file (le papy), la place de l'inspecteur (à côté), la place du resquilleur (entre le papy et le comptoir). */
export const FILE: V3 = [4.5, 0, -3.75];
export const GI: V3 = [4.6, 0, -1.05];
export const DEVANT: V3 = [4.95, 0, -3.25];
/** La machine à tickets (tournée vers +z, contre le mur du fond) et la place de l'usager devant elle (décalée à droite). */
export const MACHINE: V3 = [2.0, 0, -4.6];
export const MS: V3 = [2.8, 0, -3.45];
/** Repère local de la machine : lèvre de la fente (le ticket pend dessous), écran-visage, bouton, gyrophare. */
export const MACH = { fente: [0, 1.62, 0.4] as V3, ecran: [0, 2.45, 0.3] as V3, bouton: [0.0, 1.98, 0.32] as V3, gyro: [0, 3.2, 0] as V3 };
export const TICKET_L = 0.36;
export const TICKET_H = 0.54;
/** Chaises : rangée A contre le mur du fond (tournée vers +z), rangée B au milieu (vide, renversée au craquage). */
export const RANG_A = { z: -4.95, xs: [-6.8, -5.8, -4.8, -3.8, -2.8, -1.8, -0.8, 0.2] };
/** Rangée B : trois chaises juste derrière la place de l'usager (la première reçoit le coup de pied, les deux autres l'atterrissage). */
export const RANG_B = { z: -1.9, xs: [3.4, 2.4, 1.4] };
export const SIEGE_BRAQUEUR: V3 = [0.2, 0, -5.0];
export const SIEGE_INSP: V3 = [-0.8, 0, -5.0];
export const SIEGE_DAME: V3 = [-2.8, 0, -5.0];
export const SIEGE_DORMEUR: V3 = [-3.8, 0, -5.0];
/** La fontaine à eau (qui fuit), la flaque et le cône « sol glissant ». */
export const FONTAINE: V3 = [3.6, 0, -5.15];
export const FLAQUE: V3 = [2.85, 0, -3.9];
export const CONE: V3 = [4.55, 0, -4.0];
/** Là où il glisse (dans la flaque, en fonçant sur la machine). */
export const GLISSADE: V3 = [2.6, 0, -3.75];
/** L'écran d'appel rouge (mur du fond, au-dessus des chaises) : bloqué sur « N° 2 ». */
export const ECRAN: V3 = [-0.3, 4.25, -5.78];
/** La plante en pot que l'inspecteur jette (posée à côté de la machine), et l'endroit d'où il la saisit. */
export const PLANTE: V3 = [1.0, 0, -3.65];
export const SAISIE: V3 = [1.75, 0, -3.3];
/** Dehors : la voiture de police (cubique, blanche à bande bleue), garée le long du trottoir. */
export const VOITURE: V3 = [14.4, 0, 7.4];

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: { mw: DonneesC["mw"] }) {
  const T = (s: number, k: number) => t(d, s, k);
  const Fi = (s: number, k: number) => f(d, s, k);
  const e = {
    // S1 — l'urgence
    vite: T(0, 0),
    il: T(0, 2),
    renforts: T(0, 6),
    braquage1: T(0, 11),
    face: T(0, 13),
    prenez1: T(0, 15),
    ticket1: T(0, 18),
    attente1: T(0, 20),
    troisQ: T(0, 24),
    mais1: T(0, 27),
    police1: T(0, 31),
    alors1: T(0, 33),
    ticketP: T(0, 36),
    ticket2: T(0, 38),
    numero2: T(0, 40),
    mardi: T(0, 45),
    // S2 — le braqueur
    bonjour: T(1, 0),
    cest2: T(1, 2),
    braquage2: T(1, 5),
    prenez2: T(1, 6),
    ticket3: T(1, 9),
    tres: T(1, 15),
    jai2: T(1, 17),
    livre: T(1, 20),
    // S3 — le formulaire
    maisLui: T(2, 0),
    braqueur3: T(2, 4),
    arretez: T(2, 6),
    une: T(2, 8),
    formulaire: T(2, 11),
    trois3: T(2, 14),
    au: T(2, 16),
    bleu: T(2, 18),
    jai3: T(2, 19),
    noir: T(2, 22),
    alors3: T(2, 24),
    ticket4: T(2, 29),
    // S4 — la file
    passe: T(3, 0),
    urgence: T(3, 5),
    he: T(3, 7),
    moi4: T(3, 10),
    deuxMille: T(3, 14),
    resquille: T(3, 17),
    retour: T(3, 19),
    ticket5: T(3, 24),
    eclipse: T(3, 29),
    // S5 — le craquage
    suffit: T(4, 0),
    marre: T(4, 3),
    tickets5: T(4, 8),
    usager: T(4, 10),
    agite: T(4, 11),
    ticket6: T(4, 12),
    mille: T(4, 13),
    retraite: T(4, 18),
    monsieur: T(4, 19),
    froissez: T(4, 21),
    dattente: T(4, 24),
    // S6 — la plainte
    pardon: T(5, 0),
    plainte: T(5, 6),
    contre: T(5, 7),
    contreMoi: T(5, 10),
    braque: T(5, 13),
    ca: T(5, 18),
    choque: T(5, 21),
    plainteSoi: T(5, 22),
    bureau: T(5, 26),
    martin1: T(5, 29),
    maisMoi: T(5, 30),
    martin2: T(5, 34),
    alors6: T(5, 36),
    ticket7: T(5, 40),
    inspecteur7: T(5, 41),
    six: T(5, 49),
    finHeures: Fi(5, 50),
    // S7 — l'attente
    onA: T(6, 0),
    etToi: T(6, 4),
    finQuestion: Fi(6, 12),
  };
  const porte1 = e.il - 0.03;
  // la chute : il glisse dans la flaque, vol plané en arrière, atterrit sur la rangée B, rebondit, s'étale au sol
  const glisse = e.tickets5 + 0.55;
  const surChaises = glisse + 0.5;
  const auSol = surChaises + 0.36;
  return {
    ...e,
    porte1,
    porte2: e.bonjour - 0.32,
    coup: e.marre + 0.5,
    lance: e.tickets5 + 0.12,
    glisse,
    surChaises,
    auSol,
    repos: auSol + 0.3,
    releve: e.pardon + 0.25,
    debout6: e.pardon + 1.05,
    guirlande0: e.monsieur - 0.05,
    guirlande1: e.pardon - 0.25,
    dingdong: e.finQuestion + 0.35,
  };
}

// ------------------------------------------------------------------ Les tickets de la machine (le running gag)
/** Textes EXACTS des sept tickets : [numéro, « ATTENTE : » (vide pour le dernier), durée]. */
export const TEXTES: Array<[string, string, string]> = [
  ["N° 87", "ATTENTE :", "3 H"],
  ["POLICE N° 1", "ATTENTE :", "UN MARDI"],
  ["N° 88", "ATTENTE :", "2 JOURS"],
  ["STYLO", "ATTENTE :", "UNE RENTRÉE SCOLAIRE"],
  ["N° 1", "ATTENTE :", "UNE ÉCLIPSE TOTALE"],
  ["N° 1000", "ATTENTE :", "JUSQU'À LA RETRAITE"],
  ["INSPECTEUR MARTIN", "", "REÇU PAR VOUS-MÊME DANS 6 H"],
];
export type TicketDef = { num: string; att: string; label: string; bouton: number | null; imp: number; arr: number; qui: "policier" | "braqueur" | "guirlande" };
/** Les sept tickets, dans l'ordre : textes EXACTS, appui sur le bouton, impression (sortie de la fente), arrachage (juste après la fin du gros plan). */
export function tickets(e: Ev): TicketDef[] {
  return [
    { num: "N° 87", label: "ATTENTE :", att: "3 H", bouton: e.ticket1 - 0.22, imp: e.ticket1 + 0.02, arr: e.troisQ - 0.05, qui: "policier" },
    { num: "POLICE N° 1", label: "ATTENTE :", att: "UN MARDI", bouton: e.ticket2 - 0.22, imp: e.ticket2 + 0.02, arr: e.bonjour - 0.05, qui: "policier" },
    { num: "N° 88", label: "ATTENTE :", att: "2 JOURS", bouton: e.ticket3 - 0.22, imp: e.ticket3 + 0.02, arr: e.tres - 0.05, qui: "braqueur" },
    { num: "STYLO", label: "ATTENTE :", att: "UNE RENTRÉE SCOLAIRE", bouton: e.ticket4 - 0.22, imp: e.ticket4 + 0.02, arr: e.passe - 0.05, qui: "policier" },
    { num: "N° 1", label: "ATTENTE :", att: "UNE ÉCLIPSE TOTALE", bouton: null, imp: e.ticket5 + 0.02, arr: e.suffit - 0.05, qui: "policier" },
    { num: "N° 1000", label: "ATTENTE :", att: "JUSQU'À LA RETRAITE", bouton: null, imp: e.ticket6 + 0.02, arr: e.monsieur - 0.05, qui: "guirlande" },
    { num: "INSPECTEUR MARTIN", label: "", att: "REÇU PAR VOUS-MÊME DANS 6 H", bouton: e.ticket7 - 0.22, imp: e.ticket7 + 0.02, arr: e.finHeures - 0.1, qui: "policier" },
  ];
}
/** Durée d'impression d'un ticket (il glisse hors de la fente). */
export const IMPRESSION = 0.55;
/** Nombre de tickets de la guirlande (S5). */
export const NB_GUIRLANDE = 30;
/** Compteur « TICKETS : n » (et instant du dernier ajout, pour le « pop »). */
export function compteur(e: Ev, T: number): { n: number; t0: number } {
  let n = 0;
  let t0 = -9;
  for (const k of tickets(e)) {
    const tk = k.imp + 0.45;
    if (T >= tk) {
      n++;
      t0 = Math.max(t0, tk);
    }
  }
  const g = guirlandeN(e, T);
  if (g.n > 0) {
    n += g.n;
    t0 = Math.max(t0, g.t0);
  }
  return { n, t0 };
}
/** Tickets de la guirlande déjà sortis à l'instant T. */
export function guirlandeN(e: Ev, T: number): { n: number; t0: number } {
  if (T < e.guirlande0) return { n: 0, t0: -9 };
  const dt = (e.guirlande1 - e.guirlande0) / NB_GUIRLANDE;
  const n = Math.min(NB_GUIRLANDE, Math.floor((T - e.guirlande0) / dt) + 1);
  return { n, t0: e.guirlande0 + (n - 1) * dt };
}

// ------------------------------------------------------------------ Voix
/** Bouche d'un personnage : 0 fermée, 1 ouverte, 2 grande, 3 énorme (cris). Ne s'anime QUE sur ses propres répliques. */
export function parle(d: DonneesC, qui: string, T: number): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      if (/[!]/.test(w.texte) || qui === "policier") return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "tic" | "spirale" | "bas";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "coin";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; sueur?: boolean; veine?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: { sueur?: boolean; veine?: boolean } = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "policier" | "accueil" | "braqueur" | "papy" | "dame" | "dormeur";
export type Tient = "rien" | "ticket" | "insigne" | "stylo" | "stylobleu" | "livre" | "canne" | "tampon";
export type Act = {
  id: Role;
  p: V3;
  ry: number;
  rx?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  /** rougeur 0..3, vapeur 0..1 (l'inspecteur) */
  rouge?: number;
  vapeur?: number;
  /** objet dans la main droite / gauche */
  droite?: Tient;
  gauche?: Tient;
  /** indice du ticket tenu (0..6) */
  ticket?: number;
  /** sac « $ » tenu (braqueur), livre ouvert 0..1 */
  sac?: boolean;
  livre?: number;
  /** la plante sur la tête (dormeur) */
  plante?: boolean;
  /** tickets restés collés après la guirlande (inspecteur) */
  colles?: number;
  /** cagoule (braqueur) : 0 relevée sur le front */
  cheveux?: number;
};

// ------------------------------------------------------------------ Chemins (positions par images-clés, phase de marche = distance parcourue)
type KF = [number, number, number];
type Chemin = { p: V3; d: number; v: number; dir: number };
function chemin(kf: KF[], T: number, doux = true): Chemin {
  let d = 0;
  for (let i = 0; i < kf.length - 1; i++) {
    const [t0, x0, z0] = kf[i];
    const [t1, x1, z1] = kf[i + 1];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T < t0) return { p: [x0, 0, z0], d, v: 0, dir: Math.atan2(x1 - x0, z1 - z0) };
    if (T <= t1) {
      const u = (T - t0) / Math.max(1e-4, t1 - t0);
      const k = doux ? lisse(u) : borne(u);
      const dk = doux ? 6 * u * (1 - u) : 1;
      return { p: [mel(x0, x1, k), 0, mel(z0, z1, k)], d: d + l * k, v: (l * dk) / Math.max(1e-4, t1 - t0), dir: l > 1e-4 ? Math.atan2(x1 - x0, z1 - z0) : 0 };
    }
    d += l;
  }
  const z = kf[kf.length - 1];
  return { p: [z[1], 0, z[2]], d, v: 0, dir: 0 };
}
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const viserA = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.1): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return borne(a, -max, max);
}
/** Orientation : direction de marche quand il marche, sinon vers `cible`, « trichée » de `triche` vers la salle (+z, la caméra). */
function orienter(ch: Chemin, p: V3, cible: V3, triche = 0.3): number {
  const kv = lisse((ch.v - 0.25) / 0.6);
  const repos = melA(viserA(p, cible), 0, triche);
  return melA(repos, ch.dir, kv);
}

const TETE_AGENTE: V3 = [AGENTE[0], 2.55, AGENTE[2]];
const TETE_BRAQUEUR_ASSIS: V3 = [SIEGE_BRAQUEUR[0], 2.3, SIEGE_BRAQUEUR[2] + 0.2];
const ECRAN_MACH: V3 = [MACHINE[0], 2.45, MACHINE[2] + 0.4];

// ------------------------------------------------------------------ L'inspecteur Martin
function cheminInspecteur(e: Ev): KF[] {
  const tk = tickets(e);
  return [
    [-1, 12.9, 5.4],
    [0, 12.6, 5.2],
    [e.porte1 - 0.02, 8.9, 3.0],
    [e.porte1 + 0.28, 6.9, 2.6],
    [e.porte1 + 0.8, 4.5, 0.2],
    [e.porte1 + 1.1, GI[0], GI[2]],
    [e.prenez1 + 0.1, GI[0], GI[2]],
    [(tk[0].bouton ?? 0) - 0.08, MS[0], MS[2]],
    [e.troisQ + 0.45, MS[0], MS[2]],
    [e.mais1 + 0.25, 3.7, -2.1],
    [e.alors1 + 0.35, 3.7, -2.1],
    [(tk[1].bouton ?? 0) - 0.1, MS[0], MS[2]],
    [e.prenez2, MS[0], MS[2]],
    [e.prenez2 + 0.8, 1.6, -1.9],
    [e.maisLui + 0.2, 1.6, -1.9],
    [e.arretez + 0.6, GI[0], GI[2]],
    [e.alors3 + 0.35, GI[0], GI[2]],
    [(tk[3].bouton ?? 0) - 0.1, MS[0], MS[2]],
    [e.passe + 0.05, MS[0], MS[2]],
    [e.passe + 0.5, 3.9, -2.6],
    [e.passe + 1.0, DEVANT[0], DEVANT[2]],
    [e.retour + 0.1, DEVANT[0], DEVANT[2]],
    [e.retour + 0.5, 3.9, -2.6],
    [e.retour + 1.0, MS[0], MS[2]],
    [e.marre - 0.05, MS[0], MS[2]],
    [e.coup - 0.12, 2.9, -2.6],
    [e.coup + 0.2, 2.9, -2.6],
    [e.lance - 0.22, SAISIE[0], SAISIE[2]],
    [e.lance + 0.08, SAISIE[0], SAISIE[2]],
    [e.glisse, GLISSADE[0], GLISSADE[2]],
  ];
}
/** Après la chute : relevé (pieds), puis vers le braqueur, le guichet, la machine, la chaise. */
function cheminInspecteur2(e: Ev): KF[] {
  const P0 = finChute();
  const pieds: [number, number] = [P0.pieds[0], P0.pieds[2]];
  return [
    [e.debout6, pieds[0], pieds[1]],
    [e.debout6 + 0.15, pieds[0], pieds[1]],
    [e.contre - 0.1, 0.65, -3.55],
    [e.choque + 0.3, 0.65, -3.55],
    [e.plainteSoi + 1.3, GI[0], GI[2]],
    [e.alors6 + 0.3, GI[0], GI[2]],
    [e.ticket7 - 0.3, MS[0], MS[2]],
    [e.finHeures - 0.08, MS[0], MS[2]],
    [e.finHeures + 0.3, 1.0, -3.7],
    [e.onA + 0.45, SIEGE_INSP[0] + 0.05, -4.3],
  ];
}
/** Direction du vol (dans le plan horizontal) : de la flaque vers la chaise B1, à reculons. */
const DIR_VOL = (() => {
  const a: V3 = [GLISSADE[0], 0, GLISSADE[2]];
  const b: V3 = [RANG_B.xs[1], 0, RANG_B.z];
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return { a, b, u: [(b[0] - a[0]) / l, (b[2] - a[2]) / l] as [number, number], ry: Math.atan2(-(b[0] - a[0]), -(b[2] - a[2])) };
})();
/** Fin de la chute : bassin au sol, pieds (pour le relever). */
function finChute(): { bassin: V3; pieds: V3 } {
  const b = DIR_VOL.b;
  const bassin: V3 = [b[0] + 2.0 * DIR_VOL.u[0], 0.27, b[2] + 2.0 * DIR_VOL.u[1]];
  const pieds = piedsPourBassin(bassin, DIR_VOL.ry, -PI / 2);
  return { bassin, pieds: [pieds[0], 0, pieds[2]] };
}
/** Le vol plané (ragdoll) : bassin, bascule, entre la glissade et le relevé ; null hors de cette fenêtre. */
export function chute(e: Ev, T: number): { bassin: V3; rx: number; ry: number; pose: Pose; impact: number } | null {
  if (T < e.glisse || T >= e.debout6) return null;
  const A: V3 = [DIR_VOL.a[0], 0.95, DIR_VOL.a[2]];
  const B: V3 = [DIR_VOL.b[0], 0.95, DIR_VOL.b[2]];
  const fin = finChute().bassin;
  const ry = DIR_VOL.ry;
  let bassin: V3;
  let rx: number;
  let pose: Pose;
  let impact = 0;
  if (T < e.surChaises) {
    // jambes qui partent devant, vol en arrière très haut, un tour complet et quart
    const u = (T - e.glisse) / (e.surChaises - e.glisse);
    bassin = [mel(A[0], B[0], u), mel(A[1], B[1], u) + 2.6 * Math.sin(PI * u), mel(A[2], B[2], u)];
    rx = -(2 * PI + PI / 2) * Math.pow(u, 0.9);
    pose = pantin(T, 1);
  } else if (T < e.auSol) {
    // rebond sur les chaises, puis retombée au sol
    const u = (T - e.surChaises) / (e.auSol - e.surChaises);
    bassin = [mel(B[0], fin[0], u), mel(B[1], fin[1], u) + 1.3 * Math.sin(PI * u), mel(B[2], fin[2], u)];
    rx = -PI / 2 + 0.5 * Math.sin(PI * u);
    pose = pantin(T, 0.8);
    impact = 1 - u;
  } else if (T < e.releve) {
    // petit rebond, puis étalé, sonné
    const u = T - e.auSol;
    const h = u < 0.28 ? 0.32 * Math.sin((PI * u) / 0.28) : 0;
    bassin = [fin[0], fin[1] + h, fin[2]];
    rx = -PI / 2;
    pose = mixP(pantin(T, 0.6), sonne(T), k01(T, e.auSol, e.repos + 0.3));
  } else {
    // il se relève (bascule de -π/2 à 0) en se tenant le dos
    const k = lisse((T - e.releve) / (e.debout6 - e.releve));
    const pieds = finChute().pieds;
    bassin = [mel(fin[0], pieds[0], k), mel(fin[1], 0.95, k), mel(fin[2], pieds[2], k)];
    rx = mel(-PI / 2, 0, k);
    pose = mixP(sonne(T), { ...debout(T, 2), torse: 0.2 }, k);
  }
  return { bassin, rx, ry, pose, impact };
}

export function inspecteur(d: DonneesC, T: number): Act {
  const e = d.e;
  const tk = tickets(e);
  const ouv = parle(d, "policier", T);
  const apres = T >= e.debout6;
  const ch = chemin(apres ? cheminInspecteur2(e) : cheminInspecteur(e), T);
  let p = ch.p;
  const marche = ch.v > 0.2;
  const ph = ch.d * 3.6;
  let cible: V3 = TETE_AGENTE;
  if (T >= e.ticket1 - 0.5 && T < e.troisQ - 0.15) cible = ECRAN_MACH;
  if (T >= e.ticket2 - 0.5 && T < e.prenez2) cible = ECRAN_MACH;
  if (T >= e.bonjour - 0.3 && T < e.arretez) cible = TETE_BRAQUEUR_ASSIS;
  if (T >= e.bonjour - 0.3 && T < e.tres + 0.6) cible = braqueurPos(e, T);
  if (T >= e.ticket4 - 0.5 && T < e.passe) cible = ECRAN_MACH;
  if (T >= e.he - 0.1 && T < e.resquille) cible = [FILE[0] - 0.4, 2.3, FILE[2]];
  if (T >= e.ticket5 - 0.5) cible = ECRAN_MACH;
  if (apres) cible = TETE_BRAQUEUR_ASSIS;
  if (apres && T >= e.plainteSoi + 0.5) cible = TETE_AGENTE;
  if (apres && T >= e.ticket7 - 0.6) cible = ECRAN_MACH;
  let ry = orienter(ch, p, cible, apres && T < e.plainteSoi ? 0.5 : 0.35);
  let rx = 0;
  let pose: Pose = marche ? (ch.v > 3 ? course(ch.d * 2.6, 1.3) : pas(ph, 1.25)) : debout(T, 0);
  let face = F("plisse", "fronces", "droite");
  let rouge = 0;
  let vapeur = 0;
  let droite: Tient = "rien";
  let gauche: Tient = "rien";
  let ticket: number | undefined;
  let colles = 0;
  // le dernier ticket arraché est tenu dans la main gauche
  for (let i = 0; i < tk.length; i++) if (tk[i].qui === "policier" && T >= tk[i].arr) ticket = i;
  if (ticket !== undefined) gauche = "ticket";
  // appui sur le bouton de la machine (main droite)
  for (const k of tk) {
    if (k.qui !== "policier" || k.bouton === null) continue;
    const kb = fen(T, k.bouton - 0.25, k.bouton - 0.05, k.bouton + 0.1, k.bouton + 0.35);
    if (kb > 0) pose = { ...pose, bd: mixM(pose.bd, [-1.5, -0.25, -0.35], kb) };
  }
  let lacet = 0;
  // ================================================================ S1
  if (T < e.bonjour - 0.3) {
    if (T < e.porte1 + 1.1) {
      // il court, en trombe, bras qui pompent
      pose = course(ch.d * 2.6, 1.8);
      face = F("grand", "colere", ouv ? "beant" : "dents", [0, 0], { sueur: true });
    } else {
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { sueur: true });
      rouge = 1;
      // il tape sur le comptoir à « braquage » et « en face »
      const kT = Math.max(fen(T, e.braquage1 - 0.15, e.braquage1, e.braquage1 + 0.1, e.braquage1 + 0.3), fen(T, e.face - 0.15, e.face, e.face + 0.15, e.face + 0.35));
      pose = { ...pose, bd: mixM(pose.bd, [-1.6, 0.1, -0.6], kT), bg: mixM(pose.bg, [-0.9, 0.5, -1.0], k01(T, e.porte1 + 1.1, e.porte1 + 1.3)) };
    }
    if (T >= e.prenez1) face = F("rond", "haut", "o");
    if (T >= e.prenez1 + 0.5 && T < e.troisQ) face = F("plisse", "fronces", "pince", [0, 0.2]);
    if (T >= tk[0].imp + 0.4 && T < e.troisQ) face = F("grand", "haut", "pince", [0, 0.5]);
    if (T >= e.troisQ - 0.05) {
      // « Trois heures ?! » : bras écartés, outré
      face = F("rond", "haut", "beant", [0, 0], { sueur: true });
      rouge = 2;
      const r = Math.sin(T * 9) * 0.06;
      pose = { ...pose, bd: mixM(pose.bd, [-0.8 + r, 1.0, -1.2], k01(T, e.troisQ - 0.05, e.troisQ + 0.15)), bg: mixM(pose.bg, [-0.8 - r, 1.0, -1.2], k01(T, e.troisQ - 0.05, e.troisQ + 0.15)) };
    }
    if (T >= e.mais1 - 0.05) {
      // « …je suis la police ! » : il brandit son insigne
      face = F("furie", "colere", "beant", [0, 0], { veine: true });
      droite = "insigne";
      pose = { ...pose, bd: mixM(pose.bd, [-2.3, -0.2, -0.5], fen(T, e.mais1 - 0.05, e.mais1 + 0.15, e.alors1 + 0.1, e.alors1 + 0.35)) };
      if (T >= e.alors1 + 0.3) droite = "rien";
    }
    if (T >= e.alors1 + 0.1) {
      face = F("mifermes", "inquiet", "droite", [0, 0.4]);
      rouge = 1;
      if (marche) pose = mixP(pose, abattu(T), 0.4);
    }
    if (T >= tk[1].imp + 0.4) face = F("tic", "un_haut", "pince", [0, 0.5]);
  }
  // ================================================================ S2 : il s'écarte, bouche bée, devant le braqueur poli
  else if (T < e.maisLui) {
    face = F("grand", "haut", "o", [0, 0]);
    if (T >= e.braquage2) face = F("points", "haut", "beant");
    if (T >= e.tres) face = F("tic", "haut", "o");
    lacet = vers(p, ry, [braqueurPos(e, T)[0], 2.3, braqueurPos(e, T)[2]]);
  }
  // ================================================================ S3 : « c'est lui ! », le formulaire, le stylo noir
  else if (T < e.passe) {
    face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
    rouge = 2;
    if (T < e.arretez + 0.1) {
      // il pointe le braqueur du doigt, bras tendu
      pose = { ...pose, bd: mixM(pose.bd, [-1.6, 0.2, -0.05], k01(T, e.maisLui - 0.1, e.maisLui + 0.1)) };
      lacet = vers(p, ry, TETE_BRAQUEUR_ASSIS);
    } else if (T < e.une) {
      const kT = fen(T, e.arretez + 0.35, e.arretez + 0.45, e.arretez + 0.55, e.arretez + 0.75);
      pose = { ...pose, bd: mixM(pose.bd, [-1.6, 0.05, -0.6], kT), bg: mixM(pose.bg, [-1.6, 0.05, -0.6], kT) };
    }
    if (T >= e.formulaire) face = F("points", "haut", "o", [0.4, 0.6]);
    if (T >= e.trois3) face = F("rond", "inquiet", "pince", [0.4, 0.6], { sueur: true });
    if (T >= e.jai3 - 0.05) {
      // « J'ai un stylo noir ! » : il le brandit
      // brandi de la main GAUCHE : côté caméra dans le contrechamp « vu du guichet »
      gauche = T < e.alors3 + 0.3 ? "stylo" : gauche;
      face = F("grand", "haut", ouv ? "beant" : "grand_sourire", [0, 0]);
      pose = { ...pose, bg: mixM(pose.bg, [-2.5, -0.1, -0.4], fen(T, e.jai3 - 0.05, e.jai3 + 0.12, e.alors3 + 0.2, e.alors3 + 0.45)) };
      rouge = 0;
    }
    if (T >= e.alors3 + 0.1) {
      face = F("mifermes", "inquiet", "droite", [0, 0.4]);
      droite = "rien";
      if (marche) pose = mixP(pose, abattu(T), 0.4);
    }
    if (T >= tk[3].imp + 0.4) face = F("tic", "un_haut", "pince", [0, 0.5]);
  }
  // ================================================================ S4 : il passe devant le papy ; resquille ; rembobinage
  else if (T < e.suffit) {
    face = F("plisse", "fronces", "smirk", [0.5, 0]);
    if (T >= e.he) {
      face = F("rond", "haut", "o", [-0.6, 0], { sueur: true });
      lacet = vers(p, ry, [FILE[0] - 0.6, 2.2, FILE[2]]);
    }
    if (T >= e.resquille) face = F("rond", "haut", "beant", [0, 0], { sueur: true });
    if (T >= e.retour && T < e.retour + 1.0) {
      // « retour au ticket n° 1 » : rembobiné, à reculons, jusqu'à la machine
      pose = recule(ch.d * 3.4);
      face = F("spirale", "haut", "o");
      ry = melA(viserA(p, TETE_AGENTE), 0, 0.2);
    }
    if (T >= e.retour + 1.0) face = F("mifermes", "plat", "pince", [0, 0.4]);
    if (T >= tk[4].imp + 0.4) face = F("tic", "colere", "pince", [0, 0.5], { veine: true });
    rouge = T >= tk[4].imp + 0.4 ? 2 : 1;
  }
  // ================================================================ S5 : le craquage, la chute
  else if (T < e.glisse) {
    rouge = 3;
    vapeur = 1;
    face = F("furie", "colere", "beant", [0, 0], { veine: true });
    if (T < e.marre) {
      pose = rage(T);
      pose.y = (pose.y ?? 0) + 0.35 * Math.max(0, Math.sin(Math.min(PI, (T - e.suffit) * 6)));
      ry = melA(viserA(p, ECRAN_MACH), 0, 0.5);
    } else if (marche) pose = course(ch.d * 2.4, 1.5);
    // le coup de pied dans la chaise
    const kC = fen(T, e.coup - 0.18, e.coup - 0.02, e.coup + 0.1, e.coup + 0.3);
    if (kC > 0) pose = { ...pose, jd: mixM(pose.jd, [-1.6, 0.1, 0.1], kC), torse: mel(pose.torse ?? 0, -0.25, kC) };
    if (T >= e.coup - 0.3 && T < e.coup + 0.25) ry = melA(ry, viserA(p, [RANG_B.xs[0], 0, RANG_B.z]), 0.8);
    // il attrape la plante et la lance (deux mains au-dessus de la tête), vers la rangée du fond
    const kL = fen(T, e.lance - 0.35, e.lance - 0.12, e.lance + 0.02, e.lance + 0.2);
    if (kL > 0) pose = { ...pose, bg: mixM(pose.bg, [-2.9, 0.3, -0.6], kL), bd: mixM(pose.bd, [-2.9, 0.3, -0.6], kL), torse: mel(pose.torse ?? 0, -0.3, kL) };
    if (T >= e.lance - 0.35 && T < e.lance + 0.25) ry = melA(ry, viserA(p, SIEGE_DORMEUR), 0.85);
    // il fonce sur la machine
    if (T >= e.lance + 0.25) ry = melA(ry, viserA(p, MACHINE), 0.9);
    gauche = T < e.marre + 0.3 ? gauche : "rien";
  }
  // ---- la chute et le relevé : le corps est placé par son bassin
  const c = chute(e, T);
  if (c) {
    pose = c.pose;
    rx = c.rx;
    ry = c.ry;
    p = piedsPourBassin(c.bassin, c.ry, c.rx, pose.y ?? 0);
    face = T < e.auSol ? F("rond", "haut", "beant", [0, 0]) : F("spirale", "haut", "grimace");
    if (T >= e.releve) face = F("mifermes", "inquiet", "grimace");
    rouge = T < e.auSol ? 2 : 0;
    gauche = "rien";
    colles = T >= e.guirlande0 + 0.6 ? 3 : 0;
  }
  // ================================================================ S6 : « contre qui ?! », la plainte, « c'est moi ! », le ticket ; S7 assis
  if (apres) {
    colles = 3;
    gauche = "rien";
    face = F("mifermes", "plat", "droite");
    if (T >= e.contre - 0.05) {
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
      rouge = 2;
      pose = { ...pose, bg: mixM(pose.bg, [-0.8, 0.9, -1.2], fen(T, e.contre - 0.05, e.contre + 0.1, e.contreMoi, e.contreMoi + 0.3)), bd: mixM(pose.bd, [-0.8, 0.9, -1.2], fen(T, e.contre - 0.05, e.contre + 0.1, e.contreMoi, e.contreMoi + 0.3)) };
    }
    if (T >= e.contreMoi) {
      face = F("grand", "haut", "pince", [0, 0]);
      rouge = 0;
    }
    if (T >= e.braque) face = F("grand", "haut", "o");
    if (T >= e.choque) face = F("tic", "un_haut", "pince");
    if (T >= e.plainteSoi + 0.2) face = F("plisse", "fronces", "droite", [0.4, 0]);
    if (T >= e.martin1 + 0.1) face = F("rond", "haut", "o", [0, 0]);
    if (T >= e.maisMoi - 0.05) {
      // « Mais c'est moi, l'inspecteur Martin ! » : il se montre des deux mains
      face = F("rond", "haut", ouv ? "beant" : "o", [0, 0], { sueur: true });
      const kM = fen(T, e.maisMoi - 0.05, e.maisMoi + 0.15, e.alors6 + 0.1, e.alors6 + 0.4);
      pose = { ...pose, bd: mixM(pose.bd, [-1.05, -0.65, -1.75], kM), bg: mixM(pose.bg, [-1.05, -0.65, -1.75], kM) };
    }
    if (T >= e.alors6 + 0.1) {
      face = F("mifermes", "inquiet", "droite", [0, 0.5]);
      if (marche) pose = mixP(pose, abattu(T), 0.6);
      else pose = mixP(pose, abattu(T), 0.5 * k01(T, e.alors6 + 0.1, e.alors6 + 0.5));
    }
    if (T >= tk[6].imp + 0.4) face = F("tic", "inquiet", "pince", [0, 0.5]);
    if (T >= e.finHeures - 0.1) {
      ticket = 6;
      gauche = "ticket";
      face = F("mifermes", "inquiet", "droite", [0, 0.3]);
    }
    // il s'assoit à côté du braqueur
    const tA = e.onA + 0.45;
    if (T >= tA) {
      const k = k01(T, tA, tA + 0.3);
      p = [mel(SIEGE_INSP[0] + 0.05, SIEGE_INSP[0], k), 0, mel(-4.3, SIEGE_INSP[2], k)];
      ry = melA(PI, 0, lisse(k01(T, tA - 0.15, tA + 0.15)));
      pose = mixP(debout(T, 0), { ...abattu(T), ...assis(T, ASSISE, 2), torse: 0.25, tete: [0, 0.25, 0] }, k);
      pose.bg = [-0.85, -0.1, -0.9];
      face = F("mifermes", "inquiet", "droite", [-0.4, 0.2]);
      if (T >= e.etToi) face = F("mifermes", "plat", "droite", [-0.6, 0]);
      if (T >= e.dingdong) face = F("grand", "haut", "pince", [0, -0.9]);
      if (T >= e.dingdong + 0.9) face = F("mifermes", "inquiet", "droite", [-0.4, 0.2]);
    }
  }
  if (lacet !== 0) pose = { ...pose, tete: [lacet, pose.tete?.[1] ?? 0, pose.tete?.[2] ?? 0] };
  return { id: "policier", p, ry, rx, pose, face, ouv, rouge, vapeur, droite, gauche, ticket, colles };
}

// ------------------------------------------------------------------ L'agente d'accueil (assise, impassible, ne lève presque jamais les yeux)
export function agente(d: DonneesC, T: number): Act {
  const e = d.e;
  const ouv = parle(d, "accueil", T);
  let pose = guichet(T, ouv ? 0.2 : 1);
  let face = F("bas", "plat", "droite", [0, 0.8]);
  // « Prenez un ticket » : elle désigne la machine avec son tampon, sans lever les yeux
  for (const t0 of [e.prenez1, e.alors1, e.prenez2, e.alors3, e.alors6]) pose = designe(pose, fen(T, t0 - 0.1, t0 + 0.2, t0 + 0.9, t0 + 1.3), 0.2);
  // le formulaire B-12 poussé sur le comptoir
  pose = { ...pose, bg: mixM(pose.bg, [-1.45, 0.15, -0.2], fen(T, e.formulaire - 0.25, e.formulaire - 0.02, e.formulaire + 0.2, e.formulaire + 0.5)) };
  // le stylo bleu levé
  pose = { ...pose, bd: mixM(pose.bd, [-2.2, -0.15, -1.2], fen(T, e.au - 0.1, e.au + 0.1, e.jai3 - 0.1, e.jai3 + 0.2)) };
  // « Resquille détectée » : elle appuie sur le bouton rouge
  pose = { ...pose, bg: mixM(pose.bg, [-1.1, 0.35, -0.5], fen(T, e.resquille - 0.15, e.resquille, e.resquille + 0.2, e.resquille + 0.45)) };
  // les coups de tampon
  for (const t0 of [e.dattente, e.martin1]) pose = tampon(pose, fen(T, t0 - 0.45, t0 - 0.12, t0, t0 + 0.05), fen(T, t0 - 0.06, t0, t0 + 0.15, t0 + 0.4));
  // « Monsieur… » : la SEULE fois où elle lève les yeux (par-dessus ses lunettes)
  if (T >= e.monsieur - 0.1 && T < e.froissez + 0.3) face = F("normal", "un_haut", "droite", [-0.3, -0.7]);
  if (T >= e.dingdong && T < e.dingdong + 1.2) face = F("bas", "plat", "droite", [0, 0.8]);
  const droite: Tient = T >= e.au - 0.05 && T < e.jai3 + 0.1 ? "stylobleu" : "tampon";
  return { id: "accueil", p: AGENTE, ry: -PI / 2, pose, face, ouv, droite };
}

// ------------------------------------------------------------------ Le braqueur (très poli)
function cheminBraqueur(e: Ev): KF[] {
  const tk = tickets(e);
  return [
    [-1, 20, 3.0],
    [e.porte2 - 0.5, 9.6, 3.0],
    [e.bonjour + 0.15, 7.2, 2.9],
    [e.cest2 - 0.15, 4.4, 0.1],
    [e.cest2 + 0.25, GI[0], GI[2]],
    [e.prenez2 + 0.35, GI[0], GI[2]],
    [(tk[2].bouton ?? 0) - 0.15, MS[0], MS[2]],
    [e.tres + 0.05, MS[0], MS[2]],
    [e.livre - 0.45, SIEGE_BRAQUEUR[0], -4.3],
  ];
}
export function braqueurPos(e: Ev, T: number): V3 {
  if (T >= e.livre - 0.45) return SIEGE_BRAQUEUR;
  return chemin(cheminBraqueur(e), T).p;
}
export function braqueur(d: DonneesC, T: number): Act {
  const e = d.e;
  const tk = tickets(e);
  const ouv = parle(d, "braqueur", T);
  const ch = chemin(cheminBraqueur(e), T);
  let p = ch.p;
  const marche = ch.v > 0.2;
  let cible: V3 = TETE_AGENTE;
  if (T >= e.prenez2 + 0.2) cible = ECRAN_MACH;
  if (T >= e.tres) cible = [SIEGE_BRAQUEUR[0], 1, SIEGE_BRAQUEUR[2]];
  let ry = orienter(ch, p, cible, 0.35);
  let pose: Pose = marche ? pas(ch.d * 3.3, 0.85) : debout(T, 1);
  let face = F("normal", "doux", "sourire");
  let droite: Tient = "rien";
  let livre = 0;
  let ticket: number | undefined;
  const sac = true;
  // le sac « $ » dans la main gauche
  pose = { ...pose, bg: mixM(pose.bg, [0.05, 0.12, -0.15], 0.5) };
  // « Bonjour » : petit salut de la main
  const kS = fen(T, e.bonjour - 0.1, e.bonjour + 0.15, e.bonjour + 0.7, e.bonjour + 0.95);
  if (kS > 0) pose = { ...pose, bd: mixM(pose.bd, [-2.7 + 0.2 * Math.sin(T * 14), 0.25, -0.5], kS) };
  // appui sur le bouton
  if (tk[2].bouton !== null) {
    const b = tk[2].bouton;
    pose = { ...pose, bd: mixM(pose.bd, [-1.5, -0.25, -0.35], fen(T, b - 0.25, b - 0.05, b + 0.1, b + 0.35)) };
  }
  if (T >= tk[2].arr) ticket = 2;
  // assis : il lit
  if (T >= e.livre - 0.6 && T < e.livre - 0.45) ry = melA(ry, 0, lisse(k01(T, e.livre - 0.6, e.livre - 0.45)));
  if (T >= e.livre - 0.45) {
    const k = k01(T, e.livre - 0.45, e.livre - 0.1);
    p = [SIEGE_BRAQUEUR[0], 0, mel(-4.3, SIEGE_BRAQUEUR[2], lisse(k))];
    ry = 0;
    pose = mixP({ ...debout(T, 1) }, lit(T), k);
    livre = k01(T, e.livre - 0.05, e.livre + 0.35);
    face = F("mifermes", "doux", "sourire", [0, 0.7]);
    // pendant le craquage, il tourne une page, imperturbable
    if (T >= e.suffit && T < e.pardon - 0.2) face = F("mifermes", "doux", "smirk", [0, 0.7]);
    // S3 : il lève les yeux, salue poliment de la tête
    if (T >= e.maisLui && T < e.une) face = F("normal", "haut", "sourire", [0.6, -0.2]);
    if (T >= e.pardon - 0.15) {
      // « Pardon, monsieur l'agent » : le doigt levé, le livre sur les genoux
      livre = 1 - k01(T, e.pardon - 0.15, e.pardon + 0.2) * 0.6;
      pose = doigt(T, fen(T, e.pardon - 0.15, e.pardon + 0.1, e.contreMoi - 0.2, e.contreMoi + 0.1), pose);
      face = F("normal", "inquiet", "sourire", [0.5, 0]);
      pose.tete = [0.45, 0.05, 0];
    }
    if (T >= e.contreMoi) {
      face = F("normal", "inquiet", ouv ? "sourire" : "coin", [0.5, 0]);
      pose.tete = [0.45, 0.05, 0];
    }
    if (T >= e.ca - 0.1) pose = coeur(pose, fen(T, e.ca - 0.1, e.ca + 0.15, e.plainteSoi + 0.3, e.plainteSoi + 0.6));
    if (T >= e.ca) face = F("mifermes", "inquiet", "o", [0.5, 0]);
    if (T >= e.plainteSoi + 0.2) {
      face = F("normal", "doux", "sourire", [0.6, -0.1]);
      pose.tete = [0.9, 0.0, 0];
    }
    if (T >= e.maisMoi) face = F("normal", "haut", "sourire", [0.6, -0.1]);
    if (T >= e.alors6) {
      face = F("mifermes", "doux", "sourire", [0, 0.7]);
      pose.tete = [0, 0.3, 0];
      livre = k01(T, e.alors6, e.alors6 + 0.4);
    }
    if (T >= e.onA - 0.1) {
      // l'inspecteur s'assoit : il lui jette un regard bienveillant
      face = F("normal", "doux", "sourire", [0.7, 0]);
      pose.tete = [0.55, 0.05, 0];
    }
    if (T >= e.etToi - 0.15) {
      // « Et toi… » : il regarde la caméra
      face = F("normal", "un_haut", ouv ? "sourire" : "smirk", [0, 0]);
      pose.tete = [0, 0, 0];
      livre = 0.3;
    }
    if (T >= e.dingdong && T < e.dingdong + 0.9) {
      face = F("grand", "haut", "pince", [0, -0.9]);
      pose.tete = [0, -0.25, 0];
    }
  } else {
    if (T >= e.cest2 - 0.1) face = F("normal", "doux", ouv ? "sourire" : "smirk", [0, 0]);
    if (T >= e.prenez2) face = F("normal", "haut", "sourire");
    if (T >= e.tres - 0.1) face = F("joie", "doux", "grand_sourire");
    if (T >= e.jai2) {
      droite = "livre";
      pose = { ...pose, bd: mixM(pose.bd, [-1.7, -0.1, -0.9], fen(T, e.jai2, e.jai2 + 0.2, e.livre - 0.6, e.livre - 0.45)) };
    }
  }
  return { id: "braqueur", p, ry, pose, face, ouv, droite, sac, livre, ticket };
}

// ------------------------------------------------------------------ Le papy (barbe jusqu'aux genoux, en tête de file depuis l'an 2000)
export function papy(d: DonneesC, T: number): Act {
  const e = d.e;
  const ouv = parle(d, "papy", T);
  const pousse = k01(T, e.passe + 0.6, e.passe + 1.0) - k01(T, e.retour + 0.3, e.retour + 0.9);
  const p: V3 = [mel(FILE[0], FILE[0] - 0.6, pousse), 0, FILE[2]];
  let ry = melA(PI / 2, 0, 0.3);
  let pose = voute(T);
  let face = F("mifermes", "plat", "droite", [0, 0.2]);
  if (T >= e.passe + 0.5) face = F("normal", "colere", "pince", [0.3, 0]);
  if (T >= e.he - 0.1) {
    // « Hé, doucement ! » : il brandit sa canne et son ticket jauni
    face = F("furie", "colere", ouv ? "beant" : "dents", [0.3, 0], { veine: true });
    const r = Math.sin(T * 16) * 0.15;
    pose = { ...pose, bd: mixM(pose.bd, [-1.9 + r, 0.9, -1.3], fen(T, e.he - 0.1, e.he + 0.15, e.deuxMille + 0.4, e.deuxMille + 0.8)) };
    pose = { ...pose, bg: mixM(pose.bg, [-1.55, 0.2, -0.7], fen(T, e.moi4 - 0.1, e.moi4 + 0.15, e.resquille + 0.2, e.resquille + 0.6)) };
    pose.torse = 0.12;
    ry = melA(PI / 2, 0, 0.45);
  }
  if (T >= e.resquille + 0.1) face = F("plisse", "doux", "smirk", [0.4, 0]);
  if (T >= e.suffit) face = F("grand", "haut", "o", [-0.6, 0]);
  if (T >= e.pardon) face = F("mifermes", "plat", "droite", [-0.5, 0.2]);
  return { id: "papy", p, ry, pose, face, ouv, droite: "canne", gauche: "ticket" };
}

// ------------------------------------------------------------------ Figurants : la dame au chat, le dormeur
export function dame(d: DonneesC, T: number): Act {
  const e = d.e;
  let face = F("normal", "doux", "sourire", [0.3, 0.5]);
  if (T >= e.suffit) face = F("grand", "haut", "o", [0.7, 0]);
  if (T >= e.pardon) face = F("normal", "un_haut", "pince", [0.6, 0]);
  if (T >= e.dingdong && T < e.dingdong + 0.9) face = F("grand", "haut", "sourire", [0, -0.9]);
  const pose = caresse(T);
  if (T >= e.suffit && T < e.pardon) pose.tete = [0.6, 0, 0];
  return { id: "dame", p: SIEGE_DAME, ry: 0, pose, face, ouv: 0 };
}
export function dormeur(d: DonneesC, T: number): Act {
  const e = d.e;
  const plante = T >= e.lance + 0.85;
  const pose = dort(T);
  const s = sursaut(T, e.lance + 0.85, 18, 0.1);
  if (plante) pose.tete = [0.15, -0.55 + 0.1 * s, 0.2];
  return { id: "dormeur", p: SIEGE_DORMEUR, ry: 0, pose, face: F("ferme", "plat", "o"), ouv: 0, plante };
}

/** Tous les personnages (l'inspecteur reste invisible avant d'être sorti de sa voiture : il est toujours dans le champ). */
export function acteurs(d: DonneesC, T: number): Act[] {
  return [inspecteur(d, T), agente(d, T), braqueur(d, T), papy(d, T), dame(d, T), dormeur(d, T)];
}
export const acteur = (d: DonneesC, T: number, id: Role): Act => {
  switch (id) {
    case "policier":
      return inspecteur(d, T);
    case "accueil":
      return agente(d, T);
    case "braqueur":
      return braqueur(d, T);
    case "papy":
      return papy(d, T);
    case "dame":
      return dame(d, T);
    default:
      return dormeur(d, T);
  }
};

// ------------------------------------------------------------------ La machine à tickets
export type EtatMachine = { face: "neutre" | "content" | "fache" | "resquille" | "dodo"; ouv: number; gyro: number; bouton: number; texte: boolean };
export function machine(d: DonneesC, T: number): EtatMachine {
  const e = d.e;
  let face: EtatMachine["face"] = "neutre";
  for (const k of tickets(e)) if (T >= k.imp && T < k.imp + 2.6) face = "content";
  const resq = T >= e.resquille - 0.05 && T < e.retour + 1.1;
  const agite = T >= e.usager - 0.1 && T < e.guirlande1 + 0.4;
  if (resq || agite) face = "fache";
  let gyro = 0;
  if (resq || agite) gyro = 1;
  let bouton = 0;
  for (const k of tickets(e)) if (k.bouton !== null) bouton = Math.max(bouton, fen(T, k.bouton - 0.06, k.bouton, k.bouton + 0.12, k.bouton + 0.3));
  // « RESQUILLE ! » s'affiche en clignotant sur l'écran, en alternance avec le visage fâché
  const texte = resq && Math.floor((T - e.resquille) * 3) % 2 === 0;
  return { face: texte ? "resquille" : face, ouv: parle(d, "machine", T), gyro, bouton, texte };
}

// ------------------------------------------------------------------ Décor animé : portes, chaises, plante, papiers
/** Angle d'ouverture des deux battants de la porte (0 fermée, ~1,4 grande ouverte vers l'intérieur). */
export function porte(e: Ev, T: number): number {
  let a = 0;
  // l'inspecteur : la porte claque, s'ouvre en grand, rebattent amorti
  if (T >= e.porte1 - 0.08) {
    const u = T - (e.porte1 - 0.08);
    a = u < 0.1 ? 1.45 * (u / 0.1) : 1.45 * Math.exp(-(u - 0.1) / 0.55) * Math.cos((u - 0.1) * 7.5);
    if (u > 4) a = 0;
  }
  // le braqueur : il pousse doucement, la porte se referme seule
  if (T >= e.porte2 && T < e.porte2 + 2.4) {
    const u = T - e.porte2;
    a = u < 0.45 ? 1.1 * lisse(u / 0.45) : 1.1 * (1 - lisse((u - 0.9) / 1.2));
  }
  return a;
}
/** Chaises de la rangée B : [position, rotation] (le coup de pied, puis les chaises renversées par l'atterrissage). */
export function chaisesB(e: Ev, T: number): Array<{ p: V3; r: V3 }> {
  return RANG_B.xs.map((x, i) => {
    let p: V3 = [x, 0, RANG_B.z];
    let r: V3 = [0, 0, 0];
    if (i === 0 && T >= e.coup) {
      // le coup de pied : elle vole en tournoyant et retombe sur le flanc
      const u = Math.min(1, (T - e.coup) / 0.75);
      p = [mel(x, x + 0.5, u), 2.1 * Math.sin(PI * u) * (1 - u * 0.15) + 0.27 * u, mel(RANG_B.z, RANG_B.z + 2.6, u)];
      r = [mel(0, -PI / 2, u) + 3.5 * u * (1 - u), 2.2 * u, mel(0, PI / 2, u)];
      if (u >= 1) {
        p = [x + 0.5, 0.27, RANG_B.z + 2.6];
        r = [-PI / 2, 2.2, PI / 2];
      }
    }
    if ((i === 1 || i === 2) && T >= e.surChaises + (i - 1) * 0.12) {
      // renversées vers l'avant par l'atterrissage
      const u = lisse((T - e.surChaises - (i - 1) * 0.12) / 0.3);
      r = [1.45 * u, 0.15 * i * u, 0];
      p = [x, 0, RANG_B.z + 0.35 * u];
    }
    return { p, r };
  });
}
/** La plante en pot lancée : position, rotation ; elle finit à l'envers sur la tête du dormeur. */
export function plante(e: Ev, T: number, teteDormeur: V3): { p: V3; r: V3 } {
  const t0 = e.lance;
  if (T < t0 - 0.35) return { p: PLANTE, r: [0, 0, 0] };
  const pr: V3 = [SAISIE[0] - 0.1, 3.05, SAISIE[2]];
  if (T < t0) {
    // soulevée au-dessus de la tête de l'inspecteur
    const k = lisse((T - (t0 - 0.35)) / 0.35);
    return { p: [mel(PLANTE[0], pr[0], k), mel(0, pr[1], k), mel(PLANTE[2], pr[2], k)], r: [0, 0, 0] };
  }
  const arr: V3 = [teteDormeur[0], teteDormeur[1] + 0.35, teteDormeur[2]];
  const u = Math.min(1, (T - t0) / 0.85);
  if (u < 1) return { p: [mel(pr[0], arr[0], u), mel(pr[1], arr[1], u) + 2.2 * Math.sin(PI * u), mel(pr[2], arr[2], u)], r: [PI * u, 3 * u, 0.3 * u] };
  return { p: arr, r: [PI, 3, 0.3] };
}
/** Les feuilles volantes de l'entrée de l'inspecteur (S1) : il s'écrase sur le bout du comptoir, la pile de quatorze feuilles explose. */
export const PILE: V3 = [5.05, 1.12, -0.3];
export function papiers(e: Ev, T: number): Array<{ p: V3; r: V3 }> {
  const out: Array<{ p: V3; r: V3 }> = [];
  const t0 = e.porte1 + 1.02;
  if (T < t0) {
    for (let i = 0; i < 14; i++) out.push({ p: [PILE[0] + (i % 3) * 0.02, PILE[1] + i * 0.014, PILE[2] + (i % 2) * 0.03], r: [0, i * 0.2, 0] });
    return out;
  }
  for (let i = 0; i < 14; i++) {
    const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
    const al = a - Math.floor(a);
    const b = Math.sin(i * 78.233 + 1.7) * 43758.5453;
    const bl = b - Math.floor(b);
    const u = Math.max(0, T - t0);
    const vol = Math.min(u, 2.2);
    const x = PILE[0] - vol * (0.6 + 1.4 * al);
    const z = PILE[2] + vol * (1.6 * bl - 0.5);
    const y = Math.max(0.03, PILE[1] + 2.6 * Math.sin(Math.min(PI, vol * 1.6)) * (0.6 + 0.4 * al) - 0.6 * Math.max(0, vol - 1.6));
    const sol = y <= 0.031;
    out.push({ p: [x + 0.25 * Math.sin(u * 4 + i), y, z + 0.2 * Math.cos(u * 3 + i)], r: sol ? [-PI / 2, i, 0] : [u * (3 + al * 4), u * (2 + bl * 3), u * 2.5] });
  }
  return out;
}
void TABOURET;
void croise;
void assis;
