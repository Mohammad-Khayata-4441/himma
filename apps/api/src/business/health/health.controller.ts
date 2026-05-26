import { Controller, Get, Version } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthResponseDto } from './dto/health-response.dto';

@ApiTags('System')
@Controller('health')
export class HealthController {
  constructor(private readonly configService: ConfigService) {}

  @Get()
  @Version('1')
  @ApiOperation({
    summary: 'Read API health status',
    description:
      'Returns a lightweight readiness payload that can be used by operators, load balancers, and uptime checks.',
  })
  @ApiOkResponse({
    description: 'Health status payload.',
    type: HealthResponseDto,
  })
  getHealth(): HealthResponseDto {
    return {
      status: 'ok',
      service: this.configService.get<string>('app.name') ?? 'Himma API',
      version: this.configService.get<string>('app.version') ?? '1.0.0',
      environment: this.configService.get<string>('app.env') ?? 'development',
      timestamp: new Date().toISOString(),
    };
  }
}
