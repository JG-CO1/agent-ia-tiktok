"""Récit de la VIDÉO TEST « reel » (ordres du 23 décembre 2026) : 20 à 30 s, une seule scène extérieure, non publiable, hors lots.
→ histoires/recits/test-reel.json. Ne touche à aucun compteur."""
from base_recit import V, recit

K, L = "lina", "loueur"
recit("test-reel", "nuageloue", "TEST : le nuage à louer (non publiable)",
 {"bio": ["J'ai loué un nuage. On m'avait dit de pas l'faire pleurer.", "Il est sensible, en fait."],
  "question": "Et toi, tu lui aurais dit quoi ?", "rappel": "", "hashtags": ["#Shorts", "#Test", "#Nuage", "#Humour", "#Blocs", "#Pluie"]},
 [{"texte": "J'ai loué un nuage. Il va pleurer.", "gardee": True}, {"texte": "Mon nuage fait la tête. J'ai rien dit !"}, {"texte": "Cinq minutes d'nuage. Et déjà il pleure."},
  {"texte": "Y'a un nuage vexé au bout d'ma laisse."}, {"texte": "J'ai dit bonjour à un nuage. Grosse erreur."}],
 "Lina (14 ans, héroïne) a loué un petit nuage tenu en laisse, dans une rue de marché au soleil. Le loueur prévient : surtout, ne pas le faire pleurer. Elle lui dit juste « t'es p'tit, toi ». La lèvre du nuage tremble, toute la rue se retourne, et c'est le déluge : une seule averse géante, gouttes rondes, parapluies qui s'ouvrent. Puis le nuage, soulagé, se frotte contre elle. Vidéo d'essai de style, non publiable.",
 ["nuage", "sensible", "pleurer"], ["pleurer", "déluge", "p'tit"],
 {K: V("FvmvwvObRqIHojkEGh5N", 1.12, 0.32, 0.64), L: V("OKpKhTrwN6S16IfQTHzZ", 1.1, 0.34, 0.6)},
 [("Le nuage", [(K, "J'ai loué un nuage. Il va pleurer.", 0.1)]),
  ("Le loueur", [(L, "Cinq minutes, un euro. Et surtout, tu l'fais pas pleurer !", 0.35)]),
  ("Bonjour", [(K, "Facile, frérot. J'lui ai juste dit : t'es p'tit, toi !", 0.35)]),
  ("La lèvre", [(K, "Et là… il a fait la lèvre.", 0.6)]),
  ("La rue", [(K, "Toute la rue s'est r'tournée. Nan nan nan, t'es ÉNORME, j'te jure !", 0.4)]),
  ("Le déluge", [(K, "Trop tard.", 0.5)]),
  ("La question", [(K, "Il est sensible, en fait.", 2.2), (K, "Et toi, tu lui aurais dit quoi ?", 0.35)])], 1.05, False)
