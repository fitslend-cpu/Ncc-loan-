import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Loader2, CreditCard, AlertCircle, CheckCircle2, ArrowLeft, Shield, Zap, Users, Star, ExternalLink } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { formatNaira, nigerianStates, nigerianBanks, validateNigerianPhone } from '../../utils/formatters'
import { calculateRepayment } from '../../utils/formatters'

const products = [
  { id: 1, slug: 'quick-cash', name: 'Quick Cash', min: 5000, max: 100000, rate: 15, minTenure: 7, maxTenure: 90, type: 'flat', fee: 2.5 },
  { id: 2, slug: 'salary-advance', name: 'Salary Advance', min: 10000, max: 500000, rate: 10, minTenure: 14, maxTenure: 30, type: 'reducing', fee: 1.5 },
  { id: 3, slug: 'business-boost', name: 'Business Boost', min: 50000, max: 2000000, rate: 18, minTenure: 90, maxTenure: 365, type: 'reducing', fee: 3 },
  { id: 4, slug: 'asset-finance', name: 'Asset Finance', min: 20000, max: 1000000, rate: 20, minTenure: 30, maxTenure: 365, type: 'flat', fee: 2 },
]

const applicationSchema = z.object({
  product_id: z.number().min(1, 'Please select a loan product'),
  amount: z.number().min(1000, 'Minimum amount is ₦1,000'),
  tenure: z.number().min(7, 'Minimum tenure is 7 days'),
  purpose: z.string().min(10, 'Purpose must be at least 10 characters'),
  employer_name: z.string().min(2, 'Employer name is required'),
  employer_phone: z.string().refine(validateNigerianPhone, 'Valid Nigerian phone number required'),
  employer_address: z.string().min(5, 'Employer address is required'),
  next_of_kin_name: z.string().min(2, 'Next of kin name is required'),
  next_of_kin_phone: z.string().refine(validateNigerianPhone, 'Valid Nigerian phone number required'),
  next_of_kin_relationship: z.string().min(2, 'Relationship is required'),
  bank_account_id: z.number().optional(),
  terms_accepted: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms and conditions' }) }),
})

export function ApplyLoan() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [calculation, setCalculation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [bankAccounts, setBankAccounts] = useState([])
  const [showCalculation, setShowCalculation] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(applicationSchema),
    mode: 'onBlur',
    defaultValues: {
      amount: 50000,
      tenure: 30,
    },
  })

  const amount = watch('amount', 50000)
  const tenure = watch('tenure', 30)
  const watchedProductId = watch('product_id')

  useEffect(() => {
    if (productId) {
      const product = products.find(p => p.slug === productId)
      if (product) {
        setSelectedProduct(product)
        setValue('product_id', product.id)
      }
    }
  }, [productId, setValue])

  useEffect(() => {
    if (watchedProductId) {
      const product = products.find(p => p.id === watchedProductId)
      if (product) {
        setSelectedProduct(product)
        // Clamp amount and tenure to product limits
        setValue('amount', Math.max(product.min, Math.min(product.max, amount)))
        setValue('tenure', Math.max(product.minTenure, Math.min(product.maxTenure, tenure)))
      }
    }
  }, [watchedProductId, setValue, amount, tenure])

  useEffect(() => {
    if (selectedProduct) {
      const clampedAmount = Math.max(selectedProduct.min, Math.min(selectedProduct.max, amount))
      const clampedTenure = Math.max(selectedProduct.minTenure, Math.min(selectedProduct.maxTenure, tenure))
      
      const calc = calculateRepayment(clampedAmount, selectedProduct.rate, Math.ceil(clampedTenure / 30), selectedProduct.type)
      const processingFee = clampedAmount * (selectedProduct.fee / 100)
      const totalRepayable = calc.totalRepayable + processingFee
      
      setCalculation({
        ...calc,
        principal: clampedAmount,
        processing_fee: processingFee,
        total_repayable: totalRepayable,
        monthly_repayment: totalRepayable / Math.ceil(clampedTenure / 30),
      })
      setShowCalculation(true)
    }
  }, [selectedProduct, amount, tenure])

  const fetchBankAccounts = async () => {
    try {
      const response = await api.get('/user/bank-accounts')
      setBankAccounts(response.data.accounts)
    } catch (error) {
      // Ignore
    }
  }

  useEffect(() => {
    fetchBankAccounts()
  }, [])

  const onSubmit = async (data) => {
    setSubmitting(true)
    try {
      await api.post('/loans/apply', data)
      toast.success('Loan application submitted successfully!')
      navigate('/loans', { replace: true })
    } catch (error) {
      const message = error.response?.data?.message || 'Application failed. Please try again.'
      const fieldErrors = error.response?.data?.errors
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          toast.error(`${field}: ${message}`)
        })
      } else {
        toast.error(message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleAmountChange = (value) => {
    if (!selectedProduct) return
    const numValue = Math.max(selectedProduct.min, Math.min(selectedProduct.max, value))
    setValue('amount', numValue)
  }

  const handleTenureChange = (value) => {
    if (!selectedProduct) return
    const numValue = Math.max(selectedProduct.minTenure, Math.min(selectedProduct.maxTenure, value))
    setValue('tenure', numValue)
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/loan-products" className="btn-ghost mb-4 inline-flex">
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
          <h1 className="text-display-lg font-heading font-bold text-gray-900">Loan Application</h1>
          <p className="text-body text-gray-600 mt-1">
            {selectedProduct 
              ? `Apply for ${selectedProduct.name}` 
              : 'Select a loan product to begin your application'}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calculator Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Product Selector */}
              <div className="card-padded">
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-4">Select Loan Product</h3>
                <div className="grid grid-cols-2 gap-3">
                  {products.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => setSelectedProduct(product)}
                      type="button"
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        selectedProduct?.id === product.id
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

              {/* Calculator */}
              {selectedProduct && showCalculation && calculation && (
                <div className="card-padded bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
                  <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary-600" />
                    Repayment Estimate
                  </h3>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Principal</span>
                      <span className="font-medium text-gray-900">{formatNaira(calculation.principal)}</span>
                    </div>
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Interest ({selectedProduct.rate}%)</span>
                      <span className="font-medium text-primary-600">{formatNaira(calculation.interest)}</span>
                    </div>
                    <div className="flex justify-between text-body-sm">
                      <span className="text-gray-600">Processing Fee ({selectedProduct.fee}%)</span>
                      <span className="font-medium text-amber-600">{formatNaira(calculation.processing_fee)}</span>
                    </div>
                    <hr className="border-gray-200" />
                    <div className="flex justify-between text-heading-sm font-semibold">
                      <span className="text-gray-900">Total Repayable</span>
                      <span className="text-primary-600">{formatNaira(calculation.total_repayable)}</span>
                    </div>
                    <div className="flex justify-between text-body-sm text-gray-600">
                      <span>Monthly Payment</span>
                      <span className="font-medium">{formatNaira(calculation.monthly_repayment)}</span>
                    </div>
                    <div className="flex justify-between text-body-sm text-gray-600">
                      <span>Disbursed Amount</span>
                      <span className="font-medium text-green-600">{formatNaira(calculation.principal - calculation.processing_fee)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Key Info */}
              {selectedProduct && (
                <div className="card-padded bg-gray-50">
                  <h4 className="font-medium text-gray-900 mb-3">Loan Details</h4>
                  <ul className="space-y-2 text-body-sm text-gray-600">
                    <li className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-primary-600 flex-shrink-0" />
                      <span>Interest: {selectedProduct.rate}% p.a. ({selectedProduct.type})</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary-600 flex-shrink-0" />
                      <span>No collateral required</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary-600 flex-shrink-0" />
                      <span>BVN verification required</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-primary-600 flex-shrink-0" />
                      <span>Processing fee: {selectedProduct.fee}%</span>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Application Form */}
          <div className="lg:col-span-2">
            {!selectedProduct ? (
              <div className="card-padded text-center py-12">
                <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-2">Select a Loan Product</h3>
                <p className="text-body text-gray-600 mb-6">Choose a loan product from the sidebar to begin your application.</p>
                <Link to="/loan-products" className="btn-primary inline-flex">
                  <ExternalLink className="w-4 h-4" />
                  View All Products
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Loan Details */}
                <div className="card-padded">
                  <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary-600" />
                    Loan Details
                  </h2>

                  <div className="space-y-6">
                    <div>
                      <label className="label">Loan Amount</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₦</span>
                        <input
                          {...register('amount', { valueAsNumber: true })}
                          type="number"
                          min={selectedProduct.min}
                          max={selectedProduct.max}
                          step={5000}
                          className={`input pl-8 ${errors.amount ? 'input-error' : ''}`}
                          placeholder="50,000"
                        />
                      </div>
                      <input
                        type="range"
                        min={selectedProduct.min}
                        max={selectedProduct.max}
                        step={5000}
                        value={amount}
                        onChange={(e) => handleAmountChange(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none accent-primary-600 mt-2"
                      />
                      <div className="flex justify-between text-caption text-gray-500 mt-1">
                        <span>Min: {formatNaira(selectedProduct.min, { compact: true })}</span>
                        <span>Max: {formatNaira(selectedProduct.max, { compact: true })}</span>
                      </div>
                      {errors.amount && <p className="form-error">{errors.amount.message}</p>}
                    </div>

                    <div>
                      <label className="label">Repayment Period</label>
                      <input
                        type="range"
                        min={selectedProduct.minTenure}
                        max={selectedProduct.maxTenure}
                        step={1}
                        value={tenure}
                        onChange={(e) => handleTenureChange(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none accent-primary-600"
                      />
                      <div className="flex justify-between text-caption text-gray-500 mt-1">
                        <span>Min: {selectedProduct.minTenure} days</span>
                        <span>Max: {selectedProduct.maxTenure} days</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {[7, 14, 30, 60, 90, 180, 365].filter(d => d >= selectedProduct.minTenure && d <= selectedProduct.maxTenure).map((days) => (
                          <button
                            key={days}
                            type="button"
                            onClick={() => handleTenureChange(days)}
                            className={`py-2 px-4 rounded-lg text-body-sm font-medium transition-colors ${
                              tenure === days
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {days}d
                          </button>
                        ))}
                      </div>
                      <input
                        {...register('tenure', { valueAsNumber: true })}
                        type="hidden"
                      />
                      {errors.tenure && <p className="form-error">{errors.tenure.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="purpose" className="label">Loan Purpose</label>
                      <textarea
                        {...register('purpose')}
                        id="purpose"
                        rows={3}
                        placeholder="Describe why you need this loan (e.g., medical emergency, business expansion, rent payment, etc.)"
                        className={`input ${errors.purpose ? 'input-error' : ''}`}
                      />
                      {errors.purpose && <p className="form-error">{errors.purpose.message}</p>}
                    </div>
                  </div>
                </div>

                {/* Employment Details */}
                <div className="card-padded">
                  <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Employment Details</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="employer_name" className="label">Employer Name</label>
                      <input
                        {...register('employer_name')}
                        id="employer_name"
                        type="text"
                        placeholder="Company or organization name"
                        className={`input ${errors.employer_name ? 'input-error' : ''}`}
                      />
                      {errors.employer_name && <p className="form-error">{errors.employer_name.message}</p>}
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="employer_phone" className="label">Employer Phone</label>
                        <input
                          {...register('employer_phone')}
                          id="employer_phone"
                          type="tel"
                          placeholder="08012345678"
                          className={`input ${errors.employer_phone ? 'input-error' : ''}`}
                        />
                        {errors.employer_phone && <p className="form-error">{errors.employer_phone.message}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="employer_address" className="label">Employer Address</label>
                      <textarea
                        {...register('employer_address')}
                        id="employer_address"
                        rows={2}
                        placeholder="Full address of employer"
                        className={`input ${errors.employer_address ? 'input-error' : ''}`}
                      />
                      {errors.employer_address && <p className="form-error">{errors.employer_address.message}</p>}
                    </div>
                  </div>
                </div>

                {/* Next of Kin */}
                <div className="card-padded">
                  <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Next of Kin</h2>
                  
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="next_of_kin_name" className="label">Full Name</label>
                        <input
                          {...register('next_of_kin_name')}
                          id="next_of_kin_name"
                          type="text"
                          placeholder="Next of kin full name"
                          className={`input ${errors.next_of_kin_name ? 'input-error' : ''}`}
                        />
                        {errors.next_of_kin_name && <p className="form-error">{errors.next_of_kin_name.message}</p>}
                      </div>
                      <div>
                        <label htmlFor="next_of_kin_relationship" className="label">Relationship</label>
                        <input
                          {...register('next_of_kin_relationship')}
                          id="next_of_kin_relationship"
                          type="text"
                          placeholder="e.g., Spouse, Parent, Sibling"
                          className={`input ${errors.next_of_kin_relationship ? 'input-error' : ''}`}
                        />
                        {errors.next_of_kin_relationship && <p className="form-error">{errors.next_of_kin_relationship.message}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="next_of_kin_phone" className="label">Phone Number</label>
                      <input
                        {...register('next_of_kin_phone')}
                        id="next_of_kin_phone"
                        type="tel"
                        placeholder="08012345678"
                        className={`input ${errors.next_of_kin_phone ? 'input-error' : ''}`}
                      />
                      {errors.next_of_kin_phone && <p className="form-error">{errors.next_of_kin_phone.message}</p>}
                    </div>
                  </div>
                </div>

                {/* Bank Account */}
                {bankAccounts.length > 0 && (
                  <div className="card-padded">
                    <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Disbursement Account</h2>
                    <div className="space-y-3">
                      {bankAccounts.map((account) => (
                        <label key={account.id} className="flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                          <input
                            {...register('bank_account_id', { valueAsNumber: true })}
                            type="radio"
                            value={account.id}
                            className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                          />
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{account.bank_name}</p>
                            <p className="text-body-sm text-gray-500">
                              ****{account.account_number.slice(-4)} - {account.account_name}
                            </p>
                            {account.is_default && <span className="badge badge-primary text-xs">Default</span>}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Terms */}
                <div className="card-padded bg-primary-50 border-primary-100">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      {...register('terms_accepted')}
                      type="checkbox"
                      className="w-4 h-4 mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <div className="text-body-sm text-primary-900">
                      I agree to the <Link to="/terms" className="underline hover:text-primary-700">Terms of Service</Link> and <Link to="/privacy" className="underline hover:text-primary-700">Privacy Policy</Link>. I authorize NCC Loan to verify my information and conduct credit checks. I confirm all information provided is accurate.
                    </div>
                  </label>
                  {errors.terms_accepted && <p className="form-error mt-2">{errors.terms_accepted.message}</p>}
                </div>

                {/* Submit */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary btn-xl"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        Submitting Application...
                      </>
                    ) : (
                      <>
                        Submit Application
                        <ExternalLink className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}