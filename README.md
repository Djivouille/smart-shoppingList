# 🛒 Smart Shopping List

Carte **Lovelace** pour le **Marketplace** de Home Assistant : gérez votre liste de courses (entité `todo.*`) directement depuis un tableau de bord, avec rayons, échéances et modification en masse. ✨

## ✨ Fonctionnalités

- 📝 **Ajout d'articles** dans un panneau repliable « ➕ Nouvel article » (replié par défaut)
- 🏷️ **Rayon (description)** avec suggestions des valeurs existantes (datalist) + saisie libre
- ⚙️ **Modification en masse des rayons** : un clic sur la roue crantée unifie un rayon sur **tous** les articles concernés (fini les « 01 oeufs » vs « 01 - Oeufs !+ & oeuf » 😅)
- 🗂️ **Liste groupée par rayon** : en-têtes de rubriques triés A→Z, articles indentés ; les articles sans rayon vont dans « 00 - A classer »
- 📅 **Échéances** (`due_date` / `due_datetime`) dans la rubrique repliable « ▸ Plus de détails »
- ✅ **Terminés** dans leur propre rubrique repliée (état conservé à l'affichage)
- 🔀 Tri configurable : alphabétique ou par échéance
- 🎨 Respecte le thème Home Assistant (clair/sombre)

## 📦 Installation via le Marketplace

1. Ouvrez **Paramètres → Marketplace** dans Home Assistant
2. Cliquez sur **⋮** (en haut à droite) → **Ajouter un dépôt personnalisé**
3. Indiquez l'URL GitHub : `https://github.com/Djivouille/smart-shoppingList`
4. Choisissez le type **Tableau de bord**
5. Recherchez **Smart Shopping List** → **Télécharger** 📥
6. Rechargez la page (`Ctrl + F5`) si la ressource n'apparaît pas automatiquement

> 💡 Pour voir les versions bêta : ⋮ sur la fiche du dépôt → **« Afficher les versions bêta »**.

## ⚙️ Configuration

```yaml
type: custom:todo-courses-editor
entity: todo.courses
title: "🛒 Ma liste de courses"
display_order: alpha_asc
hide_completed: false
hide_create: false
```

| Option           | Requis | Défaut      | Description                                                              |
| ---------------- | ------ | ----------- | ------------------------------------------------------------------------ |
| `entity`         | ✅ oui | —           | L'entité todo à éditer (ex: `todo.courses`)                              |
| `title`          | non    | « Éditeur complet - Courses » | Titre affiché en haut de la carte                        |
| `display_order`  | non    | `alpha_asc` | Ordre dans chaque rubrique : `none`, `alpha_asc`, `alpha_desc`, `duedate_asc`, `duedate_desc` |
| `hide_completed` | non    | `false`     | Masque la rubrique « Terminés »                                          |
| `hide_create`    | non    | `false`     | Masque le panneau « ➕ Nouvel article »                                   |

## 📜 Licence

MIT
