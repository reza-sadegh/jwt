# Unified JWT RBAC + Persons Frontend

This version preserves the Persons directory from the combined frontend and restores the full Admin Panel from the original frontend setup script supplied by the user.

## Features
- JWT login, session restore, sign out, and change password
- Persons directory: list, pagination, create, edit, delete, and jub selection
- Admin Panel: user list/search, create users, assign multiple roles, edit roles, activate/deactivate accounts, reset passwords, and delete users
- Role management: create/delete roles and assign permissions
- Permission management: create/delete permissions
- Permission-based access and action controls
- Admin role assignment restricted to callers with `roles.manage`

## Run
```powershell
npm install
Copy-Item .env.example .env
# Set VITE_API_BASE_URL=http://localhost:3000 in .env
npm run dev
```

API routes use the no-`/api` prefix format. The backend must implement the routes used by the Admin Panel and the Persons module.
