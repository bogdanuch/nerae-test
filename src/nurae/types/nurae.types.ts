import { ServerMessage } from './nurae.models';

export interface RunFlowRequest {
  readonly totalMessages?: number;
  readonly resetBeforeStart?: boolean;
  readonly settleMs?: number;
}

export interface RunFlowResponse {
  readonly websocketResponseCount: number;
  readonly apiMessageCount: number;
  readonly isWebsocketResponseMonotonic: boolean;
  readonly isApiResponseMonotonic: boolean;
  readonly websocketResponses: ServerMessage[];
  readonly apiMessages: ServerMessage[];
}

export interface TestFlowResponse {
  readonly passed: boolean;
  readonly details: RunFlowResponse;
}
