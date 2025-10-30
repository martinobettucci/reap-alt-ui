const API_BASE_URL = 'https://public.reap.video/api/v1/automation';

type HttpMethod = 'GET' | 'POST';

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number | null;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  rateLimit?: RateLimitInfo;
}

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  body?: unknown;
  rateLimit?: RateLimitInfo;

  constructor(message: string, status: number, options?: { body?: unknown; rateLimit?: RateLimitInfo }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = options?.body;
    this.rateLimit = options?.rateLimit;
  }
}

const buildHeaders = (
  apiKey: string | null,
  overrides?: Record<string, string>
): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(overrides ?? {})
  };

  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return headers;
};

const parseRateLimit = (headers: Headers): RateLimitInfo | undefined => {
  const limit = headers.get('x-ratelimit-limit');
  const remaining = headers.get('x-ratelimit-remaining');
  const reset = headers.get('x-ratelimit-reset');

  if (limit === null || remaining === null) {
    return undefined;
  }

  return {
    limit: Number.parseInt(limit, 10),
    remaining: Number.parseInt(remaining, 10),
    reset: reset ? Number.parseInt(reset, 10) : null
  };
};

const parseErrorBody = async (response: Response): Promise<unknown> => {
  const contentType = response.headers.get('content-type');

  if (contentType?.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    return await response.text();
  } catch {
    return null;
  }
};

const request = async <T>(
  apiKey: string | null,
  path: string,
  options?: RequestOptions
): Promise<ApiResponse<T>> => {
  const { method = 'GET', body, signal, headers } = options ?? {};

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    signal,
    headers: buildHeaders(apiKey, headers),
    body: body ? JSON.stringify(body) : undefined
  });

  const rateLimit = parseRateLimit(response.headers);

  if (!response.ok) {
    const errorBody = await parseErrorBody(response);
    const message =
      typeof errorBody === 'string'
        ? errorBody || response.statusText
        : (errorBody as { message?: string })?.message || response.statusText;

    throw new ApiError(message, response.status, { body: errorBody, rateLimit });
  }

  let data: T;
  if (response.status === 204) {
    data = undefined as T;
  } else {
    data = (await response.json()) as T;
  }

  return {
    data,
    status: response.status,
    rateLimit
  };
};

export const createApiClient = (apiKey: string | null) => ({
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(apiKey, path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(apiKey, path, { ...options, method: 'POST', body })
});

export type ApiClient = ReturnType<typeof createApiClient>;
