<?php

/**
 * Aurum Jewels - Database Setup Script
 * 
 * Run this script once to create the database, tables, and seed data.
 * Usage: php setup.php
 * Or visit: http://localhost/jewellery-website/backend/setup.php
 */

echo "=== Aurum Jewels Database Setup ===\n\n";

$host = 'localhost';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host={$host};charset=utf8mb4", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
    echo "[OK] Connected to MySQL\n";

    $pdo->exec("CREATE DATABASE IF NOT EXISTS `aurum_jewels` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    echo "[OK] Database 'aurum_jewels' created or already exists\n";

    $pdo->exec("USE `aurum_jewels`");

    $sql = file_get_contents(__DIR__ . '/database/schema.sql');
    $pdo->exec($sql);
    echo "[OK] Tables created and seed data inserted\n";

    echo "\n=== Setup Complete ===\n";
    echo "Database: aurum_jewels\n";
    echo "Tables created: products, collections, signature_collections, contact_messages, appointments, newsletter_subscribers, cart_items, wishlist_items, gold_rates\n";
    echo "Seed products: 8\n";
    echo "Seed collections: 8\n";
    echo "Seed gold rates: 5\n\n";

} catch (PDOException $e) {
    echo "[ERROR] " . $e->getMessage() . "\n";
    exit(1);
}
