# Mangools API — collections Bruno

Collections [Bruno](https://usebruno.com) au format **OpenCollection YAML** pour les API Mangools.

| Collection            | Endpoints | Source                                        |
| --------------------- | --------- | --------------------------------------------- |
| [`KWfinder/`](KWfinder/) | 23     | <https://apidocs.mangools.com/kwfinder/>      |

## Démarrage

1. Ouvre Bruno → **Open Collection** → sélectionne le dossier `KWfinder/`.
2. Choisis l'environnement **Mangools** dans le sélecteur en haut à droite.
3. Renseigne la variable secrète `apiKey` avec ta clé récupérée sur
   <https://mangools.com/api-token>.

`baseUrl` est déjà positionné sur `https://api.mangools.com/v3`. L'authentification
(`x-access-token`) est déclarée une seule fois au niveau collection et héritée par les
23 requêtes.

## En ligne de commande

```bash
# Depuis le dossier KWfinder/
npx @usebruno/cli@4 run . -r --env Mangools --env-var apiKey=$MANGOOLS_API_KEY

# Une seule requête
npx @usebruno/cli@4 run keywords/get-related-keywords.yml --env Mangools --env-var apiKey=$MANGOOLS_API_KEY

# Uniquement les requêtes portant une assertion, avec arrêt au premier échec
npx @usebruno/cli@4 run . -r --env Mangools --env-var apiKey=$MANGOOLS_API_KEY --tests-only --bail
```

> Chaque requête porte une assertion sur son code HTTP attendu. Un run complet consomme des
> crédits **Keyword lookups** et **SERP lookups** — voir `account/get-limits.yml`, qui
> n'en consomme aucun.

## Organisation

```
KWfinder/
├── opencollection.yml          # métadonnées + auth héritée + doc générale
├── environments/Mangools.yml   # baseUrl, apiKey (secret), listId
├── keywords/                   # 5 — recherche, métriques, SERP, export
├── competitors/                # 5 — mots-clés concurrents, gap analysis
├── keyword-difficulty/         # 2 — autorité d'URL et historique KD
├── lists/                      # 7 — CRUD des listes de mots-clés
├── locations/                  # 2 — résolution des location_id
└── account/                    # 2 — quotas et historique des lookups
```

Conventions appliquées à chaque requête :

- paramètres **obligatoires** actifs et pré-remplis avec un exemple exécutable ;
- paramètres **optionnels** présents mais désactivés, avec leur valeur par défaut documentée ;
- bloc `docs` en Markdown reprenant description, paramètres, limites et pièges ;
- assertion sur le code HTTP attendu (`200`, ou `204` pour les mutations de listes).

## Écarts relevés dans la documentation Mangools

Ces points sont documentés dans les requêtes concernées plutôt que corrigés silencieusement.

| Sujet | Constat |
| ----- | ------- |
| `/kwfinder/serps` | La table d'index le référence sous `/serpchecker/serps`. Le path réel est `/kwfinder/serps`. |
| `/kwfinder/requests` | Idem, référencé sous `/siteprofiler/requests`. Le path réel est `/kwfinder/requests`. |
| `POST /kwfinder/competitor-keywords` | Corps documenté comme `unknown`, exemple cURL vide. Le corps de la collection est déduit par symétrie avec le GET. |
| `DELETE /kwfinder/lists/{id}/keyword` | Corps non spécifié, exemple cURL vide. Déduit par symétrie avec le POST. |
| `GET /kwfinder/lists/{id}` — `fields` | Annoncé obligatoire pour un filtre de colonnes. Pré-rempli avec l'ensemble complet des colonnes. |
| `keyword-imports` / `keywords` | Les exemples cURL montrent des tableaux imbriqués (`[[…]]`), artefact de rendu. La forme plate est utilisée. |
| Localisations `competitor-keywords` | La liste officielle attribue `2710` à la fois à South Africa et à South Korea. |
| Réponses d'erreur | Seuls les codes HTTP sont documentés ; le format JSON du corps d'erreur ne l'est pas. |

## Format

[OpenCollection](https://spec.opencollection.com/) v1.0.0 — format YAML par défaut de Bruno
depuis la v3.1.0. Extension `.yml` (jamais `.yaml`), racine `opencollection.yml`, un fichier
par requête, un `folder.yml` par dossier.
