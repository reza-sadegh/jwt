# Unified JWT RBAC + Persons Backend

This Express/Sequelize backend combines the JWT RBAC API with authenticated Persons and Jubs endpoints. It uses the existing `mydb` database and does not run `sequelize.sync()` or alter existing tables automatically.

## Requirements
- Node.js 18 or newer
- MySQL/MariaDB with the existing `mydb` database imported
- The database tables `users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `persons`, and `jubs`

## Configure
```powershell
cd path\to\backend
Copy-Item .env.example .env
```
Edit `.env` and set the actual database password and a random `JWT_SECRET` of at least 32 characters. Keep the same JWT secret/issuer/audience values used by the existing installation if you need existing tokens to remain valid.

## Run
```powershell
npm install
npm start
```
The API listens on port `3000` by default.

## API endpoints
All `/persons` endpoints require a valid JWT:
- `GET /persons?page=1&limit=10` — requires `content.read`
- `GET /persons/jubs` — requires `content.read`
- `GET /persons/:id` — requires `content.read`
- `POST /persons` — requires `content.create`
- `PUT /persons/:id` — requires `content.update`
- `DELETE /persons/:id` — requires `content.delete`

The `jubs` table uses `ld` as its primary key and `jub` as its display value. The `persons` table stores the selected value in `persons.jub`.

## Important
- The backend `.env` file is intentionally not included in this archive. Never share your production `.env`.
- This package does not include `node_modules`; run `npm install`.
- Do not import the SQL dump over an already-populated database unless you intend to replace its tables and records.
