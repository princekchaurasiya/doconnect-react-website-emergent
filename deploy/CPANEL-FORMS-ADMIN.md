# Booking form + admin (cPanel / Venture)

Production React build **does not** call `localhost:8000`. Without setup, the contact form fails.

Use the **PHP + MySQL** handlers included in `frontend/public/api/` and `frontend/public/admin/` (they ship inside `npm run build`).

## 1. MySQL

1. cPanel → **MySQL® Databases** → create database + user → **All Privileges**.
2. **phpMyAdmin** → your database → **SQL** → paste [`cpanel-appointments.sql`](./cpanel-appointments.sql) → Go.

## 2. API config (server only)

In **`~/doconnect.org/api/`**:

1. Copy `config.sample.php` → **`config.php`**
2. Fill DB name, user, password.
3. Set admin password hash (cPanel Terminal):

```bash
php -r "echo password_hash('YOUR_STRONG_PASSWORD', PASSWORD_DEFAULT);"
```

Put the output in `admin_pass_hash` in `config.php`. Set `admin_user` as you like.

Optional: `notify_email` for a simple email on each new lead.

## 3. Frontend URL (important)

Rebuild **without** pointing at localhost:

```powershell
cd frontend
Remove-Item Env:REACT_APP_BACKEND_URL -ErrorAction SilentlyContinue
# Or: $env:REACT_APP_BACKEND_URL=""
npm run build
npm run deploy:zip
```

Upload/extract so `doconnect.org` has:

- `api/appointments.php`, `api/config.php`
- `admin/index.php`

## 4. Test

- Form: https://www.doconnect.org/contact → submit → success toast.
- Admin: https://www.doconnect.org/admin/ → login → see lead + change status (`new`, `contacted`, `scheduled`, `closed`, `spam`).

## 5. Security

- Use a strong admin password.
- Do not commit `config.php`.
- Consider cPanel **Directory Privacy** on `/admin` for an extra HTTP password layer.

## Later: FastAPI + MongoDB

See [BACKEND-PRODUCTION.md](./BACKEND-PRODUCTION.md). Set `REACT_APP_BACKEND_URL` to your API host and rebuild; the form will use `/api/appointments` on that host instead of PHP.
