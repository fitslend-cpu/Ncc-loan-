import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { useAuth } from '../contexts/AuthContext'

export function Layout() {
  const location = useLocation()
  const { user, logout } = useAuth()
  
  const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'].some(
    path => location.pathname.startsWith(path)
  )
  
  const isUserPage = ['/dashboard', '/profile', '/loans', '/apply-loan'].some(
    path => location.pathname.startsWith(path)
  )

  return (
    <div className="min-h-screen flex flex-col">
      <Header 
        user={user} 
        onLogout={logout}
        isAuthPage={isAuthPage}
        isUserPage={isUserPage}
      />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}