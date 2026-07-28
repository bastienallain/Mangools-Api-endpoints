# Mangools API — collections Bruno

Les 23 endpoints de l'API **KWFinder** prêts à l'emploi dans [Bruno](https://usebruno.com),
documentés et exécutables.

## Installation

Choisis selon ce que tu veux faire. Les deux contiennent exactement la même chose.

### Je veux juste utiliser l'API

Bruno → **Import Collection** → **File** → choisis :

```
KWfinder.opencollection.yml
```

### Je veux modifier la collection et versionner mes changements

Bruno → **Open Collection** → choisis le dossier :

```
KWfinder/
```

Bruno écrit alors directement dans les fichiers du dépôt, donc tes modifications sont
visibles en diff Git. Avec l'import, Bruno travaille sur une copie interne et rien ne
revient ici.

> Ne pointe pas *Import Collection* sur `KWfinder/opencollection.yml` : ce fichier ne
> décrit que la racine de l'arborescence, l'import répondrait
> « No valid collections found in the selected files ».

## Puis, dans les deux cas

1. Sélectionne l'environnement **Mangools** en haut à droite.
2. Renseigne la variable `apiKey` avec ta clé, récupérable sur
   <https://mangools.com/api-token>.

C'est tout — `baseUrl` est déjà réglé et l'authentification (`x-access-token`) est héritée
par les 23 requêtes.

`apiKey` est une variable secrète : Bruno la stocke chiffrée hors du dépôt, elle n'est
jamais écrite dans un fichier.

## Ce que contient la collection

| Dossier               | Endpoints | Contenu                                          |
| --------------------- | --------- | ------------------------------------------------ |
| `keywords/`           | 5         | recherche, métriques, SERP, tendances, export CSV |
| `competitors/`        | 5         | mots-clés d'un domaine, concurrents, gap analysis |
| `keyword-difficulty/` | 2         | autorité d'URL, historique KD                     |
| `lists/`              | 7         | CRUD des listes de mots-clés                      |
| `locations/`          | 2         | résolution des `location_id`                      |
| `account/`            | 2         | quotas et historique des lookups                  |

Chaque requête est prête à être envoyée : paramètres obligatoires pré-remplis d'un exemple
qui fonctionne, paramètres optionnels présents mais désactivés avec leur valeur par défaut,
documentation en Markdown dans l'onglet **Docs**, et assertion sur le code HTTP attendu.

## En ligne de commande

```bash
cd KWfinder
npx @usebruno/cli@4 run . -r --env Mangools --env-var apiKey=$MANGOOLS_API_KEY
```

> Un run complet consomme de vrais crédits *Keyword lookups* et *SERP lookups*.

## Crédits et quotas

La plupart des lookups sont décomptés du quota **Keyword lookups**, ou **SERP lookups** pour
`/kwfinder/serps`. Une requête strictement identique dans les 24 h n'est pas re-décomptée.

`account/get-limits.yml` renvoie l'état des quotas sans rien consommer — mais attention, il
répond `200` même avec une clé invalide, en mettant tous les quotas à zéro. Il ne peut donc
pas servir à tester la validité d'une clé ; pour ça, utilise n'importe quel endpoint de
lookup, qui répond bien `401`.

## Écarts relevés dans la documentation Mangools

Ces points sont signalés dans l'onglet **Docs** des requêtes concernées plutôt que corrigés
en silence.

| Sujet | Constat |
| ----- | ------- |
| `/kwfinder/serps` | La table d'index de la doc le référence sous `/serpchecker/serps`. Le path réel est `/kwfinder/serps`. |
| `/kwfinder/requests` | Idem, référencé sous `/siteprofiler/requests`. Le path réel est `/kwfinder/requests`. |
| `POST /kwfinder/competitor-keywords` | Corps documenté comme `unknown`, exemple cURL vide. Déduit par symétrie avec le GET. |
| `DELETE /kwfinder/lists/{id}/keyword` | Corps non spécifié, exemple cURL vide. Déduit par symétrie avec le POST. |
| `GET /kwfinder/lists/{id}` — `fields` | Annoncé obligatoire pour un filtre de colonnes. Pré-rempli avec l'ensemble des colonnes. |
| `keyword-imports` / `keywords` | Les exemples cURL montrent des tableaux imbriqués (`[[…]]`), artefact de rendu. Forme plate utilisée. |
| Localisations `competitor-keywords` | La liste officielle attribue `2710` à South Africa **et** à South Korea. |
| Réponses d'erreur | Non documentées. Format constaté : `{"error":{"type":"AuthError","message":"Invalid API Key"}}`. |

## Format

[OpenCollection](https://spec.opencollection.com/) v1.0.0, le format YAML par défaut de
Bruno depuis la v3.1.0. `KWfinder/` est la source de vérité ;
`KWfinder.opencollection.yml` en est la version mono-fichier, générée, destinée à l'import.
