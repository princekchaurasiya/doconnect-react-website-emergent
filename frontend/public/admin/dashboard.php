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

admin_head('Dashboard');
admin_nav('dashboard');
echo '<div class="card"><h1>Dashboard</h1>';
echo '<form method="get"><p class="muted">Month</p><input type="month" name="month" value="' . h($month) . '" onchange="this.form.submit()"></form>';
echo '<div class="pills"><span class="pill">Leads: ' . $total . '</span>';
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

echo '<h2>Monthly expenses (saved figures)</h2><table><thead><tr><th>Category</th><th>Amount ₹</th></tr></thead><tbody>';
if (!$expRows) {
    echo '<tr><td colspan="2" class="muted">No expenses saved for this month.</td></tr>';
} else {
    foreach ($expRows as $e) {
        echo '<tr><td>' . h(str_replace('_', ' ', (string) $e['category'])) . '</td><td>' . number_format((int) $e['amount_inr']) . '</td></tr>';
    }
}
echo '</tbody></table><p class="muted">Expenses are entered in the database import / manual SQL — this page does not edit them yet.</p></div>';
admin_foot();