/**
 * Lieu « trophees » — poses et retouches des personnages instant par instant (pupitres de la draft, Hall of Fame, silhouette, enfants des terrains) et ballon.
 * Convention des bras : x < 0 = vers l'avant, ≈ -π = bras levés (voir ville/anim.ts).
 */
import React from "react";
import type { V3 } from "../../../../geo";
import type { Membre, Pose } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import { poseJoie } from "../../../../ville/anim";
import { R_BALLE } from "../../../../ville/lieux";
import type { DonneesConte } from "../../../lib";
import { PI, k01, type Retouche } from "./outils";
import { cfgTir, kidDe } from "./histoire";
import { joueurDribble, joueurTir, type EtatJoueur } from "./tir";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
type Ev = Record<string, number>;

const poseAttente = (T: number, g: number): Pose => ({ y: 0, torse: 0, tete: [Math.sin(T * 0.8 + g) * 0.1, 0], jambeG: mb(-0.02, 0.12), jambeD: mb(0.02, 0.12), brasG: mb(0.12, 0.08, -0.1), brasD: mb(0.12, 0.08, -0.1) });
/** Mains posées sur le pupitre (avant-bras en avant). */
const poseMainsPupitre = (T: number, g: number): Pose => ({ y: 0, torse: 0.06, tete: [Math.sin(T * 0.7 + g) * 0.1, 0.05], jambeG: mb(-0.03, 0.12), jambeD: mb(0.03, 0.12), brasG: mb(-0.95, 0.2, -1.05), brasD: mb(-0.95, -0.2, -1.05) });
/** Salut : bras droit levé qui agite, bras gauche contre le corps. */
const poseSalut = (T: number): Pose => ({ y: 0, torse: -0.04, tete: [0.1, -0.12], jambeG: mb(-0.03, 0.12), jambeD: mb(0.03, 0.12), brasG: mb(0.1, 0.1, -0.15), brasD: mb(-2.75 + Math.sin(T * 5.2) * 0.18, -0.35, -0.12) });

/** Instant où le pupitre `n` (1, 2 ou 3) s'allume. */
export const allumagePupitre = (ev: Ev, n: number) => (n === 1 ? ev.trophees_l1 : n === 2 ? ev.trophees_l2 : ev.trophees_l3);

/** État d'un enfant (tir / dribble) à l'instant T, ou null s'il fait la fête. */
export function etatKid(data: DonneesConte, id: string, T: number): EtatJoueur | null {
  const k = kidDe(id);
  if (!k) return null;
  const ev = data.ev as Ev;
  if (k.kind === "tir") return joueurTir(T, cfgTir(ev, k));
  if (k.kind === "dribble") return joueurDribble(T, k.spot, cfgTir(ev, { ...k, i: 0 }).ry, k.e, 400 + k.i * 0.17, k.graine);
  return null;
}

export function retoucheTrophees(data: DonneesConte, id: string, a: Acteur, T: number): Retouche {
  const ev = data.ev as Ev;
  const g = a.graine * 10;
  const r: Retouche = {};
  if (id === "trophees.dr1" || id === "trophees.dr2" || id === "trophees.mjd") {
    const n = id === "trophees.dr1" ? 1 : id === "trophees.dr2" ? 2 : 3;
    const tl = allumagePupitre(ev, n);
    const dt = T - tl;
    if (dt < 0) {
      r.pose = poseMainsPupitre(T, g);
      r.emotion = "neutre";
    } else if (dt < 2.2) {
      r.pose = n === 3 ? poseJoie(T, 0.55 + 0.3 * k01(T, tl, tl + 0.5)) : poseSalut(T);
      r.emotion = "sourire";
    } else {
      r.pose = poseMainsPupitre(T, g);
      r.emotion = n === 3 ? "sourire" : "neutre";
    }
    return r;
  }
  if (id === "trophees.mjh") {
    if (T >= ev.trophees_hof + 2.2) {
      r.pose = poseSalut(T);
      r.emotion = "sourire";
    }
    return r;
  }
  if (id === "trophees.sil") {
    if (T < ev.trophees_sil - 0.1) r.cache = true;
    else r.pose = { ...poseAttente(T, g), tete: [Math.sin(T * 0.35) * 0.18, 0.04] };
    return r;
  }
  const k = kidDe(id);
  if (k) {
    if (k.kind === "fete") {
      r.pose = poseJoie(T + g, 0.45 + 0.2 * Math.sin(g));
      r.emotion = "sourire";
    } else {
      const s = etatKid(data, id, T);
      if (s) {
        r.pose = s.pose;
        r.emotion = s.emotion;
        r.dy = s.p[1] - k.spot[1];
      }
    }
  }
  return r;
}

/** Ballon de basket (icosaèdre orange et trois cerclages sombres). */
export const Ballon: React.FC<{ p: V3; T: number; r?: number }> = ({ p, T, r = R_BALLE }) => (
  <group position={p} rotation={[T * 5.1, T * 3.3, 0]}>
    <mesh>
      <icosahedronGeometry args={[r, 1]} />
      <meshBasicMaterial color="#F08A28" />
    </mesh>
    {[[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]].map((q, i) => (
      <mesh key={i} rotation={q as [number, number, number]}>
        <torusGeometry args={[r * 1.012, 0.016, 4, 20]} />
        <meshBasicMaterial color="#14110E" />
      </mesh>
    ))}
  </group>
);
