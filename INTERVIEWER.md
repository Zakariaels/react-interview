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

**Thèmes qu'un senior aborde naturellement :**
- Contraintes mesurables (volume de données, latence, fréquence d'updates, taille du payload)
- Choix de stratégie justifiés (pagination vs infinite scroll, cache, virtualisation, streaming, WebSocket vs polling)
- Trade-offs explicites (DX vs perf, complexité vs maintenabilité, time-to-ship vs robustesse)
- Comment le succès a été mesuré (métriques, monitoring, retours utilisateurs)
- Ce qu'il referait différemment — humilité et recul

**Red flag :** raconte un feat technique sans jamais mentionner d'utilisateur, de métrique, ou de trade-off.

---

## Setup technique (à vérifier avant la session)

- Le candidat lance `yarn dev` et navigue sur `http://localhost:5173/live-coding` —
  son composant se rend là, avec HMR à chaque sauvegarde.
- Les endpoints `/api/users` et `/api/products` sont mockés via **MSW** (latence
  simulée 250-600ms). Toutes les requêtes apparaissent dans **DevTools → Network**.
- Pour démontrer une race condition en live : ouvrir DevTools → Network →
  Throttling « Slow 3G », puis taper rapidement dans le champ search.

---

## Bloc 2 — Live coding : `UserTable` (20 min)

> **Important :** le brief ne liste que les requirements de base (lister, paginer, trier,
> rechercher). Les comportements *non listés* — debounce du search, désactivation des
> boutons aux bornes, loading & error states, race conditions — **ne sont pas mentionnés
> exprès**. Un mid les oublie ; un senior les implémente naturellement parce qu'il sait
> à quoi ressemble du code de prod. C'est le cœur du signal de séniorité sur ce bloc.

**Signaux à observer :**

| Signal                                  | Mid                          | Senior                                                              |
|-----------------------------------------|------------------------------|---------------------------------------------------------------------|
| Data fetching                           | `useEffect` + `useState`     | SWR / React Query, ou un custom hook propre                         |
| Race conditions (search / page change)  | inconscient                  | en parle ou gère (AbortController, clé SWR, flag `ignore`)          |
| Debounce du search *(non demandé)*      | requête à chaque keystroke   | debounce ~300ms, `useEffect` avec cleanup, ou hook `useDebounce`    |
| Tri                                     | mute `users`                 | `useMemo` sur une copie, comparateur stable                         |
| Bornes de pagination *(non demandé)*    | `Next` cliquable sur dernière page → casse | désactive `Prev`/`Next` correctement, gère `total`    |
| Loading & error states *(non demandé)*  | écran blanc / crash sur erreur | skeleton ou spinner pendant le fetch, message d'erreur exploitable |
| TypeScript                              | utilise le type `User`       | type le retour du hook, narrow le search input                      |
| Mémoïsation                             | sur-mémoïse tout             | mémoïse seulement ce qui compte et sait expliquer pourquoi          |
| Instinct testing                        | « je testerais le rendu »    | cite 2-3 tests *comportementaux* avec priorité                      |

**Si à 15min il n'a toujours pas adressé un de ces non-demandés :** OK de glisser une
question neutre (« qu'est-ce qui se passerait si l'API mettait 3 secondes à répondre ? »)
plutôt que de pointer le manque — on évalue ce qu'il *propose*, pas ce qu'il *corrige*.

**Questions à poser pendant qu'il code :**

#### Q1. « Que se passe-t-il si l'utilisateur change la recherche pendant qu'une requête est en cours ? »

**Réponse attendue (senior) :**
> « Race condition : la *dernière réponse à arriver* écrase le state, pas la *dernière requête envoyée*. Si la première requête est plus lente, on affiche les résultats de l'ancienne recherche par-dessus la nouvelle. »

**Solutions qu'il devrait citer (au moins une) :**
- `AbortController` dans le cleanup du `useEffect` → la requête est annulée au prochain run.
- Flag `let cancelled = false` dans la closure, vérifié avant le `setState`.
- Passer à SWR / React Query — la clé de cache gère ça nativement (dédup + invalidation).
- ID de requête monotone : ignorer la réponse si l'ID a changé entre temps.

**Bonus senior :** mentionne que React 18 + `useTransition` ne résout PAS la race condition côté réseau (c'est juste pour le rendu).

#### Q2. « Si cette liste avait 10k lignes sur une page, qu'est-ce que tu changerais ? »

**Réponse attendue (senior) :**
- **Virtualisation** en premier : `react-window`, `react-virtual` / `@tanstack/react-virtual`. Ne render que ce qui est visible.
- Remettre en cause la prémisse : « pourquoi 10k sur une page ? » → pagination ou infinite scroll côté serveur. C'est la vraie réponse.
- Memo des `<Row>` (`React.memo`) avec props stables si la liste est virtualisée.
- Sort / filter en O(n log n) — éviter les `.find()` imbriqués (O(n²)).
- Si le tri/filtre devient CPU-bound : `useDeferredValue` ou Web Worker.
- Selectors pour qu'une mise à jour de ligne ne re-render pas toute la liste.

**Red flag :** propose `useMemo` sur le tableau filtré comme première réponse — ça n'aide pas si on render 10k DOM nodes.

#### Q3. « Pourquoi avoir choisi ça comme state ? Ça ne pourrait pas être dérivé ? »

**Réponse attendue (senior) :**
> « Règle : si une valeur peut être calculée à partir d'autres états ou props, ce n'est pas du state — c'est du dérivé. Mettre du dérivé dans `useState` introduit des bugs de synchronisation (deux sources de vérité). »

**Suit-il avec la nuance ?**
- Calcule pendant le render par défaut.
- `useMemo` seulement si mesuré coûteux (pas par défaut, pas "au cas où").
- Connaît le contre-exemple : un input contrôlé reste du state même s'il "vient de" props (debounce, draft form).

#### Q4 (optionnelle, si le temps) : « Et si on devait persister l'état (page, search, sort) dans l'URL ? »

**Réponse attendue (senior) :**
- `useSearchParams` (React Router) ou équivalent.
- Source of truth = URL → le state local devient dérivé de l'URL.
- Permet le partage de lien, le bouton retour, le refresh-friendly.
- Attention au debounce search : ne pas spammer l'historique (`replace: true`).

---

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

### Architecture attendue (senior)

**1. Séparation des states (le point le plus important) :**
- **Server state** = données des widgets → SWR ou React Query. Cache + dédup + `refetchInterval` pour le polling. Pour le push réel-temps : WebSocket / SSE wrappé dans un hook qui hydrate le cache SWR (mutate).
- **Client state global** = layout (positions des widgets), filtres globaux, préférences utilisateur → Zustand avec **selectors** (pas un gros `useContext` qui re-render tout le monde).
- **Client state local** = état UI d'un widget (collapsed, hover…) → `useState` dans le widget.

**2. Composition :**
- `<Dashboard>` → orchestre layout et filtres globaux.
- `<Widget id={...} />` mémoïsé, props minimales (juste l'ID). Le widget récupère **ses propres** données via un hook → data ownership locale, pas de prop drilling.
- Un `<ErrorBoundary>` **par widget** : un widget cassé ne fait pas tomber le dashboard.
- Un `<Suspense fallback={<Skeleton />}>` **par widget** : loading parallèle, pas en cascade.

**3. Performance :**
- Code-splitting par type de widget (`React.lazy`) — on ne charge pas le code d'un widget qu'on n'affiche pas.
- Selectors Zustand pour que changer un filtre n'invalide que les widgets concernés.
- Virtualisation si le nombre de widgets explose, ou liste virtualisée à l'intérieur des widgets data-heavy.
- Throttle / debounce des handlers de drag-resize.

**4. Export :**
- Worker / endpoint serveur pour générer le CSV/Excel (ne pas bloquer le main thread).
- Stream côté UI (téléchargement progressif si gros).

**5. Tests :**
- Unit : hooks isolés (logique de transformation, sélecteurs).
- Composant : un widget avec MSW pour mocker l'endpoint, `vi.useFakeTimers()` pour le polling.
- E2E (Playwright) : un smoke test du dashboard complet (drag d'un widget, filtre global, export).

**Signal senior :** raisonne en termes de *frontières* (où vit le state, où s'arrêtent
les renders, où sont catchées les erreurs). Parle de *ce qui peut mal tourner à l'échelle*.

**Red flag :** propose Redux + reducers pour tout, ou un seul gros `Context` partagé.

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

---

## Réserve d'exercices courts (bonus)

À utiliser **uniquement si** :
- un bloc se termine en avance,
- le warmup conversationnel tombe à plat et tu veux le voir coder très vite,
- tu veux un signal supplémentaire sur un domaine précis (closures, timers, types).

Les skeletons et tests vivent dans `src/exercises/bonus/utilities/`. Le candidat
ouvre le fichier, implémente, lance :

```bash
yarn test src/exercises/bonus/utilities/<name>
```

### `once(fn)` — 3-5 min — warmup

**Signal :** closure de base, pattern one-shot, generics simples.

**Solution attendue :**
```ts
export function once<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => TResult,
) {
  let called = false;
  let result: TResult;
  return (...args: TArgs) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}
```

**Pièges courants :** rappelle `fn` à vide au lieu de cacher le résultat ;
oublie le type du résultat ; utilise `result !== undefined` au lieu d'un flag
(faux négatif si `fn` retourne `undefined`).

### `memoize(fn)` — 5-8 min

**Signal :** closures, Map vs objet, stratégie de clé de cache, generics variadiques.

**Solution attendue (version simple) :**
```ts
export function memoize<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => TResult,
) {
  const cache = new Map<string, TResult>();
  return (...args: TArgs) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, fn(...args));
    return cache.get(key)!;
  };
}
```

**À creuser après :**
- « Quel est le problème avec `JSON.stringify` comme clé ? » → objets non sérialisables (Date, Map, fonctions, cycles), `undefined` dans un tableau devient `null`, ordre des clés objet non garanti, perf O(n) sur la sérialisation.
- « Et pour un seul argument objet ? » → `WeakMap` (GC-friendly).
- « Comment invalider le cache ? » → la version simple n'invalide jamais (memory leak potentiel). Lodash expose `cache.clear()` / TTL.

### `debounce(fn, ms)` — 8-12 min

**Signal :** closures + timers, cleanup, edge cases (derniers args qui gagnent).

**Solution attendue :**
```ts
export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  ms: number,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: TArgs) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
```

**Bonus senior :**
- Mentionne que les derniers args gagnent (capturés via la closure).
- Propose un `cancel()` / `flush()` exposé (comme lodash).
- Articule la différence avec `throttle` (cf. ci-dessous).
- Connaît `ReturnType<typeof setTimeout>` pour être cross-env (Node retourne un `Timeout`, browser un `number`).

### `throttle(fn, ms)` — 8-12 min

**Signal :** closures + timers, distinction leading edge / trailing edge.

**Solution attendue (leading edge simple) :**
```ts
export function throttle<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  ms: number,
) {
  let lastCall = 0;
  return (...args: TArgs) => {
    const now = Date.now();
    if (now - lastCall >= ms) {
      lastCall = now;
      fn(...args);
    }
  };
}
```

**À creuser :**
- « Et si tu voulais aussi un trailing edge ? » (fire le dernier appel à la fin du window)
- « Quand utiliser `debounce` vs `throttle` ? » → search input = debounce ; scroll/resize/mousemove = throttle.

---

## Probes conceptuels — closures / `this` / hoisting

Snippets courts à lire à voix haute, le candidat répond + **explique pourquoi**.
**Plus le « pourquoi » est précis, plus le signal est fort.** Une bonne réponse
sans explication ne vaut presque rien.

### 1. Closure dans une boucle

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
```

**Réponse :** `3 3 3`.
**Pourquoi :** `var` est function-scoped → une seule binding partagée par les
trois callbacks. Au moment où ils s'exécutent (après la boucle), `i` vaut `3`.
**Follow-up :** « Et avec `let` ? » → `0 1 2` (binding par itération, c'est
une feature explicite de `let` dans les `for`).

### 2. Hoisting / TDZ

```js
console.log(a);  // ?
var a = 1;

console.log(b);  // ?
let b = 2;
```

**Réponse :** `undefined`, puis `ReferenceError`.
**Pourquoi :** `var` est hoisté et initialisé à `undefined`. `let`/`const`
sont hoistés aussi mais pas initialisés → **Temporal Dead Zone** entre le
début du scope et la ligne de déclaration.

### 3. `this` perdu

```js
const obj = {
  x: 1,
  reg() { return this.x; },
  arr: () => this.x,
};
obj.reg();          // ?
obj.arr();          // ?
const f = obj.reg;
f();                // ?
```

**Réponse :** `1`, `undefined`, `undefined` (ou `TypeError` selon le contexte).
**Pourquoi :**
- `reg()` : appel méthode → `this` = `obj`.
- `arr()` : arrow function → `this` lexical (hérité du scope où elle a été
  *définie*, ici le module), pas de `obj`.
- `f()` : la référence est détachée → appel function-style, `this` = `undefined`
  en strict mode.

### 4. Méthode de classe + perte de contexte

```js
class Counter {
  count = 0;
  inc() { this.count++; }
}
const c = new Counter();
const fn = c.inc;
fn();  // ?
```

**Réponse :** `TypeError: Cannot read properties of undefined (reading 'count')`.
**Pourquoi :** réassigner `c.inc` à `fn` casse le binding implicite. Quand
on appelle `fn()`, `this` est `undefined` (strict mode), donc `this.count++`
plante.
**Fix qu'un senior cite :** class field arrow (`inc = () => { this.count++; }`)
ou `bind` dans le constructor. Mentionne le coût mémoire (une fonction par
instance vs une sur le prototype).

### 5. Closure pour state privé

```js
function makeCounter() {
  let n = 0;
  return { inc: () => ++n, get: () => n };
}
```

**Pas une question piège, plutôt un prompt :**
> « Explique-moi ce que fait la closure ici, et compare avec un champ privé
> de classe (`#n`). »

**Signal senior attendu :**
- Encapsulation : `n` n'est pas accessible depuis l'extérieur.
- Chaque appel à `makeCounter()` crée un nouveau scope → vraie instance privée.
- Comparaison avec `class { #n = 0 }` : même résultat, mais ergonomie différente
  (héritage, introspection via `instanceof`, surcoût V8 différent).
- Peut mentionner qu'avant `#`, on simulait ça avec WeakMap dans les classes.

