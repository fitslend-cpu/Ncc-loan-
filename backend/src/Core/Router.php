<?php

namespace NccLoan\Core;

use NccLoan\Controllers\AuthController;
use NccLoan\Controllers\LoanController;
use NccLoan\Controllers\UserController;
use NccLoan\Controllers\PaymentController;
use NccLoan\Middleware\AuthMiddleware;

class Router
{
    private array $routes = [];
    private string $method;
    private string $uri;
    private array $params = [];

    public function __construct()
    {
        $this->method = $_SERVER['REQUEST_METHOD'];
        $this->uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        $this->registerRoutes();
    }

    private function registerRoutes(): void
    {
        // Health check
        $this->get('/api/health', fn() => $this->json(['status' => 'ok', 'service' => 'NCC Loan API']));

        // Authentication routes
        $this->post('/api/auth/register', [AuthController::class, 'register']);
        $this->post('/api/auth/login', [AuthController::class, 'login']);
        $this->post('/api/auth/refresh', [AuthController::class, 'refresh']);
        $this->post('/api/auth/forgot-password', [AuthController::class, 'forgotPassword']);
        $this->post('/api/auth/reset-password', [AuthController::class, 'resetPassword']);
        $this->post('/api/auth/verify-email', [AuthController::class, 'verifyEmail']);
        $this->post('/api/auth/verify-phone', [AuthController::class, 'verifyPhone']);
        $this->post('/api/auth/resend-verification', [AuthController::class, 'resendVerification']);

        // Protected auth routes
        $this->group('/api/auth', ['middleware' => [AuthMiddleware::class]], function () {
            $this->get('/me', [AuthController::class, 'me']);
            $this->put('/profile', [AuthController::class, 'updateProfile']);
            $this->put('/password', [AuthController::class, 'changePassword']);
            $this->post('/logout', [AuthController::class, 'logout']);
            $this->delete('/account', [AuthController::class, 'deleteAccount']);
        });

        // User routes
        $this->group('/api/user', ['middleware' => [AuthMiddleware::class]], function () {
            $this->get('/dashboard', [UserController::class, 'dashboard']);
            $this->get('/profile', [UserController::class, 'profile']);
            $this->put('/profile', [UserController::class, 'updateProfile']);
            $this->get('/documents', [UserController::class, 'getDocuments']);
            $this->post('/documents', [UserController::class, 'uploadDocument']);
            $this->delete('/documents/{id}', [UserController::class, 'deleteDocument']);
            $this->get('/bvn/verify', [UserController::class, 'verifyBvn']);
            $this->post('/bvn/verify', [UserController::class, 'submitBvnVerification']);
            $this->get('/bank-accounts', [UserController::class, 'getBankAccounts']);
            $this->post('/bank-accounts', [UserController::class, 'addBankAccount']);
            $this->delete('/bank-accounts/{id}', [UserController::class, 'removeBankAccount']);
            $this->put('/bank-accounts/{id}/default', [UserController::class, 'setDefaultBankAccount']);
        });

        // Loan routes
        $this->group('/api/loans', ['middleware' => [AuthMiddleware::class]], function () {
            $this->get('/', [LoanController::class, 'index']);
            $this->get('/products', [LoanController::class, 'getProducts']);
            $this->get('/calculator', [LoanController::class, 'calculate']);
            $this->post('/apply', [LoanController::class, 'apply']);
            $this->get('/{id}', [LoanController::class, 'show']);
            $this->get('/{id}/schedule', [LoanController::class, 'getSchedule']);
            $this->post('/{id}/repay', [LoanController::class, 'repay']);
            $this->post('/{id}/extend', [LoanController::class, 'extend']);
            $this->get('/{id}/statement', [LoanController::class, 'getStatement']);
        });

        // Payment routes
        $this->group('/api/payments', ['middleware' => [AuthMiddleware::class]], function () {
            $this->post('/initialize', [PaymentController::class, 'initialize']);
            $this->get('/verify/{reference}', [PaymentController::class, 'verify']);
            $this->get('/history', [PaymentController::class, 'history']);
            $this->post('/webhook/paystack', [PaymentController::class, 'paystackWebhook']);
            $this->post('/webhook/flutterwave', [PaymentController::class, 'flutterwaveWebhook']);
        });

        // Public routes (no auth required)
        $this->get('/api/loan-products', [LoanController::class, 'getProducts']);
        $this->get('/api/loan-calculator', [LoanController::class, 'calculate']);
        $this->get('/api/banks', [PaymentController::class, 'getBanks']);
        $this->post('/api/contact', [AuthController::class, 'contact']);
    }

    public function get(string $path, callable|array $handler): void
    {
        $this->routes['GET'][$path] = $handler;
    }

    public function post(string $path, callable|array $handler): void
    {
        $this->routes['POST'][$path] = $handler;
    }

    public function put(string $path, callable|array $handler): void
    {
        $this->routes['PUT'][$path] = $handler;
    }

    public function delete(string $path, callable|array $handler): void
    {
        $this->routes['DELETE'][$path] = $handler;
    }

    public function group(string $prefix, array $options, callable $callback): void
    {
        $previousRoutes = $this->routes;
        $this->routes = [];
        $callback();
        $groupRoutes = $this->routes;
        $this->routes = $previousRoutes;

        foreach ($groupRoutes as $method => $routes) {
            foreach ($routes as $path => $handler) {
                $fullPath = $prefix . $path;
                if (!isset($this->routes[$method][$fullPath])) {
                    $this->routes[$method][$fullPath] = ['handler' => $handler, 'middleware' => $options['middleware'] ?? []];
                }
            }
        }
    }

    public function dispatch(): void
    {
        $matchedRoute = $this->matchRoute();

        if (!$matchedRoute) {
            $this->json(['error' => 'Route not found'], 404);
            return;
        }

        [$handler, $routeMiddleware] = $matchedRoute;

        // Run route middleware
        foreach ($routeMiddleware as $middleware) {
            $middlewareInstance = new $middleware();
            $result = $middlewareInstance->handle();
            if ($result !== true) {
                return; // Middleware handled response
            }
        }

        // Execute handler
        try {
            if (is_array($handler)) {
                [$controllerClass, $method] = $handler;
                $controller = new $controllerClass();
                $controller->$method($this->params);
            } else {
                $handler($this->params);
            }
        } catch (Exception $e) {
            $this->handleException($e);
        }
    }

    private function matchRoute(): ?array
    {
        $method = $this->method;
        $uri = $this->uri;

        // Direct match
        if (isset($this->routes[$method][$uri])) {
            $route = $this->routes[$method][$uri];
            if (is_array($route) && isset($route['handler'])) {
                return [$route['handler'], $route['middleware'] ?? []];
            }
            return [$route, []];
        }

        // Pattern match
        foreach ($this->routes[$method] ?? [] as $path => $route) {
            $pattern = $this->pathToRegex($path);
            if (preg_match($pattern, $uri, $matches)) {
                array_shift($matches);
                $this->params = array_combine(
                    array_keys($this->extractParams($path)),
                    $matches
                );
                if (is_array($route) && isset($route['handler'])) {
                    return [$route['handler'], $route['middleware'] ?? []];
                }
                return [$route, []];
            }
        }

        return null;
    }

    private function pathToRegex(string $path): string
    {
        $pattern = preg_replace('/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/', '(?P<$1>[^/]+)', $path);
        return '#^' . $pattern . '$#';
    }

    private function extractParams(string $path): array
    {
        preg_match_all('/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/', $path, $matches);
        return array_flip($matches[1] ?? []);
    }

    private function handleException(Exception $e): void
    {
        $statusCode = 500;
        $message = 'Internal server error';

        if ($e instanceof \NccLoan\Exceptions\ValidationException) {
            $statusCode = 422;
            $message = $e->getMessage();
        } elseif ($e instanceof \NccLoan\Exceptions\AuthenticationException) {
            $statusCode = 401;
            $message = $e->getMessage();
        } elseif ($e instanceof \NccLoan\Exceptions\AuthorizationException) {
            $statusCode = 403;
            $message = $e->getMessage();
        } elseif ($e instanceof \NccLoan\Exceptions\NotFoundException) {
            $statusCode = 404;
            $message = $e->getMessage();
        } elseif (($_ENV['APP_DEBUG'] ?? false) === true) {
            $message = $e->getMessage();
        }

        http_response_code($statusCode);
        $this->json(['error' => true, 'message' => $message]);
    }

    public function json(array $data, int $statusCode = 200): void
    {
        http_response_code($statusCode);
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}