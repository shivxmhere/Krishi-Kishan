import type {
  EnquiryCreatePayload,
  EnquirySubmitResponse,
  ListingCreatePayload,
  ListingListResponse,
  ListingStatus,
  ListingUpdatePayload,
  MarketplaceSort,
  OwnerEnquiryItem,
  ProduceListing,
} from '@/types/marketplace';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ??
  '';
const REQUEST_TIMEOUT_MS = 10000;

function apiUrl(path: string): string {
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  externalSignal?: AbortSignal
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;

  const onAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onAbort, { once: true });
    }
  }

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Request failed with HTTP ${response.status}.`;
      try {
        const errBody = (await response.json()) as { detail?: unknown };
        if (typeof errBody.detail === 'string') {
          detail = errBody.detail;
        } else if (Array.isArray(errBody.detail) && errBody.detail.length > 0) {
          const first = errBody.detail[0] as { msg?: string };
          if (first?.msg) detail = first.msg;
        }
      } catch {
        // Ignore JSON parse error on error response
      }
      throw new Error(detail);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (timedOut) {
      throw new Error('Marketplace request timed out. Please retry.');
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    if (err instanceof Error) {
      throw err;
    }
    throw new Error('Network error while contacting marketplace service.');
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onAbort);
    }
  }
}

export interface FetchListingsFilters {
  search?: string;
  category?: string;
  location?: string;
  status?: ListingStatus | 'all';
  ownerKey?: string;
  sort?: MarketplaceSort;
}

export async function fetchListings(
  filters: FetchListingsFilters,
  signal?: AbortSignal
): Promise<ListingListResponse> {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.category && filters.category !== 'all') {
    params.set('category', filters.category);
  }
  if (filters.location?.trim()) params.set('location', filters.location.trim());
  if (filters.status) params.set('status', filters.status);
  if (filters.ownerKey?.trim()) params.set('owner_key', filters.ownerKey.trim());
  if (filters.sort) params.set('sort', filters.sort);

  return requestJson<ListingListResponse>(
    apiUrl(`/api/v1/marketplace/listings?${params.toString()}`),
    { method: 'GET' },
    signal
  );
}

export async function createListing(
  payload: ListingCreatePayload
): Promise<ProduceListing> {
  return requestJson<ProduceListing>(apiUrl('/api/v1/marketplace/listings'), {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateListing(
  listingId: number,
  ownerKey: string,
  payload: ListingUpdatePayload
): Promise<ProduceListing> {
  const params = new URLSearchParams({ owner_key: ownerKey });
  return requestJson<ProduceListing>(
    apiUrl(`/api/v1/marketplace/listings/${listingId}?${params.toString()}`),
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteListing(
  listingId: number,
  ownerKey: string
): Promise<void> {
  const params = new URLSearchParams({ owner_key: ownerKey });
  return requestJson<void>(
    apiUrl(`/api/v1/marketplace/listings/${listingId}?${params.toString()}`),
    { method: 'DELETE' }
  );
}

export async function submitEnquiry(
  listingId: number,
  payload: EnquiryCreatePayload
): Promise<EnquirySubmitResponse> {
  return requestJson<EnquirySubmitResponse>(
    apiUrl(`/api/v1/marketplace/listings/${listingId}/enquiries`),
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function fetchOwnerEnquiries(
  listingId: number,
  ownerKey: string
): Promise<OwnerEnquiryItem[]> {
  const params = new URLSearchParams({ owner_key: ownerKey });
  return requestJson<OwnerEnquiryItem[]>(
    apiUrl(
      `/api/v1/marketplace/listings/${listingId}/enquiries?${params.toString()}`
    ),
    { method: 'GET' }
  );
}
