import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, Clock, Send, Loader2, CheckCircle2, AlertCircle, MessageSquare, Headphones, ArrowRight, ChevronDown } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import api from '../utils/api'

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
})

const contactInfo = [
  { icon: Mail, label: 'Email', value: 'support@nccloan.ng', href: 'mailto:support@nccloan.ng', description: 'We respond within 24 hours' },
  { icon: Phone, label: 'Phone', value: '+234-800-NCC-LOAN', href: 'tel:+2348006225626', description: 'Mon-Fri 8am-6pm, Sat 9am-2pm' },
  { icon: MapPin, label: 'Address', value: '123 Victoria Island, Lagos, Nigeria', href: null, description: 'Head office location' },
  { icon: Clock, label: 'Business Hours', value: 'Mon-Sat: 8am - 6pm', href: null, description: 'Closed on Sundays & public holidays' },
]

const faqs = [
  {
    q: 'How long does loan approval take?',
    a: 'Most applications are approved within 5 minutes. In some cases, it may take up to 24 hours if additional verification is needed.'
  },
  {
    q: 'What documents do I need to apply?',
    a: 'Typically: Valid ID (NIN, Driver\'s License, or Passport), BVN, bank statement (3 months), and proof of income. Requirements vary by product.'
  },
  {
    q: 'Can I repay my loan early?',
    a: 'Yes! Early repayment is allowed and encouraged. You\'ll save on interest with no prepayment penalties.'
  },
  {
    q: 'What happens if I miss a payment?',
    a: 'Late fees apply after the due date. Please contact us immediately if you\'re having difficulty - we can discuss extension options.'
  },
]

export function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await api.post('/contact', data)
      setSubmitted(true)
      reset()
      toast.success('Message sent successfully! We\'ll get back to you soon.')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="container-custom py-8">
        {/* Hero */}
        <section className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-display-xl font-heading font-bold text-gray-900 mb-4">
            Contact Us
          </h1>
          <p className="text-body-lg text-gray-600">
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </section>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              <div className="card-padded">
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-6">Get in Touch</h3>
                
                <div className="space-y-6">
                  {contactInfo.map((item, index) => (
                    <div key={index} className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-6 h-6 text-primary-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.label}</h4>
                        {item.href ? (
                          <a href={item.href} className="text-primary-600 hover:text-primary-700 font-medium mt-0.5 block">
                            {item.value}
                          </a>
                        ) : (
                          <p className="text-gray-900 mt-0.5">{item.value}</p>
                        )}
                        <p className="text-body-sm text-gray-500 mt-1">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Support Channels */}
              <div className="card-padded">
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-4">Support Channels</h3>
                
                <div className="space-y-3">
                  <Link to="/faq" className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <MessageSquare className="w-6 h-6 text-primary-600" />
                    <div>
                      <p className="font-medium text-gray-900">Help Center & FAQ</p>
                      <p className="text-body-sm text-gray-500">Find answers to common questions</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 ml-auto" />
                  </Link>
                  
                  <Link to="/loan-status" className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <Headphones className="w-6 h-6 text-green-600" />
                    <div>
                      <p className="font-medium text-gray-900">Loan Status Check</p>
                      <p className="text-body-sm text-gray-500">Track your application status</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 ml-auto" />
                  </Link>
                  
                  <Link to="/complaints" className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <AlertCircle className="w-6 h-6 text-amber-600" />
                    <div>
                      <p className="font-medium text-gray-900">File a Complaint</p>
                      <p className="text-body-sm text-gray-500">Escalate an issue for review</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 ml-auto" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            {submitted ? (
              <div className="card-padded text-center py-16">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-heading font-semibold text-heading-xl text-gray-900 mb-2">Message Sent!</h3>
                <p className="text-body text-gray-600 mb-6">
                  Thank you for contacting us. We've received your message and will get back to you within 24 hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="btn-primary"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="card-padded space-y-6">
                <h3 className="font-heading font-semibold text-heading-lg text-gray-900 mb-2">Send Us a Message</h3>
                <p className="text-body text-gray-600">Fill out the form below and we'll get back to you as soon as possible.</p>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="label">Full Name</label>
                    <input
                      {...register('name')}
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      className={`input ${errors.name ? 'input-error' : ''}`}
                      disabled={loading}
                    />
                    {errors.name && <p className="form-error">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="email" className="label">Email Address</label>
                    <input
                      {...register('email')}
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      className={`input ${errors.email ? 'input-error' : ''}`}
                      disabled={loading}
                    />
                    {errors.email && <p className="form-error">{errors.email.message}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="label">Phone Number (Optional)</label>
                  <input
                    {...register('phone')}
                    id="phone"
                    type="tel"
                    placeholder="08012345678"
                    className={`input ${errors.phone ? 'input-error' : ''}`}
                    disabled={loading}
                  />
                  {errors.phone && <p className="form-error">{errors.phone.message}</p>}
                </div>

                <div>
                  <label htmlFor="subject" className="label">Subject</label>
                  <select
                    {...register('subject')}
                    id="subject"
                    className={`input ${errors.subject ? 'input-error' : ''}`}
                    disabled={loading}
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="loan_application">Loan Application Help</option>
                    <option value="repayment">Repayment Issues</option>
                    <option value="account">Account & Verification</option>
                    <option value="technical">Technical Support</option>
                    <option value="complaint">Complaint</option>
                    <option value="feedback">Feedback & Suggestions</option>
                    <option value="partnership">Business Partnership</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.subject && <p className="form-error">{errors.subject.message}</p>}
                </div>

                <div>
                  <label htmlFor="message" className="label">Message</label>
                  <textarea
                    {...register('message')}
                    id="message"
                    rows={5}
                    placeholder="Describe your inquiry in detail..."
                    className={`input ${errors.message ? 'input-error' : ''}`}
                    disabled={loading}
                  />
                  {errors.message && <p className="form-error">{errors.message.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary btn-lg w-full sm:w-auto"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* FAQ Section */}
        <section className="mt-16">
          <h2 className="text-display-md font-heading font-bold text-gray-900 text-center mb-12">
            Frequently Asked Questions
          </h2>
          
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <details key={index} className="card-padded group">
                <summary className="flex items-center justify-between cursor-pointer list-none font-medium text-gray-900">
                  {faq.q}
                  <ChevronDown className="w-5 h-5 text-gray-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="text-body text-gray-600 mt-4 pb-2 border-t border-gray-100">{faq.a}</p>
              </details>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link to="/faq" className="btn-outline">
              View All FAQs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}