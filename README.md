# Révision Academy

Application web personnelle pour réviser les cours de Claude Academy : séances de 10 questions à choix multiples et défis à réponse ouverte. Elle s'installe sur l'écran d'accueil du téléphone et fonctionne sans réseau.

## Contenu actuel

- Cours couvert : « AI Fluency: Framework and foundations » (40 questions à choix multiples, 8 défis ouverts).
- Une question est acquise après deux bonnes réponses de suite. Une erreur la remet au début, et les questions ratées reviennent en priorité.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page et mise en forme |
| `js/questions.js` | Banque de questions : c'est ici qu'on ajoute ou corrige une question |
| `js/app.js` | Logique : séances, progression, mises à jour |
| `sw.js` | Fonctionnement hors ligne. Changer `VERSION` à chaque mise à jour |
| `manifest.webmanifest`, `icons/` | Installation sur le téléphone |

## Publier une mise à jour

1. Modifier les fichiers.
2. Changer le numéro `VERSION` dans `sw.js`.
3. Pousser sur la branche `main`. Le téléphone proposera « Une nouvelle version est prête ».

## Données

La progression est enregistrée uniquement dans le navigateur du téléphone (localStorage). Rien n'est envoyé ailleurs. Ne pas changer l'identifiant (`id`) d'une question existante, sinon la progression associée est perdue.

## Source et licence

Questions rédigées d'après le cours « AI Fluency: Framework and foundations » de Rick Dakan, Joseph Feller et Anthropic, publié sous licence CC BY-NC-SA 4.0 sur https://academy.claude.com. Les questions de ce dépôt sont partagées sous la même licence, pour un usage non commercial.
