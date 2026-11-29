import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Loader2, CreditCard, Calendar, TrendingUp, AlertTriangle, CheckCircle2, Clock, XCircle, ArrowLeft, ExternalLink, Download, Printer, Activity, AlertOctagon, Slash } from 'lucide-react'
import api from '../../utils/api'
import { formatNaira, formatDate, loanStatusConfig } from '../../utils/formatters'
import toast from 'react-hot-toast'

const statusIcons = {
  clock: Clock,
  'check-circle': CheckCircle2,
  'x-circle': XCircle,
  activity: Activity,
  'alert-triangle': AlertTriangle,
  'check-circle-2': CheckCircle2,
  'alert-octagon': AlertOctagon,
  slash: Slash,
  circle: CreditCard,
}

function getStatusIcon(iconName) {
  return statusIcons[iconName] || CreditCard
}

export function LoanDetail() {
  const { id } = useParams()
  const [loan, setLoan] = useState(null)
  const [schedule, setSchedule] = useState([])
  const [loading, setLoading] = useState(true)
  const [repayLoading, setRepayLoading] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')

  const fetchLoan = async () => {
    try {
      const [loanRes, scheduleRes] = await Promise.all([
        api.get(`/loans/${id}`),
        api.get(`/loans/${id}/schedule`),
      ])
      setLoan(loanRes.data.loan)
      setSchedule(scheduleRes.data.schedule)
    } catch (error) {
      toast.error('Failed to load loan details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLoan()
  }, [id])

  const handleRepay = async (scheduleItem) => {
    setRepayLoading(scheduleItem.id)
    try {
      const response = await api.post('/payments/initialize', {
        loan_id: loan.id,
        schedule_id: scheduleItem.id,
        gateway: 'paystack',
      })
      
      if (response.data.payment.payment_url) {
        window.location.href = response.data.payment.payment_url
      } else {
        toast.error('Payment initialization failed')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to initialize payment')
    } finally {
      setRepayLoading(null)
    }
  }

  const handleExtend = async () => {
    const days = prompt('Enter extension days (1-30):')
    if (!days || isNaN(days) || days < 1 || days > 30) return

    try {
      await api.post(`/loans/${loan.id}/extend`, { extension_days: parseInt(days) })
      toast.success('Loan extended successfully')
      fetchLoan()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to extend loan')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="container-custom py-8">
          <div className="animate-pulse space-y-8">
            <div className="skeleton h-8 w-1/4 rounded" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="skeleton h-96 rounded-2xl lg:col-span-2" />
              <div className="skeleton h-96 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!loan) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="container-custom py-8 text-center">
          <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-heading-lg font-heading font-semibold text-gray-900 mb-2">Loan not found</h2>
          <p className="text-body text-gray-600 mb-6">The loan you're looking for doesn't exist or you don't have access to it.</p>
          <Link to="/loans" className="btn-primary">
            <ArrowLeft className="w-4 h-4" />
            Back to Loans
          </Link>
        </div>
      </div>
    )
  }

  const statusConfig = loanStatusConfig[loan.status] || { label: loan.status, color: 'badge-gray', icon: 'circle' }
  const Icon = getStatusIcon(statusConfig.icon)
  const isRepayable = ['active', 'overdue'].includes(loan.status)
  const nextDue = schedule.find(s => ['pending', 'overdue'].includes(s.status))
  const isOverdue = nextDue && nextDue.status === 'overdue'
  const progress = schedule.length > 0 
    ? Math.round((schedule.filter(s => s.status === 'paid').length / schedule.length) * 100)
    : 0

  const tabs = [
    { id: 'overview', label: 'Overview', icon: CreditCard },
    { id: 'schedule', label: 'Repayment Schedule', icon: Calendar },
    { id: 'statement', label: 'Statement', icon: Download },
  ]

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <Link to="/loans" className="btn-ghost">
            <ArrowLeft className="w-4 h-4" />
            Back to Loans
          </Link>
          <div>
            <h1 className="text-display-lg font-heading font-bold text-gray-900">{loan.product_name}</h1>
            <p className="text-body text-gray-600 mt-1">{loan.reference}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`badge ${statusConfig.color}`}>
              <Icon className="w-4 h-4" />
              {statusConfig.label}
            </span>
            {isRepayable && nextDue && (
              <Link
                onClick={(e) => { e.preventDefault(); handleRepay(nextDue); }}
                className="btn-primary"
                disabled={repayLoading === nextDue.id}
              >
                {repayLoading === nextDue.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    Pay {formatNaira(nextDue.amount_due)}
                  </>
                )}
              </Link>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex gap-8" aria-label="Loan detail tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-4 border-b-2 font-medium text-body-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Loan Summary Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="card-padded">
                    <p className="text-body-sm text-gray-500">Principal Amount</p>
                    <p className="text-display-sm font-heading font-bold text-gray-900 mt-1">{formatNaira(loan.amount)}</p>
                  </div>
                  <div className="card-padded">
                    <p className="text-body-sm text-gray-500">Interest</p>
                    <p className="text-display-sm font-heading font-bold text-primary-600 mt-1">{formatNaira(loan.total_repayable - loan.amount - (loan.processing_fee || 0))}</p>
                  </div>
                  <div className="card-padded">
                    <p className="text-body-sm text-gray-500">Processing Fee</p>
                    <p className="text-display-sm font-heading font-bold text-amber-600 mt-1">{formatNaira(loan.processing_fee || 0)}</p>
                  </div>
                  <div className="card-padded">
                    <p className="text-body-sm text-gray-500">Disbursed Amount</p>
                    <p className="text-display-sm font-heading font-bold text-green-600 mt-1">{formatNaira(loan.amount - (loan.processing_fee || 0))}</p>
                  </div>
                </div>

                {/* Progress */}
                <div className="card-padded">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-heading font-semibold text-heading-md text-gray-900">Repayment Progress</h3>
                    <span className="font-semibold text-gray-900">{progress}%</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-600 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-body-sm text-gray-500 mt-2">
                    {schedule.filter(s => s.status === 'paid').length} of {schedule.length} installments paid
                  </p>
                </div>

                {/* Key Details */}
                <div className="card-padded">
                  <h3 className="font-heading font-semibold text-heading-md text-gray-900 mb-4">Loan Details</h3>
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <dt className="text-body-sm text-gray-500">Interest Rate</dt>
                      <dd className="font-medium text-gray-900">{loan.interest_rate}% p.a.</dd>
                    </div>
                    <div>
                      <dt className="text-body-sm text-gray-500">Tenure</dt>
                      <dd className="font-medium text-gray-900">{loan.tenure_days} days</dd>
                    </div>
                    <div>
                      <dt className="text-body-sm text-gray-500">Monthly Repayment</dt>
                      <dd className="font-medium text-primary-600">{formatNaira(loan.monthly_repayment)}</dd>
                    </div>
                    <div>
                      <dt className="text-body-sm text-gray-500">Total Repayable</dt>
                      <dd className="font-medium text-gray-900">{formatNaira(loan.total_repayable)}</dd>
                    </div>
                    <div>
                      <dt className="text-body-sm text-gray-500">Amount Paid</dt>
                      <dd className="font-medium text-green-600">{formatNaira(loan.amount_paid || 0)}</dd>
                    </div>
                    <div>
                      <dt className="text-body-sm text-gray-500">Outstanding</dt>
                      <dd className="font-medium text-red-600">{formatNaira(loan.total_repayable - (loan.amount_paid || 0))}</dd>
                    </div>
                    <div>
                      <dt className="text-body-sm text-gray-500">Purpose</dt>
                      <dd className="font-medium text-gray-900">{loan.purpose || 'Not specified'}</dd>
                    </div>
                    <div>
                      <dt className="text-body-sm text-gray-500">First Repayment</dt>
                      <dd className="font-medium text-gray-900">{loan.first_repayment_date ? formatDate(loan.first_repayment_date) : 'N/A'}</dd>
                    </div>
                  </dl>
                </div>

                {/* Employer & Next of Kin */}
                {(loan.employer_name || loan.next_of_kin_name) && (
                  <div className="card-padded">
                    <h3 className="font-heading font-semibold text-heading-md text-gray-900 mb-4">Additional Information</h3>
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-body-sm">
                      {loan.employer_name && (
                        <>
                          <dt className="text-gray-500">Employer</dt>
                          <dd className="font-medium text-gray-900">{loan.employer_name}</dd>
                          <dt className="text-gray-500">Employer Phone</dt>
                          <dd className="font-medium text-gray-900">{loan.employer_phone}</dd>
                          <dt className="text-gray-500">Employer Address</dt>
                          <dd className="font-medium text-gray-900">{loan.employer_address}</dd>
                        </>
                      )}
                      {loan.next_of_kin_name && (
                        <>
                          <dt className="text-gray-500">Next of Kin</dt>
                          <dd className="font-medium text-gray-900">{loan.next_of_kin_name}</dd>
                          <dt className="text-gray-500">Relationship</dt>
                          <dd className="font-medium text-gray-900">{loan.next_of_kin_relationship}</dd>
                          <dt className="text-gray-500">Kin Phone</dt>
                          <dd className="font-medium text-gray-900">{loan.next_of_kin_phone}</dd>
                        </>
                      )}
                    </dl>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'schedule' && (
              <div className="card-padded">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-heading font-semibold text-heading-lg text-gray-900">Repayment Schedule</h3>
                  <div className="flex items-center gap-3">
                    <button className="btn-outline btn-sm">
                      <Download className="w-4 h-4" />
                      Export CSV
                    </button>
                    <button className="btn-outline btn-sm">
                      <Printer className="w-4 h-4" />
                      Print
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full" role="table">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-body-sm font-medium text-gray-500">#</th>
                        <th className="text-left py-3 px-4 text-body-sm font-medium text-gray-500">Due Date</th>
                        <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Principal</th>
                        <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Interest</th>
                        <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Fee</th>
                        <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Total Due</th>
                        <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Paid</th>
                        <th className="text-center py-3 px-4 text-body-sm font-medium text-gray-500">Status</th>
                        <th className="text-center py-3 px-4 text-body-sm font-medium text-gray-500">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedule.map((item, index) => {
                        const itemStatusConfig = loanStatusConfig[item.status] || { label: item.status, color: 'badge-gray', icon: 'circle' }
                        const ItemIcon = getStatusIcon(itemStatusConfig.icon)
                        const isCurrentDue = ['pending', 'overdue'].includes(item.status) && !schedule.slice(0, index).some(s => ['pending', 'overdue'].includes(s.status))
                        
                        return (
                          <tr key={item.id} className={`border-b border-gray-100 hover:bg-gray-50 ${isCurrentDue ? 'bg-primary-50' : ''}`}>
                            <td className="py-3 px-4 text-body font-medium text-gray-900">{item.installment_number}</td>
                            <td className="py-3 px-4 text-body text-gray-600">{formatDate(item.due_date)}</td>
                            <td className="py-3 px-4 text-right text-body text-gray-900">{formatNaira(item.principal)}</td>
                            <td className="py-3 px-4 text-right text-body text-gray-900">{formatNaira(item.interest)}</td>
                            <td className="py-3 px-4 text-right text-body text-gray-900">{formatNaira(item.fee)}</td>
                            <td className="py-3 px-4 text-right font-semibold text-gray-900">{formatNaira(item.amount_due)}</td>
                            <td className="py-3 px-4 text-right text-body text-green-600">{formatNaira(item.amount_paid)}</td>
                            <td className="py-3 px-4 text-center">
                              <span className={`badge ${itemStatusConfig.color}`}>
                                <ItemIcon className="w-3 h-3" />
                                {itemStatusConfig.label}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              {isCurrentDue && isRepayable && (
                                <button
                                  onClick={() => handleRepay(item)}
                                  disabled={repayLoading === item.id}
                                  className="btn-sm btn-primary"
                                >
                                  {repayLoading === item.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    'Pay'
                                  )}
                                </button>
                              )}
                              {item.status === 'paid' && (
                                <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto" />
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {schedule.length === 0 && (
                  <div className="text-center py-12">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No repayment schedule available</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'statement' && (
              <div className="card-padded">
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Loan Statement</h3>
                <p className="text-body text-gray-600 mb-6">
                  Complete transaction history for this loan. Payments, disbursements, and adjustments.
                </p>
                <div className="bg-gray-50 rounded-xl p-6 text-center">
                  <Download className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Statement download coming soon</p>
                  <button className="btn-outline">
                    <Download className="w-4 h-4" />
                    Generate Statement
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Quick Actions */}
            <div className="card-padded sticky top-24 mb-6">
              <h3 className="font-heading font-semibold text-heading-md text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {isRepayable && nextDue && (
                  <button
                    onClick={() => handleRepay(nextDue)}
                    disabled={repayLoading === nextDue.id}
                    className="btn-primary w-full justify-center gap-2"
                  >
                    <TrendingUp className="w-4 h-4" />
                    {repayLoading === nextDue.id ? 'Processing...' : `Pay Next Installment (${formatNaira(nextDue.amount_due)})`}
                  </button>
                )}
                {isRepayable && !nextDue && (
                  <button className="btn-outline w-full justify-center" disabled>
                    <CheckCircle2 className="w-4 h-4" />
                    All Installments Paid
                  </button>
                )}
                {['active', 'overdue'].includes(loan.status) && (
                  <button
                    onClick={handleExtend}
                    className="btn-outline w-full justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    Extend Loan
                  </button>
                )}
                <Link to="/loans" className="btn-ghost w-full justify-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to All Loans
                </Link>
              </div>
            </div>

            {/* Next Payment */}
            {nextDue && (
              <div className="card-padded sticky top-24 mb-6">
                <h3 className="font-heading font-semibold text-heading-md text-gray-900 mb-4">Next Payment</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Due Date</span>
                    <span className={`font-semibold ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                      {formatDate(nextDue.due_date)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Installment</span>
                    <span className="font-semibold text-gray-900">#{nextDue.installment_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount Due</span>
                    <span className="font-bold text-primary-600 text-heading-md">{formatNaira(nextDue.amount_due)}</span>
                  </div>
                  {isOverdue && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                      <div className="flex items-center gap-2 text-red-700">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="text-body-sm font-medium">This payment is overdue</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Loan Info */}
            <div className="card-padded sticky top-24">
              <h3 className="font-heading font-semibold text-heading-md text-gray-900 mb-4">Loan Information</h3>
              <dl className="space-y-4 text-body-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Reference</dt>
                  <dd className="font-medium text-gray-900 font-mono">{loan.reference}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Product</dt>
                  <dd className="font-medium text-gray-900">{loan.product_name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Applied</dt>
                  <dd className="font-medium text-gray-900">{formatDate(loan.created_at)}</dd>
                </div>
                {loan.approved_at && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Approved</dt>
                    <dd className="font-medium text-gray-900">{formatDate(loan.approved_at)}</dd>
                  </div>
                )}
                {loan.disbursed_at && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Disbursed</dt>
                    <dd className="font-medium text-gray-900">{formatDate(loan.disbursed_at)}</dd>
                  </div>
                )}
                {loan.completed_at && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Completed</dt>
                    <dd className="font-medium text-gray-900">{formatDate(loan.completed_at)}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}