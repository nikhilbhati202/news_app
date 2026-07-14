import { HealthIndicatorResult } from '@nestjs/terminus';
import type Redis from 'ioredis';
export declare class RedisHealthIndicator {
    private readonly redis;
    constructor(redis: Redis);
    isHealthy(key: string): Promise<HealthIndicatorResult>;
}
