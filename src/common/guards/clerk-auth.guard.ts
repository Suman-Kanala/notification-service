import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyToken } from '@clerk/backend';
import { Request } from 'express';

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  private readonly logger = new Logger(ClerkAuthGuard.name);
  constructor(@Inject(ConfigService) private configService: ConfigService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const secretKey = this.configService.get('auth.clerkSecretKey');
    if (!secretKey) throw new UnauthorizedException('CLERK_SECRET_KEY not configured');
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) throw new UnauthorizedException('Missing or invalid authorization header');
    const token = authHeader.slice(7);
    try {
      const decoded = await verifyToken(token, { secretKey });
      (request as any).auth = { userId: decoded.sub };
      return true;
    } catch (error) {
      this.logger.warn('Token verification failed:', error.message);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
