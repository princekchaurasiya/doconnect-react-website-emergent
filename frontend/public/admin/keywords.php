<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

admin_handle_auth();
admin_require_login();

$db = admin_pdo();
$rows = $db->query(
    "SELECT keyword, keyword_match, COUNT(*) c,
            SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) won,
            SUM(COALESCE(earned_amount,0)) earned
     FROM appointments
     WHERE deleted_at IS NULL AND keyword IS NOT NULL AND keyword <> ''
     GROUP BY keyword, keyword_match
     ORDER BY c DESC
     LIMIT 200"
)->fetchAll(PDO::FETCH_ASSOC);

admin_head('Keywords');
admin_nav('keywords');
echo '<div class="card"><h1>Keywords</h1><p class="muted">Which search terms brought leads (from Google Ads / UTM).</p>';
if (!$rows) {
    echo '<p class="muted">No keywords recorded yet.</p>';
} else {
    echo '<div class="table-scroll"><table><thead><tr><th>Keyword</th><th>Match</th><th>Leads</th><th>Won</th><th>Earned ₹</th></tr></thead><tbody>';
    foreach ($rows as $r) {
        echo '<tr><td class="kw">' . h((string) $r['keyword']) . '</td><td>' . h((string) ($r['keyword_match'] ?? '')) . '</td>';
        echo '<td>' . (int) $r['c'] . '</td><td>' . (int) $r['won'] . '</td><td>' . number_format((int) $r['earned']) . '</td></tr>';
    }
    echo '</tbody></table></div>';
}
echo '</div>';
admin_foot();