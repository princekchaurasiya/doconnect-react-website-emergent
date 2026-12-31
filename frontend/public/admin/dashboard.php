<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

admin_handle_auth();
admin_require_login();

$db = admin_pdo();
$tz = new DateTimeZone('Asia/Kolkata');
$month = $_GET['month'] ?? (new DateTime('now', $tz))->format('Y-m');
if (!preg_match('/^\d{4}-\d{2}$/', $month)) {
    $month = (new DateTime('now', $tz))->format('Y-m');
}
$start = $month . '-01 00:00:00';
$end = (new DateTime($month . '-01', $tz))->modify('last day of this month 23:59:59')->format('Y-m-d H:i:s');

$leads = $db->prepare('SELECT status, COUNT(*) c, COALESCE(SUM(earned_amount),0) earned FROM appointments WHERE deleted_at IS NULL AND created_at >= ? AND created_at <= ? GROUP BY status');
$leads->execute([$start, $end]);
$by = [];
$earned = 0;
$total = 0;
foreach ($leads->fetchAll(PDO::FETCH_ASSOC) as $r) {
    $by[$r['status']] = (int) $r['c'];
    $total += (int) $r['c'];
    if ($r['status'] === 'won') {
        $earned = (int) $r['earned'];
    }
}

$exp = $db->prepare('SELECT category, amount_inr FROM monthly_expenses WHERE expense_month = ? ORDER BY category');
$exp->execute([$month . '-01']);
$expRows = $exp->fetchAll(PDO::FETCH_ASSOC);
$spend = 0;
foreach ($expRows as $e) {
    $spend += (int) $e['amount_inr'];
}

$expAll = $db->query(
    "SELECT DATE_FORMAT(expense_month,'%Y-%m') AS m,
            SUM(CASE WHEN category='google_ads' THEN amount_inr ELSE 0 END) AS ads,
            SUM(CASE WHEN category='domain' THEN amount_inr ELSE 0 END) AS domain,
            SUM(amount_inr) AS total
     FROM monthly_expenses GROUP BY m ORDER BY m"
)->fetchAll(PDO::FETCH_ASSOC);

$leadMonths = $db->query(
    "SELECT DATE_FORMAT(created_at,'%Y-%m') AS m, COUNT(*) c FROM appointments WHERE deleted_at IS NULL GROUP BY m ORDER BY m"
)->fetchAll(PDO::FETCH_ASSOC);

admin_head('Dashboard');
admin_nav('dashboard');
echo '<div class="card"><h1>Dashboard</h1>';
echo '<p class="muted">Pick a month for lead counts and that month&apos;s expense lines. The table below shows <strong>all imported expense months</strong> (Sep–Dec 2026).</p>';

echo '<div class="pills">';
foreach ($expAll as $row) {
    $m = $row['m'];
    $cls = $m === $month ? 'pill' : 'pill dim';
    echo '<a class="' . $cls . '" href="dashboard.php?month=' . h($m) . '">' . h($m) . ' · spend ₹' . number_format((int) $row['total']) . '</a>';
}
echo '</div>';

echo '<form method="get" style="margin:12px 0"><p class="muted">Month</p><input type="month" name="month" value="' . h($month) . '" onchange="this.form.submit()"></form>';
echo '<div class="pills"><span class="pill">Leads in ' . h($month) . ': ' . $total . '</span>';
foreach (ADMIN_STATUSES as $s) {
    if (!empty($by[$s])) {
        echo '<span class="pill">' . h(admin_status_label($s)) . ': ' . $by[$s] . '</span>';
    }
}
echo '<span class="pill">Earned (won): ₹' . number_format($earned) . '</span>';
echo '<span class="pill">Ad + domain spend: ₹' . number_format($spend) . '</span>';
if ($spend > 0) {
    echo '<span class="pill">Rough net: ₹' . number_format($earned - $spend) . '</span>';
}
echo '</div>';

echo '<h2>All months — Google Ads &amp; domain (imported)</h2><div class="table-scroll"><table><thead><tr><th>Month</th><th>Google Ads ₹</th><th>Domain ₹</th><th>Total spend ₹</th></tr></thead><tbody>';
foreach ($expAll as $row) {
    echo '<tr><td><a href="dashboard.php?month=' . h($row['m']) . '">' . h($row['m']) . '</a></td>';
    echo '<td>' . number_format((int) $row['ads']) . '</td><td>' . number_format((int) $row['domain']) . '</td>';
    echo '<td>' . number_format((int) $row['total']) . '</td></tr>';
}
echo '</tbody></table></div>';

echo '<h2>' . h($month) . ' expense lines</h2><div class="table-scroll"><table><thead><tr><th>Category</th><th>Amount ₹</th></tr></thead><tbody>';
if (!$expRows) {
    echo '<tr><td colspan="2" class="muted">No expense lines for this month.</td></tr>';
} else {
    foreach ($expRows as $e) {
        echo '<tr><td>' . h(str_replace('_', ' ', (string) $e['category'])) . '</td><td>' . number_format((int) $e['amount_inr']) . '</td></tr>';
    }
}
echo '</tbody></table></div>';

echo '<h2>Leads stored by month</h2><div class="table-scroll"><table><thead><tr><th>Month</th><th>Count</th></tr></thead><tbody>';
if (!$leadMonths) {
    echo '<tr><td colspan="2" class="muted">No leads.</td></tr>';
} else {
    foreach ($leadMonths as $row) {
        echo '<tr><td>' . h($row['m']) . '</td><td>' . (int) $row['c'] . '</td></tr>';
    }
}
echo '</tbody></table></div>';
if (count($leadMonths) === 1 && ($leadMonths[0]['m'] ?? '') === '2026-12') {
    echo '<p class="muted">The SQL import you provided contains <strong>only December 2026 leads</strong> (2 Dec – 23 Dec). Older months are not in that file. If you have more months from the old admin, send an export and we can import them.</p>';
}
echo '</div>';
admin_foot();