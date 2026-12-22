import { physiqueDe } from "../physique/solides";
import { DEF } from "./def";
const base = physiqueDe(DEF);
/** Le sol est partout à y = 0 (dalle de la laverie, translucide quand elle est inondée) ; la rue est 2 cm plus bas. */
export const physique: typeof base = (data) => ({ ...base(data), sol: (_x, z) => (z > 7.1 ? -0.02 : 0) });
