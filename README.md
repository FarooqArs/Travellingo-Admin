# Travellingo Admin

Staff-only admin panel for Travellingo. Same stack as the main app:
**React 19 · Vite 8 · Tailwind 4 (`@tailwindcss/vite`) · React Router 7 · lucide-react**.
Talks to the existing Travellingo backend (`/v1`), reusing its auth, RBAC and admin APIs.

## Run locally

```bash
npm install
npm run dev     # http://localhost:5174  (main app stays on 5173)
```

The backend must be running (`docker compose up -d` in `Travellingo-Backend`).
Set the API base in `.env.development` (defaults to `http://localhost:8080/v1`).

## Sign in

Use a **staff** account (role: owner / admin / moderator / support). A regular user
account is rejected. MFA is handled when enabled on the account.

## Structure

```
src/
  api/client.js        fetch wrapper + admin-scoped token store (tg_admin_*)
  context/AuthContext  staff-gated login / MFA / logout
  components/RequireAuth
  pages/Login.jsx      ← built
  pages/Dashboard.jsx  placeholder landing (real pages next)
```

See **ADMIN_PAGES.md** for the full page inventory and build order.
Spec: **Travellingo_Admin_Panel_Revised_v2.pdf** (source of truth).
