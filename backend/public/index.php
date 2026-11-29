<?php

/**
 * NCC Loan - API Entry Point
 * Nigerian Loan Platform Backend
 */

require_once __DIR__ . '/../vendor/autoload.php';

use Dotenv\Dotenv;
use NccLoan\Core\Router;
use NccLoan\Core\Database;
use NccLoan\Middleware\CorsMiddleware;
use NccLoan\Middleware\RateLimitMiddleware;
use NccLoan\Middleware\AuthMiddleware;

// Load environment variables
$dotenv = Dotenv::createImmutable(__DIR__ . '/..');
$dotenv->load();

// Set headers
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: ' . ($_ENV['FRONTEND_URL'] ?? 'http://localhost:5173'));
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Initialize database
try {
    Database::getInstance();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed', 'message' => $e->getMessage()]);
    exit;
}

// Apply global middleware
CorsMiddleware::handle();
RateLimitMiddleware::handle($_ENV['RATE_LIMIT_API'] ?? 60);

// Route the request
$router = new Router();
$router->dispatch();