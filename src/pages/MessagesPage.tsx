import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { User } from 'react-feather'
import NotificationBell from '../components/NotificationBell'
import { listRooms, counterpartOf, type ChatRoom } from '../lib/api/chat'
import { ApiError } from '../lib/api/client'
import { authSession } from '../lib/session'
import { fmtListTime } from '../lib/format'

export default function MessagesPage() {
  const navigate = useNavigate()
  const me = authSession.user()?.user_id
  const [unreadOnly, setUnreadOnly] = useState(false)

  const q = useQuery<ChatRoom[]>({
    queryKey: ['chat', 'rooms'],
    staleTime: 15_000,
    queryFn: async () => {
      const d = await listRooms(1, 50)
      return [...(d.items ?? [])].sort(
        (a, b) => +new Date(b.last_message_at ?? b.created_at) - +new Date(a.last_message_at ?? a.created_at),
      )
    },
  })

  useEffect(() => {
    if (q.error instanceof ApiError && q.error.httpStatus === 401) {
      authSession.clear()
      navigate('/login', { replace: true })
    }
  }, [q.error, navigate])

  const rooms = q.data ?? []
  const loading = q.isPending
  const error = q.error
    ? (q.error instanceof ApiError ? q.error.message : 'Gagal memuat percakapan. Coba lagi.')
    : ''
  const shown = unreadOnly ? rooms.filter((r) => (r.unread_count ?? 0) > 0) : rooms

  return (
    <>
      <header className="page-header">
        <span />
        <h1>Pesan</h1>
        <NotificationBell />
      </header>
      <main className="msg-main">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={!unreadOnly} className={`tab${!unreadOnly ? ' on' : ''}`} onClick={() => setUnreadOnly(false)}>Semua</button>
          <button role="tab" aria-selected={unreadOnly} className={`tab${unreadOnly ? ' on' : ''}`} onClick={() => setUnreadOnly(true)}>Belum Dibaca</button>
        </div>

        {!loading && !error && <p className="conv-count">{shown.length} Percakapan</p>}
        {loading && <div style={{ padding: '16px 24px' }}><div className="skeleton" style={{ height: 80 }} /></div>}
        {!loading && error && <p className="field-error" role="alert" style={{ padding: '16px 24px' }}>{error}</p>}
        {!loading && !error && shown.length === 0 && (
          <p className="empty">{unreadOnly ? 'Tidak ada pesan yang belum dibaca.' : 'Belum ada percakapan. Mulai dari tombol Chat Penjual di halaman produk.'}</p>
        )}

        {shown.map((r) => {
          const { name, avatar } = counterpartOf(r, me)
          const unread = (r.unread_count ?? 0) > 0
          return (
            <Link key={r.room_id} to={`/chat/${r.room_id}`} state={{ room: r }} className="conv-row">
              <div className="avatar">
                {avatar ? <img src={avatar} alt="" /> : <User size={22} color="#110E0F" />}
              </div>
              <div className="conv-main">
                <p className="conv-name">{r.product?.judul_produk ?? name}</p>
                <p className="conv-last">{r.last_message?.teks_pesan ?? 'Belum ada pesan'}</p>
                <p className="conv-prod">{name}</p>
              </div>
              <div className="conv-meta">
                <span>{fmtListTime(r.last_message_at ?? r.created_at)}</span>
                {unread && <span className="unread-dot" role="img" aria-label="Belum dibaca" />}
              </div>
            </Link>
          )
        })}
      </main>
    </>
  )
}
