import { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { lessonApi } from '../services/api'
import { useToast } from '../contexts/ToastContext'

function ScoreRing({ score, size = 80, color = 'var(--accent)' }) {
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth="8" />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease', filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
      </svg>
      <div className="score-ring-value">
        <div style={{ fontSize: size > 70 ? '1.3rem' : '1rem', fontWeight: 800, color, lineHeight: 1 }}>{score}</div>
        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>/ 100</div>
      </div>
    </div>
  )
}

function ScoreCard({ icon, label, score, errors, detail }) {
  const [expanded, setExpanded] = useState(false)
  const color = score >= 80 ? 'var(--success)' : score >= 60 ? 'var(--amber)' : 'var(--danger)'

  return (
    <div style={{
      borderRadius: 'var(--r-xl)',
      background: 'var(--bg-raised)',
      border: '1px solid var(--border-subtle)',
      overflow: 'hidden',
    }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 'var(--s-4)',
          padding: 'var(--s-4)',
          cursor: (errors?.length > 0 || detail) ? 'pointer' : 'default',
        }}
        onClick={() => setExpanded(e => !e)}
      >
        <span style={{ fontSize: '1.5rem' }}>{icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{label}</div>
          <div style={{
            fontSize: '0.75rem',
            color: score >= 80 ? 'var(--success)' : score >= 60 ? 'var(--amber)' : 'var(--danger)',
            fontWeight: 600, marginTop: '2px',
          }}>
            {score >= 90 ? 'Xuất sắc 🌟' : score >= 75 ? 'Tốt 👍' : score >= 60 ? 'Khá ⚡' : 'Cần cải thiện 💪'}
          </div>
        </div>
        <ScoreRing score={score ?? 0} size={60} color={color} />
        {(errors?.length > 0 || detail) && (
          <svg
            width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="var(--text-muted)" strokeWidth="2"
            style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-base)' }}
          >
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        )}
      </div>

      {/* Expanded: error detail */}
      {expanded && errors?.length > 0 && (
        <div style={{
          padding: 'var(--s-3) var(--s-4)',
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-elevated)',
          animation: 'fade-up 0.2s ease both',
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 'var(--s-2)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Lỗi cần sửa
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {errors.map((err, i) => (
              <div key={i} style={{ fontSize: '0.82rem', color: 'var(--danger)', fontFamily: 'var(--font-mono)' }}>
                {err}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Practice detail */}
      {expanded && detail?.length > 0 && (
        <div style={{
          padding: 'var(--s-3) var(--s-4)',
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-elevated)',
          animation: 'fade-up 0.2s ease both',
        }}>
          {detail.map((item, i) => (
            <div key={i} style={{
              padding: 'var(--s-3)',
              borderRadius: 'var(--r-lg)',
              background: 'var(--bg-overlay)',
              marginBottom: 'var(--s-2)',
            }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{item.vi}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-2)', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Bạn:</span>
                <span style={{
                  fontSize: '0.85rem',
                  color: item.score >= 7 ? 'var(--success)' : 'var(--danger)',
                  fontWeight: 600,
                }}>
                  {item.user_answer || '(trống)'}
                </span>
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '0.75rem', fontWeight: 800,
                  color: item.score >= 7 ? 'var(--success)' : item.score >= 5 ? 'var(--amber)' : 'var(--danger)',
                }}>
                  {item.score}/10
                </span>
              </div>
              {item.feedback && (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  💬 {item.feedback}
                </div>
              )}
              {item.correct_answer && item.correct_answer !== item.user_answer && (
                <div style={{ fontSize: '0.78rem', color: 'var(--success)', marginTop: '4px' }}>
                  ✓ Đáp án: <em>{item.correct_answer}</em>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ResultPage() {
  const { id: lessonId } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const [completing, setCompleting] = useState(false)

  const scores = state?.scores || {}
  const lesson = state?.lesson || {}

  const overallScore = scores.overall_score ?? 0
  const overallColor = overallScore >= 80 ? 'var(--success)' : overallScore >= 60 ? 'var(--amber)' : 'var(--danger)'

  const handleComplete = async () => {
    setCompleting(true)
    try {
      await lessonApi.complete(lessonId)
      addToast('Bài học đã được hoàn thành! 🎉', 'success')
      navigate('/app', { replace: true })
    } catch (e) {
      addToast('Lỗi khi cập nhật tiến độ', 'error')
    } finally {
      setCompleting(false)
    }
  }

  return (
    <div>
      {/* Topbar */}
      <div className="topbar">
        <button className="back-btn" onClick={() => navigate('/app')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h2 className="topbar-title">Kết quả bài nộp</h2>
      </div>

      <div style={{ paddingTop: 'var(--s-5)' }}>
        {/* Overall score hero */}
        <div style={{
          textAlign: 'center',
          padding: 'var(--s-8) var(--s-4)',
          borderRadius: 'var(--r-2xl)',
          background: `radial-gradient(ellipse at top, ${overallColor}20 0%, transparent 60%), var(--bg-raised)`,
          border: `1px solid ${overallColor}40`,
          marginBottom: 'var(--s-5)',
          animation: 'scale-in 0.4s var(--t-spring) both',
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--s-4)' }}>
            <ScoreRing score={overallScore} size={120} color={overallColor} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 'var(--s-1)' }}>
            {overallScore >= 90 ? '🏆 Xuất sắc!' :
             overallScore >= 75 ? '⭐ Tốt lắm!' :
             overallScore >= 60 ? '💪 Khá tốt!' :
             '📖 Tiếp tục cố gắng!'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Điểm tổng hợp 3 phần
          </p>
        </div>

        {/* Score breakdown */}
        <div className="section-label" style={{ marginBottom: 'var(--s-3)' }}>Chi tiết từng phần</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-3)', marginBottom: 'var(--s-5)' }}>
          {scores.input_score != null && (
            <div className="fade-up">
              <ScoreCard
                icon="🎧"
                label="Nghe & Viết lại"
                score={scores.input_score}
                errors={scores.input_errors}
              />
            </div>
          )}
          {scores.practice_scores != null && (
            <div className="fade-up" style={{ animationDelay: '0.08s' }}>
              <ScoreCard
                icon="🌐"
                label="Luyện dịch"
                score={Math.round(
                  scores.practice_scores.reduce((s, p) => s + p.score, 0) /
                  (scores.practice_scores.length || 1) * 10
                )}
                detail={scores.practice_scores}
              />
            </div>
          )}
          {scores.speaking_score != null && (
            <div className="fade-up" style={{ animationDelay: '0.16s' }}>
              <ScoreCard
                icon="🎤"
                label="Phát âm & Nói"
                score={scores.speaking_score}
                errors={scores.speaking_errors}
              />
            </div>
          )}
        </div>

        {/* Speaking transcript */}
        {scores.speaking_transcript && (
          <div style={{
            padding: 'var(--s-4)',
            borderRadius: 'var(--r-xl)',
            background: 'var(--bg-raised)',
            border: '1px solid var(--border-subtle)',
            marginBottom: 'var(--s-5)',
          }}>
            <div className="section-label" style={{ marginBottom: 'var(--s-2)' }}>Transcript của bạn</div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7, fontStyle: 'italic' }}>
              "{scores.speaking_transcript}"
            </p>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-3)' }}>
          <button
            id="complete-lesson-btn"
            className="btn btn-primary btn-lg btn-full"
            onClick={handleComplete}
            disabled={completing}
          >
            {completing
              ? <div className="loader" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} />
              : '✓ Hoàn thành & Mở bài tiếp theo'
            }
          </button>
          <button
            className="btn btn-ghost btn-full"
            onClick={() => navigate(`/app/lesson/${lessonId}`)}
          >
            🔄 Làm lại bài này
          </button>
        </div>
      </div>

      <div style={{ height: 'var(--s-8)' }} />
    </div>
  )
}
