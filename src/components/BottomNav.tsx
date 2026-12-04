import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Home, Search, MessageCircle, User } from 'react-feather'
import { listRooms, type ChatRoom } from '../lib/api/chat'
import { authSession } from '../lib/session'

type Tab = 'home' | 'search' | 'chat' | 'profile'
interface Props { active: Tab; onProfile?: () => void }

export default function BottomNav({ active }: Props) {
  const navigate = useNavigate()
  const loggedIn = Boolean(authSession.token())
  const { data: rooms = [] } = useQuery<ChatRoom[]>({
    queryKey: ['chat', 'rooms'],
    enabled: loggedIn,
    staleTime: 15_000,
    refetchInterval: 15_000,
    queryFn: async () => {
      const d = await listRooms(1, 50)
      return [...(d.items ?? [])].sort(
        (a, b) => +new Date(b.last_message_at ?? b.created_at) - +new Date(a.last_message_at ?? a.created_at),
      )
    },
  })

  const hasUnreadChat = rooms.some((r) => (r.unread_count ?? 0) > 0)
  const tone = (k: Tab) => (active === k ? '#000' : '#969696')
  const weight = (k: Tab) => (active === k ? 3 : 2)
  const cur = (k: Tab) => (active === k ? 'page' : undefined)

  return (
    <nav className="bottom-nav" aria-label="Navigasi utama">
      <button className="nav-btn" aria-label="Beranda" aria-current={cur('home')} onClick={() => navigate('/home')}>
        <Home size={24} color={tone('home')} strokeWidth={weight('home')} />
      </button>
      <button className="nav-btn" aria-label="Cari" aria-current={cur('search')} onClick={() => navigate('/katalog')}>
        <Search size={24} color={tone('search')} strokeWidth={weight('search')} />
      </button>
      <button
        className="nav-btn"
        aria-label={hasUnreadChat ? 'Pesan (ada pesan belum dibaca)' : 'Pesan'}
        aria-current={cur('chat')}
        onClick={() => navigate('/pesan')}
      >
        <MessageCircle size={24} color={tone('chat')} strokeWidth={weight('chat')} />
        {hasUnreadChat && <span className="nav-dot" aria-hidden="true" />}
      </button>
      <button className="nav-btn" aria-label="Profil" aria-current={cur('profile')} onClick={() => navigate('/profil')}>
        <User size={24} color={tone('profile')} strokeWidth={weight('profile')} />
      </button>
    </nav>
  )
}