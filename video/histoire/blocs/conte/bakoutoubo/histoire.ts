/**
 * « Dans cette ville, tout le monde s'appelle Bakoutoubo… sauf moi » (humour) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx).
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début RÉEL (piste audio) du mot k de la scène, `f(d, scène, k)` = sa fin. Aucun temps fixe :
 * la version « son original » (chaque « Bakoutoubo » dure 0,82 s) décale tout sans retouche. Le minutage est écrit avec `decalage_mots` (sous-titres en avance) :
 * l'instant réel d'un mot est `debut - decalage_mots`.
 * 8 lieux (0 école, 1 club de sport, 2 supermarché, 3 mairie, 4 hôpital, 5 cinéma, 6 aéroport, 7 avion) ; `acteurs(d, T, lieu)` donne tous les personnages du lieu.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { G, PI, SIEGE, alea, assis, assisY, borne, debout, fen, k01, marche, mel, mixM, mixP, pompe, sursaut, type Mb, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesB = DonneesConte & {
  rep: Rep[];
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
  /** débuts réels de toutes les occurrences de « Bakoutoubo », et leurs fins */
  occ: Array<[number, number]>;
};
export const B = (c: { data: unknown }) => c.data as DonneesB;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesB {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesB["mw"] = m.scenes.map(() => []);
  const occ: DonneesB["occ"] = [];
  for (const w of m.mots) {
    (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
    if (/bakoutoubo/i.test(w.texte)) occ.push([w.debut + dec, w.fin + dec]);
  }
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  return { ...base, rep, mots: m.mots, dec, mw, occ };
}
/** Début réel du mot k de la scène s (repli : dernier mot connu). */
export const t = (d: DonneesB, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesB, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Bouche d'un personnage : 0 fermée, 1 ouverte, 2 grande, 3 énorme (cris, chœurs). */
export function parle(d: DonneesB, qui: string, T: number, scene?: number): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || (scene !== undefined && r.scene !== scene) || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      const fort = /[A-ZÉÈÀ]{3,}/.test(w.texte) && w.texte === w.texte.toUpperCase();
      if (fort || qui === "choeur") return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}
/** Sursaut général à chaque « Bakoutoubo » (0 hors occurrence ; ~1 juste après le début du mot). */
export function coup(d: DonneesB, T: number): number {
  let k = 0;
  for (const [a] of d.occ) if (T >= a && T < a + 0.5) k = Math.max(k, Math.exp(-(T - a) / 0.16));
  return k;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "tic";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "coin";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; sueur?: boolean; veine?: boolean };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: { sueur?: boolean; veine?: boolean } = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });
export type Role = "heros" | "bakou" | "prof" | "coach" | "caissiere" | "maire" | "medecin" | "vendeur" | "hotesse" | "pilote" | "squelette";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  rx?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  /** héros : rougeur 0..3, vapeur 0..1, badge collé (1 = BAKOUTOUBO, 2 = Iᵉʳ) et son « pop » 0..1, déguisement (lunettes : 1 en place, < 1 glissées ; moustache : 1 en place, 0 tombée) */
  rouge?: number;
  vapeur?: number;
  badge?: 0 | 1 | 2;
  pop?: number;
  lunettes?: number;
  moustache?: number;
  /** écharpe de maire (0..1) et hauteur du haut-de-forme au-dessus de la tête (null = aucun) */
  echarpe?: number;
  chapeau?: number | null;
  tient?: "pates" | "valise" | "registre" | "bloc" | "micro" | "billet" | "sac";
  /** bras droit étiré (dessin animé) : allongement de l'avant-bras, en unités — la main levée dépasse nettement la tête */
  long?: number;
};
const SEREIN: Face = F("normal", "doux", "grand_sourire");
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.25): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return borne(a, -max, max);
}
const bak = (id: string, p: V3, ry: number, pose: Pose, ouv = 0, role: Role = "bakou", face: Face = SEREIN): Act => ({ id, role, p, ry, pose, face, ouv });
/** Réaction du héros à chaque « Bakoutoubo » : petit bond, yeux ronds. */
function reagir(d: DonneesB, T: number, a: Act): Act {
  const k = coup(d, T);
  if (k < 0.05) return a;
  const pose = { ...a.pose, y: (a.pose.y ?? 0) + 0.07 * k, tete: [(a.pose.tete?.[0] ?? 0), (a.pose.tete?.[1] ?? 0) - 0.1 * k, (a.pose.tete?.[2] ?? 0) + 0.05 * Math.sin(T * 60) * k] as [number, number, number] };
  const calme = a.face.yeux !== "furie" && a.ouv === 0;
  return { ...a, pose, face: calme && k > 0.3 ? { ...a.face, yeux: "rond", sourcils: "haut" } : a.face };
}

// ================================================================== 1 — L'ÉCOLE
export const ECOLE = { cols: [-4.2, -1.4, 1.4, 4.2], z0: -2.5, dz: 2.5, n: 28, heros: 6, prof: [-3.0, 0, -7.4] as V3, cage: [5.6, 2.0, -8.7] as V3, entree: [2.3, 0, -4.9] as V3 };
export const siege = (i: number): V3 => [ECOLE.cols[i % 4], 0, ECOLE.z0 + ECOLE.dz * Math.floor(i / 4)];
export function evEcole(d: DonneesB) {
  return { tourne: t(d, 0, 2), assis: t(d, 0, 7) - 0.2, prof: t(d, 0, 10), appel: t(d, 0, 14), finAppel: f(d, 0, 14), present: t(d, 0, 16), finPresent: f(d, 0, 16) + 0.45, vingt: t(d, 0, 18), hamster: t(d, 0, 24), patte: t(d, 0, 27), dis: t(d, 0, 30), coinc: t(d, 0, 34) };
}
function ecole(d: DonneesB, T: number): Act[] {
  const e = evEcole(d);
  const out: Act[] = [];
  const kEntre = k01(T, -0.4, e.tourne + 0.25);
  const pH: V3 = T < e.assis ? [mel(7.6, ECOLE.entree[0], kEntre), 0, mel(-6.3, ECOLE.entree[2], kEntre)] : siege(ECOLE.heros);
  // ---- les 27 élèves : mêmes gestes, au même instant
  const kTourne = fen(T, e.tourne, e.tourne + 0.14, e.prof - 0.25, e.prof - 0.05) + k01(T, e.coinc - 0.1, e.coinc + 0.1);
  const kLeve = fen(T, e.present - 0.06, e.present + 0.1, e.finPresent, e.finPresent + 0.3);
  const ouv = parle(d, "choeur", T, 0);
  for (let i = 0; i < ECOLE.n; i++) {
    if (i === ECOLE.heros) continue;
    const p = siege(i);
    const pose = assis(T, SIEGE, 0);
    pose.bg = [-1.05, 0.25, -0.75];
    pose.bd = mixM([-1.05, 0.25, -0.75], G.leve(), kLeve);
    pose.y = (pose.y ?? 0) + 0.22 * kLeve + 0.05 * sursaut(T, e.present, 16);
    pose.tete = [vers(p, PI, pH) * kTourne, -0.12 * kLeve - 0.08 * k01(T, e.appel, e.appel + 0.1) * (1 - k01(T, e.vingt, e.vingt + 0.3)), 0];
    out.push({ ...bak(`e${i}`, p, PI, pose, ouv), long: 0.55 * kLeve });
  }
  // ---- le prof : lunettes rondes, cravate, registre
  {
    const pose = debout(T, 2);
    pose.bg = [-0.95, 0.1, -1.25];
    const kReg = 1 - fen(T, e.appel - 0.15, e.appel + 0.05, e.vingt, e.vingt + 0.4);
    pose.tete = [0.25 * (1 - kReg), 0.34 * kReg - 0.06, 0];
    pose.bd = mixM([-0.7, 0.1, -1.5], G.pointe(), fen(T, e.appel - 0.1, e.appel + 0.1, e.present, e.present + 0.2));
    out.push({ ...bak("prof", ECOLE.prof, 0.22, pose, parle(d, "prof", T), "prof"), tient: "registre" });
  }
  // ---- le héros : il entre, 27 têtes se tournent ; puis assis à la seule place libre
  if (T < e.assis) {
    const k = k01(T, -0.4, e.tourne + 0.25);
    const pose = k < 0.98 ? marche(T * 9, 0.9) : debout(T, 1);
    const fige = k01(T, e.tourne + 0.1, e.tourne + 0.3);
    if (k >= 0.98) pose.bd = mixM(pose.bd, G.leve(Math.sin(T * 13) * 0.18), k01(T, e.tourne + 0.45, e.tourne + 0.7));
    pose.tete = [0.5 * (1 - fige), 0, 0];
    out.push({ id: "heros", role: "heros", p: pH, ry: mel(-PI / 2, 0, k01(T, e.tourne - 0.1, e.tourne + 0.25)), pose, face: fige > 0.5 ? F("rond", "haut", "pince") : F("grand", "haut", "sourire"), ouv: 0, tient: "sac" });
  } else {
    const pose = assis(T, SIEGE, 1);
    pose.bg = [-1.05, 0.25, -0.75];
    pose.bd = [-1.05, 0.25, -0.75];
    let face = F("normal", "doux", "sourire");
    let lacet = vers(pH, PI, ECOLE.prof) * 0.8;
    let tang = 0;
    if (T >= e.appel) face = F("normal", "un_haut", "droite");
    if (T >= e.present - 0.05) {
      face = F("rond", "haut", "o");
      lacet = 1.0 * Math.sin((T - e.present) * 8.5);
      pose.y = (pose.y ?? 0) + 0.14 * Math.abs(sursaut(T, e.present, 15, 0.2));
    }
    if (T >= e.vingt) {
      face = F("grand", "inquiet", "pince", [Math.sin((T - e.vingt) * 4) > 0 ? 0.5 : -0.5, 0]);
      lacet = 0.85 * Math.sin((T - e.vingt) * 4);
    }
    if (T >= e.hamster) {
      face = T >= e.patte + 0.15 ? F("rond", "haut", "o", [-0.5, -0.25]) : F("plisse", "un_haut", "droite", [-0.5, -0.25]);
      lacet = vers(pH, PI, ECOLE.cage);
      tang = -0.12;
    }
    if (T >= e.dis - 0.1) {
      face = F("normal", "inquiet", "sourire", [0, 0], { sueur: true });
      lacet = 0;
      tang = 0;
      const r = Math.sin(T * 9) * 0.04;
      const k = k01(T, e.dis, e.dis + 0.25);
      pose.bg = mixM(pose.bg, G.quoi(r), k);
      pose.bd = mixM(pose.bd, G.quoi(-r), k);
      if (T >= e.coinc + 0.1) face = F("grand", "inquiet", "grimace", [Math.sin(T * 7) > 0 ? 0.5 : -0.5, 0], { sueur: true });
    }
    pose.tete = [lacet, tang, 0];
    out.push({ id: "heros", role: "heros", p: pH, ry: PI, pose, face, ouv: 0 });
  }
  return out;
}
/** Le hamster : patte levée (0..1). */
export const patteHamster = (d: DonneesB, T: number) => k01(T, evEcole(d).patte, evEcole(d).patte + 0.14);

// ================================================================== 2 — LE CLUB DE SPORT
export const CLUB = { xs: [-3.4, 0, 3.4], zs: [-1.6, 1.8, 5.2], coach: [0, 0.5, -5.6] as V3, heros: [0, 0, 1.8] as V3, haltere: [0.15, 0.36, -1.3] as V3 };
export function evClub(d: DonneesB) {
  return { coach: t(d, 1, 8), finCoach: f(d, 1, 8), oui: t(d, 1, 12), halt: t(d, 1, 15), nom: t(d, 1, 18), grave: t(d, 1, 19) };
}
/** Cadence des pompes (toute la salle, parfaitement synchronisée) : 0 = bras tendus, 1 = au sol. */
export const cadence = (T: number, t0: number, hz = 1.55) => (T < t0 ? 0 : 0.5 - 0.5 * Math.cos((T - t0) * 2 * PI * hz));
function club(d: DonneesB, T: number): Act[] {
  const e = evClub(d);
  const out: Act[] = [];
  const kSol = k01(T, e.oui, e.oui + 0.26);
  const pm = pompe(cadence(T, e.oui + 0.26));
  const ouv = parle(d, "choeur", T, 1);
  let n = 0;
  for (const z of CLUB.zs)
    for (const x of CLUB.xs) {
      // la place du héros, et celle devant lui : l'haltère gravé y attend, bien en vue
      if (x === 0 && z <= CLUB.zs[1]) continue;
      const g = debout(T, 0);
      g.bg = [0, 0.03, 0];
      g.bd = [0, 0.03, 0];
      out.push({ ...bak(`s${n++}`, [x, 0, z], PI, mixP(g, pm.pose, kSol), ouv), rx: pm.rx * kSol });
    }
  // ---- le coach : bandeau, sifflet ; il hurle et pointe
  {
    const pose = debout(T, 3);
    const kP = fen(T, e.coach - 0.12, e.coach + 0.06, e.oui + 0.2, e.oui + 0.6);
    pose.bd = mixM(G.hanche(), G.pointe(Math.sin(T * 30) * 0.03), kP);
    pose.bg = G.hanche();
    pose.torse = 0.16 * kP;
    pose.tete = [0, 0.12 * kP, 0];
    out.push(bak("coach", CLUB.coach, 0, pose, parle(d, "coach", T), "coach"));
  }
  // ---- le héros : il se fige, puis s'y met… à contretemps
  {
    const tH = e.oui + 0.62;
    const kH = k01(T, tH, tH + 0.3);
    const fige = k01(T, e.halt + 0.15, e.halt + 0.4);
    const ph = pompe(mel(1 - cadence(T, tH + 0.3, 1.55 * 0.82), 0.9, fige));
    const g = debout(T, 1);
    let face = F("normal", "doux", "sourire");
    let lacet = 0;
    const etire = 1 - k01(T, e.coach - 0.2, e.coach);
    g.bg = mixM(g.bg, G.victoire(Math.sin(T * 5) * 0.12), etire);
    g.bd = mixM(g.bd, G.victoire(-Math.sin(T * 5) * 0.12), etire);
    if (T >= e.coach) {
      face = F("grand", "un_haut", "droite");
      g.bd = mixM(g.bd, [-1.2, -0.5, -2.2], k01(T, e.finCoach, e.finCoach + 0.2));
    }
    if (T >= e.oui) {
      face = F("rond", "haut", "o");
      lacet = 1.1 * Math.sin((T - e.oui) * 10);
    }
    if (T >= tH + 0.2) face = F("plisse", "colere", "dents", [0, 0], { sueur: true });
    if (T >= e.halt + 0.2) face = T >= e.nom ? F("points", "haut", "pince", [0, 0.5], { sueur: true }) : F("plisse", "un_haut", "pince", [0, 0.5], { sueur: true });
    g.tete = [lacet, 0, 0];
    const pose = mixP(g, ph.pose, kH);
    if (kH > 0.5) pose.tete = [0, mel(-0.75, -1.05, fige), 0];
    out.push({ id: "heros", role: "heros", p: CLUB.heros, ry: PI, rx: ph.rx * kH, pose, face, ouv: 0, rouge: T >= tH + 0.5 ? 1 : 0 });
  }
  return out;
}

// ================================================================== 3 — LE SUPERMARCHÉ
export const MARCHE = { heros: [-1.2, 0, 1.0] as V3, caissiere: [1.25, 0, 1.0] as V3, ticket: [0.3, 1.55, 2.5] as V3 };
export function evMarche(d: DonneesB) {
  return { caisse: t(d, 2, 8) - 0.22, carte: t(d, 2, 8), nom1: t(d, 2, 11), non: t(d, 2, 13), accord: t(d, 2, 19), badge: f(d, 2, 20) + 0.04, douze: t(d, 2, 23), ticket: t(d, 2, 25), merci: t(d, 2, 29) };
}
/** Le ticket sort de la caisse (0..1). */
export const sortieTicket = (d: DonneesB, T: number) => k01(T, evMarche(d).ticket - 0.1, evMarche(d).ticket + 0.75);
function marcheS(d: DonneesB, T: number): Act[] {
  const e = evMarche(d);
  const out: Act[] = [];
  // deux clients au fond du rayon : identiques, évidemment
  out.push(bak("c0", [-1.9, 0, -9.5], -PI / 2, { ...debout(T, 4), bd: G.tend(), tete: [0, 0.1, 0] }));
  out.push(bak("c1", [1.9, 0, -6.2], PI / 2, { ...debout(T, 5), bg: G.tend(), tete: [0, 0.1, 0] }));
  if (T < e.caisse) {
    const k = k01(T, e.caisse - 2.9, e.caisse - 0.1);
    const pose = marche(T * 8.2, 0.9);
    pose.bd = [-1.05, 0.05, -0.9];
    pose.tete = [0.7 * Math.sin(T * 2.6), 0, 0];
    out.push({ id: "heros", role: "heros", p: [0, 0, mel(-11.5, -4.6, k)], ry: 0, pose, face: F("normal", "un_haut", "pince", [Math.sin(T * 2.6) > 0 ? 0.5 : -0.5, 0]), ouv: 0, tient: "pates" });
    out.push(bak("caissiere", MARCHE.caissiere, -PI / 2, debout(T, 6), 0, "caissiere"));
    return out;
  }
  // ---- la caissière : visière, tablier vert
  const kBadge = fen(T, e.badge - 0.3, e.badge - 0.03, e.badge + 0.12, e.badge + 0.45);
  {
    const pose = debout(T, 6);
    pose.bg = [-0.8, 0.1, -1.1];
    pose.bd = mixM([-0.9 + 0.2 * Math.sin(T * 6), 0.15, -1.0], G.tend(), k01(T, e.douze - 0.1, e.douze + 0.15) * (1 - k01(T, e.ticket - 0.2, e.ticket)));
    pose.bg = mixM(pose.bg, [-1.5, 0.05, -0.05], kBadge);
    pose.torse = 0.5 * kBadge;
    pose.tete = [0, -0.3 * kBadge, 0.12 * fen(T, e.nom1 - 0.05, e.nom1 + 0.1, e.non - 0.2, e.non)];
    out.push(bak("caissiere", [MARCHE.caissiere[0] - 0.35 * kBadge, 0, MARCHE.caissiere[2]], -PI / 2, pose, parle(d, "caissiere", T), "caissiere"));
  }
  // ---- le héros
  {
    const pose = debout(T, 1);
    const r = Math.sin(T * 12) * 0.05;
    let face = F("normal", "doux", "sourire");
    let rouge = 0;
    let tang = 0;
    if (T >= e.nom1) face = F("grand", "un_haut", "droite");
    if (T >= e.non - 0.08) {
      face = F("grand", "colere", "dents");
      rouge = 1;
      const k = k01(T, e.non - 0.08, e.non + 0.1) * (1 - k01(T, e.accord - 0.2, e.accord));
      pose.bg = mixM(pose.bg, G.quoi(r), k);
      pose.bd = mixM(pose.bd, [-1.2, -0.45, -2.2], k);
    }
    if (T >= e.accord - 0.1) face = F("plisse", "fronces", "pince");
    if (T >= e.badge) {
      face = T < e.douze ? F("rond", "haut", "o", [0, 0.75]) : F("points", "haut", "pince", [0, 0.5]);
      tang = T < e.douze ? 0.45 : 0.1;
      pose.torse = -0.14 * sursaut(T, e.badge, 13, 0.18);
    }
    if (T >= e.ticket - 0.15) {
      face = T >= e.merci ? F("mifermes", "fronces", "pince", [0.5, 0.25], { veine: true }) : F("plisse", "un_haut", "pince", [0.5, 0.25]);
      rouge = T >= e.merci ? 2 : 1;
      tang = 0.12;
    }
    pose.tete = [T >= e.ticket - 0.15 ? -0.5 : 0, tang, 0];
    out.push({ id: "heros", role: "heros", p: MARCHE.heros, ry: PI / 2, pose, face, ouv: parle(d, "heros", T, 2), rouge, badge: T >= e.badge ? 1 : 0, pop: T >= e.badge ? 1 + 0.5 * sursaut(T, e.badge, 20, 0.1) : 0 });
  }
  return out;
}

// ================================================================== 4 — LA MAIRIE
export const MAIRIE = { heros: [0, 0, -0.5] as V3, maire: [0, 0, -5.7] as V3, plaque: [2.9, 2.2, -1.5] as V3, ryPlaque: -0.62 };
export function evMairie(d: DonneesB) {
  return { arrive: t(d, 3, 10) - 0.22, monsieur: t(d, 3, 10), pourquoi: t(d, 3, 13), excellente: t(d, 3, 22), nom: t(d, 3, 24), finNom: f(d, 3, 24), plaque: t(d, 3, 25), l1: t(d, 3, 29), l2: t(d, 3, 31), l3: t(d, 3, 34), portraits: t(d, 3, 34) + 0.45 };
}
function mairie(d: DonneesB, T: number): Act[] {
  const e = evMairie(d);
  const out: Act[] = [];
  // ---- le maire : écharpe violet et or, haut-de-forme
  {
    const pose = debout(T, 7);
    pose.bg = G.croise();
    pose.bd = G.croise();
    const k = fen(T, e.nom - 0.1, e.nom + 0.15, e.finNom + 0.2, e.finNom + 0.5);
    pose.tete = [0, 0.22 * k, 0];
    pose.torse = 0.1 * k;
    out.push({ ...bak("maire", MAIRIE.maire, 0, pose, parle(d, "maire", T), "maire"), echarpe: 1, chapeau: 0 });
  }
  // ---- le héros : il fonce sur le tapis rouge, puis exige des réponses
  if (T < e.arrive) {
    const k = k01(T, e.arrive - 2.6, e.arrive - 0.05);
    const pose = marche(T * 10.5, 1.25);
    pose.torse = 0.2;
    out.push({ id: "heros", role: "heros", p: [0, 0, mel(10.5, 2.2, k)], ry: PI, pose, face: F("plisse", "colere", "pince"), ouv: 0 });
  } else {
    const pose = debout(T, 1);
    const r = Math.sin(T * 12) * 0.05;
    let face = F("grand", "colere", "droite");
    const kQ = fen(T, e.pourquoi - 0.1, e.pourquoi + 0.1, e.excellente - 0.25, e.excellente);
    pose.bg = mixM([-1.0, 0.25, -0.5], G.quoi(r), kQ);
    pose.bd = mixM([-1.0, 0.25, -0.5], G.quoi(-r), kQ);
    pose.torse = 0.16 * (1 - kQ);
    let tang = 0;
    let lacet = 0;
    if (T >= e.excellente - 0.05) {
      face = F("grand", "haut", "sourire");
      pose.torse = 0.05;
    }
    if (T >= e.nom) face = F("points", "haut", "pince");
    if (T >= e.finNom + 0.1) {
      face = F("mifermes", "fronces", "pince");
      pose.bg = [0.1, 0.1, 0];
      pose.bd = [0.1, 0.1, 0];
      pose.torse = 0;
    }
    if (T >= e.plaque - 0.1) {
      face = F("plisse", "un_haut", "pince", [-0.75, 0]);
      lacet = vers(MAIRIE.heros, PI, MAIRIE.plaque);
    }
    if (T >= e.portraits - 0.1) {
      face = F("rond", "haut", "o", [0, -0.75]);
      tang = -0.5;
      lacet = 0;
    }
    pose.tete = [lacet, tang, 0];
    out.push({ id: "heros", role: "heros", p: MAIRIE.heros, ry: PI, pose, face, ouv: parle(d, "heros", T, 3), rouge: T >= e.plaque ? 1 : 0 });
  }
  return out;
}

// ================================================================== 5 — L'HÔPITAL
export const HOPITAL = { xs: [-5, -3, -1, 1, 3, 5], zs: [-3.2, 0.4], heros: [-1, 0, 0.4] as V3, medecin: [-5.0, 0, 3.6] as V3, squelette: [3, 0, -3.2] as V3 };
export function evHopital(d: DonneesB) {
  return { direction: t(d, 4, 5), alors: t(d, 4, 7), je: t(d, 4, 15), pardon: t(d, 4, 21), suivant: t(d, 4, 22), finSuivant: f(d, 4, 23), leve: t(d, 4, 25) + 0.12, meme: t(d, 4, 31), sq: t(d, 4, 31) + 0.1, tic: t(d, 4, 33) };
}
/** Le squelette se lève (0..1). */
export const leveSquelette = (d: DonneesB, T: number) => k01(T, evHopital(d).sq, evHopital(d).sq + 0.32);
function hopital(d: DonneesB, T: number): Act[] {
  const e = evHopital(d);
  const out: Act[] = [];
  const kLeve = k01(T, e.leve, e.leve + 0.28);
  let n = 0;
  for (const z of HOPITAL.zs)
    for (const x of HOPITAL.xs) {
      const p: V3 = [x, 0, z];
      // la place à côté du nouveau reste vide (et le squelette attend son tour au deuxième rang)
      if ((x === HOPITAL.heros[0] && z === HOPITAL.heros[2]) || (x === HOPITAL.squelette[0] && z === HOPITAL.squelette[2]) || (x === 1 && z === HOPITAL.heros[2])) continue;
      const d0 = debout(T, 0);
      d0.bg = [0, 0.03, 0];
      d0.bd = [0, 0.03, 0];
      const pose = mixP(assis(T, SIEGE, 0), d0, kLeve);
      pose.tete = [vers(p, 0, HOPITAL.medecin) * k01(T, e.suivant - 0.1, e.suivant + 0.1), 0, 0];
      out.push(bak(`p${n++}`, p, 0, pose));
    }
  // ---- le squelette pédagogique (coupe au carré, badge) : lui aussi
  {
    const k = leveSquelette(d, T);
    const d0 = debout(T, 0);
    d0.bd = mixM([0, 0.03, 0], G.leve(Math.sin(T * 30) * 0.06), k01(T, e.sq + 0.3, e.sq + 0.5));
    const pose = mixP(assis(T, SIEGE, 0), d0, k);
    pose.tete = [-0.45 * k, 0, 0.1 * Math.sin(T * 34) * fen(T, e.sq, e.sq + 0.05, e.sq + 0.5, e.sq + 0.8)];
    out.push(bak("squelette", HOPITAL.squelette, 0, pose, 0, "squelette"));
  }
  // ---- le médecin : blouse blanche, stéthoscope, bloc-notes
  {
    const k = k01(T, e.direction - 0.2, e.alors - 0.25);
    const pose = k < 0.97 ? marche(T * 8, 0.8) : debout(T, 8);
    pose.bg = [-0.95, 0.1, -1.25];
    const lit = fen(T, e.pardon - 0.1, e.pardon + 0.1, e.suivant - 0.18, e.suivant - 0.02) + (1 - k01(T, e.alors - 0.1, e.alors + 0.1));
    pose.tete = [mel(-0.35, 0.45, k01(T, e.suivant - 0.15, e.suivant + 0.05)) * (1 - lit), 0.36 * Math.min(1, lit), 0];
    pose.bd = mixM(pose.bd, G.leve(Math.sin(T * 12) * 0.12), fen(T, e.suivant - 0.05, e.suivant + 0.15, e.leve + 0.5, e.leve + 0.9));
    out.push({ ...bak("medecin", [mel(-8.6, HOPITAL.medecin[0], k), 0, HOPITAL.medecin[2]], mel(PI / 2, 1.95, k), pose, parle(d, "medecin", T), "medecin"), tient: "bloc" });
  }
  // ---- le héros : mal à la tête, il se lève pour protester, se rassoit… et reste le seul assis
  {
    const kDebout = fen(T, e.je - 0.12, e.je + 0.12, e.pardon + 0.25, e.pardon + 0.6);
    const d0 = debout(T, 1);
    const r = Math.sin(T * 13) * 0.06;
    d0.bg = G.poing(r);
    d0.bd = G.poing(-r);
    const a0 = assis(T, SIEGE, 1);
    let face = F("plisse", "inquiet", "grimace");
    let lacet = 0;
    let rouge = 0;
    const kTete = 1 - k01(T, e.alors - 0.1, e.alors + 0.15);
    a0.bg = mixM(a0.bg, G.tete(Math.sin(T * 3) * 0.04), kTete);
    a0.bd = mixM(a0.bd, G.tete(-Math.sin(T * 3) * 0.04), kTete);
    a0.torse = 0.2 * kTete;
    const vM = vers(HOPITAL.heros, 0, HOPITAL.medecin);
    if (T >= e.alors - 0.05) {
      face = F("grand", "un_haut", "droite", [-0.5, 0]);
      lacet = vM;
    }
    if (T >= e.je - 0.1) {
      face = F("furie", "colere", "dents", [-0.5, 0], { veine: true });
      rouge = 2;
    }
    if (T >= e.pardon) {
      face = F("mifermes", "doux", "sourire", [-0.5, 0]);
      rouge = 0;
      const k = k01(T, e.pardon + 0.5, e.pardon + 0.8);
      a0.bg = mixM(a0.bg, G.croise(), k);
      a0.bd = mixM(a0.bd, G.croise(), k);
    }
    if (T >= e.leve) {
      face = F("points", "haut", "pince", [Math.sin((T - e.leve) * 7) > 0 ? 0.75 : -0.75, -0.25]);
      lacet = 0.9 * Math.sin((T - e.leve) * 7);
    }
    if (T >= e.meme) {
      face = F(Math.sin((T - e.meme) * 38) > -0.2 ? "tic" : "points", "un_haut", "coin", [0.75, 0]);
      lacet = 0.25;
      rouge = 1;
    }
    const pose = mixP(a0, d0, kDebout);
    const ryH = vM * 0.7 * kDebout;
    pose.tete = [T >= e.alors - 0.05 && T < e.leve ? lacet - ryH : lacet, 0, 0];
    out.push({ id: "heros", role: "heros", p: HOPITAL.heros, ry: ryH, pose, face, ouv: parle(d, "heros", T, 4), rouge });
  }
  return out;
}

// ================================================================== 6 — LE CINÉMA
export const CINE = { heros: [0, 0, -2.3] as V3, vendeur: [0, 0, -5.7] as V3, affiche: [5.4, 4.6, -7.9] as V3, billet: [0.5, 1.25, -4.0] as V3 };
export function evCine(d: DonneesB) {
  return { guichet: t(d, 5, 7) - 0.22, kevin: t(d, 5, 10), seance: t(d, 5, 11), nom: t(d, 5, 13), finNom: f(d, 5, 13), salle: t(d, 5, 14), comment: t(d, 5, 17), savez: t(d, 5, 19), film: t(d, 5, 21), retour: t(d, 5, 24) };
}
/** Le billet glisse sur le comptoir (0..1). */
export const glisseBillet = (d: DonneesB, T: number) => k01(T, evCine(d).finNom - 0.05, evCine(d).finNom + 0.2);
function cine(d: DonneesB, T: number): Act[] {
  const e = evCine(d);
  const out: Act[] = [];
  out.push(bak("sp0", [-5.3, 0, -3.4], 0.5, { ...debout(T, 2), bd: [-1.0, 0.1, -1.3] }));
  out.push(bak("sp1", [-3.9, 0, -4.4], -0.2, { ...debout(T, 5), bg: [-1.0, 0.1, -1.3] }));
  // ---- le vendeur : calot rayé, nœud papillon ; il ne lève pas les yeux
  {
    const pose = debout(T, 9);
    const k = glisseBillet(d, T);
    pose.bg = [-0.9, 0.2, -1.0];
    pose.bd = mixM([-0.9 + 0.1 * Math.sin(T * 9), 0.2, -1.0], G.tend(), fen(T, e.finNom - 0.15, e.finNom + 0.1, e.comment, e.comment + 0.3));
    pose.tete = [0, 0.42, 0];
    pose.torse = 0.12 + 0.1 * k * (1 - k01(T, e.comment, e.comment + 0.3));
    out.push(bak("vendeur", CINE.vendeur, 0, pose, parle(d, "vendeur", T), "vendeur", F("mifermes", "doux", "sourire", [0, 0.75])));
  }
  // ---- le héros : lunettes noires, fausse moustache
  if (T < e.guichet) {
    const k = k01(T, e.guichet - 2.3, e.guichet - 0.05);
    const pose = marche(T * 7, 0.7);
    pose.torse = 0.22;
    pose.tete = [0.9 * Math.sin(T * 4.2), 0.05, 0];
    out.push({ id: "heros", role: "heros", p: [0, 0, mel(6.5, 0.4, k)], ry: PI, pose, face: F("normal", "un_haut", "smirk"), ouv: 0, lunettes: 1, moustache: 1 });
  } else {
    const pose = debout(T, 1);
    let face = F("normal", "un_haut", "smirk");
    const kK = fen(T, e.guichet, e.guichet + 0.2, e.seance - 0.2, e.seance);
    pose.bd = mixM(pose.bd, G.bouche(), kK);
    pose.torse = 0.24 * kK + 0.05;
    let lacet = 0.3 * kK;
    let tang = 0;
    const tombe = k01(T, e.comment - 0.05, e.comment + 0.18);
    if (T >= e.nom) face = F("grand", "haut", "pince");
    if (T >= e.comment - 0.05) {
      face = F("rond", "haut", "o");
      const r = Math.sin(T * 13) * 0.06;
      pose.bg = mixM(pose.bg, G.quoi(r), tombe);
      pose.bd = mixM(pose.bd, G.quoi(-r), tombe);
    }
    if (T >= e.film - 0.1) {
      face = T >= e.retour ? F("mifermes", "fronces", "coin", [-0.75, -0.5]) : F("grand", "un_haut", "pince", [-0.75, -0.5]);
      lacet = vers(CINE.heros, PI, CINE.affiche);
      tang = -0.38;
      pose.bg = [0.05, 0.08, 0];
      pose.bd = [0.05, 0.08, 0];
    }
    pose.tete = [lacet, tang, 0];
    out.push({ id: "heros", role: "heros", p: CINE.heros, ry: PI, pose, face, ouv: parle(d, "heros", T, 5), lunettes: 1 - 0.55 * tombe, moustache: 1 - k01(T, e.savez, e.savez + 0.5), rouge: T >= e.retour ? 1 : 0 });
  }
  return out;
}

// ================================================================== 7 — L'AÉROPORT
export const AERO = { heros: [0, 0, 1] as V3, hotesse: [5.6, 0, -6.2] as V3, tableau: [0, 8.6, -12.6] as V3, lignes: 8, n: 36 };
export function evAero(d: DonneesB) {
  return { hall: t(d, 6, 6) - 0.22, toutes: t(d, 6, 8), nom1: t(d, 6, 12), dernier: t(d, 6, 13), finAppel: f(d, 6, 16), choeur: t(d, 6, 18), finChoeur: f(d, 6, 18), stop: t(d, 6, 20), je: t(d, 6, 22), nom3: t(d, 6, 25), finNom3: f(d, 6, 25) };
}
/** Place d'un voyageur (grille 6 × 6 décalée, trou autour du héros). */
export function placeVoyageur(i: number): V3 {
  let x = -12.5 + 5 * (i % 6) + (alea(i * 3.1) - 0.5) * 2.2;
  const z = -8.5 + 3.7 * Math.floor(i / 6) + (alea(i * 7.7) - 0.5) * 1.6;
  // couloir dégagé dans l'axe (la course du héros, puis la caméra face à lui)
  if (Math.abs(x) < 2.1) x = x < 0 ? -2.1 : 2.1;
  const dx = x - AERO.heros[0];
  const dz = z - AERO.heros[2];
  const r = Math.hypot(dx, dz);
  return r < 3.2 ? [AERO.heros[0] + (dx / (r || 1)) * 3.2, 0, AERO.heros[2] + (dz / (r || 1)) * 3.2] : [x, 0, z];
}
/** Onde de choc du « STOP ! » : 0 → 1 (souffle), puis retour au calme sur le dernier « Bakoutoubo ». */
export const souffle = (d: DonneesB, T: number) => {
  const e = evAero(d);
  return fen(T, e.stop + 0.04, e.stop + 0.26, e.nom3 - 0.1, e.nom3 + 0.4);
};
/** État d'une ligne du tableau des départs : 0 = destination d'origine, 1 = « BAKOUTOUBO » ; `vol` > 0 = palettes qui tournent (numéro de tirage). */
export function ligneTableau(d: DonneesB, T: number, i: number): { bak: boolean; vol: number } {
  const e = evAero(d);
  const t1 = e.toutes + 0.14 * i;
  const pas = e.nom1 > t1 + 0.4 ? 0.34 : 0.2;
  const t2 = e.nom3 - 0.25 + 0.07 * i;
  if (T >= e.stop + 0.08 && T < t2) return { bak: false, vol: 1 + Math.floor((T - e.stop) * 15) + i * 7 };
  if (T >= t1 && T < t1 + pas) return { bak: false, vol: 1 + Math.floor((T - t1) * 14) + i * 7 };
  return { bak: T >= t1, vol: 0 };
}
function aero(d: DonneesB, T: number): Act[] {
  const e = evAero(d);
  const out: Act[] = [];
  const kT = k01(T, e.finAppel - 0.05, e.finAppel + 0.2);
  const kBras = fen(T, e.choeur - 0.08, e.choeur + 0.1, e.stop - 0.05, e.stop + 0.12);
  const s = souffle(d, T);
  const ouv = parle(d, "choeur", T, 6);
  for (let i = 0; i < AERO.n; i++) {
    const p0 = placeVoyageur(i);
    const dx = p0[0] - AERO.heros[0];
    const dz = p0[2] - AERO.heros[2];
    const r = Math.hypot(dx, dz) || 1;
    const pousse = (s * 4.2) / (1 + r * 0.22);
    const p: V3 = [p0[0] + (dx / r) * pousse, 0, p0[2] + (dz / r) * pousse];
    const ryH = Math.atan2(-dx, -dz);
    const ry0 = PI + (alea(i * 5.3) - 0.5) * 0.5;
    let dr = ryH - ry0;
    while (dr > PI) dr -= 2 * PI;
    while (dr < -PI) dr += 2 * PI;
    const pose = debout(T, i);
    const rr = Math.sin(T * 14 + i) * 0.07;
    pose.bg = mixM(pose.bg, G.victoire(rr), Math.max(kBras, s * 0.9));
    pose.bd = mixM(pose.bd, G.victoire(-rr), Math.max(kBras, s * 0.9));
    pose.tete = [0, -0.25 * (1 - kT) * (T >= e.hall ? 1 : 0.4), 0];
    out.push({ ...bak(`v${i}`, p, ry0 + dr * kT, pose, ouv, "bakou", s > 0.3 ? F("rond", "haut", "o") : SEREIN), rx: -0.42 * s, tient: s > 0.05 ? undefined : "valise" });
  }
  // ---- l'hôtesse : foulard, petit chapeau, micro
  {
    const pose = debout(T, 11);
    pose.bd = [-1.5, -0.35, -1.75];
    pose.bg = [-0.6, 0.15, -1.2];
    pose.tete = [-0.2, 0, 0];
    out.push({ ...bak("hotesse", AERO.hotesse, -0.25, pose, parle(d, "hotesse", T), "hotesse"), tient: "micro" });
  }
  // ---- le héros
  if (T < e.hall) {
    const k = k01(T, e.hall - 1.9, e.hall);
    const pose = marche(T * 15, 1.6);
    pose.tete = [0.5 * Math.sin(T * 6), 0, 0];
    out.push({ id: "heros", role: "heros", p: [0, 0, mel(-9, -1.2, k)], ry: 0, pose, face: F("grand", "inquiet", "dents", [0, 0], { sueur: true }), ouv: 0, tient: "valise", rouge: 1 });
  } else {
    const pose = debout(T, 1);
    let face = F("grand", "inquiet", "pince", [0, -0.75]);
    let tang = -0.45;
    let lacet = 0;
    let rouge = 1;
    let vapeur = 0;
    let ry = PI;
    const r = Math.sin(T * 26) * 0.05;
    if (T >= e.nom1) face = F("points", "haut", "o", [0, -0.75]);
    if (T >= e.dernier - 0.1) {
      face = F("grand", "inquiet", "grimace", [0.75, 0], { sueur: true });
      tang = 0;
      lacet = vers(AERO.heros, PI, AERO.hotesse);
    }
    if (T >= e.finAppel) {
      ry = mel(PI, 0, k01(T, e.finAppel, e.finAppel + 0.25));
      lacet = 0.9 * Math.sin((T - e.finAppel) * 9);
      face = F("rond", "inquiet", "grimace", [lacet > 0 ? 0.75 : -0.75, 0], { sueur: true });
    }
    if (T >= e.choeur - 0.05) {
      const k = k01(T, e.choeur - 0.05, e.choeur + 0.1);
      pose.bg = mixM(pose.bg, G.oreille(), k);
      pose.bd = mixM(pose.bd, G.oreille(), k);
      pose.y = -0.12 * k;
      pose.torse = 0.2 * k;
      face = F("plisse", "colere", "dents", [0, 0], { veine: true });
      lacet = 0;
      rouge = 2;
      vapeur = k01(T, e.finChoeur - 0.2, e.stop - 0.05);
      ry = 0;
    }
    if (T >= e.stop - 0.04) {
      face = F("furie", "colere", "beant", [0, 0], { veine: true });
      rouge = 3;
      vapeur = 1;
      pose.bg = mixM(G.poing(r * 2), G.quoi(r * 3), k01(T, e.je - 0.1, e.je + 0.1));
      pose.bd = mixM(G.poing(-r * 2), G.quoi(-r * 3), k01(T, e.je - 0.1, e.je + 0.1));
      pose.torse = -0.1;
      pose.y = 0.04 * Math.abs(Math.sin(T * 40));
      tang = -0.15;
      ry = 0;
    }
    if (T >= e.finNom3 + 0.05) {
      face = F("grand", "inquiet", "o", [0, 0], { sueur: true });
      rouge = 2;
      vapeur = 0.4;
      pose.bg = [0.1, 0.2, -0.2];
      pose.bd = [0.1, 0.2, -0.2];
      pose.torse = 0.2 + 0.05 * Math.sin(T * 11);
    }
    pose.tete = [lacet, tang, 0];
    const ouvH = parle(d, "heros", T, 6);
    out.push({ id: "heros", role: "heros", p: [AERO.heros[0] + Math.sin(T * 70) * 0.02 * (rouge === 3 ? 1 : 0), 0, AERO.heros[2]], ry, pose, face, ouv: ouvH, rouge, vapeur, tient: T < e.choeur - 0.05 ? "valise" : undefined });
  }
  return out;
}

// ================================================================== 8 — L'AVION
export const AVION = { zs: [-5.4, -3.0, -0.6, 1.8, 4.2, 6.6], xs: [-2.6, -1.45, 1.45, 2.6], heros: [-1.45, 0, -5.4] as V3, pilote: [0, 0, -8.75] as V3 };
export function evAvion(d: DonneesB) {
  return { pilote: t(d, 7, 2), retourne: t(d, 7, 5), vous: t(d, 7, 6), seul: t(d, 7, 9), nom1: t(d, 7, 15), parce: t(d, 7, 16), nouveau: t(d, 7, 21), monsieur: t(d, 7, 24), nom2: t(d, 7, 25), premier: t(d, 7, 26), badge: t(d, 7, 26) + 0.12, question: t(d, 7, 27) };
}
/** Chute du haut-de-forme (hauteur au-dessus de la tête ; null avant) et écharpe (0..1). */
export function sacre(d: DonneesB, T: number): { chapeau: number | null; echarpe: number } {
  const e = evAvion(d);
  const k = (T - e.nouveau - 0.18) / 0.34;
  return { chapeau: k < 0 ? null : k < 1 ? 3.2 * (1 - k) * (1 - k) : 0.07 * Math.abs(sursaut(T, e.nouveau + 0.52, 18, 0.1)), echarpe: k01(T, e.nouveau + 0.3, e.nouveau + 0.55) };
}
function avion(d: DonneesB, T: number): Act[] {
  const e = evAvion(d);
  const out: Act[] = [];
  const kF = k01(T, e.nouveau + 0.02, e.nouveau + 0.3);
  const clap = 0.5 + 0.5 * Math.sin(T * 2 * PI * 4.2);
  let n = 0;
  for (const z of AVION.zs)
    for (const x of AVION.xs) {
      const p: V3 = [x, 0, z];
      if (x === AVION.heros[0] && z === AVION.heros[2]) continue;
      const a0 = assis(T, SIEGE, 0);
      const d0 = debout(T, 0);
      d0.bg = G.clap(clap);
      d0.bd = G.clap(clap);
      // devant le héros : ils se lèvent et se retournent ; derrière : ils se penchent pour voir
      const devant = z < AVION.heros[2] - 0.5;
      const a1 = { ...a0, bg: G.clap(clap), bd: G.clap(clap), torse: 0.12 } as Pose;
      void d0;
      const pose = mixP(a0, a1, kF);
      if (x === -2.6 && z === AVION.heros[2]) {
        const kB = fen(T, e.badge - 0.3, e.badge - 0.02, e.badge + 0.15, e.badge + 0.5);
        pose.bd = mixM(pose.bd, [-1.25, 1.15, -0.2], kB);
        // le badge collé, il se recale contre le hublot : son épaule ne masque pas le torse du héros
        pose.roulis = 0.3 * kB - 0.2 * k01(T, e.badge + 0.45, e.badge + 0.8);
      }
      const ry = PI + (devant ? vers(p, PI, AVION.heros, PI) * kF : 0);
      pose.tete = [devant ? 0 : vers(p, PI, AVION.heros) * kF, devant ? -0.1 * kF : 0, 0];
      out.push(bak(`a${n++}`, p, ry, pose));
    }
  // ---- le pilote : casquette, épaulettes dorées ; il se retourne lentement
  {
    const k = k01(T, e.pilote - 0.05, e.retourne + 0.1);
    const pose = debout(T, 12);
    const r = Math.sin(T * 9) * 0.04;
    const ouvre = fen(T, e.parce - 0.1, e.parce + 0.15, e.nouveau - 0.15, e.nouveau);
    pose.bg = mixM([0.25, 0.25, -0.9], G.quoi(r), ouvre);
    pose.bd = mixM([0.25, 0.25, -0.9], G.quoi(-r), ouvre);
    pose.bd = mixM(pose.bd, G.pointe(), fen(T, e.nouveau - 0.05, e.nouveau + 0.12, e.monsieur - 0.1, e.monsieur + 0.1));
    pose.bd = mixM(pose.bd, [-2.2, -0.75, -2.0], k01(T, e.monsieur, e.monsieur + 0.2));
    pose.tete = [mel(-1.1, 0, k01(T, e.pilote, e.retourne)) * (1 - k), 0, 0];
    out.push(bak("pilote", AVION.pilote, mel(PI, 0.08, k), pose, parle(d, "pilote", T), "pilote"));
  }
  // ---- le héros : affalé, soulagé… jusqu'à « nouveau maire »
  {
    const a0 = assis(T, SIEGE, 1);
    const sc = sacre(d, T);
    let face = F("joie", "doux", "sourire");
    let torse = -0.22;
    let tang = -0.25;
    const kR = 1 - k01(T, e.seul, e.seul + 0.3);
    a0.bg = mixM(a0.bg, G.tete(), kR);
    a0.bd = mixM(a0.bd, G.tete(), kR);
    if (T >= e.vous + 0.1) face = F("tic", "un_haut", "sourire");
    if (T >= e.seul) {
      face = F("grand", "un_haut", "droite");
      torse = -0.1;
      tang = -0.05;
    }
    if (T >= e.nom1) face = F("grand", "inquiet", "pince", [0, 0], { sueur: true });
    if (T >= e.parce) {
      face = F("grand", "inquiet", "grimace", [0, 0], { sueur: true });
      torse = 0.04;
      tang = 0;
      a0.bg = [-0.8, 0.2, -1.0];
      a0.bd = [-0.8, 0.2, -1.0];
    }
    if (T >= e.nouveau) face = F("rond", "haut", "o", [0, T < e.nouveau + 0.6 ? -0.75 : 0]);
    if (T >= e.monsieur) face = F("points", "haut", "pince");
    if (T >= e.badge) {
      const trem = Math.sin((T - e.badge) * 31) > 0.2;
      face = T < e.badge + 0.35 ? F("points", "haut", "pince", [0, 0.75]) : F("mifermes", "plat", trem ? "coin" : "droite", [0, 0]);
      tang = T < e.badge + 0.35 ? 0.3 : 0;
      a0.bg = [-0.3, 0.14, -0.3];
      a0.bd = [-0.3, 0.14, -0.3];
    }
    a0.torse = torse;
    a0.tete = [0, tang, 0];
    out.push({ id: "heros", role: "heros", p: AVION.heros, ry: PI, pose: a0, face, ouv: 0, chapeau: sc.chapeau, echarpe: sc.echarpe, badge: T >= e.badge ? 2 : 0, pop: T >= e.badge ? 1 + 0.6 * sursaut(T, e.badge, 20, 0.1) : 0 });
  }
  return out;
}

// ------------------------------------------------------------------ Accès
const LIEUX = [ecole, club, marcheS, mairie, hopital, cine, aero, avion];
export function acteurs(d: DonneesB, T: number, lieu: number): Act[] {
  const l = (LIEUX[lieu] ?? ecole)(d, T);
  return l.map((a) => (a.role === "heros" ? reagir(d, T, a) : a));
}
export const acteur = (d: DonneesB, T: number, lieu: number, id: string): Act | undefined => acteurs(d, T, lieu).find((a) => a.id === id);
void assisY;
export type { Mb };
