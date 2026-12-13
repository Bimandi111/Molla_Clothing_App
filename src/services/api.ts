const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

let authToken: string | null = null;
export function setApiToken(token: string | null) { authToken = token; }

export async function apiRequest<T>(path: string, options: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string,string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.auth !== false && authToken) headers.Authorization = `Bearer ${authToken}`;
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new Error(`Cannot reach the MOLLA API at ${API_BASE_URL}. Check that the API is running and set EXPO_PUBLIC_API_URL to your computer's LAN IP when using a phone.`);
  }
  if (response.status === 204) return undefined as T;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status}).`);
  return payload as T;
}

export type ApiUser = { id: string; name: string; email: string; createdAt: string };
export type ApiProduct = {
  id: string; name: string; category: string; audience?: 'Women'|'Men'|'Unisex'; price: number;
  compareAt?: number; badge?: string; description: string; image: string; images: string[];
  colors: {name:string;hex:string}[]; sizes: string[]; inStock: boolean;
};
export type ApiCartItem = {
  product_id: string; name: string; image: string; price: number; quantity: number;
  color: string; colorHex: string; size: string; variantId: number;
};

