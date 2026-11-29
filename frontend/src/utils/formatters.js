/**
 * Nigerian Naira currency formatter
 */
export function formatNaira(amount, options = {}) {
  const {
    showSymbol = true,
    showDecimals = false,
    compact = false,
    locale = 'en-NG',
  } = options

  if (amount === null || amount === undefined || isNaN(amount)) {
    return showSymbol ? '₦0' : '0'
  }

  const num = Number(amount)

  if (compact && Math.abs(num) >= 1000) {
    const formatter = new Intl.NumberFormat(locale, {
      notation: 'compact',
      compactDisplay: 'short',
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    })
    const formatted = formatter.format(num)
    return showSymbol ? `₦${formatted}` : formatted
  }

  const formatter = new Intl.NumberFormat(locale, {
    style: showSymbol ? 'currency' : 'decimal',
    currency: 'NGN',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  })

  return formatter.format(num)
}

/**
 * Format phone number for Nigerian format
 */
export function formatPhoneNumber(phone) {
  if (!phone) return ''
  
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '')
  
  // Handle Nigerian numbers
  if (digits.startsWith('234')) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`
  }
  
  if (digits.startsWith('0') && digits.length === 11) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  }
  
  return phone
}

/**
 * Format date for Nigerian locale
 */
export function formatDate(date, options = {}) {
  const {
    format = 'medium',
    locale = 'en-NG',
  } = options

  const d = new Date(date)
  if (isNaN(d.getTime())) return ''

  const formats = {
    short: { day: '2-digit', month: '2-digit', year: '2-digit' },
    medium: { day: '2-digit', month: 'short', year: 'numeric' },
    long: { day: '2-digit', month: 'long', year: 'numeric' },
    full: { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' },
    time: { hour: '2-digit', minute: '2-digit' },
    datetime: { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' },
  }

  return new Intl.DateTimeFormat(locale, formats[format] || formats.medium).format(d)
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date) {
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''

  const now = new Date()
  const diffMs = now - d
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)
  const diffMonths = Math.floor(diffDays / 30)
  const diffYears = Math.floor(diffDays / 365)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  if (diffWeeks < 4) return `${diffWeeks}w ago`
  if (diffMonths < 12) return `${diffMonths}mo ago`
  return `${diffYears}y ago`
}

/**
 * Mask sensitive data
 */
export function maskPhone(phone) {
  if (!phone) return ''
  const digits = phone.replace(/\D/g, '')
  if (digits.length <= 4) return '*'.repeat(digits.length)
  return digits.slice(0, -4).replace(/\d/g, '*') + digits.slice(-4)
}

export function maskEmail(email) {
  if (!email) return ''
  const [local, domain] = email.split('@')
  if (!local || !domain) return email
  const masked = local.length > 2 
    ? local[0] + '*'.repeat(local.length - 2) + local[local.length - 1]
    : '*'.repeat(local.length)
  return `${masked}@${domain}`
}

export function maskBVN(bvn) {
  if (!bvn) return ''
  const digits = bvn.replace(/\D/g, '')
  if (digits.length <= 4) return '*'.repeat(digits.length)
  return digits.slice(0, -4).replace(/\d/g, '*') + digits.slice(-4)
}

export function maskAccountNumber(accountNumber) {
  if (!accountNumber) return ''
  const digits = accountNumber.replace(/\D/g, '')
  if (digits.length <= 4) return '*'.repeat(digits.length)
  return '*'.repeat(digits.length - 4) + digits.slice(-4)
}

/**
 * Generate initials from name
 */
export function getInitials(firstName, lastName) {
  const first = firstName?.charAt(0)?.toUpperCase() || ''
  const last = lastName?.charAt(0)?.toUpperCase() || ''
  return `${first}${last}` || '?'
}

/**
 * Truncate text
 */
export function truncate(text, length = 100, suffix = '...') {
  if (!text || text.length <= length) return text
  return text.slice(0, length).trim() + suffix
}

/**
 * Calculate loan repayment
 */
export function calculateRepayment(principal, rate, tenureMonths, type = 'reducing') {
  const monthlyRate = rate / 100 / 12
  
  if (type === 'flat') {
    const totalInterest = principal * (rate / 100) * (tenureMonths / 12)
    const totalRepayable = principal + totalInterest
    const monthlyPayment = totalRepayable / tenureMonths
    return {
      monthlyPayment: Math.round(monthlyPayment * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100,
      totalRepayable: Math.round(totalRepayable * 100) / 100,
    }
  }
  
  // Reducing balance
  if (monthlyRate === 0) {
    return {
      monthlyPayment: Math.round((principal / tenureMonths) * 100) / 100,
      totalInterest: 0,
      totalRepayable: principal,
    }
  }
  
  const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) / (Math.pow(1 + monthlyRate, tenureMonths) - 1)
  const totalRepayable = monthlyPayment * tenureMonths
  const totalInterest = totalRepayable - principal
  
  return {
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalRepayable: Math.round(totalRepayable * 100) / 100,
  }
}

/**
 * Validate Nigerian phone number
 */
export function validateNigerianPhone(phone) {
  if (!phone) return false
  const digits = phone.replace(/\D/g, '')
  // Nigerian mobile numbers: +234 or 0 followed by 7,8,9 then 0 or 1 then 8 digits
  return /^(?:\+234|0)[789][01]\d{8}$/.test(digits)
}

/**
 * Validate BVN (11 digits)
 */
export function validateBVN(bvn) {
  if (!bvn) return false
  const digits = bvn.replace(/\D/g, '')
  return /^\d{11}$/.test(digits)
}

/**
 * Validate email
 */
export function validateEmail(email) {
  if (!email) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/**
 * Get Nigerian states
 */
export const nigerianStates = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
]

/**
 * Get Nigerian banks (simplified)
 */
export const nigerianBanks = [
  { code: '044', name: 'Access Bank' },
  { code: '014', name: 'Afribank' },
  { code: '023', name: 'Citibank' },
  { code: '050', name: 'Ecobank' },
  { code: '040', name: 'Equitorial Trust Bank' },
  { code: '011', name: 'First Bank of Nigeria' },
  { code: '214', name: 'First City Monument Bank' },
  { code: '070', name: 'Fidelity Bank' },
  { code: '058', name: 'Guaranty Trust Bank' },
  { code: '030', name: 'Heritage Bank' },
  { code: '082', name: 'Keystone Bank' },
  { code: '076', name: 'Polaris Bank' },
  { code: '101', name: 'Providus Bank' },
  { code: '221', name: 'Stanbic IBTC Bank' },
  { code: '068', name: 'Standard Chartered Bank' },
  { code: '232', name: 'Sterling Bank' },
  { code: '100', name: 'Suntrust Bank' },
  { code: '032', name: 'Union Bank of Nigeria' },
  { code: '033', name: 'United Bank for Africa' },
  { code: '215', name: 'Unity Bank' },
  { code: '035', name: 'Wema Bank' },
  { code: '057', name: 'Zenith Bank' },
  { code: '117', name: 'Kuda Bank' },
  { code: '122', name: 'Opay' },
  { code: '123', name: 'PalmPay' },
  { code: '124', name: 'Moniepoint' },
]

/**
 * Loan status labels and colors
 */
export const loanStatusConfig = {
  pending: { label: 'Pending', color: 'badge-warning', icon: 'clock' },
  approved: { label: 'Approved', color: 'badge-info', icon: 'check-circle' },
  rejected: { label: 'Rejected', color: 'badge-danger', icon: 'x-circle' },
  active: { label: 'Active', color: 'badge-primary', icon: 'activity' },
  overdue: { label: 'Overdue', color: 'badge-danger', icon: 'alert-triangle' },
  completed: { label: 'Completed', color: 'badge-success', icon: 'check-circle-2' },
  defaulted: { label: 'Defaulted', color: 'badge-danger', icon: 'alert-octagon' },
  cancelled: { label: 'Cancelled', color: 'badge-gray', icon: 'slash' },
}

/**
 * Get Lucide icon component for loan status
 */
export function getStatusIcon(status) {
  const config = loanStatusConfig[status] || { icon: 'circle' }
  // Return icon name as string - components will import from lucide-react
  return config.icon
}

/**
 * Payment status labels
 */
export const paymentStatusConfig = {
  pending: { label: 'Pending', color: 'badge-warning' },
  processing: { label: 'Processing', color: 'badge-info' },
  completed: { label: 'Completed', color: 'badge-success' },
  failed: { label: 'Failed', color: 'badge-danger' },
  cancelled: { label: 'Cancelled', color: 'badge-gray' },
  refunded: { label: 'Refunded', color: 'badge-info' },
}

/**
 * Document type labels
 */
export const documentTypeConfig = {
  id_card: { label: 'ID Card', icon: 'id-card' },
  passport: { label: 'Passport', icon: 'book-open' },
  utility_bill: { label: 'Utility Bill', icon: 'file-text' },
  bank_statement: { label: 'Bank Statement', icon: 'credit-card' },
  payslip: { label: 'Payslip', icon: 'dollar-sign' },
  employment_letter: { label: 'Employment Letter', icon: 'briefcase' },
  bvn_slip: { label: 'BVN Slip', icon: 'shield' },
  other: { label: 'Other', icon: 'file' },
}