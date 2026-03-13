import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTerm } from '../hooks/useTerms'
import { api } from '../api/client'
import styles from './TermPage.module.css'

function CodeBlock({ ref: cref, termId, onDelete }) {
  const [copied, setCopied] = useState(false)
  const copy = (text) => {
    navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeHeader}>
        {cref.ref_type === 'url' ? (
          <>
            <span className={styles.codeIcon}>🔗</span>
            <span className={styles.filePath}>{cref.label || cref.url}</span>
          </>
        ) : (
          <>
            <span className={styles.codeIcon}>📄</span>
            <span className={styles.filePath}>{cref.file_path}</span>
            {cref.line_start && (
              <span className={styles.lineRange}>L{cref.line_start}–{cref.line_end}</span>
            )}
          </>
        )}
        <div className={styles.codeActions}>
          <button
            className={styles.copyBtn}
            onClick={() => copy(cref.snippet || cref.url || cref.file_path || '')}
          >
            {copied ? '✓ copied' : 'copy'}
          </button>
          {onDelete && (
            <button className={styles.delRefBtn} onClick={() => onDelete(cref.id)}>✕</button>
          )}
        </div>
      </div>

      {cref.ref_type === 'url' ? (
        <div className={styles.codeBody}>
          <a href={cref.url} target="_blank" rel="noreferrer" className={styles.refUrl}>
            {cref.url}
          </a>
          {cref.description && <div className={styles.refDesc}>{cref.description}</div>}
        </div>
      ) : cref.snippet ? (
        <div className={styles.codeBody}>
          {cref.snippet.split('\n').map((line, i) => (
            <div key={i} className={styles.codeLine}>
              <span className={styles.lineNum}>{String(i + (cref.line_start || 1)).padStart(3, ' ')}</span>
              <span>{line}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default function TermPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { term, loading, error, reload } = useTerm(id)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setCD] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.deleteTerm(id)
      navigate('/')
    } catch (e) {
      alert('Delete failed: ' + e.message)
      setDeleting(false)
    }
  }

  const handleDeleteRef = async (refId) => {
    try {
      await api.deleteCodeRef(id, refId)
      reload()
    } catch (e) { alert(e.message) }
  }

  const handleDeleteLink = async (linkId) => {
    try {
      await api.deleteLink(id, linkId)
      reload()
    } catch (e) { alert(e.message) }
  }

  if (loading) return (
    <div className={styles.page}>
      <div className={styles.loadingWrap}>
        <div className="spinner" />
      </div>
    </div>
  )

  if (error) return (
    <div className={styles.page}>
      <div className={styles.errorBox}>⚠ {error}</div>
    </div>
  )

  if (!term) return null

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.breadcrumb}>
          <Link to="/" className={styles.breadHome}>Home</Link>
          <span className={styles.sep}>/</span>
          <span>{term.name}</span>
        </div>
        <div className={styles.actions}>
          <Link to={`/terms/${id}/edit`} className={styles.btnEdit}>✏ Edit</Link>
          <button className={styles.btnDelete} onClick={() => setCD(true)}>🗑</button>
        </div>
      </div>

      <div className={styles.content + ' fade-in'}>
        <div className={styles.header}>
          <h1 className={styles.termTitle}>{term.name}</h1>
          <div className={styles.metaRow}>
            <span className={`${styles.typeChip} ${styles[`type_${term.type}`]}`}>{term.type}</span>
            <span className={styles.projectChip}>{term.project}</span>
            {term.tags.map(tag => (
              <span key={tag} className={styles.tagChip}>{tag}</span>
            ))}
            <span className={styles.updated}>Updated {term.updated_at?.slice(0,10)}</span>
          </div>
          {term.summary && (
            <p className={styles.summary}>{term.summary}</p>
          )}
        </div>

        <div className={styles.toc}>
          <div className={styles.tocTitle}>Contents</div>
          <div className={styles.tocItem}>1. Definition</div>
          {term.codeRefs?.length > 0 && <div className={styles.tocItem}>2. Code References</div>}
          {term.links?.length > 0 && <div className={styles.tocItem}>3. External Links</div>}
          <div className={styles.tocItem}>{term.codeRefs?.length > 0 || term.links?.length > 0 ? '4' : '2'}. Change History</div>
        </div>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Definition</h2>
          <div className={styles.definition}>
            {term.definition.split('\n\n').map((para, i) => (
              <p key={i} style={{marginBottom: '0.9em'}}>{para}</p>
            ))}
          </div>
        </section>

        {term.codeRefs?.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Code References</h2>
            {term.codeRefs.map(ref => (
              <CodeBlock key={ref.id} ref={ref} termId={id} onDelete={handleDeleteRef} />
            ))}
          </section>
        )}

        {term.links?.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>External Links</h2>
            {term.links.map(link => (
              <div key={link.id} className={styles.linkCard}>
                <div className={styles.linkIcon}>🔗</div>
                <div className={styles.linkInfo}>
                  <div className={styles.linkLabel}>{link.label || link.url}</div>
                  <a href={link.url} target="_blank" rel="noreferrer" className={styles.linkUrl}>{link.url}</a>
                </div>
                <button className={styles.delLinkBtn} onClick={() => handleDeleteLink(link.id)}>✕</button>
              </div>
            ))}
          </section>
        )}

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Change History</h2>
          <div className={styles.historyList}>
            {term.history?.map((h, i) => (
              <div key={h.id || i} className={styles.historyItem}>
                <div className={styles.histDot} />
                <div>
                  <div className={styles.histAction}>{h.action}{h.detail ? ` — ${h.detail}` : ''}</div>
                  <div className={styles.histTime}>{h.created_at}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {confirmDelete && (
        <div className={styles.modalOverlay} onClick={() => setCD(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>Delete "{term.name}"?</h3>
            <p>This will permanently remove the term and all its code references.</p>
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setCD(false)}>Cancel</button>
              <button className={styles.btnConfirmDel} onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}