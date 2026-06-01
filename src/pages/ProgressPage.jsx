import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { progressApi } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const TENSE_CONFIG = {
  Past:    { label: 'Quá khứ',  color: 'var(--tense-past)',    icon: '⏳' },
  Present: { label: 'Hiện tại', color: 'var(--tense-present)', icon: '⚡' },
  Future:  { label: 'Tương lai', color: 'var(--tense-future)', icon: '🚀' },
}

export default function ProgressPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [progress, setProgress] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    progressApi.getMyProgress()
      .then(r => setProgress(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Group by topic
  const byTopic = progress.reduce((acc, item) => {
    const key = item.topic_id
    if (!acc[key]) acc[key] = { topic_title: item.topic_title, items: [] }
    acc[key].items.push(item)
    return acc
  }, {})

  const totalDone = progress.filter(p => p.is_completed).length
  const totalLessons = progress.length
  const overallPct = totalLessons > 0 ? Math.round((totalDone / totalLessons) * 100) : 0

  const streakDays = (() => {
    const completedDates = progress
      .filter(p => p.is_completed && p.completed_at)
      .map(p => new Date(p.completed_at).toDateString())
    return new Set(completedDates).size
  })()

  return (
    <div>
      {/* Topbar */}
      <div className="topbar">
        <h2 className="topbar-title" style={{ marginLeft: '4px' }}>Tiến độ học tập</h2>
      </div>

      <div style={{ paddingTop: 'var(--s-5)' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--s-3)', marginBottom: 'var(--s-5)' }}>
          {[
            { icon: '📚', value: totalDone, label: 'Hoàn thành', color: 'var(--success)' },
            { icon: '🔥', value: streakDays, label: 'Ngày học', color: 'var(--amber)' },
            { icon: '📊', value: `${overallPct}%`, label: 'Tiến độ', color: 'var(--accent)' },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                padding: 'var(--s-3) var(--s-3)',
                borderRadius: 'var(--r-xl)',
                background: 'var(--bg-raised)',
                border: '1px solid var(--border-subtle)',
                textAlign: 'center',
                animation: `fade-up ${0.1 + i * 0.08}s ease both`,
              }}
            >
              <div style={{ fontSize: '1.4rem', marginBottom: '4px' }}>{stat.icon}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: stat.color, lineHeight: 1 }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '3px', fontWeight: 600 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Overall progress bar */}
        <div style={{
          padding: 'var(--s-4)',
          borderRadius: 'var(--r-xl)',
          background: 'var(--bg-raised)',
          border: '1px solid var(--border-subtle)',
          marginBottom: 'var(--s-5)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--s-2)' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Tổng tiến độ</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)' }}>
              {totalDone}/{totalLessons} bài
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${overallPct}%` }} />
          </div>
        </div>

        {/* By topic */}
        <div className="section-label" style={{ marginBottom: 'var(--s-3)' }}>
          Chi tiết theo chủ đề
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-3)' }}>
            {[1,2].map(i => (
              <div key={i} className="skeleton" style={{ height: '120px', borderRadius: 'var(--r-xl)' }} />
            ))}
          </div>
        ) : Object.keys(byTopic).length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--s-12) var(--s-4)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--s-3)' }}>🌱</div>
            <h3 style={{ color: 'var(--text-secondary)', marginBottom: 'var(--s-2)' }}>Hành trình bắt đầu</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 'var(--s-4)' }}>
              Hoàn thành bài học đầu tiên để xem tiến độ của bạn
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/app')}
            >
              Bắt đầu học ngay
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-4)' }}>
            {Object.values(byTopic).map((group, gi) => {
              const done = group.items.filter(i => i.is_completed).length
              const pct = Math.round((done / group.items.length) * 100)

              return (
                <div
                  key={gi}
                  style={{
                    borderRadius: 'var(--r-xl)',
                    background: 'var(--bg-raised)',
                    border: '1px solid var(--border-subtle)',
                    overflow: 'hidden',
                    animation: `fade-up ${0.15 + gi * 0.08}s ease both`,
                  }}
                >
                  {/* Topic header */}
                  <div style={{
                    padding: 'var(--s-4)',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  }}>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{group.topic_title}</h3>
                    <span style={{
                      fontSize: '0.8rem', fontWeight: 700,
                      color: pct === 100 ? 'var(--success)' : 'var(--accent)',
                    }}>
                      {done}/{group.items.length}
                    </span>
                  </div>

                  <div style={{ padding: 'var(--s-3) var(--s-4)' }}>
                    {/* Progress bar */}
                    <div className="progress-bar" style={{ marginBottom: 'var(--s-3)' }}>
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>

                    {/* Tense breakdown */}
                    {['Present', 'Past', 'Future'].map(tense => {
                      const tc = TENSE_CONFIG[tense]
                      const tenseItems = group.items.filter(i => i.tense === tense)
                      if (tenseItems.length === 0) return null
                      const tenseDone = tenseItems.filter(i => i.is_completed).length

                      return (
                        <div key={tense} style={{
                          display: 'flex', alignItems: 'center', gap: 'var(--s-3)',
                          padding: 'var(--s-2) 0',
                          borderTop: '1px solid var(--border-subtle)',
                        }}>
                          <span style={{ fontSize: '0.85rem' }}>{tc.icon}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{
                              display: 'flex', justifyContent: 'space-between',
                              marginBottom: '4px',
                            }}>
                              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                                {tc.label}
                              </span>
                              <span style={{ fontSize: '0.75rem', color: tc.color, fontWeight: 700 }}>
                                {tenseDone}/{tenseItems.length}
                              </span>
                            </div>
                            <div style={{ height: '4px', background: 'var(--bg-elevated)', borderRadius: 'var(--r-full)', overflow: 'hidden' }}>
                              <div style={{
                                height: '100%',
                                width: `${Math.round((tenseDone / tenseItems.length) * 100)}%`,
                                background: tc.color,
                                borderRadius: 'var(--r-full)',
                                transition: 'width 0.8s ease',
                              }} />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div style={{ height: 'var(--s-6)' }} />
    </div>
  )
}
