import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStats } from '../hooks/useTerms'
import styles from './HomePage.module.css'

export default function HomePage() {
  const { stats, loading } = useStats()
  const navigate = useNavigate()

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroEyebrow}>ASP.NET Core Knowledge Base</div>
        <h1 className={styles.heroTitle}>
          <span className={styles.codeBracket}>⟨/⟩</span>{' '}
          DevDictionary
        </h1>
        <p className={styles.heroSub}>
          A living reference for developers. Browse definitions, find code locations,
          and understand every pattern used across your projects.
        </p>
        <div className={styles.heroActions}>
          <button className={styles.btnPrimary} onClick={() => navigate('/terms/new')}>
            + Add First Term
          </button>
        </div>
      </div>

      <div className={styles.statsGrid}>
        {loading ? (
          [...Array(4)].map((_,i) => (
            <div key={i} className={styles.statCard}>
              <div className="skeleton" style={{height:36,width:60,marginBottom:6}} />
              <div className="skeleton" style={{height:12,width:80}} />
            </div>
          ))
        ) : stats ? (
          <>
            <div className={styles.statCard}>
              <div className={styles.statNum}>{stats.totalTerms}</div>
              <div className={styles.statLabel}>Terms Defined</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNum}>{stats.totalProjects}</div>
              <div className={styles.statLabel}>Projects Covered</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNum}>{stats.totalCodeRefs}</div>
              <div className={styles.statLabel}>Code References</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNum}>{stats.totalEdits}</div>
              <div className={styles.statLabel}>Total Edits</div>
            </div>
          </>
        ) : null}
      </div>

      {stats?.recentTerms?.length > 0 && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Recently Updated</h2>
          <div className={styles.recentGrid}>
            {stats.recentTerms.map(t => (
              <div
                key={t.id}
                className={styles.recentCard}
                onClick={() => navigate(`/terms/${t.id}`)}
              >
                <span className={styles.recentName}>{t.name}</span>
                <div className={styles.recentMeta}>
                  <span className={`${styles.typeChip} ${styles[`type_${t.type}`]}`}>{t.type}</span>
                  <span className={styles.proj}>{t.project}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Quick Tips</h2>
        <div className={styles.tipsGrid}>
          {[
            ['⌕ Search', 'Use the sidebar search to find any term by name, description, or tag'],
            ['⟨/⟩ Code Refs', 'Attach file paths and line numbers to any term for quick navigation'],
            ['✦ AI Assist', 'Use the AI panel in edit mode to improve definitions automatically'],
            ['📋 History', 'Every edit is logged — view the full change history on any term page'],
          ].map(([t, d]) => (
            <div key={t} className={styles.tip}>
              <div className={styles.tipTitle}>{t}</div>
              <div className={styles.tipDesc}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}