import { registerAs } from '@nestjs/config';
export default registerAs('redis', () => ({
  url: process.env.REDIS_URL,
  bullmqPrefix: process.env.BULLMQ_PREFIX || 'saanvi',
}));
