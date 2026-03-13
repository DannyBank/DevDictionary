import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api/client'
import { TermForm } from './EditTermPage'
import styles from './EditTermPage.module.css'

export default function NewTermPage() {
  const navigate = useNavigate()

  const handleSave = async (data) => {
    const created = await api.createTerm(data)
    navigate(`/terms/${created.id}`)
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.breadcrumb}>
          <Link to="/" className={styles.breadHome}>Home</Link>
          <span>/</span>
          <span>New Term</span>
        </div>
      </div>
      <div className={styles.content}>
        <h1 className={styles.pageTitle}>✦ Add New Term</h1>
        <TermForm
          initialTerm={null}
          isNew={true}
          onSave={handleSave}
          onCancel={() => navigate('/')}
        />
      </div>
    </div>
  )
}