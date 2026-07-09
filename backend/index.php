<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/config/database.php';

try {
    $db = (new Database())->getConnection();
    $db->query("SELECT 1");

    $stmt = $db->query("SELECT COUNT(*) as count FROM products");
    $productCount = $stmt->fetch()['count'];

    echo json_encode([
        'success' => true,
        'message' => 'Aurum Jewels API is running',
        'database' => 'connected',
        'products' => (int)$productCount,
        'endpoints' => [
            'GET /api/products.php?id={id}' => 'Get all products or single product',
            'GET /api/collections.php?type=signature' => 'Get collections or signature collections',
            'GET /api/gold-rates.php' => 'Get current gold and metal rates',
            'GET /api/cart.php' => 'Get cart items',
            'POST /api/cart.php' => 'Add item to cart',
            'DELETE /api/cart.php' => 'Remove or update cart item',
            'GET /api/wishlist.php' => 'Get wishlist items',
            'POST /api/wishlist.php' => 'Add item to wishlist',
            'DELETE /api/wishlist.php?product_id=X' => 'Remove item from wishlist',
            'POST /api/contact.php' => 'Submit contact form',
            'POST /api/appointment.php' => 'Book appointment',
            'POST /api/newsletter.php' => 'Subscribe to newsletter',
        ]
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Aurum Jewels API is running',
        'database' => 'disconnected',
        'error' => $e->getMessage()
    ]);
}
