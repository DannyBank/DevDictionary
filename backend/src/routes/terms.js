const express = require('express');
const router  = express.Router();
const db      = require('../database');

router.get('/', (req, res) => {
  try {
    const { search, project, type } = req.query;
    const terms = db.getTerms(search, project, type);
    res.json({ data: terms, count: terms.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/stats', (req, res) => {
  try { res.json(db.getStats()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', (req, res) => {
  try {
    const term = db.getTermById(req.params.id);
    if (!term) return res.status(404).json({ error: 'Term not found' });
    res.json(term);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', (req, res) => {
  try {
    const { name, type, project, summary, definition, tags } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'name is required' });
    const term = db.createTerm({ name: name.trim(), type, project, summary, definition, tags });
    res.status(201).json(term);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', (req, res) => {
  try {
    const existing = db.getTermById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Term not found' });
    const { name, type, project, summary, definition, tags } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'name is required' });
    const term = db.updateTerm(req.params.id, { name: name.trim(), type, project, summary, definition, tags });
    res.json(term);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    if (!db.getTermById(req.params.id)) return res.status(404).json({ error: 'Term not found' });
    db.deleteTerm(req.params.id);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/:id/code-refs', (req, res) => {
  try {
    if (!db.getTermById(req.params.id)) return res.status(404).json({ error: 'Term not found' });
    const ref = db.addCodeRef(req.params.id, req.body);
    res.status(201).json(ref);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id/code-refs/:refId', (req, res) => {
  try {
    db.deleteCodeRef(req.params.refId, req.params.id);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/:id/links', (req, res) => {
  try {
    if (!db.getTermById(req.params.id)) return res.status(404).json({ error: 'Term not found' });
    const link = db.addLink(req.params.id, req.body);
    res.status(201).json(link);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id/links/:linkId', (req, res) => {
  try {
    db.deleteLink(req.params.linkId, req.params.id);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
