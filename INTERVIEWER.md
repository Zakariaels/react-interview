# Notes pour l'intervieweur — NE PAS PARTAGER AVEC LE CANDIDAT

Garder ce fichier en local, ou le supprimer de la branche partagée avec le candidat.

---

## Déroulé de la session (60 min)

| Temps  | Bloc                              |
|--------|-----------------------------------|
| 0-5    | Échauffement                      |
| 5-25   | Live coding : UserTable           |
| 25-40  | Code review : ProductList         |
| 40-55  | Discussion design / architecture  |
| 55-60  | Questions du candidat             |

---

## Bloc 1 — Échauffement (5 min)

> « Parle-moi d'une feature data-heavy récente que tu as livrée. Qu'est-ce qui a été le plus compliqué ? »

Écouter : la prise d'ownership, la précision du vocabulaire, la façon de formuler les trade-offs.

---

## Bloc 2 — Live coding : `UserTable` (20 min)

**Signaux à observer :**

| Signal                                  | Mid                          | Senior                                                              |
|-----------------------------------------|------------------------------|---------------------------------------------------------------------|
| Data fetching                           | `useEffect` + `useState`     | SWR / React Query, ou un custom hook propre                         |
| Race conditions (search / page change)  | inconscient                  | en parle ou gère (AbortController, clé SWR, flag `ignore`)          |
| Debounce                                | `setTimeout` dans le handler | `useEffect` avec cleanup, ou un hook `useDebounce`                  |
| Tri                                     | mute `users`                 | `useMemo` sur une copie, comparateur stable                         |
| Bornes de pagination                    | casse à la dernière page     | désactive `Next` correctement, gère `total`                         |
| TypeScript                              | utilise le type `User`       | type le retour du hook, narrow le search input                      |
| Mémoïsation                             | sur-mémoïse tout             | mémoïse seulement ce qui compte et sait expliquer pourquoi          |
| Instinct testing                        | « je testerais le rendu »    | cite 2-3 tests *comportementaux* avec priorité                      |

**Questions à poser pendant qu'il code :**

- « Que se passe-t-il si l'utilisateur change la recherche pendant qu'une requête est en cours ? »
- « Si cette liste avait 10k lignes sur une page, qu'est-ce que tu changerais ? »
- « Pourquoi avoir choisi ça comme state ? Ça ne pourrait pas être dérivé ? »

**Red flags :**
- Sort Redux pour un besoin de cette taille.
- Utilise `any` pour faire taire le compilateur.
- Met `useCallback` / `useMemo` partout par réflexe.
- N'arrive pas à expliquer *pourquoi* un render a lieu.

---

## Bloc 3 — Code review : `ProductList` (15 min)

**Problèmes plantés, par ordre de priorité :**

1. **Race condition dans le `useEffect` de fetch** — changer `categoryId` rapidement peut
   faire arriver la mauvaise réponse en dernier. Fix : `AbortController`, flag `ignore`,
   ou passer à SWR.
2. **`matchingCount` est un state dérivé stocké dans `useState`** — devrait juste être
   calculé pendant le render (ou `useMemo` si coûteux). Bonus bug : il manque `filters`
   dans les deps du `useEffect`, donc changer les filtres ne recalcule pas le count.
3. **`sortOptions` recréé à chaque render** — la dep du `useMemo` l'inclut, donc le memo
   se reset à chaque render et ne sert à rien. Le sortir du composant, ou utiliser des
   deps primitives.
4. **`Record<string, any>` et `any[]`** — tue la type safety. Devrait être un type
   `Product` propre et un type `Filters` discriminé / explicite.
5. **`key={i}`** — les index keys cassent quand la liste se réordonne (et cette liste
   *se trie*). Utiliser `p.id`.
6. **`onClick` sur `<li>`** — pas accessible au clavier. Devrait être un `<button>` ou
   avoir un `role` + handler clavier.
7. **Handlers arrow inline** — mineur ; ne compte vraiment que si les enfants sont mémoïsés.
8. **Pas de skeleton de loading / retry sur erreur** — point de discussion, pas un bug.

**Ce qu'un profil senior fait :**
- Commence par la race condition, pas par le `key={i}`.
- Distingue les bugs de correctness des préférences de style.
- Sait articuler le *coût* de chaque fix (pourquoi ça compte en prod).
- Repère la dep `filters` manquante sans qu'on lui pointe.

---

## Bloc 4 — Design de composant (15 min)

> « Conçois un dashboard temps réel avec ~20 widgets, chacun pollant ou s'abonnant à des
> données différentes. Les utilisateurs peuvent les réarranger, filtrer globalement, et
> exporter. Décris-moi ton architecture de composants et ta stratégie de state. »

**Creuser :**
- Séparation server state / client state (SWR/React Query vs Zustand / Context)
- Éviter les tempêtes de re-renders (selectors, splitting de context, frontières `memo`)
- Stratégie Suspense + ErrorBoundary (par widget vs page entière)
- Comment il testerait : unit (logique), composant (interaction), e2e (smoke)
- Bundle / perf : code-splitting des widgets, virtualisation pour les listes longues

**Signal senior :** raisonne en termes de *frontières* (où vit le state, où s'arrêtent
les renders, où sont catchées les erreurs). Parle de *ce qui peut mal tourner à l'échelle*.

---

## Bloc 5 — Questions du candidat (5 min)

Ce qu'il demande en dit long. Bons signaux : culture de code review, on-call, comment
les décisions sont prises, à quoi ressemble la dette technique.

---

## Grille de notation (à remplir après la session)

| Domaine                  | 1 (no hire) | 2 | 3 (hire) | 4 | 5 (strong hire) |
|--------------------------|-------------|---|----------|---|-----------------|
| Expertise React          |             |   |          |   |                 |
| TypeScript               |             |   |          |   |                 |
| Architecture             |             |   |          |   |                 |
| Instinct testing         |             |   |          |   |                 |
| Communication            |             |   |          |   |                 |
| Signaux de séniorité     |             |   |          |   |                 |

**Verdict global :** Strong hire / Hire / No hire / Plutôt ___

**Notes :**
