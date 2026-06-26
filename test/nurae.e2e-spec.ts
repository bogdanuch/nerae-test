import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import {
  NURAE_GATEWAY,
  NuraeGateway,
} from '../src/nurae/gateway/nurae-gateway';
import { NURAE_CONFIG } from '../src/nurae/nurae.tokens';
import { ServerMessage } from '../src/nurae/types/nurae.models';
import { TestFlowResponse } from '../src/nurae/types/nurae.types';

const createMockGateway = (): NuraeGateway => {
  let store: ServerMessage[] = [];

  return {
    health: async () => ({ status: 'ok' }),
    messages: async () => ({ messages: [...store] }),
    reset: async () => {
      store = [];
      return { messages: [] };
    },
    sendMessages: async (totalMessages, _settleMs, onResponse) => {
      const responses: ServerMessage[] = [];

      for (let counter = 1; counter <= totalMessages; counter += 1) {
        const message: ServerMessage = {
          echo_message: `ping ${counter}`,
          counter,
          ts: 1711900000000 + counter,
        };

        store = [...store, message];

        if (counter % 2 === 1) {
          responses.push(message);
          onResponse(message);
        }
      }

      return responses;
    },
  };
};

describe('NuraeController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleBuilder = Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(NURAE_CONFIG)
      .useValue({
        token: 'test-token',
        httpBaseUrl: 'https://example.test',
        wsBaseUrl: 'wss://example.test',
      })
      .overrideProvider(NURAE_GATEWAY)
      .useValue(createMockGateway());

    const moduleFixture: TestingModule = await moduleBuilder.compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/nurae/test (POST) validates flow and cleanup', async () => {
    const response = await request(app.getHttpServer())
      .post('/nurae/test')
      .send({ resetBeforeStart: true, settleMs: 1000 })
      .expect(201);

    const body = response.body as TestFlowResponse;

    expect(body.passed).toBe(true);
    expect(body.details.isWebsocketResponseMonotonic).toBe(true);
    expect(body.details.isApiResponseMonotonic).toBe(true);
  });
});
