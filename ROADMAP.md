# Roadmap — Smart Shopping List

## 🐛 À investiguer (prochaine session)

### Éditeur visuel de la carte non proposé par Home Assistant
- **Symptôme** : à l'édition de la carte, HA affiche « L'éditeur visuel n'est pas pris en charge » et ne propose que le YAML.
- **État** : `getConfigElement()` + `getStubConfig()` + élément `todo-courses-editor-config` sont pourtant présents dans `smart-shopping-list-card.js` (commit `0307d03`, déployé sur `main`).
- **Pistes** :
  1. Cache navigateur / ressource Marketplace non rafraîchie (`Ctrl+F5`, retélécharger la ressource, vérifier `customElements.get('todo-courses-editor').prototype.getConfigElement` dans la console).
  2. Vérifier comment HA instancie l'éditeur (`hui-card-editor`) pour une carte `custom:` — contrat attendu sur l'élément éditeur (`setConfig`, événement `config-changed`, `set hass` ?).
  3. Tester avec une carte ajoutée fraîchement après rechargement complet.
- **Bloquant si** : HA exige une signature particulière de l'éditeur (ex. élément enregistré avant le chargement de la ressource, ou `getConfigElement` appelé sur une autre instance).

## 📌 Idées / améliorations prévues

- Release stable `v1.0.0` quand la bêta sera stable (workflow Actions déjà en place : push de tag `v*`).
- Ajouter description + topics (`hacs`, `home-assistant`, `lovelace`) sur le dépôt pour la visibilité Marketplace (nécessite les droits `administration`, non dispo via le token app du sandbox).
- Icône `icon.png` pour le Marketplace.
- Traductions (fr/en) des libellés de la carte.
