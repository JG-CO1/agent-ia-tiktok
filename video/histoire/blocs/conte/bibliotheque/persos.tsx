/**
 * « Dans cette bibliothèque, chaque livre te vole un mot » — personnages dessinés : le narrateur (pull moutarde, sacoche, le livre dans les mains), la bibliothécaire (chignon, lunettes, gilet vert, lanterne),
 * les lecteurs (mains dans les poches, regards inquiets vers les étagères), maman (souvenir doré : au chevet avec le livre, puis à son bureau, la plume à la main) et l'enfant dans son lit.
 * `acteurAff` donne l'acteur tel qu'il est dessiné : les caméras doivent viser celui-là.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte } from "../../avatar";
import { OBJETS, Ombre, type DonneesConte } from "../lib";
import { entre, lisse, mel, mel3 } from "../../maths";
import type { Acteur } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { COULEURS_LIVRES, LOIN, PI, RY1, coupe, livreMain, mereFond, type Ev } from "./histoire";
import { Livre, Lueur } from "./objets";
import { poseCale, poseCherche, poseEcrit, poseEmerveille, poseLitMere, poseLivre, poseLutrin, poseParle, posePoches, posePrend, poseRecul, poseRegarde, poseSerreLivre, poseTempe, poseTourne } from "./poses";
import { texPageLignes, texPageTexte } from "./toile";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const bosse = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
const angDiff = (a: number, b: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
const lacetVers = (a: number, b: number, k: number) => a + angDiff(a, b) * k;

export type LivreTenu = { ouv: number; couleur: string; ancien: boolean; lueur: number; serre: number };
export type ActeurAff = Acteur & { id: string; livre?: LivreTenu; opacite?: number; halo?: number };
type Retouche = { pose?: Pose; emotion?: Emotion; ry?: number; p?: V3; rx?: number; livre?: LivreTenu; opacite?: number; halo?: number; sansClin?: boolean };

function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.02 && d < 2.6;
}
const tete = (p: Pose, l: number, t: number): Pose => ({ ...p, tete: [l, t] });

// ------------------------------------------------------------------ Le narrateur
function roleMoi(a: Acteur, T: number, ev: Ev, mv: boolean): Retouche {
  const g = a.graine;
  const r: Retouche = {};
  const lm = livreMain(T, ev);
  if (lm.tenu) r.livre = { ouv: lm.ouv, couleur: COULEURS_LIVRES[lm.n], ancien: lm.ancien, lueur: lm.ouv, serre: 0 };
  // il entre, remonte le tapis, lève les yeux vers les panneaux
  if (T < ev.s3 - 0.05) {
    r.pose = mv ? tete(a.pose, Math.sin(T * 0.9) * 0.4, -0.12) : tete(poseRegarde(T, g), 0, -0.3);
    r.emotion = "curieux";
    return r;
  }
  // « Moi, je cherche un seul livre » : décidé, il repart
  if (T < coupe(ev.je3)) {
    r.pose = mv ? tete(a.pose, Math.sin(T * 1.1) * 0.3, -0.02) : tete(poseRegarde(T, g), 0, lerp(-0.3, 0.0, k01(T, ev.s3 - 0.05, ev.s3 + 0.5)));
    r.emotion = T < ev.s3 + 0.5 ? "curieux" : "resolu";
    return r;
  }
  // devant l'étagère : il cherche du doigt, tire un livre, se tourne vers la nef, l'ouvre
  if (T < coupe(ev.deux)) {
    const prend = bosse(T, ev.alors - 0.1, ev.jouvre + 0.1, ev.prend + 0.05, ev.prend + 0.4);
    const tient = k01(T, ev.prend + 0.05, ev.prend + 0.45);
    let pose = melPose(poseCherche(T, g), posePrend(T, g), prend);
    const haut = bosse(T, ev.detache + 0.2, ev.senvole + 0.3, ev.et4 - 0.4, ev.et4) * 0.55 + bosse(T, ev.et4 + 0.1, ev.surnom, ev.celui4 + 0.9, ev.jeSais) * 0.5;
    const lit = melPose(poseLivre(T, g, 1), poseLivre(T, g, -1), haut);
    pose = melPose(pose, lit, tient);
    const tempe = k01(T, ev.jeSais - 0.1, ev.jeSais + 0.5);
    pose = melPose(pose, poseTempe(T, g, 1), tempe);
    r.pose = pose;
    r.ry = lacetVers(PI, RY1, k01(T, ev.prend + 0.15, ev.livre1 - 0.15));
    r.emotion = T < ev.alors ? "inquiet" : T < ev.livre1 ? "resolu" : T < ev.detache ? "curieux" : T < ev.et4 ? "surpris" : T < ev.disparait ? "inquiet" : T < ev.celui4 + 0.6 ? "effraye" : T < ev.entends ? "triste" : "larmes";
    return r;
  }
  // deuxième et troisième livres : de plus en plus perdu
  if (T < coupe(ev.mais)) {
    const second = T < coupe(ev.trois);
    const haut = second ? bosse(T, ev.joublie - 0.1, ev.joublie + 0.3, ev.trois - 0.6, ev.trois - 0.3) * 0.5 : bosse(T, ev.leMot - 0.1, ev.leMot + 0.3, ev.sais + 0.3, ev.sais + 0.8) * 0.55;
    let pose = melPose(poseLivre(T, g, 1), poseLivre(T, g, -1), haut);
    const recul = second ? 0 : k01(T, ev.peur - 0.15, ev.peur + 0.35);
    pose = melPose(pose, poseRecul(T, g, 1), recul);
    if (!second && recul < 0.01) pose = melPose(pose, poseTempe(T, g, 1), k01(T, ev.sais + 0.2, ev.sais + 0.7) * 0.9);
    r.pose = pose;
    if (recul > 0) r.p = [a.p[0] - Math.sin(a.ry) * 0.9 * recul, a.p[1], a.p[2] - Math.cos(a.ry) * 0.9 * recul];
    r.emotion = second ? (T < ev.joublie ? "inquiet" : T < ev.aTable ? "effraye" : "triste") : T < ev.leMot ? "inquiet" : T < ev.il ? "effraye" : T < ev.sais ? "effraye" : T < ev.peur ? "larmes" : "effraye";
    if (r.livre) r.livre.serre = recul;
    return r;
  }
  // il marche vers le fond
  if (T < coupe(ev.je6)) {
    r.pose = mv ? tete(a.pose, 0, -0.08) : tete(poseRegarde(T, g), 0, 0.1);
    r.emotion = "resolu";
    return r;
  }
  // au lutrin : il ouvre le vieux livre, les lignes tremblent, la bibliothécaire arrive, il tourne les pages, il lit
  if (T < coupe(ev.s9)) {
    const tremble = bosse(T, ev.mains - 0.2, ev.mains + 0.2, ev.tourne - 0.1, ev.tourne + 0.3);
    let pose = poseLutrin(T, g, tremble);
    const versElle = bosse(T, ev.biblio + 0.5, ev.biblio + 1.1, ev.taMere + 0.5, ev.s7 - 0.1);
    pose = tete(pose, -0.95 * versElle, mel(pose.tete?.[1] ?? 0.3, 0.0, versElle));
    if (T > ev.tourne - 0.15 && T < coupe(ev.s8)) pose = poseTourne(T, g, (((T - ev.tourne + 0.1) / 0.34) % 1 + 1) % 1);
    r.pose = pose;
    r.emotion =
      T < ev.louvre ? "curieux" : T < ev.cette + 0.5 ? "inquiet" : T < ev.mais6 ? "surpris" : T < ev.biblio + 0.5 ? "inquiet" : T < ev.dit ? "surpris" : T < ev.taMere ? "curieux" : T < ev.s7 + 0.3 ? "surpris"
      : T < ev.tourne ? "larmes" : T < coupe(ev.s8) ? "inquiet" : T < ev.regarde ? "surpris" : "larmes";
    return r;
  }
  // le final : il lève les yeux, sourit, serre le livre contre lui
  const leve = k01(T, ev.s9 + 0.1, ev.comprends + 0.4);
  const serre = k01(T, ev.je9 - 0.2, ev.je9 + 0.7);
  let pose = melPose(poseLivre(T, g, 1), poseEmerveille(T, g, 1), leve);
  pose = melPose(pose, poseSerreLivre(T, g, 1), serre);
  const face = k01(T, ev.etToi - 0.3, ev.etToi + 0.4);
  pose = tete(pose, mel(pose.tete?.[0] ?? 0, 0, face), mel(pose.tete?.[1] ?? 0, 0.0, face));
  r.pose = pose;
  r.emotion = T < ev.comprends ? "surpris" : T < ev.ces + 0.4 ? "surpris" : T < ev.je9 ? "apaise" : "sourire";
  if (r.livre) r.livre.serre = serre;
  return r;
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ------------------------------------------------------------------ La bibliothécaire
function roleBiblio(a: Acteur, T: number, ev: Ev, mv: boolean): Retouche {
  const g = a.graine;
  if (T < ev.biblio - 0.3) return { pose: tete(a.pose, Math.sin(T * 0.5 + g) * 0.35, 0.02), emotion: "neutre" };
  if (mv) return { pose: tete(a.pose, 0.1, 0.05), emotion: "neutre" };
  const parle = bosse(T, ev.dit - 0.1, ev.dit + 0.4, ev.s7 + 0.2, ev.s7 + 0.8);
  const pose = poseParle(T, g, parle);
  return { pose, emotion: T < ev.dit ? "neutre" : T < ev.s9 ? "apaise" : "sourire" };
}

// ------------------------------------------------------------------ Les lecteurs
function roleLecteur(id: string, a: Acteur, T: number, ev: Ev, mv: boolean): Retouche {
  const g = a.graine;
  const po = posePoches(T, g);
  const peur = id === "l2" ? k01(T, ev.poches - 0.1, ev.terrifies) : 0;
  let pose: Pose = mv ? { ...a.pose, brasG: po.brasG, brasD: po.brasD, torse: 0.12, tete: [Math.sin(T * 1.3 + g) * 0.45, 0.02] } : po;
  if (!mv) pose = tete(pose, Math.sin(T * 0.8 + g * 1.3) * 0.5 * (1 - peur) - 0.75 * peur, 0.04 - 0.3 * peur);
  return { pose, emotion: peur > 0.5 || (T > ev.terrifies - 0.2 && T < ev.s3) ? "effraye" : "inquiet" };
}

// ------------------------------------------------------------------ Le souvenir : maman et l'enfant
function roleMere(a: Acteur, T: number, ev: Ev): Retouche {
  const g = a.graine;
  if (T < ev.s5) {
    const vers = k01(T, ev.quand - 0.3, ev.quand + 0.3);
    return { pose: poseLitMere(a.pose, T, g, vers), emotion: "sourire", livre: { ouv: 1, couleur: COULEURS_LIVRES[3], ancien: true, lueur: 0.7, serre: 0 }, halo: 1 };
  }
  const leve = k01(T, ev.pour + 0.1, ev.pour + 0.8);
  return { pose: poseEcrit(a.pose, T, g, leve), emotion: leve > 0.5 ? "sourire" : "apaise", opacite: 1 - mereFond(T, ev), halo: 1 };
}
function roleEnfant(a: Acteur, T: number, ev: Ev): Retouche {
  const dort = T < ev.s5 ? 0 : 1;
  return { pose: poseCale(T, a.graine, dort), emotion: dort ? "dort" : "sourire", rx: -1.05, sansClin: dort > 0 };
}

// ------------------------------------------------------------------ Acteur tel qu'il est dessiné
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const ev = data.ev;
  const mv = enMarche(data, id, T);
  let p: Retouche = {};
  if (id === "moi") p = roleMoi(a, T, ev, mv);
  else if (id === "biblio") p = roleBiblio(a, T, ev, mv);
  else if (id === "mere") p = roleMere(a, T, ev);
  else if (id === "enfant") p = roleEnfant(a, T, ev);
  else if (/^l\d+$/.test(id)) p = roleLecteur(id, a, T, ev, mv);
  return { ...a, id, p: p.p ?? a.p, ry: p.ry ?? a.ry, rx: p.rx ?? a.rx, pose: p.pose ?? a.pose, emotion: p.emotion ?? a.emotion, sansClin: p.sansClin ?? a.sansClin, livre: p.livre, opacite: p.opacite, halo: p.halo };
}

// ------------------------------------------------------------------ Rendu
/** Le livre tenu devant la poitrine (repère du torse) : ouvert et incliné vers le visage, ou fermé et serré contre soi. */
const LivreTenuAff: React.FC<{ l: LivreTenu; t: Teinte; T: number }> = ({ l, t, T }) => {
  const k = Math.max(0, Math.min(1, l.ouv)) * (1 - l.serre);
  const p = mel3([0.05, 0.56, 0.4], [0, 0.82, 0.74], k);
  const w = l.ancien ? 1.3 : 1.15;
  const h = l.ancien ? 0.9 : 0.8;
  return (
    <>
      <Livre p={p} rot={[mel(0.12, 0.87, k), PI, 0]} w={w} h={h} ouv={l.ouv} couleur={l.couleur} t={t} laiton={l.ancien} pageD={l.ancien ? texPageLignes(0) : texPageTexte(3)} pageG={l.ancien ? texPageLignes(1, true) : texPageTexte(4, true)} />
      {l.lueur > 0.02 && <Lueur p={[p[0], p[1] + 0.1, p[2] + 0.05]} s={1.9 + Math.sin(T * 6) * 0.1} c={l.ancien ? "#FFD27A" : "#CFE0FF"} o={0.24 * l.lueur} />}
    </>
  );
};

export const Perso: React.FC<{ a: ActeurAff; frame: number; t: Teinte; T: number }> = ({ a, frame, t, T }) => {
  const seatY = HANCHE + (a.pose.y ?? 0);
  const o = a.opacite ?? 1;
  if (o < 0.02) return null;
  return (
    <>
      <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={o} rx={a.rx} mainD={a.objet && OBJETS[a.objet] ? OBJETS[a.objet](T) : undefined}>
        <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
          {a.livre && o > 0.5 && <LivreTenuAff l={a.livre} t={t} T={T} />}
          {a.id === "mere" && a.objet === "plume" && (
            <group position={[-0.3 + Math.sin(T * 11) * 0.035 * (1 - (a.pose.tete?.[0] ?? 0)), 0.42, 0.78]} rotation={[-0.5, 0, 0.35]}>
              <Bloc p={[0, 0.34, 0]} s={[0.14, 0.52, 0.03]} c="#FFF3D0" t={t} />
              <Bloc p={[0, 0.04, 0]} s={[0.035, 0.16, 0.035]} c="#C9A24A" t={t} />
            </group>
          )}
          {a.id === "biblio" && (
            <group position={[0, 1.0, 0]} rotation={[a.pose.tete?.[1] ?? 0, a.pose.tete?.[0] ?? 0, 0, "YXZ"]}>
              {[-0.2, 0.2].map((x) => (
                <React.Fragment key={x}>
                  <Bloc p={[x, 0.585, 0.44]} s={[0.36, 0.035, 0.03]} c="#C9A24A" t={t} />
                  <Bloc p={[x, 0.255, 0.44]} s={[0.36, 0.035, 0.03]} c="#C9A24A" t={t} />
                  <Bloc p={[x - 0.165, 0.42, 0.44]} s={[0.035, 0.33, 0.03]} c="#C9A24A" t={t} />
                  <Bloc p={[x + 0.165, 0.42, 0.44]} s={[0.035, 0.33, 0.03]} c="#C9A24A" t={t} />
                </React.Fragment>
              ))}
            </group>
          )}
        </group>
      </Avatar>
      {a.halo ? <Lueur p={[a.p[0], a.p[1] + 2.0 * a.echelle, a.p[2] - 0.3]} s={7} c="#FFC96A" o={0.22 * a.halo * o} /> : null}
    </>
  );
};

export type Vis = { id: string; a: ActeurAff; d: number };
/** Les acteurs visibles de la caméra (triés du plus proche au plus lointain). */
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number): Vis[] {
  const out: Vis[] = [];
  for (const h of data.habitants) {
    const a = acteurAff(data, h.id, T);
    if (!a || (Math.abs(a.p[2] - LOIN[2]) < 0.5 && Math.abs(a.p[0]) < 0.5)) continue;
    const d = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (d < portee) out.push({ id: h.id, a, d });
  }
  return out.sort((u, v) => u.d - v.d);
}

export const Foule: React.FC<{ liste: Vis[]; frame: number; T: number; teinte: (p: V3, a: ActeurAff) => Teinte; ombres?: number }> = ({ liste, frame, T, teinte, ombres = 0.34 }) => (
  <>
    {liste.map(({ id, a, d }) => (
      <group key={id}>
        <Perso a={a} frame={frame} t={teinte(a.p, a)} T={T} />
        {ombres > 0 && d < 90 && Math.abs(a.rx) < 0.3 && (a.opacite ?? 1) > 0.5 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.2} r={0.85 * a.echelle} o={ombres} etire={1.2} angle={-0.4} />}
      </group>
    ))}
  </>
);
