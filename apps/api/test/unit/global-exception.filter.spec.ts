import { type ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../../src/common/errors';
import { GlobalExceptionFilter } from '../../src/common/filters/global-exception.filter';

describe('GlobalExceptionFilter', () => {
  const filter = new GlobalExceptionFilter();

  function run(exception: unknown): { status: number; body: Record<string, unknown> } {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status };
    const host: ArgumentsHost = {
      switchToHttp: () => ({ getResponse: () => res, getRequest: () => ({}) }),
      getArgByIndex: () => ({}),
      getClass: () => Object,
      getHandler: () => jest.fn(),
      switchToRpc: () => ({ getData: jest.fn(), getContext: jest.fn() }),
      switchToWs: () => ({ getData: jest.fn(), getClient: jest.fn() }),
      getType: () => 'http',
    } as unknown as ArgumentsHost;
    filter.catch(exception, host);
    return {
      status: status.mock.calls[0]?.[0] as number,
      body: json.mock.calls[0]?.[0] as Record<string, unknown>,
    };
  }

  it('formats AppException with code, message and details', () => {
    const err = new AppException(409, ErrorCode.GEOZONE_OUTSIDE, 'Outside allowed zones', {
      lat: 55.0,
      lng: 37.0,
    });
    const { status, body } = run(err);
    expect(status).toBe(409);
    expect(body).toEqual({
      code: 'GEOZONE_OUTSIDE',
      message: 'Outside allowed zones',
      details: { lat: 55.0, lng: 37.0 },
    });
  });

  it('formats built-in HttpException (BadRequest with array messages)', () => {
    const err = new HttpException(
      { message: ['a must be a string', 'b must be a number'], error: 'Bad Request' },
      400,
    );
    const { status, body } = run(err);
    expect(status).toBe(400);
    expect(body.code).toBe('VALIDATION_ERROR');
    expect(body.message).toContain('a must be a string');
  });

  it('formats plain string HttpException', () => {
    const { status, body } = run(new HttpException('Token expired', HttpStatus.UNAUTHORIZED));
    expect(status).toBe(401);
    expect(body).toEqual({ code: 'UNAUTHORIZED', message: 'Token expired' });
  });

  it('masks unknown errors as 500 INTERNAL_ERROR without leaking', () => {
    const { status, body } = run(new Error('secret db password leaked'));
    expect(status).toBe(500);
    expect(body).toEqual({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
    expect(JSON.stringify(body)).not.toContain('secret');
  });
});
