# HandiCare Maroc - Prototype initial

Prototype initial base sur le rapport PFE et la direction produit du prototype Lovable :

- parcours principal centre sur `Choisissez votre besoin`;
- carte d'aide filtree par handicap ou besoin;
- ressources unifiees : medecins, associations, evenements, reeducation, pharmacies, urgence, transport;
- aucune prise de rendez-vous;
- les hopitaux existent comme couche de carte, pas comme page principale.

## Structure

```text
frontend/   Application React + Vite
backend/    API Spring Boot + MySQL
database/   Script SQL initial
```

## Navigation du prototype

Le frontend est separe en deux espaces :

- Espace utilisateur : `Accueil`, `Carte`, `Ressources`.
- Espace admin : tableau de bord, gestion des administrateurs, gestion des ressources.
- Depuis l'accueil, l'utilisateur peut se connecter ou creer un compte.
- Apres connexion, un compte `ADMIN` est redirige vers l'administration; un compte `USER` est redirige vers l'espace utilisateur.

L'admin principal est cree automatiquement au demarrage :

- Nom : `Admin principal`
- Email : `admin@handicare.ma`
- Role : `Super administrateur`
- Mot de passe de test : `admin123`

L'authentification admin est testable :

- le mot de passe est hashe avec BCrypt;
- `POST /api/auth/login` retourne un token opaque;
- les actions sensibles admin utilisent `Authorization: Bearer <token>`;
- l'admin principal peut ajouter ou supprimer les autres administrateurs.
- `POST /api/auth/register` cree un compte utilisateur avec besoin prefere.

Pour une version production, remplacer le token opaque en memoire par JWT signe ou sessions persistantes avec expiration.

La page Carte utilise OpenStreetMap avec un filtre par quartier de Casablanca : Maarif, Anfa, Gauthier, Hay Hassani et Centre-ville.

L'interface utilisateur propose trois langues principales :

- Francais
- Anglais
- Arabe avec affichage RTL

Le seed de donnees ajoute aussi plusieurs hopitaux connus de Casablanca comme ressources de type `HOSPITAL`, notamment CHU Ibn Rochd, Hopital 20 Aout, Hopital d'Enfants Abderrahim Harouchi, Hopital Universitaire International Cheikh Khalifa, Hopital Moulay Youssef, Hopital Prive Casablanca Ain Sebaa et Clinique Badr.

## Associations

Les associations peuvent envoyer une demande d'inscription depuis l'accueil. Les informations restent en statut `PENDING` et ne sont pas publiees dans la carte tant qu'un admin ne les a pas verifiees.

Flux :

```text
POST /api/associations/register
GET  /api/associations/pending        # admin uniquement
PATCH /api/associations/{id}/verify   # admin uniquement, publie la ressource
PATCH /api/associations/{id}/reject   # admin uniquement
```

La carte utilise maintenant les coordonnees `latitude` et `longitude` des ressources pour positionner les marqueurs au lieu de positions fixes.

## API principale

```text
GET    /api/resources
GET    /api/resources?need=motor
POST   /api/resources
DELETE /api/resources/{id}

POST   /api/auth/login
POST   /api/auth/register
GET    /api/auth/me
POST   /api/auth/logout

GET    /api/admins
POST   /api/admins
DELETE /api/admins/{id}
```

## Lancer avec MySQL local

1. Creer une base MySQL :

```sql
CREATE DATABASE handicare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Configurer les variables d'environnement si besoin :

```powershell
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_NAME="handicare"
$env:DB_USER="root"
$env:DB_PASSWORD="password"
```

3. Backend :

```powershell
cd backend
mvn spring-boot:run
```

4. Frontend :

```powershell
cd frontend
npm install
npm run dev
```

Le frontend utilise `http://localhost:8080/api` par defaut. En cas d'API indisponible, il affiche des donnees d'exemple locales.
