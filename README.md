# Smart Shopping List

Carte Lovelace personnalisée pour Home Assistant permettant de gérer une liste de courses (entité `todo.*`) avec tous ses attributs : statut, date d'échéance (`due_date`), date/heure (`due_datetime`), description (rayon, notes, quantité...).

## Fonctionnalités

- Ajouter un article avec date, date/heure et description
- Cocher / décocher un article (bascule `needs_action` / `completed`)
- Éditer tous les attributs d'un article (renommage, statut, échéance, description)
- Supprimer un article

## Installation via HACS (recommandé)

1. Ouvrez **HACS** dans Home Assistant
2. Allez dans **Frontend** (cartes Lovelace)
3. Cliquez sur les **trois points** en haut à droite → **Dépôts personnalisés**
4. Ajoutez ce dépôt : `https://github.com/Djivouille/smart-shoppingList` (catégorie **Lovelace**)
5. Recherchez **Smart Shopping List** et cliquez sur **Télécharger**
6. Rechargez la page d'accueil (Ctrl+F5) si la ressource n'apparaît pas automatiquement

## Installation manuelle

1. Téléchargez `smart-shopping-list-card.js`
2. Copiez-le dans `config/www/`
3. Ajoutez la ressource dans **Paramètres → Tableaux de bord → Ressources** :
   - URL : `/local/smart-shopping-list-card.js`
   - Type : **Module JavaScript**

## Configuration

```yaml
type: custom:todo-courses-editor
entity: todo.courses
title: "Ma liste de courses"
display_order: alpha_asc
hide_completed: false
hide_create: false
```

| Option           | Requis | Défaut      | Description                                                              |
| ---------------- | ------ | ----------- | ------------------------------------------------------------------------ |
| `entity`         | oui    | —           | L'entité todo à éditer (ex: `todo.courses`)                              |
| `title`          | non    | « Éditeur complet - Courses » | Titre affiché en haut de la carte                        |
| `display_order`  | non    | `alpha_asc` | Ordre d'affichage : `none`, `alpha_asc`, `alpha_desc`, `duedate_asc`, `duedate_desc` |
| `hide_completed` | non    | `false`     | Masque la section des tâches terminées                                   |
| `hide_create`    | non    | `false`     | Masque le formulaire de création d'un élément                            |

Toutes les options sont aussi réglables via l'éditeur graphique de la carte.

## Licence

MIT
