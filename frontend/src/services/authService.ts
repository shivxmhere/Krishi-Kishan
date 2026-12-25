import type {
  CropCreatePayload,
  CropRecord,
  FarmCreatePayload,
  FarmerProfile,
  FarmerProfileUpdatePayload,
  FarmRecord,
  LoginPayload,
  RegisterPayload,
} from '@/types/auth';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ??
  '';

function apiUrl(path: string): string {
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path;
}

function normalizeFarmerProfile(farmer: FarmerProfile): FarmerProfile {
  if (farmer.profile_photo_url && farmer.profile_photo_url.startsWith('/')) {
    return {
      ...farmer,
      profile_photo_url: apiUrl(farmer.profile_photo_url),
    };
  }
  return farmer;
}

async function apiJson<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(apiUrl(path), {
    ...options,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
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
      // Ignore parse failure
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function fetchCurrentSession(): Promise<FarmerProfile | null> {
  try {
    const farmer = await apiJson<FarmerProfile>('/api/v1/auth/me', {
      method: 'GET',
    });
    return normalizeFarmerProfile(farmer);
  } catch {
    return null;
  }
}

export async function registerFarmerAccount(
  payload: RegisterPayload
): Promise<FarmerProfile> {
  const farmer = await apiJson<FarmerProfile>('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return normalizeFarmerProfile(farmer);
}

export async function loginFarmerAccount(
  payload: LoginPayload
): Promise<FarmerProfile> {
  const farmer = await apiJson<FarmerProfile>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return normalizeFarmerProfile(farmer);
}

export async function logoutFarmerAccount(): Promise<void> {
  await apiJson<{ status: string }>('/api/v1/auth/logout', {
    method: 'POST',
  });
}

export async function updateMyProfile(
  payload: FarmerProfileUpdatePayload
): Promise<FarmerProfile> {
  const farmer = await apiJson<FarmerProfile>('/api/v1/farmers/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return normalizeFarmerProfile(farmer);
}

export async function uploadMyProfilePhoto(
  imageFile: File
): Promise<FarmerProfile> {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await fetch(apiUrl('/api/v1/farmers/me/photo'), {
    method: 'POST',
    credentials: 'include',
    headers: { Accept: 'application/json' },
    body: formData,
  });

  if (!response.ok) {
    let detail = `Photo upload failed with HTTP ${response.status}.`;
    try {
      const errBody = (await response.json()) as { detail?: unknown };
      if (typeof errBody.detail === 'string') detail = errBody.detail;
    } catch {
      // Ignore parse failure
    }
    throw new Error(detail);
  }

  const farmer = (await response.json()) as FarmerProfile;
  return normalizeFarmerProfile(farmer);
}

export async function deleteMyProfilePhoto(): Promise<FarmerProfile> {
  const farmer = await apiJson<FarmerProfile>('/api/v1/farmers/me/photo', {
    method: 'DELETE',
  });
  return normalizeFarmerProfile(farmer);
}

export async function fetchMyFarms(): Promise<FarmRecord[]> {
  return apiJson<FarmRecord[]>('/api/v1/farms', { method: 'GET' });
}

export async function createMyFarm(
  payload: FarmCreatePayload
): Promise<FarmRecord> {
  return apiJson<FarmRecord>('/api/v1/farms', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteMyFarm(farmId: number): Promise<void> {
  return apiJson<void>(`/api/v1/farms/${farmId}`, { method: 'DELETE' });
}

export async function addCropToMyFarm(
  farmId: number,
  payload: CropCreatePayload
): Promise<CropRecord> {
  return apiJson<CropRecord>(`/api/v1/farms/${farmId}/crops`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateMyCrop(
  cropId: number,
  payload: Partial<CropCreatePayload>
): Promise<CropRecord> {
  return apiJson<CropRecord>(`/api/v1/crops/${cropId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteMyCrop(cropId: number): Promise<void> {
  return apiJson<void>(`/api/v1/crops/${cropId}`, { method: 'DELETE' });
}
