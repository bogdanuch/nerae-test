import { Module } from '@nestjs/common';
import { NuraeController } from './nurae.controller';
import { NURAE_GATEWAY } from './gateway/nurae-gateway';
import { NuraeHttpWsGateway } from './gateway/nurae-http-ws.gateway';
import { NuraeService } from './nurae.service';
import { NURAE_CONFIG } from './nurae.tokens';
import { readNuraeConfig } from './utils/nurae-config';
import { loadDotEnv } from './utils/nurae-env';

loadDotEnv();

@Module({
  controllers: [NuraeController],
  providers: [
    {
      provide: NURAE_CONFIG,
      useFactory: () => readNuraeConfig(),
    },
    {
      provide: NURAE_GATEWAY,
      useClass: NuraeHttpWsGateway,
    },
    NuraeService,
  ],
})
export class NuraeModule {}
