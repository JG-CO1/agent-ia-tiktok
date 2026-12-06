/** Accessoires récurrents de la vidéo longue, identiques dans tous les lieux (à passer en `mainD` / `mainG` d'un <Avatar>, origine = bout de la main). */
import React from "react";
import { Bloc } from "../../avatar";

/** Le CARNET ROUGE du narrateur (couverture rouge, pages crème, élastique noir). */
export const Carnet: React.FC = () => (
  <>
    <Bloc p={[0, -0.12, 0.1]} s={[0.46, 0.08, 0.62]} c="#B8312F" />
    <Bloc p={[0, -0.07, 0.1]} s={[0.4, 0.05, 0.56]} c="#F3E9CF" />
    <Bloc p={[0.14, -0.13, 0.1]} s={[0.05, 0.09, 0.64]} c="#15151A" />
  </>
);
