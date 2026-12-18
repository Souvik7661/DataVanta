-- DataVanta MySQL Schema Initialization Script
-- Creates the separate Admin-only registry database (`datavanta_admin`).
-- Dedicated per-employee databases (`emp_work_<id>`) are created automatically
-- when each new employee registers via Sign In.

CREATE DATABASE IF NOT EXISTS `datavanta_admin`;
USE `datavanta_admin`;

CREATE TABLE IF NOT EXISTS `employees` (
    `employee_id` VARCHAR(50) PRIMARY KEY,
    `employee_name` VARCHAR(150) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `workspace_db` VARCHAR(64) NOT NULL UNIQUE,
    `role` VARCHAR(30) NOT NULL DEFAULT 'employee',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE VIEW `total_employees_summary` AS
SELECT
    COUNT(*) AS total_employees,
    MAX(created_at) AS latest_registered_at
FROM `employees`;

SHOW DATABASES;
SELECT * FROM `employees`;
