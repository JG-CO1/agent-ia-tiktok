/**
 * « Dans ce train de nuit… » — décor dynamique : la voiture couchettes chaude (lumière « cuite » + halos de lampes qui vacillent dans le tunnel), les décors qui DÉFILENT derrière les vitres
 * (lanternes, poteaux, sapins, maisons isolées, collines, parallaxe naturelle car tout est en 3D), la gare vide où le train s'arrête, le tunnel qui avale le train, les voitures voisines et la motrice
 * (plan final extérieur), le quai enneigé du souvenir, la couverture + le pain posés dans le trois, la carte « Réservé : Noé », les deux moufles, l'aube qui monte.
 * Ambiance : chaîne « a » ou « a>b@k » (nuit, aube, souvenir).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import type { Teinte } from "../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, Ciel, type EtatConte } from "../lib";
import { alea, entre, lisse, mel } from "../../maths";
import { halo } from "../../textures";
import type { ActeurH } from "../hopital/histoire";
import { Eclat, Points, Poussiere } from "../hopital/objets";
import { Larmes } from "../village/objets";
import {
  BAS_Y, C9, FB, GARE, GARE_HORLOGE, GARE_LAMPES, GARE_PANNEAU, HAUT_Y, HT, LS, NC, PAQUET, TUNNEL, ZB, bas, cc, lieuDe, xk,
  construireBande, construireGare, construireSouvenir, construireTunnel, construireVoie, construireVoisines, construireVoiture, type Bande, type Voiture,
} from "./monde";
import { Perso } from "./persos";
import { Carte, Couverture, Moufle, Pain, Paquet, PorteCoulissante, ouverturePorte } from "./objets";
import type { DonneesTrain } from "./histoire";
import { texCiel, texHorloge, texQuai, type Ambiance } from "./toile";

const PI = Math.PI;
const sm = (T: number, a: number, b: number) => lisse(entre(T, a, b));

// ------------------------------------------------------------------ Ambiances
type Amb = { a: Ambiance; b: Ambiance; k: number };
const AMBS: Ambiance[] = ["nuit", "tunnel", "aube", "souvenir"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "nuit");
  const a = (AMBS.includes(m?.[1] as Ambiance) ? m![1] : "nuit") as Ambiance;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Ambiance) ? m[2] : a) as Ambiance, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
export const FOND: Record<Ambiance, string> = { nuit: "#1E3278", tunnel: "#0A0A10", aube: "#FFB67E", souvenir: "#2C4278" };
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function hexMix(a: string, b: string, k: number): string {
  return `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
}
export const fondDe = (amb?: string): string => {
  const m = parseAmb(amb);
  return hexMix(FOND[m.a], FOND[m.b], m.k);
};
type Jeu = { int: Teinte; lum: Teinte; coque: Teinte; ext: Teinte; extLum: Teinte; perso: Teinte };
const TEINTES: Record<Ambiance, Jeu> = {
  nuit: { int: [1.0, 0.97, 0.93], lum: [1.45, 1.2, 0.85], coque: [0.5, 0.6, 0.95], ext: [0.55, 0.68, 1.05], extLum: [1.9, 1.5, 0.85], perso: [1.0, 0.96, 0.92] },
  tunnel: { int: [0.95, 0.92, 0.88], lum: [1.3, 1.1, 0.8], coque: [0.4, 0.45, 0.7], ext: [0.5, 0.5, 0.6], extLum: [1.8, 1.4, 0.8], perso: [0.96, 0.92, 0.88] },
  aube: { int: [1.06, 0.98, 0.92], lum: [1.1, 0.95, 0.78], coque: [1.15, 0.95, 0.88], ext: [1.35, 1.0, 0.92], extLum: [1.1, 0.9, 0.6], perso: [1.12, 0.98, 0.9] },
  souvenir: { int: [1, 1, 1], lum: [1.9, 1.5, 0.9], coque: [1, 1, 1], ext: [0.66, 0.78, 1.15], extLum: [1.9, 1.6, 1.0], perso: [0.94, 0.98, 1.1] },
};
const tint = (m: Amb, f: keyof Jeu): Teinte => mixT(TEINTES[m.a][f], TEINTES[m.b][f], m.k);

/** Ambiance à l'instant T : nuit tout du long (sauf le souvenir), puis l'aube monte pendant « regarde les moufles… ». */
export function ambianceDe(T: number, ev: Record<string, number>, lieu: "voiture" | "souvenir"): string {
  if (lieu === "souvenir") return "souvenir";
  const k = sm(T, ev.regarde, ev.pendant + 1.0);
  return k <= 0.001 ? "nuit" : k >= 0.999 ? "aube" : `nuit>aube@${k.toFixed(3)}`;
}
/** Intensité des lampes de la voiture (vacille dans le tunnel, quand les doigts du contrôleur tremblent). */
export function flick(T: number, ev: Record<string, number>): number {
  const base = 0.97 + 0.03 * Math.sin(T * 3.1);
  if (T < ev.guil - 0.4 || T > ev.passe + 0.5) return base;
  const bruit = Math.sin(T * 47.3) * Math.sin(T * 29.1 + 1) + 0.35 * Math.sin(T * 83);
  const fort = T > ev.doigts - 0.25 && T < ev.passe - 0.1 ? 1 : 0.5;
  return bruit > 0.35 ? base : bruit > -0.2 ? 0.55 + 0.45 * (1 - fort) : 0.08 + 0.4 * (1 - fort);
}

// ------------------------------------------------------------------ Géométries (construites à la demande, gardées)
let VOIT: Voiture | null = null;
let VOIS: ReturnType<typeof construireVoisines> | null = null;
let VOIE: THREE.BufferGeometry | null = null;
let BANDES: Record<"p" | "m", Bande> | null = null;
let GAREG: ReturnType<typeof construireGare> | null = null;
let TUN: ReturnType<typeof construireTunnel> | null = null;
let SOUV: ReturnType<typeof construireSouvenir> | null = null;
const voiture = () => (VOIT ??= construireVoiture());
const voisines = () => (VOIS ??= construireVoisines());
const voie = () => (VOIE ??= construireVoie());
const bandes = () => (BANDES ??= { p: construireBande(1), m: construireBande(-1) });
const gare = () => (GAREG ??= construireGare());
const tunnel = () => (TUN ??= construireTunnel());
const souvenir = () => (SOUV ??= construireSouvenir());

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => (
  <mesh position={[0, 120, 0]} renderOrder={ordre}>
    <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
    <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
  </mesh>
);
const CielMonde: React.FC<{ m: Amb; cam: V3; T: number }> = ({ m, cam }) => {
  const nuit = mel(m.a === "nuit" || m.a === "souvenir" ? 1 : 0, m.b === "nuit" || m.b === "souvenir" ? 1 : 0, m.k);
  const aube = mel(m.a === "aube" ? 1 : 0, m.b === "aube" ? 1 : 0, m.k);
  return (
    <group position={cam}>
      <Cylindre a={m.a} o={1} ordre={-30} />
      {m.k > 0.001 && m.b !== m.a && <Cylindre a={m.b} o={m.k} ordre={-29} />}
      {nuit > 0.15 && <Ciel etoiles lune={[-90, 110, 330]} rayonLune={22} couleurLune="#EEF2FF" />}
      {aube > 0.03 && (
        <>
          <mesh position={[130, 36, 300]} rotation={[0, PI, 0]} renderOrder={-24}>
            <circleGeometry args={[26, 40]} />
            <meshBasicMaterial color="#FFE2A0" transparent opacity={aube} depthWrite={false} fog={false} />
          </mesh>
          <sprite position={[130, 36, 299]} scale={[320, 320, 1]} renderOrder={-25}>
            <spriteMaterial map={haloTex()} color="#FF9A60" transparent opacity={0.8 * aube} depthWrite={false} fog={false} />
          </sprite>
        </>
      )}
    </group>
  );
};
const haloTex = () => halo();

// ------------------------------------------------------------------ Le monde
export const MondeTrain: React.FC<{ e: EtatConte; frame: number; data: DonneesTrain }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev;
  const cam = e.cam.pos;
  const lieu = lieuDe(cam);
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev, lieu));
  const tPerso = tint(m, "perso");
  const acteurs: Array<{ id: string; a: ActeurH }> = [];
  for (const h of data.habitants) {
    const a = data.acteur(h.id, T);
    if (!a) continue;
    if (lieuDe(a.p) !== lieu) continue;
    acteurs.push({ id: h.id, a });
  }
  return (
    <>
      <CielMonde m={m} cam={cam} T={T} />
      {lieu === "voiture" ? <Wagon m={m} T={T} data={data} cam={cam} /> : <Souvenir m={m} T={T} data={data} cam={cam} />}
      {acteurs.map(({ id, a }) => (
        <group key={id}>
          <Perso l={{ id, a }} frame={frame} t={tPerso} T={T} data={data} />
          {Math.abs(a.rx) < 0.5 && a.p[1] < 1.2 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.075} r={0.75 * a.echelle} o={0.4} etire={1.2} />}
          {a.emotion === "larmes" && <Larmes T={T} p={a.p} ry={a.ry} echelle={a.echelle} haut={2.39 + (a.pose.y ?? 0)} debit={0.9} opacite={0.9} />}
        </group>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ La voiture, ses abords et ses accessoires
const Wagon: React.FC<{ m: Amb; T: number; data: DonneesTrain; cam: V3 }> = ({ m, T, data, cam }) => {
  const ev = data.ev;
  const v = voiture();
  const b = bandes();
  const s = data.s(T);
  const vac = flick(T, ev);
  const tLum0 = tint(m, "lum");
  const tLum: Teinte = [tLum0[0] * vac, tLum0[1] * vac, tLum0[2] * vac];
  const aube = mel(m.a === "aube" ? 1 : 0, m.b === "aube" ? 1 : 0, m.k);
  const tInt = tint(m, "int");
  const dec = s % LS;
  const gX = data.gareX - s;
  const tX = data.tunnelX - s;
  const gv = gare();
  const tn = tunnel();
  const proche = (x: number, z: number, r: number) => Math.hypot(x - cam[0], z - cam[2]) < r;
  const dehors = cam[2] > 2.4 || cam[2] < ZB - 0.5;
  const voisine = voisines();

  // les objets de la scène
  const couvK = sm(T, ev.couv - 0.05, ev.couv + 0.3);
  const painK = sm(T, ev.pain - 0.2, ev.pain + 0.2);
  const moufleB = sm(T, ev.cote - 0.15, ev.cote + 0.35);
  const lampes: V3[] = [];
  for (let i = 1; i <= NC; i++) {
    lampes.push([cc(i), HT - 0.3, 0], [cc(i), HT - 0.3, -4.6]);
  }
  return (
    <>
      {/* ---------- voiture */}
      <Zone g={v.int} t={tInt} />
      <Zone g={v.lum} t={tLum} />
      <Zone g={v.coque} t={tint(m, "coque")} />
      <mesh geometry={v.verre} renderOrder={5}>
        <meshBasicMaterial vertexColors transparent opacity={0.1 - 0.05 * aube} depthWrite={false} />
      </mesh>
      {Array.from({ length: NC }, (_, k) => (
        <PorteCoulissante key={k} i={k + 1} o={ouverturePorte(k + 1, T, ev)} t={tInt} />
      ))}

      {/* ---------- dehors : voie, bandes défilantes, voisines, gare, tunnel */}
      <Zone g={voie()} t={tint(m, "ext")} />
      {[-1, 0, 1, 2].map((k) => (
        <group key={k} position={[k * LS - dec, 0, 0]}>
          <Zone g={b.p.ext} t={tint(m, "ext")} />
          <Zone g={b.p.lum} t={tint(m, "extLum")} />
          <Zone g={b.m.ext} t={tint(m, "ext")} />
          <Zone g={b.m.lum} t={tint(m, "extLum")} />
          {b.p.lanternes.map((x) => (
            <Lueur key={`p${x}`} p={[x, -2.4 + 7.9, 7]} s={4.4} c="#FFD27A" o={0.55 * (1 - 0.8 * aube)} />
          ))}
          {b.m.lanternes.map((x) => (
            <Lueur key={`m${x}`} p={[x, -2.4 + 7.9, -6.6 - 7]} s={4.4} c="#FFD27A" o={0.55 * (1 - 0.8 * aube)} />
          ))}
        </group>
      ))}
      {dehors && (
        <group>
          <Zone g={voisine.coque} t={tint(m, "coque")} />
          <Zone g={voisine.lum} t={tint(m, "extLum")} />
        </group>
      )}
      {gX > -260 && gX < 220 && (
        <group position={[gX, 0, 0]}>
          <Zone g={gv.ext} t={tint(m, "ext")} />
          <Zone g={gv.lum} t={tint(m, "extLum")} />
          <mesh position={[GARE_HORLOGE[0], GARE_HORLOGE[1], GARE_HORLOGE[2]]} rotation={[0, PI, 0]}>
            <circleGeometry args={[1.6, 36]} />
            <meshBasicMaterial map={texHorloge()} toneMapped={false} />
          </mesh>
          <mesh position={[GARE_PANNEAU[0], GARE_PANNEAU[1], GARE_PANNEAU[2]]} rotation={[0, PI, 0]}>
            <planeGeometry args={[4.4, 1.1]} />
            <meshBasicMaterial map={texQuai("QUAI 2")} toneMapped={false} />
          </mesh>
          {GARE_LAMPES.map((l, i) => (
            <group key={i}>
              <Lueur p={l} s={6} c="#FFD27A" o={0.7 * (1 - 0.7 * aube)} />
              <Tache p={[l[0], GARE.haut + 0.1, l[2]]} s={[12, 9]} c="#FFD890" o={0.3 * (1 - 0.7 * aube)} />
            </group>
          ))}
          <Lueur p={[62, GARE.haut + 3.4, 12.8]} s={24} c="#FFC470" o={0.3} />
        </group>
      )}
      {tX > -TUNNEL.long - 40 && tX < 260 && (
        <group position={[tX, 0, 0]}>
          <Zone g={tn.ext} t={tint(m, "ext")} />
          <Zone g={tn.lum} t={tint(m, "extLum")} />
        </group>
      )}

      {/* ---------- lampes (halos) et reflets dans les vitres */}
      {lampes.filter((l) => proche(l[0], l[2], 46)).map((l, i) => (
        <Lueur key={i} p={l} s={l[2] === 0 ? 3.4 : 2.6} c="#FFD9A0" o={(l[2] === 0 ? 0.5 : 0.42) * vac} />
      ))}
      {Array.from({ length: NC }, (_, k) => k + 1).filter((i) => proche(cc(i), 0, 46)).map((i) => (
        <group key={i}>
          <Tache p={[cc(i), 0.09, 0]} s={[5.4, 3.0]} c="#FFD9A0" o={0.2 * vac} />
          <Lueur p={[cc(i), 5.0, 2.5]} s={2.6} c="#FFD9A0" o={0.1 * vac * (1 - aube)} />
          <Lueur p={[cc(i) - 1.2, 3.2, -8.0]} s={1.8} c="#FFD48A" o={0.5 * vac} />
        </group>
      ))}
      {Array.from({ length: NC + 1 }, (_, k) => k).filter((k) => proche(xk(k), 0, 40)).map((k) => (
        <Lueur key={k} p={[xk(k), 5.2, -1.3]} s={1.7} c="#FFD9A0" o={0.5 * vac} />
      ))}
      <Poussiere T={T} centre={[Math.max(2, Math.min(68, cam[0])), 3.5, -0.5]} demi={[7, 3.2, 1.4]} n={36} couleur="#FFEBC0" opacite={0.5} taille={0.09} />

      {/* ---------- compartiment 3 : couverture et pain posés par le contrôleur */}
      {couvK > 0.01 && <Couverture p={bas(3, -0.85, BAS_Y)} k={0.35 + 0.65 * couvK} t={tInt} />}
      {painK > 0.01 && <Pain p={bas(3, -1.2, BAS_Y + 0.43 + 0.5 * (1 - painK))} ry={0.2} t={tInt} />}

      {/* ---------- compartiment 9 : la carte, le pain, les deux moufles */}
      <Carte p={C9.carte} />
      <Pain p={C9.pain} ry={0.3} t={tInt} echelle={0.9} />
      <group position={C9.moufleA} rotation={[PI / 2, 0, 0.12]}>
        <Moufle t={tInt} lado={1} echelle={0.75} />
      </group>
      {moufleB > 0.01 && (
        <group position={[C9.moufleB[0], C9.moufleB[1] + 0.9 * (1 - moufleB), C9.moufleB[2]]} rotation={[PI / 2, 0, -0.1]}>
          <Moufle t={tInt} lado={-1} echelle={0.75} />
        </group>
      )}
      {T >= ev.cote && T < ev.s6 + 3 && <Eclat p={[(C9.moufleA[0] + C9.moufleB[0]) / 2, C9.moufleA[1] + 0.2, C9.moufleA[2] + 0.3]} s={0.1 + 2.4 * sm(T, ev.elles - 0.2, ev.paire)} c="#FFD36A" o={0.5 * sm(T, ev.elles - 0.1, ev.paire)} />}

      {/* ---------- aube : rayons par la fenêtre du fond du neuf et lueur rose */}
      {aube > 0.04 && (
        <>
          <Faisceau p={[cc(9) + 2.0, 4.1, ZB + 0.3]} dir={[-0.25, -0.25, 1]} long={8} rayon={1.7} c="#FFB070" o={0.14 * aube} />
          <Lueur p={[cc(9) + 2.0, 4.1, ZB + 0.6]} s={6} c="#FFB070" o={0.45 * aube} />
          <Tache p={[cc(9) - 0.3, BAS_Y + 0.5, -6.2]} s={[5, 3.4]} c="#FFB070" o={0.2 * aube} />
        </>
      )}
      {T >= ev.hug - 0.2 && <Points n={50} T={T} taille={0.16} couleur="#FFD890" opacite={0.7} fn={(i, t, o) => {
        const u = (((t * (0.12 + alea(i) * 0.1) + alea(i * 5)) % 1) + 1) % 1;
        o[0] = cc(9) - 1.5 + (alea(i * 3) - 0.5) * 4 + Math.sin(t * 0.6 + i) * 0.3;
        o[1] = 1.4 + u * 4.5;
        o[2] = -5.2 + (alea(i * 7) - 0.5) * 3.4;
        return true;
      }} />}
    </>
  );
};

// ------------------------------------------------------------------ Le quai enneigé du souvenir
const Souvenir: React.FC<{ m: Amb; T: number; data: DonneesTrain; cam: V3 }> = ({ m, T, data, cam }) => {
  const ev = data.ev;
  const sv = souvenir();
  const pose = T >= ev.gare7 - 0.05;
  return (
    <>
      <Zone g={sv.ext} t={tint(m, "ext")} />
      <Zone g={sv.lum} t={tint(m, "extLum")} />
      {[-4.2, 17].map((x) => (
        <group key={x}>
          <Lueur p={[FB[0] + x, 7.0, FB[2] + 3.2]} s={7} c="#FFD27A" o={0.75} />
          <Tache p={[FB[0] + x, 0.12, FB[2] + 3.2]} s={[13, 11]} c="#FFD890" o={0.4} />
        </group>
      ))}
      <Lueur p={[FB[0] + 6, 3.4, FB[2] + 10.8]} s={8} c="#FFD98A" o={0.5} />
      <Lueur p={[FB[0] + 20, 4.2, FB[2] - 5.5]} s={3.5} c="#E04040" o={0.8} />
      {pose && (
        <group position={PAQUET}>
          <Paquet moufle />
          <Eclat p={[0.3, 0.6, 0.5]} s={2.2 + 0.3 * Math.sin(T * 3)} c="#FF8A70" o={0.35} />
        </group>
      )}
      <Points n={170} T={T} taille={0.2} couleur="#F4F8FF" opacite={0.85} additif={false} fn={(i, t, o) => {
        const u = (((t * (0.18 + alea(i) * 0.12) + alea(i * 5)) % 1) + 1) % 1;
        o[0] = cam[0] + (alea(i * 3) - 0.5) * 34 + Math.sin(t * 0.7 + i) * 0.8;
        o[1] = 12 - u * 12.5;
        o[2] = cam[2] + (alea(i * 7) - 0.5) * 30 + Math.cos(t * 0.5 + i) * 0.8;
        return o[1] > 0;
      }} />
    </>
  );
};

export const cielTrain = (e?: EtatConte) => e?.ciel ?? fondDe(e?.ambiance);
void [HAUT_Y, entre];
