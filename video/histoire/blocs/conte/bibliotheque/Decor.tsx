/**
 * « Dans cette bibliothèque, chaque livre te vole un mot » — décor dynamique : la grande bibliothèque (lumière chaude, puis sombre et froide quand les livres volent ses mots, puis dorée au final),
 * nappes de lumière des hautes fenêtres, poussière, lampes vertes, panneaux, le livre de l'accroche, les pages qui s'envolent, les mots lumineux qui se défont, le grand livre du lutrin
 * (lignes qui tremblent, pages qui tournent, dernière page écrite mot à mot), les livres qui s'ouvrent au final, les lettres d'or et les histoires qui prennent vie ; et la chambre du souvenir doré.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import type { Teinte } from "../../avatar";
import { Tache, Zone, type DonneesConte, type EtatConte } from "../lib";
import { mel } from "../../maths";
import { A_LUTRIN, BUREAU, FENETRES_Z, GRAND_LIVRE, LIVRE_ACCROCHE, LIVRE_LUTRIN, LUSTRES_Z, LUTRIN, PANNEAUX, RAYONS_Z, RELIURES, TABLES, TABLE_H, ZN, ch, construireBibliotheque, construireChambre } from "./monde";
import { CENTRE_FINAL, COULEURS_LIVRES, E_MOI, LIVRE_RAYON, MERE_BUREAU, NB_VIVANTS, dore, estSouvenir, livreLutrin, livreVivant, mereFond, motsPerdus, pageVol, pages, poitrine, sm, sombre, type Ev } from "./histoire";
import { Foule, acteursDe, acteurAff } from "./persos";
import { Bougie, Etoiles, Histoires, LettresOr, Livre, Lueur, MotLumineux, PageVolante, Panneau, Poussiere, PoussiereRayon, Rayon, TitreEcran } from "./objets";
import { motsDernierePage, texPageDerniere, texPageLignes, texPageTexte, texPageVierge } from "./toile";

const PI = Math.PI;
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function hexMix(a: string, b: string, k: number): string {
  return `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString()}`;
}
/** Couleur du fond (brume) de la bibliothèque à l'instant T. */
export function fondBiblio(T: number, ev: Ev): string {
  return hexMix(hexMix("#1E130B", "#090B15", sombre(T, ev)), "#3A2610", dore(T, ev) * 0.8);
}
export const FOND_SOUVENIR = "#2C1B08";

let memoB: ReturnType<typeof construireBibliotheque> | null = null;
let memoC: ReturnType<typeof construireChambre> | null = null;
const biblio = () => (memoB ??= construireBibliotheque());
const chambre = () => (memoC ??= construireChambre());

/** Les nappes de lumière : [haut, bas, largeur]. */
const RAYONS: Array<[V3, V3, number]> = [
  ...FENETRES_Z.map((z): [V3, V3, number] => [[23.4, 19.2, z], [-2.5, 0.2, z - 2.5], 4.2]),
  [[0, 17.5, ZN + 1], [0, 1.0, LUTRIN[2] + 1.6], 6.2],
];

// ------------------------------------------------------------------ La chambre du souvenir
const Chambre: React.FC<{ T: number; frame: number; data: DonneesConte; cam: V3 }> = ({ T, frame, data, cam }) => {
  const g = chambre();
  const ev = data.ev;
  const nuit = T > ev.s5;
  const tP: Teinte = nuit ? [0.82, 0.62, 0.42] : [1.12, 0.88, 0.56];
  const tL: Teinte = nuit ? [1.0, 0.95, 0.9] : [1.3, 1.1, 0.75];
  const liste = acteursDe(data, T, cam, 60);
  const fond = nuit ? mereFond(T, ev) : 0;
  const m = MERE_BUREAU;
  return (
    <>
      <Zone g={g.piece} t={tP} />
      <Zone g={g.lum} t={tL} />
      {!nuit && <Zone g={g.chaise} t={tP} />}
      {nuit && <Zone g={g.bureau} t={[1.05, 0.8, 0.52]} />}
      <Lueur p={ch(3.0, 2.6, -5.5)} s={9} c="#FFC870" o={nuit ? 0.25 : 0.5} />
      <Tache p={ch(0.6, 1.62, -3.2)} s={[7, 6]} c="#FFD890" o={nuit ? 0.12 : 0.3} />
      {nuit && (
        <>
          <Bougie p={ch(BUREAU.x - 1.25, BUREAU.h + 0.5, BUREAU.z + 0.1)} T={T} />
          <Livre p={ch(BUREAU.x, BUREAU.h + 0.2, BUREAU.z - 0.25)} rot={[PI / 2, PI, 0]} w={1.5} h={1.0} ouv={1} couleur={COULEURS_LIVRES[3]} t={[1.1, 0.95, 0.7]} laiton pageD={texPageLignes(0)} pageG={texPageLignes(1, true)} />
          <Lueur p={ch(BUREAU.x, BUREAU.h + 0.5, BUREAU.z - 0.25)} s={3.4} c="#FFD27A" o={0.35} />
          <Tache p={ch(BUREAU.x, BUREAU.h + 0.02, BUREAU.z)} s={[4.5, 2.6]} c="#FFC870" o={0.4} />
        </>
      )}
      <Foule liste={liste} frame={frame} T={T} teinte={(_p, a) => (a.id === "mere" ? [1.35, 1.12, 0.78] : nuit ? [0.85, 0.72, 0.6] : [1.15, 0.98, 0.72])} ombres={0.25} />
      {/* poussière d'or du souvenir ; maman s'efface en poussière à la fin du second souvenir */}
      <Poussiere centre={ch(0, 3.6, -1)} demi={[6, 3.4, 5]} T={T} n={70} couleur="#FFD890" o={0.55} taille={0.13} monte={0.02} />
      {fond > 0.02 && <Poussiere centre={[m[0], 2.2, m[2]]} demi={[0.9, 2.0, 0.6]} T={T} n={90} couleur="#FFE2A0" o={0.95 * Math.sin(Math.min(1, fond) * PI * 0.85 + 0.2)} taille={0.2} monte={0.35} />}
      {fond > 0.02 && <Lueur p={[m[0], 2.4, m[2]]} s={6 + 4 * fond} c="#FFD27A" o={0.5 * Math.sin(fond * PI)} />}
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeBibliotheque: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev;
  const cam = e.cam.pos;
  const souvenir = cam[0] > 150;
  const g = useMemo(() => biblio(), []);
  if (souvenir) return <Chambre T={T} frame={frame} data={data} cam={cam} />;

  const s = sombre(T, ev);
  const d = dore(T, ev);
  const mix3 = (chaud: Teinte, froid: Teinte, or: Teinte): Teinte => mixT(mixT(chaud, froid, s), or, d);
  const tS = mix3([0.8, 0.66, 0.5], [0.34, 0.37, 0.5], [1.08, 0.88, 0.58]);
  const tLi = mix3([0.98, 0.82, 0.62], [0.38, 0.41, 0.56], [1.22, 1.0, 0.66]);
  const tLu = mix3([1.2, 1.05, 0.78], [0.5, 0.56, 0.8], [1.45, 1.22, 0.8]);
  const tV = mix3([0.95, 1.1, 0.85], [0.42, 0.75, 0.62], [1.15, 1.25, 0.85]);
  const tP = mix3([1.0, 0.9, 0.78], [0.6, 0.65, 0.86], [1.18, 1.02, 0.78]);
  const lampes = (1 - 0.6 * s) * (0.92 + 0.08 * Math.sin(T * 3.1));
  const liste = acteursDe(data, T, cam, 150);
  const moi = acteurAff(data, "moi", T);
  const tPerso = (p: V3): Teinte => {
    // sous la verrière du fond, la lumière est plus vive
    const k = p[2] < -54 ? 0.22 : 0;
    return [tP[0] * (1 + k), tP[1] * (1 + k * 0.9), tP[2] * (1 + k * 0.6)];
  };
  const mots = motsPerdus(ev);
  const pg = pages(ev);
  const ll = livreLutrin(T, ev);
  const titre = sm(T, 0.08, 0.4) * (1 - sm(T, ev.nef - 0.55, ev.nef - 0.15));
  const or = sm(T, ev.comprends - 0.1, ev.ces + 0.8);
  const variante = ll.tremble > 0.15 ? Math.floor(T * 14) % 3 : 0;
  const jx = ll.tremble > 0.15 ? Math.sin(T * 61) * 0.012 * ll.tremble : 0;
  const jy = ll.tremble > 0.15 ? Math.sin(T * 47 + 1) * 0.012 * ll.tremble : 0;
  const motsPage = ll.mode === "manuscrit" ? motsDernierePage() : [];
  const pw = GRAND_LIVRE.w / 2 - 0.05 * (GRAND_LIVRE.w / 1.1);
  const ph = GRAND_LIVRE.h - 0.07 * (GRAND_LIVRE.w / 1.1);
  const accroche = sm(T, 0.25, 1.15);
  const prisLivre = T >= ev.prend;

  return (
    <>
      <Zone g={g.structure} t={tS} />
      <Zone g={g.livres} t={tLi} />
      <Zone g={g.lum} t={tLu} />
      <Zone g={g.vert} t={tV} />

      {/* panneaux de l'entrée */}
      <Panneau p={PANNEAUX.chuchotez.p} w={PANNEAUX.chuchotez.w} h={PANNEAUX.chuchotez.h} lignes={["CHUCHOTEZ"]} />
      <Panneau p={PANNEAUX.courez.p} w={PANNEAUX.courez.w} h={PANNEAUX.courez.h} lignes={["NE COUREZ PAS"]} />
      <Panneau p={PANNEAUX.hasard.p} w={PANNEAUX.hasard.w} h={PANNEAUX.hasard.h} lignes={["N'OUVREZ RIEN", "AU HASARD"]} />

      {/* lumière : nappes dorées des fenêtres, taches au sol, poussière en suspension */}
      {RAYONS.map(([a, b, l], i) => {
        const fond = i === RAYONS.length - 1;
        return (
          <React.Fragment key={i}>
            <Rayon de={a} vers={b} l={l} c={fond ? "#FFE2A8" : "#FFD48A"} o={(fond ? 0.34 + 0.16 * sm(T, ev.mais, ev.unOuvrage) : 0.24) * (1 - 0.72 * s) + 0.14 * d} cam={cam} />
            <Tache p={[b[0], b[1] + 0.25, b[2]]} s={[l * 2.2, l * 1.7]} c="#FFD890" o={(fond ? 0.5 : 0.34) * (1 - 0.7 * s)} />
          </React.Fragment>
        );
      })}
      <PoussiereRayon rayons={RAYONS} T={T} o={0.75 * (1 - 0.6 * s)} />
      <Lueur p={[0, 17.2, ZN + 1.2]} s={30} c="#FFE2A8" o={0.42 * (1 - 0.5 * s) + 0.2 * d} />
      {FENETRES_Z.map((z) => (
        <Lueur key={z} p={[23.2, 18.8, z]} s={15} c="#FFD890" o={0.36 * (1 - 0.6 * s)} />
      ))}

      {/* lampes vertes, appliques, lustres */}
      {TABLES.map(([x, , z], i) => (
        <Lueur key={`t${i}`} p={[x + (x < 0 ? -1.3 : 1.3), TABLE_H + 0.75, z - 0.25]} s={5.2} c="#C8FFB0" o={0.34 * lampes} />
      ))}
      {RAYONS_Z.map((z) => [-1, 1].map((sg) => <Lueur key={`a${z}${sg}`} p={[sg * 8.8, 4.5, z]} s={4.2} c="#C8FFB0" o={0.3 * lampes} />))}
      {[-10.5, -19.5, -28.5, -37.5].map((z) => [-1, 1].map((sg) => <Lueur key={`g${z}${sg}`} p={[sg * 20.6, 2.25, z]} s={4.6} c="#C8FFB0" o={0.3 * lampes} />))}
      {LUSTRES_Z.map((z) => (
        <Lueur key={`l${z}`} p={[0, 19.0, z]} s={13} c="#FFDFA0" o={0.4 * lampes} />
      ))}
      <Poussiere centre={[cam[0], Math.max(4, cam[1]), cam[2] - 9]} demi={[8, 4, 9]} T={T} n={60} couleur={d > 0.3 ? "#FFE2A0" : "#E8DCC8"} o={0.3 * (1 - 0.5 * s) + 0.4 * d} taille={0.1} />

      {/* le livre de l'accroche : il s'ouvre tout seul sur la table */}
      <Livre p={[LIVRE_ACCROCHE[0], LIVRE_ACCROCHE[1] + 0.175, LIVRE_ACCROCHE[2]]} rot={[-PI / 2, 0, 0]} w={1.5} h={1.05} ouv={accroche} couleur="#7A2E1E" t={tLi} pageD={T > ev.pageA + 0.5 ? texPageVierge(1) : texPageTexte(5)} pageG={texPageTexte(6, true)} />
      {T < ev.s2 && <Lueur p={[LIVRE_ACCROCHE[0], LIVRE_ACCROCHE[1] + 0.6, LIVRE_ACCROCHE[2]]} s={4.4 + Math.sin(T * 7) * 0.2} c="#FFE2A8" o={0.55 * accroche * (1 - sm(T, ev.nef - 0.2, ev.nef + 0.4))} />}
      <TitreEcran cam={e.cam} cle="accroche" lignes={[[["CHAQUE LIVRE", "#FFFFFF"]], [["TE VOLE ", "#FFFFFF"], ["UN MOT", "#FFD24A"]]]} sy={0.165} o={titre} pop={0.9 + 0.1 * sm(T, 0.08, 0.34)} />

      {/* le livre qui dépasse du rayon (avant qu'il le prenne) */}
      {!prisLivre && (
        <>
          <Livre p={[LIVRE_RAYON[0], LIVRE_RAYON[1], LIVRE_RAYON[2] + 0.12 + 0.22 * sm(T, ev.jouvre, ev.prend)]} rot={[0, PI / 2, 0]} w={1.15} h={0.8} ouv={0} couleur={COULEURS_LIVRES[0]} t={tLi} />
          <Lueur p={[LIVRE_RAYON[0], LIVRE_RAYON[1], LIVRE_RAYON[2] + 0.5]} s={2.2} c="#FFE2A8" o={0.3 * sm(T, ev.je3, ev.alors)} />
        </>
      )}

      {/* les pages qui s'envolent */}
      {pg.map((q, i) => {
        const pv = pageVol(T - q.t, q.de, q.vers, q.g);
        return pv ? <PageVolante key={i} pv={pv} h={i === 0 ? 0.95 : 0.72} tex={texPageTexte(i + 1)} t={[1.02, 1.0, 0.94]} /> : null;
      })}

      {/* le grand livre du lutrin */}
      {ll.present && (
        <>
          <Livre
            p={[LIVRE_LUTRIN[0] + jx, LIVRE_LUTRIN[1] + jy * 0.4, LIVRE_LUTRIN[2]]}
            rot={[A_LUTRIN - PI / 2, 0, 0]}
            w={GRAND_LIVRE.w}
            h={GRAND_LIVRE.h}
            ouv={ll.ouv}
            couleur={COULEURS_LIVRES[3]}
            t={mixT(tLi, [1.25, 1.1, 0.85], 0.6)}
            laiton
            feuille={ll.feuille}
            pageD={ll.mode === "manuscrit" ? texPageDerniere() : texPageLignes(variante)}
            pageG={ll.mode === "manuscrit" ? texPageLignes(0, true) : texPageLignes((variante + 1) % 3, true)}
          >
            {motsPage.map((m, k) => {
              const o = sm(T, ev[`p${k + 3}`] - 0.06, ev[`p${k + 3}`] + 0.28);
              return o > 0.01 ? (
                <mesh key={k} position={[(m.cx - 0.5) * pw, (0.5 - m.cy) * ph, 0.002]} renderOrder={3}>
                  <planeGeometry args={[m.w * pw, m.h * ph]} />
                  <meshBasicMaterial map={m.tex} transparent opacity={o} depthWrite={false} toneMapped={false} />
                </mesh>
              ) : null;
            })}
          </Livre>
          <Lueur p={[LIVRE_LUTRIN[0], LIVRE_LUTRIN[1] + 0.7, LIVRE_LUTRIN[2] + 0.2]} s={4.2 + Math.sin(T * 5) * 0.15} c="#FFD98A" o={0.14 + 0.2 * ll.ouv} />
        </>
      )}

      {/* le final : les livres s'ouvrent tout autour, les histoires prennent vie */}
      {T > ev.comprends &&
        Array.from({ length: NB_VIVANTS }, (_, i) => {
          const v = livreVivant(i, T, ev);
          if (!v) return null;
          return (
            <React.Fragment key={i}>
              <Livre p={v.p} rot={[v.rx, v.ry, 0]} w={1.7} h={1.15} ouv={v.ouv} couleur={RELIURES[(i * 5) % RELIURES.length]} t={mixT(tLi, [1.3, 1.15, 0.85], 0.5)} pageD={texPageTexte(i % 4)} pageG={texPageTexte((i + 1) % 4, true)} />
              <Lueur p={[v.p[0], v.p[1] + 0.3, v.p[2] + 0.3]} s={3.6 + Math.sin(T * 4 + i) * 0.3} c="#FFD27A" o={0.26 * v.ouv} />
            </React.Fragment>
          );
        })}
      {T > ev.ces - 0.5 && (
        <>
          <Histoires T={T} ev={ev} />
          <Etoiles T={T} centre={CENTRE_FINAL} k={or} />
          <Lueur p={[CENTRE_FINAL[0], 3.2, CENTRE_FINAL[2]]} s={16} c="#FFD27A" o={0.3 * or} />
          <Tache p={[CENTRE_FINAL[0], 0.75, CENTRE_FINAL[2]]} s={[12, 12]} c="#FFD27A" o={0.4 * or} />
        </>
      )}

      {/* tous les personnages */}
      <Foule liste={liste} frame={frame} T={T} teinte={tPerso} />

      {/* les mots perdus : ils sortent de la poitrine du narrateur, se posent en haut de l'écran, se défont */}
      {mots.map((m) => {
        const origine: V3 = m.source === "accroche" ? [LIVRE_ACCROCHE[0], LIVRE_ACCROCHE[1] + 0.4, LIVRE_ACCROCHE[2]] : moi ? poitrine(moi.p, moi.ry, moi.echelle) : [0, 0, 0];
        return <MotLumineux key={m.cle} cam={e.cam} T={T} mot={m} origine={origine} />;
      })}
      {moi && T > ev.ces - 0.3 && <LettresOr cam={e.cam} T={T} ev={ev} pied={moi.p} e={E_MOI} />}
    </>
  );
};

export const cielBibliotheque = (e?: EtatConte) => e?.ciel ?? "#1E130B";
void [estSouvenir];
