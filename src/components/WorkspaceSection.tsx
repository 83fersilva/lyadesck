import { Box, Card, Stack, Typography } from '@mui/material';
import type { ApiRequest } from '../services/requestService';

type WorkspaceSectionProps = {
  section: string;
  requests: ApiRequest[];
};

export default function WorkspaceSection({
  section,
  requests
}: WorkspaceSectionProps) {
  const users = Array.from(
    new Map(
      requests.map(request => [
        request.requester,
        { name: request.requester, department: request.department }
      ])
    ).values()
  );

  const statuses = ['Aberta', 'Em andamento', 'Concluída', 'Pendente'];
  const priorities = ['Alta', 'Média', 'Baixa'];

  return (
    <Box sx={{ mt: 2 }}>
      {section === 'Usuários' && (
        <Card className="panel" sx={{ p: 3 }}>
          <Typography fontWeight={750} mb={2}>Usuários e solicitantes</Typography>
          <Typography color="text.secondary" fontSize={13} mb={2}>
            Pessoas identificadas nos registros de solicitações.
          </Typography>
          {users.length === 0 ? (
            <Typography color="text.secondary">Nenhum solicitante cadastrado.</Typography>
          ) : users.map(user => (
            <Stack
              key={user.name}
              direction="row"
              justifyContent="space-between"
              sx={{ py: 1.5, borderBottom: '1px solid #edf0f5' }}
            >
              <Typography fontSize={13} fontWeight={600}>{user.name}</Typography>
              <Typography fontSize={12} color="text.secondary">{user.department}</Typography>
            </Stack>
          ))}
          <Typography color="text.secondary" fontSize={12} mt={2}>
            Total de solicitantes identificados: {users.length}
          </Typography>
        </Card>
      )}

      {section === 'Relatórios' && (
        <Card className="panel" sx={{ p: 3 }}>
          <Typography fontWeight={750} mb={1}>Relatórios operacionais</Typography>
          <Typography color="text.secondary" fontSize={13} mb={3}>
            Indicadores calculados a partir das solicitações armazenadas.
          </Typography>
          <Typography fontWeight={700} mb={1}>Por status</Typography>
          {statuses.map(status => (
            <Stack key={status} direction="row" justifyContent="space-between" sx={{ py: 1 }}>
              <Typography fontSize={13}>{status}</Typography>
              <Typography fontSize={13} fontWeight={700}>
                {requests.filter(request => request.status === status).length}
              </Typography>
            </Stack>
          ))}
          <Box sx={{ my: 2, borderTop: '1px solid #edf0f5' }} />
          <Typography fontWeight={700} mb={1}>Por prioridade</Typography>
          {priorities.map(priority => (
            <Stack key={priority} direction="row" justifyContent="space-between" sx={{ py: 1 }}>
              <Typography fontSize={13}>{priority}</Typography>
              <Typography fontSize={13} fontWeight={700}>
                {requests.filter(request => request.priority === priority).length}
              </Typography>
            </Stack>
          ))}
          <Typography color="text.secondary" fontSize={12} mt={2}>
            Total analisado: {requests.length} solicitações.
          </Typography>
        </Card>
      )}

      {section === 'Configurações' && (
        <Card className="panel" sx={{ p: 3 }}>
          <Typography fontWeight={750} mb={1}>Configurações do Workspace</Typography>
          <Typography color="text.secondary" fontSize={13} mb={3}>
            Informações atuais do ambiente Lyadesck.
          </Typography>
          <Stack spacing={2}>
            <Box>
              <Typography fontSize={11} color="text.secondary">Aplicação</Typography>
              <Typography fontWeight={600}>Lyadesck Workspace</Typography>
            </Box>
            <Box>
              <Typography fontSize={11} color="text.secondary">Persistência</Typography>
              <Typography fontWeight={600}>Banco de dados SQLite</Typography>
            </Box>
            <Box>
              <Typography fontSize={11} color="text.secondary">Serviço de dados</Typography>
              <Typography fontWeight={600}>API local</Typography>
            </Box>
            <Typography color="text.secondary" fontSize={12}>
              As opções de configuração avançada ainda não estão disponíveis.
            </Typography>
          </Stack>
        </Card>
      )}
    </Box>
  );
}
