<?php
/**
 * Copy to config.php on the server (same folder). Do not commit config.php.
 * cPanel → MySQL → create database + user, then run deploy/cpanel-appointments.sql
 */
return [
    'db_host' => 'localhost',
    'db_name' => 'YOUR_CPANEL_DB_NAME',
    'db_user' => 'YOUR_CPANEL_DB_USER',
    'db_pass' => 'YOUR_CPANEL_DB_PASSWORD',

    // Admin login for /admin/ (generate hash: php -r "echo password_hash('YourPassword', PASSWORD_DEFAULT);")
    'admin_user' => 'admin',
    'admin_pass_hash' => '$2y$10$REPLACE_WITH_password_hash_OUTPUT',

    // Optional: email on new lead — string, comma-separated, or array (leave '' to skip)
    'notify_email' => ['you@example.com'],
];
