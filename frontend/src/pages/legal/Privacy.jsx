import { Link } from 'react-router-dom'
import { ArrowLeft, Shield, CheckCircle2, Database, Lock, User, Eye, Truck, Globe, AlertTriangle } from 'lucide-react'

export function Privacy() {
  const lastUpdated = 'January 15, 2025'
  const version = '2.0'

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
            <h1 className="text-display-xl font-heading font-bold text-gray-900 mb-4">Privacy Policy</h1>
            <div className="flex items-center justify-center gap-4 text-body-sm text-gray-500 mb-6">
              <span>Version {version}</span>
              <span>•</span>
              <span>Last updated: {lastUpdated}</span>
            </div>
            <p className="text-body-lg text-gray-600">
              NCC Loan Limited ("we," "us," "our") respects your privacy. This policy explains how we collect, use, share, and protect your personal information when you use our digital lending platform.
            </p>
          </div>
        </section>

        {/* Quick Summary */}
        <section className="mb-12">
          <div className="max-w-4xl mx-auto">
            <div className="card-padded bg-primary-50 border-primary-100">
              <h2 className="font-heading font-semibold text-heading-lg text-primary-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Key Points at a Glance
              </h2>
              <ul className="space-y-3 text-body text-primary-800">
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />We collect only information necessary for loan processing and regulatory compliance</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />We use bank-grade 256-bit encryption to protect your data</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />We share data with credit bureaus (CRC, FirstCentral) as required by CBN regulations</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />We never sell your personal information to third parties</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />You have rights under NDPR: access, rectification, erasure, portability, and objection</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Data is retained for 7 years after account closure as required by law</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Table of Contents */}
        <section className="mb-12">
          <div className="max-w-4xl mx-auto">
            <div className="card-padded bg-gray-50">
              <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-4">Table of Contents</h2>
              <nav>
                <ol className="space-y-2 text-body text-gray-700">
                  <li><a href="#data-controller" className="hover:underline text-primary-600">1. Data Controller</a></li>
                  <li><a href="#data-collected" className="hover:underline text-primary-600">2. Personal Data We Collect</a></li>
                  <li><a href="#collection-methods" className="hover:underline text-primary-600">3. How We Collect Your Data</a></li>
                  <li><a href="#purposes" className="hover:underline text-primary-600">4. Purposes of Processing</a></li>
                  <li><a href="#legal-basis" className="hover:underline text-primary-600">5. Legal Basis for Processing</a></li>
                  <li><a href="#data-sharing" className="hover:underline text-primary-600">6. Data Sharing & Disclosure</a></li>
                  <li><a href="#data-security" className="hover:underline text-primary-600">7. Data Security</a></li>
                  <li><a href="#retention" className="hover:underline text-primary-600">8. Data Retention</a></li>
                  <li><a href="#your-rights" className="hover:underline text-primary-600">9. Your Rights Under NDPR</a></li>
                  <li><a href="#cookies" className="hover:underline text-primary-600">10. Cookies & Tracking</a></li>
                  <li><a href="#third-party" className="hover:underline text-primary-600">11. Third-Party Services</a></li>
                  <li><a href="#children" className="hover:underline text-primary-600">12. Children's Privacy</a></li>
                  <li><a href="#international" className="hover:underline text-primary-600">13. International Transfers</a></li>
                  <li><a href="#changes" className="hover:underline text-primary-600">14. Changes to This Policy</a></li>
                  <li><a href="#contact" className="hover:underline text-primary-600">15. Contact Us</a></li>
                </ol>
              </nav>
            </div>
          </div>
        </section>

        {/* Privacy Content */}
        <section className="max-w-4xl mx-auto space-y-12">
          <article id="data-controller">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">1. Data Controller</h2>
            <p className="text-body text-gray-600 mb-4">
              NCC Loan Limited is the data controller responsible for your personal information.
            </p>
            <address className="not-italic text-body text-gray-600 space-y-1">
              <p><strong>NCC Loan Limited</strong></p>
              <p>123 Victoria Island, Lagos, Nigeria</p>
              <p>RC Number: 1234567</p>
              <p>CBN License: MFB/2022/001</p>
              <p>Data Protection Officer: <a href="mailto:dpo@nccloan.ng" className="text-primary-600 hover:underline">dpo@nccloan.ng</a></p>
            </address>
          </article>

          <article id="data-collected">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">2. Personal Data We Collect</h2>
            <p className="text-body text-gray-600 mb-4">We collect the following categories of personal data:</p>
            
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">2.1 Identity & Contact Data</h3>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Full name, date of birth, gender</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Email address, phone number</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Residential address (city, state)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Government-issued ID (NIN, Driver's License, Passport)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Bank Verification Number (BVN)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Passport photograph</li>
            </ul>

            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">2.2 Financial Data</h3>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Bank account details (name, number, bank)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Bank statements (3-6 months)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Employment and income information</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Loan application and repayment history</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Credit bureau reports and scores</li>
            </ul>

            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">2.3 Technical & Usage Data</h3>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Device information (model, OS, IP address)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />App usage patterns and analytics</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Location data (with consent)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Communication preferences</li>
            </ul>
          </article>

          <article id="collection-methods">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">3. How We Collect Your Data</h2>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Directly from you:</strong> Registration forms, loan applications, profile updates, document uploads, support communications</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Automatically:</strong> Device data, usage analytics, cookies, IP address, location (with consent)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Third parties:</strong> Credit bureaus (CRC, FirstCentral), payment processors (Paystack, Flutterwave), employers (for verification), banks (for account verification)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Public sources:</strong> Credit registry, sanctions lists, company registries (CAC)</li>
            </ul>
          </article>

          <article id="purposes">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">4. Purposes of Processing</h2>
            <p className="text-body text-gray-600 mb-4">We process your personal data for the following purposes:</p>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Loan assessment & approval:</strong> Credit scoring, affordability checks, identity verification, fraud prevention</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Loan management:</strong> Disbursement, repayment scheduling, collections, extensions, restructuring</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Account management:</strong> Registration, authentication, profile maintenance, communication</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Regulatory compliance:</strong> CBN reporting, AML/KYC, credit bureau reporting, tax obligations</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Risk management:</strong> Fraud detection, portfolio monitoring, credit risk assessment</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Service improvement:</strong> Analytics, product development, customer experience optimization</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Marketing (with consent):</strong> Product updates, promotional offers, financial education</li>
            </ul>
          </article>

          <article id="legal-basis">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">5. Legal Basis for Processing</h2>
            <p className="text-body text-gray-600 mb-4">Under NDPR, we rely on the following legal bases:</p>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Contract performance:</strong> Processing necessary to provide loan services per our agreement</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Legal obligation:</strong> CBN regulations, AML laws, credit reporting requirements, tax laws</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Legitimate interest:</strong> Fraud prevention, risk management, service improvement, security</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Consent:</strong> Marketing communications, location data, optional document uploads</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Vital interests:</strong> Emergency contact for next of kin in case of default</li>
            </ul>
          </article>

          <article id="data-sharing">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">6. Data Sharing & Disclosure</h2>
            <p className="text-body text-gray-600 mb-4">We share your data only as necessary and with appropriate safeguards:</p>
            
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">6.1 Mandatory Sharing (Legal/Regulatory)</h3>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Credit bureaus (CRC, FirstCentral) - loan performance reporting</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Central Bank of Nigeria - regulatory returns</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Law enforcement - court orders, investigations</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Tax authorities - statutory reporting</li>
            </ul>

            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">6.2 Service Providers (Under Contract)</h3>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Payment processors (Paystack, Flutterwave) - transaction processing</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Cloud providers (AWS/Google Cloud) - secure hosting</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />SMS/Email providers - notifications</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Analytics providers - usage insights (anonymized)</li>
            </ul>

            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">6.3 With Your Consent</h3>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Employer verification (for Salary Advance)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Marketing communications</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Partner offers (opt-in only)</li>
            </ul>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-amber-900">We Never Sell Your Data</h4>
                  <p className="text-body-sm text-amber-800 mt-1">Your personal information is never sold to third parties for marketing or any other purpose.</p>
                </div>
              </div>
            </div>
          </article>

          <article id="data-security">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">7. Data Security</h2>
            <p className="text-body text-gray-600 mb-4">We implement industry-leading security measures:</p>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Encryption:</strong> AES-256 at rest, TLS 1.3 in transit</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Access Control:</strong> Role-based access, MFA, principle of least privilege</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Monitoring:</strong> 24/7 SOC, intrusion detection, audit logs</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Testing:</strong> Annual penetration testing, vulnerability scans</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Training:</strong> Mandatory security awareness for all staff</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Incident Response:</strong> 72-hour breach notification per NDPR</li>
            </ul>
            <p className="text-body text-gray-600">
              While we strive for maximum security, no internet transmission is 100% secure. You are responsible for keeping your login credentials confidential.
            </p>
          </article>

          <article id="retention">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">8. Data Retention</h2>
            <p className="text-body text-gray-600 mb-4">We retain personal data only as long as necessary:</p>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Active accounts:</strong> Duration of relationship + 7 years after closure (CBN requirement)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Loan records:</strong> 7 years after final repayment (CBN/NDPR)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>KYC documents:</strong> 7 years after account closure</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Communication logs:</strong> 3 years</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Analytics data:</strong> 26 months (anonymized thereafter)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Marketing data:</strong> Until consent withdrawn</li>
            </ul>
            <p className="text-body text-gray-600">
              Data is securely deleted or anonymized after retention periods expire.
            </p>
          </article>

          <article id="your-rights">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">9. Your Rights Under NDPR</h2>
            <p className="text-body text-gray-600 mb-4">As a data subject, you have the following rights:</p>
            <ul className="space-y-4 text-body text-gray-600 mb-4">
              <li>
                <strong>Right of Access:</strong> Request a copy of your personal data and processing details
              </li>
              <li>
                <strong>Right to Rectification:</strong> Correct inaccurate or incomplete data
              </li>
              <li>
                <strong>Right to Erasure ("Right to be Forgotten"):</strong> Request deletion where processing is no longer necessary (subject to legal retention requirements)
              </li>
              <li>
                <strong>Right to Restriction:</strong> Limit processing in certain circumstances
              </li>
              <li>
                <strong>Right to Data Portability:</strong> Receive your data in structured, commonly used format
              </li>
              <li>
                <strong>Right to Object:</strong> Object to processing based on legitimate interests or direct marketing
              </li>
              <li>
                <strong>Right to Withdraw Consent:</strong> For consent-based processing, withdraw at any time
              </li>
              <li>
                <strong>Right to Lodge Complaint:</strong> With the Nigeria Data Protection Commission (NDPC)
              </li>
            </ul>
            <p className="text-body text-gray-600">
              To exercise your rights, email <a href="mailto:privacy@nccloan.ng" className="text-primary-600 hover:underline">privacy@nccloan.ng</a> or use the in-app request form. We respond within 30 days as required by NDPR.
            </p>
          </article>

          <article id="cookies">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">10. Cookies & Tracking</h2>
            <p className="text-body text-gray-600 mb-4">We use cookies and similar technologies:</p>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Essential:</strong> Authentication, security, session management (cannot be disabled)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Analytics:</strong> Usage patterns, performance monitoring (Google Analytics, Mixpanel)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Preferences:</strong> Language, theme, notification settings</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Marketing:</strong> Campaign tracking (with consent only)</li>
            </ul>
            <p className="text-body text-gray-600">
              Manage cookies via your browser settings or our cookie banner. Disabling essential cookies may break core functionality.
            </p>
            <p className="text-body text-gray-600 mt-4">
              <Link to="/cookies" className="text-primary-600 hover:underline font-medium">View our Cookie Policy →</Link>
            </p>
          </article>

          <article id="third-party">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">11. Third-Party Services</h2>
            <p className="text-body text-gray-600 mb-4">Our Services integrate with third parties that have their own privacy policies:</p>
            <ul className="space-y-3 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Paystack / Flutterwave:</strong> Payment processing - <a href="https://paystack.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Paystack Privacy</a> / <a href="https://flutterwave.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Flutterwave Privacy</a></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Credit Bureaus (CRC, FirstCentral):</strong> Credit reporting - regulated by CBN</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>Google Analytics / Mixpanel:</strong> Analytics - <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Google Privacy</a></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /><strong>AWS / Google Cloud:</strong> Infrastructure - <a href="https://aws.amazon.com/privacy/" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">AWS Privacy</a></li>
            </ul>
            <p className="text-body text-gray-600">
              We are not responsible for third-party privacy practices. Review their policies directly.
            </p>
          </article>

          <article id="children">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">12. Children's Privacy</h2>
            <p className="text-body text-gray-600 mb-4">
              Our Services are not directed to individuals under 18. We do not knowingly collect personal data from children. If you believe we have collected data from a minor, contact us immediately at <a href="mailto:privacy@nccloan.ng" className="text-primary-600 hover:underline">privacy@nccloan.ng</a> and we will delete it.
            </p>
          </article>

          <article id="international">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">13. International Data Transfers</h2>
            <p className="text-body text-gray-600 mb-4">
              Your data is primarily stored in Nigeria. Some service providers may process data outside Nigeria (e.g., cloud infrastructure). Where transfers occur, we ensure adequate safeguards:
            </p>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Standard Contractual Clauses (SCCs)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Adequacy decisions by NDPC</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Binding Corporate Rules (where applicable)</li>
            </ul>
          </article>

          <article id="changes">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">14. Changes to This Policy</h2>
            <p className="text-body text-gray-600 mb-4">
              We may update this policy to reflect changes in our practices, technology, or legal requirements. Material changes will be communicated via:
            </p>
            <ul className="space-y-2 text-body text-gray-600 mb-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Email notification (30 days prior)</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />In-app banner notification</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />Prominent notice on our website</li>
            </ul>
            <p className="text-body text-gray-600">
              Continued use after the effective date constitutes acceptance. The current version is always available at <code className="bg-gray-100 px-1.5 py-0.5 rounded text-sm">nccloan.ng/privacy</code>.
            </p>
          </article>

          <article id="contact">
            <h2 className="text-display-md font-heading font-bold text-gray-900 mb-4">15. Contact Us</h2>
            <p className="text-body text-gray-600 mb-4">For privacy questions, concerns, or to exercise your rights:</p>
            <address className="not-italic text-body text-gray-600 space-y-2">
              <p><strong>Data Protection Officer</strong></p>
              <p>NCC Loan Limited</p>
              <p>123 Victoria Island, Lagos, Nigeria</p>
              <p>Email: <a href="mailto:privacy@nccloan.ng" className="text-primary-600 hover:underline">privacy@nccloan.ng</a></p>
              <p>Phone: <a href="tel:+2348006225626" className="text-primary-600 hover:underline">+234-800-NCC-LOAN</a></p>
              <p>NDPC Registration: DPCO/2024/001234</p>
            </address>
          </article>
        </section>

        {/* Footer Note */}
        <section className="mt-16 p-8 bg-gray-100 rounded-2xl text-center">
          <p className="text-body-sm text-gray-600 max-w-2xl mx-auto">
            This Privacy Policy is part of our commitment to transparency and compliance with the Nigeria Data Protection Regulation (NDPR) 2019 and CBN regulatory requirements. We encourage you to review it periodically.
          </p>
        </section>
      </div>
    </div>
  )
}