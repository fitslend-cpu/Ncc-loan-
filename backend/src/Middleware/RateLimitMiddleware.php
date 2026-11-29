<?php

namespace NccLoan\Middleware;

class RateLimitMiddleware
{
    private static array $cache = [];

    public static function handle(int $maxRequests = 60, int $windowSeconds = 60): void
    {
        $ip = self::getClientIp();
        $key = "ratelimit:$ip";
        $now = time();

        // Clean old entries
        self::cleanup($now, $windowSeconds);

        if (!isset(self::$cache[$key])) {
            self::$cache[$key] = ['count' => 0, 'window_start' => $now];
        }

        $entry = &self::$cache[$key];

        // Reset window if expired
        if ($now - $entry['window_start'] >= $windowSeconds) {
            $entry['count'] = 0;
            $entry['window_start'] = $now;
        }

        $entry['count']++;

        // Set headers
        header("X-RateLimit-Limit: $maxRequests");
        header("X-RateLimit-Remaining: " . max(0, $maxRequests - $entry['count']));
        header("X-RateLimit-Reset: " . ($entry['window_start'] + $windowSeconds));

        if ($entry['count'] > $maxRequests) {
            http_response_code(429);
            header('Retry-After: ' . ($entry['window_start'] + $windowSeconds - $now));
            echo json_encode([
                'error' => true,
                'message' => 'Too many requests. Please try again later.',
                'retry_after' => $entry['window_start'] + $windowSeconds - $now
            ]);
            exit;
        }
    }

    private static function getClientIp(): string
    {
        $headers = ['HTTP_CF_CONNECTING_IP', 'HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP', 'REMOTE_ADDR'];
        foreach ($headers as $header) {
            if (!empty($_SERVER[$header])) {
                $ips = explode(',', $_SERVER[$header]);
                return trim($ips[0]);
            }
        }
        return 'unknown';
    }

    private static function cleanup(int $now, int $windowSeconds): void
    {
        foreach (self::$cache as $key => $entry) {
            if ($now - $entry['window_start'] >= $windowSeconds * 2) {
                unset(self::$cache[$key]);
            }
        }
    }
}