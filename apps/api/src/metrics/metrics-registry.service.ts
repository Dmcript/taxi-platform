import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { Registry, collectDefaultMetrics } from 'prom-client';

/** Owns the process-wide Prometheus registry; default Node metrics are enabled. */
@Injectable()
export class MetricsRegistryService implements OnModuleDestroy {
  private readonly registry: Registry;

  constructor() {
    this.registry = new Registry();
    collectDefaultMetrics({ register: this.registry, prefix: 'taxi_' });
  }

  get contentType(): string {
    return this.registry.contentType;
  }

  output(): Promise<string> {
    return this.registry.metrics();
  }

  onModuleDestroy(): void {
    this.registry.clear();
  }
}
