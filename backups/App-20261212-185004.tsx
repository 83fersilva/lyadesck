import { useMemo, useState } from 'react';
import {
  AppBar, Avatar, Box, Button, Card, Chip, Dialog,
  DialogActions, DialogContent, DialogTitle, Divider,
  IconButton, InputAdornment, MenuItem,
  Stack, TextField, Toolbar, Typography
} from '@mui/material';

import {
  DashboardRounded, ConfirmationNumberRounded,
  PeopleAltRounded, InsightsRounded, SettingsRounded,
  SearchRounded, NotificationsNoneRounded, AddRounded,
  MoreHorizRounded, AccessTimeRounded, CheckCircleRounded,
  AutorenewRounded, AssignmentLateRounded, MenuRounded
} from '@mui/icons-material';

type Status = 'Aberta' | 'Em andamento' | 'Concluída' | 'Pendente';

type Request = {
  id: number;
  title: string;
  requester: string;
  department: string;
  priority: 'Alta' | 'Média' | 'Baixa';
  status: Status;
  date: string;
};

const initialRequests: Request[] = [
  { id: 1024, title: 'Atualização de cadastro', requester: 'Mariana Costa', department: 'Financeiro', priority: 'Alta', status: 'Em andamento', date: '12/12/2026' },
  { id: 1023, title: 'Acesso ao sistema', requester: 'Pedro Henrique', department: 'Comercial', priority: 'Média', status: 'Aberta', date: '12/12/2026' },
  { id: 1022, title: 'Correção de relatório', requester: 'Ana Oliveira', department: 'Operações', priority: 'Baixa', status: 'Concluída', date: '11/12/2026' },
  { id: 1021, title: 'Solicitação de equipamento', requester: 'Lucas Martins', department: 'TI', priority: 'Alta', status: 'Pendente', date: '11/12/2026' },
  { id: 1020, title: 'Erro na integração', requester: 'Camila Souza', department: 'Financeiro', priority: 'Alta', status: 'Em andamento', date: '10/12/2026' },
];

const navigation = [
  { label: 'Dashboard', icon: <DashboardRounded />, active: true },
  { label: 'Solicitações', icon: <ConfirmationNumberRounded /> },
  { label: 'Usuários', icon: <PeopleAltRounded /> },
  { label: 'Relatórios', icon: <InsightsRounded /> },
  { label: 'Configurações', icon: <SettingsRounded /> },
];

function App() {
  const [requests, setRequests] = useState(initialRequests);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todas');
  const [open, setOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRequester, setNewRequester] = useState('');
  const [newDepartment, setNewDepartment] = useState('TI');
  const [newPriority, setNewPriority] = useState('Média');

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesSearch = `${request.title} ${request.requester} ${request.department} ${request.id}`
        .toLowerCase().includes(search.toLowerCase());
      const matchesStatus = filter === 'Todas' || request.status === filter;
      return matchesSearch && matchesStatus;
    });
  }, [requests, search, filter]);

  const count = (status: Status) =>
    requests.filter((request) => request.status === status).length;

  const createRequest = () => {
    if (!newTitle.trim() || !newRequester.trim()) return;

    const request: Request = {
      id: Math.max(1024, ...requests.map((item) => item.id)) + 1,
      title: newTitle.trim(),
      requester: newRequester.trim(),
      department: newDepartment,
      priority: newPriority as Request['priority'],
      status: 'Aberta',
      date: new Date().toLocaleDateString('pt-BR'),
    };

    setRequests((current) => [request, ...current]);
    setNewTitle('');
    setNewRequester('');
    setNewDepartment('TI');
    setNewPriority('Média');
    setOpen(false);
  };

  const statusColor = (status: Status) => {
    const colors = {
      'Aberta': 'info',
      'Em andamento': 'warning',
      'Concluída': 'success',
      'Pendente': 'default',
    } as const;
    return colors[status];
  };

  const priorityColor = (priority: Request['priority']) => {
    const colors = {
      Alta: '#dc6464',
      Média: '#d69a38',
      Baixa: '#419b83',
    };
    return colors[priority];
  };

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
        {navigation.map((item) => (
          <Box
            key={item.label}
            className={`nav-item ${item.active ? 'active' : ''}`}
            onClick={() => {
              if (item.label !== 'Dashboard') {
                setFilter('Todas');
                setSearch('');
              }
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
            Acompanhe e organize suas solicitações em um só lugar.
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
            <IconButton
              className="mobile-toggle"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              <MenuRounded />
            </IconButton>

            <Box>
              <Typography className="breadcrumb">Workspace / Visão geral</Typography>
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
              <Typography variant="h5" fontWeight={750}>
                Visão geral
              </Typography>
              <Typography color="text.secondary" fontSize={13} mt={0.6}>
                Acompanhe o desempenho e gerencie suas solicitações.
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={() => setOpen(true)}
              className="primary-button"
            >
              Nova solicitação
            </Button>
          </Box>

          <Box className="metrics-grid">
            <Card className="metric-card">
              <Box className="metric-header">
                <Box className="metric-icon purple"><ConfirmationNumberRounded /></Box>
                <Chip size="small" label="Total" />
              </Box>
              <Typography className="metric-value">{requests.length}</Typography>
              <Typography className="metric-label">Total de solicitações</Typography>
            </Card>

            <Card className="metric-card">
              <Box className="metric-header">
                <Box className="metric-icon orange"><AutorenewRounded /></Box>
                <Chip size="small" label="Ativas" />
              </Box>
              <Typography className="metric-value">{count('Em andamento')}</Typography>
              <Typography className="metric-label">Em andamento</Typography>
            </Card>

            <Card className="metric-card">
              <Box className="metric-header">
                <Box className="metric-icon green"><CheckCircleRounded /></Box>
                <Chip size="small" label="Finalizadas" />
              </Box>
              <Typography className="metric-value">{count('Concluída')}</Typography>
              <Typography className="metric-label">Concluídas</Typography>
            </Card>

            <Card className="metric-card">
              <Box className="metric-header">
                <Box className="metric-icon red"><AssignmentLateRounded /></Box>
                <Chip size="small" label="Atenção" />
              </Box>
              <Typography className="metric-value">{count('Pendente') + count('Aberta')}</Typography>
              <Typography className="metric-label">Aguardando atendimento</Typography>
            </Card>
          </Box>

          <Box className="content-grid">
            <Card className="panel chart-panel">
              <Box className="panel-heading">
                <Box>
                  <Typography fontWeight={750}>Visão das solicitações</Typography>
                  <Typography color="text.secondary" fontSize={12}>
                    Distribuição atual por situação
                  </Typography>
                </Box>
                <Chip label="Agora" size="small" variant="outlined" />
              </Box>

              <Box className="chart-content">
                {([
                  { label: 'Concluídas', value: count('Concluída'), color: '#39a789' },
                  { label: 'Em andamento', value: count('Em andamento'), color: '#e6a344' },
                  { label: 'Abertas', value: count('Aberta'), color: '#6888d8' },
                  { label: 'Pendentes', value: count('Pendente'), color: '#929dad' },
                ]).map((item) => (
                  <Box className="chart-row" key={item.label}>
                    <Typography className="chart-label">{item.label}</Typography>
                    <Box className="chart-track">
                      <Box
                        className="chart-fill"
                        sx={{
                          width: `${requests.length ? (item.value / requests.length) * 100 : 0}%`,
                          bgcolor: item.color,
                        }}
                      />
                    </Box>
                    <Typography className="chart-number">{item.value}</Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />
              <Stack direction="row" alignItems="center" spacing={1}>
                <AccessTimeRounded color="action" fontSize="small" />
                <Typography color="text.secondary" fontSize={11}>
                  Indicadores atualizados em tempo real na interface.
                </Typography>
              </Stack>
            </Card>

            <Card className="panel summary-panel">
              <Typography fontWeight={750}>Resumo operacional</Typography>
              <Typography color="text.secondary" fontSize={12} mt={0.5}>
                Acompanhamento geral
              </Typography>

              <Box className="summary-highlight">
                <Typography fontSize={12} color="text.secondary">Solicitações registradas</Typography>
                <Typography fontSize={34} fontWeight={800}>{requests.length}</Typography>
                <Typography fontSize={11} color="text.secondary">
                  Registros na base local
                </Typography>
              </Box>

              <Stack spacing={1.7} mt={2}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography fontSize={12}>Alta prioridade</Typography>
                  <Typography fontSize={12} fontWeight={700}>
                    {requests.filter(r => r.priority === 'Alta').length}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography fontSize={12}>Média prioridade</Typography>
                  <Typography fontSize={12} fontWeight={700}>
                    {requests.filter(r => r.priority === 'Média').length}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography fontSize={12}>Baixa prioridade</Typography>
                  <Typography fontSize={12} fontWeight={700}>
                    {requests.filter(r => r.priority === 'Baixa').length}
                  </Typography>
                </Stack>
              </Stack>
            </Card>
          </Box>

          <Card className="panel requests-panel">
            <Box className="panel-heading requests-heading">
              <Box>
                <Typography fontWeight={750}>Solicitações recentes</Typography>
                <Typography color="text.secondary" fontSize={12}>
                  Consulte e acompanhe os registros.
                </Typography>
              </Box>
              <Button size="small" onClick={() => setFilter('Todas')}>
                Ver todas
              </Button>
            </Box>

            <Box className="filters">
              <TextField
                size="small"
                placeholder="Pesquisar solicitação..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-field"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRounded fontSize="small" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                select
                size="small"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="filter-field"
              >
                {['Todas', 'Aberta', 'Em andamento', 'Concluída', 'Pendente'].map((status) => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
                ))}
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
                  <Typography />
                </Box>

                {filteredRequests.map((request) => (
                  <Box className="table-row" key={request.id}>
                    <Box>
                      <Typography fontWeight={650} fontSize={12}>
                        {request.title}
                      </Typography>
                      <Typography color="text.secondary" fontSize={10}>
                        #{request.id} · {request.department}
                      </Typography>
                    </Box>
                    <Typography fontSize={12}>{request.requester}</Typography>
                    <Typography fontSize={12} fontWeight={650}
                      sx={{ color: priorityColor(request.priority) }}>
                      {request.priority}
                    </Typography>
                    <Box>
                      <Chip
                        size="small"
                        label={request.status}
                        color={statusColor(request.status)}
                        variant="outlined"
                      />
                    </Box>
                    <Typography fontSize={11} color="text.secondary">
                      {request.date}
                    </Typography>
                    <IconButton size="small" aria-label="Mais opções">
                      <MoreHorizRounded fontSize="small" />
                    </IconButton>
                  </Box>
                ))}

                {filteredRequests.length === 0 && (
                  <Box className="empty-state">
                    <Typography fontWeight={650}>Nenhuma solicitação encontrada</Typography>
                    <Typography color="text.secondary" fontSize={12}>
                      Altere os filtros ou faça uma nova pesquisa.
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
        <DialogTitle>Nova solicitação</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Título da solicitação"
              fullWidth
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <TextField
              label="Nome do solicitante"
              fullWidth
              required
              value={newRequester}
              onChange={(e) => setNewRequester(e.target.value)}
            />
            <TextField
              select
              label="Departamento"
              fullWidth
              value={newDepartment}
              onChange={(e) => setNewDepartment(e.target.value)}
            >
              {['TI', 'Financeiro', 'Comercial', 'Operações', 'RH'].map(d => (
                <MenuItem key={d} value={d}>{d}</MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Prioridade"
              fullWidth
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
            >
              {['Alta', 'Média', 'Baixa'].map(p => (
                <MenuItem key={p} value={p}>{p}</MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={createRequest}
            disabled={!newTitle.trim() || !newRequester.trim()}
          >
            Criar solicitação
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default App;
