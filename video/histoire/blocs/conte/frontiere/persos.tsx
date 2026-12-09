/**
 * « Règle n°6 » — personnages dessinés. `acteurAff` donne l'acteur tel qu'il est dessiné (pose, émotion, objets) : les caméras doivent viser celui-là.
 * Le narrateur (jumelles, signe, tremblement de froid, cri), grand-mère (tricot, signe, assise dans la neige les mains sur la ligne, givre), les voisins rouges et bleus (dispute, fuite),
 * la foule de la rue (braises, traversée), le souvenir (grand-mère jeune à genoux, habitants qui fuient). Jamais figés : respiration, regards, gestes, tremblements, pulsation.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte, type Tenue } from "../../avatar";
import type { Emotion } from "../../textures";
import { poseHausse } from "../../ville/anim";
import { Ombre, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { LOIN, coupe, enSouvenir, pulsation } from "./histoire";
import { Braise, Jumelles, Tricot } from "./objets";
import { assis, poseAccuse, poseAgenouille, poseAssiseNeige, poseBraises, poseBraisesHautes, poseBrasCroises, poseFrisson, poseFuit, poseHurle, poseJoie, poseJumelle, poseRegarde, poseRepos, poseSaluer, poseSigne, poseStupeur, poseTricote, poseVenez } from "./poses";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const PI = Math.PI;
const angDiff = (a: number, b: number) => {
  let d = b - a;
  while (d > PI) d -= 2 * PI;
  while (d < -PI) d += 2 * PI;
  return d;
};
const lacetVers = (a: number, b: number, k: number) => a + angDiff(a, b) * k;

export type ActeurAff = Acteur & {
  id: string;
  /** givre sur les cheveux et les épaules (0 → 1) */
  givre?: number;
  jumelles?: boolean;
  tricot?: boolean;
  /** buée du souffle (froid) */
  souffle?: boolean;
};
type Retouche = { pose?: Pose; emotion?: Emotion; ry?: number; givre?: number; jumelles?: boolean; tricot?: boolean; souffle?: boolean; sansClin?: boolean; p?: V3 };

/** Vitesse de déplacement (u/s) autour de T. */
function vitesse(data: DonneesConte, id: string, T: number): number {
  const a = data.acteur(id, T - 0.06);
  const b = data.acteur(id, T + 0.06);
  if (!a || !b) return 0;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 8 ? 0 : d / 0.12;
}

// ------------------------------------------------------------------ Le narrateur
function roleMoi(a: Acteur, T: number, ev: Record<string, number>, v: number): Retouche {
  const g = a.graine;
  const r: Retouche = {};
  const mv = v > 0.4;
  // scène 3 : balcon, jumelles, il répond au signe de grand-mère
  if (T < ev.s3) {
    const jum = k01(T, ev.je3 - 0.2, ev.je3 + 0.4) * (1 - k01(T, ev.signe + 0.15, ev.signe + 0.55));
    const sal = k01(T, ev.signe + 0.3, ev.signe + 0.7);
    let p = melPose(poseRepos(T, g), { ...poseRegarde(T, g), tete: [0, 0.0] }, k01(T, ev.moi, ev.moi + 0.5));
    p = melPose(p, poseJumelle(T, g, 1), jum);
    p = melPose(p, poseSaluer(T, g, 1), sal);
    r.pose = p;
    r.jumelles = jum > 0.3;
    r.emotion = T < ev.mamie ? "neutre" : T < ev.signe ? "curieux" : "sourire";
    return r;
  }
  // scène 4 : balcon, il regarde la ligne reculer, puis les voisins qui s'accusent
  if (T < ev.s4) {
    const bal = poseRegarde(T, g);
    r.pose = { ...bal, tete: [lerp(0, -0.5, k01(T, ev.voisins, ev.accusent)) + Math.sin(T * 1.8) * 0.1, lerp(0.02, 0.12, k01(T, ev.recule, ev.recule + 0.5))] };
    r.emotion = T < ev.recule ? "inquiet" : T < ev.accusent ? "effraye" : "triste";
    return r;
  }
  // scène 5 : face à la ligne, il regarde battre son cœur ; puis il se tourne vers les voisins
  if (T < ev.s5) {
    const reg = poseRegarde(T, g);
    r.pose = { ...reg, tete: [lerp(0, 0.7, k01(T, ev.personne - 0.1, ev.personne + 0.5)) * (1 - k01(T, ev.personne + 2.2, ev.personne + 2.9)), 0.1] };
    r.emotion = T < ev.pulse ? "curieux" : T < ev.faible ? "inquiet" : "effraye";
    return r;
  }
  // scène 6 : dix-sept heures cinquante-neuf, le feu, il court, il traverse
  if (T < ev.s6) {
    if (mv) {
      r.pose = a.pose;
      r.emotion = "effraye";
      return r;
    }
    const a0 = k01(T, ev.cote6 - 0.1, ev.cote6 + 0.4);
    r.pose = { ...poseStupeur(T, g), tete: [lerp(-0.8, 0.55, a0) * (1 - k01(T, ev.cours - 0.3, ev.cours)), -0.05] };
    r.emotion = T < ev.cote6 ? "effraye" : T < ev.cours ? "triste" : "effraye";
    return r;
  }
  const souv = enSouvenir(T, ev);
  void souv;
  // scène 7 : le froid le mord ; il la cherche ; il la trouve
  if (T < ev.s7) {
    const gel = k01(T, ev.froid - 0.1, ev.froid + 0.4);
    const fr = poseFrisson(T, g, 1);
    r.pose = mv ? melPose(a.pose, fr, T < ev.mord + 0.6 ? 1 : 0.55) : melPose(poseRegarde(T, g), fr, gel);
    if (T >= ev.trouve && T < ev.mains + 0.9) r.pose = { ...r.pose, tete: [lerp(0.0, 0.0, 1), 0.08] };
    r.emotion = T < ev.trouve ? "effraye" : T < ev.mains ? "surpris" : T < ev.sourit ? "larmes" : "surpris";
    r.givre = k01(T, ev.mord, ev.desobei);
    r.souffle = true;
    return r;
  }
  // scène 8 : il écoute ; scène 9 : il hurle vers le côté rouge ; ensuite l'aurore
  if (T < ev.s8) {
    const fr = poseFrisson(T, g, 0.7 * (1 - k01(T, ev.invente, ev.coute)));
    r.pose = { ...fr, tete: [lerp(1.0, 0.0, k01(T, ev.s7, ev.s7 + 0.6)), lerp(0.2, 0.12, k01(T, ev.s7, ev.s7 + 0.6))] };
    r.pose = { ...r.pose, tete: [lerp(0, 0, 1), 0.16] };
    r.emotion = T < ev.retient ? "surpris" : T < ev.invente ? "larmes" : "larmes";
    r.givre = 1;
    r.souffle = true;
    return r;
  }
  if (T < ev.s9) {
    const tourne = k01(T, ev.coute + 0.1, ev.hurle + 0.2);
    r.ry = lacetVers(PI, -PI / 2, tourne);
    const cri = k01(T, ev.hurle - 0.1, ev.hurle + 0.4) * (1 - k01(T, ev.venez - 0.05, ev.venez + 0.1));
    const venez = k01(T, ev.venez - 0.05, ev.venez + 0.15);
    const joie = k01(T, ev.chaleur9 - 0.2, ev.chaleur9 + 0.5);
    let p = melPose(poseFrisson(T, g, 0.5), poseRegarde(T, g), tourne);
    p = melPose(p, poseHurle(T, g, 1), cri);
    p = melPose(p, poseVenez(T, g, 1), venez);
    p = melPose(p, poseJoie(T, g, 0.8), joie);
    r.pose = p;
    r.emotion = T < ev.hurle ? "larmes" : T < ev.venez ? "colere" : T < ev.chaleur9 ? "resolu" : "sourire";
    r.givre = 1 - k01(T, ev.chaleur9, ev.lumiere9);
    return r;
  }
  // scène 10 : calme, ému, dans l'aurore
  r.ry = -PI / 2 + 0.5 * k01(T, ev.s9, ev.s9 + 1.0);
  r.pose = { ...poseRegarde(T, g), tete: [0.5 * k01(T, ev.s9, ev.s9 + 1.0) * (0.8 + 0.2 * Math.sin(T * 0.7)), 0.06] };
  r.emotion = T < ev.toi ? "sourire" : "apaise";
  r.givre = 0;
  return r;
}

// ------------------------------------------------------------------ Grand-mère
function roleMamie(a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const g = a.graine;
  const e = a.echelle;
  const r: Retouche = {};
  if (T < coupe(ev.s6)) {
    // sur son porche : elle tricote, lève les yeux, fait signe
    const signe = k01(T, ev.elle3 + 0.05, ev.elle3 + 0.45) * (1 - k01(T, ev.s3 + 0.6, ev.s3 + 1.0));
    const lev = k01(T, ev.jumelle - 0.3, ev.jumelle);
    r.pose = melPose(poseTricote(T, e, g), poseSigne(T, e, g, 1), signe);
    r.pose = { ...r.pose, tete: [r.pose.tete?.[0] ?? 0, (r.pose.tete?.[1] ?? 0) * (1 - 0.4 * lev * (1 - signe))] };
    r.tricot = true;
    r.emotion = signe > 0.5 ? "sourire" : "apaise";
    return r;
  }
  // assise dans la neige, les mains sur la ligne ; le givre la gagne ; elle sourit
  const pul = Math.min(1, pulsation(T, ev));
  const tr = k01(T, ev.s6, ev.s6 + 1) * (1 - k01(T, ev.chaleur9, ev.chaleur9 + 1.2));
  let p = poseAssiseNeige(T, g, tr + 0.4 * pul);
  const regard = k01(T, ev.sourit - 0.2, ev.sourit + 0.5) * (1 - k01(T, ev.desobei + 1.5, ev.desobei + 2.4)) + 0.9 * k01(T, ev.coute - 0.4, ev.coute + 0.4) * (1 - k01(T, ev.hurle - 0.1, ev.hurle + 0.4));
  const lev = k01(T, ev.chaleur9, ev.embrase);
  p = { ...p, tete: [lerp(0, 1.0, Math.min(1, regard)) + Math.sin(T * 0.6) * 0.03, lerp(-0.06, -0.2, Math.min(1, regard)) - 0.18 * lev] };
  r.pose = p;
  r.givre = Math.max(0.35 * k01(T, ev.mains - 0.5, ev.mains + 0.5), k01(T, ev.cheveux - 0.3, ev.givre + 0.8)) * (1 - k01(T, ev.chaleur9, ev.lumiere9));
  r.emotion = T < ev.sourit ? "apaise" : T < ev.coute ? "sourire" : T < ev.chaleur9 ? "apaise" : "sourire";
  if (T >= ev.invente && T < ev.regle8 + 1.0) r.emotion = "resolu";
  r.souffle = T < ev.chaleur9;
  return r;
}

// ------------------------------------------------------------------ Voisins et foule
/** Dispute : accuse, bras croisés, haussements, selon la graine ; `k` = intensité. */
function dispute(T: number, g: number, k: number): Pose {
  const u = 0.5 + 0.5 * Math.sin(T * 1.15 + g * 1.7);
  const w = 0.5 + 0.5 * Math.sin(T * 0.7 + g * 0.9);
  const a = melPose(poseBrasCroises(T, g, 1), poseAccuse(T, g, 1), lisse(u) * k);
  return melPose(a, poseHausse(T), 0.45 * lisse(w) * k * (1 - u));
}
function roleRouge(id: string, a: Acteur, T: number, ev: Record<string, number>, v: number): Retouche {
  const g = a.graine;
  const r: Retouche = {};
  const mv = v > 0.4;
  if (T < ev.feu - 0.2) {
    const acc = k01(T, ev.accusent - 0.2, ev.accusent + 0.3) * (1 - 0.2 * k01(T, ev.autres, ev.autres + 0.3));
    const croise = k01(T, ev.chacun - 0.2, ev.chacun + 0.3) * (1 - acc);
    const cri = k01(T, ev.volent - 0.3, ev.volent + 0.4);
    const base = melPose(poseRepos(T, g), poseBrasCroises(T, g, 1), croise);
    r.pose = acc > 0.02 ? melPose(base, dispute(T, g, 1), acc) : base;
    r.emotion = T < ev.accusent ? (T > ev.cote1 ? "inquiet" : "neutre") : "colere";
    if (acc > 0.4 && T < ev.autres) r.emotion = cri > 0.3 ? "colere" : "inquiet";
    return r;
  }
  if (T < ev.s8) {
    if (mv) {
      r.pose = poseFuit(T * 9 + g);
      r.emotion = "effraye";
    } else {
      r.pose = poseStupeur(T, g);
      r.emotion = "effraye";
    }
    return r;
  }
  return roleFoule(a, T, ev, v);
}
function roleBleu(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const g = a.graine;
  const r: Retouche = {};
  if (T < ev.s9) {
    const croise = k01(T, ev.cote2 - 0.2, ev.cote2 + 0.3);
    const acc = k01(T, ev.autres - 0.1, ev.autres + 0.3);
    const base = melPose(poseRepos(T, g), poseBrasCroises(T, g, 1), Math.max(croise, 0.0));
    r.pose = acc > 0.02 ? melPose(base, dispute(T, g, 0.9), acc) : base;
    // scène 5-8 : ils se tiennent à l'écart, tournés vers les rouges
    if (T >= ev.s4) r.pose = melPose(base, dispute(T, g, 0.7), 0.7);
    if (T >= ev.s5) r.pose = poseBrasCroises(T, g, 1);
    r.emotion = T < ev.autres ? "neutre" : "colere";
    if (T >= ev.s5) r.emotion = "inquiet";
    return r;
  }
  // scène 9-10 : ils accueillent, bras levés quand la chaleur rejoint le froid
  const joie = k01(T, ev.chaleur9 - 0.2, ev.chaleur9 + 0.6);
  r.pose = melPose(melPose(poseBrasCroises(T, g, 0.6), poseVenez(T, g, 0.8), k01(T, ev.traverse9 - 0.3, ev.traverse9 + 0.3) * (1 - joie)), poseJoie(T, g, 0.8), joie);
  r.emotion = T < ev.chaleur9 ? "surpris" : "sourire";
  return r;
}
/** Foule de la rue : braises, marche rapide, puis bras levés. */
function roleFoule(a: Acteur, T: number, ev: Record<string, number>, v: number): Retouche {
  const g = a.graine;
  const r: Retouche = {};
  const mv = v > 0.4;
  const joie = k01(T, ev.chaleur9 - 0.1 + (g % 7) * 0.05, ev.chaleur9 + 0.5 + (g % 7) * 0.05);
  const fin = 1 - k01(T, ev.fond, ev.lumiere9 + 0.6);
  if (mv) {
    r.pose = v > 3.9 ? melPose(a.pose, poseBraises(T, g, 0.6), 0.25) : a.pose;
    r.emotion = "resolu";
    return r;
  }
  const idle = melPose(poseBraises(T, g, 1), poseBraisesHautes(T, g, 1), joie);
  r.pose = melPose(poseBraises(T, g, 1), idle, 1);
  r.emotion = T < ev.chaleur9 ? "resolu" : "sourire";
  void fin;
  return r;
}

// ------------------------------------------------------------------ Souvenir
function roleSouvenir(id: string, a: Acteur, T: number, ev: Record<string, number>, v: number): Retouche {
  const g = a.graine;
  if (id === "f_mamie") {
    const k = k01(T, ev.devore, ev.gele - 0.1);
    return { pose: poseAgenouille(T, g, Math.max(0.0, k)), emotion: T < ev.gele ? "effraye" : "resolu", sansClin: true };
  }
  if (v > 0.4) return { pose: poseFuit(T * 10 + g), emotion: "effraye" };
  return { pose: poseStupeur(T, g), emotion: T > ev.arreter ? "surpris" : "effraye" };
}

// ------------------------------------------------------------------ Acteur tel qu'il est dessiné
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const ev = data.ev;
  const v = vitesse(data, id, T);
  let p: Retouche = {};
  if (id === "moi") p = roleMoi(a, T, ev, v);
  else if (id === "mamie") p = roleMamie(a, T, ev);
  else if (/^r\d+$/.test(id)) p = roleRouge(id, a, T, ev, v);
  else if (/^b\d+$/.test(id)) p = roleBleu(id, a, T, ev);
  else if (/^c\d+$/.test(id)) p = roleFoule(a, T, ev, v);
  else if (id.startsWith("f_")) p = roleSouvenir(id, a, T, ev, v);
  return {
    ...a,
    id,
    p: p.p ?? a.p,
    ry: p.ry ?? a.ry,
    pose: p.pose ?? a.pose,
    emotion: p.emotion ?? a.emotion,
    sansClin: p.sansClin ?? a.sansClin,
    givre: p.givre,
    jumelles: p.jumelles,
    tricot: p.tricot,
    souffle: p.souffle,
  };
}

// ------------------------------------------------------------------ Accessoires et rendu
const Accessoires: React.FC<{ a: ActeurAff; t: Teinte; zone: "corps" | "tete" }> = ({ a, t, zone }) => {
  const g = a.givre ?? 0;
  if (g < 0.03) return null;
  if (zone === "tete") {
    return (
      <>
        <Bloc p={[0, 0.9 + 0.04 * g, -0.02]} s={[0.92, 0.1 + 0.16 * g, 0.92]} c="#EAF6FF" t={t} />
        <Bloc p={[0, 0.52, -0.43]} s={[0.9, 0.55 * g + 0.05, 0.1]} c="#DFF1FF" t={t} />
        <Bloc p={[0.44, 0.62, -0.1]} s={[0.07, 0.4 * g, 0.5]} c="#DFF1FF" t={t} />
        <Bloc p={[-0.44, 0.62, -0.1]} s={[0.07, 0.4 * g, 0.5]} c="#DFF1FF" t={t} />
        {g > 0.5 && <Bloc p={[0.26, 0.2, 0.4]} s={[0.06, 0.2 * g, 0.05]} c="#CFEFFF" t={t} />}
      </>
    );
  }
  return (
    <>
      <Bloc p={[0.5, 1.02, 0]} s={[0.55, 0.1 + 0.08 * g, 0.55]} c="#EAF6FF" t={t} />
      <Bloc p={[-0.5, 1.02, 0]} s={[0.55, 0.1 + 0.08 * g, 0.55]} c="#EAF6FF" t={t} />
      <Bloc p={[0, 0.5, -0.24]} s={[0.9, 0.7 * g, 0.06]} c="#DFF1FF" t={t} />
    </>
  );
};

export const Perso: React.FC<{ a: ActeurAff; frame: number; t: Teinte; T: number }> = ({ a, frame, t, T }) => {
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const mainD = a.jumelles ? <Jumelles /> : a.objet === "braise" ? <Braise T={T} g={a.graine} /> : undefined;
  const mainG = a.objet === "braise" && !a.jumelles ? <Braise T={T} g={a.graine + 3} /> : undefined;
  const seatY = HANCHE + (a.pose.y ?? 0);
  const tenue: Tenue = a.givre && a.givre > 0.03 && a.tenue.genre === "dame" ? { ...a.tenue, cheveux: "#F2F8FF" } : a.tenue;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={a.fantome ? 0.5 : 1} rx={a.rx} mainD={mainD} mainG={mainG}>
      <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires a={a} t={t} zone="corps" />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires a={a} t={t} zone="tete" />
        </group>
      </group>
      {a.tricot && <Tricot T={T} y={seatY + 0.1} />}
    </Avatar>
  );
};

export type Vis = { id: string; a: ActeurAff; d: number };
export const LOIN_Z = LOIN[2];
/** Les acteurs visibles : pendant le souvenir, seuls ceux du souvenir ; sinon, seulement ceux du présent. */
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number): Vis[] {
  const out: Vis[] = [];
  const sv = enSouvenir(T, data.ev);
  for (const h of data.habitants) {
    const souv = h.id.startsWith("f_");
    if (souv !== sv) continue;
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
      {a.objet === "braise" && <Bloc p={[0, 1.6 + dy, 0.6]} s={[0.4, 0.3, 0.3]} c="#FF7A1C" brut />}
    </group>
  );
};

export const Foule: React.FC<{ liste: Vis[]; frame: number; T: number; teinte: (p: V3, a: ActeurAff) => Teinte; nbDetail?: number; ombres?: boolean }> = ({ liste, frame, T, teinte, nbDetail = 22, ombres = true }) => (
  <>
    {liste.map(({ id, a, d }, i) => (
      <group key={id}>
        {i < nbDetail ? <Perso a={a} frame={frame} t={teinte(a.p, a)} T={T} /> : <Silh a={a} t={teinte(a.p, a)} />}
        {ombres && d < 80 && a.rx === 0 && !a.fantome && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.09} r={0.85 * a.echelle} o={0.32} etire={1.4} angle={-0.5} />}
      </group>
    ))}
  </>
);
void [assis];
export type { Tenue };
