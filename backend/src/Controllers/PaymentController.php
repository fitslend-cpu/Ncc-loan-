<?php

namespace NccLoan\Controllers;

use NccLoan\Core\Database;
use NccLoan\Core\Router;
use NccLoan\Exceptions\ValidationException;
use NccLoan\Exceptions\NotFoundException;

class PaymentController
{
    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function initialize(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $errors = [];

        if (empty($input['loan_id']) || !is_numeric($input['loan_id'])) {
            $errors['loan_id'] = 'Valid loan ID required';
        }

        if (empty($input['schedule_id']) || !is_numeric($input['schedule_id'])) {
            $errors['schedule_id'] = 'Valid schedule ID required';
        }

        if (empty($input['gateway']) || !in_array($input['gateway'], ['paystack', 'flutterwave', 'bank_transfer'])) {
            $errors['gateway'] = 'Valid payment gateway required (paystack, flutterwave, bank_transfer)';
        }

        if (!empty($errors)) {
            throw new ValidationException('Payment initialization failed', $errors);
        }

        // Verify loan and schedule belong to user
        $schedule = $this->db->query(
            'SELECT ls.*, l.user_id, l.reference as loan_reference 
             FROM loan_schedules ls 
             JOIN loans l ON ls.loan_id = l.id 
             WHERE ls.id = ? AND l.id = ? AND l.user_id = ? AND ls.status IN ("pending", "overdue")',
            [$input['schedule_id'], $input['loan_id'], $user['id']]
        );

        if (empty($schedule)) {
            throw new NotFoundException('Payment schedule not found');
        }

        $schedule = $schedule[0];

        // Check if payment already exists for this schedule
        $existingPayment = $this->db->query(
            'SELECT id, reference, status FROM payments WHERE schedule_id = ? AND status IN ("pending", "processing", "completed")',
            [$schedule['id']]
        );

        if (!empty($existingPayment)) {
            $payment = $existingPayment[0];
            if ($payment['status'] === 'completed') {
                throw new ValidationException('This installment has already been paid');
            }
            // Return existing pending payment
            Router::json([
                'message' => 'Payment already initialized',
                'payment' => [
                    'id' => $payment['id'],
                    'reference' => $payment['reference'],
                    'amount' => $schedule['amount_due'],
                    // 'payment_url' => $this->getPaymentUrl($payment['reference'], $input['gateway']),
                ],
            ]);
            return;
        }

        // Generate payment reference
        $reference = 'NCCPAY' . date('YmdHis') . strtoupper(bin2hex(random_bytes(3)));

        // Create payment record
        $this->db->execute(
            'INSERT INTO payments (user_id, loan_id, schedule_id, reference, amount, type, status, gateway, metadata) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $user['id'],
                $input['loan_id'],
                $schedule['id'],
                $reference,
                $schedule['amount_due'],
                'repayment',
                'pending',
                $input['gateway'],
                json_encode(['installment_number' => $schedule['installment_number']]),
            ]
        );

        $paymentId = $this->db->lastInsertId();

        // Initialize with gateway
        $paymentUrl = null;
        $accessCode = null;

        try {
            if ($input['gateway'] === 'paystack') {
                $result = $this->initializePaystack($reference, $schedule['amount_due'], $user);
                $paymentUrl = $result['authorization_url'] ?? null;
                $accessCode = $result['access_code'] ?? null;
            } elseif ($input['gateway'] === 'flutterwave') {
                $result = $this->initializeFlutterwave($reference, $schedule['amount_due'], $user);
                $paymentUrl = $result['link'] ?? null;
            }
        } catch (Exception $e) {
            // Log error but don't fail - user can use bank transfer
            error_log("Payment gateway initialization failed: " . $e->getMessage());
        }

        // Update payment with gateway response
        if ($accessCode) {
            $this->db->execute('UPDATE payments SET gateway_reference = ? WHERE id = ?', [$accessCode, $paymentId]);
        }

        Router::json([
            'message' => 'Payment initialized',
            'payment' => [
                'id' => $paymentId,
                'reference' => $reference,
                'amount' => $schedule['amount_due'],
                'installment_number' => $schedule['installment_number'],
                'gateway' => $input['gateway'],
                'payment_url' => $paymentUrl,
                'bank_transfer_details' => $input['gateway'] === 'bank_transfer' ? $this->getBankTransferDetails($reference, $schedule['amount_due']) : null,
            ],
        ]);
    }

    public function verify(array $params = []): void
    {
        $reference = $params['reference'] ?? '';

        if (!$reference) {
            throw new ValidationException('Payment reference required');
        }

        $payment = $this->db->query('SELECT * FROM payments WHERE reference = ?', [$reference]);

        if (empty($payment)) {
            throw new NotFoundException('Payment not found');
        }

        $payment = $payment[0];

        // Verify with gateway
        $verified = false;
        $gatewayResponse = null;

        try {
            if ($payment['gateway'] === 'paystack') {
                $result = $this->verifyPaystack($reference);
                $verified = $result['status'] === true && ($result['data']['status'] ?? '') === 'success';
                $gatewayResponse = $result;
            } elseif ($payment['gateway'] === 'flutterwave') {
                $result = $this->verifyFlutterwave($reference);
                $verified = ($result['status'] ?? '') === 'successful';
                $gatewayResponse = $result;
            }
        } catch (Exception $e) {
            error_log("Payment verification failed: " . $e->getMessage());
        }

        if ($verified && $payment['status'] !== 'completed') {
            $this->db->beginTransaction();
            try {
                // Update payment
                $this->db->execute(
                    'UPDATE payments SET status = "completed", paid_at = NOW(), gateway_response = ? WHERE id = ?',
                    [json_encode($gatewayResponse), $payment['id']]
                );

                // Update schedule
                $this->db->execute(
                    'UPDATE loan_schedules SET status = "paid", amount_paid = amount_due, paid_at = NOW() WHERE id = ?',
                    [$payment['schedule_id']]
                );

                // Check if loan is fully paid
                $remaining = $this->db->query(
                    'SELECT COUNT(*) as count FROM loan_schedules WHERE loan_id = ? AND status IN ("pending", "overdue")',
                    [$payment['loan_id']]
                );

                if ($remaining[0]['count'] == 0) {
                    $this->db->execute('UPDATE loans SET status = "completed", completed_at = NOW() WHERE id = ?', [$payment['loan_id']]);
                } else {
                    // Check for overdue
                    $overdue = $this->db->query(
                        'SELECT COUNT(*) as count FROM loan_schedules WHERE loan_id = ? AND status = "overdue"',
                        [$payment['loan_id']]
                    );
                    if ($overdue[0]['count'] > 0) {
                        $this->db->execute('UPDATE loans SET status = "overdue" WHERE id = ?', [$payment['loan_id']]);
                    } else {
                        $this->db->execute('UPDATE loans SET status = "active" WHERE id = ?', [$payment['loan_id']]);
                    }
                }

                $this->db->commit();
            } catch (Exception $e) {
                $this->db->rollBack();
                throw $e;
            }
        }

        Router::json([
            'verified' => $verified,
            'payment' => [
                'reference' => $payment['reference'],
                'amount' => $payment['amount'],
                'status' => $verified ? 'completed' : $payment['status'],
            ],
        ]);
    }

    public function history(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(50, max(1, (int)($_GET['limit'] ?? 20)));
        $offset = ($page - 1) * $limit;
        $type = $_GET['type'] ?? null;
        $status = $_GET['status'] ?? null;

        $where = ['user_id = ?'];
        $values = [$user['id']];

        if ($type) {
            $where[] = 'type = ?';
            $values[] = $type;
        }

        if ($status) {
            $where[] = 'status = ?';
            $values[] = $status;
        }

        $whereClause = implode(' AND ', $where);

        $payments = $this->db->query(
            "SELECT p.*, l.reference as loan_reference, lp.name as product_name 
             FROM payments p 
             LEFT JOIN loans l ON p.loan_id = l.id 
             LEFT JOIN loan_products lp ON l.product_id = lp.id 
             WHERE $whereClause 
             ORDER BY p.created_at DESC 
             LIMIT $limit OFFSET $offset",
            $values
        );

        $total = $this->db->query(
            "SELECT COUNT(*) as count FROM payments WHERE $whereClause",
            $values
        )[0]['count'];

        Router::json([
            'payments' => $payments,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => (int)$total,
                'pages' => ceil($total / $limit),
            ],
        ]);
    }

    public function paystackWebhook(array $params = []): void
    {
        $payload = file_get_contents('php://input');
        $signature = $_SERVER['HTTP_X_PAYSTACK_SIGNATURE'] ?? '';

        // Verify signature
        $expectedSignature = hash_hmac('sha512', $payload, $_ENV['PAYSTACK_SECRET_KEY'] ?? '');

        if (!hash_equals($expectedSignature, $signature)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid signature']);
            return;
        }

        $event = json_decode($payload, true);

        if ($event['event'] === 'charge.success') {
            $data = $event['data'];
            $reference = $data['reference'];

            $this->processSuccessfulPayment($reference, 'paystack', $data);
        }

        http_response_code(200);
        echo json_encode(['status' => 'success']);
    }

    public function flutterwaveWebhook(array $params = []): void
    {
        $payload = file_get_contents('php://input');
        $signature = $_SERVER['HTTP_VERIF_HASH'] ?? '';

        $expectedHash = $_ENV['FLUTTERWAVE_SECRET_HASH'] ?? '';

        if ($signature !== $expectedHash) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid signature']);
            return;
        }

        $event = json_decode($payload, true);

        if ($event['event'] === 'charge.completed' && ($event['data']['status'] ?? '') === 'successful') {
            $reference = $event['data']['tx_ref'];
            $this->processSuccessfulPayment($reference, 'flutterwave', $event['data']);
        }

        http_response_code(200);
        echo json_encode(['status' => 'success']);
    }

    public function getBanks(array $params = []): void
    {
        // Nigerian banks - static list for frontend
        $banks = [
            ['code' => '044', 'name' => 'Access Bank', 'slug' => 'access-bank'],
            ['code' => '014', 'name' => 'Afribank', 'slug' => 'afribank'],
            ['code' => '023', 'name' => 'Citibank', 'slug' => 'citibank'],
            ['code' => '050', 'name' => 'Ecobank', 'slug' => 'ecobank'],
            ['code' => '040', 'name' => 'Equitorial Trust Bank', 'slug' => 'equitorial-trust-bank'],
            ['code' => '011', 'name' => 'First Bank of Nigeria', 'slug' => 'first-bank-of-nigeria'],
            ['code' => '214', 'name' => 'First City Monument Bank', 'slug' => 'first-city-monument-bank'],
            ['code' => '070', 'name' => 'Fidelity Bank', 'slug' => 'fidelity-bank'],
            ['code' => '058', 'name' => 'Guaranty Trust Bank', 'slug' => 'guaranty-trust-bank'],
            ['code' => '030', 'name' => 'Heritage Bank', 'slug' => 'heritage-bank'],
            ['code' => '082', 'name' => 'Keystone Bank', 'slug' => 'keystone-bank'],
            ['code' => '076', 'name' => 'Polaris Bank', 'slug' => 'polaris-bank'],
            ['code' => '101', 'name' => 'Providus Bank', 'slug' => 'providus-bank'],
            ['code' => '221', 'name' => 'Stanbic IBTC Bank', 'slug' => 'stanbic-ibtc-bank'],
            ['code' => '068', 'name' => 'Standard Chartered Bank', 'slug' => 'standard-chartered-bank'],
            ['code' => '232', 'name' => 'Sterling Bank', 'slug' => 'sterling-bank'],
            ['code' => '100', 'name' => 'Suntrust Bank', 'slug' => 'suntrust-bank'],
            ['code' => '032', 'name' => 'Union Bank of Nigeria', 'slug' => 'union-bank-of-nigeria'],
            ['code' => '033', 'name' => 'United Bank for Africa', 'slug' => 'united-bank-for-africa'],
            ['code' => '215', 'name' => 'Unity Bank', 'slug' => 'unity-bank'],
            ['code' => '035', 'name' => 'Wema Bank', 'slug' => 'wema-bank'],
            ['code' => '057', 'name' => 'Zenith Bank', 'slug' => 'zenith-bank'],
            ['code' => '117', 'name' => 'Kuda Bank', 'slug' => 'kuda-bank'],
            ['code' => '122', 'name' => 'Opay', 'slug' => 'opay'],
            ['code' => '123', 'name' => 'PalmPay', 'slug' => 'palmpay'],
            ['code' => '124', 'name' => 'Moniepoint', 'slug' => 'moniepoint'],
        ];

        Router::json(['banks' => $banks]);
    }

    private function initializePaystack(string $reference, float $amount, array $user): array
    {
        $secretKey = $_ENV['PAYSTACK_SECRET_KEY'] ?? '';

        if (!$secretKey) {
            throw new Exception('Paystack not configured');
        }

        $data = [
            'email' => $user['email'],
            'amount' => (int)($amount * 100), // Paystack uses kobo
            'reference' => $reference,
            'currency' => 'NGN',
            'callback_url' => ($_ENV['FRONTEND_URL'] ?? 'http://localhost:5173') . '/payment/callback?reference=' . $reference,
            'metadata' => [
                'user_id' => $user['id'],
                'reference' => $reference,
            ],
            'channels' => ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
        ];

        $ch = curl_init('https://api.paystack.co/transaction/initialize');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($data),
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $secretKey,
                'Content-Type: application/json',
            ],
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            throw new Exception('Paystack initialization failed: ' . $response);
        }

        return json_decode($response, true)['data'] ?? [];
    }

    private function verifyPaystack(string $reference): array
    {
        $secretKey = $_ENV['PAYSTACK_SECRET_KEY'] ?? '';

        $ch = curl_init('https://api.paystack.co/transaction/verify/' . $reference);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $secretKey,
            ],
        ]);

        $response = curl_exec($ch);
        curl_close($ch);

        return json_decode($response, true) ?? [];
    }

    private function initializeFlutterwave(string $reference, float $amount, array $user): array
    {
        $secretKey = $_ENV['FLUTTERWAVE_SECRET_KEY'] ?? '';

        if (!$secretKey) {
            throw new Exception('Flutterwave not configured');
        }

        $data = [
            'tx_ref' => $reference,
            'amount' => $amount,
            'currency' => 'NGN',
            'redirect_url' => ($_ENV['FRONTEND_URL'] ?? 'http://localhost:5173') . '/payment/callback?reference=' . $reference,
            'customer' => [
                'email' => $user['email'],
                'phonenumber' => $user['phone'],
                'name' => $user['first_name'] . ' ' . $user['last_name'],
            ],
            'customizations' => [
                'title' => 'NCC Loan Repayment',
                'description' => 'Loan installment payment',
                'logo' => ($_ENV['FRONTEND_URL'] ?? 'http://localhost:5173') . '/logo.png',
            ],
            'meta' => [
                'user_id' => $user['id'],
                'reference' => $reference,
            ],
        ];

        $ch = curl_init('https://api.flutterwave.com/v3/payments');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($data),
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $secretKey,
                'Content-Type: application/json',
            ],
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            throw new Exception('Flutterwave initialization failed: ' . $response);
        }

        return json_decode($response, true)['data'] ?? [];
    }

    private function verifyFlutterwave(string $reference): array
    {
        $secretKey = $_ENV['FLUTTERWAVE_SECRET_KEY'] ?? '';

        $ch = curl_init('https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=' . $reference);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer ' . $secretKey,
            ],
        ]);

        $response = curl_exec($ch);
        curl_close($ch);

        return json_decode($response, true) ?? [];
    }

    private function processSuccessfulPayment(string $reference, string $gateway, array $data): void
    {
        $payment = $this->db->query('SELECT * FROM payments WHERE reference = ? AND status != "completed"', [$reference]);

        if (empty($payment)) {
            return; // Already processed or not found
        }

        $payment = $payment[0];

        $this->db->beginTransaction();
        try {
            $this->db->execute(
                'UPDATE payments SET status = "completed", paid_at = NOW(), gateway_response = ? WHERE id = ?',
                [json_encode($data), $payment['id']]
            );

            $this->db->execute(
                'UPDATE loan_schedules SET status = "paid", amount_paid = amount_due, paid_at = NOW() WHERE id = ?',
                [$payment['schedule_id']]
            );

            $remaining = $this->db->query(
                'SELECT COUNT(*) as count FROM loan_schedules WHERE loan_id = ? AND status IN ("pending", "overdue")',
                [$payment['loan_id']]
            );

            if ($remaining[0]['count'] == 0) {
                $this->db->execute('UPDATE loans SET status = "completed", completed_at = NOW() WHERE id = ?', [$payment['loan_id']]);
            } else {
                $overdue = $this->db->query(
                    'SELECT COUNT(*) as count FROM loan_schedules WHERE loan_id = ? AND status = "overdue"',
                    [$payment['loan_id']]
                );
                if ($overdue[0]['count'] > 0) {
                    $this->db->execute('UPDATE loans SET status = "overdue" WHERE id = ?', [$payment['loan_id']]);
                } else {
                    $this->db->execute('UPDATE loans SET status = "active" WHERE id = ?', [$payment['loan_id']]);
                }
            }

            $this->db->commit();
        } catch (Exception $e) {
            $this->db->rollBack();
            error_log("Payment processing failed: " . $e->getMessage());
        }
    }

    private function getBankTransferDetails(string $reference, float $amount): array
    {
        // Virtual account details for bank transfer
        // In production, generate virtual account via Paystack/Flutterwave
        return [
            'bank_name' => 'NCC Loan Virtual Account (Provided by Paystack/Flutterwave)',
            'account_number' => 'Generated per transaction',
            'account_name' => 'NCC Loan Customer',
            'reference' => $reference,
            'amount' => $amount,
            'note' => 'Use the payment reference as narration. Virtual account details will be displayed on the payment page.',
        ];
    }
}