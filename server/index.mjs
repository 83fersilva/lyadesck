import express from 'express';
import { Database } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDirectory = join(__dirname, 'data');

mkdirSync(dataDirectory, { recursive: true });

const db = new Database(join(dataDirectory, 'lyadesck.sqlite'));

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    requester TEXT NOT NULL,
    department TEXT NOT NULL,
    priority TEXT NOT NULL CHECK(priority IN ('Alta','Média','Baixa')),
    status TEXT NOT NULL CHECK(status IN ('Aberta','Em andamento','Concluída','Pendente')),
    date TEXT NOT NULL
  );
`);

const app = express();
const PORT = Number(process.env.API_PORT || 3001);

const priorities = ['Alta', 'Média', 'Baixa'];
const statuses = ['Aberta', 'Em andamento', 'Concluída', 'Pendente'];

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin === 'http://localhost:5173' ||
      origin === 'http://127.0.0.1:5173') {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }

  res.setHeader('Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json({ limit: '100kb' }));

const selectAll = db.prepare(
  'SELECT * FROM requests ORDER BY id DESC'
);

const selectById = db.prepare(
  'SELECT * FROM requests WHERE id = ?'
);

function validId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function normalizeInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  const title = typeof body.title === 'string'
    ? body.title.trim() : '';

  const requester = typeof body.requester === 'string'
    ? body.requester.trim() : '';

  const department = typeof body.department === 'string'
    ? body.department.trim() : '';

  const priority = body.priority ?? 'Média';
  const status = body.status ?? 'Aberta';

  if (!title || !requester || !department) return null;
  if (title.length > 150 || requester.length > 120 ||
      department.length > 80) return null;

  if (!priorities.includes(priority) ||
      !statuses.includes(status)) return null;

  return { title, requester, department, priority, status };
}

// Inicializar dados demonstrativos somente se o banco estiver vazio.
const total = db.prepare(
  'SELECT COUNT(*) AS total FROM requests'
).get().total;

if (total === 0) {
  const insert = db.prepare(`
    INSERT INTO requests
      (id, title, requester, department, priority, status, date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const samples = [
    [1024, 'Atualização de cadastro', 'Mariana Costa', 'Financeiro', 'Alta', 'Em andamento', '12/12/2026'],
    [1023, 'Acesso ao sistema', 'Pedro Henrique', 'Comercial', 'Média', 'Aberta', '12/12/2026'],
    [1022, 'Correção de relatório', 'Ana Oliveira', 'Operações', 'Baixa', 'Concluída', '11/12/2026'],
    [1021, 'Solicitação de equipamento', 'Lucas Martins', 'TI', 'Alta', 'Pendente', '11/12/2026'],
    [1020, 'Erro na integração', 'Camila Souza', 'Financeiro', 'Alta', 'Em andamento', '10/12/2026'],
  ];

  const seed = db.prepare('INSERT INTO requests VALUES (?, ?, ?, ?, ?, ?, ?)');

  db.exec('BEGIN');
  try {
    for (const item of samples) seed.run(...item);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    application: 'Lyadesck API',
    database: 'SQLite',
    timestamp: new Date().toISOString()
  });
});

// Listar solicitações
app.get('/api/requests', (req, res) => {
  res.json(selectAll.all());
});

// Consultar uma solicitação
app.get('/api/requests/:id', (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID inválido.' });

  const request = selectById.get(id);

  if (!request) {
    return res.status(404).json({ error: 'Solicitação não encontrada.' });
  }

  res.json(request);
});

// Cadastrar solicitação
app.post('/api/requests', (req, res) => {
  const data = normalizeInput(req.body);

  if (!data) {
    return res.status(400).json({
      error: 'Dados inválidos. Verifique os campos e valores enviados.'
    });
  }

  const date = new Date().toLocaleDateString('pt-BR');

  const result = db.prepare(`
    INSERT INTO requests
      (title, requester, department, priority, status, date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    data.title,
    data.requester,
    data.department,
    data.priority,
    data.status,
    date
  );

  const created = selectById.get(Number(result.lastInsertRowid));
  res.status(201).json(created);
});

// Editar solicitação
app.put('/api/requests/:id', (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID inválido.' });

  const data = normalizeInput(req.body);

  if (!data) {
    return res.status(400).json({ error: 'Dados inválidos.' });
  }

  const result = db.prepare(`
    UPDATE requests
    SET title = ?, requester = ?, department = ?,
        priority = ?, status = ?
    WHERE id = ?
  `).run(
    data.title,
    data.requester,
    data.department,
    data.priority,
    data.status,
    id
  );

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Solicitação não encontrada.' });
  }

  res.json(selectById.get(id));
});

// Atualizar somente o status
app.patch('/api/requests/:id/status', (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID inválido.' });

  const status = req.body?.status;

  if (!statuses.includes(status)) {
    return res.status(400).json({ error: 'Status inválido.' });
  }

  const result = db.prepare(
    'UPDATE requests SET status = ? WHERE id = ?'
  ).run(status, id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Solicitação não encontrada.' });
  }

  res.json(selectById.get(id));
});

// Excluir solicitação
app.delete('/api/requests/:id', (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID inválido.' });

  const result = db.prepare(
    'DELETE FROM requests WHERE id = ?'
  ).run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Solicitação não encontrada.' });
  }

  res.status(204).end();
});

app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' });
});

app.use((error, req, res, next) => {
  console.error('Erro na API:', error.message);

  const status = error.status === 400 ? 400 : 500;
  res.status(status).json({
    error: status === 400
      ? 'Requisição inválida.'
      : 'Erro interno do servidor.'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('================================');
  console.log(' LYADESCK API INICIADA');
  console.log('================================');
  console.log(` URL: http://localhost:${PORT}`);
  console.log(` Health: http://localhost:${PORT}/api/health`);
  console.log(' Banco: server/data/lyadesck.sqlite');
  console.log('================================');
});
