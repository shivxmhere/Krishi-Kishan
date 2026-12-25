export interface MarketPriceRecord {
  commodity: string;
  variety: string;
  grade: string;
  state: string;
  district: string;
  market: string;
  arrival_date: string;
  min_price: number | null;
  max_price: number | null;
  modal_price: number | null;
  unit: string;
}

export interface MarketPricesResponse {
  status: 'ok' | 'unavailable';
  source_mode: 'live_api' | 'local_dataset' | 'unavailable';
  reason:
    | 'api_key_missing'
    | 'upstream_timeout'
    | 'upstream_http_error'
    | 'invalid_upstream_response'
    | 'network_error'
    | null;
  message: string | null;
  source_name: string;
  dataset_date: string | null;
  dataset_url: string;
  official_portal_url: string;
  historical_supported: boolean;
  historical_note: string;
  retrieved_at: string;
  total: number;
  limit: number;
  offset: number;
  available_states: string[];
  available_commodities: string[];
  records: MarketPriceRecord[];
}

export interface MarketFilterParams {
  commodity?: string;
  variety?: string;
  state?: string;
  district?: string;
  market?: string;
  arrivalDate?: string; // DD/MM/YYYY
  limit?: number;
  offset?: number;
}

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ??
  '';
const REQUEST_TIMEOUT_MS = 20000;

export async function fetchMarketPrices(
  filters: MarketFilterParams,
  signal?: AbortSignal
): Promise<MarketPricesResponse> {
  const params = new URLSearchParams();
  if (filters.commodity?.trim()) params.set('commodity', filters.commodity.trim());
  if (filters.variety?.trim()) params.set('variety', filters.variety.trim());
  if (filters.state?.trim()) params.set('state', filters.state.trim());
  if (filters.district?.trim()) params.set('district', filters.district.trim());
  if (filters.market?.trim()) params.set('market', filters.market.trim());
  if (filters.arrivalDate?.trim()) {
    params.set('arrival_date', filters.arrivalDate.trim());
  }
  params.set('limit', String(filters.limit ?? 25));
  params.set('offset', String(filters.offset ?? 0));

  const base = API_BASE_URL ? `${API_BASE_URL}/api/v1/market/prices` : '/api/v1/market/prices';
  const url = `${base}?${params.toString()}`;

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Market API returned HTTP ${response.status}.`);
    }

    const data = (await response.json()) as MarketPricesResponse;
    if (!data || (data.status !== 'ok' && data.status !== 'unavailable')) {
      throw new Error('Invalid response received from backend market endpoint.');
    }

    return data;
  } catch (err) {
    if (timedOut) {
      throw new Error('Market request timed out. Please retry.');
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    if (err instanceof Error) {
      throw err;
    }
    throw new Error('Network error while contacting backend market service.');
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}
