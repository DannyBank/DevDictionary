import { useState, useEffect, useCallback, useRef } from 'react'
import { api } from '../api/client'

export function useTerms(params) {
  const [terms, setTerms]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)
  const paramsRef = useRef(params)
  paramsRef.current = params

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const res = await api.getTerms(paramsRef.current)
      setTerms(res.data)
    } catch(e) { setError(e.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load, JSON.stringify(params)])

  return { terms, loading, error, reload: load }
}

export function useTerm(id) {
  const [term, setTerm]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState(null)

  const load = useCallback(async () => {
    if (!id) return
    setLoading(true); setError(null)
    try { setTerm(await api.getTerm(id)) }
    catch(e) { setError(e.message) }
    finally { setLoading(false) }
  }, [id])

  useEffect(() => { load() }, [load])
  return { term, loading, error, reload: load }
}

export function useStats() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.getStats().then(setStats).catch(console.error).finally(() => setLoading(false))
  }, [])
  return { stats, loading }
}

export function useProjects() {
  const [projects, setProjects] = useState([])
  const load = useCallback(() => {
    api.getProjects().then(setProjects).catch(console.error)
  }, [])
  useEffect(() => { load() }, [load])
  return { projects, reload: load }
}
