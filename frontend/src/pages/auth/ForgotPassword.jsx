import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, Mail, Phone, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { validateNigerianPhone } from '../../utils/formatters'

const forgotSchema = z.object({
  identifier: z.string().min(1, 'Email or phone is required'),
})

export function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState('request') // request, sent
  const [identifier, setIdentifier] = useState('')
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', data)
      setIdentifier(data.identifier)
      setStep('sent')
      toast.success('If the account exists, a reset link has been sent')
    } catch (error) {
      const message = error.response?.data?.message || 'Request failed. Please try again.'
      toast.error(message)
    } finally {
      setLoading(false)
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
          <h2 className="text-display-md font-heading font-bold text-gray-900">Forgot Password</h2>
          <p className="mt-2 text-body text-gray-600">
            Enter your email or phone to receive a password reset link
          </p>
        </div>

        {step === 'request' ? (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="identifier" className="label">
                Email or Phone Number
              </label>
              <div className="relative mt-1.5">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400">
                  {identifier.includes('@') ? <Mail /> : <Phone />}
                </div>
                <input
                  {...register('identifier')}
                  id="identifier"
                  type="text"
                  autoComplete="email"
                  placeholder="you@example.com or 08012345678"
                  className={`input pl-12 ${errors.identifier ? 'input-error' : ''}`}
                  aria-invalid={errors.identifier ? 'true' : 'false'}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={loading}
                />
              </div>
              {errors.identifier && (
                <p className="form-error" role="alert">
                  <AlertCircle className="w-4 h-4" />
                  {errors.identifier.message}
                </p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center py-3.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send Reset Link'
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-heading-lg font-heading font-semibold text-gray-900">Check your inbox</h3>
            <p className="text-body text-gray-600">
              We've sent a password reset link to <strong>{identifier}</strong>.
              The link expires in 1 hour.
            </p>

            <div className="bg-gray-50 rounded-xl p-4 text-left">
              <h4 className="font-medium text-gray-900 mb-2">What's next?</h4>
              <ul className="space-y-1 text-body-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Check your email or SMS for the reset link
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Click the link to set a new password
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                  Sign in with your new password
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <Link to="/login" className="btn-primary justify-center">
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
              <button
                onClick={() => setStep('request')}
                className="btn-ghost justify-center"
              >
                Didn't receive it? Send again
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-body-sm text-gray-600">
          Remember your password? <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}