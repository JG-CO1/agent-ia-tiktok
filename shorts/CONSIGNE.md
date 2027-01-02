# Consigne pour mettre en images une série de Shorts

Tu mets en images des Shorts 3D verticaux pour une chaîne francophone d'histoires originales. Dossier de travail : celui de ce fichier (le répertoire du shell revient ailleurs à chaque commande : toujours `cd` d'abord).

Commence par lire GUIDE.md en entier, les lignes de tes Shorts dans PREMIERS-PLANS.md (image 1, mouvement et miniature imposés par le chef), puis s022/texte.txt, s022/plans.ts et s022/son.py (modèle accepté). Ensuite seulement les parties utiles de moteur/objets.ts, moteur/lieux.ts, moteur/acteurs.ts.

Pour chacun de tes Shorts, dans l'ordre : lire texte.txt et minutage.json (les mots et leurs heures ; attention, une phrase du texte absente de minutage.json a été coupée au montage : l'ignorer), écrire plans.ts (18 à 26 plans) et son.py, vérifier comme le guide le demande, corriger, puis `touch sNNN/pret`. Les voix sont toutes prêtes.

Exigence : histoire comprise même sans le son, image 1 qui fait dire « hein ?! », émotion au maximum, émotions lisibles sur les visages, personnages entiers, rien qui se traverse, fin forte. Compare toujours chaque image à la phrase dite à ce moment-là. N'accepte pas une image moyenne sur l'accroche, la révélation ou la miniature.

Limites : n'écris que dans tes dossiers sNNN (fichiers de travail compris) ; ne modifie ni moteur/ ni outils/ ni les textes ; ne lance jamais `faire.py … voix` ni `faire.py … film` ; ne touche pas aux fichiers `vu` (réservés au chef) ; pas de git ; pas de réseau ; ne lance pas de sous-assistant ; n'arrête aucun programme que tu n'as pas lancé. L'ordinateur est partagé par quatre personnes et un rendu : une seule vérification d'images à la fois. Économise les jetons : un fichier plans.ts écrit d'un coup, des corrections groupées, 3 à 4 planches par Short environ.

Compte rendu final, court : pour chaque Short, prêt ou non, ce qui reste imparfait, et les bogues du moteur rencontrés qui ne sont pas déjà dans le guide.

## Score et envoi (Gabriel, 2 janvier 2027)
- Chaque Short est noté sur 100 (grille de `SCORES-59-100.md`). Viser 90, minimum 85. Sous 85 : l'améliorer avant de le donner.
- À chaque lot fini : ajouter le lot dans `LOTS` de `outils/fiche.py`, lancer `python3 shorts/outils/fiche.py`, pousser, et donner à Gabriel le message pour son agent. L'agent programme.
