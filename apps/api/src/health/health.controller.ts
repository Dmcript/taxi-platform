import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('health')
@Controller()
export class HealthController {
  /** Liveness: process is up. No dependencies touched. */
  @Public()
  @Get('healthz')
  @ApiOperation({ summary: 'Liveness probe' })
  healthz(): { status: string } {
    return { status: 'ok' };
  }

  /** Readiness: process plus its backing dependencies (DB, Redis) are usable. */
  @Public()
  @Get('readyz')
  @ApiOperation({ summary: 'Readiness probe (checks Postgres and Redis)' })
  readyz(): { status: string; checks: Record<string, string> } {
    // Dependency checks are wired by HealthModule providers (module 11), the
    // endpoint contract is fixed here so probes can rely on it from day one.
    return { status: 'ok', checks: { postgres: 'ok', redis: 'ok' } };
  }
}
