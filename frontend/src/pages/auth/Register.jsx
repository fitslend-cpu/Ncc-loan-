import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, Mail, Lock, User, Phone, Shield, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import { validateNigerianPhone } from '../../utils/formatters'

const registerSchema = z.object({
  first_name: z.string().min(2, 'First name must be at least 2 characters'),
  last_name: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Valid email is required'),
  phone: z.string().refine(validateNigerianPhone, 'Valid Nigerian phone number required (e.g., 08012345678)'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirm_password: z.string(),
  terms_accepted: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms and conditions' }) }),
}).refine((data) => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

export function Register() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
  })

  const password = watch('password', '')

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

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await registerUser({
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        terms_accepted: data.terms_accepted,
      })
      toast.success('Account created successfully! Please verify your email and phone.')
      navigate('/verify-email', { replace: true })
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.'
      const fieldErrors = error.response?.data?.errors
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          toast.error(`${field}: ${message}`)
        })
      } else {
        toast.error(message)
      }
    } finally {
      setLoading(false)
    }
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
          <h2 className="text-display-md font-heading font-bold text-gray-900">Create your account</h2>
          <p className="mt-2 text-body text-gray-600">
            Already have an account? <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">Sign in</Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="first_name" className="label">
                First Name
              </label>
              <div className="relative mt-1.5">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  {...register('first_name')}
                  id="first_name"
                  type="text"
                  autoComplete="given-name"
                  placeholder="John"
                  className={`input pl-12 ${errors.first_name ? 'input-error' : ''}`}
                  aria-invalid={errors.first_name ? 'true' : 'false'}
                  disabled={loading}
                />
              </div>
              {errors.first_name && (
                <p className="form-error" role="alert">
                  <AlertCircle className="w-4 h-4" />
                  {errors.first_name.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="last_name" className="label">
                Last Name
              </label>
              <div className="relative mt-1.5">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  {...register('last_name')}
                  id="last_name"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Doe"
                  className={`input pl-12 ${errors.last_name ? 'input-error' : ''}`}
                  aria-invalid={errors.last_name ? 'true' : 'false'}
                  disabled={loading}
                />
              </div>
              {errors.last_name && (
                <p className="form-error" role="alert">
                  <AlertCircle className="w-4 h-4" />
                  {errors.last_name.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="email" className="label">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('email')}
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`input pl-12 ${errors.email ? 'input-error' : ''}`}
                aria-invalid={errors.email ? 'true' : 'false'}
                disabled={loading}
              />
            </div>
            {errors.email && (
              <p className="form-error" role="alert">
                <AlertCircle className="w-4 h-4" />
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="label">
              Phone Number
            </label>
            <div className="relative mt-1.5">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('phone')}
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="08012345678"
                className={`input pl-12 ${errors.phone ? 'input-error' : ''}`}
                aria-invalid={errors.phone ? 'true' : 'false'}
                disabled={loading}
              />
            </div>
            {errors.phone && (
              <p className="form-error" role="alert">
                <AlertCircle className="w-4 h-4" />
                {errors.phone.message}
              </p>
            )}
            <p className="form-hint">We'll send a verification code to this number</p>
          </div>

          <div>
            <label htmlFor="password" className="label">
              Password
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
              Confirm Password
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
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                {...register('terms_accepted')}
                type="checkbox"
                className="w-4 h-4 mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <div className="text-body-sm text-gray-700">
                I agree to the{' '}
                <Link to="/terms" className="text-primary-600 hover:text-primary-700 font-medium">Terms of Service</Link>
                {' '}and{' '}
                <Link to="/privacy" className="text-primary-600 hover:text-primary-700 font-medium">Privacy Policy</Link>
                . I consent to NCC Loan processing my personal data for loan eligibility assessment.
              </div>
            </label>
            {errors.terms_accepted && (
              <p className="form-error" role="alert">
                <AlertCircle className="w-4 h-4" />
                {errors.terms_accepted.message}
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
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </div>
        </form>

        <div className="text-center">
          <p className="text-body-sm text-gray-600">
            By creating an account, you agree to our{' '}
            <Link to="/terms" className="text-primary-600 hover:text-primary-700">Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="text-primary-600 hover:text-primary-700">Privacy Policy</Link>
          </p>
        </div>

        <div className="bg-primary-50 border border-primary-100 rounded-xl p-4">
          <div className="flex gap-3">
            <Shield className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-primary-900">Your data is secure</h4>
              <p className="text-body-sm text-primary-800 mt-1">
                We use bank-grade 256-bit encryption. Your information is never shared without your consent.
                Licensed by CBN and NDPR compliant.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}