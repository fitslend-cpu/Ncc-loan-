import { Link } from 'react-router-dom'
import { ArrowRight, Shield, Zap, Users, Star, Smartphone, CreditCard, CheckCircle, TrendingUp, Target } from 'lucide-react'
import { formatNaira } from '../utils/formatters'

const features = [
  {
    icon: Zap,
    title: 'Instant Approval',
    description: 'Get approved in minutes with our automated decision engine. No long waits or paperwork.',
  },
  {
    icon: Shield,
    title: 'Bank-Grade Security',
    description: 'Your data is protected with 256-bit encryption and CBN-licensed security standards.',
  },
  {
    icon: Users,
    title: 'No Collateral Required',
    description: 'Access loans up to ₦2M without any collateral. Just your BVN and income verification.',
  },
  {
    icon: Star,
    title: 'Transparent Pricing',
    description: 'No hidden fees. See exactly what you\'ll pay before you apply. What you see is what you pay.',
  },
  {
    icon: Smartphone,
    title: '100% Digital',
    description: 'Apply, get approved, and receive funds entirely from your phone. No branch visits needed.',
  },
  {
    icon: CreditCard,
    title: 'Flexible Repayment',
    description: 'Choose repayment terms from 7 days to 12 months. Extend if you need more time.',
  },
]

const loanProducts = [
  {
    id: 'quick-cash',
    name: 'Quick Cash',
    tagline: 'Instant cash for emergencies',
    minAmount: 5000,
    maxAmount: 100000,
    interestRate: 15,
    tenure: '7-90 days',
    icon: Zap,
    color: 'from-orange-500 to-red-500',
    features: ['Instant approval', 'No collateral', '7-90 days tenure', 'Minimal docs'],
    cta: 'Apply Now',
  },
  {
    id: 'salary-advance',
    name: 'Salary Advance',
    tagline: 'Get your salary early',
    minAmount: 10000,
    maxAmount: 500000,
    interestRate: 10,
    tenure: '14-30 days',
    icon: CreditCard,
    color: 'from-green-500 to-emerald-500',
    features: ['Lower interest', 'Salary deduction', 'No guarantor', 'Quick disbursement'],
    cta: 'Get Advance',
  },
  {
    id: 'business-boost',
    name: 'Business Boost',
    tagline: 'Funding for your business',
    minAmount: 50000,
    maxAmount: 2000000,
    interestRate: 18,
    tenure: '3-12 months',
    icon: TrendingUp,
    color: 'from-purple-500 to-violet-500',
    features: ['Higher amounts', 'Longer tenure', 'Business advisory', 'Top-up facility'],
    cta: 'Boost Business',
  },
  {
    id: 'asset-finance',
    name: 'Asset Finance',
    tagline: 'Buy now, pay later for assets',
    minAmount: 20000,
    maxAmount: 1000000,
    interestRate: 20,
    tenure: '1-12 months',
    icon: Target,
    color: 'from-amber-500 to-orange-500',
    features: ['Asset as collateral', 'Flexible terms', 'Quick processing', 'Insurance included'],
    cta: 'Finance Asset',
  },
]

const stats = [
  { label: 'Happy Customers', value: '50,000+', icon: Users },
  { label: 'Loans Disbursed', value: formatNaira(2500000000, { compact: true }), icon: CreditCard },
  { label: 'Approval Rate', value: '94%', icon: CheckCircle },
  { label: 'Avg. Disbursement', value: '< 5 mins', icon: Zap },
]

const testimonials = [
  {
    name: 'Adebayo O.',
    role: 'Software Engineer, Lagos',
    content: 'Got ₦150,000 for my rent renewal in 3 minutes. The process was seamless and the interest rate was fair. Highly recommended!',
    rating: 5,
  },
  {
    name: 'Fatima K.',
    role: 'Small Business Owner, Kano',
    content: 'Business Boost helped me restock my shop before Sallah. Got ₦500,000 approved same day. The flexible repayment saved my business.',
    rating: 5,
  },
  {
    name: 'Chinedu E.',
    role: 'Teacher, Enugu',
    content: 'Salary Advance is a lifesaver. I get my salary early whenever I have emergencies. No paperwork, just BVN verification.',
    rating: 5,
  },
]

export function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-16 overflow-hidden bg-gradient-to-b from-primary-50 via-white to-white">
        <div className="absolute inset-0 hero-pattern opacity-50" aria-hidden="true" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary-100/50 to-transparent" aria-hidden="true" />
        
        <div className="container-custom relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Content */}
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 px-4 py-2 rounded-full text-body-sm font-medium mb-6">
                <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                Licensed by CBN • Secured with 256-bit encryption
              </div>
              
              <h1 className="text-display-xl font-heading font-bold text-gray-900 mb-6 text-balance">
                Fast, Secure Loans{' '}
                <span className="text-gradient">for Every Nigerian</span>
              </h1>
              
              <p className="text-body-lg text-gray-600 mb-8 max-w-xl">
                Access instant cash loans, salary advances, and business funding up to ₦2M. 
                No collateral, minimal documentation, and funds in your account within minutes.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to="/apply-loan" className="btn-primary btn-xl text-center">
                  Get Your Loan Now
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/loan-calculator" className="btn-outline btn-xl text-center">
                  Calculate Repayment
                </Link>
              </div>
              
              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center gap-6 text-body-sm text-gray-500">
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="font-medium text-gray-900">4.8</span>
                  <span>(2,500+ reviews)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>CBN Licensed</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-blue-500" />
                  <span>NDPR Compliant</span>
                </div>
              </div>
            </div>
            
            {/* Right - Loan Calculator Preview */}
            <div className="relative animate-slide-up animate-delay-200">
              <div className="card-padded bg-white/90 backdrop-blur-sm shadow-large border border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-heading font-semibold text-heading-lg text-gray-900">Quick Calculator</h3>
                  <span className="badge-primary">Try it free</span>
                </div>
                
                <div className="space-y-5">
                  <div>
                    <label className="label">Loan Amount</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₦</span>
                      <input
                        type="number"
                        defaultValue={50000}
                        min={5000}
                        max={2000000}
                        step={5000}
                        className="input pl-8"
                        placeholder="50,000"
                      />
                    </div>
                    <div className="mt-2">
                      <input
                        type="range"
                        min={5000}
                        max={2000000}
                        step={5000}
                        defaultValue={50000}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none accent-primary-600"
                      />
                    </div>
                    <p className="text-caption text-gray-500 mt-1">₦5,000 - ₦2,000,000</p>
                  </div>
                  
                  <div>
                    <label className="label">Repayment Period</label>
                    <select className="input appearance-none bg-no-repeat bg-right pr-10" defaultValue="30">
                      <option value="7">7 days</option>
                      <option value="14">14 days</option>
                      <option value="30">30 days</option>
                      <option value="60">60 days</option>
                      <option value="90">90 days</option>
                    </select>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Principal</span>
                      <span className="font-medium text-gray-900">₦50,000</span>
                    </div>
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Interest (15%)</span>
                    <span className="font-medium text-gray-900">₦7,500</span>
                    </div>
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Processing Fee (2.5%)</span>
                      <span className="font-medium text-gray-900">₦1,250</span>
                    </div>
                    <hr className="border-gray-200" />
                    <div className="flex justify-between text-heading-sm font-semibold">
                      <span className="text-gray-900">Total Repayable</span>
                      <span className="text-primary-600">₦58,750</span>
                    </div>
                    <div className="flex justify-between text-body-sm text-gray-600">
                      <span>Monthly Payment</span>
                      <span className="font-medium">₦58,750</span>
                    </div>
                  </div>
                  
                  <Link to="/apply-loan" className="btn-primary w-full justify-center py-3">
                    Apply for This Loan
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              
              {/* Floating stats */}
              <div className="absolute -bottom-6 -left-6 md:-left-8 lg:-left-12 grid grid-cols-2 gap-4">
                <div className="card-padded text-center">
                  <p className="text-display-sm font-heading font-bold text-primary-600">₦58,750</p>
                  <p className="text-body-sm text-gray-500">Total Repayment</p>
                </div>
                <div className="card-padded text-center">
                  <p className="text-display-sm font-heading font-bold text-gray-900">30 days</p>
                  <p className="text-body-sm text-gray-500">Repayment Period</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-7 h-7 text-primary-400" />
                </div>
                <p className="text-display-md font-heading font-bold text-white mb-1">{stat.value}</p>
                <p className="text-body text-gray-400">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Loan Products */}
      <section id="products" className="section">
        <div className="container-custom">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-display-lg font-heading font-bold text-gray-900 mb-4">
              Choose the Right Loan for You
            </h2>
            <p className="text-body-lg text-gray-600">
              Four flexible loan products designed for different needs. Compare and choose the best fit.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {loanProducts.map((product) => (
              <Link
                key={product.id}
                to={`/apply-loan/${product.id}`}
                className="card-hover card-padded group h-full"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br group-hover:scale-110 transition-transform duration-300"
                     style={{ background: product.color }}>
                  <product.icon className="w-7 h-7 text-white" />
                </div>
                
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mt-6 mb-1">{product.name}</h3>
                <p className="text-body-sm text-gray-500 mb-4">{product.tagline}</p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-body-sm">
                    <span className="text-gray-600">Amount Range</span>
                    <span className="font-medium text-gray-900">
                      {formatNaira(product.minAmount, { compact: true })} - {formatNaira(product.maxAmount, { compact: true })}
                    </span>
                  </div>
                  <div className="flex justify-between text-body-sm">
                    <span className="text-gray-600">Interest Rate</span>
                    <span className="font-medium text-gray-900">{product.interestRate}% p.a.</span>
                  </div>
                  <div className="flex justify-between text-body-sm">
                    <span className="text-gray-600">Tenure</span>
                    <span className="font-medium text-gray-900">{product.tenure}</span>
                  </div>
                </div>
                
                <ul className="space-y-2 mb-6" role="list">
                  {product.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-body-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <button className="btn-outline w-full justify-center group-hover:bg-primary-50">
                  {product.cta}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </Link>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/loan-products" className="btn-ghost">
              View All Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section bg-gray-50">
        <div className="container-custom">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-display-lg font-heading font-bold text-gray-900 mb-4">
              Get Your Loan in 3 Simple Steps
            </h2>
            <p className="text-body-lg text-gray-600">
              No paperwork, no branch visits. Everything happens on your phone.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="relative text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-6 text-white font-heading font-bold text-2xl">1</div>
              <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">Apply Online</h3>
              <p className="text-body text-gray-600">Fill our simple application form with your details. Takes less than 5 minutes.</p>
            </div>
            
            <div className="relative text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-6 text-white font-heading font-bold text-2xl">2</div>
              <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">Get Approved</h3>
              <p className="text-body text-gray-600">Our automated system reviews your application instantly. 94% approval rate.</p>
            </div>
            
            <div className="relative text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-6 text-white font-heading font-bold text-2xl">3</div>
              <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-3">Receive Funds</h3>
              <p className="text-body text-gray-600">Money transferred directly to your bank account within minutes. 24/7.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="container-custom">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-display-lg font-heading font-bold text-gray-900 mb-4">
              Trusted by Thousands of Nigerians
            </h2>
            <p className="text-body-lg text-gray-600">
              See what our customers have to say about their experience with NCC Loan.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card-padded">
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-body text-gray-700 mb-6">"{testimonial.content}"</p>
                <div className="border-t border-gray-100 pt-4">
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-body-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-primary-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 hero-pattern opacity-10" aria-hidden="true" />
        <div className="container-custom relative z-10 text-center">
          <h2 className="text-display-lg font-heading font-bold mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-body-lg text-primary-100 mb-8 max-w-2xl mx-auto">
            Join 50,000+ Nigerians who trust NCC Loan for their financial needs. 
            Apply now and get funds in minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/apply-loan" className="btn bg-white text-primary-600 hover:bg-primary-50 btn-xl">
              Apply for a Loan
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/loan-calculator" className="btn border-2 border-white text-white hover:bg-white/10 btn-xl">
              Calculate Your Loan
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}