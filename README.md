# FrAdministration — Backend

API REST de gestion des associations et de leurs membres (ESIR S7, module Programmation Web).
Elle est utilisée par notre frontend Angular ([ProjetWeb-Frontend-ESIR](https://github.com/AmineElBiyadi/ProjetWeb-Frontend-ESIR)).

**Binôme :** Amine EL BIYADI, Mohamed EL MEKAOUI

Développée avec **NestJS**, **TypeORM** et **SQLite**. Authentification par **JWT**.

## Fonctionnalités

- Inscription libre et connexion (JWT valable 1 heure)
- Un compte **administrateur**, séparé des utilisateurs, créé au démarrage à partir du `.env`
- Associations : chaque association a un **président** (son créateur), qui la gère
- Rejoindre ou quitter une association, transmettre la présidence
- Rôles des membres dans une association (trésorier, secrétaire…)
- Procès-verbaux (*minutes*) d'une association, avec la liste des votants
- Documentation interactive de l'API avec Swagger

## Qui peut faire quoi ?

Il y a trois profils :

- **Utilisateur** : toute personne qui a créé un compte.
- **Président** : l'utilisateur qui a créé une association (ou à qui la présidence a été transmise).
  Il est président de **cette** association seulement.
- **Administrateur** : un compte à part, stocké dans sa propre table `admin`. Il ne peut pas être créé
  depuis l'API : il est créé au démarrage à partir de `ADMIN_USERNAME` et `ADMIN_PASSWORD` du `.env`.

| Action | Utilisateur | Président (de son association) | Administrateur |
|---|:-:|:-:|:-:|
| Voir toutes les associations (nom, président, membres) | ✔ | ✔ | ✔ |
| Créer une association (il en devient président) | ✔ | ✔ | — |
| Rejoindre une association | ✔ | ✔ | — |
| Quitter une association | ✔ | — (transmettre la présidence d'abord) | — |
| Lire les procès-verbaux | membres seulement | ✔ | ✔ |
| Modifier le nom et les membres | — | ✔ | ✔ |
| Donner, changer ou retirer un rôle | — | ✔ | ✔ |
| Transmettre la présidence à un membre | — | ✔ | ✔ |
| Créer, modifier ou supprimer un procès-verbal | — | ✔ | ✔ |
| Supprimer l'association | — | ✔ | ✔ |
| Chercher un utilisateur (pour l'ajouter comme membre) | ✔ | ✔ | ✔ |
| Voir la liste de tous les utilisateurs | — | — | ✔ |
| Voir, modifier, supprimer un compte | le sien | le sien | tous |
| Changer un mot de passe | le sien, avec l'ancien | le sien, avec l'ancien | — |

Règles supplémentaires :

- Le président est toujours membre de son association ; il ne peut pas recevoir d'autre rôle.
- « Président » n'est pas un nom de rôle accepté : la présidence se transmet avec `PUT /associations/:id/owner`.
- On ne peut pas supprimer le compte d'un président tant qu'il préside une association
  (il doit transmettre la présidence ou supprimer l'association).
- Quand un membre quitte une association ou en est retiré, son rôle est supprimé.

## Prérequis

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 22 ou plus récent (npm inclus) — vérifier avec `node -v`

## Installation et lancement

### 1. Cloner le projet

```bash
git clone https://github.com/AmineElBiyadi/ProjetWeb-ESIR.git backend
cd backend
npm install
```

> Pour lancer toute l'application (backend + frontend), voir aussi le README du frontend.

### 2. Configurer l'environnement

Créer le fichier `.env` à partir du modèle :

```bash
cp .env.example .env
```

Générer un secret pour signer les tokens JWT :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Ouvrir `.env`, coller la valeur générée et choisir le mot de passe de l'administrateur :

```env
JWT_SECRET=<coller la valeur générée ici>
JWT_EXPIRES_IN_SECONDS=3600
PORT=3000
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<au moins 8 caractères>
```

| Variable | Rôle | Obligatoire |
|---|---|---|
| `JWT_SECRET` | Clé secrète qui signe les tokens JWT | **Oui** : sans elle, le backend refuse de démarrer |
| `JWT_EXPIRES_IN_SECONDS` | Durée de validité d'un token (3600 = 1 heure) | Non (3600 par défaut) |
| `PORT` | Port d'écoute de l'API | Non (3000 par défaut) |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Compte administrateur, créé au démarrage s'il n'existe pas encore | Non, mais sans eux il n'y a pas d'administrateur |
| `OBSERVE_*` | Monitoring NestJS Observe | Non |

> Le fichier `.env` contient des secrets : il n'est **jamais** commité (il est dans le `.gitignore`).
> Seul `.env.example`, qui contient uniquement les noms des variables, est versionné.

Le mot de passe de l'administrateur est haché avant d'être enregistré. Le changer ensuite dans `.env`
ne modifie pas un administrateur déjà créé : il faut en créer un autre (`ADMIN_USERNAME` différent).

### 3. Lancer

```bash
npm run build
node dist/main.js
```

L'API est prête quand le terminal affiche `Nest application successfully started`
(précédé, au premier lancement, de `Administrator account "admin" created.`).

| Adresse | Contenu |
|---|---|
| http://localhost:3000 | L'API |
| http://localhost:3000/api | La documentation Swagger (liste des routes et des données attendues) |

En développement, `npm run start:dev` recompile et redémarre automatiquement à chaque modification.

### 4. Premier compte

La création de compte (`POST /users`) ne demande pas d'être connecté :

- depuis le frontend : page **Create an account** ;
- ou depuis Swagger : **users → POST /users → Try it out**, par exemple :

  ```json
  { "firstname": "Jane", "lastname": "Doe", "age": 30, "password": "password123" }
  ```

La réponse contient l'`id` du nouvel utilisateur : c'est son **identifiant de connexion**.

Pour appeler les routes protégées sans le frontend, récupérer un token puis l'envoyer dans l'en-tête
`Authorization` (exemple avec `curl`) :

```bash
# Utilisateur n°1
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "1", "password": "password123"}'
# → { "access_token": "eyJ..." }

# Administrateur
curl -X POST http://localhost:3000/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "<ADMIN_PASSWORD>"}'

curl http://localhost:3000/associations -H "Authorization: Bearer eyJ..."
```

### 5. Données de démonstration (optionnel)

Le dossier `seed/` remplit l'application avec des données de test : **12 utilisateurs, 30 associations,
65 rôles et 59 procès-verbaux** (`seed/dataset.json`). Le script passe par l'API, comme un vrai
utilisateur : les mots de passe sont hachés et toutes les règles métier sont appliquées.

Le backend doit être lancé. Sur une base vide, les identifiants sont 1 à 12 (utilisateurs)
et 1 à 30 (associations) :

```bash
mv mydatabase.db mydatabase.backup.db   # partir d'une base vide (garder l'ancienne)
node dist/main.js                       # terminal 1 : recrée la base et l'administrateur
npm run seed                            # terminal 2
```

Tous les utilisateurs ont le mot de passe `password123`. Le script affiche les comptes et les écrit
dans `seed/demo-accounts.md` (identifiant, nom, associations présidées). `node seed/seed.mjs --check`
vérifie seulement le fichier de données, sans rien envoyer.

## Tests

```bash
npm test
```

85 tests unitaires (Vitest) : services, contrôleurs, droits d'accès, validation des données,
sérialisation des utilisateurs et de l'administrateur.

## API

Toutes les routes, sauf la connexion et la création de compte, demandent un token :
en-tête `Authorization: Bearer <token>`. Une action interdite renvoie **403**.

### Authentification

| Méthode | Route | Description | Accès |
|---|---|---|---|
| POST | `/auth/login` | Connexion d'un utilisateur : `{ "username": "<id>", "password" }` → `{ "access_token" }` | public |
| POST | `/auth/admin/login` | Connexion de l'administrateur : `{ "username", "password" }` → `{ "access_token" }` | public |

### Utilisateurs

| Méthode | Route | Description | Accès |
|---|---|---|---|
| POST | `/users` | Créer un compte | public |
| GET | `/users` | Lister tous les utilisateurs | administrateur |
| GET | `/users/search?q=` | Chercher par id, prénom ou nom (20 résultats, sans l'âge) | connecté |
| GET | `/users/:id` | Consulter un compte | soi-même, administrateur |
| GET | `/users/:id/roles` | Rôles d'un utilisateur dans ses associations | soi-même, administrateur |
| PUT | `/users/:id` | Modifier nom, prénom, âge | soi-même, administrateur |
| PUT | `/users/:id/password` | Changer son mot de passe : `{ "currentPassword", "password" }` | soi-même |
| DELETE | `/users/:id` | Supprimer un compte (409 s'il préside une association) | soi-même, administrateur |

### Associations

| Méthode | Route | Description | Accès |
|---|---|---|---|
| GET | `/associations` | Lister les associations (président, membres, rôles) | connecté |
| GET | `/associations/:id` | Consulter une association | connecté |
| GET | `/associations/:id/members` | Membres d'une association | connecté |
| POST | `/associations` | Créer : `{ "name", "idUsers": [2, 3] }` ; le créateur en devient président | utilisateur |
| PUT | `/associations/:id` | Modifier le nom et les membres (le président est toujours gardé) | président, administrateur |
| PUT | `/associations/:id/owner` | Transmettre la présidence : `{ "userId" }` (doit être membre) | président, administrateur |
| POST | `/associations/:id/join` | Rejoindre l'association | utilisateur |
| POST | `/associations/:id/leave` | Quitter l'association (409 pour le président) | membre |
| DELETE | `/associations/:id` | Supprimer (avec ses rôles et ses procès-verbaux) | président, administrateur |
| GET | `/associations/:id/minutes?sort=date&order=DESC` | Procès-verbaux, triés par date | membres, administrateur |

### Rôles

| Méthode | Route | Description | Accès |
|---|---|---|---|
| POST | `/roles` | Donner un rôle à un membre : `{ "idUser", "idAssociation", "name" }` | président, administrateur |
| GET | `/roles/:userId/:associationId` | Rôle d'un membre dans une association | connecté |
| PUT | `/roles/:userId/:associationId` | Changer le rôle : `{ "name" }` | président, administrateur |
| DELETE | `/roles/:userId/:associationId` | Retirer le rôle | président, administrateur |
| GET | `/roles/users/:name` | Utilisateurs ayant un rôle donné | connecté |

### Procès-verbaux

| Méthode | Route | Description | Accès |
|---|---|---|---|
| POST | `/minutes` | Créer : `{ "content", "date": "jj/mm/aaaa", "idAssociation", "idVoters": [...] }` | président, administrateur |
| GET | `/minutes/:id` | Consulter un procès-verbal | membres, administrateur |
| PUT | `/minutes/:id` | Modifier | président, administrateur |
| DELETE | `/minutes/:id` | Supprimer | président, administrateur |

Le détail des données attendues et renvoyées est dans Swagger : http://localhost:3000/api.

## Modèle de données

Diagramme des entités de l'énoncé :

![Diagramme de classes : User, Association, Role, Minute](docs/diagram_classes.png)

- Un `User` est membre de plusieurs `Association`, et une `Association` a plusieurs membres.
- `Role` est la classe d'association de cette relation : le rôle d'un utilisateur dans une association.
- Une `Minute` (procès-verbal) appartient à une seule `Association` et a plusieurs votants (`voters`).

Nous avons ajouté deux éléments à ce modèle :

- `Association.ownerId` : le **président** de l'association (un de ses membres) ;
- la table `Admin`, **séparée** de `User` (aucune relation avec les autres entités).

Notre modèle complet (les ajouts sont en rouge) :

![Notre modèle de données : User, Association, Role, Minute et Admin](docs/data-model.png)

| Entité | Champs |
|---|---|
| `User` | `id`, `lastname`, `firstname`, `age`, `password` (haché avec bcrypt, jamais renvoyé) |
| `Admin` | `id`, `username` (unique), `password` (haché, jamais renvoyé) |
| `Association` | `id`, `name`, `ownerId` (le président), `users` (membres, plusieurs-à-plusieurs) |
| `Role` | `userId` + `associationId` (clé composée), `name` |
| `Minute` | `id`, `content`, `date`, `associationId`, `voters` (utilisateurs) |

La base SQLite est le fichier `mydatabase.db`. Le schéma est créé et mis à jour automatiquement
au démarrage (`synchronize: true` de TypeORM). Les associations créées avant l'ajout des présidents
n'en ont pas : seul l'administrateur peut les gérer, et il peut leur en donner un avec
`PUT /associations/:id/owner`.

Supprimer une association supprime aussi ses rôles et ses procès-verbaux (cascade).

## Sécurité

- **Mots de passe** hachés avec bcrypt ; les hashs ne sont jamais inclus dans les réponses.
- **JWT** signé avec un secret lu dans `.env`, valable 1 heure. Il contient l'id et le profil
  (`user` ou `admin`) : un administrateur et un utilisateur qui ont le même id ne sont jamais confondus.
- **Droits vérifiés par le backend** sur chaque route (le frontend ne fait que masquer les boutons).
- **Administrateur** impossible à créer depuis l'API.
- **Validation** de tous les corps de requêtes (`class-validator`) : champs obligatoires, âge ≥ 18,
  mot de passe ≥ 8 caractères ; les champs inconnus sont refusés (erreur 400).
- **Changement de mot de passe** : uniquement le sien, avec le mot de passe actuel.
- **CORS** limité au frontend (`http://localhost:4200`) et en-têtes de sécurité HTTP avec `helmet`.

## Bibliothèques

| Bibliothèque | Utilisation |
|---|---|
| `@nestjs/*` (core, common, platform-express) | Framework de l'API |
| `@nestjs/typeorm`, `typeorm`, `better-sqlite3` | Accès à la base SQLite |
| `@nestjs/passport`, `passport-local`, `passport-jwt`, `@nestjs/jwt` | Connexion et vérification des tokens JWT |
| `bcrypt` | Hachage des mots de passe |
| `@nestjs/config` | Lecture du fichier `.env` |
| `class-validator`, `class-transformer` | Validation des données reçues |
| `@nestjs/swagger`, `swagger-ui-express` | Documentation de l'API |
| `helmet` | En-têtes de sécurité HTTP |
| `@nestjs/observe` | Monitoring (optionnel) |

## Structure du projet

```
src/
├── main.ts           démarrage : CORS, helmet, validation, Swagger
├── app.module.ts     configuration (.env, base de données, modules)
├── admin/            compte administrateur (table séparée, création au démarrage)
├── auth/             connexion (utilisateur et administrateur), JWT, vérification des droits
├── users/            utilisateurs et recherche
├── association/      associations, présidence, adhésion
├── role/             rôles des membres
└── minutes/          procès-verbaux
```

Chaque module suit l'organisation NestJS : `*.entity.ts` (table), `*.controller.ts` (routes),
`*.service.ts` (logique métier et droits), DTO d'entrée validés (`userInput.ts`, `role.input.ts`…)
et tests (`*.spec.ts`). Les règles d'accès communes sont dans `src/auth/auth-user.ts`.
