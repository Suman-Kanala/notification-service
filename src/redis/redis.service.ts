import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { RedisOptions } from 'ioredis';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  constructor(@Inject(ConfigService) private configService: ConfigService) {}

  createConnection(overrides?: Partial<RedisOptions>): Redis {
    const url = this.configService.get('redis.url');
    if (!url) throw new Error('REDIS_URL not configured');
    return new Redis(url, {
      lazyConnect: true,
      enableOfflineQueue: false,
      connectTimeout: 3000,
      maxRetriesPerRequest: null,
      retryStrategy: (times) => times > 2 ? null : Math.min(times * 500, 2000),
      ...overrides,
    });
  }
}
