import { Controller, Get, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator';
import { MetricsRegistryService } from './metrics-registry.service';

@ApiTags('metrics')
@Controller()
export class MetricsController {
  constructor(private readonly metricsRegistry: MetricsRegistryService) {}

  @Public()
  @Get('metrics')
  @ApiOperation({ summary: 'Prometheus metrics endpoint' })
  async metrics(@Res({ passthrough: true }) res: Response): Promise<string> {
    res.setHeader('Content-Type', this.metricsRegistry.contentType);
    return this.metricsRegistry.output();
  }
}
