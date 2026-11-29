import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, Loader2, Lock, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import api from '../../utils/api'

const resetSchema = z.object({
  token: z.string().min(1, 'Invalid reset token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

export function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [validToken, setValidToken] = useState(true)
  const [passwordStrength, setPasswordStrength] = useState(0)

  const token = searchParams.get('token')

  const calculatePasswordStrength = (pwd) => {
    let strength = 0
    if (pwd.length >= 8) strength++
    if (/[A-Z]/.test(pwd)) strength++
    if (/[a-z]/.test(pwd)) strength++
    if (/[0-9]/.test(pwd)) strength++
    if (/[^A-Za-z0-9]/.test(pwd)) strength++
    return strength
  }

  const getStrengthLabel = (strength) => {
    if (strength <= 1) return { label: 'Very Weak', color: 'bg-red-500' }
    if (strength === 2) return { label: 'Weak', color: 'bg-orange-500' }
    if (strength === 3) return { label: 'Fair', color: 'bg-yellow-500' }
    if (strength === 4) return { label: 'Good', color: 'bg-lime-500' }
    return { label: 'Strong', color: 'bg-green-500' }
  }

  useEffect(() => {
    if (!token) {
      setValidToken(false)
    }
  }, [token])

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetSchema),
    mode: 'onBlur',
    defaultValues: { token: token || '' },
  })

  const password = watch('password', '')

  const onSubmit = async (data) => {
    if (!validToken) return
    
    setLoading(true)
    try {
      await api.post('/auth/reset-password', {
        token: data.token,
        password: data.password,
        confirm_password: data.confirm_password,
      })
      toast.success('Password reset successful. Please sign in with your new password.')
      navigate('/login', { replace: true })
    } catch (error) {
      const message = error.response?.data?.message || 'Password reset failed. Please try again.'
      const fieldErrors = error.response?.data?.errors
      if (fieldErrors?.token) {
        setValidToken(false)
      }
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  if (!validToken) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-display-md font-heading font-bold text-gray-900 mb-2">Invalid Reset Link</h2>
          <p className="text-body text-gray-600 mb-6">
            This password reset link is invalid or has expired. Please request a new one.
          </p>
          <Link to="/forgot-password" className="btn-primary inline-flex justify-center">
            <ArrowLeft className="w-4 h-4" />
            Request New Link
          </Link>
        </div>
      </div>
    )
  }

  const strength = calculatePasswordStrength(password)
  const { label: strengthLabel, color: strengthColor } = getStrengthLabel(strength)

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
          <h2 className="text-display-md font-heading font-bold text-gray-900">Reset Password</h2>
          <p className="mt-2 text-body text-gray-600">
            Enter your new password below
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <input type="hidden" {...register('token')} />

          <div>
            <label htmlFor="password" className="label">
              New Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('password')}
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                className={`input pl-12 pr-12 ${errors.password ? 'input-error' : ''}`}
                aria-invalid={errors.password ? 'true' : 'false'}
                onChange={(e) => setPasswordStrength(calculatePasswordStrength(e.target.value))}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {password && (
              <div className="mt-2">
                <div className="flex gap-1 h-1.5" role="progressbar" aria-valuenow={strength} aria-valuemin={0} aria-valuemax={5} aria-label="Password strength">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={`flex-1 rounded ${level <= strength ? strengthColor : 'bg-gray-200'}`}
                    />
                  ))}
                </div>
                <p className="text-caption text-gray-500 mt-1">Password strength: {strengthLabel}</p>
              </div>
            )}
            {errors.password && (
              <p className="form-error" role="alert">
                <AlertCircle className="w-4 h-4" />
                {errors.password.message}
              </p>
            )}
            <p className="form-hint">At least 8 characters with uppercase, lowercase & number</p>
          </div>

          <div>
            <label htmlFor="confirm_password" className="label">
              Confirm New Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('confirm_password')}
                id="confirm_password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                className={`input pl-12 pr-12 ${errors.confirm_password ? 'input-error' : ''}`}
                aria-invalid={errors.confirm_password ? 'true' : 'false'}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.confirm_password && (
              <p className="form-error" role="alert">
                <AlertCircle className="w-4 h-4" />
                {errors.confirm_password.message}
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
                  Resetting Password...
                </>
              ) : (
                'Reset Password'
              )}
            </button>
          </div>
        </form>

        <p className="text-center text-body-sm text-gray-600">
          Remember your password? <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}