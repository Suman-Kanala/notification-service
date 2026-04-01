import { Module, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const uri = configService.get('database.uri');
        const dbName = configService.get('database.dbName');
        const logger = new Logger('DatabaseModule');
        if (!uri) {
          logger.warn('MONGODB_NOTIFICATION_URI not set - using localhost');
          return { uri: 'mongodb://mongo-notification:27017', dbName, serverSelectionTimeoutMS: 5000 };
        }
        return { uri, dbName, serverSelectionTimeoutMS: 5000, socketTimeoutMS: 5000 };
      },
    }),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
