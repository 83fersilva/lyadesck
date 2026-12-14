import { useCallback, useEffect, useState } from 'react';
import {
  requestService,
  type ApiRequest,
  type RequestPayload
} from '../services/requestService';

export function useRequests() {
  const [requests, setRequests] = useState<ApiRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await requestService.list();
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar solicitações.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const createRequest = async (data: RequestPayload) => {
    const created = await requestService.create(data);
    setRequests(current => [created, ...current]);
    return created;
  };

  const updateRequest = async (id: number, data: RequestPayload) => {
    const updated = await requestService.update(id, data);
    setRequests(current =>
      current.map(item => item.id === id ? updated : item)
    );
    return updated;
  };

  const changeStatus = async (
    id: number,
    status: ApiRequest['status']
  ) => {
    const updated = await requestService.updateStatus(id, status);
    setRequests(current =>
      current.map(item => item.id === id ? updated : item)
    );
    return updated;
  };

  const deleteRequest = async (id: number) => {
    await requestService.remove(id);
    setRequests(current => current.filter(item => item.id !== id));
  };

  return {
    requests,
    loading,
    error,
    reload,
    createRequest,
    updateRequest,
    changeStatus,
    deleteRequest
  };
}
