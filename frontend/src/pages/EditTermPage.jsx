import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTerm, useProjects } from '../hooks/useTerms'
import { api } from '../api/client'
import styles from './EditTermPage.module.css'

const TYPES = ['concept','class','interface','method','pattern']

function AiPanel({ term, onInsert }) {
  const [mode, setMode]     = useState('improve')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')

  const run = async () => {
    setLoading(true); setResult('')
    const prompts = {
      improve: `You are a technical writer for ASP.NET Core documentation. Improve this definition of "${term.name}" to be clearer, more precise and useful for developers. Keep it under 150 words. Return only the improved definition text, no preamble.\n\nCurrent definition:\n${term.definition}`,
      example: `Generate a concise C# code example (10-18 lines) showing "${term.name}" in an ASP.NET Core context. Return only the raw code, no markdown fences.`,
      eli5: `Explain "${term.name}" as used in ASP.NET Core to a junior developer in 2-3 simple, friendly sentences. No jargon. Return only the explanation.`
    }
    try {
      const res = await fetch('/api/../api/../https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 600,
          messages: [{ role: 'user', content: prompts[mode] }]
        })
      })
      const d = await res.json()
      setResult(d.content?.map(c => c.text || '').join('') || 'No result.')
    } catch (e) {
      setResult('Error: ' + e.message)
    }
    setLoading(false)
  }

  return (
    <div className={styles.aiPanel}>
      <div className={styles.aiHeader}>
        <div className={styles.aiDot} />
        <span className={styles.aiTitle}>✦ AI Assist</span>
        <span className={styles.aiSub}>Claude-powered definition tools</span>
      </div>
      <div className={styles.aiModes}>
        {[['improve','✍ Improve'], ['example','⟨/⟩ Code example'], ['eli5','💡 Simplify']].map(([k,l]) => (
          <button
            key={k}
            className={`${styles.modeBtn} ${mode === k ? styles.modeActive : ''}`}
            onClick={() => setMode(k)}
          >{l}</button>
        ))}
        <button className={styles.runBtn} onClick={run} disabled={loading}>
          {loading ? <span className="spinner" style={{width:14,height:14}} /> : 'Run'}
        </button>
      </div>
      {result && !loading && (
        <div className={styles.aiResult}>
          <pre>{result}</pre>
          <button className={styles.useBtn} onClick={() => onInsert(result, mode)}>
            ↓ Insert into form
          </button>
        </div>
      )}
    </div>
  )
}

function TermForm({ initialTerm, isNew, onSave, onCancel }) {
  const { projects, reload: reloadProjects } = useProjects()

  const [form, setForm] = useState({
    name:       initialTerm?.name || '',
    type:       initialTerm?.type || 'concept',
    project:    initialTerm?.project || 'General',
    summary:    initialTerm?.summary || '',
    definition: initialTerm?.definition || '',
    tags:       initialTerm?.tags?.join(', ') || '',
  })

  const [codeRefs, setCodeRefs]   = useState(initialTerm?.codeRefs || [])
  const [links, setLinks]         = useState(initialTerm?.links || [])
  const [saving, setSaving]       = useState(false)
  const [errors, setErrors]       = useState({})

  const [newRef, setNewRef] = useState({
    ref_type: 'file', file_path: '', line_start: '', line_end: '',
    snippet: '', url: '', label: '', description: ''
  })
  const [newLink, setNewLink] = useState({ url: '', label: '' })
  const [newProject, setNewProject] = useState('')
  const [addingProject, setAddingProject] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Term name is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)
    try {
      const data = {
        ...form,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
      }
      await onSave(data)
    } catch (e) {
      alert('Save failed: ' + e.message)
      setSaving(false)
    }
  }

  const addRef = () => {
    if (!newRef.file_path && !newRef.url) return
    setCodeRefs(r => [...r, { ...newRef, id: 'tmp_' + Date.now(), _pending: true }])
    setNewRef({ ref_type: 'file', file_path: '', line_start: '', line_end: '', snippet: '', url: '', label: '', description: '' })
  }

  const removeRef = (id) => setCodeRefs(r => r.filter(x => x.id !== id))

  const addLink = () => {
    if (!newLink.url) return
    setLinks(l => [...l, { ...newLink, id: 'tmp_' + Date.now(), _pending: true }])
    setNewLink({ url: '', label: '' })
  }

  const removeLink = (id) => setLinks(l => l.filter(x => x.id !== id))

  const handleAddProject = async () => {
    if (!newProject.trim()) return
    await api.addProject(newProject.trim())
    reloadProjects()
    set('project', newProject.trim())
    setNewProject('')
    setAddingProject(false)
  }

  const onAiInsert = (text, mode) => {
    if (mode === 'improve' || mode === 'eli5') {
      set('definition', text)
    } else {
      set('definition', form.definition + '\n\n' + text)
    }
  }

  return (
    <div className={styles.formWrap}>
      {!isNew && (
        <AiPanel
          term={{ name: form.name, definition: form.definition }}
          onInsert={onAiInsert}
        />
      )}

      <div className={styles.formGrid}>
        <div className={`${styles.formGroup} ${styles.spanFull}`}>
          <label className={styles.label}>Term Name *</label>
          <input
            className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="e.g. Repository Pattern"
          />
          {errors.name && <span className={styles.errorMsg}>{errors.name}</span>}
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Type</label>
          <select className={styles.select} value={form.type} onChange={e => set('type', e.target.value)}>
            {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Project</label>
          <div style={{display:'flex',gap:6}}>
            <select className={styles.select} style={{flex:1}} value={form.project} onChange={e => set('project', e.target.value)}>
              {projects.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <button className={styles.btnSmall} onClick={() => setAddingProject(v => !v)}>+</button>
          </div>
          {addingProject && (
            <div style={{display:'flex',gap:6,marginTop:6}}>
              <input className={styles.input} placeholder="New project name" value={newProject} onChange={e => setNewProject(e.target.value)} />
              <button className={styles.btnSmall} onClick={handleAddProject}>Add</button>
            </div>
          )}
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>One-line Summary</label>
        <input
          className={styles.input}
          value={form.summary}
          onChange={e => set('summary', e.target.value)}
          placeholder="Short description shown in the sidebar and list view"
        />
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Full Definition</label>
        <textarea
          className={styles.textarea}
          rows={7}
          value={form.definition}
          onChange={e => set('definition', e.target.value)}
          placeholder="Detailed explanation, usage notes, gotchas, conventions used in this codebase…"
        />
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Tags <span className={styles.hint}>(comma-separated)</span></label>
        <input
          className={styles.input}
          value={form.tags}
          onChange={e => set('tags', e.target.value)}
          placeholder="e.g. EF Core, async, patterns"
        />
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>Code References</label>
        {codeRefs.map(r => (
          <div key={r.id} className={styles.refRow}>
            <span className={styles.refRowText}>
              {r.ref_type === 'url' ? `🔗 ${r.label || r.url}` : `📄 ${r.file_path}${r.line_start ? ` L${r.line_start}` : ''}`}
            </span>
            <button className={styles.delBtn} onClick={() => removeRef(r.id)}>✕</button>
          </div>
        ))}

        <div className={styles.refBuilder}>
          <div className={styles.refBuilderTitle}>Add Reference</div>
          <div style={{marginBottom:10}}>
            <label className={styles.label} style={{display:'inline',marginRight:8}}>Type:</label>
            <select className={styles.selectInline} value={newRef.ref_type} onChange={e => setNewRef(r => ({...r, ref_type: e.target.value}))}>
              <option value="file">File / Line Number</option>
              <option value="url">URL / Repository Link</option>
            </select>
          </div>

          {newRef.ref_type === 'file' ? (
            <>
              <input className={styles.input} placeholder="File path (e.g. src/API/Controllers/OrderController.cs)"
                value={newRef.file_path} onChange={e => setNewRef(r => ({...r, file_path: e.target.value}))} />
              <div className={styles.inlineRow}>
                <input className={styles.input} placeholder="Line start" style={{maxWidth:120}}
                  type="number" value={newRef.line_start} onChange={e => setNewRef(r => ({...r, line_start: e.target.value}))} />
                <input className={styles.input} placeholder="Line end" style={{maxWidth:120}}
                  type="number" value={newRef.line_end} onChange={e => setNewRef(r => ({...r, line_end: e.target.value}))} />
              </div>
              <textarea className={styles.textarea} rows={4} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.76rem'}}
                placeholder="Paste code snippet (optional)"
                value={newRef.snippet} onChange={e => setNewRef(r => ({...r, snippet: e.target.value}))} />
            </>
          ) : (
            <div className={styles.inlineRow}>
              <input className={styles.input} placeholder="https://github.com/org/repo/blob/main/…"
                value={newRef.url} onChange={e => setNewRef(r => ({...r, url: e.target.value}))} />
              <input className={styles.input} placeholder="Label" style={{maxWidth:200}}
                value={newRef.label} onChange={e => setNewRef(r => ({...r, label: e.target.value}))} />
            </div>
          )}

          <input className={styles.input} style={{marginTop:6}} placeholder="Description (optional)"
            value={newRef.description} onChange={e => setNewRef(r => ({...r, description: e.target.value}))} />
          <button className={styles.btnOutline} style={{marginTop:10}} onClick={addRef}>
            + Add Reference
          </button>
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>External Links</label>
        {links.map(l => (
          <div key={l.id} className={styles.refRow}>
            <span className={styles.refRowText}>🔗 {l.label || l.url}</span>
            <button className={styles.delBtn} onClick={() => removeLink(l.id)}>✕</button>
          </div>
        ))}
        <div className={styles.inlineRow}>
          <input className={styles.input} placeholder="https://…" value={newLink.url}
            onChange={e => setNewLink(l => ({...l, url: e.target.value}))} />
          <input className={styles.input} placeholder="Label" style={{maxWidth:220}} value={newLink.label}
            onChange={e => setNewLink(l => ({...l, label: e.target.value}))} />
          <button className={styles.btnOutline} onClick={addLink}>+</button>
        </div>
      </div>

      <div className={styles.formActions}>
        <button className={styles.btnSave} onClick={handleSave} disabled={saving}>
          {saving ? <><span className="spinner" style={{width:14,height:14}} /> Saving…</> : '💾 Save Term'}
        </button>
        <button className={styles.btnCancelForm} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}

export default function EditTermPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { term, loading, error } = useTerm(id)

  const handleSave = async (data) => {
    const updated = await api.updateTerm(id, data)
    navigate(`/terms/${updated.id}`)
  }

  if (loading) return <div className={styles.page}><div style={{display:'flex',alignItems:'center',justifyContent:'center',height:200}}><div className="spinner"/></div></div>
  if (error)   return <div className={styles.page}><div className={styles.err}>Error: {error}</div></div>
  if (!term)   return null

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.breadcrumb}>
          <Link to="/" className={styles.breadHome}>Home</Link>
          <span>/</span>
          <Link to={`/terms/${id}`} className={styles.breadHome}>{term.name}</Link>
          <span>/</span>
          <span>Edit</span>
        </div>
      </div>
      <div className={styles.content}>
        <h1 className={styles.pageTitle}>Edit: {term.name}</h1>
        <TermForm
          initialTerm={term}
          isNew={false}
          onSave={handleSave}
          onCancel={() => navigate(`/terms/${id}`)}
        />
      </div>
    </div>
  )
}

export { TermForm }