# Développement Full-Stack : Application avec Backoffice

Projet L3 — ITIS / INGETIS — BA DEV/DATA 3

---

## Description des fonctionnalités

- Authentification JWT (inscription, connexion, token 24h)
- Deux rôles : **USER** et **ADMIN**
- Catalogue produits public avec recherche et pagination
- Commandes utilisateur avec gestion du stock
- Backoffice admin : tableau de bord, CRUD produits, gestion utilisateurs, suivi commandes
- API REST sécurisée Spring Security

---

## Structure de la base de données

| Table | Colonnes principales |
|---|---|
| `users` | id, username, email, password (BCrypt), role, enabled, createdAt |
| `product` | id, name, description, price, category, stockQuantity, createdAt, lienImage |
| `category` | id, name |
| `customer_order` | id, user_id, product_id, orderDate, totalAmount, quantite, status |

Statuts de commande : `PENDING` → `PROCESSING` → `SHIPPED` → `DELIVERED`

---

## Structure du projet

```
/
├── backend/          ← Spring Boot
│   ├── src/main/java/com/example/backoffice/
│   │   ├── controller/   (AuthController, ProductController, OrderController, AdminController)
│   │   ├── dto/          (LoginRequest, RegisterRequest, LoginResponse, OrderRequest)
│   │   ├── entity/       (User, Product, Category, CustomerOrder)
│   │   ├── repository/   (UserRepository, ProductRepository, CustomerOrderRepository)
│   │   ├── security/     (JwtUtil, JwtFilter, SecurityConfig)
│   │   └── BackofficeApplication.java
│   └── src/main/resources/
│       └── application.properties
│
└── frontend/         ← Vue.js (CDN, sans compilation)
    ├── index.html
    ├── app.js
    ├── style.css
    ├── services/api.js
    ├── components/Navbar.js
    └── views/
        ├── LoginView.js
        ├── RegisterView.js
        ├── HomeView.js
        ├── ProductDetailView.js
        ├── UserProfileView.js
        └── AdminView.js
```

---

## Instructions d'installation et d'exécution

### Prérequis

- Java 21+
- Maven
- PostgreSQL
- Navigateur web moderne (Chrome, Firefox…)

---

### 1. Cloner le projet

```bash
git clone <url-du-repo>
cd <repo>
```

---

### 2. Configurer la base de données PostgreSQL

```sql
CREATE DATABASE backoffice_db;
```

---

### 3. Configurer le backend

Éditer `backend/src/main/resources/application.properties` :

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/backoffice_db
spring.datasource.username=postgres
spring.datasource.password=VOTRE_MOT_DE_PASSE
```

---

### 4. Lancer le backend

```bash
cd backend
mvn spring-boot:run
```

Le serveur démarre sur `http://localhost:8080`

---

### 5. Lancer le frontend

Ouvrir `frontend/index.html` dans le navigateur, ou servir avec :

```bash
cd frontend
npx serve .
# ou
python3 -m http.server 3000
```

Accéder à `http://localhost:3000`

---

## API REST — Endpoints

### Authentification (public)

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion → retourne JWT |

### Produits (public en lecture)

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| GET | `/api/products?page=0&size=12` | Public | Liste paginée |
| GET | `/api/products/{id}` | Public | Détail produit |
| GET | `/api/products/search?name=...&category=...` | Public | Recherche |
| POST | `/api/products` | ADMIN | Créer |
| PUT | `/api/products/{id}` | ADMIN | Modifier |
| DELETE | `/api/products/{id}` | ADMIN | Supprimer |

### Commandes (authentifié)

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Passer une commande |
| GET | `/api/orders/my-orders` | Mes commandes |

### Admin (ADMIN uniquement)

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Statistiques tableau de bord |
| GET | `/api/admin/users` | Liste utilisateurs |
| PUT | `/api/admin/users/{id}/role?role=ADMIN` | Modifier rôle |
| PUT | `/api/admin/users/{id}/enabled?enabled=false` | Activer/désactiver |
| DELETE | `/api/admin/users/{id}` | Supprimer |
| GET | `/api/admin/orders` | Toutes les commandes |
| PUT | `/api/admin/orders/{id}/status?status=SHIPPED` | Changer statut |

---

## Sécurité

- Mots de passe hashés avec **BCrypt**
- Authentification par **JWT** (JSON Web Token), durée 24h
- Filtre JWT (`JwtFilter`) vérifie chaque requête
- Routes protégées par rôle via Spring Security + `@PreAuthorize`
- Sessions **stateless** (pas de session serveur)

---

## Technologies utilisées

### Backend
- Java 21, Spring Boot 3, Spring Security, JWT (jjwt), Spring Data JPA, Hibernate, Maven, PostgreSQL

### Frontend
- Vue.js 3 (CDN — sans compilation), HTML5, CSS3 vanilla

### Outils
- IntelliJ IDEA, pgAdmin, Postman
