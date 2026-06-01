import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminTopicApi } from '../../services/api'

// ── Inline modal ────────────────────────────────────────────────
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

// ── Form field ──────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 6 }}>{label}</label>
      {children}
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

// ── Topic Form ──────────────────────────────────────────────────
function TopicForm({ initial = {}, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    title: initial.title || '',
    description: initial.description || '',
    image_url: initial.image_url || '',
    is_active: initial.is_active !== undefined ? initial.is_active : true,
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }}>
      <Field label="Tên topic *">
        <input style={inputStyle} value={form.title} onChange={e => set('title', e.target.value)} required placeholder="VD: Animals & Nature" />
      </Field>
      <Field label="Mô tả">
        <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: 80 }} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Mô tả ngắn về chủ đề..." />
      </Field>
      <Field label="URL ảnh bìa">
        <input style={inputStyle} value={form.image_url} onChange={e => set('image_url', e.target.value)} placeholder="https://..." />
      </Field>
      <Field label="Trạng thái">
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} />
          <span style={{ fontSize: '0.9rem' }}>Hiển thị (active)</span>
        </label>
      </Field>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
        <button type="button" onClick={onClose} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>Hủy</button>
        <button type="submit" disabled={loading} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'var(--primary)', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
          {loading ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </form>
  )
}

// ── Main Page ───────────────────────────────────────────────────
export default function AdminTopicsPage() {
  const navigate = useNavigate()
  const [topics, setTopics] = useState([])
  const [fetching, setFetching] = useState(true)
  const [modal, setModal] = useState(null) // null | 'create' | {edit: topic}
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    try {
      setFetching(true)
      const res = await adminTopicApi.getAll()
      setTopics(res.data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setFetching(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async (form) => {
    try {
      setSaving(true)
      await adminTopicApi.create(form)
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
      await adminTopicApi.update(modal.edit.id, form)
      setModal(null)
      load()
    } catch (e) {
      alert('Lỗi: ' + (e.response?.data?.detail || e.message))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (topic) => {
    if (!confirm(`Xóa topic "${topic.title}"? Tất cả lessons sẽ bị xóa theo.`)) return
    try {
      await adminTopicApi.delete(topic.id)
      load()
    } catch (e) {
      alert('Lỗi: ' + (e.response?.data?.detail || e.message))
    }
  }

  const filtered = topics.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: 0 }}>📚 Quản lý Topics</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>{topics.length} chủ đề</p>
        </div>
        <button
          id="btn-create-topic"
          onClick={() => setModal('create')}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }}
        >
          + Tạo Topic
        </button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20 }}>
        <input
          style={{ ...inputStyle, maxWidth: 320 }}
          placeholder="🔍  Tìm topic..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Stats bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: 'Tổng', value: topics.length, color: '#6366f1' },
          { label: 'Active', value: topics.filter(t => t.is_active).length, color: '#22c55e' },
          { label: 'Inactive', value: topics.filter(t => !t.is_active).length, color: '#f59e0b' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-base)', borderRadius: 10, padding: '12px 20px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 700, color: s.color }}>{s.value}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      {fetching ? (
        <div style={{ textAlign: 'center', padding: 60 }}><div className="loader loader-lg" /></div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
          {search ? 'Không tìm thấy topic nào' : 'Chưa có topic nào'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(topic => (
            <div key={topic.id} style={{
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-base)',
              borderRadius: 12,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              transition: 'border-color 0.15s',
            }}>
              {/* Image */}
              <div style={{
                width: 52, height: 52, borderRadius: 10,
                background: 'var(--bg-base)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden', flexShrink: 0,
                border: '1px solid var(--border-subtle)',
              }}>
                {topic.image_url
                  ? <img src={topic.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display='none' }} />
                  : <span style={{ fontSize: '1.4rem' }}>📚</span>
                }
              </div>

              {/* Info */}
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{topic.title}</span>
                  <span style={{
                    fontSize: '0.7rem', padding: '2px 8px', borderRadius: 20,
                    background: topic.is_active ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                    color: topic.is_active ? '#4ade80' : '#f87171',
                    fontWeight: 600,
                  }}>{topic.is_active ? 'active' : 'inactive'}</span>
                </div>
                {topic.description && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '4px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {topic.description}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button
                  onClick={() => navigate(`/admin/topics/${topic.id}/lessons`)}
                  style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.82rem' }}
                >
                  📖 Lessons
                </button>
                <button
                  onClick={() => setModal({ edit: topic })}
                  style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.82rem' }}
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(topic)}
                  style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', background: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.82rem' }}
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {modal === 'create' && (
        <Modal title="✨ Tạo Topic mới" onClose={() => setModal(null)}>
          <TopicForm onSave={handleCreate} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
      {modal?.edit && (
        <Modal title="✏️ Chỉnh sửa Topic" onClose={() => setModal(null)}>
          <TopicForm initial={modal.edit} onSave={handleUpdate} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
    </div>
  )
}
