import axios from 'axios';

export type ApiRequest = {
  id: number;
  title: string;
  requester: string;
  department: string;
  priority: 'Alta' | 'Média' | 'Baixa';
  status: 'Aberta' | 'Em andamento' | 'Concluída' | 'Pendente';
  date: string;
};

export type RequestPayload = Omit<ApiRequest, 'id' | 'date'>;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function handleError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.error;
    throw new Error(
      message || 'Não foi possível comunicar com a API Lyadesck.'
    );
  }

  throw error instanceof Error
    ? error
    : new Error('Erro inesperado na comunicação com a API.');
}

export const requestService = {
  async list(): Promise<ApiRequest[]> {
    try {
      const response = await api.get<ApiRequest[]>('/requests');
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async create(data: RequestPayload): Promise<ApiRequest> {
    try {
      const response = await api.post<ApiRequest>('/requests', data);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async update(id: number, data: RequestPayload): Promise<ApiRequest> {
    try {
      const response = await api.put<ApiRequest>(`/requests/${id}`, data);
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async updateStatus(
    id: number,
    status: ApiRequest['status']
  ): Promise<ApiRequest> {
    try {
      const response = await api.patch<ApiRequest>(
        `/requests/${id}/status`,
        { status }
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  },

  async remove(id: number): Promise<void> {
    try {
      await api.delete(`/requests/${id}`);
    } catch (error) {
      return handleError(error);
    }
  },
};
