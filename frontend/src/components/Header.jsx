import { useState, useRef, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X, User, LogOut, Calculator, CreditCard, ArrowRight, ChevronDown } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { formatNaira } from '../utils/formatters'

export function Header({ user, onLogout, isAuthPage, isUserPage }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const userMenuRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/loan-products', label: 'Loan Products' },
    { href: '/loan-calculator', label: 'Calculator' },
    { href: '/about', label: 'About Us' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: 'Contact' },
  ]

  const userNavLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: <CreditCard className="w-4 h-4" /> },
    { href: '/loans', label: 'My Loans', icon: <CreditCard className="w-4 h-4" /> },
    { href: '/apply-loan', label: 'Apply for Loan', icon: <Calculator className="w-4 h-4" /> },
    { href: '/profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
  ]

  const authButtons = isAuthPage ? (
    <>
      <NavLink to="/login" className="btn-ghost hidden sm:inline-flex">
        Sign In
      </NavLink>
      <NavLink to="/register" className="btn-primary">
        Get Started
        <ArrowRight className="w-4 h-4" />
      </NavLink>
    </>
  ) : user ? (
    <div className="relative" ref={userMenuRef}>
      <button
        onClick={() => setUserMenuOpen(!userMenuOpen)}
        className="btn-ghost relative h-10 px-4 sm:hidden"
        aria-label="User menu"
        aria-expanded={userMenuOpen}
      >
        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
          <span className="text-primary-700 font-semibold text-sm">
            {user.first_name?.[0]}{user.last_name?.[0]}
          </span>
        </div>
      </button>
      
      <div className="hidden sm:flex items-center gap-2">
        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="btn-ghost relative h-10 px-4 flex items-center gap-2"
          aria-label="User menu"
          aria-expanded={userMenuOpen}
        >
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-primary-700 font-semibold text-sm">
              {user.first_name?.[0]}{user.last_name?.[0]}
            </span>
          </div>
          <span className="font-medium text-gray-700 hidden sm:block">
            {user.first_name}
          </span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {userMenuOpen && (
        <div className="absolute right-0 mt-2 w-56 card-padded shadow-large border border-gray-200 py-2 animate-slide-down z-50">
          <div className="px-4 py-2 border-b border-gray-100">
            <p className="font-medium text-gray-900">{user.first_name} {user.last_name}</p>
            <p className="text-body-sm text-gray-500 truncate">{user.email}</p>
          </div>
          
          <nav className="py-2">
            {userNavLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                onClick={() => setUserMenuOpen(false)}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-2.5 text-body-sm rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-primary-50 text-primary-700' 
                      : 'text-gray-700 hover:bg-gray-50'
                  }`
                }
              >
                {link.icon}
                {link.label}
              </NavLink>
            ))}
            
            <hr className="my-2 border-gray-100" />
            
            <button
              onClick={onLogout}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-body-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </nav>
        </div>
      )}
    </div>
  ) : (
    <>
      <NavLink to="/login" className="btn-ghost hidden sm:inline-flex">
        Sign In
      </NavLink>
      <NavLink to="/register" className="btn-primary">
        Get Started
        <ArrowRight className="w-4 h-4" />
      </NavLink>
    </>
  )

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 backdrop-blur-md shadow-soft' 
        : 'bg-transparent'
    }`}>
      <nav className="container-custom" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2" aria-label="NCC Loan Home">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-primary-700 flex items-center justify-center">
              <span className="text-white font-heading font-bold text-xl">N</span>
            </div>
            <span className="font-heading font-bold text-heading-md text-gray-900 hidden sm:block">
              NCC Loan
            </span>
          </NavLink>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  className={({ isActive }) =>
                    `text-body-sm font-medium transition-colors ${
                      isActive
                        ? 'text-primary-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            {user && !isAuthPage && !isUserPage && (
              <NavLink to="/dashboard" className="btn-primary ml-4">
                Dashboard
                <ArrowRight className="w-4 h-4" />
              </NavLink>
            )}
          </div>

          {/* Auth Buttons / User Menu */}
          <div className="hidden md:flex items-center gap-3">
            {authButtons}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-slide-down">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-body font-medium text-gray-600 hover:text-gray-900 px-2 py-2"
                >
                  {link.label}
                </NavLink>
              ))}
              
              <hr className="border-gray-100" />
              
              {user ? (
                <>
                  {userNavLinks.map((link) => (
                    <NavLink
                      key={link.href}
                      to={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-2 py-2 text-body font-medium text-gray-600 hover:text-gray-900"
                    >
                      {link.icon}
                      {link.label}
                    </NavLink>
                  ))}
                  <button
                    onClick={onLogout}
                    className="flex items-center gap-3 px-2 py-2 text-body font-medium text-red-600"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3 pt-2">
                  <NavLink to="/login" onClick={() => setMobileMenuOpen(false)} className="btn-ghost w-full justify-center">
                    Sign In
                  </NavLink>
                  <NavLink to="/register" onClick={() => setMobileMenuOpen(false)} className="btn-primary w-full justify-center">
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </NavLink>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}