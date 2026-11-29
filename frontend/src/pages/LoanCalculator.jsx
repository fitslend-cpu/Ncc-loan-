import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Calculator, CreditCard, TrendingUp, AlertCircle, CheckCircle, Info } from 'lucide-react'
import { formatNaira, calculateRepayment, loanProducts: sampleProducts } from '../utils/formatters'
import api from '../utils/api'

const products = [
  { id: 'quick-cash', name: 'Quick Cash', min: 5000, max: 100000, rate: 15, minTenure: 7, maxTenure: 90, type: 'flat', fee: 2.5 },
  { id: 'salary-advance', name: 'Salary Advance', min: 10000, max: 500000, rate: 10, minTenure: 14, maxTenure: 30, type: 'reducing', fee: 1.5 },
  { id: 'business-boost', name: 'Business Boost', min: 50000, max: 2000000, rate: 18, minTenure: 90, maxTenure: 365, type: 'reducing', fee: 3 },
  { id: 'asset-finance', name: 'Asset Finance', min: 20000, max: 1000000, rate: 20, minTenure: 30, maxTenure: 365, type: 'flat', fee: 2 },
]

export function LoanCalculator() {
  const [selectedProduct, setSelectedProduct] = useState(products[0])
  const [amount, setAmount] = useState(50000)
  const [tenure, setTenure] = useState(30)
  const [calculation, setCalculation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [schedule, setSchedule] = useState([])

  // Fetch calculation from API
  const fetchCalculation = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await api.get('/loan-calculator', {
        params: {
          product_id: products.findIndex(p => p.id === selectedProduct.id) + 1,
          amount,
          tenure,
        }
      })
      setCalculation(response.data.calculation)
      setSchedule(response.data.calculation?.schedule || [])
    } catch (err) {
      // Fallback to local calculation
      const localCalc = calculateRepayment(amount, selectedProduct.rate, Math.ceil(tenure / 30), selectedProduct.type)
      const processingFee = amount * (selectedProduct.fee / 100)
      const totalRepayable = localCalc.totalRepayable + processingFee
      
      setCalculation({
        ...localCalc,
        principal: amount,
        processing_fee: processingFee,
        total_repayable: totalRepayable,
        monthly_repayment: totalRepayable / Math.ceil(tenure / 30),
      })
      
      // Generate schedule locally
      const installments = Math.ceil(tenure / 30)
      const scheduleData = []
      for (let i = 1; i <= installments; i++) {
        const dueDate = new Date()
        dueDate.setMonth(dueDate.getMonth() + i)
        scheduleData.push({
          installment_number: i,
          due_date: dueDate.toISOString().split('T')[0],
          amount_due: Math.round(totalRepayable / installments * 100) / 100,
        })
      }
      setSchedule(scheduleData)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCalculation()
  }, [selectedProduct, amount, tenure])

  const handleAmountChange = (value) => {
    const numValue = Math.max(selectedProduct.min, Math.min(selectedProduct.max, value))
    setAmount(numValue)
  }

  const handleTenureChange = (value) => {
    const numValue = Math.max(selectedProduct.minTenure, Math.min(selectedProduct.maxTenure, value))
    setTenure(numValue)
  }

  const formatCurrency = (value) => formatNaira(value, { showDecimals: true })

  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <section className="relative py-16 md:py-24 bg-gradient-to-b from-primary-50 via-white to-white overflow-hidden">
        <div className="absolute inset-0 hero-pattern opacity-50" aria-hidden="true" />
        <div className="container-custom relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-display-lg font-heading font-bold text-gray-900 mb-4">
              Loan Calculator
            </h1>
            <p className="text-body-lg text-gray-600">
              Calculate your exact repayment amounts. No hidden fees, full transparency.
            </p>
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section className="py-12 md:py-16">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Input Panel */}
            <div className="lg:sticky lg:top-24">
              <div className="card-padded">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-heading font-semibold text-heading-lg text-gray-900">Loan Details</h2>
                  <span className="badge-primary">Live Calculation</span>
                </div>

                {/* Product Selector */}
                <div className="mb-6">
                  <label className="label">Loan Product</label>
                  <div className="grid grid-cols-2 gap-3">
                    {products.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => setSelectedProduct(product)}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${
                          selectedProduct.id === product.id
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-body-sm text-gray-500">{product.rate}% p.a. • {product.minTenure}-{product.maxTenure} days</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount Slider */}
                <div className="mb-6">
                  <div className="flex justify-between mb-2">
                    <label className="label mb-0">Loan Amount</label>
                    <span className="font-semibold text-gray-900">{formatCurrency(amount)}</span>
                  </div>
                  <input
                    type="range"
                    min={selectedProduct.min}
                    max={selectedProduct.max}
                    step={5000}
                    value={amount}
                    onChange={(e) => handleAmountChange(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none accent-primary-600"
                    aria-label="Loan amount"
                  />
                  <div className="flex justify-between text-caption text-gray-500 mt-1">
                    <span>Min: {formatNaira(selectedProduct.min, { compact: true })}</span>
                    <span>Max: {formatNaira(selectedProduct.max, { compact: true })}</span>
                  </div>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => handleAmountChange(Number(e.target.value) || selectedProduct.min)}
                    min={selectedProduct.min}
                    max={selectedProduct.max}
                    step={5000}
                    className="input mt-3 text-center font-semibold text-heading-md"
                  />
                </div>

                {/* Tenure Slider */}
                <div className="mb-6">
                  <div className="flex justify-between mb-2">
                    <label className="label mb-0">Repayment Period</label>
                    <span className="font-semibold text-gray-900">{tenure} days</span>
                  </div>
                  <input
                    type="range"
                    min={selectedProduct.minTenure}
                    max={selectedProduct.maxTenure}
                    step={1}
                    value={tenure}
                    onChange={(e) => handleTenureChange(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none accent-primary-600"
                    aria-label="Repayment period"
                  />
                  <div className="flex justify-between text-caption text-gray-500 mt-1">
                    <span>Min: {selectedProduct.minTenure} days</span>
                    <span>Max: {selectedProduct.maxTenure} days</span>
                  </div>
                </div>

                {/* Quick Tenure Buttons */}
                <div className="mb-8">
                  <label className="label mb-3">Quick Select</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[7, 14, 30, 60].map((days) => (
                      <button
                        key={days}
                        onClick={() => handleTenureChange(days)}
                        className={`py-2 rounded-lg text-body-sm font-medium transition-colors ${
                          tenure === days
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {days}d
                      </button>
                    ))}
                  </div>
                </div>

                {/* Apply Button */}
                <Link
                  to={`/apply-loan/${selectedProduct.id}`}
                  className="btn-primary w-full justify-center py-4 text-heading-sm"
                >
                  Apply for {selectedProduct.name}
                  <TrendingUp className="w-5 h-5" />
                </Link>
              </div>

              {/* Info Box */}
              <div className="card-padded mt-6 bg-primary-50 border-primary-100">
                <div className="flex gap-3">
                  <Info className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-primary-900">Important Notes</h4>
                    <ul className="text-body-sm text-primary-800 mt-2 space-y-1">
                      <li>• Interest rates are annual percentages</li>
                      <li>• Processing fee deducted upfront</li>
                      <li>• Late fees apply after due date</li>
                      <li>• Early repayment saves interest</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Results Panel */}
            <div>
              <div className="card-padded h-full">
                <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Repayment Breakdown</h2>

                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="skeleton h-12 rounded-xl" />
                    ))}
                  </div>
                ) : calculation ? (
                  <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-body-sm text-gray-500">Principal</p>
                        <p className="text-heading-md font-heading font-bold text-gray-900">{formatCurrency(calculation.principal)}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-body-sm text-gray-500">Interest</p>
                        <p className="text-heading-md font-heading font-bold text-primary-600">{formatCurrency(calculation.interest)}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-body-sm text-gray-500">Processing Fee</p>
                        <p className="text-heading-md font-heading font-bold text-amber-600">{formatCurrency(calculation.processing_fee)}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-body-sm text-gray-500">Disbursed Amount</p>
                        <p className="text-heading-md font-heading font-bold text-green-600">{formatCurrency(calculation.disbursed_amount || calculation.principal - calculation.processing_fee)}</p>
                      </div>
                    </div>

                    {/* Total Repayable - Highlighted */}
                    <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 mb-8 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-body-sm text-primary-100">Total Repayable</p>
                          <p className="text-display-sm font-heading font-bold">{formatCurrency(calculation.total_repayable)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-body-sm text-primary-100">Monthly Payment</p>
                          <p className="text-heading-lg font-heading font-bold">{formatCurrency(calculation.monthly_repayment)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Repayment Schedule */}
                    <div>
                      <h3 className="font-heading font-semibold text-heading-md text-gray-900 mb-4">Repayment Schedule</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full" role="table">
                          <thead>
                            <tr className="border-b border-gray-200">
                              <th className="text-left py-3 px-4 text-body-sm font-medium text-gray-500">#</th>
                              <th className="text-left py-3 px-4 text-body-sm font-medium text-gray-500">Due Date</th>
                              <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Amount Due</th>
                            </tr>
                          </thead>
                          <tbody>
                            {schedule.slice(0, 12).map((item, index) => (
                              <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="py-3 px-4 text-body text-gray-900">{item.installment_number}</td>
                                <td className="py-3 px-4 text-body text-gray-600">{formatDate(item.due_date)}</td>
                                <td className="py-3 px-4 text-right text-body font-medium text-gray-900">{formatCurrency(item.amount_due)}</td>
                              </tr>
                            ))}
                            {schedule.length > 12 && (
                              <tr>
                                <td colSpan={3} className="py-4 text-center text-body-sm text-gray-500">
                                  ... and {schedule.length - 12} more installments
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                ) : error ? (
                  <div className="text-center py-12">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <p className="text-gray-600">Unable to calculate. Please try again.</p>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Calculator className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">Calculating...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Comparison */}
      <section className="py-16 bg-gray-50">
        <div className="container-custom">
          <h2 className="text-display-md font-heading font-bold text-gray-900 text-center mb-12">
            Compare Loan Products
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
                      {formatNaira(p.min, { compact: true })} - {formatNaira(p.max, { compact: true })}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <td className="py-4 px-6 font-medium text-gray-900">Interest Rate (p.a.)</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600">{p.rate}%</td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200">
                  <td className="py-4 px-6 font-medium text-gray-900">Interest Type</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600 capitalize">{p.type}</td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <td className="py-4 px-6 font-medium text-gray-900">Tenure Range</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600">{p.minTenure}-{p.maxTenure} days</td>
                  ))}
                </tr>
                <tr className="border-b border-gray-200">
                  <td className="py-4 px-6 font-medium text-gray-900">Processing Fee</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-4 px-6 text-gray-600">{p.fee}%</td>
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
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="container-custom text-center">
          <h2 className="text-display-md font-heading font-bold mb-4">Ready to Apply?</h2>
          <p className="text-body-lg text-primary-100 mb-8 max-w-2xl mx-auto">
            Choose your loan product and get funds in minutes. No collateral, no hidden fees.
          </p>
          <Link to="/apply-loan" className="btn bg-white text-primary-600 hover:bg-primary-50 btn-xl">
            Start Your Application
            <TrendingUp className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  )
}

// Helper function for date formatting
function formatDate(dateStr) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-NG', { day: '2-digit', month: 'short', year: 'numeric' })
}