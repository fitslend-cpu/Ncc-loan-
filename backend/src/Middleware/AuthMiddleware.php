<?php

namespace NccLoan\Middleware;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use NccLoan\Core\Database;
use NccLoan\Exceptions\AuthenticationException;

class AuthMiddleware
{
    public function handle(): bool
    {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';

        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            throw new AuthenticationException('Authorization token required');
        }

        $token = substr($authHeader, 7);

        try {
            $decoded = JWT::decode($token, new Key($_ENV['JWT_SECRET'], 'HS256'));
            $userId = $decoded->sub ?? $decoded->user_id ?? null;

            if (!$userId) {
                throw new AuthenticationException('Invalid token payload');
            }

            // Verify user exists and is active
            $db = Database::getInstance();
            $user = $db->query(
                'SELECT id, email, phone, status, email_verified_at, phone_verified_at FROM users WHERE id = ?',
                [$userId]
            );

            if (empty($user)) {
                throw new AuthenticationException('User not found');
            }

            $user = $user[0];

            if ($user['status'] !== 'active') {
                throw new AuthenticationException('Account is ' . $user['status']);
            }

            // Attach user to request
            $_REQUEST['auth_user'] = $user;
            $_SERVER['AUTH_USER'] = $user;

            return true;
        } catch (\Firebase\JWT\ExpiredException $e) {
            throw new AuthenticationException('Token has expired');
        } catch (\Firebase\JWT\SignatureInvalidException $e) {
            throw new AuthenticationException('Invalid token signature');
        } catch (\Firebase\JWT\BeforeValidException $e) {
            throw new AuthenticationException('Token not yet valid');
        } catch (Exception $e) {
            throw new AuthenticationException('Invalid token: ' . $e->getMessage());
        }
    }

    public static function getUser(): ?array
    {
        return $_SERVER['AUTH_USER'] ?? $_REQUEST['auth_user'] ?? null;
    }

    public static function userId(): ?int
    {
        $user = self::getUser();
        return $user['id'] ?? null;
    }
}