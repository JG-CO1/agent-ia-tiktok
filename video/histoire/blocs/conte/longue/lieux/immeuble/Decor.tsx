/**
 * Lieu « immeuble » — décor dynamique : fresques du couloir (sept panneaux de chaque côté), peinture blanche qui avance au rouleau sur un panneau, peintre dont le pinceau
 * trempe et goutte (cinématique directe), enfant qui griffonne, halos des ampoules colorées, poussière dorée du couloir et froide de l'appartement,
 * petit dessin au crayon de cire et phrase de la mère sur le mur du fond, fenêtres froides et faisceaux, et les personnages avec leurs poses retouchées.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Avatar, Bloc, HANCHE, poseAccroupi, poseDebout, melPose, type Pose, type Teinte } from "../../../../avatar";
import type { Emotion } from "../../../../textures";
import { halo } from "../../../../textures";
import { entre, lisse, mel } from "../../../../maths";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { visiblesDe } from "../../contrat";
import { Carnet } from "../../objets-communs";
import type { Acteur } from "../../../../ville/foule";
import { APP_FOND, APP_X, COR_X, DESSIN_C, FRESQUE_D, FRESQUE_G, H_PAN, L_PAN, PHRASE_C, POT, PI, P_PINCEAU, Y_PAN, Y_PEINT, Z_BLANC0, couleurPinceau, cycle, gouttes, lavage, pointe, zPan, zRouleau } from "./histoire";
import { FENETRES_G, FENETRE_D, COUL_AMPOULES, LAMPES_Z, alea, construireImmeuble, lumiere } from "./monde";
import { texBlanc, texBord, texDessin, texFresque, texGribouillis, texPhrase, texTraces } from "./toile";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const dans = (T: number, a: number, b: number) => T >= a && T < b;

/** Teinte d'un personnage selon sa lumière locale : doré dans le couloir, bleuté dans l'appartement. */
export function teinteAt(p: V3): Teinte {
  const l = lumiere(p[0], p[1] + 2, p[2]);
  const k = p[2] > -44 ? 0.62 : 0.98;
  return [Math.min(1.4, l[0] * k), Math.min(1.4, l[1] * k), Math.min(1.4, l[2] * k)];
}

// ------------------------------------------------------------------ Accessoires
const Pinceau: React.FC<{ c: string }> = ({ c }) => (
  <>
    <Bloc p={[0, -0.22, 0]} s={[0.07, 0.8, 0.07]} c="#B8864A" />
    <Bloc p={[0, -0.66, 0]} s={[0.11, 0.12, 0.06]} c="#B8BCC4" />
    <Bloc p={[0, -0.8, 0]} s={[0.17, 0.2, 0.09]} c={c} brut />
    <Bloc p={[0, -0.9, 0]} s={[0.15, 0.08, 0.08]} c={c} brut />
  </>
);
/** Rouleau à peinture : manche le long du bras, cylindre vertical (axe z de la main) blanc. */
const Rouleau: React.FC = () => (
  <>
    <Bloc p={[0, -0.18, 0]} s={[0.06, 0.4, 0.06]} c="#6A6E78" />
    <Bloc p={[0, -0.38, 0]} s={[0.28, 0.26, 1.0]} c="#F6F7FA" brut />
    <Bloc p={[0, -0.38, 0.0]} s={[0.1, 0.08, 1.12]} c="#8A8E98" />
  </>
);
const Crayon: React.FC = () => (
  <>
    <Bloc p={[0, -0.12, 0]} s={[0.07, 0.34, 0.07]} c="#E83F5B" brut />
    <Bloc p={[0, -0.32, 0]} s={[0.05, 0.08, 0.05]} c="#F6E6C8" />
  </>
);

// ------------------------------------------------------------------ Poses
function posePeintre(T: number, ev: Record<string, number>, g: number): { pose: Pose; cle: number; col: string } {
  const c = cycle(T, ev);
  const dip = lisse(entre(c.u, 0.28, 0.42)) * (1 - lisse(entre(c.u, 0.66, 0.76)));
  const base = poseDebout(T, g);
  const pose: Pose = {
    ...base,
    torse: c.theta,
    tete: [0, mel(-0.16, 0.42, dip)],
    jambeG: mb(-0.04, 0.05),
    jambeD: mb(0.06, 0.05),
    brasD: mb(c.alpha, 0, 0),
    brasG: mb(0.2, 0.25, -0.5 - 0.2 * dip),
  };
  return { pose, cle: c.n, col: c.u < 0.45 ? couleurPinceau(c.n - 1) : couleurPinceau(c.n) };
}
function posePense(T: number, g: number, tete: [number, number] = [0, 0.05]): Pose {
  return { ...poseDebout(T, g), tete: [tete[0] + Math.sin(T * 0.5 + g) * 0.03, tete[1]] };
}

// ------------------------------------------------------------------ Affichage retouché des acteurs
type Aff = { a: Acteur; ry: number; pose: Pose; emotion: Emotion; opacite: number; visible: boolean; mainD?: React.ReactNode; enfants?: React.ReactNode };

export function acteurAff(id: string, a: Acteur, T: number, ev: Record<string, number>): Aff {
  const g = a.graine * 10;
  const r: Aff = { a, ry: a.ry, pose: a.pose, emotion: a.emotion, opacite: 1, visible: true };
  const arrive = (p: V3, d = 0.2) => Math.hypot(a.p[0] - p[0], a.p[2] - p[2]) < d;
  switch (id) {
    case "immeuble.nar": {
      const marche = !(a.p[2] < -52 ? arrive([2.6, 0, -61]) : arrive([-1.0, 0, -5.9]));
      r.mainD = <Carnet />;
      if (!marche) {
        const app = a.p[2] < -52;
        r.pose = posePense(T, g, app ? [0, -0.06] : [-0.12, 0.05]);
        if (app) {
          const choc = k01(T, ev.immeuble_phrase, ev.immeuble_phrase + 0.8);
          const tr = k01(T, ev.immeuble_chambre, ev.immeuble_chambre + 0.8);
          r.pose.tete = [0, mel(-0.06, 0.12, choc) + 0.14 * tr];
          r.pose.brasG = mb(mel(0.05, -1.35, tr), mel(0.05, 0.1, tr), mel(0, -1.9, tr)); // la main vers le visage
        }
      }
      const app = a.p[2] < -44.5;
      r.emotion = !app ? (dans(T, ev.immeuble_femme, ev.immeuble_vacances + 2) ? "inquiet" : "curieux") : T < ev.immeuble_dessin ? "inquiet" : T < ev.immeuble_phrase ? "curieux" : T < ev.immeuble_compris ? "larmes" : "resolu";
      break;
    }
    case "immeuble.peintre": {
      const p = posePeintre(T, ev, g);
      r.pose = p.pose;
      r.emotion = dans(T, ev.immeuble_peintre - 0.3, ev.immeuble_fils + 1.5) ? "triste" : "apaise";
      r.mainD = <Pinceau c={p.col} />;
      // éclaboussures de peinture sur le tablier et la manche
      r.enfants = (
        <>
          <Bloc p={[0.12, HANCHE + 0.34, 0.275]} s={[0.16, 0.14, 0.03]} c="#E83F5B" brut />
          <Bloc p={[-0.12, HANCHE + 0.64, 0.275]} s={[0.12, 0.12, 0.03]} c="#2A6FDB" brut />
          <Bloc p={[0.16, HANCHE + 0.7, 0.275]} s={[0.1, 0.08, 0.03]} c="#FFC21F" brut />
          <Bloc p={[-0.18, HANCHE + 0.2, 0.275]} s={[0.1, 0.18, 0.03]} c="#2FB36A" brut />
          <Bloc p={[0.0, HANCHE + 0.5, 0.275]} s={[0.07, 0.07, 0.03]} c="#B66DFF" brut />
        </>
      );
      break;
    }
    case "immeuble.enfant": {
      const base = poseAccroupi();
      r.pose = { ...base, tete: [0.0, 0.12 + 0.05 * Math.sin(T * 1.3)], brasD: mb(-1.4 + 0.22 * Math.sin(T * 6.1), 0.08 + 0.2 * Math.cos(T * 4.3), -0.15), brasG: mb(-0.4, 0.2, -0.3) };
      r.emotion = "sourire";
      r.mainD = <Crayon />;
      break;
    }
    case "immeuble.femme": {
      r.ry = -PI / 2;
      const W = lavage(T, ev);
      const vis = dans(T, ev.immeuble_femme - 0.5, ev.immeuble_appart + 0.8) ? k01(T, ev.immeuble_femme - 0.5, ev.immeuble_femme + 0.5) * (1 - k01(T, ev.immeuble_decouvert, ev.immeuble_appart + 0.8)) : 0;
      r.visible = vis > 0.01;
      r.opacite = 0.7 * vis;
      const fin = k01(T, ev.immeuble_vacances + 1.3, ev.immeuble_vacances + 2.3);
      const rouleau = 1 - fin;
      const base = a.pose;
      r.pose = {
        ...base,
        torse: 0.04 + 0.1 * fin,
        tete: [0, mel(-0.1, 0.34, fin) + 0.04 * Math.sin(T * 0.7)],
        brasD: mb(mel(-0.4, -1.5, rouleau) + 0.14 * Math.sin(T * 4.2) * rouleau, 0, mel(-0.1, 0, rouleau)),
        brasG: mb(mel(0.05, -0.2, rouleau), mel(0.08, 0.3, rouleau), mel(-0.1, -0.5, rouleau)),
      };
      void W;
      r.emotion = fin > 0.5 ? "triste" : "vide";
      r.mainD = <Rouleau />;
      break;
    }
  }
  return r;
}

// ------------------------------------------------------------------ Particules (poussière dorée / froide)
const Poussiere: React.FC<{ T: number; n: number; zone: [number, number, number, number, number, number]; c: string; o: number; taille?: number }> = ({ T, n, zone, c, o, taille = 0.16 }) => {
  const g = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return geo;
  }, [n]);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const [x0, x1, y0, y1, z0, z1] = zone;
  for (let i = 0; i < n; i++) {
    const x = x0 + alea(i + 1) * (x1 - x0) + Math.sin(T * 0.4 + i) * 0.3;
    const y = y0 + ((alea(i + 300) * (y1 - y0) - T * (0.05 + 0.1 * alea(i + 450))) % (y1 - y0) + (y1 - y0)) % (y1 - y0);
    const z = z0 + alea(i + 77) * (z1 - z0) + Math.cos(T * 0.35 + i * 1.3) * 0.3;
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  return (
    <points geometry={g} frustumCulled={false} renderOrder={5}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} color={c} />
    </points>
  );
};

// ------------------------------------------------------------------ Tableaux (fresques et murs)
const Plan: React.FC<{ p: V3; s: [number, number]; ry?: number; rx?: number; map: THREE.Texture; o?: number; color?: string; transparent?: boolean; ordre?: number }> = ({ p, s, ry = 0, rx = 0, map, o = 1, color = "#FFFFFF", transparent = false, ordre = 1 }) => (
  <mesh position={p} rotation={[rx, ry, 0, "YXZ"]} renderOrder={ordre}>
    <planeGeometry args={s} />
    <meshBasicMaterial map={map} color={color} transparent={transparent || o < 1} opacity={o} depthWrite={!(transparent || o < 1)} polygonOffset polygonOffsetFactor={-ordre} polygonOffsetUnits={-ordre} />
  </mesh>
);
const Aplat: React.FC<{ p: V3; s: [number, number]; ry?: number; rx?: number; c: string; o?: number; ordre?: number }> = ({ p, s, ry = 0, rx = 0, c, o = 1, ordre = 1 }) => (
  <mesh position={p} rotation={[rx, ry, 0, "YXZ"]} renderOrder={ordre}>
    <planeGeometry args={s} />
    <meshBasicMaterial color={c} transparent={o < 1} opacity={o} depthWrite={o >= 1} polygonOffset polygonOffsetFactor={-ordre} polygonOffsetUnits={-ordre} />
  </mesh>
);

const teinteFresque = (z: number): string => {
  const l = lumiere(COR_X - 0.1, Y_PAN + 2, z);
  const f = (v: number) => Math.round(Math.max(0.55, Math.min(1, v * 0.66)) * 255).toString(16).padStart(2, "0");
  return `#${f(l[0])}${f(l[1] * 1.04)}${f(l[2] * 1.12)}`;
};

const Fresques: React.FC = () => (
  <>
    {Array.from({ length: 7 }, (_, i) => {
      const z = zPan(i);
      const cg = teinteFresque(z);
      return (
        <React.Fragment key={i}>
          <Plan p={[-COR_X + 0.04, Y_PAN + H_PAN / 2, z]} s={[L_PAN, H_PAN]} ry={PI / 2} map={texFresque(FRESQUE_G[i])} color={cg} />
          {FRESQUE_D[i] >= 0 && <Plan p={[COR_X - 0.04, Y_PAN + H_PAN / 2, z]} s={[L_PAN, H_PAN]} ry={-PI / 2} map={texFresque(FRESQUE_D[i])} color={cg} />}
        </React.Fragment>
      );
    })}
    {/* gribouillis de l'enfant sur le lambris, près du peintre */}
    <Plan p={[-COR_X + 0.06, 0.78, -10.8]} s={[2.4, 1.2]} ry={PI / 2} map={texGribouillis()} transparent ordre={2} color="#FFFFFF" />
  </>
);

/** La peinture blanche du rouleau sur le panneau de gauche n°5 : corps (blanc), bord d'attaque (lisière irrégulière) et traces de couleurs qui transparaissent ensuite. */
const Blanc: React.FC<{ T: number; ev: Record<string, number> }> = ({ T, ev }) => {
  const W = lavage(T, ev);
  if (W < 0.004) return null;
  const long = L_PAN * W;
  const zc = Z_BLANC0 - long / 2;
  const x = -COR_X + 0.075;
  const yc = Y_PAN + H_PAN / 2;
  const zl = Z_BLANC0 - long;
  const traces = k01(T, ev.immeuble_vacances + 1.4, ev.immeuble_enfant) * 0.5;
  const col = teinteFresque(zPan(5));
  return (
    <>
      <Plan p={[x, yc, zc]} s={[Math.max(0.01, long), H_PAN]} ry={PI / 2} map={texBlanc()} color={col} ordre={3} />
      {W < 0.998 && <Plan p={[x + 0.005, yc, zl - 0.15]} s={[0.9, H_PAN]} ry={PI / 2} map={texBord()} transparent color={col} ordre={4} />}
      {traces > 0.01 && <Plan p={[x + 0.01, yc, zPan(5)]} s={[L_PAN, H_PAN]} ry={PI / 2} map={texTraces()} o={traces} color={col} transparent ordre={5} />}
    </>
  );
};

// ------------------------------------------------------------------ L'appartement : dessin, phrase, traces
const Dessin: React.FC<{ T: number; ev: Record<string, number> }> = ({ T, ev }) => {
  const p = k01(T, ev.immeuble_sous + 0.7, ev.immeuble_ecrite + 0.7);
  const z = APP_FOND + 0.03;
  return (
    <>
      {/* ombre portée très douce + feuille + morceaux de scotch */}
      <Aplat p={[DESSIN_C[0] + 0.05, DESSIN_C[1] - 0.06, z + 0.004]} s={[2.75, 2.15]} c="#8A93A8" o={0.28} ordre={2} />
      <Plan p={[DESSIN_C[0], DESSIN_C[1], z + 0.012]} s={[2.62, 2.03]} map={texDessin()} ordre={3} color="#F4F8FF" />
      {[[-1.2, 0.95], [1.2, 0.95], [-1.2, -0.95], [1.2, -0.95]].map(([dx, dy], i) => (
        <Aplat key={i} p={[DESSIN_C[0] + dx, DESSIN_C[1] + dy, z + 0.02]} s={[0.42, 0.16]} rx={0} ry={0} c="#F2E7B0" o={0.85} ordre={4} />
      ))}
      {/* la phrase (marqueur noir bleuté) apparaît pendant « il y avait une phrase » */}
      <Plan p={[PHRASE_C[0], PHRASE_C[1], z + 0.015]} s={[7.5, 2.8]} map={texPhrase()} transparent o={p} color="#FFFFFF" ordre={3} />
    </>
  );
};
const TracesApp: React.FC = () => (
  <>
    {/* sous la peinture blanche, le soleil et les mains d'autrefois transparaissent à peine */}
    <Plan p={[-6.2, 3.6, APP_FOND + 0.03]} s={[5.6, 2.8]} map={texTraces()} o={0.1} transparent ordre={2} color="#E8F0FF" />
    <Plan p={[APP_X - 0.04, 3.2, -49]} s={[5.6, 2.8]} ry={-PI / 2} map={texTraces()} o={0.08} transparent ordre={2} color="#E8F0FF" />
  </>
);

// ------------------------------------------------------------------ Gouttes du pinceau et pot de peinture
const Gouttes: React.FC<{ T: number; ev: Record<string, number> }> = ({ T, ev }) => {
  const c = cycle(T, ev);
  const liste = gouttes(T, ev);
  return (
    <>
      {/* surface de la peinture dans le pot (la couleur du cycle) */}
      <mesh position={[POT[0], Y_PEINT + 0.012, POT[2]]} rotation={[-PI / 2, 0, 0]} renderOrder={2}>
        <circleGeometry args={[0.43, 16]} />
        <meshBasicMaterial color={couleurPinceau(c.n)} />
      </mesh>
      {liste.map((d, i) =>
        d.au_sol < 0 ? (
          <mesh key={i} position={d.p} renderOrder={4}>
            <boxGeometry args={[0.07, 0.12, 0.07]} />
            <meshBasicMaterial color={d.col} />
          </mesh>
        ) : (
          <mesh key={i} position={[d.p[0], 0.03, d.p[2]]} rotation={[-PI / 2, 0, 0]} renderOrder={2}>
            <circleGeometry args={[Math.min(0.2, 0.05 + d.au_sol * 1.2), 10]} />
            <meshBasicMaterial color={d.col} transparent opacity={Math.max(0.0, 1 - Math.max(0, d.au_sol - 1.2) / 0.6)} depthWrite={false} />
          </mesh>
        ),
      )}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeImmeuble: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const zones = useMemo(() => construireImmeuble(), []);
  const ev = data.ev;
  const liste = visiblesDe("immeuble", data, T, e.cam.pos, 400);
  const clig = 0.96 + 0.04 * Math.sin(T * 9.1) * Math.sin(T * 2.3);
  void P_PINCEAU;
  return (
    <>
      <Zone g={zones.geo} t={[1, 1, 1]} />
      <Zone g={zones.lampes} t={[1, 1, 1]} />
      <Fresques />
      <Blanc T={T} ev={ev} />
      <Dessin T={T} ev={ev} />
      <TracesApp />
      <Gouttes T={T} ev={ev} />
      {/* lumières du couloir : lampes chaudes et guirlande colorée */}
      {LAMPES_Z.map((z, i) => (
        <React.Fragment key={i}>
          <Lueur p={[0, 6.2, z]} s={7} c="#FFE2A8" o={0.6 * clig} />
          <Lueur p={[0, 6.2, z]} s={20} c="#FFB866" o={0.2} />
          <Tache p={[0, 0.05, z]} s={[10, 8]} c="#FFC980" o={0.16} />
        </React.Fragment>
      ))}
      {zones.ampoules.slice(LAMPES_Z.length).map((a, i) => (
        <React.Fragment key={i}>
          <Lueur p={a.p} s={2.4} c={a.c} o={0.85} />
          <Lueur p={a.p} s={7} c={a.c} o={0.22} />
        </React.Fragment>
      ))}
      {/* fenêtres froides de l'appartement : halo, faisceau poussiéreux, flaque de lumière */}
      {FENETRES_G.map((z, i) => (
        <React.Fragment key={i}>
          <Lueur p={[-APP_X + 0.5, 4.2, z]} s={9} c="#DDEBFF" o={0.5} />
          <Faisceau p={[-APP_X + 0.4, 4.2, z]} dir={[0.8, -0.5, 0.18]} long={15} rayon={3.0} c="#E8F2FF" o={0.06} />
          <Tache p={[-APP_X + 4.2, 0.03, z + 1.1]} s={[7, 4]} c="#EEF5FF" o={0.28} />
        </React.Fragment>
      ))}
      <Lueur p={[APP_X - 0.5, 4.2, FENETRE_D]} s={9} c="#DDEBFF" o={0.5} />
      <Faisceau p={[APP_X - 0.4, 4.2, FENETRE_D]} dir={[-0.8, -0.5, -0.12]} long={15} rayon={3.0} c="#E8F2FF" o={0.06} />
      <Tache p={[APP_X - 4.2, 0.03, FENETRE_D - 0.8]} s={[7, 4]} c="#EEF5FF" o={0.26} />
      <Poussiere T={T} n={240} zone={[-4, 4, 0.4, 6.6, -44, 11]} c="#FFE0A8" o={0.7} />
      <Poussiere T={T} n={190} zone={[-9, 9, 0.4, 6.4, -67, -45.5]} c="#EAF2FF" o={0.75} taille={0.18} />
      {liste.map(({ id, a }) => {
        const f = acteurAff(id, a, T, ev);
        if (!f.visible) return null;
        const t = teinteAt(a.p);
        return (
          <group key={id}>
            <Avatar p={a.p} ry={f.ry} pose={f.pose} tenue={a.tenue} emotion={f.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} opacite={f.opacite} mainD={f.mainD}>
              {f.enfants}
            </Avatar>
            {id === "immeuble.femme" && <Lueur p={[a.p[0], a.p[1] + 2.4, a.p[2]]} s={7} c="#BFE8D0" o={0.4 * (f.opacite / 0.7)} />}
          </group>
        );
      })}
    </>
  );
};
void melPose;
void zRouleau;
void pointe;
void COUL_AMPOULES;
