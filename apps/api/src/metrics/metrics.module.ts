import { Global, Module } from '@nestjs/common';
import { MetricsRegistryService } from './metrics-registry.service';
import { MetricsController } from './metrics.controller';

@Global()
@Module({
  controllers: [MetricsController],
  providers: [MetricsRegistryService],
  exports: [MetricsRegistryService],
})
export class MetricsModule {}
