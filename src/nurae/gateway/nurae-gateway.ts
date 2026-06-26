import {
  HealthResponse,
  MessagesResponse,
  ServerMessage,
} from '../types/nurae.models';

export const NURAE_GATEWAY = Symbol('NURAE_GATEWAY');

export interface NuraeGateway {
  health(): Promise<HealthResponse>;
  messages(): Promise<MessagesResponse>;
  reset(): Promise<MessagesResponse>;
  sendMessages(
    totalMessages: number,
    settleMs: number,
    onResponse: (message: ServerMessage) => void,
  ): Promise<ServerMessage[]>;
}
