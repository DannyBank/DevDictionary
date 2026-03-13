const express = require('express');
const router  = express.Router();
const db      = require('../database');

router.get('/', (req, res) => {
  try { res.json(db.getProjects()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'name is required' });
    const projects = db.addProject(name.trim());
    res.status(201).json(projects);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
