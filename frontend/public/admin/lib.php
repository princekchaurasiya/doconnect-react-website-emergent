<?php
declare(strict_types=1);

/**
 * Shared admin bootstrap (production panel). Matches the MySQL schema in
 * deploy/milesweb-doconnect-production-import.sql — not the older minimal cpanel-appointments.sql.
 */
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

const ADMIN_STATUSES = ['new', 'contacted', 'scheduled', 'won', 'lost', 'spam'];

function admin_cfg(): array
{
    static $cfg;
    if ($cfg !== null) {
        return $cfg;
    }
    $path = dirname(__DIR__) . '/api/config.php';
    if (!is_readable($path)) {
        http_response_code(503);
        echo '<p>Missing api/config.php</p>';
        exit;
    }
    $cfg = require $path;
    return $cfg;
}

function admin_pdo(): PDO
{
    static $pdo;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $c = admin_cfg();
    $pdo = new PDO(
        sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $c['db_host'] ?? 'localhost', $c['db_name'] ?? ''),
        (string) ($c['db_user'] ?? ''),
        (string) ($c['db_pass'] ?? ''),
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
    return $pdo;
}

function h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}

function admin_logged_in(): bool
{
    return !empty($_SESSION['doconnect_admin']);
}

function admin_require_login(): void
{
    if (!admin_logged_in()) {
        admin_login_page();
        exit;
    }
}

function admin_uuid(): string
{
    $b = random_bytes(16);
    $b[6] = chr(ord($b[6]) & 0x0f | 0x40);
    $b[8] = chr(ord($b[8]) & 0x3f | 0x80);
    $h = bin2hex($b);
    return substr($h, 0, 8) . '-' . substr($h, 8, 4) . '-' . substr($h, 12, 4) . '-' . substr($h, 16, 4) . '-' . substr($h, 20, 12);
}

/** Default range: 1st of this month (IST) through now. */
function admin_date_bounds(string $range, ?string $from, ?string $to): array
{
    $tz = new DateTimeZone('Asia/Kolkata');
    $now = new DateTime('now', $tz);
    if ($from !== '' && $to !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $from) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $to)) {
        return ["$from 00:00:00", "$to 23:59:59"];
    }
    return match ($range) {
        'lastmonth' => [
            (new DateTime('first day of last month 00:00:00', $tz))->format('Y-m-d H:i:s'),
            (new DateTime('last day of last month 23:59:59', $tz))->format('Y-m-d H:i:s'),
        ],
        'today' => [$now->format('Y-m-d 00:00:00'), $now->format('Y-m-d H:i:s')],
        'week' => [
            (clone $now)->modify('-6 days')->setTime(0, 0, 0)->format('Y-m-d H:i:s'),
            $now->format('Y-m-d H:i:s'),
        ],
        'all' => [null, null],
        default => [
            (new DateTime($now->format('Y-m-01 00:00:00'), $tz))->format('Y-m-d H:i:s'),
            $now->format('Y-m-d H:i:s'),
        ],
    };
}

function admin_time_ist(string $stored): ?DateTime
{
    try {
        return new DateTime($stored, new DateTimeZone('Asia/Kolkata'));
    } catch (Throwable) {
        return null;
    }
}

function admin_format_ist(string $stored): string
{
    $d = admin_time_ist($stored);
    return $d ? $d->format('j M Y g:i A') . ' IST' : $stored;
}

function admin_format_ist_html(string $stored): string
{
    $d = admin_time_ist($stored);
    if (!$d) {
        return h($stored);
    }
    return h($d->format('j M Y')) . '<br><span class="muted">' . h($d->format('g:i A')) . ' IST</span>';
}

function admin_status_label(string $s): string
{
    return $s === 'spam' ? 'Junk' : ucfirst($s);
}

function admin_whatsapp_url(string $mobile): string
{
    $digits = preg_replace('/\D+/', '', $mobile) ?? '';
    if (strncmp($digits, '91', 2) === 0 && strlen($digits) === 12) {
        return 'https://wa.me/' . $digits;
    }
    return 'https://wa.me/91' . $digits;
}

function admin_lead_update_form(array $row): void
{
    echo '<form method="post" class="lead-update">';
    echo '<input type="hidden" name="update_id" value="' . h((string) $row['id']) . '">';
    echo '<select name="status" aria-label="Status">';
    foreach (ADMIN_STATUSES as $s) {
        echo '<option value="' . h($s) . '"' . (($row['status'] ?? '') === $s ? ' selected' : '') . '>' . h(admin_status_label($s)) . '</option>';
    }
    echo '</select><input type="number" name="earned_amount" placeholder="₹" aria-label="Amount" value="' . h((string) ($row['earned_amount'] ?? '')) . '">';
    echo '<button type="submit">Save</button></form>';
}

function admin_query_string(array $overrides = []): string
{
    $q = array_merge($_GET, $overrides);
    unset($q['logout']);
    return http_build_query(array_filter($q, static fn ($v) => $v !== '' && $v !== null));
}

function admin_head(string $title): void
{
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
    echo '<meta name="robots" content="noindex,nofollow"><title>' . h($title) . '</title>';
    echo '<style>
    body{font-family:system-ui,sans-serif;margin:0;background:#f1f5f9;color:#0f172a}
    .wrap{max-width:1200px;margin:0 auto;padding:16px}
    .top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
    .brand{font-weight:800;font-size:1.1rem;color:#0f766e}
    nav a{margin-right:10px;font-size:14px;font-weight:600;text-decoration:none;color:#475569}
    nav a.on{color:#0f766e;border-bottom:2px solid #0f766e}
    .card{background:#fff;border-radius:12px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.08);margin-bottom:16px}
    .pills{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
    .pill{background:#ecfdf5;color:#0f766e;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:600;text-decoration:none}
    .pill.dim{background:#f1f5f9;color:#64748b}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th,td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;vertical-align:top}
    th{font-size:11px;text-transform:uppercase;color:#64748b;background:#f8fafc}
    input,select,textarea,button{font:inherit}
    input[type=text],input[type=password],input[type=number],input[type=date],select,textarea{width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box}
    button,.btn{background:#0f766e;color:#fff;border:0;padding:8px 14px;border-radius:8px;cursor:pointer;font-weight:600;font-size:13px;text-decoration:none;display:inline-block}
    .btn2{background:#fff;color:#0f766e;border:1px solid #cbd5e1}
    .err{color:#b91c1c;font-size:14px}
    .muted{color:#64748b;font-size:12px}
    .kw{background:#f0fdf4;padding:2px 6px;border-radius:4px;font-size:12px}
    .amt{color:#0f766e;font-weight:700}
    .filters{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:13px;max-width:100%}
    .date-row{display:inline-flex;gap:6px;align-items:center;margin-left:8px;max-width:100%}
    .date-row input[type=date]{width:auto;min-width:0}
    .table-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
    .lead-update{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}
    .lead-update select{width:auto;min-width:120px;flex:1}
    .lead-update input[type=number]{width:88px}
    .lead-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
    .lead-actions a{min-height:40px;display:inline-flex;align-items:center;justify-content:center;padding:8px 12px;border-radius:8px;font-weight:600;font-size:13px;text-decoration:none}
    .lead-actions .call{background:#0f766e;color:#fff}
    .lead-actions .wa{background:#ecfdf5;color:#047857;border:1px solid #a7f3d0}
    .lead-line{margin-top:6px;font-size:13px;line-height:1.45}
    @media(max-width:900px){
      .wrap{padding:12px}
      .top{align-items:flex-start}
      nav{display:flex;flex-wrap:wrap;gap:8px 14px}
      nav a{margin-right:0;padding:4px 0}
      .card{padding:14px}
      .filters{width:100%}
      .filters input[type=search]{max-width:none!important;flex:1 1 100%;min-width:0}
      .filters input[type=month]{width:100%!important;min-width:0}
      .date-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;width:100%;margin:4px 0 0}
      .date-row input[type=date]{width:100%!important;min-width:0;max-width:100%}
      .date-row button{grid-column:1/-1;width:100%;min-height:42px}
      .desk{display:none}
      .mob{display:block}
      .lead{border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:12px;background:#fff}
      .lead-update{display:grid;grid-template-columns:1fr 88px;gap:8px}
      .lead-update button{grid-column:1/-1;min-height:44px;font-size:15px}
      .lead-actions a{flex:1}
      table{font-size:12px}
      th,td{padding:7px 6px}
    }
    @media(min-width:901px){.mob{display:none}}
    </style></head><body><div class="wrap">';
}

function admin_foot(): void
{
    echo '</div></body></html>';
}

function admin_nav(string $active): void
{
    $items = [
        'leads' => ['Leads', 'index.php'],
        'clicks' => ['Clicks', 'index.php?view=clicks'],
        'add' => ['Add client', 'index.php?view=add'],
        'keywords' => ['Keywords', 'keywords.php'],
        'dashboard' => ['Dashboard', 'dashboard.php'],
    ];
    echo '<div class="top"><span class="brand">Doconnect</span><nav>';
    foreach ($items as $key => [$label, $href]) {
        $cls = $key === $active ? ' class="on"' : '';
        echo '<a href="' . h($href) . '"' . $cls . '>' . h($label) . '</a>';
    }
    echo '</nav><a href="index.php?logout=1" class="muted">Log out</a></div>';
}

function admin_login_page(?string $error = null): void
{
    admin_head('Doconnect admin');
    echo '<div class="card" style="max-width:400px;margin:40px auto"><h1>Doconnect admin</h1>';
    echo '<p class="muted">Appointment / callback leads</p><form method="post">';
    echo '<p class="muted">Username</p><input type="text" name="login_user" autocomplete="username" required>';
    echo '<p class="muted">Password</p><input type="password" name="login_pass" autocomplete="current-password" required>';
    echo '<p style="margin-top:14px"><button type="submit">Sign in</button></p>';
    if ($error) {
        echo '<p class="err">' . h($error) . '</p>';
    }
    echo '</form></div>';
    admin_foot();
}

function admin_handle_auth(): void
{
    $cfg = admin_cfg();
    if (isset($_GET['logout'])) {
        unset($_SESSION['doconnect_admin']);
        header('Location: index.php');
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['login_user'], $_POST['login_pass'])) {
        $user = trim((string) $_POST['login_user']);
        $pass = (string) $_POST['login_pass'];
        if (hash_equals((string) ($cfg['admin_user'] ?? ''), $user)) {
            $hash = (string) ($cfg['admin_pass_hash'] ?? '');
            if ($hash !== '' && password_verify($pass, $hash)) {
                session_regenerate_id(true);
                $_SESSION['doconnect_admin'] = true;
                header('Location: index.php');
                exit;
            }
        }
        admin_login_page('Invalid username or password.');
        exit;
    }
}