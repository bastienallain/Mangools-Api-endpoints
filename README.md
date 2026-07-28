# Mangools API — collections Bruno

Les **88 endpoints** de l'API Mangools prêts à l'emploi dans [Bruno](https://usebruno.com),
documentés et exécutables.

| Collection | Endpoints | Contenu |
| ---------- | --------- | ------- |
| **KWfinder** | 23 | Recherche de mots-clés : volumes, difficulté, SERP, concurrents, listes |
| **SERPWatcher** | 28 | Suivi de positions : trackings, mots-clés suivis, rapports, annotations, tags |
| **AISearchWatcher** | 14 | Visibilité de marque dans les moteurs de réponse IA |
| **LinkMiner** | 10 | Backlinks, favoris, exports |
| **SERPChecker** | 7 | Analyse de SERP, métriques d'URL, snapshots |
| **SiteProfiler** | 6 | Intelligence SEO au niveau domaine |

## Installation

Choisis selon ce que tu veux faire. Les deux voies contiennent exactement la même chose.

### Je veux juste utiliser l'API

Bruno → **Import Collection** → **File** → choisis le fichier correspondant à la racine :

```
KWfinder.opencollection.yml
SERPWatcher.opencollection.yml
AISearchWatcher.opencollection.yml
LinkMiner.opencollection.yml
SERPChecker.opencollection.yml
SiteProfiler.opencollection.yml
```

### Je veux modifier une collection et versionner mes changements

Bruno → **Open Collection** → choisis le **dossier** du même nom (`KWfinder/`,
`SERPWatcher/`, …).

Bruno écrit alors directement dans les fichiers du dépôt, donc tes modifications sont
visibles en diff Git. Avec l'import, Bruno travaille sur une copie interne et rien ne
revient ici.

> Ne pointe pas *Import Collection* sur `<Collection>/opencollection.yml` : ce fichier ne
> décrit que la racine de l'arborescence, l'import répondrait
> « No valid collections found in the selected files ».

## Puis, dans les deux cas

1. Sélectionne l'environnement **Mangools** en haut à droite.
2. Renseigne la variable `apiKey` avec ta clé, récupérable sur
   <https://mangools.com/api-token>.

C'est tout — `baseUrl` est déjà réglé et l'authentification (`x-access-token`) est héritée
par toutes les requêtes de la collection.

`apiKey` est une variable secrète : Bruno la stocke chiffrée hors du dépôt, elle n'est
jamais écrite dans un fichier. La même clé fonctionne pour les six collections.

Certaines collections ajoutent des variables d'ID à renseigner au fil de l'eau
(`{{trackingId}}`, `{{monitorId}}`, `{{listId}}`…) — chaque requête concernée indique dans
son onglet **Docs** d'où provient la valeur.

## Conventions communes

Chaque requête est prête à être envoyée : paramètres obligatoires pré-remplis d'un exemple
qui fonctionne, paramètres optionnels présents mais désactivés avec leur valeur par défaut,
documentation en Markdown dans l'onglet **Docs**, et assertion sur le code HTTP réellement
attendu — `200`, `201` ou `204` selon l'endpoint.

Les requêtes destructrices sont marquées d'un ⚠️ dans leur nom et leur documentation.

## En ligne de commande

```bash
cd KWfinder
npx @usebruno/cli@4 run . -r --env Mangools --env-var apiKey=$MANGOOLS_API_KEY
```

> Un run complet consomme de vrais crédits, et exécute les requêtes destructrices de la
> collection. Sur SERPWatcher et AISearchWatcher notamment, préfère lancer les requêtes une
> par une.

## Crédits et quotas

La plupart des lookups sont décomptés du quota **Keyword lookups**, ou **SERP lookups** pour
`/kwfinder/serps`. Une requête strictement identique dans les 24 h n'est pas re-décomptée.

`KWfinder/account/get-limits.yml` renvoie l'état de **tous** les quotas du compte sans rien
consommer — mais attention, il répond `200` même avec une clé invalide, en mettant tous les
quotas à zéro. Il ne peut donc pas servir à tester la validité d'une clé ; pour ça, utilise
n'importe quel endpoint de lookup, qui répond bien `401`.

Beaucoup de pages de doc ne mentionnent aucun quota. L'absence de mention ne vaut pas
gratuité — contrôle ta consommation réelle.

## Écarts relevés dans la documentation Mangools

Ces points sont signalés dans l'onglet **Docs** des requêtes concernées plutôt que corrigés
en silence. Les plus structurants :

| Sujet | Constat |
| ----- | ------- |
| **Paths AI Search Watcher** | Toute la doc affiche `/v3/aiwatcher/…` alors que l'URL serveur contient déjà `/v3`. Vérifié en appelant l'API : `/v3/aiwatcher/models` répond `401` (la route existe), `/v3/v3/aiwatcher/models` tombe sur la page nginx par défaut. Les collections utilisent un seul `v3`. |
| **Table d'index** | Elle attribue plusieurs endpoints au mauvais produit : `/serpchecker/serps` et `/siteprofiler/requests` pour KWFinder, `/siteprofiler/requests` et `/linkminer/url-metrics` pour SERPChecker, `/siteprofiler/requests` pour LinkMiner. Les vrais paths viennent des pages de détail. |
| **`429` SiteProfiler** | Sur `audience`, `backlink-profile`, `top-content` et `competitors`, un `429` ne signale pas un rate limit mais l'absence d'un appel `overview` sur la même URL dans les 24 h. |
| **Codes de succès SERPWatcher** | Non uniformisés : `201` pour la création de tag uniquement, `204` pour `tags/assign` mais `200` pour son jumeau `tags/unassign`. |
| **`tag_id` SERPWatcher** | Paramètre de query sur `DELETE .../tags`, mais de path sur `PUT .../tags/{tag_id}`. |
| **Corps non spécifiés** | `POST /kwfinder/competitor-keywords`, `DELETE /kwfinder/lists/{id}/keyword`, `POST /linkminer/exports` et `/exports/suggest/` n'ont aucun schéma publié. Les corps utilisés sont déduits et signalés comme tels. |
| **Exemples copiés-collés** | Le même exemple de réponse est réutilisé sur des endpoints où il n'a pas de sens — 6 endpoints LinkMiner, `audience` sur SiteProfiler, `url-metrics` sur SERPChecker. |
| **Réponses d'erreur** | Non documentées. Format constaté : `{"error":{"type":"AuthError","message":"Invalid API Key"}}`. |

## Format

[OpenCollection](https://spec.opencollection.com/) v1.0.0, le format YAML par défaut de
Bruno depuis la v3.1.0. Les dossiers sont la source de vérité ; les fichiers
`*.opencollection.yml` en sont la version mono-fichier, générée, destinée à l'import.
