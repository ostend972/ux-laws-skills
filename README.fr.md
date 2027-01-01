<p align="center">
  <img src="docs/images/hero.webp" alt="UX Laws Skills. Ton site, testé contre 13 lois UX. Puis corrigé." width="100%">
</p>

<p align="center"><a href="README.md">English</a> · <b>Français</b></p>

<p align="center">
  <a href="#les-18-skills"><img alt="18 skills" src="https://shieldcn.dev/badge/skills-18-gray.svg?logo=lu:Package&amp;size=md&amp;color=d9f42a&amp;valueColor=0a0a0b&amp;labelTextColor=0a0a0b&amp;logoColor=0a0a0b"></a>
  <a href="#les-13-lois"><img alt="13 lois UX" src="https://shieldcn.dev/badge/lois_UX-13-gray.svg?logo=lu:Scale&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
  <a href="#les-cinq-agents"><img alt="5 agents" src="https://shieldcn.dev/badge/agents-5-gray.svg?logo=lu:Bot&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
  <a href="#le-rapport"><img alt="Rapport HTML" src="https://shieldcn.dev/badge/rapport-HTML-gray.svg?logo=lu:FileText&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
</p>

Ces skills donnent à un agent IA (Claude Code, Codex et d'autres) une méthode pour **relire l'interface d'un site**. L'agent ouvre le site dans un vrai navigateur, mesure ce qu'il voit et montre chaque défaut en avant/après. Ensuite, il écrit la spec et les tickets, puis il construit les corrections.

<p align="center"><img src="docs/images/etapes.webp" alt="1. Régler le projet, une seule fois. 2. Tester : cinq agents, un rapport. 3. Choisir : c'est toi qui décides. 4. Corriger : les tickets, puis une nouvelle review." width="100%"></p>

## Démarrer

**1. Installe les skills.**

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

### Rapide ou complète

| | Rapide (par défaut) | Complète |
| --- | --- | --- |
| **Quand** | Pendant la construction | Avant une mise en ligne |
| **Comment** | `/ux-laws-review` | `/ux-laws-review complète` |
| **Défauts** | Tout ce qui bloque, trompe ou ralentit. La finition tient en une ligne par défaut | Tout, finition comprise |
| **Images « après »** | Le premier lot | Niveaux 1 à 3 |

Un script ouvre d'abord chaque page une seule fois. Il mesure les tailles, les contrastes, le focus du clavier, le chargement et ce qui bouge tout seul. Les cinq agents travaillent ensuite à partir de ces mesures. Le script a besoin de [Playwright](https://playwright.dev) : `npm i -g @playwright/cli`.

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
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Ralentit-blue.svg?mode=dark"><img alt="Ralentit" src="https://shieldcn.dev/badge/Ralentit-blue.svg?mode=light"></picture> | La tâche principale prend plus de temps |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Ralentit_le_reste-teal.svg?mode=dark"><img alt="Ralentit le reste" src="https://shieldcn.dev/badge/Ralentit_le_reste-teal.svg?mode=light"></picture> | Une action à côté de la tâche principale prend plus de temps |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Finition-grey.svg?mode=dark"><img alt="Finition" src="https://shieldcn.dev/badge/Finition-grey.svg?mode=light"></picture> | Seule la confiance ou la finition est touchée |

Le rapport propose un **premier lot** d'environ cinq défauts. Quand plusieurs corrections sont possibles, il les montre et tu choisis.

### Squint et notan

Le rapport montre aussi chaque écran en trois vues. Le **squint** est flou : il montre ce qui ressort en premier. Le **notan** n'a que du noir, du gris et du blanc : il montre ce qui reste sans la couleur.

<p align="center"><img src="docs/images/vues.webp" alt="La même tête en trois vues : écran réel, squint flou, notan en noir, gris et blanc" width="100%"></p>

Ces vues aident à voir. Un défaut entre dans le rapport seulement si une loi ou une mesure le confirme.

## Les 13 lois

<p align="center"><img src="docs/images/lois.webp" alt="Un doigt touche un grand bouton" width="100%"></p>

Chaque loi est un skill séparé. Tu peux l'appeler seule, pendant que tu dessines un écran : `/fitts-law`, par exemple.

<p align="center">
  <a href="skills/hicks-law/SKILL.md"><img src="docs/images/loi-hicks.webp" alt="hicks-law : Une seule action principale par écran ?" width="49%"></a>
  <a href="skills/millers-law/SKILL.md"><img src="docs/images/loi-millers.webp" alt="millers-law : Faut-il retenir quelque chose d’une étape à l’autre ?" width="49%"></a>
  <a href="skills/teslers-law/SKILL.md"><img src="docs/images/loi-teslers.webp" alt="teslers-law : Le système peut-il faire ce travail à sa place ?" width="49%"></a>
  <a href="skills/grouping/SKILL.md"><img src="docs/images/loi-grouping.webp" alt="grouping : Voit-on tout de suite ce qui va ensemble ?" width="49%"></a>
  <a href="skills/von-restorff/SKILL.md"><img src="docs/images/loi-restorff.webp" alt="von-restorff : Est-ce le bon élément qui ressort ?" width="49%"></a>
  <a href="skills/aesthetic-usability/SKILL.md"><img src="docs/images/loi-aesthetic.webp" alt="aesthetic-usability : Espaces, tailles et couleurs suivent-ils une règle ?" width="49%"></a>
  <a href="skills/serial-position/SKILL.md"><img src="docs/images/loi-serial.webp" alt="serial-position : L’élément utile est-il premier ou dernier ?" width="49%"></a>
  <a href="skills/fitts-law/SKILL.md"><img src="docs/images/loi-fitts.webp" alt="fitts-law : Les zones à toucher sont-elles assez grandes ?" width="49%"></a>
  <a href="skills/doherty-threshold/SKILL.md"><img src="docs/images/loi-doherty.webp" alt="doherty-threshold : Chaque action répond-elle tout de suite ?" width="49%"></a>
  <a href="skills/jakobs-law/SKILL.md"><img src="docs/images/loi-jakobs.webp" alt="jakobs-law : Le site marche-t-il comme ceux qu’on connaît ?" width="49%"></a>
  <a href="skills/goal-gradient/SKILL.md"><img src="docs/images/loi-goal.webp" alt="goal-gradient : Voit-on ce qui est fait et ce qui reste ?" width="49%"></a>
  <a href="skills/peak-end-rule/SKILL.md"><img src="docs/images/loi-peak.webp" alt="peak-end-rule : La fin confirme-t-elle le résultat ?" width="49%"></a>
  <a href="skills/postels-law/SKILL.md"><img src="docs/images/loi-postels.webp" alt="postels-law : Le champ accepte-t-il les façons normales d’écrire ?" width="49%"></a>
  <a href="skills/ux-laws-review/ACCESS.md"><img src="docs/images/loi-acces.webp" alt="accessibilité : Le clavier, le contraste et les petits écrans marchent-ils ?" width="49%"></a>
</p>

Chaque skill contient des règles, un **test** à passer et les pièges connus. Un fichier `EVIDENCE.md` donne les sources et dit quand la preuve est faible.

L'accessibilité n'est pas une loi, mais la review la teste toujours, avec [sa propre liste](skills/ux-laws-review/ACCESS.md). Clique sur une carte pour lire le skill.

## Les 18 skills

Aux 13 lois s'ajoutent les cinq skills de la chaîne :

<p align="center"><a href="skills/ux-laws-review/SKILL.md"><img src="docs/images/skill-review.webp" alt="ux-laws-review : teste le site et fait le rapport. C’est le skill principal." width="100%"></a></p>

<p align="center">
  <a href="skills/setup-ux-laws-review/SKILL.md"><img src="docs/images/skill-setup.webp" alt="setup-ux-laws-review : Règle le projet. Tu le lances une fois." width="49%"></a>
  <a href="skills/ux-to-spec/SKILL.md"><img src="docs/images/skill-spec.webp" alt="ux-to-spec : L’agent écrit la spec des défauts à corriger." width="49%"></a>
  <a href="skills/ux-to-tickets/SKILL.md"><img src="docs/images/skill-tickets.webp" alt="ux-to-tickets : L’agent découpe la spec en tickets, avec ton accord." width="49%"></a>
  <a href="skills/ux-implement-spec/SKILL.md"><img src="docs/images/skill-implement.webp" alt="ux-implement-spec : Construit les tickets, puis relance la review. Tu le lances." width="49%"></a>
</p>

## Questions fréquentes

<p align="center"><img src="docs/images/faq.webp" alt="Une personne et un robot se parlent" width="100%"></p>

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

Sur une vraie page d'accueil bien remplie, une review rapide a pris environ 10 minutes, deux fois de suite, et a écrit environ 90 000 tokens. La première version prenait environ 90 minutes et 750 000 tokens sur la même page, et la review rapide a retrouvé tous ses défauts graves. Une review complète dure plus longtemps : elle n'a pas été chronométrée depuis. L'agent t'annonce la taille avant de commencer. Pour dépenser moins, choisis une page ou un parcours.

</details>

<details>
<summary><b>Comment mettre à jour les skills ?</b></summary>

```bash
npx skills@latest update -g
```

Si tu utilises un clone relié à ton dossier de skills, lance `git pull` dans ce clone.

</details>

## Limites

<p align="center"><img src="docs/images/limites.webp" alt="Un groupe de vrais utilisateurs" width="100%"></p>

- Les lois trouvent des défauts probables. Elles ne remplacent pas un test avec de vrais utilisateurs.
- La chaîne a été testée sur une page d'exemple, jusqu'aux tickets. La review a aussi été testée sur une vraie page d'accueil. `/ux-implement-spec` n'a pas encore été testé sur un projet.
- Sur une page seule, les lois qui demandent plusieurs étapes sont notées « pas en jeu ». Choisis un parcours pour les vérifier.

## Crédits

- Les cinq skills de la chaîne reprennent des parties de [mattpocock/skills](https://github.com/mattpocock/skills), sous licence MIT. Chaque dossier concerné contient la licence.

Le reste est sous [licence MIT](LICENSE).
