import config from '@/lib/config';

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
}

class ApiClient {
  // Simple in-memory cache
  private cache: Map<string, { data: any; expiry: number }> = new Map();
  private defaultCacheDuration = 5 * 60 * 1000; // 5 minutes

  private getCacheKey(endpoint: string, method: string, body?: unknown): string {
    let key = `${method}:${endpoint}`;
    if (body) {
      key += `:${JSON.stringify(body)}`;
    }
    return key;
  }

  private getCachedResponse(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }
    if (cached) {
      this.cache.delete(key); // expired
    }
    return null;
  }

  private setCachedResponse(key: string, data: any, duration?: number) {
    this.cache.set(key, { data, expiry: Date.now() + (duration ?? this.defaultCacheDuration) });
  }
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
    const url = new URL(endpoint, this.baseUrl);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }
    return url.toString();
  }

  async fetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const method = options.method || 'GET';
    const body = options.body;
    const cacheKey = this.getCacheKey(endpoint, method, body);
    // Only cache GET and POST requests (no auth, no mutation)
    if (method === 'GET' || method === 'POST') {
      const cached = this.getCachedResponse(cacheKey);
      if (cached) {
        return cached;
      }
    }
    const { params, ...fetchOptions } = options;
    const url = this.buildUrl(endpoint, params);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json, text/plain, */*',
          
          ...fetchOptions.headers,
        },
        credentials: 'include',
        // NOTE: keep 'next' option only if running on Next server; browsers ignore unknown options.
        next: { revalidate: 86400 }, // Cache for 24 hours
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', { url, status: response.status, errorText });
        throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      // Read response text once and try to parse JSON from it. This avoids
      // calling response.json() and then response.text() which would attempt
      // to read the body twice and cause "body stream already read" errors.
      const text = await response.text();
      let json: any;
      if (!text) {
        json = null;
      } else {
        try {
          json = JSON.parse(text);
        } catch (err) {
          // Not valid JSON, return raw text
          json = text;
        }
      }
      // Cache response for GET/POST
      if (method === 'GET' || method === 'POST') {
        this.setCachedResponse(cacheKey, json);
      }
      return json;
    } catch (error) {
      if (config.debug) {
        console.error('API Fetch Error:', { url, error });
      }
      throw error;
    }
  }

  async get<T>(endpoint: string, params?: Record<string, string | number | boolean>): Promise<T> {
  return this.fetch<T>(endpoint, { method: 'GET', params });
  }

  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.fetch<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }
}

export const apiClient = new ApiClient(config.baseUrl);
