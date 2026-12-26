import { physiqueDe } from "../physique/solides";
import { prises } from "./acteurs";
import { DEF } from "./def";
export const physique = physiqueDe({ ...DEF, prises });
