import { registerAs } from '@nestjs/config';
export default registerAs('auth', () => ({
  clerkSecretKey: process.env.CLERK_SECRET_KEY,
}));
