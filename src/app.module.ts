import { Module } from '@nestjs/common';
import { NuraeModule } from './nurae/nurae.module';

@Module({
  imports: [NuraeModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
