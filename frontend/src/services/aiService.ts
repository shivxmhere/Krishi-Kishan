import type { SupportedLanguage } from '../types/auth';

export type AIServiceReason =
  | 'api_key_missing'
  | 'provider_timeout'
  | 'provider_error'
  | 'invalid_response'
  | 'network_error';

export type AIPersona = 'krishi_ai' | 'bavanya';

export interface AIChatContext {
  farmer_name?: string;
  location?: string;
  crops?: string[];
  active_page?: string;
}

export interface AIChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIChatResponse {
  status: 'ok' | 'unavailable';
  source: 'groq_ai';
  reason: AIServiceReason | null;
  message: string | null;
  topic_label: string | null;
  direct_answer: string | null;
  practical_steps: string[];
  precautions: string[];
  follow_up_question: string | null;
  kvk_reminder: string | null;
}

export interface CropAnalysisApiResponse {
  status: 'ok' | 'unavailable';
  source: 'groq_ai';
  reason: AIServiceReason | null;
  message: string | null;
  crop: string | null;
  image_analysed: boolean;
  crop_identification: string | null;
  affected_part: string | null;
  what_is_this: string | null;
  visible_observations: string | null;
  why_is_this_happening: string | null;
  possible_causes: string[];
  confidence_note: string | null;
  how_can_it_get_better: string | null;
  immediate_actions: string[];
  preventive_measures: string[];
  kvk_consultation: string | null;
}

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ??
  '';
const AI_TIMEOUT_MS = 32000;

function apiUrl(path: string): string {
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  externalSignal?: AbortSignal
): Promise<Response> {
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
  }, AI_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    return response;
  } catch (err) {
    if (timedOut) {
      throw new Error('AI request timed out. Please retry.');
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error('Network error while contacting backend AI service.');
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onAbort);
    }
  }
}

async function extractErrorDetail(response: Response): Promise<string> {
  let detail = `AI service returned HTTP ${response.status}.`;
  try {
    const body = (await response.json()) as { detail?: unknown };
    if (typeof body.detail === 'string') {
      detail = body.detail;
    } else if (Array.isArray(body.detail) && body.detail.length > 0) {
      const first = body.detail[0] as { msg?: string };
      if (first?.msg) detail = first.msg;
    }
  } catch {
    // Ignore parse failure
  }
  return detail;
}

export async function sendKrishiChat(
  message: string,
  history: AIChatHistoryItem[],
  language: SupportedLanguage = 'en',
  signal?: AbortSignal,
  options?: {
    persona?: AIPersona;
    context?: AIChatContext;
  }
): Promise<AIChatResponse> {
  const response = await fetchWithTimeout(
    apiUrl('/api/v1/ai/chat'),
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history,
        language,
        persona: options?.persona ?? 'krishi_ai',
        context: options?.context,
      }),
    },
    signal
  );

  if (!response.ok) {
    throw new Error(await extractErrorDetail(response));
  }

  return (await response.json()) as AIChatResponse;
}

export interface CropAnalysisRequestParams {
  crop?: string;
  growthStage?: string;
  location?: string;
  symptoms?: string;
  imageFile?: File | null;
  language?: SupportedLanguage;
}

export async function analyzeCropWithAI(
  params: CropAnalysisRequestParams,
  signal?: AbortSignal
): Promise<CropAnalysisApiResponse> {
  const formData = new FormData();
  if (params.crop?.trim()) {
    formData.append('crop', params.crop.trim());
  }
  formData.append('language', params.language ?? 'en');
  if (params.growthStage?.trim()) {
    formData.append('growth_stage', params.growthStage.trim());
  }
  if (params.location?.trim()) {
    formData.append('location', params.location.trim());
  }
  if (params.symptoms?.trim()) {
    formData.append('symptoms', params.symptoms.trim());
  }
  if (params.imageFile) {
    formData.append('image', params.imageFile);
  }

  const response = await fetchWithTimeout(
    apiUrl('/api/v1/ai/crop-analysis'),
    {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    },
    signal
  );

  if (!response.ok) {
    throw new Error(await extractErrorDetail(response));
  }

  return (await response.json()) as CropAnalysisApiResponse;
}
