# Mémo JS/TS — Fondamentaux pour l'interview

> **Personnel.** Ce fichier n'est pas destiné au candidat — au même titre que
> `INTERVIEWER.md`, supprime-le ou garde-le sur une branche privée avant de
> partager le repo.

Tout ce dont tu as besoin pour être à l'aise pendant l'interview senior sur :
closures, `this`, scope, structures de données pour le caching, et async patterns.

---

## Sommaire

1. [Le modèle mental central](#1-le-modèle-mental-central)
2. [Closures — le scope lexical](#2-closures--le-scope-lexical)
3. [Lexical Environment vs Execution Context](#3-lexical-environment-vs-execution-context)
4. [`this` — les 4 règles + arrows](#4-this--les-4-règles--arrows)
5. [Closures vs `this` — orthogonaux](#5-closures-vs-this--orthogonaux)
6. [`var` / `let` / `const`](#6-var--let--const)
7. [Function vs arrow](#7-function-vs-arrow)
8. [`Object` / `Map` / `WeakMap`](#8-object--map--weakmap)
9. [Cache keys et `JSON.stringify`](#9-cache-keys-et-jsonstringify)
10. [Invalidation de cache](#10-invalidation-de-cache)
11. [Debounce vs throttle](#11-debounce-vs-throttle)
12. [Comment probe un candidat](#12-comment-probe-un-candidat)
13. [Cheatsheet finale](#cheatsheet-finale)

---

## 1. Le modèle mental central

Une fonction JS a **deux contextes complètement distincts** :

| Contexte | Décidé par | Quand |
|---|---|---|
| **Scope lexical** (closures) | **Où le code est écrit** | À la définition. Figé. |
| **`this`** | **Comment la fonction est appelée** (sauf arrows) | À chaque appel. Peut changer. |

> Les deux ne se mélangent jamais. Tu peux avoir deux fonctions avec la
> *même closure* mais des `this` différents, et l'inverse.
> **99% des bugs JS "de contexte" viennent de confondre ces deux choses.**

---

## 2. Closures — le scope lexical

### La règle absolue

> Une fonction se souvient des variables du scope dans lequel **elle a été
> définie**, pas du scope dans lequel elle est appelée.

C'est tout. Le reste découle.

### Exemple minimal

```js
function outer() {
  const secret = 42;
  return function inner() {
    return secret;
  };
}

const fn = outer();  // outer() return, son scope "devrait" disparaître
fn();                // 42 — mais non, inner garde secret en vie
```

**Ce qui se passe :**
1. `outer()` s'exécute, crée un scope `{ secret: 42 }`.
2. `outer` retourne `inner`. Normalement le scope serait détruit.
3. Mais `inner` a une référence vers ce scope (elle l'utilise).
4. Tant que `fn` existe, le scope `{ secret: 42 }` ne peut pas être GC.

### Capture par référence, pas par valeur

```js
let count = 0;
const get = () => count;
count = 100;
get();  // 100, pas 0
```

La closure capture **la binding**, pas la valeur. C'est ça, le bug `var`-in-loop :

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// 3 3 3 — les 3 callbacks ferment sur LA MÊME binding `i`
```

Avec `let`, le `for` crée une **nouvelle binding par itération** :

```js
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// 0 1 2
```

### Piège React — stale closure

```jsx
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      console.log(count);  // ⚠️ toujours 0
    }, 1000);
    return () => clearInterval(id);
  }, []);  // [] = un seul setup, ferme sur count=0 du premier render

  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

**Pourquoi ?** Chaque render crée une nouvelle instance de la fonction `Counter`
avec un nouveau `count`. L'effet, créé une seule fois (deps `[]`), ferme sur
le `count` du **premier render** uniquement.

**Fix :** `setCount(c => c + 1)` (forme fonctionnelle), ou ajouter `count` aux deps
de l'effet (mais ça recrée l'intervalle à chaque tick).

---

## 3. Lexical Environment vs Execution Context

C'est *le* niveau au-dessus. Comprendre ça = pouvoir résoudre n'importe quel
puzzle de scope mécaniquement.

### La hiérarchie réelle (modèle ECMAScript)

```
ExecutionContext            ← créé à CHAQUE appel de fonction
├── LexicalEnvironment      ← les variables locales (let, const, function decls)
│   ├── EnvironmentRecord   ← { x: 5, y: 10 }
│   └── outer               ← ref vers le LE englobant
├── VariableEnvironment     ← legacy : où vivent les `var`
├── ThisBinding             ← la valeur de `this` pour cet appel
└── (état d'exécution)
```

- **ExecutionContext (EC)** = la **stack frame** que JS pousse à chaque appel.
- **LexicalEnvironment (LE)** = le **tiroir à variables** à l'intérieur.
- **ThisBinding** = un autre tiroir, **à côté** du LE.

C'est pour ça que **closures et `this` sont orthogonaux** : ils vivent dans
**deux tiroirs différents** du même EC.

### Cycle de vie — la différence clé

| | ExecutionContext | LexicalEnvironment |
|---|---|---|
| Créé quand ? | À chaque **appel** | À chaque **entrée dans un scope** |
| Détruit quand ? | Quand la fonction **return** (pop stack) | Quand **plus aucune ref** ne pointe dessus (GC) |
| Combien à la fois ? | **Un seul actif** (top stack) | Plusieurs peuvent survivre simultanément |
| Stocke `this` ? | **Oui** | Non |
| Stocke les variables ? | Non (délègue au LE) | **Oui** |

**C'est l'asymétrie de cycle de vie qui crée les closures :**

```js
function outer() {        // EC1 push, LE1 = { secret: 42 }
  const secret = 42;
  return () => secret;    // arrow capture [[Environment]] = LE1
}                         // EC1 pop — mais LE1 SURVIT (référencée par l'arrow)

const fn = outer();
fn();                     // EC2 push avec LE2 vide, LE2.outer = LE1
                          //   → lookup "secret" : LE2 → LE1 → 42
                          // EC2 pop, mais LE1 toujours en vie
```

L'EC est éphémère. Le LE peut être éternel si quelqu'un le retient.

### Schéma mental

```
              STACK des Execution Contexts
              ┌───────────────────────────┐
top → EC3     │  [LE3] [thisBinding3]     │  ← actif
      EC2     │  [LE2] [thisBinding2]     │
      EC1     │  [LE1] [thisBinding1]     │
      global  │  [LE0] [thisBinding=glo]  │
              └───────────────────────────┘
                     ↑
                     │ pop quand la fonction return
                     │
              LE2, LE3 disparaissent SAUF si une fonction
              ailleurs garde [[Environment]] = LE2/LE3
              → c'est ça une closure survivante
```

### Le malentendu fréquent

> "Une closure capture l'execution context."

**Faux.** Une closure capture le **LexicalEnvironment**, pas l'EC. Si elle capturait
l'EC, elle capturerait aussi `this` et `arguments` — or non, c'est justement
pour ça que les regular functions perdent `this` quand on les passe en callback.

---

## 4. `this` — les 4 règles + arrows

`this` n'a **rien à voir** avec où la fonction est écrite. Il est décidé
**à chaque appel**, selon **comment** la fonction est appelée.

### Les 4 règles (par priorité décroissante)

#### 1. `new` binding

```js
function Person(name) { this.name = name; }
const p = new Person('Ada');  // this = nouvel objet vide
```

`new fn()` :
1. crée un objet vide,
2. attache à `this`,
3. exécute `fn`,
4. retourne `this` (sauf si `fn` retourne explicitement un objet).

#### 2. Explicit binding (`call` / `apply` / `bind`)

```js
function greet() { return `Hi, ${this.name}`; }
greet.call({ name: 'Ada' });   // "Hi, Ada"
greet.apply({ name: 'Ada' });  // pareil, args en tableau
const bound = greet.bind({ name: 'Ada' });
bound();                       // "Hi, Ada"
```

`bind` retourne **une nouvelle fonction** avec `this` figé. Impossible à
dé-binder ensuite.

#### 3. Implicit binding (appel méthode)

```js
const obj = {
  name: 'Ada',
  greet() { return `Hi, ${this.name}`; },
};
obj.greet();  // "Hi, Ada" — this = ce qui est à gauche du dot
```

**`this` = l'objet à gauche du `.`** au moment de l'appel. Rien d'autre.

#### 4. Default binding

```js
function show() { return this; }
show();  // undefined en strict mode, window/globalThis sinon
```

Appel "nu", sans contexte. En strict mode (`'use strict'` ou modules ES),
`this = undefined`. Sinon, `this = globalThis` (legacy).

### Piège n°1 — perdre `this` en détachant la référence

```js
const obj = {
  name: 'Ada',
  greet() { return this.name; },
};

obj.greet();          // "Ada"   (règle 3)
const fn = obj.greet;
fn();                 // undefined (règle 4 — référence détachée)
```

Même fonction, même closure, **deux appels différents → deux `this` différents.**

C'est pour ça que les callbacks cassent tout le temps :

```js
setTimeout(obj.greet, 1000);  // ⚠️ this perdu
// Fix :
setTimeout(() => obj.greet(), 1000);
setTimeout(obj.greet.bind(obj), 1000);
```

### Piège n°2 — méthodes de classe en callback

```js
class Counter {
  count = 0;
  inc() { this.count++; }
}
const c = new Counter();
const fn = c.inc;
fn();  // 💥 TypeError: cannot read 'count' of undefined
```

**Fix idiomatique** : class field arrow.

```js
class Counter {
  count = 0;
  inc = () => { this.count++; };  // arrow → this lexical
}
```

⚠️ Coût : une fonction par instance (vs une sur le prototype).
OK pour quelques instances, problématique pour des milliers.

### Arrow functions — l'exception

> Une arrow function n'a **pas son propre `this`**. Elle hérite du `this`
> du scope où elle est **définie**.

Donc pour les arrows, **`this` se comporte comme une closure**. Aucune des
4 règles ne s'applique. `call`/`apply`/`bind` n'ont **aucun effet** sur `this`
d'une arrow.

```js
const obj = {
  name: 'Ada',
  reg: function () { return this.name; },
  arr: () => this.name,
};

obj.reg();                       // "Ada"
obj.arr();                       // undefined (this = module scope)

obj.reg.call({ name: 'Bob' });   // "Bob"
obj.arr.call({ name: 'Bob' });   // undefined — call ignoré
```

**Implémentation interne :** une arrow n'a pas de **ThisBinding** dans son EC.
Au lookup de `this`, elle remonte l'EC parent. Lexical → comme les variables.

---

## 5. Closures vs `this` — orthogonaux

Le tableau qui clarifie tout :

| Question | Closure | `this` |
|---|---|---|
| Décidé quand ? | À la **définition** | À l'**appel** (sauf arrows) |
| Lié à quoi ? | Le scope englobant | L'objet "receveur" de l'appel |
| Changeable après coup ? | Non | Oui (`call`/`apply`/`bind`) |
| Arrow vs regular ? | **Identique** | **Différent** (arrow = lexical) |
| Où ça vit ? | Dans le **LexicalEnvironment** | Dans le **ThisBinding** de l'EC |
| Sert à quoi ? | Mémoriser des variables | Savoir "sur quoi" on opère |

### Exemple mixé : même fonction, deux `this`

```js
function makeGreeter(prefix) {        // prefix capturé par closure
  return function () {
    return `${prefix}, ${this.name}`; // this décidé à l'appel
  };
}

const hi = makeGreeter('Hi');
const ada = { name: 'Ada' };
const bob = { name: 'Bob' };

hi.call(ada);  // "Hi, Ada"
hi.call(bob);  // "Hi, Bob"
```

Une seule fonction, **une seule closure** (`prefix = 'Hi'`), **deux `this`**
différents.

### Exemple inverse : même `this`, closures différentes

```js
function makeCounter(start) {
  return {
    value: start,
    inc() { this.value++; },
    snapshot() { return this.value; },
  };
}

const a = makeCounter(10);
const b = makeCounter(100);
a.inc(); a.snapshot();  // 11
b.inc(); b.snapshot();  // 101
```

`inc`/`snapshot` ne ferment sur rien (pas besoin de closure). Mais `this`
change selon `a.inc()` vs `b.inc()`.

---

## 6. `var` / `let` / `const`

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | function | block `{}` | block `{}` |
| Hoisting | initialisé à `undefined` | TDZ | TDZ |
| Redéclaration même scope | autorisée | interdite | interdite |
| Réassignation | oui | oui | non |
| Loop binding | une seule binding partagée | **nouvelle binding par itération** | idem |

### Hoisting / TDZ

```js
console.log(a);  // undefined  (var est hoisté + initialisé à undefined)
var a = 1;

console.log(b);  // ReferenceError  (let hoisté mais TDZ)
let b = 2;
```

### Loop binding — la feature qui change tout

```js
for (var i = 0; i < 3; i++) setTimeout(() => log(i));  // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => log(i));  // 0 1 2
```

Avec `let`, le `for` crée **un nouveau LE par itération** — donc 3 closures
indépendantes. C'est explicitement spécifié dans ES2015.

### Règle pratique

`const` par défaut. `let` si tu réassigne. `var` jamais (sauf legacy).

---

## 7. Function vs arrow

### Les 4 vraies différences

| | `function` | arrow |
|---|---|---|
| `this` | dynamique (call-site) | lexical (defining scope) |
| `arguments` | oui | non |
| Constructible (`new`) | oui | non |
| Hoisting | declaration hoistée | expression, pas hoistée |

```js
console.log(reg());          // ok — declaration hoistée
console.log(arr());          // ReferenceError — TDZ sur const arr

function reg() { return 1; }
const arr = () => 2;
```

### Quand utiliser quoi

**Arrow :**
- Callbacks (`map`, `setTimeout`, event handlers)
- Méthodes de classe qu'on veut bind sans réfléchir
- Fonctions utilitaires courtes
- Quand tu veux justement *éviter* `this`

**Function :**
- Méthodes d'objet (besoin du `this` dynamique)
- Constructeurs (arrows pas constructibles)
- Génératrices (arrows pas autorisées)
- Quand tu veux profiter du hoisting (rare)

**Côté closure : pas de différence.** Les deux capturent leur LE englobant pareil.

---

## 8. `Object` / `Map` / `WeakMap`

| | clés | itérable | `.size` | GC des clés |
|---|---|---|---|---|
| `Object` | string / Symbol | non (direct) | non | retenues |
| `Map` | n'importe quel type | oui (`for..of`) | oui | retenues (référence forte) |
| `WeakMap` | **objet uniquement** | **non** | **non** | **références faibles** |

### Pourquoi `Object` est pénible pour un cache

- Pollution de prototype (`__proto__`, `toString`, `hasOwnProperty`).
- `for..in` itère aussi sur le prototype.
- Clés stringifiées automatiquement (`obj[1]` === `obj['1']`).
- Pas de `.size` natif.

**`Map` est le bon défaut pour un cache.**

### Pourquoi `WeakMap` est "GC-friendly"

Une `Map` retient ses clés **fort** → un objet placé en clé ne sera **jamais**
collecté tant que la `Map` vit, même si plus rien d'autre ne pointe dessus
→ memory leak.

Une `WeakMap` retient ses clés **faiblement** → quand plus aucune autre
référence n'existe sur la clé, le couple `(clé, valeur)` devient éligible
au GC automatiquement.

```js
let user = { id: 1 };
const cache = new WeakMap();
cache.set(user, 'expensive computation');
user = null;  // le couple devient GC-able
```

**Trade-off :** clés objet uniquement, pas itérable, pas de `.size`. C'est
pile fait pour "cache attaché à la durée de vie d'un objet".

---

## 9. Cache keys et `JSON.stringify`

### Pourquoi `JSON.stringify` est une mauvaise clé de cache

- `Date` → string ISO (perte de type).
- `Map` / `Set` → `"{}"` (`toJSON` ne sérialise rien).
- Fonctions / `undefined` dans un tableau → `null` ou ignorées.
- Cycles → exception.
- `BigInt` → exception.
- Ordre des clés objet pas garanti par la spec (en pratique insertion order
  chez V8/JSC, mais ne pas s'y fier).
- Coût O(n) sur la taille des args, **à chaque lookup**.

### Stratégies de keyFn

```ts
// Lodash-style : keyFn paramétrable
function memoize<A extends unknown[], R>(
  fn: (...args: A) => R,
  keyFn: (...args: A) => string = (...args) => JSON.stringify(args),
) {
  const cache = new Map<string, R>();
  return (...args: A) => {
    const k = keyFn(...args);
    if (!cache.has(k)) cache.set(k, fn(...args));
    return cache.get(k)!;
  };
}

// 1 seul argument objet : WeakMap (pas besoin de clé string)
function memoizeByRef<A extends object, R>(fn: (a: A) => R) {
  const cache = new WeakMap<A, R>();
  return (a: A) => {
    if (!cache.has(a)) cache.set(a, fn(a));
    return cache.get(a)!;
  };
}
```

---

## 10. Invalidation de cache

Une `Map` monotone grossit indéfiniment → OOM en prod.

### Stratégies

| Stratégie | Idée | Quand utiliser |
|---|---|---|
| **TTL** | `{ value, expiresAt }`, vérifier à la lecture | data "fraîche pendant N sec" |
| **LRU** | taille max + évincer le moins récemment utilisé | cache borné, pas critique |
| **Manuel** | exposer `.clear()` / `.delete(key)` | invalidation event-driven |
| **WeakMap** | GC fait le ménage | clé = objet à durée de vie connue |

### Implémentation LRU minimale

```ts
class LRU<K, V> {
  private cache = new Map<K, V>();
  constructor(private max: number) {}

  get(key: K): V | undefined {
    const value = this.cache.get(key);
    if (value !== undefined) {
      // Move to end (most recent)
      this.cache.delete(key);
      this.cache.set(key, value);
    }
    return value;
  }

  set(key: K, value: V): void {
    if (this.cache.has(key)) this.cache.delete(key);
    else if (this.cache.size >= this.max) {
      // Evict oldest (first key in insertion order)
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}
```

**Astuce :** `Map` JS garde l'ordre d'insertion → premier `.keys().next().value`
= entrée la plus ancienne.

React Query / SWR font exactement ça : `staleTime` + `gcTime`.

---

## 11. Debounce vs throttle

### Timeline visuelle

```
Calls:    x x x   x   x        x x
                              
Debounce  ──────────────fire    ────fire
          (fire ms après le DERNIER call de la rafale)

Throttle  x────fire x────fire   x────fire
          (au plus 1 fire par fenêtre de ms)
```

| | quand ça fire | use case |
|---|---|---|
| **debounce** | une fois, `ms` après le **dernier** appel | search input, autosave, resize → recompute |
| **throttle** | au plus une fois par **window** | scroll, mousemove, drag, anti-spam bouton |

**Mnémo :**
- Tu veux **le résultat final** une fois la rafale finie → **debounce**.
- Tu veux **suivre en continu** sans surcharger → **throttle**.

### Implémentations de référence

```ts
// Debounce
export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: A) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// Throttle (leading edge)
export function throttle<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
) {
  let lastCall = 0;
  return (...args: A) => {
    const now = Date.now();
    if (now - lastCall >= ms) {
      lastCall = now;
      fn(...args);
    }
  };
}
```

### Variantes senior (Lodash-style)

**Debounce avec `cancel` + `flush` :**

```ts
type Debounced<A extends unknown[]> = ((...args: A) => void) & {
  cancel: () => void;
  flush: () => void;
};

export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
): Debounced<A> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: A | undefined;

  const debounced = ((...args: A) => {
    lastArgs = args;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      if (lastArgs) fn(...lastArgs);
      timer = undefined;
      lastArgs = undefined;
    }, ms);
  }) as Debounced<A>;

  debounced.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = undefined;
    lastArgs = undefined;
  };

  debounced.flush = () => {
    if (timer && lastArgs) {
      clearTimeout(timer);
      fn(...lastArgs);
      timer = undefined;
      lastArgs = undefined;
    }
  };

  return debounced;
}
```

**Throttle avec trailing edge :**

```ts
export function throttle<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
) {
  let lastCall = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: A | undefined;

  return (...args: A) => {
    const now = Date.now();
    const remaining = ms - (now - lastCall);

    if (remaining <= 0) {
      lastCall = now;
      fn(...args);
    } else {
      // Trailing edge : schedule le dernier appel
      lastArgs = args;
      if (!timer) {
        timer = setTimeout(() => {
          lastCall = Date.now();
          if (lastArgs) fn(...lastArgs);
          timer = undefined;
          lastArgs = undefined;
        }, remaining);
      }
    }
  };
}
```

---

## 12. Comment probe un candidat

### Sur les closures

| Niveau | Ce qu'il dit |
|---|---|
| Junior | "Une fonction qui utilise des variables externes." |
| Mid | "Une fonction qui se souvient de son scope de création." |
| Senior | Mentionne LexicalEnvironment, `[[Environment]]`, capture par référence, chaîne de scopes. |
| Très senior | Explique la différence LE / EC, pourquoi `let`-in-for marche, peut résoudre le var-loop puzzle en expliquant le pourquoi. |

**Question piège :** « Pourquoi `let` dans un `for` se comporte différemment de `var` ? »
- Bonne réponse : `for` crée un nouveau Lexical Environment par itération avec `let`.

### Sur `this`

| Niveau | Ce qu'il dit |
|---|---|
| Junior | Confus avec les arrows. |
| Mid | Cite "le call-site", connaît `bind`. |
| Senior | Cite les 4 règles dans l'ordre, explique pourquoi arrow = lexical, sait que `bind` est irréversible. |
| Très senior | Mentionne que arrow n'a pas son propre ThisBinding (pas juste "héritage"), peut expliquer le coût mémoire des class field arrows. |

**Question piège :** snippet 4 des concept probes (méthode de classe détachée).

### Sur Map/WeakMap

| Niveau | Ce qu'il dit |
|---|---|
| Mid | "Map peut avoir n'importe quelle clé, WeakMap c'est pour des objets." |
| Senior | Sait pourquoi `Object` est mauvais pour un cache. Explique le mécanisme de référence faible. Cite WeakMap pour éviter les memory leaks. |

**Question piège :** « Pourquoi je ne peux pas itérer sur une WeakMap ? »
- Bonne réponse : parce que la liste des clés pourrait changer entre deux étapes d'itération (GC), donc non-déterministe → la spec interdit.

### Sur debounce/throttle

| Niveau | Ce qu'il dit |
|---|---|
| Mid | Sait écrire un debounce simple, connaît l'idée du throttle. |
| Senior | Distingue les deux, donne des use cases concrets, sait expliquer leading vs trailing edge, mentionne `cancel`/`flush` à exposer. |

**Question piège :** « Et si tu fais `useCallback(debounce(...))` dans React, ça marche ? »
- Bonne réponse : non, car `debounce(...)` crée une nouvelle fonction à chaque
  render, qui a son propre timer. Il faut `useMemo`/`useRef` pour garder
  l'instance stable.

---

## Cheatsheet finale

### Closures
- "Je me souviens d'où je suis né."
- Décidé à la définition. Immuable.
- Vit dans le **LexicalEnvironment**.
- Arrow et `function` : identiques.

### `this` (function classique)
1. `new fn()` → nouvel objet
2. `fn.call(x)` / `fn.bind(x)()` → `x`
3. `obj.fn()` → `obj`
4. `fn()` tout seul → `undefined` (strict) ou global

### `this` (arrow)
- Hérité du scope englobant. Point. Aucune des 4 règles.
- Pas de ThisBinding dans son EC.

### Survie de `this`
- Passer une méthode en callback (`setTimeout`, event handler, `.then`...)
  → tu perds `this`. Bind, wrap dans une arrow, ou utilise une class field arrow.

### Variables
- `const` par défaut, `let` si réassigne, `var` jamais.
- `for..let` → nouvelle binding par itération.

### Cache
- `Map` pour le défaut.
- `WeakMap` pour éviter le memory leak quand la clé est un objet.
- `JSON.stringify` comme clé : OK pour args simples, casse pour Date/Map/cycles/BigInt.

### Async
- **Debounce** : 1 appel ms après la rafale → search, autosave.
- **Throttle** : 1 appel max par window → scroll, drag.

---

**Si tu peux expliquer chacune de ces sections à voix haute à quelqu'un d'autre
sans regarder le doc, tu es au niveau senior solide sur les fondamentaux JS.**
