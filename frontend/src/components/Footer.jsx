import { NavLink } from 'react-router-dom'
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, Shield, Zap, Users, Star } from 'lucide-react'
import { formatNaira } from '../utils/formatters'

const footerLinks = {
  products: [
    { label: 'Quick Cash', href: '/loan-products#quick-cash' },
    { label: 'Salary Advance', href: '/loan-products#salary-advance' },
    { label: 'Business Boost', href: '/loan-products#business-boost' },
    { label: 'Asset Finance', href: '/loan-products#asset-finance' },
    { label: 'Loan Calculator', href: '/loan-calculator' },
  ],
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Careers', href: '/careers' },
    { label: 'Blog', href: '/blog' },
    { label: 'Press', href: '/press' },
    { label: 'Partnerships', href: '/partnerships' },
  ],
  support: [
    { label: 'Help Center', href: '/help' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Loan Status', href: '/loan-status' },
    { label: 'Complaints', href: '/complaints' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookies' },
    { label: 'Licensing', href: '/licensing' },
  ],
}

const socialLinks = [
  { icon: Facebook, href: 'https://facebook.com/nccloan', label: 'Facebook' },
  { icon: Twitter, href: 'https://twitter.com/nccloan', label: 'Twitter' },
  { icon: Instagram, href: 'https://instagram.com/nccloan', label: 'Instagram' },
  { icon: Linkedin, href: 'https://linkedin.com/company/nccloan', label: 'LinkedIn' },
]

const features = [
  { icon: Shield, title: 'Secure & Licensed', desc: 'Licensed by CBN, secured with bank-grade encryption' },
  { icon: Zap, title: 'Instant Approval', desc: 'Get approved in minutes, not days' },
  { icon: Users, title: 'No Collateral', desc: 'Access loans without any collateral required' },
  { icon: Star, title: 'Transparent Fees', desc: 'No hidden charges, what you see is what you pay' },
]

const contactInfo = [
  { icon: Mail, label: 'Email', value: 'support@nccloan.ng', href: 'mailto:support@nccloan.ng' },
  { icon: Phone, label: 'Phone', value: '+234-800-NCC-LOAN', href: 'tel:+2348006225626' },
  { icon: MapPin, label: 'Address', value: '123 Victoria Island, Lagos, Nigeria', href: null },
]

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-900 text-gray-300" role="contentinfo">
      {/* Features Bar */}
      <div className="bg-gray-800 border-b border-gray-700 py-8">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-600/20 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-primary-400" />
                </div>
                <div>
                  <h4 className="font-heading font-semibold text-white text-body-sm">{feature.title}</h4>
                  <p className="text-body-sm text-gray-400 mt-0.5">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="py-16 md:py-20">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8 md:gap-12">
            {/* Brand */}
            <div className="md:col-span-2 lg:col-span-2">
              <NavLink to="/" className="flex items-center gap-2 mb-6" aria-label="NCC Loan Home">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                  <span className="text-white font-heading font-bold text-2xl">N</span>
                </div>
                <span className="font-heading font-bold text-heading-lg text-white">NCC Loan</span>
              </NavLink>
              
              <p className="text-body text-gray-400 mb-6 max-w-xs">
                Nigeria's most trusted digital lending platform. Fast, secure loans for every need.
              </p>

              <div className="flex items-center gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                    aria-label={social.label}
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Products */}
            <div>
              <h4 className="font-heading font-semibold text-white text-body-lg mb-4">Products</h4>
              <nav>
                <ul className="space-y-3" role="list">
                  {footerLinks.products.map((link) => (
                    <li key={link.href}>
                      <NavLink
                        to={link.href}
                        className="text-body-sm text-gray-400 hover:text-white transition-colors"
                      >
                        {link.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-heading font-semibold text-white text-body-lg mb-4">Company</h4>
              <nav>
                <ul className="space-y-3" role="list">
                  {footerLinks.company.map((link) => (
                    <li key={link.href}>
                      <NavLink
                        to={link.href}
                        className="text-body-sm text-gray-400 hover:text-white transition-colors"
                      >
                        {link.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Support */}
            <div>
              <h4 className="font-heading font-semibold text-white text-body-lg mb-4">Support</h4>
              <nav>
                <ul className="space-y-3" role="list">
                  {footerLinks.support.map((link) => (
                    <li key={link.href}>
                      <NavLink
                        to={link.href}
                        className="text-body-sm text-gray-400 hover:text-white transition-colors"
                      >
                        {link.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-heading font-semibold text-white text-body-lg mb-4">Contact Us</h4>
              <address className="not-italic space-y-3">
                {contactInfo.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-4 h-4 text-primary-400" />
                    </div>
                    <div>
                      <p className="text-caption text-gray-500">{item.label}</p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-body-sm text-gray-300 hover:text-white transition-colors"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-body-sm text-gray-300">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </address>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-gray-800 border-t border-gray-700 py-6">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-body-sm text-gray-500">
              © {currentYear} NCC Loan. All rights reserved.
            </p>
            
            <div className="flex items-center gap-6">
              <NavLink to="/privacy" className="text-body-sm text-gray-500 hover:text-white transition-colors">
                Privacy Policy
              </NavLink>
              <NavLink to="/terms" className="text-body-sm text-gray-500 hover:text-white transition-colors">
                Terms of Service
              </NavLink>
              <NavLink to="/cookies" className="text-body-sm text-gray-500 hover:text-white transition-colors">
                Cookie Policy
              </NavLink>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-caption text-gray-500">Licensed by CBN</span>
              <div className="flex items-center gap-1 text-caption text-gray-500">
                <Shield className="w-3 h-3 text-green-400" />
                <span>Secured</span>
              </div>
              <div className="flex items-center gap-1 text-caption text-gray-500">
                <Star className="w-3 h-3 text-yellow-400" />
                <span>4.8★</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}