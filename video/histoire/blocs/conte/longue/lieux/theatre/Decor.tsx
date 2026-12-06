/**
 * Lieu « theatre » — décor dynamique : l'ampoule unique (halo, faisceau, flaque de lumière, poussière en suspension), la salle assombrie quand l'ampoule baisse,
 * les trois notes qui s'élèvent des lèvres de la chanteuse, et les personnages (narrateur, ancienne chanteuse, spectateur qui se lève, musicien évoqué dans la fosse,
 * mère fantomatique) avec leurs poses retouchées instant par instant (`acteurAff`).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, Bloc, HANCHE, poseAssise, poseDebout, melPose, type Pose, type Teinte } from "../../../../avatar";
import type { Emotion } from "../../../../textures";
import { halo } from "../../../../textures";
import { entre, lisse, mel } from "../../../../maths";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { visiblesDe } from "../../contrat";
import { Carnet } from "../../objets-communs";
import type { Acteur } from "../../../../ville/foule";
import { BULBE, BOUCHE, POS_CHANT, POS_NAR, Y_SCENE, ampoule, PI } from "./histoire";
import { construireTheatre, lumiere, alea, type ZonesTheatre } from "./monde";
import { texNote } from "./toile";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const dans = (T: number, a: number, b: number) => T >= a && T < b;

/** Teinte d'un personnage selon sa distance à l'ampoule (lumière d'ambre près d'elle, lie-de-vin loin) et l'intensité de l'ampoule. */
export function teinteAt(p: V3, A: number): Teinte {
  const l = lumiere(p[0], p[1] + 2, p[2]);
  const k = 0.12 + 0.88 * A;
  return [Math.min(1.5, l[0] * 0.8 * k), Math.min(1.5, l[1] * 0.8 * k), Math.min(1.5, l[2] * 0.8 * k)];
}

// ------------------------------------------------------------------ Poses
/** Mains jointes devant elle, port de tête de chanteuse. */
function poseChante(T: number, g: number, tete: [number, number]): Pose {
  const r = Math.sin(T * 1.4 + g) * 0.012;
  return { y: 0, torse: -0.02, tete, jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(-0.55 + r, 0.1, -1.25), brasD: mb(-0.55 - r, -0.1, -1.25) };
}
/** Pleure : tête basse, une main contre le visage. */
function posePleure(T: number, k: number): Pose {
  const s = Math.sin(T * 9) * 0.02 * k;
  return { y: -0.03 * k, torse: 0.14 * k, tete: [0.1 * k, 0.24 * k + s], jambeG: mb(-0.05, 0.06), jambeD: mb(0.05, 0.06), brasG: mb(0.05, 0.1, -0.1), brasD: mb(mel(0.05, -1.45, k) + s, mel(0.08, -0.1, k), mel(-0.08, -1.95, k)) };
}
/** Debout, bras ballants, regarde au loin (souvenir). */
function posePense(T: number, g: number, tete: [number, number] = [0, 0.1]): Pose {
  return { ...poseDebout(T, g), tete: [tete[0] + Math.sin(T * 0.5 + g) * 0.04, tete[1]] };
}
/** Le violoncelliste : assis, archet qui va et vient jusqu'à ce qu'il abandonne la mélodie. */
function poseCello(T: number, g: number, fin: number): Pose {
  const jou = 1 - k01(T, fin - 0.1, fin + 0.5);
  const arc = Math.sin(T * 3.1 + g) * 0.35 * jou;
  const base = poseAssise(T, 1.3);
  return { ...base, torse: mel(0.34, 0.16, 1 - jou), tete: [0, mel(0.05, 0.42, 1 - jou)], brasG: mb(mel(-0.6, 0.1, 1 - jou), 0.15, mel(-1.4, -0.3, 1 - jou)), brasD: mb(mel(-0.85 + arc * 0.5, 0.1, 1 - jou), -0.3, mel(-0.9 + arc, -0.2, 1 - jou)) };
}
/** Le spectateur : assis, puis se lève d'un coup et lève le bras pour finir la chanson. */
function poseSpect(T: number, ev: Record<string, number>): { pose: Pose; avance: number } {
  const k = k01(T, ev.theatre_voulu - 0.35, ev.theatre_voulu + 0.35);
  const assis = poseAssise(T, 1.3);
  const debout: Pose = { ...poseDebout(T, 0), torse: -0.05, tete: [0, -0.18], brasD: mb(-2.5, -0.1, -0.2), brasG: mb(0.15, 0.2, -0.2) };
  const haut = k01(T, ev.theatre_voulu + 0.1, ev.theatre_chanson + 0.3);
  const p = melPose(assis, { ...debout, brasD: mb(mel(-0.4, -2.5, haut), -0.1, mel(-0.1, -0.2, haut)) }, k);
  return { pose: p, avance: k };
}

// ------------------------------------------------------------------ Affichage retouché des acteurs
type Aff = { a: Acteur; ry: number; pose: Pose; emotion: Emotion; opacite: number; visible: boolean; mainD?: React.ReactNode; enfants?: React.ReactNode; yoff?: number; zoff?: number };

export function acteurAff(id: string, a: Acteur, T: number, ev: Record<string, number>): Aff {
  const g = a.graine * 10;
  const r: Aff = { a, ry: a.ry, pose: a.pose, emotion: a.emotion, opacite: 1, visible: true };
  const note = (n: number) => dans(T, n, n + 0.34);
  switch (id) {
    case "theatre.nar": {
      const arrive = Math.hypot(a.p[0] - POS_NAR[0], a.p[2] - POS_NAR[2]) < 0.15;
      const marche = !arrive;
      const pleur = k01(T, ev.theatre_pleure - 0.2, ev.theatre_pleure + 0.5);
      if (arrive) {
        r.pose = melPose(posePense(T, g, [-0.2, 0.05]), posePleure(T, 1), pleur);
        r.pose.tete = [mel(-0.22, 0.05, pleur), mel(0.04, 0.24, pleur)];
        if (T > ev.theatre_fin + 0.2) r.pose = melPose(r.pose, posePense(T, g, [-0.12, 0.3]), k01(T, ev.theatre_fin + 0.2, ev.theatre_fin + 1.2));
      }
      r.emotion = dans(T, ev.theatre_pleure, ev.theatre_fin + 0.4) ? "larmes" : T >= ev.theatre_fin + 0.4 ? "triste" : marche ? "neutre" : "inquiet";
      // le carnet rouge : à la main pendant la marche, puis rangé quand il pleure
      if (T < ev.theatre_pleure) r.mainD = <Carnet />;
      break;
    }
    case "theatre.chanteuse": {
      const tourne = k01(T, ev.theatre_demande - 1.4, ev.theatre_demande - 0.4);
      r.ry = mel(0.25, PI / 2, tourne);
      const chante = dans(T, ev.theatre_n1 - 0.5, ev.theatre_n3 + 0.5);
      const regard: [number, number] = [mel(0.15, 0, tourne) + Math.sin(T * 0.5) * 0.06, chante ? -0.16 : mel(-0.06, 0.04, tourne)];
      r.pose = poseChante(T, g, regard);
      if (chante) r.pose.brasG = mb(-0.75, 0.2, -1.6);
      r.emotion = note(ev.theatre_n1) || note(ev.theatre_n2) || note(ev.theatre_n3) ? "surpris" : chante ? "attente" : dans(T, ev.theatre_souri - 0.1, ev.theatre_souri + 2.2) ? "apaise" : T > ev.theatre_pleure ? "triste" : "neutre";
      r.enfants = (
        <>
          {/* châle doré sur les épaules */}
          <Bloc p={[0, HANCHE + 1.92, -0.02]} s={[1.28, 0.3, 0.78]} c="#B98B3C" />
          <Bloc p={[0, HANCHE + 1.6, 0.27]} s={[0.5, 0.7, 0.06]} c="#D7B25A" />
        </>
      );
      break;
    }
    case "theatre.musicien": {
      const vis = dans(T, ev.theatre_musicien - 0.5, ev.theatre_abandonne + 3.4) ? k01(T, ev.theatre_musicien - 0.5, ev.theatre_musicien + 0.5) * (1 - k01(T, ev.theatre_abandonne + 1.4, ev.theatre_abandonne + 3.4)) : dans(T, ev.theatre_voix - 0.4, ev.theatre_reves + 2) ? k01(T, ev.theatre_voix - 0.4, ev.theatre_voix + 0.6) * (1 - k01(T, ev.theatre_reves + 0.4, ev.theatre_reves + 2)) * 0.6 : 0;
      r.visible = vis > 0.01;
      r.opacite = 0.72 * vis;
      const fin = dans(T, ev.theatre_voix - 1, 1e9) ? ev.theatre_reves + 0.2 : ev.theatre_abandonne;
      r.pose = poseCello(T, g, fin);
      r.emotion = T >= fin ? "triste" : "apaise";
      r.enfants = (
        <>
          {/* violoncelle entre les genoux */}
          <Bloc p={[0, 1.7, 0.98]} s={[1.0, 1.5, 0.5]} c="#7A4A2A" />
          <Bloc p={[0, 1.7, 1.25]} s={[0.55, 1.05, 0.06]} c="#4A2A18" />
          <Bloc p={[0, 3.0, 0.9]} s={[0.16, 1.5, 0.16]} c="#3A2216" r={[-0.16, 0, 0]} />
          <Bloc p={[0, 3.85, 0.86]} s={[0.3, 0.3, 0.26]} c="#3A2216" />
          {/* tabouret */}
          <Bloc p={[0, 0.65, -0.05]} s={[1.0, 0.1, 1.0]} c="#4A3020" />
        </>
      );
      break;
    }
    case "theatre.spectateur": {
      const fin = ev.theatre_depuis + 0.6;
      const vis = dans(T, ev.theatre_spect - 0.5, fin + 0.3) ? k01(T, ev.theatre_spect - 0.5, ev.theatre_spect - 0.1) * (1 - k01(T, ev.theatre_depuis - 0.1, fin)) : 0;
      r.visible = vis > 0.01;
      r.opacite = Math.min(1, vis);
      const s = poseSpect(T, ev);
      r.pose = s.pose;
      r.zoff = -1.05 * s.avance;
      r.emotion = "vide";
      break;
    }
    case "theatre.mere": {
      const vis = dans(T, ev.theatre_mere - 0.4, ev.theatre_fin + 0.9) ? k01(T, ev.theatre_mere - 0.3, ev.theatre_mere + 0.7) * (1 - k01(T, ev.theatre_fin - 0.2, ev.theatre_fin + 0.9)) : 0;
      r.visible = vis > 0.01;
      r.opacite = 0.42 * vis;
      r.pose = { ...posePense(T, g, [-0.12, -0.05]), brasG: mb(-0.35, 0.15, -1.1), brasD: mb(-0.35, -0.15, -1.1) };
      r.emotion = "apaise";
      break;
    }
  }
  return r;
}

// ------------------------------------------------------------------ Poussière en suspension (dans le faisceau et dans la salle)
const NB = 260;
const Poussiere: React.FC<{ T: number; A: number }> = ({ T, A }) => {
  const g = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NB * 3), 3));
    return geo;
  }, []);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < NB; i++) {
    const dans = i < 190;
    const a = alea(i + 1) * 6.283 + T * (0.04 + 0.05 * alea(i + 5)) * (i % 2 ? 1 : -1);
    const r = dans ? Math.sqrt(alea(i + 77)) * (1.4 + 0.36 * (11.5 - Math.min(11.5, 2.4 + alea(i + 9) * 9.4)) / 1.1) : 5 + alea(i + 99) * 22;
    const h = 9.4;
    const y = Y_SCENE + 0.3 + ((alea(i + 300) * h - T * (0.1 + 0.14 * alea(i + 450))) % h + h) % h;
    const x = BULBE[0] + Math.cos(a) * r + Math.sin(T * 0.4 + i) * 0.25;
    const z = BULBE[2] + Math.sin(a) * r * (dans ? 1 : 1.6) + (dans ? 0 : 6) + Math.cos(T * 0.35 + i * 1.3) * 0.25;
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  return (
    <points geometry={g} frustumCulled={false} renderOrder={5}>
      <pointsMaterial map={halo()} size={0.2} sizeAttenuation transparent opacity={0.85 * A} depthWrite={false} blending={THREE.AdditiveBlending} color="#FFD79A" />
    </points>
  );
};

// ------------------------------------------------------------------ Notes de la berceuse
const Notes: React.FC<{ T: number; ev: Record<string, number>; A: number }> = ({ T, ev, A }) => {
  const dates = [ev.theatre_n1, ev.theatre_n2, ev.theatre_n3];
  return (
    <>
      {dates.map((t0, i) => {
        const u = (T - t0) / 1.9;
        if (u < 0 || u > 1) return null;
        const o = Math.sin(Math.min(1, u * 1.6) * PI * 0.5) * (1 - lisse(entre(u, 0.55, 1))) * A;
        const p: V3 = [BOUCHE[0] + 0.4 + u * 1.5 + Math.sin(u * 5 + i) * 0.3, BOUCHE[1] + 0.4 + u * 2.6 + i * 0.25, BOUCHE[2] + 0.4 + Math.cos(u * 3 + i) * 0.3];
        return (
          <sprite key={i} position={p} scale={[0.9, 0.9, 1]} renderOrder={6}>
            <spriteMaterial map={texNote(false)} color={["#FFE2A0", "#FFD08A", "#FFC070"][i]} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeTheatre: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const zones: ZonesTheatre = useMemo(() => construireTheatre(), []);
  const ev = data.ev;
  const A = ampoule(T, ev);
  const k = 0.1 + 0.9 * A;
  const liste = visiblesDe("theatre", data, T, e.cam.pos, 400);
  const sparkle = 0.96 + 0.04 * Math.sin(T * 33) * Math.sin(T * 7.3);
  return (
    <>
      <Zone g={zones.salle} t={[k, k * 0.97, k * 0.95]} />
      <Zone g={zones.ampoule} t={[1, 1, 1]} />
      {/* l'unique ampoule : noyau, halo, faisceau, flaque sur les planches */}
      <Lueur p={BULBE} s={5.5} c="#FFF1CC" o={0.95 * A * sparkle} />
      <Lueur p={BULBE} s={20} c="#FFB24D" o={0.55 * A * sparkle} />
      <Lueur p={BULBE} s={44} c="#E0702E" o={0.2 * A} />
      <Faisceau p={[BULBE[0], BULBE[1] - 0.4, BULBE[2]]} dir={[0, -1, 0]} long={9.2} rayon={6.8} c="#FFB866" o={0.13 * A} />
      <Faisceau p={[BULBE[0], BULBE[1] - 0.4, BULBE[2]]} dir={[0, -1, 0]} long={9.2} rayon={3.4} c="#FFD79A" o={0.12 * A} />
      <Tache p={[0, Y_SCENE + 0.06, -10]} s={[19, 19]} c="#FFB866" o={0.55 * A} />
      <Tache p={[0, Y_SCENE + 0.07, -10]} s={[9, 9]} c="#FFE2AE" o={0.5 * A} />
      {/* l'ampoule jette un peu de lumière sur le public des premiers rangs et sur les rideaux */}
      <Tache p={[0, 0.06, 9]} s={[26, 14]} c="#C85A28" o={0.2 * A} />
      <Lueur p={[-15, 9, -22]} s={26} c="#C0301E" o={0.18 * A} />
      <Lueur p={[15, 9, -22]} s={26} c="#C0301E" o={0.18 * A} />
      <Poussiere T={T} A={A} />
      <Notes T={T} ev={ev} A={A} />
      {liste.map(({ id, a }) => {
        const f = acteurAff(id, a, T, ev);
        if (!f.visible) return null;
        const t = teinteAt(a.p, id === "theatre.musicien" ? Math.max(A, 0.9) : A);
        const p: V3 = [a.p[0], a.p[1], a.p[2] + (f.zoff ?? 0)];
        return (
          <group key={id}>
            <Avatar p={p} ry={f.ry} pose={f.pose} tenue={a.tenue} emotion={f.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} opacite={f.opacite} mainD={f.mainD} sansClin={id === "theatre.spectateur"}>
              {f.enfants}
            </Avatar>
            {id === "theatre.musicien" && <Lueur p={[p[0], p[1] + 2.4, p[2] + 0.6]} s={7} c="#8FA8FF" o={0.5 * (f.opacite / 0.72)} />}
            {id === "theatre.mere" && <Lueur p={[p[0], p[1] + 2.6, p[2]]} s={7.5} c="#BFE8D0" o={0.4 * (f.opacite / 0.42)} />}
            {id === "theatre.chanteuse" && <Lueur p={[p[0] + 0.3, p[1] + 4.6, p[2]]} s={4} c="#FFD79A" o={0.2 * A} />}
          </group>
        );
      })}
      <Silhouette_ />
    </>
  );
};

/** (réservé : les silhouettes de spectateurs sont dans la géométrie fixe de la salle) */
const Silhouette_: React.FC = () => null;
void POS_CHANT;
