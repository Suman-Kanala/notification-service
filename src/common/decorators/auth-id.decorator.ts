import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export const AuthId = createParamDecorator((_: unknown, ctx: ExecutionContext): string | null => {
  const request = ctx.switchToHttp().getRequest();
  return (request as any).auth?.userId || null;
});
