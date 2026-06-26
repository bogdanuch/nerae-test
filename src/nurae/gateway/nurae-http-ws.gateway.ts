import { Inject, Injectable } from '@nestjs/common';
import { NuraeConfig, ServerMessage } from '../types/nurae.models';
import { NURAE_CONFIG } from '../nurae.tokens';
import { NuraeGateway } from './nurae-gateway';

const OPEN_TIMEOUT_MS = 8000;

const parseJson = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`HTTP ${response.status} ${response.statusText}: ${body}`);
  }

  return (await response.json()) as T;
};

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const parseMessage = (payload: unknown): ServerMessage | null => {
  try {
    const data = JSON.parse(String(payload)) as Partial<ServerMessage>;
    if (
      typeof data.echo_message === 'string' &&
      typeof data.counter === 'number' &&
      typeof data.ts === 'number'
    ) {
      return {
        echo_message: data.echo_message,
        counter: data.counter,
        ts: data.ts,
      };
    }

    return null;
  } catch {
    return null;
  }
};

const ensureWebSocket = (): { new (url: string): any } => {
  const ctor = (globalThis as { WebSocket?: { new (url: string): any } })
    .WebSocket;
  if (!ctor) {
    throw new Error(
      'Global WebSocket is unavailable. Check your environment configuration',
    );
  }

  return ctor;
};

const openSocket = async (url: string): Promise<any> => {
  const WebSocketCtor = ensureWebSocket();
  const socket = new WebSocketCtor(url);

  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error(`WebSocket open timeout after ${OPEN_TIMEOUT_MS}ms`));
    }, OPEN_TIMEOUT_MS);

    socket.addEventListener('open', () => {
      clearTimeout(timeout);
      resolve();
    });

    socket.addEventListener('error', (event: unknown) => {
      clearTimeout(timeout);
      reject(new Error(`WebSocket connection error: ${String(event)}`));
    });
  });

  return socket;
};

@Injectable()
export class NuraeHttpWsGateway implements NuraeGateway {
  constructor(@Inject(NURAE_CONFIG) private readonly config: NuraeConfig) {}

  private withAuthHeaders(): HeadersInit {
    return {
      Authorization: `Bearer ${this.config.token}`,
      'Content-Type': 'application/json',
    };
  }

  async health(): Promise<{ status: string }> {
    const response = await fetch(`${this.config.httpBaseUrl}/health`, {
      method: 'GET',
      headers: this.withAuthHeaders(),
    });

    return parseJson<{ status: string }>(response);
  }

  async messages(): Promise<{ messages: ServerMessage[] }> {
    const response = await fetch(`${this.config.httpBaseUrl}/messages`, {
      method: 'GET',
      headers: this.withAuthHeaders(),
    });

    return parseJson<{ messages: ServerMessage[] }>(response);
  }

  async reset(): Promise<{ messages: ServerMessage[] }> {
    const response = await fetch(`${this.config.httpBaseUrl}/reset`, {
      method: 'POST',
      headers: this.withAuthHeaders(),
    });

    return parseJson<{ messages: ServerMessage[] }>(response);
  }

  async sendMessages(
    totalMessages: number,
    settleMs: number,
    onResponse: (message: ServerMessage) => void,
  ): Promise<ServerMessage[]> {
    const socket = await openSocket(
      `${this.config.wsBaseUrl}/ws?token=${encodeURIComponent(this.config.token)}`,
    );

    const responses: ServerMessage[] = [];
    socket.addEventListener('message', (event: { data: unknown }) => {
      console.log('data', event.data);
      const parsed = parseMessage(event.data);
      if (!parsed) {
        return;
      }

      responses.push(parsed);
      onResponse(parsed);
    });

    for (let index = 1; index <= totalMessages; index += 1) {
      socket.send(`ping ${index}`);
      await sleep(30);
    }

    await sleep(settleMs);
    if (socket.readyState === 0 || socket.readyState === 1) {
      socket.close();
    }

    return responses;
  }
}
