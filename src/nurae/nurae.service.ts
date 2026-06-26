import {
  BadGatewayException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { isMonotonic } from './utils/nurae-order';
import { NuraeGateway, NURAE_GATEWAY } from './gateway/nurae-gateway';
import {
  RunFlowRequest,
  RunFlowResponse,
  TestFlowResponse,
} from './types/nurae.types';
import { RunTestFlowDto } from './dto/nurae.dto';
import { MessagesResponse, ServerMessage } from './types/nurae.models';

const DEFAULT_TOTAL_MESSAGES = 30;
const DEFAULT_SETTLE_MS = 1200;

const countToInteger = (value: unknown, fallback: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }

  const floored = Math.floor(value);
  return floored > 0 ? floored : fallback;
};

const toBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

@Injectable()
export class NuraeService {
  constructor(@Inject(NURAE_GATEWAY) private readonly gateway: NuraeGateway) {}

  private resolveOptions(request?: RunFlowRequest): {
    totalMessages: number;
    resetBeforeStart: boolean;
    settleMs: number;
  } {
    return {
      totalMessages: countToInteger(
        request?.totalMessages,
        DEFAULT_TOTAL_MESSAGES,
      ),
      resetBeforeStart: toBoolean(request?.resetBeforeStart, true),
      settleMs: countToInteger(request?.settleMs, DEFAULT_SETTLE_MS),
    };
  }

  async reset(): Promise<{ messages: unknown[] }> {
    return this.gateway.reset();
  }

  async runFlow(request?: RunFlowRequest): Promise<RunFlowResponse> {
    const options = this.resolveOptions(request);
    try {
      await this.gateway.health();
    } catch {
      throw new BadGatewayException('Nurae server is unavailable');
    }

    let websocketResponses: ServerMessage[];
    let apiMessagesResponse: MessagesResponse;

    try {
      if (options.resetBeforeStart) {
        await this.gateway.reset();
      }

      websocketResponses = await this.gateway.sendMessages(
        options.totalMessages,
        options.settleMs,
        () => undefined,
      );

      apiMessagesResponse = await this.gateway.messages();
    } catch (e) {
      if (e instanceof Error) {
        throw e;
      }

      throw new InternalServerErrorException('Nurae flow failed');
    }

    return {
      websocketResponseCount: websocketResponses.length,
      apiMessageCount: apiMessagesResponse.messages.length,
      isWebsocketResponseMonotonic: isMonotonic(websocketResponses),
      isApiResponseMonotonic: isMonotonic(apiMessagesResponse.messages),
      websocketResponses,
      apiMessages: apiMessagesResponse.messages,
    };
  }

  async runTest(request?: RunTestFlowDto): Promise<TestFlowResponse> {
    try {
      await this.gateway.health();
    } catch {
      throw new BadGatewayException('Nurae server is unavailable');
    }

    let details: RunFlowResponse | null = null;
    details = await this.runFlow({
      totalMessages: DEFAULT_TOTAL_MESSAGES,
      resetBeforeStart: request?.resetBeforeStart ?? true,
      settleMs: request?.settleMs ?? DEFAULT_SETTLE_MS,
    });

    await this.gateway.reset();

    return {
      passed:
        details &&
        details.isApiResponseMonotonic &&
        details.isWebsocketResponseMonotonic,
      details,
    };
  }
}
