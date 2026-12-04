import type { ReactNode } from 'react'
import { ArrowLeft } from 'react-feather'

interface Props {
  children: ReactNode
  logo?: 'lg' | 'md' | 'none'
  width?: 'card' | 'wide'
  onClose?: () => void
  onBack?: () => void
}

export default function AuthLayout({ children, logo = 'md', width = 'card', onClose, onBack }: Props) {
  const handleBack = onBack ?? onClose
  return (
    <main className="auth-page">
      <div className="auth-frame">
        {handleBack && (
          <header className="auth-header">
            <button type="button" className="icon-plain" aria-label="Kembali" onClick={handleBack}>
              <ArrowLeft size={24} color="#110E0F" />
            </button>
          </header>
        )}
        <div className={`auth-container ${width}`}>
          {logo !== 'none' && <img className={`logo ${logo}`} src="/logo.png" alt="JatiLapak" />}
          {children}
        </div>
      </div>
    </main>
  )
}