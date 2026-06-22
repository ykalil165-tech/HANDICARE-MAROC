# Handicare – API utilisée : Web Speech API (HoverSpeak)

Le composant **HoverSpeak** (`frontend/src/HoverSpeak.jsx`) fournit une fonctionnalité de synthèse vocale intégrée à l'application. Il utilise la **Web Speech API**, une API native du navigateur — aucun service externe n'est requis.

---

## Table des matières

1. [Présentation](#1-présentation)
2. [API du navigateur utilisées](#2-api-du-navigateur-utilisées)
3. [Méthodes principales](#3-méthodes-principales)
4. [Raccourcis clavier](#4-raccourcis-clavier)
5. [Détection automatique de la langue](#5-détection-automatique-de-la-langue)
6. [Stockage local](#6-stockage-local)
7. [Props du composant](#7-props-du-composant)

---

## 1. Présentation

HoverSpeak est un widget React d'accessibilité qui reproduit le comportement de l'extension Chrome HoverSpeak. Il permet de :

- Survoler un élément texte pour le mettre en surbrillance
- Lire le texte à voix haute via la synthèse vocale du navigateur
- Détecter automatiquement la langue (français, anglais, arabe)
- Régler la vitesse de lecture (0.5x à 2.0x)

---

## 2. API du navigateur utilisées

| API | Objet / Méthode | Description |
|-----|-----------------|-------------|
| **Web Speech API** | `window.speechSynthesis` | Interface principale de synthèse vocale |
| **Web Speech API** | `SpeechSynthesisUtterance` | Objet représentant un texte à lire avec sa configuration |
| **DOM API** | `document.elementFromPoint(x, y)` | Détecte l'élément HTML situé sous le curseur de la souris |
| **Web Storage API** | `localStorage` | Sauvegarde persistante de la préférence de vitesse |

---

## 3. Méthodes principales

### `speechSynthesis.speak(utterance)`

Lance la lecture vocale d'un texte.

```js
const utterance = new SpeechSynthesisUtterance(text);
utterance.lang = 'fr-FR';  // Langue de synthèse
utterance.rate = 1.0;       // Vitesse (0.5 à 2.0)
speechSynthesis.speak(utterance);
```

### `speechSynthesis.cancel()`

Arrête immédiatement toute lecture vocale en cours.

```js
speechSynthesis.cancel();
```

### `SpeechSynthesisUtterance` — Propriétés utilisées

| Propriété | Type | Description |
|-----------|------|-------------|
| `text` | string | Le texte à lire (passé au constructeur) |
| `lang` | string | Code langue BCP 47 (`fr-FR`, `en-US`, `ar-SA`) |
| `rate` | number | Vitesse de lecture (0.5 – 2.0) |
| `onend` | callback | Appelé quand la lecture est terminée |
| `onerror` | callback | Appelé en cas d'erreur |

---

## 4. Raccourcis clavier

| Raccourci | Action |
|-----------|--------|
| `Alt + Z` | Lire le texte de l'élément survolé |
| `Alt + X` | Arrêter la lecture en cours |

---

## 5. Détection automatique de la langue

HoverSpeak détecte la langue du texte survolé grâce à une heuristique :

| Condition | Langue détectée | Code `lang` |
|-----------|----------------|-------------|
| Caractères arabes (`\u0600-\u06FF`) | Arabe | `ar-SA` |
| Caractères latins + mots français courants | Français | `fr-FR` |
| Caractères latins sans mots français | Anglais | `en-US` |
| Aucune correspondance | Langue de la page (défaut : `fr`) | `fr-FR` |

**Mots français utilisés pour la détection :** `le`, `la`, `les`, `un`, `une`, `des`, `de`, `du`, `et`, `est`, `en`, `pour`, `avec`, `sur`, `dans`, `qui`, `que`, `ce`, `cette`, `pas`, `sont`, `aux`

---

## 6. Stockage local

| Clé `localStorage` | Type | Valeur par défaut | Description |
|---------------------|------|-------------------|-------------|
| `hoverspeak_speed` | string (float) | `"1.0"` | Vitesse de lecture préférée de l'utilisateur |

---

## 7. Props du composant

```jsx
<HoverSpeak language="fr" />
```

| Prop | Type | Description |
|------|------|-------------|
| `language` | string | Langue par défaut de la page (`fr`, `en`, `ar`). Utilisée comme fallback si la détection automatique échoue. |

---

## Compatibilité navigateur

La Web Speech API est supportée par les navigateurs modernes :

| Navigateur | Support |
|------------|---------|
| Chrome / Edge | ✅ Complet |
| Firefox | ✅ Complet |
| Safari | ✅ Complet |
| Opera | ✅ Complet |

> **Note :** Les voix disponibles dépendent du système d'exploitation et du navigateur de l'utilisateur.
