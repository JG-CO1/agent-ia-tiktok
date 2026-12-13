/**
 * Lieu « epoques » — décor dynamique du grand stade générique de nuit. Tout (lumières, foule, trophées, chiffres, valise, avion, pluie,
 * horloge, lumière dorée, ballon) est fonction du temps et des instants clés (histoire.ts), jamais du plan.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { poseDebout } from "../../../../avatar";
import { Ciel, Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { Ballon } from "../../commun/ballon";
import { COUPES, HORLOGE, H_MAT, LM_FIN, MATS, NB_FANTOMES, SPHERES, TUNNEL, VALISE, ballon, fantome, tCoupe, tSphere } from "./histoire";
import { stade } from "./monde";
import { Bloc, Chiffre, CielDeg, Coupe, GrandeCoupe, Persos, PointsFn, Pluie, SphereOr, texCielDeg, texture, type Retouche } from "./outils";
import { PI, alea, apparait, arc, k01, mel } from "./pure";

type Ev = Record<string, number>;
type P = { e: EtatConte; T: number; frame: number; data: DonneesConte };
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];
const mix = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

/** Humeur lumineuse du stade à l'instant T. */
export function humeur(T: number, ev: Ev) {
  const plein = T >= ev.ep_avant - 0.2 && T < ev.ep_garcon + 1 ? k01(T, ev.ep_avant - 0.05, ev.ep_avant + 0.35) : 0;
  const depart = T >= ev.ep_depart - 0.3 ? 1 : 0;
  const pluie = T >= ev.ep_finales - 0.3 && T < ev.ep_reve + 0.6 ? Math.min(k01(T, ev.ep_finales - 0.3, ev.ep_finales + 0.3), 1 - k01(T, ev.ep_reve - 0.1, ev.ep_reve + 0.6)) : 0;
  const or = k01(T, ev.ep_reve - 0.1, ev.ep_reve + 1.0);
  const nuit: Teinte = [0.42, 0.48, 0.74];
  const froid: Teinte = [0.5, 0.56, 0.74];
  const gris: Teinte = [0.42, 0.45, 0.52];
  const dore: Teinte = [1.08, 0.86, 0.56];
  const plein_: Teinte = [1.0, 1.0, 0.96];
  let sol = nuit;
  if (depart) sol = mix(froid, gris, pluie);
  sol = mix(sol, plein_, plein);
  sol = mix(sol, dore, or);
  return { plein, pluie, or, sol, trib: mul(sol, 0.85) };
}

// ------------------------------------------------------------------ Éléments
const texCadran = () =>
  texture("mep-cadran", 512, 512, (c) => {
    c.clearRect(0, 0, 512, 512);
    c.fillStyle = "#F4EEDC";
    c.beginPath();
    c.arc(256, 256, 240, 0, PI * 2);
    c.fill();
    c.lineWidth = 18;
    c.strokeStyle = "#1A2238";
    c.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * PI * 2;
      const long = i % 5 === 0 ? 46 : 18;
      c.lineWidth = i % 5 === 0 ? 14 : 5;
      c.beginPath();
      c.moveTo(256 + Math.cos(a) * 210, 256 + Math.sin(a) * 210);
      c.lineTo(256 + Math.cos(a) * (210 - long), 256 + Math.sin(a) * (210 - long));
      c.stroke();
    }
  });
const Horloge: React.FC<{ T: number; ev: Ev; lum: number }> = ({ T, ev, lum }) => {
  const vite = k01(T, ev.ep_patience - 0.1, ev.ep_reve + 0.4);
  const aMin = -(T * 0.08 + vite * 26 + 1.2);
  const aH = aMin / 12 - 2.1;
  const r = 6.2;
  const c = new THREE.Color("#FFFFFF").multiplyScalar(0.35 + 0.75 * lum);
  return (
    <group position={HORLOGE}>
      <mesh>
        <circleGeometry args={[r, 48]} />
        <meshBasicMaterial map={texCadran()} color={c} transparent toneMapped={false} />
      </mesh>
      <group rotation={[0, 0, aH]} position={[0, 0, 0.08]}>
        <Bloc p={[0, r * 0.26, 0]} s={[0.5, r * 0.56, 0.1]} c="#141A2C" brut />
      </group>
      <group rotation={[0, 0, aMin]} position={[0, 0, 0.14]}>
        <Bloc p={[0, r * 0.38, 0]} s={[0.32, r * 0.8, 0.1]} c="#141A2C" brut />
      </group>
      <Bloc p={[0, 0, 0.2]} s={[0.7, 0.7, 0.1]} c="#B5332E" brut />
      {lum > 0.05 && <Lueur p={[0, 0, 0.6]} s={r * 3.2} c="#FFF0D0" o={0.22 * lum} />}
    </group>
  );
};
/** Valise en blocs (cuir brun, sangles, poignée). */
const Valise: React.FC<{ p: V3; t: Teinte }> = ({ p, t }) => (
  <group position={p} rotation={[0, 0.35, 0]}>
    <Bloc p={[0, 0.95, 0]} s={[2.4, 1.7, 0.9]} c="#7A4A2A" t={t} />
    <Bloc p={[0, 0.95, 0]} s={[2.46, 0.16, 0.96]} c="#4A2C18" t={t} />
    {[-0.7, 0.7].map((x) => <Bloc key={x} p={[x, 0.95, 0]} s={[0.16, 1.76, 0.96]} c="#C9A46A" t={t} />)}
    <Bloc p={[0, 2.0, 0]} s={[0.9, 0.16, 0.2]} c="#3A2416" t={t} />
    {[-0.4, 0.4].map((x) => <Bloc key={x} p={[x, 1.88, 0]} s={[0.14, 0.24, 0.16]} c="#3A2416" t={t} />)}
    {[-1.0, 1.0].map((x) => <Bloc key={x} p={[x, 0.06, 0.3]} s={[0.18, 0.12, 0.18]} c="#222" t={t} />)}
  </group>
);
/** Avion de ligne en blocs, au loin, avec feux clignotants et traînée. */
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
const NUIT = () => texCielDeg("nuit", ["#01030A", "#050A1C", "#0C1634", "#1A2648"]);
const FROID = () => texCielDeg("froid", ["#0A0E18", "#1A2232", "#33405A", "#4A5670"]);
const AUBE = () => texCielDeg("or", ["#0A0A1E", "#3A2A48", "#B8743A", "#F2B65A"]);

// ------------------------------------------------------------------ Monde
export const MondeEpoques: React.FC<P> = ({ e, T, frame, data }) => {
  const z = stade();
  const ev = data.ev as Ev;
  const h = humeur(T, ev);
  const cam = e.cam.pos;
  const b = ballon(T, ev);
  const trophees = T < ev.ep_garcon + 0.6;
  const nuitTrophees = T < ev.ep_avant;
  // projecteurs : allumés pour « les stades pleins », puis dorés pour le rêve
  const proj = Math.max(h.plein, h.or * 0.9);
  const tunnelLum = 0.7 + 0.3 * h.plein;
  const balayage = T < ev.ep_avant ? 1 : T >= ev.ep_nom - 0.5 && T < ev.ep_depart ? 0.6 : 0;
  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    if (id !== "epoques.lm") return { cache: true };
    if (t < ev.ep_nom - 0.45) return { cache: true };
    if (t >= ev.ep_depart - 0.05 && t < ev.ep_reve - 0.1) return { cache: true };
    if (t >= ev.ep_reve - 0.1) {
      const leve = k01(t, ev.ep_reve, ev.ep_reve + 1.2);
      return { p: LM_FIN, ry: PI, pose: { ...poseDebout(t, 2), tete: [0, -0.35 * leve] }, teinte: mix([0.2, 0.18, 0.2], [1.05, 0.82, 0.55], leve), emotion: "apaise", ombre: true };
    }
    const op = k01(t, ev.ep_nom - 0.45, ev.ep_nom + 0.7);
    // contre-jour : sombre dans le tunnel, se révèle un peu en sortant
    const a = data.acteur(id, t);
    const zz = a ? a.p[2] : 37;
    const rev = 1 - k01(zz, 24, 34);
    return { teinte: mix([0.1, 0.1, 0.14], [0.55, 0.58, 0.78], rev), opacite: op < 0.99 ? op : undefined, emotion: "resolu", ombre: zz < 31, halo: zz > 30 ? ["#FFD9A0", 3.4, 0.35 * op] : undefined };
  };
  const tsol = h.sol;
  return (
    <>
      <CielDeg cam={cam} tex={h.or > 0.5 ? AUBE() : h.pluie > 0.3 || (T >= ev.ep_depart && T < ev.ep_reve) ? FROID() : NUIT()} />
      {h.or < 0.5 && h.pluie < 0.3 && <Ciel etoiles />}
      <Zone g={z.sol} t={tsol} />
      <Zone g={z.tribunes} t={mul(h.trib, 0.95)} />
      <Zone g={z.sieges} t={mul(h.trib, 1.05)} />
      <Zone g={z.struct} t={mul(h.trib, 0.9)} />
      <Zone g={z.poteaux} t={mix([0.7, 0.74, 0.9], [1.1, 1.05, 1.0], Math.max(h.plein, h.or))} />
      <Zone g={z.filet} t={mix([0.55, 0.6, 0.8], [1.0, 1.0, 1.0], Math.max(h.plein, h.or))} />
      <Zone g={z.tunnel} t={[0.75, 0.62, 0.5]} />
      <Zone g={z.ecran} t={mix([0.45, 0.5, 0.7], [1.3, 1.2, 1.05], proj)} />
      {h.plein > 0.02 && <Zone g={z.foule} t={mul([0.85, 0.85, 0.9], h.plein)} />}
      {/* lumière chaude au fond du tunnel (la rue, l'enfance) */}
      <mesh position={[0, TUNNEL.h / 2, TUNNEL.z1 - 0.4]} rotation={[0, PI, 0]}>
        <planeGeometry args={[TUNNEL.l * 2, TUNNEL.h]} />
        <meshBasicMaterial color="#FFE2A8" toneMapped={false} fog={false} />
      </mesh>
      <Lueur p={[0, 3.2, TUNNEL.z1 - 2]} s={14} c="#FFC870" o={0.55 * tunnelLum} />
      <Lueur p={[0, 3.0, TUNNEL.z0 + 0.4]} s={9} c="#FFC870" o={0.28 * tunnelLum} />
      <Tache p={[0, 0.06, TUNNEL.z0 - 3]} s={[10, 9]} c="#FFC870" o={0.28 * tunnelLum} />
      {/* projecteurs des quatre mâts */}
      {MATS.map((m, i) => {
        const tete: V3 = [m[0] * 0.97, H_MAT + 2.0, m[2] * 0.97];
        const col = h.or > 0.3 ? "#FFC86A" : "#EEF2FF";
        return (
          <group key={i}>
            <Lueur p={tete} s={10 + 12 * proj} c={col} o={0.2 + 0.7 * proj} />
            {proj > 0.02 && <Faisceau p={tete} dir={[-m[0] * 0.9, -H_MAT, -m[2] * 0.9]} long={92} rayon={22} c={col} o={0.05 * proj} />}
          </group>
        );
      })}
      {/* faisceaux qui balaient le stade vide (brume) */}
      {balayage > 0 &&
        [0, 1, 2].map((i) => {
          const m = MATS[[0, 1, 3][i]];
          const tete: V3 = [m[0] * 0.97, H_MAT + 2.0, m[2] * 0.97];
          const cx = Math.sin(T * 0.22 + i * 2.1) * 26;
          const cz = Math.cos(T * 0.17 + i * 1.3) * 16;
          return <Faisceau key={i} p={tete} dir={[cx - tete[0], -tete[1], cz - tete[2]]} long={100} rayon={7} c="#BFD0FF" o={0.05 * balayage} />;
        })}
      {/* poursuite sur le ballon (nuit) */}
      {b && T < ev.ep_avant && (
        <>
          <Faisceau p={[b.p[0], 38, b.p[2]]} dir={[0, -1, 0]} long={38} rayon={5.5} c="#FFE6B8" o={0.06} />
          <Tache p={[b.p[0], 0.07, b.p[2]]} s={[11, 11]} c="#FFE2B0" o={0.5} />
        </>
      )}
      {/* huit sphères dorées sur un long socle */}
      {trophees && (
        <>
          <Bloc p={[0, 0.25, SPHERES[0][2]]} s={[25, 0.5, 2.6]} c="#151A26" t={h.trib} />
          {SPHERES.map((p, i) => {
            const a = k01(T, tSphere(ev, i), tSphere(ev, i) + 0.2);
            return (
              <group key={`s${i}`}>
                <SphereOr p={[p[0], 0.5, p[2]]} allume={a} t={h.trib} T={T + i} />
                {a > 0.05 && nuitTrophees && <Faisceau p={[p[0], 22, p[2]]} dir={[0, -1, 0]} long={21} rayon={1.8} c="#FFD27A" o={0.08 * a} />}
                {a > 0.05 && <Tache p={[p[0], 0.56, p[2]]} s={[4.4, 4.4]} c="#FFCC66" o={0.5 * a} />}
              </group>
            );
          })}
          {T >= ev.ep_coupes - 0.1 && COUPES.map((p, i) => {
            const a = k01(T, tCoupe(ev, i), tCoupe(ev, i) + 0.18);
            return (
              <group key={`c${i}`}>
                <Coupe p={p} allume={a} t={h.trib} echelle={1.1} />
                {a > 0.05 && nuitTrophees && <Faisceau p={[p[0], 22, p[2]]} dir={[0, -1, 0]} long={21.5} rayon={2.2} c="#FFD27A" o={0.08 * a} />}
                {a > 0.05 && <Tache p={[p[0], 0.07, p[2]]} s={[7, 7]} c="#FFCC66" o={0.45 * a} />}
              </group>
            );
          })}
          <Chiffre texte="8" p={[0, 6.6, SPHERES[0][2] - 0.5]} h={4.2} o={apparait(T, tSphere(ev, 7) + 0.15, ev.ep_coupes + 0.4, 0.35)} />
          <Chiffre texte="4" p={[0, 7.0, COUPES[0][2] + 0.5]} h={4.2} o={apparait(T, ev.ep_quatre + 0.35, ev.ep_cdm, 0.25)} />
        </>
      )}
      {/* grande coupe stylisée qui monte du sol (« il a soulevé… ») */}
      {T >= ev.ep_cdm - 0.3 && T < ev.ep_avant && (
        <>
          <GrandeCoupe p={[0, mel(-7.4, 0, k01(T, ev.ep_cdm - 0.2, ev.ep_cdm + 0.9)), 19]} allume={k01(T, ev.ep_cdm + 0.2, ev.ep_cdm + 0.9)} T={T} echelle={1.85} />
          <Faisceau p={[0, 30, 19]} dir={[0, -1, 0]} long={30} rayon={3.4} c="#FFD98A" o={0.1 * k01(T, ev.ep_cdm, ev.ep_cdm + 0.6)} />
          <Tache p={[0, 0.07, 19]} s={[9, 9]} c="#FFCC66" o={0.5 * k01(T, ev.ep_cdm, ev.ep_cdm + 0.6)} />
        </>
      )}
      {/* le « 91 » : une pluie de ballons dorés dans le filet est */}
      {T >= ev.ep_91 - 0.2 && T < ev.ep_avant &&
        Array.from({ length: NB_FANTOMES }, (_, i) => {
          const f = fantome(i, ev);
          const k = (T - f.t0) / 0.7;
          if (k < 0 || k > 1.6) return null;
          const p = k < 1 ? arc(f.a, f.b, f.h, k) : f.b;
          const o = k < 1 ? 0.85 : Math.max(0, 1 - (k - 1) / 0.6) * 0.85;
          return <Ballon key={i} p={p} T={T} roule={2} lueur={1} opacite={o} />;
        })}
      <Chiffre texte="91" p={[40, 10.5, 0]} h={6.5} o={apparait(T, ev.ep_91 + 0.1, ev.ep_avant, 0.35)} s={1 + 0.15 * (1 - k01(T, ev.ep_91 + 0.1, ev.ep_91 + 0.7))} />
      {T >= ev.ep_91 && T < ev.ep_avant && <Lueur p={[41, 2, 0]} s={22} c="#FFC24A" o={0.35 * k01(T, ev.ep_91, ev.ep_91 + 0.5)} />}
      {/* flashs dans les tribunes pleines */}
      {h.plein > 0.1 && (
        <PointsFn n={140} T={T} taille={1.6} couleur="#FFFFFF" opacite={0.95 * h.plein} fn={(i, t, o) => {
          const ph = (t * (1.3 + alea(i + 3) * 1.4) + alea(i * 7.1)) % 1;
          if (ph > 0.08) return false;
          const r = 1 + Math.floor(alea(i * 1.3) * 14);
          const cote = Math.floor(alea(i * 2.9) * 4);
          const hx = 46 + r * 1.7;
          const hz = 32 + r * 1.7;
          const u = alea(i * 4.7) * 2 - 1;
          o[1] = (r + 1) * 1.05 + 1.6;
          if (cote < 2) {
            o[0] = u * hx;
            o[2] = cote ? hz : -hz;
          } else {
            o[2] = u * hz;
            o[0] = cote === 2 ? hx : -hx;
          }
          return true;
        }} />
      )}
      {/* poussière dans les faisceaux (nuit), particules dorées (rêve) */}
      <PointsFn n={220} T={T} taille={0.22} couleur={h.or > 0.3 ? "#FFD27A" : "#D8E2FF"} opacite={0.55 + 0.35 * h.or} fn={(i, t, o) => {
        const a = alea(i) * PI * 2;
        const r = Math.sqrt(alea(i + 40)) * (h.or > 0.3 ? 20 : 30);
        o[0] = Math.cos(a + t * 0.03) * r;
        o[2] = Math.sin(a + t * 0.03) * r;
        o[1] = (((alea(i + 90) * 26 + t * (0.25 + alea(i + 7) * 0.4) * (1 + 2 * h.or)) % 26) + 26) % 26;
        return true;
      }} />
      {/* départ : la valise ; l'avion traverse le ciel */}
      {T >= ev.ep_depart - 0.3 && T < ev.ep_reve && (
        <>
          <Valise p={VALISE} t={mix([0.6, 0.62, 0.8], [0.5, 0.52, 0.6], h.pluie)} />
          <Faisceau p={[VALISE[0], 34, VALISE[2]]} dir={[0, -1, 0]} long={34} rayon={4.8} c="#DDE6FF" o={0.05 * (1 - h.pluie * 0.5)} />
          <Tache p={[VALISE[0] + 1, 0.07, VALISE[2]]} s={[10, 10]} c="#DDE6FF" o={0.38} />
        </>
      )}
      {T >= ev.ep_depart - 0.2 && T < ev.ep_finales + 2.2 && (() => {
        const k = (T - (ev.ep_depart - 0.2)) / (ev.ep_finales + 2.2 - (ev.ep_depart - 0.2));
        const p: V3 = [mel(-150, 150, k), mel(52, 60, k), mel(-95, -70, k)];
        const ry = Math.atan2(300, 25) + PI;
        return (
          <>
            <Avion p={p} ry={ry} T={T} />
            <PointsFn n={60} T={T} taille={3.2} couleur="#E8EEFF" opacite={0.45} additif={false} fn={(i, _t, o) => {
              const kk = k - (i / 60) * 0.35;
              if (kk < 0) return false;
              o[0] = mel(-150, 150, kk) - 6;
              o[1] = mel(52, 60, kk) + 0.3;
              o[2] = mel(-95, -70, kk);
              return true;
            }} />
          </>
        );
      })()}
      <Horloge T={T} ev={ev} lum={T >= ev.ep_depart - 0.3 ? 1 - 0.4 * h.or : 0.15} />
      <Pluie T={T} cam={cam} o={h.pluie} />
      {/* rêve : grande flaque dorée sur le terrain */}
      {h.or > 0.01 && <Tache p={[0, 0.08, 0]} s={[40, 40]} c="#FFC260" o={0.35 * h.or} />}
      <Persos lieu="epoques" data={data} T={T} frame={frame} cam={cam} teinte={() => tsol} retouche={retouche} />
      {b && <Ballon p={b.p} T={T} roule={b.roule} lueur={b.lueur} />}
      {b && <Tache p={[b.p[0], 0.08, b.p[2]]} s={[1.4, 1.4]} c="#000000" o={0.45 * Math.max(0, 1 - (b.p[1] - 0.34) / 3)} />}
      {b && b.lueur > 0.05 && <Lueur p={b.p} s={2 + 5 * b.lueur} c="#FFB84A" o={0.3 * Math.min(1, b.lueur)} />}
    </>
  );
};
export const cielEpoques = (e: EtatConte): string => (e.ambiance === "or" ? "#2A1E24" : "#04060E");
