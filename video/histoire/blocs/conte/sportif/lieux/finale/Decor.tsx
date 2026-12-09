/**
 * Lieu « finale » — décor dynamique : grande arène (finale 1998, puis arène des Wizards, mêmes volumes, autre palette), bureau du dirigeant (décalé de BUREAU),
 * tableau cubique (scores / horloge / dates), foule en trois états, ballon (cinématique inverse de la main), filet, confettis, flashs d'appareils,
 * six trophées en fondu, faux flou de profondeur (bokeh + avant-plan sombre) pilotés par `e.ambiance` (« bug », « bokeh », « flou »).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import type { Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Faisceau, Lueur, Ombre, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import {
  BUREAU, PAL_98, PAL_WIZ, PX, PY, TABLEAU, construireArene, construireBureau, construireCoupe, construireFoule, type EtatFoule, type Pal, type ZonesArene, type ZonesBureau,
} from "./monde";
import { dessinerBug, dessinerTableau, texDynamique, texPlaque, texture } from "./toile";
import { Incrust, PointsFn, Persos, alea, k01, type Retouche } from "./outils";
import { balle98, balleW, choix98, choixBureau, choixMJ98, choixW, etatTableau98, etatTableauW, RB } from "./jeu";
import { VOL_W } from "./histoire";
import { Bloc } from "../../../../avatar";

type Ev = Record<string, number>;

// ------------------------------------------------------------------ caches de géométrie
const cArene = new Map<string, ZonesArene>();
const arene = (k: "98" | "wiz"): ZonesArene => {
  let z = cArene.get(k);
  if (!z) {
    z = construireArene(k === "98" ? PAL_98 : PAL_WIZ);
    cArene.set(k, z);
  }
  return z;
};
const cFoule = new Map<string, THREE.BufferGeometry[]>();
const foule = (k: "98" | "wiz", etat: EtatFoule): THREE.BufferGeometry[] => {
  const cle = `${k}-${etat}`;
  let g = cFoule.get(cle);
  if (!g) {
    g = construireFoule(k === "98" ? PAL_98 : PAL_WIZ, etat);
    cFoule.set(cle, g);
  }
  return g;
};
let cBureau: ZonesBureau | null = null;
const bureau = () => (cBureau ??= construireBureau());
let cCoupe: THREE.BufferGeometry | null = null;
const coupe = () => (cCoupe ??= construireCoupe());

/** Zone avec opacité (fondu). */
const ZoneO: React.FC<{ g: THREE.BufferGeometry; t: Teinte; o: number }> = ({ g, t, o }) => (
  <mesh geometry={g} renderOrder={5}>
    <meshBasicMaterial vertexColors color={new THREE.Color(t[0], t[1], t[2])} transparent opacity={o} depthWrite={o > 0.95} />
  </mesh>
);
const mul = (t: Teinte, k: number): Teinte => [t[0] * k, t[1] * k, t[2] * k];

// ------------------------------------------------------------------ ballon
const texBalle = () =>
  texture("balle", 128, 64, (c) => {
    c.fillStyle = "#E9701C";
    c.fillRect(0, 0, 128, 64);
    c.strokeStyle = "#1A0E08";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 32);
    c.lineTo(128, 32);
    c.moveTo(32, 0);
    c.lineTo(32, 64);
    c.moveTo(96, 0);
    c.lineTo(96, 64);
    c.stroke();
    c.beginPath();
    c.arc(64, 32, 30, 0, Math.PI * 2);
    c.stroke();
  });
const Ballon: React.FC<{ p: V3; spin: number }> = ({ p, spin }) => (
  <group position={p}>
    <mesh rotation={[spin * 0.7, spin * 0.3, spin]}>
      <sphereGeometry args={[RB * 1.08, 14, 10]} />
      <meshBasicMaterial map={texBalle()} />
    </mesh>
  </group>
);
/** Filet : cylindre ajouré qui se balance après le passage du ballon. */
const Filet: React.FC<{ x: number; tf: number; T: number }> = ({ x, tf, T }) => {
  const tau = T - tf;
  const sw = tau > 0 && tau < 1.0 ? Math.sin(tau * 16) * Math.exp(-tau * 3.4) * 0.3 : 0;
  return (
    <group position={[x, PY - 0.55, 0]} scale={[1 + sw * 0.5, 1 + sw * 0.9, 1 + sw * 0.5]}>
      <mesh>
        <cylinderGeometry args={[0.52, 0.3, 1.1, 10, 3, true]} />
        <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ dossier
export const Dossier: React.FC<{ ouvert?: boolean }> = ({ ouvert }) => (
  <>
    <Bloc p={[0, -0.1, 0]} s={[0.62, 0.5, 0.06]} c="#2E5A9A" />
    {ouvert && <Bloc p={[0, -0.1, 0.05]} s={[0.56, 0.44, 0.03]} c="#F4EEDA" />}
  </>
);

// ------------------------------------------------------------------ foule
const Foule: React.FC<{ pal: "98" | "wiz"; etat: EtatFoule; T: number; k: number }> = ({ pal, etat, T, k }) => {
  const g = foule(pal, etat);
  const t: Teinte = mul([1, 1, 1], k);
  return (
    <>
      {g.map((geo, i) => {
        const y = etat === "bras" ? 0.34 * Math.abs(Math.sin(T * (3.1 + 0.55 * i) + i * 1.7)) : etat === "debout" ? 0.05 * Math.sin(T * 2.1 + i * 1.7) : 0.025 * Math.sin(T * 1.3 + i);
        return (
          <group key={i} position={[0, y, 0]}>
            <Zone g={geo} t={t} />
          </group>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ tableau cubique
const Tableau: React.FC<{ tex: THREE.Texture }> = ({ tex }) => (
  <group position={TABLEAU}>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
        <mesh position={[0, 0, 6.03]}>
          <planeGeometry args={[11.8, 5.9]} />
          <meshBasicMaterial map={tex} toneMapped={false} fog={false} />
        </mesh>
      </group>
    ))}
  </group>
);

// ------------------------------------------------------------------ confettis
const COUL_CONF = ["#F2C230", "#7B4FC0", "#D6252B", "#FFFFFF"];
const Confettis: React.FC<{ T: number; t0: number; n: number; coul: string; idx: number; op: number }> = ({ T, t0, n, coul, idx, op }) => (
  <PointsFn n={n} T={T} taille={0.85} couleur={coul} opacite={0.95 * op} additif={false} fn={(i, t, o) => {
    const s = i + idx * 997;
    const dt = t - t0 - alea(s * 3.3) * 1.2;
    if (dt < 0) return false;
    const vit = 3.0 + alea(s * 1.9) * 3.0;
    const y = 10 + alea(s * 2.7) * 18 - dt * vit;
    o[0] = -26 + alea(s * 7.1) * 52 + Math.sin(dt * (1.2 + alea(s) * 1.5) + s) * 1.4;
    o[2] = -15 + alea(s * 5.3) * 30 + Math.cos(dt * 1.1 + s * 1.7) * 1.2;
    o[1] = Math.max(0.1, y);
    return true;
  }} />
);

// ------------------------------------------------------------------ faux flou de profondeur
const Flou: React.FC<{ e: EtatConte; T: number; bokeh: boolean; avant: boolean }> = ({ e, T, bokeh, avant }) => {
  const h = useMemo(() => halo(), []);
  const cols = ["#FFE6A8", "#FFFFFF", "#B58AE8", "#FFB070", "#FFD24A"];
  return (
    <>
      {bokeh &&
        Array.from({ length: 11 }, (_, i) => (
          <Incrust key={i} e={e} tex={h} x={-0.46 + alea(i * 4.1) * 0.92 + 0.008 * Math.sin(T * 0.4 + i)} y={0.1 + alea(i * 2.3) * 0.34 + 0.006 * Math.sin(T * 0.5 + i * 2)} w={0.07 + alea(i * 9.7) * 0.07} h={(0.07 + alea(i * 9.7) * 0.07) * 1.78} o={0.2 + alea(i * 5.5) * 0.18} couleur={cols[i % cols.length]} additif />
        ))}
      {avant && (
        <>
          <Incrust e={e} tex={h} x={-0.42} y={-0.34} w={0.6} h={0.9} o={0.62} couleur="#05030A" />
          <Incrust e={e} tex={h} x={0.44} y={-0.4} w={0.5} h={0.8} o={0.55} couleur="#05030A" />
        </>
      )}
    </>
  );
};

// ------------------------------------------------------------------ retouche des personnages
const ACTEURS_98 = /^finale\.(mj|ad\d|ch\d|arbitre|bb\d|jb\d|ent\d)$/;
const ACTEURS_W = /^finale\.(mjw|wt\d|wo\d|warb)$/;
const ACTEURS_BUREAU = /^finale\.(mjc|collab)$/;

function retouche(data: DonneesConte, id: string, a: import("../../../../ville/foule").Acteur, T: number, ens: "98" | "wiz" | "bureau"): Retouche {
  const ev = data.ev as Ev;
  const r: Retouche = {};
  const ok = ens === "98" ? ACTEURS_98.test(id) : ens === "wiz" ? ACTEURS_W.test(id) : ACTEURS_BUREAU.test(id);
  if (!ok) {
    r.cache = true;
    return r;
  }
  const c = ens === "98" ? (id === "finale.mj" ? choixMJ98(a, T, ev) : choix98(id, a, T, ev)) : ens === "wiz" ? choixW(id, a, T, ev) : choixBureau(id, a, T, ev);
  if (c) {
    if (c.pose) r.pose = c.pose;
    if (c.emotion) r.emotion = c.emotion;
    if (c.dy) r.dy = c.dy;
  }
  if (ens === "98" && T >= ev.finale_dim0) {
    const f = k01(T, ev.finale_dim0, ev.finale_dim0 + 0.9);
    if (f >= 0.999) r.cache = true;
    else r.opacite = 1 - f;
  }
  if (!r.emotion && a.emotion === "effraye") r.emotion = "resolu";
  if (id === "finale.collab" && T < ev.finale_dossier) r.mainD = <Dossier />;
  return r;
}

// ------------------------------------------------------------------ le monde
export const MondeFinale: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const ev = data.ev as Ev;
  const amb = e.ambiance ?? "";
  const ens: "98" | "wiz" | "bureau" = T < ev.finale_w0 ? "98" : T >= ev.finale_bur0 && T < ev.finale_bur1 ? "bureau" : "wiz";
  const cam = e.cam.pos;
  const persos = (
    <Persos
      lieu="finale"
      data={data}
      T={T}
      frame={frame}
      cam={cam}
      teinte={() => (ens === "98" ? mul([1.02, 1.0, 1.0], 1 - 0.6 * k01(T, ev.finale_dim0, ev.finale_dim0 + 1.0)) : ens === "bureau" ? ([0.95, 1.0, 1.1] as Teinte) : ([0.98, 1.0, 1.05] as Teinte))}
      retouche={(id, a, tt) => retouche(data, id, a, tt, ens)}
    />
  );
  const flou = (amb.includes("bokeh") || amb.includes("flou")) && <Flou e={e} T={T} bokeh={amb.includes("bokeh")} avant={amb.includes("flou")} />;

  if (ens === "bureau") return <Bureau T={T} ev={ev} persos={persos} flou={flou} />;
  if (ens === "98") return <Arene98 e={e} T={T} ev={ev} data={data} persos={persos} flou={flou} bug={amb.includes("bug")} />;
  return <AreneW T={T} ev={ev} data={data} persos={persos} flou={flou} />;
};

// ------------------------------------------------------------------ 1998
const Arene98: React.FC<{ e: EtatConte; T: number; ev: Ev; data: DonneesConte; persos: React.ReactNode; flou: React.ReactNode; bug: boolean }> = ({ e, T, ev, data, persos, flou, bug }) => {
  const z = arene("98");
  const dim = k01(T, ev.finale_dim0, ev.finale_dim0 + 1.0);
  const clair = 1 - 0.86 * dim;
  const etatF: EtatFoule = T < ev.finale_utah ? "assis" : T < ev.finale_filet - 0.15 ? "debout" : "bras";
  const tab = texDynamique("tab98", 1024, 512, etatTableau98(T, ev), dessinerTableau);
  const b = balle98(T, ev, data.acteur);
  const tPasse = T - ev.finale_buzzer;
  const apres = T >= ev.finale_buzzer;
  const joue = T >= ev.finale_filet - 2 && T < ev.finale_filet + 1.6;
  const trophees: [number, string][] = [
    [ev.finale_t1, "1991"], [ev.finale_t2, "1992"], [ev.finale_t3, "1993"], [ev.finale_t4, "1996"], [ev.finale_t5, "1997"], [ev.finale_t6, "1998"],
  ];
  const spots: V3[] = [[-14, 36, -6], [0, 36, 6], [14, 36, -6], [-14, 36, 8], [14, 36, 8]];
  return (
    <>
      <Zone g={z.parquet} t={mul([1.08, 1.0, 0.92], clair)} />
      <Zone g={z.lignes} t={mul([1, 1, 1], clair)} />
      <Zone g={z.tribunes} t={mul([1.0, 0.98, 1.1], clair)} />
      <Zone g={z.coque} t={mul([1, 1, 1], clair)} />
      <Zone g={z.structure} t={mul([1, 1, 1], clair)} />
      <Zone g={z.lumineux} t={mul([1.1, 1.1, 1.1], 1 - 0.45 * dim)} />
      <Zone g={z.bannieres} t={mul([1, 1, 1], clair)} />
      <Zone g={z.tunnel} t={mul([1, 1, 1], clair)} />
      <Foule pal="98" etat={etatF} T={T} k={clair} />
      <Tableau tex={tab} />
      <Filet x={PX} tf={ev.finale_filet} T={T} />
      <Filet x={-PX} tf={9999} T={T} />
      {/* éclairage : flaques sur le parquet, faisceaux depuis les projecteurs, reflets du tableau */}
      {[-14, 0, 14].flatMap((x) => [-6, 6].map((zz) => <Tache key={`${x}${zz}`} p={[x, 0.05, zz]} s={[19, 15]} c="#FFF0CC" o={0.1 * clair} />))}
      <Tache p={[PX - 3, 0.05, 0]} s={[12, 10]} c="#FFE4A0" o={0.16 * clair} />
      <Tache p={[0, 0.06, 0]} s={[12, 12]} c="#7B4FC0" o={0.1 * clair} />
      {spots.map((p, i) => (
        <group key={i}>
          <Lueur p={p} s={7} c="#FFF4D8" o={0.8 * clair} />
          <Faisceau p={p} dir={[(i - 2) * 0.05, -1, 0]} long={36} rayon={6.5} c="#FFF2D0" o={0.04 * clair} />
        </group>
      ))}
      <Lueur p={[TABLEAU[0], TABLEAU[1], TABLEAU[2]]} s={34} c="#FFB84A" o={0.22 * clair} />
      <Lueur p={[PX, PY + 0.4, 0]} s={joue ? 4.2 : 2.6} c="#FFE2A8" o={joue ? 0.6 : 0.3} />
      {/* ballon */}
      {b.visible && (
        <>
          <Ballon p={b.p} spin={b.spin} />
          {b.p[1] < 12 && <Ombre x={b.p[0]} z={b.p[2]} r={0.4} o={0.4} y={0.08} />}
        </>
      )}
      {/* flashs d'appareils dans les tribunes, plus nombreux quand la salle explose */}
      <PointsFn n={90} T={T} taille={1.5} couleur="#FFFFFF" opacite={0.95} fn={(i, t, o) => {
        const nombre = t >= ev.finale_dim0 ? 0 : t >= ev.finale_filet ? 90 : t >= ev.finale_utah ? 40 : 14;
        if (i >= nombre) return false;
        const f = Math.sin(t * (5 + alea(i) * 7) + alea(i * 3.3) * 40);
        if (f < 0.93) return false;
        const lat = alea(i * 1.7) > 0.5;
        if (lat) {
          const sg = alea(i * 4.1) > 0.5 ? 1 : -1;
          o[0] = -40 + alea(i * 9.1) * 80;
          o[2] = sg * (19 + alea(i * 6.7) * 17);
        } else {
          o[0] = (alea(i * 2.1) > 0.5 ? 1 : -1) * (29.5 + alea(i * 6.7) * 17);
          o[2] = -14 + alea(i * 9.1) * 28;
        }
        o[1] = 3 + alea(i * 5.9) * 13;
        return true;
      }} />
      {apres && T < ev.finale_dim0 + 1.7 && COUL_CONF.map((c, k) => <Confettis key={k} T={T} t0={ev.finale_buzzer} n={240} coul={c} idx={k} op={1 - k01(T, ev.finale_dim0 + 0.5, ev.finale_dim0 + 1.7)} />)}
      {apres && tPasse > 0 && <Lueur p={[0, 20, 0]} s={70} c="#FFE2A8" o={0.1 * clair} />}
      {/* six trophées : trois avant la première retraite, trois après */}
      {dim > 0.02 && (
        <group>
          <Tache p={[0, 0.06, 0]} s={[40, 14]} c="#FFE2A8" o={0.22 * dim} />
          {trophees.map(([t0, an], i) => {
            const x = i < 3 ? -9.2 + i * 3.4 : 2.8 + (i - 3) * 3.4;
            const o = k01(T, t0, t0 + 0.9);
            if (o < 0.01) return null;
            return (
              <group key={an} position={[x, 0, 0]}>
                <group scale={[1.5, 1.5, 1.5]}>
                  <group position={[0, 0.9, 0]}>
                    <ZoneO g={coupe()} t={[1.05, 1.0, 0.9]} o={o} />
                  </group>
                  <mesh position={[0, 0.45, 0]}>
                    <boxGeometry args={[1.5, 0.9, 1.1]} />
                    <meshBasicMaterial color="#1B1230" transparent opacity={o} />
                  </mesh>
                  <mesh position={[0, 0.5, 0.56]}>
                    <planeGeometry args={[1.2, 0.45]} />
                    <meshBasicMaterial map={texPlaque(an)} transparent opacity={o} toneMapped={false} />
                  </mesh>
                </group>
                <Lueur p={[0, 5.4, 0.4]} s={7} c="#FFD97A" o={0.5 * o * (1 + 0.6 * k01(T, ev.finale_dim1, ev.finale_dim1 + 1.5))} />
                <Faisceau p={[0, 24, 0]} dir={[0, -1, 0]} long={22} rayon={2.8} c="#FFE9B0" o={0.1 * o} />
              </group>
            );
          })}
        </group>
      )}
      {persos}
      {bug && T >= ev.finale_utah && T < ev.finale_coupes && <Bug e={e} T={T} ev={ev} />}
      {flou}
    </>
  );
};

const Bug: React.FC<{ e: EtatConte; T: number; ev: Ev }> = ({ e, T, ev }) => {
  const tex = texDynamique("bug98", 1024, 128, etatTableau98(T, ev), dessinerBug);
  const o = k01(T, ev.finale_utah, ev.finale_utah + 0.3) * (1 - k01(T, ev.finale_buzzer + 1.2, ev.finale_buzzer + 1.6));
  return <Incrust e={e} tex={tex} x={-0.3} y={0.44} w={0.36} h={0.08} o={o} />;
};

// ------------------------------------------------------------------ Wizards
const AreneW: React.FC<{ T: number; ev: Ev; data: DonneesConte; persos: React.ReactNode; flou: React.ReactNode }> = ({ T, ev, data, persos, flou }) => {
  const z = arene("wiz");
  const etatF: EtatFoule = T >= ev.finale_ovation - 0.1 ? "debout" : T >= ev.finale_w1_tir + 1.7 && T < ev.finale_w1_tir + 3.0 ? "bras" : "assis";
  const tab = texDynamique("tabW", 1024, 512, etatTableauW(T, ev), dessinerTableau);
  const b = balleW(T, ev, data.acteur);
  const salut = k01(T, ev.finale_ovation, ev.finale_ovation + 1.5);
  const spots: V3[] = [[-24, 36, -6], [-12, 36, 6], [-24, 36, 8], [0, 36, 0], [12, 36, -6]];
  return (
    <>
      <Zone g={z.parquet} t={[1.05, 1.0, 0.95]} />
      <Zone g={z.lignes} t={[1, 1, 1]} />
      <Zone g={z.tribunes} t={[0.95, 1.0, 1.12]} />
      <Zone g={z.coque} t={[1, 1, 1]} />
      <Zone g={z.structure} t={[1, 1, 1]} />
      <Zone g={z.lumineux} t={[1.1, 1.1, 1.1]} />
      <Zone g={z.bannieres} t={[1, 1, 1]} />
      <Zone g={z.tunnel} t={[1, 1, 1]} />
      <Foule pal="wiz" etat={etatF} T={T} k={1} />
      <Tableau tex={tab} />
      <Filet x={-PX} tf={ev.finale_w1_tir + 0.99 + VOL_W} T={T} />
      <Filet x={PX} tf={9999} T={T} />
      {[-14, 0, 14].flatMap((x) => [-6, 6].map((zz) => <Tache key={`${x}${zz}`} p={[x, 0.05, zz]} s={[19, 15]} c="#D8E4FF" o={0.1} />))}
      <Tache p={[-PX + 3, 0.05, 0]} s={[12, 10]} c="#CFE0FF" o={0.15} />
      {spots.map((p, i) => (
        <group key={i}>
          <Lueur p={p} s={7} c="#E8F0FF" o={0.75} />
          <Faisceau p={p} dir={[(i - 2) * 0.05, -1, 0]} long={36} rayon={6.5} c="#DCE8FF" o={0.04} />
        </group>
      ))}
      <Lueur p={[TABLEAU[0], TABLEAU[1], TABLEAU[2]]} s={34} c="#6FA6FF" o={0.2} />
      {b.visible && (
        <>
          <Ballon p={b.p} spin={b.spin} />
          {b.p[1] < 12 && <Ombre x={b.p[0]} z={b.p[2]} r={0.4} o={0.4} y={0.08} />}
        </>
      )}
      <PointsFn n={70} T={T} taille={1.5} couleur="#FFFFFF" opacite={0.95} fn={(i, t, o) => {
        const nombre = t >= ev.finale_ovation ? 70 : 12;
        if (i >= nombre) return false;
        const f = Math.sin(t * (5 + alea(i) * 7) + alea(i * 3.3) * 40);
        if (f < 0.93) return false;
        const sg = alea(i * 4.1) > 0.5 ? 1 : -1;
        o[0] = -40 + alea(i * 9.1) * 80;
        o[2] = sg * (19 + alea(i * 6.7) * 17);
        o[1] = 3 + alea(i * 5.9) * 13;
        return true;
      }} />
      {salut > 0.01 && <Lueur p={[-14.6, 6, 3.2]} s={26} c="#FFE4B8" o={0.2 * salut} />}
      {persos}
      {flou}
    </>
  );
};

// ------------------------------------------------------------------ bureau
const Bureau: React.FC<{ T: number; ev: Ev; persos: React.ReactNode; flou: React.ReactNode }> = ({ T, ev, persos, flou }) => {
  const z = bureau();
  const td = ev.finale_dossier;
  const tr = ev.finale_referme;
  const fl = 1 + 0.02 * Math.sin(T * 3.1);
  return (
    <group>
      <group position={BUREAU}>
        <Zone g={z.piece} t={[1.3, 1.3, 1.42]} />
        <Zone g={z.bois} t={[1.4, 1.25, 1.1]} />
        <Zone g={z.ville} t={[1.1, 1.1, 1.1]} />
        <Zone g={z.lumineux} t={[1.15, 1.15, 1.15]} />
        <Zone g={z.objets} t={[1.25, 1.25, 1.25]} />
        {/* lumière de la baie vitrée sur le tapis et lueurs de plafond */}
        <Tache p={[0, 0.1, 3]} s={[16, 12]} c="#7FA6FF" o={0.16} />
        <Tache p={[0, 1.65, 0]} s={[8, 5]} c="#FFD9A0" o={0.3 * fl} />
        <Lueur p={[0, 6.5, -1]} s={14} c="#FFE2B0" o={0.38 * fl} />
        <Lueur p={[-8, 6.5, 0]} s={10} c="#FFE2B0" o={0.28} />
        <Lueur p={[8, 6.5, 0]} s={10} c="#FFE2B0" o={0.28} />
        <Lueur p={[-1.2, 2.6, -0.4]} s={3.2} c="#FFC878" o={0.7 * fl} />
        <Lueur p={[0, 4, 9.5]} s={22} c="#5F8CFF" o={0.2} />
        {/* dossier : ouvert (pages claires) jusqu'à ce qu'il se referme, puis fermé sur le bureau */}
        {T >= td && (
          <mesh position={[0.1, 1.67, 0.55]} rotation={[0, 0.12, 0]}>
            <boxGeometry args={[1.3, 0.08, 0.95]} />
            <meshBasicMaterial color={T < tr ? "#F4EEDA" : "#2E5A9A"} />
          </mesh>
        )}
        {T >= td && T < tr && (
          <mesh position={[0.1, 1.72, 0.3]} rotation={[0, 0.12, 0]}>
            <boxGeometry args={[1.2, 0.03, 0.85]} />
            <meshBasicMaterial color="#2E5A9A" />
          </mesh>
        )}
      </group>
      {persos}
      {flou}
    </group>
  );
};

export const cielFinale = (e?: EtatConte) => e?.ciel ?? "#0A0814";
