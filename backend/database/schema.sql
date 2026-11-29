-- NCC Loan Database Schema
-- Nigerian Loan Platform
-- Run this on MySQL 8.0+

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Create database
CREATE DATABASE IF NOT EXISTS `ncc_loan` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ncc_loan`;

-- Users table
CREATE TABLE IF NOT EXISTS `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `date_of_birth` DATE NULL,
    `gender` ENUM('male', 'female', 'other') NULL,
    `address` TEXT NULL,
    `city` VARCHAR(100) NULL,
    `state` VARCHAR(100) NULL,
    `bvn` VARCHAR(11) NULL,
    `bvn_verified_at` TIMESTAMP NULL,
    `email_verification_token` VARCHAR(64) NULL,
    `email_verified_at` TIMESTAMP NULL,
    `phone_verification_code` VARCHAR(6) NULL,
    `phone_verified_at` TIMESTAMP NULL,
    `password_reset_token` VARCHAR(64) NULL,
    `password_reset_expires` TIMESTAMP NULL,
    `failed_login_attempts` INT UNSIGNED DEFAULT 0,
    `locked_until` TIMESTAMP NULL,
    `last_login_at` TIMESTAMP NULL,
    `status` ENUM('pending_verification', 'active', 'suspended', 'banned', 'closed') DEFAULT 'pending_verification',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_email` (`email`),
    UNIQUE KEY `uk_phone` (`phone`),
    UNIQUE KEY `uk_bvn` (`bvn`),
    INDEX `idx_status` (`status`),
    INDEX `idx_email_verification` (`email_verification_token`),
    INDEX `idx_phone_verification` (`phone_verification_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Refresh tokens table
CREATE TABLE IF NOT EXISTS `refresh_tokens` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `token` VARCHAR(128) NOT NULL,
    `expires_at` TIMESTAMP NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_token` (`token`),
    INDEX `idx_user_expires` (`user_id`, `expires_at`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Loan products table
CREATE TABLE IF NOT EXISTS `loan_products` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `description` TEXT NULL,
    `short_description` VARCHAR(255) NULL,
    `min_amount` DECIMAL(15,2) NOT NULL,
    `max_amount` DECIMAL(15,2) NOT NULL,
    `interest_rate` DECIMAL(5,2) NOT NULL COMMENT 'Annual percentage rate',
    `interest_type` ENUM('flat', 'reducing') DEFAULT 'flat',
    `tenure_days` INT UNSIGNED NOT NULL COMMENT 'Default tenure',
    `min_tenure_days` INT UNSIGNED NOT NULL,
    `max_tenure_days` INT UNSIGNED NOT NULL,
    `processing_fee` DECIMAL(10,2) NOT NULL DEFAULT 0,
    `processing_fee_type` ENUM('percentage', 'fixed') DEFAULT 'percentage',
    `late_fee` DECIMAL(10,2) NOT NULL DEFAULT 0,
    `late_fee_type` ENUM('percentage', 'fixed', 'daily') DEFAULT 'percentage',
    `requirements` JSON NULL,
    `features` JSON NULL,
    `eligibility` JSON NULL,
    `icon` VARCHAR(50) NULL,
    `color` VARCHAR(7) NULL COMMENT 'Hex color code',
    `sort_order` INT UNSIGNED DEFAULT 0,
    `status` ENUM('draft', 'active', 'inactive') DEFAULT 'draft',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_slug` (`slug`),
    INDEX `idx_status_sort` (`status`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Loans table
CREATE TABLE IF NOT EXISTS `loans` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `reference` VARCHAR(30) NOT NULL,
    `amount` DECIMAL(15,2) NOT NULL,
    `tenure_days` INT UNSIGNED NOT NULL,
    `interest_rate` DECIMAL(5,2) NOT NULL,
    `processing_fee` DECIMAL(15,2) NOT NULL DEFAULT 0,
    `total_repayable` DECIMAL(15,2) NOT NULL,
    `monthly_repayment` DECIMAL(15,2) NOT NULL,
    `amount_paid` DECIMAL(15,2) NOT NULL DEFAULT 0,
    `amount_outstanding` DECIMAL(15,2) NOT NULL DEFAULT 0,
    `status` ENUM('pending', 'approved', 'rejected', 'active', 'overdue', 'completed', 'defaulted', 'cancelled') DEFAULT 'pending',
    `purpose` TEXT NULL,
    `employer_name` VARCHAR(255) NULL,
    `employer_phone` VARCHAR(20) NULL,
    `employer_address` TEXT NULL,
    `next_of_kin_name` VARCHAR(255) NULL,
    `next_of_kin_phone` VARCHAR(20) NULL,
    `next_of_kin_relationship` VARCHAR(100) NULL,
    `approved_at` TIMESTAMP NULL,
    `rejected_at` TIMESTAMP NULL,
    `rejection_reason` TEXT NULL,
    `disbursed_at` TIMESTAMP NULL,
    `first_repayment_date` DATE NULL,
    `completed_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_reference` (`reference`),
    INDEX `idx_user_status` (`user_id`, `status`),
    INDEX `idx_product` (`product_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_reference` (`reference`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `loan_products`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Loan schedules table
CREATE TABLE IF NOT EXISTS `loan_schedules` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `loan_id` BIGINT UNSIGNED NOT NULL,
    `installment_number` INT UNSIGNED NOT NULL,
    `due_date` DATE NOT NULL,
    `principal` DECIMAL(15,2) NOT NULL DEFAULT 0,
    `interest` DECIMAL(15,2) NOT NULL DEFAULT 0,
    `fee` DECIMAL(15,2) NOT NULL DEFAULT 0,
    `amount_due` DECIMAL(15,2) NOT NULL,
    `amount_paid` DECIMAL(15,2) NOT NULL DEFAULT 0,
    `status` ENUM('pending', 'overdue', 'paid', 'partial', 'waived') DEFAULT 'pending',
    `paid_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_loan_installment` (`loan_id`, `installment_number`),
    INDEX `idx_loan_status` (`loan_id`, `status`),
    INDEX `idx_due_date` (`due_date`),
    INDEX `idx_status_due` (`status`, `due_date`),
    FOREIGN KEY (`loan_id`) REFERENCES `loans`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payments table
CREATE TABLE IF NOT EXISTS `payments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `loan_id` BIGINT UNSIGNED NULL,
    `schedule_id` BIGINT UNSIGNED NULL,
    `reference` VARCHAR(50) NOT NULL,
    `gateway_reference` VARCHAR(100) NULL,
    `amount` DECIMAL(15,2) NOT NULL,
    `currency` CHAR(3) DEFAULT 'NGN',
    `type` ENUM('repayment', 'disbursement', 'fee', 'extension', 'refund') DEFAULT 'repayment',
    `status` ENUM('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded') DEFAULT 'pending',
    `gateway` ENUM('paystack', 'flutterwave', 'bank_transfer', 'wallet', 'cash') DEFAULT 'paystack',
    `gateway_response` JSON NULL,
    `metadata` JSON NULL,
    `paid_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_reference` (`reference`),
    INDEX `idx_user_status` (`user_id`, `status`),
    INDEX `idx_loan` (`loan_id`),
    INDEX `idx_schedule` (`schedule_id`),
    INDEX `idx_gateway_ref` (`gateway_reference`),
    INDEX `idx_created` (`created_at`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`loan_id`) REFERENCES `loans`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`schedule_id`) REFERENCES `loan_schedules`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Documents table
CREATE TABLE IF NOT EXISTS `documents` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `type` ENUM('id_card', 'passport', 'utility_bill', 'bank_statement', 'payslip', 'employment_letter', 'bvn_slip', 'other') NOT NULL,
    `filename` VARCHAR(255) NOT NULL,
    `original_name` VARCHAR(255) NOT NULL,
    `mime_type` VARCHAR(100) NOT NULL,
    `size` BIGINT UNSIGNED NOT NULL,
    `description` TEXT NULL,
    `path` VARCHAR(500) NOT NULL,
    `status` ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    `verified_at` TIMESTAMP NULL,
    `verified_by` BIGINT UNSIGNED NULL,
    `rejection_reason` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_user_type` (`user_id`, `type`),
    INDEX `idx_status` (`status`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bank accounts table
CREATE TABLE IF NOT EXISTS `bank_accounts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `bank_name` VARCHAR(100) NOT NULL,
    `bank_code` VARCHAR(10) NOT NULL,
    `account_number` VARCHAR(20) NOT NULL,
    `account_name` VARCHAR(255) NOT NULL,
    `is_default` BOOLEAN DEFAULT FALSE,
    `verified` BOOLEAN DEFAULT FALSE,
    `verified_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_user_default` (`user_id`, `is_default`),
    UNIQUE KEY `uk_user_account` (`user_id`, `bank_code`, `account_number`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Loan extensions table
CREATE TABLE IF NOT EXISTS `loan_extensions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `loan_id` BIGINT UNSIGNED NOT NULL,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `extension_days` INT UNSIGNED NOT NULL,
    `fee` DECIMAL(15,2) NOT NULL,
    `previous_due_date` DATE NULL,
    `new_due_date` DATE NULL,
    `status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    `processed_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_loan` (`loan_id`),
    INDEX `idx_user` (`user_id`),
    FOREIGN KEY (`loan_id`) REFERENCES `loans`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contact messages table
CREATE TABLE IF NOT EXISTS `contact_messages` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) NULL,
    `subject` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `status` ENUM('new', 'read', 'replied', 'closed') DEFAULT 'new',
    `replied_at` TIMESTAMP NULL,
    `replied_by` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Settings table
CREATE TABLE IF NOT EXISTS `settings` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(100) NOT NULL,
    `value` TEXT NULL,
    `type` ENUM('string', 'integer', 'float', 'boolean', 'json') DEFAULT 'string',
    `group` VARCHAR(50) DEFAULT 'general',
    `description` TEXT NULL,
    `is_public` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_key` (`key`),
    INDEX `idx_group` (`group`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default loan products
INSERT INTO `loan_products` (`name`, `slug`, `description`, `short_description`, `min_amount`, `max_amount`, `interest_rate`, `interest_type`, `tenure_days`, `min_tenure_days`, `max_tenure_days`, `processing_fee`, `processing_fee_type`, `late_fee`, `late_fee_type`, `requirements`, `features`, `eligibility`, `icon`, `color`, `sort_order`, `status`) VALUES
('Quick Cash', 'quick-cash', 'Get instant cash for emergencies with minimal documentation. Perfect for unexpected expenses.', 'Instant cash for emergencies', 5000, 100000, 15.00, 'flat', 30, 7, 90, 2.5, 'percentage', 1.0, 'daily', '["Valid BVN", "Active bank account", "Means of identification", "Passport photograph"]', '["Instant approval", "No collateral", "Flexible repayment", "24/7 access"]', '["Nigerian citizen", "18-60 years old", "Regular income source", "Valid phone number"]', 'zap', '#FF6B35', 1, 'active'),
('Salary Advance', 'salary-advance', 'Access your salary before payday. Designed for salaried employees with verified employment.', 'Get your salary early', 10000, 500000, 10.00, 'reducing', 30, 14, 30, 1.5, 'percentage', 1.5, 'daily', '["Employment verification", "Salary account details", "3 months bank statement", "Valid ID card"]', '["Lower interest", "Direct salary deduction", "No guarantor needed", "Quick disbursement"]', '["Employed for 6+ months", "Salary paid to bank account", "Minimum ₦30,000 monthly", "Age 21-55"]', 'briefcase', '#10B981', 2, 'active'),
('Business Boost', 'business-boost', 'Grow your business with flexible funding. For entrepreneurs and small business owners.', 'Funding for your business', 50000, 2000000, 18.00, 'reducing', 180, 90, 365, 3.0, 'percentage', 2.0, 'daily', '["Business registration (CAC)", "6 months bank statement", "Business plan/proposal", "Valid ID of directors"]', '["Higher amounts", "Longer tenure", "Business advisory", "Top-up facility"]', '["Registered business", "6+ months operation", "Monthly revenue ₦200k+", "Good credit history"]', 'trending-up', '#8B5CF6', 3, 'active'),
('Asset Finance', 'asset-finance', 'Finance your asset purchases - phones, laptops, generators, and more. Pay in installments.', 'Buy now, pay later for assets', 20000, 1000000, 20.00, 'flat', 180, 30, 365, 2.0, 'percentage', 1.5, 'daily', '["Proforma invoice", "Valid ID", "Proof of address", "Down payment (20%)"]', '["Asset as collateral", "Flexible terms", "Quick processing", "Insurance included"]', '["Nigerian resident", "Age 21-60", "Stable income", "20% down payment"]', 'package', '#F59E0B', 4, 'active');

-- Insert default settings
INSERT INTO `settings` (`key`, `value`, `type`, `group`, `description`, `is_public`) VALUES
('site_name', 'NCC Loan', 'string', 'general', 'Website name', true),
('site_tagline', 'Your Trusted Financial Partner', 'string', 'general', 'Website tagline', true),
('support_email', 'support@nccloan.ng', 'string', 'general', 'Support email address', true),
('support_phone', '+234-800-NCC-LOAN', 'string', 'general', 'Support phone number', true),
('max_loan_amount', '2000000', 'integer', 'loans', 'Maximum loan amount', true),
('min_loan_amount', '5000', 'integer', 'loans', 'Minimum loan amount', true),
('default_interest_rate', '15', 'float', 'loans', 'Default interest rate %', true),
('kyc_required', 'true', 'boolean', 'compliance', 'KYC verification required', false),
('bvn_verification_required', 'true', 'boolean', 'compliance', 'BVN verification required', false);

SET FOREIGN_KEY_CHECKS = 1;