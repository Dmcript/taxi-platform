import { MetricsRegistryService } from '../../src/metrics/metrics-registry.service';

describe('MetricsRegistryService', () => {
  it('exposes Prometheus default metrics with the taxi_ prefix', async () => {
    const service = new MetricsRegistryService();
    const output = await service.output();
    expect(output).toContain('taxi_process_cpu_user_seconds_total');
    expect(service.contentType).toContain('text/plain');
    service.onModuleDestroy();
  });
});
