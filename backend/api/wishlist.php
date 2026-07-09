<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/helpers.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$db = (new Database())->getConnection();
$sessionId = getSessionId();

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        $stmt = $db->prepare("
            SELECT p.*
            FROM wishlist_items wi
            JOIN products p ON p.id = wi.product_id
            WHERE wi.session_id = :session_id
            ORDER BY wi.created_at DESC
        ");
        $stmt->execute([':session_id' => $sessionId]);
        $items = $stmt->fetchAll();

        foreach ($items as &$item) {
            $item['gallery'] = json_decode($item['gallery'], true) ?? [];
            $item['isNew'] = (bool)$item['is_new'];
            unset($item['is_new'], $item['created_at']);
        }

        jsonResponse(['success' => true, 'data' => $items]);

    case 'POST':
        $data = getJsonInput();
        $error = validateRequired($data, ['product_id']);
        if ($error) {
            jsonResponse(['success' => false, 'message' => $error], 400);
        }

        $existing = $db->prepare("SELECT id FROM wishlist_items WHERE session_id = :session_id AND product_id = :product_id");
        $existing->execute([':session_id' => $sessionId, ':product_id' => $data['product_id']]);

        if (!$existing->fetch()) {
            $stmt = $db->prepare("INSERT INTO wishlist_items (session_id, product_id) VALUES (:session_id, :product_id)");
            $stmt->execute([':session_id' => $sessionId, ':product_id' => $data['product_id']]);
        }

        jsonResponse(['success' => true, 'message' => 'Added to wishlist']);

    case 'DELETE':
        $productId = $_GET['product_id'] ?? null;

        if (!$productId) {
            jsonResponse(['success' => false, 'message' => 'Product ID is required'], 400);
        }

        $stmt = $db->prepare("DELETE FROM wishlist_items WHERE session_id = :session_id AND product_id = :product_id");
        $stmt->execute([':session_id' => $sessionId, ':product_id' => $productId]);

        jsonResponse(['success' => true, 'message' => 'Removed from wishlist']);

    default:
        jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}
