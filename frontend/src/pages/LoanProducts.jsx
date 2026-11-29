import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Shield, Zap, Users, Star, CreditCard, TrendingUp, Target, CheckCircle, Loader2 } from 'lucide-react'
import { formatNaira } from '../utils/formatters'
import api from '../utils/api'

const productIcons = {
  'zap': Zap,
  'briefcase': CreditCard,
  'trending-up': TrendingUp,
  'package': Target,
}

const productColors = {
  'quick-cash': 'from-orange-500 to-red-500',
  'salary-advance': 'from-green-500 to-emerald-500',
  'business-boost': 'from-purple-500 to-violet-500',
  'asset-finance': 'from-amber-500 to-orange-500',
}

export function LoanProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get('/loan-products')
        setProducts(response.data.products)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load products')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="container-custom py-8">
          <div className="text-center mb-12 animate-pulse">
            <div className="skeleton h-8 w-1/3 mx-auto rounded mb-4" />
            <div className="skeleton h-4 w-1/2 mx-auto rounded" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="card-padded animate-pulse">
                <div className="skeleton h-14 w-14 rounded-2xl mb-6" />
                <div className="skeleton h-6 w-3/4 mb-2" />
                <div className="skeleton h-4 w-1/2 mb-4" />
                <div className="space-y-3">
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-4 w-full" />
                </div>
                <div className="skeleton h-10 w-full rounded-lg mt-6" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="container-custom py-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-heading-lg font-heading font-semibold text-gray-900 mb-2">Unable to load products</h2>
          <p className="text-body text-gray-600 mb-6">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">Try Again</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Hero */}
        <section className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-display-xl font-heading font-bold text-gray-900 mb-4">
            Our Loan Products
          </h1>
          <p className="text-body-lg text-gray-600">
            Choose from four flexible loan products designed for different financial needs. 
            Compare features and find the perfect fit for you.
          </p>
        </section>

        {/* Product Cards */}
        <section aria-label="Loan products">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {products.map((product) => {
              const Icon = productIcons[product.icon] || CreditCard
              const color = productColors[product.slug] || 'from-primary-500 to-primary-600'
              
              return (
                <Link
                  key={product.id}
                  to={`/apply-loan/${product.slug}`}
                  className="card-hover card-padded group h-full"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br group-hover:scale-110 transition-transform duration-300"
                       style={{ background: color }}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  
                  <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mt-6 mb-1">{product.name}</h3>
                  <p className="text-body-sm text-gray-500 mb-4">{product.short_description}</p>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Amount Range</span>
                      <span className="font-medium text-gray-900">
                        {formatNaira(product.min_amount, { compact: true })} - {formatNaira(product.max_amount, { compact: true })}
                      </span>
                    </div>
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Interest Rate</span>
                      <span className="font-medium text-gray-900">{product.interest_rate}% p.a.</span>
                    </div>
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Tenure</span>
                      <span className="font-medium text-gray-900">{product.min_tenure_days}-{product.max_tenure_days} days</span>
                    </div>
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Interest Type</span>
                      <span className="font-medium text-gray-900 capitalize">{product.interest_type}</span>
                    </div>
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Processing Fee</span>
                      <span className="font-medium text-gray-900">{product.processing_fee}%</span>
                    </div>
                  </div>
                  
                  <ul className="space-y-2 mb-6" role="list">
                    {product.features?.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-body-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <button className="btn-outline w-full justify-center group-hover:bg-primary-50">
                    {product.cta || 'Apply Now'}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Comparison Table */}
        <section className="mb-16">
          <h2 className="text-display-md font-heading font-bold text-gray-900 text-center mb-12">
            Compare Products
          </h2>
          
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]" role="table">
              <thead>
                <tr className="bg-gray-900 text-white">
                  <th className="text-left py-4 px-6 text-body-sm font-medium">Feature</th>
                  {products.map((p) => (
                    <th key={p.id} className="text-left py-4 px-6 text-body-sm font-medium">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="py-4 px-6 font-medium text-gray-900">Loan Amount</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600">
                      {formatNaira(p.min_amount, { compact: true })} - {formatNaira(p.max_amount, { compact: true })}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <td className="py-4 px-6 font-medium text-gray-900">Interest Rate (p.a.)</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600">{p.interest_rate}%</td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200">
                  <td className="py-4 px-6 font-medium text-gray-900">Interest Type</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600 capitalize">{p.interest_type}</td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <td className="py-4 px-6 font-medium text-gray-900">Tenure Range</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600">{p.min_tenure_days}-{p.max_tenure_days} days</td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200">
                  <td className="py-4 px-6 font-medium text-gray-900">Processing Fee</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600">{p.processing_fee}%</td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <td className="py-4 px-6 font-medium text-gray-900">Best For</td>
                  <td className="py-4 px-6 text-gray-600">Emergencies, quick cash</td>
                  <td className="py-4 px-6 text-gray-600">Salary earners</td>
                  <td className="py-4 px-6 text-gray-600">Business owners</td>
                  <td className="py-4 px-6 text-gray-600">Asset purchases</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="bg-primary-600 text-white rounded-3xl p-8 md:p-12">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-display-lg font-heading font-bold mb-4">
              Why Choose NCC Loan?
            </h2>
            <p className="text-body-lg text-primary-100 mb-10 max-w-2xl mx-auto">
              Join 50,000+ Nigerians who trust us for their financial needs. 
              Fast, secure, and transparent lending.
            </p>
            
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { icon: Zap, title: 'Instant Approval', desc: 'Get approved in minutes' },
                { icon: Shield, title: 'Bank-Grade Security', desc: '256-bit encryption' },
                { icon: Users, title: 'No Collateral', desc: 'Up to ₦2M without assets' },
                { icon: Star, title: 'Transparent Fees', desc: 'No hidden charges' },
              ].map((feature, index) => (
                <div key={index} className="text-center">
                  <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-heading font-semibold text-heading-md mb-2">{feature.title}</h3>
                  <p className="text-body-sm text-primary-100">{feature.desc}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-10">
              <Link to="/apply-loan" className="btn bg-white text-primary-600 hover:bg-primary-50 btn-xl inline-flex">
                Get Started Now
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}