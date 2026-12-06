/**
 * Lieu « place » — personnages : le narrateur (tenue du cast), le commerçant (tablier, casquette), la silhouette mystérieuse (noire, regard blanc), la silhouette
 * maternelle translucide (tenue de la mère du cast) qui apparaît derrière le rideau à l'aube. Poses retouchées instant par instant (écriture dans le carnet,
 * écoute, frisson, geste du commerçant) par-dessus la marche de ville/foule.ts.
 */
import React from "react";
import { Avatar, poseDebout, type Pose, type Tenue, type Teinte, type Membre } from "../../../../avatar";
import type { Habitant } from "../../../../ville/foule";
import type { Emotion } from "../../../../textures";
import type { DonneesConte } from "../../../lib";
import { visiblesDe } from "../../contrat";
import { T_NAR, T_MERE } from "../../cast";
import { Carnet } from "../../objets-communs";
import { PI, type V3, type Amb, NAR_CONV, MAR_CONV, NAR_NUIT, SIL_PROCHE, SIL_LOIN, RY_NUIT_DOS, NAR_AUBE, NAR_AUBE_DEBUT, MERE_P, MAISON, polaire, ryNarrateur } from "./repere";

export const T_MARCHAND: Tenue = { genre: "figurant", peau: "#E3B58C", haut: "#8A4B2F", bas: "#3D3B47", chaussures: "#2A2018", cheveux: "#2E2218", tablier: "#D8C9A8", casquette: "#46553F" };
export const T_SILHOUETTE: Tenue = { genre: "figurant", peau: "#07070B", haut: "#0B0B11", bas: "#09090E", chaussures: "#040406", cheveux: "#040406", manteau: "#0A0A10", capuche: "#08080D" };

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

// ------------------------------------------------------------------ Habitants (étapes datées sur les mots)
export function habitants(mot: (s: number, k: number) => number): Habitant[] {
  const tS2 = mot(2, 0);
  const tPart = mot(2, 137);
  const tAube = mot(11, 131);
  const nuit0 = mot(2, 79) - 0.3;
  const versMaison = (p: V3) => Math.atan2(MAISON.L(MAISON.fenX, 0, 0)[0] - p[0], MAISON.L(MAISON.fenX, 0, 0)[2] - p[2]);
  const fuite: V3 = [NAR_NUIT[0] * 0.5, 0, NAR_NUIT[2] * 0.5];
  const nar: Habitant = {
    id: "place.nar",
    tenue: T_NAR,
    graine: 3,
    etapes: [
      { t: 0, p: [0, 0, 38], mode: "marche", ry: PI },
      { t: 7.4, p: [0, 0, 12], mode: "debout", ry: PI },
      { t: 12.4, p: [0, 0, 12], mode: "debout", ry: PI },
      { t: 18.0, p: [0, 0, -5], mode: "debout", ry: PI },
      { t: 70, p: [0, 0, -5], mode: "debout", ry: PI },
      // scène 3 : il traverse la place jusqu'à la boutique, écoute le commerçant, puis la nuit, devant la ruelle
      { t: tS2 - 0.5, p: [24, 0, 12], mode: "marche", ry: PI / 2 },
      { t: tS2 + 6.0, p: NAR_CONV, mode: "debout", ry: PI / 2 },
      { t: nuit0 - 0.02, p: NAR_CONV, mode: "debout", ry: PI / 2 },
      { t: nuit0, p: NAR_NUIT, mode: "debout", ry: RY_NUIT_DOS },
      { t: tPart, p: NAR_NUIT, mode: "debout", ry: RY_NUIT_DOS + PI },
      { t: tPart + 3.2, p: fuite, mode: "debout" },
      { t: tPart + 3.5, p: fuite, mode: "debout" },
      // aube : il arrive devant « notre maison »
      { t: tAube - 0.6, p: NAR_AUBE_DEBUT, mode: "marche", ry: versMaison(NAR_AUBE_DEBUT) },
      { t: tAube + 2.6, p: NAR_AUBE, mode: "debout", ry: versMaison(NAR_AUBE) },
    ],
  };
  const marchand: Habitant = {
    id: "place.marchand",
    tenue: T_MARCHAND,
    graine: 7,
    etapes: [{ t: tS2 - 1, p: MAR_CONV, mode: "veille", ry: -PI / 2 }],
  };
  const sil: Habitant = {
    id: "place.sil",
    tenue: T_SILHOUETTE,
    graine: 11,
    etapes: [{ t: 100, p: SIL_PROCHE, mode: "debout", ry: Math.atan2(-SIL_PROCHE[0], -SIL_PROCHE[2]) }],
  };
  const mere: Habitant = {
    id: "place.mere",
    tenue: T_MERE,
    graine: 5,
    etapes: [{ t: 400, p: MERE_P, mode: "debout", ry: MAISON.ry }],
  };
  return [nar, marchand, sil, mere];
}

// ------------------------------------------------------------------ Poses retouchées
const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
const entre = (T: number, a: number, b: number) => sm((T - a) / (b - a));

/** Écrit dans le carnet tenu dans la main gauche : la droite trace de petits mouvements. */
function poseEcrit(T: number): Pose {
  const w = Math.sin(T * 9.5) * 0.05 + Math.sin(T * 5.3) * 0.03;
  return { y: 0, torse: 0.1, tete: [0, 0.4 + Math.sin(T * 0.8) * 0.03], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-0.5, -0.14, -1.05), brasD: mb(-0.78 + w, 0.2, -1.25 + w * 0.8) };
}
/** Bras croisés, épaules rentrées : il a froid, il a peur. */
function poseFrisson(T: number): Pose {
  const t = Math.sin(T * 22) * 0.012;
  return { y: -0.03, torse: 0.1, tete: [0, 0.08], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-1.1 + t, -0.38, -1.4), brasD: mb(-1.1 - t, 0.38, -1.4) };
}
/** Écoute en prenant des notes : carnet bas dans la main gauche, tête qui acquiesce. */
function poseNotes(T: number): Pose {
  const w = Math.sin(T * 7) * 0.04 * Math.max(0, Math.sin(T * 0.7));
  return { y: 0, torse: 0.05, tete: [0.1, 0.12 + Math.sin(T * 1.1) * 0.06], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-0.9, -0.1, -1.1), brasD: mb(-0.95 + w, 0.15, -1.3) };
}
/** Le commerçant raconte : un bras qui explique, l'autre au tablier, tête qui hoche. */
function poseConte(T: number): Pose {
  const k = Math.sin(T * 2.4) * 0.5 + 0.5;
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.9) * 0.16, 0.06 + Math.sin(T * 1.7) * 0.05], jambeG: mb(-0.05, 0.08), jambeD: mb(0.06, 0.08), brasG: mb(-0.2, 0.1, -0.25), brasD: mb(-0.7 - k * 0.5, -0.3, -0.7 - k * 0.5) };
}
/** Debout, sereine, une main près du rideau. */
function poseMere(T: number): Pose {
  return { y: 0, torse: 0, tete: [Math.sin(T * 0.6) * 0.12, -0.04], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-0.05, 0.06), brasD: mb(-1.25 + Math.sin(T * 1.2) * 0.04, -0.15, -0.55) };
}
/** Silhouette : immobile, très légère oscillation, tête penchée. */
function poseOmbre(T: number): Pose {
  return { y: 0, torse: 0.02, tete: [Math.sin(T * 0.4) * 0.08, 0.2], jambeG: mb(0), jambeD: mb(0), brasG: mb(0.03, 0.04), brasD: mb(-0.03, 0.04) };
}
/** Regarde vers le haut (lever de soleil, fenêtre), les bras le long du corps, un souffle. */
function poseRegard(T: number): Pose {
  return { ...poseDebout(T, 2), tete: [0.05 * Math.sin(T * 0.4), -0.12], torse: -0.02 };
}

export type Retouche = { pose?: Pose; emotion?: Emotion; ry?: number; carnet?: boolean; opacite?: number; masque?: boolean };

function roleNar(T: number, ev: Record<string, number>): Retouche {
  const r: Retouche = { ry: ryNarrateur(T, ev) };
  if (T < 40) {
    if (T < 18) {
      r.emotion = T < 12 ? "curieux" : "inquiet";
      if (T < 7.4) r.emotion = "neutre";
      return r;
    }
    if (T >= ev["place.lampesRevivent"] - 0.1 && T < 31.5) {
      r.carnet = true;
      if (T < ev["place.tourne"] + 1.0) {
        r.pose = poseEcrit(T);
        r.emotion = "resolu";
      } else {
        // il se tourne vers nous, le carnet contre la poitrine, le regard qui se voile
        const k = entre(T, ev["place.tourne"] + 0.4, ev["place.tourne"] + 1.6);
        const e = poseEcrit(T);
        r.pose = { ...e, tete: [0, 0.4 * (1 - k) + 0.02 * k], brasD: { x: -1.0 * (1 - k) - 0.25 * k, z: 0.18, pli: -1.5 * (1 - k) - 0.3 * k } };
        r.emotion = T < 26.5 ? "curieux" : T < 28.5 ? "inquiet" : "triste";
      }
    }
    return r;
  }
  if (T < 130) {
    const tConv = ev["place.neuf"] + 3.8;
    if (T < tConv) {
      r.emotion = T < 83 ? "curieux" : "neutre";
      return r;
    }
    if (T < 103.3) {
      r.carnet = true;
      r.pose = poseNotes(T);
      r.emotion = T < 94 ? "curieux" : T < 97 ? "surpris" : "attente";
      return r;
    }
    if (T < ev["place.retourne"]) {
      r.pose = poseFrisson(T);
      r.emotion = "inquiet";
      return r;
    }
    if (T < ev["place.voixMere"]) {
      r.pose = poseFrisson(T);
      r.emotion = T < ev["place.vide"] ? "effraye" : "inquiet";
      return r;
    }
    if (T < ev["place.part"]) {
      r.pose = poseFrisson(T);
      r.emotion = T < 113.8 ? "attente" : "larmes";
      return r;
    }
    r.emotion = "effraye";
    return r;
  }
  // aube
  r.pose = poseRegard(T);
  r.emotion = T < ev["place.aube"] + 3.0 ? "neutre" : "apaise";
  return r;
}

export type PersosProps = { data: DonneesConte; T: number; frame: number; cam: V3; amb: Amb; teinte: Teinte; ombre?: { dir: V3; long: number; o: number } };

export const PersosPlace: React.FC<PersosProps> = ({ data, T, frame, cam, amb, teinte, ombre }) => {
  const ev = data.ev;
  const liste = visiblesDe("place", data, T, cam, 170);
  return (
    <>
      {liste.map(({ id, a, d }) => {
        const nom = id.slice("place.".length);
        let r: Retouche = {};
        if (nom === "nar") r = roleNar(T, ev);
        else if (nom === "marchand") {
          if (T < ev["place.neuf"] - 6 || T > 104) return null;
          const parle = T >= ev["place.neuf"] + 3.8 && T < 103.3;
          r = { pose: parle ? poseConte(T) : undefined, emotion: T < 90 ? "neutre" : T < 94 ? "triste" : T < 97 ? "effraye" : "triste" };
          if (!parle && T > 84.4) r.ry = -PI / 2;
        } else if (nom === "sil") {
          const appel = T >= ev["place.appel0"] && T < ev["place.appel1"];
          const vis = appel || (T >= ev["place.nomChuchote"] + 0.6 && T < ev["place.vide"] - 0.1) || (T >= ev["place.voixMere"] - 0.2 && T < ev["place.part"] + 3.5);
          if (!vis) return null;
          const loin = appel || T >= ev["place.voixMere"] - 0.2;
          const k = appel ? 1 : loin ? entre(T, ev["place.voixMere"] - 0.2, ev["place.voixMere"] + 1.2) : 0;
          const p: V3 = [SIL_PROCHE[0] + (SIL_LOIN[0] - SIL_PROCHE[0]) * k, 0, SIL_PROCHE[2] + (SIL_LOIN[2] - SIL_PROCHE[2]) * k];
          const aa = { ...a, p };
          return (
            <group key={id}>
              <Avatar p={p} ry={aa.ry} pose={poseOmbre(T)} tenue={aa.tenue} emotion="vide" frame={frame} graine={aa.graine} teinte={[1, 1, 1]} sansClin />
            </group>
          );
        } else if (nom === "mere") {
          const k = entre(T, ev["place.mere0"], ev["place.mere0"] + 0.9) * (1 - entre(T, ev["place.mere1"], ev["place.mere1"] + 0.9));
          if (k < 0.01) return null;
          return (
            <group key={id}>
              <Avatar p={a.p} ry={a.ry} pose={poseMere(T)} tenue={a.tenue} emotion="apaise" frame={frame} graine={a.graine} teinte={[1.25, 1.1, 0.9]} opacite={0.5 * k} sansClin />
            </group>
          );
        }
        return (
          <group key={id}>
            <Avatar
              p={a.p}
              ry={r.ry ?? a.ry}
              pose={r.pose ?? a.pose}
              tenue={a.tenue}
              emotion={r.emotion ?? a.emotion}
              frame={frame}
              graine={a.graine}
              teinte={teinte}
              echelle={a.echelle}
              mainG={r.carnet ? <Carnet /> : undefined}
            />
            {ombre && d < 70 && (
              <mesh position={[a.p[0] + ombre.dir[0] * ombre.long * 0.5, 0.12, a.p[2] + ombre.dir[2] * ombre.long * 0.5]} rotation={[-PI / 2, 0, Math.atan2(-ombre.dir[0], -ombre.dir[2])]} scale={[1, ombre.long / 1.6, 1]} renderOrder={1}>
                <circleGeometry args={[0.8, 14]} />
                <meshBasicMaterial color="#05070F" transparent opacity={ombre.o} depthWrite={false} />
              </mesh>
            )}
            {!ombre && d < 60 && (
              <mesh position={[a.p[0], 0.1, a.p[2]]} rotation={[-PI / 2, 0, 0]} renderOrder={1}>
                <circleGeometry args={[1.1, 16]} />
                <meshBasicMaterial color="#030510" transparent opacity={amb === "heure" ? 0.42 : 0.5} depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
};
void polaire;
