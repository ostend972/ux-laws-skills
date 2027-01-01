<p align="center">
  <img src="docs/images/hero.webp" alt="UX Laws Skills. Ton site, testé contre 13 lois UX. Puis corrigé." width="100%">
</p>

<p align="center">
  <a href="#les-18-skills"><img alt="18 skills" src="https://shieldcn.dev/badge/skills-18-gray.svg?logo=lu:Package&amp;size=md&amp;color=d9f42a&amp;valueColor=0a0a0b&amp;labelTextColor=0a0a0b&amp;logoColor=0a0a0b"></a>
  <a href="#les-13-lois"><img alt="13 lois UX" src="https://shieldcn.dev/badge/lois_UX-13-gray.svg?logo=lu:Scale&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
  <a href="#les-cinq-agents"><img alt="5 agents" src="https://shieldcn.dev/badge/agents-5-gray.svg?logo=lu:Bot&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
  <a href="#le-rapport"><img alt="Rapport HTML" src="https://shieldcn.dev/badge/rapport-HTML-gray.svg?logo=lu:FileText&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
</p>

Ces skills donnent à un agent IA (Claude Code, Codex et d'autres) une méthode pour **relire l'interface d'un site**. L'agent ouvre le site dans un vrai navigateur, mesure ce qu'il voit et montre chaque défaut en avant/après. Ensuite, il écrit la spec et les tickets, puis il construit les corrections.

<p align="center"><img src="docs/images/etapes.webp" alt="1. Régler le projet, une seule fois. 2. Tester : cinq agents, un rapport. 3. Choisir : c'est toi qui décides. 4. Corriger : les tickets, puis une nouvelle review." width="100%"></p>

## Démarrer

**1. Installe les skills.** Le dépôt est privé : ta machine doit avoir accès à GitHub.

```bash
npx skills@latest add ostend972/ux-laws-skills -g
```

**2. Prépare ton projet.** Une seule fois par projet, dans ton agent :

```text
/setup-ux-laws-review
```

**3. Lance la review.**

```text
/ux-laws-review
```

Il te demande d'abord ce qu'il doit analyser : tout le site, un parcours ou une page. Pour éviter la question, dis-le tout de suite : `/ux-laws-review la page de paiement`.

<details>
<summary><b>Ce qu'il faut sur la machine</b></summary>

| Outil | Utilité | Obligatoire |
| --- | --- | --- |
| Un navigateur que l'agent pilote, par exemple avec [`@playwright/cli`](https://www.npmjs.com/package/@playwright/cli) | Ouvrir le site et mesurer | Oui |
| [`gh`](https://cli.github.com) ou [`glab`](https://gitlab.com/gitlab-org/cli), connecté | Publier les tickets sur GitHub ou GitLab | Non : les tickets peuvent être des fichiers locaux |
| `tdd` et `code-review`, de [mattpocock/skills](https://github.com/mattpocock/skills) | Construire les corrections avec `/ux-implement-spec` | Pour cette étape |
| `grilling`, du même dépôt | Discuter un défaut avant de décider | Non |

</details>

## Comment ça marche

<p align="center"><img src="docs/images/ordre.webp" alt="Un nuage de points en désordre devient un cube net" width="100%"></p>

<details>
<summary><b>Voir le schéma complet</b></summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#0a0a0b","primaryTextColor":"#f4f4f2","primaryBorderColor":"#6b6b6b","lineColor":"#8a8a8a","edgeLabelBackground":"#0a0a0b"}}}%%
flowchart TB
  A["/setup-ux-laws-review<br/>une fois par projet"] --> B["/ux-laws-review<br/>tout le site, un parcours ou une page"]
  B --> C["5 agents testent le site<br/>en parallèle"]
  C --> D["Rapport HTML<br/>avec avant/après"]
  D --> E{"Tu choisis<br/>quoi corriger"}
  E -->|garder| F["Exception acceptée<br/>avec sa raison"]
  E -->|corriger| G["ux-to-spec<br/>puis ux-to-tickets"]
  G --> H["/ux-implement-spec<br/>un agent par ticket"]
  H --> I["Nouvelle review"]
  I --> J["Tu décides de fusionner"]
  classDef toi fill:#d9f42a,stroke:#d9f42a,color:#0a0a0b
  class E,J toi
```

En jaune-vert : les moments où tu décides.

</details>

Tu lances les trois commandes qui commencent par `/`. Les autres étapes s'enchaînent. L'agent s'arrête quand une décision t'appartient : le périmètre, les défauts à corriger, le découpage en tickets et la fusion.

La review **ne modifie pas ton code**. Seul `/ux-implement-spec` le modifie, sur une branche à part.

### Ce que demande le setup

1. Où vont les tickets : GitHub, GitLab, des fichiers locaux ou un autre outil.
2. Les étiquettes de tri à utiliser.
3. Les parcours importants du site, et la tâche de chacun.
4. Les utilisateurs et leurs appareils.
5. Ce qu'il ne faut jamais toucher, comme un vrai paiement ou un vrai e-mail.
6. Les produits que tes utilisateurs connaissent déjà.

Il propose une réponse quand il peut la trouver dans le code. Il écrit le résultat dans `docs/agents/`, que tu peux modifier à la main.

### Les cinq agents

<p align="center"><img src="docs/images/agents.webp" alt="Cinq bustes : Choix, Mise en page, Actions, Parcours, Saisie et accès" width="100%"></p>

Chaque agent part d'un contexte neuf et n'a que quelques lois à tester. Il regarde chaque étape et chaque état (vide, erreur, fin), en largeur téléphone et ordinateur.

| Agent | Ce qu'il teste |
| --- | --- |
| **Choix** | Hick, Miller, Tesler |
| **Mise en page** | Regroupement, Von Restorff, esthétique, position, et les vues squint et notan |
| **Actions** | Fitts, Doherty |
| **Parcours** | Jakob, progression vers le but, fin du parcours |
| **Saisie et accès** | Postel, et l'accessibilité |

L'agent principal observe lui-même une deuxième fois les défauts les plus graves. Il retire ceux qu'il ne retrouve pas.

## Le rapport

Chaque défaut a une image du site réel, la correction dessinée à côté, la mesure et les lois concernées.

Par exemple, sur une page de test : « Le refus est caché ». Le bouton est un texte gris de 12 px, avec un contraste de 1,74:1. La correction montre deux boutons égaux.

Les défauts sont classés selon le pire cas pour un utilisateur :

| Niveau | Ce que cela veut dire |
| --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Bloque_ou_trompe-red.svg?mode=dark"><img alt="Bloque ou trompe" src="https://shieldcn.dev/badge/Bloque_ou_trompe-red.svg?mode=light"></picture> | La tâche est impossible, l'utilisateur est trompé, ou il ne sait pas si c'est fait |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Perd_le_travail-orange.svg?mode=dark"><img alt="Perd le travail" src="https://shieldcn.dev/badge/Perd_le_travail-orange.svg?mode=light"></picture> | La saisie est perdue ou abîmée |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Ralentit-blue.svg?mode=dark"><img alt="Ralentit" src="https://shieldcn.dev/badge/Ralentit-blue.svg?mode=light"></picture> | La tâche prend plus de temps |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Finition-grey.svg?mode=dark"><img alt="Finition" src="https://shieldcn.dev/badge/Finition-grey.svg?mode=light"></picture> | Seule la confiance ou la finition est touchée |

### Squint et notan

Le rapport montre aussi chaque écran en trois vues. Le **squint** est flou : il montre ce qui ressort en premier. Le **notan** n'a que du noir, du gris et du blanc : il montre ce qui reste sans la couleur.

<p align="center"><img src="docs/images/vues.webp" alt="La même tête en trois vues : écran réel, squint flou, notan en noir, gris et blanc" width="100%"></p>

Ces vues aident à voir. Un défaut entre dans le rapport seulement si une loi ou une mesure le confirme.

## Les 13 lois

<p align="center"><img src="docs/images/lois.webp" alt="Un doigt touche un grand bouton" width="100%"></p>

Chaque loi est un skill séparé. Tu peux l'appeler seule, pendant que tu dessines un écran : `/fitts-law`, par exemple.

| Skill | La question qu'il pose |
| --- | --- |
| [`hicks-law`](skills/hicks-law/SKILL.md) | Y a-t-il une seule action principale par écran ? |
| [`millers-law`](skills/millers-law/SKILL.md) | L'utilisateur doit-il retenir quelque chose d'une étape à l'autre ? |
| [`teslers-law`](skills/teslers-law/SKILL.md) | Le système peut-il faire ce travail à sa place ? |
| [`grouping`](skills/grouping/SKILL.md) | Chaque texte et chaque bouton est-il plus près de ce qu'il concerne ? |
| [`von-restorff`](skills/von-restorff/SKILL.md) | Est-ce le bon élément qui ressort ? |
| [`aesthetic-usability`](skills/aesthetic-usability/SKILL.md) | Les espaces, les tailles et les couleurs suivent-ils une règle ? |
| [`serial-position`](skills/serial-position/SKILL.md) | L'élément utile est-il le premier ou le dernier de la liste ? |
| [`fitts-law`](skills/fitts-law/SKILL.md) | Les zones à toucher sont-elles assez grandes et bien séparées ? |
| [`doherty-threshold`](skills/doherty-threshold/SKILL.md) | Chaque action répond-elle tout de suite, même si le réseau est lent ? |
| [`jakobs-law`](skills/jakobs-law/SKILL.md) | Le site marche-t-il comme ceux que l'utilisateur connaît ? |
| [`goal-gradient`](skills/goal-gradient/SKILL.md) | L'utilisateur voit-il ce qui est fait et ce qui reste ? |
| [`peak-end-rule`](skills/peak-end-rule/SKILL.md) | La fin confirme-t-elle le résultat et donne-t-elle la suite ? |
| [`postels-law`](skills/postels-law/SKILL.md) | Le champ accepte-t-il les façons normales d'écrire une valeur ? |

Chaque skill contient des règles, un **test** à passer et les pièges connus. Un fichier `EVIDENCE.md` donne les sources et dit quand la preuve est faible.

L'accessibilité n'appartient à aucune loi. Elle a [sa propre liste](skills/ux-laws-review/ACCESS.md) : clavier, contraste, largeur de 320 px, et couleur jamais seule à porter un sens.

## Les 18 skills

Aux 13 lois s'ajoutent les cinq skills de la chaîne :

| Skill | Rôle | Qui le lance |
| --- | --- | --- |
| [`setup-ux-laws-review`](skills/setup-ux-laws-review/SKILL.md) | Règle le projet | Toi |
| [`ux-laws-review`](skills/ux-laws-review/SKILL.md) | Teste le site et fait le rapport | Toi, ou l'agent |
| [`ux-to-spec`](skills/ux-to-spec/SKILL.md) | Écrit la spec des défauts à corriger | L'agent |
| [`ux-to-tickets`](skills/ux-to-tickets/SKILL.md) | Découpe la spec en tickets | L'agent, avec ton accord |
| [`ux-implement-spec`](skills/ux-implement-spec/SKILL.md) | Construit les tickets et relance la review | Toi |

## Questions fréquentes

<details>
<summary><b>Où sont les fichiers de la review ?</b></summary>

Dans ton projet, sous `.scratch/ux-review/<date>-<périmètre>/` : `report.html` pour toi, `report.md` pour la spec, les notes de chaque agent et les captures d'écran.

</details>

<details>
<summary><b>Je ne suis pas d'accord avec un défaut. Que faire ?</b></summary>

Dis que tu le gardes, et pourquoi. L'agent l'ajoute aux **exceptions acceptées** dans `docs/agents/ux-review.md`, et la prochaine review ne le compte plus comme un échec. Un défaut qui trompe l'utilisateur ou bloque l'accès reste visible, avec la mention « gardé ».

</details>

<details>
<summary><b>Et s'il manque une information, comme un prix ?</b></summary>

L'agent ne l'invente pas. Il laisse la place vide, la note dans « To confirm » et te la demande. Le ticket attend ta réponse avec l'étiquette `needs-info`.

</details>

<details>
<summary><b>Puis-je tester un site dont je n'ai pas le code ?</b></summary>

Oui. La review s'arrête alors au rapport, sans spec ni tickets.

</details>

<details>
<summary><b>Combien coûte une review ?</b></summary>

Cinq agents consomment beaucoup. Le test sur une petite page de quatre écrans a utilisé environ 640 000 tokens. Pour dépenser moins, choisis une page ou un parcours.

</details>

<details>
<summary><b>Comment mettre à jour les skills ?</b></summary>

```bash
npx skills@latest update -g
```

Si tu utilises un clone relié à ton dossier de skills, lance `git pull` dans ce clone.

</details>

## Limites

- Les lois trouvent des défauts probables. Elles ne remplacent pas un test avec de vrais utilisateurs.
- La chaîne a été testée sur une page d'exemple, jusqu'aux tickets. `/ux-implement-spec` n'a pas encore été testé sur un projet.
- Sur une page seule, les lois qui demandent plusieurs étapes sont notées « pas en jeu ». Choisis un parcours pour les vérifier.

## Crédits

- Les cinq skills de la chaîne reprennent des parties de [mattpocock/skills](https://github.com/mattpocock/skills), sous licence MIT. Chaque dossier concerné contient la licence.
- Les badges viennent de [shieldcn](https://shieldcn.dev). Les illustrations sont faites avec [Higgsfield](https://higgsfield.ai).
