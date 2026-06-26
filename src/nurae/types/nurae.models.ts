export interface ServerMessage {
  readonly echo_message: string;
  readonly counter: number;
  readonly ts: number;
}

export interface MessagesResponse {
  readonly messages: ServerMessage[];
}

export interface HealthResponse {
  readonly status: string;
}

export interface NuraeConfig {
  readonly token: string;
  readonly httpBaseUrl: string;
  readonly wsBaseUrl: string;
}
