import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { adminLessonApi, adminVocabApi, adminGrammarApi } from '../../services/api'

// ─── helpers ──────────────────────────────────────────────────────────────────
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
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 5 }}>{label}</label>
      {children}
    </div>
  )
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.65)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, overflowY: 'auto',
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-raised)',
        border: '1px solid var(--border-base)',
        borderRadius: 16,
        padding: 28,
        width: '100%', maxWidth: wide ? 720 : 500,
        margin: 'auto',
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

function SaveCancel({ onClose, loading, label = 'Lưu' }) {
  return (
    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
      <button type="button" onClick={onClose} style={{ padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>Hủy</button>
      <button type="submit" disabled={loading} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', cursor: 'pointer', fontWeight: 600 }}>
        {loading ? 'Đang lưu...' : label}
      </button>
    </div>
  )
}

// ─── Section wrapper ───────────────────────────────────────────────────────────
function Section({ title, icon, count, onAdd, children }) {
  return (
    <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-base)', borderRadius: 14, padding: 22, marginBottom: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '1.2rem' }}>{icon}</span>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>{title}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--bg-base)', borderRadius: 20, padding: '2px 10px' }}>{count}</span>
        </div>
        <button onClick={onAdd} style={{ padding: '7px 14px', borderRadius: 8, border: '1px solid rgba(99,102,241,0.4)', background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>
          + Thêm
        </button>
      </div>
      {children}
    </div>
  )
}

// ─── Vocab Forms ───────────────────────────────────────────────────────────────
function VocabForm({ initial = {}, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    word: initial.word || '',
    ipa: initial.ipa || '',
    word_type: initial.word_type || '',
    meaning_vi: initial.meaning_vi || '',
    image_url: initial.image_url || '',
    audio_url: initial.audio_url || '',
    display_order: initial.display_order ?? 0,
  })
  const s = (k, v) => setForm(f => ({ ...f, [k]: v }))
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
        <Field label="Từ vựng *"><input style={inputStyle} value={form.word} onChange={e => s('word', e.target.value)} required placeholder="example" /></Field>
        <Field label="Phiên âm IPA"><input style={inputStyle} value={form.ipa} onChange={e => s('ipa', e.target.value)} placeholder="/ɪɡˈzæmpl/" /></Field>
        <Field label="Loại từ"><input style={inputStyle} value={form.word_type} onChange={e => s('word_type', e.target.value)} placeholder="noun / verb / adj..." /></Field>
        <Field label="Nghĩa tiếng Việt"><input style={inputStyle} value={form.meaning_vi} onChange={e => s('meaning_vi', e.target.value)} placeholder="ví dụ" /></Field>
      </div>
      <Field label="URL ảnh"><input style={inputStyle} value={form.image_url} onChange={e => s('image_url', e.target.value)} placeholder="https://..." /></Field>
      <Field label="URL audio"><input style={inputStyle} value={form.audio_url} onChange={e => s('audio_url', e.target.value)} placeholder="https://..." /></Field>
      <Field label="Thứ tự hiển thị"><input type="number" style={inputStyle} value={form.display_order} onChange={e => s('display_order', parseInt(e.target.value) || 0)} /></Field>
      <SaveCancel onClose={onClose} loading={loading} />
    </form>
  )
}

// ─── Grammar Forms ─────────────────────────────────────────────────────────────
function GrammarForm({ initial = {}, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    structure_formula: initial.structure_formula || '',
    explanation: initial.explanation || '',
    example_en: initial.example_en || '',
    example_vi: initial.example_vi || '',
    display_order: initial.display_order ?? 0,
  })
  const s = (k, v) => setForm(f => ({ ...f, [k]: v }))
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }}>
      <Field label="Công thức cấu trúc *">
        <input style={inputStyle} value={form.structure_formula} onChange={e => s('structure_formula', e.target.value)} required placeholder="S + V(ed) + O" />
      </Field>
      <Field label="Giải thích">
        <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: 70 }} value={form.explanation} onChange={e => s('explanation', e.target.value)} placeholder="Cấu trúc câu quá khứ đơn dùng để..." />
      </Field>
      <Field label="Ví dụ tiếng Anh">
        <input style={inputStyle} value={form.example_en} onChange={e => s('example_en', e.target.value)} placeholder="She walked to school." />
      </Field>
      <Field label="Ví dụ tiếng Việt">
        <input style={inputStyle} value={form.example_vi} onChange={e => s('example_vi', e.target.value)} placeholder="Cô ấy đã đi bộ đến trường." />
      </Field>
      <Field label="Thứ tự hiển thị"><input type="number" style={inputStyle} value={form.display_order} onChange={e => s('display_order', parseInt(e.target.value) || 0)} /></Field>
      <SaveCancel onClose={onClose} loading={loading} />
    </form>
  )
}

// ─── Exercise Form ─────────────────────────────────────────────────────────────
function ExerciseForm({ initial = {}, onSave, onClose, loading }) {
  const [audioScript, setAudioScript] = useState(initial.audio_script_en || '')
  const [audioUrl, setAudioUrl] = useState(initial.audio_file_url || '')
  const [pairs, setPairs] = useState(
    initial.translation_pairs?.length ? initial.translation_pairs : [{ vi: '', en: '' }]
  )

  const addPair = () => setPairs(p => [...p, { vi: '', en: '' }])
  const removePair = (i) => setPairs(p => p.filter((_, idx) => idx !== i))
  const setPair = (i, k, v) => setPairs(p => p.map((pair, idx) => idx === i ? { ...pair, [k]: v } : pair))

  return (
    <form onSubmit={e => {
      e.preventDefault()
      onSave({
        audio_script_en: audioScript,
        audio_file_url: audioUrl || null,
        translation_pairs: pairs.filter(p => p.vi || p.en),
      })
    }}>
      <Field label="Audio script (tiếng Anh) *">
        <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: 90 }} value={audioScript} onChange={e => setAudioScript(e.target.value)} required placeholder="The quick brown fox jumps over the lazy dog..." />
      </Field>
      <Field label="URL file audio">
        <input style={inputStyle} value={audioUrl} onChange={e => setAudioUrl(e.target.value)} placeholder="https://..." />
      </Field>

      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Cặp câu dịch (VI → EN)</label>
          <button type="button" onClick={addPair} style={{ padding: '4px 12px', borderRadius: 6, border: '1px solid rgba(99,102,241,0.4)', background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', cursor: 'pointer', fontSize: '0.78rem' }}>+ Thêm cặp</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {pairs.map((pair, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'center' }}>
              <input style={inputStyle} value={pair.vi} onChange={e => setPair(i, 'vi', e.target.value)} placeholder={`Câu tiếng Việt ${i+1}`} />
              <input style={inputStyle} value={pair.en} onChange={e => setPair(i, 'en', e.target.value)} placeholder={`English sentence ${i+1}`} />
              <button type="button" onClick={() => removePair(i)} style={{ padding: '9px 10px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', background: 'none', color: '#f87171', cursor: 'pointer' }}>✕</button>
            </div>
          ))}
        </div>
      </div>
      <SaveCancel onClose={onClose} loading={loading} label={initial.id ? 'Cập nhật' : 'Lưu Exercise'} />
    </form>
  )
}

// ─── Vocab Card ────────────────────────────────────────────────────────────────
function VocabCard({ vocab, onEdit, onDelete }) {
  return (
    <div style={{ background: 'var(--bg-base)', border: '1px solid var(--border-subtle)', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: '1rem' }}>{vocab.word}</span>
          {vocab.ipa && <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{vocab.ipa}</span>}
          {vocab.word_type && <span style={{ fontSize: '0.7rem', background: 'rgba(99,102,241,0.12)', color: '#a5b4fc', borderRadius: 4, padding: '1px 6px' }}>{vocab.word_type}</span>}
        </div>
        {vocab.meaning_vi && <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 2 }}>{vocab.meaning_vi}</div>}
      </div>
      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        <button onClick={onEdit} style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}>✏️</button>
        <button onClick={onDelete} style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid rgba(239,68,68,0.3)', background: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.8rem' }}>🗑</button>
      </div>
    </div>
  )
}

// ─── Grammar Card ──────────────────────────────────────────────────────────────
function GrammarCard({ grammar, onEdit, onDelete }) {
  return (
    <div style={{ background: 'var(--bg-base)', border: '1px solid var(--border-subtle)', borderRadius: 10, padding: '12px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#a5b4fc', fontFamily: 'monospace', marginBottom: 4 }}>{grammar.structure_formula}</div>
          {grammar.explanation && <div style={{ color: 'var(--text-secondary)', fontSize: '0.83rem', marginBottom: 6 }}>{grammar.explanation}</div>}
          {grammar.example_en && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span style={{ color: '#4ade80' }}>EN:</span> {grammar.example_en}
              {grammar.example_vi && <span> — <span style={{ color: '#fb923c' }}>VI:</span> {grammar.example_vi}</span>}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0, marginLeft: 12 }}>
          <button onClick={onEdit} style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}>✏️</button>
          <button onClick={onDelete} style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid rgba(239,68,68,0.3)', background: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.8rem' }}>🗑</button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminLessonDetailPage() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const [detail, setDetail] = useState(null)
  const [fetching, setFetching] = useState(true)
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      setFetching(true)
      const res = await adminLessonApi.getDetail(lessonId)
      setDetail(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setFetching(false)
    }
  }, [lessonId])

  useEffect(() => { load() }, [load])

  // ── Vocab handlers ──
  const handleAddVocab = async (form) => {
    try { setSaving(true); await adminLessonApi.addVocab(lessonId, form); setModal(null); load() }
    catch (e) { alert('Lỗi: ' + (e.response?.data?.detail || e.message)) }
    finally { setSaving(false) }
  }
  const handleEditVocab = async (form) => {
    try { setSaving(true); await adminVocabApi.update(modal.vocab.id, form); setModal(null); load() }
    catch (e) { alert('Lỗi: ' + (e.response?.data?.detail || e.message)) }
    finally { setSaving(false) }
  }
  const handleDeleteVocab = async (vocab) => {
    if (!confirm(`Xóa từ "${vocab.word}"?`)) return
    try { await adminVocabApi.delete(vocab.id); load() }
    catch (e) { alert('Lỗi: ' + (e.response?.data?.detail || e.message)) }
  }

  // ── Grammar handlers ──
  const handleAddGrammar = async (form) => {
    try { setSaving(true); await adminLessonApi.addGrammar(lessonId, form); setModal(null); load() }
    catch (e) { alert('Lỗi: ' + (e.response?.data?.detail || e.message)) }
    finally { setSaving(false) }
  }
  const handleEditGrammar = async (form) => {
    try { setSaving(true); await adminGrammarApi.update(modal.grammar.id, form); setModal(null); load() }
    catch (e) { alert('Lỗi: ' + (e.response?.data?.detail || e.message)) }
    finally { setSaving(false) }
  }
  const handleDeleteGrammar = async (grammar) => {
    if (!confirm('Xóa grammar này?')) return
    try { await adminGrammarApi.delete(grammar.id); load() }
    catch (e) { alert('Lỗi: ' + (e.response?.data?.detail || e.message)) }
  }

  // ── Exercise handler ──
  const handleUpsertExercise = async (form) => {
    try { setSaving(true); await adminLessonApi.upsertExercise(lessonId, form); setModal(null); load() }
    catch (e) { alert('Lỗi: ' + (e.response?.data?.detail || e.message)) }
    finally { setSaving(false) }
  }

  if (fetching) return <div style={{ textAlign: 'center', padding: 80 }}><div className="loader loader-lg" /></div>
  if (!detail) return <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)' }}>Lesson không tồn tại</div>

  const TENSE_COLOR = { Past: '#f59e0b', Present: '#6366f1', Future: '#22c55e' }

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: '0.85rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
        <button onClick={() => navigate('/admin/topics')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.85rem' }}>📚 Topics</button>
        <span>/</span>
        <button onClick={() => navigate(`/admin/topics/${detail.topic_id}/lessons`)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{detail.topic_title || `Topic #${detail.topic_id}`}</button>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)' }}>Day {detail.day_number} · {detail.tense}</span>
      </div>

      {/* Lesson header */}
      <div style={{
        background: 'var(--bg-raised)', border: '1px solid var(--border-base)',
        borderRadius: 14, padding: 22, marginBottom: 22,
        borderLeft: `4px solid ${TENSE_COLOR[detail.tense] || '#6366f1'}`,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Day {detail.day_number} — {detail.tense}</h1>
          <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: 20, fontWeight: 600, background: detail.is_published ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)', color: detail.is_published ? '#4ade80' : '#f87171' }}>
              {detail.is_published ? '✅ Published' : '🔒 Draft'}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {detail.id}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ textAlign: 'center', background: 'var(--bg-base)', borderRadius: 10, padding: '8px 16px' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#6366f1' }}>{detail.vocabularies?.length || 0}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Vocab</div>
          </div>
          <div style={{ textAlign: 'center', background: 'var(--bg-base)', borderRadius: 10, padding: '8px 16px' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f59e0b' }}>{detail.grammars?.length || 0}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Grammar</div>
          </div>
          <div style={{ textAlign: 'center', background: 'var(--bg-base)', borderRadius: 10, padding: '8px 16px' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#22c55e' }}>{detail.exercise ? '✓' : '–'}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Exercise</div>
          </div>
        </div>
      </div>

      {/* Vocabulary */}
      <Section title="Vocabulary" icon="📝" count={detail.vocabularies?.length || 0} onAdd={() => setModal('addVocab')}>
        {!detail.vocabularies?.length
          ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>Chưa có từ vựng nào</p>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {detail.vocabularies.sort((a,b) => a.display_order - b.display_order).map(v => (
                <VocabCard key={v.id} vocab={v}
                  onEdit={() => setModal({ editVocab: v })}
                  onDelete={() => handleDeleteVocab(v)} />
              ))}
            </div>
        }
      </Section>

      {/* Grammar */}
      <Section title="Grammar" icon="📐" count={detail.grammars?.length || 0} onAdd={() => setModal('addGrammar')}>
        {!detail.grammars?.length
          ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>Chưa có grammar nào</p>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {detail.grammars.sort((a,b) => a.display_order - b.display_order).map(g => (
                <GrammarCard key={g.id} grammar={g}
                  onEdit={() => setModal({ editGrammar: g })}
                  onDelete={() => handleDeleteGrammar(g)} />
              ))}
            </div>
        }
      </Section>

      {/* Exercise */}
      <Section title="Exercise" icon="🎧" count={detail.exercise ? 1 : 0} onAdd={() => setModal({ upsertExercise: detail.exercise || {} })}>
        {!detail.exercise
          ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>Chưa có exercise — nhấn "+ Thêm" để tạo</p>
          : (
            <div style={{ background: 'var(--bg-base)', borderRadius: 10, padding: 16, border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Audio Script:</span>
                <button onClick={() => setModal({ upsertExercise: detail.exercise })} style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid var(--border-base)', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.78rem' }}>✏️ Sửa</button>
              </div>
              <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 10 }}>{detail.exercise.audio_script_en}</p>
              {detail.exercise.audio_file_url && (
                <audio controls src={detail.exercise.audio_file_url} style={{ width: '100%', marginBottom: 10 }} />
              )}
              {detail.exercise.translation_pairs?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>{detail.exercise.translation_pairs.length} cặp câu dịch:</div>
                  {detail.exercise.translation_pairs.map((p, i) => (
                    <div key={i} style={{ fontSize: '0.82rem', padding: '4px 0', borderTop: i > 0 ? '1px solid var(--border-subtle)' : 'none' }}>
                      <span style={{ color: '#fb923c' }}>{i+1}. {p.vi}</span>
                      <span style={{ color: 'var(--text-muted)' }}> → </span>
                      <span style={{ color: '#4ade80' }}>{p.en}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        }
      </Section>

      {/* Modals */}
      {modal === 'addVocab' && (
        <Modal title="➕ Thêm Vocabulary" onClose={() => setModal(null)} wide>
          <VocabForm onSave={handleAddVocab} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
      {modal?.editVocab && (
        <Modal title="✏️ Sửa Vocabulary" onClose={() => setModal(null)} wide>
          <VocabForm initial={modal.editVocab} onSave={handleEditVocab} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
      {modal === 'addGrammar' && (
        <Modal title="➕ Thêm Grammar" onClose={() => setModal(null)} wide>
          <GrammarForm onSave={handleAddGrammar} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
      {modal?.editGrammar && (
        <Modal title="✏️ Sửa Grammar" onClose={() => setModal(null)} wide>
          <GrammarForm initial={modal.editGrammar} onSave={handleEditGrammar} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
      {modal?.upsertExercise !== undefined && (
        <Modal title={modal.upsertExercise?.id ? '✏️ Sửa Exercise' : '➕ Tạo Exercise'} onClose={() => setModal(null)} wide>
          <ExerciseForm initial={modal.upsertExercise} onSave={handleUpsertExercise} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}
    </div>
  )
}
