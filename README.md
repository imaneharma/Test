# Backend — Technical Test

Node.js / Express / TypeScript / MySQL

## Setup

### 1. Variables d'environnement
```bash
cp .env.example .env
# éditer .env avec tes credentials MySQL
```

### 2. Base de données
```bash
# Créer les tables
mysql -u root -p < src/config/init.sql
```

### 3. Installer les dépendances
```bash
pnpm install
```

### 4. Importer les données JSON en SQL
```bash
pnpm seed
```

### 5. Lancer le serveur
```bash
pnpm run dev
# → http://localhost:5001
```

## Architecture

```
src/
├── config/
│   ├── db.ts          # Pool MySQL (variables d'env)
│   ├── init.sql       # Création des tables
│   └── seed.ts        # Import JSON → MySQL
├── controllers/
│   └── searchController.ts
├── routes/
│   └── searchRoutes.ts
├── services/
│   └── searchService.ts   # Toute la logique métier (MySQL)
├── utils/
│   └── readJson.ts        # Utilisé uniquement par seed.ts
├── types.ts
├── app.ts
└── index.ts
```

## Tables SQL

| Table          | Source                        | Description                  |
|----------------|-------------------------------|------------------------------|
| `UserPtf`      | API CRUD                      | Portfolio utilisateur        |
| `Company`      | GetAllEdEsCpy.json            | Liste des entreprises        |
| `PRIInfo`      | GetLatestPRIInfo.json         | Info PRI agrégées            |
| `EDAuditTrail` | GetEDAuditTrails.json         | Historique scores + tocades  |
| `ESDetail`     | GetLatestESDetails.json       | Contributions SHAP           |
| `CPYNews`      | GetLatestCPYEDNews.json       | Articles de presse           |
| `NewsRecap`    | GetLatestCPYEDNewsRecaps.json | Résumés IA                   |

### 6. Ajouter les index SQL (performance)
```bash
mysql -u root -p < src/config/add_indexes.sql
```
