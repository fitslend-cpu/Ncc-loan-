import { Link } from 'react-router-dom'
import { Home, Search, ArrowLeft, RotateCcw, MessageSquare } from 'lucide-react'

export function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 pt-16 flex items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto py-16">
        <div className="mb-8">
          <span className="text-9xl font-heading font-bold text-primary-100">404</span>
        </div>
        
        <h1 className="text-display-lg font-heading font-bold text-gray-900 mb-4">
          Page Not Found
        </h1>
        
        <p className="text-body-lg text-gray-600 mb-8">
          Sorry, we couldn't find the page you're looking for. It might have been moved, 
          deleted, or never existed.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <Link to="/" className="btn-primary btn-lg">
            <Home className="w-5 h-5" />
            Go Home
          </Link>
          <Link to="/loan-products" className="btn-outline btn-lg">
            <Search className="w-5 h-5" />
            Browse Loans
          </Link>
        </div>

        <div className="flex flex-wrap gap-4 justify-center mb-12">
          <Link to="/loan-calculator" className="btn-ghost">
            <RotateCcw className="w-4 h-4" />
            Loan Calculator
          </Link>
          <Link to="/contact" className="btn-ghost">
            <MessageSquare className="w-4 h-4" />
            Contact Support
          </Link>
          <Link to="/faq" className="btn-ghost">
            Help Center
          </Link>
        </div>

        <div className="border-t border-gray-200 pt-8">
          <p className="text-body-sm text-gray-500">
            If you think this is a mistake, please{' '}
            <Link to="/contact" className="text-primary-600 hover:text-primary-700 font-medium">
              let us know
            </Link>
            {' '}and we'll investigate.
          </p>
        </div>
      </div>
    </div>
  )
}