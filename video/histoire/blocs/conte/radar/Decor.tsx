/**
 * « Le radar piéton » (humour) — le monde, en mode cinéma : une rue en plein jour. Soleil haut côté route (ombres portées nettes, cadré sur ce que vise
 * la caméra), ciel bleu et sol clair en ambiance, reflets d'environnement doux ; le flash du radar est une vraie lumière ponctuelle (et une barre émissive
 * qui fleurit dans le bloom). Calques collés à la caméra : le titre d'accroche (0–3 s) et le compteur « AMENDES : n ».
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { BOITE, acteurs, eclair, radarPt, type DonneesR, type Ev } from "./histoire";
import { accessoires, decor } from "./monde";
import { Dessin, liste, repereEcran, type Liste } from "./objets";
import { figure } from "./persos";
import type { EtatR } from "./plans";
import { texCompteur, texTitre } from "./toile";

/** Nombre d'amendes distribuées à l'instant T (et instant de la dernière). */
export function amendes(e: Ev, T: number): { n: number; t0: number } {
  const l = [e.colle1, e.colle2, e.colle3, e.colle4, e.colle5, e.amende6, e.colle7, e.amende8 + 0.1];
  let n = 0;
  let t0 = -9;
  for (const x of l)
    if (T >= x) {
      n++;
      t0 = x;
    }
  return { n, t0 };
}

const Lumieres: React.FC<{ e: EtatConte; flash: number }> = ({ e, flash }) => {
  const f = e.cam.look;
  const foyer: [number, number, number] = [f[0], 0, Math.max(-3, Math.min(4, f[2]))];
  const fl = radarPt([BOITE.flash[0], BOITE.flash[1], BOITE.flash[2] + 0.6]);
  return (
    <>
      <AmbianceCine ciel="#DCEBFF" sol="#B8A890" i={0.9} />
      <EnvCine i={0.4} />
      <SoleilCine pos={[foyer[0] - 12, 22, foyer[2] + 15]} cible={foyer} couleur="#FFF3DE" i={3.3} zone={15} portee={70} />
      {flash > 0.01 ? <pointLight position={fl} color="#F4F8FF" intensity={260 * flash} distance={26} decay={2} /> : null}
    </>
  );
};

export const MondeRadar: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesR;
  const T = frame / 30;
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
  const st = e as EtatR;
  const titre = st.titre ?? 0;
  const { n, t0 } = amendes(d.e, T);
  const voirCompteur = st.compteur ?? T >= 3.0;
  const calques = useMemo(() => {
    const L: Liste = liste();
    if (titre > 0.01)
      L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.2 + 0.02 * (1 - titre), 0.84 * (0.92 + 0.08 * titre), 1024 / 420), tex: texTitre(), brut: 1.0, alpha: true, opac: Math.round(titre * 10) / 10, dessus: true });
    if (voirCompteur) {
      const u = T - t0;
      const pop = u >= 0 && u < 0.6 ? 1 + 0.22 * Math.exp(-u / 0.12) * Math.cos(u * 26) : 1;
      L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.085, 0.52 * pop, 900 / 170), tex: texCompteur(n), brut: 1.0, alpha: true, dessus: true });
    }
    return L;
  }, [e.cam, titre, voirCompteur, n, t0, T]);
  return (
    <>
      <Lumieres e={e} flash={eclair(d.e, T)} />
      <Dessin key="fixe" l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={calques} />
    </>
  );
};

export const cielRadar = (e?: EtatConte) => e?.ciel ?? "#8CC8F2";
