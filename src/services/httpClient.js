import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiConfig } from '../config/api';

export const AUTH_TOKEN_STORAGE_KEY = 'nutrilens_jwt_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'nutrilens_refresh_token';

const DEFAULT_TIMEOUT_MS = 12000;

export class ApiError extends Error {
  constructor(
    message,
    { status = 0, code = 'UNKNOWN_ERROR', data = null, isNetworkError = false } = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
    this.isNetworkError = isNetworkError;
  }
}

let unauthorizedHandler = null;
let refreshHandler = null;
let inFlightRefreshPromise = null;

async function parseResponseBody(response) {
  const rawText = await response.text();
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return rawText;
  }
}

function extractErrorMessage(status, data, fallbackUrl) {
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) return data.message.trim();
    if (typeof data.error === 'string' && data.error.trim()) return data.error.trim();
    if (typeof data.detail === 'string' && data.detail.trim()) return data.detail.trim();
  }
  if (typeof data === 'string' && data.trim() && data.length < 240) {
    return data.trim();
  }
  if (status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
  if (status === 403) return 'Bạn không có quyền truy cập tài nguyên này.';
  if (status === 404) return 'Không tìm thấy dữ liệu yêu cầu trên máy chủ.';
  if (status === 429) return 'Quá nhiều yêu cầu. Vui lòng thử lại sau ít giây.';
  if (status >= 500) return 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.';
  return `Yêu cầu thất bại (HTTP ${status}) tại ${fallbackUrl}`;
}

async function runSingleFlightRefresh() {
  if (!refreshHandler) return null;
  if (!inFlightRefreshPromise) {
    inFlightRefreshPromise = Promise.resolve()
      .then(() => refreshHandler())
      .catch(() => null)
      .finally(() => {
        inFlightRefreshPromise = null;
      });
  }
  return inFlightRefreshPromise;
}

export const httpClient = {
  setOnUnauthorized(handler) {
    unauthorizedHandler = typeof handler === 'function' ? handler : null;
  },

  setRefreshHandler(handler) {
    refreshHandler = typeof handler === 'function' ? handler : null;
  },

  async getStoredToken() {
    try {
      return await AsyncStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  async request(
    path,
    {
      method = 'GET',
      body = undefined,
      query = null,
      headers = {},
      auth = true,
      useAiBase = false,
      timeoutMs = DEFAULT_TIMEOUT_MS,
      isFormData = false,
      _isRetry = false,
    } = {}
  ) {
    const url =
      path.startsWith('http://') || path.startsWith('https://')
        ? path
        : ApiConfig.buildUrl(path, query, { useAiBase });

    const finalHeaders = {
      Accept: 'application/json',
      ...headers,
    };

    if (!isFormData && body !== undefined && !finalHeaders['Content-Type']) {
      finalHeaders['Content-Type'] = 'application/json';
    }

    if (auth) {
      const token = await this.getStoredToken();
      if (token) {
        finalHeaders.Authorization = `Bearer ${token}`;
      }
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timeoutId = null;

    if (controller && timeoutMs > 0) {
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    }

    try {
      const response = await fetch(url, {
        method,
        headers: finalHeaders,
        body:
          body === undefined
            ? undefined
            : isFormData
              ? body
              : typeof body === 'string'
                ? body
                : JSON.stringify(body),
        signal: controller ? controller.signal : undefined,
      });

      const data = await parseResponseBody(response);

      if (!response.ok) {
        // Silent Refresh Token Rotation retry on HTTP 401
        if (response.status === 401 && auth && !_isRetry && refreshHandler) {
          const newToken = await runSingleFlightRefresh();
          if (newToken) {
            return this.request(path, {
              method,
              body,
              query,
              headers,
              auth,
              useAiBase,
              timeoutMs,
              isFormData,
              _isRetry: true,
            });
          }
        }

        const message = extractErrorMessage(response.status, data, url);
        if (response.status === 401 && unauthorizedHandler) {
          unauthorizedHandler();
        }
        throw new ApiError(message, {
          status: response.status,
          code: `HTTP_${response.status}`,
          data,
          isNetworkError: false,
        });
      }

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      if (error && error.name === 'AbortError') {
        throw new ApiError(`Hết thời gian kết nối tới máy chủ (${timeoutMs / 1000}s).`, {
          status: 0,
          code: 'TIMEOUT',
          isNetworkError: true,
        });
      }

      const targetHostLabel = useAiBase ? ApiConfig.getAiServiceUrl() : ApiConfig.getBaseUrl();
      throw new ApiError(
        `Không thể kết nối máy chủ (${targetHostLabel}). Vui lòng kiểm tra mạng.`,
        {
          status: 0,
          code: 'NETWORK_ERROR',
          data: error?.message || null,
          isNetworkError: true,
        }
      );
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  },

  get(path, options = {}) {
    return this.request(path, { ...options, method: 'GET' });
  },

  post(path, body, options = {}) {
    return this.request(path, { ...options, method: 'POST', body });
  },

  put(path, body, options = {}) {
    return this.request(path, { ...options, method: 'PUT', body });
  },

  patch(path, body, options = {}) {
    return this.request(path, { ...options, method: 'PATCH', body });
  },

  delete(path, options = {}) {
    return this.request(path, { ...options, method: 'DELETE' });
  },

  async uploadFormData(path, formData, options = {}) {
    const isTestEnv = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
    const maxRetries =
      typeof options.retryAttempts === 'number'
        ? Math.max(0, options.retryAttempts)
        : isTestEnv
          ? 0
          : 1;
    const retryDelayMs =
      typeof options.retryDelayMs === 'number' ? Math.max(0, options.retryDelayMs) : 350;

    let attempt = 0;
    while (true) {
      try {
        return await this.request(path, {
          timeoutMs: 25000,
          ...options,
          method: 'POST',
          body: formData,
          isFormData: true,
        });
      } catch (err) {
        const isTransientNetworkErr =
          err instanceof ApiError && err.code === 'NETWORK_ERROR' && attempt < maxRetries;
        if (!isTransientNetworkErr) {
          throw err;
        }
        attempt += 1;
        if (retryDelayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
        }
      }
    }
  },
};
