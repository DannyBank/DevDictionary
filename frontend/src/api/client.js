const BASE = '/api';

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  getTerms:     (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([,v])=>v&&v!=='all')).toString();
    return request('GET', `/terms${qs ? '?'+qs : ''}`);
  },
  getStats:      ()           => request('GET',    '/terms/stats'),
  getTerm:       (id)         => request('GET',    `/terms/${id}`),
  createTerm:    (data)       => request('POST',   '/terms', data),
  updateTerm:    (id, data)   => request('PUT',    `/terms/${id}`, data),
  deleteTerm:    (id)         => request('DELETE', `/terms/${id}`),
  addCodeRef:    (tid, ref)   => request('POST',   `/terms/${tid}/code-refs`, ref),
  deleteCodeRef: (tid, rid)   => request('DELETE', `/terms/${tid}/code-refs/${rid}`),
  addLink:       (tid, link)  => request('POST',   `/terms/${tid}/links`, link),
  deleteLink:    (tid, lid)   => request('DELETE', `/terms/${tid}/links/${lid}`),
  getProjects:   ()           => request('GET',    '/projects'),
  addProject:    (name)       => request('POST',   '/projects', { name }),
};
