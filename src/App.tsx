import RequestDialog from './components/RequestDialog';
import RequestsTable from './components/RequestsTable';
import DashboardOverview from './components/DashboardOverview';
import DashboardMetrics from './components/DashboardMetrics';
import Header from './components/Header';
import WorkspaceSection from './components/WorkspaceSection';

import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import {
  Box,
  Button,
  Typography
} from '@mui/material';

import {
  requestService,
  type ApiRequest,
  type RequestPayload
} from './services/requestService';

import {
  ConfirmationNumberRounded,
  AddRounded,
  CheckCircleRounded,
  AutorenewRounded,
  AssignmentLateRounded
} from '@mui/icons-material';

type Status = 'Aberta' | 'Em andamento' | 'Concluída' | 'Pendente';
type Priority = 'Alta' | 'Média' | 'Baixa';

type Request = ApiRequest;

const emptyForm = {
  title: '',
  requester: '',
  department: 'TI',
  priority: 'Média' as Priority,
  status: 'Aberta' as Status,
};

function App() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todas');
  const [priorityFilter, setPriorityFilter] = useState('Todas');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeSection, setActiveSection] = useState('Dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Carregamento das solicitações pela API
  useEffect(() => {
    let active = true;

    const loadRequestsFromApi = async () => {
      try {
        const data = await requestService.list();

        if (active) {
          setRequests(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Erro ao carregar solicitações.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadRequestsFromApi();

    return () => {
      active = false;
    };
  }, []);

  // Pesquisa e filtros
  const filteredRequests = useMemo(() => requests.filter((r) => {
    const term = search.toLowerCase();

    const matchesSearch =
      `${r.id} ${r.title} ${r.requester} ${r.department}`
        .toLowerCase()
        .includes(term);

    return matchesSearch &&
      (filter === 'Todas' || r.status === filter) &&
      (priorityFilter === 'Todas' || r.priority === priorityFilter);
  }), [requests, search, filter, priorityFilter]);

  // Contagem por status
  const count = (status: Status) =>
    requests.filter(r => r.status === status).length;

  // Nova solicitação
  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  // Editar solicitação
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

  // Cadastro e edição pela API
  const saveRequest = async () => {
    if (!form.title.trim() || !form.requester.trim()) return;

    const payload: RequestPayload = {
      ...form,
      title: form.title.trim(),
      requester: form.requester.trim(),
    };

    try {
      setError('');

      if (editing !== null) {
        const updated = await requestService.update(editing, payload);

        setRequests(current =>
          current.map(r =>
            r.id === editing ? updated : r
          )
        );
      } else {
        const created = await requestService.create(payload);

        setRequests(current => [created, ...current]);
      }

      setOpen(false);
      setEditing(null);
      setForm(emptyForm);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar a solicitação.'
      );
    }
  };

  // Exclusão pela API
  const deleteRequest = async (id: number) => {
    if (!window.confirm(
      `Deseja realmente excluir a solicitação #${id}?`
    )) return;

    try {
      setError('');

      await requestService.remove(id);

      setRequests(current =>
        current.filter(r => r.id !== id)
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir a solicitação.'
      );
    }
  };

  // Atualização de status pela API
  const updateStatus = async (
    id: number,
    status: Status
  ) => {
    try {
      setError('');

      const updated = await requestService.updateStatus(
        id,
        status
      );

      setRequests(current =>
        current.map(r =>
          r.id === id ? updated : r
        )
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o status.'
      );
    }
  };

  // Cores das prioridades
  const priorityColor = (priority: Priority) => ({
    Alta: '#dc6464',
    Média: '#d69a38',
    Baixa: '#419b83',
  }[priority]);

  return (
    <Box className="app-shell">

      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} onClose={() => setMobileMenu(false)} />

      {mobileMenu && (
        <Box
          className="mobile-sidebar"
          role="presentation"
          onClick={() => setMobileMenu(false)}
        >
          <Box
            className="mobile-sidebar-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <Sidebar
              activeSection={activeSection}
              onSectionChange={setActiveSection}
              onClose={() => setMobileMenu(false)}
            />
          </Box>
        </Box>
      )}

      <Box component="main" className="main-content">

        {/* Barra superior */}
        <Header title={activeSection} onToggleMobileMenu={() => setMobileMenu(!mobileMenu)} />

        <Box className="page-content">

          {/* Cabeçalho */}
          <Box className="welcome-row">

            <Box>
              <Typography
                variant="h5"
                fontWeight={750}
              >
                {activeSection === 'Dashboard' ? 'Visão geral' : activeSection}
              </Typography>

              <Typography
                color="text.secondary"
                fontSize={13}
                mt={0.6}
              >
                {activeSection === 'Dashboard'
                  ? 'Gerencie e acompanhe suas solicitações.'
                  : activeSection === 'Solicitações'
                    ? 'Consulte, pesquise e acompanhe os registros.'
                    : activeSection === 'Usuários'
                      ? 'Consulte os solicitantes identificados nos registros.'
                      : activeSection === 'Relatórios'
                        ? 'Acompanhe indicadores por status e prioridade.'
                        : 'Consulte as informações do ambiente Lyadesck.'}
              </Typography>
            </Box>

            {['Dashboard', 'Solicitações'].includes(activeSection) && (
              <Button
                variant="contained"
                startIcon={<AddRounded />}
                onClick={openNew}
                className="primary-button"
              >
                Nova solicitação
              </Button>
            )}

          </Box>

          {/* Mensagens de carregamento e erro */}
          {error && (
            <Typography
              color="error"
              fontSize={13}
              role="alert"
              sx={{ mb: 2 }}
            >
              {error}
            </Typography>
          )}

          {loading && (
            <Typography
              color="text.secondary"
              fontSize={13}
              sx={{ mb: 2 }}
            >
              Carregando solicitações...
            </Typography>
          )}
          {activeSection === 'Dashboard' && (
            <>
              {/* Indicadores */}
              <DashboardMetrics
                metrics={[
                  {
                    label: 'Total de solicitações',
                    value: requests.length,
                    icon: <ConfirmationNumberRounded />,
                    color: 'purple'
                  },
                  {
                    label: 'Em andamento',
                    value: count('Em andamento'),
                    icon: <AutorenewRounded />,
                    color: 'orange'
                  },
                  {
                    label: 'Concluídas',
                    value: count('Concluída'),
                    icon: <CheckCircleRounded />,
                    color: 'green'
                  },
                  {
                    label: 'Aguardando atendimento',
                    value: count('Aberta') + count('Pendente'),
                    icon: <AssignmentLateRounded />,
                    color: 'red'
                  }
                ]}
              />
              <DashboardOverview requests={requests} count={count} />
            </>
          )}
{(activeSection === 'Dashboard' || activeSection === 'Solicitações') && (


          <RequestsTable
            requests={requests}
            filteredRequests={filteredRequests}
            search={search}
            setSearch={setSearch}
            filter={filter}
            setFilter={setFilter}
            priorityFilter={priorityFilter}
            setPriorityFilter={setPriorityFilter}
            openNew={openNew}
            priorityColor={priorityColor}
            updateStatus={updateStatus}
            openEdit={openEdit}
            deleteRequest={deleteRequest}
          />
          )}


          {['Usuários', 'Relatórios', 'Configurações'].includes(activeSection) && (
            <WorkspaceSection
              section={activeSection}
              requests={requests}
            />
          )}

          <Typography className="footer-text">
            Lyadesck Workspace · Gestão inteligente de solicitações
          </Typography>

        </Box>
      </Box>

      <RequestDialog
        open={open}
        setOpen={setOpen}
        editing={editing}
        form={form}
        setForm={setForm}
        saveRequest={saveRequest}
      />

    </Box>
  );
}

export default App;
