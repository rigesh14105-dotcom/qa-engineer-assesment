import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Auth } from './types';

/** Thin wrapper over the HTTP calls. It never asserts, so tests can check good and bad responses. */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  createToken(body: unknown): Promise<APIResponse> {
    return this.request.post('/auth', { data: body });
  }

  create(body: unknown, headers: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.post('/booking', { data: body, headers });
  }

  /** Sends the text exactly as given, for malformed JSON. */
  createRaw(body: string): Promise<APIResponse> {
    return this.request.post('/booking', {
      data: Buffer.from(body),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  get(id: number | string, headers: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, { headers });
  }

  list(filter: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params: filter });
  }

  update(id: number, body: unknown, auth: Auth): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: body, headers: authHeaders(auth) });
  }

  patch(id: number, body: unknown, auth: Auth): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: body, headers: authHeaders(auth) });
  }

  delete(id: number, auth: Auth): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: authHeaders(auth) });
  }
}

function authHeaders(auth: Auth): Record<string, string> {
  switch (auth.kind) {
    case 'none':
      return {};
    case 'cookie':
      return { Cookie: `token=${auth.token}` };
    case 'basic':
      return { Authorization: `Basic ${Buffer.from(`${auth.username}:${auth.password}`).toString('base64')}` };
    case 'header':
      return { [auth.name]: auth.value };
  }
}
