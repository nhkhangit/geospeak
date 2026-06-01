import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { topicApi } from '../services/api'

export default function TopicsPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    topicApi.getAll()
      .then(r => setTopics(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Topic background gradients
  const TOPIC_GRADIENTS = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  ]

  const TOPIC_ICONS = ['🌱', '✈️', '💼', '🏠', '🍽️', '🎭', '🌿', '📱']

  return (
    <div>
      {/* Header */}
      <div style={{ paddingTop: 'var(--s-6)', paddingBottom: 'var(--s-4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--s-1)' }}>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '2px' }}>
              Xin chào,
            </p>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              {user?.name?.split(' ').pop() || 'Bạn'} 👋
            </h1>
          </div>
          <button
            onClick={logout}
            className="btn btn-ghost btn-sm"
            style={{ borderRadius: 'var(--r-full)' }}
          >
            Đăng xuất
          </button>
        </div>

        {/* Streak banner */}
        <div style={{
          marginTop: 'var(--s-4)',
          padding: 'var(--s-3) var(--s-4)',
          borderRadius: 'var(--r-lg)',
          background: 'linear-gradient(135deg, rgba(251,191,36,0.15), rgba(251,191,36,0.05))',
          border: '1px solid var(--amber-border)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--s-3)',
        }}>
          <span style={{ fontSize: '1.5rem' }}>🔥</span>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--amber)' }}>
              Hãy học bài hôm nay!
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Duy trì chuỗi ngày học liên tiếp
            </div>
          </div>
        </div>
      </div>

      {/* Section label */}
      <div className="section-hdr" style={{ marginTop: 'var(--s-2)' }}>
        <span className="section-label">Chủ đề học</span>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {topics.length} chủ đề
        </span>
      </div>

      {/* Topics grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--s-3)' }}>
          {[1,2,3,4].map(i => (
            <div key={i} className="skeleton" style={{ height: '140px', borderRadius: 'var(--r-xl)' }} />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '3rem' }}>📚</div>
          <h3 style={{ color: 'var(--text-secondary)' }}>Chưa có chủ đề nào</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Admin đang chuẩn bị nội dung học
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--s-3)' }}>
          {topics.map((topic, i) => (
            <button
              key={topic.id}
              id={`topic-card-${topic.id}`}
              onClick={() => navigate(`/app/topics/${topic.id}`)}
              style={{
                background: TOPIC_GRADIENTS[i % TOPIC_GRADIENTS.length],
                border: 'none',
                borderRadius: 'var(--r-xl)',
                padding: 'var(--s-4)',
                cursor: 'pointer',
                textAlign: 'left',
                minHeight: '140px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden',
                transition: 'transform var(--t-base), box-shadow var(--t-base)',
                animation: `fade-up ${0.3 + i * 0.08}s ease both`,
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
            >
              {/* Decorative circle */}
              <div style={{
                position: 'absolute', top: '-20px', right: '-20px',
                width: '80px', height: '80px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
              }} />

              <span style={{ fontSize: '1.8rem', filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))' }}>
                {TOPIC_ICONS[i % TOPIC_ICONS.length]}
              </span>

              <div>
                <div style={{
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: '#fff',
                  lineHeight: 1.3,
                  textShadow: '0 1px 4px rgba(0,0,0,0.3)',
                }}>
                  {topic.title}
                </div>
                {topic.description && (
                  <div style={{
                    fontSize: '0.72rem',
                    color: 'rgba(255,255,255,0.75)',
                    marginTop: '4px',
                    lineHeight: 1.4,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {topic.description}
                  </div>
                )}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '4px',
                  marginTop: '8px',
                  fontSize: '0.7rem',
                  color: 'rgba(255,255,255,0.6)',
                }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                  3 thì · Mỗi ngày 1 bài
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <div style={{ height: 'var(--s-6)' }} />
    </div>
  )
}
