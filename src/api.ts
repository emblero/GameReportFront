const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || '/api';

const BACKEND_HINT =
  ' Не удаётся подключиться к бекенду (127.0.0.1:8080). Убедитесь, что приложение GameReport запущено на порту 8080.';

function isNetworkError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return (
    msg === 'Failed to fetch' ||
    msg.includes('NetworkError') ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('Load failed')
  );
}

async function request<T>(
  path: string,
  options: RequestInit & { method?: string; body?: object } = {}
): Promise<T> {
  const { method = 'GET', body, ...rest } = options;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...rest,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...rest.headers,
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `HTTP ${res.status}`);
    }
    const text = await res.text();
    if (!text) return undefined as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      return undefined as T;
    }
  } catch (e) {
    if (isNetworkError(e)) {
      throw new Error((e instanceof Error ? e.message : String(e)) + BACKEND_HINT);
    }
    throw e;
  }
}

export const api = {
  player: {
    create: (body: { name: string }) =>
      request<import('./types').Player | undefined>('/player/create', { method: 'POST', body }),
  },
  games: {
    create: (body: {
      gameName: string;
      minPlayers: number;
      maxPlayers: number;
      averageDuration: number;
      complexity: string;
    }) =>
      request<import('./types').BoardGame | undefined>('/games/create', { method: 'POST', body }),
  },
  game: {
    create: (body: { startTime: string; game: { id: number } }) =>
      request<unknown>('/game/create', { method: 'POST', body }),
    createWithResults: (body: {
      boardGameId: number;
      results: Array<{ playerId: number; place: number; score: number }>;
    }) => request<import('./types').Game>('/game/create-with-results', { method: 'POST', body }),
    get: (id: number) =>
      request<import('./types').Game>(`/game/get?id=${id}`, { method: 'GET' }),
  },
  result: {
    create: (body: { gameId: number; playerId: number; place: number; score: number }) =>
      request<unknown>('/result/create', { method: 'POST', body }),
    createBatch: (
      body: Array<{ gameId: number; playerId: number; place: number; score: number }>
    ) => request<unknown>('/result/create-batch', { method: 'POST', body }),
  },
  kafkaTest: {
    send: (message: string) =>
      request<unknown>(`/kafka-test/send?message=${encodeURIComponent(message)}`, {
        method: 'POST',
      }),
  },
};
