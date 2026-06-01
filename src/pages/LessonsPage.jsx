import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { topicApi } from '../services/api'

const TENSES = [
  { key: 'Present', label: 'Hiện tại', color: 'var(--tense-present)', icon: '⚡' },
  { key: 'Past',    label: 'Quá khứ',  color: 'var(--tense-past)',    icon: '⏳' },
  { key: 'Future',  label: 'Tương lai', color: 'var(--tense-future)',  icon: '🚀' },
]

function DayCard({ lesson, tense }) {
  const navigate = useNavigate()
  const isLocked = lesson.is_locked
  const isDone   = lesson.is_completed

  const tenseConfig = TENSES.find(t => t.key === tense) || TENSES[0]

  return (
    <button
      id={`lesson-card-${lesson.id}`}
      disabled={isLocked}
      onClick={() => !isLocked && navigate(`/app/lesson/${lesson.id}`)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--s-3)',
        padding: 'var(--s-4)',
        borderRadius: 'var(--r-xl)',
        background: isDone
          ? 'linear-gradient(135deg, rgba(52,211,153,0.08), rgba(52,211,153,0.03))'
          : isLocked
          ? 'var(--bg-raised)'
          : 'var(--bg-raised)',
        border: isDone
          ? '1px solid var(--success-border)'
          : isLocked
          ? '1px solid var(--border-subtle)'
          : '1px solid var(--border-base)',
        cursor: isLocked ? 'default' : 'pointer',
        width: '100%',
        transition: 'all var(--t-base)',
        opacity: isLocked ? 0.5 : 1,
        textAlign: 'left',
      }}
      onMouseEnter={e => {
        if (!isLocked) e.currentTarget.style.borderColor = tenseConfig.color.replace('var(--', 'var(--')
      }}
      onMouseLeave={e => {
        if (!isLocked && !isDone) e.currentTarget.style.borderColor = 'var(--border-base)'
      }}
    >
      {/* Day number */}
      <div style={{
        width: '44px', height: '44px',
        borderRadius: 'var(--r-lg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        background: isDone
          ? 'var(--success-dim)'
          : isLocked
          ? 'var(--bg-elevated)'
          : `rgba(${tenseConfig.color === 'var(--tense-present)' ? '52,211,153' : tenseConfig.color === 'var(--tense-past)' ? '244,114,182' : '96,165,250'}, 0.12)`,
        border: `1px solid ${isDone ? 'var(--success-border)' : isLocked ? 'var(--border-subtle)' : 'var(--border-base)'}`,
        fontSize: isDone ? '1.2rem' : '0.9rem',
        fontWeight: 800,
        color: isDone ? 'var(--success)' : isLocked ? 'var(--text-muted)' : 'var(--text-primary)',
      }}>
        {isDone ? '✓' : isLocked ? '🔒' : `D${lesson.day_number}`}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: isDone ? 'var(--success)' : 'var(--text-primary)' }}>
          Ngày {lesson.day_number}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
          {['📖','🎧','✏️','🎤'].map((icon, i) => (
            <span key={i} style={{
              fontSize: '0.72rem',
              opacity: isDone ? 0.8 : isLocked ? 0.3 : 0.6,
            }}>{icon}</span>
          ))}
          {!isLocked && !isDone && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: '2px' }}>
              5 bước thực chiến
            </span>
          )}
          {isDone && (
            <span style={{ fontSize: '0.72rem', color: 'var(--success)' }}>Hoàn thành</span>
          )}
          {isLocked && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Chưa mở khóa</span>
          )}
        </div>
      </div>

      {!isLocked && !isDone && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      )}
    </button>
  )
}

export default function LessonsPage() {
  const { id: topicId } = useParams()
  const navigate = useNavigate()
  const [topic, setTopic] = useState(null)
  const [lessonsByTense, setLessonsByTense] = useState({ Present: [], Past: [], Future: [] })
  const [activeTense, setActiveTense] = useState('Present')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        // Fetch lessons for all tenses
        const results = await Promise.all(
          TENSES.map(t => topicApi.getLessons(topicId, t.key))
        )
        const byTense = {}
        TENSES.forEach((t, i) => { byTense[t.key] = results[i].data || [] })
        setLessonsByTense(byTense)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [topicId])

  const currentLessons = lessonsByTense[activeTense] || []
  const tenseConfig = TENSES.find(t => t.key === activeTense)

  return (
    <div>
      {/* Topbar */}
      <div className="topbar" style={{ position: 'sticky', top: 0 }}>
        <button className="back-btn" onClick={() => navigate('/app')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h2 className="topbar-title">Chọn bài học</h2>
      </div>

      <div style={{ paddingTop: 'var(--s-4)' }}>
        {/* Tense Tabs */}
        <div style={{
          display: 'flex',
          gap: 'var(--s-2)',
          marginBottom: 'var(--s-5)',
          padding: '4px',
          background: 'var(--bg-raised)',
          borderRadius: 'var(--r-xl)',
          border: '1px solid var(--border-subtle)',
        }}>
          {TENSES.map(t => (
            <button
              key={t.key}
              id={`tense-tab-${t.key.toLowerCase()}`}
              onClick={() => setActiveTense(t.key)}
              style={{
                flex: 1,
                padding: 'var(--s-2) var(--s-3)',
                borderRadius: 'var(--r-lg)',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 600,
                transition: 'all var(--t-base)',
                background: activeTense === t.key ? t.color : 'transparent',
                color: activeTense === t.key ? '#fff' : 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tense description */}
        <div style={{
          padding: 'var(--s-3) var(--s-4)',
          borderRadius: 'var(--r-lg)',
          background: `rgba(${activeTense === 'Present' ? '52,211,153' : activeTense === 'Past' ? '244,114,182' : '96,165,250'}, 0.08)`,
          border: `1px solid rgba(${activeTense === 'Present' ? '52,211,153' : activeTense === 'Past' ? '244,114,182' : '96,165,250'}, 0.2)`,
          marginBottom: 'var(--s-5)',
          fontSize: '0.82rem',
          color: 'var(--text-secondary)',
        }}>
          {tenseConfig.icon} {
            activeTense === 'Present' ? 'Thì hiện tại — mô tả sự việc đang xảy ra hoặc thói quen' :
            activeTense === 'Past'    ? 'Thì quá khứ — kể về sự việc đã xảy ra trong quá khứ' :
                                       'Thì tương lai — diễn đạt kế hoạch hoặc dự định'
          }
        </div>

        {/* Lesson list */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-3)' }}>
            {[1,2,3].map(i => (
              <div key={i} className="skeleton" style={{ height: '76px', borderRadius: 'var(--r-xl)' }} />
            ))}
          </div>
        ) : currentLessons.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--s-12) var(--s-4)', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 'var(--s-3)' }}>📝</div>
            <p>Chưa có bài học cho thì này</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-3)' }}>
            {currentLessons.map((lesson, i) => (
              <div key={lesson.id} style={{ animation: `fade-up ${0.2 + i * 0.06}s ease both` }}>
                <DayCard lesson={lesson} tense={activeTense} />
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ height: 'var(--s-6)' }} />
    </div>
  )
}
