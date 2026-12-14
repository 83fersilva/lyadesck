import {
  Box,
  Button,
  Card,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';

import {
  AddRounded,
  SearchRounded,
  EditRounded,
  DeleteOutlineRounded
} from '@mui/icons-material';

import type { Dispatch, SetStateAction } from 'react';
import type { ApiRequest } from '../services/requestService';

type Status = 'Aberta' | 'Em andamento' | 'Concluída' | 'Pendente';
type Priority = 'Alta' | 'Média' | 'Baixa';

type RequestsTableProps = {
  requests: ApiRequest[];
  filteredRequests: ApiRequest[];
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
  filter: string;
  setFilter: Dispatch<SetStateAction<string>>;
  priorityFilter: string;
  setPriorityFilter: Dispatch<SetStateAction<string>>;
  openNew: () => void;
  priorityColor: (priority: Priority) => string;
  updateStatus: (id: number, status: Status) => void;
  openEdit: (request: ApiRequest) => void;
  deleteRequest: (id: number) => void;
};

export default function RequestsTable({
  requests,
  filteredRequests,
  search,
  setSearch,
  filter,
  setFilter,
  priorityFilter,
  setPriorityFilter,
  openNew,
  priorityColor,
  updateStatus,
  openEdit,
  deleteRequest
}: RequestsTableProps) {
  return (
<Card className="panel requests-panel">

            <Box className="panel-heading requests-heading">

              <Box>
                <Typography fontWeight={750}>
                  Gestão de solicitações
                </Typography>

                <Typography
                  color="text.secondary"
                  fontSize={12}
                >
                  Cadastre, consulte, edite e acompanhe os registros.
                </Typography>
              </Box>

              <Button
                size="small"
                startIcon={<AddRounded />}
                onClick={openNew}
              >
                Cadastrar
              </Button>

            </Box>

            {/* Filtros */}
            <Box className="filters">

              <TextField
                size="small"
                placeholder="Pesquisar solicitação..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="search-field"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRounded fontSize="small" />
                      </InputAdornment>
                    )
                  }
                }}
              />

              <TextField
                select
                size="small"
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="filter-field"
              >
                {[
                  'Todas',
                  'Aberta',
                  'Em andamento',
                  'Concluída',
                  'Pendente'
                ].map(s => (
                  <MenuItem key={s} value={s}>
                    {s === 'Todas' ? 'Todos os status' : s}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                size="small"
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                className="filter-field"
              >
                {['Todas', 'Alta', 'Média', 'Baixa'].map(p => (
                  <MenuItem key={p} value={p}>
                    {p === 'Todas' ? 'Todas prioridades' : p}
                  </MenuItem>
                ))}
              </TextField>

            </Box>

            {/* Tabela */}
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
                  <Box
                    className="table-row"
                    key={r.id}
                  >

                    <Box>
                      <Typography
                        fontWeight={650}
                        fontSize={12}
                      >
                        {r.title}
                      </Typography>

                      <Typography
                        color="text.secondary"
                        fontSize={10}
                      >
                        #{r.id} · {r.department}
                      </Typography>
                    </Box>

                    <Typography fontSize={12}>
                      {r.requester}
                    </Typography>

                    <Typography
                      fontSize={12}
                      fontWeight={650}
                      sx={{ color: priorityColor(r.priority) }}
                    >
                      {r.priority}
                    </Typography>

                    <TextField
                      select
                      size="small"
                      value={r.status}
                      onChange={e =>
                        updateStatus(
                          r.id,
                          e.target.value as Status
                        )
                      }
                      sx={{
                        minWidth: 125,
                        '& .MuiSelect-select': {
                          fontSize: 10,
                          py: 0.7
                        }
                      }}
                    >
                      {(
                        ['Aberta', 'Em andamento', 'Concluída', 'Pendente'] as Status[]
                      ).map(s => (
                        <MenuItem key={s} value={s}>
                          {s}
                        </MenuItem>
                      ))}
                    </TextField>

                    <Typography
                      fontSize={11}
                      color="text.secondary"
                    >
                      {r.date}
                    </Typography>

                    <Stack direction="row" spacing={0}>

                      <Tooltip title="Editar">
                        <IconButton
                          size="small"
                          onClick={() => openEdit(r)}
                          aria-label="Editar solicitação"
                        >
                          <EditRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Excluir">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => deleteRequest(r.id)}
                          aria-label="Excluir solicitação"
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>

                    </Stack>

                  </Box>
                ))}

                {filteredRequests.length === 0 && (
                  <Box className="empty-state">

                    <Typography fontWeight={650}>
                      Nenhuma solicitação encontrada
                    </Typography>

                    <Typography
                      color="text.secondary"
                      fontSize={12}
                    >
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
  );
}
