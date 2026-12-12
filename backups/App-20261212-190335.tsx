import { useEffect, useMemo, useState } from 'react';
import {
  AppBar, Avatar, Box, Button, Card, Chip, Dialog,
  DialogActions, DialogContent, DialogTitle, Divider,
  IconButton, InputAdornment, MenuItem, Stack,
  TextField, Toolbar, Tooltip, Typography
} from '@mui/material';

import {
  DashboardRounded, ConfirmationNumberRounded,
  PeopleAltRounded, InsightsRounded, SettingsRounded,
  SearchRounded, NotificationsNoneRounded, AddRounded,
  EditRounded, DeleteOutlineRounded, CheckCircleRounded,
  AutorenewRounded, AssignmentLateRounded, MenuRounded
} from '@mui/icons-material';

type Status = 'Aberta' | 'Em andamento' | 'Concluída' | 'Pendente';
type Priority = 'Alta' | 'Média' | 'Baixa';

type Request = {
  id: number;
  title: string;
  requester: string;
  department: string;
  priority: Priority;
  status: Status;
  date: string;
};

const STORAGE_KEY = 'lyadesck_requests_v1';

const initialRequests: Request[] = [
  { id: 1024, title: 'Atualização de cadastro', requester: 'Mariana Costa', department: 'Financeiro', priority: 'Alta', status: 'Em andamento', date: '12/12/2026' },
  { id: 1023, title: 'Acesso ao sistema', requester: 'Pedro Henrique', department: 'Comercial', priority: 'Média', status: 'Aberta', date: '12/12/2026' },
  { id: 1022, title: 'Correção de relatório', requester: 'Ana Oliveira', department: 'Operações', priority: 'Baixa', status: 'Concluída', date: '11/12/2026' },
  { id: 1021, title: 'Solicitação de equipamento', requester: 'Lucas Martins', department: 'TI', priority: 'Alta', status: 'Pendente', date: '11/12/2026' },
  { id: 1020, title: 'Erro na integração', requester: 'Camila Souza', department: 'Financeiro', priority: 'Alta', status: 'Em andamento', date: '10/12/2026' },
];

const emptyForm = {
  title: '',
  requester: '',
  department: 'TI',
  priority: 'Média' as Priority,
  status: 'Aberta' as Status,
};

function loadRequests(): Request[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    console.warn('Não foi possível recuperar as solicitações.');
  }
  return initialRequests;
}

function App() {
  const [requests, setRequests] = useState<Request[]>(loadRequests);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todas');
  const [priorityFilter, setPriorityFilter] = useState('Todas');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  }, [requests]);

  const filteredRequests = useMemo(() => requests.filter((r) => {
    const term = search.toLowerCase();
    const matchesSearch =
      `${r.id} ${r.title} ${r.requester} ${r.department}`
        .toLowerCase().includes(term);

    return matchesSearch &&
      (filter === 'Todas' || r.status === filter) &&
      (priorityFilter === 'Todas' || r.priority === priorityFilter);
  }), [requests, search, filter, priorityFilter]);

  const count = (status: Status) =>
    requests.filter(r => r.status === status).length;

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (request: Request) => {
    setEditing(request.id);
    setForm({
      title: request.title,
      requester: request.requester,
      department: request.department,
      priority: request.priority,
      status: request.status,
    });
    setOpen(true);
  };

  const saveRequest = () => {
    if (!form.title.trim() || !form.requester.trim()) return;

    if (editing !== null) {
      setRequests(current => current.map(r =>
        r.id === editing
          ? { ...r, ...form, title: form.title.trim(), requester: form.requester.trim() }
          : r
      ));
    } else {
      const newRequest: Request = {
        id: Math.max(1024, ...requests.map(r => r.id)) + 1,
        ...form,
        title: form.title.trim(),
        requester: form.requester.trim(),
        date: new Date().toLocaleDateString('pt-BR'),
      };
      setRequests(current => [newRequest, ...current]);
    }

    setOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const deleteRequest = (id: number) => {
    if (window.confirm(`Deseja realmente excluir a solicitação #${id}?`)) {
      setRequests(current => current.filter(r => r.id !== id));
    }
  };

  const updateStatus = (id: number, status: Status) => {
    setRequests(current => current.map(r =>
      r.id === id ? { ...r, status } : r
    ));
  };

  const statusColor = (status: Status) => ({
    'Aberta': 'info',
    'Em andamento': 'warning',
    'Concluída': 'success',
    'Pendente': 'default',
  }[status] as 'info' | 'warning' | 'success' | 'default');

  const priorityColor = (priority: Priority) => ({
    Alta: '#dc6464',
    Média: '#d69a38',
    Baixa: '#419b83',
  }[priority]);

  const sidebar = (
    <Box className="sidebar">
      <Box className="brand">
        <Box className="brand-icon">L</Box>
        <Box>
          <Typography className="brand-name">lyadesck</Typography>
          <Typography className="brand-caption">WORKSPACE</Typography>
        </Box>
      </Box>

      <Typography className="nav-caption">MENU PRINCIPAL</Typography>

      <Stack spacing={0.8}>
        {[
          { label: 'Dashboard', icon: <DashboardRounded />, action: () => setFilter('Todas') },
          { label: 'Solicitações', icon: <ConfirmationNumberRounded />, action: () => setFilter('Todas') },
          { label: 'Usuários', icon: <PeopleAltRounded />, action: () => {} },
          { label: 'Relatórios', icon: <InsightsRounded />, action: () => {} },
          { label: 'Configurações', icon: <SettingsRounded />, action: () => {} },
        ].map(item => (
          <Box
            key={item.label}
            className={`nav-item ${item.label === 'Dashboard' ? 'active' : ''}`}
            onClick={() => {
              item.action();
              setMobileMenu(false);
            }}
          >
            {item.icon}
            <Typography>{item.label}</Typography>
          </Box>
        ))}
      </Stack>

      <Box className="sidebar-bottom">
        <Box className="support-card">
          <Typography fontWeight={700} fontSize={13}>Precisa de ajuda?</Typography>
          <Typography fontSize={11} color="text.secondary" mt={0.7}>
            Organize suas solicitações em um só lugar.
          </Typography>
        </Box>
        <Divider sx={{ my: 2, borderColor: '#293447' }} />
        <Stack direction="row" alignItems="center" spacing={1.2}>
          <Avatar sx={{ bgcolor: '#315b88', width: 36, height: 36 }}>FR</Avatar>
          <Box>
            <Typography fontSize={12} fontWeight={700}>Administrador</Typography>
            <Typography fontSize={10} color="#9ba8ba">Workspace</Typography>
          </Box>
        </Stack>
      </Box>
    </Box>
  );

  return (
    <Box className="app-shell">
      {sidebar}

      {mobileMenu && (
        <Box className="mobile-sidebar">
          {sidebar}
        </Box>
      )}

      <Box component="main" className="main-content">
        <AppBar position="static" elevation={0} className="topbar">
          <Toolbar className="toolbar">
            <IconButton className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)}>
              <MenuRounded />
            </IconButton>
            <Box>
              <Typography className="breadcrumb">Workspace / Gestão</Typography>
              <Typography className="topbar-title">Dashboard</Typography>
            </Box>
            <Box sx={{ flex: 1 }} />
            <IconButton aria-label="Notificações">
              <NotificationsNoneRounded />
            </IconButton>
            <Avatar sx={{ bgcolor: '#315b88', width: 36, height: 36, ml: 1 }}>FR</Avatar>
          </Toolbar>
        </AppBar>

        <Box className="page-content">
          <Box className="welcome-row">
            <Box>
              <Typography variant="h5" fontWeight={750}>Visão geral</Typography>
              <Typography color="text.secondary" fontSize={13} mt={0.6}>
                Gerencie e acompanhe suas solicitações.
              </Typography>
            </Box>
            <Button variant="contained" startIcon={<AddRounded />}
              onClick={openNew} className="primary-button">
              Nova solicitação
            </Button>
          </Box>

          <Box className="metrics-grid">
            {[
              { label: 'Total de solicitações', value: requests.length, icon: <ConfirmationNumberRounded />, color: 'purple' },
              { label: 'Em andamento', value: count('Em andamento'), icon: <AutorenewRounded />, color: 'orange' },
              { label: 'Concluídas', value: count('Concluída'), icon: <CheckCircleRounded />, color: 'green' },
              { label: 'Aguardando atendimento', value: count('Aberta') + count('Pendente'), icon: <AssignmentLateRounded />, color: 'red' },
            ].map(metric => (
              <Card className="metric-card" key={metric.label}>
                <Box className="metric-header">
                  <Box className={`metric-icon ${metric.color}`}>{metric.icon}</Box>
                  <Chip size="small" label="Atualizado" />
                </Box>
                <Typography className="metric-value">{metric.value}</Typography>
                <Typography className="metric-label">{metric.label}</Typography>
              </Card>
            ))}
          </Box>

          <Box className="content-grid">
            <Card className="panel chart-panel">
              <Box className="panel-heading">
                <Box>
                  <Typography fontWeight={750}>Visão das solicitações</Typography>
                  <Typography color="text.secondary" fontSize={12}>
                    Distribuição por situação
                  </Typography>
                </Box>
                <Chip label="Agora" size="small" variant="outlined" />
              </Box>

              <Box className="chart-content">
                {[
                  { label: 'Concluídas', value: count('Concluída'), color: '#39a789' },
                  { label: 'Em andamento', value: count('Em andamento'), color: '#e6a344' },
                  { label: 'Abertas', value: count('Aberta'), color: '#6888d8' },
                  { label: 'Pendentes', value: count('Pendente'), color: '#929dad' },
                ].map(item => (
                  <Box className="chart-row" key={item.label}>
                    <Typography className="chart-label">{item.label}</Typography>
                    <Box className="chart-track">
                      <Box className="chart-fill" sx={{
                        width: `${requests.length ? item.value / requests.length * 100 : 0}%`,
                        bgcolor: item.color,
                      }} />
                    </Box>
                    <Typography className="chart-number">{item.value}</Typography>
                  </Box>
                ))}
              </Box>
            </Card>

            <Card className="panel summary-panel">
              <Typography fontWeight={750}>Resumo operacional</Typography>
              <Typography color="text.secondary" fontSize={12} mt={0.5}>
                Distribuição por prioridade
              </Typography>
              <Box className="summary-highlight">
                <Typography fontSize={12} color="text.secondary">Registros cadastrados</Typography>
                <Typography fontSize={34} fontWeight={800}>{requests.length}</Typography>
                <Typography fontSize={11} color="text.secondary">Base local do navegador</Typography>
              </Box>
              <Stack spacing={1.7} mt={2}>
                {(['Alta', 'Média', 'Baixa'] as Priority[]).map(p => (
                  <Stack key={p} direction="row" justifyContent="space-between">
                    <Typography fontSize={12}>{p} prioridade</Typography>
                    <Typography fontSize={12} fontWeight={700}>
                      {requests.filter(r => r.priority === p).length}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Card>
          </Box>

          <Card className="panel requests-panel">
            <Box className="panel-heading requests-heading">
              <Box>
                <Typography fontWeight={750}>Gestão de solicitações</Typography>
                <Typography color="text.secondary" fontSize={12}>
                  Cadastre, consulte, edite e acompanhe os registros.
                </Typography>
              </Box>
              <Button size="small" startIcon={<AddRounded />} onClick={openNew}>
                Cadastrar
              </Button>
            </Box>

            <Box className="filters">
              <TextField size="small" placeholder="Pesquisar solicitação..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="search-field"
                slotProps={{
                  input: {
                    startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>
                  }
                }}
              />
              <TextField select size="small" value={filter}
                onChange={e => setFilter(e.target.value)} className="filter-field">
                {['Todas', 'Aberta', 'Em andamento', 'Concluída', 'Pendente'].map(s =>
                  <MenuItem key={s} value={s}>{s === 'Todas' ? 'Todos os status' : s}</MenuItem>
                )}
              </TextField>
              <TextField select size="small" value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)} className="filter-field">
                {['Todas', 'Alta', 'Média', 'Baixa'].map(p =>
                  <MenuItem key={p} value={p}>{p === 'Todas' ? 'Todas prioridades' : p}</MenuItem>
                )}
              </TextField>
            </Box>

            <Box className="table-scroll">
              <Box className="request-table">
                <Box className="table-header">
                  <Typography>Solicitação</Typography>
                  <Typography>Solicitante</Typography>
                  <Typography>Prioridade</Typography>
                  <Typography>Status</Typography>
                  <Typography>Data</Typography>
                  <Typography>Ações</Typography>
                </Box>

                {filteredRequests.map(r => (
                  <Box className="table-row" key={r.id}>
                    <Box>
                      <Typography fontWeight={650} fontSize={12}>{r.title}</Typography>
                      <Typography color="text.secondary" fontSize={10}>
                        #{r.id} · {r.department}
                      </Typography>
                    </Box>
                    <Typography fontSize={12}>{r.requester}</Typography>
                    <Typography fontSize={12} fontWeight={650}
                      sx={{ color: priorityColor(r.priority) }}>
                      {r.priority}
                    </Typography>
                    <TextField select size="small" value={r.status}
                      onChange={e => updateStatus(r.id, e.target.value as Status)}
                      sx={{ minWidth: 125, '& .MuiSelect-select': { fontSize: 10, py: 0.7 } }}>
                      {(['Aberta', 'Em andamento', 'Concluída', 'Pendente'] as Status[]).map(s =>
                        <MenuItem key={s} value={s}>{s}</MenuItem>
                      )}
                    </TextField>
                    <Typography fontSize={11} color="text.secondary">{r.date}</Typography>
                    <Stack direction="row" spacing={0}>
                      <Tooltip title="Editar">
                        <IconButton size="small" onClick={() => openEdit(r)} aria-label="Editar solicitação">
                          <EditRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Excluir">
                        <IconButton size="small" color="error"
                          onClick={() => deleteRequest(r.id)} aria-label="Excluir solicitação">
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Box>
                ))}

                {filteredRequests.length === 0 && (
                  <Box className="empty-state">
                    <Typography fontWeight={650}>Nenhuma solicitação encontrada</Typography>
                    <Typography color="text.secondary" fontSize={12}>
                      Altere os filtros ou cadastre uma solicitação.
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>

            <Box className="table-footer">
              Exibindo {filteredRequests.length} de {requests.length} solicitações
            </Box>
          </Card>

          <Typography className="footer-text">
            Lyadesck Workspace · Gestão inteligente de solicitações
          </Typography>
        </Box>
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing !== null ? 'Editar solicitação' : 'Nova solicitação'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField label="Título da solicitação" fullWidth required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <TextField label="Nome do solicitante" fullWidth required
              value={form.requester}
              onChange={e => setForm(f => ({ ...f, requester: e.target.value }))} />
            <TextField select label="Departamento" fullWidth
              value={form.department}
              onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
              {['TI', 'Financeiro', 'Comercial', 'Operações', 'RH'].map(d =>
                <MenuItem key={d} value={d}>{d}</MenuItem>
              )}
            </TextField>
            <TextField select label="Prioridade" fullWidth
              value={form.priority}
              onChange={e => setForm(f => ({ ...f, priority: e.target.value as Priority }))}>
              {(['Alta', 'Média', 'Baixa'] as Priority[]).map(p =>
                <MenuItem key={p} value={p}>{p}</MenuItem>
              )}
            </TextField>
            {editing !== null && (
              <TextField select label="Status" fullWidth value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value as Status }))}>
                {(['Aberta', 'Em andamento', 'Concluída', 'Pendente'] as Status[]).map(s =>
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                )}
              </TextField>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={saveRequest}
            disabled={!form.title.trim() || !form.requester.trim()}>
            {editing !== null ? 'Salvar alterações' : 'Criar solicitação'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default App;
