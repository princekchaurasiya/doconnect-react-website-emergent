-- Run in cPanel → phpMyAdmin → your database → SQL

CREATE TABLE IF NOT EXISTS appointments (
  id CHAR(36) NOT NULL PRIMARY KEY,
  patient_name VARCHAR(120) NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  email VARCHAR(255) DEFAULT NULL,
  location VARCHAR(255) DEFAULT NULL,
  service VARCHAR(255) DEFAULT NULL,
  preferred_date VARCHAR(32) DEFAULT NULL,
  preferred_slot VARCHAR(64) DEFAULT NULL,
  message TEXT DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new',
  created_at DATETIME NOT NULL,
  updated_at DATETIME DEFAULT NULL,
  KEY idx_status (status),
  KEY idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
