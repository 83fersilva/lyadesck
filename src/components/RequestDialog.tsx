import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';

import type { Dispatch, SetStateAction } from 'react';
import type { RequestPayload } from '../services/requestService';

type FormData = RequestPayload;

type Status = 'Aberta' | 'Em andamento' | 'Concluída' | 'Pendente';
type Priority = 'Alta' | 'Média' | 'Baixa';

type RequestDialogProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  editing: number | null;
  form: FormData;
  setForm: Dispatch<SetStateAction<FormData>>;
  saveRequest: () => Promise<void>;
};

export default function RequestDialog({
  open,
  setOpen,
  editing,
  form,
  setForm,
  saveRequest
}: RequestDialogProps) {
  return (
<Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >

        <DialogTitle>
          {editing !== null
            ? 'Editar solicitação'
            : 'Nova solicitação'}
        </DialogTitle>

        <DialogContent>

          <Stack spacing={2} mt={1}>

            <TextField
              label="Título da solicitação"
              fullWidth
              required
              value={form.title}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  title: e.target.value
                }))
              }
            />

            <TextField
              label="Nome do solicitante"
              fullWidth
              required
              value={form.requester}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  requester: e.target.value
                }))
              }
            />

            <TextField
              select
              label="Departamento"
              fullWidth
              value={form.department}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  department: e.target.value
                }))
              }
            >
              {[
                'TI',
                'Financeiro',
                'Comercial',
                'Operações',
                'RH'
              ].map(d => (
                <MenuItem key={d} value={d}>
                  {d}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Prioridade"
              fullWidth
              value={form.priority}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  priority: e.target.value as Priority
                }))
              }
            >
              {(['Alta', 'Média', 'Baixa'] as Priority[]).map(p => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>

            {editing !== null && (
              <TextField
                select
                label="Status"
                fullWidth
                value={form.status}
                onChange={e =>
                  setForm(f => ({
                    ...f,
                    status: e.target.value as Status
                  }))
                }
              >
                {(
                  ['Aberta', 'Em andamento', 'Concluída', 'Pendente'] as Status[]
                ).map(s => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </TextField>
            )}

          </Stack>

        </DialogContent>

        <DialogActions sx={{ p: 2 }}>

          <Button onClick={() => setOpen(false)}>
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={saveRequest}
            disabled={
              !form.title.trim() ||
              !form.requester.trim()
            }
          >
            {editing !== null
              ? 'Salvar alterações'
              : 'Criar solicitação'}
          </Button>

        </DialogActions>

      </Dialog>
  );
}
