import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CreditCard, TrendingUp, AlertTriangle, CheckCircle2, Clock, ExternalLink, Plus, Eye, Loader2 } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../utils/api'
import { formatNaira, formatDate, formatRelativeTime, loanStatusConfig, getInitials } from '../../utils/formatters'
import toast from 'react-hot-toast'

export function Dashboard() {
  const { user } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/user/dashboard')
        setDashboardData(response.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard')
        toast.error('Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  const getStatusConfig = (status) => {
    return loanStatusConfig[status] || { label: status, color: 'badge-gray', icon: 'circle' }
  }

  const getStatusIcon = (status) => {
    const config = getStatusConfig(status)
    switch (config.icon) {
      case 'clock': return <Clock className="w-4 h-4" />
      case 'check-circle': return <CheckCircle2 className="w-4 h-4" />
      case 'alert-triangle': return <AlertTriangle className="w-4 h-4" />
      case 'activity': return <TrendingUp className="w-4 h-4" />
      default: return <CreditCard className="w-4 h-4" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="container-custom py-8">
          <div className="animate-pulse space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="card-padded">
                  <div className="skeleton h-4 w-1/4 mb-2" />
                  <div className="skeleton h-8 w-1/2" />
                </div>
              ))}
            </div>
            <div className="skeleton h-64 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="container-custom py-8 text-center">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-heading-lg font-heading font-semibold text-gray-900 mb-2">Unable to load dashboard</h2>
          <p className="text-body text-gray-600 mb-6">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Try Again
          </button>
        </div>
      </div>
    )
  }

  const summary = dashboardData?.summary || {}
  const recentLoans = dashboardData?.recent_loans || []
  const upcomingPayments = dashboardData?.upcoming_payments || []
  const creditScore = dashboardData?.credit_score || { score: 0, rating: 'N/A', factors: {} }
  const verificationStatus = dashboardData?.verification_status || {}

  const stats = [
    {
      label: 'Active Loans',
      value: summary.active_loans || 0,
      icon: CreditCard,
      color: 'bg-primary-100 text-primary-600',
      link: '/loans',
    },
    {
      label: 'Outstanding Balance',
      value: formatNaira(summary.outstanding_balance || 0, { compact: true }),
      icon: TrendingUp,
      color: 'bg-amber-100 text-amber-600',
      link: '/loans',
    },
    {
      label: 'Completed Loans',
      value: summary.completed_loans || 0,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
      link: '/loans',
    },
    {
      label: 'Credit Score',
      value: creditScore.score || 'N/A',
      icon: CreditScoreIcon,
      color: 'bg-purple-100 text-purple-600',
      link: '/profile',
    },
  ]

  function CreditScoreIcon({ className }) {
    const score = creditScore.score || 0
    if (score >= 750) return <CheckCircle2 className={className} />
    if (score >= 650) return <TrendingUp className={className} />
    if (score >= 600) return <Clock className={className} />
    return <AlertTriangle className={className} />
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-display-lg font-heading font-bold text-gray-900">
              Welcome back, {user?.first_name || 'User'}!
            </h1>
            <p className="text-body text-gray-600 mt-1">
              Here's an overview of your loan portfolio
            </p>
          </div>
          <Link to="/apply-loan" className="btn-primary">
            <Plus className="w-4 h-4" />
            Apply for Loan
          </Link>
        </div>

        {/* Verification Status Banner */}
        {!verificationStatus.email || !verificationStatus.phone || !verificationStatus.bvn ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-900">Complete your verification</h3>
                <p className="text-body-sm text-amber-800 mt-1">
                  Unlock higher loan limits and faster approvals by verifying your information.
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {!verificationStatus.email && (
                    <Link to="/profile" className="btn-sm btn-outline">
                      Verify Email
                    </Link>
                  )}
                  {!verificationStatus.phone && (
                    <Link to="/profile" className="btn-sm btn-outline">
                      Verify Phone
                    </Link>
                  )}
                  {!verificationStatus.bvn && (
                    <Link to="/profile" className="btn-sm btn-primary">
                      Verify BVN
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Link key={index} to={stat.link} className="card-padded hover:shadow-medium transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-body-sm text-gray-500">{stat.label}</p>
                  <p className="text-display-sm font-heading font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Credit Score */}
        <div className="card-padded mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="8"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke={creditScore.score >= 750 ? '#10B981' : creditScore.score >= 650 ? '#3B82F6' : creditScore.score >= 600 ? '#F59E0B' : '#EF4444'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={Math.max(0, (creditScore.score - 300) / 550) * 352}
                    strokeDashoffset={352 - Math.max(0, (creditScore.score - 300) / 550) * 352}
                    className="transition-all duration-1000"
                    style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-display-md font-heading font-bold text-gray-900">{creditScore.score || 'N/A'}</p>
                    <p className="text-body-sm text-gray-500">{creditScore.rating}</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900">Credit Score</h3>
                <p className="text-body text-gray-600 mt-1">
                  Your credit score helps determine your loan eligibility and interest rates.
                </p>
                <div className="flex flex-wrap gap-4 mt-4 text-body-sm">
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <span className="font-medium">{creditScore.factors?.payment_history || 0}</span>
                    <span>Completed payments</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <span className="font-medium text-amber-600">{creditScore.factors?.overdue_count || 0}</span>
                    <span>Overdue</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <span className="font-medium text-red-600">{creditScore.factors?.default_count || 0}</span>
                    <span>Defaulted</span>
                  </div>
                </div>
              </div>
            </div>
            <Link to="/profile" className="btn-outline lg:ml-auto">
              View Details
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Upcoming Payments */}
        {upcomingPayments.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-semibold text-heading-lg text-gray-900">Upcoming Payments</h2>
              <Link to="/loans" className="btn-ghost btn-sm">
                View All
                <ExternalLink className="w-4 h-4" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full" role="table">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-body-sm font-medium text-gray-500">Loan</th>
                    <th className="text-left py-3 px-4 text-body-sm font-medium text-gray-500">Due Date</th>
                    <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Amount</th>
                    <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Status</th>
                    <th className="text-right py-3 px-4 text-body-sm font-medium text-gray-500">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingPayments.slice(0, 5).map((payment, index) => {
                    const statusConfig = getStatusConfig(payment.status)
                    const isOverdue = payment.status === 'overdue'
                    return (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">{payment.product_name}</p>
                            <p className="text-body-sm text-gray-500">{payment.reference}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                            {formatDate(payment.due_date)}
                          </p>
                          <p className="text-body-sm text-gray-500">
                            {isOverdue ? `${formatRelativeTime(payment.due_date)} ago` : `In ${formatRelativeTime(payment.due_date)}`}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-gray-900">
                          {formatNaira(payment.amount_due)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className={`badge ${statusConfig.color}`}>
                            {getStatusIcon(payment.status)}
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            to={`/loans/${payment.loan_id}`}
                            className="btn-sm btn-outline"
                          >
                            <Eye className="w-4 h-4" />
                            Pay
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Loans */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-heading-lg text-gray-900">Recent Loans</h2>
            <Link to="/loans" className="btn-ghost btn-sm">
              View All
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
          {recentLoans.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recentLoans.slice(0, 6).map((loan) => {
                const statusConfig = getStatusConfig(loan.status)
                return (
                  <Link key={loan.id} to={`/loans/${loan.id}`} className="card-padded hover:shadow-medium transition-shadow">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-heading font-semibold text-heading-md text-gray-900 truncate">
                            {loan.product_name}
                          </h3>
                          <span className={`badge ${statusConfig.color} whitespace-nowrap`}>
                            {getStatusIcon(loan.status)}
                            {statusConfig.label}
                          </span>
                        </div>
                        <p className="text-body-sm text-gray-500 mb-3">{loan.reference}</p>
                        <div className="space-y-1 text-body-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Principal</span>
                            <span className="font-medium text-gray-900">{formatNaira(loan.amount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Total Repayable</span>
                            <span className="font-medium text-primary-600">{formatNaira(loan.total_repayable)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Paid</span>
                            <span className="font-medium text-green-600">{formatNaira(loan.amount_paid || 0)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-body-sm text-gray-500">
                        Applied {formatRelativeTime(loan.created_at)}
                      </span>
                      <Eye className="w-5 h-5 text-gray-400" />
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="card-padded text-center py-12">
              <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="font-heading font-semibold text-heading-md text-gray-900 mb-2">No loans yet</h3>
              <p className="text-body text-gray-600 mb-6">Start your financial journey with a loan tailored to your needs.</p>
              <Link to="/apply-loan" className="btn-primary inline-flex">
                <Plus className="w-4 h-4" />
                Apply for Your First Loan
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}