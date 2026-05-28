# Application Full-Stack avec Backoffice

Projet réalisé dans le cadre du cours BA DEV/DATA 3. Application web complète avec une API REST Spring Boot et un frontend Vue.js 3.

---

## Stack utilisée

- **Backend** : Java 21 / Spring Boot 3.5 / PostgreSQL
- **Frontend** : Vue.js 3 (CDN, pas de bundler) / CSS vanilla
- **Auth** : JWT avec Spring Security

---

## Prérequis

- Java 21
- Maven
- PostgreSQL (base nommée `backoffice_db`)
- Un navigateur

---

## Lancer le projet

### Base de données

```sql
CREATE DATABASE backoffice_db;
```

### Backend

Modifier `backend/src/main/resources/application.properties` avec tes identifiants PostgreSQL :

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/backoffice_db
spring.datasource.username=postgres
spring.datasource.password=tonmotdepasse
```

Puis lancer :

```bash
cd backend
./mvnw spring-boot:run
```

L'API tourne sur `http://localhost:8080`.

### Frontend

Pas d'installation, Vue.js est chargé via CDN. Ouvrir directement `frontend/index.html` dans le navigateur, ou :

```bash
cd frontend
npx serve .
```

> Le frontend appelle l'API sur `localhost:8080`, le backend doit être lancé en premier.

---

## Structure du projet

```
project_final/
├── backend/
│   ├── src/main/java/com/example/backoffice/
│   │   ├── controller/       # AuthController, AdminController, ProductController, OrderController
│   │   ├── dto/
│   │   ├── entity/           # User, Product, Category, CustomerOrder
│   │   ├── repository/
│   │   └── security/         # JWT filter + config Spring Security
│   └── src/main/resources/
│       └── application.properties
└── frontend/
    ├── index.html
    ├── app.js                # point d'entrée Vue
    ├── style.css
    ├── components/
    ├── services/
    │   └── api.js            # tous les appels HTTP
    └── views/                # HomeView, LoginView, AdminView, etc.
```

---

## Fonctionnalités

### Ce qui est implémenté

- Inscription / Connexion avec JWT
- 2 rôles : USER et ADMIN (les rôles sont stockés en dur dans la BDD)
- Page publique avec liste des produits, pagination, recherche par nom/catégorie
- Détail d'un produit
- Passer une commande (utilisateurs connectés)
- Historique de commandes dans le profil utilisateur
- Backoffice admin :
  - Tableau de bord avec quelques stats (nb users, produits, commandes)
  - CRUD complet sur les produits
  - Gestion des utilisateurs (changer le rôle, activer/désactiver, supprimer)
  - Visualisation et mise à jour du statut des commandes

### Ce qui manque / pas eu le temps

- Pas de service layer explicite (la logique est directement dans les controllers, c'est pas top mais ça fonctionne)
- Pas de gestion des catégories depuis l'interface (elles existent en BDD mais pas de page dédiée)
- Les tests unitaires sont quasi vides

---

## Base de données

Les tables sont créées automatiquement au démarrage via `ddl-auto=update`.

**users** — id, username, email, password (BCrypt), role, enabled, created_at

**product** — id, name, description, price, category, stock_quantity, created_at, lien_image

**category** — id, name

**customer_order** — id, user_id, product_id, order_date, total_amount, quantite, status (PENDING / PROCESSING / SHIPPED / DELIVERED)

---

## Endpoints principaux

**Publics**
- `POST /api/auth/register` — inscription
- `POST /api/auth/login` — connexion, retourne le JWT
- `GET /api/products` — liste paginée
- `GET /api/products/{id}` — détail
- `GET /api/products/search?name=&category=` — recherche

**Utilisateur connecté**
- `POST /api/orders` — créer une commande
- `GET /api/orders/my-orders` — ses commandes

**Admin seulement**
- `GET /api/admin/stats`
- `GET /api/admin/users` + PUT role/enabled + DELETE
- `GET /api/admin/orders` + PUT status
- POST/PUT/DELETE sur `/api/products`

---

## Pourquoi ces choix

J'ai choisi Vue.js pour le frontend parce que c'est ce qu'on a vu en cours et ça s'intègre facilement sans avoir besoin de configurer webpack ou vite. Pour le backend j'ai gardé une architecture simple sans service layer parce que le projet n'est pas assez grand pour que ça apporte vraiment quelque chose.

Le JWT est stocké dans le localStorage, c'est pas la solution la plus sécurisée (httpOnly cookies serait mieux) mais c'est plus simple à mettre en place pour un projet comme celui-ci.
