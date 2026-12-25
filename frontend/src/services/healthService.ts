export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: string;
  database: 'connected' | 'disconnected';
  timestamp: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export async function fetchHealthStatus(signal?: AbortSignal): Promise<HealthResponse> {
  const endpoint = API_BASE_URL ? `${API_BASE_URL}/api/v1/health` : '/api/v1/health';
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Health check failed with HTTP ${response.status}`);
  }

  return (await response.json()) as HealthResponse;
}
