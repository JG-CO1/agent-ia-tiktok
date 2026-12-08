/**
 * « Allo doudou » — personnages dessinés : la danse (danse.ts) appliquée à chacun avec son décalage et son amplitude (position latérale, saut, demi-tour, bascule du buste),
 * les rôles de Théo (assis bras croisés, tiroir, mairie, lettre, danse), de Madame Lopez (soupire, gronde), du maire (écharpe), de maman et de bébé dans la cuisine, du fantôme doré de maman.
 * `acteurAff` donne l'acteur tel qu'il est dessiné : les caméras doivent viser celui-là.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte, type Tenue } from "../../avatar";
import type { Emotion } from "../../textures";
import { Ombre, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { type Part, DANSEURS, LOPEZ_BANC, PI, partitionTheo, partitionsCuisine, partitionsDe, regl, SIEGE } from "./histoire";
import { etatDanse, type Etat, type Cle } from "./danse";
import { OndesAppel, TelMain } from "./objets";
import { poseBebe, poseBoude, poseBoudeVers, poseBouche, poseCoeur, poseCoeurAssis, poseGronde, poseLeveLaTete, poseLit, poseOeil, poseOreille, poseRegarde, poseSoupire, poseTientTel, poseTiroir, sm, yAssis } from "./poses";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export type ActeurAff = Acteur & { id: string; roulis: number; roulisTete: number; ondes: number; cote: 1 | -1; tel: boolean; pleure: boolean; bouche: number };

// ------------------------------------------------------------------ Géométrie de la danse
const cacheParts = new WeakMap<object, Map<string, Part[]>>();
function partsDe(id: string, ev: Record<string, number>): Part[] {
  let m = cacheParts.get(ev);
  if (!m) {
    m = new Map();
    cacheParts.set(ev, m);
  }
  let r = m.get(id);
  if (!r) {
    if (id === "theo") r = [partitionTheo(ev)];
    else if (id === "mamanC" || id === "bebe") r = [partitionsCuisine(ev)];
    else if (DANSEURS.some((d) => d.id === id)) r = partitionsDe(id, ev);
    else r = [];
    m.set(id, r);
  }
  return r;
}
const reglDe = (id: string) => (id === "theo" ? { amp: 1.0, cote: -1 as const, lag: 0 } : id === "mamanC" ? { amp: 1.0, cote: -1 as const, lag: 0.02 } : id === "bebe" ? { amp: 0.9, cote: -1 as const, lag: 0.05 } : regl(id) ?? { amp: 1, cote: 1 as const, lag: 0 });
const angDiff = (a: number, b: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
const lacetVers = (a: number, b: number, k: number) => a + angDiff(a, b) * k;
const cleDe = (p: Part, tt: number): Cle | null => {
  let c: Cle | null = null;
  for (const x of p.p.cles) if (tt >= x.t) c = x;
  return c;
};
/** Décalage du monde (x, z) laissé par les partitions terminées avant l'indice `k` (les pas ne se compensent pas toujours). */
function reportDe(id: string, ps: Part[], k: number): [number, number] {
  const r = reglDe(id);
  let x = 0;
  let z = 0;
  for (let j = 0; j < k; j++) {
    const e = etatDanse(ps[j].p.t1 - 1e-3, ps[j].p, r);
    x += e.dx * Math.cos(ps[j].ry);
    z += -e.dx * Math.sin(ps[j].ry);
  }
  return [x, z];
}

type Retouche = { p?: V3; ry?: number; pose?: Pose; emotion?: Emotion; roulis?: number; roulisTete?: number; ondes?: number; cote?: 1 | -1; tel?: boolean; pleure?: boolean; bouche?: number; tenue?: Tenue };

/** Applique la danse (ou son maintien, puis le repos) à un acteur ; renvoie null s'il ne danse pas à cet instant. */
function appliqueDanse(id: string, a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche | null {
  const ps = partsDe(id, ev);
  if (!ps.length) return null;
  let k = -1;
  ps.forEach((q, i) => { if (T >= q.p.t0) k = i; });
  if (k < 0) return null;
  const q = ps[k];
  const r = reglDe(id);
  const [cx, cz] = reportDe(id, ps, k);
  const e = a.echelle;
  const bob = Math.sin(T * 2.3 + a.graine) * 0.012;
  const finis = (st: Etat, ry0: number, dxMonde: number[]) => [dxMonde[0], dxMonde[1], ry0 + st.ry];
  void finis;
  if (T < q.p.t1) {
    if (mv && id === "lopez") return null;
    const st = etatDanse(T, q.p, r);
    const c = cleDe(q, T - r.lag);
    const ondes = c && (c.mv === "appel" || (c.mv === "final" && c.fin === "pointe" && T - r.lag - c.t > 0.8)) ? 1 : 0;
    const pose = { ...st.pose, y: (st.pose.y ?? 0) + (c?.mv === "final" ? bob : 0) };
    return {
      p: [a.p[0] + cx + (st.dx * Math.cos(q.ry)) * e, a.p[1] + st.dy * e, a.p[2] + cz + (-st.dx * Math.sin(q.ry)) * e],
      ry: q.ry + st.ry, pose, roulis: st.pose.roulis ?? 0, roulisTete: st.pose.roulisTete ?? 0, ondes, cote: r.cote, emotion: c?.mv === "final" && c.fin === "ouvre" ? "sourire" : "sourire",
    };
  }
  // la danse est finie : on tient la dernière pose, qui se relâche vers le regard calme
  const st = etatDanse(q.p.t1 - 1e-3, q.p, r);
  const dxm = [st.dx * Math.cos(q.ry), -st.dx * Math.sin(q.ry)];
  const rel = k01(T, q.p.t1, q.p.t1 + 0.7);
  const pose = melPose(st.pose, poseRegarde(T, a.graine), rel);
  let ry = q.ry + st.ry;
  if (k + 1 < ps.length) ry = lacetVers(ry, ps[k + 1].ry, k01(T, q.p.t1 + 0.4, q.p.t1 + 1.3));
  if (mv) return { p: [a.p[0] + cx + dxm[0] * e, a.p[1], a.p[2] + cz + dxm[1] * e] };
  return { p: [a.p[0] + cx + dxm[0] * e, a.p[1], a.p[2] + cz + dxm[1] * e], ry, pose, roulis: (st.pose.roulis ?? 0) * (1 - rel), roulisTete: (st.pose.roulisTete ?? 0) * (1 - rel), cote: r.cote, emotion: "inquiet" };
}

// ------------------------------------------------------------------ Rôles
function roleTheo(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  const e = a.echelle;
  const r: Retouche = {};
  // scènes 1-3 : assis sur son banc, il croise les bras à « Moi, je refuse »
  if (T < ev.s4 - 0.1) {
    const k = k01(T, ev.moi, ev.refuseMoi);
    const tourne = k01(T, ev.s3 + 1.2, ev.s3 + 1.9) * (1 - k01(T, ev.lopezM - 0.1, ev.lopezM + 0.4));
    r.pose = poseBoude(T, e, g, T < ev.s2 ? k * 0.0 + k : 1);
    if (T < ev.moi) r.pose = { ...r.pose, tete: [0.35 + Math.sin(T * 0.8) * 0.1, 0.12] };
    if (T >= ev.lopezM - 0.1 && T < ev.mais - 0.1) r.pose = poseBoudeVers(T, e, g, 1.15, 0);
    if (T >= ev.mais - 0.1) r.pose = poseCoeurAssis(T, e, g, k01(T, ev.maman3 - 0.1, ev.morte + 0.2) * 0.85);
    if (T >= ev.rien - 0.1) r.pose = { ...poseBoude(T, e, g, 1), tete: [0, -0.04] };
    void tourne;
    r.emotion = T < ev.regardent ? "triste" : T < ev.mais ? "inquiet" : T < ev.rien ? "triste" : "resolu";
    return r;
  }
  // scène 4 : la chambre
  if (T < ev.s5 - 0.1) {
    r.emotion = T < ev.tiroir ? "triste" : T < ev.trouve ? "curieux" : T < ev.telephone ? "surpris" : "apaise";
    if (mv) return r;
    const pen = k01(T, ev.dans + 0.2, ev.tiroir + 0.2) * (1 - k01(T, ev.telephone - 0.1, ev.telephone + 0.5));
    const tient = k01(T, ev.telephone, ev.jouet + 0.4);
    r.pose = melPose(poseTiroir(T, pen, g), poseTientTel(T, 1, g), tient);
    r.ry = Math.PI / 2;
    r.tel = T >= ev.telephone + 0.1;
    return r;
  }
  // scène 5 : devant la mairie, dans le hall, au bureau
  if (T < ev.dansBureau - 0.1) {
    r.emotion = T < ev.horloge ? "inquiet" : T < ev.enterrement ? "curieux" : "triste";
    r.tel = true;
    if (mv) {
      r.pose = { ...a.pose, torse: (a.pose.torse ?? 0) + 0.2, y: (a.pose.y ?? 0) - 0.05, tete: [Math.sin(T * 2.2) * 0.45, 0.12] };
      return r;
    }
    r.pose = poseLeveLaTete(T, k01(T, ev.horloge + 0.2, ev.horloge + 0.8) * (1 - k01(T, ev.enterrement + 0.2, ev.enterrement + 0.6)), g);
    return r;
  }
  // scènes 5 (bureau) à 8 : il lit la lettre
  if (T < ev.s9 - 0.1) {
    r.tel = false;
    if (mv) return r;
    const lit = k01(T, ev.lettre - 0.1, ev.lettre + 0.5);
    let pose: Pose = poseLit(T, lit, g);
    r.emotion = T < ev.ecrit ? "curieux" : T < ev.refusera ? "curieux" : T < ev.moi27 ? "surpris" : T < ev.dessin - 0.3 ? "triste" : T < ev.maman8 ? "surpris" : "apaise";
    // la main sur la bouche : « Celui qui refusera aura oublié mon garçon »
    const bou = k01(T, ev.refusera - 0.1, ev.refusera + 0.5) * (1 - k01(T, ev.oubliee, ev.oubliee + 0.4));
    pose = melPose(pose, poseBouche(T, 1, g), bou);
    const coe = k01(T, ev.cetait - 0.1, ev.cetait + 0.4) * (1 - k01(T, ev.derriere - 0.1, ev.derriere + 0.4));
    pose = melPose(pose, poseCoeur(T, 1, g), coe);
    const relit = k01(T, ev.derriere - 0.1, ev.derriere + 0.3);
    if (relit > 0.01) pose = melPose(pose, poseLit(T, 1, g), relit);
    r.pose = pose;
    r.ry = Math.PI;
    return r;
  }
  // scène 9 : assis sur le banc, puis debout, puis il danse (appliqueDanse prend le relais dès « je glisse »)
  r.emotion = T < ev.leve ? "triste" : T < ev.pleure ? "resolu" : "sourire";
  r.tel = true;
  r.pleure = T >= ev.pleure;
  const lev = k01(T, ev.je9 + 0.15, ev.leve + 0.35);
  const assisP = poseBoude(T, e, g, 1 - k01(T, ev.je9 - 0.2, ev.je9 + 0.2));
  const debout = poseRegarde(T, g);
  if (!mv && T < ev.glisse9) {
    r.pose = melPose(assisP, debout, lev);
    return r;
  }
  if (mv && T < ev.glisse9) {
    r.pose = melPose({ ...assisP, y: yAssis(e) }, a.pose, lev);
    return r;
  }
  return r;
}

function roleLopez(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const r: Retouche = {};
  const g = a.graine;
  if (T < ev.s3 + 0.15 || T >= ev.s4 - 0.35 || mv) return r;
  const soup = k01(T, ev.soupire - 0.2, ev.soupire + 0.35);
  const grond = k01(T, ev.theoM - 0.15, ev.theoM + 0.3) * (1 - k01(T, ev.quelquun + 0.5, ev.quelquun + 0.9));
  r.pose = melPose(melPose(poseSoupire(T, g, 0.25), poseSoupire(T, g, 1), soup), poseGronde(T, g, 1), grond);
  r.ry = -Math.PI / 2;
  r.emotion = T < ev.soupire ? "inquiet" : T < ev.theoM ? "triste" : T < ev.mais ? "inquiet" : "triste";
  r.p = [LOPEZ_BANC[0], a.p[1], LOPEZ_BANC[2]];
  return r;
}

function roleTheoB(a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const g = a.graine;
  const e = a.echelle;
  const tete = k01(T, ev.la7, ev.personne + 0.3);
  return { pose: { ...poseBoude(T, e, g, 1), tete: [0.2 * (1 - tete), 0.1 - 0.35 * tete] }, emotion: T < ev.la7 ? "triste" : "inquiet", ry: 0 };
}

function roleCuisine(id: string, a: Acteur, T: number): Retouche {
  if (id === "bebe") return { pose: poseBebe(T, a.graine), tel: true, cote: -1, emotion: "sourire" };
  return { pose: { ...poseRegarde(T, a.graine), tete: [0.2, 0.1] }, tel: true, cote: -1, emotion: "apaise" };
}

// ------------------------------------------------------------------ Acteur tel qu'il est dessiné
function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.03 && d < 2.6;
}
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const ev = data.ev;
  const mv = enMarche(data, id, T);
  let p: Retouche = {};
  const danseur = DANSEURS.some((d) => d.id === id);
  if (id === "theo") p = roleTheo(a, T, ev, mv);
  else if (id === "theoB") p = roleTheoB(a, T, ev);
  else if (id === "mamanC" || id === "bebe") p = roleCuisine(id, a, T);
  else if (id === "mamanO") p = { pose: poseOreille(T, a.graine, -1), emotion: "apaise", ondes: 1, cote: -1 };
  else if (danseur) p = id === "lopez" ? roleLopez(a, T, ev, mv) : {};
  // la danse prend le pas sur tout le reste (pendant sa partition ; après, elle se maintient puis se relâche)
  const d = id === "lopez" && p.pose ? null : appliqueDanse(id, a, T, ev, mv);
  const dm = d ?? {};
  const pleure = (danseur || id === "theo") && T >= ev.pleure && T < ev.s9 + 99;
  const emotion = (pleure ? "sourire" : dm.emotion) ?? p.emotion ?? a.emotion;
  const merged: Retouche = { ...p, ...dm, emotion };
  if (id === "theo" && d && T >= ev.s9) {
    // Théo dansant : le téléphone jouet à l'oreille ; émotion
    merged.emotion = pleure ? "sourire" : "resolu";
    merged.tel = true;
  }
  const pose = merged.pose ?? a.pose;
  return {
    ...a,
    id,
    p: merged.p ?? a.p,
    ry: merged.ry ?? a.ry,
    pose,
    emotion: merged.emotion ?? a.emotion,
    tenue: merged.tenue ?? a.tenue,
    roulis: merged.roulis ?? 0,
    roulisTete: merged.roulisTete ?? 0,
    ondes: merged.ondes ?? 0,
    cote: merged.cote ?? -1,
    tel: !!merged.tel,
    pleure,
    bouche: merged.bouche ?? 0,
  };
}

// ------------------------------------------------------------------ Accessoires et rendu
const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" }> = ({ id, t, zone }) => {
  if (zone === "corps" && id === "maire") {
    // écharpe tricolore en travers de la poitrine
    return (
      <>
        {[["#2F5FD0", -0.12], ["#FFFFFF", 0.0], ["#E04040", 0.12]].map(([c, o]) => (
          <Bloc key={String(c)} p={[Number(o) * 0.5, 0.55, 0.245]} s={[0.12, 1.12, 0.03]} c={String(c)} t={t} r={[0, 0, 0.62]} />
        ))}
      </>
    );
  }
  if (zone === "tete" && id === "mamanC") return null;
  return null;
};

export const Perso: React.FC<{ a: ActeurAff; frame: number; t: Teinte; T: number }> = ({ a, frame, t, T }) => {
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const tel = a.tel ? <TelMain /> : undefined;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={a.fantome ? 0.5 : 1} rx={a.rx} mainD={tel && a.cote === -1 ? tel : undefined} mainG={tel && a.cote === 1 ? tel : undefined}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, a.roulis]}>
        <Accessoires id={a.id} t={t} zone="corps" />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, a.roulisTete, "YXZ"]}>
          <Accessoires id={a.id} t={t} zone="tete" />
          {a.ondes > 0.02 && <OndesAppel T={T + a.graine * 0.37} cote={a.cote === 1 ? 1 : -1} k={a.ondes} e={a.echelle < 0.9 ? 0.9 : 1} />}
        </group>
      </group>
    </Avatar>
  );
};

export type Vis = { id: string; a: ActeurAff; d: number };
export const LOIN_Z = -420;
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number): Vis[] {
  const out: Vis[] = [];
  for (const h of data.habitants) {
    const a = acteurAff(data, h.id, T);
    if (!a || (Math.abs(a.p[2] - LOIN_Z) < 0.5 && Math.abs(a.p[0]) < 0.5)) continue;
    const d = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (d < portee) out.push({ id: h.id, a, d });
  }
  return out.sort((u, v) => u.d - v.d);
}

/** Silhouette (personnage éloigné : quelques blocs). */
export const Silh: React.FC<{ a: ActeurAff; t: Teinte }> = ({ a, t }) => {
  const e = a.echelle;
  const dy = a.pose.y ?? 0;
  const haut = a.pose.brasG.x < -1.2 || a.pose.brasD.x < -1.2;
  return (
    <group position={a.p} rotation={[a.rx, a.ry, 0, "YXZ"]} scale={e}>
      <Bloc p={[0, 0.5, 0]} s={[0.7, 1.0, 0.4]} c={a.tenue.bas} t={t} />
      <Bloc p={[0, 1.45 + dy, 0]} s={[0.92, 1.0, 0.46]} c={a.tenue.haut} t={t} />
      <Bloc p={[0, 2.35 + dy, 0]} s={[0.8, 0.8, 0.8]} c={a.tenue.peau} t={t} />
      <Bloc p={[0, 2.8 + dy, -0.02]} s={[0.88, 0.22, 0.88]} c={a.tenue.cheveux} t={t} />
      {haut && <Bloc p={[0, 2.6 + dy, 0.1]} s={[1.9, 0.3, 0.4]} c={a.tenue.haut} t={t} />}
    </group>
  );
};

export const Foule: React.FC<{ liste: Vis[]; frame: number; T: number; teinte: (p: V3, a: ActeurAff) => Teinte; nbDetail?: number; ombres?: boolean }> = ({ liste, frame, T, teinte, nbDetail = 20, ombres = true }) => (
  <>
    {liste.map(({ id, a, d }, i) => (
      <group key={id}>
        {i < nbDetail ? <Perso a={a} frame={frame} t={teinte(a.p, a)} T={T} /> : <Silh a={a} t={teinte(a.p, a)} />}
        {ombres && d < 80 && a.rx === 0 && !a.fantome && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.09} r={0.85 * a.echelle} o={0.34} etire={1.5} angle={-0.5} />}
      </group>
    ))}
  </>
);

void [poseOeil, SIEGE, PI, sm];
