# Lot 14 — deux shorts « In This Town » (60–90 s) : A = hôpital, B = règle n°4

Chaîne cible : YouTube **histoire-roblox** · TikTok **@tryhowww**. Rien n'est publié : le jeton YouTube du dépôt pointe vers une autre chaîne (garde-fou actif) et TikTok n'est pas autorisé.

| Dossier | Titre | Durée | Mots | Titre (car.) |
|---|---|---|---|---|
| `VIDEO_A_HOPITAL` | Dans cet hôpital, notre bracelet porte le nom de qui nous a sauvés… le mien dit : PERSONNE | 74.3 s | 246 | 90 |
| `VIDEO_B_REGLE4` | Règle n°4 de la ville : à 12 ans, on choisit sa rive pour toujours… maman m'a dit de ne pas choisir | 74.3 s | 258 | 99 |

Chaque dossier : `video_finale.mp4` (1080×1920, 30 i/s, H.264 + AAC), `script.txt`, `storyboard.txt`, `publication.txt` (titre + BIO : 2 phrases d'accroche, une question, `#Shorts` puis 5 hashtags).
Musique de fond « Numbers » : composition originale par programmation (`src/audio/synth-numbers.ts`), aucun morceau existant ni téléchargement.
`histoires/compteur-regles.txt` = 4 : la vidéo B est la Règle n°4 de la ville (n°1 : la Toise, lot 9 ; n°2 : la photo, lot 10 ; n°3 : la statue, lot 12).

Miniatures verticales 1080×1920 (JPG < 2 Mo) : `miniature.jpg` dans chaque dossier (scripts `scripts/miniatures/lot14_hopital.py` et `lot14_rives.py`). Régénérer les miniatures après tout nouveau `sortie-lot14.ts` (il vide les dossiers).
Bouton « like » animé : option **désactivée** sur ces deux vidéos (test prévu sur un autre Short A, voir `histoires/suivi-bouton-like.md`).

## Limites connues (QC visuel sur planches et planche-contact, audio non écouté)
- Audio (voix, SFX, musique « Numbers ») vérifié par niveaux (ffmpeg : crête −3 dB) mais non écouté par une personne.
- A : quelques plans restent faibles (s04p3 court, flash-back pâle s06, infirmières lointaines s07p6) ; le mot MAMAN du bracelet (s09p2) est lisible à la fin du plan mais partiellement masqué par la manche au début.
- B : visage du narrateur masqué par la photo de 46 à 57 s environ ; quelques plans voisins se ressemblent (s07p4–p6).
