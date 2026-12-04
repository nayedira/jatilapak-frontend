import { useNavigate } from 'react-router-dom'
import { logoutSession } from '../lib/api/auth'

export function useLogoutConfirm() {
  const navigate = useNavigate()
  return () => {
    if (window.confirm('Keluar dari akun?')) {
      void logoutSession()
      navigate('/login', { replace: true })
    }
  }
}