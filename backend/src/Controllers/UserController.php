<?php

namespace NccLoan\Controllers;

use NccLoan\Core\Database;
use NccLoan\Core\Router;
use NccLoan\Exceptions\ValidationException;
use NccLoan\Exceptions\NotFoundException;

class UserController
{
    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function dashboard(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();

        // Get user's loan summary
        $loans = $this->db->query(
            'SELECT 
                COUNT(*) as total_loans,
                SUM(CASE WHEN status = "active" THEN 1 ELSE 0 END) as active_loans,
                SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as completed_loans,
                SUM(CASE WHEN status = "overdue" THEN 1 ELSE 0 END) as overdue_loans,
                SUM(CASE WHEN status IN ("pending", "approved") THEN 1 ELSE 0 END) as pending_loans,
                COALESCE(SUM(CASE WHEN status IN ("active", "overdue") THEN total_repayable - amount_paid ELSE 0 END), 0) as outstanding_balance
             FROM loans WHERE user_id = ?',
            [$user['id']]
        );

        // Get recent loans
        $recentLoans = $this->db->query(
            'SELECT l.*, lp.name as product_name FROM loans l JOIN loan_products lp ON l.product_id = lp.id WHERE l.user_id = ? ORDER BY l.created_at DESC LIMIT 5',
            [$user['id']]
        );

        // Get upcoming payments
        $upcomingPayments = $this->db->query(
            'SELECT ls.*, l.reference, lp.name as product_name 
             FROM loan_schedules ls 
             JOIN loans l ON ls.loan_id = l.id 
             JOIN loan_products lp ON l.product_id = lp.id 
             WHERE l.user_id = ? AND ls.status IN ("pending", "overdue") 
             ORDER BY ls.due_date LIMIT 5',
            [$user['id']]
        );

        // Get credit score (placeholder)
        $creditScore = $this->calculateCreditScore($user['id']);

        Router::json([
            'summary' => $loans[0] ?? [],
            'recent_loans' => $recentLoans,
            'upcoming_payments' => $upcomingPayments,
            'credit_score' => $creditScore,
            'verification_status' => [
                'email' => (bool)($this->db->query('SELECT email_verified_at FROM users WHERE id = ?', [$user['id']])[0]['email_verified_at'] ?? false),
                'phone' => (bool)($this->db->query('SELECT phone_verified_at FROM users WHERE id = ?', [$user['id']])[0]['phone_verified_at'] ?? false),
                'bvn' => (bool)($this->db->query('SELECT bvn_verified_at FROM users WHERE id = ?', [$user['id']])[0]['bvn_verified_at'] ?? false),
            ],
        ]);
    }

    public function profile(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();

        $profile = $this->db->query(
            'SELECT id, first_name, last_name, email, phone, date_of_birth, gender, address, city, state, bvn, bvn_verified_at, email_verified_at, phone_verified_at, status, created_at FROM users WHERE id = ?',
            [$user['id']]
        );

        Router::json(['profile' => $profile[0] ?? []]);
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

    public function getDocuments(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();

        $documents = $this->db->query(
            'SELECT * FROM documents WHERE user_id = ? ORDER BY created_at DESC',
            [$user['id']]
        );

        Router::json(['documents' => $documents]);
    }

    public function uploadDocument(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();

        // Handle file upload
        if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
            throw new ValidationException('File upload failed', ['file' => 'No file uploaded or upload error']);
        }

        $file = $_FILES['file'];
        $type = $_POST['type'] ?? 'other';
        $description = $_POST['description'] ?? '';

        // Validate file type
        $allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if (!in_array($mimeType, $allowedTypes)) {
            throw new ValidationException('Invalid file type. Only JPG, PNG, and PDF allowed');
        }

        // Validate file size (5MB)
        $maxSize = (int)($_ENV['UPLOAD_MAX_SIZE'] ?? 5242880);
        if ($file['size'] > $maxSize) {
            throw new ValidationException('File too large. Maximum 5MB allowed');
        }

        // Generate filename
        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = 'doc_' . $user['id'] . '_' . $type . '_' . time() . '.' . $extension;
        $uploadPath = __DIR__ . '/../../storage/uploads/documents/';

        if (!is_dir($uploadPath)) {
            mkdir($uploadPath, 0755, true);
        }

        $destination = $uploadPath . $filename;

        if (!move_uploaded_file($file['tmp_name'], $destination)) {
            throw new ValidationException('Failed to save file');
        }

        // Save to database
        $this->db->execute(
            'INSERT INTO documents (user_id, type, filename, original_name, mime_type, size, description, path) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [$user['id'], $type, $filename, $file['name'], $mimeType, $file['size'], $description, $destination]
        );

        $docId = $this->db->lastInsertId();

        Router::json([
            'message' => 'Document uploaded successfully',
            'document' => [
                'id' => $docId,
                'type' => $type,
                'filename' => $filename,
                'original_name' => $file['name'],
                'size' => $file['size'],
            ],
        ], 201);
    }

    public function deleteDocument(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $docId = $params['id'] ?? 0;

        $doc = $this->db->query('SELECT * FROM documents WHERE id = ? AND user_id = ?', [$docId, $user['id']]);
        if (empty($doc)) {
            throw new NotFoundException('Document not found');
        }

        $doc = $doc[0];

        // Delete file
        if (file_exists($doc['path'])) {
            unlink($doc['path']);
        }

        // Delete from database
        $this->db->execute('DELETE FROM documents WHERE id = ?', [$docId]);

        Router::json(['message' => 'Document deleted successfully']);
    }

    public function verifyBvn(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();

        $userRecord = $this->db->query('SELECT bvn, bvn_verified_at FROM users WHERE id = ?', [$user['id']]);

        Router::json([
            'bvn' => $userRecord[0]['bvn'] ?? null,
            'verified' => (bool)$userRecord[0]['bvn_verified_at'],
            'verified_at' => $userRecord[0]['bvn_verified_at'],
        ]);
    }

    public function submitBvnVerification(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        if (empty($input['bvn']) || !preg_match('/^\d{11}$/', $input['bvn'])) {
            throw new ValidationException('Valid 11-digit BVN required', ['bvn' => 'BVN must be 11 digits']);
        }

        // Check if BVN already used by another user
        $existing = $this->db->query('SELECT id FROM users WHERE bvn = ? AND id != ?', [$input['bvn'], $user['id']]);
        if (!empty($existing)) {
            throw new ValidationException('BVN already registered', ['bvn' => 'This BVN is already linked to another account']);
        }

        // TODO: Verify BVN with credit bureau (CRC/FirstCentral)
        // $verification = $this->verifyBvnWithBureau($input['bvn'], $user);

        // For now, simulate verification
        $verified = true; // $verification['verified'] ?? false;

        if ($verified) {
            $this->db->execute(
                'UPDATE users SET bvn = ?, bvn_verified_at = NOW() WHERE id = ?',
                [$input['bvn'], $user['id']]
            );

            Router::json(['message' => 'BVN verified successfully', 'verified' => true]);
        } else {
            throw new ValidationException('BVN verification failed', ['bvn' => 'Unable to verify BVN. Please check and try again.']);
        }
    }

    public function getBankAccounts(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();

        $accounts = $this->db->query(
            'SELECT * FROM bank_accounts WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
            [$user['id']]
        );

        Router::json(['accounts' => $accounts]);
    }

    public function addBankAccount(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $this->validateBankAccount($input);

        // Verify account with Paystack/Flutterwave
        // $verification = $this->verifyBankAccount($input['account_number'], $input['bank_code']);

        // For demo, simulate verification
        $accountName = 'John Doe'; // $verification['account_name'] ?? 'Unknown';

        // If this is the first account, make it default
        $isDefault = $this->db->query('SELECT COUNT(*) as count FROM bank_accounts WHERE user_id = ?', [$user['id']])[0]['count'] == 0;

        // If setting as default, unset others
        if ($isDefault || ($input['is_default'] ?? false)) {
            $this->db->execute('UPDATE bank_accounts SET is_default = 0 WHERE user_id = ?', [$user['id']]);
        }

        $this->db->execute(
            'INSERT INTO bank_accounts (user_id, bank_name, bank_code, account_number, account_name, is_default) VALUES (?, ?, ?, ?, ?, ?)',
            [$user['id'], $input['bank_name'], $input['bank_code'], $input['account_number'], $accountName, $isDefault ? 1 : 0]
        );

        $accountId = $this->db->lastInsertId();

        Router::json([
            'message' => 'Bank account added successfully',
            'account' => [
                'id' => $accountId,
                'bank_name' => $input['bank_name'],
                'account_number' => $input['account_number'],
                'account_name' => $accountName,
                'is_default' => $isDefault,
            ],
        ], 201);
    }

    public function removeBankAccount(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $accountId = $params['id'] ?? 0;

        $account = $this->db->query('SELECT * FROM bank_accounts WHERE id = ? AND user_id = ?', [$accountId, $user['id']]);
        if (empty($account)) {
            throw new NotFoundException('Bank account not found');
        }

        $wasDefault = $account[0]['is_default'];

        $this->db->execute('DELETE FROM bank_accounts WHERE id = ?', [$accountId]);

        // If deleted account was default, make another default
        if ($wasDefault) {
            $nextAccount = $this->db->query('SELECT id FROM bank_accounts WHERE user_id = ? ORDER BY created_at LIMIT 1', [$user['id']]);
            if (!empty($nextAccount)) {
                $this->db->execute('UPDATE bank_accounts SET is_default = 1 WHERE id = ?', [$nextAccount[0]['id']]);
            }
        }

        Router::json(['message' => 'Bank account removed successfully']);
    }

    public function setDefaultBankAccount(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $accountId = $params['id'] ?? 0;

        $account = $this->db->query('SELECT id FROM bank_accounts WHERE id = ? AND user_id = ?', [$accountId, $user['id']]);
        if (empty($account)) {
            throw new NotFoundException('Bank account not found');
        }

        $this->db->execute('UPDATE bank_accounts SET is_default = 0 WHERE user_id = ?', [$user['id']]);
        $this->db->execute('UPDATE bank_accounts SET is_default = 1 WHERE id = ?', [$accountId]);

        Router::json(['message' => 'Default bank account updated']);
    }

    private function validateBankAccount(array $input): void
    {
        $errors = [];

        if (empty($input['bank_name'])) {
            $errors['bank_name'] = 'Bank name is required';
        }

        if (empty($input['bank_code'])) {
            $errors['bank_code'] = 'Bank code is required';
        }

        if (empty($input['account_number']) || !preg_match('/^\d{10}$/', $input['account_number'])) {
            $errors['account_number'] = 'Valid 10-digit account number required';
        }

        if (!empty($errors)) {
            throw new ValidationException('Bank account validation failed', $errors);
        }
    }

    private function calculateCreditScore(int $userId): array
    {
        // Simplified credit score calculation
        // In production, integrate with credit bureaus (CRC, FirstCentral)

        $loans = $this->db->query(
            'SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = "overdue" THEN 1 ELSE 0 END) as overdue,
                SUM(CASE WHEN status = "defaulted" THEN 1 ELSE 0 END) as defaulted,
                AVG(DATEDIFF(COALESCE(paid_at, due_date), due_date)) as avg_days_late
             FROM loans l
             JOIN loan_schedules ls ON l.id = ls.loan_id
             WHERE l.user_id = ?',
            [$userId]
        );

        $data = $loans[0] ?? [];
        $score = 300; // Base score

        if ($data['total'] > 0) {
            $completedRatio = $data['completed'] / $data['total'];
            $score += $completedRatio * 200; // Up to 200 points for completion rate

            if ($data['overdue'] > 0) {
                $score -= min(100, $data['overdue'] * 20);
            }

            if ($data['defaulted'] > 0) {
                $score -= min(150, $data['defaulted'] * 50);
            }

            if ($data['avg_days_late'] > 0) {
                $score -= min(50, $data['avg_days_late'] * 5);
            }
        }

        $score = max(300, min(850, (int)$score));

        $rating = match (true) {
            $score >= 750 => 'Excellent',
            $score >= 700 => 'Good',
            $score >= 650 => 'Fair',
            $score >= 600 => 'Poor',
            default => 'Very Poor',
        };

        return [
            'score' => $score,
            'rating' => $rating,
            'factors' => [
                'payment_history' => $data['completed'] ?? 0,
                'overdue_count' => $data['overdue'] ?? 0,
                'default_count' => $data['defaulted'] ?? 0,
            ],
        ];
    }
}