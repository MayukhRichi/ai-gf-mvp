export enum View {
  List = 'list',
  Create = 'create',
  Chat = 'chat',
}

export interface Partner {
  id: number;
  name: string;
}

export interface Traits {
  intelligence: number;
  maturity: number;
  warmth: number;
  confidence: number;
  playfulness: number;
  sensuality: number;
}

export interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
}

export interface CreatePartnerPayload {
  name: string;
  traits?: Traits;
}

export interface ChatPayload {
  partnerId: number;
  message: string;
}

export interface ChatResponse {
  reply: string;
}
