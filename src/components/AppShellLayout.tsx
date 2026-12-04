import { useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BottomNav from './BottomNav'

type Tab = 'home' | 'search' | 'chat' | 'profile'

const scrollPositions = new Map<string, number>()

function activeTabFor(pathname: string): Tab {
  if (pathname.startsWith('/katalog')) return 'search'
  if (pathname.startsWith('/pesan')) return 'chat'
  if (pathname.startsWith('/profil')) return 'profile'
  return 'home'
}

export default function AppShellLayout() {
  const { pathname, search } = useLocation()
  const routeKey = `${pathname}${search}`
  const currentKeyRef = useRef(routeKey)

  useEffect(() => {
    currentKeyRef.current = routeKey
    const onScroll = () => {
      scrollPositions.set(currentKeyRef.current, window.scrollY)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scrollPositions.set(currentKeyRef.current, window.scrollY)
      window.removeEventListener('scroll', onScroll)
    }
  }, [routeKey])

  useLayoutEffect(() => {
    const saved = scrollPositions.get(routeKey) ?? 0
    window.scrollTo({ top: saved, behavior: 'instant' as ScrollBehavior })
  }, [routeKey])

  return (
    <div className="app-shell">
      <div key={pathname} className="tab-view">
        <Outlet />
      </div>
      <BottomNav active={activeTabFor(pathname)} />
    </div>
  )
}
