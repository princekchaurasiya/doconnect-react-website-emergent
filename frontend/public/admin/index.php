<?php
declare(strict_types=1);

session_start();

$configPath = dirname(__DIR__) . '/api/config.php';
if (!is_readable($configPath)) {
    http_response_code(503);
    echo '<p>Missing api/config.php — see deploy/CPANEL-FORMS-ADMIN.md</p>';
    exit;
}

/** @var array<string, mixed> $cfg */
$cfg = require $configPath;

function pdo(array $cfg): PDO
{
    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=utf8mb4',
        $cfg['db_host'] ?? 'localhost',
        $cfg['db_name'] ?? ''
    );
    return new PDO($dsn, (string) ($cfg['db_user'] ?? ''), (string) ($cfg['db_pass'] ?? ''), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
}

function h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}

$statuses = ['new', 'contacted', 'scheduled', 'won', 'lost', 'closed', 'spam'];

if (isset($_GET['logout'])) {
    unset($_SESSION['doconnect_admin']);
    header('Location: index.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['login_user'], $_POST['login_pass'])) {
    $user = trim((string) $_POST['login_user']);
    $pass = (string) $_POST['login_pass'];
    $okUser = hash_equals((string) ($cfg['admin_user'] ?? ''), $user);
    $hash = (string) ($cfg['admin_pass_hash'] ?? '');
    if ($okUser && $hash !== '' && password_verify($pass, $hash)) {
        session_regenerate_id(true);
        $_SESSION['doconnect_admin'] = true;
        header('Location: index.php');
        exit;
    }
    $loginError = 'Invalid username or password.';
}

$loggedIn = !empty($_SESSION['doconnect_admin']);

if ($loggedIn && $_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_id'], $_POST['status'])) {
    $id = trim((string) $_POST['update_id']);
    $status = trim((string) $_POST['status']);
    if (in_array($status, $statuses, true) && preg_match('/^[a-f0-9-]{36}$/i', $id)) {
        $db = pdo($cfg);
        $stmt = $db->prepare('UPDATE appointments SET status = :status, updated_at = :u WHERE id = :id');
        $stmt->execute([':status' => $status, ':u' => gmdate('Y-m-d H:i:s'), ':id' => $id]);
    }
    header('Location: index.php');
    exit;
}

$stats = [];
$rows = [];
if ($loggedIn) {
    $db = pdo($cfg);
    foreach ($statuses as $st) {
        $c = $db->prepare('SELECT COUNT(*) FROM appointments WHERE status = ?');
        $c->execute([$st]);
        $stats[$st] = (int) $c->fetchColumn();
    }
    $stats['total'] = array_sum($stats);
    $q = $db->query('SELECT * FROM appointments ORDER BY created_at DESC LIMIT 200');
    $rows = $q ? $q->fetchAll(PDO::FETCH_ASSOC) : [];
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex,nofollow">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Doconnect leads</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #f1f5f9; color: #0f172a; overflow-x: hidden; }
    .wrap { max-width: 1100px; margin: 0 auto; padding: 24px 16px; box-sizing: border-box; }
    .card { background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,.08); max-width: 100%; box-sizing: border-box; }
    h1 { font-size: 1.35rem; margin: 0 0 8px; }
    .stats { display: flex; flex-wrap: wrap; gap: 10px; margin: 16px 0; }
    .pill { background: #ecfdf5; color: #0f766e; padding: 6px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; }
    .leads-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 12px; table-layout: fixed; }
    .leads-table th, .leads-table td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; word-break: break-word; }
    .leads-table th { background: #f8fafc; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #64748b; }
    input, select, button { font: inherit; }
    input[type=text], input[type=password] { width: 100%; padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; box-sizing: border-box; }
    button { background: #0f766e; color: #fff; border: 0; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-weight: 600; }
    .err { color: #b91c1c; font-size: 14px; margin-top: 8px; }
    .top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    a { color: #0f766e; }
    .msg { max-width: 200px; white-space: pre-wrap; word-break: break-word; }
    .status-form { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .status-form select { flex: 1 1 120px; min-width: 0; max-width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 8px; }
    @media (max-width: 768px) {
      .card { padding: 12px; }
      .leads-table thead { display: none; }
      .leads-table, .leads-table tbody, .leads-table tr, .leads-table td { display: block; width: 100%; box-sizing: border-box; }
      .leads-table tr {
        margin-bottom: 14px;
        padding: 12px;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        background: #fafafa;
      }
      .leads-table tr:last-child { margin-bottom: 0; }
      .leads-table td {
        border: 0;
        padding: 8px 0;
        display: grid;
        grid-template-columns: minmax(90px, 38%) 1fr;
        gap: 8px 12px;
        align-items: start;
      }
      .leads-table td::before {
        content: attr(data-label);
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: .04em;
        color: #64748b;
      }
      .leads-table td:last-child { padding-bottom: 0; display: block; }
      .leads-table td:last-child::before { display: block; margin-bottom: 8px; }
      .msg { max-width: none; }
      .status-form { width: 100%; }
      .status-form select { flex: 1 1 auto; }
    }
  </style>
</head>
<body>
<div class="wrap">
<?php if (!$loggedIn): ?>
  <div class="card" style="max-width:400px;margin:40px auto;">
    <h1>Doconnect admin</h1>
    <p style="color:#64748b;font-size:14px;">Appointment / callback leads</p>
    <form method="post">
      <p style="margin:12px 0 6px;font-size:13px;font-weight:600;">Username</p>
      <input type="text" name="login_user" autocomplete="username" required>
      <p style="margin:12px 0 6px;font-size:13px;font-weight:600;">Password</p>
      <input type="password" name="login_pass" autocomplete="current-password" required>
      <p style="margin-top:16px;"><button type="submit">Sign in</button></p>
      <?php if (!empty($loginError)): ?><p class="err"><?= h($loginError) ?></p><?php endif; ?>
    </form>
  </div>
<?php else: ?>
  <div class="top">
    <h1>Leads &amp; appointments</h1>
    <a href="?logout=1">Log out</a>
  </div>
  <div class="stats">
    <span class="pill">Total: <?= (int) $stats['total'] ?></span>
    <?php foreach ($statuses as $st): ?>
      <span class="pill"><?= h(ucfirst($st)) ?>: <?= (int) ($stats[$st] ?? 0) ?></span>
    <?php endforeach; ?>
  </div>
  <div class="card">
    <?php if (count($rows) === 0): ?>
      <p style="color:#64748b;">No submissions yet.</p>
    <?php else: ?>
      <table class="leads-table">
        <thead>
          <tr>
            <th>When (UTC)</th>
            <th>Patient</th>
            <th>Mobile</th>
            <th>Service / area</th>
            <th>Message</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
        <?php foreach ($rows as $r): ?>
          <tr>
            <td data-label="When (UTC)"><?= h((string) $r['created_at']) ?></td>
            <td data-label="Patient"><?= h((string) $r['patient_name']) ?><br><span style="color:#64748b;"><?= h((string) ($r['email'] ?? '')) ?></span></td>
            <td data-label="Mobile"><a href="tel:<?= h(preg_replace('/\D+/', '', (string) $r['mobile'])) ?>"><?= h((string) $r['mobile']) ?></a></td>
            <td data-label="Service / area"><?= h((string) ($r['service'] ?? '')) ?><br><?= h((string) ($r['location'] ?? '')) ?><br><?= h((string) ($r['preferred_date'] ?? '')) ?> <?= h((string) ($r['preferred_slot'] ?? '')) ?></td>
            <td class="msg" data-label="Message"><?= h((string) ($r['message'] ?? '')) ?></td>
            <td data-label="Status">
              <form method="post" class="status-form">
                <input type="hidden" name="update_id" value="<?= h((string) $r['id']) ?>">
                <select name="status">
                  <?php foreach ($statuses as $st): ?>
                    <option value="<?= h($st) ?>" <?= ($r['status'] ?? '') === $st ? 'selected' : '' ?>><?= h(ucfirst($st)) ?></option>
                  <?php endforeach; ?>
                </select>
                <button type="submit" style="padding:6px 10px;font-size:12px;">Save</button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
<?php endif; ?>
</div>
</body>
</html>
