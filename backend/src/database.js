const Database = require('node-sqlite3-wasm').Database;
const path  = require('path');
const fs    = require('fs');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH  = path.join(DATA_DIR, 'devdict.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(DB_PATH);

// ── Schema ────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS terms (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    type        TEXT NOT NULL DEFAULT 'concept',
    project     TEXT NOT NULL DEFAULT 'General',
    summary     TEXT NOT NULL DEFAULT '',
    definition  TEXT NOT NULL DEFAULT '',
    tags        TEXT NOT NULL DEFAULT '[]',
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS code_refs (
    id          TEXT PRIMARY KEY,
    term_id     TEXT NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
    ref_type    TEXT NOT NULL DEFAULT 'file',
    file_path   TEXT,
    line_start  INTEGER,
    line_end    INTEGER,
    snippet     TEXT,
    url         TEXT,
    label       TEXT,
    description TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS links (
    id          TEXT PRIMARY KEY,
    term_id     TEXT NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
    url         TEXT NOT NULL,
    label       TEXT,
    sort_order  INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS history (
    id          TEXT PRIMARY KEY,
    term_id     TEXT NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
    action      TEXT NOT NULL,
    detail      TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS projects (
    id   TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
  );

  CREATE INDEX IF NOT EXISTS idx_terms_name    ON terms(name);
  CREATE INDEX IF NOT EXISTS idx_terms_project ON terms(project);
  CREATE INDEX IF NOT EXISTS idx_code_term     ON code_refs(term_id);
  CREATE INDEX IF NOT EXISTS idx_links_term    ON links(term_id);
  CREATE INDEX IF NOT EXISTS idx_history_term  ON history(term_id);
`);

// ── Seed ──────────────────────────────────────────────────────────────────
const SEED_PROJECTS = ['General', 'OrderService', 'NotificationService', 'IdentityService', 'API Gateway'];
SEED_PROJECTS.forEach(name => {
  db.run(`INSERT OR IGNORE INTO projects(id, name) VALUES (?, ?)`, [uuidv4(), name]);
});

const termCount = db.get('SELECT COUNT(*) as c FROM terms');
if (!termCount || termCount.c === 0) {
  const seedTerms = [
    {
      id: uuidv4(), name: 'Middleware', type: 'concept', project: 'General',
      summary: 'Software components assembled into an application pipeline to handle requests and responses.',
      definition: `In ASP.NET Core, middleware are components assembled into an application pipeline using IApplicationBuilder. Each component can choose whether to pass the request to the next component in the pipeline, and can perform work both before and after the next component is invoked.\n\nRequest delegates are used to build the request pipeline. Middleware components are typically encapsulated in a class and exposed with an extension method.`,
      tags: JSON.stringify(['pipeline', 'request', 'core']),
      codeRefs: [{ ref_type: 'file', file_path: 'src/API/Startup.cs', line_start: 42, line_end: 58, snippet: `app.UseRouting();\napp.UseAuthentication();\napp.UseAuthorization();\napp.UseEndpoints(endpoints =>\n{\n    endpoints.MapControllers();\n});`, description: 'Standard middleware registration order' }],
      links: []
    },
    {
      id: uuidv4(), name: 'Repository Pattern', type: 'concept', project: 'OrderService',
      summary: 'An abstraction layer between data access logic and business logic.',
      definition: `The Repository Pattern mediates between the domain and data mapping layers. In this codebase, repositories implement a generic IRepository<T> interface backed by Entity Framework Core.\n\nRepositories provide CRUD operations without exposing IQueryable to callers, keeping query logic centralised and testable.`,
      tags: JSON.stringify(['data', 'EF Core', 'abstraction']),
      codeRefs: [{ ref_type: 'file', file_path: 'src/OrderService/Data/Repositories/IOrderRepository.cs', line_start: 1, line_end: 12, snippet: `public interface IOrderRepository : IRepository<Order>\n{\n    Task<IEnumerable<Order>> GetByCustomerIdAsync(Guid customerId);\n    Task<Order?> GetWithLinesAsync(Guid orderId);\n}`, description: 'Order-specific repository contract' }],
      links: [{ url: 'https://learn.microsoft.com/en-us/dotnet/architecture/microservices/', label: 'MS Docs: Repository Pattern' }]
    },
    {
      id: uuidv4(), name: 'CQRS', type: 'concept', project: 'OrderService',
      summary: 'Command Query Responsibility Segregation — separating read and write models.',
      definition: `CQRS splits operations into Commands (state changes, no return value) and Queries (read-only, return data). MediatR is used to dispatch both.\n\nCommands are validated via FluentValidation pipeline behaviors before reaching their handlers.`,
      tags: JSON.stringify(['MediatR', 'architecture', 'patterns']),
      codeRefs: [],
      links: [{ url: 'https://github.com/jbogard/MediatR', label: 'MediatR GitHub' }]
    },
    {
      id: uuidv4(), name: 'IHostedService', type: 'interface', project: 'NotificationService',
      summary: 'Interface for implementing long-running background tasks in ASP.NET Core.',
      definition: `IHostedService defines StartAsync and StopAsync lifecycle methods. The EmailDispatchWorker inherits BackgroundService (which implements IHostedService) to process an outbound email queue continuously.\n\nThe hosted service is registered in DI using AddHostedService<T>() and is started/stopped with the application host.`,
      tags: JSON.stringify(['background', 'worker', 'hosted']),
      codeRefs: [{ ref_type: 'url', url: 'https://github.com/myorg/notification-service/blob/main/src/Workers/EmailDispatchWorker.cs', label: 'EmailDispatchWorker.cs', description: 'Full background service implementation' }],
      links: []
    },
    {
      id: uuidv4(), name: 'DTOs', type: 'concept', project: 'General',
      summary: 'Data Transfer Objects used to transfer data across API boundaries.',
      definition: `DTOs define the shape of data flowing in and out of API endpoints. They prevent exposing internal domain model structure and allow validation attributes via DataAnnotations.\n\nAutoMapper is used throughout the codebase to map between domain entities and DTOs using CreateMap<Source, Dest>() profiles registered at startup.`,
      tags: JSON.stringify(['mapping', 'API', 'AutoMapper']),
      codeRefs: [],
      links: []
    },
    {
      id: uuidv4(), name: 'appsettings.json', type: 'concept', project: 'General',
      summary: 'Primary JSON configuration file for ASP.NET Core apps.',
      definition: `Configuration in ASP.NET Core follows a layered approach. appsettings.json is the base layer, overridden by appsettings.{Environment}.json, then environment variables, then command-line args.\n\nThe IOptions<T> pattern binds config sections to typed classes for consumption via DI. Sensitive values should never be placed here — use User Secrets locally or Azure Key Vault in production.`,
      tags: JSON.stringify(['config', 'settings', 'DI']),
      codeRefs: [{ ref_type: 'file', file_path: 'src/API/appsettings.json', line_start: 1, line_end: 14, snippet: `{\n  "Logging": { "LogLevel": { "Default": "Information" } },\n  "ConnectionStrings": {\n    "DefaultConnection": "Server=...;Database=AppDb;"\n  },\n  "FeatureFlags": {\n    "EnableNewCheckout": false\n  }\n}`, description: 'Base configuration structure' }],
      links: []
    }
  ];

  seedTerms.forEach(t => {
    db.run(
      `INSERT INTO terms(id,name,type,project,summary,definition,tags) VALUES (?,?,?,?,?,?,?)`,
      [t.id, t.name, t.type, t.project, t.summary, t.definition, t.tags]
    );
    t.codeRefs.forEach((r, i) => {
      db.run(
        `INSERT INTO code_refs(id,term_id,ref_type,file_path,line_start,line_end,snippet,url,label,description,sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [uuidv4(), t.id, r.ref_type, r.file_path||null, r.line_start||null, r.line_end||null, r.snippet||null, r.url||null, r.label||null, r.description||null, i]
      );
    });
    t.links.forEach((l, i) => {
      db.run(`INSERT INTO links(id,term_id,url,label,sort_order) VALUES (?,?,?,?,?)`, [uuidv4(), t.id, l.url, l.label||null, i]);
    });
    db.run(`INSERT INTO history(id,term_id,action) VALUES (?,?,?)`, [uuidv4(), t.id, 'Term created']);
  });
}

// ── Query API ─────────────────────────────────────────────────────────────
function hydrateTerm(row) {
  if (!row) return null;
  return {
    ...row,
    tags:     JSON.parse(row.tags || '[]'),
    codeRefs: db.all('SELECT * FROM code_refs WHERE term_id=? ORDER BY sort_order', [row.id]),
    links:    db.all('SELECT * FROM links WHERE term_id=? ORDER BY sort_order', [row.id]),
    history:  db.all('SELECT * FROM history WHERE term_id=? ORDER BY created_at DESC', [row.id]),
  };
}

const queries = {
  getTerms(search, project, type) {
    let sql = 'SELECT * FROM terms WHERE 1=1';
    const params = [];
    if (search)  { sql += ` AND (name LIKE ? OR summary LIKE ? OR definition LIKE ?)`; const s=`%${search}%`; params.push(s,s,s); }
    if (project && project !== 'all') { sql += ' AND project=?'; params.push(project); }
    if (type    && type    !== 'all') { sql += ' AND type=?';    params.push(type); }
    sql += ' ORDER BY name';
    return db.all(sql, params).map(hydrateTerm);
  },

  getTermById(id) {
    return hydrateTerm(db.get('SELECT * FROM terms WHERE id=?', [id]));
  },

  createTerm({ name, type, project, summary, definition, tags }) {
    const id = uuidv4();
    db.run(
      `INSERT INTO terms(id,name,type,project,summary,definition,tags) VALUES (?,?,?,?,?,?,?)`,
      [id, name, type||'concept', project||'General', summary||'', definition||'', JSON.stringify(tags||[])]
    );
    db.run(`INSERT INTO history(id,term_id,action) VALUES (?,?,?)`, [uuidv4(), id, 'Term created']);
    return queries.getTermById(id);
  },

  updateTerm(id, { name, type, project, summary, definition, tags }) {
    db.run(
      `UPDATE terms SET name=?,type=?,project=?,summary=?,definition=?,tags=?,updated_at=datetime('now') WHERE id=?`,
      [name, type, project, summary||'', definition||'', JSON.stringify(tags||[]), id]
    );
    db.run(`INSERT INTO history(id,term_id,action) VALUES (?,?,?)`, [uuidv4(), id, 'Definition updated']);
    return queries.getTermById(id);
  },

  deleteTerm(id) {
    db.run('DELETE FROM terms WHERE id=?', [id]);
  },

  addCodeRef(termId, ref) {
    const id = uuidv4();
    const countRow = db.get('SELECT COUNT(*) as c FROM code_refs WHERE term_id=?', [termId]);
    const order = countRow ? countRow.c : 0;
    db.run(
      `INSERT INTO code_refs(id,term_id,ref_type,file_path,line_start,line_end,snippet,url,label,description,sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [id, termId, ref.ref_type||'file', ref.file_path||null, ref.line_start||null, ref.line_end||null, ref.snippet||null, ref.url||null, ref.label||null, ref.description||null, order]
    );
    db.run(`INSERT INTO history(id,term_id,action,detail) VALUES (?,?,?,?)`, [uuidv4(), termId, 'Code reference added', ref.file_path||ref.url||'']);
    return db.get('SELECT * FROM code_refs WHERE id=?', [id]);
  },

  deleteCodeRef(refId, termId) {
    db.run('DELETE FROM code_refs WHERE id=?', [refId]);
    db.run(`INSERT INTO history(id,term_id,action) VALUES (?,?,?)`, [uuidv4(), termId, 'Code reference removed']);
  },

  addLink(termId, link) {
    const id = uuidv4();
    const countRow = db.get('SELECT COUNT(*) as c FROM links WHERE term_id=?', [termId]);
    const order = countRow ? countRow.c : 0;
    db.run(`INSERT INTO links(id,term_id,url,label,sort_order) VALUES (?,?,?,?,?)`, [id, termId, link.url, link.label||null, order]);
    db.run(`INSERT INTO history(id,term_id,action,detail) VALUES (?,?,?,?)`, [uuidv4(), termId, 'Link added', link.label||link.url]);
    return db.get('SELECT * FROM links WHERE id=?', [id]);
  },

  deleteLink(linkId, termId) {
    db.run('DELETE FROM links WHERE id=?', [linkId]);
    db.run(`INSERT INTO history(id,term_id,action) VALUES (?,?,?)`, [uuidv4(), termId, 'Link removed']);
  },

  getProjects() {
    return db.all('SELECT name FROM projects ORDER BY name').map(r => r.name);
  },

  addProject(name) {
    db.run('INSERT OR IGNORE INTO projects(id,name) VALUES (?,?)', [uuidv4(), name]);
    return queries.getProjects();
  },

  getStats() {
    return {
      totalTerms:    (db.get('SELECT COUNT(*) as c FROM terms')              || {c:0}).c,
      totalProjects: (db.get('SELECT COUNT(DISTINCT project) as c FROM terms') || {c:0}).c,
      totalCodeRefs: (db.get('SELECT COUNT(*) as c FROM code_refs')          || {c:0}).c,
      totalEdits:    (db.get('SELECT COUNT(*) as c FROM history')            || {c:0}).c,
      recentTerms:   db.all('SELECT id,name,type,project,updated_at FROM terms ORDER BY updated_at DESC LIMIT 5'),
    };
  }
};

module.exports = queries;