import { useState, useEffect } from 'react'
import { Loader2, User, Mail, Phone, Shield, Calendar, MapPin, Save, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../utils/api'
import { formatDate, nigerianStates, validateNigerianPhone, getInitials } from '../../utils/formatters'

const profileSchema = z.object({
  first_name: z.string().min(2, 'First name must be at least 2 characters'),
  last_name: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Valid email is required'),
  phone: z.string().refine(validateNigerianPhone, 'Valid Nigerian phone number required'),
  date_of_birth: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.enum(nigerianStates).optional(),
})

const passwordSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirm_password: z.string(),
}).refine((data) => data.new_password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
})

const bvnSchema = z.object({
  bvn: z.string().regex(/^\d{11}$/, 'BVN must be 11 digits'),
})

export function Profile() {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState('personal')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState(null)
  const [verificationStatus, setVerificationStatus] = useState({
    email: false,
    phone: false,
    bvn: false,
  })
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    setValue,
    formState: { errors: profileErrors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    mode: 'onBlur',
  })

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    mode: 'onBlur',
  })

  const {
    register: registerBvn,
    handleSubmit: handleSubmitBvn,
    formState: { errors: bvnErrors },
  } = useForm({
    resolver: zodResolver(bvnSchema),
    mode: 'onBlur',
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [profileRes, verificationRes] = await Promise.all([
          api.get('/user/profile'),
          api.get('/user/bvn/verify'),
        ])
        setProfile(profileRes.data.profile)
        setVerificationStatus({
          email: !!profileRes.data.profile?.email_verified_at,
          phone: !!profileRes.data.profile?.phone_verified_at,
          bvn: !!verificationRes.data.verified,
        })
        
        // Set form values
        if (profileRes.data.profile) {
          const p = profileRes.data.profile
          setValue('first_name', p.first_name || '')
          setValue('last_name', p.last_name || '')
          setValue('email', p.email || '')
          setValue('phone', p.phone || '')
          setValue('date_of_birth', p.date_of_birth || '')
          setValue('gender', p.gender || '')
          setValue('address', p.address || '')
          setValue('city', p.city || '')
          setValue('state', p.state || '')
        }
      } catch (error) {
        toast.error('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [setValue])

  const onSubmitProfile = async (data) => {
    setSaving(true)
    try {
      await api.put('/user/profile', data)
      updateUser(data)
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const onSubmitPassword = async (data) => {
    setSaving(true)
    try {
      await api.put('/auth/password', {
        current_password: data.current_password,
        new_password: data.new_password,
        confirm_password: data.confirm_password,
      })
      toast.success('Password changed successfully. Please sign in again.')
      // The auth interceptor will handle logout on 401
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

  const onSubmitBvn = async (data) => {
    setSaving(true)
    try {
      await api.post('/user/bvn/verify', data)
      toast.success('BVN verified successfully!')
      setVerificationStatus(prev => ({ ...prev, bvn: true }))
      // Refresh profile
      const res = await api.get('/user/profile')
      setProfile(res.data.profile)
      updateUser({ bvn: data.bvn, bvn_verified_at: new Date().toISOString() })
    } catch (error) {
      toast.error(error.response?.data?.message || 'BVN verification failed')
    } finally {
      setSaving(false)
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

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'verification', label: 'Verification', icon: CheckCircle2 },
  ]

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-display-lg font-heading font-bold text-gray-900">Profile Settings</h1>
              <p className="text-body text-gray-600 mt-1">Manage your personal information and security settings</p>
            </div>
            <div className="w-16 h-16 rounded-xl bg-primary-100 flex items-center justify-center">
              <span className="text-primary-700 font-heading font-bold text-2xl">
                {getInitials(profile?.first_name || user?.first_name, profile?.last_name || user?.last_name)}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex gap-8" aria-label="Profile tabs">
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
            {activeTab === 'personal' && (
              <form onSubmit={handleSubmitProfile(onSubmitProfile)} className="space-y-6">
                <div className="card-padded">
                  <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Personal Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="first_name" className="label">First Name</label>
                      <input
                        {...registerProfile('first_name')}
                        id="first_name"
                        type="text"
                        className={`input ${profileErrors.first_name ? 'input-error' : ''}`}
                        disabled={saving}
                      />
                      {profileErrors.first_name && (
                        <p className="form-error">{profileErrors.first_name.message}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="last_name" className="label">Last Name</label>
                      <input
                        {...registerProfile('last_name')}
                        id="last_name"
                        type="text"
                        className={`input ${profileErrors.last_name ? 'input-error' : ''}`}
                        disabled={saving}
                      />
                      {profileErrors.last_name && (
                        <p className="form-error">{profileErrors.last_name.message}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="email" className="label">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          {...registerProfile('email')}
                          id="email"
                          type="email"
                          className={`input pl-12 ${profileErrors.email ? 'input-error' : ''}`}
                          disabled={saving}
                        />
                      </div>
                      {profileErrors.email && (
                        <p className="form-error">{profileErrors.email.message}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="phone" className="label">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          {...registerProfile('phone')}
                          id="phone"
                          type="tel"
                          className={`input pl-12 ${profileErrors.phone ? 'input-error' : ''}`}
                          disabled={saving}
                        />
                      </div>
                      {profileErrors.phone && (
                        <p className="form-error">{profileErrors.phone.message}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="date_of_birth" className="label">Date of Birth</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          {...registerProfile('date_of_birth')}
                          id="date_of_birth"
                          type="date"
                          className={`input pl-12 ${profileErrors.date_of_birth ? 'input-error' : ''}`}
                          disabled={saving}
                          max={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="gender" className="label">Gender</label>
                      <select
                        {...registerProfile('gender')}
                        id="gender"
                        className={`input ${profileErrors.gender ? 'input-error' : ''}`}
                        disabled={saving}
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="card-padded">
                  <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Address</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="address" className="label">Street Address</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          {...registerProfile('address')}
                          id="address"
                          type="text"
                          placeholder="123 Main Street"
                          className={`input pl-12 ${profileErrors.address ? 'input-error' : ''}`}
                          disabled={saving}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="city" className="label">City</label>
                      <input
                        {...registerProfile('city')}
                        id="city"
                        type="text"
                        placeholder="Lagos"
                        className={`input ${profileErrors.city ? 'input-error' : ''}`}
                        disabled={saving}
                      />
                    </div>
                    <div>
                      <label htmlFor="state" className="label">State</label>
                      <select
                        {...registerProfile('state')}
                        id="state"
                        className={`input ${profileErrors.state ? 'input-error' : ''}`}
                        disabled={saving}
                      >
                        <option value="">Select state</option>
                        {nigerianStates.map((state) => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'security' && (
              <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-6">
                <div className="card-padded">
                  <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Change Password</h2>
                  
                  <div className="space-y-6 max-w-md">
                    <div>
                      <label htmlFor="current_password" className="label">Current Password</label>
                      <div className="relative">
                        <input
                          {...registerPassword('current_password')}
                          id="current_password"
                          type={showCurrentPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          className={`input pr-12 ${passwordErrors.current_password ? 'input-error' : ''}`}
                          disabled={saving}
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {passwordErrors.current_password && (
                        <p className="form-error">{passwordErrors.current_password.message}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="new_password" className="label">New Password</label>
                      <div className="relative">
                        <input
                          {...registerPassword('new_password')}
                          id="new_password"
                          type={showNewPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          className={`input pr-12 ${passwordErrors.new_password ? 'input-error' : ''}`}
                          disabled={saving}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {passwordErrors.new_password && (
                        <p className="form-error">{passwordErrors.new_password.message}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="confirm_password" className="label">Confirm New Password</label>
                      <div className="relative">
                        <input
                          {...registerPassword('confirm_password')}
                          id="confirm_password"
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          className={`input pr-12 ${passwordErrors.confirm_password ? 'input-error' : ''}`}
                          disabled={saving}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {passwordErrors.confirm_password && (
                        <p className="form-error">{passwordErrors.confirm_password.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Update Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'verification' && (
              <div className="space-y-6">
                <div className="card-padded">
                  <h2 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Identity Verification</h2>
                  
                  <div className="space-y-4">
                    {/* Email Verification */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                          <Mail className="w-6 h-6 text-primary-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">Email Address</h3>
                          <p className="text-body-sm text-gray-500">{profile?.email || user?.email}</p>
                        </div>
                      </div>
                      <span className={`badge ${verificationStatus.email ? 'badge-success' : 'badge-warning'}`}>
                        {verificationStatus.email ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Verified
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4" />
                            Pending
                          </>
                        )}
                      </span>
                    </div>

                    {/* Phone Verification */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                          <Phone className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">Phone Number</h3>
                          <p className="text-body-sm text-gray-500">{profile?.phone || user?.phone}</p>
                        </div>
                      </div>
                      <span className={`badge ${verificationStatus.phone ? 'badge-success' : 'badge-warning'}`}>
                        {verificationStatus.phone ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Verified
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4" />
                            Pending
                          </>
                        )}
                      </span>
                    </div>

                    {/* BVN Verification */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                          <Shield className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">Bank Verification Number (BVN)</h3>
                          <p className="text-body-sm text-gray-500">
                            {verificationStatus.bvn 
                              ? `****${profile?.bvn?.slice(-4) || ''}`
                              : 'Not verified'}
                          </p>
                        </div>
                      </div>
                      {verificationStatus.bvn ? (
                        <span className="badge badge-success">
                          <CheckCircle2 className="w-4 h-4" />
                          Verified
                        </span>
                      ) : (
                        <form onSubmit={handleSubmitBvn(onSubmitBvn)} className="flex items-center gap-3">
                          <input
                            {...registerBvn('bvn')}
                            type="text"
                            placeholder="11-digit BVN"
                            maxLength={11}
                            className="input w-48"
                            disabled={saving}
                          />
                          {bvnErrors.bvn && (
                            <p className="form-error text-white">{bvnErrors.bvn.message}</p>
                          )}
                          <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary whitespace-nowrap"
                          >
                            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify'}
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>

                <div className="card-padded bg-primary-50 border-primary-100">
                  <h3 className="font-semibold text-primary-900 mb-2">Why verify your identity?</h3>
                  <ul className="text-body-sm text-primary-800 space-y-1">
                    <li>• Access higher loan amounts (up to ₦2M)</li>
                    <li>• Faster loan approval and disbursement</li>
                    <li>• Lower interest rates on loans</li>
                    <li>• Enhanced account security</li>
                    <li>• CBN regulatory compliance</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card-padded sticky top-24">
              <h3 className="font-heading font-semibold text-heading-md text-gray-900 mb-4">Account Summary</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Member since</span>
                  <span className="font-medium text-gray-900">
                    {profile?.created_at ? formatDate(profile.created_at, { format: 'long' }) : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Account status</span>
                  <span className="badge badge-success">Active</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Email verified</span>
                  <span className={`badge ${verificationStatus.email ? 'badge-success' : 'badge-warning'}`}>
                    {verificationStatus.email ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Phone verified</span>
                  <span className={`badge ${verificationStatus.phone ? 'badge-success' : 'badge-warning'}`}>
                    {verificationStatus.phone ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">BVN verified</span>
                  <span className={`badge ${verificationStatus.bvn ? 'badge-success' : 'badge-warning'}`}>
                    {verificationStatus.bvn ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}