import { Link } from 'react-router-dom'
import { ArrowLeft, Shield, CheckCircle2 } from 'lucide-react'

export function Terms() {
  const lastUpdated = 'January 15, 2025'
  const version = '2.1'

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Header */}
        <section className="mb-12">
          <Link to="/" className="btn-ghost mb-6 inline-flex">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-display-xl font-heading font-bold text-gray-900 mb-4">Terms of Service</h1>
            <div className="flex items-center justify-center gap-4 text-body-sm text-gray-500 mb-6">
              <span>Version {version}</span>
              <span>•</span>
              <span>Last updated: {lastUpdated}</span>
            </div>
            <p className="text-body-lg text-gray-600">
              Please read these terms carefully before using NCC Loan services. By accessing or using our platform, you agree to be bound by these terms.
            </p>
          </div>
        </section>

        {/* Table of Contents */}
        <section className="mb-12">
          <div className="max-w-4xl mx-auto">
            <div className="card-padded bg-primary-50 border-primary-100">
              <h2 className="font-heading font-semibold text-heading-lg text-primary-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Table of Contents
              </h2>
              <nav>
                <ol className="space-y-2 text-body text-primary-800">
                  <li><a href="#acceptance" className="hover:underline">1. Acceptance of Terms</a></li>
                  <li><a href="#services" className="hover:underline">2. Services Description</a></li>
                  <li><a href="#eligibility" className="hover:underline">3. Eligibility & Registration</a></li>
                  <li><a href="#loan-terms" className="hover:underline">4. Loan Terms & Conditions</a></li>
                  <li><a href="#repayment" className="hover:underline">5. Repayment Obligations</a></li>
                  <li><a href="#fees" className="hover:underline">6. Fees & Charges</a></li>
                  <li><a href="#privacy" className="hover:underline">7. Privacy & Data Protection</a></li>
                  <li><a href="#intellectual-property" className="hover:underline">8. Intellectual Property</a></li>
                  <li><a href="#user-conduct" className="hover:underline">9. User Conduct & Prohibited Activities</a></li>
                  <li><a href="#disclaimers" className="hover:underline">10. Disclaimers & Limitations</a></li>
                  <li><a href="#termination" className="hover:underline">11. Termination</a></li>
                  <li><a href="#governing-law" className="hover:underline">12. Governing Law & Disputes</a></li>
                  <li><a href="#changes" className="hover:underline">13. Changes to Terms</a></li>
                  <li><a href="#contact" className="hover:underline">14. Contact Information</a></li>
                </ol>
              </nav>
            </div>
          </div>
        </section>

        {/* Terms Content */}
        <section className="max-w-4xl mx-auto space-y-12">
          <article id="acceptance">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
            <p className="text-body text-gray-600 mb-4">
              Welcome to NCC Loan. These Terms of Service ("Terms") constitute a legally binding agreement between you ("User," "You," or "Your") and NCC Loan Limited ("Company," "We," "Us," or "Our") governing your access to and use of the NCC Loan platform, website, mobile application, and related services (collectively, the "Services").
            </p>
            <p className="text-body text-gray-600 mb-4">
              By creating an account, applying for a loan, or otherwise using our Services, you acknowledge that you have read, understood, and agree to be bound by these Terms, our Privacy Policy, and any additional terms, policies, or guidelines referenced herein. If you do not agree to these Terms, you may not use our Services.
            </p>
            <p className="text-body text-gray-600">
              We reserve the right to modify these Terms at any time. Continued use of the Services after any such changes constitutes acceptance of the new Terms.
            </p>
          </article>

          <article id="services">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">2. Services Description</h2>
            <p className="text-body text-gray-600 mb-4">
              NCC Loan is a licensed digital lending platform regulated by the Central Bank of Nigeria (CBN). We provide the following services:
            </p>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Instant loan application and approval</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Multiple loan products (Quick Cash, Salary Advance, Business Boost, Asset Finance)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Loan amounts from ₦5,000 to ₦2,000,000</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Flexible repayment terms (7 days to 12 months)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Digital disbursement to verified bank accounts</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Credit scoring and financial education</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Customer support via multiple channels</li>
            </ul>
            <p className="text-body text-gray-600">
              We reserve the right to modify, suspend, or discontinue any aspect of the Services at any time without prior notice.
            </p>
          </article>

          <article id="eligibility">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">3. Eligibility & Registration</h2>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">3.1 Eligibility Requirements</h3>
            <p className="text-body text-gray-600 mb-4">To use our Services, you must:</p>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Be a Nigerian citizen or legal resident</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Be at least 18 years old and not older than 60</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Have a valid Bank Verification Number (BVN)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Have an active Nigerian bank account in your name</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Have a valid means of identification (NIN, Driver's License, or International Passport)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Have a regular source of income</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Provide accurate and complete information during registration</li>
            </ul>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">3.2 Account Registration</h3>
            <p className="text-body text-gray-600 mb-4">
              You must register for an account to access loan services. You agree to:
            </p>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Provide true, accurate, current, and complete information</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Maintain and promptly update your information</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Keep your login credentials confidential</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Accept responsibility for all activities under your account</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Notify us immediately of any unauthorized use</li>
            </ul>
            <p className="text-body text-gray-600">
              We reserve the right to verify your information through credit bureaus, employers, and other third parties. Providing false information may result in immediate account termination and legal action.
            </p>
          </article>

          <article id="loan-terms">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">4. Loan Terms & Conditions</h2>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">4.1 Loan Application</h3>
            <p className="text-body text-gray-600 mb-4">
              Loan applications are subject to our credit assessment criteria. We evaluate applications based on income, expenses, credit history, employment stability, and other factors. Approval is not guaranteed.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">4.2 Loan Agreement</h3>
            <p className="text-body text-gray-600 mb-4">
              Upon approval, a loan agreement is formed electronically. The agreement specifies: principal amount, interest rate, processing fee, total amount repayable, repayment schedule, tenure, and all terms and conditions. You must read and accept the agreement before disbursement.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">4.3 Disbursement</h3>
            <p className="text-body text-gray-600 mb-4">
              Approved loans are disbursed to your verified bank account, minus the processing fee. Disbursement typically occurs within minutes of acceptance but may take up to 24 hours in rare cases.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">4.4 Loan Limits</h3>
            <p className="text-body text-gray-600 mb-4">
              Maximum loan amounts vary by product and your credit profile. First-time borrowers may receive lower limits that increase with positive repayment history. You may only have one active loan at a time.
            </p>
          </article>

          <article id="repayment">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">5. Repayment Obligations</h2>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">5.1 Repayment Schedule</h3>
            <p className="text-body text-gray-600 mb-4">
              Your loan agreement includes a detailed repayment schedule with due dates and amounts. Payments are due on the specified dates. You are responsible for ensuring sufficient funds are available.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">5.2 Payment Methods</h3>
            <p className="text-body text-gray-600 mb-4">
              We accept payments via: Debit/credit card, Bank transfer, USSD, Mobile money, and Virtual accounts. Payments are processed through our payment partners (Paystack, Flutterwave).
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">5.3 Late Payments</h3>
            <p className="text-body text-gray-600 mb-4">
              Late payments incur daily penalty fees as specified in your loan agreement (typically 1-2% of overdue amount per day). Persistent delinquency may result in: credit bureau reporting, collection activities, legal action, and account restrictions.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">5.4 Early Repayment</h3>
            <p className="text-body text-gray-600 mb-4">
              You may repay your loan in full or in part before the due date without prepayment penalties. For reducing balance loans, you only pay interest for the period the loan was outstanding.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">5.5 Loan Extensions</h3>
            <p className="text-body text-gray-600">
              Extensions of 1-30 days may be requested before the due date, subject to approval and extension fees (typically 2% of outstanding per week). Extensions are a courtesy, not a right.
            </p>
          </article>

          <article id="fees">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">6. Fees & Charges</h2>
            <p className="text-body text-gray-600 mb-4">All fees are disclosed upfront before you accept a loan. Typical fees include:</p>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Interest:</strong> Annual percentage rate (APR) varies by product (10-20% p.a.)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Processing Fee:</strong> 1.5-3% of principal, deducted upfront</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Late Payment Fee:</strong> 1-2% of overdue amount per day</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Extension Fee:</strong> 2% of outstanding per week (if approved)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Returned Payment Fee:</strong> ₦1,000 for failed transactions</li>
            </ul>
            <p className="text-body text-gray-600">
              There are no hidden fees. The total cost of your loan is clearly shown before acceptance.
            </p>
          </article>

          <article id="privacy">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">7. Privacy & Data Protection</h2>
            <p className="text-body text-gray-600 mb-4">
              Your privacy is important to us. Our Privacy Policy explains how we collect, use, share, and protect your personal information. By using our Services, you consent to our data practices as described in the Privacy Policy.
            </p>
            <p className="text-body text-gray-600 mb-4">
              Key points: We are NDPR compliant. We use 256-bit encryption. We share data with credit bureaus as required by law. We never sell your personal information.
            </p>
            <p className="text-body text-gray-600">
              <Link to="/privacy" className="text-primary-600 hover:text-primary-700 font-medium">Read our full Privacy Policy →</Link>
            </p>
          </article>

          <article id="intellectual-property">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">8. Intellectual Property</h2>
            <p className="text-body text-gray-600 mb-4">
              All content, features, and functionality of the Services (including but not limited to text, graphics, logos, software, algorithms, and trademarks) are owned by NCC Loan or our licensors and are protected by Nigerian and international intellectual property laws.
            </p>
            <p className="text-body text-gray-600">
              You may not reproduce, distribute, modify, create derivative works, publicly display, or commercially exploit any part of the Services without our prior written consent.
            </p>
          </article>

          <article id="user-conduct">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">9. User Conduct & Prohibited Activities</h2>
            <p className="text-body text-gray-600 mb-4">You agree not to:</p>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-red-500 flex-shrink-0" />Provide false or misleading information</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-red-500 flex-shrink-0" />Use the Services for illegal activities</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-red-500 flex-shrink-0" />Attempt to reverse engineer or hack our systems</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-red-500 flex-shrink-0" />Share your login credentials with others</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-red-500 flex-shrink-0" />Apply for loans with no intention to repay</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-red-500 flex-shrink-0" />Interfere with other users' access to the Services</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-red-500 flex-shrink-0" />Use automated systems to access the Services</li>
            </ul>
            <p className="text-body text-gray-600">
              Violation may result in immediate account termination, loan acceleration, and legal action.
            </p>
          </article>

          <article id="disclaimers">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">10. Disclaimers & Limitations of Liability</h2>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">10.1 No Warranty</h3>
            <p className="text-body text-gray-600 mb-4">
              The Services are provided "as is" and "as available" without warranties of any kind, express or implied, including but not limited to merchantability, fitness for a particular purpose, and non-infringement.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">10.2 Limitation of Liability</h3>
            <p className="text-body text-gray-600 mb-4">
              To the maximum extent permitted by law, NCC Loan shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits, data, or business opportunities arising from your use of the Services.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">10.3 Service Availability</h3>
            <p className="text-body text-gray-600">
              We strive for 99.9% uptime but do not guarantee uninterrupted or error-free service. Maintenance, upgrades, or force majeure events may cause temporary unavailability.
            </p>
          </article>

          <article id="termination">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">11. Termination</h2>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">11.1 By You</h3>
            <p className="text-body text-gray-600 mb-4">
              You may close your account at any time through the app settings, provided all loans are fully repaid. Account closure is permanent and irreversible.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">11.2 By Us</h3>
            <p className="text-body text-gray-600 mb-4">
              We may suspend or terminate your account for: violation of these Terms, fraudulent activity, extended inactivity (12+ months), regulatory requirements, or repeated late payments.
            </p>
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">11.3 Effect of Termination</h3>
            <p className="text-body text-gray-600">
              Upon termination, all outstanding loans become immediately due and payable. Your data will be retained as required by law and our data retention policy.
            </p>
          </article>

          <article id="governing-law">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">12. Governing Law & Dispute Resolution</h2>
            <p className="text-body text-gray-600 mb-4">
              These Terms are governed by the laws of the Federal Republic of Nigeria. Any disputes arising from these Terms or the Services shall be resolved as follows:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-body text-gray-600 mb-4">
              <li>First, through good-faith negotiation between the parties</li>
              <li>Second, through mediation by a mutually agreed mediator in Lagos, Nigeria</li>
              <li>Finally, through binding arbitration in Lagos under the Arbitration and Conciliation Act</li>
            </ol>
            <p className="text-body text-gray-600">
              The courts of Lagos State shall have exclusive jurisdiction for any matters not subject to arbitration.
            </p>
          </article>

          <article id="changes">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">13. Changes to Terms</h2>
            <p className="text-body text-gray-600 mb-4">
              We may update these Terms periodically to reflect changes in our Services, legal requirements, or business practices. Material changes will be communicated via email and/or in-app notification at least 30 days before taking effect.
            </p>
            <p className="text-body text-gray-600">
              Your continued use of the Services after the effective date constitutes acceptance of the revised Terms. If you disagree with changes, you may terminate your account.
            </p>
          </article>

          <article id="contact">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">14. Contact Information</h2>
            <p className="text-body text-gray-600 mb-4">
              For questions about these Terms, please contact us:
            </p>
            <address className="not-italic text-body text-gray-600 space-y-2">
              <p><strong>NCC Loan Limited</strong></p>
              <p>123 Victoria Island, Lagos, Nigeria</p>
              <p>Email: <a href="mailto:legal@nccloan.ng" className="text-primary-600 hover:underline">legal@nccloan.ng</a></p>
              <p>Phone: <a href="tel:+2348006225626" className="text-primary-600 hover:underline">+234-800-NCC-LOAN</a></p>
              <p>Support: <a href="mailto:support@nccloan.ng" className="text-primary-600 hover:underline">support@nccloan.ng</a></p>
            </address>
          </article>
        </section>

        {/* Footer Note */}
        <section className="mt-16 p-8 bg-gray-100 rounded-2xl text-center">
          <p className="text-body-sm text-gray-600 max-w-2xl mx-auto">
            <strong>Important:</strong> This document is a summary of key terms. The complete loan agreement with all terms, conditions, and regulatory disclosures will be presented during the loan application process. Please read it carefully before accepting any loan offer.
          </p>
        </section>
      </div>
    </div>
  )
}