/**
 * Plans du lieu « madere » (module SANS React ; structure copiée et adaptée du lieu « rosario » de la vidéo Messi).
 *  - scène 0 : s00pA06 (l'océan à l'aube, l'île, l'enfant qui jongle), s00pA08 (la valise sur la jetée) ;
 *  - scène 1 : s01pA01 → s01pA15 (enfance à Madère, de la naissance au départ en ferry) ;
 *  - scène 6 : s06pA01 → s06pA08 (conclusion au coucher du soleil, carton final, fondu au noir sur les 2 dernières secondes).
 * Les décors sont choisis par la position x de la caméra (voir histoire.ts : B île, M maison, V local du club, S survol).
 */
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { PL, fondu, type PlanLongue } from "../../../longue/contrat";
import { lisse, mel, mel3, viser, type Cam, type V3 } from "../../../cam";
import { CLOISON, CLUB, FEN, MAI, MAISON, SYM, TERRE, VES, Y0, pente } from "./histoire";
import { ballonR, ferryPos, ou } from "./jeu";

const TT = (decor: string, persos: string, action: string, camera: string, lumiere: string, effets: string, son: string) =>
  `Décor : ${decor} | Personnages : ${persos} | Action/expressions : ${action} | Caméra : ${camera} | Lumière : ${lumiere} | Effets : ${effets} | Son : ${son}`;

type Brume = "aube" | "matin" | "jour" | "aerien" | "dore" | "couchant" | "gris" | "int" | "symb";
const BRUME: Record<Brume, [string, number, number]> = {
  aube: ["#E8A890", 150, 950],
  matin: ["#C8D2DE", 40, 380],
  jour: ["#D6E8F2", 90, 640],
  aerien: ["#CFE4F0", 200, 940],
  dore: ["#F2C898", 80, 560],
  couchant: ["#E8906A", 80, 620],
  gris: ["#7E808A", 30, 220],
  int: ["#F2EAD8", 40, 140],
  symb: ["#E8906A", 160, 940],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; flash?: [string, number]; teinte?: [string, number]; brume?: Brume };
function E(c: CtxGen, cam: Cam, o: Opt = {}): EtatConte {
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  const fx: NonNullable<EtatConte["fx"]> = { vignette: o.vignette ?? 0.3, teinte: o.teinte ?? ["#4A9AD0", 0.05] };
  if (noir > 0.001) fx.noir = noir;
  if (o.flash && o.flash[1] > 0.005) fx.flash = o.flash;
  const b = o.brume ?? "jour";
  const amb = b === "gris" || b === "symb" ? "couchant" : b === "aerien" || b === "int" ? "jour" : b;
  return { cam, brouillard: BRUME[b], fx, ambiance: amb };
}
const ev = (c: CtxGen) => (c.data as { ev: Record<string, number> }).ev;
const qui = (c: CtxGen, id: string, repli: V3): V3 => ou(c.T, ev(c), id, repli);
const bal = (c: CtxGen, repli: V3): V3 => ballonR(c.T, ev(c))?.p ?? repli;
/** Éclat chaud qui s'efface en début de plan (raccord). */
const eclat = (c: CtxGen, d = 0.8, a = 0.9, col = "#F7C65A"): [string, number] => [col, a * Math.max(0, 1 - c.t / d)];
const L = "madere";
const TC = TERRE.c;
const CC = CLUB.c;
const yM = MAISON.y;

export const PLANS: PlanLongue[] = [
  // ================================================================== scène 0 (introduction)
  PL(L, "s00pA06", TT("l'océan Atlantique à l'aube, puis l'île de Madère : falaises vertes, montagnes, baie de Funchal aux maisons blanches et toits de tôle, ruelle en escalier qui descend vers la mer", "un enfant (t-shirt bleu océan, short beige) seul dans la ruelle", "« il y avait un enfant, sur une petite île de l'océan Atlantique, qui ne pensait qu'au football » : le ballon lumineux tombe du ciel de l'aube ; l'enfant lève la tête, le reçoit et se met à jongler, face à la mer", "grue aérienne au-dessus de la baie qui plonge dans la ruelle et finit derrière l'enfant, l'océan en fond", "aube rose et orange, soleil bas à l'est, mer qui scintille", "éclat chaud qui s'efface (raccord), traînée du ballon, scintillements", "vagues, mouettes, vent du matin, rebonds de jonglage"), 0, 59, (c) => {
    const k = lisse(c.p);
    const kk = Math.pow(k, 0.85);
    return E(c, viser(mel3([8, 62, -46], [-1.6, pente(3) + 2.5, 3.2], kk), mel3([0, 12, 120], [0.3, pente(10) + 1.0, 17], Math.pow(k, 0.7)), mel(56, 46, k), 0.5, 0.46), { brume: "aube", teinte: ["#F0A070", 0.1], flash: eclat(c, 0.6, 0.85, "#FFE3B0") });
  }),
  PL(L, "s00pA08", TT("la jetée du port de Funchal au petit matin : pavés de béton, bollards, un grand ferry blanc à bande bleue (sans nom ni logo) amarré", "un adolescent (blouson bleu uni, sac en bandoulière) portant une valise ; au loin, sa mère et sa sœur", "« un départ très jeune, loin des siens » : la valise avance le long du quai vers le ferry", "travelling latéral bas qui accompagne la valise, le ferry en fond", "lumière froide et bleutée du petit matin", "brume légère sur l'eau", "mer contre la jetée, mouettes, pas, roulement de valise, corne lointaine"), 0, 87, (c) => {
    const k = lisse(c.p);
    const a = qui(c, "ado", [72.8, Y0, 38]);
    return E(c, viser([mel(61.5, 62.6, k), Y0 + mel(1.6, 2.2, k), mel(31.0, 40.5, k)], [a[0] + 1.5, Y0 + 1.45, a[2] + 1.2], mel(40, 36, k), 0.5, 0.45), { brume: "matin", teinte: ["#6A8AB8", 0.12], vignette: 0.42 });
  }),

  // ================================================================== scène 1 : Madère
  PL(L, "s01pA01", TT("vue aérienne de l'île de Madère au milieu de l'océan Atlantique : montagnes vertes, falaises, cultures en terrasses, baie de Funchal", "aucun", "cartons « FUNCHAL — MADÈRE » puis « 5 FÉVRIER 1985 »", "grand survol aérien depuis l'océan qui s'approche de l'île", "plein jour lumineux, mer bleu océan et turquoise", "éclat jaune qui s'efface (raccord avec l'introduction), scintillements sur la mer", "vent du large, vagues, mouettes"), 1, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-150, 120, 540], [-40, 70, 220], k), mel3([0, 70, -160], [0, 22, -30], k), mel(50, 46, k), 0.5, 0.56), { brume: "aerien", flash: eclat(c, 0.9, 1) });
  }),
  PL(L, "s01pA02", TT("Funchal : quartier populaire en pente, maisons blanches aux volets verts, toits de tôle et de tuiles, ruelle en escalier, promenade au pavage ondulé, palmiers ; la petite maison familiale et sa terrasse", "quatre enfants : deux frères et une sœur plus grands (maillots unis jaune, vert ; haut rose) et le petit Cristiano (t-shirt bleu), le plus petit", "ils se passent le ballon sur la terrasse ; « il est le plus jeune de quatre enfants » : ils s'alignent du plus grand au plus petit, le petit lève les bras, le ballon à ses pieds", "grue qui descend au-dessus des toits jusqu'à la terrasse, puis lente poussée", "plein jour, lumière franche, ombres courtes", "linge qui sèche, géraniums", "rue de Madère, oiseaux, passes, rires sans paroles"), 1, 10, (c) => {
    const k = lisse(Math.min(1, c.p * 1.4));
    const k2 = lisse(c.p);
    return E(c, viser(mel3([36, 58, 62], [8.4, yM + 2.5 + 0.3 * (1 - k2), mel(3.6, 2.8, k2)], k), mel3([4, 8, -6], [8.2, yM + 1.05, -4.2], k), mel(52, 46, k), 0.5, 0.48));
  }),
  PL(L, "s01pA03", TT("le salon de la maison familiale : carrelage de terre cuite, frise d'azulejos bleus et blancs, canapé rouge, petit téléviseur cathodique sur un meuble bas, tapis", "le père (chemise verte unie) assis sur le canapé ; le petit Cristiano assis à côté de lui", "« son prénom… en hommage à un acteur préféré de son père » : l'écran neigeux s'allume sur un western générique (silhouette de cavalier, aucun visage) ; le père montre l'écran du doigt, l'enfant regarde", "lent travelling latéral autour du canapé, plan moyen", "jour doux par la fenêtre, lueur vacillante de l'écran", "neige de l'écran, rayon de soleil", "grésillement de télévision, horloge discrète"), 1, 26, (c) => {
    const k = lisse(c.p);
    return E(c, viser([MAI[0] + mel(-2.6, -5.4, k), mel(3.7, 3.2, k), mel(5.2, 3.9, k)], [MAI[0] + mel(-6.0, -6.6, k), 1.9, -1.8], mel(50, 47, k), 0.5, 0.48), { brume: "int", teinte: ["#F0B070", 0.06] });
  }),
  PL(L, "s01pA04", TT("le quartier populaire de Funchal vu de haut : la petite maison au toit de tôle ondulée (un peu rouillée), sa terrasse, la ruelle, les toits en cascade jusqu'à l'océan", "la mère étend le linge sur la terrasse ; l'enfant jongle dans la ruelle", "« une petite maison au toit de tôle qui regarde l'océan »", "plongée aérienne qui glisse au-dessus du toit de tôle vers l'océan", "plein jour, mer bleu océan éclatante", "reflets sur la tôle, scintillements de la mer", "vent, tôle qui craque, mouettes, rumeur de la ville"), 1, 44, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-4, 36, -46], [9.5, 21.5, -27], k), mel3([8, 6, -10], [7, 3, 26], k), mel(54, 46, k), 0.5, mel(0.55, 0.45, k)), { brume: "jour" });
  }),
  PL(L, "s01pA05", TT("la cuisine de la maison : table avec quelques pièces de monnaie et un petit porte-monnaie, cuisinière et casserole fumante, évier, étagère d'assiettes bleues et blanches", "la mère (tablier blanc)", "« l'argent manque souvent » : deux pièces, puis une seule ; « sa mère travaille comme cuisinière et femme de ménage » : elle remue la casserole, puis passe la serpillière près du seau", "panoramique-travelling qui part de la table et accompagne la mère", "lumière douce du jour, vapeur dans le contre-jour", "vapeur, sol mouillé qui brille", "pièces qui tintent, casserole qui mijote, serpillière et seau"), 1, 62, (c) => {
    const k = lisse(c.p);
    const m = qui(c, "mere", [MAI[0] + 7.5, 0, -5.6]);
    const kc = lisse(Math.min(1, c.p * 2.2));
    return E(c, viser([MAI[0] + mel(2.2, 0.6, k), mel(3.4, 3.9, k), mel(4.6, 5.0, k)], [mel(MAI[0] + 3.4, m[0], kc), mel(1.5, 1.9, kc), mel(1.6, m[2], kc)], mel(46, 50, k), 0.5, 0.5), { brume: "int", teinte: ["#F0B070", 0.06] });
  }),
  PL(L, "s01pA06", TT("le local du matériel d'un club de jeunes : bancs de bois, patères avec maillots génériques noirs et blancs (sans numéro), filets de ballons, plots orange, porte ouverte sur le soleil", "le père (chemise verte) qui porte un filet de ballons ; le petit Cristiano qui le suit, émerveillé", "« c'est par son père qu'il découvre le football… l'équipement d'un club de jeunes » : le père pose le filet sur le banc ; l'enfant prend un ballon et le lève, les yeux brillants", "travelling latéral qui suit le père puis se resserre sur l'enfant", "lumière dorée par la porte, poussière en suspension", "rayon de soleil, poussière", "porte, pas sur le béton, filet de ballons posé, rebond"), 1, 78, (c) => {
    const k = lisse(c.p);
    const p = qui(c, "pere", [VES[0], 0, -3]);
    const cr = qui(c, "crv", [VES[0] + 1, 0, -2]);
    return E(c, viser([VES[0] + mel(6.2, 2.6, k), mel(3.4, 2.7, k), mel(5.4, 3.8, k)], [mel(p[0], cr[0], 0.3 + 0.5 * k) - 0.6, mel(2.0, 1.4, k), mel(p[2], cr[2], 0.3 + 0.5 * k)], mel(52, 46, k), 0.5, 0.48), { brume: "int", teinte: ["#F0B070", 0.08] });
  }),
  PL(L, "s01pA07", TT("la ruelle en escalier, maisons blanches, linge, une voisine assise devant sa porte", "le petit Cristiano (t-shirt bleu)", "« très vite, le petit garçon ne vit plus que pour le ballon » : il jongle sans le laisser tomber, sourire aux lèvres ; la voisine le regarde", "arc de caméra bas autour de l'enfant", "plein jour, ombres franches sur les marches", "aucun", "rebonds de jonglage, rue de Madère, oiseaux"), 1, 98, (c) => {
    const k = lisse(c.p);
    const a = mel(0.55, -0.55, k);
    const y = pente(7.2);
    return E(c, viser([0.1 + Math.sin(a) * 4.6, y + 1.3, 7.2 + Math.cos(a) * 4.6], [0.1, y + 1.35, 7.0], 48, 0.5, 0.46));
  }),
  PL(L, "s01pA08", TT("la salle à manger de la maison : table, assiette pleine, porte ouverte sur le dehors lumineux", "le petit Cristiano à table ; son parrain (gilet gris), debout près de la porte, bras croisés", "« selon son parrain, il lui arrive de sauter un repas » : l'enfant laisse son assiette pleine, saute de sa chaise et file vers la porte avec le ballon ; le parrain le suit des yeux", "lente poussée vers la table puis léger panoramique vers la porte", "jour doux, contre-jour de la porte", "rayon de lumière de la porte", "chaise qui racle, petites touches de balle, porte"), 1, 111, (c) => {
    const k = lisse(c.p);
    return E(c, viser([MAI[0] + mel(2.2, 3.0, k), mel(3.7, 3.3, k), mel(4.8, 3.9, k)], [MAI[0] + mel(2.0, 4.2, k), 1.6, mel(-1.2, -4.4, k)], 50, 0.5, 0.5), { brume: "int", teinte: ["#F0B070", 0.06] });
  }),
  PL(L, "s01pA09", TT("la façade sud de la petite maison familiale (côté océan) : fenêtre de la chambre aux volets verts, terrasse, puis la ruelle en escalier qui descend vers la mer", "le petit Cristiano (t-shirt bleu), un ballon dans les bras", "« ou de s'échapper par la fenêtre de sa chambre avec un ballon, au lieu de faire ses devoirs » : les volets s'ouvrent, il s'assoit sur le rebord, saute sur la terrasse (cahier ouvert abandonné sur le bureau) et dévale la ruelle en dribblant", "plan moyen sur la fenêtre, puis la caméra accompagne la course en descendant la ruelle", "plein jour, mer éclatante au bout de la ruelle", "volets qui claquent, petit saut", "volets, saut, course dans l'escalier, rebonds"), 1, 121, (c) => {
    const k = lisse(Math.max(0, (c.p - 0.32) / 0.68));
    const cr = qui(c, "cr", [FEN.x, yM, MAISON.z1]);
    const kv = lisse(Math.max(0, (c.p - 0.25) / 0.5));
    return E(c, viser([mel(2.0, -1.8, k), mel(yM + 2.4, pente(11) + 2.2, k), mel(-0.6, 11.2, k)], [mel(FEN.x - 0.2, cr[0], kv), mel(FEN.y0 + 0.4, cr[1] + 1.0, kv), mel(MAISON.z1 - 0.4, cr[2], kv)], mel(50, 52, k), 0.5, 0.46));
  }),
  PL(L, "s01pA10", TT("le terrain de quartier en terre rouge, au bord de la mer : petites cages, muret de pierre, banc, arbre en fleurs ; l'océan derrière", "le petit Cristiano (t-shirt bleu) au milieu de garçons plus grands (maillots unis), un gardien en orange ; deux adultes sur le banc", "« vers dix ans, on parle déjà de lui comme d'un phénomène » : il dribble trois grands qui plongent dans le vide ; les adultes se lèvent et le montrent du doigt", "travelling latéral depuis le banc, les adultes en amorce, la mer au fond", "plein jour, terre rouge chaude, mer bleue", "poussière rouge soulevée", "dribbles, pas sur la terre, enfants au loin, vagues"), 1, 139, (c) => {
    const k = lisse(c.p);
    const cr = qui(c, "crt", [TC[0], Y0, TC[2]]);
    return E(c, viser([mel(TC[0] - 13, TC[0] + 2, k), mel(8.6, 7.8, k), TC[2] - mel(15.5, 15.0, k)], [mel(TC[0] - 6, cr[0], 0.75), Y0 + 1.0, TC[2] + 1.5], mel(48, 46, k), 0.5, 0.44));
  }),
  PL(L, "s01pA11", TT("le terrain de terre rouge au bord de la mer, près de la cage", "le petit Cristiano, le gardien en orange, les grands", "« il dribble, il tire, il recommence, encore et encore » : frappe au RALENTI, le ballon file au fond du filet ; on lui renvoie le ballon, il frappe encore et marque encore", "caméra basse près du poteau, la balle traverse le cadre au ralenti", "plein jour, mer scintillante derrière la cage", "poussière en suspension, filet qui gonfle", "frappe au ralenti (souffle), filet, deuxième frappe, applaudissements"), 1, 150, (c) => {
    const k = lisse(c.p);
    const b = bal(c, [TC[0] + 12, Y0 + 0.4, TC[2]]);
    const cr = qui(c, "crt", [TC[0] + 12, Y0, TC[2]]);
    return E(c, viser([TC[0] + mel(8.8, 12.4, k), Y0 + mel(1.0, 1.4, k), TC[2] + mel(6.8, 7.6, k)], [mel(cr[0], b[0], 0.45), Y0 + 0.9, mel(cr[2], b[2], 0.45)], mel(46, 50, k), 0.5, 0.48));
  }),
  PL(L, "s01pA12", TT("le petit club de Madère : terrain synthétique vert rayé, petite tribune noire et blanche, pylônes, main courante ; l'océan juste derrière la cage", "Cristiano (maillot noir uni, short blanc) parmi des coéquipiers noir et blanc génériques ; adversaires en bleu ciel ; gardien en orange ; entraîneur en survêtement", "« après un passage au club du Nacional, à Madère, son talent dépasse les frontières de l'île » : il reçoit une passe, dribble deux défenseurs et marque ; la caméra s'élève et découvre l'océan infini derrière le terrain", "grue qui s'élève au-dessus du but jusqu'à l'horizon", "plein jour, mer qui scintille jusqu'à l'horizon", "filet qui gonfle, scintillements", "crampons sur le synthétique, frappe, filet, sifflet, applaudissements"), 1, 159, (c) => {
    const k = lisse(c.p);
    const cr = qui(c, "crc", [CC[0], Y0, CC[2]]);
    const kh = lisse(Math.max(0, (c.p - 0.5) / 0.5));
    return E(c, viser([CC[0] + mel(-6, 10, k), Y0 + mel(3.4, 19, kh), CC[2] + mel(-13.5, -22, kh)], [mel(cr[0], CC[0] + 16, kh), mel(Y0 + 1.0, Y0 + 2, kh), mel(cr[2], CC[2] + 60, kh)], mel(48, 54, k), 0.5, mel(0.46, 0.58, kh)));
  }),
  PL(L, "s01pA13", TT("la promenade de Funchal à l'heure dorée : pavage ondulé noir et blanc, rambarde, palmiers, l'océan qui brille", "l'adolescent Cristiano (blouson bleu uni, sac), un ballon à ses pieds, de dos", "cartons « 2001 » puis « LISBONNE » : il s'avance jusqu'à la rambarde et regarde l'horizon", "travelling avant lent derrière lui, vers le soleil bas", "heure dorée, reflets sur la mer, contre-jour", "scintillements, halo du soleil", "vagues contre le mur, vent, mouettes"), 1, 175, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(-25.5, -24.0, k), Y0 + mel(1.9, 1.6, k), mel(28.9, 27.6, k)], [mel(-17.0, -16.4, k), Y0 + 1.75, mel(30.2, 30.8, k)], mel(44, 40, k), 0.5, 0.5), { brume: "dore", teinte: ["#F0A050", 0.12] });
  }),
  PL(L, "s01pA14", TT("la jetée du port de Funchal à l'heure dorée ; le grand ferry blanc à bande bleue (sans nom ni logo), passerelle", "la mère, la sœur et les deux frères qui font signe ; l'adolescent Cristiano (blouson bleu, valise) qui marche vers la passerelle", "« pour suivre son rêve, l'adolescent va devoir quitter Madère, sa mère et sa famille » : il se retourne, fait un signe de la main, puis monte à bord", "lent travelling latéral derrière la famille, le ferry en fond", "heure dorée, ombres longues, contre-jour chaud", "mouettes, reflets sur la coque", "pas, valise, corne du ferry, mouettes, vagues"), 1, 183, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(63.2, 64.6, k), Y0 + mel(4.6, 3.9, k), mel(37.5, 41.0, k)], [mel(73.5, 77.0, k), Y0 + 1.3, mel(54, 58.5, k)], mel(48, 44, k), 0.5, 0.48), { brume: "dore", teinte: ["#F0A050", 0.1] });
  }),
  PL(L, "s01pA15", TT("la baie de Funchal vue du ciel à l'heure dorée : la jetée, la famille minuscule, le ferry qui s'éloigne en laissant un sillage blanc, l'océan", "la famille sur la jetée (minuscule)", "« et traverser la mer » : le ferry quitte le port ; la caméra s'élève et l'île reste derrière", "grue arrière qui s'élève au-dessus du port et suit le ferry", "heure dorée, mer cuivrée", "sillage, scintillements", "corne du ferry, moteur, vagues, vent qui monte, whoosh de transition"), 1, 197, (c) => {
    const k = lisse(c.p);
    const f = ferryPos(c.T, ev(c)).p;
    return E(c, viser(mel3([62, 10, 40], [34, 52, -18], k), [mel(78, f[0], 0.6 + 0.4 * k), mel(4, 3, k), f[2] + mel(-4, 14, k)], mel(50, 56, k), 0.5, 0.5), { brume: "dore", teinte: ["#F0A050", 0.1] });
  }),

  // ================================================================== scène 6 : conclusion au coucher du soleil
  PL(L, "s06pA01", TT("survol symbolique au coucher du soleil : la petite île au milieu de l'océan, puis des côtes et trois silhouettes de stades génériques illuminés, puis le désert, des dunes et un stade moderne générique", "aucun", "« de son île de l'Atlantique aux stades d'Europe, puis jusqu'en Arabie saoudite, il n'a jamais cessé de chercher le prochain but »", "long travelling aérien rapide au ras de l'eau puis au-dessus des terres", "coucher de soleil orange, rose et violet", "reflets dorés sur la mer, projecteurs des stades", "vent, whoosh de survol, rumeur lointaine de stade"), 6, 151, (c) => {
    const k = lisse(c.p);
    return E(c, viser([SYM[0] + mel(-20, 520, k), mel(40, 54, k), mel(96, 84, k)], [SYM[0] + mel(-50, 720, Math.pow(k, 0.8)), mel(22, 6, k), mel(-110, -30, k)], mel(50, 54, k), 0.5, 0.5), { brume: "symb", teinte: ["#F08050", 0.12] });
  }),
  PL(L, "s06pA02", TT("l'île de Madère au coucher du soleil, vue depuis l'océan : falaises, montagnes, baie de Funchal qui s'allume", "aucun", "« … chercher le prochain but » : retour vers l'île", "approche aérienne au-dessus de la mer, vers la baie", "coucher de soleil, mer cuivrée", "scintillements dorés, mouettes", "vagues, vent, mouettes"), 6, 163, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-110, 66, 300], [-36, 40, 120], k), mel3([0, 40, -90], [0, 10, 0], k), mel(50, 46, k), 0.5, 0.52), { brume: "couchant", teinte: ["#F08050", 0.12] });
  }),
  PL(L, "s06pA03", TT("la ruelle en escalier au coucher du soleil, maisons blanches dorées, l'océan au bout", "aucun", "« au fond, son histoire tient dans un ballon » : un ballon seul, au centre de l'image, sur une marche", "lente poussée descendante vers le ballon centré", "coucher de soleil, contre-jour doré", "halo du ballon, poussière dorée", "vent doux, vagues lointaines"), 6, 172, (c) => {
    const k = lisse(c.p);
    return E(c, viser([0, mel(pente(1.5) + 1.8, pente(4.5) + 1.0, k), mel(1.5, 4.5, k)], [0, pente(8.4) + 0.5, 8.4], mel(44, 40, k), 0.5, 0.5), { brume: "couchant", teinte: ["#F08050", 0.12], vignette: 0.42 });
  }),
  PL(L, "s06pA04", TT("la petite chambre de la maison familiale : lit à couverture bleue, bureau avec un cahier ouvert, fenêtre aux volets verts ouverte sur l'océan au couchant ; un ballon posé sur le rebord", "le petit Cristiano (t-shirt bleu)", "« celui de Madère, qu'un enfant emportait par la fenêtre de sa chambre au lieu de faire ses devoirs » : l'enfant entre, prend le ballon sur le rebord, s'assoit sur la fenêtre et saute dehors", "caméra dans la chambre, lente poussée vers la fenêtre qui finit par cadrer l'extérieur", "contre-jour doré du couchant dans la fenêtre, chambre dans la pénombre chaude", "rayon de soleil, poussière dorée", "pas sur le plancher, volet, petit saut, course qui s'éloigne"), 6, 180, (c) => {
    const k = lisse(c.p);
    const kf = lisse(Math.max(0, (c.p - 0.6) / 0.4));
    return E(c, viser([mel(CLOISON - 0.7, FEN.x + 0.3, kf), mel(yM + 2.7, yM + 2.5, kf), mel(-13.9, -8.6, kf) + 0.4 * k], [mel(FEN.x + 0.2, FEN.x - 1.2, kf), mel(FEN.y0 + 0.6, yM - 0.6, kf), mel(-7.0, 4, kf)], mel(52, 50, k), 0.5, 0.5), { brume: "couchant", teinte: ["#F08050", 0.1], vignette: 0.48 });
  }),
  PL(L, "s06pA05", TT("la promenade de Funchal au couchant, rambarde ; au loin sur la mer, un ferry blanc qui passe", "le petit Cristiano, de dos, le ballon à ses pieds", "« celui qu'il a emporté de l'autre côté de la mer, très jeune, loin des siens » : il s'approche de la rambarde et regarde le ferry minuscule glisser sur l'horizon", "lent travelling avant bas derrière l'enfant", "coucher de soleil, mer cuivrée, contre-jour", "scintillements, mouettes", "vagues contre le mur, corne de ferry lointaine, vent"), 6, 198, (c) => {
    const k = lisse(c.p);
    const f = ferryPos(c.T, ev(c)).p;
    return E(c, viser([mel(9.9, 9.3, k), Y0 + mel(2.0, 1.8, k), mel(21.3, 22.4, k)], [mel(-8, -14, k) + f[0] * 0.05, Y0 - 8, 121], mel(46, 44, k), 0.5, 0.5), { brume: "couchant", teinte: ["#F08050", 0.12] });
  }),
  PL(L, "s06pA06", TT("le terrain de terre rouge au bord de la mer, au couchant : une brève averse grise, puis le soleil perce en rayons dorés", "le petit Cristiano, des garçons plus grands, le gardien", "« celui des finales gagnées, des blessures, et des nouveaux départs » : il marque ; puis la pluie tombe, il baisse la tête ; enfin la lumière dorée revient et il relève les yeux vers le ciel", "lent arc de caméra autour du terrain", "or du couchant, gris de pluie, puis or éclatant", "rideau de pluie, puis rayons et particules dorées", "frappe, filet, pluie qui commence et s'arrête, éclaircie"), 6, 213, (c) => {
    const k = lisse(c.p);
    const e = ev(c);
    const p0 = e.md6_blessures - 0.25;
    const p1 = e.md6_departs - 0.1;
    const g = Math.min(1, Math.max(0, (c.T - p0) / 0.45)) * (1 - Math.min(1, Math.max(0, (c.T - p1) / 0.55)));
    const or = Math.min(1, Math.max(0, (c.T - p1) / 0.9));
    const a = mel(2.35, 1.85, k);
    const ctr: V3 = [TC[0] + 10, Y0 + 1.3, TC[2]];
    return E(c, viser([ctr[0] + Math.sin(a) * 15, Y0 + mel(4.4, 3.6, k), ctr[2] + Math.cos(a) * 15], ctr, 50, 0.5, 0.5), { brume: g > 0.5 ? "gris" : "couchant", teinte: g > 0.01 ? ["#6A7488", 0.25 * g] : ["#F0B050", 0.08 + 0.1 * or], flash: ["#FFD27A", 0.18 * or * Math.max(0, 1 - (c.T - p1 - 0.9) / 1.2)] });
  }),
  PL(L, "s06pA07", TT("la promenade de Funchal au coucher du soleil, le soleil bas sur l'océan", "le petit Cristiano (t-shirt bleu) et, à côté de lui, la silhouette adulte de Cristiano Ronaldo (maillot rouge sombre uni, short vert sombre, brassard blanc), tous deux de dos ; le ballon entre eux", "« l'enfant de Madère est devenu l'un des plus grands joueurs de l'histoire du football » : la silhouette adulte apparaît doucement à côté de l'enfant ; ils regardent l'océan", "plan moyen de dos, lente poussée", "contre-jour doré et rose", "halo du ballon, poussière dorée, scintillements", "vagues douces, nappe chaude qui monte"), 6, 223, (c) => {
    const k = lisse(c.p);
    return E(c, viser([mel(7.1, 6.8, k), Y0 + mel(2.7, 2.4, k), mel(21.6, 22.6, k)], [3.5, Y0 - 1.2, 42], 50, 0.5, 0.48), { brume: "couchant", teinte: ["#F08050", 0.12], vignette: 0.4 });
  }),
  PL(L, "s06pA08", TT("Funchal au coucher du soleil, vu de haut : la promenade, les toits de tôle et de tuiles, les montagnes, l'océan doré", "l'enfant et la silhouette adulte côte à côte, de plus en plus petits", "carton final « UNE ÎLE. UN BALLON. UNE LÉGENDE. », puis fondu au noir complet", "grue qui s'élève au-dessus de la promenade et de la ville", "coucher de soleil orange, rose et violet", "carton typographique, fondu au noir sur les 2 dernières secondes", "nappe finale, vagues, silence"), 6, 237, (c) => {
    const k = lisse(c.p);
    const kk = Math.pow(k, 0.85);
    return E(c, viser(mel3([7.0, Y0 + 2.4, 22.6], [11.5, 58, -36], kk), mel3([4.0, Y0 + 0.6, 32], [7.5, 0, 80], kk), mel(46, 54, kk), 0.5, mel(0.48, 0.6, kk)), { brume: "couchant", teinte: ["#F08050", 0.12], vignette: 0.45, sortie: 2 });
  }),
];
