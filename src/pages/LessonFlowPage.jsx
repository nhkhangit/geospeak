import { useEffect, useState, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { lessonApi } from '../services/api'
import { useToast } from '../contexts/ToastContext'
import { playAudioOrSpeech, stopAudioPlayback } from '../utils/audio'

const STEPS = [
  { id: 1, key: 'vocab',    label: 'Từ vựng',  icon: '📚', color: 'var(--step-vocab)' },
  { id: 2, key: 'grammar',  label: 'Ngữ pháp', icon: '📐', color: 'var(--step-grammar)' },
  { id: 3, key: 'input',    label: 'Nghe Viết', icon: '🎧', color: 'var(--step-input)' },
  { id: 4, key: 'practice', label: 'Dịch',      icon: '🌐', color: 'var(--step-practice)' },
  { id: 5, key: 'speaking', label: 'Nói',       icon: '🎤', color: 'var(--step-speaking)' },
]

const INPUT_WAVE_BARS = Array.from({ length: 20 }, (_, i) => ({
  idleHeight: Math.round(8 + Math.sin(i * 0.8) * 12 + 8),
  duration: Number((0.52 + ((i * 7) % 5) * 0.08).toFixed(2)),
}))

// ── Step 1: Vocabulary ─────────────────────────────────────────
function VocabStep({ lesson }) {
  const [flipped, setFlipped] = useState({})
  const [playingId, setPlayingId] = useState(null)
  const audioRef = useRef(null)
  const utteranceRef = useRef(null)

  const vocabs = lesson.vocabularies || []

  useEffect(() => {
    return () => {
      stopAudioPlayback(audioRef, utteranceRef)
    }
  }, [])

  const handlePlayVocab = (e, vocab) => {
    e.stopPropagation()
    if (playingId === vocab.id) {
      stopAudioPlayback(audioRef, utteranceRef)
      setPlayingId(null)
      return
    }
    playAudioOrSpeech({
      url: vocab.audio_url,
      fallbackText: vocab.word,
      rate: 1,
      audioRef,
      utteranceRef,
      onStart: () => setPlayingId(vocab.id),
      onEnd: () => setPlayingId(curr => (curr === vocab.id ? null : curr)),
    })
  }

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 'var(--s-4)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Từ vựng hôm nay</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '4px' }}>
          Nhấn vào thẻ để xem nghĩa
        </p>
      </div>

      {vocabs.length === 0 && (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--s-8)' }}>
          Không có từ vựng nào
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-3)' }}>
        {vocabs.map((v, i) => {
          const isPlaying = playingId === v.id
          return (
            <div
              key={v.id}
              id={`vocab-card-${v.id}`}
              className="vocab-card"
              onClick={() => setFlipped(f => ({ ...f, [v.id]: !f[v.id] }))}
              style={{ animation: `fade-up ${0.15 + i * 0.07}s ease both` }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--s-3)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-2)', flexWrap: 'wrap' }}>
                    <span lang="en" style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.01em' }}>
                      {v.word}
                    </span>
                    {v.word_type && <span className="word-type-pill">{v.word_type}</span>}
                  </div>
                  {v.ipa && (
                    <div className="t-ipa" style={{ marginTop: '3px' }}>{v.ipa}</div>
                  )}
                </div>
                <button
                  type="button"
                  id={`play-vocab-${v.id}`}
                  aria-label={`Nghe phát âm từ ${v.word}`}
                  aria-pressed={isPlaying}
                  onClick={e => handlePlayVocab(e, v)}
                  style={{
                    minWidth: '34px', minHeight: '34px',
                    width: '34px', height: '34px',
                    borderRadius: '50%',
                    background: isPlaying ? 'var(--accent)' : 'var(--accent-dim)',
                    border: '1px solid var(--accent-border)',
                    color: isPlaying ? '#fff' : 'var(--accent)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                    cursor: 'pointer',
                    transition: 'all var(--t-fast)',
                  }}
                >
                  {isPlaying ? (
                    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16"/>
                      <rect x="14" y="4" width="4" height="16"/>
                    </svg>
                  ) : (
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3"/>
                    </svg>
                  )}
                </button>
              </div>

              {/* Flip reveal */}
              {flipped[v.id] && (
                <div style={{
                  marginTop: 'var(--s-3)',
                  paddingTop: 'var(--s-3)',
                  borderTop: '1px solid var(--border-subtle)',
                  animation: 'fade-up 0.2s ease both',
                }}>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                    {v.meaning_vi}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Step 2: Grammar ────────────────────────────────────────────
function GrammarStep({ lesson }) {
  const grammars = lesson.grammars || []

  const TENSE_COLOR = {
    Past: 'var(--tense-past)',
    Present: 'var(--tense-present)',
    Future: 'var(--tense-future)',
  }
  const color = TENSE_COLOR[lesson.tense] || 'var(--accent)'

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 'var(--s-4)' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 'var(--s-2)',
          padding: '4px 12px', borderRadius: 'var(--r-full)',
          background: `rgba(${lesson.tense === 'Present' ? '52,211,153' : lesson.tense === 'Past' ? '244,114,182' : '96,165,250'}, 0.12)`,
          border: `1px solid rgba(${lesson.tense === 'Present' ? '52,211,153' : lesson.tense === 'Past' ? '244,114,182' : '96,165,250'}, 0.3)`,
          marginBottom: 'var(--s-3)',
        }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color }}>
            Thì {lesson.tense === 'Present' ? 'Hiện Tại' : lesson.tense === 'Past' ? 'Quá Khứ' : 'Tương Lai'} · Ngày {lesson.day_number}
          </span>
        </div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Cấu trúc ngữ pháp</h3>
      </div>

      {grammars.length === 0 && (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--s-8)' }}>
          Không có ngữ pháp nào
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-4)' }}>
        {grammars.map((g, i) => (
          <div
            key={g.id}
            style={{
              borderRadius: 'var(--r-xl)',
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-subtle)',
              overflow: 'hidden',
              animation: `fade-up ${0.15 + i * 0.1}s ease both`,
            }}
          >
            {/* Formula */}
            <div style={{
              padding: 'var(--s-4) var(--s-5)',
              background: `rgba(${lesson.tense === 'Present' ? '52,211,153' : lesson.tense === 'Past' ? '244,114,182' : '96,165,250'}, 0.06)`,
              borderBottom: '1px solid var(--border-subtle)',
            }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>
                Công thức
              </div>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1rem',
                fontWeight: 700,
                color,
                letterSpacing: '0.02em',
              }}>
                {g.structure_formula}
              </div>
            </div>

            <div style={{ padding: 'var(--s-4) var(--s-5)' }}>
              {g.explanation && (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: g.example_en ? 'var(--s-3)' : 0 }}>
                  {g.explanation}
                </p>
              )}
              {g.example_en && (
                <div style={{
                  padding: 'var(--s-3)',
                  borderRadius: 'var(--r-md)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '4px' }}>
                    Ví dụ
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
                    {g.example_en}
                  </p>
                  {g.example_vi && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      → {g.example_vi}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Step 3: Input (Nghe & Viết lại) ───────────────────────────
function InputStep({ exercise, value, onChange }) {
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const audioRef = useRef(null)
  const utteranceRef = useRef(null)
  const SPEEDS = [0.75, 1, 1.25]
  const hasAudio = Boolean(exercise?.audio_file_url || exercise?.audio_script_en)

  useEffect(() => {
    return () => {
      stopAudioPlayback(audioRef, utteranceRef)
      setPlaying(false)
    }
  }, [exercise?.audio_file_url, exercise?.audio_script_en])

  const playAudio = (nextSpeed = speed) => {
    if (!hasAudio) return
    playAudioOrSpeech({
      url: exercise?.audio_file_url,
      fallbackText: exercise?.audio_script_en,
      rate: nextSpeed,
      audioRef,
      utteranceRef,
      onStart: () => setPlaying(true),
      onEnd: () => setPlaying(false),
    })
  }

  const handleTogglePlay = () => {
    if (playing) {
      stopAudioPlayback(audioRef, utteranceRef)
      setPlaying(false)
      return
    }
    playAudio(speed)
  }

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 'var(--s-4)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>Nghe & Viết lại</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          Nghe đoạn âm thanh và gõ lại chính xác nội dung bằng tiếng Anh
        </p>
      </div>

      {/* Audio Player */}
      <div className="audio-player" style={{ marginBottom: 'var(--s-4)' }}>
        {hasAudio ? (
          <>
            {/* Waveform */}
            <div className="audio-waveform" style={{ marginBottom: 'var(--s-4)' }} aria-hidden="true">
              {INPUT_WAVE_BARS.map((bar, i) => (
                <div
                  key={i}
                  className={`wave-bar${playing ? ' playing' : ''}`}
                  style={{
                    height: playing ? undefined : `${bar.idleHeight}px`,
                    animationDelay: playing ? `${i * 0.04}s` : undefined,
                    animationDuration: playing ? `${bar.duration}s` : undefined,
                  }}
                />
              ))}
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-3)', flexWrap: 'wrap' }}>
              <button
                type="button"
                id="play-audio-btn"
                onClick={handleTogglePlay}
                aria-pressed={playing}
                className="btn btn-primary"
                style={{ borderRadius: 'var(--r-full)', padding: '10px 20px', gap: 'var(--s-2)' }}
              >
                {playing ? (
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                ) : (
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                )}
                {playing ? 'Đang phát...' : 'Phát âm thanh'}
              </button>

              {/* Speed selector */}
              <div style={{ display: 'flex', gap: '4px' }} role="group" aria-label="Tốc độ phát">
                {SPEEDS.map(s => (
                  <button
                    type="button"
                    key={s}
                    aria-pressed={speed === s}
                    onClick={() => {
                      setSpeed(s)
                      if (playing) playAudio(s)
                    }}
                    style={{
                      minWidth: '40px', minHeight: '28px',
                      padding: '4px 8px', borderRadius: 'var(--r-sm)',
                      fontSize: '0.73rem', fontWeight: 700,
                      background: speed === s ? 'var(--accent-dim)' : 'transparent',
                      border: `1px solid ${speed === s ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                      color: speed === s ? 'var(--accent)' : 'var(--text-muted)',
                      cursor: 'pointer',
                    }}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 'var(--s-6)', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2rem', marginBottom: 'var(--s-2)' }}>🎧</div>
            <p style={{ fontSize: '0.85rem' }}>Chưa có file âm thanh cho bài học này</p>
          </div>
        )}
      </div>

      {/* Text input */}
      <div className="form-group">
        <label htmlFor="typed-script-input" className="form-label">Viết lại đoạn văn bạn vừa nghe</label>
        <textarea
          id="typed-script-input"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="Gõ nội dung tiếng Anh bạn vừa nghe..."
          className="text-area-big"
          style={{ minHeight: '140px' }}
        />
        <span className="form-hint">Gõ chính xác từng từ, bao gồm dấu chấm câu</span>
      </div>
    </div>
  )
}

// ── Step 4: Practice (Translate) ──────────────────────────────
function PracticeStep({ exercise, answers, onChange }) {
  const pairs = exercise?.translation_pairs || []

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 'var(--s-4)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>Luyện dịch</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          Dịch các câu tiếng Việt sang tiếng Anh dựa trên ngữ pháp đã học
        </p>
      </div>

      {pairs.length === 0 && (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--s-8)' }}>
          Không có câu dịch nào
        </p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-4)' }}>
        {pairs.map((pair, i) => (
          <div key={i} style={{ animation: `fade-up ${0.1 + i * 0.07}s ease both` }}>
            {/* Vietnamese sentence */}
            <div style={{
              padding: 'var(--s-3) var(--s-4)',
              borderRadius: 'var(--r-lg) var(--r-lg) 0 0',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              borderBottom: 'none',
            }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                Tiếng Việt
              </div>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                {pair.vi}
              </p>
            </div>

            {/* English input */}
            <input
              id={`translate-input-${i}`}
              type="text"
              value={answers[i] || ''}
              onChange={e => {
                const newAnswers = [...answers]
                newAnswers[i] = e.target.value
                onChange(newAnswers)
              }}
              placeholder="Nhập câu tiếng Anh..."
              style={{
                borderRadius: '0 0 var(--r-lg) var(--r-lg)',
                borderTop: 'none',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Step 5: Speaking ───────────────────────────────────────────
function SpeakingStep({ exercise, transcript, onTranscript }) {
  const [recording, setRecording] = useState(false)
  const [supported, setSupported] = useState(true)
  const recognitionRef = useRef(null)

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) { setSupported(false); return }
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop() } catch {}
        recognitionRef.current = null
      }
    }
  }, [])

  const startRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true
    recognitionRef.current = recognition

    recognition.onresult = (e) => {
      let finalTranscript = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          finalTranscript += e.results[i][0].transcript + ' '
        }
      }
      if (finalTranscript) {
        onTranscript(prev => (prev + ' ' + finalTranscript).trim())
      }
    }

    recognition.onerror = (e) => {
      console.error('STT error:', e.error)
      setRecording(false)
    }

    recognition.onend = () => setRecording(false)

    recognition.start()
    setRecording(true)
  }

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setRecording(false)
  }

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 'var(--s-4)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>Luyện nói</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          Đọc lại đoạn văn bên dưới. Nhấn giữ nút thu âm và đọc to, rõ ràng.
        </p>
      </div>

      {/* Script to read */}
      {exercise?.audio_script_en && (
        <div style={{
          padding: 'var(--s-4)',
          borderRadius: 'var(--r-xl)',
          background: 'var(--bg-raised)',
          border: '1px solid var(--border-base)',
          marginBottom: 'var(--s-5)',
          fontSize: '0.95rem',
          lineHeight: 1.8,
          color: 'var(--text-primary)',
          fontStyle: 'italic',
        }}>
          {exercise.audio_script_en}
        </div>
      )}

      {/* Recorder */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--s-4)', padding: 'var(--s-5)' }}>
        {!supported ? (
          <div style={{
            padding: 'var(--s-4)',
            borderRadius: 'var(--r-lg)',
            background: 'var(--danger-dim)',
            border: '1px solid var(--danger-border)',
            color: 'var(--danger)',
            fontSize: '0.85rem',
            textAlign: 'center',
          }}>
            Trình duyệt không hỗ trợ Speech-to-Text.<br />
            Bạn có thể nhập tay phần transcript bên dưới.
          </div>
        ) : (
          <>
            {/* Waveform animation */}
            {recording && (
              <div className="sound-wave">
                {[18, 30, 38, 26, 38, 22, 34].map((h, i) => (
                  <div key={i} className="sound-bar" style={{ height: `${h}px` }} />
                ))}
              </div>
            )}

            <button
              id="record-btn"
              className={`record-btn${recording ? ' recording' : ''}`}
              onClick={recording ? stopRecording : startRecording}
            >
              {recording ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                  <rect x="6" y="6" width="12" height="12" rx="2"/>
                </svg>
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                  <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                  <line x1="12" y1="19" x2="12" y2="23"/>
                  <line x1="8" y1="23" x2="16" y2="23"/>
                </svg>
              )}
            </button>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              {recording ? (
                <span style={{ color: 'var(--danger)', fontWeight: 600 }}>● Đang ghi âm... Nhấn để dừng</span>
              ) : (
                'Nhấn để bắt đầu thu âm'
              )}
            </p>
          </>
        )}

        {/* Transcript display / manual input */}
        <div className="form-group" style={{ width: '100%' }}>
          <label className="form-label">
            Transcript nhận được {!supported ? '(nhập tay)' : '(tự động)'}
          </label>
          <textarea
            id="speaking-transcript-input"
            value={transcript}
            onChange={e => onTranscript(e.target.value)}
            placeholder="Transcript giọng nói sẽ xuất hiện ở đây..."
            style={{ minHeight: '100px' }}
          />
          {transcript && (
            <span className="form-hint">
              {transcript.split(' ').filter(Boolean).length} từ đã nhận
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main LessonFlowPage ────────────────────────────────────────
export default function LessonFlowPage() {
  const { id: lessonId } = useParams()
  const navigate = useNavigate()
  const { addToast } = useToast()

  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(0) // 0-indexed

  // Form state
  const [typedScript, setTypedScript] = useState('')
  const [translateAnswers, setTranslateAnswers] = useState([])
  const [speakingTranscript, setSpeakingTranscript] = useState('')

  useEffect(() => {
    lessonApi.getDetail(lessonId)
      .then(r => {
        setLesson(r.data)
        const pairs = r.data?.exercise?.translation_pairs || []
        setTranslateAnswers(new Array(pairs.length).fill(''))
      })
      .catch(e => {
        console.error(e)
        addToast('Không thể tải bài học', 'error')
        navigate(-1)
      })
      .finally(() => setLoading(false))
  }, [lessonId])

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(s => s + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(s => s - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const pairs = lesson?.exercise?.translation_pairs || []
      const payload = {
        typed_script: typedScript || null,
        translated_answers: pairs.length > 0
          ? pairs.map((pair, i) => ({ vi: pair.vi, user_answer: translateAnswers[i] || '' }))
          : null,
        speaking_transcript: speakingTranscript || null,
      }

      const res = await lessonApi.submit(lessonId, payload)
      navigate(`/app/result/${lessonId}`, { state: { scores: res.data, lesson } })
    } catch (e) {
      console.error(e)
      addToast('Nộp bài thất bại, thử lại', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const isLastStep = currentStep === STEPS.length - 1
  const step = STEPS[currentStep]

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="loader loader-lg" />
      </div>
    )
  }

  return (
    <div>
      {/* Topbar */}
      <div className="topbar">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <div style={{ flex: 1 }}>
          <div className="topbar-title">
            {lesson?.topic_title || 'Bài học'}
          </div>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center',
          padding: '4px 10px',
          borderRadius: 'var(--r-full)',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-subtle)',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          fontWeight: 600,
        }}>
          {currentStep + 1}/{STEPS.length}
        </div>
      </div>

      <div style={{ paddingTop: 'var(--s-4)' }}>
        {/* Step indicators */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-2)', marginBottom: 'var(--s-5)', overflow: 'hidden' }}>
          {STEPS.map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                position: 'relative',
              }}>
                <div style={{
                  width: '32px', height: '32px',
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.9rem',
                  background: i < currentStep
                    ? 'var(--success-dim)'
                    : i === currentStep
                    ? s.color.replace('var(', '').replace(')', '')
                    : 'var(--bg-elevated)',
                  border: `2px solid ${i < currentStep ? 'var(--success-border)' : i === currentStep ? s.color : 'var(--border-subtle)'}`,
                  transition: 'all var(--t-base)',
                  boxShadow: i === currentStep ? `0 0 12px ${s.color}40` : 'none',
                }}>
                  {i < currentStep ? '✓' : s.icon}
                </div>
                <span style={{
                  fontSize: '0.6rem', fontWeight: 700,
                  color: i === currentStep ? 'var(--text-primary)' : 'var(--text-muted)',
                  textAlign: 'center', lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                }}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{
                  flex: 1, height: '2px', margin: '0 var(--s-1)', marginBottom: '16px',
                  background: i < currentStep ? 'var(--success)' : 'var(--border-subtle)',
                  transition: 'background var(--t-slow)',
                }} />
              )}
            </div>
          ))}
        </div>

        {/* Step header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 'var(--s-3)',
          padding: 'var(--s-3) var(--s-4)',
          borderRadius: 'var(--r-lg)',
          background: `${step.color.replace('var(--step-', '').replace(')', '')}1A`,
          border: `1px solid ${step.color}40`,
          marginBottom: 'var(--s-5)',
        }}>
          <span style={{ fontSize: '1.5rem' }}>{step.icon}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
              Bước {step.id}: {step.label}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {step.id === 1 && 'Học từ vựng theo chủ đề'}
              {step.id === 2 && 'Nắm vững cấu trúc ngữ pháp'}
              {step.id === 3 && 'Nghe và ghi lại nội dung'}
              {step.id === 4 && 'Luyện dịch Việt → Anh'}
              {step.id === 5 && 'Đọc to và luyện phát âm'}
            </div>
          </div>
        </div>

        {/* Step content */}
        <div key={currentStep}>
          {currentStep === 0 && <VocabStep lesson={lesson} />}
          {currentStep === 1 && <GrammarStep lesson={lesson} />}
          {currentStep === 2 && <InputStep exercise={lesson?.exercise} value={typedScript} onChange={setTypedScript} />}
          {currentStep === 3 && <PracticeStep exercise={lesson?.exercise} answers={translateAnswers} onChange={setTranslateAnswers} />}
          {currentStep === 4 && <SpeakingStep exercise={lesson?.exercise} transcript={speakingTranscript} onTranscript={setSpeakingTranscript} />}
        </div>

        {/* Navigation */}
        <div style={{
          display: 'flex', gap: 'var(--s-3)',
          marginTop: 'var(--s-6)',
          paddingTop: 'var(--s-4)',
          borderTop: '1px solid var(--border-subtle)',
        }}>
          {currentStep > 0 && (
            <button
              className="btn btn-ghost"
              onClick={handlePrev}
              style={{ flex: 1 }}
            >
              ← Trước
            </button>
          )}

          {isLastStep ? (
            <button
              id="submit-lesson-btn"
              className="btn btn-primary btn-lg"
              onClick={handleSubmit}
              disabled={submitting}
              style={{ flex: 2 }}
            >
              {submitting ? <div className="loader" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> : null}
              {submitting ? 'Đang chấm...' : '🚀 Nộp bài & Xem kết quả'}
            </button>
          ) : (
            <button
              id="next-step-btn"
              className="btn btn-primary"
              onClick={handleNext}
              style={{ flex: currentStep > 0 ? 2 : 1 }}
            >
              Tiếp theo →
            </button>
          )}
        </div>
      </div>

      <div style={{ height: 'var(--s-8)' }} />
    </div>
  )
}
