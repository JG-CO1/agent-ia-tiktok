/**
 * « Le commissariat des tickets » (humour) — le monde, en mode cinéma. Dedans (lieu 0) : lumière zénithale blanche « des néons » à ombres portées
 * (le plafond ne projette pas d'ombre), ambiance claire, reflets doux, lampes ponctuelles sous les néons ; le gyrophare de la machine est une vraie
 * lumière orange quand il tourne. Dehors (lieu 1, S1) : soleil de plein jour côté rue. Calques collés à la caméra : titre d'accroche (0–3 s),
 * compteur « TICKETS : n », pictogramme « ◀◀ » pendant le rembobinage.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { MACHINE, acteurs, compteur, machine, type DonneesC } from "./histoire";
import { accessoires, decor } from "./monde";
import { Dessin, liste, repereEcran, type Liste } from "./objets";
import { figure } from "./persos";
import type { EtatC } from "./plans";
import { texCompteur, texRembobine, texTitre } from "./toile";

const Lumieres: React.FC<{ lieu: number; gyro: number; T: number }> = ({ lieu, gyro, T }) => {
  const g = gyro > 0.5 ? 0.6 + 0.4 * Math.sin(T * 14) : 0;
  if (lieu === 1)
    return (
      <>
        <AmbianceCine ciel="#DCEBFF" sol="#B8A890" i={0.9} />
        <EnvCine i={0.4} />
        <SoleilCine pos={[30, 22, 12]} cible={[10, 0, 3]} couleur="#FFF3DE" i={3.2} zone={13} portee={70} />
      </>
    );
  return (
    <>
      <AmbianceCine ciel="#FFFFFF" sol="#CFC4B0" i={0.78} />
      <EnvCine i={0.42} />
      <SoleilCine pos={[-2.5, 24, 2]} cible={[0, 0, 0]} couleur="#FFFBF2" i={2.1} zone={10.5} portee={60} rayon={3} />
      <pointLight position={[-1, 4.9, -3.5]} color="#F4F8FF" intensity={14} distance={14} decay={2} />
      <pointLight position={[3, 4.9, -1]} color="#F4F8FF" intensity={12} distance={14} decay={2} />
      <pointLight position={[-3, 4.9, 3]} color="#F4F8FF" intensity={10} distance={14} decay={2} />
      {g > 0.01 ? <pointLight position={[MACHINE[0], 3.3, MACHINE[2] + 0.6]} color="#FF6A1A" intensity={30 * g} distance={9} decay={2} /> : null}
    </>
  );
};

export const MondeCommissariat: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesC;
  const T = frame / 30;
  const st = e as EtatC;
  const fixe = decor();
  const mobile = useMemo(() => {
    const L: Liste = liste();
    const A = acteurs(d, T);
    for (const a of A) figure(L, a, T);
    const X = accessoires(d, T, A);
    for (const b of X.b) L.b.push(b);
    for (const p of X.p) L.p.push(p);
    return L;
  }, [d, T]);
  const titre = st.titre ?? 0;
  const { n, t0 } = compteur(d.e, T);
  const voirCompteur = st.compteur ?? T >= 3.0;
  const rembob = T >= d.e.retour && T < d.e.retour + 1.0 && Math.floor((T - d.e.retour) * 4) % 2 === 0;
  const calques = useMemo(() => {
    const L: Liste = liste();
    if (titre > 0.01)
      L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.2 + 0.02 * (1 - titre), 0.84 * (0.92 + 0.08 * titre), 1024 / 420), tex: texTitre(), brut: 1.0, alpha: true, opac: Math.round(titre * 10) / 10, dessus: true });
    if (voirCompteur) {
      const u = T - t0;
      const pop = u >= 0 && u < 0.6 ? 1 + 0.22 * Math.exp(-u / 0.12) * Math.cos(u * 26) : 1;
      L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.085, 0.52 * pop, 900 / 170), tex: texCompteur(n), brut: 1.0, alpha: true, dessus: true });
    }
    if (rembob) L.p.push({ m: repereEcran(e.cam, 2, 0.82, 0.2, 0.22, 2), tex: texRembobine(), brut: 1.0, alpha: true, dessus: true });
    return L;
  }, [e.cam, titre, voirCompteur, n, t0, T, rembob]);
  return (
    <>
      <Lumieres lieu={st.lieu ?? 0} gyro={machine(d, T).gyro} T={T} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={calques} />
    </>
  );
};

export const cielCommissariat = (e?: EtatConte) => e?.ciel ?? "#CFE3D8";
