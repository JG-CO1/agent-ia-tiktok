"""
script.txt et publication.txt de la vidéo longue Cristiano Ronaldo (série sportifs n°4), calculés sur le récit et le minutage réel.
  python3 scripts/sportifs/livrables-ronaldo.py <video_finale.mp4>
La durée affichée est mesurée sur la vidéo finale (ffprobe) ; les chapitres sont les débuts réels des scènes (minutage de la voix).
"""
import json, subprocess, sys
from pathlib import Path

VID = Path(sys.argv[1])
OUT = VID.parent
R = json.loads(Path("histoires/recits/sportif-ronaldo.json").read_text(encoding="utf-8"))
M = json.loads(Path("histoires/sorties/sportif-ronaldo/minutage.json").read_text(encoding="utf-8"))
duree = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(VID)]))
fin_voix = max(w["fin"] for w in M["mots"])
debuts = [s["debut"] for s in M["scenes"]]
mm = lambda t: f"{int(t // 60):02d}:{int(t % 60):02d}"
LIB = ["L'enfant qui voulait conquérir le monde", "Enfance à Madère", "Les premiers pas au Sporting", "L'ascension à Manchester",
       "Le sommet au Real Madrid et avec le Portugal", "Les épreuves et les nouveaux défis", "Un héritage historique"]
NOTES = [
    "Ton posé, admiratif, rythme lent ; laisser respirer les quatre records d'ouverture ; légère montée sur « Son nom : Cristiano Ronaldo ».",
    "Ton tendre et intime (l'île, la maison au toit de tôle, la mère) ; plus vif sur « il dribble, il tire, il recommence ».",
    "Ton de découverte, un peu plus rapide ; suspense sur « Puis arrive une soirée qui va tout changer ».",
    "Ton grave et retenu sur la mort de son père ; puis élan progressif jusqu'à la finale de Moscou et au premier Ballon d'Or.",
    "Ton ample et triomphal au Real Madrid ; ralentir sur la blessure de la finale de l'Euro 2016, puis libérer sur le but d'Éder.",
    "Ton de recommencement, déterminé ; neutre et factuel sur la fin du contrat à Manchester (aucun jugement).",
    "Ton solennel pour les records et la retraite internationale ; voix plus douce sur le fil du ballon ; dernière phrase lente.",
]
nmots = sum(len(s["texte"].split()) for s in R["scenes"])
L = [f"CRISTIANO RONALDO : DE MADÈRE À LA LÉGENDE — texte intégral de la narration (voix off française, féminine, à la 3e personne)",
     "Voix ElevenLabs « Sarah » (féminine : la vidéo longue précédente, Messi, avait une voix masculine), vitesse 0,94, lecture ralentie à 0,95.", ""]
for i, s in enumerate(R["scenes"]):
    fin = debuts[i + 1] if i + 1 < len(debuts) else duree
    titre = "Introduction : " + LIB[0] if i == 0 else f"Chapitre {i} : {LIB[i]}"
    L += [f"[{mm(debuts[i])} — {titre}] (durée {fin - debuts[i]:.1f} s, {len(s['texte'].split())} mots)", s["texte"],
          f"Note de narration : {NOTES[i]}", ""]
L += ["[Carton final, sans voix] UNE ÎLE. UN BALLON. UNE LÉGENDE.", "",
      f"{nmots} mots · narration jusqu'à {fin_voix:.1f} s · durée totale {duree:.1f} s ({int(duree // 60)} min {duree % 60:.1f} s).", "",
      "ADAPTATIONS PAR RAPPORT AU BRIEF (faits non confirmés retirés ou corrigés ; détail dans sources.txt)",
      "- Quartier « Santo António », club « Andorinha », départ « à 11 ans », match « amical » de 2003 : non confirmés par les pages ouvertes, retirés.",
      "- Blessure de 2014 : la source dit cuisse GAUCHE (le brief disait droite) ; corrigé.",
      "- Doublé contre Al Fayha : mercredi 16 décembre 2026 (la page de la Saudi Pro League est datée du 17 et parle de « Wednesday night ») ;",
      "  une première version disait « 17 décembre » : la scène 6 a été resynthétisée.",
      "- Aucune scène de larmes, aucune citation ni pensée prêtée à Cristiano Ronaldo ou à ses proches ; les propos du parrain sont reformulés",
      "  à la 3e personne (« selon son parrain »). La phrase de Sir Alex Ferguson est résumée (« parle de débuts merveilleux »), sans guillemets.",
      "- Ligue des nations 2025 (gagnée par le Portugal) : non dite, la page lue ne précisant pas le rôle de Ronaldo dans cette finale.",
      "- Prononciations adaptées pour la synthèse : Funchal, Nacional, Bernabéu, Luzhniki, Al-Nassr, Al Fayha, Bolton, Serie A, LaLiga.",
      "- Statistiques arrêtées au 20 décembre 2026 (voir sources.txt)."]
(OUT / "script.txt").write_text("\n".join(L) + "\n", encoding="utf-8")

TITRE = "Cristiano Ronaldo : De Madère à la légende | Sa vie racontée façon Roblox"
assert len(TITRE) <= 100
CHAP = [f"{mm(debuts[i])} — {LIB[i]}" for i in range(7)]
P = [f"PUBLICATION YOUTUBE — « La vie de Cristiano Ronaldo racontée façon Roblox » (série sportifs n°4)",
     f"Format : vidéo longue 16:9 (1920×1080, 30 i/s), durée réelle {int(duree // 60)} min {round(duree % 60):02d} s ({duree:.1f} s).", "",
     f"TITRE ({len(TITRE)} caractères, ≤ 100)", TITRE, "",
     "DESCRIPTION",
     "Avant les cinq Ballons d'Or, les cinq Ligues des champions et les records du football international, il y avait un enfant, sur une petite île de l'Atlantique, qui ne pensait qu'au ballon.",
     "Découvrez la vie de Cristiano Ronaldo racontée dans un univers en blocs façon Roblox : une enfance modeste à Madère, un départ très jeune pour Lisbonne, l'ascension à Manchester United, les records au Real Madrid, l'Euro 2016 avec le Portugal, puis la Juventus, Al-Nassr et une sixième Coupe du monde.",
     "",
     "Les étapes de sa carrière : Madère (naissance en 1985) → Sporting (débuts en 2002) → Manchester United (2003-2009) → Real Madrid (2009-2018) → Juventus (2018-2021) → retour à Manchester United (2021-2022) → Al-Nassr (depuis 2023).",
     "",
     "⏱️ CHAPITRES :"] + CHAP + ["",
     "Retrouvez également nos Shorts du jour sur la chaîne pour découvrir d'autres histoires racontées façon Roblox !",
     "• Dans cette forêt, il est interdit de parler à voix haute : les arbres retiennent tout",
     "• Règle n°16 de la ville : chaque nuit, ta maison marche vers la personne que tu aimes le plus",
     "• Dans cette ville, tout le monde a le permis de s'asseoir… sauf moi 🪑😤😂", "",
     "🔔 Abonne-toi pour ne pas manquer la prochaine histoire de la série !", "",
     "Et toi, quel moment de sa carrière t'a le plus marqué : la finale de 2008 à Moscou, l'Euro 2016 ou ses records avec le Portugal ? Dis-le en commentaire !", "",
     "Faits issus de sources publiques consultées le 21/12/2026 (Real Madrid, Juventus, Premier League, UEFA, Inside FIFA, Saudi Pro League, Reuters, Biography.com) ; statistiques arrêtées au 20 décembre 2026 ; la liste détaillée, avec les extraits exacts, est dans sources.txt.",
     "Vidéo non officielle : aucun lien ni affiliation avec Cristiano Ronaldo, ses clubs, sa sélection, une fédération, une marque ou Roblox. Univers original en blocs, personnages stylisés, aucune image réelle, aucun logo, aucun maillot officiel ni extrait de match. Voix off de synthèse et animation générées par ordinateur.", "",
     "#CristianoRonaldo #Ronaldo #Football #Documentaire #Roblox", "",
     "HASHTAGS (5)", "#CristianoRonaldo #Ronaldo #Football #Documentaire #Roblox", "",
     "MINIATURE", "miniature.jpg (1280×720) — texte « DE MADÈRE À LA LÉGENDE ».", "",
     "NB : les horodatages des chapitres sont les débuts réels des scènes dans le montage final (arrondis à la seconde inférieure) :",
     " · ".join(f"{t:.2f} s".replace(".", ",") for t in debuts) + ".",
     "Rien n'a été publié : la mise en ligne reste à faire par le propriétaire de la chaîne."]
(OUT / "publication.txt").write_text("\n".join(P) + "\n", encoding="utf-8")
print(f"script.txt + publication.txt — {nmots} mots, durée {duree:.1f} s, chapitres {' '.join(mm(t) for t in debuts)}")
