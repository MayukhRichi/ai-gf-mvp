import type {
  Partner,
  CreatePartnerPayload,
  ChatPayload,
  ChatResponse,
} from '../types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? '';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}

export const partnersApi = {
  list: () => request<Partner[]>('/partners'),
  create: (payload: CreatePartnerPayload) =>
    request<{ id: number }>('/partners', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name,
        traits: payload.traits,
      }),
    }),
  delete: (id: number) =>
    request<{ deleted: number }>(`/partners/${id}`, { method: 'DELETE' }),
};

export interface ChatMessageItem {
  role: 'user' | 'ai';
  text: string;
}

export const chatApi = {
  getMessages: (partnerId: number, limit = 5) =>
    request<ChatMessageItem[]>(`/chat/${partnerId}/messages?limit=${limit}`),
  send: (payload: ChatPayload) =>
    request<ChatResponse>('/chat', {
      method: 'POST',
      body: JSON.stringify({
        p_id: payload.partnerId,
        message: payload.message,
      }),
    }),
};
