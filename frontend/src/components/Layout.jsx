import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useTerms } from '../hooks/useTerms'
import { useProjects } from '../hooks/useTerms'
import styles from './Layout.module.css'

const TYPES = ['concept','class','interface','method','pattern']

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [search, setSearch]       = useState('')
  const [debouncedSearch, setDS]  = useState('')
  const [filterProject, setFP]    = useState('all')
  const [filterType, setFT]       = useState('all')
  const [sidebarOpen, setSO]      = useState(true)

  const { projects } = useProjects()
  const { terms, loading } = useTerms({ search: debouncedSearch, project: filterProject, type: filterType })

  useEffect(() => {
    const t = setTimeout(() => setDS(search), 280)
    return () => clearTimeout(t)
  }, [search])

  const grouped = terms.reduce((acc, t) => {
    const letter = t.name[0].toUpperCase()
    if (!acc[letter]) acc[letter] = []
    acc[letter].push(t)
    return acc
  }, {})

  const letters = Object.keys(grouped).sort()

  return (
    <div className={styles.app}>
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : styles.closed}`}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>⟨/⟩</span>
          <div className={styles.logoText}>
            <h1>DevDictionary</h1>
            <p>ASP.NET Core Knowledge Base</p>
          </div>
        </div>

        <div className={styles.searchBox}>
          <span className={styles.searchIcon}>⌕</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search terms…"
            className={styles.searchInput}
          />
          {search && <button className={styles.clearBtn} onClick={() => setSearch('')}>✕</button>}
        </div>

        <div className={styles.filters}>
          <select
            className={styles.filterSelect}
            value={filterProject}
            onChange={e => setFP(e.target.value)}
          >
            <option value="all">All Projects</option>
            {projects.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select
            className={styles.filterSelect}
            value={filterType}
            onChange={e => setFT(e.target.value)}
          >
            <option value="all">All Types</option>
            {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className={styles.termList}>
          {loading && (
            <div className={styles.loadingList}>
              {[...Array(6)].map((_,i) => (
                <div key={i} className={styles.skeletonRow}>
                  <div className="skeleton" style={{height:12, width:'60%'}} />
                  <div className="skeleton" style={{height:10, width:'80%', marginTop:4}} />
                </div>
              ))}
            </div>
          )}
          {!loading && terms.length === 0 && (
            <div className={styles.emptyList}>
              <span>No terms found</span>
            </div>
          )}
          {!loading && letters.map(letter => (
            <div key={letter} className={styles.letterGroup}>
              <div className={styles.letterLabel}>{letter}</div>
              {grouped[letter].map(term => (
                <Link
                  key={term.id}
                  to={`/terms/${term.id}`}
                  className={`${styles.termItem} ${location.pathname === `/terms/${term.id}` ? styles.active : ''}`}
                >
                  <span className={styles.termName}>{term.name}</span>
                  <div className={styles.termMeta}>
                    <span className={`${styles.typeTag} ${styles[`type_${term.type}`]}`}>{term.type}</span>
                    <span className={styles.projectTag}>{term.project}</span>
                  </div>
                </Link>
              ))}
            </div>
          ))}
        </div>

        <button
          className={styles.newTermBtn}
          onClick={() => navigate('/terms/new')}
        >
          <span>+</span> New Term
        </button>
      </aside>

      <main className={styles.main}>
        <Outlet context={{ search, filterProject, filterType }} />
      </main>
    </div>
  )
}