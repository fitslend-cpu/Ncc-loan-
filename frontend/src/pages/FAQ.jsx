import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronDown, ChevronUp, ArrowRight, MessageSquare, Headphones, Mail, Phone } from 'lucide-react'

const categories = [
  { id: 'all', label: 'All Questions', count: 24 },
  { id: 'getting-started', label: 'Getting Started', count: 5 },
  { id: 'application', label: 'Loan Application', count: 6 },
  { id: 'repayment', label: 'Repayment', count: 5 },
  { id: 'account', label: 'Account & Verification', count: 4 },
  { id: 'security', label: 'Security & Privacy', count: 4 },
]

const faqs = [
  {
    id: 1,
    category: 'getting-started',
    q: 'What is NCC Loan?',
    a: 'NCC Loan is a licensed digital lending platform in Nigeria that provides fast, secure, and transparent loans to individuals and businesses. We offer various loan products including Quick Cash, Salary Advance, Business Boost, and Asset Finance with amounts up to ₦2M.'
  },
  {
    id: 2,
    category: 'getting-started',
    q: 'Is NCC Loan licensed and regulated?',
    a: 'Yes, NCC Loan is fully licensed by the Central Bank of Nigeria (CBN) and compliant with the Nigeria Data Protection Regulation (NDPR). We operate under strict regulatory oversight to ensure customer protection and fair lending practices.'
  },
  {
    id: 3,
    category: 'getting-started',
    q: 'What loan products do you offer?',
    a: 'We offer four main loan products: Quick Cash (₦5,000 - ₦100,000, 7-90 days), Salary Advance (₦10,000 - ₦500,000, 14-30 days), Business Boost (₦50,000 - ₦2,000,000, 3-12 months), and Asset Finance (₦20,000 - ₦1,000,000, 1-12 months).'
  },
  {
    id: 4,
    category: 'getting-started',
    q: 'Who can apply for a loan?',
    a: 'Nigerian citizens aged 18-60 with a valid BVN, active bank account, means of identification, and regular income source. Specific eligibility criteria vary by product - for example, Salary Advance requires employment verification.'
  },
  {
    id: 5,
    category: 'getting-started',
    q: 'How much can I borrow?',
    a: 'Loan amounts range from ₦5,000 to ₦2,000,000 depending on the product, your creditworthiness, income verification, and repayment history. First-time borrowers typically start with lower amounts that increase with good repayment history.'
  },
  {
    id: 6,
    category: 'application',
    q: 'How do I apply for a loan?',
    a: '1) Create an account on our platform, 2) Complete your profile and verify your BVN, 3) Choose a loan product, 4) Enter the amount and tenure, 5) Fill in employment and next-of-kin details, 6) Submit for instant review. Most decisions are made within 5 minutes.'
  },
  {
    id: 7,
    category: 'application',
    q: 'What documents do I need?',
    a: 'Typically: Valid government ID (NIN, Driver\'s License, or International Passport), BVN, 3-month bank statement, and proof of income (payslip or employment letter). Business Boost requires CAC registration and 6-month business bank statement.'
  },
  {
    id: 8,
    category: 'application',
    q: 'How long does approval take?',
    a: 'Most applications are approved within 5 minutes using our automated decision engine. In some cases requiring manual review, it may take up to 24 hours. You\'ll receive an SMS and email notification once a decision is made.'
  },
  {
    id: 9,
    category: 'application',
    q: 'Can I have multiple loans at once?',
    a: 'No, you can only have one active loan at a time. You must fully repay your current loan before applying for a new one. This is to ensure responsible lending and prevent over-indebtedness.'
  },
  {
    id: 10,
    category: 'application',
    q: 'Why was my application rejected?',
    a: 'Common reasons include: insufficient income for the requested amount, poor credit history, incomplete documentation, BVN mismatch, or existing overdue loans. You\'ll receive specific feedback via email. You can reapply after 30 days.'
  },
  {
    id: 11,
    category: 'application',
    q: 'How is my loan amount determined?',
    a: 'We assess your income, expenses, existing obligations, credit bureau data, and repayment history. Our algorithm calculates the maximum affordable amount based on a debt-to-income ratio that ensures comfortable repayment.'
  },
  {
    id: 12,
    category: 'repayment',
    q: 'How do I make a repayment?',
    a: 'You can repay via the app using Paystack (card, bank transfer, USSD) or Flutterwave. You can also make bank transfers to our virtual account. Payments are reflected instantly, and you\'ll receive a confirmation receipt.'
  },
  {
    id: 13,
    category: 'repayment',
    q: 'Can I repay early?',
    a: 'Yes! Early repayment is allowed and encouraged. You\'ll save on interest with no prepayment penalties. For reducing balance loans, you only pay interest for the period the loan was outstanding.'
  },
  {
    id: 14,
    category: 'repayment',
    q: 'What happens if I miss a payment?',
    a: 'Late fees apply after the due date (typically 1-2% daily on overdue amount). Your loan status changes to "overdue" and may affect your credit score. Please contact us immediately if you\'re having difficulty - we offer extension options.'
  },
  {
    id: 15,
    category: 'repayment',
    q: 'Can I extend my loan tenure?',
    a: 'Yes, you can request an extension of 1-30 days through the app. An extension fee applies (typically 2% of outstanding per week). This must be requested before the due date. Extensions are subject to approval.'
  },
  {
    id: 16,
    category: 'repayment',
    q: 'How do I check my loan balance?',
    a: 'Log into your dashboard to see your outstanding balance, next payment due date, and full repayment schedule. You\'ll also receive SMS reminders 3 days before and on the due date.'
  },
  {
    id: 17,
    category: 'account',
    q: 'How do I verify my BVN?',
    a: 'Go to Profile → Verification → Enter your 11-digit BVN. We\'ll verify it with the credit bureau instantly. BVN verification is required before applying for any loan and unlocks higher loan limits.'
  },
  {
    id: 18,
    category: 'account',
    q: 'Why do I need to verify my email and phone?',
    a: 'Verification ensures we can reach you with important updates about your loan, payment reminders, and security alerts. It also helps prevent fraud and unauthorized account access.'
  },
  {
    id: 19,
    category: 'account',
    q: 'How do I update my personal information?',
    a: 'Go to Profile → Personal Info to update your name, address, date of birth, and other details. Some changes (like phone number) may require re-verification for security.'
  },
  {
    id: 20,
    category: 'account',
    q: 'Can I change my bank account for disbursement?',
    a: 'Yes, you can add multiple bank accounts in Profile → Bank Accounts. Set one as default for loan disbursements. We verify account ownership via Paystack/Flutterwave before enabling it.'
  },
  {
    id: 21,
    category: 'security',
    q: 'Is my personal data secure?',
    a: 'Absolutely. We use bank-grade 256-bit encryption for all data transmission and storage. We\'re NDPR compliant and never share your data with third parties without consent, except as required by law or credit bureau reporting.'
  },
  {
    id: 22,
    category: 'security',
    q: 'How do you protect against fraud?',
    a: 'Multi-layer security including: BVN verification, device fingerprinting, OTP authentication, transaction monitoring, IP tracking, and partnership with credit bureaus (CRC, FirstCentral) for identity verification.'
  },
  {
    id: 23,
    category: 'security',
    q: 'What if I lose access to my account?',
    a: 'Use the "Forgot Password" link on the login page. You can reset via email or phone. For additional security concerns, contact support immediately. We can temporarily freeze your account if needed.'
  },
  {
    id: 24,
    category: 'security',
    q: 'Do you report to credit bureaus?',
    a: 'Yes, as a licensed lender, we report loan performance to licensed credit bureaus (CRC, FirstCentral) as required by CBN regulations. Good repayment history improves your credit score; defaults negatively impact it.'
  },
]

export function FAQ() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedItems, setExpandedItems] = useState(new Set())

  const filteredFAQs = faqs.filter(faq => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory
    const matchesSearch = faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.a.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const toggleExpand = (id) => {
    setExpandedItems(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Hero */}
        <section className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-display-xl font-heading font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-body-lg text-gray-600">
            Find quick answers to common questions about our loans, application process, 
            repayment options, and more.
          </p>
        </section>

        {/* Search & Categories */}
        <div className="max-w-4xl mx-auto mb-12">
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions..."
              className="input pl-12"
            />
          </div>

          <div className="flex flex-wrap gap-2 mb-8" role="tablist">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setActiveCategory(cat.id); setSearchQuery(''); }}
                role="tab"
                aria-selected={activeCategory === cat.id}
                className={`px-4 py-2 rounded-xl text-body-sm font-medium transition-all ${
                  activeCategory === cat.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.label} <span className="text-xs opacity-70">({cat.count})</span>
              </button>
            ))}
          </div>

          {/* FAQ List */}
          <div className="space-y-4">
            {filteredFAQs.length > 0 ? (
              filteredFAQs.map((faq) => (
                <details
                  key={faq.id}
                  className="card-padded group"
                  open={expandedItems.has(faq.id)}
                  onToggle={() => toggleExpand(faq.id)}
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none font-medium text-gray-900">
                    <span className="pr-4">{faq.q}</span>
                    {expandedItems.has(faq.id) ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0 transition-transform" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0 transition-transform" />
                    )}
                  </summary>
                  <p className="text-body text-gray-600 mt-4 pb-2 border-t border-gray-100">{faq.a}</p>
                </details>
              ))
            ) : (
              <div className="card-padded text-center py-12">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-2">No questions found</h3>
                <p className="text-body text-gray-600 mb-4">
                  Try adjusting your search or selecting a different category.
                </p>
                <button
                  onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
                  className="btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Still need help? */}
          <div className="mt-16 card-padded bg-primary-50 border-primary-100 text-center">
            <h3 className="font-heading font-semibold text-heading-lg text-primary-900 mb-2">Still need help?</h3>
            <p className="text-body text-primary-800 mb-6 max-w-xl mx-auto">
              Can't find the answer you're looking for? Our support team is here to help.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact" className="btn-primary">
                <MessageSquare className="w-4 h-4" />
                Contact Support
              </Link>
              <a href="mailto:support@nccloan.ng" className="btn-outline">
                <Mail className="w-4 h-4" />
                Email Us
              </a>
              <a href="tel:+2348006225626" className="btn-outline">
                <Phone className="w-4 h-4" />
                Call Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}