<?php

namespace NccLoan\Controllers;

use NccLoan\Core\Database;
use NccLoan\Core\Router;
use NccLoan\Exceptions\ValidationException;
use NccLoan\Exceptions\NotFoundException;

class LoanController
{
    private Database $db;

    public function __construct()
    {
        $this->db = Database::getInstance();
    }

    public function index(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $status = $_GET['status'] ?? null;
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(50, max(1, (int)($_GET['limit'] ?? 10)));
        $offset = ($page - 1) * $limit;

        $where = ['user_id = ?'];
        $values = [$user['id']];

        if ($status) {
            $where[] = 'status = ?';
            $values[] = $status;
        }

        $whereClause = implode(' AND ', $where);

        $loans = $this->db->query(
            "SELECT l.*, lp.name as product_name, lp.interest_rate, lp.tenure_days 
             FROM loans l 
             JOIN loan_products lp ON l.product_id = lp.id 
             WHERE $whereClause 
             ORDER BY l.created_at DESC 
             LIMIT $limit OFFSET $offset",
            $values
        );

        $total = $this->db->query(
            "SELECT COUNT(*) as count FROM loans WHERE $whereClause",
            $values
        )[0]['count'];

        Router::json([
            'loans' => $loans,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => (int)$total,
                'pages' => ceil($total / $limit),
            ],
        ]);
    }

    public function getProducts(array $params = []): void
    {
        $products = $this->db->query(
            'SELECT * FROM loan_products WHERE status = "active" ORDER BY sort_order, min_amount'
        );

        // Format for frontend
        $formatted = array_map(function ($product) {
            return [
                'id' => $product['id'],
                'name' => $product['name'],
                'slug' => $product['slug'],
                'description' => $product['description'],
                'short_description' => $product['short_description'],
                'min_amount' => (float)$product['min_amount'],
                'max_amount' => (float)$product['max_amount'],
                'interest_rate' => (float)$product['interest_rate'],
                'interest_type' => $product['interest_type'], // flat, reducing
                'tenure_days' => (int)$product['tenure_days'],
                'min_tenure_days' => (int)$product['min_tenure_days'],
                'max_tenure_days' => (int)$product['max_tenure_days'],
                'processing_fee' => (float)$product['processing_fee'],
                'processing_fee_type' => $product['processing_fee_type'], // percentage, fixed
                'late_fee' => (float)$product['late_fee'],
                'late_fee_type' => $product['late_fee_type'],
                'requirements' => json_decode($product['requirements'] ?? '[]', true),
                'features' => json_decode($product['features'] ?? '[]', true),
                'eligibility' => json_decode($product['eligibility'] ?? '[]', true),
                'icon' => $product['icon'],
                'color' => $product['color'],
            ];
        }, $products);

        Router::json(['products' => $formatted]);
    }

    public function calculate(array $params = []): void
    {
        $input = $_GET;

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true) ?? [];
        }

        $errors = [];

        $amount = (float)($input['amount'] ?? 0);
        $tenure = (int)($input['tenure'] ?? 0);
        $productId = (int)($input['product_id'] ?? 0);

        if ($amount <= 0) {
            $errors['amount'] = 'Valid loan amount required';
        }

        if ($tenure <= 0) {
            $errors['tenure'] = 'Valid tenure required';
        }

        if ($productId <= 0) {
            $errors['product_id'] = 'Product ID required';
        }

        if (!empty($errors)) {
            throw new ValidationException('Calculation validation failed', $errors);
        }

        $product = $this->db->query('SELECT * FROM loan_products WHERE id = ? AND status = "active"', [$productId]);

        if (empty($product)) {
            throw new NotFoundException('Loan product not found');
        }

        $product = $product[0];

        // Validate amount range
        if ($amount < $product['min_amount'] || $amount > $product['max_amount']) {
            throw new ValidationException(
                "Amount must be between ₦" . number_format($product['min_amount']) . " and ₦" . number_format($product['max_amount']),
                ['amount' => "Amount must be between ₦" . number_format($product['min_amount']) . " and ₦" . number_format($product['max_amount'])]
            );
        }

        // Validate tenure range
        if ($tenure < $product['min_tenure_days'] || $tenure > $product['max_tenure_days']) {
            throw new ValidationException(
                "Tenure must be between {$product['min_tenure_days']} and {$product['max_tenure_days']} days",
                ['tenure' => "Tenure must be between {$product['min_tenure_days']} and {$product['max_tenure_days']} days"]
            );
        }

        // Calculate
        $calculation = $this->calculateLoan($amount, $tenure, $product);

        Router::json([
            'calculation' => $calculation,
        ]);
    }

    public function apply(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $this->validateApplication($input, $user);

        $product = $this->db->query('SELECT * FROM loan_products WHERE id = ? AND status = "active"', [$input['product_id']]);

        if (empty($product)) {
            throw new NotFoundException('Loan product not found');
        }

        $product = $product[0];

        // Check if user has pending loan
        $pending = $this->db->query(
            'SELECT id FROM loans WHERE user_id = ? AND status IN ("pending", "approved", "active")',
            [$user['id']]
        );

        if (!empty($pending)) {
            throw new ValidationException('You have an active or pending loan. Please repay before applying for a new one.');
        }

        // Calculate loan details
        $calculation = $this->calculateLoan($input['amount'], $input['tenure'], $product);

        // Generate loan reference
        $reference = 'NCC' . date('Ymd') . strtoupper(bin2hex(random_bytes(4)));

        // Create loan application
        $this->db->execute(
            'INSERT INTO loans (user_id, product_id, reference, amount, tenure_days, interest_rate, processing_fee, total_repayable, monthly_repayment, status, purpose, employer_name, employer_phone, employer_address, next_of_kin_name, next_of_kin_phone, next_of_kin_relationship) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $user['id'],
                $product['id'],
                $reference,
                $input['amount'],
                $input['tenure'],
                $product['interest_rate'],
                $calculation['processing_fee'],
                $calculation['total_repayable'],
                $calculation['monthly_repayment'],
                'pending',
                $input['purpose'] ?? '',
                $input['employer_name'] ?? '',
                $input['employer_phone'] ?? '',
                $input['employer_address'] ?? '',
                $input['next_of_kin_name'] ?? '',
                $input['next_of_kin_phone'] ?? '',
                $input['next_of_kin_relationship'] ?? '',
            ]
        );

        $loanId = $this->db->lastInsertId();

        // Create repayment schedule
        $this->createRepaymentSchedule($loanId, $calculation['schedule']);

        Router::json([
            'message' => 'Loan application submitted successfully',
            'loan' => [
                'id' => $loanId,
                'reference' => $reference,
                'amount' => $input['amount'],
                'tenure' => $input['tenure'],
                'status' => 'pending',
                'total_repayable' => $calculation['total_repayable'],
                'monthly_repayment' => $calculation['monthly_repayment'],
            ],
        ], 201);
    }

    public function show(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $loanId = $params['id'] ?? 0;

        $loan = $this->db->query(
            'SELECT l.*, lp.name as product_name, lp.interest_rate, lp.tenure_days 
             FROM loans l 
             JOIN loan_products lp ON l.product_id = lp.id 
             WHERE l.id = ? AND l.user_id = ?',
            [$loanId, $user['id']]
        );

        if (empty($loan)) {
            throw new NotFoundException('Loan not found');
        }

        Router::json(['loan' => $loan[0]]);
    }

    public function getSchedule(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $loanId = $params['id'] ?? 0;

        // Verify loan belongs to user
        $loan = $this->db->query('SELECT id FROM loans WHERE id = ? AND user_id = ?', [$loanId, $user['id']]);
        if (empty($loan)) {
            throw new NotFoundException('Loan not found');
        }

        $schedule = $this->db->query(
            'SELECT * FROM loan_schedules WHERE loan_id = ? ORDER BY due_date',
            [$loanId]
        );

        Router::json(['schedule' => $schedule]);
    }

    public function repay(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $loanId = $params['id'] ?? 0;
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        // Verify loan belongs to user
        $loan = $this->db->query('SELECT * FROM loans WHERE id = ? AND user_id = ?', [$loanId, $user['id']]);
        if (empty($loan)) {
            throw new NotFoundException('Loan not found');
        }

        $loan = $loan[0];

        if ($loan['status'] !== 'active' && $loan['status'] !== 'overdue') {
            throw new ValidationException('Loan is not active for repayment');
        }

        // Get next due installment
        $schedule = $this->db->query(
            'SELECT * FROM loan_schedules WHERE loan_id = ? AND status IN ("pending", "overdue") ORDER BY due_date LIMIT 1',
            [$loanId]
        );

        if (empty($schedule)) {
            throw new ValidationException('No pending repayments');
        }

        $schedule = $schedule[0];

        // Initialize payment
        $paymentReference = 'NCCPAY' . date('YmdHis') . strtoupper(bin2hex(random_bytes(3)));

        $this->db->execute(
            'INSERT INTO payments (user_id, loan_id, schedule_id, reference, amount, type, status, gateway, metadata) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                $user['id'],
                $loanId,
                $schedule['id'],
                $paymentReference,
                $schedule['amount_due'],
                'repayment',
                'pending',
                $input['gateway'] ?? 'paystack',
                json_encode(['schedule_number' => $schedule['installment_number']]),
            ]
        );

        $paymentId = $this->db->lastInsertId();

        // TODO: Initialize payment with gateway (Paystack/Flutterwave)
        // $paymentUrl = $this->initializePayment($paymentReference, $schedule['amount_due'], $user['email'], $user['phone']);

        Router::json([
            'message' => 'Payment initialized',
            'payment' => [
                'id' => $paymentId,
                'reference' => $paymentReference,
                'amount' => $schedule['amount_due'],
                'schedule_number' => $schedule['installment_number'],
                // 'payment_url' => $paymentUrl,
            ],
        ]);
    }

    public function extend(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $loanId = $params['id'] ?? 0;
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $loan = $this->db->query('SELECT * FROM loans WHERE id = ? AND user_id = ?', [$loanId, $user['id']]);
        if (empty($loan)) {
            throw new NotFoundException('Loan not found');
        }

        $loan = $loan[0];

        if ($loan['status'] !== 'active' && $loan['status'] !== 'overdue') {
            throw new ValidationException('Loan cannot be extended');
        }

        $extensionDays = (int)($input['extension_days'] ?? 0);
        if ($extensionDays < 1 || $extensionDays > 30) {
            throw new ValidationException('Extension must be between 1 and 30 days');
        }

        // Calculate extension fee (e.g., 2% of outstanding per week)
        $outstanding = $this->db->query(
            'SELECT SUM(amount_due - amount_paid) as total FROM loan_schedules WHERE loan_id = ? AND status IN ("pending", "overdue")',
            [$loanId]
        )[0]['total'] ?? 0;

        $extensionFee = $outstanding * 0.02 * ceil($extensionDays / 7);

        // Update schedule due dates
        $this->db->execute(
            'UPDATE loan_schedules SET due_date = DATE_ADD(due_date, INTERVAL ? DAY) WHERE loan_id = ? AND status IN ("pending", "overdue")',
            [$extensionDays, $loanId]
        );

        // Add extension fee to next installment
        $nextSchedule = $this->db->query(
            'SELECT * FROM loan_schedules WHERE loan_id = ? AND status IN ("pending", "overdue") ORDER BY due_date LIMIT 1',
            [$loanId]
        );

        if (!empty($nextSchedule)) {
            $this->db->execute(
                'UPDATE loan_schedules SET amount_due = amount_due + ? WHERE id = ?',
                [$extensionFee, $nextSchedule[0]['id']]
            );
        }

        // Log extension
        $this->db->execute(
            'INSERT INTO loan_extensions (loan_id, user_id, extension_days, fee, previous_due_date, new_due_date) VALUES (?, ?, ?, ?, ?, ?)',
            [$loanId, $user['id'], $extensionDays, $extensionFee, $nextSchedule[0]['due_date'] ?? null, date('Y-m-d', strtotime($nextSchedule[0]['due_date'] . " +$extensionDays days")) ?? null]
        );

        Router::json([
            'message' => 'Loan extended successfully',
            'extension_fee' => $extensionFee,
            'new_due_date' => $nextSchedule[0]['due_date'] ?? null,
        ]);
    }

    public function getStatement(array $params = []): void
    {
        $user = \NccLoan\Middleware\AuthMiddleware::getUser();
        $loanId = $params['id'] ?? 0;

        $loan = $this->db->query('SELECT * FROM loans WHERE id = ? AND user_id = ?', [$loanId, $user['id']]);
        if (empty($loan)) {
            throw new NotFoundException('Loan not found');
        }

        $payments = $this->db->query(
            'SELECT * FROM payments WHERE loan_id = ? AND status = "completed" ORDER BY created_at',
            [$loanId]
        );

        $schedule = $this->db->query(
            'SELECT * FROM loan_schedules WHERE loan_id = ? ORDER BY due_date',
            [$loanId]
        );

        Router::json([
            'loan' => $loan[0],
            'payments' => $payments,
            'schedule' => $schedule,
        ]);
    }

    private function calculateLoan(float $amount, int $tenureDays, array $product): array
    {
        $interestRate = (float)$product['interest_rate'] / 100;
        $processingFeeRate = (float)$product['processing_fee'] / 100;

        // Calculate processing fee
        if ($product['processing_fee_type'] === 'fixed') {
            $processingFee = (float)$product['processing_fee'];
        } else {
            $processingFee = $amount * $processingFeeRate;
        }

        $disbursedAmount = $amount - $processingFee;

        // Calculate interest
        $interest = 0;
        if ($product['interest_type'] === 'flat') {
            // Flat interest on principal for entire tenure
            $interest = $amount * $interestRate * ($tenureDays / 365);
        } else {
            // Reducing balance - simplified monthly calculation
            $monthlyRate = $interestRate / 12;
            $months = $tenureDays / 30;
            $monthlyPayment = $amount * ($monthlyRate * pow(1 + $monthlyRate, $months)) / (pow(1 + $monthlyRate, $months) - 1);
            $totalPayment = $monthlyPayment * $months;
            $interest = $totalPayment - $amount;
        }

        $totalRepayable = $amount + $interest + $processingFee;
        $monthlyRepayment = $totalRepayable / ($tenureDays / 30);

        // Generate schedule
        $schedule = [];
        $installments = max(1, round($tenureDays / 30));
        $installmentAmount = $totalRepayable / $installments;
        $startDate = new \DateTime();

        for ($i = 1; $i <= $installments; $i++) {
            $dueDate = clone $startDate;
            $dueDate->modify("+$i months");
            $schedule[] = [
                'installment_number' => $i,
                'due_date' => $dueDate->format('Y-m-d'),
                'principal' => round($amount / $installments, 2),
                'interest' => round($interest / $installments, 2),
                'fee' => $i === 1 ? round($processingFee, 2) : 0,
                'amount_due' => round($installmentAmount, 2),
                'amount_paid' => 0,
                'status' => 'pending',
            ];
        }

        return [
            'principal' => $amount,
            'interest' => round($interest, 2),
            'processing_fee' => round($processingFee, 2),
            'disbursed_amount' => round($disbursedAmount, 2),
            'total_repayable' => round($totalRepayable, 2),
            'monthly_repayment' => round($monthlyRepayment, 2),
            'schedule' => $schedule,
        ];
    }

    private function createRepaymentSchedule(int $loanId, array $schedule): void
    {
        foreach ($schedule as $installment) {
            $this->db->execute(
                'INSERT INTO loan_schedules (loan_id, installment_number, due_date, principal, interest, fee, amount_due, amount_paid, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    $loanId,
                    $installment['installment_number'],
                    $installment['due_date'],
                    $installment['principal'],
                    $installment['interest'],
                    $installment['fee'],
                    $installment['amount_due'],
                    0,
                    'pending',
                ]
            );
        }
    }

    private function validateApplication(array $input, array $user): void
    {
        $errors = [];

        if (empty($input['product_id']) || !is_numeric($input['product_id'])) {
            $errors['product_id'] = 'Valid product ID required';
        }

        if (empty($input['amount']) || $input['amount'] < 1000) {
            $errors['amount'] = 'Minimum loan amount is ₦1,000';
        }

        if (empty($input['tenure']) || $input['tenure'] < 7) {
            $errors['tenure'] = 'Minimum tenure is 7 days';
        }

        if (empty($input['purpose'])) {
            $errors['purpose'] = 'Loan purpose is required';
        }

        if (empty($input['employer_name'])) {
            $errors['employer_name'] = 'Employer name is required';
        }

        if (empty($input['employer_phone']) || !preg_match('/^(\+234|0)[789][01]\d{8}$/', $input['employer_phone'])) {
            $errors['employer_phone'] = 'Valid employer phone required';
        }

        if (empty($input['next_of_kin_name'])) {
            $errors['next_of_kin_name'] = 'Next of kin name is required';
        }

        if (empty($input['next_of_kin_phone']) || !preg_match('/^(\+234|0)[789][01]\d{8}$/', $input['next_of_kin_phone'])) {
            $errors['next_of_kin_phone'] = 'Valid next of kin phone required';
        }

        if (empty($input['next_of_kin_relationship'])) {
            $errors['next_of_kin_relationship'] = 'Relationship to next of kin required';
        }

        // Check BVN verification
        $userRecord = $this->db->query('SELECT bvn_verified_at FROM users WHERE id = ?', [$user['id']]);
        if (empty($userRecord[0]['bvn_verified_at'])) {
            $errors['bvn'] = 'BVN verification required before loan application';
        }

        if (!empty($errors)) {
            throw new ValidationException('Application validation failed', $errors);
        }
    }
}