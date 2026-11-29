import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CreditCard, Loader2, Filter, ChevronDown, CheckCircle2, Clock, AlertTriangle, XCircle, TrendingUp, ExternalLink, Activity, AlertOctagon, Slash } from 'lucide-react'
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

export function Loans() {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 })
  const [filters, setFilters] = useState({ status: '', search: '' })
  const [filterOpen, setFilterOpen] = useState(false)

  const fetchLoans = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
      })
      if (filters.status) params.append('status', filters.status)
      
      const response = await api.get(`/loans?${params.toString()}`)
      setLoans(response.data.loans)
      setPagination(response.data.pagination)
    } catch (error) {
      toast.error('Failed to load loans')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLoans()
  }, [pagination.page, filters.status])

  const handleStatusChange = (status) => {
    setFilters(prev => ({ ...prev, status }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }))
  }

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'active', label: 'Active' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'completed', label: 'Completed' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'defaulted', label: 'Defaulted' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-display-lg font-heading font-bold text-gray-900">My Loans</h1>
            <p className="text-body text-gray-600 mt-1">View and manage all your loan applications</p>
          </div>
          <Link to="/apply-loan" className="btn-primary">
            <ExternalLink className="w-4 h-4" />
            Apply for New Loan
          </Link>
        </div>

        {/* Filters */}
        <div className="card-padded mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={filters.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="input pl-12 pr-10 appearance-none bg-no-repeat bg-right"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23343a40' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='m2 5 6 6 6-6'/%3e%3c/svg%3e")`,
                  backgroundSize: '16px 12px',
                  backgroundPosition: 'right 0.75rem center',
                }}
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="text-body-sm text-gray-500">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} loans
            </div>
          </div>
        </div>

        {/* Loans List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card-padded animate-pulse">
                <div className="flex gap-4">
                  <div className="skeleton h-12 w-12 rounded-xl" />
                  <div className="flex-1 space-y-3">
                    <div className="skeleton h-6 w-1/4" />
                    <div className="skeleton h-4 w-1/2" />
                    <div className="skeleton h-4 w-1/3" />
                  </div>
                  <div className="skeleton h-10 w-24 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : loans.length > 0 ? (
          <div className="space-y-4">
            {loans.map((loan) => {
              const statusConfig = loanStatusConfig[loan.status] || { label: loan.status, color: 'badge-gray', icon: 'circle' }
              const Icon = getStatusIcon(statusConfig.icon)
              
              return (
                <Link
                  key={loan.id}
                  to={`/loans/${loan.id}`}
                  className="card-padded hover:shadow-medium transition-shadow block"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Product Icon & Info */}
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <CreditCard className="w-6 h-6 text-primary-600" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-heading font-semibold text-heading-md text-gray-900 truncate">
                          {loan.product_name}
                        </h3>
                        <span className={`badge ${statusConfig.color} whitespace-nowrap`}>
                          <Icon className="w-4 h-4" />
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-body-sm text-gray-500 mt-1">{loan.reference}</p>
                      <div className="flex flex-wrap gap-4 mt-2 text-body-sm text-gray-600">
                        <span>Applied: {formatDate(loan.created_at)}</span>
                        {loan.approved_at && <span>Approved: {formatDate(loan.approved_at)}</span>}
                        {loan.disbursed_at && <span>Disbursed: {formatDate(loan.disbursed_at)}</span>}
                      </div>
                    </div>

                    {/* Amounts */}
                    <div className="text-right sm:w-48 flex-shrink-0">
                      <p className="font-semibold text-gray-900">{formatNaira(loan.amount)}</p>
                      <p className="text-body-sm text-gray-500">Principal</p>
                    </div>
                    <div className="text-right sm:w-48 flex-shrink-0">
                      <p className="font-semibold text-primary-600">{formatNaira(loan.total_repayable)}</p>
                      <p className="text-body-sm text-gray-500">Total Repayable</p>
                    </div>
                    <div className="text-right sm:w-48 flex-shrink-0">
                      <p className="font-semibold text-green-600">{formatNaira(loan.amount_paid || 0)}</p>
                      <p className="text-body-sm text-gray-500">Paid</p>
                    </div>

                    <ExternalLink className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  </div>
                </Link>
              )
            })}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="btn-outline btn-sm"
                >
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let pageNum
                    if (pagination.pages <= 5) {
                      pageNum = i + 1
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1
                    } else if (pagination.page >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i
                    } else {
                      pageNum = pagination.page - 2 + i
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-xl font-medium transition-colors ${
                          pagination.page === pageNum
                            ? 'bg-primary-600 text-white'
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="btn-outline btn-sm"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="card-padded text-center py-16">
            <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-2">No loans found</h3>
            <p className="text-body text-gray-600 mb-6">
              {filters.status ? 'No loans match the selected filter.' : 'You haven\'t applied for any loans yet.'}
            </p>
            {filters.status && (
              <button
                onClick={() => handleStatusChange('')}
                className="btn-ghost mb-4"
              >
                Clear filter
              </button>
            )}
            <Link to="/apply-loan" className="btn-primary inline-flex">
              <ExternalLink className="w-4 h-4" />
              Apply for Your First Loan
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}