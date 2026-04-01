import { registerAs } from '@nestjs/config';
export default registerAs('database', () => ({
  uri: process.env.MONGODB_NOTIFICATION_URI || process.env.MONGODB_URI,
  dbName: 'saanvi-notifications',
}));
