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
            SELECT p.*, ci.quantity
            FROM cart_items ci
            JOIN products p ON p.id = ci.product_id
            WHERE ci.session_id = :session_id
            ORDER BY ci.created_at DESC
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

        $check = $db->prepare("SELECT id, quantity FROM cart_items WHERE session_id = :session_id AND product_id = :product_id");
        $check->execute([':session_id' => $sessionId, ':product_id' => $data['product_id']]);
        $existing = $check->fetch();

        if ($existing) {
            $quantity = $data['quantity'] ?? ($existing['quantity'] + 1);
            $stmt = $db->prepare("UPDATE cart_items SET quantity = :quantity WHERE id = :id");
            $stmt->execute([':quantity' => $quantity, ':id' => $existing['id']]);
        } else {
            $quantity = $data['quantity'] ?? 1;
            $stmt = $db->prepare("INSERT INTO cart_items (session_id, product_id, quantity) VALUES (:session_id, :product_id, :quantity)");
            $stmt->execute([':session_id' => $sessionId, ':product_id' => $data['product_id'], ':quantity' => $quantity]);
        }

        jsonResponse(['success' => true, 'message' => 'Item added to cart']);

    case 'DELETE':
        $data = getJsonInput();
        $productId = $data['product_id'] ?? $_GET['product_id'] ?? null;

        if (!$productId) {
            jsonResponse(['success' => false, 'message' => 'Product ID is required'], 400);
        }

        $action = $data['action'] ?? 'remove';

        if ($action === 'clear') {
            $stmt = $db->prepare("DELETE FROM cart_items WHERE session_id = :session_id");
            $stmt->execute([':session_id' => $sessionId]);
            jsonResponse(['success' => true, 'message' => 'Cart cleared']);
        } else {
            if (isset($data['quantity'])) {
                $stmt = $db->prepare("UPDATE cart_items SET quantity = :quantity WHERE session_id = :session_id AND product_id = :product_id");
                $stmt->execute([':quantity' => $data['quantity'], ':session_id' => $sessionId, ':product_id' => $productId]);
                jsonResponse(['success' => true, 'message' => 'Quantity updated']);
            } else {
                $stmt = $db->prepare("DELETE FROM cart_items WHERE session_id = :session_id AND product_id = :product_id");
                $stmt->execute([':session_id' => $sessionId, ':product_id' => $productId]);
                jsonResponse(['success' => true, 'message' => 'Item removed from cart']);
            }
        }

    default:
        jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}
