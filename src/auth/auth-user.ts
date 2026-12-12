import { ExecutionContext, ForbiddenException, createParamDecorator } from '@nestjs/common';

export class AuthUser {
  id: number;
  isAdmin: boolean;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser => context.switchToHttp().getRequest().user,
);

export function isSelf(actor: AuthUser, userId: number): boolean {
  return !actor.isAdmin && actor.id === userId;
}

export function assertAdmin(actor: AuthUser): void {
  if (!actor.isAdmin) {
    throw new ForbiddenException('Only an administrator can do this.');
  }
}

export function assertSelfOrAdmin(actor: AuthUser, userId: number): void {
  if (!actor.isAdmin && actor.id !== userId) {
    throw new ForbiddenException('You can only access your own account.');
  }
}

export function assertRegularUser(actor: AuthUser): void {
  if (actor.isAdmin) {
    throw new ForbiddenException('This action is reserved to user accounts.');
  }
}
