import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, Mail, CheckCircle2, AlertCircle, AlertTriangle, Clock } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../utils/api'
import toast from 'react-hot-toast'

export function VerifyEmail() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, login } = useAuth()
  const [status, setStatus] = useState('checking') // checking, verified, error, manual
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)

  const token = searchParams.get('token')

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('manual')
        setMessage('No verification token provided. Please enter your email to resend verification.')
        return
      }

      try {
        const response = await api.post('/auth/verify-email', { token })
        setStatus('verified')
        setMessage(response.data.message || 'Email verified successfully!')
        
        // If user is logged in, update their verification status
        if (user) {
          // Refresh user data
          try {
            const userResponse = await api.get('/auth/me')
            // The AuthContext will handle this via the interceptor
          } catch (e) {
            // Ignore
          }
        }
      } catch (error) {
        setStatus('error')
        setMessage(error.response?.data?.message || 'Verification failed. The link may be invalid or expired.')
      }
    }

    verifyEmail()
  }, [token, user])

  const handleResend = async (email) => {
    if (!email) {
      toast.error('Please enter your email address')
      return
    }

    setResendLoading(true)
    try {
      await api.post('/auth/resend-verification', { type: 'email' })
      toast.success('Verification email sent!')
      setStatus('checking')
      setMessage('We\'ve sent a new verification link to your email. Please check your inbox.')
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Failed to send verification email'
      toast.error(errMsg)
    } finally {
      setResendLoading(false)
    }
  }

  const handleManualVerify = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const email = formData.get('email')
    await handleResend(email)
  }

  const renderStatus = () => {
    switch (status) {
      case 'checking':
        return (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
            <h3 className="text-heading-lg font-heading font-semibold text-gray-900">Verifying your email...</h3>
            <p className="text-body text-gray-600">Please wait while we verify your email address.</p>
          </div>
        )
      case 'verified':
        return (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-heading-lg font-heading font-semibold text-gray-900">Email Verified!</h3>
            <p className="text-body text-gray-600">{message}</p>
            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
              <Link to="/login" className="btn-primary justify-center">
                Sign In
              </Link>
              <Link to="/apply-loan" className="btn-outline justify-center">
                Apply for Loan
              </Link>
            </div>
          </div>
        )
      case 'error':
        return (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-heading-lg font-heading font-semibold text-gray-900">Verification Failed</h3>
            <p className="text-body text-gray-600">{message}</p>
            <div className="bg-gray-50 rounded-xl p-4 w-full max-w-xs text-left">
              <h4 className="font-medium text-gray-900 mb-2">What you can do:</h4>
              <ul className="space-y-1 text-body-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  Request a new verification email below
                </li>
                <li className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  Check your spam/junk folder
                </li>
                <li className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  Ensure you're using the latest link from your email
                </li>
              </ul>
            </div>
            <form onSubmit={handleManualVerify} className="w-full max-w-xs">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    className="input pl-12"
                    required
                    autoComplete="email"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resendLoading}
                  className="btn-primary whitespace-nowrap"
                >
                  {resendLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'Resend'
                  )}
                </button>
              </div>
            </form>
          </div>
        )
      case 'manual':
        return (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center">
              <Mail className="w-8 h-8 text-primary-600" />
            </div>
            <h3 className="text-heading-lg font-heading font-semibold text-gray-900">Verify Your Email</h3>
            <p className="text-body text-gray-600">{message}</p>
            <form onSubmit={handleManualVerify} className="w-full max-w-xs">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    className="input pl-12"
                    required
                    autoComplete="email"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resendLoading}
                  className="btn-primary whitespace-nowrap"
                >
                  {resendLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    'Send Verification'
                  )}
                </button>
              </div>
            </form>
            <p className="text-body-sm text-gray-500">
              Already verified? <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
            </p>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center">
              <span className="text-white font-heading font-bold text-2xl">N</span>
            </div>
            <span className="font-heading font-bold text-heading-xl text-gray-900">NCC Loan</span>
          </Link>
        </div>

        <div className="card-padded">
          {renderStatus()}
        </div>

        <p className="text-center text-body-sm text-gray-600">
          Need help? <Link to="/contact" className="text-primary-600 hover:text-primary-700 font-medium">Contact support</Link>
        </p>
      </div>
    </div>
  )
}