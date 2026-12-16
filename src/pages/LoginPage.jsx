import { useEffect, useRef, useState } from 'react'
import { authApi, sampleApi } from '../services/api'
import { playAudioOrSpeech, stopAudioPlayback } from '../utils/audio'

const FALLBACK_PREVIEW = {
  topic: {
    id: 0,
    title: 'Daily Routines & Work',
    description: 'Luyện phản xạ giao tiếp tiếng Anh qua các tình huống công việc hằng ngày',
  },
  lesson: {
    id: 0,
    tense: 'Present',
    day_number: 1,
    vocabularies: [
      {
        id: 'demo-v1',
        word: 'accomplish',
        ipa: '/əˈkɑːm.plɪʃ/',
        word_type: 'verb',
        meaning_vi: 'hoàn thành, đạt được mục tiêu đã đề ra',
        audio_url: null,
      },
      {
        id: 'demo-v2',
        word: 'prioritize',
        ipa: '/praɪˈɔːr.ə.taɪz/',
        word_type: 'verb',
        meaning_vi: 'ưu tiên giải quyết việc quan trọng trước',
        audio_url: null,
      },
      {
        id: 'demo-v3',
        word: 'consistent',
        ipa: '/kənˈsɪs.tənt/',
        word_type: 'adj',
        meaning_vi: 'kiên trì, đều đặn, nhất quán',
        audio_url: null,
      },
    ],
    grammars: [
      {
        id: 'demo-g1',
        structure_formula: 'S + V(s/es) + O',
        explanation: 'Dùng để diễn tả thói quen hằng ngày, lịch trình làm việc hoặc sự thật hiển nhiên.',
        example_en: 'I prioritize my top three tasks every morning.',
        example_vi: 'Tôi ưu tiên ba việc quan trọng nhất vào mỗi buổi sáng.',
      },
    ],
    exercise: {
      audio_script_en: 'Every morning, I review my schedule and accomplish my top priorities before noon.',
      audio_file_url: null,
      translation_pairs: [
        {
          vi: 'Tôi ưu tiên ba việc quan trọng nhất vào mỗi buổi sáng.',
          en: 'I prioritize my top three tasks every morning.',
        },
      ],
    },
  },
}

const PREVIEW_TABS = [
  { key: 'vocab', label: '📚 Từ vựng' },
  { key: 'listening', label: '🎧 Nghe mẫu' },
  { key: 'grammar', label: '📐 Ngữ pháp' },
]

export default function LoginPage() {
  const [preview, setPreview] = useState(FALLBACK_PREVIEW)
  const [previewLoading, setPreviewLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('vocab')
  const [flippedVocab, setFlippedVocab] = useState({})
  const [playingKey, setPlayingKey] = useState(null)
  const [sampleSpeed, setSampleSpeed] = useState(1)
  const [showScript, setShowScript] = useState(true)
  const [loginError, setLoginError] = useState('')

  const audioRef = useRef(null)
  const utteranceRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    sampleApi.getPreview()
      .then(res => {
        if (cancelled) return
        const data = res?.data
        if (data?.topic && data?.lesson) {
          setPreview(data)
        }
      })
      .catch(() => {
        // Fallback silently to inline static sample preview during local dev or offline
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false)
      })

    return () => {
      cancelled = true
      stopAudioPlayback(audioRef, utteranceRef)
    }
  }, [])

  const handlePlay = (key, { url, text, rate = 1 }) => {
    if (playingKey === key) {
      stopAudioPlayback(audioRef, utteranceRef)
      setPlayingKey(null)
      return
    }
    playAudioOrSpeech({
      url,
      fallbackText: text,
      rate,
      audioRef,
      utteranceRef,
      onStart: () => setPlayingKey(key),
      onEnd: () => setPlayingKey(curr => (curr === key ? null : curr)),
    })
  }

  const handleGoogle = async () => {
    setLoginError('')
    try {
      const res = await authApi.initGoogle()
      const url = res.data?.data?.auth_url || res.data?.auth_url
      if (url) {
        window.location.href = url
      } else {
        setLoginError('Không nhận được đường dẫn đăng nhập. Vui lòng thử lại.')
      }
    } catch (e) {
      console.error('Google login failed:', e)
      setLoginError('Kết nối đăng nhập Google tạm thời gián đoạn. Vui lòng thử lại.')
    }
  }

  const topic = preview?.topic || FALLBACK_PREVIEW.topic
  const lesson = preview?.lesson || FALLBACK_PREVIEW.lesson
  const vocabs = (lesson.vocabularies || []).slice(0, 3)
  const grammars = lesson.grammars || []
  const exercise = lesson.exercise || FALLBACK_PREVIEW.lesson.exercise

  return (
    <main style={{
      minHeight: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--s-6) var(--s-4)',
      gap: 'var(--s-6)',
      background: 'var(--bg-base)',
      backgroundImage: `
        radial-gradient(ellipse 100% 60% at 50% -10%, rgba(99,102,241,0.2) 0%, transparent 60%),
        radial-gradient(circle at 85% 15%, rgba(167,139,250,0.1) 0%, transparent 40%)
      `,
    }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', animation: 'fade-up 0.5s ease both' }}>
        <div style={{
          fontSize: '4rem',
          marginBottom: 'var(--s-4)',
          filter: 'drop-shadow(0 0 30px rgba(99,102,241,0.4))',
          animation: 'float 3s ease-in-out infinite',
        }} aria-hidden="true">🌍</div>
        <h1 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--s-2)' }}>
          GeoSpeak
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: '300px', lineHeight: 1.7, margin: '0 auto' }}>
          Học tiếng Anh thực chiến theo lộ trình hằng ngày
        </p>
      </div>

      {/* Feature pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s-2)', justifyContent: 'center', animation: 'fade-up 0.5s 0.1s ease both' }}>
        {[
          { icon: '📚', text: 'Từ vựng & Ngữ pháp' },
          { icon: '🎧', text: 'Nghe & Viết' },
          { icon: '🌐', text: 'Dịch thuật' },
          { icon: '🎤', text: 'Luyện Speaking' },
        ].map(f => (
          <div key={f.text} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '6px 14px',
            borderRadius: 'var(--r-full)',
            background: 'var(--bg-raised)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.8rem', color: 'var(--text-secondary)',
          }}>
            <span aria-hidden="true">{f.icon}</span>
            {f.text}
          </div>
        ))}
      </div>

      {/* Login card */}
      <section aria-label="Đăng nhập GeoSpeak" style={{
        width: '100%', maxWidth: '440px',
        background: 'var(--bg-raised)',
        border: '1px solid var(--border-base)',
        borderRadius: 'var(--r-2xl)',
        padding: 'var(--s-6)',
        animation: 'fade-up 0.5s 0.15s ease both',
      }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 'var(--s-2)', textAlign: 'center' }}>
          Bắt đầu hành trình
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center', marginBottom: 'var(--s-5)' }}>
          Đăng nhập để lưu tiến độ, chấm điểm AI và mở khóa lộ trình mỗi ngày
        </p>

        <button
          type="button"
          id="google-login-btn"
          onClick={handleGoogle}
          className="btn btn-primary btn-full btn-lg"
          style={{ borderRadius: 'var(--r-lg)', gap: 'var(--s-3)' }}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
            <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="rgba(255,255,255,0.85)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="rgba(255,255,255,0.7)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="rgba(255,255,255,0.6)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Đăng nhập với Google
        </button>

        {loginError && (
          <p role="alert" style={{
            marginTop: 'var(--s-3)',
            color: 'var(--danger)',
            fontSize: '0.8rem',
            textAlign: 'center',
          }}>
            {loginError}
          </p>
        )}

        <p style={{
          textAlign: 'center',
          marginTop: 'var(--s-4)',
          color: 'var(--text-muted)',
          fontSize: '0.73rem',
        }}>
          Bằng cách đăng nhập, bạn đồng ý với Điều khoản sử dụng
        </p>
      </section>

      {/* Interactive Pre-login Sample Preview */}
      <section
        id="sample-preview-card"
        aria-label="Học thử bài mẫu"
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'var(--bg-raised)',
          border: '1px solid var(--accent-border)',
          borderRadius: 'var(--r-2xl)',
          padding: 'var(--s-5)',
          boxShadow: 'var(--shadow-accent)',
          animation: 'fade-up 0.5s 0.25s ease both',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--s-2)', marginBottom: 'var(--s-3)', flexWrap: 'wrap' }}>
          <span className="badge badge-present">✨ Học thử không cần đăng nhập</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {lesson.tense || 'Present'} · Ngày {lesson.day_number || 1}
          </span>
        </div>

        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '4px' }}>
          {topic.title}
        </h2>
        {topic.description && (
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 'var(--s-4)', lineHeight: 1.5 }}>
            {topic.description}
          </p>
        )}

        {/* Preview tabs */}
        <div
          role="tablist"
          aria-label="Nội dung học thử"
          style={{
            display: 'flex',
            gap: '4px',
            padding: '4px',
            background: 'var(--bg-base)',
            borderRadius: 'var(--r-lg)',
            border: '1px solid var(--border-subtle)',
            marginBottom: 'var(--s-4)',
          }}
        >
          {PREVIEW_TABS.map(tab => {
            const active = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  flex: 1,
                  padding: '8px 6px',
                  borderRadius: 'var(--r-md)',
                  background: active ? 'var(--accent-dim)' : 'transparent',
                  border: active ? '1px solid var(--accent-border)' : '1px solid transparent',
                  color: active ? 'var(--accent)' : 'var(--text-muted)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all var(--t-fast)',
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {previewLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-2)' }}>
            <div className="skeleton" style={{ height: '64px', borderRadius: 'var(--r-lg)' }} />
            <div className="skeleton" style={{ height: '64px', borderRadius: 'var(--r-lg)' }} />
          </div>
        ) : activeTab === 'vocab' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-2)' }}>
            {vocabs.map(v => {
              const vocabKey = `vocab-${v.id}`
              const isPlaying = playingKey === vocabKey
              const isFlipped = Boolean(flippedVocab[v.id])
              return (
                <div
                  key={v.id}
                  onClick={() => setFlippedVocab(prev => ({ ...prev, [v.id]: !prev[v.id] }))}
                  style={{
                    padding: 'var(--s-3) var(--s-4)',
                    borderRadius: 'var(--r-lg)',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--s-3)' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-2)', flexWrap: 'wrap' }}>
                        <span lang="en" style={{ fontSize: '1rem', fontWeight: 700 }}>{v.word}</span>
                        {v.word_type && <span className="word-type-pill">{v.word_type}</span>}
                      </div>
                      {v.ipa && <div className="t-ipa" style={{ fontSize: '0.78rem', marginTop: '2px' }}>{v.ipa}</div>}
                    </div>
                    <button
                      type="button"
                      aria-label={`Nghe phát âm từ ${v.word}`}
                      aria-pressed={isPlaying}
                      onClick={e => {
                        e.stopPropagation()
                        handlePlay(vocabKey, { url: v.audio_url, text: v.word, rate: 1 })
                      }}
                      style={{
                        minWidth: '34px',
                        minHeight: '34px',
                        width: '34px',
                        height: '34px',
                        borderRadius: '50%',
                        background: isPlaying ? 'var(--accent)' : 'var(--accent-dim)',
                        border: '1px solid var(--accent-border)',
                        color: isPlaying ? '#fff' : 'var(--accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isPlaying ? (
                        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                          <rect x="6" y="4" width="4" height="16" />
                          <rect x="14" y="4" width="4" height="16" />
                        </svg>
                      ) : (
                        <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      )}
                    </button>
                  </div>
                  <div style={{
                    marginTop: '6px',
                    fontSize: '0.8rem',
                    color: isFlipped ? 'var(--text-secondary)' : 'var(--text-muted)',
                  }}>
                    {isFlipped ? v.meaning_vi : 'Nhấn thẻ để xem nghĩa tiếng Việt'}
                  </div>
                </div>
              )
            })}
          </div>
        ) : activeTab === 'listening' ? (
          <div style={{
            padding: 'var(--s-4)',
            borderRadius: 'var(--r-lg)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--s-2)', flexWrap: 'wrap', marginBottom: 'var(--s-3)' }}>
              <button
                type="button"
                id="sample-play-btn"
                aria-pressed={playingKey === 'sample-exercise'}
                onClick={() => handlePlay('sample-exercise', {
                  url: exercise?.audio_file_url,
                  text: exercise?.audio_script_en,
                  rate: sampleSpeed,
                })}
                className="btn btn-primary btn-sm"
                style={{ borderRadius: 'var(--r-full)', padding: '8px 16px' }}
              >
                {playingKey === 'sample-exercise' ? '⏸ Dừng phát' : '▶ Nghe câu mẫu'}
              </button>

              <div style={{ display: 'flex', gap: '4px' }} role="group" aria-label="Tốc độ nghe mẫu">
                {[0.75, 1].map(s => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={sampleSpeed === s}
                    onClick={() => {
                      setSampleSpeed(s)
                      if (playingKey === 'sample-exercise') {
                        playAudioOrSpeech({
                          url: exercise?.audio_file_url,
                          fallbackText: exercise?.audio_script_en,
                          rate: s,
                          audioRef,
                          utteranceRef,
                          onStart: () => setPlayingKey('sample-exercise'),
                          onEnd: () => setPlayingKey(curr => (curr === 'sample-exercise' ? null : curr)),
                        })
                      }
                    }}
                    style={{
                      minWidth: '38px',
                      minHeight: '28px',
                      padding: '4px 8px',
                      borderRadius: 'var(--r-sm)',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      background: sampleSpeed === s ? 'var(--accent-dim)' : 'transparent',
                      border: `1px solid ${sampleSpeed === s ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                      color: sampleSpeed === s ? 'var(--accent)' : 'var(--text-muted)',
                    }}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            {showScript && exercise?.audio_script_en && (
              <p lang="en" style={{
                fontSize: '0.88rem',
                color: 'var(--text-primary)',
                fontStyle: 'italic',
                lineHeight: 1.6,
                padding: 'var(--s-3)',
                borderRadius: 'var(--r-md)',
                background: 'var(--bg-base)',
                border: '1px solid var(--border-subtle)',
                marginBottom: 'var(--s-2)',
              }}>
                "{exercise.audio_script_en}"
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowScript(v => !v)}
              style={{
                background: 'transparent',
                color: 'var(--accent)',
                fontSize: '0.76rem',
                fontWeight: 600,
                padding: '4px 0',
              }}
            >
              {showScript ? 'Ẩn transcript để tự nghe' : 'Hiện transcript tiếng Anh'}
            </button>
          </div>
        ) : (
          <div style={{
            padding: 'var(--s-4)',
            borderRadius: 'var(--r-lg)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
          }}>
            {grammars.length > 0 ? (
              <>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                  Công thức trọng tâm
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--tense-present)', marginBottom: 'var(--s-2)' }}>
                  {grammars[0].structure_formula}
                </div>
                {grammars[0].explanation && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: 'var(--s-3)' }}>
                    {grammars[0].explanation}
                  </p>
                )}
                {grammars[0].example_en && (
                  <div style={{
                    padding: 'var(--s-3)',
                    borderRadius: 'var(--r-md)',
                    background: 'var(--bg-base)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--s-2)',
                  }}>
                    <div>
                      <p lang="en" style={{ fontSize: '0.84rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
                        {grammars[0].example_en}
                      </p>
                      {grammars[0].example_vi && (
                        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          → {grammars[0].example_vi}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Nghe câu ví dụ ngữ pháp"
                      aria-pressed={playingKey === 'sample-grammar'}
                      onClick={() => handlePlay('sample-grammar', { text: grammars[0].example_en, rate: 1 })}
                      style={{
                        minWidth: '32px',
                        minHeight: '32px',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: playingKey === 'sample-grammar' ? 'var(--accent)' : 'var(--accent-dim)',
                        border: '1px solid var(--accent-border)',
                        color: playingKey === 'sample-grammar' ? '#fff' : 'var(--accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Đăng nhập để khám phá đầy đủ cấu trúc ngữ pháp của chủ đề này.
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
