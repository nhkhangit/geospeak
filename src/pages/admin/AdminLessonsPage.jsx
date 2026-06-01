import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { adminTopicApi, adminLessonApi } from '../../services/api'

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16,
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-raised)',
        border: '1px solid var(--border-base)',
        borderRadius: 16,
        padding: 28,
        width: '100%', maxWidth: 480,
        animation: 'fade-up 0.2s ease both',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: '1.1rem', margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1.2rem' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%', boxSizing: 'border-box',
  background: 'var(--bg-base)',
  border: '1px solid var(--border-base)',
  borderRadius: 8,
  padding: '10px 12px',
  color: 'var(--text-primary)',
  fontSize: '0.9rem',
  outline: 'none',
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  )
}

const TENSES = ['Past', 'Present', 'Future']
const TENSE_COLOR = { Past: '#f59e0b', Present: '#6366f1', Future: '#22c55e' }
const TENSE_ICON = { Past: '⏳', Present: '⚡', Future: '🚀' }

function LessonForm({ initial = {}, topicId, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    topic_id: topicId,
    tense: initial.tense || 'Present',
    day_number: initial.day_number || 1,
    is_published: initial.is_published !== undefined ? initial.is_published : false,
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }}>
      <Field label="Tense *">
        <div style={{ display: 'flex', gap: 8 }}>
          {TENSES.map(t => (
            <button key={t} type="button"
              onClick={() => set('tense', t)}
              style={{
                flex: 1, padding: '9px 0', borderRadius: 8, border: '1px solid',
                borderColor: form.tense === t ? TENSE_COLOR[t] : 'var(--border-base)',
                background: form.tense === t ? `${TENSE_COLOR[t]}18` : 'none',
                color: form.tense === t ? TENSE_COLOR[t] : 'var(--text-muted)',
                cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
              }}>{TENSE_ICON[t]} {t}</button>
          ))}
        </div>
      </Field>
      <Field label="Day number *">
        <input type="number" style={inputStyle} value={form.day_number} min={1}
          onChange={e => set('day_number', parseInt(e.target.value) || 1)} required />
      </Field>
      <Field label="Trạng thái">
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={form.is_published} onChange={e => set('is_published', e.target.checked)} />
          <span style={{ fontSize: '0.9rem' }}>Publish (hiển thị cho học viên)</span>
        </label>
      </Field>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
        <button type="button" onClick={onClose} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>Hủy</button>
        <button type="submit" disabled={loading} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
          {loading ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </form>
  )
}

export default function AdminLessonsPage() {
  const { topicId } = useParams()
  const navigate = useNavigate()
  const [topic, setTopic] = useState(null)
  const [lessons, setLessons] = useState([])
  const [fetching, setFetching] = useState(true)
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)
  const [filterTense, setFilterTense] = useState('all')

  const load = useCallback(async () => {
    try {
      setFetching(true)
      const [topicsRes, lessonsRes] = await Promise.all([
        adminTopicApi.getAll(),
        adminTopicApi.getLessons(topicId),
      ])
      const t = (topicsRes.data || []).find(t => t.id === parseInt(topicId))
      setTopic(t)
      setLessons(lessonsRes.data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setFetching(false)
    }
  }, [topicId])

  useEffect(() => { load() }, [load])

  const handleCreate = async (form) => {
    try {
      setSaving(true)
      await adminLessonApi.create(form)
      setModal(null)
      load()
    } catch (e) {
      alert('Lỗi: ' + (e.response?.data?.detail || e.message))
    } finally {
      setSaving(false)
    }
  }

  const handleUpdate = async (form) => {
    try {
      setSaving(true)
      await adminLessonApi.update(modal.edit.id, form)
      setModal(null)
      load()
    } catch (e) {
      alert('Lỗi: ' + (e.response?.data?.detail || e.message))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (lesson) => {
    if (!confirm(`Xóa lesson Day ${lesson.day_number} (${lesson.tense})? Vocab, Grammar, Exercise sẽ bị xóa theo.`)) return
    try {
      await adminLessonApi.delete(lesson.id)
      load()
    } catch (e) {
      alert('Lỗi: ' + (e.response?.data?.detail || e.message))
    }
  }

  const handleTogglePublish = async (lesson) => {
    try {
      await adminLessonApi.update(lesson.id, { is_published: !lesson.is_published })
      load()
    } catch (e) {
      alert('Lỗi: ' + (e.response?.data?.detail || e.message))
    }
  }

  const filtered = filterTense === 'all' ? lessons : lessons.filter(l => l.tense === filterTense)

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <button onClick={() => navigate('/admin/topics')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          📚 Topics
        </button>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)' }}>{topic?.title || `Topic #${topicId}`}</span>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>📖 Lessons</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>{lessons.length} bài học</p>
        </div>
        <button
          id="btn-create-lesson"
          onClick={() => setModal('create')}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }}
        >
          + Tạo Lesson
        </button>
      </div>

      {/* Tense filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', ...TENSES].map(t => (
          <button key={t} onClick={() => setFilterTense(t)}
            style={{
              padding: '7px 16px', borderRadius: 20, border: '1px solid',
              borderColor: filterTense === t ? (TENSE_COLOR[t] || '#6366f1') : 'var(--border-base)',
              background: filterTense === t ? `${TENSE_COLOR[t] || '#6366f1'}18` : 'none',
              color: filterTense === t ? (TENSE_COLOR[t] || '#a5b4fc') : 'var(--text-muted)',
              cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
            }}
          >{t === 'all' ? 'Tất cả' : `${TENSE_ICON[t]} ${t}`}</button>
        ))}
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {TENSES.map(t => (
          <div key={t} style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-base)', borderRadius: 10, padding: '10px 18px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 700, color: TENSE_COLOR[t] }}>{lessons.filter(l => l.tense === t).length}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{TENSE_ICON[t]} {t}</span>
          </div>
        ))}
        <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-base)', borderRadius: 10, padding: '10px 18px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#22c55e' }}>{lessons.filter(l => l.is_published).length}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>✅ Published</span>
        </div>
      </div>

      {/* Lessons list */}
      {fetching ? (
        <div style={{ textAlign: 'center', padding: 60 }}><div className="loader loader-lg" /></div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Chưa có lesson nào</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.sort((a, b) => a.day_number - b.day_number).map(lesson => (
            <div key={lesson.id} style={{
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-base)',
              borderRadius: 12,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              borderLeft: `3px solid ${TENSE_COLOR[lesson.tense] || '#6366f1'}`,
            }}>
              {/* Day badge */}
              <div style={{
                width: 44, height: 44, borderRadius: 10, flexShrink: 0,
                background: `${TENSE_COLOR[lesson.tense]}18`,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontSize: '0.6rem', color: TENSE_COLOR[lesson.tense], fontWeight: 700 }}>DAY</span>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: TENSE_COLOR[lesson.tense], lineHeight: 1 }}>{lesson.day_number}</span>
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600 }}>{TENSE_ICON[lesson.tense]} {lesson.tense}</span>
                  <span style={{
                    fontSize: '0.7rem', padding: '2px 8px', borderRadius: 20, fontWeight: 600,
                    background: lesson.is_published ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                    color: lesson.is_published ? '#4ade80' : '#f87171',
                  }}>{lesson.is_published ? '✅ Published' : '🔒 Draft'}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  ID: {lesson.id}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 7, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <button onClick={() => navigate(`/admin/lessons/${lesson.id}`)}
                  style={{ padding: '7px 13px', borderRadius: 8, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                  ✏️ Nội dung
                </button>
                <button onClick={() => handleTogglePublish(lesson)}
                  style={{ padding: '7px 13px', borderRadius: 8, border: '1px solid', borderColor: lesson.is_published ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)', background: 'none', color: lesson.is_published ? '#f87171' : '#4ade80', cursor: 'pointer', fontSize: '0.8rem' }}>
                  {lesson.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button onClick={() => setModal({ edit: lesson })}
                  style={{ padding: '7px 11px', borderRadius: 8, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                  🔧
                </button>
                <button onClick={() => handleDelete(lesson)}
                  style={{ padding: '7px 11px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', background: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.8rem' }}>
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {modal === 'create' && (
        <Modal title="✨ Tạo Lesson mới" onClose={() => setModal(null)}>
          <LessonForm topicId={parseInt(topicId)} onSave={handleCreate} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
      {modal?.edit && (
        <Modal title="🔧 Chỉnh sửa Lesson" onClose={() => setModal(null)}>
          <LessonForm initial={modal.edit} topicId={parseInt(topicId)} onSave={handleUpdate} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
    </div>
  )
}
