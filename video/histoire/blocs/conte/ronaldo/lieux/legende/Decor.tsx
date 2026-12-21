/**
 * Lieu « legende » (introduction de la vidéo Ronaldo) — décor dynamique du grand stade générique de nuit. Tout (lumières, trophées
 * génériques, brassard, globes, chiffres, silhouette, pluie, banc, avion, lumière dorée, ballon) est fonction du temps et des instants
 * clés (histoire.ts), jamais du plan. Aucune inscription, aucun logo, aucun trophée officiel : sphères et coupes dorées génériques.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Avatar, poseAssise, poseDebout, poseMarche, type Membre, type Pose } from "../../../../avatar";
import { Ciel, Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import { E_CR, T_CR_PORTUGAL_CAPITAINE } from "../../cast";
import { BANC, CAP, COUPES, GLOBES, H_MAT, MATS, SPHERES, TUNNEL, ballon, cr, tBrassard, tCoupe, tGlobe, tSphere } from "./histoire";
import { stade } from "./monde";
import { Bloc, Chiffre, CielDeg, Coupe, PointsFn, Pluie, SphereOr, texCielDeg } from "./outils";
import { PI, alea, apparait, k01, mel } from "./pure";

type Ev = Record<string, number>;
type P = { e: EtatConte; T: number; frame: number; data: DonneesConte };
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];
const mix = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Humeur lumineuse du stade à l'instant T. */
export function humeur(T: number, ev: Ev) {
  const pluie = T >= ev.lg_travail - 0.6 && T < ev.lg_volonte + 0.5 ? Math.min(k01(T, ev.lg_travail - 0.6, ev.lg_travail - 0.1), 1 - k01(T, ev.lg_nouveaux + 0.2, ev.lg_volonte + 0.4)) : 0;
  const or = k01(T, ev.lg_voici - 0.2, ev.lg_voici + 1.4);
  const trophees = T < ev.lg_enfant + 1 ? 1 : 0;
  const nuit: Teinte = [0.5, 0.52, 0.72];
  const gris: Teinte = [0.42, 0.45, 0.52];
  const dore: Teinte = [1.08, 0.86, 0.56];
  let sol = mix(nuit, gris, pluie);
  sol = mix(sol, dore, or);
  return { pluie, or, sol, trib: mul(sol, 0.9), trophees };
}

// ------------------------------------------------------------------ Éléments
/** Avion de ligne en blocs, au loin, avec feux clignotants. */
const Avion: React.FC<{ p: V3; ry: number; T: number }> = ({ p, ry, T }) => {
  const clig = Math.sin(T * 9) > 0.4 ? 1 : 0.15;
  return (
    <group position={p} rotation={[0, ry, 0.05]} scale={2.4}>
      <Bloc s={[1.2, 1.2, 9]} c="#DCE2EE" brut />
      <Bloc p={[0, 0.1, -5]} s={[0.9, 0.9, 1.6]} c="#C9D0DC" brut />
      <Bloc p={[0, -0.1, 0.5]} s={[11, 0.22, 2.2]} c="#C4CAD6" brut />
      <Bloc p={[0, 1.4, 4.0]} s={[0.22, 2.2, 1.4]} c="#C4CAD6" brut />
      <Bloc p={[0, 0.4, 4.2]} s={[3.8, 0.18, 1.0]} c="#C4CAD6" brut />
      {[-2.6, 2.6].map((x) => <Bloc key={x} p={[x, -0.7, 0.2]} s={[0.7, 0.7, 1.6]} c="#9AA2B4" brut />)}
      <Lueur p={[-5.5, -0.1, 0.5]} s={2.5} c="#FF5A4A" o={0.9 * clig} />
      <Lueur p={[5.5, -0.1, 0.5]} s={2.5} c="#5AFF8A" o={0.9 * clig} />
      <Lueur p={[0, 2.6, 4.4]} s={2.0} c="#FFFFFF" o={clig} />
    </group>
  );
};
/** Brassard blanc générique (anneau en blocs, sans inscription). */
const Brassard: React.FC<{ p: V3; ry: number; lueur: number }> = ({ p, ry, lueur }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * PI * 2;
      return <Bloc key={i} p={[Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95]} s={[0.62, 0.42, 0.1]} r={[0, -a + PI / 2, 0]} c="#F4F4F0" brut />;
    })}
    {lueur > 0.02 && <Lueur p={[0, 0, 0]} s={3.2} c="#FFFFFF" o={0.45 * lueur} />}
  </group>
);
/** Globe de lumière flottant (évocation d'une Coupe du monde disputée, aucune forme de trophée). */
const Globe: React.FC<{ p: V3; a: number; T: number; i: number }> = ({ p, a, T, i }) => (
  <group position={p}>
    <mesh rotation={[0.3, T * 0.5 + i, 0]}>
      <icosahedronGeometry args={[0.95, 1]} />
      <meshBasicMaterial color={a > 0.5 ? "#FFE7A0" : "#2A3246"} />
    </mesh>
    {a > 0.02 && (
      <>
        <Lueur p={[0, 0, 0.3]} s={7 * a} c="#FFD777" o={0.75 * a} />
        <Lueur p={[0, 0, 0.3]} s={2.6 * a} c="#FFF6D8" o={0.95 * a} />
        <Faisceau p={[0, -0.6, 0]} dir={[0, -1, 0]} long={p[1] - 0.6} rayon={2.4} c="#FFD27A" o={0.08 * a} />
      </>
    )}
  </group>
);

/** Pose de la silhouette adulte. */
function poseCr(s: NonNullable<ReturnType<typeof cr>>, T: number, h: number): Pose {
  switch (s.act) {
    case "marche":
      return poseMarche((s.dist / 1.04) * 2.86, 0.9);
    case "frappe": {
      const k = s.k;
      const sw = k < 0.55 ? mel(0, 0.75, k / 0.55) : mel(0.75, -1.35, Math.min(1, (k - 0.55) / 0.35));
      const pli = k < 0.55 ? mel(0.2, 1.5, k / 0.55) : mel(1.5, 0.1, Math.min(1, (k - 0.55) / 0.3));
      return { y: -0.06, torse: 0.08, tete: [0, 0.25], jambeG: mb(-0.12, 0.06, 0.3), jambeD: mb(sw, -0.02, pli), brasG: mb(-0.5, 0.75, -0.4), brasD: mb(0.45, -0.6, -0.3) };
    }
    case "assis": {
      const p = poseAssise(T, h);
      return { ...p, torse: 0.32, tete: [0, 0.5], brasG: mb(-0.9, 0.1, -0.9), brasD: mb(-0.9, -0.1, -0.9) };
    }
    case "regarde_haut":
      return { ...poseAssise(T, h), torse: 0.05, tete: [0, -0.45] };
    default:
      return poseDebout(T, 2);
  }
}

const NUIT = () => texCielDeg("nuit", ["#020309", "#070A1A", "#14152E", "#2A1A2A"]);
const FROID = () => texCielDeg("froid", ["#0A0E18", "#1A2232", "#33405A", "#4A5670"]);
const AUBE = () => texCielDeg("or", ["#0A0A1E", "#3A2A48", "#B8743A", "#F2B65A"]);

// ------------------------------------------------------------------ Monde
export const MondeLegende: React.FC<P> = ({ e, T, frame, data }) => {
  const z = stade();
  const ev = data.ev as Ev;
  const h = humeur(T, ev);
  const cam = e.cam.pos;
  const b = ballon(T, ev);
  const s = cr(T, ev);
  const tsol = h.sol;
  // « les trophées » : tous rallumés à la fin, dorés, autour du ballon
  const retour = k01(T, ev.lg_voici + 0.6, ev.lg_voici + 2.2);
  const montrer = h.trophees > 0 || retour > 0.01;
  const balayage = T < ev.lg_enfant + 1 || (T >= ev.lg_nom - 0.6 && T < ev.lg_travail - 0.5) ? 1 : 0;
  const tunnelLum = T >= ev.lg_nom - 1 && T < ev.lg_travail ? 1 : 0.45;
  const brumeOr = h.or;
  // silhouette : contre-jour dans le tunnel, se révèle un peu sur la pelouse
  let teinteCr: Teinte = mul(tsol, 1.05);
  let halo = 0;
  if (s && T < ev.lg_depart) {
    const rev = 1 - k01(s.p[2], 34, 41);
    teinteCr = mix([0.08, 0.08, 0.12], [0.62, 0.62, 0.8], rev);
    halo = s.p[2] > 34 ? 0.4 : 0.15;
  }
  const hBanc = 1.12 / E_CR;
  const [b0, b1] = tBrassard(ev);
  const kB = k01(T, b0, b1);
  return (
    <>
      <CielDeg cam={cam} tex={h.or > 0.5 ? AUBE() : h.pluie > 0.3 ? FROID() : NUIT()} />
      {h.or < 0.5 && h.pluie < 0.3 && <Ciel etoiles />}
      <Zone g={z.sol} t={tsol} />
      <Zone g={z.tribunes} t={mul(h.trib, 1.0)} />
      <Zone g={z.sieges} t={mul(h.trib, 1.05)} />
      <Zone g={z.struct} t={mul(h.trib, 0.95)} />
      <Zone g={z.poteaux} t={mix([0.7, 0.74, 0.9], [1.1, 1.05, 1.0], h.or)} />
      <Zone g={z.filet} t={mix([0.6, 0.64, 0.82], [1.0, 1.0, 1.0], h.or)} />
      <Zone g={z.tunnel} t={[0.75, 0.62, 0.5]} />
      <Zone g={z.ecran} t={mix([0.45, 0.5, 0.7], [1.3, 1.2, 1.05], h.or)} />
      {/* lumière chaude au fond du tunnel */}
      <mesh position={[0, TUNNEL.h / 2, TUNNEL.z1 - 0.4]} rotation={[0, PI, 0]}>
        <planeGeometry args={[TUNNEL.l * 2, TUNNEL.h]} />
        <meshBasicMaterial color="#FFE2A8" toneMapped={false} fog={false} />
      </mesh>
      <Lueur p={[0, 3.2, TUNNEL.z1 - 2]} s={14} c="#FFC870" o={0.55 * tunnelLum} />
      <Lueur p={[0, 3.0, TUNNEL.z0 + 0.4]} s={9} c="#FFC870" o={0.3 * tunnelLum} />
      <Tache p={[0, 0.06, TUNNEL.z0 - 3]} s={[10, 9]} c="#FFC870" o={0.3 * tunnelLum} />
      {/* têtes des mâts (éteintes, puis dorées) */}
      {MATS.map((m, i) => {
        const tete: V3 = [m[0] * 0.97, H_MAT + 2.0, m[2] * 0.97];
        return (
          <group key={i}>
            <Lueur p={tete} s={10 + 12 * h.or} c={h.or > 0.3 ? "#FFC86A" : "#EEF2FF"} o={0.2 + 0.6 * h.or} />
            {h.or > 0.02 && <Faisceau p={tete} dir={[-m[0] * 0.9, -H_MAT, -m[2] * 0.9]} long={92} rayon={22} c="#FFC86A" o={0.05 * h.or} />}
          </group>
        );
      })}
      {/* faisceaux qui balaient la brume du stade vide */}
      {balayage > 0 &&
        [0, 1, 2].map((i) => {
          const m = MATS[[0, 1, 3][i]];
          const tete: V3 = [m[0] * 0.97, H_MAT + 2.0, m[2] * 0.97];
          const cx = Math.sin(T * 0.22 + i * 2.1) * 26;
          const cz = Math.cos(T * 0.17 + i * 1.3) * 16;
          return <Faisceau key={i} p={tete} dir={[cx - tete[0], -tete[1], cz - tete[2]]} long={100} rayon={7} c="#BFD0FF" o={0.05} />;
        })}
      {/* poursuite sur le ballon (nuit) */}
      {b && T < ev.lg_avant + 0.4 && (
        <>
          <Faisceau p={[b.p[0], 38, b.p[2]]} dir={[0, -1, 0]} long={38} rayon={5.5} c="#FFE6B8" o={0.06} />
          <Tache p={[b.p[0], 0.07, b.p[2]]} s={[11, 11]} c="#FFE2B0" o={0.5} />
        </>
      )}
      {/* trophées génériques : cinq sphères, cinq coupes, la coupe du capitaine et le brassard, six globes */}
      {montrer && (
        <>
          <Bloc p={[0, 0.25, SPHERES[0][2]]} s={[19, 0.5, 2.6]} c="#151A26" t={h.trib} />
          {SPHERES.map((p, i) => {
            const a = Math.max(k01(T, tSphere(ev, i), tSphere(ev, i) + 0.2), retour);
            return (
              <group key={`s${i}`}>
                <SphereOr p={[p[0], 0.5, p[2]]} allume={a} t={h.trib} T={T + i} />
                {a > 0.05 && h.or < 0.5 && <Faisceau p={[p[0], 22, p[2]]} dir={[0, -1, 0]} long={21} rayon={1.8} c="#FFD27A" o={0.08 * a} />}
                {a > 0.05 && <Tache p={[p[0], 0.56, p[2]]} s={[4.4, 4.4]} c="#FFCC66" o={0.5 * a} />}
              </group>
            );
          })}
          {COUPES.map((p, i) => {
            const a = Math.max(k01(T, tCoupe(ev, i), tCoupe(ev, i) + 0.18), retour);
            return (
              <group key={`c${i}`}>
                <Coupe p={p} allume={a} t={h.trib} echelle={1.05} />
                {a > 0.05 && h.or < 0.5 && <Faisceau p={[p[0], 22, p[2]]} dir={[0, -1, 0]} long={21.5} rayon={2.2} c="#FFD27A" o={0.08 * a} />}
                {a > 0.05 && <Tache p={[p[0], 0.07, p[2]]} s={[7, 7]} c="#FFCC66" o={0.45 * a} />}
              </group>
            );
          })}
          {(() => {
            const a = Math.max(k01(T, ev.lg_trophee - 0.2, ev.lg_trophee + 0.4), retour, 0.25 * k01(T, b0, b1));
            const yB = mel(9, 4.0, Math.pow(kB, 1.4));
            return (
              <>
                <Coupe p={CAP} allume={a} t={h.trib} echelle={1.25} />
                {T >= b0 - 0.3 && <Brassard p={[CAP[0], yB, CAP[2]]} ry={T * 0.4} lueur={1 - kB * 0.5} />}
                {a > 0.05 && h.or < 0.5 && <Faisceau p={[0, 24, 0]} dir={[0, -1, 0]} long={23} rayon={2.8} c="#FFD27A" o={0.09 * a} />}
                {a > 0.05 && <Tache p={[0, 0.07, 0]} s={[9, 9]} c="#FFCC66" o={0.5 * a} />}
              </>
            );
          })()}
          {GLOBES.map((p, i) => <Globe key={`g${i}`} p={p} a={Math.max(k01(T, tGlobe(ev, i), tGlobe(ev, i) + 0.18), retour)} T={T} i={i} />)}
          {GLOBES.map((p, i) => {
            const a = Math.max(k01(T, tGlobe(ev, i), tGlobe(ev, i) + 0.18), retour);
            return a > 0.05 ? <Tache key={`gt${i}`} p={[p[0], 0.08, p[2]]} s={[6, 6]} c="#FFD27A" o={0.4 * a} /> : null;
          })}
          <Chiffre texte="5" p={[0, 7.4, SPHERES[0][2] - 0.5]} h={4.2} o={apparait(T, tSphere(ev, 4) + 0.15, ev.lg_lc - 0.1, 0.3)} />
          <Chiffre texte="5" p={[0, 8.2, COUPES[0][2] + 0.5]} h={4.2} o={apparait(T, tCoupe(ev, 4) + 0.2, ev.lg_mene + 0.2, 0.3)} />
          <Chiffre texte="6" p={[0, 15.5, -9]} h={4.6} o={apparait(T, tGlobe(ev, 5) + 0.15, ev.lg_avant + 0.4, 0.3)} />
        </>
      )}
      {/* poussière dans les faisceaux (nuit), particules dorées (fin) */}
      <PointsFn n={200} T={T} taille={0.22} couleur={h.or > 0.3 ? "#FFD27A" : "#D8E2FF"} opacite={0.55 + 0.35 * h.or} fn={(i, t, o) => {
        const a = alea(i) * PI * 2;
        const r = Math.sqrt(alea(i + 40)) * (h.or > 0.3 ? 20 : 30);
        o[0] = Math.cos(a + t * 0.03) * r;
        o[2] = Math.sin(a + t * 0.03) * r;
        o[1] = (((alea(i + 90) * 26 + t * (0.25 + alea(i + 7) * 0.4) * (1 + 2 * h.or)) % 26) + 26) % 26;
        return true;
      }} />
      {/* traînée lumineuse du ballon qui quitte le stade */}
      {T >= ev.lg_avant + 0.2 && T < ev.lg_enfant + 0.4 && (
        <PointsFn n={60} T={T} taille={1.0} couleur="#FFD27A" opacite={0.8} fn={(i, t, o) => {
          const bb = ballon(t - i * 0.025, ev);
          if (!bb || t - i * 0.025 < ev.lg_avant + 0.2) return false;
          o[0] = bb.p[0];
          o[1] = bb.p[1];
          o[2] = bb.p[2];
          return true;
        }} />
      )}
      {/* l'avion des nouveaux départs */}
      {T >= ev.lg_nouveaux - 0.4 && T < ev.lg_voici + 1 && (() => {
        const k = (T - (ev.lg_nouveaux - 0.4)) / (ev.lg_voici + 1 - (ev.lg_nouveaux - 0.4));
        const p: V3 = [mel(70, 110, k), mel(48, 56, k), mel(-150, 150, k)];
        return (
          <>
            <Avion p={p} ry={Math.atan2(40, 300) + PI} T={T} />
            <PointsFn n={60} T={T} taille={3.0} couleur="#E8EEFF" opacite={0.45} additif={false} fn={(i, _t, o) => {
              const kk = k - (i / 60) * 0.35;
              if (kk < 0) return false;
              o[0] = mel(70, 110, kk);
              o[1] = mel(48, 56, kk) + 0.3;
              o[2] = mel(-150, 150, kk) - 8;
              return true;
            }} />
          </>
        );
      })()}
      {/* sous la pluie : projecteur de travail sur le point de frappe et le banc */}
      {h.pluie > 0.05 && (
        <>
          <Faisceau p={[BANC[0] + 2, 26, BANC[2] + 6]} dir={[-0.1, -1, -0.25]} long={27} rayon={7} c="#DDE6FF" o={0.06 * h.pluie} />
          <Tache p={[BANC[0] - 0.5, 0.07, BANC[2] + 3.5]} s={[13, 11]} c="#DDE6FF" o={0.3 * h.pluie} />
          <Lueur p={[BANC[0], 4.0, BANC[2] + 0.3]} s={3.5} c="#DDE6FF" o={0.25 * h.pluie} />
        </>
      )}
      <Pluie T={T} cam={cam} o={h.pluie} />
      {/* fin : grande flaque dorée sur le terrain */}
      {brumeOr > 0.01 && <Tache p={[0, 0.08, 0]} s={[40, 40]} c="#FFC260" o={0.35 * brumeOr} />}
      {/* la silhouette adulte (maillot rouge sombre uni, short vert sombre, brassard blanc) */}
      {s && (
        <group>
          <Avatar p={s.p} ry={s.ry} pose={poseCr(s, T, hBanc)} tenue={T_CR_PORTUGAL_CAPITAINE} emotion={s.act === "assis" ? "triste" : "resolu"} frame={frame} graine={1.7} teinte={teinteCr} echelle={E_CR}>
            {(s.act === "assis" || s.act === "regarde_haut") && (
              <>
                {/* genou gauche bandé (bandage blanc, sobre) */}
                <Bloc p={[0.23, hBanc - 0.04, 0.44]} s={[0.54, 0.34, 0.5]} c="#F2F2EE" t={[0.9, 0.92, 1.0]} />
                <Bloc p={[0.23, hBanc - 0.04, 0.44]} s={[0.56, 0.06, 0.52]} c="#D8D8D4" t={[0.9, 0.92, 1.0]} />
              </>
            )}
          </Avatar>
          <Ombre x={s.p[0]} z={s.p[2]} y={0.08} r={0.9} o={0.4} etire={1.2} />
          {halo > 0 && <Lueur p={[s.p[0], 2.0, s.p[2] + 0.5]} s={4.2} c="#FFD9A0" o={halo} />}
        </group>
      )}
      {b && <Ballon p={b.p} T={T} roule={b.roule} lueur={b.lueur} />}
      {b && b.p[1] < 4 && <Tache p={[b.p[0], 0.08, b.p[2]]} s={[1.4, 1.4]} c="#000000" o={0.45 * Math.max(0, 1 - (b.p[1] - 0.34) / 3)} />}
      {b && b.lueur > 0.05 && <Lueur p={b.p} s={2 + 5 * b.lueur} c="#FFB84A" o={0.32 * Math.min(1, b.lueur)} />}
      {T >= ev.lg_voici && <Faisceau p={[0, 30, 0]} dir={[0, -1, 0]} long={30} rayon={3.6} c="#FFD98A" o={0.1 * k01(T, ev.lg_voici, ev.lg_voici + 1)} />}
    </>
  );
};
export const cielLegende = (e: EtatConte): string => (e.ambiance === "or" ? "#2A1E24" : "#04060E");
void THREE;
