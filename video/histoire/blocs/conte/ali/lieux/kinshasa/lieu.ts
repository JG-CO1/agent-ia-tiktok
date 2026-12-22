/** Lieu « kinshasa » : ouverture à froid et chapitre 5 (stade à ciel ouvert, nuit). PUR. */
import { liste } from "../../../atelier/dessin";
import type { LieuAtelier } from "../../../atelier/longue";
import { memoLieu, ECLAIRAGES } from "../../../atelier/Scene";
import { F } from "../../../atelier/persos";
import type { V3 } from "../../../fleurs/poses";
import { ALI, LUI, RING, boxeur, cordes, foule, gradins, impact, photos, point, rampe, ring, type Coup, type SpecFoule } from "../../commun";
import { passage } from "../../temps";

const C: V3 = [0, 0, 0], SOL = RING.h;
const PUBLIC: SpecFoule[] = [
  { c: [0, 0, -9.5], ry: 0, rangs: 9, parRang: 26, energie: 0.7, g: 1 },
  { c: [-12, 0, 0], ry: Math.PI / 2, rangs: 7, parRang: 18, energie: 0.6, g: 700 },
  { c: [12, 0, 0], ry: -Math.PI / 2, rangs: 7, parRang: 18, energie: 0.6, g: 1400 },
];
const decor = memoLieu(() => {
  const L = liste();
  bx0(L);
  ring(L, C, { tapis2: "#2B4AA0", jupe: "#1E5A3A" });
  for (const p of PUBLIC) gradins(L, p);
  return L;
});
function bx0(L: ReturnType<typeof liste>) { L.b.push({ m: mat([0, -0.15, 0], [70, 0.3, 70]), c: "#4A4E46", k: "herbe" }); }
import { tr } from "../../../fleurs/poses";
const mat = (p: V3, s: V3) => tr(null, p, undefined, s);
export const COUPS: Coup[] = Array.from({ length: 24 }, (_, i) => ({ t: 0.35 + i * 0.72, de: "foreman", vers: "ali", cote: i % 2 ? "g" : "d", genre: i % 3 === 0 ? "crochet" : i % 3 === 1 ? "corps" : "direct", rate: i % 4 !== 1, force: 1 } as Coup));
export const gens = (T: number) => {
  const ali = boxeur(T, { id: "ali", p: [-RING.r + 0.55, SOL, 0], ry: Math.PI / 2, style: ALI.adulte, face: F("plisse", "plat", "pince"), jeu: "cordes", garde: 1 }, COUPS);
  const fo = boxeur(T, { id: "foreman", p: [-RING.r + 2.5, SOL, 0], ry: -Math.PI / 2, ech: 1.08, style: LUI.foreman, face: F("plisse", "colere", "force"), jeu: "pesant" }, COUPS);
  return [ali, fo];
};
export const LIEU: LieuAtelier = {
  id: "kinshasa",
  ou: (d, T) => (passage(d, T) === "manille" ? "manille" : passage(d, T) === "spinks" ? "spinks" : "base"),
  acteurs: (_d, T) => gens(T),
  fixe: (ou) => decor(ou),
  mobile: (_d, T) => { const L = liste(); cordes(L, C, T, {}, [{ cote: 3, u: 0, d: 0.42 }]); return L; },
  effets: (_d, T) => {
    const L = liste();
    for (const p of PUBLIC) foule(L, T, p);
    rampe(L, C, 8.5, 1, 4);
    photos(L, T, { c: [0, 3, -13], s: [22, 4, 6] });
    const [ali] = gens(T);
    for (const c of COUPS) if (!c.rate) impact(L, T, c.t, point(ali, "tete"), -Math.PI / 2);
    return L;
  },
  lumiere: () => ({ ...ECLAIRAGES.nuit, soleil: { dir: [0.25, 1, 0.35], c: "#FFF2DC", i: 2.6, ombre: 0.75, zone: 12 }, hemi: ["#B8C4E8", "#6A5A4A", 0.7], appoint: ["#FFE8D0", 0.2], lampes: [{ p: [0, 7, 3], c: "#FFE2B0", i: 60, dd: 20 }, { p: [0, 7, -3], c: "#CFE0FF", i: 50, dd: 20 }] }),
};
