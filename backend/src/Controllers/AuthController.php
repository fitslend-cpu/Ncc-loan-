<?php

namespace NccLoan\Controllers;

use NccLoan\Core\Database;
use NccLoan\Core\Router;
use NccLoan\Exceptions\ValidationException;
use NccLoan\Exceptions\AuthenticationException;
use NccLoan\Exceptions\NotFoundException;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthController
{
    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function register(array $params = []): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $this->validateRegistration($input);

        // Check if email exists
        $existing = $this->db->query('SELECT id FROM users WHERE email = ?', [$input['email']]);
        if (!empty($existing)) {
            throw new ValidationException('Email already registered', ['email' => 'This email is already in use']);
        }

        // Check if phone exists
        $existing = $this->db->query('SELECT id FROM users WHERE phone = ?', [$input['phone']]);
        if (!empty($existing)) {
            throw new ValidationException('Phone number already registered', ['phone' => 'This phone number is already in use']);
        }

        // Hash password
        $passwordHash = password_hash($input['password'], PASSWORD_BCRYPT);

        // Generate verification tokens
        $emailToken = bin2hex(random_bytes(32));
        $phoneToken = sprintf('%06d', random_int(0, 999999));

        // Insert user
        $this->db->execute(
            'INSERT INTO users (first_name, last_name, email, phone, password_hash, email_verification_token, phone_verification_code, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $input['first_name'],
                $input['last_name'],
                $input['email'],
                $input['phone'],
                $passwordHash,
                $emailToken,
                $phoneToken,
                'pending_verification'
            ]
        );

        $userId = $this->db->lastInsertId();

        // TODO: Send verification email and SMS
        // $this->sendVerificationEmail($input['email'], $emailToken);
        // $this->sendVerificationSms($input['phone'], $phoneToken);

        // Generate JWT token
        $token = $this->generateToken($userId);
        $refreshToken = $this->generateRefreshToken($userId);

        // Store refresh token
        $this->db->execute(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))',
            [$userId, $refreshToken]
        );

        Router::json([
            'message' => 'Registration successful. Please verify your email and phone.',
            'user' => [
                'id' => $userId,
                'first_name' => $input['first_name'],
                'last_name' => $input['last_name'],
                'email' => $input['email'],
                'phone' => $input['phone'],
                'email_verified' => false,
                'phone_verified' => false,
            ],
            'access_token' => $token,
            'refresh_token' => $refreshToken,
            'token_type' => 'Bearer',
            'expires_in' => (int)($_ENV['JWT_TTL'] ?? 3600),
        ], 201);
    }

    public function login(array $params = []): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $this->validateLogin($input);

        $user = $this->db->query(
            'SELECT id, first_name, last_name, email, phone, password_hash, status, email_verified_at, phone_verified_at, failed_login_attempts, locked_until FROM users WHERE email = ? OR phone = ?',
            [$input['identifier'], $input['identifier']]
        );

        if (empty($user)) {
            throw new AuthenticationException('Invalid credentials');
        }

        $user = $user[0];

        // Check account lock
        if ($user['locked_until'] && strtotime($user['locked_until']) > time()) {
            throw new AuthenticationException('Account temporarily locked. Try again later.');
        }

        // Verify password
        if (!password_verify($input['password'], $user['password_hash'])) {
            // Increment failed attempts
            $attempts = $user['failed_login_attempts'] + 1;
            $lockedUntil = $attempts >= 5 ? date('Y-m-d H:i:s', strtotime('+15 minutes')) : null;

            $this->db->execute(
                'UPDATE users SET failed_login_attempts = ?, locked_until = ? WHERE id = ?',
                [$attempts, $lockedUntil, $user['id']]
            );

            throw new AuthenticationException('Invalid credentials');
        }

        // Reset failed attempts on successful login
        if ($user['failed_login_attempts'] > 0 || $user['locked_until']) {
            $this->db->execute(
                'UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = ?',
                [$user['id']]
            );
        } else {
            $this->db->execute(
                'UPDATE users SET last_login_at = NOW() WHERE id = ?',
                [$user['id']]
            );
        }

        // Check status
        if ($user['status'] !== 'active' && $user['status'] !== 'pending_verification') {
            throw new AuthenticationException('Account is ' . $user['status']);
        }

        // Generate tokens
        $token = $this->generateToken($user['id']);
        $refreshToken = $this->generateRefreshToken($user['id']);

        // Store refresh token
        $this->db->execute(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))',
            [$user['id'], $refreshToken]
        );

        Router::json([
            'message' => 'Login successful',
            'user' => [
                'id' => $user['id'],
                'first_name' => $user['first_name'],
                'last_name' => $user['last_name'],
                'email' => $user['email'],
                'phone' => $user['phone'],
                'email_verified' => (bool)$user['email_verified_at'],
                'phone_verified' => (bool)$user['phone_verified_at'],
            ],
            'access_token' => $token,
            'refresh_token' => $refreshToken,
            'token_type' => 'Bearer',
            'expires_in' => (int)($_ENV['JWT_TTL'] ?? 3600),
        ]);
    }

    public function refresh(array $params = []): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($input['refresh_token'])) {
            throw new ValidationException('Refresh token required', ['refresh_token' => 'Refresh token is required']);
        }

        $tokenRecord = $this->db->query(
            'SELECT rt.*, u.id, u.status FROM refresh_tokens rt JOIN users u ON rt.user_id = u.id WHERE rt.token = ? AND rt.expires_at > NOW()',
            [$input['refresh_token']]
        );

        if (empty($tokenRecord)) {
            throw new AuthenticationException('Invalid or expired refresh token');
        }

        $tokenRecord = $tokenRecord[0];

        if ($tokenRecord['status'] !== 'active') {
            throw new AuthenticationException('Account is ' . $tokenRecord['status']);
        }

        // Revoke old refresh token
        $this->db->execute('DELETE FROM refresh_tokens WHERE token = ?', [$input['refresh_token']]);

        // Generate new tokens
        $newToken = $this->generateToken($tokenRecord['user_id']);
        $newRefreshToken = $this->generateRefreshToken($tokenRecord['user_id']);

        // Store new refresh token
        $this->db->execute(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))',
            [$tokenRecord['user_id'], $newRefreshToken]
        );

        Router::json([
            'access_token' => $newToken,
            'refresh_token' => $newRefreshToken,
            'token_type' => 'Bearer',
            'expires_in' => (int)($_ENV['JWT_TTL'] ?? 3600),
        ]);
    }

    public function me(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();

        if (!$user) {
            throw new AuthenticationException('User not authenticated');
        }

        // Get additional user info
        $userDetails = $this->db->query(
            'SELECT id, first_name, last_name, email, phone, date_of_birth, gender, address, city, state, bvn, bvn_verified_at, email_verified_at, phone_verified_at, status, created_at FROM users WHERE id = ?',
            [$user['id']]
        );

        Router::json([
            'user' => $userDetails[0] ?? $user,
        ]);
    }

    public function updateProfile(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $allowedFields = ['first_name', 'last_name', 'date_of_birth', 'gender', 'address', 'city', 'state'];
        $updates = [];
        $values = [];

        foreach ($allowedFields as $field) {
            if (isset($input[$field])) {
                $updates[] = "$field = ?";
                $values[] = $input[$field];
            }
        }

        if (empty($updates)) {
            throw new ValidationException('No valid fields to update');
        }

        $values[] = $user['id'];
        $this->db->execute(
            'UPDATE users SET ' . implode(', ', $updates) . ' WHERE id = ?',
            $values
        );

        Router::json(['message' => 'Profile updated successfully']);
    }

    public function changePassword(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $this->validatePasswordChange($input);

        $userRecord = $this->db->query('SELECT password_hash FROM users WHERE id = ?', [$user['id']]);
        if (empty($userRecord)) {
            throw new NotFoundException('User not found');
        }

        if (!password_verify($input['current_password'], $userRecord[0]['password_hash'])) {
            throw new ValidationException('Current password is incorrect', ['current_password' => 'Current password is incorrect']);
        }

        $newHash = password_hash($input['new_password'], PASSWORD_BCRYPT);
        $this->db->execute('UPDATE users SET password_hash = ? WHERE id = ?', [$newHash, $user['id']]);

        // Revoke all refresh tokens
        $this->db->execute('DELETE FROM refresh_tokens WHERE user_id = ?', [$user['id']]);

        Router::json(['message' => 'Password changed successfully. Please login again.']);
    }

    public function forgotPassword(array $params = []): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($input['email']) && empty($input['phone'])) {
            throw new ValidationException('Email or phone required', ['identifier' => 'Email or phone is required']);
        }

        $where = [];
        $values = [];

        if (!empty($input['email'])) {
            $where[] = 'email = ?';
            $values[] = $input['email'];
        }
        if (!empty($input['phone'])) {
            $where[] = 'phone = ?';
            $values[] = $input['phone'];
        }

        $user = $this->db->query('SELECT id, email, phone FROM users WHERE ' . implode(' OR ', $where), $values);

        if (empty($user)) {
            // Don't reveal if user exists
            Router::json(['message' => 'If the account exists, a reset link has been sent']);
            return;
        }

        $user = $user[0];
        $resetToken = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', strtotime('+1 hour'));

        $this->db->execute(
            'UPDATE users SET password_reset_token = ?, password_reset_expires = ? WHERE id = ?',
            [$resetToken, $expiresAt, $user['id']]
        );

        // TODO: Send reset email/SMS
        // $this->sendPasswordReset($user['email'] ?? $user['phone'], $resetToken);

        Router::json(['message' => 'If the account exists, a reset link has been sent']);
    }

    public function resetPassword(array $params = []): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $this->validatePasswordReset($input);

        $user = $this->db->query(
            'SELECT id FROM users WHERE password_reset_token = ? AND password_reset_expires > NOW()',
            [$input['token']]
        );

        if (empty($user)) {
            throw new ValidationException('Invalid or expired reset token', ['token' => 'Invalid or expired reset token']);
        }

        $user = $user[0];
        $newHash = password_hash($input['password'], PASSWORD_BCRYPT);

        $this->db->execute(
            'UPDATE users SET password_hash = ?, password_reset_token = NULL, password_reset_expires = NULL WHERE id = ?',
            [$newHash, $user['id']]
        );

        // Revoke all refresh tokens
        $this->db->execute('DELETE FROM refresh_tokens WHERE user_id = ?', [$user['id']]);

        Router::json(['message' => 'Password reset successful. Please login with your new password.']);
    }

    public function verifyEmail(array $params = []): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($input['token'])) {
            throw new ValidationException('Verification token required', ['token' => 'Token is required']);
        }

        $user = $this->db->query(
            'SELECT id FROM users WHERE email_verification_token = ?',
            [$input['token']]
        );

        if (empty($user)) {
            throw new ValidationException('Invalid verification token', ['token' => 'Invalid verification token']);
        }

        $this->db->execute(
            'UPDATE users SET email_verified_at = NOW(), email_verification_token = NULL WHERE id = ?',
            [$user[0]['id']]
        );

        Router::json(['message' => 'Email verified successfully']);
    }

    public function verifyPhone(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($input['code'])) {
            throw new ValidationException('Verification code required', ['code' => 'Code is required']);
        }

        $userRecord = $this->db->query(
            'SELECT phone_verification_code FROM users WHERE id = ?',
            [$user['id']]
        );

        if (empty($userRecord) || $userRecord[0]['phone_verification_code'] !== $input['code']) {
            throw new ValidationException('Invalid verification code', ['code' => 'Invalid verification code']);
        }

        $this->db->execute(
            'UPDATE users SET phone_verified_at = NOW(), phone_verification_code = NULL WHERE id = ?',
            [$user['id']]
        );

        Router::json(['message' => 'Phone verified successfully']);
    }

    public function resendVerification(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $type = $input['type'] ?? 'email';

        if ($type === 'email') {
            if ($user['email_verified_at']) {
                throw new ValidationException('Email already verified');
            }
            $token = bin2hex(random_bytes(32));
            $this->db->execute('UPDATE users SET email_verification_token = ? WHERE id = ?', [$token, $user['id']]);
            // TODO: Send email
        } elseif ($type === 'phone') {
            if ($user['phone_verified_at']) {
                throw new ValidationException('Phone already verified');
            }
            $code = sprintf('%06d', random_int(0, 999999));
            $this->db->execute('UPDATE users SET phone_verification_code = ? WHERE id = ?', [$code, $user['id']]);
            // TODO: Send SMS
        } else {
            throw new ValidationException('Invalid verification type');
        }

        Router::json(['message' => 'Verification ' . $type . ' sent']);
    }

    public function logout(array $params = []): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();

        if (isset($input['refresh_token'])) {
            $this->db->execute('DELETE FROM refresh_tokens WHERE token = ? AND user_id = ?', [$input['refresh_token'], $user['id']]);
        } else {
            // Revoke all tokens
            $this->db->execute('DELETE FROM refresh_tokens WHERE user_id = ?', [$user['id']]);
        }

        Router::json(['message' => 'Logged out successfully']);
    }

    public function deleteAccount(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($input['password']) || !password_verify($input['password'], $this->db->query('SELECT password_hash FROM users WHERE id = ?', [$user['id']])[0]['password_hash'])) {
            throw new ValidationException('Password confirmation required', ['password' => 'Password is required to delete account']);
        }

        $this->db->beginTransaction();
        try {
            $this->db->execute('DELETE FROM refresh_tokens WHERE user_id = ?', [$user['id']]);
            $this->db->execute('DELETE FROM loans WHERE user_id = ?', [$user['id']]);
            $this->db->execute('DELETE FROM payments WHERE user_id = ?', [$user['id']]);
            $this->db->execute('DELETE FROM documents WHERE user_id = ?', [$user['id']]);
            $this->db->execute('DELETE FROM bank_accounts WHERE user_id = ?', [$user['id']]);
            $this->db->execute('DELETE FROM users WHERE id = ?', [$user['id']]);
            $this->db->commit();
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }

        Router::json(['message' => 'Account deleted successfully']);
    }

    public function contact(array $params = []): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $this->validateContact($input);

        // TODO: Save to database and send email to support
        // $this->db->execute('INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)', [...]);

        Router::json(['message' => 'Message sent successfully. We will get back to you soon.']);
    }

    // Validation methods
    private function validateRegistration(array $input): void
    {
        $errors = [];

        if (empty($input['first_name']) || strlen($input['first_name']) < 2) {
            $errors['first_name'] = 'First name must be at least 2 characters';
        }

        if (empty($input['last_name']) || strlen($input['last_name']) < 2) {
            $errors['last_name'] = 'Last name must be at least 2 characters';
        }

        if (empty($input['email']) || !filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Valid email is required';
        }

        if (empty($input['phone']) || !preg_match('/^(\+234|0)[789][01]\d{8}$/', $input['phone'])) {
            $errors['phone'] = 'Valid Nigerian phone number required (e.g., 08012345678)';
        }

        if (empty($input['password']) || strlen($input['password']) < 8) {
            $errors['password'] = 'Password must be at least 8 characters';
        }

        if (!empty($input['password']) && !preg_match('/[A-Z]/', $input['password'])) {
            $errors['password'] = 'Password must contain at least one uppercase letter';
        }

        if (!empty($input['password']) && !preg_match('/[a-z]/', $input['password'])) {
            $errors['password'] = 'Password must contain at least one lowercase letter';
        }

        if (!empty($input['password']) && !preg_match('/[0-9]/', $input['password'])) {
            $errors['password'] = 'Password must contain at least one number';
        }

        if (empty($input['terms_accepted'])) {
            $errors['terms_accepted'] = 'You must accept the terms and conditions';
        }

        if (!empty($errors)) {
            throw new ValidationException('Registration validation failed', $errors);
        }
    }

    private function validateLogin(array $input): void
    {
        $errors = [];

        if (empty($input['identifier'])) {
            $errors['identifier'] = 'Email or phone is required';
        }

        if (empty($input['password'])) {
            $errors['password'] = 'Password is required';
        }

        if (!empty($errors)) {
            throw new ValidationException('Login validation failed', $errors);
        }
    }

    private function validatePasswordChange(array $input): void
    {
        $errors = [];

        if (empty($input['current_password'])) {
            $errors['current_password'] = 'Current password is required';
        }

        if (empty($input['new_password']) || strlen($input['new_password']) < 8) {
            $errors['new_password'] = 'New password must be at least 8 characters';
        }

        if (empty($input['confirm_password']) || $input['new_password'] !== $input['confirm_password']) {
            $errors['confirm_password'] = 'Passwords do not match';
        }

        if (!empty($errors)) {
            throw new ValidationException('Password change validation failed', $errors);
        }
    }

    private function validatePasswordReset(array $input): void
    {
        $errors = [];

        if (empty($input['token'])) {
            $errors['token'] = 'Reset token is required';
        }

        if (empty($input['password']) || strlen($input['password']) < 8) {
            $errors['password'] = 'Password must be at least 8 characters';
        }

        if (empty($input['confirm_password']) || $input['password'] !== $input['confirm_password']) {
            $errors['confirm_password'] = 'Passwords do not match';
        }

        if (!empty($errors)) {
            throw new ValidationException('Password reset validation failed', $errors);
        }
    }

    private function validateContact(array $input): void
    {
        $errors = [];

        if (empty($input['name']) || strlen($input['name']) < 2) {
            $errors['name'] = 'Name must be at least 2 characters';
        }

        if (empty($input['email']) || !filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Valid email is required';
        }

        if (empty($input['subject'])) {
            $errors['subject'] = 'Subject is required';
        }

        if (empty($input['message']) || strlen($input['message']) < 10) {
            $errors['message'] = 'Message must be at least 10 characters';
        }

        if (!empty($errors)) {
            throw new ValidationException('Contact form validation failed', $errors);
        }
    }

    private function generateToken(int $userId): string
    {
        $payload = [
            'iss' => $_ENV['APP_URL'] ?? 'http://localhost:8000',
            'sub' => $userId,
            'iat' => time(),
            'exp' => time() + (int)($_ENV['JWT_TTL'] ?? 3600),
            'user_id' => $userId,
        ];

        return JWT::encode($payload, $_ENV['JWT_SECRET'], 'HS256');
    }

    private function generateRefreshToken(int $userId): string
    {
        return bin2hex(random_bytes(64));
    }
}