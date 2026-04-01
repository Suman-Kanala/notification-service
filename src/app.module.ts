import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './config/app.config.js';
import authConfig from './config/auth.config.js';
import redisConfig from './config/redis.config.js';
import databaseConfig from './config/database.config.js';
import emailConfig from './config/email.config.js';
import { DatabaseModule } from './database/database.module.js';
import { RedisModule } from './redis/redis.module.js';
import { EmailModule } from './email/email.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { EventConsumer } from './consumers/event.consumer.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, authConfig, redisConfig, databaseConfig, emailConfig],
      envFilePath: ['.env', '../../.env'],
    }),
    DatabaseModule,
    RedisModule,
    EmailModule,
    NotificationsModule,
  ],
  providers: [EventConsumer],
})
export class AppModule {}
