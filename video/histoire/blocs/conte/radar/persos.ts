/**
 * « Le radar piéton » (humour) — les personnages, en boîtes et plaques (cf. objets.tsx du monde bakoutoubo, mêmes lots instanciés).
 * Le LIVREUR : blouson et casquette rouges, jean, baskets blanches, gros sac isotherme jaune cubique « PIZZERIA DU COIN » sur le dos, boîte à pizza.
 * Le POLICIER municipal : uniforme bleu marine, casquette à visière et écusson argent, grosse moustache, ceinturon, carnet à souches, stylo, sifflet.
 * Les figurants : pigeons cubiques, escargot vexé. Aucune marque, aucun logo, aucun élément de jeu vidéo.
 */
import type { Act, Os, Pigeon, TicketPose } from "./histoire";
import { TICKET_H, TICKET_L } from "./histoire";
import { bx, pq, type Liste } from "../bakoutoubo/objets";
import { PI, squelette, tr, type M4, type V3 } from "./poses";
import { peauRouge, texDos, texPizzaBoite, texSac, texTicket, texVisage } from "./toile";

export const C = {
  rouge: "#D9262E",
  rougeF: "#A81A22",
  jean: "#2E3E66",
  blanc: "#F6F6F2",
  peauL: "#B97C52",
  cheveuxL: "#4A2E1C",
  sac: "#FFC21A",
  sacF: "#E0A400",
  marine: "#1F2E55",
  marineF: "#16213F",
  peauP: "#F0C7A2",
  moust: "#3A2416",
  noir: "#17171C",
  argent: "#C9CED6",
  carnet: "#F4EFE2",
};

type Sq = ReturnType<typeof squelette>;
function membres(L: Liste, sq: Sq, haut: string, bas: string, chauss: string, peau: string, manche?: string): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.05], [0.48, 0.15, 0.6], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], haut, "mat", undefined, c);
    if (manche) bx(L, [0, -0.33, 0], [0.45, 0.06, 0.45], manche, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], peau, "mat", undefined, c);
  }
}

/** Repère de l'os porteur d'un ticket. */
export function repereOs(a: Act, os: Os): M4 {
  const sq = squelette(a.p, a.ry, a.pose, 1, a.rx ?? 0);
  if (os === "tete") return sq.tete;
  if (os === "sac") return tr(sq.torse, [0, 0.5, -0.55]);
  return sq.torse;
}
/** Repère (monde) d'un ticket collé. */
export function repereTicket(a: Act, tk: { os: Os; p: V3; r: V3 }, e = 1): M4 {
  return tr(repereOs(a, tk.os), tk.p, tk.r, [TICKET_L * e, TICKET_H * e, 1]);
}
function tickets(L: Liste, a: Act, l: TicketPose[]): void {
  for (const tk of l) L.p.push({ m: repereTicket(a, tk, tk.e), tex: texTicket(tk.n), rug: 0.75 });
}

/** Boîte à pizza fermée (repère `M` : centre de la boîte). */
export function boitePizza(L: Liste, M: M4): void {
  bx(L, [0, 0, 0], [0.62, 0.11, 0.62], "#E9D3A8", "mat", undefined, M);
  pq(L, [0, 0.057, 0], [0.6, 0.6], texPizzaBoite(), { M, r: [-PI / 2, 0, 0], rug: 0.9 });
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act, T = 0): void {
  const sq = squelette(a.p, a.ry, a.pose, 1, a.rx ?? 0);
  const Tq = sq.torse;
  const H = sq.tete;
  if (a.id === "livreur") {
    const peau = peauRouge(C.peauL, a.rouge ?? 0);
    membres(L, sq, C.rouge, C.jean, C.blanc, peau, C.blanc);
    // baskets : semelle et bande rouges
    for (const g of [sq.genouG, sq.genouD]) bx(L, [0, -0.46, 0.05], [0.5, 0.05, 0.62], C.rouge, "mat", undefined, g);
    // blouson : torse, col, fermeture, bandes blanches
    bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], C.rouge, "mat", undefined, Tq);
    bx(L, [0, 0.98, 0], [0.7, 0.12, 0.5], C.rougeF, "mat", undefined, Tq);
    bx(L, [0, 0.5, 0.236], [0.04, 0.92, 0.02], "#E8E8E8", "metal", undefined, Tq);
    bx(L, [0.455, 0.6, 0], [0.03, 0.7, 0.3], C.blanc, "mat", undefined, Tq);
    bx(L, [-0.455, 0.6, 0], [0.03, 0.7, 0.3], C.blanc, "mat", undefined, Tq);
    bx(L, [0, 0.03, 0], [0.94, 0.08, 0.48], C.rougeF, "mat", undefined, Tq);
    bx(L, [0, -0.02, 0], [0.93, 0.12, 0.47], C.jean, "mat", undefined, sq.bassin);
    // tête, oreilles, visage
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
    bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
    bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
    pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: "livreur", peau, face: a.face, ouv: a.ouv }), { M: H });
    // cheveux sous la casquette (nuque, pattes)
    bx(L, [0, 0.55, -0.43], [0.84, 0.4, 0.06], C.cheveuxL, "mat", undefined, H);
    bx(L, [0.415, 0.7, -0.2], [0.04, 0.14, 0.34], C.cheveuxL, "mat", undefined, H);
    bx(L, [-0.415, 0.7, -0.2], [0.04, 0.14, 0.34], C.cheveuxL, "mat", undefined, H);
    // casquette rouge, visière vers l'avant, bouton
    bx(L, [0, 0.86, -0.02], [0.88, 0.2, 0.88], C.rouge, "mat", undefined, H);
    bx(L, [0, 0.98, -0.04], [0.7, 0.08, 0.7], C.rouge, "mat", undefined, H);
    bx(L, [0, 0.79, 0.58], [0.74, 0.05, 0.42], C.rougeF, "lisse", [0.12, 0, 0], H);
    bx(L, [0, 1.04, -0.04], [0.1, 0.05, 0.1], C.blanc, "mat", undefined, H);
    // sac isotherme cubique (dos), bretelles
    const S = tr(Tq, [0, 0.5, -0.55]);
    bx(L, [0, 0, 0], [0.86, 0.86, 0.62], C.sac, "mat", undefined, S);
    bx(L, [0, 0.44, 0], [0.88, 0.04, 0.64], C.sacF, "mat", undefined, S);
    pq(L, [0, 0, -0.313], [0.8, 0.8], texSac(), { M: S, r: [0, PI, 0], rug: 0.8 });
    bx(L, [0.3, 0.62, 0.236], [0.1, 0.74, 0.03], "#2A2A30", "mat", undefined, Tq);
    bx(L, [-0.3, 0.62, 0.236], [0.1, 0.74, 0.03], "#2A2A30", "mat", undefined, Tq);
    bx(L, [0.3, 1.005, -0.05], [0.1, 0.03, 0.5], "#2A2A30", "mat", undefined, Tq);
    bx(L, [-0.3, 1.005, -0.05], [0.1, 0.03, 0.5], "#2A2A30", "mat", undefined, Tq);
    // la boîte à pizza dans la main droite
    if (a.tient === "pizza" && a.boiteMain) boitePizza(L, tr(sq.coudeD, [0, -0.56, 0.18], [0.15, 0, 0]));
    // la part de pizza (S8)
    if (a.tient === "pizzaOuverte" && (a.part ?? 0) > 0) {
      const M = tr(sq.coudeD, [0, -0.6, 0.12], [-0.4, 0, 0.3]);
      bx(L, [0, 0, 0.12], [0.3, 0.05, 0.36], "#F2C14E", "mat", undefined, M);
      bx(L, [0, 0.03, 0.02], [0.32, 0.06, 0.1], "#C98B3C", "mat", undefined, M);
      bx(L, [0.05, 0.035, 0.16], [0.07, 0.03, 0.07], "#C8352B", "mat", undefined, M);
      bx(L, [-0.07, 0.035, 0.24], [0.07, 0.03, 0.07], "#C8352B", "mat", undefined, M);
    }
    // vapeur (colère) : petits cubes blancs qui montent de la tête
    const v = a.vapeur ?? 0;
    if (v > 0.03) {
      for (let i = 0; i < 12; i++) {
        const k = (((T * 1.3 + i * 0.37) % 1) + 1) % 1;
        const cote = i % 2 ? 1 : -1;
        const s = 0.22 * v * (1 - k * 0.6);
        bx(L, [cote * (0.48 + 0.2 * k), 0.9 + 1.2 * k, 0.05 * Math.sin(i * 2.3)], [s, s, s], "#FFFFFF", "mat", [i, k * 3, i * 0.7], H);
      }
    }
  } else {
    const peau = C.peauP;
    membres(L, sq, C.marine, C.marineF, C.noir, peau);
    // vareuse : torse un peu bedonnant, ceinturon, boutons, écusson, épaulettes, bande « POLICE MUNICIPALE » dans le dos
    bx(L, [0, 0.5, 0], [1.0, 1.0, 0.54], C.marine, "mat", undefined, Tq);
    bx(L, [0, 0.3, 0.16], [0.9, 0.5, 0.3], C.marine, "mat", undefined, Tq);
    bx(L, [0, 0.05, 0.02], [1.04, 0.13, 0.6], C.noir, "lisse", undefined, Tq);
    bx(L, [0, 0.05, 0.32], [0.2, 0.12, 0.03], C.argent, "metal", undefined, Tq);
    for (let i = 0; i < 3; i++) bx(L, [0, 0.36 + i * 0.2, 0.33 - i * 0.025], [0.07, 0.07, 0.03], C.argent, "metal", undefined, Tq);
    bx(L, [0.28, 0.8, 0.275], [0.18, 0.2, 0.03], C.argent, "metal", undefined, Tq);
    bx(L, [0.28, 0.8, 0.29], [0.1, 0.1, 0.02], "#2F5BD3", "lisse", undefined, Tq);
    bx(L, [0.55, 1.0, 0], [0.32, 0.06, 0.4], C.marineF, "mat", undefined, Tq);
    bx(L, [-0.55, 1.0, 0], [0.32, 0.06, 0.4], C.marineF, "mat", undefined, Tq);
    pq(L, [0, 0.66, -0.274], [0.86, 0.3], texDos(), { M: Tq, r: [0, PI, 0], rug: 0.8 });
    bx(L, [0, -0.02, 0], [1.0, 0.12, 0.52], C.marineF, "mat", undefined, sq.bassin);
    // sifflet sur sa cordelette (ou à la bouche)
    if (!a.sifflet) {
      bx(L, [-0.22, 0.72, 0.285], [0.12, 0.07, 0.07], C.argent, "metal", undefined, Tq);
      bx(L, [-0.12, 0.86, 0.275], [0.025, 0.3, 0.02], C.noir, "mat", [0, 0, -0.6], Tq);
    } else {
      bx(L, [0, 0.27, 0.48], [0.1, 0.07, 0.2], C.argent, "metal", undefined, H);
    }
    // tête, visage, moustache en relief
    bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
    bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
    bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
    pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: "policier", peau, face: a.face, ouv: a.ouv }), { M: H });
    if (!a.sifflet) {
      bx(L, [0, 0.31, 0.43], [0.5, 0.1, 0.07], C.moust, "mat", undefined, H);
      bx(L, [0.22, 0.27, 0.43], [0.16, 0.1, 0.06], C.moust, "mat", [0, 0, -0.35], H);
      bx(L, [-0.22, 0.27, 0.43], [0.16, 0.1, 0.06], C.moust, "mat", [0, 0, 0.35], H);
    }
    bx(L, [0, 0.62, -0.42], [0.82, 0.34, 0.05], "#5A4636", "mat", undefined, H);
    // casquette (soulevée par le cri / le dérapage)
    const h = a.casquette ?? 0;
    const K = tr(H, [0, h, 0], [-h * 0.6, 0, 0]);
    bx(L, [0, 0.86, 0], [0.9, 0.2, 0.9], C.marine, "mat", undefined, K);
    bx(L, [0, 1.0, 0.02], [0.98, 0.1, 0.98], C.marine, "mat", undefined, K);
    bx(L, [0, 0.83, 0.455], [0.9, 0.07, 0.02], C.noir, "lisse", undefined, K);
    bx(L, [0, 0.79, 0.62], [0.8, 0.05, 0.36], C.noir, "lisse", [0.18, 0, 0], K);
    bx(L, [0, 0.93, 0.47], [0.16, 0.16, 0.03], C.argent, "metal", undefined, K);
    // carnet à souches (main gauche) et stylo (main droite)
    if (a.carnet) {
      const M = tr(sq.coudeG, [0, -0.55, 0.12], [-0.5, 0, 0]);
      bx(L, [0, 0, 0], [0.34, 0.05, 0.46], "#2A3A6A", "mat", undefined, M);
      bx(L, [0, 0.03, 0.02], [0.3, 0.02, 0.42], "#FFE34D", "mat", undefined, M);
      const S = tr(sq.coudeD, [0, -0.52, 0.12], [-0.6, 0, 0]);
      bx(L, [0, 0, 0.1], [0.04, 0.04, 0.3], C.noir, "lisse", undefined, S);
    }
  }
  tickets(L, a, a.tickets);
}

/** Pigeon cubique (gris, cou irisé) ; `picore` 0..1 : tête baissée ; `aile` : battement en vol. */
export function pigeon(L: Liste, g: Pigeon): void {
  const M = tr(null, g.p, [0, g.ry, 0], 0.9);
  const v = g.vol;
  bx(L, [0, 0.2, 0], [0.26, 0.24, 0.46], "#8E949E", "mat", undefined, M);
  bx(L, [0, 0.22, -0.3], [0.18, 0.08, 0.2], "#5E636C", "mat", [0.3, 0, 0], M);
  const Ht = tr(M, [0, 0.33 - 0.14 * g.picore, 0.2 + 0.06 * g.picore], [0.9 * g.picore, 0, 0]);
  bx(L, [0, 0.06, 0], [0.16, 0.18, 0.16], "#6E8A78", "mat", undefined, Ht);
  bx(L, [0, 0.13, 0.04], [0.15, 0.13, 0.16], "#9AA0AA", "mat", undefined, Ht);
  bx(L, [0, 0.1, 0.12], [0.05, 0.04, 0.08], "#E7A23B", "mat", undefined, Ht);
  bx(L, [0.075, 0.15, 0.06], [0.02, 0.04, 0.04], "#E8722A", "mat", undefined, Ht);
  bx(L, [-0.075, 0.15, 0.06], [0.02, 0.04, 0.04], "#E8722A", "mat", undefined, Ht);
  for (const c of [1, -1]) {
    const A = tr(M, [c * 0.13, 0.27, -0.02], [0, 0, c * (v ? 0.2 + 0.9 * g.aile : 0)]);
    bx(L, [c * (v ? 0.18 : 0.02), 0, 0], [v ? 0.36 : 0.05, 0.04, 0.3], "#7C828C", "mat", undefined, A);
    if (!v) bx(L, [c * 0.0, -0.17, 0.02], [0.03, 0.14, 0.03], "#D9764A", "mat", undefined, tr(M, [c * 0.07, 0.17, 0.02]));
  }
}

/** L'escargot vexé : coquille en spirale de blocs, yeux sur pédoncules, sourcils froncés (`fache`). */
export function escargot(L: Liste, p: V3, ry: number, fache: number, T: number): void {
  const M = tr(null, p, [0, ry, 0], 1.35);
  const ond = Math.sin(T * 6) * 0.015;
  bx(L, [0, 0.07, 0.05 + ond], [0.22, 0.12, 0.62], "#B9C47A", "mat", undefined, M);
  bx(L, [0, 0.16, 0.28], [0.18, 0.16, 0.14], "#B9C47A", "mat", undefined, M);
  bx(L, [0, 0.33, -0.06], [0.2, 0.42, 0.42], "#C9813A", "mat", undefined, M);
  bx(L, [0, 0.36, -0.06], [0.22, 0.28, 0.28], "#E2A65A", "mat", undefined, M);
  bx(L, [0, 0.38, -0.05], [0.23, 0.12, 0.12], "#8E5524", "mat", undefined, M);
  for (const c of [1, -1]) {
    const E = tr(M, [c * 0.05, 0.22, 0.32], [-0.35, 0, c * 0.25]);
    bx(L, [0, 0.12, 0], [0.035, 0.24, 0.035], "#B9C47A", "mat", undefined, E);
    bx(L, [0, 0.29, 0], [0.14, 0.14, 0.14], "#FFFFFF", "mat", undefined, E);
    bx(L, [0, 0.28 - 0.02 * fache, 0.07], [0.07, 0.07 - 0.03 * fache, 0.02], C.noir, "mat", undefined, E);
    if (fache > 0.05) bx(L, [0, 0.355, 0.05], [0.17 * fache, 0.035, 0.04], C.noir, "mat", [0, 0, c * 0.5], E);
  }
}
