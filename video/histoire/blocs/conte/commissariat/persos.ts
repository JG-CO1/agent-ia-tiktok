/**
 * « Le commissariat des tickets » (humour) — les personnages, en boîtes et plaques (lots instanciés du monde bakoutoubo). Silhouettes très lisibles :
 * l'INSPECTEUR MARTIN (costume gris, cravate desserrée rouge, insigne doré à la ceinture, cheveux en bataille) ; l'AGENTE D'ACCUEIL (chignon, lunettes,
 * gilet beige, tampon en main) ; le BRAQUEUR poli (cagoule rayée roulée sur le front, pull rayé noir et blanc, sac « $ ») ; le PAPY (barbe blanche
 * jusqu'aux genoux, chapeau couvert de toiles d'araignée, canne, ticket jauni) ; la dame au chat ; le dormeur. Aucune marque, aucun logo.
 */
import { TEXTES, TICKET_H, TICKET_L, type Act } from "./histoire";
import { bx, pq, type Liste } from "./objets";
import { PI, repereMain, squelette, tr, type M4, type V3 } from "./poses";
import { peauRouge, texInsigne, texLivre, texSac, texTicket, texTicketG, texVisage } from "./toile";

export const C = {
  gris: "#6E737C",
  grisF: "#585C64",
  chemise: "#EEF1F4",
  cravate: "#C8202A",
  peauM: "#E9BC97",
  cheveuxM: "#4A3222",
  noir: "#17171C",
  or: "#E2B33C",
  beige: "#D8C3A0",
  beigeF: "#BFA77F",
  jupe: "#5A4A6A",
  peauA: "#F1CDB0",
  chignon: "#8A6E58",
  rayeN: "#1C1C22",
  rayeB: "#F4F4EE",
  peauB: "#C98E62",
  peauP: "#EDC8AC",
  barbe: "#F4F4F0",
  feutre: "#5A4632",
  gilet: "#7A5A3A",
  pantalonP: "#8A8A86",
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
/** Tête cubique, oreilles, visage peint. */
function tete(L: Liste, a: Act, H: M4, peau: string): void {
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  bx(L, [0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  bx(L, [-0.43, 0.42, -0.04], [0.07, 0.2, 0.14], peau, "mat", undefined, H);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: a.id, peau, face: a.face, ouv: a.ouv }), { M: H });
}
const echelle = (M: M4, l = TICKET_L, h = TICKET_H): M4 => tr(M, [0, 0, 0], undefined, [l, h, 1]);
/** Repère d'un ticket tenu dans une main (face vers le regard de la caméra en face du personnage). */
export const ticketEnMain = (a: Act, cote: "g" | "d"): M4 => echelle(tr(repereMain(a.p, a.ry, a.pose, cote, 1, a.rx ?? 0), [0, -0.2, 0.12], [-0.25, 0, 0]));
const texT = (i: number) => texTicket(...(TEXTES[i] ?? TEXTES[0]));

/** Un objet tenu dans une main. */
function objet(L: Liste, a: Act, cote: "g" | "d", quoi: Act["droite"]): void {
  if (!quoi || quoi === "rien") return;
  const M = repereMain(a.p, a.ry, a.pose, cote, 1, a.rx ?? 0);
  switch (quoi) {
    case "ticket":
      if (a.ticket !== undefined) L.p.push({ m: ticketEnMain(a, cote), tex: texT(a.ticket), rug: 0.7 });
      break;
    case "insigne": {
      // étui en cuir ouvert, plaque dorée tournée vers l'avant
      const I = tr(M, [0, -0.12, 0.16], [-1.3, 0, 0]);
      bx(L, [0, 0, -0.012], [0.3, 0.38, 0.02], "#3A2416", "mat", undefined, I);
      pq(L, [0, 0, 0.002], [0.28, 0.35], texInsigne(), { M: I, rug: 0.4, metal: 0.3 });
      break;
    }
    case "stylo":
    case "stylobleu": {
      const S = tr(M, [0, -0.1, 0.1], [-0.3, 0, 0]);
      // le stylo noir de l'inspecteur est brandi comme une preuve : plus gros, lisible en gros plan
      const g = quoi === "stylo" ? 1.8 : 1;
      bx(L, [0, -0.12 * g, 0], [0.05 * g, 0.42 * g, 0.05 * g], quoi === "stylo" ? C.noir : "#1F4FBF", "lisse", undefined, S);
      bx(L, [0, 0.1 * g, 0], [0.06 * g, 0.05 * g, 0.06 * g], "#D8D8D8", "metal", undefined, S);
      break;
    }
    case "livre": {
      const B = tr(M, [0, -0.12, 0.12], [-0.2, 0, 0]);
      bx(L, [0, 0, 0], [0.08, 0.42, 0.3], "#F2EAD6", "mat", undefined, B);
      bx(L, [0, 0, 0], [0.1, 0.44, 0.06], "#2E6B5A", "mat", undefined, tr(B, [0, 0, -0.14]));
      break;
    }
    case "canne": {
      const K = tr(M, [0, -0.05, 0.05]);
      bx(L, [0, -0.55, 0.08], [0.07, 1.25, 0.07], "#6A4426", "lisse", [0.08, 0, 0], K);
      bx(L, [0, 0.06, -0.02], [0.08, 0.08, 0.28], "#6A4426", "lisse", undefined, K);
      break;
    }
    case "tampon": {
      const S = tr(M, [0, -0.08, 0.06]);
      bx(L, [0, 0.02, 0], [0.12, 0.2, 0.12], "#7A4A24", "lisse", undefined, S);
      bx(L, [0, -0.12, 0], [0.24, 0.1, 0.16], "#2A2A30", "lisse", undefined, S);
      bx(L, [0, -0.18, 0], [0.22, 0.03, 0.14], "#C8202A", "mat", undefined, S);
      break;
    }
  }
}

/** Vapeur de colère : cubes blancs qui montent des oreilles. */
function vapeur(L: Liste, H: M4, v: number, T: number): void {
  if (v < 0.03) return;
  for (let i = 0; i < 14; i++) {
    const k = (((T * 1.5 + i * 0.37) % 1) + 1) % 1;
    const cote = i % 2 ? 1 : -1;
    const s = 0.24 * v * (1 - k * 0.6);
    bx(L, [cote * (0.5 + 0.25 * k), 0.45 + 1.3 * k, 0.05 * Math.sin(i * 2.3)], [s, s, s], "#FFFFFF", "mat", [i, k * 3, i * 0.7], H);
  }
}

/** Dessine un personnage dans la liste `L`. */
export function figure(L: Liste, a: Act, T = 0): void {
  const sq = squelette(a.p, a.ry, a.pose, 1, a.rx ?? 0);
  const Tq = sq.torse;
  const H = sq.tete;
  switch (a.id) {
    case "policier": {
      const peau = peauRouge(C.peauM, a.rouge ?? 0);
      membres(L, sq, C.gris, C.grisF, "#2A1E16", peau, C.chemise);
      // veste grise ouverte sur la chemise blanche, revers, cravate rouge desserrée de travers
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.48], C.gris, "mat", undefined, Tq);
      bx(L, [0, 0.55, 0.22], [0.36, 0.9, 0.06], C.chemise, "mat", undefined, Tq);
      bx(L, [0.2, 0.72, 0.25], [0.12, 0.5, 0.03], C.grisF, "mat", [0, 0, -0.22], Tq);
      bx(L, [-0.2, 0.72, 0.25], [0.12, 0.5, 0.03], C.grisF, "mat", [0, 0, 0.22], Tq);
      bx(L, [0.03, 0.88, 0.27], [0.16, 0.13, 0.04], C.cravate, "mat", [0, 0, 0.3], Tq);
      bx(L, [0.08, 0.58, 0.272], [0.13, 0.55, 0.03], C.cravate, "mat", [0, 0, 0.18], Tq);
      bx(L, [0, 0.98, 0.05], [0.56, 0.1, 0.46], C.chemise, "mat", undefined, Tq);
      // ceinture, insigne doré à la ceinture
      bx(L, [0, 0.05, 0.02], [0.96, 0.1, 0.5], "#2A1E16", "lisse", undefined, Tq);
      bx(L, [-0.28, 0.06, 0.27], [0.16, 0.2, 0.03], C.or, "metal", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.49], C.grisF, "mat", undefined, sq.bassin);
      // tête, cheveux bruns en bataille
      tete(L, a, H, peau);
      bx(L, [0, 0.83, -0.04], [0.86, 0.12, 0.86], C.cheveuxM, "mat", undefined, H);
      bx(L, [0, 0.58, -0.42], [0.84, 0.46, 0.06], C.cheveuxM, "mat", undefined, H);
      for (let i = 0; i < 5; i++) bx(L, [-0.3 + i * 0.15, 0.9, 0.2 - (i % 2) * 0.2], [0.16, 0.12, 0.2], C.cheveuxM, "mat", [0.3 * (i % 2 ? 1 : -1), 0, 0.4 * (i - 2) * 0.3], H);
      bx(L, [0.415, 0.66, -0.12], [0.04, 0.24, 0.42], C.cheveuxM, "mat", undefined, H);
      bx(L, [-0.415, 0.66, -0.12], [0.04, 0.24, 0.42], C.cheveuxM, "mat", undefined, H);
      vapeur(L, H, a.vapeur ?? 0, T);
      // tickets restés collés après la guirlande
      const n = a.colles ?? 0;
      const places: Array<[M4, V3, V3]> = [
        [Tq, [0.18, 0.55, 0.3], [0, 0, -0.25]],
        [H, [-0.18, 0.86, 0.3], [-0.5, 0, 0.4]],
        [Tq, [-0.3, 0.3, 0.3], [0, 0, 0.35]],
      ];
      for (let i = 0; i < Math.min(n, 3); i++) L.p.push({ m: tr(places[i][0], places[i][1], places[i][2], [TICKET_L * 0.8, TICKET_H * 0.8, 1]), tex: texTicketG(i + 3), rug: 0.7 });
      break;
    }
    case "accueil": {
      const peau = C.peauA;
      membres(L, sq, C.beige, C.jupe, "#4A2A2A", peau, C.beigeF);
      // gilet beige boutonné, col blanc
      bx(L, [0, 0.5, 0], [0.88, 1.0, 0.46], C.beige, "mat", undefined, Tq);
      bx(L, [0, 0.96, 0.06], [0.5, 0.1, 0.4], "#FFFFFF", "mat", undefined, Tq);
      for (let i = 0; i < 4; i++) bx(L, [0, 0.25 + i * 0.18, 0.235], [0.06, 0.06, 0.02], "#8A6A40", "lisse", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.9, 0.12, 0.47], C.jupe, "mat", undefined, sq.bassin);
      // tête, cheveux tirés, chignon
      tete(L, a, H, peau);
      bx(L, [0, 0.83, -0.03], [0.86, 0.12, 0.86], C.chignon, "mat", undefined, H);
      bx(L, [0, 0.55, -0.42], [0.84, 0.5, 0.06], C.chignon, "mat", undefined, H);
      bx(L, [0.415, 0.62, -0.12], [0.04, 0.3, 0.42], C.chignon, "mat", undefined, H);
      bx(L, [-0.415, 0.62, -0.12], [0.04, 0.3, 0.42], C.chignon, "mat", undefined, H);
      bx(L, [0, 0.95, -0.3], [0.38, 0.32, 0.36], C.chignon, "mat", [0.3, 0, 0], H);
      bx(L, [0.16, 1.1, -0.28], [0.04, 0.24, 0.04], "#2A2A30", "lisse", [0, 0, -0.6], H);
      // monture des lunettes en relief (branches)
      bx(L, [0.43, 0.5, 0.2], [0.03, 0.04, 0.42], "#7A1A2A", "lisse", undefined, H);
      bx(L, [-0.43, 0.5, 0.2], [0.03, 0.04, 0.42], "#7A1A2A", "lisse", undefined, H);
      bx(L, [0, 0.5, 0.418], [0.7, 0.03, 0.02], "#7A1A2A", "lisse", undefined, H);
      objet(L, a, "d", a.droite);
      break;
    }
    case "braqueur": {
      const peau = C.peauB;
      membres(L, sq, C.rayeN, C.rayeN, "#101014", peau, C.rayeB);
      // pull rayé noir et blanc (bandes horizontales)
      for (let i = 0; i < 6; i++) bx(L, [0, 0.085 + i * 0.167, 0], [0.92, 0.168, 0.46], i % 2 ? C.rayeB : C.rayeN, "mat", undefined, Tq);
      for (const b of [sq.brasG, sq.brasD]) bx(L, [0, -0.12, 0], [0.45, 0.12, 0.45], C.rayeB, "mat", undefined, b);
      bx(L, [0, 0.98, 0.04], [0.5, 0.1, 0.42], C.rayeN, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.93, 0.12, 0.47], C.rayeN, "mat", undefined, sq.bassin);
      // tête, cagoule rayée ROULÉE sur le front (bonnet à bourrelets)
      tete(L, a, H, peau);
      bx(L, [0, 0.62, -0.42], [0.84, 0.36, 0.06], "#2A1E16", "mat", undefined, H);
      for (let i = 0; i < 3; i++) bx(L, [0, 0.82 + i * 0.1, -0.02], [0.88 - i * 0.06, 0.1, 0.88 - i * 0.06], i % 2 ? C.rayeB : C.rayeN, "mat", undefined, H);
      bx(L, [0, 1.11, -0.02], [0.62, 0.1, 0.62], C.rayeN, "mat", undefined, H);
      bx(L, [0, 1.2, -0.02], [0.18, 0.1, 0.18], C.rayeB, "mat", undefined, H);
      // petite moustache fine
      bx(L, [0, 0.27, 0.41], [0.32, 0.04, 0.03], "#1E1712", "mat", undefined, H);
      // sac « $ » : dans la main gauche debout, posé au pied de la chaise une fois assis
      const assisLivre = (a.livre ?? 0) > 0.01;
      const S = assisLivre ? tr(null, [a.p[0] + 0.62, 0, a.p[2] + 0.15], [0, 0.4, 0]) : tr(repereMain(a.p, a.ry, a.pose, "g", 1, a.rx ?? 0), [0, -0.42, 0]);
      const y0 = assisLivre ? 0.32 : -0.05;
      bx(L, [0, y0, 0], [0.52, 0.62, 0.36], "#C8B98F", "mat", undefined, S);
      bx(L, [0, y0 + 0.36, 0], [0.24, 0.12, 0.2], "#B5A47A", "mat", undefined, S);
      bx(L, [0, y0 + 0.43, 0], [0.28, 0.05, 0.24], "#6A4426", "mat", undefined, S);
      pq(L, [0, y0, 0.182], [0.46, 0.46], texSac(), { M: S, rug: 0.9 });
      pq(L, [0, y0, -0.182], [0.46, 0.46], texSac(), { M: S, rug: 0.9, r: [0, PI, 0] });
      // le livre ouvert sur les genoux (ticket n° 88 en marque-page)
      const lv = a.livre ?? 0;
      if (lv > 0.01) {
        const B = tr(Tq, [0, 0.12, 0.72], [-0.95, 0, 0]);
        const o = 1.25 * lv;
        for (const s of [1, -1]) {
          const F = tr(B, [0, 0, 0], [0, s * (PI / 2 - o / 2) * 0.9, 0]);
          bx(L, [s * 0.17, 0, 0], [0.34, 0.03, 0.46], "#2E6B5A", "mat", undefined, tr(F, [0, -0.02, 0]));
          bx(L, [s * 0.16, 0.012, 0], [0.31, 0.03, 0.42], "#F4EEDC", "mat", undefined, F);
        }
        if (a.ticket !== undefined) L.p.push({ m: tr(B, [0.05, 0.05, -0.32], [-PI / 2 + 0.2, 0, 0.1], [TICKET_L * 0.7, TICKET_H * 0.7, 1]), tex: texT(a.ticket), rug: 0.7 });
      } else if (a.ticket !== undefined && a.droite !== "livre") L.p.push({ m: ticketEnMain(a, "d"), tex: texT(a.ticket), rug: 0.7 });
      objet(L, a, "d", a.droite);
      break;
    }
    case "papy": {
      const peau = C.peauP;
      membres(L, sq, C.gilet, C.pantalonP, "#3A2A20", peau);
      bx(L, [0, 0.5, 0], [0.9, 1.0, 0.48], C.gilet, "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.91, 0.12, 0.49], C.pantalonP, "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      // la barbe blanche jusqu'aux genoux (pend depuis le menton, s'effile)
      bx(L, [0, 0.0, 0.3], [0.7, 0.4, 0.22], C.barbe, "mat", undefined, H);
      bx(L, [0, -0.45, 0.32], [0.56, 0.6, 0.2], C.barbe, "mat", [-0.05, 0, 0], H);
      bx(L, [0, -0.95, 0.36], [0.42, 0.5, 0.18], C.barbe, "mat", [-0.08, 0, 0], H);
      bx(L, [0, -1.35, 0.4], [0.28, 0.4, 0.16], C.barbe, "mat", [-0.1, 0, 0], H);
      bx(L, [0, -1.62, 0.43], [0.14, 0.2, 0.12], C.barbe, "mat", [-0.1, 0, 0], H);
      bx(L, [0.42, 0.35, 0.02], [0.06, 0.5, 0.5], C.barbe, "mat", undefined, H);
      bx(L, [-0.42, 0.35, 0.02], [0.06, 0.5, 0.5], C.barbe, "mat", undefined, H);
      // chapeau de feutre, toiles d'araignée
      bx(L, [0, 0.84, 0], [1.08, 0.06, 1.08], C.feutre, "mat", undefined, H);
      bx(L, [0, 1.02, 0], [0.76, 0.32, 0.76], C.feutre, "mat", undefined, H);
      bx(L, [0, 0.9, 0], [0.78, 0.07, 0.78], "#2A1E16", "mat", undefined, H);
      for (let i = 0; i < 4; i++) bx(L, [0.12 - i * 0.1, 1.19, 0.05 * i - 0.1], [0.82, 0.015, 0.015], "#E8E8EC", "mat", [0, 0.5 + i * 0.75, 0], H);
      bx(L, [0.47, 0.95, 0.3], [0.015, 0.25, 0.015], "#E8E8EC", "mat", [0.4, 0, 0.6], H);
      bx(L, [-0.5, 0.95, -0.2], [0.015, 0.3, 0.015], "#E8E8EC", "mat", [0, 0, -0.5], H);
      objet(L, a, "d", "canne");
      // le ticket jauni (main gauche)
      L.p.push({ m: ticketEnMain(a, "g"), tex: texTicket("N° 3", "ATTENTE :", "…"), rug: 0.9 });
      break;
    }
    case "dame": {
      const peau = "#F0C9A8";
      membres(L, sq, "#8A4A9A", "#5A3A6A", "#3A2430", peau);
      bx(L, [0, 0.5, 0], [0.9, 1.0, 0.48], "#8A4A9A", "mat", undefined, Tq);
      bx(L, [0, 0.96, 0.04], [0.56, 0.1, 0.44], "#F2E2EE", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.91, 0.12, 0.49], "#5A3A6A", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      bx(L, [0, 0.86, -0.03], [0.88, 0.16, 0.88], "#C8C8D0", "mat", undefined, H);
      bx(L, [0, 0.58, -0.43], [0.86, 0.5, 0.06], "#C8C8D0", "mat", undefined, H);
      bx(L, [0, 1.04, -0.05], [0.5, 0.22, 0.5], "#C8C8D0", "mat", undefined, H);
      // le chat roux sur les genoux
      const K = tr(null, [a.p[0], 0.62 + 0.3, a.p[2] + 0.45], [0, a.ry + 0.3, 0]);
      const resp = Math.sin(T * 2.2) * 0.02;
      bx(L, [0, 0.05, 0], [0.62, 0.3 + resp, 0.34], "#E0892E", "mat", undefined, K);
      bx(L, [0.38, 0.17, 0.02], [0.3, 0.28, 0.28], "#E0892E", "mat", undefined, K);
      bx(L, [0.42, 0.35, 0.1], [0.08, 0.1, 0.06], "#E0892E", "mat", undefined, K);
      bx(L, [0.42, 0.35, -0.08], [0.08, 0.1, 0.06], "#E0892E", "mat", undefined, K);
      bx(L, [0.535, 0.2, 0.06], [0.02, 0.03, 0.05], C.noir, "mat", undefined, K);
      bx(L, [0.535, 0.2, -0.06], [0.02, 0.03, 0.05], C.noir, "mat", undefined, K);
      bx(L, [-0.42, 0.0, 0.1], [0.3, 0.08, 0.08], "#C87420", "mat", [0, 0.4 + 0.3 * Math.sin(T * 3), 0], K);
      for (let i = 0; i < 3; i++) bx(L, [0.1 - i * 0.18, 0.21 + resp, 0], [0.05, 0.02, 0.36], "#B8661C", "mat", undefined, K);
      break;
    }
    default: {
      // le dormeur : blouson marron, bonnet, bouche ouverte
      const peau = "#D9A57E";
      membres(L, sq, "#7A5030", "#3A4A5A", "#2A2A30", peau);
      bx(L, [0, 0.5, 0], [0.94, 1.0, 0.5], "#7A5030", "mat", undefined, Tq);
      bx(L, [0, 0.96, 0.02], [0.6, 0.12, 0.5], "#5A3A20", "mat", undefined, Tq);
      bx(L, [0, -0.02, 0], [0.95, 0.12, 0.51], "#3A4A5A", "mat", undefined, sq.bassin);
      tete(L, a, H, peau);
      bx(L, [0, 0.86, -0.02], [0.88, 0.22, 0.88], "#2F6B8A", "mat", undefined, H);
      bx(L, [0, 0.62, -0.43], [0.86, 0.4, 0.06], "#3A2A20", "mat", undefined, H);
      // les « Z » du sommeil (petits cubes qui montent)
      for (let i = 0; i < 3; i++) {
        const k = (((T * 0.6 + i / 3) % 1) + 1) % 1;
        const s = 0.12 + 0.1 * k;
        bx(L, [0.3 + 0.3 * k, 1.1 + 0.9 * k, 0.4], [s, 0.035, 0.035], "#FFFFFF", "mat", undefined, H);
        bx(L, [0.3 + 0.3 * k, 1.1 + 0.9 * k - s * 0.9, 0.4], [s, 0.035, 0.035], "#FFFFFF", "mat", undefined, H);
        bx(L, [0.3 + 0.3 * k, 1.1 + 0.9 * k - s * 0.45, 0.4], [s * 1.2, 0.035, 0.035], "#FFFFFF", "mat", [0, 0, 0.75], H);
      }
    }
  }
  if (a.id === "policier") {
    objet(L, a, "d", a.droite);
    objet(L, a, "g", a.gauche);
  }
}
