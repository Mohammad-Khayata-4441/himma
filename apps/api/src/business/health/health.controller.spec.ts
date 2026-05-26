import { ConfigService } from '@nestjs/config';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns a health payload', () => {
    const configService = {
      get: (key: string) => {
        const values: Record<string, string> = {
          'app.name': 'Himma API',
          'app.version': '1.0.0',
          'app.env': 'test',
        };

        return values[key];
      },
    } as ConfigService;

    const controller = new HealthController(configService);
    const response = controller.getHealth();

    expect(response.status).toBe('ok');
    expect(response.service).toBe('Himma API');
    expect(response.version).toBe('1.0.0');
    expect(response.environment).toBe('test');
    expect(response.timestamp).toEqual(expect.any(String));
  });
});
