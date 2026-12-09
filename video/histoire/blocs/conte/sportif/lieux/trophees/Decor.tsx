/**
 * Lieu « trophees » — sept décors posés très loin les uns des autres (décalage en x, voir OFFS) ; seul celui où se trouve la caméra est dessiné :
 *   draft    scène, rideaux, panneau « DRAFT 1984 », trois pupitres numérotés dont la plaque s'allume (3, puis 1, puis 2), faisceaux sur les silhouettes
 *   salle    salle des trophées : six socles, douze objets (coupes et trophées de MVP) qui apparaissent par paires, panneau du palmarès (cartes chiffrées), question finale
 *   hof      Hall of Fame 2009 : bandeau doré, rideau rouge qui s'ouvre sur une grande plaque de bronze sans nom lisible, public en silhouettes, flashs
 *   urbain, plage, neige, toit   quatre terrains de quartier du monde (héritage) : enfants qui dribblent et tirent au panier
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { C, OFFS, PANNEAU, SOCLE_H, SOCLE_Z, SOCLES_X, PUPITRES, RIM_V, construireDraft, construireHof, construireNeige, construirePlage, construireSalle, construireToit, construireUrbain, decorDe, type Decor, type ZonesVignette } from "./monde";
import { Incrust, PointsFn, Persos, alea, k01 } from "./outils";
import { Ballon, allumagePupitre, etatKid, retoucheTrophees } from "./persos";
import { KIDS, type Vignette } from "./histoire";
import { CARTES, texAnnee, texBandeauHof, texCarte, texPanneauDraft, texPlaque, texPoint, texQuestion, texVoile, type Carte } from "./toile";
import { R_BALLE } from "../../../../ville/lieux";

type Ev = Record<string, number>;

// ================================================================== draft 1984
const DraftDecor: React.FC<{ T: number; ev: Ev }> = ({ T, ev }) => {
  const z = useMemo(() => construireDraft(), []);
  return (
    <>
      <Zone g={z.salle} t={[1.0, 1.0, 1.12]} />
      <Zone g={z.public} t={[0.85, 0.85, 1.05]} />
      <Zone g={z.pupitres} t={[1.05, 1.0, 1.0]} />
      <Zone g={z.rideaux} t={[1.0, 1.0, 1.08]} />
      <Zone g={z.rampe} t={[2.2, 2.1, 1.8]} />
      <mesh position={[0, 15.5, -12.88]}>
        <planeGeometry args={[16.4, 8.2]} />
        <meshBasicMaterial map={texPanneauDraft()} transparent toneMapped={false} />
      </mesh>
      <Lueur p={[0, 14, -10]} s={26} c="#8EA0FF" o={0.16} />
      <Lueur p={[0, 6, -4]} s={34} c="#FFD9A0" o={0.1} />
      <Tache p={[0, 1.03, -4]} s={[44, 18]} c="#FFD9A0" o={0.12} />
      {PUPITRES.map((p, i) => {
        const n = i + 1;
        const tl = allumagePupitre(ev, n);
        const lit = k01(T, tl, tl + 0.35);
        const eclair = Math.max(0, 1 - (T - tl) / 0.7);
        return (
          <React.Fragment key={n}>
            <mesh position={[p[0], p[1] + 0.55, p[2] + 0.93]}>
              <planeGeometry args={[0.95, 0.95]} />
              <meshBasicMaterial map={texPlaque(n, false)} transparent opacity={1 - lit} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh position={[p[0], p[1] + 0.55, p[2] + 0.94]}>
              <planeGeometry args={[0.95, 0.95]} />
              <meshBasicMaterial map={texPlaque(n, true)} transparent opacity={lit} depthWrite={false} toneMapped={false} />
            </mesh>
            {lit > 0.01 && (
              <>
                <Faisceau p={[p[0], 25, p[2] - 1.6]} dir={[0, -1, 0.07]} long={24.5} rayon={3.6} c="#FFE9B0" o={0.17 * lit} />
                <Lueur p={[p[0], 5.2, p[2] - 2.0]} s={9} c="#FFE2A0" o={0.34 * lit} />
                <Lueur p={[p[0], 2.4, p[2] + 1.2]} s={5 + 8 * eclair} c="#FFF4C8" o={0.5 * lit + 0.5 * eclair} />
                <Tache p={[p[0], 1.04, p[2] - 2]} s={[9, 9]} c="#FFE2A0" o={0.38 * lit} />
              </>
            )}
          </React.Fragment>
        );
      })}
      {/* flashs de photographes devant la scène */}
      {Array.from({ length: 14 }, (_, i) => {
        const f = (((T * (0.7 + alea(i) * 0.7) + alea(i * 3) * 10) % 1) + 1) % 1;
        if (f > 0.06) return null;
        return <Lueur key={i} p={[-26 + alea(i * 7) * 52, 2.4 + alea(i * 5) * 1.2, 5.5 + alea(i * 11) * 2]} s={3 * (1 - f * 9)} c="#FFFFFF" o={0.9} />;
      })}
    </>
  );
};

// ================================================================== salle des trophées
const pop = (T: number, t: number, d = 0.5) => {
  const u = (T - t) / d;
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const v = u - 1;
  return 1 + 2.7 * v * v * v + 1.7 * v * v;
};
const OBJETS: Array<{ k: number; mvp: boolean; x: number }> = SOCLES_X.flatMap((x, k) => [
  { k, mvp: false, x: x - 1.25 },
  { k, mvp: true, x: x + 1.25 },
]);

const SalleDecor: React.FC<{ e: EtatConte; T: number; ev: Ev }> = ({ e, T, ev }) => {
  const z = useMemo(() => construireSalle(), []);
  const temps = (o: { k: number; mvp: boolean }) => (o.mvp ? ev.trophees_mvp : ev.trophees_coupes) + 0.26 * o.k;
  const nbVus = OBJETS.filter((o) => T >= temps(o)).length;

  // ---------- panneau du palmarès (cartes chiffrées)
  const tCartes = [ev.trophees_pal, ev.trophees_c_titres, ev.trophees_c_mvpf, ev.trophees_c_mvps, ev.trophees_c_marq, ev.trophees_c_allstar, ev.trophees_c_def, ev.trophees_c_moy];
  const P = PANNEAU;
  const sink = k01(T, ev.trophees_pal_fin, ev.trophees_pal_fin + 0.8);
  const apparait = k01(T, ev.trophees_pal - 0.4, ev.trophees_pal + 0.3);
  const panneauVisible = T >= ev.trophees_pal - 0.45 && T < ev.trophees_pal_fin + 0.9;

  // ---------- question finale (collée à la caméra)
  const q = k01(T, ev.trophees_q, ev.trophees_q + 0.5);
  const annee = (a: string, t: number, x: number) => {
    const o = k01(T, t, t + 0.2);
    const gros = 1 + 0.28 * (1 - k01(T, t, t + 0.4));
    const encore = T < t + 1.2 || (a === "1998" && T >= t);
    const nouveau = Math.max(...[ev.trophees_a1982, ev.trophees_a1995, ev.trophees_a1998].filter((v) => T >= v)) === t;
    return <Incrust key={a} e={e} tex={texAnnee(a)} x={x} y={-0.075} w={0.235 * gros} h={0.235 * gros * (320 / 768) * (16 / 9)} o={o} couleur={nouveau && encore ? "#FFD54A" : "#FFFFFF"} />;
  };

  return (
    <>
      <Zone g={z.salle} t={[1.0, 1.0, 1.12]} />
      <Zone g={z.or} t={[1.25, 1.15, 0.85]} />
      {[-18, 0, 18].map((x) => [-14, 2].map((zz) => <Lueur key={`${x}_${zz}`} p={[x, 17.4, zz]} s={13} c="#FFE0A0" o={0.3} />))}
      <Lueur p={[0, 9, -20]} s={40} c="#8EA0FF" o={0.09} />
      <Tache p={[0, 0.06, -6]} s={[60, 50]} c="#FFE9C0" o={0.1} />

      {/* ---------- douze objets : paire par socle (une coupe, un trophée de MVP) */}
      {OBJETS.map((o, i) => {
        const t = temps(o);
        const s = pop(T, t) * 1.2;
        if (s <= 0.001) return null;
        const burst = Math.max(0, 1 - (T - t) / 0.8);
        return (
          <React.Fragment key={i}>
            <group position={[o.x, SOCLE_H + 0.28, SOCLE_Z]} scale={s} rotation={[0, Math.sin(T * 0.8 + i) * 0.12, 0]}>
              <Zone g={o.mvp ? z.mvp : z.coupe} t={o.mvp ? [1.45, 1.3, 0.85] : [1.4, 1.25, 0.82]} />
            </group>
            <Lueur p={[o.x, SOCLE_H + 2.1, SOCLE_Z + 0.8]} s={3.4 + 6 * burst} c="#FFE08A" o={0.28 + 0.6 * burst} />
          </React.Fragment>
        );
      })}
      {SOCLES_X.map((x, k) => {
        const n = OBJETS.filter((o) => o.k === k && T >= temps(o)).length;
        return n > 0 ? <Faisceau key={x} p={[x, 20.2, SOCLE_Z + 1.2]} dir={[0, -1, -0.02]} long={17.5} rayon={2.9} c="#FFE9B0" o={0.07 + 0.06 * n} /> : null;
      })}
      {nbVus > 0 && (
        <PointsFn n={144} T={T} taille={0.5} couleur="#FFE9A0" opacite={0.95} fn={(i, t, out) => {
          const o = OBJETS[i % 12];
          const dt = t - temps(o);
          if (dt < 0 || dt > 1.0) return false;
          const j = Math.floor(i / 12);
          const a = (j / 12) * Math.PI * 2 + alea(i) * 0.5;
          const r = 0.4 + dt * (2.4 + alea(i * 3) * 1.6);
          out[0] = o.x + Math.cos(a) * r;
          out[1] = SOCLE_H + 2.0 + Math.sin(a) * r * 0.9 - dt * dt * 1.2;
          out[2] = SOCLE_Z + 0.6 + (alea(i * 7) - 0.5) * 1.2;
          return true;
        }} />
      )}

      {/* ---------- panneau du palmarès : une carte à la fois */}
      {panneauVisible && (
        <group position={[0, -14 * sink, 0]} scale={[0.55 + 0.45 * apparait, 0.55 + 0.45 * apparait, 1]}>
          <group>
            <Zone g={z.panneau} t={[1.1, 1.05, 0.95]} />
            {CARTES.map((k: Carte, i) => {
              const t = tCartes[i];
              const tn = i + 1 < tCartes.length ? tCartes[i + 1] : 1e9;
              const o = k01(T, t, t + 0.22) * (1 - k01(T, tn - 0.04, tn + 0.18));
              if (o < 0.004) return null;
              const pop2 = 1 + 0.05 * (1 - k01(T, t, t + 0.35));
              return (
                <mesh key={k} position={[P.c[0], P.c[1], P.c[2] + 0.14]} scale={[pop2, pop2, 1]}>
                  <planeGeometry args={[P.W, P.H]} />
                  <meshBasicMaterial map={texCarte(k)} transparent opacity={o * (1 - sink)} depthWrite={false} toneMapped={false} />
                </mesh>
              );
            })}
          </group>
        </group>
      )}
      {panneauVisible && <Lueur p={[0, P.c[1], P.c[2] + 4]} s={28} c="#9FB0FF" o={0.12 * (1 - sink)} />}

      {/* ---------- dernier plan : question et trois années (au-dessus de la zone des sous-titres) */}
      {q > 0.003 && (
        <>
          <Incrust e={e} tex={texVoile()} x={0} y={0.14} w={1.02} h={0.74} o={0.9 * q} />
          <Incrust e={e} tex={texQuestion()} x={0} y={0.215} w={0.9 * (0.97 + 0.03 * q)} h={0.9 * (540 / 2048) * (16 / 9) * (0.97 + 0.03 * q)} o={q} />
          {annee("1982", ev.trophees_a1982, -0.265)}
          {annee("1995", ev.trophees_a1995, 0)}
          {annee("1998", ev.trophees_a1998, 0.265)}
          <Incrust e={e} tex={texPoint()} x={-0.1325} y={-0.075} w={0.07} h={0.07 * (320 / 256) * (16 / 9)} o={k01(T, ev.trophees_a1995, ev.trophees_a1995 + 0.2)} />
          <Incrust e={e} tex={texPoint()} x={0.1325} y={-0.075} w={0.07} h={0.07 * (320 / 256) * (16 / 9)} o={k01(T, ev.trophees_a1998, ev.trophees_a1998 + 0.2)} />
        </>
      )}
    </>
  );
};

// ================================================================== Hall of Fame 2009
const FLASHS_HOF: V3[] = Array.from({ length: 18 }, (_, i) => [-22 + alea(i * 7) * 44, 3.4 + alea(i * 3) * 1.5, 9 + alea(i * 5) * 18] as V3);
const HofDecor: React.FC<{ T: number; ev: Ev }> = ({ T, ev }) => {
  const z = useMemo(() => construireHof(), []);
  const ouv = k01(T, ev.trophees_rideau, ev.trophees_rideau + 1.5);
  const eclat = k01(T, ev.trophees_rideau + 0.4, ev.trophees_rideau + 1.8);
  return (
    <>
      <Zone g={z.salle} t={[1.0, 1.0, 1.1]} />
      <Zone g={z.or} t={[1.3, 1.18, 0.85]} />
      <Zone g={z.public} t={[0.9, 0.9, 1.05]} />
      <Zone g={z.plaque} t={[1.0 + 0.5 * eclat, 1.0 + 0.4 * eclat, 1.0 + 0.1 * eclat]} />
      <mesh position={[0, 21, -11.4]}>
        <planeGeometry args={[12, 4]} />
        <meshBasicMaterial map={texBandeauHof()} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* rideau : deux pans qui s'écartent */}
      <group position={[-7.6 * ouv, 1.06, -12.2]}>
        <Zone g={z.rideau} t={[1.0, 1.0, 1.0]} />
      </group>
      <group position={[7.6 * ouv, 1.06, -12.2]} rotation={[0, Math.PI, 0]}>
        <Zone g={z.rideau} t={[1.0, 1.0, 1.0]} />
      </group>
      <Lueur p={[0, 11, -12]} s={22 + 10 * eclat} c="#FFD98A" o={0.1 + 0.3 * eclat} />
      <Faisceau p={[0, 26, -2]} dir={[0, -1, -0.1]} long={25} rayon={4.4} c="#FFE9B0" o={0.12} />
      <Faisceau p={[-9, 26, -6]} dir={[0.2, -1, -0.3]} long={25} rayon={3} c="#FFD9A0" o={0.07} />
      <Faisceau p={[9, 26, -6]} dir={[-0.2, -1, -0.3]} long={25} rayon={3} c="#FFD9A0" o={0.07} />
      <Tache p={[0, 1.08, -4]} s={[26, 16]} c="#FFE2A0" o={0.3} />
      {[-24, -12, 12, 24].map((x) => <Lueur key={x} p={[x, 22, -10]} s={10} c="#FFE0A0" o={0.3} />)}
      {FLASHS_HOF.map((p, i) => {
        const f = (((T * (0.6 + alea(i) * 0.7) + alea(i * 3) * 10) % 1) + 1) % 1;
        if (f > 0.05) return null;
        return <Lueur key={i} p={p} s={3.2 * (1 - f * 10)} c="#FFFFFF" o={0.9} />;
      })}
    </>
  );
};

// ================================================================== terrains de quartier
type DessinVig = { build: () => ZonesVignette; tint: { sol: Teinte; decor: Teinte; paniers: Teinte; vif: Teinte } };
const VIG: Record<Vignette, DessinVig> = {
  urbain: { build: construireUrbain, tint: { sol: [1.08, 1.0, 0.95], decor: [1.1, 1.0, 0.92], paniers: [1.1, 1.1, 1.1], vif: [1.6, 1.5, 1.2] } },
  plage: { build: construirePlage, tint: { sol: [1.15, 1.1, 1.0], decor: [1.12, 1.1, 1.05], paniers: [1.12, 1.1, 1.05], vif: [1.5, 1.45, 1.2] } },
  neige: { build: construireNeige, tint: { sol: [1.1, 1.12, 1.2], decor: [1.1, 1.12, 1.18], paniers: [1.1, 1.1, 1.15], vif: [1.7, 1.5, 1.1] } },
  toit: { build: construireToit, tint: { sol: [0.95, 0.9, 1.15], decor: [0.95, 0.88, 1.15], paniers: [1.0, 0.95, 1.15], vif: [1.8, 1.5, 1.3] } },
};

const VignetteDecor: React.FC<{ vig: Vignette; T: number; data: DonneesConte }> = ({ vig, T, data }) => {
  const d = VIG[vig];
  const z = useMemo(() => d.build(), [vig]);
  const kids = KIDS.filter((k) => k.vig === vig && k.kind !== "fete");
  const hoop: V3 = [RIM_V[0], RIM_V[1], RIM_V[2]];
  return (
    <>
      <Zone g={z.sol} t={d.tint.sol} />
      <Zone g={z.decor} t={d.tint.decor} />
      <Zone g={z.paniers} t={d.tint.paniers} />
      <Zone g={z.vif} t={d.tint.vif} />
      {vig === "urbain" && (
        <>
          <Lueur p={[-10.4, 10.6, -9.2]} s={13} c="#FFD9A0" o={0.4} />
          <Lueur p={[-6, 14, -12]} s={50} c="#FFB070" o={0.22} />
          <Tache p={[0, 0.07, 0]} s={[34, 26]} c="#FFD9A0" o={0.14} />
        </>
      )}
      {vig === "plage" && (
        <>
          <Lueur p={[-12, 34, -60]} s={60} c="#FFF2C0" o={0.5} />
          <Tache p={[0, 0.07, 0]} s={[34, 26]} c="#FFF2D0" o={0.18} />
        </>
      )}
      {vig === "neige" && (
        <>
          <Lueur p={[-12, 10.2, 9]} s={12} c="#FFD9A0" o={0.45} />
          <Lueur p={[-28, 3, -8]} s={10} c="#FFC463" o={0.3} />
          <PointsFn n={260} T={T} taille={0.42} couleur="#FFFFFF" opacite={0.95} additif={false} fn={(i, t, out) => {
            const u = (((t * (1.6 + alea(i) * 1.2) + alea(i * 3) * 30) % 30) + 30) % 30;
            out[0] = -30 + alea(i * 5) * 60 + Math.sin(t * 0.8 + i) * 1.4;
            out[1] = 24 - u;
            out[2] = -20 + alea(i * 7) * 50;
            return true;
          }} />
        </>
      )}
      {vig === "toit" && (
        <>
          <Lueur p={[0, 6, 12.8]} s={30} c="#FFC8E0" o={0.25} />
          <Lueur p={[0, 3, -30]} s={80} c="#B07CFF" o={0.2} />
          <Tache p={[0, 0.07, 0]} s={[30, 24]} c="#FFE0B0" o={0.14} />
        </>
      )}
      {kids.map((k) => {
        const s = etatKid(data, k.id, T);
        if (!s || !s.balle) return null;
        const b: V3 = [s.balle[0] - OFFS[vig], s.balle[1], s.balle[2]];
        return (
          <React.Fragment key={k.id}>
            <Ballon p={b} T={T} />
            <Ombre x={b[0]} z={b[2]} y={0.08} r={R_BALLE * (1.1 - Math.min(0.5, b[1] * 0.08))} o={Math.max(0.1, 0.4 - b[1] * 0.05)} />
            {s.swish >= 0 && s.swish < 0.4 && <Lueur p={[hoop[0] - 0.1, hoop[1] - 0.6, 0]} s={3 + 4 * s.swish} c="#FFF6D0" o={0.6 * (1 - s.swish / 0.4)} />}
          </React.Fragment>
        );
      })}
    </>
  );
};

// ================================================================== composition
const CIELS: Record<Decor, string> = { draft: "#0A0E26", salle: "#0A1030", hof: "#120C1E", urbain: "#F0A868", plage: "#7CD0E8", neige: "#C9DAF2", toit: "#2B1B52" };
const TEINTES_PERSO: Record<Decor, Teinte> = {
  draft: [0.95, 0.95, 1.05],
  salle: [1.0, 1.0, 1.06],
  hof: [1.02, 1.0, 1.0],
  urbain: [1.1, 1.0, 0.9],
  plage: [1.1, 1.06, 1.0],
  neige: [1.04, 1.05, 1.12],
  toit: [0.92, 0.86, 1.1],
};

export const MondeTrophees: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const d = decorDe(e.cam.pos[0]);
  const X = OFFS[d];
  return (
    <>
      <group position={[X, 0, 0]}>
        {d === "draft" && <DraftDecor T={T} ev={ev} />}
        {d === "salle" && <SalleDecor e={{ ...e, cam: { ...e.cam, pos: [e.cam.pos[0] - X, e.cam.pos[1], e.cam.pos[2]], look: [e.cam.look[0] - X, e.cam.look[1], e.cam.look[2]] } }} T={T} ev={ev} />}
        {d === "hof" && <HofDecor T={T} ev={ev} />}
        {(d === "urbain" || d === "plage" || d === "neige" || d === "toit") && <VignetteDecor vig={d} T={T} data={data} />}
      </group>
      <Persos lieu="trophees" data={data} T={T} frame={frame} cam={e.cam.pos} teinte={(p) => TEINTES_PERSO[decorDe(p[0])]} retouche={(id, a, tt) => retoucheTrophees(data, id, a, tt)} portee={120} />
    </>
  );
};

export const cielTrophees = (e?: EtatConte) => e?.ciel ?? CIELS[decorDe(e?.cam.pos[0] ?? 0)];
void C;
void THREE;
