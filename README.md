# UX Laws Skills

18 skills pour agents IA. Ils testent un site contre 13 lois UX et l'accessibilité, puis ils mènent jusqu'à la correction.

## Installer

```bash
npx skills@latest add ostend972/ux-laws-skills
```

Le dépôt est privé : la machine doit avoir accès à GitHub.

Il faut aussi :

- `grilling`, `tdd` et `code-review`, de [mattpocock/skills](https://github.com/mattpocock/skills) ;
- un navigateur que l'agent peut piloter, par exemple avec `@playwright/cli`.

## Utiliser

1. `/setup-ux-laws-review` : une seule fois par projet. Il pose les questions sur le projet.
2. `/ux-laws-review` : il demande le périmètre (tout le site, un parcours ou une page), lance cinq agents et ouvre un rapport HTML. Tu choisis les défauts à corriger. Il écrit alors la spec et les tickets.
3. `/ux-implement-spec` : il construit les tickets, puis relance la review.

## Contenu

| Groupe | Skills |
| --- | --- |
| Chaîne de review | `setup-ux-laws-review`, `ux-laws-review`, `ux-to-spec`, `ux-to-tickets`, `ux-implement-spec` |
| Choix et mémoire | `hicks-law`, `millers-law`, `teslers-law` |
| Mise en page | `grouping`, `von-restorff`, `aesthetic-usability`, `serial-position` |
| Actions | `fitts-law`, `doherty-threshold` |
| Parcours | `jakobs-law`, `goal-gradient`, `peak-end-rule` |
| Saisie | `postels-law` |

Chaque loi a un fichier `EVIDENCE.md` avec ses sources et ses limites.

## Crédits

Les cinq skills de la chaîne reprennent des parties de [mattpocock/skills](https://github.com/mattpocock/skills) (MIT). Chaque dossier concerné contient la licence.
