# Ngcg

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 8.3.2.

## Installation

### CLI

Il faut installer les clients suivants :

- @angular/cli : `npm i -g @angular/cli`
- firebasee : `npm i -g firebase-tools`
- Créer le fichier `src/environment/firebase.ts` en ajoutant les infos dans la console firebase + clientId de la console Google
  - Modifier le `domainAuth` par le nom de domaine utilisé.

### Charger les dépendances

`npm i`
Attention, des erreurs des builds avec Node 12

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--prod` flag for a production build.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via [Protractor](http://www.protractortest.org/).

## Déploiement

`deprecated`: Run `ng deploy` pour déployer sur Firebase Hosting

Remplacer par `firebase deploy`

### Déploiement automatique

Le workflow GitHub Actions `.github/workflows/deploy.yml` s'exécute à chaque
push sur la branche `master`. Il installe les dépendances, lance les tests
unitaires, construit l'application en production puis la déploie automatiquement
sur Firebase Hosting. Les déploiements de production sont exécutés l'un après
l'autre.

Le workflow `.github/workflows/preview.yml` s'exécute à l'ouverture ou à la mise
à jour d'une pull request. Il lance également les tests unitaires et construit
l'application, puis déploie une prévisualisation Firebase valable 7 jours.
Pour des raisons de sécurité, ce déploiement de prévisualisation est limité aux
pull requests provenant d'une branche du même dépôt (pas aux forks).

Les deux workflows nécessitent les secrets suivants, configurés dans
**Settings > Secrets and variables > Actions** :

- `FIREBASE_CONFIG` : configuration Firebase Web au format JSON, avec les clés
  `apiKey`, `authDomain`, `projectId`, `appId` et `clientId`. Le workflow
  l'utilise pour générer `src/environments/firebase.ts`, ignoré par Git.
- `FIREBASE_SERVICE_ACCOUNT` : contenu JSON de la clé d'un compte de service
  Google Cloud avec le rôle **Firebase Hosting Admin** sur le projet
  `mescg-3237d`.
