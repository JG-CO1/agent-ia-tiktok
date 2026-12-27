/** Les instants des essais du toit (« Le Dernier Prénom »), pour le son : npx tsx scripts/longue/instants-toit.ts > histoires/sorties/longue-prenom-essai2/instants.json */
import { CHOCS } from "../../video/histoire/blocs/conte/prenom/duel-decor";
import { I } from "../../video/histoire/blocs/conte/prenom/duel";
import { CHOCS as CHOCS_E } from "../../video/histoire/blocs/conte/prenom/entrainement-decor";
import { E } from "../../video/histoire/blocs/conte/prenom/entrainement";
process.stdout.write(JSON.stringify({ duel: { I, CHOCS: CHOCS.map(([t, p, f]) => [t, p[0], f]) }, entrainement: { I: E, CHOCS: CHOCS_E.map(([t, p, f]) => [t, p[0], f]) } }));
