import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Login } from './pages/auth/Login'
import { Register } from './pages/auth/Register'
import { ForgotPassword } from './pages/auth/ForgotPassword'
import { ResetPassword } from './pages/auth/ResetPassword'
import { VerifyEmail } from './pages/auth/VerifyEmail'
import { Dashboard } from './pages/user/Dashboard'
import { Profile } from './pages/user/Profile'
import { Loans } from './pages/user/Loans'
import { LoanDetail } from './pages/user/LoanDetail'
import { ApplyLoan } from './pages/user/ApplyLoan'
import { LoanCalculator } from './pages/LoanCalculator'
import { LoanProducts } from './pages/LoanProducts'
import { Contact } from './pages/Contact'
import { About } from './pages/About'
import { FAQ } from './pages/FAQ'
import { Terms } from './pages/legal/Terms'
import { Privacy } from './pages/legal/Privacy'
import { ProtectedRoute } from './components/ProtectedRoute'
import { PublicOnlyRoute } from './components/PublicOnlyRoute'
import { NotFound } from './pages/NotFound'

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="loan-calculator" element={<LoanCalculator />} />
        <Route path="loan-products" element={<LoanProducts />} />
        <Route path="contact" element={<Contact />} />
        <Route path="about" element={<About />} />
        <Route path="faq" element={<FAQ />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />
        
        {/* Auth routes - only accessible when not logged in */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="verify-email" element={<VerifyEmail />} />
        </Route>
        
        {/* Protected routes - only accessible when logged in */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="loans" element={<Loans />} />
          <Route path="loans/:id" element={<LoanDetail />} />
          <Route path="apply-loan" element={<ApplyLoan />} />
          <Route path="apply-loan/:productId" element={<ApplyLoan />} />
        </Route>
      </Route>
      
      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App