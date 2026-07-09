<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/helpers.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$db = (new Database())->getConnection();

if (isset($_GET['id'])) {
    $stmt = $db->prepare("SELECT * FROM products WHERE id = :id");
    $stmt->execute([':id' => $_GET['id']]);
    $product = $stmt->fetch();

    if (!$product) {
        jsonResponse(['success' => false, 'message' => 'Product not found'], 404);
    }

    $product['gallery'] = json_decode($product['gallery'], true) ?? [];
    $product['isNew'] = (bool)$product['is_new'];
    unset($product['is_new']);

    jsonResponse(['success' => true, 'data' => $product]);
}

$category = $_GET['category'] ?? null;

if ($category) {
    $stmt = $db->prepare("SELECT * FROM products WHERE LOWER(category) = LOWER(:category) ORDER BY created_at DESC");
    $stmt->execute([':category' => $category]);
} else {
    $stmt = $db->query("SELECT * FROM products ORDER BY created_at DESC");
}

$products = $stmt->fetchAll();

foreach ($products as &$product) {
    $product['gallery'] = json_decode($product['gallery'], true) ?? [];
    $product['isNew'] = (bool)$product['is_new'];
    unset($product['is_new']);
}

jsonResponse(['success' => true, 'data' => $products]);
