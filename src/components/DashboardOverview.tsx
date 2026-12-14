import { Box, Card, Chip, Stack, Typography } from '@mui/material';
import type { ApiRequest } from '../services/requestService';

type Status = 'Aberta' | 'Em andamento' | 'Concluída' | 'Pendente';
type Priority = 'Alta' | 'Média' | 'Baixa';

type DashboardOverviewProps = {
  requests: ApiRequest[];
  count: (status: Status) => number;
};

export default function DashboardOverview({
  requests,
  count
}: DashboardOverviewProps) {
  return (
<Box className="content-grid">

            <Card className="panel chart-panel">

              <Box className="panel-heading">

                <Box>
                  <Typography fontWeight={750}>
                    Visão das solicitações
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={12}
                  >
                    Distribuição por situação
                  </Typography>
                </Box>

                <Chip
                  label="Agora"
                  size="small"
                  variant="outlined"
                />

              </Box>

              <Box className="chart-content">

                {[
                  {
                    label: 'Concluídas',
                    value: count('Concluída'),
                    color: '#39a789'
                  },
                  {
                    label: 'Em andamento',
                    value: count('Em andamento'),
                    color: '#e6a344'
                  },
                  {
                    label: 'Abertas',
                    value: count('Aberta'),
                    color: '#6888d8'
                  },
                  {
                    label: 'Pendentes',
                    value: count('Pendente'),
                    color: '#929dad'
                  },
                ].map(item => (
                  <Box
                    className="chart-row"
                    key={item.label}
                  >

                    <Typography className="chart-label">
                      {item.label}
                    </Typography>

                    <Box className="chart-track">
                      <Box
                        className="chart-fill"
                        sx={{
                          width: `${
                            requests.length
                              ? item.value / requests.length * 100
                              : 0
                          }%`,
                          bgcolor: item.color,
                        }}
                      />
                    </Box>

                    <Typography className="chart-number">
                      {item.value}
                    </Typography>

                  </Box>
                ))}

              </Box>
            </Card>

            <Card className="panel summary-panel">

              <Typography fontWeight={750}>
                Resumo operacional
              </Typography>

              <Typography
                color="text.secondary"
                fontSize={12}
                mt={0.5}
              >
                Distribuição por prioridade
              </Typography>

              <Box className="summary-highlight">

                <Typography
                  fontSize={12}
                  color="text.secondary"
                >
                  Registros cadastrados
                </Typography>

                <Typography
                  fontSize={34}
                  fontWeight={800}
                >
                  {requests.length}
                </Typography>

                <Typography
                  fontSize={11}
                  color="text.secondary"
                >
                  Banco de dados SQLite
                </Typography>

              </Box>

              <Stack spacing={1.7} mt={2}>

                {(['Alta', 'Média', 'Baixa'] as Priority[]).map(p => (
                  <Stack
                    key={p}
                    direction="row"
                    justifyContent="space-between"
                  >

                    <Typography fontSize={12}>
                      {p} prioridade
                    </Typography>

                    <Typography
                      fontSize={12}
                      fontWeight={700}
                    >
                      {requests.filter(r => r.priority === p).length}
                    </Typography>

                  </Stack>
                ))}

              </Stack>
            </Card>

          </Box>
  );
}
