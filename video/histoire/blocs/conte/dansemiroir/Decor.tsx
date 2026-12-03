/**
 * « Danse miroir » — décor dynamique : la ville disco (damier qui bat, projecteurs qui balaient, guirlandes qui clignotent,
 * boule à facettes, confettis, enceintes), les danseurs et le Reflet (même chorégraphie, retard qui diminue), le tableau du retard,
 * le panneau « INTERDIT DE S'ARRÊTER », les fils invisibles de Lina, le miroir qui apparaît, le ciel qui se fissure sur la salle de danse
 * de Maya, la ville qui se fige quand elle s'arrête, la chambre de la famille endormie et la dernière image (la vitre, deux mains).
 * Seul le lieu où se trouve la caméra est dessiné (lieux éloignés de plus de 400 unités).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { versMonde } from "../../geo";
import { Avatar, Bloc, HANCHE, type Pose, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Ciel, Lueur, Ombre, Silhouette, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { BATTEMENT, PAS, horloge, partition, pasMaitre, poseDanseur, poseReflet, retard } from "./chore";
import {
  ESTRADE, FENETRE_MAISON, LIT_PAPA, MIROIR, PANE_CENTRE, PANE_Z, PLAZA, SB, VITRE_W, construireDansemiroir, type ZonesDansemiroir,
} from "./monde";
import { E_REFLET, FOULE, MAISON, REFLET, SALLE, VITRE, VILLE, EST } from "./histoire";
import { cheville, poseLina, poseLinaVitre, poseMayaAssise, poseMayaDebout, poseMayaRelevee, poseMayaRepart, poseMayaVitre, poseSommeil } from "./poses";
import { Confettis, Fil, Fissures, Reflet } from "./reflet";
import { dessinerMiroir, texBokeh, texCiel, texFelure, texPanneau, texRetard } from "./toile";

/** Faisceau de projecteur : cône ouvert vu de l'extérieur seulement (la caméra à l'intérieur ne voit pas de voile). */
const Faisceau: React.FC<{ p: V3; dir: V3; long: number; rayon: number; c: string; o: number }> = ({ p, dir, long, rayon, c, o }) => {
  const g = useMemo(() => {
    const k = new THREE.ConeGeometry(rayon, long, 20, 1, true);
    k.translate(0, -long / 2, 0);
    return k;
  }, [long, rayon]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(...dir).normalize()), [dir[0], dir[1], dir[2]]);
  return (
    <mesh position={p} quaternion={q} geometry={g} renderOrder={4}>
      <meshBasicMaterial color={c} transparent opacity={o * 1.5} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.FrontSide} />
    </mesh>
  );
};

export const cielDansemiroir = (e?: EtatConte) => e?.ciel ?? "#1B0A3A";

type Lieu = "ville" | "maison" | "salle" | "vitre";
export const lieuDe = (p: V3): Lieu => (p[0] < -300 ? "maison" : p[0] > 300 ? "salle" : p[2] > 400 ? "vitre" : "ville");
const lis = (x: number) => {
  const u = Math.min(1, Math.max(0, x));
  return u * u * (3 - 2 * u);
};
const mix3 = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const memoCles = new WeakMap<object, ReturnType<typeof partition>>();
export const clesDe = (ev: Record<string, number>) => {
  let c = memoCles.get(ev);
  if (!c) {
    c = partition(ev);
    memoCles.set(ev, c);
  }
  return c;
};
/** État d'ambiance de la ville : battement, parité, gel (silence), froid (teinte de la ville figée). */
export function ambiance(T: number, ev: Record<string, number>) {
  const Th = horloge(T, ev);
  const f = Th / BATTEMENT;
  return {
    Th,
    beat: Math.exp(-(f - Math.floor(f)) * 4.2),
    par: Math.floor(f) % 2,
    gel: T >= ev.stop && T < ev.repart,
    froid: lis(entre(T, ev.stop - 0.04, ev.stop + 0.12)) * (1 - lis(entre(T, ev.repart - 0.02, ev.repart + 0.2))),
  };
}

// ------------------------------------------------------------------ Particules (poussière / étincelles)
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const Poussiere: React.FC<{ T: number; centre: V3; demi: V3; n?: number; opacite?: number; couleur?: string; taille?: number }> = ({ T, centre, demi, n = 120, opacite = 0.5, couleur = "#FFF1D2", taille = 0.08 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    const h = 2 * demi[1];
    for (let i = 0; i < n; i++) {
      const y = (((alea(i * 3 + 1) * h - T * (0.07 + alea(i) * 0.09)) % h) + h) % h;
      att.setXYZ(i, centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(T * 0.25 + i) * 0.3, centre[1] - demi[1] + y, centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(T * 0.2 + i * 1.3) * 0.3);
    }
    att.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={5}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

// ------------------------------------------------------------------ Points de repère : mains et chevilles (monde)
/** Position (monde) du bout de la main `cote` (1 = gauche, -1 = droite) d'un avatar posé. */
export function mainMonde(p: V3, ry: number, e: number, pose: Pose, cote: 1 | -1, rx = 0): V3 {
  const m = cote === 1 ? pose.brasG : pose.brasD;
  const th = cote * (m.z ?? 0);
  const L = 0.95;
  let x = L * Math.sin(th);
  let y = -L * Math.cos(th);
  let z = 0;
  // pli (avant-bras) ignoré : le bout de la main reste proche de l'axe du bras
  const ca = Math.cos(m.x);
  const sa = Math.sin(m.x);
  const y2 = y * ca - z * sa;
  const z2 = y * sa + z * ca;
  y = y2;
  z = z2;
  const sx = cote * 0.68 + x;
  const sy = HANCHE + (pose.y ?? 0) + 0.9 + y;
  void rx;
  return [p[0] + (sx * Math.cos(ry) + z * Math.sin(ry)) * e, p[1] + sy * e, p[2] + (-sx * Math.sin(ry) + z * Math.cos(ry)) * e];
}

// ------------------------------------------------------------------ Personnages : poses retouchées à l'instant T
type Retouche = { pose: Pose; p?: V3; rx?: number; ry?: number };
const foulePar = new Map(FOULE.map((d) => [d.id, d]));
const VAR_VOISIN: Record<string, number> = { v1: 1, v2: 2, v3: 3, v4: 0 };

function retouche(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const cles = clesDe(ev);
  if (id === "lina") {
    const m = poseDanseur(cles, T, ev, 0);
    return { pose: poseLina(T, ev, m.pose), p: [a.p[0], a.p[1] + m.dy, a.p[2]] };
  }
  if (id in VAR_VOISIN) {
    const m = poseDanseur(cles, T, ev, VAR_VOISIN[id], 0.95);
    let pose = m.pose;
    const pleure = T >= ev.larmes && !(T >= ev.stop && T < ev.repart);
    if (pleure) pose = { ...pose, torse: (pose.torse ?? 0) + 0.05 + 0.025 * Math.sin(T * 13 + id.length), tete: [pose.tete?.[0] ?? 0, (pose.tete?.[1] ?? 0) + 0.22] };
    return { pose, p: [a.p[0], a.p[1] + m.dy, a.p[2]] };
  }
  if (id === "dormeur") {
    const m = poseDanseur(cles, T, ev, 2, 0.6);
    const lourd = T < ev.stop ? 0.5 + 0.12 * Math.sin(T * 2.2) : 0.1;
    return { pose: { ...m.pose, torse: (m.pose.torse ?? 0) + 0.08, tete: [0.3 * Math.sin(T * 1.1), lourd] }, p: [a.p[0], a.p[1] + m.dy, a.p[2]] };
  }
  const d = foulePar.get(id);
  if (d) {
    const m = poseDanseur(cles, T, ev, d.v, d.amp);
    return { pose: m.pose, p: [a.p[0], a.p[1] + m.dy, a.p[2]] };
  }
  return { pose: a.pose };
}
const ACC_HEAD = (id: string, c: string) => c || id;

/** Accessoires propres à Lina (carré noir), Maya (queue-de-cheval) : dessinés dans le repère de la tête. */
const Accessoires: React.FC<{ id: string; t: Teinte; pose: Pose }> = ({ id, t, pose }) => {
  const fam = id.startsWith("lina") ? "lina" : id.startsWith("maya") ? "maya" : "";
  if (!fam) return null;
  const [lacet, tang] = pose.tete ?? [0, 0];
  return (
    <group position={[0, HANCHE + (pose.y ?? 0), 0]} rotation={[pose.torse ?? 0, 0, 0]}>
      {fam === "maya" && (
        // justaucorps : la ceinture claire et la bretelle
        <Bloc p={[0, 0.08, 0]} s={[0.95, 0.12, 0.49]} c="#2A2236" t={t} />
      )}
      <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
        {fam === "lina" && (
          <>
            <Bloc p={[0, 0.16, -0.43]} s={[0.92, 0.74, 0.18]} c="#14131A" t={t} />
            <Bloc p={[0.43, 0.2, -0.08]} s={[0.1, 0.56, 0.66]} c="#14131A" t={t} />
            <Bloc p={[-0.43, 0.2, -0.08]} s={[0.1, 0.56, 0.66]} c="#14131A" t={t} />
          </>
        )}
        {fam === "maya" && (
          <>
            <Bloc p={[0, 0.74, -0.52]} s={[0.36, 0.34, 0.34]} c="#8A5A36" t={t} />
            <Bloc p={[0, 0.42, -0.66]} s={[0.26, 0.9, 0.24]} c="#8A5A36" t={t} r={[0.22, 0, 0]} />
            <Bloc p={[0, 0.9, -0.4]} s={[0.4, 0.14, 0.3]} c="#FF5CB8" t={t} />
          </>
        )}
      </group>
    </group>
  );
};
void ACC_HEAD;

const Perso: React.FC<{ id: string; a: Acteur; frame: number; t: Teinte; pose: Pose; extra?: React.ReactNode }> = ({ id, a, frame, t, pose, extra }) => (
  <Avatar p={a.p} ry={a.ry} pose={pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={a.rx}>
    <Accessoires id={id} t={t} pose={pose} />
    {extra}
  </Avatar>
);

// ------------------------------------------------------------------ La ville
const GelOmbre: React.FC<{ a: Acteur; d: number; o?: number }> = ({ a, d, o = 0.5 }) => {
  if (d > 70 || a.rx !== 0) return null;
  const y = 0.16;
  return (
    <>
      <Ombre x={a.p[0]} z={a.p[2]} y={y} r={0.8 * a.echelle} o={o * 0.8} etire={1.25} />
      {/* ombre portée longue : la lumière vient du portique, au fond de la rue */}
      <Ombre x={a.p[0]} z={a.p[2] + 2.4 * a.echelle} y={y + 0.01} r={0.55 * a.echelle} o={o * 0.5} etire={3.6} />
    </>
  );
};

const Ville: React.FC<{ zones: ZonesDansemiroir; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const cles = clesDe(ev);
  const am = ambiance(T, ev);
  const { Th, beat, par, gel, froid } = am;
  const bA = 0.28 + 0.72 * (par === 0 ? beat : 0.0);
  const bB = 0.28 + 0.72 * (par === 1 ? beat : 0.0);
  const dim: Teinte = [0.36, 0.3, 0.46];
  const vif: Teinte = [1.05, 0.98, 1.1];
  const froidT = (t: Teinte): Teinte => mix3(t, [t[0] * 0.5, t[1] * 0.66, t[2] * 0.95], froid);
  const tA = froidT(mix3(dim, vif, bA));
  const tB = froidT(mix3(dim, vif, bB));
  const tVille = froidT([0.55 + 0.1 * beat, 0.46 + 0.08 * beat, 0.74 + 0.1 * beat]);
  const tLum = froidT([1.2, 1.15, 1.3]);
  const tActeur = froidT([1.0 + 0.1 * beat, 0.92 + 0.06 * beat, 1.18]);
  const liste = visibles(data, T, cam, 170).filter((v) => lieuDe(v.a.p) === "ville");
  const nbDetail = 16;
  // reflet
  const R = poseReflet(cles, T, ev);
  const reflet: V3 = [REFLET[0], REFLET[1] + R.dy * E_REFLET, REFLET[2]];
  const phase = Th * 0.8;
  const couleurs = ["#FF5CB8", "#6CF2E6", "#FFE93B", "#B79BFF"];
  const lueurLum = zones.donnees.fenetres.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 80 && Math.abs(w[1] - cam[1]) < 40).slice(0, 36);
  const boule = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const col = new Float32Array(g.getAttribute("position").count * 3);
    const pal = ["#FFFFFF", "#E8D8FF", "#BFA8FF", "#9FEFFF", "#FFC2F0"];
    for (let f = 0; f < col.length / 9; f++) {
      const c = new THREE.Color(pal[f % pal.length]).multiplyScalar(0.55 + alea(f) * 0.6);
      for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (f * 3 + v) * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  const mains = T >= ev.droite - 0.2 && T < ev.vitreMiroir + 0.6;
  const panneauLed: "1,0 s" | "0,5 s" | "0,0 s" = T < ev.led2 ? "1,0 s" : T < ev.led3 ? "0,5 s" : "0,0 s";
  const apresCrack = T >= ev.crack0 - 0.05;
  const rayonFissure = 190 * (1 - Math.pow(1 - lis((T - ev.crack0) / 2.2), 2.2));
  const veil = T < ev.crack0 ? 0 : T < ev.veil0 ? 1 : 1 - lis(entre(T, ev.veil0, ev.veil1));
  const miroirK = lis(entre(T, ev.vitreMiroir, ev.vitreMiroir + 0.35)) * (1 - lis(entre(T, ev.crack0 - 0.4, ev.crack0 - 0.2)));
  const sMaya = useMemo(() => 5.5, []);
  // le contre-jour de la scène s'efface quand le ciel s'ouvre (et quand la caméra passe derrière le Reflet)
  const fond = cam[2] < -74 ? 0 : 1 - lis(entre(T, ev.crack0 - 0.1, ev.veil1));
  return (
    <>
      <Zone g={zones.solA} t={tA} />
      <Zone g={zones.solB} t={tB} />
      <Zone g={zones.ville} t={tVille} />
      <Zone g={zones.villeLum} t={tLum} />
      <group position={cam}>
        <Ciel lune={[-70, 150, -290]} rayonLune={24} couleurLune="#EFE2FF" />
      </group>
      {/* voile de brume basse, violette, qui roule sur le damier (brouillard simulé) */}
      {[0.9, 2.3, 4.0].map((y, i) => (
        <Tache key={i} p={[Math.sin(Th * 0.1 + i) * 6, y, -10 + Math.cos(Th * 0.08 + i * 2) * 8]} s={[170, 150]} c={i === 1 ? "#6CF2E6" : "#9F6BFF"} o={(0.12 - i * 0.03) * (1 - 0.4 * froid)} />
      ))}
      <Tache p={[0, 0.2, -8]} s={[64, 56]} c="#FF5CB8" o={0.14 * (1 - froid)} />
      {/* taches de projecteurs qui balaient la place */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Tache key={i} p={[Math.sin(phase * 0.9 + i * 1.3) * 22, 0.22, -8 + Math.cos(phase * 0.7 + i * 2.1) * 22]} s={[16, 12]} c={couleurs[i % 4]} o={0.4 * (1 - 0.7 * froid)} />
      ))}
      {/* faisceaux depuis le portique et les poteaux */}
      {zones.donnees.projecteurs.map((p, i) => {
        const tx = Math.sin(phase * 0.8 + i * 1.5) * 24;
        const tz = -12 + Math.cos(phase * 0.6 + i) * 20;
        const dir: V3 = [tx - p[0], -p[1], tz - p[2]];
        return <Faisceau key={i} p={p} dir={dir} long={Math.hypot(...dir) * 1.05} rayon={7.5} c={couleurs[i % 4]} o={0.085 * (1 - 0.8 * froid)} />;
      })}
      {([[-26, 17, -26], [26, 17, -26], [-26, 17, 2], [26, 17, 2], [-26, 17, 18], [26, 17, 18]] as V3[]).map((p, i) => {
        const a = phase * (i % 2 ? 1 : -1) * 0.9 + i;
        return <Faisceau key={`s${i}`} p={p} dir={[Math.sin(a) * 0.6, 1, Math.cos(a) * 0.6]} long={85} rayon={5} c={couleurs[(i + 1) % 4]} o={0.07 * (1 - 0.8 * froid)} />;
      })}
      {/* ampoules des guirlandes : deux jeux qui clignotent en alternance */}
      {zones.ampoulesGeo.map((g, k) => (
        <points key={k} geometry={g} frustumCulled={false} renderOrder={4}>
          <pointsMaterial map={halo()} size={1.5} sizeAttenuation transparent opacity={gel ? 0.35 : (k === par ? 0.5 + 0.5 * beat : 0.35 + 0.3 * (1 - beat) * 0.3)} vertexColors depthWrite={false} blending={THREE.AdditiveBlending} />
        </points>
      ))}
      {/* boule à facettes au-dessus de la place */}
      <group position={[0, 26, -6]}>
        <mesh position={[0, 7, 0]}>
          <boxGeometry args={[0.1, 14, 0.1]} />
          <meshBasicMaterial color="#8F7ACB" />
        </mesh>
        <mesh geometry={boule} scale={3.6} rotation={[0.2, Th * 0.6, 0]}>
          <meshBasicMaterial vertexColors />
        </mesh>
        <Lueur p={[0, 0, 0]} s={22} c="#FFFFFF" o={0.28 * (1 - 0.6 * froid)} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Lueur key={i} p={[Math.sin(Th * 1.2 + i * 1.7) * 3.2, Math.cos(Th * 0.9 + i) * 3.2, Math.cos(Th * 1.2 + i * 1.7) * 3.2]} s={3.4} c="#FFFFFF" o={gel ? 0.4 : 0.35 + 0.5 * Math.abs(Math.sin(Th * 5 + i * 2))} />
        ))}
      </group>
      {/* enceintes : le grave fait respirer les woofers */}
      {zones.donnees.enceintes.map((p, i) => {
        const ry = i < 2 ? (i ? -0.5 : 0.5) : i === 2 ? 0.6 : -0.6;
        return (
          <group key={i}>
            {[0, 1, 2].map((k) => {
              const w = versMonde(p, ry, [0, 1.15 * (k * 5.2 + 2.55), 1.15 * 2.8]);
              return <Lueur key={k} p={w} s={4.5 + 3 * beat} c={k === 1 ? "#6CF2E6" : "#FF5CB8"} o={(0.2 + 0.5 * beat) * (1 - 0.8 * froid)} />;
            })}
          </group>
        );
      })}
      {/* confettis en suspension : ils s'arrêtent en l'air quand tout se fige */}
      <Confettis T={Th} centre={[0, 0, -4]} demi={[34, 0, 30]} haut={34} n={300} taille={0.5} o={0.9} chute={1.3} />
      {/* panneau et tableau lumineux */}
      <group position={[24.5, 0, -13]} rotation={[0, -0.55, 0]}>
        <Bloc p={[-5.6, 4.2, -0.4]} s={[0.5, 8.4, 0.5]} c="#3A2A5E" t={tVille} />
        <Bloc p={[5.6, 4.2, -0.4]} s={[0.5, 8.4, 0.5]} c="#3A2A5E" t={tVille} />
        <mesh position={[0, 12.4, 0]} renderOrder={2}>
          <planeGeometry args={[14, 9.34]} />
          <meshBasicMaterial map={texPanneau()} toneMapped={false} fog={false} />
        </mesh>
        <Lueur p={[0, 12.4, 1.5]} s={22} c="#FF5CB8" o={0.22 * (1 - 0.6 * froid)} />
      </group>
      <group position={[-24.5, 0, -15]} rotation={[0, 0.55, 0]}>
        <Bloc p={[-5.6, 4.0, -0.4]} s={[0.5, 8.0, 0.5]} c="#3A2A5E" t={tVille} />
        <Bloc p={[5.6, 4.0, -0.4]} s={[0.5, 8.0, 0.5]} c="#3A2A5E" t={tVille} />
        <mesh position={[0, 12.2, 0]} renderOrder={2}>
          <planeGeometry args={[14, 8.17]} />
          <meshBasicMaterial map={texRetard(panneauLed)} toneMapped={false} fog={false} />
        </mesh>
        <Lueur p={[0, 12.2, 1.5]} s={20} c={panneauLed === "1,0 s" ? "#FFE93B" : panneauLed === "0,5 s" ? "#FF9A3D" : "#FF3050"} o={0.22} />
      </group>
      {/* l'estrade et le Reflet, rétro-éclairé : le noir se découpe sur un halo rose et blanc */}
      {fond > 0.01 && <Lueur p={[0, 16, -82]} s={95} c="#FF8AE0" o={0.62 * fond * (1 - 0.5 * froid)} />}
      {fond > 0.01 && <Lueur p={[0, 12, -80]} s={52} c="#FFFFFF" o={0.5 * fond * (1 - 0.5 * froid)} />}
      <Tache p={[0, ESTRADE.h + 0.15, REFLET[2]]} s={[30, 22]} c="#FFFFFF" o={0.5} />
      <Tache p={[0, 0.2, -50]} s={[26, 40]} c="#C9A6FF" o={0.3 * (1 - froid)} />
      <Reflet p={reflet} e={E_REFLET} pose={R.pose} T={Th} lueur={gel ? 0.7 : 1} />
      {/* l'ombre immense du Reflet qui s'étire sur le damier jusqu'aux pieds des danseurs */}
      <mesh position={[0, 0.2, -30]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[9, 58]} />
        <meshBasicMaterial map={halo()} color="#0A0418" transparent opacity={0.55} depthWrite={false} />
      </mesh>
      {mains && (
        <>
          <Lueur p={mainMonde(reflet, 0, E_REFLET, R.pose, -1)} s={6} c="#6CF2E6" o={0.7} />
        </>
      )}
      {liste.map(({ id, a, d }, i) => {
        const r = retouche(id, a, T, ev);
        const aa: Acteur = { ...a, p: r.p ?? a.p, pose: r.pose };
        const lumMain = mains && id !== "dormeur" && r.pose.brasG.z !== undefined && r.pose.brasG.z > 2.4 && d < 150;
        return i < nbDetail || id === "lina" ? (
          <group key={id}>
            <Perso id={id} a={aa} frame={frame} t={tActeur} pose={r.pose} />
            <GelOmbre a={aa} d={d} />
            {lumMain && <Lueur p={mainMonde(aa.p, aa.ry, aa.echelle, r.pose, 1)} s={2.8} c="#6CF2E6" o={0.6} />}
          </group>
        ) : (
          <group key={id}>
            <Silhouette a={aa} t={tActeur} />
            {d < 60 && <Ombre x={a.p[0]} z={a.p[2]} y={0.16} r={0.8 * a.echelle} o={0.4} etire={1.25} />}
            {lumMain && <Lueur p={mainMonde(aa.p, aa.ry, aa.echelle, r.pose, 1)} s={2.8} c="#6CF2E6" o={0.6} />}
          </group>
        );
      })}
      {/* S4 : faisceau froid sur Lina, fils invisibles tendus sur ses poignets et ses chevilles */}
      {T >= ev.leveL - 0.4 && T < ev.fils + 2.0 && <FilsLina T={T} ev={ev} data={data} />}
      {/* S5 : le miroir qui apparaît entre la foule et le Reflet, plan de symétrie */}
      {miroirK > 0.01 && <PlanMiroir k={miroirK} T={T} />}
      {/* S6 : le ciel se fissure sur la salle de danse de Maya */}
      {apresCrack && (
        <>
          <mesh position={[0, 70, PANE_Z]} renderOrder={-2}>
            <planeGeometry args={[420, 280]} />
            <meshBasicMaterial map={texCiel()} transparent opacity={veil} depthWrite={false} fog={false} />
          </mesh>
          <Fissures segs={zones.donnees.cracks} centre={PANE_CENTRE} rayon={rayonFissure} o={1 - 0.15 * lis(entre(T, ev.crack0 + 2, ev.crack0 + 5))} />
          <Lueur p={[PANE_CENTRE[0], PANE_CENTRE[1], PANE_Z + 1]} s={150} c="#BFF8FF" o={0.5 * (1 - lis(entre(T, ev.crack0 + 0.2, ev.crack0 + 1.4)))} />
          <group position={[DX_SALLE, 0, PANE_Z - sMaya * SB.d]} rotation={[0, Math.PI, 0]} scale={sMaya}>
            <SalleContenu zones={zones} T={T} frame={frame} data={data} embed />
          </group>
        </>
      )}
    </>
  );
};

/** Fils invisibles : lignes lumineuses fines tendues du ciel vers les poignets et les chevilles de Lina. */
const FilsLina: React.FC<{ T: number; ev: Record<string, number>; data: DonneesConte }> = ({ T, ev, data }) => {
  const a = data.acteur("lina", T);
  if (!a) return null;
  const r = retouche("lina", a, T, ev);
  const p: V3 = r.p ?? a.p;
  const visible = lis(entre(T, ev.fils - 0.1, ev.fils + 0.5)) * (1 - lis(entre(T, ev.fils + 1.5, ev.fils + 1.9)));
  const pts: V3[] = [mainMonde(p, a.ry, a.echelle, r.pose, 1), mainMonde(p, a.ry, a.echelle, r.pose, -1)];
  const ch = (cote: 1 | -1): V3 => {
    const c = cheville(r.pose, cote);
    const e = a.echelle;
    return [p[0] + (c.c[0] * Math.cos(a.ry) + c.c[2] * Math.sin(a.ry)) * e, p[1] + c.c[1] * e, p[2] + (-c.c[0] * Math.sin(a.ry) + c.c[2] * Math.cos(a.ry)) * e];
  };
  const tous = [...pts, ch(1), ch(-1)];
  return (
    <>
      <Faisceau p={[p[0], 30, p[2]]} dir={[0, -1, 0]} long={30} rayon={4.2} c="#DFF4FF" o={0.07 * (0.4 + 0.6 * lis(entre(T, ev.leveL - 0.4, ev.tente)))} />
      {visible > 0.01 &&
        tous.map((q, i) => (
          <group key={i}>
            <Fil a={q} b={[q[0] + (i % 2 ? 1.5 : -1.5) * 3, 34, q[2] - 2.0]} r={0.03} o={0.75 * visible} />
            <Lueur p={q} s={1.6} c="#E8FBFF" o={0.75 * visible} />
          </group>
        ))}
    </>
  );
};

/** Le miroir : un grand plan translucide, cerné de lumière, entre les danseurs et le Reflet (z = -36). */
const PlanMiroir: React.FC<{ k: number; T: number }> = ({ k, T }) => (
  <group position={[0, 0, PLAZA.z0 + 4]}>
    <mesh position={[0, 15, 0]} renderOrder={3}>
      <planeGeometry args={[56, 30]} />
      <meshBasicMaterial color="#BFEFFF" transparent opacity={0.26 * k} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
    </mesh>
    {[[-28, 15, 0.3, 30], [28, 15, 0.3, 30], [0, 0.1, 56, 0.3], [0, 30, 56, 0.3]].map(([x, y, w, h], i) => (
      <mesh key={i} position={[x, y, 0.05]} renderOrder={4}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#E8FBFF" transparent opacity={0.85 * k} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    ))}
    <mesh position={[0, 15, 0.06]} renderOrder={4}>
      <planeGeometry args={[0.35, 30]} />
      <meshBasicMaterial color="#6CF2E6" transparent opacity={(0.5 + 0.3 * Math.sin(T * 8)) * k} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ La salle de danse (Maya)
function poseMaya(T: number, ev: Record<string, number>): Pose {
  if (T >= ev.repart) return poseMayaRepart(T, lis(entre(T, ev.repart, ev.repart + 0.5)));
  if (T >= ev.debout) return poseMayaDebout(T, lis(entre(T, ev.debout, ev.sourit + 0.4)));
  if (T >= ev.leve) return poseMayaRelevee(T, lis(entre(T, ev.leve, ev.debout)));
  return poseMayaAssise(T, 1, T < ev.stopM ? 1 : 0);
}
export const emotionMaya = (T: number, ev: Record<string, number>) => (T < ev.stopM + 0.5 ? "larmes" : T < ev.debout ? "triste" : T < ev.sourit ? "apaise" : "sourire");

/** Maya (queue-de-cheval, cheville bandée) et son reflet, la chaîne, le miroir : en place (SALLE) ou intégrée au ciel de la ville. */
/** Décalage latéral (monde) de la salle intégrée au ciel : Maya apparaît à côté du Reflet, pas derrière lui. */
export const DX_SALLE = -7;
const SalleContenu: React.FC<{ zones: ZonesDansemiroir; T: number; frame: number; data: DonneesConte; embed?: boolean }> = ({ zones, T, frame, data, embed = false }) => {
  const ev = data.ev;
  const a = data.acteur("maya", T);
  const cles = clesDe(ev);
  const silence = T >= ev.stopM && T < ev.debout + 0.3;
  const k = silence ? 0 : 1;
  const chaud = lis(entre(T, ev.debout, ev.sourit + 0.6));
  const tint: Teinte = embed ? [0.6, 0.6, 0.78] : mix3([0.78, 0.82, 1.0], [1.12, 1.0, 0.84], silence ? 0.15 : 0.45 + 0.55 * chaud);
  const lum: Teinte = embed ? [0.95, 0.88, 0.9] : mix3([0.9, 0.95, 1.2], [1.35, 1.1, 0.85], 0.35 + 0.65 * chaud);
  const mp = poseMaya(T, ev);
  const pm: V3 = a ? [a.p[0] - SALLE[0], a.p[1], a.p[2] - SALLE[2]] : [0, 0, -5.2];
  const ch = cheville(mp, -1);
  const gel = T >= ev.stopM && T < ev.repart;
  const zM = MIROIR.z;
  const musique = T < ev.stopM || T >= ev.repart;
  const beat = Math.exp(-((T / BATTEMENT) % 1) * 4.2);
  const tPerso: Teinte = embed ? [1.05, 1.0, 0.95] : mix3([0.9, 0.95, 1.1], [1.1, 1.0, 0.92], 0.4 + 0.6 * chaud);
  const mayaEl = (
    <Avatar p={pm} ry={Math.PI} pose={mp} tenue={a?.tenue ?? ({} as never)} emotion={emotionMaya(T, ev)} frame={frame} graine={0.2} teinte={tPerso} echelle={1} sansClin>
      <Accessoires id="maya" t={tPerso} pose={mp} />
      {/* bandage à la cheville droite : manchon blanc, bande rouge, poche de glace bleue */}
      <group position={ch.c} rotation={[ch.angle, 0, 0]}>
        <Bloc p={[0, 0, 0]} s={[0.55, 0.34, 0.55]} c="#FFFFFF" t={tPerso} />
        <Bloc p={[0, 0.02, 0.0]} s={[0.575, 0.07, 0.575]} c="#E04A5A" t={tPerso} />
        <Bloc p={[0.22, 0.12, 0.12]} s={[0.22, 0.22, 0.2]} c="#7FD6FF" t={tPerso} />
      </group>
    </Avatar>
  );
  return (
    <>
      <group position={embed ? [0, 0, 0] : [SALLE[0], 0, SALLE[2]]}>
        <Zone g={embed ? zones.salleNue : zones.salle} t={tint} />
        <Zone g={embed ? zones.salleNueLum : zones.salleLum} t={lum} />
        <Zone g={embed ? zones.salleNueDehors : zones.salleDehors} t={[1, 1, 1]} />
        {/* spots tièdes au plafond et lueur de la chaîne qui bat avec la musique */}
        <Faisceau p={[0, SB.h - 0.2, -5]} dir={[0, -1, 0]} long={SB.h} rayon={3.8} c="#FFE2B0" o={(embed ? 0.03 : 0.07) * (silence ? 0.5 : 1)} />
        {!embed && <Faisceau p={[-8, SB.h - 0.2, 2]} dir={[0.4, -1, -0.4]} long={SB.h + 2} rayon={2.8} c="#FFD9A0" o={0.04} />}
        <Tache p={[0, 0.1, -5]} s={[12, 9]} c="#FFE2B0" o={(embed ? 0.16 : 0.28) * (silence ? 0.5 : 1) + 0.12 * chaud} />
        <Lueur p={[3.6, 1.1, -6.0]} s={musique ? 4.5 + 2 * beat : 2.4} c="#6CF2E6" o={musique ? 0.35 + 0.4 * beat : 0.05} />
        {mayaEl}
        <Ombre x={pm[0]} z={pm[2] + 0.6} y={0.07} r={1.7} o={0.45} etire={1.1} />
        {!embed && (
          <>
            {/* la glace : la ville minuscule, très loin derrière ; le reflet de Maya, un peu plus près */}
            <MiroirGlace T={T} ev={ev} cles={cles} gel={gel} />
            <group position={[0, 0, 2 * zM]} scale={[1, 1, -1]}>
              <Avatar p={pm} ry={Math.PI} pose={mp} tenue={a?.tenue ?? ({} as never)} emotion={emotionMaya(T, ev)} frame={frame} graine={0.2} teinte={[0.78, 0.8, 0.95]} echelle={1} sansClin>
                <Accessoires id="maya" t={[0.78, 0.8, 0.95]} pose={mp} />
              </Avatar>
            </group>
          </>
        )}
        <Poussiere T={T} centre={[0, 5, -3]} demi={[13, 5, 10]} n={90} opacite={0.5} />
        {silence && <Lueur p={[0, 4, -4]} s={30} c="#8FA8FF" o={0.1} />}
        {chaud > 0.01 && <Lueur p={[pm[0], 3, pm[2]]} s={14} c="#FFC27A" o={0.28 * chaud} />}
      </group>
    </>
  );
};

const MiroirGlace: React.FC<{ T: number; ev: Record<string, number>; cles: ReturnType<typeof partition>; gel: boolean }> = ({ T, ev, cles, gel }) => {
  const cv = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1280;
    c.height = 440;
    return c;
  }, []);
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [cv]);
  const flash = Math.max(0, 1 - Math.max(0, T - ev.stopM) / 0.35) * (T >= ev.stopM && T < ev.stopM + 0.35 ? 1 : 0);
  useLayoutEffect(() => {
    dessinerMiroir(cv, { T, gel, flash }, cles, T < ev.stopM ? T : T < ev.repart ? ev.stopM : T);
    tex.needsUpdate = true;
  });
  const zM = MIROIR.z;
  const W = 150;
  const H = W * (440 / 1280);
  return (
    <>
      {/* fond profond (la ville) : plan large derrière la glace */}
      <mesh position={[0, 3.2, zM - 24]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={tex} toneMapped={false} fog={false} />
      </mesh>
      {/* glace : voile clair translucide + reflets diagonaux */}
      <mesh position={[0, (MIROIR.y0 + MIROIR.y1) / 2, zM + 0.02]} renderOrder={3}>
        <planeGeometry args={[MIROIR.x1 - MIROIR.x0, MIROIR.y1 - MIROIR.y0]} />
        <meshBasicMaterial color="#CFE8FF" transparent opacity={0.1} depthWrite={false} />
      </mesh>
      {[-8, -1, 6].map((x, i) => (
        <mesh key={i} position={[x, (MIROIR.y0 + MIROIR.y1) / 2, zM + 0.04]} rotation={[0, 0, 0.45]} renderOrder={3}>
          <planeGeometry args={[0.9 + i * 0.4, 14]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.08} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </>
  );
};

const Salle: React.FC<{ zones: ZonesDansemiroir; T: number; frame: number; data: DonneesConte }> = (p) => <SalleContenu {...p} />;

// ------------------------------------------------------------------ La chambre de la famille qui danse en dormant
const Maison: React.FC<{ zones: ZonesDansemiroir; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cles = clesDe(ev);
  const { Th, beat } = ambiance(T, ev);
  const liste = visibles(data, T, e.cam.pos, 80).filter((v) => lieuDe(v.a.p) === "maison");
  const win = FENETRE_MAISON;
  const wx = (win.x0 + win.x1) / 2;
  const couleurs = ["#FF5CB8", "#6CF2E6", "#FFE93B", "#B79BFF"];
  const tint: Teinte = [0.78, 0.8, 1.05];
  const tPerso: Teinte = [0.9 + 0.12 * beat, 0.88, 1.12];
  return (
    <>
      <Zone g={zones.chambre} t={tint} />
      <Zone g={zones.chambreLum} t={[1.25, 1.2, 1.2]} />
      <Zone g={zones.dehors} t={[1, 1, 1]} />
      <group position={e.cam.pos}>
        <Ciel lune={[40, 130, -280]} rayonLune={24} couleurLune="#EFE2FF" />
      </group>
      {/* projecteurs de la fête qui balaient la chambre par la fenêtre */}
      {[0, 1, 2].map((i) => {
        const a = Th * 0.9 + i * 2.1;
        return <Faisceau key={i} p={[MAISON[0] + wx + Math.sin(a) * 1.5, 4.6, MAISON[2] - 7.6]} dir={[Math.sin(a) * 0.9, -0.35, 1]} long={24} rayon={3.4} c={couleurs[i]} o={0.07} />;
      })}
      <Lueur p={[MAISON[0] + wx, 4.6, MAISON[2] - 7.4]} s={14} c={couleurs[Math.floor(Th * 2) % 4]} o={0.45} />
      {[0, 1, 2].map((i) => (
        <Tache key={i} p={[MAISON[0] + Math.sin(Th * 0.9 + i * 2.1) * 6, 0.12, MAISON[2] - 1.2 + Math.cos(Th * 0.7 + i) * 3]} s={[8, 6]} c={couleurs[i]} o={0.4} />
      ))}
      <Lueur p={[MAISON[0] - 1.8, 2.5, MAISON[2] - 6.8]} s={5} c="#FFE9A0" o={0.6} />
      <Tache p={[MAISON[0] - 4, 0.1, MAISON[2] - 2]} s={[9, 7]} c="#FFE9A0" o={0.2} />
      <Poussiere T={T} centre={[MAISON[0], 4, MAISON[2]]} demi={[9, 4, 7]} n={60} opacite={0.45} couleur="#FFE9F6" />
      {liste.map(({ id, a, d }) => {
        let pose: Pose;
        let p: V3 = a.p;
        let rx = 0;
        if (id === "papa") {
          pose = poseSommeil(T, 0);
          p = [a.p[0], LIT_PAPA.matelas + 0.46, a.p[2]];
          rx = -Math.PI / 2;
        } else {
          const m = pasMaitre(cles, Th + (id === "petit" ? 0.0 : 0.0));
          pose = { ...m, tete: [0.2 * Math.sin(Th * 1.3), 0.25] };
        }
        const aa: Acteur = { ...a, p, pose, rx };
        return (
          <group key={id}>
            <Perso id={id} a={aa} frame={frame} t={tPerso} pose={pose} />
            {rx === 0 && d < 40 && <Ombre x={p[0]} z={p[2]} y={0.12} r={0.8 * a.echelle} o={0.4} etire={1.2} />}
          </group>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ La vitre : dernière image
const Vitre: React.FC<{ zones: ZonesDansemiroir; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const lina = data.acteur("linaV", T);
  const maya = data.acteur("mayaV", T);
  const bat = Math.abs(Math.sin(T * Math.PI * 2));
  const approche = lis(entre(T, ev.cloture - 0.4, ev.cloture + 1.2));
  const V = VITRE_W;
  return (
    <>
      <group position={VITRE}>
        <Zone g={zones.vitre} t={[0.95, 0.9, 1.05]} />
        <Zone g={zones.vitreLum} t={[1.3, 1.2, 1.3]} />
        <mesh position={[0, 14, -24]}>
          <planeGeometry args={[110, 66]} />
          <meshBasicMaterial map={texBokeh(false)} toneMapped={false} fog={false} />
        </mesh>
        <mesh position={[0, 14, 18]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[110, 66]} />
          <meshBasicMaterial map={texBokeh(true)} toneMapped={false} fog={false} />
        </mesh>
        {/* la vitre : glace translucide, fêlée, éclat de lumière là où se touchent les mains */}
        <mesh position={[0, (V.y0 + V.y1) / 2, 0]} renderOrder={3}>
          <planeGeometry args={[V.x1 - V.x0, V.y1 - V.y0]} />
          <meshBasicMaterial color="#CFE8FF" transparent opacity={0.12} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.77, 2.6, 0.01]} renderOrder={4}>
          <planeGeometry args={[6, 6]} />
          <meshBasicMaterial map={texFelure()} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
        </mesh>
        <Lueur p={[0.77, 1.75, 0]} s={3.4 + 1.2 * bat} c="#FFFFFF" o={0.6 * approche + 0.15} />
        {/* côté ville : lueurs magenta et turquoise ; côté salle : lueur ambre */}
        <Lueur p={[-6, 6, -9]} s={30} c="#FF5CB8" o={0.3} />
        <Lueur p={[6, 8, -12]} s={30} c="#6CF2E6" o={0.28} />
        <Lueur p={[2, 6, 7]} s={26} c="#FFC27A" o={0.34} />
        <Tache p={[0, 0.15, -4]} s={[16, 10]} c="#FF5CB8" o={0.25} />
        <Tache p={[0, 0.15, 4]} s={[16, 10]} c="#FFC27A" o={0.28} />
        <Confettis T={T} centre={[0, 0, -8]} demi={[14, 0, 10]} haut={20} n={90} taille={0.28} o={0.8} chute={0.5} />
        <Poussiere T={T} centre={[0, 5, 8]} demi={[9, 4, 8]} n={50} opacite={0.5} />
      </group>
      {lina && <Perso id="linaV" a={lina} frame={frame} t={[1.05, 1.0, 1.15]} pose={poseLinaVitre(T)} />}
      {maya && <Perso id="mayaV" a={maya} frame={frame} t={[1.12, 1.02, 0.92]} pose={poseMayaVitre(T)} />}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeDansemiroir: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireDansemiroir(), []);
  const T = frame / 30;
  const lieu = lieuDe(e.cam.pos);
  return (
    <>
      {lieu === "ville" && <Ville zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "maison" && <Maison zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "salle" && <Salle zones={zones} T={T} frame={frame} data={data} />}
      {lieu === "vitre" && <Vitre zones={zones} T={T} frame={frame} e={e} data={data} />}
    </>
  );
};
void VILLE;
void EST;
void PAS;
void retard;
void lisse;
void Tache;
