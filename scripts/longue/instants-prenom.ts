/** Les instants du premier combat du « Dernier Prénom », pour le son : npx tsx scripts/longue/instants-prenom.ts > histoires/sorties/longue-prenom-essai1/instants.json */
import { B, F12, I, FINM, OURLET } from "../../video/histoire/blocs/conte/prenom/combat1";
import { T_CHUTE, T_SOL } from "../../video/histoire/blocs/conte/prenom/combat1-decor";
process.stdout.write(JSON.stringify({ I, F12, B, T_CHUTE, T_SOL, FINM, OURLET }));
